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
  meter,
  dashLine,
} from './kit.js';

const add = collection('security', 'Networking & protocols');

function dashRect(g, x, y, w, h, color, fill = null, r = 6, lw = 1.1, dash = [4, 3]) {
  if (fill) g.r(x, y, w, h, fill, r);
  const { ctx } = g;
  ctx.save();
  ctx.setLineDash(dash);
  g.r(x, y, w, h, null, r, color, lw);
  ctx.restore();
}

function headTri(g, x2, y2, angle, color, size = 5) {
  g.p(
    [
      [x2, y2],
      [x2 - size * cos(angle + 0.5), y2 - size * sin(angle + 0.5)],
      [x2 - size * cos(angle - 0.5), y2 - size * sin(angle - 0.5)],
    ],
    color,
    0,
  );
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
  headTri(g, x2, y2, Math.atan2(y2 - y1, x2 - x1), color, head);
}

function dashArrow(g, x1, y1, x2, y2, color, w = 1.2, head = 4.8) {
  dashLine(g, x1, y1, x2, y2, color, w, [3, 3]);
  headTri(g, x2, y2, Math.atan2(y2 - y1, x2 - x1), color, head);
}

function dblArrow(g, x1, y1, x2, y2, color, w = 1.7, head = 5) {
  g.p(
    [
      [x1, y1],
      [x2, y2],
    ],
    color,
    w,
  );
  const a = Math.atan2(y2 - y1, x2 - x1);
  headTri(g, x2, y2, a, color, head);
  headTri(g, x1, y1, a + Math.PI, color, head);
}

function node(g, x, y, w, h, title, sub, tone, active = true, monoSub = false) {
  const stroke = active ? fade(tone, 0.78) : fade(muted, 0.3);
  const fill = active ? '#131d33' : '#0f1626';
  card(g, x, y, w, h, stroke, fill, 7);
  if (active) g.r(x + 1, y + 1, w - 2, 2.5, fade(tone, 0.75), 2);
  const hasSub = Boolean(sub);
  const compact = h <= 30;
  const ty = hasSub ? y + h * (compact ? 0.36 : 0.4) : y + h * 0.52;
  g.txt(title, x + w / 2, ty, active ? white : muted, compact ? 8.2 : 8.6, 'center', w - 8);
  if (hasSub) {
    g.txt(
      sub,
      x + w / 2,
      y + h * (compact ? 0.74 : 0.72),
      active ? tone : fade(muted, 0.75),
      compact ? 7 : 7.2,
      'center',
      w - 8,
      monoSub ? 'monospace' : 'DM',
    );
  }
}

function crossMark(g, cx, cy, r, color, lw = 1.9) {
  g.p(
    [
      [cx - r, cy - r],
      [cx + r, cy + r],
    ],
    color,
    lw,
  );
  g.p(
    [
      [cx - r, cy + r],
      [cx + r, cy - r],
    ],
    color,
    lw,
  );
}

function padlock(g, cx, cy, color, locked = true) {
  const pts = [];
  const shift = locked ? 0 : 1.5;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (Math.PI * i) / 8;
    pts.push([cx + shift + 3.2 * cos(a), cy - 1.5 + 3.4 * sin(a)]);
  }
  g.p(pts, color, 1.5);
  g.r(cx - 4.8, cy - 1.5, 9.6, 7.6, color, 1.8);
  g.d(cx, cy + 2.3, 1.3, ink);
}

function shell(g) {
  card(g, 8, 8, 404, 142, fade(muted, 0.32), '#10182a', 9);
}

