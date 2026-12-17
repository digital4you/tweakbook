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
  dashLine,
} from './kit.js';

const add = collection('security', 'Cryptography');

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

function bothArrow(g, x1, y1, x2, y2, color, w = 1.4, head = 4.6) {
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
  const b = a + Math.PI;
  g.p(
    [
      [x1, y1],
      [x1 - head * cos(b + 0.5), y1 - head * sin(b + 0.5)],
      [x1 - head * cos(b - 0.5), y1 - head * sin(b - 0.5)],
    ],
    color,
    0,
  );
}

function keyIcon(g, cx, cy, color) {
  g.r(cx - 5, cy - 3, 6, 6, null, 3, color, 1.3);
  g.p(
    [
      [cx + 1, cy],
      [cx + 7, cy],
    ],
    color,
    1.3,
  );
  g.p(
    [
      [cx + 4.5, cy],
      [cx + 4.5, cy + 2.6],
    ],
    color,
    1.2,
  );
  g.p(
    [
      [cx + 6.8, cy],
      [cx + 6.8, cy + 2.2],
    ],
    color,
    1.2,
  );
}

function lockIcon(g, cx, cy, locked, color) {
  const ox = locked ? 0 : 2.2;
  g.p(
    [
      [cx - 2.6 + ox, cy - 1.5],
      [cx - 2.6 + ox, cy - 4.2],
      [cx + ox, cy - 5.6],
      [cx + 2.6 + ox, cy - 4.2],
      [cx + 2.6 + ox, cy - (locked ? 1.5 : 3.2)],
    ],
    color,
    1.3,
  );
  g.r(cx - 4.2, cy - 1.5, 8.4, 6.2, color, 1.6);
}

