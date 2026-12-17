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
  tau,
  cos,
  sin,
  card,
  pill,
  dashLine,
} from './kit.js';

const add = collection('security', 'Auth & identity');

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
  g.d(cx, cy, r + 3, '#0b1020');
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

function lockIcon(g, cx, cy, color, open = false) {
  const { ctx } = g;
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.arc(cx + (open ? 1.4 : 0), cy - 3.2, 3.2, Math.PI, open ? -0.35 : 0);
  ctx.stroke();
  ctx.restore();
  g.r(cx - 4.5, cy - 2.6, 9, 6.8, color, 1.8);
  g.d(cx, cy + 0.8, 1.1, ink);
}

function frame(g, title, status, tone, statusW = 122) {
  card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
  g.txt(title, 20, 22, white, 9.6, 'left', 370 - statusW);
  pill(g, 400 - statusW, 14, statusW, 16, status, tone, ink, 7.6);
}

// 1. Authentication vs Authorization
add(
  'Authentication vs Authorization|AuthN vs AuthZ|401 vs 403',
  'Separate proving who a caller is from checking what they may do',
  'Explain 401 vs 403 and authentication versus authorization',
  'Authentication (AuthN) verifies a caller identity, returning 401 Unauthorized when credentials are missing or invalid. Authorization (AuthZ) checks whether that verified identity may perform the requested action, returning 403 Forbidden when permission is denied.',
  'Are you rejecting an unknown caller or a known user without permission? Verify identity first with 401 Unauthorized, then enforce role or resource rules with 403 Forbidden.',
  [P('Identity (AuthN)', 'Anonymous|Signed in', 1), P('Role (AuthZ)', 'Viewer|Admin', 0)],
  (g, rawId, rawRole) => {
    const signedIn = Math.round(rawId) === 1;
    const admin = Math.round(rawRole) === 1;
    const allowed = signedIn && admin;
    const tone = !signedIn ? pink : admin ? mint : gold;
    const status = !signedIn ? '401 Unauthorized' : admin ? '200 OK' : '403 Forbidden';

    frame(g, '2-gate access pipeline', status, tone, 114);

    // Request card (shows role even when anonymous so parameter b always changes canvas)
    card(g, 18, 42, 84, 70, fade(blue, 0.7), fade(blue, 0.12), 7);
    g.txt('Request', 60, 53, white, 8.6, 'center', 72);
    g.txt('DELETE /users', 60, 67, blue, 7.2, 'center', 74, 'monospace');
    g.txt(signedIn ? 'user: ada' : 'user: none', 60, 82, signedIn ? mint : pink, 7.2, 'center', 74, 'monospace');
    g.txt(admin ? 'role: Admin' : 'role: Viewer', 60, 96, muted, 7.2, 'center', 74, 'monospace');

    miniArrow(g, 104, 77, 118, 77, blue, 1.5, 5);

    // Gate 1: AuthN
    const g1Tone = signedIn ? mint : pink;
    card(g, 120, 42, 82, 70, fade(g1Tone, 0.85), fade(g1Tone, 0.14), 7);
    g.txt('Gate 1 · AuthN', 161, 53, white, 8, 'center', 72);
    g.txt('Who are you?', 161, 66, muted, 7.2, 'center', 72);
    pill(g, 130, 76, 62, 16, signedIn ? 'PASS' : '401 STOP', g1Tone, ink, 7.4);
    g.txt(signedIn ? 'token valid' : 'no credentials', 161, 102, g1Tone, 6.9, 'center', 72);

    if (signedIn) miniArrow(g, 204, 77, 218, 77, mint, 1.5, 5);
    else {
      dashArrow(g, 204, 77, 218, 77, fade(muted, 0.35), 1.1, 4.5);
      crossMark(g, 210, 77, 3, pink, 1.6);
    }

    // Gate 2: AuthZ
    const g2Tone = !signedIn ? muted : admin ? mint : gold;
    card(
      g,
      220,
      42,
      82,
      70,
      fade(g2Tone, signedIn ? 0.85 : 0.3),
      signedIn ? fade(g2Tone, 0.14) : '#131b2e',
      7,
    );
    g.txt('Gate 2 · AuthZ', 261, 53, signedIn ? white : muted, 8, 'center', 72);
    g.txt('Can delete?', 261, 66, muted, 7.2, 'center', 72);
    pill(
      g,
      230,
      76,
      62,
      16,
      !signedIn ? 'SKIPPED' : admin ? 'PASS' : '403 STOP',
      signedIn ? g2Tone : '#222c44',
      signedIn ? ink : muted,
      7.4,
    );
    g.txt(
      !signedIn ? 'blocked at G1' : admin ? 'Admin allowed' : 'Viewer denied',
      261,
      102,
      g2Tone,
      6.9,
      'center',
      72,
    );

    if (allowed) miniArrow(g, 304, 77, 318, 77, mint, 1.5, 5);
    else {
      dashArrow(g, 304, 77, 318, 77, fade(muted, 0.35), 1.1, 4.5);
      if (signedIn) crossMark(g, 310, 77, 3, gold, 1.6);
    }

    // Protected endpoint
    card(
      g,
      320,
      42,
      82,
      70,
      fade(allowed ? mint : muted, allowed ? 0.85 : 0.3),
      allowed ? fade(mint, 0.14) : '#131b2e',
      7,
    );
    g.txt('Endpoint', 361, 53, allowed ? white : muted, 8.2, 'center', 72);
    g.txt('DELETE /users', 361, 66, allowed ? mint : muted, 7, 'center', 72, 'monospace');
    pill(
      g,
      329,
      76,
      64,
      16,
      allowed ? '200 OK' : 'UNREACHED',
      allowed ? mint : '#222c44',
      allowed ? ink : muted,
      7.1,
    );
    g.txt(allowed ? 'row deleted' : 'protected', 361, 102, allowed ? mint : muted, 6.9, 'center', 72);

    pill(
      g,
      18,
      123,
      384,
      17,
      !signedIn
        ? '401 · identity unknown · stops at Gate 1 before role is checked'
        : admin
          ? '200 · verified Ada with Admin role passes both gates'
          : '403 · identity known (Ada), but Viewer role lacks delete permission',
      fade(tone, 0.14),
      tone,
      7.5,
      fade(tone, 0.45),
    );

    if (!signedIn) return '401 Unauthorized · anonymous blocked at Gate 1';
    return admin ? '200 OK · Signed-in Admin passes AuthN + AuthZ' : '403 Forbidden · Viewer fails Gate 2 AuthZ';
  },
  {
    tip: 'Click left half to toggle sign-in (AuthN) or right half to switch role (AuthZ).',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Sign out (Anon)' : 'Sign in (Ada)'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Set role: Viewer' : 'Set role: Admin'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'rbac-vs-abac http-status-codes idor-vulnerability',
  },
);

