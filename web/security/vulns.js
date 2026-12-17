import {
  collection,
  R,
  P,
  clamp,
  fade,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  lilac,
  ink,
  cos,
  sin,
  card,
  pill,
  dashLine,
} from './kit.js';

const add = collection('security', 'Web vulnerabilities');

function dashRect(g, x, y, w, h, color, fill = null, r = 6, lw = 1.1, dash = [4, 3]) {
  if (fill) g.r(x, y, w, h, fill, r);
  const { ctx } = g;
  ctx.save();
  ctx.setLineDash(dash);
  g.r(x, y, w, h, null, r, color, lw);
  ctx.restore();
}

function miniArrow(g, x1, y1, x2, y2, color, w = 1.5, head = 5) {
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    w,
  );
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.p(
    [
      [x2, y2],
      [x2 - head * cos(a + 0.5), y2 - head * sin(a + 0.5)],
      [x2 - head * cos(a - 0.5), y2 - head * sin(a - 0.5)],
    ],
    color,
    0,
  );
}

function dashArrow(g, x1, y1, x2, y2, color, w = 1.2, head = 4.6) {
  dashLine(g, x1, y1, x2, y2, color, w, [3, 3]);
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.p(
    [
      [x2, y2],
      [x2 - head * cos(a + 0.5), y2 - head * sin(a + 0.5)],
      [x2 - head * cos(a - 0.5), y2 - head * sin(a - 0.5)],
    ],
    color,
    0,
  );
}

function crossMark(g, cx, cy, r, color, w = 1.8) {
  g.d(cx, cy, r + 2.8, '#0b1020');
  g.p(
    [
      [cx - r, cy - r],
      [cx + r, cy + r],
    ],
    color,
    w,
  );
  g.p(
    [
      [cx + r, cy - r],
      [cx - r, cy + r],
    ],
    color,
    w,
  );
}

function frame(g, title, status, tone, statusW = 122) {
  card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
  g.txt(title, 20, 22, white, 9.6, 'left', 370 - statusW);
  pill(g, 400 - statusW, 14, statusW, 16, status, tone, ink, 7.6);
}

// 1. SQL Injection
add(
  'SQL Injection|SQLi|parameterized query|prepared statement',
  'Keep user input in typed data parameters instead of concatenating SQL',
  'Prevent SQL injection using parameterized queries instead of string concatenation',
  'SQL injection occurs when untrusted input is spliced directly into a query string, allowing quotes and keywords like OR to alter the parsed SQL structure. Parameterized queries bind values to separate slots ($1) so the database always treats them as literal data.',
  'Are any SQL queries built by concatenating user strings? Replace string interpolation with parameterized placeholders ($1 or ?) so user input can never become executable SQL syntax.',
  [P('Query builder', 'String concat|Parameterized ($1)', 0), P('User input', "alice|' OR '1'='1", 1)],
  (g, rawParam, rawInput) => {
    const param = Math.round(rawParam) === 1;
    const sqli = Math.round(rawInput) === 1;
    const pwned = !param && sqli;
    const tone = pwned ? pink : mint;
    const status = pwned ? '4/4 rows · bypass!' : param && sqli ? '0 rows · safe!' : '1/4 rows · safe';

    frame(
      g,
      param ? 'Parameterized query ($1)' : 'String concatenation',
      status,
      tone,
      118,
    );

    // Input & template bar
    card(g, 18, 36, 384, 20, fade(blue, 0.45), '#0b1020', 5);
    g.txt('input:', 26, 46, muted, 7, 'left', 32, 'monospace');
    pill(
      g,
      58,
      39,
      90,
      14,
      sqli ? "' OR '1'='1" : 'alice',
      fade(sqli ? pink : blue, 0.2),
      sqli ? pink : blue,
      6.9,
      fade(sqli ? pink : blue, 0.55),
    );
    g.txt(
      param ? 'sql: "... WHERE name = $1", [input]' : 'sql: "... WHERE name = \'" + input + "\'"',
      156,
      46,
      param ? mint : gold,
      6.9,
      'left',
      238,
      'monospace',
    );

    // Parsed SQL tokens box
    card(g, 18, 62, 384, 42, fade(tone, 0.55), '#0e1526', 6);
    g.txt('DB parser tokens:', 26, 71, muted, 6.9, 'left', 110);
    g.txt(
      pwned ? 'pink = injected SQL syntax!' : param ? 'blue = literal data slot only' : 'raw text re-parsed as SQL',
      394,
      71,
      pwned ? pink : param ? blue : gold,
      6.9,
      'right',
      220,
    );

    pill(g, 26, 80, 108, 17, 'SELECT * FROM users', fade(lilac, 0.2), lilac, 6.9, fade(lilac, 0.5));
    pill(g, 138, 80, 72, 17, 'WHERE name =', fade(lilac, 0.2), lilac, 6.9, fade(lilac, 0.5));

    if (pwned) {
      pill(g, 214, 80, 18, 17, "''", fade(blue, 0.22), blue, 7, fade(blue, 0.5));
      pill(g, 236, 80, 26, 17, 'OR', pink, ink, 7.1);
      pill(g, 266, 80, 48, 17, "'1'='1'", pink, ink, 7);
      pill(g, 318, 80, 76, 17, 'always TRUE!', fade(pink, 0.22), pink, 6.8, fade(pink, 0.65));
    } else if (!param) {
      pill(g, 214, 80, 48, 17, "'alice'", fade(blue, 0.22), blue, 7, fade(blue, 0.5));
      pill(g, 266, 80, 128, 17, 'unsafe if quotes appear', fade(gold, 0.16), gold, 6.8, fade(gold, 0.45));
    } else {
      pill(g, 214, 80, 24, 17, '$1', mint, ink, 7.2);
      pill(
        g,
        242,
        80,
        152,
        17,
        sqli ? "literal: \"' OR '1'='1\"" : 'literal: "alice"',
        fade(blue, 0.24),
        blue,
        6.9,
        fade(blue, 0.65),
      );
    }

    // Returned rows bar
    card(g, 18, 110, 384, 30, fade(muted, 0.35), '#0d1424', 6);
    g.txt('Returned:', 26, 125, muted, 7.3, 'left', 54);
    const users = ['alice', 'bob', 'cara', 'dan'];
    users.forEach((u, i) => {
      const hit = pwned || (!sqli && i === 0);
      const bx = 82 + i * 52;
      pill(
        g,
        bx,
        117,
        46,
        16,
        u,
        hit ? fade(pwned ? pink : mint, 0.24) : '#161f35',
        hit ? (pwned ? pink : mint) : fade(muted, 0.45),
        7.1,
        hit ? fade(pwned ? pink : mint, 0.7) : null,
      );
    });
    g.txt(
      pwned ? '4/4 users · bypassed!' : param && sqli ? '0 rows · no match' : '1/4 · alice only',
      394,
      125,
      tone,
      7.3,
      'right',
      102,
    );

    if (pwned) return 'SQLi · concat lets OR 1=1 dump 4/4 user rows';
    if (param && sqli) return 'Parameterized · payload stays literal data (0 rows)';
    return param ? 'Parameterized · $1 matches alice safely (1 row)' : 'String concat · works for alice, breaks on quotes';
  },
  {
    tip: 'Click left half to toggle concat vs $1, or right half to toggle benign vs SQLi input.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Use string concat' : 'Use parameterized $1'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Input: alice' : "Input: ' OR '1'='1"), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'command-injection row-level-security',
  },
);