add(
  'Hashing vs Encryption|one-way hash|reversible cipher',
  'Distinguish one-way digests from key-based reversible ciphers',
  'Compare one-way hashing with reversible encryption for secrets',
  'Hashing maps arbitrary input into a fixed-length digest with no key and cannot be inverted back to the original value. Encryption transforms plaintext with a secret key so anyone holding the matching key can decrypt and recover it.',
  'Do you only need to verify a value or must you recover it later? Hash passwords and integrity checks one way, and reserve authenticated encryption for data that must be decrypted.',
  [P('Operation', 'Hash (SHA-256)|Encrypt (AES-GCM)', 0), P('Try reverse?', 'Forward only|Attempt reverse', 1)],
  (g, rawOp, rawRev) => {
    const enc = clamp(Math.round(rawOp), 0, 1) === 1;
    const rev = clamp(Math.round(rawRev), 0, 1) === 1;
    const tone = enc ? mint : blue;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt('Hashing vs Encryption', 22, 22, white, 9.8, 'left', 168);
    segToggle(g, 198, 13, 202, 19, ['Hash (SHA-256)', 'Encrypt (AES-GCM)'], enc ? 1 : 0, tone, 7.6);

    // Input card
    card(g, 20, 46, 84, 48, fade(gold, 0.72), fade(gold, 0.12), 7);
    g.txt('Input', 62, 59, muted, 7.8, 'center', 70);
    g.txt('"secret"', 62, 77, white, 9, 'center', 72, 'monospace');
    miniArrow(g, 106, 70, 132, 70, tone, 1.6, 5.5);

    // Algorithm card
    card(g, 135, 42, 140, 56, fade(tone, 0.85), '#152036', 7);
    g.txt(enc ? 'AES-256-GCM' : 'SHA-256', 205, 55, tone, 9.4, 'center', 124);
    g.txt(enc ? 'Reversible cipher' : 'Fixed 256-bit digest', 205, 69, muted, 7.4, 'center', 124);
    if (enc) {
      g.r(160, 77, 90, 15, fade(gold, 0.16), 7.5, fade(gold, 0.55), 0.9);
      keyIcon(g, 173, 84.5, gold);
      g.txt('Key: k9f2', 213, 84.8, gold, 7.2, 'center', 62, 'monospace');
    } else {
      pill(g, 156, 77, 98, 15, 'No key · one-way', fade(blue, 0.16), blue, 7.2, fade(blue, 0.45));
    }
    miniArrow(g, 277, 70, 303, 70, tone, 1.6, 5.5);

    // Output card
    card(g, 306, 46, 94, 48, fade(tone, 0.75), fade(tone, 0.12), 7);
    g.txt(enc ? 'Ciphertext' : 'Digest (hex)', 353, 59, muted, 7.8, 'center', 80);
    g.txt(enc ? '9f4e1c...' : '2bb80d...', 353, 77, tone, 9, 'center', 80, 'monospace');

    // Reverse lane
    const laneTone = !rev ? muted : enc ? mint : pink;
    card(g, 20, 106, 380, 34, fade(laneTone, rev ? 0.65 : 0.28), fade(laneTone, rev ? 0.1 : 0.05), 7);
    if (!rev) {
      pill(g, 28, 114, 78, 18, 'Reverse: off', fade(muted, 0.16), muted, 7.4);
      dashArrow(g, 388, 123, 112, 123, fade(muted, 0.4), 1.2, 5);
      pill(g, 158, 114, 186, 18, 'Forward pass only — test reverse', '#131b2e', muted, 7.4, fade(muted, 0.35));
    } else if (!enc) {
      pill(g, 28, 114, 74, 18, '✗ Blocked', pink, ink, 7.6);
      dashLine(g, 302, 123, 290, 123, fade(pink, 0.65), 1.3, [3, 2]);
      dashArrow(g, 130, 123, 106, 123, fade(pink, 0.35), 1.1, 4.5);
      pill(g, 132, 114, 158, 18, '✗ One-way · no decrypt', '#2a1320', pink, 7.5, pink);
      pill(g, 302, 114, 90, 18, 'Cannot invert', '#1f1322', pink, 7.2, fade(pink, 0.45));
    } else {
      pill(g, 28, 114, 74, 18, '"secret" ✓', mint, ink, 7.6);
      miniArrow(g, 302, 123, 106, 123, mint, 1.6, 5.5);
      g.r(132, 114, 160, 18, '#13222b', 9, gold, 1);
      keyIcon(g, 145, 123, gold);
      g.txt('Same Key k9f2 → Decrypt', 219, 123.2, gold, 7.2, 'center', 132);
      pill(g, 302, 114, 90, 18, 'Restored cleanly', '#102424', mint, 7.2, fade(mint, 0.45));
    }

    if (!enc) {
      return rev
        ? 'SHA-256 · one-way hash cannot be decrypted back'
        : 'SHA-256 · irreversible 256-bit digest, no secret key';
    }
    return rev
      ? 'AES-GCM · reversible with the matching secret key'
      : 'AES-GCM · encrypts plaintext with a secret key';
  },
  {
    tip: 'Click Hash or Encrypt at top, or click the reverse lane to test inverting.',
    point: (x, y, oa, ob) => {
      if (y < 36) return [x < 299 ? 0 : 1, Math.round(ob)];
      if (y >= 102) return [Math.round(oa), 1 - Math.round(ob)];
      return [x < 210 ? 0 : 1, Math.round(ob)];
    },
    actions: [
      ['Switch operation', (a, b) => [1 - Math.round(a), b]],
      ['Toggle reverse', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'password-salting symmetric-vs-asymmetric authenticated-encryption',
  },
);

add(
  'Password Salting|salt and pepper|rainbow table',
  'Add a unique random salt per user so identical passwords hash differently',
  'Prevent identical password hashes and rainbow tables with salting',
  'Salting prepends a fresh, unique random value to each password before hashing and stores the salt alongside the digest. Even when two users choose the exact same password, their stored hashes differ and precomputed rainbow tables fail.',
  'Could two identical passwords produce matching rows in your user table? Generate a unique cryptographic salt per password (built into Argon2id and bcrypt) and never reuse one global salt.',
  [P('Salting', 'Unsalted|Unique random salt', 0), P('Same password?', 'Both "sunset42"|Different passwords', 0)],
  (g, rawSalt, rawSame) => {
    const salted = clamp(Math.round(rawSalt), 0, 1) === 1;
    const same = clamp(Math.round(rawSame), 0, 1) === 0;
    const dupExposed = !salted && same;
    const tone = salted ? mint : same ? pink : gold;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt('Password storage', 22, 22, white, 9.8, 'left', 170);
    segToggle(g, 206, 13, 194, 19, ['Unsalted', 'Unique salt'], salted ? 1 : 0, salted ? mint : gold, 7.6);

    // Column headings
    g.txt('User', 46, 39, muted, 7.2, 'center', 50);
    g.txt('Password', 118, 39, muted, 7.2, 'center', 78);
    g.txt('Salt', 196, 39, muted, 7.2, 'center', 62);
    g.txt('Stored hash', 318, 39, muted, 7.2, 'center', 136);

    const rows = [
      {
        name: 'Alice',
        pw: '"sunset42"',
        salt: salted ? 's=8f2a' : 'none',
        saltCol: blue,
        hash: salted ? '8f2a$e71b9c...' : 'a94a8f...e3b1',
        y: 46,
      },
      {
        name: 'Bob',
        pw: same ? '"sunset42"' : '"cobalt99"',
        salt: salted ? 's=3c91' : 'none',
        saltCol: lilac,
        hash: salted
          ? same
            ? '3c91$40da2f...'
            : '3c91$9b63e1...'
          : same
            ? 'a94a8f...e3b1'
            : '7c21d4...09a8',
        y: 92,
      },
    ];

    rows.forEach((row) => {
      const cy = row.y + 15;
      card(g, 20, row.y, 380, 30, fade(tone, 0.45), '#141e33', 6);
      g.txt(row.name, 46, cy, white, 8.4, 'center', 46);
      pill(g, 76, row.y + 6, 84, 18, row.pw, '#0b1020', same ? gold : white, 7.3, fade(muted, 0.35));
      g.txt('+', 166, cy, muted, 8, 'center', 12);
      if (salted) {
        pill(g, 173, row.y + 6, 52, 18, row.salt, fade(row.saltCol, 0.2), row.saltCol, 7.2, fade(row.saltCol, 0.6));
      } else {
        pill(g, 173, row.y + 6, 52, 18, 'none', fade(muted, 0.14), muted, 7.2);
      }
      miniArrow(g, 228, cy, 244, cy, fade(tone, 0.8), 1.3, 4.5);
      pill(g, 247, row.y + 6, 144, 18, row.hash, fade(tone, 0.16), tone, 7.6, fade(tone, 0.6));
    });

    // Comparison pill between the two hash boxes
    if (dupExposed) {
      pill(g, 255, 77, 128, 14, '=== identical hash!', pink, ink, 7.1);
    } else if (!salted) {
      pill(g, 255, 77, 128, 14, '≠ still rainbow-able', '#262015', gold, 7, fade(gold, 0.55));
    } else {
      pill(g, 255, 77, 128, 14, '≠ completely distinct', '#112523', mint, 7.1, fade(mint, 0.55));
    }

    // Bottom takeaway pills
    pill(
      g,
      20,
      128,
      210,
      16,
      dupExposed
        ? 'Duplicates exposed!'
        : !salted
          ? 'Rainbow tables crack common words'
          : 'Unique salt stored next to each hash',
      dupExposed ? pink : fade(tone, 0.15),
      dupExposed ? ink : tone,
      7.4,
      dupExposed ? null : fade(tone, 0.45),
    );
    pill(
      g,
      238,
      128,
      162,
      16,
      same ? 'Inputs: both "sunset42"' : 'Inputs: different passwords',
      fade(blue, 0.14),
      blue,
      7.3,
      fade(blue, 0.4),
    );

    if (dupExposed) return 'Unsalted · same password produces matching hash';
    if (!salted) return 'Unsalted · different now, still weak to rainbow tables';
    return same
      ? 'Salted · same password, two completely different hashes'
      : 'Salted · unique salt blocks precomputed rainbow tables';
  },
  {
    tip: 'Click Unsalted or Unique salt at top, or click rows to change Bob’s password.',
    point: (x, y, oa, ob) => {
      if (y < 36) return [x < 303 ? 0 : 1, Math.round(ob)];
      return [Math.round(oa), 1 - Math.round(ob)];
    },
    actions: [
      ['Toggle salting', (a, b) => [1 - Math.round(a), b]],
      ['Toggle Bob password', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'slow-password-hashing hashing-vs-encryption',
  },
);

add(
  'Slow Password Hashing|Argon2id|bcrypt|scrypt|work factor',
  'Throttle offline brute-force cracking with tunable, memory-hard hashing',
  'Choose Argon2id or bcrypt over fast hashes for password storage',
  'Fast hashes like SHA-256 let attackers test billions of guesses per second on GPUs. Password-hashing functions like bcrypt and memory-hard Argon2id add tunable CPU and RAM cost, adding a tiny login pause while pushing crack times from minutes to centuries.',
  'How fast could an attacker guess leaked passwords offline on GPUs? Hash passwords with Argon2id (or bcrypt) tuned to roughly 100–300 ms per login on your target hardware.',
  [P('Algorithm', 'SHA-256 (fast)|bcrypt|Argon2id (memory-hard)', 2), R('Cost / difficulty', 1, 5, 3)],
  (g, rawAlgo, rawCost) => {
    const algo = clamp(Math.round(rawAlgo), 0, 2);
    const cost = clamp(Math.round(rawCost), 1, 5);
    const ci = cost - 1;
    const bcryptRates = [640e3, 320e3, 160e3, 80e3, 40e3];
    const argonRates = [12e3, 6e3, 3e3, 1.5e3, 750];
    const items = [
      {
        name: 'SHA-256',
        rate: 1e10,
        rateTxt: '10B/s',
        crack: '~3 minutes',
        login: '< 1 ms (too fast)',
        tone: pink,
        costTxt: 'no cost param',
      },
      {
        name: 'bcrypt',
        rate: bcryptRates[ci],
        rateTxt: ['640k/s', '320k/s', '160k/s', '80k/s', '40k/s'][ci],
        crack: ['~1 month', '~2 months', '~4 months', '~8 months', '~1.3 yrs'][ci],
        login: ['~30 ms', '~60 ms', '~120 ms', '~240 ms', '~480 ms'][ci],
        tone: gold,
        costTxt: '2^' + (9 + cost) + ' rounds',
      },
      {
        name: 'Argon2id',
        rate: argonRates[ci],
        rateTxt: ['12k/s', '6k/s', '3k/s', '1.5k/s', '750/s'][ci],
        crack: ['~8 years', '~20 years', '~50 years', '~150 years', 'centuries'][ci],
        login: ['~45 ms', '~90 ms', '~180 ms', '~320 ms', '~500 ms'][ci],
        tone: mint,
        costTxt: [16, 32, 64, 128, 256][ci] + ' MB · RAM-hard',
      },
    ];
    const cur = items[algo];

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 384, 20, ['SHA-256 (fast)', 'bcrypt', 'Argon2id (memory-hard)'], algo, cur.tone, 7.6);

    // Log-scale GPU guesses/sec panel
    g.txt('GPU guesses/sec (log)', 22, 43, muted, 7.3, 'left', 132);
    g.txt('Lower = safer', 252, 43, muted, 7, 'right', 80);
    card(g, 18, 50, 238, 63, fade(muted, 0.3), '#141e33', 7);
    items.forEach((it, i) => {
      const ry = 54 + i * 19;
      const cy = ry + 8.5;
      const active = i === algo;
      if (active) g.r(21, ry, 232, 17, fade(it.tone, 0.14), 5, fade(it.tone, 0.6), 0.9);
      g.txt(it.name, 26, cy, active ? white : muted, 7.8, 'left', 56);
      const frac = clamp((Math.log10(it.rate) - 2) / 8, 0.05, 1);
      g.r(86, cy - 4, 114, 8, '#0b1020', 4);
      g.r(86, cy - 4, 114 * frac, 8, active ? it.tone : fade(it.tone, 0.55), 4);
      g.txt(it.rateTxt, 248, cy, active ? it.tone : muted, 7.3, 'right', 44, 'monospace');
    });

    // Selected algorithm summary card
    card(g, 264, 41, 138, 72, fade(cur.tone, 0.8), fade(cur.tone, 0.1), 7);
    g.txt('8-char crack time', 333, 52, muted, 7.1, 'center', 120);
    g.txt(cur.crack, 333, 68, cur.tone, 13, 'center', 124);
    g.txt('1 user login: ' + cur.login, 333, 84, white, 7.2, 'center', 124);
    pill(g, 274, 92, 118, 15, cur.costTxt, fade(cur.tone, 0.18), cur.tone, 7, fade(cur.tone, 0.55));

    // Cost slider row
    card(g, 18, 120, 384, 22, fade(muted, 0.28), '#131b2e', 6);
    g.txt('Cost: ' + cost + '/5', 26, 131, muted, 7.6, 'left', 58);
    const tx = 92;
    const tw = 204;
    g.r(tx, 129, tw, 4, '#24304a', 2);
    g.r(tx, 129, tw * (ci / 4), 4, cur.tone, 2);
    for (let i = 0; i < 5; i++) {
      const px = tx + (tw * i) / 4;
      g.d(px, 131, 2.4, i <= ci ? cur.tone : '#445375');
    }
    handle(g, tx + (tw * ci) / 4, 131, cur.tone);
    g.txt(
      algo === 0 ? 'SHA ignores cost' : cost <= 3 ? 'feels instant' : 'slight login pause',
      394,
      131,
      algo === 0 ? pink : muted,
      7.1,
      'right',
      84,
    );

    if (algo === 0) return 'SHA-256 · 10B/s on GPU, cracks 8-char pw in minutes';
    if (algo === 1) return 'bcrypt · cost 2^' + (9 + cost) + ' · ' + cur.rateTxt + ', ' + cur.crack;
    return 'Argon2id · ' + [16, 32, 64, 128, 256][ci] + ' MB · ' + cur.rateTxt + ', ' + cur.crack;
  },
  {
    tip: 'Click an algorithm tab or row, and drag the bottom cost slider (1–5).',
    point: (x, y, oa, ob) => {
      if (y < 38) return [clamp(floor((x - 18) / 128), 0, 2), Math.round(ob)];
      if (y >= 117) return [Math.round(oa), clamp(1 + Math.round(((x - 92) / 204) * 4), 1, 5)];
      if (x < 258 && y >= 50) return [clamp(floor((y - 52) / 20), 0, 2), Math.round(ob)];
      return [Math.round(oa), Math.round(ob)];
    },
    actions: [
      ['Next algorithm', (a, b) => [(Math.round(a) + 1) % 3, b]],
      ['Raise cost', (a, b) => [a, (Math.round(b) % 5) + 1]],
    ],
    links: 'password-salting hashing-vs-encryption',
  },
);

add(
  'Symmetric vs Asymmetric|AES vs RSA|public key cryptography',
  'Compare single shared-key ciphers with public/private key pairs',
  'Choose symmetric AES versus asymmetric RSA or X25519 encryption',
  'Symmetric encryption uses one shared secret key to encrypt and decrypt, making it ideal for fast bulk data once both sides hold the key. Asymmetric encryption uses a public key to lock and a separate private key to unlock, removing the need to send a secret key first.',
  'How will both parties obtain the key over an untrusted network? Use asymmetric cryptography for key exchange and identity, then symmetric AES for fast bulk traffic.',
  [P('Scheme', 'Symmetric (AES)|Asymmetric (RSA/X25519)', 0), P('Step', 'Encrypt|Decrypt', 0)],
  (g, rawScheme, rawStep) => {
    const asym = clamp(Math.round(rawScheme), 0, 1) === 1;
    const dec = clamp(Math.round(rawStep), 0, 1) === 1;
    const tone = asym ? blue : gold;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 224, 19, ['Symmetric (AES)', 'Asymmetric (RSA)'], asym ? 1 : 0, tone, 7.6);
    segToggle(g, 252, 13, 150, 19, ['Encrypt', 'Decrypt'], dec ? 1 : 0, dec ? mint : lilac, 7.6);

    // Alice (sender)
    card(
      g,
      18,
      43,
      116,
      72,
      !dec ? fade(tone, 0.9) : fade(muted, 0.3),
      !dec ? fade(tone, 0.14) : '#141e33',
      7,
    );
    g.txt('Alice (sender)', 76, 55, white, 8.2, 'center', 100);
    g.r(28, 63, 96, 17, '#0b1020', 4, fade(muted, 0.35), 0.8);
    g.txt('"Meet at 9"', 76, 71.5, !dec ? white : muted, 7.6, 'center', 84, 'monospace');
    const aKeyCol = asym ? blue : gold;
    g.r(24, 86, 104, 21, fade(aKeyCol, !dec ? 0.22 : 0.1), 10.5, fade(aKeyCol, !dec ? 0.85 : 0.35), 1);
    keyIcon(g, 36, 96.5, aKeyCol);
    g.txt(asym ? 'Bob Public' : 'Shared Key', 82, 96.7, aKeyCol, 7.4, 'center', 72);

    // Channel (middle)
    miniArrow(g, 136, 68, 284, 68, lilac, 1.6, 5.5);
    pill(g, 154, 47, 112, 16, 'Cipher: 8a3f...c1', fade(lilac, 0.18), lilac, 7.2, fade(lilac, 0.55));
    g.txt('Untrusted wire', 210, 79, muted, 7, 'center', 110);
    if (!asym) {
      dashArrow(g, 140, 96, 280, 96, fade(pink, 0.8), 1.3, 4.8);
      pill(g, 150, 88, 120, 16, '⚠ Must share key!', '#2a1320', pink, 7.1, pink);
    } else {
      dashArrow(g, 280, 96, 140, 96, fade(blue, 0.75), 1.3, 4.8);
      pill(g, 148, 88, 124, 16, 'Public key OK to share', '#112033', blue, 7, fade(blue, 0.65));
    }

    // Bob (receiver)
    const bActiveCol = asym ? pink : gold;
    card(
      g,
      286,
      43,
      116,
      72,
      dec ? fade(mint, 0.9) : fade(muted, 0.3),
      dec ? fade(mint, 0.13) : '#141e33',
      7,
    );
    g.txt('Bob (receiver)', 344, 55, white, 8.2, 'center', 100);
    g.r(296, 63, 96, 17, '#0b1020', 4, fade(dec ? mint : muted, 0.45), 0.8);
    g.txt(dec ? '"Meet at 9" ✓' : '8a3f... locked', 344, 71.5, dec ? mint : muted, 7.4, 'center', 86, 'monospace');
    g.r(292, 86, 104, 21, fade(bActiveCol, dec ? 0.22 : 0.1), 10.5, fade(bActiveCol, dec ? 0.85 : 0.35), 1);
    keyIcon(g, 304, 96.5, bActiveCol);
    g.txt(asym ? 'Bob Private' : 'Same Key', 350, 96.7, bActiveCol, 7.4, 'center', 72);

    // Bottom takeaway pills
    pill(
      g,
      18,
      124,
      186,
      17,
      asym ? 'Public locks · private unlocks' : '1 key locks & unlocks · fast bulk',
      fade(tone, 0.14),
      tone,
      7.4,
      fade(tone, 0.45),
    );
    pill(
      g,
      214,
      124,
      188,
      17,
      asym ? 'Private key never leaves Bob!' : 'Risk: delivering the shared key',
      fade(asym ? mint : pink, 0.14),
      asym ? mint : pink,
      7.4,
      fade(asym ? mint : pink, 0.45),
    );

    if (!asym) {
      return dec
        ? 'Symmetric · Bob unlocks with the same shared AES key'
        : 'Symmetric · fast bulk cipher, hard to share key safely';
    }
    return dec
      ? 'Asymmetric · only Bob’s private key can decrypt'
      : 'Asymmetric · Alice locks with Bob’s public key';
  },
  {
    tip: 'Toggle Symmetric or Asymmetric, and click Alice (Encrypt) or Bob (Decrypt).',
    point: (x, y, oa, ob) => {
      if (y < 36 && x < 246) return [x < 130 ? 0 : 1, Math.round(ob)];
      if (y < 36) return [Math.round(oa), x < 327 ? 0 : 1];
      return [Math.round(oa), x < 210 ? 0 : 1];
    },
    actions: [
      ['Switch scheme', (a, b) => [1 - Math.round(a), b]],
      ['Toggle step', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'tls-handshake digital-signatures authenticated-encryption',
  },
);

add(
  'HMAC Signature|keyed hash|webhook signature|message integrity',
  'Authenticate message integrity using a hash keyed with a shared secret',
  'Verify webhook payloads with HMAC-SHA256 signatures',
  'An HMAC combines a cryptographic hash with a shared secret key to produce a short authentication tag sent alongside a message. The receiver recomputes the tag with its copy of the secret and rejects any payload that was altered or signed without the right key.',
  'Could an attacker forge or edit your incoming webhook body? Compute HMAC-SHA256 over the raw request bytes and compare tags with a constant-time equality check.',
  [P('Payload', 'Intact ($10)|Tampered ($10 → $99)', 1), P('Shared secret', 'Known (valid)|Wrong / missing', 0)],
  (g, rawTamper, rawKey) => {
    const tampered = clamp(Math.round(rawTamper), 0, 1) === 1;
    const wrongKey = clamp(Math.round(rawKey), 0, 1) === 1;
    const valid = !tampered && !wrongKey;
    const vTone = valid ? mint : pink;
    const calcTag = valid ? 'a7c1f8' : tampered && wrongKey ? '9e40b2' : tampered ? '3d84e1' : 'c5127a';

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt('HMAC-SHA256 check', 22, 22, white, 9.6, 'left', 180);
    pill(
      g,
      218,
      13,
      184,
      19,
      valid
        ? '✓ Verified — intact & authentic'
        : tampered && wrongKey
          ? '✗ Rejected — tampered & bad key'
          : tampered
            ? '✗ Rejected — payload tampered'
            : '✗ Rejected — wrong key',
      vTone,
      ink,
      7.4,
    );

    // Sender
    card(g, 18, 42, 120, 70, fade(blue, 0.7), '#141e33', 7);
    g.txt('Sender', 78, 53, white, 8.4, 'center', 100);
    g.txt('body: {amt:$10}', 78, 67, muted, 7.2, 'center', 106, 'monospace');
    g.txt('key:  sk_9f2a', 78, 80, gold, 7.2, 'center', 106, 'monospace');
    pill(g, 26, 89, 104, 16, 'tag: a7c1f8', fade(mint, 0.18), mint, 7.3, fade(mint, 0.55));

    // Transit wire
    miniArrow(g, 140, 68, 264, 68, tampered ? pink : blue, 1.5, 5);
    pill(
      g,
      148,
      46,
      108,
      17,
      tampered ? '{amt:$99} (!)' : '{amt:$10}',
      tampered ? pink : fade(blue, 0.18),
      tampered ? ink : white,
      7.3,
      tampered ? null : fade(blue, 0.5),
    );
    pill(g, 152, 74, 100, 15, 'hdr: a7c1f8', fade(muted, 0.16), white, 7.1);
    g.txt(tampered ? 'Edited in transit' : 'Untouched', 202, 101, tampered ? pink : mint, 7.2, 'center', 108);

    // Receiver
    card(g, 266, 42, 136, 70, fade(vTone, 0.8), fade(vTone, 0.09), 7);
    g.txt('Receiver', 334, 53, white, 8.4, 'center', 110);
    g.txt(tampered ? 'body: {amt:$99}' : 'body: {amt:$10}', 334, 67, tampered ? pink : muted, 7.2, 'center', 120, 'monospace');
    g.txt(wrongKey ? 'key:  sk_0000 ✗' : 'key:  sk_9f2a', 334, 80, wrongKey ? pink : gold, 7.2, 'center', 120, 'monospace');
    pill(g, 274, 89, 120, 16, 'calc: ' + calcTag, fade(vTone, 0.2), vTone, 7.3, fade(vTone, 0.65));

    // Bottom compare strip
    card(g, 18, 120, 384, 21, fade(vTone, 0.65), fade(vTone, 0.12), 6);
    g.txt('Constant-time tag compare', 28, 130.5, muted, 7.4, 'left', 150);
    g.txt(
      valid ? 'a7c1f8 === a7c1f8  ✓' : 'a7c1f8 ≠ ' + calcTag + '  ✗',
      392,
      130.5,
      vTone,
      8.1,
      'right',
      200,
      'monospace',
    );

    if (valid) return 'HMAC · tags match (a7c1f8), message verified';
    if (tampered && wrongKey) return 'HMAC · rejected (tampered body & wrong secret)';
    return tampered
      ? 'HMAC · rejected — tampered body shifts tag to 3d84e1'
      : 'HMAC · rejected — wrong secret produces c5127a';
  },
  {
    tip: 'Click the transit wire to tamper the payload, or click Receiver to swap its secret.',
    point: (x, _y, oa, ob) => {
      if (x >= 264) return [Math.round(oa), 1 - Math.round(ob)];
      return [1 - Math.round(oa), Math.round(ob)];
    },
    actions: [
      ['Toggle tamper', (a, b) => [1 - Math.round(a), b]],
      ['Toggle secret key', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'webhooks-vs-polling timing-attack digital-signatures',
  },
);

add(
  'Digital Signatures|Ed25519|code signing|non-repudiation',
  'Prove who signed a file and that it has not changed using a key pair',
  'Verify software releases and messages with Ed25519 signatures',
  'A digital signature uses the signer’s private key to bind an artifact’s digest to a cryptographic proof. Anyone holding the matching public key can verify authenticity and integrity without learning the private key, preventing forgery and repudiation.',
  'How can consumers trust a release binary came from you unaltered? Sign releases with a protected private key (such as Ed25519) and publish the public key for verification.',
  [P('Artifact', 'release.zip (clean)|Modified 1 byte', 0), P('Verifier key', 'Alice public key|Wrong key', 0)],
  (g, rawMod, rawKey) => {
    const mod = clamp(Math.round(rawMod), 0, 1) === 1;
    const wrongKey = clamp(Math.round(rawKey), 0, 1) === 1;
    const ok = !mod && !wrongKey;
    const vTone = ok ? mint : pink;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt('Ed25519 digital signature', 22, 22, white, 9.6, 'left', 200);
    pill(g, 240, 13, 162, 19, ok ? '✓ Authentic & intact' : '✗ Invalid signature', vTone, ink, 7.6);

    // Alice signs
    card(g, 18, 42, 118, 70, fade(lilac, 0.65), '#141e33', 7);
    g.txt('Alice signs', 77, 53, white, 8.4, 'center', 100);
    g.txt('release.zip', 77, 66, muted, 7.3, 'center', 100, 'monospace');
    g.r(24, 74, 106, 17, fade(pink, 0.18), 8.5, fade(pink, 0.55), 0.9);
    keyIcon(g, 35, 82.5, pink);
    g.txt('Alice private', 82, 82.7, pink, 7.1, 'center', 76);
    g.txt('sig: e4b9...2c', 77, 101, lilac, 7.2, 'center', 100, 'monospace');

    miniArrow(g, 138, 77, 150, 77, lilac, 1.5, 4.8);

    // Published bundle
    card(g, 152, 48, 104, 58, mod ? fade(pink, 0.85) : fade(blue, 0.55), mod ? fade(pink, 0.12) : '#152036', 7);
    g.txt('Published file + sig', 204, 59, muted, 6.9, 'center', 94);
    g.txt(mod ? 'release.zip (!1B)' : 'release.zip', 204, 74, mod ? pink : white, 7.3, 'center', 94, 'monospace');
    pill(g, 160, 84, 88, 15, '+ sig e4b9...2c', fade(lilac, 0.16), lilac, 7, fade(lilac, 0.45));

    miniArrow(g, 258, 77, 270, 77, mod ? pink : blue, 1.5, 4.8);

    // Verifier
    card(g, 272, 42, 130, 70, fade(vTone, 0.85), fade(vTone, 0.1), 7);
    g.txt('Any verifier', 337, 53, white, 8.4, 'center', 110);
    const pkCol = wrongKey ? pink : blue;
    g.r(278, 62, 118, 17, fade(pkCol, 0.18), 8.5, fade(pkCol, 0.6), 0.9);
    keyIcon(g, 289, 70.5, pkCol);
    g.txt(wrongKey ? 'Wrong public' : 'Alice public', 342, 70.7, pkCol, 7.1, 'center', 86);
    g.txt('verify(file, sig, pk)', 337, 88, muted, 6.9, 'center', 114, 'monospace');
    g.txt(
      ok ? 'Matches ✓' : mod && wrongKey ? 'File & key fail ✗' : mod ? 'Digest mismatch ✗' : 'Key mismatch ✗',
      337,
      101,
      vTone,
      7.6,
      'center',
      114,
    );

    // Bottom pills
    pill(g, 18, 122, 186, 18, 'Only private key can sign', fade(lilac, 0.14), lilac, 7.4, fade(lilac, 0.45));
    pill(
      g,
      214,
      122,
      188,
      18,
      ok
        ? 'Public verify · non-repudiable'
        : mod
          ? '1 altered byte breaks signature'
          : 'Wrong public key rejects sig',
      fade(vTone, 0.15),
      vTone,
      7.4,
      fade(vTone, 0.5),
    );

    if (ok) return 'Ed25519 · clean file verified with Alice’s public key';
    if (mod && wrongKey) return 'Ed25519 · invalid — modified byte and wrong key';
    return mod
      ? 'Ed25519 · invalid — 1-byte change broke the signature'
      : 'Ed25519 · invalid — signature does not match this key';
  },
  {
    tip: 'Click the published bundle to flip 1 byte, or click Verifier to swap the public key.',
    point: (x, _y, oa, ob) => {
      if (x >= 270) return [Math.round(oa), 1 - Math.round(ob)];
      return [1 - Math.round(oa), Math.round(ob)];
    },
    actions: [
      ['Toggle 1-byte edit', (a, b) => [1 - Math.round(a), b]],
      ['Toggle public key', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'passkeys-webauthn hmac-signature symmetric-vs-asymmetric',
  },
);

add(
  'Authenticated Encryption|AES-GCM|AEAD|nonce reuse',
  'Combine encryption and tamper detection while never reusing a nonce',
  'Use AEAD AES-GCM with unique nonces to stop ciphertext tampering',
  'Authenticated encryption with associated data (AEAD) such as AES-GCM encrypts plaintext and attaches an integrity tag in one step. Unlike unauthenticated CBC, AEAD rejects flipped bits before returning data — but reusing a nonce with the same key breaks confidentiality and authenticity.',
  'Are you using an AEAD mode with a guaranteed-unique nonce per message? Default to AES-256-GCM or ChaCha20-Poly1305 and never reuse a nonce under the same key.',
  [P('Mode', 'Unauthenticated (CBC)|AEAD (AES-GCM)', 1), P('Condition', 'Clean|Bit-flipped ciphertext|Nonce reused!', 1)],
  (g, rawMode, rawCond) => {
    const aead = clamp(Math.round(rawMode), 0, 1) === 1;
    const cond = clamp(Math.round(rawCond), 0, 2);

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 192, 19, ['CBC (no tag)', 'AEAD (AES-GCM)'], aead ? 1 : 0, aead ? mint : gold, 7.5);
    segToggle(
      g,
      218,
      13,
      184,
      19,
      ['Clean', 'Bit-flip', 'Nonce reuse'],
      cond,
      cond === 0 ? mint : cond === 1 ? gold : pink,
      7.1,
    );

    // Packet row
    g.txt('Packet on wire', 22, 41, muted, 7.1, 'left', 110);
    g.txt('Click a segment to inspect', 400, 41, muted, 6.8, 'right', 140);

    // Nonce / IV
    const nCol = cond === 2 ? pink : blue;
    card(g, 18, 48, 92, 30, fade(nCol, 0.85), fade(nCol, cond === 2 ? 0.2 : 0.1), 6);
    g.txt(aead ? 'Nonce' : 'IV', 64, 57, muted, 6.9, 'center', 76);
    g.txt(cond === 2 ? 'n7 (reused!)' : aead ? '96-bit fresh' : '128-bit rand', 64, 69, nCol, 7.3, 'center', 82, 'monospace');

    // Ciphertext
    const cCol = cond === 1 ? pink : cond === 2 ? gold : lilac;
    card(g, 114, 48, 178, 30, fade(cCol, 0.85), fade(cCol, cond === 1 ? 0.18 : 0.1), 6);
    g.txt('Ciphertext', 203, 57, muted, 6.9, 'center', 150);
    g.txt(
      cond === 1 ? '4a 9c [FF] 12 8b 3e' : cond === 2 ? (aead ? 'C1 ⊕ C2 = P1 ⊕ P2' : 'same prefix block!') : '4a 9c 01 12 8b 3e',
      203,
      69,
      cCol,
      7.4,
      'center',
      166,
      'monospace',
    );

    // Auth tag
    if (aead) {
      const tCol = cond === 1 ? pink : mint;
      card(g, 296, 48, 106, 30, fade(tCol, 0.85), fade(tCol, 0.12), 6);
      g.txt('Auth Tag (GCM)', 349, 57, muted, 6.9, 'center', 92);
      g.txt(cond === 1 ? '✗ tag invalid' : '128-bit tag', 349, 69, tCol, 7.3, 'center', 94, 'monospace');
    } else {
      dashRect(g, 296, 48, 106, 30, fade(muted, 0.4), '#121827', 6);
      g.txt('Auth Tag', 349, 57, muted, 6.9, 'center', 92);
      g.txt('none (missing)', 349, 69, muted, 7.2, 'center', 94, 'monospace');
    }

    miniArrow(g, 210, 80, 210, 89, muted, 1.3, 4.5);

    // Decryptor outcome card
    let oTone = mint;
    let badge = 'OK';
    let headline = '';
    let detail = '';
    if (!aead && cond === 0) {
      oTone = gold;
      badge = 'NO TAG';
      headline = 'Decrypted: "pay $10"';
      detail = 'Reads fine when intact, but tampering goes undetected.';
    } else if (!aead && cond === 1) {
      oTone = pink;
      badge = 'CORRUPT!';
      headline = 'Silent corruption: "pay $99"';
      detail = 'CBC has no tag — flipped bits silently change plaintext!';
    } else if (!aead && cond === 2) {
      oTone = pink;
      badge = 'LEAKS!';
      headline = 'IV reused — matching blocks leak';
      detail = 'Identical prefixes yield identical ciphertext under CBC.';
    } else if (aead && cond === 0) {
      oTone = mint;
      badge = 'VERIFIED';
      headline = 'Verified & decrypted: "pay $10"';
      detail = 'Auth tag confirmed both secrecy and integrity.';
    } else if (aead && cond === 1) {
      oTone = mint;
      badge = 'REJECTED';
      headline = 'Blocked before returning data ✓';
      detail = 'Auth tag mismatch caught the flipped byte immediately.';
    } else {
      oTone = pink;
      badge = 'CRITICAL';
      headline = 'Nonce reuse breaks AES-GCM!';
      detail = 'Leaks keystream (P1 ⊕ P2) & allows tag forgery.';
    }

    card(g, 18, 91, 384, 49, fade(oTone, 0.8), fade(oTone, 0.12), 7);
    pill(g, 316, 99, 76, 17, badge, oTone, ink, 7.3);
    g.txt(headline, 28, 108, white, 9.2, 'left', 280);
    g.txt(detail, 28, 126, oTone, 7.6, 'left', 364);

    if (!aead && cond === 1) return 'CBC · silently decrypts bit-flipped ciphertext!';
    if (!aead && cond === 2) return 'CBC · reused IV leaks matching plaintext blocks';
    if (!aead) return 'CBC · confidential only, zero tamper protection';
    if (cond === 0) return 'AES-GCM · tag verified, plaintext safely decrypted';
    if (cond === 1) return 'AES-GCM · bit-flipped ciphertext rejected via tag';
    return 'AES-GCM · nonce reuse leaks XOR & breaks auth tag!';
  },
  {
    tip: 'Toggle CBC or AES-GCM, pick a condition, or click Nonce, Ciphertext, or Auth Tag.',
    point: (x, y, oa, ob) => {
      if (y < 36 && x < 214) return [x < 114 ? 0 : 1, Math.round(ob)];
      if (y < 36) return [Math.round(oa), clamp(floor((x - 218) / 61.3), 0, 2)];
      if (y >= 46 && y <= 82) {
        if (x < 112) return [Math.round(oa), 2];
        if (x < 294) return [Math.round(oa), 1];
        return [1 - Math.round(oa), Math.round(ob)];
      }
      return [Math.round(oa), (Math.round(ob) + 1) % 3];
    },
    actions: [
      ['Switch mode', (a, b) => [1 - Math.round(a), b]],
      ['Next condition', (a, b) => [a, (Math.round(b) + 1) % 3]],
    ],
    links: 'symmetric-vs-asymmetric hmac-signature hashing-vs-encryption',
  },
);

add(
  'TLS Handshake|HTTPS|TLS 1.3|certificate chain',
  'Negotiate certificates and shared session keys before encrypted HTTP',
  'Trace the TLS 1.3 versus TLS 1.2 HTTPS handshake steps',
  'The TLS handshake authenticates the server’s certificate chain against trusted authorities and performs asymmetric key exchange to derive a fast symmetric session key. TLS 1.3 merges the key share into the first flight, cutting setup from two round trips to one.',
  'Are your endpoints configured for TLS 1.3 with strong modern ciphers? Enable TLS 1.3 to remove a full handshake round trip and drop legacy static RSA key exchange.',
  [R('Handshake step', 1, 4, 2), P('Version', 'TLS 1.3 (1-RTT)|TLS 1.2 (2-RTT)', 0)],
  (g, rawStep, rawVer) => {
    const step = clamp(Math.round(rawStep), 1, 4);
    const v12 = clamp(Math.round(rawVer), 0, 1) === 1;
    const vTone = v12 ? gold : mint;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 190, 19, ['TLS 1.3 (1-RTT)', 'TLS 1.2 (2-RTT)'], v12 ? 1 : 0, vTone, 7.5);
    pill(g, 216, 13, 86, 19, v12 ? '2 RTT setup' : '1 RTT setup', fade(vTone, 0.16), vTone, 7.3, fade(vTone, 0.45));
    pill(g, 310, 13, 92, 19, 'Step ' + step + ' of 4', vTone, ink, 7.6);

    // Lifelines
    const cx = 56;
    const sx = 248;
    pill(g, 22, 38, 68, 16, 'Client', fade(blue, 0.18), blue, 7.5, fade(blue, 0.55));
    pill(g, 214, 38, 68, 16, 'Server', fade(lilac, 0.18), lilac, 7.5, fade(lilac, 0.55));
    dashLine(g, cx, 55, cx, 138, fade(muted, 0.35), 1);
    dashLine(g, sx, 55, sx, 138, fade(muted, 0.35), 1);

    const rows = v12
      ? [
          { dir: 'r', txt: '1. ClientHello (ciphers)', col: blue, t: 'ClientHello', d1: 'Lists TLS 1.2', d2: 'ciphers & random', d3: 'RTT 1 starts' },
          { dir: 'l', txt: '2. ServerHello + Cert', col: lilac, t: 'ServerHello', d1: 'Sends X.509 cert', d2: '+ ECDHE params', d3: 'RTT 1 ends' },
          { dir: 'b', txt: '3. KeyEx + CipherSpec', col: gold, t: 'Key exchange', d1: 'Verifies CA chain', d2: 'Extra round trip', d3: 'RTT 2 spent' },
          { dir: 'b', txt: '4. Finished + HTTP', col: mint, t: 'Encrypted HTTP', d1: 'Switches to', d2: 'AES-GCM key', d3: 'Ready after 2 RTT' },
        ]
      : [
          { dir: 'r', txt: '1. ClientHello + key share', col: blue, t: 'ClientHello', d1: 'Guesses X25519', d2: 'key share up front', d3: 'RTT 1 starts' },
          { dir: 'l', txt: '2. ServerHello + Cert', col: lilac, t: 'ServerHello', d1: 'Sends cert + key', d2: '+ Finished (enc)', d3: 'RTT 1 ends' },
          { dir: 'r', txt: '3. Verify CA + Finished', col: gold, t: 'Verify CA', d1: 'Checks cert chain', d2: 'Derives AES key', d3: 'No extra RTT' },
          { dir: 'b', txt: '4. Encrypted HTTP', col: mint, t: 'Encrypted HTTP', d1: 'Bulk traffic via', d2: 'AES-GCM / ChaCha', d3: 'Ready after 1 RTT' },
        ];

    rows.forEach((row, i) => {
      const idx = i + 1;
      const ly = 64 + i * 20;
      const ay = ly + 7;
      const past = idx < step;
      const active = idx === step;
      const col = active ? row.col : past ? fade(row.col, 0.72) : fade(muted, 0.28);
      if (active) g.r(60, ly - 6, 184, 17, fade(row.col, 0.14), 4);
      g.txt(row.txt, 152, ly, active ? white : past ? row.col : muted, 7.1, 'center', 176);
      const w = active ? 1.8 : 1.2;
      if (idx > step) {
        if (row.dir === 'l') dashArrow(g, sx - 2, ay, cx + 2, ay, col, 1, 4.2);
        else dashArrow(g, cx + 2, ay, sx - 2, ay, col, 1, 4.2);
      } else if (row.dir === 'r') {
        miniArrow(g, cx + 2, ay, sx - 2, ay, col, w, 4.8);
      } else if (row.dir === 'l') {
        miniArrow(g, sx - 2, ay, cx + 2, ay, col, w, 4.8);
      } else {
        bothArrow(g, cx + 2, ay, sx - 2, ay, col, w, 4.6);
      }
    });

    // Right info card
    const cur = rows[step - 1];
    card(g, 294, 38, 108, 102, fade(cur.col, 0.8), fade(cur.col, 0.1), 7);
    g.txt(cur.t, 348, 52, cur.col, 8.6, 'center', 96);
    g.txt(cur.d1, 348, 69, white, 7.3, 'center', 96);
    g.txt(cur.d2, 348, 82, muted, 7.2, 'center', 96);
    pill(g, 302, 95, 92, 16, cur.d3, fade(cur.col, 0.18), cur.col, 7, fade(cur.col, 0.5));
    g.txt(v12 ? '~100 ms @ 50ms RTT' : '~50 ms @ 50ms RTT', 348, 125, vTone, 6.9, 'center', 96, 'monospace');

    return (v12 ? 'TLS 1.2' : 'TLS 1.3') + ' · step ' + step + '/4 · ' + cur.t + ' (' + (v12 ? '2-RTT' : '1-RTT') + ')';
  },
  {
    tip: 'Toggle TLS 1.3 or 1.2 at top, and click any handshake row (1–4) to inspect.',
    point: (x, y, oa, ob) => {
      if (y < 36 && x <= 212) return [Math.round(oa), x < 113 ? 0 : 1];
      if (y >= 54) return [clamp(1 + floor((y - 54) / 21), 1, 4), Math.round(ob)];
      return [Math.round(oa), Math.round(ob)];
    },
    actions: [
      ['Next step', (a, b) => [(Math.round(a) % 4) + 1, b]],
      ['Switch TLS version', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'mutual-tls tcp-3-way-handshake symmetric-vs-asymmetric',
  },
);

add(
  'End-to-End Encryption|E2EE|zero-knowledge server',
  'Keep messages encrypted from sender to recipient so relay servers stay blind',
  'Compare TLS in-transit encryption against end-to-end encryption',
  'TLS protects traffic across each network hop, but the server relay decrypts the message when terminating the connection. End-to-end encryption (E2EE) encrypts on the sender’s device for the recipient’s keys alone, so neither the wire nor the server can read it.',
  'Should your server operator or a compromised relay ever see plaintext user messages? Add client-side E2EE on top of TLS when handling private chats, vaults, or zero-knowledge backups.',
  [P('Encryption', 'TLS only (in transit)|End-to-end (E2EE)', 1), P('Inspect at', 'Network wire|Server relay', 1)],
  (g, rawE2ee, rawAt) => {
    const e2ee = clamp(Math.round(rawE2ee), 0, 1) === 1;
    const atServer = clamp(Math.round(rawAt), 0, 1) === 1;
    const exposed = !e2ee && atServer;
    const vTone = exposed ? pink : mint;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    segToggle(g, 18, 13, 186, 19, ['TLS only', 'End-to-end (E2EE)'], e2ee ? 1 : 0, e2ee ? mint : gold, 7.5);
    segToggle(g, 212, 13, 190, 19, ['Inspect: Wire', 'Inspect: Server'], atServer ? 1 : 0, exposed ? pink : blue, 7.5);

    // Inspector highlight box
    if (!atServer) {
      dashRect(g, 89, 41, 64, 52, blue, fade(blue, 0.08), 6, 1.3);
    } else {
      dashRect(g, 154, 39, 112, 56, vTone, fade(vTone, 0.08), 7, 1.4);
    }

    // Alice
    card(g, 18, 44, 68, 46, fade(mint, 0.65), '#141e33', 7);
    g.txt('Alice', 52, 57, white, 8.4, 'center', 56);
    g.txt('"Hi Bob"', 52, 74, mint, 7.6, 'center', 58, 'monospace');

    // Wire 1
    miniArrow(g, 88, 67, 155, 67, !atServer ? blue : muted, 1.5, 4.8);
    g.txt('Wire', 121, 53, !atServer ? blue : muted, 7.2, 'center', 52);
    g.txt('7f9a...', 121, 79, mint, 7, 'center', 52, 'monospace');

    // Server relay
    const sCol = e2ee ? mint : pink;
    card(g, 158, 43, 104, 48, fade(sCol, 0.8), fade(sCol, 0.1), 7);
    g.txt('Server relay', 210, 54, white, 7.9, 'center', 90);
    lockIcon(g, 174, 68, e2ee, sCol);
    g.txt(e2ee ? '7f9a...c2' : '"Hi Bob"', 217, 68.5, sCol, 7.8, 'center', 68, 'monospace');
    g.txt(e2ee ? 'Zero-knowledge' : 'TLS terminates', 210, 82, sCol, 6.8, 'center', 92);

    // Wire 2
    miniArrow(g, 264, 67, 331, 67, muted, 1.5, 4.8);
    g.txt('Wire', 297, 53, muted, 7.2, 'center', 52);
    g.txt('7f9a...', 297, 79, mint, 7, 'center', 52, 'monospace');

    // Bob
    card(g, 334, 44, 68, 46, fade(mint, 0.65), '#141e33', 7);
    g.txt('Bob', 368, 57, white, 8.4, 'center', 56);
    g.txt('"Hi Bob"', 368, 74, mint, 7.6, 'center', 58, 'monospace');

    // Encryption span bar (line only)
    if (e2ee) {
      g.p(
        [
          [52, 95],
          [52, 99],
          [368, 99],
          [368, 95],
        ],
        fade(mint, 0.7),
        1.2,
      );
    } else {
      g.p(
        [
          [52, 95],
          [52, 99],
          [206, 99],
          [206, 95],
        ],
        fade(gold, 0.65),
        1.2,
      );
      g.p(
        [
          [214, 95],
          [214, 99],
          [368, 99],
          [368, 95],
        ],
        fade(gold, 0.65),
        1.2,
      );
    }

    // Inspector readout card
    card(g, 18, 105, 384, 36, fade(vTone, 0.75), fade(vTone, 0.12), 7);
    g.txt(
      atServer ? 'Probe @ Server relay sees:' : 'Probe @ Network wire sees:',
      28,
      116,
      muted,
      7.2,
      'left',
      220,
    );
    g.txt(
      exposed ? '"Hi Bob"  (plaintext!)' : '7f 9a 3c e1 ...  (locked)',
      28,
      130,
      vTone,
      8.1,
      'left',
      228,
      'monospace',
    );
    pill(
      g,
      268,
      113,
      124,
      20,
      exposed ? 'Server can read!' : e2ee && atServer ? 'Only Bob decrypts ✓' : 'Wire encrypted ✓',
      vTone,
      ink,
      7.5,
    );

    if (exposed) return 'TLS only · server sees plaintext after TLS terminates!';
    if (!e2ee) return 'TLS only · wire is encrypted, server still decrypts';
    return atServer
      ? 'E2EE · server relay sees ciphertext, only Bob decrypts'
      : 'E2EE · locked on the wire and inside the server';
  },
  {
    tip: 'Toggle TLS only or E2EE, and click the Wire or Server relay to inspect it.',
    point: (x, y, oa, ob) => {
      if (y < 36 && x < 208) return [x < 111 ? 0 : 1, Math.round(ob)];
      if (y < 36) return [Math.round(oa), x < 307 ? 0 : 1];
      if (x >= 152 && x <= 268) return [Math.round(oa), 1];
      return [Math.round(oa), 0];
    },
    actions: [
      ['Toggle encryption', (a, b) => [1 - Math.round(a), b]],
      ['Move probe', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'tls-handshake authenticated-encryption symmetric-vs-asymmetric',
  },
);

add(
  'Merkle Tree|hash tree|integrity proof|audit proof',
  'Verify any leaf in a large dataset using O(log n) sibling hashes',
  'Detect tampering and build audit proofs with a Merkle tree',
  'A Merkle tree hashes each data block into a leaf and repeatedly pairs and hashes sibling nodes up to a single root digest. Changing one leaf alters its entire path to the root, while proving membership only requires sending the O(log n) sibling hashes along that path.',
  'Do you need to verify one record in a huge log without downloading everything? Store a Merkle tree, pin the signed root hash, and verify items with O(log n) sibling proofs.',
  [P('Tampered leaf', 'None (intact)|L1|L2|L3|L4', 2), P('Show proof path', 'Highlight changed|Sibling audit path', 0)],
  (g, rawTamper, rawProof) => {
    const t = clamp(Math.round(rawTamper), 0, 4);
    const proof = clamp(Math.round(rawProof), 0, 1) === 1;

    card(g, 10, 8, 400, 140, fade(muted, 0.35), '#11192b', 9);
    g.txt('Merkle hash tree', 22, 20, white, 9.2, 'left', 160);
    segToggle(g, 204, 11, 198, 18, ['Changed path', 'Sibling proof'], proof ? 1 : 0, proof ? gold : pink, 7.3);

    const k = t === 0 ? 1 : t;
    const sibLeaf = k % 2 === 1 ? k + 1 : k - 1;
    const sibParent = k <= 2 ? 1 : 0; // 0 = H12, 1 = H34
    const targetParent = k <= 2 ? 0 : 1;

    const rootChanged = t > 0;
    const pChanged = [t === 1 || t === 2, t === 3 || t === 4];
    const hChanged = [t === 1, t === 2, t === 3, t === 4];

    const rootCode = ['8c4a', 'e291', 'f19d', '3b74', 'c605'][t];
    const pCodes = [
      pChanged[0] ? (t === 1 ? '9d02' : '5e88') : 'a3f1',
      pChanged[1] ? (t === 3 ? '4a77' : '1c93') : '7b20',
    ];
    const hBase = ['4d12', '8a09', '2f6e', 'b531'];
    const hAlt = ['ff10', 'd44c', '7e82', '90ab'];

    const lx = [68, 162, 258, 352];
    const px = [115, 305];
    const rx = 210;

    function nodeTone(isChanged, isTarget, isSibling) {
      if (!proof) return isChanged ? pink : mint;
      if (isSibling) return gold;
      if (isTarget) return t === 0 ? blue : pink;
      return muted;
    }

    function drawEdge(x1, y1, x2, y2, activeCol) {
      g.p(
        [
          [x1, y1],
          [x2, y2],
        ],
        activeCol,
        activeCol === muted ? 0.9 : 1.5,
      );
    }

    // Edges
    for (let i = 0; i < 2; i++) {
      const c = nodeTone(pChanged[i], targetParent === i, sibParent === i);
      drawEdge(rx, 50, px[i], 61, c === muted ? fade(muted, 0.25) : fade(c, 0.75));
    }
    for (let i = 0; i < 4; i++) {
      const pi = i < 2 ? 0 : 1;
      const c = nodeTone(hChanged[i], k === i + 1, sibLeaf === i + 1);
      drawEdge(px[pi], 79, lx[i], 89, c === muted ? fade(muted, 0.25) : fade(c, 0.75));
      const lc = nodeTone(hChanged[i], k === i + 1, false);
      drawEdge(lx[i], 107, lx[i], 117, lc === muted ? fade(muted, 0.25) : fade(lc, 0.75));
    }

    function nodeBox(cx, y, w, text, col) {
      const dim = col === muted;
      card(g, cx - w / 2, y, w, 18, fade(col, dim ? 0.3 : 0.85), dim ? '#121827' : fade(col, 0.16), 5);
      g.txt(text, cx, y + 9.2, dim ? muted : white, 7.2, 'center', w - 8, 'monospace');
    }

    // Root
    nodeBox(rx, 33, 106, 'Root ' + rootCode + (rootChanged ? '!' : ''), nodeTone(rootChanged, true, false));

    // Side status pills flanking Root
    pill(
      g,
      18,
      34,
      128,
      16,
      t === 0 ? 'All 4 leaves intact ✓' : 'L' + t + ' edited → Root ≠',
      fade(t === 0 ? mint : pink, 0.15),
      t === 0 ? mint : pink,
      7.1,
      fade(t === 0 ? mint : pink, 0.5),
    );
    const sibStr = 'H' + sibLeaf + ', ' + (sibParent === 0 ? 'H12' : 'H34');
    pill(
      g,
      274,
      34,
      128,
      16,
      proof ? 'Prove L' + k + ': ' + sibStr : t === 0 ? '0 of 7 hashes differ' : '3 of 7 hashes differ',
      fade(proof ? gold : t === 0 ? mint : pink, 0.15),
      proof ? gold : t === 0 ? mint : pink,
      7.1,
      fade(proof ? gold : t === 0 ? mint : pink, 0.5),
    );

    // Parents H12, H34
    nodeBox(px[0], 61, 88, 'H12 ' + pCodes[0], nodeTone(pChanged[0], targetParent === 0, sibParent === 0));
    nodeBox(px[1], 61, 88, 'H34 ' + pCodes[1], nodeTone(pChanged[1], targetParent === 1, sibParent === 1));

    // Leaf hashes H1..H4
    for (let i = 0; i < 4; i++) {
      const code = hChanged[i] ? hAlt[i] : hBase[i];
      nodeBox(lx[i], 89, 78, 'H' + (i + 1) + ' ' + code, nodeTone(hChanged[i], k === i + 1, sibLeaf === i + 1));
    }

    // Data leaves L1..L4
    for (let i = 0; i < 4; i++) {
      const idx = i + 1;
      const lbl = 'L' + idx + ' "tx' + idx + (t === idx ? '!"' : '"');
      nodeBox(lx[i], 117, 78, lbl, nodeTone(hChanged[i], k === idx, false));
    }

    g.txt(
      proof ? 'Gold = O(log n) sibling hashes (2 of 4 leaves)' : 'Click any leaf L1–L4 to tamper · Root to reset',
      210,
      141.5,
      muted,
      6.9,
      'center',
      370,
    );

    if (proof) {
      return 'Merkle · prove L' + k + ' with siblings ' + sibStr + ' (O(log n))';
    }
    if (t === 0) return 'Merkle · intact tree, root digest 8c4a matches';
    return 'Merkle · L' + t + ' change ripples up to new root ' + rootCode;
  },
  {
    tip: 'Click any leaf L1–L4 to tamper (again or Root to reset), or toggle proof mode.',
    point: (x, y, oa, ob) => {
      if (y < 30) return [Math.round(oa), x >= 303 ? 1 : 0];
      if (y <= 54 && x >= 152 && x <= 268) return [0, Math.round(ob)];
      if (y >= 88) {
        const picked = clamp(floor((x - 20) / 95) + 1, 1, 4);
        return [picked === Math.round(oa) ? 0 : picked, Math.round(ob)];
      }
      return [Math.round(oa), Math.round(ob)];
    },
    actions: [
      ['Cycle tampered leaf', (a, b) => [(Math.round(a) + 1) % 5, b]],
      ['Toggle proof mode', (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'hashing-vs-encryption audit-logs',
  },
);
