import {
  section,
  experiment as demo,
  R,
  pct,
  ms,
  seq,
  clamp,
  white,
  mint,
  blue,
  lilac,
  gold,
  banner,
  footer,
  round,
} from './lesson.js';
import { journey, compare } from './models.js';
const add = section('inference', 'Low Latency & Performance'),
  path = journey(add);

function clock(label, names, a, b, mark, check) {
  const fields = [ms(a, 120, 500), ms(b, 200, 500)];
  return demo(
    fields,
    check,
    'Drag the first segment to shift its boundary. The flag marks the measured event.',
    (g, x, y) => {
      const rows = names.split('|');
      const values = [x, y, 100],
        total = x + y + 100;
      const elapsed = values.slice(0, mark).reduce((s, v) => s + v, 0);
      banner(g, label, elapsed + ' ms');
      let left = 26;
      values.forEach((v, i) => {
        const w = (368 * v) / total,
          c = [blue, lilac, gold][i];
        if (w) g.r(left, 58, w, 35, c, 4);
        g.txt(rows[i], 82 + i * 127, 119, c, 13, 'center', 118);
        g.txt(v + ' ms', 82 + i * 127, 139, white, 14);
        left += w;
      });
      const X = 26 + (elapsed / total) * 368;
      g.r(X - 1, 39, 2, 62, mint);
      g.d(X, 40, 5, mint);
      footer(g, 'Total · ' + total + ' ms');
      return label + ' · ' + elapsed + ' ms out of ' + total + ' ms.';
    },
    (x, y, a, b) => [((b + 100) * clamp(x - 26, 0, 367)) / Math.max(1, 394 - x)],
  );
}
add(
  'Time to First Token (TTFT)',
  'Measure the wait before the first word starts appearing',
  'Time to first token measures the wait from submitting a request to receiving the first fragment of an answer.',
  'Include queueing and first-token processing, excluding the rest of the stream.',
  clock(
    'First token',
    'Queue|First token|Rest',
    'Queue',
    'First token work',
    2,
    'Does the timer stop before the remaining tokens?',
  ),
  'streaming-response',
);
add(
  'Time to First Action',
  'Measure how soon the agent starts doing something',
  'Time to first action measures the delay between a request and the first operation the agent starts. It shows how long the user waits for work to begin.',
  'Count observation and planning before dispatch, leaving completion time separate.',
  clock(
    'First dispatch',
    'Observe|Plan|Execute',
    'Observation',
    'Planning',
    2,
    'Is dispatch distinct from the action finishing?',
  ),
);
add(
  'Speech-to-Action Latency',
  'Measure the pause between finishing a sentence and seeing a response',
  'Speech-to-action delay depends on the chosen speech and action endpoints.',
  'Measure from last speech through endpointing, decision and a 100 ms visible effect.',
  clock(
    'Speech to effect',
    'Silence|Decide|Effect',
    'Endpoint wait',
    'Decision',
    3,
    'Is silence detection included in the delay?',
  ),
);
add(
  'End-to-End Latency',
  'Measure the full wait until the result is visible',
  'End-to-end latency covers every stage from submission to observed completion.',
  'Trace a serial request through network, service and a 100 ms render.',
  clock(
    'Complete response',
    'Network|Service|Render',
    'Network',
    'Service',
    3,
    'Does the total include rendering?',
  ),
  'trace-waterfall timeout-budget',
);
add(
  'P50 / P95 / P99 Latency',
  'Spot slow requests hidden by the typical response time',
  'A latency percentile is an ordered duration at a specified cumulative share.',
  'Use nearest ranks on 100 requests with a 100 ms baseline and a slower tail.',
  compare(
    '100 requests',
    [R('Slow requests', 0, 25, 4), R('Slow duration', 150, 1200, 800, 'ms', 50)],
    (n, v) => [[50, 95, 99].map((p) => ['P' + p, p > 100 - n ? v : 100]), n + ' slow requests', ' ms'],
    'When does P99 change before P95?',
  ),
  'tail-latency',
);
add(
  'Streaming Inference',
  'See results token by token before the entire answer is ready',
  'Streaming exposes intermediate outputs during generation.',
  'Compare first visibility with waiting for the full response.',
  compare(
    'Token stream',
    [R('Tokens', 2, 40, 10), R('Per token', 5, 100, 30, 'ms', 5)],
    (n, t) => [
      [
        ['Streaming', t],
        ['Buffered', n * t],
      ],
      (n - 1) * t + ' ms earlier',
      ' ms',
    ],
    'Does streaming improve initial visibility without changing total generation?',
  ),
  'streaming-response',
);
add(
  'Speculative Decoding',
  'Test how many draft tokens a larger model can reuse',
  'Speculative decoding lets a fast model draft several tokens. A larger model checks them together and keeps the valid beginning to speed up generation.',
  'Count draft tokens retained up to the first disagreement.',
  compare(
    'Draft verification',
    [R('Draft length', 1, 16, 8), R('Matching prefix', 0, 16, 5)],
    (n, k) => [
      [
        ['Draft', n],
        ['Accepted', Math.min(n, k)],
        ['Discarded', Math.max(0, n - k)],
      ],
      'First mismatch ends reuse',
    ],
    'Can rejected suffix tokens be counted as accepted?',
  ),
);
add(
  'Speculative Prefetching',
  'Start loading a likely next screen before a click',
  'Prefetching shifts some retrieval work before demand but can waste bandwidth.',
  'Compare lead time with load duration for a correctly predicted screen.',
  compare(
    'Correct prediction',
    [ms('Head start', 130), ms('Load', 350)],
    (a, b) => [
      [
        ['Cold', b],
        ['Remaining', Math.max(0, b - a)],
      ],
      Math.min(a, b) + ' ms hidden',
      ' ms',
    ],
    'Can prefetch hide more time than the original load?',
  ),
);
function overlap(t, a, b) {
  return compare(
    t,
    [ms(a, 100), ms(b, 180)],
    (x, y) => [
      [
        ['Sequential', x + y],
        ['Overlap', Math.max(x, y)],
      ],
      Math.min(x, y) + ' ms hidden',
      ' ms',
    ],
    'Which stage determines the overlapped completion time?',
  );
}
add(
  'Concurrent Screen Perception',
  'Read text and locate icons at the same time',
  'Independent recognition stages can run concurrently on a shared frame.',
  'Join OCR and icon detection after both complete.',
  overlap('One screenshot', 'Read text', 'Find icons'),
);
add(
  'Model Prewarming',
  'Load a model before the first request arrives',
  'Model prewarming loads a model and runs initial setup before a request arrives so the first real response can start sooner.',
  'Compare startup and first inference with weights already resident.',
  compare(
    'First response',
    [ms('Startup', 350), ms('Inference', 90)],
    (a, b) => [
      [
        ['Cold', a + b],
        ['Warm', b],
      ],
      a + ' ms shifted earlier',
      ' ms',
    ],
    'Does prewarming remove only startup cost?',
  ),
  'cold-start',
);
add(
  'Persistent WebSocket Connections',
  'Avoid reconnecting for every message',
  'An open WebSocket can carry multiple messages after one handshake.',
  'Count connection setup time for sequential messages with one handshake versus many.',
  compare(
    'Setup overhead',
    [R('Messages', 1, 20, 6), ms('Handshake', 80)],
    (n, t) => [
      [
        ['Reconnect', n * t],
        ['Reuse', t],
      ],
      n - 1 + ' handshakes saved',
      ' ms',
    ],
    'Is there a gain on a single message?',
  ),
);
path(
  'WebRTC',
  'Stream live audio between browsers with low delay',
  'WebRTC establishes real-time media or data channels between endpoints.',
  'Trace connection negotiation and a selected transport route.',
  'Connectivity|Direct|Relay',
  'Exchange descriptions|Check candidate pairs|Direct route|Receive media',
  'Exchange descriptions|Check candidate pairs|TURN relay|Receive media',
  'Can a relay carry media when direct checks fail?',
);
add(
  'Bidirectional Streaming',
  'Send and receive data at the same time',
  'A duplex stream permits simultaneous progress in both directions.',
  'Compare independent upload and download with a serialized exchange.',
  overlap('Two directions', 'Upload', 'Download'),
);
function bandwidth(label, field, factor, check) {
  return compare(
    label,
    [R('Source rate', 1, 60, 30, 'fps'), field],
    (n, v) => {
      const out = factor(n, v);
      return [
        [
          ['Original', n],
          ['Delivered', out],
        ],
        round(0.4 * out) + ' Mbit/s at 50 kB per frame',
        ' fps',
      ];
    },
    check,
  );
}
add(
  'Continuous Video Streaming',
  'Estimate the bandwidth needed for a live screen feed',
  'A continuous stream sends frames throughout an interval.',
  'Use a fixed 50 kB payload and estimate the delivered rate after frame loss.',
  bandwidth(
    'Video delivery',
    pct('Loss', 5),
    (n, v) => n * (1 - v / 100),
    'How many frames arrive when no packets are lost?',
  ),
);
add(
  'Adaptive Frame Rate',
  'Reduce how often the screen updates on a slow connection',
  'Adaptive frame pacing limits output to the available transport budget.',
  'Cap whole frames to fit a link carrying 0.4 Mbit per frame.',
  bandwidth(
    'Bandwidth cap',
    R('Budget', 1, 30, 6, 'Mbit/s'),
    (n, v) => Math.min(n, Math.floor(v / 0.4)),
    'Can the delivered rate exceed the source?',
  ),
);
add(
  'Frame Skipping',
  'Process every few frames to cut the work',
  'Frame skipping samples a stream at a coarser fixed interval.',
  'Keep one frame from each group and show the average delivered rate.',
  bandwidth(
    'Subsampling',
    R('Every N frames', 1, 10, 3),
    (n, v) => n / v,
    'What motion detail might disappear at the new interval?',
  ),
);
function dirty(kind) {
  return demo(
    [pct('Width', 30), pct('Height', 45)],
    'How much of the frame is reusable?',
    'Drag to resize the changed area inside the frame.',
    (g, w, h) => {
      const portion = (w * h) / 100;
      banner(g, ['Invalid region', 'Update tiles', 'Difference payload'][kind], round(portion) + '% changed');
      g.r(42, 39, 336, 108, '#253554', 6);
      if (kind === 1)
        seq(12, (i) =>
          seq(6, (j) =>
            g.r(43 + i * 28, 40 + j * 18, 26, 16, i * 100 < 12 * w && j * 100 < 6 * h ? blue : '#415177', 3),
          ),
        );
      else g.r(42, 39, 3.36 * w, 1.08 * h, kind ? lilac : mint, 5);
      const out = [
        round(portion * 100) + ' px² of 10,000',
        Math.ceil((12 * w) / 100) * Math.ceil((6 * h) / 100) + ' of 72 tiles sent',
        round(portion * 10) + ' kB of 1,000 kB',
      ][kind];
      footer(g, out);
      return out + ' for ' + w + '% width and ' + h + '% height.';
    },
    (x, y) => [(x - 42) / 3.36, (y - 39) / 1.08],
    [
      ['Small edit', [10, 10]],
      ['Full frame', [100, 100]],
    ],
  );
}
add(
  'Dirty Rectangle Tracking',
  'Redraw only the part of the screen that changed',
  'Dirty rectangle tracking records where an image has changed so a renderer can repaint just that part of the screen.',
  'Calculate the area of one changed rectangle on a 100 by 100 logical surface.',
  dirty(0),
);
add(
  'Incremental Screen Updates',
  'Send only changed tiles instead of a whole screenshot',
  'Incremental updates reuse a base frame and transfer affected tiles.',
  'Count every tile touched by a change aligned to the top left.',
  dirty(1),
);
add(
  'Delta Encoding',
  'Store the differences between two versions',
  'Delta encoding stores or sends only the differences from an earlier version so a receiver can reconstruct the new state with less data.',
  'Estimate the raw changed payload at uniform density without metadata.',
  dirty(2),
  'state-delta',
);
function memory(label, field, calc, check) {
  return compare(
    label,
    [R('Block size', 1, 100, 32, 'MB'), field],
    (n, b) => {
      const [v, w, tag] = calc(n, b);
      return [
        [
          ['Baseline', v],
          ['Adjusted', w],
        ],
        tag,
        ' MB',
      ];
    },
    check,
  );
}
add(
  'Zero-Copy Buffers',
  'Pass data along without duplicating it at each step',
  'A zero-copy buffer lets another processing step read existing data directly, avoiding the time and memory needed to duplicate it.',
  'Count payload bytes copied at each handoff excluding the initial allocation.',
  memory(
    'Copy traffic',
    R('Handoffs', 1, 8, 3),
    (n, b) => [n * b, 0, b + ' shared handoffs'],
    'Can ownership change without copying bytes?',
  ),
);
add(
  'Shared Memory',
  'Let several processes read one copy of the same data',
  'Shared memory exposes the same backing storage to multiple participants.',
  'Compare private copies with one shared block and separate synchronization.',
  memory(
    'Resident blocks',
    R('Readers', 1, 8, 4),
    (n, b) => [n * b, n, (b - 1) * n + ' MB saved'],
    'Do additional readers allocate full copies?',
  ),
);
add(
  'Memory-Mapped Model Weights',
  'Load only the parts of a model file that are touched',
  'Memory mapping lets the operating system page file-backed regions on demand.',
  'Estimate an ideal working set from the share of pages touched.',
  memory(
    'Paged weights',
    pct('Touched', 30),
    (n, b) => [n, (n * b) / 100, b + '% pages used'],
    'Does mapping the whole file imply reading all pages?',
  ),
);
add(
  'KV Cache',
  'Reuse attention keys and values for earlier tokens',
  'A key-value cache stores per-layer representations of prior context during decoding.',
  'Estimate cache storage at 2 bytes per scalar for keys and values.',
  compare(
    '128 values per K or V',
    [R('Tokens', 128, 4096, 1024, '', 128), R('Layers', 1, 48, 24)],
    (n, b) => [
      [
        ['One layer', n / 2048],
        ['All layers', (n * b) / 2048],
      ],
      b + ' layers · 128 scalars each',
      ' MiB',
    ],
    'Does storage grow linearly with context length?',
  ),
);
function cache(label, exact) {
  return compare(
    label,
    [R('Prompt tokens', 100, 2000, 800, '', 100), pct(exact ? 'Cache hit rate' : 'Matching prefix', 75)],
    (a, b) => [
      [
        ['Original', a],
        ['Fresh work', a * (1 - b / 100)],
      ],
      round((a * b) / 100) + (exact ? ' tokens saved on average' : ' prefix tokens reused'),
    ],
    'Does zero reuse leave the original work intact?',
  );
}
add(
  'Prefix Caching',
  'Reuse the identical beginning of several requests',
  'Prefix caching reuses a model’s work on the identical beginning of several requests so it only needs to process the new part.',
  'Compute fresh tokens after a shared initial segment.',
  cache('Shared beginning', false),
);
add(
  'Prompt Caching',
  'Avoid processing repeated prompts from scratch',
  'Prompt caching can reuse processing for repeated eligible input.',
  'Estimate average input work under an all-or-nothing cache hit assumption.',
  cache('Repeated requests', true),
);
add(
  'Dynamic Batching',
  'Combine nearby requests into one model run',
  'A dynamic batch collects arrivals until a size or time limit is reached.',
  'Count fixed-interval arrivals including the first at zero and cap the batch at eight.',
  compare(
    'Batch of eight',
    [ms('Wait', 60, 200), R('Arrival interval', 5, 50, 15, 'ms', 5)],
    (a, b) => {
      const n = 1 + Math.floor(a / b);
      return [
        [
          ['Arrivals', n],
          ['Batched', Math.min(8, n)],
        ],
        Math.max(0, n - 8) + ' queued',
      ];
    },
    'Which limit closes the batch first?',
  ),
  'request-batching',
);
add(
  'Request Coalescing',
  'Share one in-flight result across duplicate requests',
  'Coalescing joins identical simultaneous requests behind one operation per key.',
  'Count one call for each distinct active key.',
  compare(
    'In-flight work',
    [R('Requests', 1, 40, 18), R('Key limit', 1, 10, 3)],
    (n, k) => [
      [
        ['Incoming', n],
        ['Calls', Math.min(n, k)],
      ],
      Math.max(0, n - k) + ' duplicates joined',
    ],
    'Do distinct keys remain separate?',
  ),
);
function accel(label, device) {
  return compare(
    label,
    [ms('CPU work', 280), ms('Setup', 60)],
    (n, b) => [
      [
        ['CPU', n],
        [device, n / 4 + b],
      ],
      n / 4 + b < n ? '4× compute offsets setup' : 'Setup erases the gain',
      ' ms',
    ],
    'At what workload does the example device break even?',
  );
}
add(
  'GPU Acceleration',
  'See when sending parallel work to a graphics chip saves time',
  'GPU acceleration divides a large calculation into many parallel operations. For suitable tasks the time saved exceeds the cost of transferring the data.',
  'Compare a sample fourfold compute speedup with setup included.',
  accel('Parallel dispatch', 'GPU'),
  'gpu-particles',
);
add(
  'Neural Engine Acceleration',
  'Estimate when specialized neural hardware helps',
  'Neural accelerators can speed up supported model operations.',
  'Include dispatch cost in a hypothetical fourfold acceleration of supported operations.',
  accel('Supported graph', 'Neural engine'),
);
add(
  'Model Quantization',
  'Use fewer bits to store neural network weights',
  'Model quantization stores weights or activations with fewer bits. It reduces memory use and can introduce small numerical errors.',
  'Estimate ideal weight storage against a 32-bit baseline before packing overhead.',
  memory(
    'Weights',
    R('Bits', 4, 16, 8, 'bits', 4),
    (n, b) => [n, (n * b) / 32, round(32 / b) + '× smaller payload'],
    'Are accuracy and runtime still measured separately?',
  ),
);
