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
  floor,
  handle,
  card,
  pill,
  segToggle,
  meter,
  dashLine,
} from './kit.js';

const add = collection('security', 'HTTP & APIs');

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

function dashArrow(g, x1, y1, x2, y2, color, w = 1.2, head = 5) {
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

add(
  'HTTP Methods|GET POST PUT PATCH DELETE|safe and idempotent',
  'Match HTTP verbs to safety, idempotency, and retry behavior',
  'Compare safe and idempotent HTTP methods when retrying requests',
  'HTTP methods declare whether a call is safe (read-only), idempotent (repeating it leaves server state unchanged), and cacheable. Retrying GET, PUT, or DELETE converges on one state, while retrying POST creates duplicates unless guarded by an idempotency key.',
  'What happens if a client retries this endpoint after a network timeout? Use GET for reads, PUT or DELETE for idempotent changes, and attach an Idempotency-Key to retried POSTs.',
  [P('Method', 'GET|POST|PUT|PATCH|DELETE', 1), P('Send count', 'Send 1×|Send 2× (retry)', 1)],
  (g, rawMethod, rawRetry) => {
    const m = clamp(Math.round(rawMethod), 0, 4);
    const retry = clamp(Math.round(rawRetry), 0, 1) === 1;
    const specs = [
      {
        verb: 'GET',
        req: 'GET /orders/1',
        col: blue,
        safe: 'Yes',
        idemp: 'Yes',
        cache: 'Yes',
        sTone: mint,
        verdict: retry ? 'Unchanged · safe retry ✓' : 'Read-only · 200 OK',
        note: 'Never mutate server state on GET — crawlers & caches repeat it',
        foot1: 'GET · safe, idempotent, and cacheable read',
        foot2: 'GET ×2 · safe retry, server state untouched',
      },
      {
        verb: 'POST',
        req: 'POST /orders',
        col: pink,
        safe: 'No',
        idemp: 'No',
        cache: 'No',
        sTone: retry ? pink : gold,
        verdict: retry ? 'Duplicate created! ✗' : '1 order created · 201',
        note: 'Add an Idempotency-Key header before retrying POST',
        foot1: 'POST · creates resource, not idempotent on retry',
        foot2: 'POST ×2 · creates Order #1 and #2 without a key!',
      },
      {
        verb: 'PUT',
        req: 'PUT /orders/1',
        col: gold,
        safe: 'No',
        idemp: 'Yes',
        cache: 'No',
        sTone: mint,
        verdict: retry ? 'Same final state ✓' : 'Full row replaced · 200',
        note: 'PUT replaces the whole representation, so repeats match',
        foot1: 'PUT · full replacement, idempotent if repeated',
        foot2: 'PUT ×2 · overwrites same row, state stays {qty:3}',
      },
      {
        verb: 'PATCH',
        req: 'PATCH /orders/1',
        col: lilac,
        safe: 'No',
        idemp: 'Maybe',
        cache: 'No',
        sTone: retry ? gold : lilac,
        verdict: retry ? 'Set = same · +1 = +2!' : 'Partial update · 200',
        note: 'PATCH is idempotent for {qty:3}, not for {qty:+1}',
        foot1: 'PATCH · partial edit, idempotency depends on op',
        foot2: 'PATCH ×2 · safe for set, drifts for relative +1',
      },
      {
        verb: 'DELETE',
        req: 'DELETE /orders/1',
        col: mint,
        safe: 'No',
        idemp: 'Yes',
        cache: 'No',
        sTone: mint,
        verdict: retry ? 'Still absent (404/204) ✓' : 'Removed · 204',
        note: 'Status may flip 204 → 404, but final state stays empty',
        foot1: 'DELETE · removes resource, idempotent on state',
        foot2: 'DELETE ×2 · resource stays absent (204 then 404)',
      },
    ];
    const sp = specs[m];

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 250, 19, ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], m, sp.col, 7.5);
    segToggle(g, 276, 13, 126, 19, ['Send 1×', 'Send 2×'], retry ? 1 : 0, retry ? sp.sTone : blue, 7.5);

    // Left property card
    card(g, 18, 41, 152, 76, fade(sp.col, 0.75), '#141e33', 7);
    pill(g, 28, 49, 132, 19, sp.req, sp.col, ink, 8);
    const props = [
      ['Safe', sp.safe],
      ['Idemp.', sp.idemp],
      ['Cache', sp.cache],
    ];
    props.forEach(([lbl, val], i) => {
      const px = 26 + i * 47;
      const vc = val === 'Yes' ? mint : val === 'Maybe' ? gold : muted;
      g.txt(lbl, px + 21, 80, muted, 7, 'center', 42);
      pill(g, px, 88, 42, 18, val, fade(vc, val === 'No' ? 0.14 : 0.2), vc, 7.2, fade(vc, val === 'No' ? 0.3 : 0.6));
    });

    // Request arrows
    if (retry) {
      miniArrow(g, 173, 69, 207, 69, sp.col, 1.5, 4.8);
      g.txt('×1', 189, 60, muted, 7, 'center', 24, 'monospace');
      miniArrow(g, 173, 91, 207, 91, sp.sTone, 1.6, 4.8);
      g.txt('×2', 189, 100, sp.sTone, 7, 'center', 24, 'monospace');
    } else {
      miniArrow(g, 173, 79, 207, 79, sp.col, 1.6, 5);
      g.txt('×1', 189, 69, muted, 7, 'center', 24, 'monospace');
    }

    // Right server state card
    card(g, 210, 41, 192, 76, fade(sp.sTone, 0.8), fade(sp.sTone, 0.09), 7);
    g.txt('State after ' + (retry ? '2 calls' : '1 call'), 220, 52, muted, 7.3, 'left', 140);
    if (m === 0) {
      pill(g, 222, 63, 168, 22, '{ id: 1, qty: 1 }', '#0b1020', blue, 7.8, fade(blue, 0.5));
    } else if (m === 1) {
      pill(g, 222, 63, 78, 22, 'Order #1', fade(mint, 0.18), mint, 7.6, fade(mint, 0.55));
      if (retry) {
        pill(g, 308, 63, 82, 22, 'Order #2 !', pink, ink, 7.6);
      } else {
        dashRect(g, 308, 63, 82, 22, fade(muted, 0.28), '#121827', 11);
        g.txt('no dup', 349, 74, muted, 7, 'center', 64);
      }
    } else if (m === 2) {
      pill(g, 222, 63, 168, 22, '{ id: 1, qty: 3 }', '#0b1020', mint, 7.8, fade(mint, 0.55));
    } else if (m === 3) {
      pill(
        g,
        222,
        63,
        168,
        22,
        retry ? 'qty: 3 (+1) or 2 (set)' : 'qty: 2 (updated)',
        '#0b1020',
        retry ? gold : lilac,
        7.4,
        fade(retry ? gold : lilac, 0.55),
      );
    } else {
      dashRect(g, 222, 63, 168, 22, fade(mint, 0.5), '#0b1020', 11);
      g.txt('[ ]  0 rows', 306, 74, mint, 7.8, 'center', 140, 'monospace');
    }
    pill(
      g,
      222,
      92,
      168,
      17,
      sp.verdict,
      retry && m === 1 ? pink : fade(sp.sTone, 0.18),
      retry && m === 1 ? ink : sp.sTone,
      7.3,
      retry && m === 1 ? null : fade(sp.sTone, 0.5),
    );

    // Bottom takeaway pill
    pill(g, 18, 124, 384, 17, sp.note, fade(sp.col, 0.14), sp.col, 7.4, fade(sp.col, 0.45));

    return retry ? sp.foot2 : sp.foot1;
  },
  {
    tip: 'Pick an HTTP method at top, and click Send 1×/2× or the diagram to test retries.',
    point: (x, y, oa, ob) => {
      if (y < 36 && x < 272) return [clamp(floor((x - 18) / 50), 0, 4), Math.round(ob)];
      if (y < 36) return [Math.round(oa), x < 339 ? 0 : 1];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Next method', (a, b) => [(Math.round(a) + 1) % 5, b]],
      ['Toggle retry', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'idempotency http-status-codes',
  },
);

add(
  'HTTP Status Codes|2xx 3xx 4xx 5xx|status code families',
  'Signal outcome, blame, and retryability using standard HTTP status codes',
  'Choose the right 2xx 3xx 4xx or 5xx HTTP status code',
  'HTTP status codes group responses into four operational families: 2xx success, 3xx redirection, 4xx caller errors, and 5xx server failures. Returning the accurate code lets browsers, caches, and retry logic decide whether to display, follow, fix, or back off.',
  'Is a failure caused by the caller’s request or a transient server fault? Return 4xx when the caller must change input or auth, and 5xx when retrying with backoff may succeed.',
  [P('Family', '2xx Success|3xx Redirect|4xx Client err|5xx Server err', 2), P('Example', 'Primary|Secondary', 0)],
  (g, rawFam, rawEx) => {
    const fam = clamp(Math.round(rawFam), 0, 3);
    const sec = clamp(Math.round(rawEx), 0, 1) === 1;
    const families = [
      {
        tab: '2xx Success',
        col: mint,
        items: [
          {
            code: '200',
            phrase: 'OK',
            title: 'Request succeeded',
            desc: 'Standard response with body for GET, PUT, or POST.',
            fault: 'Caller fault: No',
            retry: 'Retry: If idempotent',
            fCol: mint,
            rCol: blue,
            hint: 'Return 204 No Content when there is no response body',
          },
          {
            code: '201',
            phrase: 'Created',
            title: 'New resource stored',
            desc: 'Include a Location header pointing to the created URL.',
            fault: 'Caller fault: No',
            retry: 'Retry: Needs key',
            fCol: mint,
            rCol: gold,
            hint: 'Pair 201 with Location: /orders/42 and the saved object',
          },
        ],
      },
      {
        tab: '3xx Redirect',
        col: blue,
        items: [
          {
            code: '301',
            phrase: 'Moved Perm.',
            title: 'Permanent redirect',
            desc: 'Resource lives at a new URL; browsers & caches update.',
            fault: 'Caller fault: No',
            retry: 'Retry: Follow URL',
            fCol: mint,
            rCol: blue,
            hint: 'Use 308 instead of 301 when preserving POST method matters',
          },
          {
            code: '304',
            phrase: 'Not Modified',
            title: 'Cached copy still fresh',
            desc: 'Sent with empty body after matching ETag or timestamp.',
            fault: 'Caller fault: No',
            retry: 'Retry: Use cache',
            fCol: mint,
            rCol: mint,
            hint: 'Saves full payload bandwidth — browser reuses cached bytes',
          },
        ],
      },
      {
        tab: '4xx Client err',
        col: gold,
        items: [
          {
            code: '401',
            phrase: 'Unauthorized',
            title: 'Auth missing / expired',
            desc: 'Caller must sign in or refresh token before retrying.',
            fault: 'Caller fault: Yes',
            retry: 'Retry: After login',
            fCol: pink,
            rCol: gold,
            hint: '401 = who are you? · 403 Forbidden = logged in, not allowed',
          },
          {
            code: '429',
            phrase: 'Too Many Req',
            title: 'Rate limit exceeded',
            desc: 'Client sent too many requests in the current window.',
            fault: 'Caller fault: Yes',
            retry: 'Retry: After wait',
            fCol: gold,
            rCol: gold,
            hint: 'Always send and honor the Retry-After response header',
          },
        ],
      },
      {
        tab: '5xx Server err',
        col: pink,
        items: [
          {
            code: '502',
            phrase: 'Bad Gateway',
            title: 'Upstream failed',
            desc: 'Proxy received an invalid reply from an origin server.',
            fault: 'Caller fault: No',
            retry: 'Retry: Yes + backoff',
            fCol: mint,
            rCol: mint,
            hint: 'Transient proxy error — retry with exponential backoff + jitter',
          },
          {
            code: '503',
            phrase: 'Unavailable',
            title: 'Server overloaded',
            desc: 'Service is down for maintenance or shed load briefly.',
            fault: 'Caller fault: No',
            retry: 'Retry: Yes + wait',
            fCol: mint,
            rCol: mint,
            hint: 'Emit Retry-After so callers pause instead of hammering',
          },
        ],
      },
    ];
    const f = families[fam];
    const ex = f.items[sec ? 1 : 0];

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    families.forEach((item, i) => {
      const tx = 18 + i * 97;
      const on = i === fam;
      pill(
        g,
        tx,
        13,
        92,
        19,
        item.tab,
        on ? item.col : fade(item.col, 0.14),
        on ? ink : item.col,
        7.5,
        on ? null : fade(item.col, 0.4),
      );
    });

    // Main detail card
    card(g, 18, 40, 384, 78, fade(f.col, 0.8), fade(f.col, 0.08), 7);
    card(g, 28, 49, 88, 60, fade(f.col, 0.85), '#0e1526', 6);
    g.txt(ex.code, 72, 70, f.col, 22, 'center', 76, 'monospace');
    g.txt(ex.phrase, 72, 95, white, 7.6, 'center', 78);

    g.txt(ex.title, 128, 57, white, 9.2, 'left', 136);
    segToggle(g, 272, 48, 120, 18, [f.items[0].code, f.items[1].code], sec ? 1 : 0, f.col, 7.6);
    g.txt(ex.desc, 128, 76, muted, 7.6, 'left', 262);
    pill(g, 128, 90, 126, 18, ex.fault, fade(ex.fCol, 0.18), ex.fCol, 7.4, fade(ex.fCol, 0.55));
    pill(g, 262, 90, 130, 18, ex.retry, fade(ex.rCol, 0.18), ex.rCol, 7.4, fade(ex.rCol, 0.55));

    // Bottom hint pill
    pill(g, 18, 125, 384, 16, ex.hint, fade(f.col, 0.14), f.col, 7.3, fade(f.col, 0.42));

    return ex.code + ' ' + ex.phrase + ' · ' + ex.fault.replace('Caller fault: ', 'caller fault: ') + ' · ' + ex.retry.toLowerCase();
  },
  {
    tip: 'Click a 2xx–5xx family tab at top, or click the card to switch code examples.',
    point: (x, y, oa, ob) => {
      if (y < 36) return [clamp(floor((x - 18) / 97), 0, 3), Math.round(ob)];
      if (y >= 46 && y <= 68 && x >= 270) return [Math.round(oa), x < 332 ? 0 : 1];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Next family', (a, b) => [(Math.round(a) + 1) % 4, b]],
      ['Switch example', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'http-methods http-redirects authentication-vs-authorization',
  },
);

add(
  'Cache-Control Headers|max-age|no-cache|no-store|immutable',
  'Control whether browsers store, reuse, or revalidate HTTP responses',
  'Configure Cache-Control no-store no-cache max-age and immutable',
  'Cache-Control governs how long and where a response may be cached. no-store forbids saving bytes anywhere, no-cache stores the copy but revalidates on every use, max-age serves fresh until expiry, and immutable skips checks for fingerprinted static assets.',
  'How quickly must users see an update and is the payload private? Use no-store for sensitive data, no-cache for HTML, short max-age for feeds, and long immutable headers for hashed bundles.',
  [P('Directive', 'no-store|no-cache|max-age=60|max-age=1y, immutable', 2), R('Elapsed age', 0, 120, 40, 's', 10)],
  (g, rawDir, rawAge) => {
    const dir = clamp(Math.round(rawDir), 0, 3);
    const age = clamp(Math.round(rawAge / 10) * 10, 0, 120);
    const fresh = (dir === 2 && age < 60) || dir === 3;
    const tone = dir === 0 ? pink : fresh ? mint : gold;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 384, 19, ['no-store', 'no-cache', 'max-age=60', 'immutable'], dir, tone, 7.6);

    // Browser -> Cache -> Origin flow
    card(g, 18, 41, 78, 36, fade(blue, 0.65), '#141e33', 6);
    g.txt('Browser', 57, 53, white, 8.2, 'center', 64);
    g.txt('GET /asset', 57, 66, blue, 6.9, 'center', 64, 'monospace');
    miniArrow(g, 98, 59, 132, 59, tone, 1.5, 4.8);

    if (dir === 0) {
      dashRect(g, 135, 41, 122, 36, fade(pink, 0.7), fade(pink, 0.08), 6);
      g.txt('Browser Cache', 196, 53, muted, 7.8, 'center', 106);
      g.txt('Never stored', 196, 66, pink, 7.3, 'center', 106);
    } else {
      card(g, 135, 41, 122, 36, fade(tone, 0.8), fade(tone, 0.12), 6);
      g.txt('Browser Cache', 196, 53, white, 7.8, 'center', 106);
      g.txt(
        dir === 1
          ? 'Stored · checks!'
          : dir === 2
            ? fresh
              ? 'Fresh (' + (60 - age) + 's left)'
              : 'Stale (+' + (age - 60) + 's)'
            : 'Pinned (1 year)',
        196,
        66,
        tone,
        7.3,
        'center',
        108,
        'monospace',
      );
    }

    if (fresh) {
      dashArrow(g, 259, 59, 293, 59, fade(muted, 0.3), 1.1, 4.4);
      dashRect(g, 296, 41, 106, 36, fade(muted, 0.35), '#121827', 6);
      g.txt('Origin', 349, 53, muted, 8, 'center', 90);
      g.txt('Skipped · 0 ms', 349, 66, mint, 7.3, 'center', 92);
    } else {
      miniArrow(g, 259, 59, 293, 59, tone, 1.5, 4.8);
      card(g, 296, 41, 106, 36, fade(tone, 0.8), fade(tone, 0.12), 6);
      g.txt('Origin', 349, 53, white, 8, 'center', 90);
      g.txt(dir === 0 ? '200 full fetch' : 'Check → 304/200', 349, 66, tone, 7.2, 'center', 94);
    }

    // Timeline 0..120s
    g.txt('Elapsed age since response', 22, 88, muted, 7.1, 'left', 160);
    g.txt('age = ' + age + ' s', 398, 88, tone, 7.9, 'right', 80, 'monospace');
    const tx = 28;
    const tw = 364;
    if (dir === 2) {
      g.r(tx, 98, tw / 2, 10, fade(mint, 0.35), [5, 0, 0, 5], fade(mint, 0.7), 0.8);
      g.r(tx + tw / 2, 98, tw / 2, 10, fade(gold, 0.35), [0, 5, 5, 0], fade(gold, 0.7), 0.8);
    } else {
      const barCol = dir === 0 ? pink : dir === 1 ? gold : mint;
      g.r(tx, 98, tw, 10, fade(barCol, 0.32), 5, fade(barCol, 0.7), 0.8);
    }
    [0, 30, 60, 90, 120].forEach((sec) => {
      const px = tx + (tw * sec) / 120;
      g.p(
        [
          [px, 108],
          [px, 112],
        ],
        fade(muted, 0.5),
        0.9,
      );
      g.txt(sec + 's', px, 117, sec === 60 && dir === 2 ? white : muted, 6.8, 'center', 28);
    });
    handle(g, tx + (tw * age) / 120, 103, tone);

    // Bottom takeaway pill
    const note =
      dir === 0
        ? 'Never saved to disk/CDN — use for PII & auth tokens'
        : dir === 1
          ? 'Myth check: no-cache DOES store, always revalidates!'
          : dir === 2
            ? fresh
              ? 'Fresh (< 60s) · serves from cache with zero network'
              : 'Expired (≥ 60s) · sends ETag check to origin'
            : 'Best for hashed files (app.9f2a.js) — zero checks';
    pill(g, 18, 126, 384, 16, note, fade(tone, 0.14), tone, 7.3, fade(tone, 0.45));

    if (dir === 0) return 'no-store · never cached, always fetches origin (' + age + 's)';
    if (dir === 1) return 'no-cache · stored, revalidates with origin (' + age + 's)';
    if (dir === 2) return fresh ? 'max-age=60 · fresh at ' + age + 's, served in 0 ms' : 'max-age=60 · stale at ' + age + 's, revalidates';
    return 'immutable · fresh at ' + age + 's, zero revalidation';
  },
  {
    tip: 'Pick a Cache-Control directive at top, and drag along the 0–120 s timeline.',
    point: (x, y, oa, ob) => {
      if (y < 36) return [clamp(floor((x - 18) / 96), 0, 3), Math.round(ob)];
      return [Math.round(oa), clamp(Math.round(((x - 28) / 364) * 12) * 10, 0, 120)];
    },
    actions: [
      ['Next directive', (a, b) => [(Math.round(a) + 1) % 4, b]],
      ['Advance +30s', (a, b) => [a, Math.round(b) + 30 > 120 ? 0 : Math.round(b) + 30]],
    ],
    links: 'etag-conditional-requests service-worker-caching cache-aside',
  },
);

add(
  'ETag & Conditional Requests|If-None-Match|304 Not Modified',
  'Skip re-downloading unchanged files using ETag validators and 304 replies',
  'Save bandwidth with ETag If-None-Match and 304 Not Modified',
  'An ETag is a version fingerprint attached to an HTTP response. When a cached copy needs validation, the client sends If-None-Match; if the resource has not changed, the server replies 304 Not Modified with headers only, saving nearly all payload bandwidth.',
  'Are clients re-fetching unchanged JSON or JS bundles on every check? Emit deterministic ETags and honor If-None-Match with 304 Not Modified responses.',
  [P('Server version', 'Unchanged ("v7")|Updated ("v8")', 0), P('Client header', 'If-None-Match: "v7"|No ETag (fresh)', 0)],
  (g, rawUpd, rawNoEtag) => {
    const updated = clamp(Math.round(rawUpd), 0, 1) === 1;
    const hasEtag = clamp(Math.round(rawNoEtag), 0, 1) === 0;
    const hit = !updated && hasEtag;
    const tone = hit ? mint : gold;
    const srvVer = updated ? '"v8"' : '"v7"';

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt('Conditional request', 22, 22, white, 9.6, 'left', 170);
    pill(
      g,
      208,
      13,
      194,
      19,
      hit ? '304 Not Modified · 99.9% saved' : '200 OK · full 420 KB sent',
      tone,
      ink,
      7.4,
    );

    // Client
    card(g, 18, 40, 88, 62, fade(blue, 0.7), '#141e33', 7);
    g.txt('Client', 62, 52, white, 8.4, 'center', 72);
    g.txt(hasEtag ? 'ETag: "v7"' : 'No ETag', 62, 68, hasEtag ? blue : muted, 7.5, 'center', 76, 'monospace');
    g.txt(hasEtag ? 'Has 420 KB' : 'Empty cache', 62, 84, muted, 7.1, 'center', 76);

    // Server
    card(g, 314, 40, 88, 62, fade(updated ? gold : mint, 0.75), '#141e33', 7);
    g.txt('Server', 358, 52, white, 8.4, 'center', 72);
    g.txt('Tag: ' + srvVer, 358, 68, updated ? gold : mint, 7.5, 'center', 76, 'monospace');
    g.txt(updated ? 'New 420 KB' : 'Same 420 KB', 358, 84, muted, 7.1, 'center', 76);

    // Request arrow
    g.txt(
      hasEtag ? 'If-None-Match: "v7"' : 'GET /app.js (no ETag)',
      210,
      47,
      blue,
      7.3,
      'center',
      196,
      'monospace',
    );
    miniArrow(g, 108, 56, 312, 56, blue, 1.5, 5);

    // Compare badge
    pill(
      g,
      154,
      64,
      112,
      15,
      hit ? '"v7" === "v7" ✓' : hasEtag ? '"v7" ≠ "v8" ✗' : 'no validator sent',
      fade(tone, 0.16),
      tone,
      7.1,
      fade(tone, 0.55),
    );

    // Response arrow
    miniArrow(g, 312, 87, 108, 87, tone, 1.6, 5);
    g.txt(
      hit ? '304 Not Modified (0.3 KB)' : '200 OK · ETag ' + srvVer + ' (420 KB)',
      210,
      97,
      tone,
      7.2,
      'center',
      198,
      'monospace',
    );

    // Payload bar
    card(g, 18, 111, 384, 30, fade(tone, 0.55), fade(tone, 0.1), 6);
    g.txt('Transferred', 28, 126, muted, 7.5, 'left', 66);
    meter(g, 98, 121, 198, 10, hit ? 0.015 : 1, tone, '#0b1020');
    g.txt(hit ? '0.3 KB / 420 KB' : '420 KB / 420 KB', 392, 126, tone, 7.8, 'right', 90, 'monospace');

    if (hit) return 'ETag · 304 Not Modified, 0.3 KB sent (99.9% saved)';
    return hasEtag
      ? 'ETag · "v7" ≠ "v8", returns 200 OK with full 420 KB'
      : 'ETag · no validator sent, returns full 420 KB';
  },
  {
    tip: 'Click Client to toggle If-None-Match, or click Server to switch between v7 and v8.',
    point: (x, _y, oa, ob) => {
      if (x >= 210) return [1 - Math.round(oa), Math.round(ob)];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Toggle server version', (a, b) => [1 - Math.round(a), b]],
      ['Toggle ETag header', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'cache-control-headers http-status-codes',
  },
);

add(
  'HTTP Compression|gzip|Brotli|zstd|Content-Encoding',
  'Shrink text payloads dramatically while skipping already-compressed media',
  'Compare gzip Brotli and zstd HTTP response compression',
  'HTTP compression negotiates Content-Encoding between client and server to cut wire bytes. Text assets like JSON, HTML, and JavaScript shrink by roughly 70–80% with gzip, Brotli, or zstd, whereas already-compressed PNG or video files barely budge and waste CPU.',
  'Are you compressing text responses without wasting CPU on binary media? Enable Brotli or zstd (with gzip fallback) for text types and exclude PNG, JPEG, WebP, and MP4.',
  [P('Encoding', 'None|gzip|Brotli (br)|zstd', 2), P('Payload type', 'JSON / JS (420 KB)|PNG image (420 KB)', 0)],
  (g, rawEnc, rawPng) => {
    const enc = clamp(Math.round(rawEnc), 0, 3);
    const png = clamp(Math.round(rawPng), 0, 1) === 1;
    const rows = [
      { label: 'None', hdr: 'identity', col: muted, json: 420, png: 420 },
      { label: 'gzip', hdr: 'gzip', col: blue, json: 115, png: 421 },
      { label: 'Brotli (br)', hdr: 'br', col: mint, json: 88, png: 418 },
      { label: 'zstd', hdr: 'zstd', col: lilac, json: 92, png: 419 },
    ];
    const cur = rows[enc];
    const curSz = png ? cur.png : cur.json;
    const saved = 420 - curSz;
    const savedPct = Math.round((saved / 420) * 100);
    const hTone = png ? gold : enc === 0 ? muted : cur.col;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 198, 19, ['JSON / JS (420 KB)', 'PNG (420 KB)'], png ? 1 : 0, png ? gold : mint, 7.3);
    pill(
      g,
      226,
      13,
      176,
      19,
      png ? 'Skip compressing media!' : enc === 0 ? 'Uncompressed · 0% saved' : saved + ' KB saved (' + savedPct + '%)',
      hTone,
      ink,
      7.4,
    );

    rows.forEach((r, i) => {
      const ry = 40 + i * 20;
      const cy = ry + 9;
      const sz = png ? r.png : r.json;
      const active = i === enc;
      const barCol = png && i > 0 ? gold : r.col;
      if (active) g.r(18, ry, 384, 18, fade(barCol, 0.14), 5, fade(barCol, 0.7), 1);
      g.txt(r.label, 26, cy, active ? white : muted, 7.8, 'left', 66);
      meter(g, 98, cy - 4.5, 194, 9, sz / 425, active ? barCol : fade(barCol, 0.5), '#0b1020');
      g.txt(sz + ' KB', 340, cy, active ? barCol : muted, 7.6, 'right', 42, 'monospace');
      const d = 420 - sz;
      const dTxt = i === 0 ? 'baseline' : d > 0 ? '-' + Math.round((d / 420) * 100) + '%' : '+' + Math.abs(d) + ' KB';
      g.txt(dTxt, 396, cy, active ? white : muted, 7.1, 'right', 48);
    });

    pill(
      g,
      18,
      124,
      384,
      17,
      png
        ? 'PNG/JPEG/WebP are already compressed — wastes CPU!'
        : enc === 0
          ? 'No Content-Encoding header · full 420 KB transferred'
          : 'Content-Encoding: ' + cur.hdr + ' · Brotli/zstd beat gzip on text',
      fade(hTone, 0.14),
      hTone,
      7.3,
      fade(hTone, 0.45),
    );

    if (png) return cur.label + ' on PNG · ' + curSz + ' KB (already compressed)';
    return cur.label + ' on JSON · ' + curSz + ' KB (' + savedPct + '% smaller)';
  },
  {
    tip: 'Switch payload type at top, and click any encoding bar to compare sizes.',
    point: (x, y, oa, ob) => {
      if (y < 36) return [Math.round(oa), x < 117 ? 0 : 1];
      if (y >= 38 && y <= 120) return [clamp(floor((y - 38) / 20), 0, 3), Math.round(ob)];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Next encoding', (a, b) => [(Math.round(a) + 1) % 4, b]],
      ['Toggle payload type', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'range-requests largest-contentful-paint',
  },
);

add(
  'HTTP/1.1 vs HTTP/2 vs HTTP/3|multiplexing|QUIC|head-of-line blocking',
  'See how multiplexing and QUIC eliminate head-of-line blocking',
  'Compare HTTP/1.1 HTTP/2 and HTTP/3 under packet loss',
  'HTTP/1.1 sends one request at a time per TCP connection, causing serial queuing. HTTP/2 multiplexes streams on one TCP lane, so a single dropped packet stalls every stream behind it. HTTP/3 runs independent QUIC streams over UDP so loss only pauses the affected stream.',
  'Are mobile or lossy-network users stalling on parallel asset downloads? Serve over HTTP/2 at minimum and enable HTTP/3 (QUIC) at your edge to isolate packet loss per stream.',
  [P('Protocol', 'HTTP/1.1|HTTP/2 (TCP)|HTTP/3 (QUIC)', 1), P('Packet loss', '0% (clean)|Drop packet in #1', 1)],
  (g, rawProto, rawLoss) => {
    const proto = clamp(Math.round(rawProto), 0, 2);
    const loss = clamp(Math.round(rawLoss), 0, 1) === 1;
    const pTone = proto === 0 ? gold : proto === 1 ? (loss ? pink : blue) : mint;
    const sCols = [pink, blue, gold, mint];

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 218, 19, ['HTTP/1.1', 'HTTP/2 (TCP)', 'HTTP/3 (QUIC)'], proto, pTone, 7.4);
    segToggle(g, 244, 13, 158, 19, ['0% loss', 'Drop in #1'], loss ? 1 : 0, loss ? pink : mint, 7.4);

    card(g, 18, 40, 384, 78, fade(pTone, 0.55), '#12192b', 7);

    if (proto === 0) {
      g.txt('1 TCP lane · serial queue (no multiplexing)', 28, 52, muted, 7.4, 'left', 260);
      g.txt('time →', 392, 52, muted, 7, 'right', 50);
      g.r(26, 64, 368, 28, '#0b1020', 6, fade(muted, 0.35), 0.9);
      if (!loss) {
        [0, 1, 2, 3].forEach((i) => {
          const bx = 32 + i * 88;
          pill(g, bx, 69, 82, 18, 'Stream #' + (i + 1), sCols[i], ink, 7.5);
        });
        g.txt('#2 waits for #1, #3 waits for #2…', 210, 104, gold, 7.3, 'center', 340);
      } else {
        pill(g, 32, 69, 44, 18, '#1a', pink, ink, 7.4);
        dashRect(g, 80, 69, 54, 18, pink, fade(pink, 0.16), 9);
        g.txt('✗ stall', 107, 78, pink, 7.1, 'center', 48);
        pill(g, 138, 69, 44, 18, '#1b', pink, ink, 7.4);
        [1, 2, 3].forEach((i) => {
          pill(g, 190 + (i - 1) * 66, 69, 60, 18, '#' + (i + 1) + ' wait', fade(sCols[i], 0.3), sCols[i], 7.1, fade(sCols[i], 0.6));
        });
        g.txt('HTTP HOL block · entire queue shifts right', 210, 104, pink, 7.3, 'center', 340);
      }
    } else if (proto === 1) {
      g.txt('1 TCP lane · interleaved frames', 28, 52, muted, 7.4, 'left', 220);
      g.txt('time →', 392, 52, muted, 7, 'right', 50);
      g.r(26, 64, 368, 28, '#0b1020', 6, fade(muted, 0.35), 0.9);
      const order = [0, 1, 2, 3, 0, 1, 2, 3];
      if (!loss) {
        order.forEach((s, i) => {
          pill(g, 32 + i * 44.5, 69, 40, 18, '#' + (s + 1), sCols[s], ink, 7.4);
        });
        g.txt('All 4 streams share 1 connection cleanly', 210, 104, mint, 7.3, 'center', 340);
      } else {
        // First 4 clean, then #1 dropped -> stall wall -> #2,#3,#4 buffered/blocked
        [0, 1, 2, 3].forEach((s, i) => {
          pill(g, 32 + i * 33, 69, 29, 18, '#' + (s + 1), sCols[s], ink, 7.2);
        });
        dashRect(g, 166, 69, 36, 18, pink, fade(pink, 0.22), 6);
        g.txt('✗#1', 184, 78, pink, 7.1, 'center', 32);
        g.p(
          [
            [207, 62],
            [207, 94],
          ],
          pink,
          1.8,
        );
        g.r(212, 68, 176, 20, fade(pink, 0.14), 5, fade(pink, 0.65), 0.9);
        g.txt('#2, #3, #4 stalled by TCP!', 300, 78, pink, 7.3, 'center', 166);
        g.txt('TCP HOL block · kernel waits for lost #1 byte', 210, 104, pink, 7.3, 'center', 340);
      }
    } else {
      // HTTP/3 (QUIC): 4 independent lanes
      for (let i = 0; i < 4; i++) {
        const ly = 46 + i * 17;
        const cy = ly + 6.5;
        g.txt('#' + (i + 1), 30, cy, sCols[i], 7.4, 'center', 20, 'monospace');
        g.r(44, ly, 318, 13, '#0b1020', 4, fade(muted, 0.25), 0.7);
        if (loss && i === 0) {
          g.r(47, ly + 2, 86, 9, pink, 3);
          dashRect(g, 137, ly + 2, 54, 9, pink, fade(pink, 0.18), 3);
          g.txt('✗ resend', 164, cy, pink, 6.4, 'center', 48);
          g.r(195, ly + 2, 118, 9, fade(pink, 0.7), 3);
          g.txt('wait', 380, cy, pink, 6.9, 'center', 32);
        } else {
          g.r(47, ly + 2, 312, 9, sCols[i], 3);
          g.txt('done ✓', 380, cy, mint, 6.8, 'center', 34);
        }
      }
    }

    pill(
      g,
      18,
      124,
      384,
      17,
      proto === 0
        ? loss
          ? 'Serial TCP queue · #1 loss stalls #2, #3 & #4'
          : '1 request at a time per TCP connection'
        : proto === 1
          ? loss
            ? 'Multiplexed, but 1 lost TCP packet blocks #2–#4!'
            : 'Frames interleave smoothly on 1 TCP connection'
          : loss
            ? 'Independent QUIC streams · only #1 pauses, #2–#4 finish!'
            : '4 independent QUIC/UDP streams · zero TCP HOL',
      fade(pTone, 0.14),
      pTone,
      7.3,
      fade(pTone, 0.45),
    );

    if (proto === 0) return loss ? 'HTTP/1.1 · loss in #1 stalls entire serial queue' : 'HTTP/1.1 · serial requests, no multiplexing';
    if (proto === 1) return loss ? 'HTTP/2 · TCP HOL block stalls streams #2, #3 & #4' : 'HTTP/2 · multiplexed cleanly on 1 TCP connection';
    return loss ? 'HTTP/3 · only #1 pauses; #2, #3 & #4 keep flowing' : 'HTTP/3 · 4 independent QUIC streams over UDP';
  },
  {
    tip: 'Pick HTTP/1.1, HTTP/2, or HTTP/3 at top, and toggle packet loss in stream #1.',
    point: (x, y, oa, ob) => {
      if (y < 36 && x < 240) return [clamp(floor((x - 18) / 72.6), 0, 2), Math.round(ob)];
      if (y < 36) return [Math.round(oa), x < 323 ? 0 : 1];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Next protocol', (a, b) => [(Math.round(a) + 1) % 3, b]],
      ['Toggle packet loss', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'tcp-vs-udp tls-handshake time-to-first-byte',
  },
);

add(
  'REST vs GraphQL vs gRPC|API styles|over-fetching|Protobuf',
  'Compare round trips, payload size, and contracts across API styles',
  'Choose between REST GraphQL and gRPC for an API',
  'REST exposes resource URLs that fit HTTP caching well but can over-fetch or require extra round trips. GraphQL lets clients query exact nested fields in one call, while gRPC uses compact binary Protobuf over HTTP/2 with strict contracts for fast service-to-service traffic.',
  'Are your callers external browsers, flexible UIs, or low-latency internal services? Pick REST for cacheable public CRUD, GraphQL for varied nested UIs, and gRPC for internal microservices.',
  [P('Style', 'REST (JSON)|GraphQL|gRPC (Protobuf)', 0), P('Need', 'User + latest order|Single user', 0)],
  (g, rawStyle, rawNeed) => {
    const st = clamp(Math.round(rawStyle), 0, 2);
    const single = clamp(Math.round(rawNeed), 0, 1) === 1;
    const tone = [gold, pink, mint][st];

    const data = [
      {
        calls: single ? ['GET /users/7'] : ['1. GET /users/7', '2. GET /users/7/orders'],
        rtts: single ? '1 RTT' : '2 RTTs',
        kb: single ? 2.1 : 4.8,
        schema: 'OpenAPI (opt.)',
        waste: single ? 'Over-fetches extra keys' : '2 calls + extra keys',
        fit: 'Best: public CRUD & HTTP cache',
        format: 'JSON text',
      },
      {
        calls: single ? ['POST /graphql {name}'] : ['POST /graphql {user{order}}'],
        rtts: '1 RTT',
        kb: single ? 0.4 : 0.9,
        schema: 'Typed SDL',
        waste: 'Exact fields · 0 waste',
        fit: 'Best: flexible UI clients',
        format: 'JSON text',
      },
      {
        calls: single ? ['GetUser(7)'] : ['GetUserSummary(7)'],
        rtts: '1 RTT',
        kb: single ? 0.1 : 0.2,
        schema: 'Strict .proto',
        waste: 'Compact binary · HTTP/2',
        fit: 'Best: service-to-service',
        format: 'Protobuf bin',
      },
    ][st];

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 206, 19, ['REST', 'GraphQL', 'gRPC'], st, tone, 7.6);
    segToggle(g, 232, 13, 170, 19, ['User + order', 'Single user'], single ? 1 : 0, blue, 7.4);

    // Left diagram
    card(g, 18, 40, 232, 76, fade(tone, 0.65), '#141e33', 7);
    pill(g, 24, 67, 42, 22, 'Client', fade(blue, 0.18), blue, 7.1, fade(blue, 0.5));
    pill(g, 202, 67, 42, 22, 'API', fade(tone, 0.18), tone, 7.1, fade(tone, 0.55));
    if (data.calls.length === 2) {
      g.txt(data.calls[0], 134, 52, white, 6.8, 'center', 124, 'monospace');
      miniArrow(g, 68, 60, 200, 60, tone, 1.4, 4.5);
      g.txt(data.calls[1], 134, 80, white, 6.6, 'center', 124, 'monospace');
      miniArrow(g, 68, 88, 200, 88, tone, 1.4, 4.5);
    } else {
      g.txt(data.calls[0], 134, 66, white, 6.7, 'center', 126, 'monospace');
      miniArrow(g, 68, 76, 200, 76, tone, 1.6, 5);
    }
    g.txt(data.format, 134, 105, tone, 7, 'center', 120);

    // Right metrics card
    card(g, 258, 40, 144, 76, fade(muted, 0.38), '#141e33', 7);
    g.txt('Round trips', 268, 53, muted, 7.2, 'left', 68);
    g.txt(data.rtts, 392, 53, st === 0 && !single ? pink : mint, 7.8, 'right', 56, 'monospace');

    g.txt('Payload', 268, 71, muted, 7.2, 'left', 54);
    g.txt(data.kb.toFixed(1) + ' KB', 392, 71, tone, 7.6, 'right', 54, 'monospace');
    meter(g, 268, 80, 124, 6, data.kb / 5, tone, '#0b1020');

    g.txt('Contract', 268, 101, muted, 7.2, 'left', 56);
    g.txt(data.schema, 392, 101, white, 7.1, 'right', 76);

    // Bottom pills
    const wCol = st === 0 ? gold : mint;
    pill(g, 18, 124, 186, 17, data.waste, fade(wCol, 0.14), wCol, 7.3, fade(wCol, 0.45));
    pill(g, 214, 124, 188, 17, data.fit, fade(tone, 0.14), tone, 7.3, fade(tone, 0.45));

    const name = ['REST', 'GraphQL', 'gRPC'][st];
    return name + ' · ' + data.rtts + ', ' + data.kb.toFixed(1) + ' KB (' + (single ? 'single user' : 'user + order') + ')';
  },
  {
    tip: 'Pick REST, GraphQL, or gRPC at top, and toggle User + order vs Single user.',
    point: (x, y, oa, ob) => {
      if (y < 36 && x < 228) return [clamp(floor((x - 18) / 68.6), 0, 2), Math.round(ob)];
      if (y < 36) return [Math.round(oa), x < 317 ? 0 : 1];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Next API style', (a, b) => [(Math.round(a) + 1) % 3, b]],
      ['Toggle data need', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'api-versioning http-methods',
  },
);

add(
  'Webhooks vs Polling|event callbacks|replay protection',
  'Compare periodic polling requests against instant event-driven webhooks',
  'Choose webhooks over polling for sparse asynchronous events',
  'Polling checks an endpoint on a fixed timer, wasting empty requests when nothing changed and delaying delivery until the next tick. Webhooks push an HTTP POST only when an event occurs — saving traffic and latency, while requiring HMAC signature and replay checks.',
  'How often do events occur and can your receiver accept inbound HTTPS POSTs? Use webhooks for sparse, real-time events (with HMAC + timestamp checks), or polling when behind a strict firewall.',
  [P('Pattern', 'Polling (every 30s)|Webhook push', 0), P('Events in 10m', '0 events|2 events|6 events', 1)],
  (g, rawHook, rawEv) => {
    const hook = clamp(Math.round(rawHook), 0, 1) === 1;
    const evIdx = clamp(Math.round(rawEv), 0, 2);
    const events = [[], [2.3, 7.6], [0.8, 2.3, 4.1, 5.7, 7.6, 9.2]][evIdx];
    const n = events.length;
    const tone = hook ? mint : gold;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 198, 19, ['Polling (30s)', 'Webhook push'], hook ? 1 : 0, tone, 7.5);
    segToggle(g, 224, 13, 178, 19, ['0 events', '2 events', '6 events'], evIdx, blue, 7.3);

    // Timeline box
    card(g, 18, 40, 384, 54, fade(muted, 0.32), '#12192b', 7);
    const tx = 34;
    const tw = 352;
    g.txt('Events', 24, 50, muted, 6.6, 'left', 40);
    g.p(
      [
        [tx, 74],
        [tx + tw, 74],
      ],
      fade(muted, 0.45),
      1.1,
    );

    if (n === 0) {
      g.txt('No events occurred in this 10-minute window', 210, 56, muted, 7.1, 'center', 280);
    }
    events.forEach((t) => {
      const ex = tx + (tw * t) / 10;
      g.d(ex, 56, 3.6, mint);
    });

    let useful = 0;
    if (!hook) {
      for (let i = 1; i <= 20; i++) {
        const tm = i * 0.5;
        const px = tx + (tw * tm) / 10;
        const hit = events.some((e) => e > tm - 0.5 && e <= tm);
        if (hit) useful++;
        g.p(
          [
            [px, 64],
            [px, 74],
          ],
          hit ? mint : fade(gold, 0.72),
          hit ? 1.8 : 1.2,
        );
        if (hit) g.d(px, 64, 2, mint);
      }
    } else {
      events.forEach((t) => {
        const ex = tx + (tw * t) / 10;
        miniArrow(g, ex, 60, ex, 73, mint, 1.5, 4);
      });
    }

    [0, 2, 4, 6, 8, 10].forEach((m) => {
      const px = tx + (tw * m) / 10;
      g.txt(m + 'm', px, 84, muted, 6.7, 'center', 24);
    });

    // 3 stat pills
    const total = hook ? n : 20;
    const wasted = hook ? 0 : 20 - useful;
    const stats = [
      ['Requests', String(total), tone],
      ['Wasted empty', String(wasted), wasted > 0 ? pink : mint],
      ['Avg delay', n === 0 ? '—' : hook ? '~0.1 s' : '~15 s', hook ? mint : gold],
    ];
    stats.forEach(([lbl, val, col], i) => {
      const sx = 18 + i * 131;
      card(g, sx, 100, 122, 20, fade(col, 0.5), fade(col, 0.1), 5);
      g.txt(lbl, sx + 8, 110, muted, 7.1, 'left', 72);
      g.txt(val, sx + 114, 110, col, 8, 'right', 42, 'monospace');
    });

    pill(
      g,
      18,
      125,
      384,
      16,
      hook
        ? 'Verify HMAC signature + timestamp (≤ 5m) against replay'
        : 'Simple behind NAT/firewall, but burns empty 200 calls',
      fade(tone, 0.14),
      tone,
      7.2,
      fade(tone, 0.45),
    );

    return hook
      ? 'Webhook · ' + n + ' POSTs for ' + n + ' events (0 wasted, instant)'
      : 'Polling · 20 requests, ' + wasted + ' wasted empty 200s';
  },
  {
    tip: 'Switch Polling vs Webhook or pick 0/2/6 events in 10 minutes.',
    point: (x, y, oa, ob) => {
      if (y < 36 && x < 220) return [x < 117 ? 0 : 1, Math.round(ob)];
      if (y < 36) return [Math.round(oa), clamp(floor((x - 224) / 59.3), 0, 2)];
      return [1 - Math.round(oa), Math.round(ob)];
    },
    actions: [
      ['Toggle pattern', (a, b) => [1 - Math.round(a), b]],
      ['Next event count', (a, b) => [a, (Math.round(b) + 1) % 3]],
    ],
    links: 'hmac-signature polling-vs-sse-vs-websockets',
  },
);

add(
  'API Versioning|URI versioning|header versioning|deprecation',
  'Evolve an API safely without breaking deployed older clients',
  'Compare URI header and additive API versioning strategies',
  'Changing response shapes in place breaks deployed clients that cannot update immediately. URI or header versioning isolates v1 and v2 while signaling retirement via Sunset headers, and additive-only evolution adds optional fields to one schema to avoid running multiple versions.',
  'Can all existing callers upgrade before your breaking change ships? Prefer additive-only fields first; when a break is unavoidable, isolate versions and publish Sunset deprecation dates.',
  [P('Strategy', 'Break in place|URI (/v1, /v2)|Header|Additive only', 1), P('Old v1 client', 'Still deployed|Upgraded to v2', 0)],
  (g, rawStrat, rawUpg) => {
    const strat = clamp(Math.round(rawStrat), 0, 3);
    const upgraded = clamp(Math.round(rawUpg), 0, 1) === 1;
    const broken = strat === 0 && !upgraded;
    const tone = broken ? pink : strat === 0 ? gold : strat === 3 ? mint : blue;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 384, 19, ['Break in place', 'URI (/v1,/v2)', 'Header', 'Additive only'], strat, tone, 7.4);

    // Client A (old v1 or upgraded v2)
    const aCol = broken ? pink : upgraded ? mint : blue;
    card(g, 18, 44, 100, 33, fade(aCol, 0.85), fade(aCol, 0.12), 6);
    g.txt(upgraded ? 'Client A (v2)' : 'Client A (v1)', 68, 55, white, 7.8, 'center', 86);
    g.txt(upgraded ? 'upgraded ✓' : 'old mobile app', 68, 67, aCol, 6.9, 'center', 86);

    // Client B (v2)
    card(g, 18, 84, 100, 33, fade(mint, 0.75), fade(mint, 0.1), 6);
    g.txt('Client B (v2)', 68, 95, white, 7.8, 'center', 86);
    g.txt('latest web app', 68, 107, mint, 6.9, 'center', 86);

    // Arrows & request labels
    const topReq = [
      upgraded ? 'GET /users' : 'GET /users (v1!)',
      upgraded ? 'GET /v2/users' : 'GET /v1/users',
      upgraded ? 'API-Ver: 2' : 'API-Ver: 1',
      upgraded ? 'GET /users' : 'GET /users (old)',
    ][strat];
    const botReq = ['GET /users', 'GET /v2/users', 'API-Ver: 2', 'GET /users (+new)'][strat];

    g.txt(topReq, 194, 51, aCol, 7, 'center', 138, 'monospace');
    const topEndY = strat === 1 || strat === 2 ? (upgraded ? 98 : 60) : 60;
    miniArrow(g, 120, 60, 268, topEndY, aCol, 1.5, 4.8);
    if (broken) {
      g.txt('400 / crash!', 194, 69, pink, 7.1, 'center', 110);
    }

    miniArrow(g, 120, 101, 268, 101, mint, 1.5, 4.8);
    g.txt(botReq, 194, 110, mint, 7, 'center', 138, 'monospace');

    // Right API server card
    card(g, 270, 42, 132, 76, fade(tone, 0.75), '#141e33', 7);
    if (strat === 0) {
      g.txt('API (v2 only)', 336, 54, white, 8, 'center', 114);
      if (broken) {
        pill(g, 280, 64, 112, 19, 'v1 → 400 crash!', pink, ink, 7.3);
      } else {
        pill(g, 280, 64, 112, 19, 'All on v2 · 200', fade(mint, 0.18), mint, 7.3, fade(mint, 0.5));
      }
      g.txt('name → fullName', 336, 98, muted, 6.9, 'center', 114, 'monospace');
    } else if (strat === 1 || strat === 2) {
      const v1Dim = upgraded;
      card(g, 278, 48, 116, 29, fade(v1Dim ? muted : gold, 0.65), fade(v1Dim ? muted : gold, 0.1), 5);
      g.txt(strat === 1 ? '/v1 handler' : 'v1 (header)', 336, 57, v1Dim ? muted : white, 7.3, 'center', 100);
      g.txt(v1Dim ? '0 traffic · retire' : 'Sunset: 2027-06', 336, 68, v1Dim ? muted : gold, 6.7, 'center', 104, 'monospace');

      card(g, 278, 82, 116, 29, fade(mint, 0.75), fade(mint, 0.12), 5);
      g.txt(strat === 1 ? '/v2 handler' : 'v2 (header)', 336, 91, white, 7.3, 'center', 100);
      g.txt('200 OK · current', 336, 102, mint, 6.7, 'center', 104, 'monospace');
    } else {
      g.txt('Single schema', 336, 55, white, 8.2, 'center', 114);
      pill(g, 280, 66, 112, 18, 'name + fullName?', fade(mint, 0.18), mint, 7.1, fade(mint, 0.55));
      g.txt('Old kept · new optional', 336, 94, mint, 6.9, 'center', 116);
      g.txt('Both get 200 OK ✓', 336, 106, muted, 6.9, 'center', 114);
    }

    // Bottom pills
    pill(
      g,
      18,
      125,
      186,
      16,
      upgraded ? 'Old client upgraded to v2' : 'Old v1 client still deployed',
      fade(upgraded ? mint : gold, 0.14),
      upgraded ? mint : gold,
      7.2,
      fade(upgraded ? mint : gold, 0.45),
    );
    const vMsg = broken
      ? 'Breaks v1 in production!'
      : strat === 0
        ? 'Only safe once 0 v1 remain'
        : strat === 1
          ? 'Explicit URLs · 2 codepaths'
          : strat === 2
            ? 'Clean URLs · emit Vary/Sunset'
            : 'Lowest cost · 1 version!';
    pill(g, 214, 125, 188, 16, vMsg, broken ? pink : fade(tone, 0.14), broken ? ink : tone, 7.2, broken ? null : fade(tone, 0.45));

    if (broken) return 'Break in place · old v1 client gets 400 / crashes!';
    if (strat === 0) return 'Break in place · works only after all clients upgrade';
    if (strat === 1) return upgraded ? 'URI versioning · v1 idle, safe to retire after Sunset' : 'URI versioning · /v1 & /v2 isolated cleanly';
    if (strat === 2) return upgraded ? 'Header versioning · all callers on v2, retire v1' : 'Header versioning · isolated via API-Ver + Sunset';
    return 'Additive only · 1 schema serves v1 and v2 cleanly';
  },
  {
    tip: 'Pick a versioning strategy at top, or click Client A to toggle v1 vs upgraded v2.',
    point: (x, y, oa, ob) => {
      if (y < 36) return [clamp(floor((x - 18) / 96), 0, 3), Math.round(ob)];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Next strategy', (a, b) => [(Math.round(a) + 1) % 4, b]],
      ['Toggle v1 client', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'backward-compatibility rest-vs-graphql-vs-grpc',
  },
);

add(
  'Range Requests|HTTP 206 Partial Content|video seeking|resumable download',
  'Fetch only the requested byte slice for instant video seeking and resumes',
  'Use HTTP Range headers and 206 Partial Content for large files',
  'HTTP Range requests ask the server for a specific byte slice (such as bytes=60M-69M) instead of the whole file. Servers reply 206 Partial Content with that slice and Content-Range metadata, powering instant video scrubbing and resumable downloads without wasting bandwidth.',
  'Are users forced to download an entire video or archive just to jump to the middle? Advertise Accept-Ranges: bytes and serve 206 Partial Content responses for byte ranges.',
  [R('Seek offset', 0, 90, 60, '%', 10), P('Request type', 'Full 200 OK|Range 206 (10 MB)', 1)],
  (g, rawOffset, rawPartial) => {
    const offset = clamp(Math.round(rawOffset / 10) * 10, 0, 90);
    const partial = clamp(Math.round(rawPartial), 0, 1) === 1;
    const tone = partial ? mint : gold;
    const endMb = offset + 9;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 200, 19, ['Full 200 OK', 'Range 206 (10 MB)'], partial ? 1 : 0, tone, 7.5);
    pill(
      g,
      226,
      13,
      176,
      19,
      partial ? '10 MB fetched · 90 MB skipped' : '100 MB fetched · 0 skipped',
      tone,
      ink,
      7.4,
    );

    // Track header
    g.txt('video.mp4 · 100 MB total', 26, 44, muted, 7.4, 'left', 180);
    g.txt('Playhead: ' + offset + ' MB (' + offset + '%)', 394, 44, tone, 7.6, 'right', 160, 'monospace');

    // 100 MB track
    const tx = 26;
    const tw = 368;
    const ty = 54;
    const th = 26;
    g.r(tx, ty, tw, th, '#0b1020', 6, fade(muted, 0.4), 1);

    if (!partial) {
      g.r(tx + 1, ty + 1, tw - 2, th - 2, fade(gold, 0.28), 5, gold, 1.1);
    } else {
      const sx = tx + (tw * offset) / 100;
      const sw = tw * 0.1;
      g.r(sx, ty + 1, sw, th - 2, fade(mint, 0.72), 4, mint, 1.1);
    }

    // 10 MB chunk grid lines
    for (let i = 1; i < 10; i++) {
      const gx = tx + (tw * i) / 10;
      g.p(
        [
          [gx, ty + 2],
          [gx, ty + th - 2],
        ],
        fade(white, 0.12),
        0.8,
      );
    }

    // Playhead needle + handle
    const hx = tx + (tw * offset) / 100;
    g.p(
      [
        [hx, ty - 4],
        [hx, ty + th + 4],
      ],
      white,
      1.6,
    );
    handle(g, hx, ty + th / 2, white);

    // Ticks
    [0, 20, 40, 60, 80, 100].forEach((mb) => {
      const px = tx + (tw * mb) / 100;
      g.txt(mb + ' MB', px, 89, mb === offset ? tone : muted, 6.7, 'center', 34);
    });

    // Header exchange card
    card(g, 18, 98, 384, 42, fade(tone, 0.55), fade(tone, 0.09), 7);
    g.txt('Request', 28, 111, muted, 7.2, 'left', 50);
    g.txt(
      partial ? 'GET /video.mp4 · Range: bytes=' + offset + 'M-' + endMb + 'M' : 'GET /video.mp4  (no Range header)',
      84,
      111,
      blue,
      7.2,
      'left',
      308,
      'monospace',
    );
    g.txt('Response', 28, 127, muted, 7.2, 'left', 52);
    g.txt(
      partial
        ? '206 Partial · Content-Range: ' + offset + '–' + endMb + '/100 MB'
        : '200 OK · 100 MB (waits to reach ' + offset + ' MB!)',
      84,
      127,
      tone,
      7.2,
      'left',
      308,
      'monospace',
    );

    return partial
      ? 'Range 206 · fetches ' + offset + '–' + endMb + ' MB (90 MB skipped)'
      : 'Full 200 OK · downloads all 100 MB to seek to ' + offset + '%';
  },
  {
    tip: 'Drag the playhead along the 100 MB track, or toggle Full 200 OK vs Range 206.',
    point: (x, y, oa, ob) => {
      if (y < 36) return [Math.round(oa), x < 118 ? 0 : 1];
      return [clamp(Math.round(((x - 26) / 368) * 10) * 10, 0, 90), Math.round(ob)];
    },
    actions: [
      ['Seek +20%', (a, b) => [(Math.round(a) + 20) % 100, b]],
      ['Toggle 200 / 206', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'http-compression http-status-codes',
  },
);