// 1. DNS Resolution
add(
  'DNS Resolution|recursive resolver|A CNAME MX TXT|nameserver',
  'Translate domain names into IP addresses across cached or hierarchical servers',
  'Trace how a browser resolves a domain name with a recursive DNS resolver',
  'DNS resolution maps a domain name such as app.dev to an IP address by checking a recursive resolver cache first and, on a miss, walking the root, top-level domain, and authoritative nameservers.',
  'Is the record already cached at the resolver or must it walk the hierarchy? Set balanced DNS TTLs so repeat lookups finish in milliseconds while IP changes still propagate in time.',
  [R('Lookup step', 1, 5, 3), P('Resolver cache', 'Cold miss (full walk)|Warm cache hit', 0)],
  (g, rawStep, rawWarm) => {
    const step = clamp(Math.round(rawStep), 1, 5);
    const warm = Math.round(rawWarm) === 1;
    const ttl = 300 - (step - 1) * 55;
    const coldMs = ['4 ms', '18 ms', '32 ms', '48 ms', '50 ms'][step - 1];

    shell(g);
    g.txt('DNS lookup · app.dev (A record)', 20, 22, white, 9.4, 'left', 220);
    pill(
      g,
      276,
      13,
      124,
      17,
      warm ? 'Hit #' + step + ' · 2 ms' : 'Step ' + step + '/5 · ' + coldMs,
      warm || step === 5 ? mint : blue,
      ink,
      8.1,
    );

    node(g, 18, 38, 78, 36, 'Browser', '10.0.0.4', blue, true, true);
    node(
      g,
      196,
      38,
      100,
      36,
      'Resolver',
      warm ? '1.1.1.1 · HIT' : '1.1.1.1 · walk',
      warm ? mint : lilac,
      true,
      true,
    );

    // Answer / TTL card
    card(g, 308, 38, 94, 36, fade(warm || step >= 4 ? mint : muted, 0.55), '#0e1526', 7);
    if (warm) {
      g.txt('Cached TTL · ' + ttl + 's', 355, 48, mint, 7.6, 'center', 84);
      meter(g, 317, 56, 76, 6, ttl / 300, mint);
      g.txt('185.199.108.153', 355, 68, muted, 6.8, 'center', 86, 'monospace');
    } else {
      g.txt(step === 5 ? 'Cached A record' : 'Answer A record', 355, 47, muted, 7, 'center', 84);
      g.txt(
        step >= 4 ? '185.199.108.153' : 'pending...',
        355,
        58,
        step >= 4 ? mint : muted,
        7.3,
        'center',
        86,
        'monospace',
      );
      g.txt(
        step === 5 ? 'TTL 300s saved' : step === 4 ? 'saving to RAM' : 'walking tree',
        355,
        68,
        step === 5 ? mint : muted,
        6.8,
        'center',
        84,
      );
    }

    // Browser <-> Resolver arrows
    const askActive = true;
    miniArrow(g, 99, 50, 193, 50, askActive ? blue : fade(muted, 0.3), 1.6);
    g.txt(warm ? 'req #' + step + ' app.dev?' : '1. ask app.dev?', 146, 42, blue, 7.4, 'center', 94);

    const retActive = warm || step === 5;
    if (retActive) miniArrow(g, 193, 62, 99, 62, mint, 1.6);
    else dashArrow(g, 193, 62, 99, 62, fade(muted, 0.35), 1.1);
    g.txt(
      warm ? '2 ms · IP returned' : step === 5 ? '5. cached IP' : '5. return IP',
      146,
      70,
      retActive ? mint : muted,
      7.3,
      'center',
      94,
    );

    // Hierarchy arrows from Resolver (y=74) to bottom 3 nodes (y=98)
    const hop2 = !warm && step >= 2;
    const hop3 = !warm && step >= 3;
    const hop4 = !warm && step >= 4;

    if (hop2) miniArrow(g, 214, 75, 72, 97, blue, 1.5);
    else dashArrow(g, 214, 75, 72, 97, fade(muted, warm ? 0.18 : 0.3), 1);

    if (hop3) miniArrow(g, 246, 75, 210, 97, gold, 1.5);
    else dashArrow(g, 246, 75, 210, 97, fade(muted, warm ? 0.18 : 0.3), 1);

    if (hop4) miniArrow(g, 278, 75, 348, 97, mint, 1.5);
    else dashArrow(g, 278, 75, 348, 97, fade(muted, warm ? 0.18 : 0.3), 1);

    if (warm) {
      pill(g, 130, 80, 160, 13, '0 upstream hops · skipped', '#162035', muted, 7.3, fade(muted, 0.35));
    } else {
      pill(
        g,
        62,
        80,
        84,
        13,
        '2. root → .dev',
        hop2 ? '#162742' : '#121929',
        hop2 ? blue : muted,
        7,
        fade(hop2 ? blue : muted, hop2 ? 0.6 : 0.25),
      );
      pill(
        g,
        172,
        80,
        82,
        13,
        '3. .dev → ns1',
        hop3 ? '#2c2416' : '#121929',
        hop3 ? gold : muted,
        7,
        fade(hop3 ? gold : muted, hop3 ? 0.6 : 0.25),
      );
      pill(
        g,
        280,
        80,
        76,
        13,
        '4. ns1 → IP',
        hop4 ? '#122c27' : '#121929',
        hop4 ? mint : muted,
        7,
        fade(hop4 ? mint : muted, hop4 ? 0.6 : 0.25),
      );
    }

    // Bottom 3 hierarchy nodes
    node(g, 18, 99, 108, 29, 'Root (.)', 'refers → .dev', blue, hop2);
    node(g, 156, 99, 108, 29, 'TLD (.dev)', 'refers → ns1', gold, hop3);
    node(g, 294, 99, 108, 29, 'Auth NS', '185.199.108.153', mint, hop4, true);

    const status = warm
      ? 'Warm cache hit #' + step + ' · 185.199.108.153 served in 2 ms · TTL ' + ttl + 's left'
      : [
          '1. Browser asks recursive resolver for app.dev',
          '2. Resolver asks root (.) → referred to .dev TLD',
          '3. Resolver asks .dev TLD → referred to ns1 auth NS',
          '4. Auth NS replies A 185.199.108.153 (TTL 300s)',
          '5. Record cached & returned · next lookup skips tree',
        ][step - 1];
    g.txt(status, 210, 139, warm || step === 5 ? mint : muted, 7.6, 'center', 384);

    if (warm) return 'DNS warm hit · req #' + step + ', 2 ms (' + ttl + 's TTL left)';
    return [
      'DNS miss 1/5 · browser queries recursive resolver',
      'DNS miss 2/5 · root (.) refers to .dev TLD',
      'DNS miss 3/5 · .dev TLD refers to ns1 auth NS',
      'DNS miss 4/5 · ns1 returns A 185.199.108.153',
      'DNS miss 5/5 · cached & returned in ~50 ms',
    ][step - 1];
  },
  {
    actions: [
      ['Next step', (a, b) => [(Math.round(a) % 5) + 1, b]],
      [(a, b) => (Math.round(b) ? 'Cold miss' : 'Warm hit'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'time-to-live reverse-proxy-cdn time-to-first-byte',
  },
);

// 2. TCP 3-Way Handshake
add(
  'TCP 3-Way Handshake|SYN SYN-ACK ACK|connection setup',
  'Synchronize sequence numbers and confirm readiness before sending bytes',
  'Explain the TCP three-way handshake and how keep-alive skips setup',
  'The TCP 3-way handshake opens a reliable connection by exchanging SYN, SYN-ACK, and ACK packets so both endpoints agree on initial sequence numbers before application bytes flow.',
  'Are you opening a fresh socket per call or reusing an existing one? Enable HTTP Keep-Alive and connection pooling to avoid paying a handshake round trip on every request.',
  [R('Step', 1, 3, 2), P('Connection', 'New socket (1 RTT)|Keep-Alive reuse', 0)],
  (g, rawStep, rawReuse) => {
    const step = clamp(Math.round(rawStep), 1, 3);
    const reuse = Math.round(rawReuse) === 1;

    shell(g);
    g.txt(
      reuse ? 'TCP · persistent Keep-Alive tunnel' : 'TCP · new socket 3-way handshake',
      20,
      22,
      white,
      9.4,
      'left',
      240,
    );
    pill(
      g,
      276,
      13,
      124,
      17,
      reuse ? 'Req #' + step + ' · 0 RTT setup' : step === 3 ? 'ESTABLISHED · 1 RTT' : 'Step ' + step + '/3 · setup',
      reuse || step === 3 ? mint : blue,
      ink,
      8.1,
    );

    // Endpoint headers & lifelines
    node(g, 66, 35, 76, 19, 'Client', '', blue, true);
    node(g, 278, 35, 76, 19, 'Server', '', lilac, true);
    dashLine(g, 104, 55, 104, 126, fade(reuse ? mint : muted, 0.45), 1.2, [3, 3]);
    dashLine(g, 316, 55, 316, 126, fade(reuse ? mint : muted, 0.45), 1.2, [3, 3]);

    if (!reuse) {
      const cState = ['SYN-SENT', 'SYN-SENT', 'ESTABLISHED'][step - 1];
      const sState = ['LISTEN', 'SYN-RCVD', 'ESTABLISHED'][step - 1];
      const cTone = step === 3 ? mint : step === 2 ? gold : blue;
      const sTone = step === 3 ? mint : step === 2 ? gold : muted;

      g.txt('Client state', 56, 75, muted, 7, 'center', 76);
      pill(g, 16, 82, 80, 17, cState, fade(cTone, 0.2), cTone, 7.3, fade(cTone, 0.55));
      g.txt('Server state', 364, 75, muted, 7, 'center', 76);
      pill(g, 324, 82, 80, 17, sState, fade(sTone, 0.2), sTone, 7.3, fade(sTone, 0.55));

      const rows = [
        { y: 69, dir: 1, tone: blue, label: '1. SYN  seq=100' },
        { y: 94, dir: -1, tone: gold, label: '2. SYN-ACK  seq=300 ack=101' },
        { y: 119, dir: 1, tone: mint, label: '3. ACK  ack=301' },
      ];
      rows.forEach((row, i) => {
        const on = step >= i + 1;
        g.txt(row.label, 210, row.y - 8, on ? row.tone : muted, 7.9, 'center', 196, 'monospace');
        if (row.dir === 1) {
          if (on) miniArrow(g, 108, row.y - 2, 312, row.y + 3, row.tone, 1.8);
          else dashArrow(g, 108, row.y - 2, 312, row.y + 3, fade(muted, 0.3), 1.1);
        } else {
          if (on) miniArrow(g, 312, row.y - 2, 108, row.y + 3, row.tone, 1.8);
          else dashArrow(g, 312, row.y - 2, 108, row.y + 3, fade(muted, 0.3), 1.1);
        }
      });

      g.txt(
        step === 3
          ? 'Both sides synced · HTTP payload can travel immediately'
          : 'Waiting to finish handshake before both sides are ready',
        210,
        139,
        step === 3 ? mint : muted,
        7.6,
        'center',
        384,
      );
      return [
        'TCP 1/3 · client sends SYN seq=100',
        'TCP 2/3 · server sends SYN-ACK seq=300 ack=101',
        'TCP 3/3 · ACK ack=301 · ESTABLISHED (1 RTT)',
      ][step - 1];
    }

    // Keep-Alive reuse mode
    g.txt('Client state', 56, 72, muted, 7, 'center', 76);
    pill(g, 16, 79, 80, 17, 'ESTABLISHED', fade(mint, 0.2), mint, 7.2, fade(mint, 0.55));
    g.txt('socket open', 56, 104, muted, 6.8, 'center', 76);

    g.txt('Server state', 364, 72, muted, 7, 'center', 76);
    pill(g, 324, 79, 80, 17, 'ESTABLISHED', fade(mint, 0.2), mint, 7.2, fade(mint, 0.55));
    g.txt('socket open', 364, 104, muted, 6.8, 'center', 76);

    g.r(108, 61, 204, 62, fade(mint, 0.1), 8, fade(mint, 0.55), 1.2);
    for (let i = 1; i <= 3; i++) {
      const py = 66 + (i - 1) * 18;
      const isCur = i === step;
      const isDone = i < step;
      pill(
        g,
        120,
        py,
        180,
        15,
        isCur ? '► HTTP #' + i + ' · GET → 200 OK' : isDone ? '✓ HTTP #' + i + ' · completed' : 'HTTP #' + i + ' · queued',
        isCur ? mint : isDone ? fade(mint, 0.18) : '#141d31',
        isCur ? ink : isDone ? mint : muted,
        7.6,
        isCur ? null : fade(isDone ? mint : muted, 0.35),
      );
    }

    g.txt(
      'SYN / SYN-ACK / ACK skipped · sending request #' + step + ' immediately',
      210,
      139,
      mint,
      7.6,
      'center',
      384,
    );
    return 'Keep-Alive · request #' + step + ' sent with 0 RTT setup';
  },
  {
    actions: [
      ['Next step', (a, b) => [(Math.round(a) % 3) + 1, b]],
      [(a, b) => (Math.round(b) ? 'New socket' : 'Keep-Alive'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'tls-handshake tcp-vs-udp connection-pooling',
  },
);

// 3. TCP vs UDP
add(
  'TCP vs UDP|reliable vs unreliable transport|packet loss',
  'Trade ordered retransmission guarantees for lower-latency datagram delivery',
  'Compare how TCP and UDP handle a dropped packet in transit',
  'TCP guarantees reliable, in-order delivery by acknowledging segments and retransmitting lost packets, whereas UDP sends independent datagrams with no retry so streams never stall for a gap.',
  'Does a missing packet break your data or only skip one moment in time? Choose TCP for web pages, APIs, and files, and UDP for live voice, video, games, and QUIC.',
  [P('Protocol', 'TCP (ordered, reliable)|UDP (fast, best-effort)', 0), P('Packet #3', 'Delivered|Dropped in transit', 1)],
  (g, rawProto, rawDrop) => {
    const isTcp = Math.round(rawProto) === 0;
    const dropped = Math.round(rawDrop) === 1;
    const protoTone = isTcp ? blue : lilac;

    shell(g);
    g.txt(
      isTcp ? 'TCP · ordered, reliable stream' : 'UDP · fast, best-effort datagrams',
      20,
      22,
      white,
      9.4,
      'left',
      240,
    );
    const badgeText = !dropped
      ? isTcp
        ? 'In-order · ACKed'
        : '0 overhead · sent'
      : isTcp
        ? 'In-order · +1 RTT'
        : '0 stall · 1 gap';
    const badgeTone = dropped && isTcp ? gold : mint;
    pill(g, 276, 13, 124, 17, badgeText, badgeTone, ink, 8.1);

    node(g, 18, 40, 62, 48, 'Sender', isTcp ? '20B hdr' : '8B hdr', protoTone, true);
    node(g, 340, 40, 62, 48, 'Receiver', dropped && !isTcp ? '5 / 6 ok' : '6 / 6 ok', dropped && isTcp ? gold : mint, true);

    dashArrow(g, 83, 62, 337, 62, fade(protoTone, 0.5), 1.3);

    // 6 numbered packets #1..#6
    for (let i = 0; i < 6; i++) {
      const px = 99 + i * 38;
      const py = 49;
      const isLost = dropped && i === 2;
      const isHold = dropped && isTcp && i > 2;
      if (isLost) {
        dashRect(g, px, py, 32, 24, pink, fade(pink, 0.1), 5, 1.3, [3, 2]);
        crossMark(g, px + 16, py + 12, 5, pink, 1.8);
        g.txt('lost #3', px + 16, 82, pink, 6.9, 'center', 34);
      } else {
        const bg = isHold ? gold : mint;
        g.r(px, py, 32, 24, bg, 5);
        g.txt('#' + (i + 1), px + 16, py + 12, ink, 9, 'center', 28, 'monospace');
        g.txt(isHold ? 'buffer' : 'ok', px + 16, 82, isHold ? gold : mint, 6.9, 'center', 34);
      }
    }

    if (dropped && isTcp) {
      // Bracket showing #4-#6 held in receiver buffer
      g.p(
        [
          [213, 44],
          [213, 41],
          [321, 41],
          [321, 44],
        ],
        gold,
        1.2,
      );
      g.txt('held until #3 arrives', 267, 36, gold, 6.9, 'center', 114);
    }

    // Bottom app-delivery card
    card(g, 18, 96, 384, 44, fade(dropped && isTcp ? gold : mint, 0.45), '#0e1526', 7);
    if (!dropped) {
      g.txt('App reads:  1, 2, 3, 4, 5, 6', 30, 111, mint, 8.6, 'left', 170, 'monospace');
      pill(g, 218, 103, 100, 15, isTcp ? 'ACK #1–#6 sent' : 'No ACK needed', fade(protoTone, 0.2), protoTone, 7.5, fade(protoTone, 0.5));
      g.txt(
        isTcp
          ? 'TCP tracks sequence numbers, ACKs, and flow control for exact order'
          : 'UDP skips handshakes and ACKs for minimal framing and delay',
        30,
        129,
        muted,
        7.5,
        'left',
        360,
      );
    } else if (isTcp) {
      g.txt('Read: 1, 2', 30, 111, mint, 8.4, 'left', 74, 'monospace');
      pill(g, 116, 103, 94, 15, 'retransmit #3', pink, ink, 7.7);
      miniArrow(g, 163, 102, 191, 89, pink, 1.3, 4.5);
      g.txt('Buffered: 4, 5, 6', 226, 111, gold, 8.2, 'left', 130, 'monospace');
      g.txt(
        'Head-of-line stall · app waits for #3 before releasing 4–6 in order',
        30,
        129,
        muted,
        7.5,
        'left',
        360,
      );
    } else {
      g.txt('App reads:  1, 2, 4, 5, 6', 30, 111, mint, 8.6, 'left', 165, 'monospace');
      pill(g, 214, 103, 74, 15, '#3 skipped', fade(pink, 0.2), pink, 7.6, fade(pink, 0.55));
      g.txt(
        'No retransmit · 0 ms stall, ideal for live audio, video, and games',
        30,
        129,
        muted,
        7.5,
        'left',
        360,
      );
    }

    if (!dropped) {
      return isTcp
        ? 'TCP · all 6 packets delivered in order & ACKed'
        : 'UDP · all 6 datagrams delivered with no ACKs';
    }
    return isTcp
      ? 'TCP · #3 lost, buffers #4–6 until retransmit (+1 RTT)'
      : 'UDP · #3 dropped, delivers 1, 2, 4, 5, 6 (0 stall)';
  },
  {
    actions: [
      [(a, b) => (Math.round(a) ? 'Switch to TCP' : 'Switch to UDP'), (a, b) => [1 - Math.round(a), b]],
      [(a, b) => (Math.round(b) ? 'Deliver #3' : 'Drop #3'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'http-1-1-vs-http-2-vs-http-3 tcp-3-way-handshake webrtc-ice-stun-turn',
  },
);

// 4. Polling vs SSE vs WebSockets
add(
  'Polling vs SSE vs WebSockets|Server-Sent Events|realtime transport',
  'Pick the right live update channel between polling, streams, and sockets',
  'Compare short polling, long polling, SSE, and WebSockets for realtime updates',
  'Realtime web apps deliver fresh server state via repeated polling requests, held long-poll HTTP calls, one-way Server-Sent Events streams over HTTP, or persistent full-duplex WebSocket frames.',
  'Do updates flow only from server to browser or heavily in both directions? Use SSE for simple one-way feeds and AI token streams, and WebSockets when both sides exchange low-latency messages.',
  [P('Transport', 'Short polling|Long polling|SSE|WebSockets', 2), P('Use case', 'One-way feed|Two-way chat', 0)],
  (g, rawMode, rawChat) => {
    const mode = clamp(Math.round(rawMode), 0, 3);
    const chat = Math.round(rawChat) === 1;

    const specs = [
      {
        title: 'Short polling · timer loop',
        dir: 'Client → Server loop',
        proto: 'HTTP (new req)',
        best: 'legacy / rare checks',
        fit: chat ? ['Laggy · poor fit', pink] : ['Noisy · poor fit', pink],
      },
      {
        title: 'Long polling · held HTTP',
        dir: 'Client wait ← Server',
        proto: 'HTTP (held open)',
        best: 'fallback when blocked',
        fit: chat ? ['Clunky · high load', gold] : ['Works · extra reqs', gold],
      },
      {
        title: 'SSE · EventSource stream',
        dir: 'Server → Client only',
        proto: 'HTTP/1.1 or HTTP/2',
        best: 'AI streams & feeds',
        fit: chat ? ['Needs POST · ok', gold] : ['Great fit · simple', mint],
      },
      {
        title: 'WebSockets · full-duplex',
        dir: 'Client ↔ Server both',
        proto: 'ws:// (TCP upgrade)',
        best: 'chat & live games',
        fit: chat ? ['Great fit · duplex', mint] : ['Works · overkill', blue],
      },
    ][mode];

    shell(g);
    g.txt(specs.title, 20, 22, white, 9.4, 'left', 235);
    pill(g, 276, 13, 124, 17, specs.fit[0], specs.fit[1], ink, 8.1);

    // Left sequence diagram card
    card(g, 18, 35, 232, 106, fade(muted, 0.3), '#0e1526', 7);
    pill(g, 26, 42, 54, 15, 'Client', fade(blue, 0.22), blue, 7.6, fade(blue, 0.55));
    pill(g, 188, 42, 54, 15, 'Server', fade(lilac, 0.22), lilac, 7.6, fade(lilac, 0.55));
    dashLine(g, 53, 59, 53, 133, fade(muted, 0.4), 1.1, [3, 3]);
    dashLine(g, 215, 59, 215, 133, fade(muted, 0.4), 1.1, [3, 3]);

    if (mode === 0) {
      const trips = [
        { y: 71, label: 'GET → 204 empty', col: muted },
        { y: 95, label: 'GET → 204 empty', col: muted },
        { y: 119, label: 'GET → 200 update!', col: gold },
      ];
      trips.forEach((t) => {
        g.txt(t.label, 134, t.y - 6, t.col, 7.1, 'center', 148, 'monospace');
        miniArrow(g, 57, t.y + 1, 211, t.y + 1, fade(t.col, 0.8), 1.2, 4.2);
        dashArrow(g, 211, t.y + 7, 57, t.y + 7, t.col, 1.2, 4.2);
      });
    } else if (mode === 1) {
      g.txt('GET /events (wait)', 134, 64, blue, 7.1, 'center', 148, 'monospace');
      miniArrow(g, 57, 71, 211, 71, blue, 1.4, 4.5);
      g.r(210, 72, 10, 29, fade(gold, 0.3), 3, gold, 1);
      g.txt('server holds request...', 134, 86, gold, 7.1, 'center', 136);
      miniArrow(g, 211, 102, 57, 102, mint, 1.5, 4.5);
      g.txt('200 JSON update', 134, 110, mint, 7.1, 'center', 140, 'monospace');
      dashArrow(g, 57, 125, 211, 125, fade(blue, 0.65), 1.1, 4.2);
      g.txt('re-open GET', 134, 119, muted, 6.8, 'center', 110);
    } else if (mode === 2) {
      g.txt('GET text/event-stream', 134, 63, blue, 7, 'center', 148, 'monospace');
      miniArrow(g, 57, 70, 211, 70, blue, 1.4, 4.5);
      const pipeH = chat ? 42 : 52;
      g.r(57, 75, 154, pipeH, fade(mint, 0.09), 6, fade(mint, 0.5), 1.1);
      const stepY = chat ? 13 : 16;
      for (let i = 0; i < 3; i++) {
        const ey = 81 + i * stepY;
        g.txt('data: token ' + (i + 1), 134, ey, mint, 6.9, 'center', 130, 'monospace');
        miniArrow(g, 204, ey + 5, 64, ey + 5, mint, 1.2, 4);
      }
      if (chat) {
        g.txt('POST /msg (separate)', 134, 125, gold, 6.8, 'center', 140, 'monospace');
        dashArrow(g, 57, 132, 211, 132, gold, 1.3, 4.2);
      }
    } else {
      g.txt('HTTP 101 Upgrade: ws', 134, 63, lilac, 7, 'center', 148, 'monospace');
      dblArrow(g, 57, 70, 211, 70, lilac, 1.3, 4.2);
      g.r(57, 76, 154, 54, fade(mint, 0.09), 6, fade(mint, 0.55), 1.2);
      g.txt('frame: "hi!"', 134, 83, blue, 7, 'center', 124, 'monospace');
      miniArrow(g, 64, 89, 204, 89, blue, 1.4, 4.2);
      g.txt('frame: "hey back"', 134, 100, mint, 7, 'center', 124, 'monospace');
      miniArrow(g, 204, 106, 64, 106, mint, 1.4, 4.2);
      g.txt('simultaneous duplex', 134, 117, lilac, 6.9, 'center', 134);
      dblArrow(g, 64, 123, 204, 123, lilac, 1.3, 4.2);
    }

    // Right attributes panel
    card(g, 258, 35, 144, 106, fade(muted, 0.3), '#0e1526', 7);
    g.txt('DIRECTION', 268, 45, muted, 6.7, 'left', 120);
    pill(g, 268, 51, 124, 15, specs.dir, '#162035', white, 7.5, fade(blue, 0.35));

    g.txt('PROTOCOL', 268, 74, muted, 6.7, 'left', 120);
    pill(g, 268, 80, 124, 15, specs.proto, '#162035', white, 7.5, fade(lilac, 0.35));

    g.txt(chat ? 'FIT · TWO-WAY CHAT' : 'FIT · ONE-WAY FEED', 268, 103, muted, 6.7, 'left', 124);
    pill(g, 268, 109, 124, 16, specs.fit[0], specs.fit[1], ink, 7.7);
    g.txt('Best: ' + specs.best, 330, 133, muted, 6.9, 'center', 128);

    const footers = [
      ['Short polling · wastes empty GETs on a one-way feed', 'Short polling · high latency & waste for live chat'],
      ['Long polling · holds HTTP open until next update', 'Long polling · reconnect overhead hurts live chat'],
      ['SSE · ideal 1-way HTTP stream for feeds & AI', 'SSE · needs separate POST calls to send chat'],
      ['WebSockets · full-duplex works, SSE is simpler here', 'WebSockets · ideal full-duplex channel for chat'],
    ];
    return footers[mode][chat ? 1 : 0];
  },
  {
    actions: [
      ['Next transport', (a, b) => [(Math.round(a) + 1) % 4, b]],
      [(a, b) => (Math.round(b) ? 'One-way feed' : 'Two-way chat'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'webhooks-vs-polling persistent-websocket-connections bidirectional-streaming',
  },
);

// 5. Reverse Proxy & CDN
add(
  'Reverse Proxy & CDN|edge cache|origin shield|forward proxy',
  'Serve cached responses from nearby edge servers while hiding the origin',
  'Compare direct origin requests against CDN edge cache hits and misses',
  'A reverse proxy sits in front of backend servers to shield their IP, terminate TLS, and route requests; a CDN extends that globally with edge PoPs that cache content physically close to users.',
  'Are distant users requesting the same cacheable asset or page? Place a CDN reverse proxy in front of your origin to cut round-trip latency and absorb repeat traffic.',
  [P('Routing', 'Direct to origin|CDN edge + proxy', 1), P('Cache status', 'Edge HIT|Edge MISS', 0)],
  (g, rawRoute, rawStatus) => {
    const direct = Math.round(rawRoute) === 0;
    const hit = Math.round(rawStatus) === 0;

    shell(g);
    g.txt(
      direct
        ? 'Direct · crosses Pacific to origin'
        : hit
          ? 'CDN edge · served from Tokyo PoP'
          : 'CDN edge · MISS, filling Tokyo PoP',
      20,
      22,
      white,
      9.4,
      'left',
      245,
    );
    pill(
      g,
      276,
      13,
      124,
      17,
      direct ? '180 ms · IP exposed' : hit ? '14 ms · edge HIT' : '190 ms · then cached',
      direct ? pink : hit ? mint : gold,
      ink,
      8.1,
    );

    node(g, 18, 40, 88, 40, 'Tokyo user', 'client · JP', blue, true);
    if (direct) {
      dashRect(g, 166, 40, 88, 40, fade(muted, 0.35), '#0e1526', 7, 1.1, [3, 3]);
      g.txt('Tokyo PoP', 210, 54, muted, 8.2, 'center', 78);
      g.txt('bypassed (' + (hit ? 'HIT' : 'MISS') + ')', 210, 68, fade(muted, 0.78), 7, 'center', 80);
    } else {
      node(g, 166, 40, 88, 40, 'Tokyo PoP', hit ? 'edge HIT' : 'edge MISS', hit ? mint : gold, true);
    }
    node(
      g,
      314,
      40,
      88,
      40,
      'Virginia origin',
      direct ? '198.51.100.9' : 'IP shielded',
      direct ? pink : hit ? muted : gold,
      direct || !hit,
      direct,
    );

    if (direct) {
      g.p(
        [
          [108, 64],
          [134, 88],
          [286, 88],
          [312, 64],
        ],
        pink,
        1.8,
      );
      headTri(g, 312, 64, Math.atan2(64 - 88, 312 - 286), pink, 5.2);
      g.txt('10,900 km round trip · 180 ms (no edge cache)', 210, 97, pink, 7.4, 'center', 280);
    } else if (hit) {
      miniArrow(g, 109, 54, 163, 54, mint, 1.7);
      g.txt('7 ms', 136, 46, mint, 7.2, 'center', 48);
      miniArrow(g, 163, 67, 109, 67, mint, 1.7);
      g.txt('7 ms', 136, 75, mint, 7.2, 'center', 48);
      dashLine(g, 256, 60, 312, 60, fade(muted, 0.35), 1, [3, 3]);
      pill(g, 259, 53, 50, 14, 'shielded', '#132425', mint, 6.9, fade(mint, 0.45));
      pill(g, 108, 89, 204, 14, 'Served from edge RAM · origin idle', fade(mint, 0.14), mint, 7.3, fade(mint, 0.45));
    } else {
      miniArrow(g, 109, 54, 163, 54, gold, 1.6);
      g.txt('7 ms', 136, 46, gold, 7.2, 'center', 48);
      miniArrow(g, 163, 67, 109, 67, gold, 1.6);
      g.txt('7 ms', 136, 75, gold, 7.2, 'center', 48);
      miniArrow(g, 257, 54, 311, 54, gold, 1.6);
      g.txt('88 ms', 284, 46, gold, 7.2, 'center', 48);
      miniArrow(g, 311, 67, 257, 67, gold, 1.6);
      g.txt('88 ms', 284, 75, gold, 7.2, 'center', 48);
      pill(g, 100, 89, 220, 14, 'Fetched once · cached for next user (14 ms)', fade(gold, 0.16), gold, 7.3, fade(gold, 0.48));
    }

    // Bottom 3 metric tiles
    const tiles = [
      {
        label: 'LATENCY',
        val: direct ? '180 ms' : hit ? '14 ms' : '190 ms',
        tone: direct ? pink : hit ? mint : gold,
      },
      {
        label: 'ORIGIN LOAD',
        val: direct ? '100% of reqs' : hit ? '0% (cached)' : '1 miss only',
        tone: direct ? pink : hit ? mint : gold,
      },
      {
        label: 'ORIGIN IP',
        val: direct ? 'Exposed publicly' : 'Hidden · proxied',
        tone: direct ? pink : mint,
      },
    ];
    tiles.forEach((t, i) => {
      const tx = 18 + i * 132;
      card(g, tx, 109, 120, 31, fade(t.tone, 0.4), '#0e1526', 6);
      g.txt(t.label, tx + 60, 118, muted, 6.7, 'center', 108);
      g.txt(t.val, tx + 60, 130, t.tone, 8.6, 'center', 108);
    });

    if (direct) return 'Direct · 180 ms, origin exposed (CDN off · ' + (hit ? 'HIT' : 'MISS') + ')';
    return hit
      ? 'CDN HIT · 14 ms from Tokyo PoP, origin shielded'
      : 'CDN MISS · 190 ms origin fetch, now cached at edge';
  },
  {
    actions: [
      [(a, b) => (Math.round(a) ? 'Direct to origin' : 'Use CDN edge'), (a, b) => [1 - Math.round(a), b]],
      [(a, b) => (Math.round(b) ? 'Edge HIT' : 'Edge MISS'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'cache-control-headers geographic-routing time-to-first-byte',
  },
);

// 6. NAT & Port Forwarding
add(
  'NAT & Port Forwarding|Network Address Translation|private IP',
  'Share one public IP across private devices and map inbound ports selectively',
  'Explain how NAT translates private LAN IPs and why inbound traffic needs port forwarding',
  'Network Address Translation rewrites private LAN addresses into a router’s single public IP using a translation table; unsolicited inbound packets are dropped unless an explicit port-forwarding rule routes them.',
  'Are devices making outbound calls or accepting connections from outside? Rely on default stateful NAT for outbound safety, and forward only the exact port required—or use a tunnel instead.',
  [P('Traffic', 'Outbound (laptop → web)|Inbound (:443 → laptop)', 0), P('Port forward :443', 'Off (default)|On (→ .10:443)', 0)],
  (g, rawDir, rawFwd) => {
    const inbound = Math.round(rawDir) === 1;
    const fwd = Math.round(rawFwd) === 1;
    const allowed = !inbound || fwd;

    shell(g);
    g.txt(
      inbound ? 'Inbound · web → 203.0.113.5:443' : 'Outbound · 192.168.1.10 → web',
      20,
      22,
      white,
      9.4,
      'left',
      240,
    );
    pill(
      g,
      276,
      13,
      124,
      17,
      !inbound ? 'NAT mapped · OK' : fwd ? 'Forwarded → .10' : 'BLOCKED · no rule',
      allowed ? mint : pink,
      ink,
      8.1,
    );

    // Private LAN enclosure
    dashRect(g, 16, 35, 108, 106, fade(blue, 0.45), fade(blue, 0.04), 7, 1.1, [3, 3]);
    g.txt('Private LAN', 70, 44, muted, 7.2, 'center', 96);
    node(g, 24, 53, 92, 36, 'Laptop A', '192.168.1.10', allowed ? mint : muted, allowed, true);
    node(g, 24, 97, 92, 36, 'Laptop B', '192.168.1.11', blue, !inbound, true);

    // Router + NAT table
    card(g, 154, 35, 134, 106, fade(allowed ? blue : pink, 0.72), '#121b30', 7);
    g.txt('NAT Router', 221, 46, white, 8.8, 'center', 118);
    g.txt('203.0.113.5', 221, 57, blue, 7.5, 'center', 118, 'monospace');

    card(g, 162, 65, 118, 53, fade(muted, 0.35), '#0c1322', 5);
    g.txt('WAN port', 168, 74, muted, 6.5, 'left', 50);
    g.txt('LAN target', 274, 74, muted, 6.5, 'right', 56);
    g.r(166, 79, 110, 0.7, fade(muted, 0.25));

    const r1Tone = !inbound ? mint : muted;
    g.txt(':51001', 168, 87, r1Tone, 7.2, 'left', 50, 'monospace');
    g.txt('→ .10:49152', 274, 87, r1Tone, 7.2, 'right', 64, 'monospace');

    g.txt(':51002', 168, 98, muted, 7.2, 'left', 50, 'monospace');
    g.txt('→ .11:49200', 274, 98, muted, 7.2, 'right', 64, 'monospace');

    const r3Tone = fwd ? mint : pink;
    g.txt(':443', 168, 109, r3Tone, 7.2, 'left', 40, 'monospace');
    g.txt(fwd ? '→ .10:443' : '— none —', 274, 109, r3Tone, 7.2, 'right', 70, 'monospace');

    pill(
      g,
      162,
      123,
      118,
      13,
      !inbound ? 'src → 203.0.113.5:51001' : fwd ? 'DNAT → 192.168.1.10:443' : 'DROP unsolicited :443',
      fade(allowed ? mint : pink, 0.18),
      allowed ? mint : pink,
      6.8,
      fade(allowed ? mint : pink, 0.5),
    );

    // Internet
    node(g, 320, 48, 82, 42, 'Internet', '93.184.216.34', lilac, true, true);
    card(g, 320, 99, 82, 34, fade(allowed ? muted : pink, 0.4), '#0e1526', 6);
    g.txt(!inbound ? 'Web sees IP' : 'Caller sees', 361, 109, muted, 6.8, 'center', 72);
    g.txt(
      !inbound ? '203.0.113.5' : fwd ? 'Laptop A :443' : 'timeout / drop',
      361,
      122,
      allowed ? mint : pink,
      7.2,
      'center',
      74,
      !inbound ? 'monospace' : 'DM',
    );

    // Traffic arrows
    if (!inbound) {
      g.txt('.10', 139, 59, mint, 6.9, 'center', 28, 'monospace');
      miniArrow(g, 118, 67, 152, 67, mint, 1.6, 4.5);
      dashArrow(g, 152, 76, 118, 76, fade(blue, 0.7), 1.1, 4);

      g.txt(':51001', 304, 59, mint, 6.8, 'center', 30, 'monospace');
      miniArrow(g, 290, 67, 318, 67, mint, 1.6, 4.5);
      dashArrow(g, 318, 76, 290, 76, fade(blue, 0.7), 1.1, 4);
    } else if (fwd) {
      g.txt(':443', 304, 61, mint, 6.9, 'center', 28, 'monospace');
      miniArrow(g, 318, 70, 290, 70, mint, 1.7, 4.6);
      g.txt(':443', 139, 61, mint, 6.9, 'center', 28, 'monospace');
      miniArrow(g, 152, 70, 118, 70, mint, 1.7, 4.6);
    } else {
      g.txt(':443', 304, 61, pink, 6.9, 'center', 28, 'monospace');
      miniArrow(g, 318, 70, 291, 70, pink, 1.7, 4.6);
      crossMark(g, 286, 70, 4.5, pink, 1.9);
      dashLine(g, 152, 70, 118, 70, fade(muted, 0.25), 1, [3, 3]);
      crossMark(g, 135, 70, 3.8, pink, 1.5);
    }

    if (!inbound) return 'NAT outbound · .10 mapped to :51001 (fwd :443 ' + (fwd ? 'on' : 'off') + ')';
    return fwd
      ? 'Port forward · :443 routed to 192.168.1.10:443'
      : 'NAT inbound · :443 dropped (no port-forward rule)';
  },
  {
    actions: [
      [(a, b) => (Math.round(a) ? 'Outbound traffic' : 'Inbound :443'), (a, b) => [1 - Math.round(a), b]],
      [(a, b) => (Math.round(b) ? 'Disable fwd :443' : 'Forward :443'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'webrtc-ice-stun-turn cidr-subnetting ssh-tunneling',
  },
);

// 7. CIDR & Subnetting
add(
  'CIDR & Subnetting|CIDR notation|subnet mask|slash 24',
  'Split an IPv4 address into fixed network bits and assignable host addresses',
  'Calculate subnet mask, total IPs, and usable host range from a CIDR prefix',
  'CIDR notation appends a prefix length such as /24 to state how many leading bits identify the network; the remaining bits determine the subnet size, minus two reserved addresses for network and broadcast.',
  'How many hosts must fit in this subnet without wasting address space? Choose a prefix length where 2^(32 − p) − 2 covers current devices plus planned growth.',
  [R('Prefix length', 24, 30, 24, '', 1), P('Show', 'Bit split|Usable host range', 0)],
  (g, rawP, rawShow) => {
    const p = clamp(Math.round(rawP), 24, 30);
    const showRange = Math.round(rawShow) === 1;
    const hostBits = 32 - p;
    const total = 1 << hostBits;
    const usable = total - 2;
    const lastOctet = 256 - total;
    const mask = '255.255.255.' + lastOctet;

    shell(g);
    g.txt('CIDR · 10.0.1.0/' + p, 20, 22, white, 9.6, 'left', 180, 'monospace');
    pill(g, 240, 13, 160, 17, 'Mask ' + mask + ' · /' + p, blue, ink, 7.9);

    const drawBitBar = (by, bh, showDigits) => {
      let splitX = 21;
      for (let i = 0; i < 32; i++) {
        const oct = Math.floor(i / 8);
        const bit = i % 8;
        const bx = 21 + oct * 97 + bit * 11;
        const isNet = i < p;
        g.r(bx, by, 10, bh, isNet ? blue : mint, 2);
        if (showDigits) {
          g.txt(isNet ? '1' : '0', bx + 5, by + bh / 2 + 0.3, ink, 6.8, 'center', 8, 'monospace');
        }
        if (i === p - 1) splitX = bx + (bit === 7 ? 15 : 10.5);
      }
      g.p(
        [
          [splitX, by - 3],
          [splitX, by + bh + 3],
        ],
        white,
        1.6,
      );
    };

    if (!showRange) {
      g.txt(p + ' network bits (fixed)', 21, 38, blue, 7.6, 'left', 180);
      g.txt(hostBits + ' host bits (varies)', 399, 38, mint, 7.6, 'right', 180);
      drawBitBar(46, 22, true);

      const octLabels = ['10  (255)', '0  (255)', '1  (255)', '0  (' + lastOctet + ')'];
      octLabels.forEach((lbl, i) => {
        const cx = 21 + i * 97 + 43.5;
        g.txt(lbl, cx, 77, i === 3 ? gold : muted, 7.2, 'center', 86, 'monospace');
      });

      const cards = [
        { k: 'SUBNET MASK', v: mask, s: 'first ' + p + ' bits = 1', t: blue, mono: true },
        { k: 'TOTAL = 2^' + hostBits, v: total + ' IPs', s: 'entire block size', t: white, mono: false },
        { k: 'USABLE HOSTS', v: usable + ' hosts', s: total + ' − 2 reserved', t: mint, mono: false },
      ];
      cards.forEach((c, i) => {
        const cx = 18 + i * 132;
        card(g, cx, 90, 120, 48, fade(c.t, 0.42), '#0e1526', 7);
        g.txt(c.k, cx + 60, 101, muted, 6.7, 'center', 108);
        g.txt(c.v, cx + 60, 114, c.t, c.mono ? 8.2 : 9.4, 'center', 108, c.mono ? 'monospace' : 'DM');
        g.txt(c.s, cx + 60, 128, muted, 6.9, 'center', 108);
      });
      return 'CIDR /' + p + ' · ' + mask + ' · ' + total + ' IPs (' + usable + ' usable)';
    }

    // Usable host range mode
    drawBitBar(40, 12, false);
    g.txt(
      p + ' network bits (blue) · ' + hostBits + ' host bits (mint) · ' + total + ' total addresses',
      210,
      61,
      muted,
      7.4,
      'center',
      380,
    );

    const segs = [
      { x: 18, w: 92, k: 'NETWORK', v: '10.0.1.0', s: 'reserved id', t: gold },
      { x: 116, w: 188, k: 'USABLE HOSTS (' + usable + ')', v: '10.0.1.1 .. .' + (total - 2), s: 'assignable to devices', t: mint },
      { x: 310, w: 92, k: 'BROADCAST', v: '10.0.1.' + (total - 1), s: 'reserved all', t: pink },
    ];
    segs.forEach((s) => {
      card(g, s.x, 71, s.w, 40, fade(s.t, 0.65), fade(s.t, 0.1), 7);
      g.txt(s.k, s.x + s.w / 2, 81, s.t, 6.8, 'center', s.w - 8);
      g.txt(s.v, s.x + s.w / 2, 93, white, 8.6, 'center', s.w - 8, 'monospace');
      g.txt(s.s, s.x + s.w / 2, 104, muted, 6.7, 'center', s.w - 8);
    });

    card(g, 18, 118, 384, 22, fade(muted, 0.3), '#0e1526', 6);
    g.txt(
      'Usable = 2^' + hostBits + ' − 2 = ' + total + ' − 1 net (.0) − 1 bcast (.' + (total - 1) + ') = ' + usable,
      210,
      129,
      white,
      7.8,
      'center',
      368,
      'monospace',
    );
    return '/' + p + ' range · 10.0.1.1–.' + (total - 2) + ' (.0 net, .' + (total - 1) + ' bcast)';
  },
  {
    actions: [
      ['Next prefix', (a, b) => [24 + ((Math.round(a) - 24 + 1) % 7), b]],
      [(a, b) => (Math.round(b) ? 'Bit split' : 'Host range'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'nat-port-forwarding dns-resolution',
  },
);

// 8. Mutual TLS
add(
  'Mutual TLS|mTLS|client certificate|zero trust',
  'Authenticate both client and server with certificates during the TLS handshake',
  'Compare standard TLS with mutual TLS when a caller lacks a trusted client certificate',
  'Mutual TLS extends the standard TLS handshake so the server also demands and verifies the client’s signed X.509 certificate, establishing bidirectional cryptographic identity without shared secrets.',
  'Must internal services prove who is calling before sending any request? Use mutual TLS inside zero-trust networks so untrusted callers are rejected during the handshake itself.',
  [P('Mode', 'Standard TLS|Mutual TLS (mTLS)', 1), P('Caller cert', 'Valid client cert|Missing / untrusted', 1)],
  (g, rawMode, rawCert) => {
    const mtls = Math.round(rawMode) === 1;
    const valid = Math.round(rawCert) === 0;
    const tone = mtls ? (valid ? mint : pink) : valid ? blue : gold;

    shell(g);
    g.txt(
      mtls ? 'mTLS · both certificates verified' : 'Standard TLS · server-only verify',
      20,
      22,
      white,
      9.4,
      'left',
      235,
    );
    pill(
      g,
      276,
      13,
      124,
      17,
      mtls ? (valid ? 'Connected · mutual' : 'REJECTED · bad cert') : valid ? 'Connected · 1-way' : 'Connected · unverified!',
      tone,
      ink,
      8,
    );

    // Service A (client)
    card(g, 18, 38, 116, 76, fade(valid ? blue : pink, 0.7), '#121b30', 7);
    g.txt('Service A', 76, 49, white, 8.9, 'center', 104);
    g.txt(valid ? 'caller · trusted' : 'caller · untrusted', 76, 60, valid ? blue : pink, 7.1, 'center', 104);
    card(g, 26, 69, 100, 36, fade(valid ? mint : pink, 0.6), '#0c1322', 6);
    padlock(g, 38, 86, valid ? mint : pink, valid);
    g.txt(valid ? 'Client cert' : 'No valid cert', 49, 81, valid ? mint : pink, 7.6, 'left', 72);
    g.txt(valid ? 'CA-signed ✓' : 'missing / ✕', 49, 93, muted, 7, 'left', 72);

    // Service B (server)
    card(g, 286, 38, 116, 76, fade(mint, 0.7), '#121b30', 7);
    g.txt('Service B', 344, 49, white, 8.9, 'center', 104);
    g.txt('server · verified', 344, 60, mint, 7.1, 'center', 104);
    card(g, 294, 69, 100, 36, fade(mint, 0.6), '#0c1322', 6);
    padlock(g, 306, 86, mint, true);
    g.txt('Server cert', 317, 81, mint, 7.6, 'left', 72);
    g.txt('CA-signed ✓', 317, 93, muted, 7, 'left', 72);

    // Handshake arrows
    g.txt('1. Verify server cert ✓', 210, 48, mint, 7.3, 'center', 136);
    miniArrow(g, 282, 56, 138, 56, mint, 1.6);

    if (!mtls) {
      g.txt('2. Client cert not asked', 210, 72, gold, 7.3, 'center', 136);
      dashArrow(g, 138, 80, 282, 80, fade(muted, 0.35), 1.1);
    } else if (valid) {
      g.txt('2. Verify client cert ✓', 210, 72, mint, 7.3, 'center', 136);
      miniArrow(g, 138, 80, 282, 80, mint, 1.6);
    } else {
      g.txt('2. Client cert rejected ✕', 210, 72, pink, 7.3, 'center', 136);
      miniArrow(g, 138, 80, 224, 80, pink, 1.6);
      crossMark(g, 234, 80, 4.8, pink, 2);
      dashLine(g, 244, 80, 282, 80, fade(muted, 0.25), 1, [3, 3]);
    }

    pill(
      g,
      146,
      94,
      128,
      18,
      mtls ? (valid ? 'mTLS tunnel open' : 'TLS alert: bad_cert') : valid ? 'TLS tunnel open' : '! Any caller enters',
      mtls ? tone : fade(tone, 0.2),
      mtls ? ink : tone,
      7.7,
      mtls ? null : fade(tone, 0.55),
    );

    const note = !mtls
      ? valid
        ? 'Server verified · client cert ignored (pair with JWT or API key for caller auth)'
        : 'Warning · traffic is encrypted, yet an unverified caller still connects'
      : valid
        ? 'Zero-trust · both CA-signed certs verified before any HTTP byte flows'
        : 'Blocked at TLS handshake · no application handler runs for untrusted callers';
    card(g, 18, 122, 384, 19, fade(tone, 0.42), '#0e1526', 6);
    g.txt(note, 210, 131.5, tone, 7.3, 'center', 370);

    if (!mtls) {
      return valid
        ? 'TLS · server verified, client cert not checked'
        : 'TLS · rogue client connects (only server verified)';
    }
    return valid
      ? 'mTLS · both certs verified, encrypted tunnel open'
      : 'mTLS · missing client cert rejected at handshake';
  },
  {
    actions: [
      [(a, b) => (Math.round(a) ? 'Standard TLS' : 'Enable mTLS'), (a, b) => [1 - Math.round(a), b]],
      [(a, b) => (Math.round(b) ? 'Valid cert' : 'Untrusted cert'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'tls-handshake digital-signatures capability-based-security',
  },
);

// 9. WebRTC ICE, STUN & TURN
add(
  'WebRTC ICE, STUN & TURN|NAT traversal|peer-to-peer|relay',
  'Discover reachable peer paths with STUN and fall back to a TURN relay',
  'Compare direct WebRTC peer connections with STUN and TURN relay fallback',
  'ICE coordinates WebRTC connectivity by querying STUN servers to learn each peer’s public NAT address for direct peer-to-peer media, falling back to a TURN relay when strict firewalls block hole punching.',
  'Do both callers sit behind permissive NATs or strict corporate firewalls? Use STUN for cheap direct peer-to-peer paths and provision a TURN relay as fallback for symmetric NATs.',
  [P('NAT type', 'Open NAT|Symmetric / strict NAT', 0), P('TURN fallback', 'Disabled|Enabled', 1)],
  (g, rawNat, rawTurn) => {
    const open = Math.round(rawNat) === 0;
    const turn = Math.round(rawTurn) === 1;
    const tone = open ? mint : turn ? gold : pink;

    shell(g);
    g.txt(
      open ? 'ICE · direct P2P hole punch succeeds' : turn ? 'ICE · direct blocked, TURN relays' : 'ICE · direct blocked, no TURN',
      20,
      22,
      white,
      9.4,
      'left',
      245,
    );
    pill(
      g,
      276,
      13,
      124,
      17,
      open ? 'Direct P2P · 22 ms' : turn ? 'TURN relay · 68 ms' : 'FAILED · no path',
      tone,
      ink,
      8.1,
    );

    // Peers & NAT walls
    node(g, 18, 56, 72, 46, 'Peer A', '10.0.0.5', blue, true, true);
    g.r(96, 52, 12, 54, fade(open ? mint : pink, 0.22), 3, open ? mint : pink, 1.2);
    g.txt(open ? 'Open' : 'Strict', 102, 114, open ? mint : pink, 6.7, 'center', 34);
    g.txt('NAT', 102, 122, muted, 6.6, 'center', 28);

    node(g, 330, 56, 72, 46, 'Peer B', '192.168.1.9', lilac, true, true);
    g.r(312, 52, 12, 54, fade(open ? mint : pink, 0.22), 3, open ? mint : pink, 1.2);
    g.txt(open ? 'Open' : 'Strict', 318, 114, open ? mint : pink, 6.7, 'center', 34);
    g.txt('NAT', 318, 122, muted, 6.6, 'center', 28);

    // STUN server (top)
    node(g, 160, 34, 100, 29, 'STUN server', 'finds public IP', blue, true);
    dashArrow(g, 110, 59, 158, 48, fade(blue, 0.7), 1.1, 4.2);
    dashArrow(g, 310, 59, 262, 48, fade(blue, 0.7), 1.1, 4.2);

    // Direct P2P path (middle)
    if (open) {
      dblArrow(g, 111, 79, 309, 79, mint, 2.1, 5.2);
      pill(g, 158, 72, 104, 14, 'Direct P2P · 22 ms', mint, ink, 7.3);
    } else {
      dashLine(g, 110, 79, 160, 79, pink, 1.4, [3, 3]);
      dashLine(g, 260, 79, 310, 79, pink, 1.4, [3, 3]);
      pill(g, 162, 72, 96, 14, '✕ punch failed', fade(pink, 0.2), pink, 7.2, fade(pink, 0.55));
    }

    // TURN relay (bottom)
    const relayActive = !open && turn;
    if (turn) {
      node(
        g,
        160,
        96,
        100,
        29,
        'TURN relay',
        relayActive ? 'relaying · 68 ms' : 'standby (ready)',
        relayActive ? gold : mint,
        relayActive,
      );
      if (relayActive) {
        dblArrow(g, 110, 95, 158, 111, gold, 1.8, 4.8);
        dblArrow(g, 262, 111, 310, 95, gold, 1.8, 4.8);
      } else {
        dashLine(g, 110, 95, 158, 111, fade(muted, 0.25), 1, [3, 3]);
        dashLine(g, 262, 111, 310, 95, fade(muted, 0.25), 1, [3, 3]);
      }
    } else {
      dashRect(g, 160, 96, 100, 29, fade(pink, 0.45), '#0e1526', 7, 1.1, [3, 3]);
      g.txt('TURN relay', 210, 106, muted, 8.2, 'center', 90);
      g.txt('OFF (disabled)', 210, 118, pink, 6.9, 'center', 90);
    }

    const note = open
      ? turn
        ? 'STUN discovers public IPs → direct P2P media (TURN idle as backup)'
        : 'Direct P2P works here · warning: strict NAT peers fail without TURN'
      : turn
        ? 'Symmetric NAT rotates ports · TURN relays encrypted media cleanly'
        : 'Symmetric NAT blocks direct UDP · enable TURN fallback to connect';
    g.txt(note, 210, 139, tone, 7.5, 'center', 384);

    if (open) {
      return turn
        ? 'ICE · STUN → direct P2P 22 ms (TURN standby)'
        : 'ICE · STUN → direct P2P 22 ms (TURN disabled)';
    }
    return turn
      ? 'ICE · strict NAT blocked P2P → TURN relay 68 ms'
      : 'ICE · strict NAT blocked P2P, no TURN → failed';
  },
  {
    actions: [
      [(a, b) => (Math.round(a) ? 'Open NAT' : 'Strict NAT'), (a, b) => [1 - Math.round(a), b]],
      [(a, b) => (Math.round(b) ? 'Disable TURN' : 'Enable TURN'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'nat-port-forwarding tcp-vs-udp webrtc',
  },
);

// 10. SSH Tunneling
add(
  'SSH Tunneling|local port forward|bastion host|SSH -L',
  'Forward a local port securely through a bastion host to a private service',
  'Explain how SSH -L tunnels traffic through a bastion host into a private database',
  'SSH tunneling wraps a TCP connection inside an encrypted SSH session (such as ssh -L 8080:db:5432), letting you reach a private database through a bastion host without exposing it publicly.',
  'Do you need temporary access to a database inside a private VPC? Keep port 5432 closed to the internet and forward a local port through a hardened bastion over SSH.',
  [P('Route', 'Direct to DB :5432|SSH -L via bastion', 1), P('Firewall', 'VPC blocks :5432|Open to internet', 0)],
  (g, rawRoute, rawOpen) => {
    const tunnel = Math.round(rawRoute) === 1;
    const open = Math.round(rawOpen) === 1;

    shell(g);
    g.txt(
      tunnel ? 'SSH -L 8080:db:5432 bastion' : 'Direct · connect to db:5432',
      20,
      22,
      white,
      9.2,
      'left',
      235,
      tunnel ? 'monospace' : 'DM',
    );
    const pillText = open
      ? tunnel
        ? 'OK · :5432 still open!'
        : 'EXPOSED · risky!'
      : tunnel
        ? 'Encrypted · safe!'
        : 'BLOCKED · :5432 shut';
    const pillTone = open ? gold : tunnel ? mint : pink;
    pill(g, 276, 13, 124, 17, pillText, pillTone, ink, 8);

    // Laptop
    node(g, 18, 54, 74, 52, 'Laptop', tunnel ? 'localhost:8080' : 'psql client', blue, true, tunnel);

    // Internet
    dashRect(g, 110, 56, 62, 48, fade(muted, 0.35), '#0e1526', 8, 1.1, [3, 3]);
    g.txt('Internet', 141, 81, muted, 7.8, 'center', 54);

    // Private VPC enclosure
    dashRect(g, 198, 36, 204, 86, fade(open ? gold : blue, 0.6), fade(blue, 0.05), 8, 1.2, [4, 3]);
    g.txt('Private VPC', 208, 44, open ? gold : blue, 7.2, 'left', 90);

    // Firewall bar on VPC left edge (:22 always open, :5432 depends on firewall)
    g.r(195, 55, 6, 24, mint, 2);
    g.r(195, 83, 6, 26, open ? gold : pink, 2);
    g.txt(':22', 191, 59, mint, 6.4, 'right', 20, 'monospace');
    g.txt(':5432', 191, 87, open ? gold : pink, 6.4, 'right', 22, 'monospace');

    // Bastion & DB inside VPC
    node(g, 212, 53, 78, 30, 'Bastion :22', 'SSH jump host', tunnel ? mint : muted, tunnel);
    node(g, 314, 68, 78, 38, 'DB :5432', 'PostgreSQL', open ? gold : tunnel ? mint : pink, true);

    if (tunnel) {
      // Glowing encrypted SSH tunnel sleeve
      g.p(
        [
          [92, 67],
          [210, 67],
        ],
        fade(mint, 0.28),
        9,
      );
      miniArrow(g, 94, 67, 210, 67, mint, 1.8, 5);
      g.txt('SSH encrypted :22', 144, 46, mint, 7.2, 'center', 96);

      // Internal VPC hop Bastion -> DB
      g.p(
        [
          [291, 67],
          [302, 67],
          [302, 85],
          [312, 85],
        ],
        mint,
        1.7,
      );
      headTri(g, 312, 85, 0, mint, 4.8);
      pill(g, 210, 91, 88, 14, 'internal :5432', fade(mint, 0.16), mint, 6.9, fade(mint, 0.45));
    } else if (!open) {
      miniArrow(g, 94, 95, 192, 95, pink, 1.7, 4.8);
      crossMark(g, 198, 95, 4.8, pink, 2);
      dashLine(g, 205, 95, 312, 95, fade(muted, 0.25), 1, [3, 3]);
      g.txt('blocked by firewall', 142, 111, pink, 7, 'center', 96);
    } else {
      miniArrow(g, 94, 95, 312, 95, gold, 1.8, 5);
      g.txt('direct public :5432', 142, 111, gold, 7, 'center', 96);
    }

    // Bottom status / warning banner
    if (open) {
      pill(
        g,
        18,
        127,
        384,
        17,
        tunnel
          ? '! DB exposed publicly! Close :5432 in VPC firewall'
          : '! DB exposed publicly! Bots scan :5432 constantly',
        gold,
        ink,
        7.7,
      );
    } else if (tunnel) {
      pill(
        g,
        18,
        127,
        384,
        17,
        'localhost:8080 → encrypted SSH → Bastion → private DB :5432',
        fade(mint, 0.16),
        mint,
        7.5,
        fade(mint, 0.48),
      );
    } else {
      pill(
        g,
        18,
        127,
        384,
        17,
        'VPC blocks :5432 from internet — switch route to SSH -L',
        fade(pink, 0.16),
        pink,
        7.5,
        fade(pink, 0.48),
      );
    }

    if (open) {
      return tunnel
        ? 'SSH -L works · WARNING: close public :5432 port!'
        : 'Direct · WARNING: DB :5432 exposed to internet!';
    }
    return tunnel
      ? 'SSH -L · encrypted tunnel via bastion to DB :5432'
      : 'Direct · VPC firewall blocks :5432 from internet';
  },
  {
    actions: [
      [(a, b) => (Math.round(a) ? 'Try direct :5432' : 'Use SSH -L'), (a, b) => [1 - Math.round(a), b]],
      [(a, b) => (Math.round(b) ? 'Close :5432' : 'Expose :5432'), (a, b) => [a, 1 - Math.round(b)]],
    ],
    links: 'nat-port-forwarding mutual-tls sandboxed-execution',
  },
);