// 2. Session Cookies vs JWT
add(
  'Session Cookies vs JWT|stateless token|stateful session|JSON Web Token',
  'Trade a server-side session lookup for stateless signature verification',
  'Compare stateful session cookies with stateless signed JWTs for revocation',
  'A session cookie holds an opaque ID looked up in a server store on each request, enabling instant logout or revocation at the cost of a store hit. A signed JWT carries claims verified locally with zero database lookup, so a stolen token stays valid until expiry unless you add a blocklist.',
  'Do you need instant revocation of stolen tokens or zero-lookup horizontal scaling? Use opaque session cookies for server-controlled sessions, or short-lived JWTs paired with rotation and revocation checks.',
  [P('Token type', 'Session cookie|Signed JWT', 1), P('Scenario', 'Normal request|Revoke stolen token', 1)],
  (g, rawType, rawScenario) => {
    const jwt = Math.round(rawType) === 1;
    const revoke = Math.round(rawScenario) === 1;
    const leak = jwt && revoke;
    const tone = leak ? pink : mint;
    const status = !revoke ? '200 OK · valid' : jwt ? 'Still valid · 14m!' : '401 · revoked!';

    frame(
      g,
      jwt ? 'Signed JWT · stateless local check' : 'Session cookie · stateful lookup',
      status,
      tone,
      118,
    );

    // Browser
    card(g, 18, 42, 88, 68, fade(revoke ? pink : blue, 0.75), fade(revoke ? pink : blue, 0.12), 7);
    g.txt(revoke ? 'Stolen Client' : 'Browser', 62, 54, white, 8.4, 'center', 76);
    g.r(25, 64, 74, 18, '#0b1020', 4, fade(jwt ? lilac : blue, 0.5), 0.9);
    g.txt(jwt ? 'eyJhbG.sig' : 'sid=9f2a8c', 62, 73, jwt ? lilac : blue, 7.1, 'center', 66, 'monospace');
    g.txt(revoke ? 'replays token' : 'normal session', 62, 96, revoke ? pink : muted, 7, 'center', 76);

    miniArrow(g, 108, 76, 146, 76, revoke ? pink : blue, 1.5, 5);
    g.txt('GET /me', 127, 67, muted, 6.9, 'center', 36, 'monospace');

    // API Server
    card(g, 148, 39, 118, 74, fade(tone, 0.85), fade(tone, 0.13), 7);
    g.txt('API Server', 207, 50, white, 8.6, 'center', 104);
    g.txt(
      jwt ? 'verify HMAC sig' : 'lookup sid in DB',
      207,
      64,
      jwt ? lilac : blue,
      7.4,
      'center',
      106,
      'monospace',
    );
    pill(
      g,
      160,
      74,
      94,
      16,
      jwt ? 'sig valid · 0 DB' : revoke ? 'sid missing!' : 'sid -> user ada',
      jwt ? (revoke ? pink : lilac) : revoke ? mint : blue,
      ink,
      7.2,
    );
    g.txt(
      jwt ? 'exp: 14m left' : revoke ? 'rejected · 401' : 'accepted · 200',
      207,
      101,
      tone,
      7.2,
      'center',
      104,
    );

    // Arrow API -> Session DB
    if (!jwt) {
      miniArrow(g, 268, 76, 308, 76, revoke ? mint : blue, 1.5, 5);
      g.txt(revoke ? 'DELETED' : '+4 ms', 288, 67, revoke ? mint : blue, 6.8, 'center', 38, 'monospace');
    } else {
      dashArrow(g, 268, 76, 308, 76, fade(muted, 0.32), 1.1, 4.5);
      g.txt('0 DB hit', 288, 67, muted, 6.8, 'center', 38, 'monospace');
    }

    // Session DB
    const dbActive = !jwt;
    const dbTone = dbActive ? (revoke ? mint : blue) : muted;
    card(
      g,
      310,
      44,
      92,
      66,
      fade(dbTone, dbActive ? 0.85 : 0.28),
      dbActive ? fade(dbTone, 0.14) : '#131b2e',
      7,
    );
    g.d(356, 46, 42, dbActive ? fade(dbTone, 0.25) : '#1c253c', 5);
    g.txt('Session DB', 356, 61, dbActive ? white : muted, 8.2, 'center', 80);
    g.txt(
      dbActive ? (revoke ? 'row deleted' : '9f2a -> ada') : 'not queried',
      356,
      77,
      dbTone,
      7.2,
      'center',
      80,
      'monospace',
    );
    g.txt(
      dbActive ? (revoke ? 'instant logout' : 'shared store') : 'needs blocklist',
      356,
      94,
      dbActive ? muted : fade(muted, 0.65),
      6.9,
      'center',
      80,
    );

    pill(
      g,
      18,
      123,
      186,
      17,
      jwt ? 'Latency: 0 DB hit (local HMAC)' : 'Latency: +4 ms per request (DB)',
      fade(blue, 0.14),
      blue,
      7.4,
      fade(blue, 0.4),
    );
    pill(
      g,
      214,
      123,
      188,
      17,
      leak
        ? 'Revoke: stays valid 14m without blocklist'
        : revoke
          ? 'Revoke: instant 401 on next call'
          : jwt
            ? 'Revoke: must wait for exp or blocklist'
            : 'Revoke: delete 1 row to sign out',
      fade(tone, 0.14),
      tone,
      7.4,
      fade(tone, 0.4),
    );

    if (jwt) {
      return revoke
        ? 'JWT · revoked token stays valid 14m without blocklist'
        : 'JWT · verified locally with zero session DB lookup';
    }
    return revoke
      ? 'Session cookie · DB delete yields instant 401 revoke'
      : 'Session cookie · +4 ms DB lookup verifies session ID';
  },
  {
    tip: 'Click left half to toggle cookie vs JWT, or right half to test revocation.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Use session cookie' : 'Use signed JWT'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Normal request' : 'Revoke stolen token'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'refresh-token-rotation cookie-security-flags hmac-signature',
  },
);