// 2. Cross-Site Scripting
add(
  'Cross-Site Scripting|XSS|HTML escaping|output encoding',
  'Render untrusted text safely so injected markup cannot run scripts',
  'Compare innerHTML and textContent to prevent XSS attacks',
  'Cross-site scripting (XSS) happens when untrusted input is inserted into an HTML sink such as innerHTML, letting the browser parse and execute embedded tags or event handlers. Using textContent (or proper output escaping) creates a literal text node so markup renders harmlessly.',
  'Are you inserting user-supplied strings into innerHTML or dangerouslySetInnerHTML? Render untrusted content with textContent or contextual output encoding so tags can never execute as script.',
  [P('DOM sink', 'innerHTML (raw)|textContent (escaped)', 0), P('Comment input', 'Nice post!|<img onerror=steal()>', 1)],
  (g, rawSink, rawInput) => {
    const safe = Math.round(rawSink) === 1;
    const evil = Math.round(rawInput) === 1;
    const xss = !safe && evil;
    const tone = xss ? pink : mint;
    const status = xss ? 'Script executed!' : safe && evil ? 'Escaped · safe!' : 'Rendered text';

    frame(
      g,
      safe ? 'textContent · escaped TextNode' : 'innerHTML · raw HTML parser',
      status,
      tone,
      118,
    );

    // Left: DOM sink
    card(g, 18, 40, 168, 74, fade(safe ? blue : gold, 0.75), fade(safe ? blue : gold, 0.1), 7);
    g.txt('JavaScript DOM Sink', 102, 51, white, 8, 'center', 154);
    g.r(26, 59, 152, 16, '#0b1020', 4, fade(safe ? blue : gold, 0.5), 0.9);
    g.txt(
      safe ? 'el.textContent = input' : 'el.innerHTML = input',
      102,
      67,
      safe ? blue : gold,
      7.1,
      'center',
      142,
      'monospace',
    );
    g.r(26, 79, 152, 16, '#0b1020', 4, fade(evil ? pink : mint, 0.5), 0.9);
    g.txt(
      evil ? '<img onerror=steal()>' : 'Nice post!',
      102,
      87,
      evil ? pink : white,
      7,
      'center',
      144,
      'monospace',
    );
    g.txt(
      safe ? 'creates literal TextNode' : 'invokes HTML parser',
      102,
      105,
      safe ? mint : gold,
      6.9,
      'center',
      154,
    );

    miniArrow(g, 188, 77, 212, 77, xss ? pink : safe ? mint : gold, 1.5, 5);
    g.txt(safe ? 'escape' : 'parse', 200, 67, muted, 6.7, 'center', 28);

    // Right: Browser renderer preview
    card(g, 214, 40, 188, 74, fade(tone, 0.85), '#0d1424', 7);
    g.r(214, 40, 188, 15, '#18223a', 6);
    g.d(223, 47.5, 2.2, pink);
    g.d(230, 47.5, 2.2, gold);
    g.d(237, 47.5, 2.2, mint);
    g.txt('Browser preview', 312, 47.5, muted, 6.9, 'center', 130);

    if (xss) {
      card(g, 224, 62, 168, 44, pink, fade(pink, 0.2), 5);
      pill(g, 236, 68, 144, 15, 'ALERT: steal() ran!', pink, ink, 7.2);
      g.txt('<img> fired onerror handler', 308, 91, white, 7, 'center', 156);
      g.txt('JS accesses page DOM & tokens', 308, 100, pink, 6.6, 'center', 156);
    } else if (safe && evil) {
      card(g, 224, 62, 168, 44, fade(mint, 0.65), '#0b1020', 5);
      g.txt('<img onerror=steal()>', 308, 75, white, 7.4, 'center', 156, 'monospace');
      g.txt('DOM: &lt;img onerror=…&gt;', 308, 90, mint, 6.9, 'center', 156, 'monospace');
      g.txt('plain text · 0 scripts ran', 308, 100, muted, 6.5, 'center', 156);
    } else {
      card(g, 224, 62, 168, 44, fade(mint, 0.45), '#0b1020', 5);
      g.txt('Nice post!', 308, 78, white, 8.6, 'center', 156);
      g.txt(
        safe ? 'safe even if user adds <tags>' : 'no tags yet — still unsafe sink',
        308,
        96,
        safe ? mint : gold,
        6.7,
        'center',
        156,
      );
    }

    pill(
      g,
      18,
      123,
      384,
      17,
      xss
        ? 'XSS! innerHTML parses <img> and executes onerror=steal()'
        : safe && evil
          ? 'textContent encodes < and > to &lt; &gt; — shown as harmless text'
          : safe
            ? 'textContent never invokes the HTML parser'
            : 'innerHTML looks fine on plain text, then executes HTML tags',
      fade(tone, 0.14),
      tone,
      7.3,
      fade(tone, 0.45),
    );

    if (xss) return 'XSS · innerHTML executes <img onerror=steal()>';
    if (safe && evil) return 'textContent · escapes <img onerror> as plain text';
    return safe ? 'textContent · renders Nice post! safely' : 'innerHTML · safe only until input holds HTML tags';
  },
  {
    tip: 'Click left half to toggle innerHTML vs textContent, or right half to toggle payload.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Use innerHTML' : 'Use textContent'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Input: Nice post!' : 'Inject <img> XSS'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'content-security-policy cookie-security-flags sql-injection',
  },
);

