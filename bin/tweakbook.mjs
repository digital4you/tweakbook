#!/usr/bin/env bun
import { loadEngine } from '../web/agent-api.mjs';

const USAGE = `Usage: tweakbook <command> [args] [options]

Commands:
  find <query...>         Search concepts by description, symptom, or name
  get <id>                Show full concept card, parameters, and prompt
  compare <a> <b>         Compare two concepts and show curated contrast
  translate <prompt...>   Resolve a rough prompt into canonical terms
  list                    List concepts (optionally filtered)
  skill                   Print the Tweakbook agent skill.md guide

Options:
  --json                  Output pure JSON to stdout
  --area <id>             Filter by discipline key (e.g. ux, motion, code)
  --kind <kind>           Filter by kind: concept | anti-pattern
  --topic <name>          Filter list by topic name
  --limit <n>             Maximum results to return (default: 5 for find)
  --param "Name=Val"      Override a concept parameter on get (repeatable)
  --stack <name>          Add stack hint on get (generic, css, react, tailwind, sql, http, godot, unity)
  --help, -h              Show this help text
`;

function fail(message) {
  process.stderr.write(message.endsWith('\n') ? message : message + '\n');
  process.exit(1);
}

function parseArgs(argv) {
  const opts = { json: false, help: false, params: {} };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
      continue;
    }
    if (arg === '--json') {
      opts.json = true;
      continue;
    }
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      const flag = eq === -1 ? arg : arg.slice(0, eq);
      const takeValue = () => {
        if (eq !== -1) return arg.slice(eq + 1);
        if (i + 1 >= argv.length) fail(`Missing value for ${flag}`);
        return argv[++i];
      };
      if (flag === '--area') opts.area = takeValue();
      else if (flag === '--kind') opts.kind = takeValue();
      else if (flag === '--topic') opts.topic = takeValue();
      else if (flag === '--stack') opts.stack = takeValue();
      else if (flag === '--limit') {
        const raw = takeValue();
        const n = Number(raw);
        if (!Number.isInteger(n) || n < 0) fail(`Invalid --limit value: ${raw}`);
        opts.limit = n;
      } else if (flag === '--param') {
        const raw = takeValue();
        const sep = raw.indexOf('=');
        if (sep <= 0) fail(`Invalid --param value (expected Name=Val): ${raw}`);
        opts.params[raw.slice(0, sep).trim()] = raw.slice(sep + 1).trim();
      } else {
        fail(`Unknown option: ${flag}\n\nRun "tweakbook --help" for usage.`);
      }
      continue;
    }
    if (arg.startsWith('-') && arg.length > 1) {
      fail(`Unknown option: ${arg}\n\nRun "tweakbook --help" for usage.`);
    }
    positional.push(arg);
  }
  return { command: positional[0], args: positional.slice(1), opts };
}

function suggest(engine, query) {
  const hits = engine.search(query, { limit: 3 }).results;
  if (!hits.length) return '';
  return '\nDid you mean:\n' + hits.map((h) => `  - ${h.id} (${h.title}, ${h.area})`).join('\n');
}

function printJson(value) {
  process.stdout.write(JSON.stringify(value, null, 2) + '\n');
}

function formatSearch(res) {
  if (!res.results.length) return `No concepts matched "${res.query}".\n`;
  const lines = [`Found ${res.total} concept(s) for "${res.query}" (showing ${res.results.length}):`];
  if (res.combination.length) {
    lines.push('Combined match: ' + res.combination.map((c) => `${c.title} (${c.id})`).join(' + '));
  } else if (res.match) {
    lines.push(`Best match: ${res.match.title} (${res.match.id})`);
  }
  if (res.facets.length) {
    lines.push('Facets: ' + res.facets.join(', '));
  }
  lines.push('');
  for (const r of res.results) {
    const tag = r.kind === 'anti-pattern' ? ' [anti-pattern]' : '';
    lines.push(`- ${r.title} (${r.id}) · ${r.discipline} / ${r.topic}${tag}`);
    lines.push(`  ${r.description}`);
    if (r.solved_by.length) lines.push(`  Fixed with: ${r.solved_by.join(', ')}`);
    lines.push(`  ${r.url}`);
  }
  return lines.join('\n') + '\n';
}

function formatGet(c) {
  const tag = c.kind === 'anti-pattern' ? ' [anti-pattern / pitfall]' : '';
  const lines = [
    `${c.title} (${c.id})${tag}`,
    `${c.discipline} / ${c.topic}`,
    c.url,
    '',
    c.definition,
  ];
  if (c.aliases.length) lines.push(`Aliases: ${c.aliases.join(', ')}`);
  if (c.solved_by.length) {
    lines.push('', 'Usually fixed with:');
    for (const f of c.solved_by) lines.push(`- ${f.title} (${f.id})`);
  }
  if (c.contrasts.length) {
    lines.push('', "Don't confuse with:");
    for (const k of c.contrasts) {
      lines.push(`- ${k.title} (${k.id}) · ${k.difference}`);
      lines.push(`  Use ${c.title}: ${k.use_this} | Use ${k.title}: ${k.use_other}`);
    }
  }
  lines.push('', 'Settings:');
  for (const f of c.fields) {
    const range = f.options ? f.options.join(' / ') : `${f.min}..${f.max} step ${f.step}${f.unit ? ' ' + f.unit : ''}`;
    lines.push(`- ${f.name}: ${f.formatted} (${range})`);
  }
  lines.push('', 'Prompt:', c.prompt, '', `Check: ${c.check}`);
  return lines.join('\n') + '\n';
}

