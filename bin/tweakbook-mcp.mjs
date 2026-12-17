#!/usr/bin/env bun
import { loadEngine } from '../web/agent-api.mjs';

// Never let stray console.log calls leak onto JSON-RPC stdout.
console.log = () => {};

const SUPPORTED_VERSIONS = new Set(['2024-11-05', '2025-03-26']);
const SERVER_INFO = { name: 'tweakbook', version: '1.0.0' };

const TOOLS = [
  {
    name: 'tweakbook_search',
    description:
      'Search Tweakbook concepts by plain-language symptom, visual feel, motion, audio, SEO, or engineering description, or by canonical name/alias.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search phrase, symptom, or term.' },
        area: { type: 'string', description: 'Optional discipline key (e.g. ux, motion, design, code, seo).' },
        kind: {
          type: 'string',
          enum: ['concept', 'anti-pattern'],
          description: 'Optional filter by concept kind.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          default: 5,
          description: 'Maximum number of results to return.',
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'tweakbook_get',
    description:
      'Fetch the full structured card for a concept, including definition, tweakable parameters, contrasts, anti-pattern fixes, and a rendered prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Concept slug, title, or alias.' },
        params: {
          type: 'object',
          description: 'Optional map of parameter name (or 0-based index string) to override value.',
          additionalProperties: true,
        },
        stack: {
          type: 'string',
          enum: ['generic', 'css', 'react', 'tailwind', 'sql', 'http', 'godot', 'unity'],
          default: 'generic',
          description: 'Optional target stack hint appended to the generated prompt.',
        },
      },
      required: ['id'],
      additionalProperties: false,
    },
  },
  {
    name: 'tweakbook_compare',
    description:
      'Compare two concepts side by side and return any curated contrast explaining when to use each.',
    inputSchema: {
      type: 'object',
      properties: {
        a: { type: 'string', description: 'First concept slug, title, or alias.' },
        b: { type: 'string', description: 'Second concept slug, title, or alias.' },
      },
      required: ['a', 'b'],
      additionalProperties: false,
    },
  },
  {
    name: 'tweakbook_translate_prompt',
    description:
      'Resolve a rough, multi-clause user prompt into canonical Tweakbook terms, starting parameters, anti-pattern fixes, and an upgraded prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Raw user request or multi-sentence description.' },
      },
      required: ['prompt'],
      additionalProperties: false,
    },
  },
  {
    name: 'tweakbook_list_disciplines',
    description: 'List all available Tweakbook disciplines with their keys, names, concept counts, and topics.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
];

const RESOURCES = [
  {
    uri: 'tweakbook://index',
    name: 'Tweakbook Index',
    description: 'Discipline directory and links to Tweakbook documentation.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'tweakbook://skill',
    name: 'Tweakbook Agent Skill',
    description: 'Instructions and workflow for resolving vague descriptions into canonical Tweakbook terms.',
    mimeType: 'text/markdown',
  },
];

function send(message) {
  process.stdout.write(JSON.stringify(message) + '\n');
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message, data) {
  const error = data === undefined ? { code, message } : { code, message, data };
  send({ jsonrpc: '2.0', id, error });
}

function toolOk(payload) {
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    isError: false,
  };
}

function toolErr(error, extra = {}) {
  return {
    content: [{ type: 'text', text: JSON.stringify({ error, ...extra }, null, 2) }],
    isError: true,
  };
}

function suggestionsFor(engine, query) {
  return engine
    .search(query, { limit: 3 })
    .results.map(({ id, title, area, description }) => ({ id, title, area, description }));
}