// 3. CSRF Protection
add(
  'CSRF Protection|Cross-Site Request Forgery|CSRF token|SameSite',
  'Verify request origin and an unpredictable token before acting on cookies',
  'Explain how CSRF tokens and SameSite cookies stop forged requests',
  'Cross-site request forgery (CSRF) abuses the fact that browsers automatically attach session cookies on cross-site requests such as a hidden form submitted from evil.com. Adding SameSite=Lax cookies and requiring an unguessable per-session CSRF token blocks forged actions.',
  'Do state-changing endpoints rely solely on ambient browser cookies? Set SameSite=Lax (or Strict) on session cookies and require a validated CSRF token header on unsafe requests.',
  [P('Defense', 'None (cookie only)|CSRF token + SameSite', 1), P('Request origin', 'bank.com (legit)|evil.com (hidden form)', 1)],
  (g, rawDef, rawOrigin) => {
    const def = Math.round(rawDef) === 1;
    const evil = Math.round(rawOrigin) === 1;
    const pwned = evil && !def;
    const blocked = evil && def;
    const tone = pwned ? pink : mint;
    const status = pwned ? '$500 stolen!' : blocked ? '403 Rejected' : '200 · transferred';

    frame(
      g,
      def ? 'CSRF token + SameSite=Lax' : 'Cookie-only auth (no CSRF guard)',
      status,
      tone,
      118,
    );

    // Origin page
    card(g, 18, 40, 110, 74, fade(evil ? pink : blue, 0.8), fade(evil ? pink : blue, 0.12), 7);
    g.txt(evil ? 'evil.com' : 'bank.com', 73, 51, evil ? pink : white, 8.2, 'center', 96, 'monospace');
    g.txt(evil ? 'hidden <form>' : 'real bank form', 73, 64, muted, 7, 'center', 96);
    g.r(26, 73, 94, 15, '#0b1020', 4, fade(evil ? pink : blue, 0.45), 0.9);
    g.txt('POST /transfer', 73, 80.5, white, 7, 'center', 86, 'monospace');
    g.txt(evil ? 'to=thief · $500' : 'to=alice · $50', 73, 100, evil ? pink : blue, 7.1, 'center', 96, 'monospace');

    miniArrow(g, 130, 77, 146, 77, evil ? pink : blue, 1.5, 4.8);

    // Browser-attached headers
    card(g, 148, 40, 120, 74, fade(def ? lilac : gold, 0.7), '#0e1526', 7);
    g.txt('Request headers', 208, 51, white, 7.9, 'center', 106);
    pill(
      g,
      157,
      60,
      102,
      15,
      blocked ? 'Cookie: omitted ✓' : 'Cookie: sid=8k3p',
      blocked ? fade(mint, 0.2) : pwned ? fade(pink, 0.25) : fade(blue, 0.2),
      blocked ? mint : pwned ? pink : blue,
      6.7,
      blocked ? fade(mint, 0.6) : pwned ? fade(pink, 0.7) : fade(blue, 0.5),
    );
    pill(
      g,
      157,
      79,
      102,
      15,
      evil
        ? def
          ? 'X-CSRF: missing ✓'
          : 'X-CSRF: unchecked'
        : def
          ? 'X-CSRF: 7f2c9a ✓'
          : 'X-CSRF: none',
      blocked || (!evil && def) ? fade(mint, 0.2) : fade(muted, 0.16),
      blocked || (!evil && def) ? mint : muted,
      6.7,
      blocked || (!evil && def) ? fade(mint, 0.6) : null,
    );
    g.txt(
      pwned ? 'browser auto-sent sid!' : blocked ? 'SameSite + token block' : 'Origin: bank.com',
      208,
      104,
      pwned ? pink : muted,
      6.6,
      'center',
      108,
    );

    if (blocked) {
      dashArrow(g, 270, 77, 286, 77, fade(muted, 0.4), 1.2, 4.5);
      crossMark(g, 278, 77, 3.2, mint, 1.7);
    } else {
      miniArrow(g, 270, 77, 286, 77, pwned ? pink : mint, 1.5, 4.8);
    }

    // Bank API
    card(g, 288, 40, 114, 74, fade(tone, 0.85), fade(tone, 0.14), 7);
    g.txt('bank.com API', 345, 51, white, 8, 'center', 100);
    pill(
      g,
      300,
      63,
      90,
      17,
      pwned ? '200 · SENT $500' : blocked ? '403 · REJECTED' : '200 · SENT $50',
      tone,
      ink,
      7.1,
    );
    g.txt(
      pwned ? 'trusted cookie alone' : blocked ? 'no CSRF token / sid' : def ? 'token + origin valid' : 'no CSRF check yet',
      345,
      91,
      tone,
      6.9,
      'center',
      102,
    );
    g.txt(
      pwned ? 'victim never clicked!' : blocked ? 'account untouched' : 'legit user action',
      345,
      103,
      muted,
      6.7,
      'center',
      102,
    );

    pill(
      g,
      18,
      123,
      384,
      17,
      pwned
        ? 'CSRF! Browser attached sid cookie to evil.com hidden POST -> $500 sent'
        : blocked
          ? 'Blocked! SameSite=Lax drops sid and evil.com cannot read X-CSRF-Token'
          : def
            ? 'Same-origin bank.com sends both sid cookie and matching X-CSRF-Token'
            : 'Legit request passes, but any third-site form can forge POST /transfer',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    if (pwned) return 'CSRF · evil.com forges $500 POST via ambient cookie';
    if (blocked) return 'Blocked · 403 on missing CSRF token + cross-site';
    return def ? 'Legit · bank.com passes CSRF token + SameSite' : 'No guard · bank.com works, open to forged POST';
  },
  {
    tip: 'Click left half to toggle CSRF protection, or right half to switch request origin.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Remove CSRF guard' : 'Add CSRF + SameSite'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Origin: bank.com' : 'Origin: evil.com'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'cookie-security-flags cors-preflight',
  },
);

// 4. Server-Side Request Forgery
add(
  'Server-Side Request Forgery|SSRF|metadata endpoint|internal network',
  'Block server-side fetches from reaching private or metadata IPs',
  'Prevent SSRF attacks against cloud metadata endpoints',
  'Server-side request forgery (SSRF) tricks a backend server into fetching a URL chosen by the attacker, letting it reach internal services like cloud metadata (169.254.169.254) behind the firewall. Enforce an allowlist of hosts and block RFC1918 and link-local IP ranges after DNS resolution.',
  'Does your backend fetch arbitrary user-supplied URLs or webhooks? Allowlist permitted hosts and schemes, resolve DNS once, and reject private, loopback, and link-local IPs to prevent SSRF.',
  [P('Target URL', 'example.com/pic.png|169.254.169.254/meta', 1), P('Egress guard', 'Unchecked fetch|Block private + allowlist', 0)],
  (g, rawUrl, rawGuard) => {
    const meta = Math.round(rawUrl) === 1;
    const guard = Math.round(rawGuard) === 1;
    const pwned = meta && !guard;
    const blocked = meta && guard;
    const tone = pwned ? pink : mint;
    const status = pwned ? 'IAM keys leaked!' : blocked ? '403 · IP blocked' : '200 · pic.png';

    frame(
      g,
      guard ? 'Egress guard · private IPs blocked' : 'Unchecked server-side fetch()',
      status,
      tone,
      118,
    );

    // User card
    card(g, 18, 56, 70, 44, fade(blue, 0.75), fade(blue, 0.12), 7);
    g.txt('User', 53, 67, white, 8, 'center', 60);
    g.txt('?url=', 53, 78, muted, 6.8, 'center', 60, 'monospace');
    g.txt(meta ? '169.254...' : 'example...', 53, 89, meta ? pink : blue, 6.8, 'center', 60, 'monospace');

    miniArrow(g, 90, 78, 114, 78, meta ? pink : blue, 1.4, 4.6);

    // Dashed VPC box
    dashRect(
      g,
      106,
      36,
      202,
      82,
      pwned ? pink : fade(lilac, 0.55),
      pwned ? fade(pink, 0.06) : '#0e1526',
      8,
      1.2,
    );
    g.txt('VPC · internal network', 114, 110, pwned ? pink : lilac, 6.6, 'left', 180);

    // App Server
    card(g, 116, 56, 80, 44, fade(guard ? mint : gold, 0.8), '#131b2e', 6);
    g.txt('App Server', 156, 66, white, 7.8, 'center', 70);
    g.txt(guard ? 'DNS + IP check' : 'fetch(url)', 156, 77, guard ? mint : gold, 6.8, 'center', 70, 'monospace');
    pill(
      g,
      125,
      84,
      62,
      12,
      guard ? 'GUARD ON' : 'NO GUARD',
      guard ? mint : gold,
      ink,
      6.1,
    );

    // Metadata endpoint
    card(
      g,
      218,
      56,
      82,
      44,
      fade(pwned ? pink : muted, pwned ? 0.9 : 0.4),
      pwned ? fade(pink, 0.2) : '#131b2e',
      6,
    );
    g.txt('Metadata', 259, 66, pwned ? white : muted, 7.7, 'center', 72);
    g.txt('169.254.169.254', 259, 77, pwned ? pink : muted, 6.5, 'center', 72, 'monospace');
    g.txt(pwned ? 'IAM KEYS!' : 'link-local', 259, 89, pwned ? pink : fade(muted, 0.6), 6.7, 'center', 72);

    // Internet box
    card(
      g,
      324,
      42,
      78,
      70,
      fade(!meta ? mint : muted, !meta ? 0.85 : 0.35),
      !meta ? fade(mint, 0.14) : '#131b2e',
      7,
    );
    g.txt('Internet', 363, 55, !meta ? white : muted, 8, 'center', 68);
    g.txt('example.com', 363, 70, !meta ? blue : muted, 6.9, 'center', 68, 'monospace');
    g.txt('/pic.png', 363, 81, !meta ? blue : muted, 6.9, 'center', 68, 'monospace');
    g.txt(!meta ? '200 OK ✓' : 'not called', 363, 96, !meta ? mint : muted, 6.8, 'center', 68);

    // Routing arrows
    if (meta) {
      if (guard) {
        dashArrow(g, 198, 78, 216, 78, fade(muted, 0.45), 1.1, 4);
        crossMark(g, 207, 78, 3, mint, 1.7);
        g.txt('169.254/16 denied', 207, 46, mint, 6.6, 'center', 100);
      } else {
        miniArrow(g, 198, 78, 216, 78, pink, 1.6, 4.8);
        g.txt('internal hit!', 207, 46, pink, 6.6, 'center', 80);
      }
    } else {
      g.p(
        [
          [156, 55],
          [156, 45],
          [321, 45],
        ],
        mint,
        1.5,
      );
      miniArrow(g, 314, 45, 322, 45, mint, 1.5, 4.6);
      g.txt(guard ? 'allowlisted public IP' : 'public egress', 240, 41, mint, 6.5, 'center', 120);
    }

    pill(
      g,
      18,
      123,
      384,
      17,
      pwned
        ? 'SSRF! App fetched internal metadata & leaked cloud IAM credentials'
        : blocked
          ? 'Blocked! Guard stops RFC1918, link-local 169.254/16 & DNS rebinding'
          : guard
            ? 'Public host allowed after verifying resolved IP is non-private'
            : 'Fetches public image — wait until someone passes 169.254.169.254',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    if (pwned) return 'SSRF · unchecked fetch leaks 169.254.169.254 keys';
    if (blocked) return 'Blocked · egress guard rejects link-local metadata';
    return guard ? 'Allowed · example.com passes allowlist + IP check' : 'Unchecked · example.com fetched (no IP guard)';
  },
  {
    tip: 'Click left half to toggle target URL, or right half to toggle egress guard.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'URL: example.com' : 'URL: metadata IP'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Disable egress guard' : 'Enable egress guard'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'domain-allowlisting path-traversal sandboxed-execution',
  },
);

// 5. IDOR Vulnerability
add(
  'IDOR Vulnerability|BOLA|Broken Object Level Authorization',
  'Verify the caller owns a record before returning it by ID',
  'Explain IDOR / BOLA vulnerabilities and object-level ownership checks',
  'Insecure Direct Object Reference (IDOR), also called BOLA, occurs when an API checks that a user is logged in but forgets to verify they own the requested resource ID. Incrementing /orders/501 to /orders/502 exposes another customer record unless ownerId === user.id is enforced.',
  'Does every /resource/:id endpoint check that the caller owns the requested object? Scope queries by ownerId === req.user.id or return 403/404 when the authenticated user does not own the record.',
  [P('Requested URL', 'GET /orders/501 (yours)|GET /orders/502 (Bob)', 1), P('Server check', 'Logged-in only|Check ownerId === user', 0)],
  (g, rawUrl, rawCheck) => {
    const bob = Math.round(rawUrl) === 1;
    const check = Math.round(rawCheck) === 1;
    const pwned = bob && !check;
    const blocked = bob && check;
    const tone = pwned ? pink : mint;
    const status = pwned ? '200 OK · leak!' : blocked ? '403 Forbidden' : '200 OK · yours';

    frame(
      g,
      check ? 'Object-level owner check' : 'IDOR · logged-in check only',
      status,
      tone,
      118,
    );

    // Caller card
    card(g, 18, 40, 118, 74, fade(blue, 0.75), fade(blue, 0.12), 7);
    g.txt('Alice (id = 101)', 77, 51, white, 8, 'center', 106);
    g.txt('session: valid ✓', 77, 63, mint, 6.9, 'center', 106);
    g.r(26, 72, 102, 16, '#0b1020', 4, fade(bob ? pink : blue, 0.5), 0.9);
    g.txt(bob ? 'GET /orders/502' : 'GET /orders/501', 77, 80, bob ? pink : blue, 7, 'center', 94, 'monospace');
    g.txt(bob ? 'tampered 501 -> 502' : 'own order ID', 77, 100, bob ? pink : muted, 6.8, 'center', 106);

    miniArrow(g, 138, 77, 154, 77, bob ? pink : blue, 1.5, 4.8);

    // Server check card
    card(g, 156, 40, 106, 74, fade(tone, 0.8), fade(tone, 0.12), 7);
    g.txt('Server handler', 209, 51, white, 7.9, 'center', 94);
    g.txt('user != null ✓', 209, 63, mint, 6.9, 'center', 94, 'monospace');
    g.txt(
      check ? (bob ? '102 !== 101 ✗' : '101 === 101 ✓') : 'owner: skipped!',
      209,
      76,
      check ? (bob ? pink : mint) : gold,
      6.9,
      'center',
      94,
      'monospace',
    );
    pill(
      g,
      168,
      88,
      82,
      16,
      pwned ? '200 · LEAK' : blocked ? '403 · DENY' : '200 · OK',
      tone,
      ink,
      7.1,
    );

    if (blocked) {
      dashArrow(g, 264, 77, 280, 77, fade(muted, 0.4), 1.2, 4.5);
      crossMark(g, 272, 77, 3.2, mint, 1.7);
    } else {
      miniArrow(g, 264, 77, 280, 77, pwned ? pink : mint, 1.5, 4.8);
    }

    // Orders table
    card(g, 282, 40, 120, 74, fade(muted, 0.4), '#0d1424', 7);
    g.txt('orders table', 342, 50, muted, 7.3, 'center', 106, 'monospace');

    const hit501 = !bob;
    card(
      g,
      290,
      58,
      104,
      22,
      hit501 ? mint : fade(muted, 0.25),
      hit501 ? fade(mint, 0.16) : '#131b2e',
      5,
    );
    g.txt('#501 · Alice (101)', 342, 69, hit501 ? white : muted, 7.1, 'center', 94, 'monospace');

    card(
      g,
      290,
      85,
      104,
      22,
      pwned ? pink : blocked ? mint : fade(muted, 0.25),
      pwned ? fade(pink, 0.22) : blocked ? fade(mint, 0.1) : '#131b2e',
      5,
    );
    g.txt('#502 · Bob (102)', 342, 96, pwned ? white : blocked ? mint : muted, 7.1, 'center', 94, 'monospace');

    pill(
      g,
      18,
      123,
      384,
      17,
      pwned
        ? 'IDOR! Alice changed 501 to 502 and read Bob receipt (no owner check)'
        : blocked
          ? 'Blocked! order.ownerId (102) !== Alice (101) -> 403 Forbidden'
          : check
            ? 'Verified ownerId === 101 before returning Alice order #501'
            : 'Returns #501, but skips owner check — any signed-in user can read #502',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    if (pwned) return 'IDOR · Alice reads Bob order #502 without owner check';
    if (blocked) return '403 · ownerId (102) !== Alice (101) blocks leak';
    return check ? '200 · Alice owns order #501 (verified)' : '200 · #501 returned (owner check missing)';
  },
  {
    tip: 'Click left half to toggle order 501 vs 502, or right half to toggle owner check.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Request /orders/501' : 'Request /orders/502'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Drop owner check' : 'Check ownerId'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'row-level-security authentication-vs-authorization rbac-vs-abac',
  },
);

// 6. Path Traversal
add(
  'Path Traversal|directory traversal|dot-dot-slash',
  'Resolve file paths and confirm they stay inside the allowed directory',
  'Prevent path traversal attacks using path.resolve and prefix checks',
  'Path traversal occurs when a user-supplied filename containing ../ segments escapes the intended upload directory to read arbitrary system files like /etc/passwd. Always resolve the canonical path with path.resolve and verify it starts with the root directory followed by a slash.',
  'Are user filenames passed directly into path.join and fs.readFile? Call path.resolve(root, name) and reject any result that does not start with root + path.sep (after resolving symlinks).',
  [P('Filename param', 'report.pdf|../../etc/passwd', 1), P('Path check', 'path.join only|Resolve + prefix guard', 0)],
  (g, rawFile, rawGuard) => {
    const trav = Math.round(rawFile) === 1;
    const guard = Math.round(rawGuard) === 1;
    const pwned = trav && !guard;
    const blocked = trav && guard;
    const tone = pwned ? pink : mint;
    const status = pwned ? 'Escaped jail!' : blocked ? '403 Blocked' : '200 · report.pdf';

    frame(
      g,
      guard ? 'resolve() + startsWith() jail' : 'path.join() only (no jail check)',
      status,
      tone,
      114,
    );

    // Left: path resolution card
    card(g, 18, 38, 168, 78, fade(tone, 0.7), '#0e1526', 7);
    g.txt('root = "/var/uploads/"', 26, 48, muted, 6.8, 'left', 152, 'monospace');
    g.txt(
      'file = "' + (trav ? '../../etc/passwd' : 'report.pdf') + '"',
      26,
      60,
      trav ? pink : blue,
      6.8,
      'left',
      152,
      'monospace',
    );
    g.txt(
      guard ? 'path.resolve(root, file)' : 'path.join(root, file)',
      26,
      72,
      white,
      6.7,
      'left',
      152,
      'monospace',
    );
    g.r(26, 80, 152, 16, '#0b1020', 4, fade(tone, 0.55), 0.9);
    g.txt(
      trav ? '-> /etc/passwd' : '-> /var/uploads/report.pdf',
      102,
      88,
      trav ? pink : mint,
      6.8,
      'center',
      144,
      'monospace',
    );
    g.txt(
      guard ? (trav ? 'startsWith(root) = false' : 'startsWith(root) = true') : 'no prefix check!',
      102,
      106,
      guard ? mint : gold,
      6.8,
      'center',
      152,
      'monospace',
    );

    // Right: filesystem tree with jail box
    card(g, 200, 38, 202, 78, fade(muted, 0.4), '#0d1424', 7);
    g.txt('/', 214, 48, muted, 7.6, 'left', 20, 'monospace');
    g.p(
      [
        [217, 53],
        [217, 73],
        [226, 73],
      ],
      fade(muted, 0.45),
      1,
    );
    g.p(
      [
        [217, 61],
        [226, 61],
      ],
      fade(muted, 0.45),
      1,
    );
    g.txt('etc/', 230, 61, trav ? pink : muted, 7.1, 'left', 34, 'monospace');
    pill(
      g,
      266,
      54,
      106,
      14,
      'passwd' + (pwned ? ' · READ!' : blocked ? ' · DENIED' : ''),
      pwned ? fade(pink, 0.25) : blocked ? fade(mint, 0.14) : '#161f35',
      pwned ? pink : blocked ? mint : fade(muted, 0.55),
      6.7,
      pwned ? pink : blocked ? fade(mint, 0.6) : null,
    );
    g.txt('var/', 230, 73, muted, 7.1, 'left', 34, 'monospace');

    // Dashed green jail box around /var/uploads/
    dashRect(g, 224, 81, 168, 29, mint, fade(mint, 0.08), 5, 1.2, [3, 2]);
    g.txt('uploads/  (jail root)', 232, 89, mint, 6.6, 'left', 150, 'monospace');
    pill(
      g,
      234,
      95,
      86,
      12,
      'report.pdf',
      !trav ? fade(mint, 0.24) : '#161f35',
      !trav ? mint : fade(muted, 0.55),
      6.5,
      !trav ? fade(mint, 0.7) : null,
    );

    // Escape arrow on right edge of tree
    if (trav) {
      if (guard) {
        g.p(
          [
            [378, 92],
            [378, 82],
          ],
          mint,
          1.4,
        );
        crossMark(g, 378, 81, 3.2, mint, 1.8);
        g.txt('..', 385, 92, muted, 6.4, 'left', 14, 'monospace');
      } else {
        miniArrow(g, 382, 92, 382, 62, pink, 1.6, 4.8);
        g.txt('..', 387, 77, pink, 6.4, 'left', 14, 'monospace');
      }
    }

    pill(
      g,
      18,
      123,
      384,
      17,
      pwned
        ? 'Traversal! ../../ climbs out of /var/uploads/ to read /etc/passwd'
        : blocked
          ? 'Blocked! full.startsWith("/var/uploads/") rejects /etc/passwd (403)'
          : guard
            ? 'Resolved path stays inside /var/uploads/ jail -> 200 OK'
            : 'Serves report.pdf, but path.join alone honors ../ escapes',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    if (pwned) return 'Path traversal · ../../ escapes to /etc/passwd';
    if (blocked) return '403 · resolve + prefix guard stops ../../ escape';
    return guard ? '200 · report.pdf verified inside jail root' : '200 · path.join alone has no boundary guard';
  },
  {
    tip: 'Click left half to toggle filename, or right half to toggle prefix guard.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'File: report.pdf' : 'File: ../../etc/passwd'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Use path.join only' : 'Add prefix guard'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'command-injection server-side-request-forgery',
  },
);

// 7. Clickjacking
add(
  'Clickjacking|UI redressing|frame-ancestors|X-Frame-Options',
  'Prevent hostile sites from hiding your page inside a transparent iframe',
  'Explain clickjacking and CSP frame-ancestors protection',
  'Clickjacking tricks users into clicking a sensitive button on your site by layering it inside an invisible (opacity: 0) iframe directly above a harmless decoy button. Setting the CSP header frame-ancestors none (or X-Frame-Options: DENY) stops browsers from embedding the page.',
  'Can an external site embed your authenticated pages inside an iframe? Send Content-Security-Policy: frame-ancestors none (and X-Frame-Options: DENY for legacy browsers) on sensitive routes.',
  [P('Frame header', 'None (embeddable)|frame-ancestors none', 0), P('Iframe opacity', 'Hidden (0% — attack)|Revealed (55% — xray)', 0)],
  (g, rawHeader, rawXray) => {
    const blocked = Math.round(rawHeader) === 1;
    const xray = Math.round(rawXray) === 1;
    const tone = blocked ? mint : pink;
    const status = blocked ? 'Iframe blocked!' : xray ? 'X-ray · 55% trap!' : 'Hidden trap · 0%';

    frame(
      g,
      blocked ? "CSP: frame-ancestors 'none'" : 'No frame header (embeddable)',
      status,
      tone,
      114,
    );

    // Left: decoy browser page
    card(g, 18, 38, 232, 78, fade(blocked ? mint : pink, 0.7), '#0d1424', 7);
    g.r(18, 38, 232, 14, '#18223a', 6);
    g.txt('evil.com/giveaway', 134, 45, muted, 6.8, 'center', 200, 'monospace');
    g.txt('You won a free laptop!', 134, 59, white, 7.8, 'center', 210);

    // Decoy button + overlaid iframe (kept text-disjoint for crisp readability)
    if (!blocked && !xray) {
      g.r(58, 72, 152, 26, gold, 6);
      g.txt('Claim Free Prize!', 134, 85, ink, 8.6, 'center', 140);
      dashRect(g, 42, 67, 184, 36, fade(pink, 0.45), null, 6, 1, [3, 3]);
      g.txt('invisible <iframe> (opacity: 0%)', 134, 109, fade(pink, 0.75), 6.5, 'center', 210);
    } else if (!blocked && xray) {
      g.r(58, 72, 152, 26, fade(gold, 0.3), 6);
      g.r(42, 67, 184, 36, fade(pink, 0.42), 6, pink, 1.4);
      g.txt('<iframe> bank.com/delete', 134, 76, white, 6.8, 'center', 170, 'monospace');
      pill(g, 74, 84, 120, 14, 'DELETE ACCOUNT', pink, ink, 7);
      g.txt('x-ray 55% · over "Claim Free Prize"', 134, 109, pink, 6.5, 'center', 210);
    } else if (blocked && !xray) {
      g.r(58, 72, 152, 26, gold, 6);
      g.txt('Claim Free Prize!', 134, 85, ink, 8.6, 'center', 140);
      dashRect(g, 42, 67, 184, 36, fade(mint, 0.55), null, 6, 1, [3, 3]);
      g.txt('iframe refused to load (0%)', 134, 109, mint, 6.5, 'center', 210);
    } else {
      g.r(58, 72, 152, 26, fade(gold, 0.25), 6);
      g.r(42, 67, 184, 36, fade(mint, 0.22), 6, mint, 1.4);
      g.txt('bank.com refused to connect', 134, 85, white, 7.6, 'center', 172);
      g.txt('x-ray 55% · blocked by CSP', 134, 109, mint, 6.5, 'center', 210);
    }

    // Mouse cursor pointing near right side of button (clear of text)
    const cx = 194;
    const cy = 89;
    g.p(
      [
        [cx, cy],
        [cx, cy + 12],
        [cx + 3.5, cy + 9],
        [cx + 6.5, cy + 13],
        [cx + 8.5, cy + 11.5],
        [cx + 5.5, cy + 7.5],
        [cx + 9.5, cy + 7.5],
      ],
      white,
      0,
    );

    // Right: click impact card
    card(g, 262, 38, 140, 78, fade(tone, 0.85), fade(tone, 0.13), 7);
    g.txt('Click target', 332, 49, white, 8, 'center', 126);
    g.txt('Sees: Claim Free Prize', 332, 62, gold, 6.9, 'center', 128);
    g.txt(
      blocked ? 'Hits: decoy only' : 'Hits: DELETE ACCOUNT',
      332,
      74,
      blocked ? mint : pink,
      6.9,
      'center',
      128,
    );
    g.txt(
      'Opacity: ' + (xray ? '55% (x-ray)' : '0% (hidden)'),
      332,
      86,
      muted,
      6.8,
      'center',
      128,
    );
    pill(
      g,
      276,
      95,
      112,
      15,
      blocked ? 'SAFE · REFUSED' : 'CLICK HIJACKED!',
      tone,
      ink,
      6.9,
    );

    pill(
      g,
      18,
      123,
      384,
      17,
      blocked
        ? "CSP frame-ancestors 'none' stops evil.com from embedding bank.com"
        : xray
          ? 'At 55% opacity you can see bank.com/delete aligned over the prize button'
          : 'At 0% opacity the victim clicks DELETE ACCOUNT thinking it claims a prize',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    if (blocked) return 'CSP frame-ancestors none · blocks iframe embed';
    return xray ? 'Clickjacking · x-ray reveals bank.com/delete iframe' : 'Clickjacking · 0% iframe hijacks prize button click';
  },
  {
    tip: 'Click left half to toggle frame-ancestors header, or right half to toggle x-ray opacity.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Remove frame header' : 'Add frame-ancestors'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Hide iframe (0%)' : 'Reveal x-ray (55%)'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'content-security-policy csrf-protection',
  },
);

// 8. Timing Attack
add(
  'Timing Attack|constant-time comparison|side-channel leak',
  'Compare secrets in constant time so response duration leaks no characters',
  'Explain timing attacks and why timingSafeEqual prevents them',
  'Standard string equality (===) returns as soon as it sees the first mismatched character, so longer matching prefixes take measurably longer. An attacker can recover a secret one character at a time unless you use a constant-time comparison such as crypto.timingSafeEqual.',
  'Are you comparing HMAC signatures, API keys, or reset tokens with ===? Switch to crypto.timingSafeEqual on equal-length buffers so every comparison takes the same time regardless of match length.',
  [R('Matching prefix', 0, 6, 4, 'chars'), P('Comparison', 'Early exit (===)|Constant-time (timingSafe)', 0)],
  (g, rawMatch, rawConst) => {
    const match = clamp(Math.round(rawMatch), 0, 6);
    const constTime = Math.round(rawConst) === 1;
    const secret = 's9k4m2';
    const wrong = 'x0q8r7';
    const curUs = constTime ? 14 : 2 + match * 2;
    const tone = constTime ? mint : pink;

    frame(
      g,
      constTime ? 'Constant-time (timingSafeEqual)' : 'Early exit (===) · leaks prefix',
      constTime ? 'Flat 14 µs · safe' : curUs + ' µs · leaks!',
      tone,
      118,
    );

    // Left: secret vs guess breakdown
    card(g, 18, 38, 122, 78, fade(tone, 0.7), '#0e1526', 7);
    g.txt('secret: s9k4m2', 79, 49, muted, 7.2, 'center', 108, 'monospace');
    g.txt('guess (' + match + '/6 match):', 79, 61, white, 7, 'center', 108);

    for (let i = 0; i < 6; i++) {
      const bx = 25 + i * 18;
      const isMatch = i < match;
      const isStop = !constTime && i === match;
      const ch = isMatch ? secret[i] : wrong[i];
      let bg = '#161f35';
      let fg = fade(muted, 0.5);
      let stroke = null;
      if (constTime) {
        bg = isMatch ? fade(blue, 0.25) : fade(blue, 0.1);
        fg = isMatch ? white : blue;
        stroke = fade(mint, 0.55);
      } else if (isMatch) {
        bg = fade(mint, 0.22);
        fg = mint;
        stroke = fade(mint, 0.65);
      } else if (isStop) {
        bg = fade(pink, 0.28);
        fg = pink;
        stroke = pink;
      }
      g.r(bx, 69, 15, 16, bg, 3, stroke, 1);
      g.txt(ch, bx + 7.5, 77, fg, 7.6, 'center', 12, 'monospace');
    }

    g.txt(
      constTime ? 'checks all 6 bytes' : match === 6 ? 'matched all 6 bytes!' : 'exits at byte ' + (match + 1),
      79,
      95,
      tone,
      6.9,
      'center',
      110,
    );
    g.txt('time: ' + curUs + ' µs', 79, 106, white, 7.2, 'center', 110, 'monospace');

    // Right: 7-bar timing chart (0..6 matching chars)
    card(g, 148, 38, 254, 78, fade(muted, 0.4), '#0d1424', 7);
    const baseY = 98;
    const maxH = 42;
    g.txt('14µs', 171, baseY - maxH, muted, 6.2, 'right', 20, 'monospace');
    g.txt('7µs', 171, baseY - maxH / 2, muted, 6.2, 'right', 20, 'monospace');
    g.txt('0', 171, baseY, muted, 6.2, 'right', 20, 'monospace');
    dashLine(g, 175, baseY - maxH, 392, baseY - maxH, fade(muted, 0.22), 0.8, [2, 2]);
    dashLine(g, 175, baseY - maxH / 2, 392, baseY - maxH / 2, fade(muted, 0.16), 0.8, [2, 2]);
    g.p(
      [
        [175, baseY],
        [392, baseY],
      ],
      fade(muted, 0.45),
      1,
    );

    for (let i = 0; i <= 6; i++) {
      const us = constTime ? 14 : 2 + i * 2;
      const h = (us / 14) * maxH;
      const bx = 180 + i * 30;
      const bw = 20;
      const active = i === match;
      const fill = constTime
        ? active
          ? mint
          : fade(blue, 0.35)
        : active
          ? pink
          : fade(pink, 0.32);
      g.r(bx, baseY - h, bw, h, fill, 3);
      if (active) {
        g.txt(us + 'µs', bx + bw / 2, baseY - h - 6, tone, 6.5, 'center', 26, 'monospace');
      }
      g.txt(String(i), bx + bw / 2, baseY + 8, active ? white : muted, 6.8, 'center', 18, 'monospace');
    }

    pill(
      g,
      18,
      123,
      384,
      17,
      constTime
        ? 'Flat 14 µs for 0–6 matches — attacker learns zero prefix bits'
        : 'Slope 2 -> 14 µs leaks each right byte (' + match + ' match = ' + curUs + ' µs)',
      fade(tone, 0.14),
      tone,
      7.3,
      fade(tone, 0.45),
    );

    return constTime
      ? 'Constant-time · flat 14 µs hides ' + match + '/6 match'
      : 'Early exit · ' + match + '/6 match takes ' + curUs + ' µs (leaks)';
  },
  {
    tip: 'Click a bar (0–6) to set matching prefix, or click the left card to toggle comparison.',
    point: (x, _y, oa, ob) => {
      if (x < 146) return [oa, 1 - Math.round(ob)];
      return [clamp(Math.round((x - 190) / 30), 0, 6), ob];
    },
    actions: [
      ['Next match +1', (a, b) => [(Math.round(a) + 1) % 7, b]],
      [(_a, b) => (Math.round(b) ? 'Use early exit (===)' : 'Use timingSafeEqual'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'hmac-signature hashing-vs-encryption',
  },
);

// 9. Command Injection
add(
  'Command Injection|shell injection|execFile|argument array',
  'Pass arguments as an array instead of interpolating into a shell string',
  'Prevent command injection by replacing exec with execFile argument arrays',
  'Command injection happens when untrusted input is interpolated into a shell command string passed to exec, letting metacharacters like ; or | spawn extra commands. Calling execFile (or spawn without a shell) passes an explicit argv array directly to the OS so special characters stay literal.',
  'Are you invoking exec() with interpolated user strings? Switch to execFile() or spawn() with shell: false and pass each argument separately in an array.',
  [P('Invocation', 'exec (shell string)|execFile (arg array)', 0), P('Filename', 'cat.png|cat.png; cat /etc/hosts', 1)],
  (g, rawSafe, rawFile) => {
    const safe = Math.round(rawSafe) === 1;
    const evil = Math.round(rawFile) === 1;
    const pwned = !safe && evil;
    const tone = pwned ? pink : mint;
    const status = pwned ? '2nd cmd ran (RCE)!' : safe && evil ? '1 literal arg · safe' : '1 cmd · safe';

    frame(
      g,
      safe ? 'execFile · direct OS argv[]' : 'exec · runs via /bin/sh -c',
      status,
      tone,
      118,
    );

    // Code call bar
    card(g, 18, 36, 384, 20, fade(safe ? blue : gold, 0.55), '#0b1020', 5);
    g.txt(
      safe
        ? 'execFile("convert", [' + (evil ? '"cat.png; cat /etc/hosts"' : '"cat.png"') + '])'
        : 'exec("convert " + ' + (evil ? '"cat.png; cat /etc/hosts"' : '"cat.png"') + ')',
      26,
      46,
      safe ? blue : gold,
      7.1,
      'left',
      368,
      'monospace',
    );

    // Parsed execution card
    card(g, 18, 62, 384, 54, fade(tone, 0.65), '#0e1526', 6);
    if (pwned) {
      g.txt('/bin/sh parses ";" and splits into 2 separate commands:', 26, 73, pink, 7.3, 'left', 368);
      card(g, 26, 82, 146, 26, fade(blue, 0.7), fade(blue, 0.14), 5);
      g.txt('1. convert cat.png', 99, 95, white, 7.5, 'center', 134, 'monospace');
      pill(g, 178, 87, 18, 16, ';', pink, ink, 8.2);
      card(g, 202, 82, 192, 26, pink, fade(pink, 0.22), 5);
      g.txt('2. cat /etc/hosts  (RCE!)', 298, 95, white, 7.5, 'center', 180, 'monospace');
    } else if (!safe) {
      g.txt('/bin/sh runs 1 command — shell parser is still active:', 26, 73, gold, 7.3, 'left', 368);
      card(g, 26, 82, 180, 26, fade(gold, 0.7), fade(gold, 0.14), 5);
      g.txt('1. convert cat.png', 116, 95, white, 7.6, 'center', 166, 'monospace');
      g.txt('metachars ; | & $() will execute!', 218, 95, gold, 7.1, 'left', 174);
    } else {
      g.txt('OS spawns binary directly — no /bin/sh, fixed argv[]:', 26, 73, mint, 7.3, 'left', 368);
      card(g, 26, 82, 108, 26, fade(mint, 0.75), fade(mint, 0.14), 5);
      g.txt('argv[0]: convert', 80, 95, white, 7.3, 'center', 96, 'monospace');
      card(g, 142, 82, 252, 26, fade(blue, 0.75), fade(blue, 0.16), 5);
      g.txt(
        evil ? 'argv[1]: "cat.png; cat /etc/hosts"' : 'argv[1]: "cat.png"',
        268,
        95,
        white,
        7.3,
        'center',
        238,
        'monospace',
      );
    }

    pill(
      g,
      18,
      123,
      384,
      17,
      pwned
        ? 'Shell injection! /etc/hosts printed right after convert finishes'
        : safe && evil
          ? 'File not found · ";" treated as a harmless literal filename character'
          : safe
            ? 'No shell invoked — even malicious filenames stay inside argv[1]'
            : 'Safe only while filenames contain no shell metacharacters',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    if (pwned) return 'exec · ";" splits string and runs cat /etc/hosts';
    if (safe && evil) return 'execFile · ";" stays literal in argv[1] (safe)';
    return safe ? 'execFile · passes argv[] with no shell' : 'exec · runs via /bin/sh (vulnerable to ;)';
  },
  {
    tip: 'Click left half to toggle exec vs execFile, or right half to toggle payload.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Use exec (shell)' : 'Use execFile (argv)'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'File: cat.png' : 'Inject ; cat /etc/hosts'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'sql-injection path-traversal sandboxed-execution',
  },
);

// 10. Open Redirect
add(
  'Open Redirect|unvalidated redirect|phishing redirect',
  'Restrict post-login redirects to safe relative paths on your own origin',
  'Prevent open redirect phishing using a relative path allowlist',
  'An open redirect sends users to an arbitrary URL supplied in a query parameter such as ?next=, letting attackers craft trusted bank.com login links that bounce victims to a phishing clone. Accept only allowlisted relative paths starting with a single slash (rejecting //host and full URLs).',
  'Does your login or OAuth flow redirect to an unvalidated ?next= or returnTo URL? Allow only local paths matching ^/[^/] (or an explicit host allowlist) and fall back to /dashboard on invalid values.',
  [P('?next= param', '/dashboard|https://evil.com', 1), P('Validation', 'Unchecked redirect|Relative path allowlist', 0)],
  (g, rawNext, rawGuard) => {
    const evil = Math.round(rawNext) === 1;
    const guard = Math.round(rawGuard) === 1;
    const pwned = evil && !guard;
    const blocked = evil && guard;
    const tone = pwned ? pink : mint;
    const status = pwned ? '302 -> evil.com!' : blocked ? 'Fallback -> /dash' : '302 -> /dashboard';

    frame(
      g,
      guard ? 'Relative-path allowlist' : 'Unchecked 302 redirect',
      status,
      tone,
      118,
    );

    // Login link card
    card(g, 18, 42, 126, 70, fade(blue, 0.75), fade(blue, 0.12), 7);
    g.txt('bank.com/login', 81, 53, white, 7.9, 'center', 112, 'monospace');
    g.txt('?next= parameter:', 81, 66, muted, 6.8, 'center', 112);
    pill(
      g,
      26,
      74,
      110,
      16,
      evil ? 'https://evil.com' : '/dashboard',
      fade(evil ? pink : blue, 0.22),
      evil ? pink : blue,
      6.9,
      fade(evil ? pink : blue, 0.6),
    );
    g.txt(evil ? 'trusted domain bait!' : 'same-origin path', 81, 100, evil ? pink : muted, 6.7, 'center', 112);

    miniArrow(g, 146, 77, 162, 77, evil ? pink : blue, 1.5, 4.8);

    // Server check card
    card(g, 164, 42, 96, 70, fade(guard ? mint : gold, 0.8), '#0e1526', 7);
    g.txt('302 Location', 212, 53, white, 7.8, 'center', 84);
    g.txt(
      guard ? 'startsWith("/")' : 'no validation',
      212,
      66,
      guard ? mint : gold,
      6.7,
      'center',
      84,
      'monospace',
    );
    g.txt(
      guard ? '&& !startsWith("//")' : 'trusts ?next=',
      212,
      77,
      guard ? mint : muted,
      6.5,
      'center',
      86,
      'monospace',
    );
    pill(
      g,
      176,
      88,
      72,
      15,
      blocked ? 'FALLBACK' : 'REDIRECT',
      blocked ? mint : pwned ? pink : blue,
      ink,
      6.9,
    );

    // Destination 1: bank.com/dashboard
    const goBank = !pwned;
    card(
      g,
      288,
      38,
      114,
      34,
      fade(goBank ? mint : muted, goBank ? 0.85 : 0.3),
      goBank ? fade(mint, 0.16) : '#131b2e',
      6,
    );
    g.txt('bank.com/dashboard', 345, 50, goBank ? white : muted, 7.1, 'center', 102, 'monospace');
    g.txt(blocked ? 'safe fallback ✓' : goBank ? 'real app ✓' : 'skipped', 345, 62, goBank ? mint : muted, 6.6, 'center', 102);

    // Destination 2: evil.com
    card(
      g,
      288,
      82,
      114,
      34,
      fade(pwned ? pink : muted, pwned ? 0.9 : 0.3),
      pwned ? fade(pink, 0.22) : '#131b2e',
      6,
    );
    g.txt('evil.com', 345, 94, pwned ? white : muted, 7.4, 'center', 102, 'monospace');
    g.txt(pwned ? 'fake login clone!' : blocked ? 'rejected ✗' : 'not reached', 345, 106, pwned ? pink : muted, 6.6, 'center', 102);

    // Routing arrows
    if (goBank) {
      miniArrow(g, 262, 68, 286, 56, mint, 1.6, 4.8);
      dashArrow(g, 262, 86, 286, 98, fade(muted, 0.3), 1, 4.2);
      if (blocked) crossMark(g, 274, 92, 2.8, mint, 1.6);
    } else {
      dashArrow(g, 262, 68, 286, 56, fade(muted, 0.3), 1, 4.2);
      miniArrow(g, 262, 86, 286, 98, pink, 1.6, 4.8);
    }

    pill(
      g,
      18,
      123,
      384,
      17,
      pwned
        ? 'Open redirect! bank.com bounces victim straight to evil.com clone'
        : blocked
          ? 'Blocked! External URL (and //evil.com) falls back to /dashboard'
          : guard
            ? 'Relative path /dashboard passes allowlist (blocks //evil.com too)'
            : 'Redirects to /dashboard, but will bounce to any external ?next=',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    if (pwned) return 'Open redirect · bank.com 302s victim to evil.com';
    if (blocked) return 'Blocked · external ?next= falls back to /dashboard';
    return guard ? '302 · /dashboard verified as local relative path' : '302 · /dashboard (no redirect validation)';
  },
  {
    tip: 'Click left half to toggle ?next= URL, or right half to toggle redirect allowlist.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Next: /dashboard' : 'Next: https://evil.com'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Disable validation' : 'Enable allowlist'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'passkeys-webauthn http-redirects domain-allowlisting',
  },
);