function formatCompare(res) {
  const { a, b, curated, shared_area, shared_topic } = res;
  const lines = [
    `${a.title} (${a.id}) vs ${b.title} (${b.id})`,
    `Areas: ${a.discipline} vs ${b.discipline}${shared_area ? ' (shared)' : ''}${shared_topic ? ` · Topic: ${a.topic}` : ''}`,
    '',
    `- ${a.title}: ${a.description}`,
    `  ${a.url}`,
    `- ${b.title}: ${b.description}`,
    `  ${b.url}`,
  ];
  if (curated) {
    lines.push(
      '',
      'Curated contrast:',
      `  Difference: ${curated.difference}`,
      `  Use ${a.title}: ${curated.use_a}`,
      `  Use ${b.title}: ${curated.use_b}`,
    );
  } else {
    lines.push('', 'No curated contrast pair recorded for these two concepts.');
  }
  return lines.join('\n') + '\n';
}

function formatList(items) {
  if (!items.length) return 'No concepts match the given filters.\n';
  return (
    items
      .map((c) => {
        const tag = c.kind === 'anti-pattern' ? ' [anti-pattern]' : '';
        return `${c.id}\t${c.area}\t${c.title}${tag} · ${c.description}`;
      })
      .join('\n') + '\n'
  );
}

const { command, args, opts } = parseArgs(process.argv.slice(2));
if (opts.help || !command) {
  process.stdout.write(USAGE);
  process.exit(0);
}

const KNOWN_COMMANDS = new Set(['find', 'get', 'compare', 'translate', 'list', 'skill']);
if (!KNOWN_COMMANDS.has(command)) {
  fail(`Unknown command: ${command}\n\nRun "tweakbook --help" for usage.`);
}
if (command === 'find' && !args.join(' ').trim()) fail('Usage: tweakbook find <query...>');
if (command === 'get' && !args.join(' ').trim()) fail('Usage: tweakbook get <id>');
if (command === 'compare' && args.length < 2) fail('Usage: tweakbook compare <a> <b>');
if (command === 'translate' && !args.join(' ').trim()) fail('Usage: tweakbook translate <prompt...>');

try {
  const engine = await loadEngine();
  switch (command) {
    case 'find': {
      const query = args.join(' ').trim();
      if (!query) fail('Usage: tweakbook find <query...>');
      const res = engine.search(query, {
        area: opts.area,
        kind: opts.kind,
        limit: opts.limit ?? 5,
      });
      if (opts.json) printJson(res);
      else process.stdout.write(formatSearch(res));
      break;
    }
    case 'get': {
      const id = args.join(' ').trim();
      if (!id) fail('Usage: tweakbook get <id>');
      const res = engine.get(id, { params: opts.params, stack: opts.stack });
      if (!res) fail(`Concept not found: ${id}${suggest(engine, id)}`);
      if (opts.json) printJson(res);
      else process.stdout.write(formatGet(res));
      break;
    }
    case 'compare': {
      if (args.length < 2) fail('Usage: tweakbook compare <a> <b>');
      const [idA, idB] = args;
      const res = engine.compare(idA, idB);
      if (!res.a) fail(`Concept not found: ${idA}${suggest(engine, idA)}`);
      if (!res.b) fail(`Concept not found: ${idB}${suggest(engine, idB)}`);
      if (opts.json) printJson(res);
      else process.stdout.write(formatCompare(res));
      break;
    }
    case 'translate': {
      const prompt = args.join(' ').trim();
      if (!prompt) fail('Usage: tweakbook translate <prompt...>');
      const res = engine.translate(prompt);
      if (opts.json) printJson(res);
      else process.stdout.write(res.upgraded_prompt + '\n');
      break;
    }
    case 'list': {
      let items = engine.listConcepts({ area: opts.area, kind: opts.kind, topic: opts.topic });
      if (opts.limit !== undefined) items = items.slice(0, opts.limit);
      if (opts.json) printJson(items);
      else process.stdout.write(formatList(items));
      break;
    }
    case 'skill': {
      process.stdout.write(engine.skill());
      break;
    }
    default:
      fail(`Unknown command: ${command}\n\nRun "tweakbook --help" for usage.`);
  }
} catch (err) {
  fail(err?.message || String(err));
}