async function callTool(name, args) {
  const input = args && typeof args === 'object' ? args : {};
  const engine = await loadEngine();
  switch (name) {
    case 'tweakbook_search': {
      if (typeof input.query !== 'string' || !input.query.trim()) {
        return toolErr('Missing required non-empty string argument: query');
      }
      return toolOk(
        engine.search(input.query, {
          area: typeof input.area === 'string' ? input.area : undefined,
          kind: typeof input.kind === 'string' ? input.kind : undefined,
          limit: typeof input.limit === 'number' ? input.limit : 5,
        }),
      );
    }
    case 'tweakbook_get': {
      if (typeof input.id !== 'string' || !input.id.trim()) {
        return toolErr('Missing required non-empty string argument: id');
      }
      const concept = engine.get(input.id, {
        params: input.params && typeof input.params === 'object' ? input.params : {},
        stack: typeof input.stack === 'string' ? input.stack : 'generic',
      });
      if (!concept) {
        return toolErr(`Concept not found: ${input.id}`, {
          suggestions: suggestionsFor(engine, input.id),
        });
      }
      return toolOk(concept);
    }
    case 'tweakbook_compare': {
      if (typeof input.a !== 'string' || !input.a.trim() || typeof input.b !== 'string' || !input.b.trim()) {
        return toolErr('Missing required non-empty string arguments: a and b');
      }
      const res = engine.compare(input.a, input.b);
      if (!res.a || !res.b) {
        const missing = !res.a ? input.a : input.b;
        return toolErr(`Concept not found: ${missing}`, {
          suggestions: suggestionsFor(engine, missing),
        });
      }
      return toolOk(res);
    }
    case 'tweakbook_translate_prompt': {
      if (typeof input.prompt !== 'string' || !input.prompt.trim()) {
        return toolErr('Missing required non-empty string argument: prompt');
      }
      return toolOk(engine.translate(input.prompt));
    }
    case 'tweakbook_list_disciplines': {
      return toolOk(engine.listDisciplines());
    }
    default:
      return toolErr(`Unknown tool: ${name}`);
  }
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || typeof msg.method !== 'string') {
    const id = msg && typeof msg === 'object' && Object.prototype.hasOwnProperty.call(msg, 'id') ? msg.id : null;
    sendError(id, -32600, 'Invalid Request');
    return;
  }
  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== undefined;
  const { id, method, params } = msg;

  try {
    switch (method) {
      case 'initialize': {
        const requested = params?.protocolVersion;
        const protocolVersion = SUPPORTED_VERSIONS.has(requested) ? requested : '2024-11-05';
        if (hasId) {
          sendResult(id, {
            protocolVersion,
            capabilities: { tools: {}, resources: {} },
            serverInfo: SERVER_INFO,
          });
        }
        return;
      }
      case 'notifications/initialized':
      case 'notifications/cancelled':
        return;
      case 'ping':
      case 'shutdown':
        if (hasId) sendResult(id, {});
        return;
      case 'tools/list':
        if (hasId) sendResult(id, { tools: TOOLS });
        return;
      case 'tools/call': {
        const result = await callTool(params?.name, params?.arguments);
        if (hasId) sendResult(id, result);
        return;
      }
      case 'resources/list':
        if (hasId) sendResult(id, { resources: RESOURCES });
        return;
      case 'resources/read': {
        const uri = params?.uri;
        const engine = await loadEngine();
        if (uri === 'tweakbook://index') {
          if (hasId) {
            sendResult(id, {
              contents: [{ uri, mimeType: 'text/markdown', text: engine.index() }],
            });
          }
          return;
        }
        if (uri === 'tweakbook://skill') {
          if (hasId) {
            sendResult(id, {
              contents: [{ uri, mimeType: 'text/markdown', text: engine.skill() }],
            });
          }
          return;
        }
        if (hasId) sendError(id, -32002, `Resource not found: ${uri ?? ''}`);
        return;
      }
      default:
        if (hasId) sendError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    if (hasId) sendError(id, -32603, err?.message || 'Internal error');
  }
}

async function handleLine(line) {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    sendError(null, -32700, 'Parse error');
    return;
  }
  await handleMessage(msg);
}

process.stdin.setEncoding('utf8');
let buffer = '';
let chain = Promise.resolve();

process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let nl;
  while ((nl = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, nl).replace(/\r$/, '');
    buffer = buffer.slice(nl + 1);
    if (!line.trim()) continue;
    chain = chain.then(() => handleLine(line));
  }
});

process.stdin.on('end', () => {
  const tail = buffer.replace(/\r$/, '').trim();
  if (tail) chain = chain.then(() => handleLine(tail));
});