// 3. OAuth 2.0 PKCE
add(
  'OAuth 2.0 PKCE|OAuth PKCE|authorization code flow|code verifier',
  'Bind an OAuth authorization code to the client using a hashed verifier',
  'Explain how OAuth 2.0 PKCE stops authorization code interception',
  'PKCE (Proof Key for Code Exchange) has the client send a SHA-256 code challenge when starting login and reveal the original random verifier when redeeming the authorization code. Even if an attacker intercepts the redirect code, they cannot exchange it without the verifier.',
  'Could a malicious app or redirect intercept your OAuth authorization code? Require PKCE with S256 on every authorization code flow so stolen codes fail without the client verifier.',
  [P('Protection', 'Plain auth code|PKCE (S256 challenge)', 1), P('Attacker', 'No intercept|Steals ?code=abc', 1)],
  (g, rawPkce, rawSteal) => {
    const pkce = Math.round(rawPkce) === 1;
    const steal = Math.round(rawSteal) === 1;
    const pwned = steal && !pkce;
    const tone = pwned ? pink : mint;
    const status = pwned ? 'Token stolen!' : steal ? 'Attacker rejected!' : '200 · token to App';

    frame(g, pkce ? 'OAuth 2.0 + PKCE (S256)' : 'Plain OAuth authorization code', status, tone, 118);

    const appX = 62;
    const atkX = 210;
    const authX = 352;

    // Actor headers & lifelines
    pill(g, appX - 42, 36, 84, 17, pkce ? 'App (has v)' : 'App', fade(blue, 0.2), blue, 7.6, fade(blue, 0.7));
    pill(
      g,
      atkX - 42,
      36,
      84,
      17,
      steal ? 'Attacker (active)' : 'Attacker (idle)',
      steal ? fade(pink, 0.2) : '#182138',
      steal ? pink : muted,
      7.4,
      steal ? fade(pink, 0.8) : fade(muted, 0.28),
    );
    pill(
      g,
      authX - 46,
      36,
      92,
      17,
      'Auth Server',
      fade(lilac, 0.2),
      lilac,
      7.6,
      fade(lilac, 0.7),
    );

    dashLine(g, appX, 54, appX, 116, fade(blue, 0.4), 1, [3, 3]);
    dashLine(g, atkX, 54, atkX, 116, steal ? fade(pink, 0.5) : fade(muted, 0.2), 1, [3, 3]);
    dashLine(g, authX, 54, authX, 116, fade(lilac, 0.4), 1, [3, 3]);

    // Step 1: App -> Auth Server
    miniArrow(g, appX + 2, 67, authX - 2, 67, blue, 1.5, 5);
    g.r(108, 56, 198, 10, '#11192b', 2);
    g.txt(
      pkce ? '1. /authorize + challenge = SHA256(v)' : '1. /authorize?client_id=app',
      207,
      61,
      blue,
      7,
      'center',
      194,
      'monospace',
    );

    // Step 2: Auth Server -> App (with optional intercept at Attacker)
    miniArrow(g, authX - 2, 87, appX + 2, 87, lilac, 1.5, 5);
    g.r(240, 76, 98, 10, '#11192b', 2);
    g.txt('2. ?code=abc', 289, 81, lilac, 7, 'center', 94, 'monospace');
    if (steal) {
      g.d(atkX, 87, 5, pink);
      g.d(atkX, 87, 2, ink);
      g.r(104, 76, 78, 10, '#11192b', 2);
      g.txt('intercepted!', 143, 81, pink, 7, 'center', 74);
    }

    // Step 3: Code redemption
    if (steal) {
      miniArrow(g, atkX + 2, 107, authX - 2, 107, pwned ? pink : mint, 1.5, 5);
      g.r(228, 96, 110, 10, '#11192b', 2);
      g.txt(
        pkce ? '3. code (no v!)' : '3. code=abc only',
        283,
        101,
        pwned ? pink : mint,
        7,
        'center',
        106,
        'monospace',
      );
      if (pkce) crossMark(g, 336, 107, 3, mint, 1.6);
    } else {
      miniArrow(g, appX + 2, 107, authX - 2, 107, mint, 1.5, 5);
      g.r(116, 96, 180, 10, '#11192b', 2);
      g.txt(
        pkce ? '3. code=abc + verifier v' : '3. code=abc',
        206,
        101,
        mint,
        7,
        'center',
        176,
        'monospace',
      );
    }

    // Bottom verdict strip
    pill(
      g,
      18,
      123,
      186,
      17,
      pkce ? 'Check: SHA256(v) === challenge' : 'Check: code=abc matches',
      fade(lilac, 0.14),
      lilac,
      7.3,
      fade(lilac, 0.4),
    );
    pill(
      g,
      214,
      123,
      188,
      17,
      pwned
        ? '200 · access_token leaked to attacker!'
        : steal
          ? '400 · verifier missing · code useless'
          : pkce
            ? '200 · verifier matches · token issued'
            : '200 · token issued (no intercept)',
      fade(tone, 0.14),
      tone,
      7.3,
      fade(tone, 0.45),
    );

    if (pwned) return 'Plain OAuth · stolen ?code=abc yields access_token';
    if (steal) return 'PKCE · attacker lacks verifier v, redemption blocked';
    return pkce ? 'PKCE · SHA256(v) matches challenge, token issued' : 'Plain OAuth · token issued to App';
  },
  {
    tip: 'Click left half to toggle PKCE (S256), or right half to simulate code theft.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Disable PKCE' : 'Enable PKCE (S256)'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Stop intercept' : 'Steal ?code=abc'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'refresh-token-rotation hashing-vs-encryption',
  },
);

// 4. Refresh Token Rotation
add(
  'Refresh Token Rotation|token rotation|reuse detection|access token',
  'Issue a fresh refresh token each time and revoke the family on reuse',
  'Explain refresh token rotation and reuse detection',
  'Refresh token rotation replaces a refresh token on every exchange and pairs it with a short-lived access token. If an already-used refresh token is presented again, the server detects probable theft and immediately revokes the entire token family, forcing re-authentication.',
  'How do you detect a stolen long-lived refresh token? Rotate refresh tokens on every refresh and revoke the entire token family whenever a previously spent token is replayed.',
  [R('Refresh step', 1, 3, 2), P('Replay old RT1?', 'No (normal)|Yes (stolen replay)', 1)],
  (g, rawStep, rawReplay) => {
    const step = clamp(Math.round(rawStep), 1, 3);
    const replay = Math.round(rawReplay) === 1;
    const revoked = replay && step >= 2;
    const race = replay && step === 1;
    const tone = revoked ? pink : race ? gold : mint;
    const status = revoked ? 'Family revoked!' : race ? 'RT1 race · watched' : 'Step ' + step + '/3 · active';

    frame(g, 'Token family #7 · rotation & reuse', status, tone, 118);

    // Family container
    dashRect(
      g,
      18,
      36,
      384,
      80,
      revoked ? pink : race ? gold : fade(blue, 0.45),
      revoked ? fade(pink, 0.08) : race ? fade(gold, 0.06) : '#0e1526',
      8,
      revoked ? 1.5 : 1.1,
    );
    g.txt(
      revoked
        ? 'family #7 · ALL TOKENS INVALIDATED'
        : race
          ? 'family #7 · attacker holds copy of RT1'
          : 'family #7 · single active refresh token',
      210,
      44,
      revoked ? pink : race ? gold : muted,
      7.1,
      'center',
      360,
    );

    const xs = [28, 162, 296];
    const w = 96;
    for (let i = 0; i < 3; i++) {
      const n = i + 1;
      const x = xs[i];
      const issued = n <= step;
      const isCurrent = n === step;
      const isUsed = n < step;
      const hitRt1 = replay && n === 1;

      let nodeTone = muted;
      let stateText = 'NOT ISSUED';
      let pillBg = '#222c44';
      let pillFg = muted;

      if (revoked) {
        if (hitRt1) {
          nodeTone = pink;
          stateText = 'REPLAYED!';
          pillBg = pink;
          pillFg = ink;
        } else if (issued) {
          nodeTone = pink;
          stateText = 'REVOKED';
          pillBg = fade(pink, 0.25);
          pillFg = pink;
        }
      } else if (isCurrent) {
        nodeTone = hitRt1 ? gold : mint;
        stateText = hitRt1 ? 'ACTIVE · RACE' : 'ACTIVE';
        pillBg = nodeTone;
        pillFg = ink;
      } else if (isUsed) {
        nodeTone = blue;
        stateText = 'USED (SPENT)';
        pillBg = fade(blue, 0.22);
        pillFg = blue;
      }

      card(
        g,
        x,
        52,
        w,
        40,
        fade(nodeTone, issued || hitRt1 ? 0.85 : 0.25),
        issued || hitRt1 ? fade(nodeTone, 0.14) : '#131b2e',
        6,
      );
      g.txt('RT' + n, x + w / 2, 62, issued ? white : muted, 8.6, 'center', w - 12, 'monospace');
      pill(g, x + 8, 71, w - 16, 15, stateText, pillBg, pillFg, 6.8);

      // Short-lived access token pill beneath each RT
      const atLive = isCurrent && !revoked;
      pill(
        g,
        x + 12,
        96,
        w - 24,
        14,
        issued ? '15m AT' + n + (revoked ? ' ✗' : isUsed ? ' · old' : '') : 'AT' + n + ' –',
        atLive ? fade(lilac, 0.22) : revoked && issued ? fade(pink, 0.15) : '#161f35',
        atLive ? lilac : revoked && issued ? pink : muted,
        6.7,
        atLive ? fade(lilac, 0.65) : revoked && issued ? fade(pink, 0.5) : null,
      );

      if (i < 2) {
        const activeEdge = n < step;
        if (activeEdge) {
          miniArrow(g, x + w + 3, 72, xs[i + 1] - 3, 72, revoked ? pink : blue, 1.4, 4.8);
          g.txt('rotate', (x + w + xs[i + 1]) / 2, 63, revoked ? pink : blue, 6.6, 'center', 34);
        } else {
          dashArrow(g, x + w + 3, 72, xs[i + 1] - 3, 72, fade(muted, 0.28), 1, 4.2);
        }
      }
    }

    pill(
      g,
      18,
      123,
      384,
      17,
      revoked
        ? 'Reuse detector: spent RT1 replayed -> revoked RT1–RT' + step + ', force re-login'
        : race
          ? 'RT1 not rotated yet · next refresh with RT1 will collide and revoke family'
          : 'RT' + step + ' active (15m AT' + step + ') · earlier refresh tokens spent',
      fade(tone, 0.14),
      tone,
      7.4,
      fade(tone, 0.45),
    );

    if (revoked) return 'Replay of used RT1 · entire token family revoked';
    if (race) return 'Step 1/3 · stolen RT1 copy triggers alarm on reuse';
    return 'Step ' + step + '/3 · RT' + step + ' active, old tokens spent';
  },
  {
    tip: 'Click RT1, RT2, or RT3 to pick the refresh step, or click the bottom bar to toggle replay.',
    point: (x, y, oa, ob) => {
      if (y >= 116) return [oa, 1 - Math.round(ob)];
      const step = x < 144 ? 1 : x < 278 ? 2 : 3;
      return [step, ob];
    },
    actions: [
      ['Next refresh', (a, b) => [Math.round(a) >= 3 ? 1 : Math.round(a) + 1, b]],
      [(_a, b) => (Math.round(b) ? 'Clear replay' : 'Replay old RT1'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'session-cookies-vs-jwt oauth-2-0-pkce',
  },
);

// 5. Passkeys & WebAuthn
add(
  'Passkeys & WebAuthn|FIDO2|passkey|passwordless',
  'Stop phishing with origin-bound public-key credentials on the device',
  'Explain why passkeys and WebAuthn resist phishing sites',
  'Passkeys use WebAuthn public-key cryptography stored in a device authenticator. The browser binds every sign-in challenge to the exact origin domain, so a lookalike phishing site fails the origin check and receives neither a password nor a valid signature.',
  'Are users still typing reusable secrets into login forms? Add WebAuthn passkeys so the browser verifies the exact relying-party origin and refuses to sign on phishing domains.',
  [P('Credential', 'Password|Passkey (WebAuthn)', 1), P('Site visited', 'example.com (real)|examp1e.com (phish)', 1)],
  (g, rawCred, rawSite) => {
    const passkey = Math.round(rawCred) === 1;
    const phish = Math.round(rawSite) === 1;
    const stolen = phish && !passkey;
    const tone = stolen ? pink : mint;
    const status = stolen ? 'Stolen!' : phish ? 'Phishing blocked!' : '200 · signed in';

    frame(
      g,
      passkey ? 'Passkey · origin-bound signature' : 'Password · shared secret',
      status,
      tone,
      118,
    );

    // Browser address bar
    card(g, 18, 36, 384, 22, fade(phish ? pink : mint, 0.75), '#0b1020', 6);
    lockIcon(g, 31, 48, phish ? pink : mint, phish);
    g.txt(
      phish ? 'https://examp1e.com/login' : 'https://example.com/login',
      43,
      47,
      phish ? pink : white,
      8.1,
      'left',
      220,
      'monospace',
    );
    pill(
      g,
      292,
      39,
      102,
      16,
      phish ? 'PHISH (1 ≠ l)' : 'REAL ORIGIN',
      fade(phish ? pink : mint, 0.2),
      phish ? pink : mint,
      7.1,
      fade(phish ? pink : mint, 0.65),
    );

    // User device chip
    card(g, 18, 66, 122, 50, fade(blue, 0.75), fade(blue, 0.12), 7);
    g.txt(passkey ? 'Device Authenticator' : 'User / Password Mgr', 79, 77, white, 7.8, 'center', 110);
    g.txt(
      passkey ? 'key -> example.com' : 'pw: "S3cr3t!2026"',
      79,
      91,
      blue,
      7.1,
      'center',
      110,
      'monospace',
    );
    g.txt(
      passkey ? 'private key stays local' : 'secret leaves device',
      79,
      104,
      muted,
      6.9,
      'center',
      110,
    );

    // Middle exchange arrow / origin check
    if (passkey && phish) {
      dashArrow(g, 142, 91, 274, 91, fade(muted, 0.4), 1.2, 4.8);
      crossMark(g, 208, 91, 4.2, mint, 2);
      g.txt('example.com ≠ examp1e.com', 208, 76, pink, 6.7, 'center', 124, 'monospace');
      g.txt('refuses to sign', 208, 106, mint, 7, 'center', 120);
    } else if (passkey) {
      miniArrow(g, 142, 91, 274, 91, mint, 1.6, 5.2);
      g.txt('origin hash matches ✓', 208, 79, mint, 7, 'center', 120);
      g.txt('sig(challenge, origin)', 208, 102, lilac, 6.8, 'center', 122, 'monospace');
    } else {
      miniArrow(g, 142, 91, 274, 91, phish ? pink : gold, 1.6, 5.2);
      g.txt(phish ? 'POST plaintext pw!' : 'POST password', 208, 79, phish ? pink : gold, 7, 'center', 120);
      g.txt('no origin binding', 208, 102, muted, 6.8, 'center', 120);
    }

    // Remote server
    card(g, 276, 66, 126, 50, fade(tone, 0.85), fade(tone, 0.13), 7);
    g.txt(phish ? 'examp1e.com' : 'example.com', 339, 77, white, 8.1, 'center', 114, 'monospace');
    g.txt(
      stolen
        ? 'Captured password!'
        : phish
          ? 'Gets nothing (0 bytes)'
          : passkey
            ? 'pubKey verified · 200'
            : 'hash matched · 200',
      339,
      91,
      tone,
      7.2,
      'center',
      114,
    );
    g.txt(
      stolen ? 'attacker logs into real site' : phish ? 'origin check saved user' : 'session started',
      339,
      104,
      muted,
      6.8,
      'center',
      114,
    );

    pill(
      g,
      18,
      123,
      384,
      17,
      stolen
        ? 'Password typed on examp1e.com is sent straight to the phisher'
        : phish
          ? 'WebAuthn compares RP ID hashes · lookalike domains cannot trigger signing'
          : passkey
            ? 'Private key stays in hardware; only a one-time signature crosses the wire'
            : 'Valid on example.com, but still vulnerable on a lookalike phishing domain',
      fade(tone, 0.14),
      tone,
      7.3,
      fade(tone, 0.45),
    );

    if (stolen) return 'Password · plaintext stolen on examp1e.com phish';
    if (phish) return 'Passkey · origin mismatch blocks examp1e.com phish';
    return passkey ? 'Passkey · signed origin challenge verified (200)' : 'Password · accepted on example.com';
  },
  {
    tip: 'Click left half to toggle password vs passkey, or right half to switch real vs phish site.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Use password' : 'Use passkey'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Visit example.com' : 'Visit examp1e.com'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'digital-signatures multi-factor-authentication open-redirect',
  },
);

// 6. RBAC vs ABAC
add(
  'RBAC vs ABAC|role-based access control|attribute-based access control',
  'Compare coarse role checks against fine-grained attribute policies',
  'Compare RBAC and ABAC authorization models with an example',
  'Role-based access control (RBAC) grants permissions solely from assigned roles such as Editor or Admin, which is simple but can be overly broad. Attribute-based access control (ABAC) evaluates properties of the user, resource, and context, such as matching departments or regions.',
  'Does a single role let users edit another department or tenant resource? Keep RBAC for coarse capability tiers and add ABAC attribute rules whenever access depends on ownership or context.',
  [P('Model', 'RBAC (role only)|ABAC (attributes)', 1), P('Document dept', 'Sales (matches)|Engineering (other)', 1)],
  (g, rawModel, rawDept) => {
    const abac = Math.round(rawModel) === 1;
    const eng = Math.round(rawDept) === 1;
    const overBroad = !abac && eng;
    const deny = abac && eng;
    const tone = overBroad ? gold : deny ? pink : mint;
    const status = overBroad ? 'Allow · over-broad!' : deny ? 'Deny · scoped' : 'Allow · 200 OK';

    frame(g, abac ? 'ABAC · attribute policy check' : 'RBAC · role-only check', status, tone, 118);

    // User card
    card(g, 18, 40, 110, 74, fade(blue, 0.75), fade(blue, 0.12), 7);
    g.txt('User', 73, 51, white, 8.5, 'center', 96);
    pill(g, 28, 59, 90, 14, 'role: Editor', fade(mint, 0.2), mint, 7, fade(mint, 0.5));
    pill(
      g,
      28,
      77,
      90,
      14,
      'dept: Sales',
      abac ? fade(blue, 0.24) : '#161f35',
      abac ? blue : muted,
      7,
      abac ? fade(blue, 0.65) : null,
    );
    pill(
      g,
      28,
      95,
      90,
      14,
      'region: EU',
      abac ? fade(lilac, 0.2) : '#161f35',
      abac ? lilac : muted,
      7,
      abac ? fade(lilac, 0.5) : null,
    );

    miniArrow(g, 130, 77, 150, 77, muted, 1.4, 4.8);

    // Document card
    card(g, 152, 40, 116, 74, fade(lilac, 0.7), fade(lilac, 0.1), 7);
    g.txt('Document', 210, 51, white, 8.5, 'center', 102);
    pill(g, 162, 59, 96, 14, 'state: Draft', '#161f35', muted, 7);
    pill(
      g,
      162,
      77,
      96,
      14,
      eng ? 'dept: Engineering' : 'dept: Sales',
      abac ? fade(eng ? pink : mint, 0.24) : '#161f35',
      abac ? (eng ? pink : mint) : muted,
      6.9,
      abac ? fade(eng ? pink : mint, 0.65) : null,
    );
    pill(
      g,
      162,
      95,
      96,
      14,
      'region: EU',
      abac ? fade(lilac, 0.2) : '#161f35',
      abac ? lilac : muted,
      7,
      abac ? fade(lilac, 0.5) : null,
    );

    miniArrow(g, 270, 77, 290, 77, tone, 1.5, 5);

    // Verdict card
    card(g, 292, 40, 110, 74, fade(tone, 0.85), fade(tone, 0.14), 7);
    g.txt('Decision', 347, 51, white, 8.5, 'center', 96);
    pill(g, 304, 64, 86, 18, deny ? 'DENY · 403' : 'ALLOW · 200', tone, ink, 7.6);
    g.txt(
      overBroad ? 'ignores dept!' : deny ? 'Sales ≠ Engineering' : abac ? 'role + dept match' : 'Editor role match',
      347,
      92,
      tone,
      7,
      'center',
      98,
    );
    g.txt(
      overBroad ? 'over-broad access' : deny ? 'cross-dept blocked' : 'edit permitted',
      347,
      104,
      muted,
      6.8,
      'center',
      98,
    );

    pill(
      g,
      18,
      123,
      384,
      17,
      abac
        ? 'rule: role === "Editor" && user.dept === doc.dept'
        : 'rule: role === "Editor"  // dept attribute not checked',
      fade(tone, 0.14),
      tone,
      7.3,
      fade(tone, 0.45),
    );

    if (overBroad) return 'RBAC · allows Sales Editor into Engineering doc';
    if (deny) return 'ABAC · denies Engineering doc (dept mismatch)';
    return abac ? 'ABAC · allows Sales doc (role + dept match)' : 'RBAC · allows Sales doc (role matches)';
  },
  {
    tip: 'Click left half to switch RBAC vs ABAC, or right half to toggle document department.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Switch to RBAC' : 'Switch to ABAC'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Doc: Sales' : 'Doc: Engineering'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'authentication-vs-authorization row-level-security principle-of-least-privilege',
  },
);

// 7. Row-Level Security
add(
  'Row-Level Security|RLS|multi-tenant isolation|tenant policy',
  'Enforce tenant isolation inside the database even when queries omit WHERE',
  'Explain Postgres Row-Level Security for multi-tenant isolation',
  'Row-Level Security (RLS) attaches a predicate directly to a database table so the engine automatically filters every read and write for the active session tenant. Even if application code forgets a WHERE clause, rows belonging to other tenants stay invisible.',
  'What happens if a single query forgets its tenant WHERE clause? Enable database Row-Level Security tied to the authenticated session tenant so isolation is enforced at the storage layer.',
  [P('Isolation', 'App forgot WHERE|Postgres RLS policy', 1), P('Session tenant', 'tenant = acme|tenant = globex', 0)],
  (g, rawRls, rawTenant) => {
    const rls = Math.round(rawRls) === 1;
    const tenant = Math.round(rawTenant) === 0 ? 'acme' : 'globex';
    const other = tenant === 'acme' ? 'globex' : 'acme';
    const tone = rls ? mint : pink;

    frame(
      g,
      'invoices · session = ' + tenant,
      rls ? '2/4 rows · isolated' : '4/4 rows · LEAK!',
      tone,
      118,
    );

    // SQL query bar
    card(g, 18, 35, 384, 18, fade(tone, 0.55), '#0b1020', 5);
    g.txt(
      rls ? 'SELECT * FROM invoices  WHERE tenant = current_user' : 'SELECT * FROM invoices',
      26,
      44,
      rls ? mint : white,
      7.1,
      'left',
      276,
      'monospace',
    );
    pill(
      g,
      308,
      37.5,
      88,
      13,
      rls ? 'RLS INJECTED' : 'NO WHERE!',
      tone,
      ink,
      6.6,
    );

    // 4-row table
    card(g, 18, 57, 384, 62, fade(muted, 0.35), '#0d1424', 6);
    g.r(18, 57, 384, 12, '#18223a', 5);
    g.txt('id', 34, 63, muted, 6.8, 'left', 40, 'monospace');
    g.txt('tenant', 86, 63, muted, 6.8, 'left', 70, 'monospace');
    g.txt('amount', 166, 63, muted, 6.8, 'left', 60, 'monospace');
    g.txt('status', 238, 63, muted, 6.8, 'left', 54, 'monospace');
    g.txt('result', 322, 63, muted, 6.8, 'left', 72, 'monospace');

    const rows = [
      { id: '#101', t: 'acme', amt: '$4,200', st: 'paid' },
      { id: '#102', t: 'globex', amt: '$9,800', st: 'open' },
      { id: '#103', t: 'acme', amt: '$1,150', st: 'paid' },
      { id: '#104', t: 'globex', amt: '$6,500', st: 'open' },
    ];
    rows.forEach((row, i) => {
      const ry = 70 + i * 12;
      const mine = row.t === tenant;
      const leaked = !rls && !mine;
      const bg = leaked ? fade(pink, 0.2) : mine ? fade(mint, 0.13) : '#0e1424';
      g.r(20, ry, 380, 11, bg, 2);
      const fg = leaked ? white : mine ? white : fade(muted, 0.48);
      g.txt(row.id, 34, ry + 5.5, fg, 7, 'left', 40, 'monospace');
      g.txt(row.t, 86, ry + 5.5, mine ? mint : leaked ? pink : fade(muted, 0.48), 7, 'left', 70, 'monospace');
      g.txt(row.amt, 166, ry + 5.5, fg, 7, 'left', 60, 'monospace');
      g.txt(row.st, 238, ry + 5.5, fg, 7, 'left', 54, 'monospace');
      g.txt(
        leaked ? 'LEAKED!' : mine ? 'returned ✓' : 'hidden (RLS)',
        322,
        ry + 5.5,
        leaked ? pink : mine ? mint : fade(muted, 0.48),
        6.9,
        'left',
        72,
      );
    });

    pill(
      g,
      18,
      124,
      384,
      16,
      rls
        ? 'RLS hides all ' + other + ' rows even though the app query lacked WHERE'
        : 'Cross-tenant leak! ' + other + ' invoices returned to ' + tenant,
      fade(tone, 0.14),
      tone,
      7.4,
      fade(tone, 0.45),
    );

    return rls
      ? 'RLS · ' + tenant + ' sees only its 2 matching rows'
      : 'No WHERE · cross-tenant leak exposes all 4 rows';
  },
  {
    tip: 'Click left half to toggle RLS policy, or right half to switch the active tenant.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Drop RLS policy' : 'Enable RLS policy'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Session: acme' : 'Session: globex'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'idor-vulnerability rbac-vs-abac principle-of-least-privilege',
  },
);

// 8. Cookie Security Flags
add(
  'Cookie Security Flags|HttpOnly|Secure|SameSite',
  'Lock down session cookies against scripts, plain HTTP, and cross-site posts',
  'Explain HttpOnly, Secure, and SameSite cookie flags',
  'Each cookie attribute blocks a different browser attack vector: HttpOnly hides the cookie from JavaScript (document.cookie), Secure restricts transmission to HTTPS, and SameSite=Lax withholds it on cross-site state-changing requests such as forged POST forms.',
  'Are your session cookies missing HttpOnly, Secure, or SameSite attributes? Set all three on every session cookie so a single missing flag does not expose the token to XSS, sniffing, or CSRF.',
  [
    P('Attack vector', 'XSS document.cookie|Plain HTTP sniff|Cross-site POST', 0),
    P('Cookie flags', 'None|HttpOnly+Secure+Lax', 1),
  ],
  (g, rawAttack, rawFlags) => {
    const attack = clamp(Math.round(rawAttack), 0, 2);
    const guarded = Math.round(rawFlags) === 1;
    const tone = guarded ? mint : pink;

    const specs = [
      {
        flag: 'HttpOnly',
        title: 'XSS payload',
        cmd: 'document.cookie',
        desc: 'script reads session ID',
        ok: 'hidden from JS API',
        bad: 'returns "sid=8k3p9"',
      },
      {
        flag: 'Secure',
        title: 'Plain HTTP sniff',
        cmd: 'GET http://site.com',
        desc: 'open Wi-Fi eavesdropper',
        ok: 'sent over HTTPS only',
        bad: 'leaked in cleartext',
      },
      {
        flag: 'SameSite=Lax',
        title: 'Cross-site POST',
        cmd: 'evil.com -> POST /pay',
        desc: 'forged form submission',
        ok: 'omitted on cross-site POST',
        bad: 'attached automatically',
      },
    ];
    const cur = specs[attack];

    frame(
      g,
      'Set-Cookie security attributes',
      guarded ? 'Blocked · ' + cur.flag : 'Cookie exposed!',
      tone,
      128,
    );

    // Set-Cookie header bar
    card(g, 18, 38, 384, 28, fade(blue, 0.5), '#0b1020', 6);
    g.txt('Set-Cookie: sid=8k3p9;', 26, 52, white, 7.8, 'left', 132, 'monospace');

    const pills = [
      { x: 164, w: 68, text: 'HttpOnly' },
      { x: 238, w: 60, text: 'Secure' },
      { x: 304, w: 90, text: 'SameSite=Lax' },
    ];
    pills.forEach((item, i) => {
      const match = i === attack;
      if (guarded) {
        pill(
          g,
          item.x,
          43,
          item.w,
          18,
          item.text,
          match ? mint : fade(blue, 0.2),
          match ? ink : blue,
          7.1,
          match ? null : fade(blue, 0.45),
        );
      } else {
        dashRect(
          g,
          item.x,
          43,
          item.w,
          18,
          match ? pink : fade(muted, 0.35),
          match ? fade(pink, 0.1) : '#12192b',
          9,
          match ? 1.3 : 1,
          [3, 2],
        );
        g.txt(item.text, item.x + item.w / 2, 52, match ? pink : fade(muted, 0.5), 7, 'center', item.w - 8);
      }
    });

    // Attack card
    card(g, 18, 74, 168, 42, fade(pink, 0.65), fade(pink, 0.1), 7);
    g.txt(cur.title, 102, 84, white, 8.2, 'center', 154);
    g.txt(cur.cmd, 102, 96, pink, 7.2, 'center', 154, 'monospace');
    g.txt(cur.desc, 102, 107, muted, 6.8, 'center', 154);

    // Arrow from Attack -> Result
    if (guarded) {
      dashArrow(g, 188, 95, 228, 95, mint, 1.4, 4.8);
      crossMark(g, 208, 95, 3.6, mint, 1.8);
    } else {
      miniArrow(g, 188, 95, 228, 95, pink, 1.6, 5.2);
    }

    // Outcome card
    card(g, 230, 74, 172, 42, fade(tone, 0.85), fade(tone, 0.14), 7);
    g.txt(guarded ? 'Browser blocked attack' : 'Session cookie exposed!', 316, 84, white, 8.1, 'center', 158);
    g.txt(guarded ? cur.ok : cur.bad, 316, 97, tone, 7.4, 'center', 158, 'monospace');
    g.txt(
      guarded ? 'active guard: ' + cur.flag : 'missing flag: ' + cur.flag,
      316,
      108,
      muted,
      6.8,
      'center',
      158,
    );

    pill(
      g,
      18,
      123,
      384,
      17,
      guarded
        ? 'All 3 flags set · ' + cur.flag + ' neutralizes ' + cur.title.toLowerCase()
        : 'No flags set · add ' + cur.flag + ' to stop ' + cur.title.toLowerCase(),
      fade(tone, 0.14),
      tone,
      7.4,
      fade(tone, 0.45),
    );

    return guarded
      ? cur.flag + ' · blocks ' + cur.title.toLowerCase()
      : 'No flags · ' + cur.title.toLowerCase() + ' exposes sid';
  },
  {
    tip: 'Click a flag pill to inspect its attack vector, or click below to cycle attack or toggle flags.',
    point: (x, y, oa, ob) => {
      if (y >= 36 && y <= 68 && x >= 162) {
        return [x < 235 ? 0 : x < 301 ? 1 : 2, ob];
      }
      return x < 210 ? [(Math.round(oa) + 1) % 3, ob] : [oa, 1 - Math.round(ob)];
    },
    actions: [
      ['Next attack', (a, b) => [(Math.round(a) + 1) % 3, b]],
      [(_a, b) => (Math.round(b) ? 'Clear all flags' : 'Set all 3 flags'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'csrf-protection cross-site-scripting session-cookies-vs-jwt',
  },
);

// 9. Multi-Factor Authentication
add(
  'Multi-Factor Authentication|MFA|TOTP|2FA|one-time password',
  'Require a second independent factor so a leaked password is not enough',
  'Explain how MFA and TOTP codes protect accounts after a password leak',
  'Multi-factor authentication (MFA) combines at least two independent proofs of identity, such as something you know (a password) and something you have (a 30-second TOTP authenticator). If a password leaks in a breach, the attacker still lacks the second factor.',
  'Does a single stolen password unlock privileged accounts? Require MFA such as TOTP or passkeys so credential breaches cannot grant access on their own.',
  [P('Factors enabled', 'Password only|Password + TOTP', 1), P('Password leaked?', 'Safe|Stolen in breach', 1)],
  (g, rawMfa, rawLeak) => {
    const mfa = Math.round(rawMfa) === 1;
    const leaked = Math.round(rawLeak) === 1;
    const breached = leaked && !mfa;
    const blocked = leaked && mfa;
    const tone = breached ? pink : mint;
    const status = breached ? 'Account breached!' : blocked ? 'Blocked at MFA!' : '200 · owner login';

    frame(g, mfa ? '2-factor login · password + TOTP' : 'Single-factor · password only', status, tone, 118);

    // Caller card
    card(g, 18, 46, 70, 62, fade(leaked ? pink : blue, 0.75), fade(leaked ? pink : blue, 0.12), 7);
    g.txt(leaked ? 'Attacker' : 'Owner', 53, 59, white, 8.2, 'center', 60);
    g.txt(leaked ? 'has leaked' : 'knows pw', 53, 74, leaked ? pink : blue, 7, 'center', 60);
    g.txt(leaked ? 'password' : mfa ? '+ phone' : 'only', 53, 88, leaked ? pink : muted, 7, 'center', 60);

    miniArrow(g, 90, 77, 104, 77, leaked ? pink : blue, 1.5, 4.8);

    // Factor 1: Password
    card(g, 106, 40, 96, 74, fade(leaked ? gold : mint, 0.8), fade(leaked ? gold : mint, 0.12), 7);
    g.txt('1. Know · Password', 154, 51, white, 7.6, 'center', 86);
    g.r(114, 60, 80, 18, '#0b1020', 4, fade(muted, 0.4), 0.9);
    g.txt('••••••••••', 154, 69, white, 8.2, 'center', 72, 'monospace');
    pill(
      g,
      118,
      83,
      72,
      15,
      leaked ? 'LEAKED · PASS' : 'VALID · PASS',
      leaked ? gold : mint,
      ink,
      6.9,
    );
    g.txt(leaked ? 'from breach dump' : 'owner entered', 154, 106, muted, 6.7, 'center', 86);

    miniArrow(g, 204, 77, 218, 77, leaked ? gold : mint, 1.5, 4.8);

    // Factor 2: TOTP
    if (mfa) {
      card(g, 220, 40, 98, 74, fade(mint, 0.85), fade(mint, 0.13), 7);
      g.txt('2. Have · TOTP', 269, 51, white, 7.8, 'center', 86);
      g.r(228, 60, 82, 18, '#0b1020', 4, fade(blue, 0.5), 0.9);
      // 30s countdown ring (left inside box)
      const rx = 239;
      const ry = 69;
      const rr = 5.5;
      const { ctx } = g;
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = '#263350';
      ctx.lineWidth = 2;
      ctx.arc(rx, ry, rr, 0, tau);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = blue;
      ctx.lineWidth = 2;
      ctx.arc(rx, ry, rr, -Math.PI / 2, -Math.PI / 2 + tau * (19 / 30));
      ctx.stroke();
      ctx.restore();
      g.txt('482 917', 278, 69, blocked ? muted : blue, 7.8, 'center', 54, 'monospace');
      pill(g, 232, 83, 74, 15, blocked ? 'MISSING · DENY' : 'VALID · PASS', mint, ink, 6.8);
      g.txt('rotates every 30s', 269, 106, muted, 6.7, 'center', 86);
    } else {
      dashRect(g, 220, 40, 98, 74, fade(muted, 0.35), '#131b2e', 7, 1.1);
      g.txt('2. Have · TOTP', 269, 51, muted, 7.8, 'center', 86);
      pill(g, 232, 72, 74, 16, 'DISABLED', '#222c44', muted, 7);
      g.txt('skipped!', 269, 98, breached ? pink : muted, 7, 'center', 86);
    }

    // Arrow to Account
    if (blocked) {
      dashArrow(g, 320, 77, 334, 77, fade(muted, 0.4), 1.2, 4.5);
      crossMark(g, 327, 77, 3.2, mint, 1.7);
    } else {
      miniArrow(g, 320, 77, 334, 77, breached ? pink : mint, 1.5, 4.8);
    }

    // Account card
    card(g, 336, 46, 66, 62, fade(tone, 0.85), fade(tone, 0.14), 7);
    g.txt('Account', 369, 58, white, 8, 'center', 56);
    lockIcon(g, 369, 76, tone, !blocked);
    g.txt(breached ? 'BREACHED' : blocked ? 'LOCKED' : 'OPEN', 369, 95, tone, 7.2, 'center', 56);

    pill(
      g,
      18,
      123,
      384,
      17,
      breached
        ? 'Breached! Stolen password alone opened the account'
        : blocked
          ? 'Blocked! Attacker has the password but not the 30s TOTP code'
          : mfa
            ? 'Owner passes both password and TOTP · protected if password leaks'
            : 'Owner enters safely, but a password leak would immediately breach it',
      fade(tone, 0.14),
      tone,
      7.3,
      fade(tone, 0.45),
    );

    if (breached) return 'Password only · leaked password breaches account';
    if (blocked) return 'Password + TOTP · blocks attacker without 2nd factor';
    return mfa ? 'Password + TOTP · owner passes both factors' : 'Password only · no backup if password leaks';
  },
  {
    tip: 'Click left half to toggle MFA (TOTP), or right half to toggle password breach.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Disable TOTP' : 'Enable TOTP'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Mark password safe' : 'Leak password'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'passkeys-webauthn password-salting',
  },
);

// 10. Fail-Closed vs Fail-Open
add(
  'Fail-Closed vs Fail-Open|fail closed|fail open|default deny',
  'Decide whether a policy gate denies or allows traffic when auth fails',
  'Compare fail-closed and fail-open behavior during an auth outage',
  'A fail-closed system denies access by default when its policy or authentication dependency times out, protecting data at the cost of availability. A fail-open system allows requests through during an outage, favoring uptime while creating a complete authorization bypass.',
  'What should happen when your auth or policy service times out? Default security-sensitive checks to fail-closed (503 or 403), and reserve fail-open only for non-critical telemetry or soft limits.',
  [P('Failure policy', 'Fail-closed (deny)|Fail-open (allow)', 0), P('Auth service', 'Healthy (200)|Unreachable (timeout)', 1)],
  (g, rawPolicy, rawHealth) => {
    const failOpen = Math.round(rawPolicy) === 1;
    const down = Math.round(rawHealth) === 1;
    const bypass = down && failOpen;
    const safeDeny = down && !failOpen;
    const tone = bypass ? pink : mint;
    const status = bypass ? 'BYPASS · 200!' : safeDeny ? '503 · denied safe' : '200 · verified';

    frame(
      g,
      failOpen ? 'Fail-open · allow on outage' : 'Fail-closed · deny on outage',
      status,
      tone,
      118,
    );

    // Request
    card(g, 18, 44, 80, 40, fade(blue, 0.75), fade(blue, 0.12), 7);
    g.txt('Request', 58, 56, white, 8.2, 'center', 68);
    g.txt('GET /admin', 58, 70, blue, 7.1, 'center', 68, 'monospace');

    miniArrow(g, 100, 64, 138, 64, blue, 1.5, 5);

    // Policy Gate
    const gateTone = bypass ? pink : safeDeny ? mint : failOpen ? gold : blue;
    card(g, 140, 38, 128, 50, fade(gateTone, 0.85), fade(gateTone, 0.13), 7);
    g.txt('Policy Gate', 204, 49, white, 8.5, 'center', 114);
    g.txt(
      failOpen ? 'on timeout: ALLOW' : 'on timeout: DENY',
      204,
      62,
      failOpen ? (down ? pink : gold) : mint,
      7.1,
      'center',
      114,
      'monospace',
    );
    pill(
      g,
      154,
      70,
      100,
      14,
      bypass ? 'let through!' : safeDeny ? 'return 503 / 403' : 'auth = 200 OK',
      down ? tone : gateTone,
      ink,
      6.8,
    );

    // Arrow Gate -> Protected API
    if (safeDeny) {
      dashArrow(g, 270, 64, 306, 64, fade(muted, 0.4), 1.2, 4.8);
      crossMark(g, 288, 64, 3.6, mint, 1.8);
    } else {
      miniArrow(g, 270, 64, 306, 64, bypass ? pink : mint, 1.6, 5.2);
    }

    // Protected API
    card(
      g,
      308,
      44,
      94,
      40,
      fade(safeDeny ? muted : tone, safeDeny ? 0.35 : 0.85),
      safeDeny ? '#131b2e' : fade(tone, 0.14),
      7,
    );
    g.txt('Protected API', 355, 56, safeDeny ? muted : white, 8.1, 'center', 82);
    g.txt(
      bypass ? '200 · UNCHECKED' : safeDeny ? 'blocked · safe' : '200 · allowed',
      355,
      70,
      tone,
      7.1,
      'center',
      82,
    );

    // Vertical link to Auth Service
    if (down) {
      dashLine(g, 204, 89, 204, 100, pink, 1.3, [2, 2]);
      crossMark(g, 204, 94.5, 2.5, pink, 1.5);
      g.txt('TIMEOUT (5s)', 214, 94.5, pink, 6.6, 'left', 70, 'monospace');
    } else {
      miniArrow(g, 204, 89, 204, 100, mint, 1.3, 4);
      g.txt('verify · 200', 214, 94.5, mint, 6.6, 'left', 70, 'monospace');
    }

    // Auth Service
    card(
      g,
      140,
      101,
      128,
      17,
      fade(down ? pink : mint, 0.85),
      fade(down ? pink : mint, 0.14),
      5,
    );
    g.txt(
      down ? 'Auth Service · TIMEOUT' : 'Auth Service · Healthy',
      204,
      109.5,
      down ? pink : mint,
      7.1,
      'center',
      116,
      'monospace',
    );

    pill(
      g,
      18,
      124,
      384,
      16,
      bypass
        ? 'Danger! Unverified requests hit /admin while auth is down'
        : safeDeny
          ? 'Safe default · denies with 503/403 until auth recovers'
          : failOpen
            ? 'Healthy now · but would bypass auth if dependency times out'
            : 'Healthy now · configured to deny safely if auth times out',
      fade(tone, 0.14),
      tone,
      7.3,
      fade(tone, 0.45),
    );

    if (bypass) return 'Fail-open · auth timeout lets unverified traffic in';
    if (safeDeny) return 'Fail-closed · auth timeout returns safe 503/403';
    return failOpen ? 'Healthy · 200 (fail-open armed)' : 'Healthy · 200 (fail-closed armed)';
  },
  {
    tip: 'Click left half to toggle fail-closed vs fail-open, or right half to toggle auth health.',
    point: (x, _y, oa, ob) => (x < 210 ? [1 - Math.round(oa), ob] : [oa, 1 - Math.round(ob)]),
    actions: [
      [(a) => (Math.round(a) ? 'Switch to fail-closed' : 'Switch to fail-open'), (a, b) => [1 - Math.round(a), b]],
      [(_a, b) => (Math.round(b) ? 'Restore auth service' : 'Drop auth service'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'authentication-vs-authorization capability-based-security graceful-degradation',
  },
);
