import {
  section,
  experiment as demo,
  R,
  P,
  pct,
  seq,
  mint,
  blue,
  gold,
  banner,
  footer,
  round,
} from './lesson.js';
import { branch, journey, compare } from './models.js';
const add = section('inference', 'Local AI & Inference'),
  option = branch(add),
  path = journey(add);

path(
  'llama.cpp',
  'Run a language model from a local model file',
  'llama.cpp runs language model inference across multiple hardware backends.',
  'Trace a compatible GGUF model from loading to a first token.',
  'Backend|CPU|GPU layers',
  'Read GGUF|Allocate CPU tensors|Evaluate prompt|Sample token',
  'Read GGUF|Place supported layers|Evaluate prompt|Sample token',
  'Does the model fit on the selected devices?',
);
path(
  'whisper.cpp',
  'Transcribe a recording locally using Whisper in C++',
  'whisper.cpp provides portable inference for Whisper speech models.',
  'Use a local sample clip and expose an explicit path for missing weights.',
  'Weights|Installed|Absent',
  'Decode audio|Load weights|Run Whisper|Show transcript',
  'Decode audio|Look for weights|Stop locally|Explain missing model',
  'Does the recording remain local?',
);
path(
  'transcribe.cpp',
  'Try one local speech interface with different transcription models',
  'Transcribe.cpp runs compatible speech recognition models locally to turn recorded audio into text without sending it to a speech service.',
  'Trace the selected model through a common illustrative transcription pipeline.',
  'Model|Whisper|Parakeet',
  'Open audio|Load Whisper GGUF|Decode|Review words',
  'Open audio|Load Parakeet GGUF|Decode|Review words',
  'Is the model format checked before decoding?',
);
add(
  'GGML',
  'Work out the storage size of a tensor in a local model',
  'GGML is a library for running machine learning calculations. It organizes arrays of model values and the operations that process them.',
  'Size a dense two-dimensional float32 tensor before allocation.',
  compare(
    'Float32 tensor',
    [R('Rows', 1, 32, 16), R('Columns', 1, 32, 8)],
    (a, b) => [
      [
        ['One row', 4 * b],
        ['Tensor', 4 * a * b],
      ],
      a * b + ' elements',
      ' B',
    ],
    'Is element count multiplied by the bytes per element?',
  ),
);
path(
  'GGUF',
  'Inspect what a portable AI model file contains',
  'GGUF is a file format that packages a model’s numerical weights and descriptive settings so compatible software can load the model locally.',
  'Check architecture and tensor compatibility before loading the model.',
  'Architecture|Supported|Unknown',
  'Read header|Inspect metadata|Map tensors|Ready to evaluate',
  'Read header|Inspect metadata|Unknown architecture|Report incompatibility',
  'Can unsupported metadata prevent tensor allocation?',
);
path(
  'MLX',
  'See when a lazy Apple silicon array operation actually runs',
  'MLX is an array framework for machine learning on Apple silicon. It can defer calculations until the program actually needs their results.',
  'Build an array expression and observe the point where an evaluation request is made.',
  'Use result|Now|Later',
  'Create arrays|Form expression|Request evaluation|Read value',
  'Create arrays|Form expression|Retain graph|Evaluation pending',
  'Can expressions be composed before evaluation?',
);
option(
  'ONNX Runtime',
  'Route an exported AI graph to an available execution provider',
  'ONNX Runtime runs trained machine learning models and assigns supported operations to available hardware such as a CPU or graphics processor.',
  'Allow a CPU fallback for operations unsupported by a preferred provider.',
  'Preferred provider|Available|Absent',
  'Operator|Supported|Unsupported',
  'Eligible for provider|CPU fallback|CPU only|Check CPU support',
  'Are unsupported operators checked on the fallback?',
);
path(
  'Core ML Tools',
  'Convert a trained model for use in an Apple app',
  'Core ML Tools converts and optimizes trained models for Apple devices so an app can load them with Core ML.',
  'Compare conversion success with a conversion blocked by an unsupported operation.',
  'Graph|Compatible|Unsupported op',
  'Inspect inputs|Convert|Compare predictions|Package model',
  'Inspect inputs|Conversion blocked|Revise operator|Retry conversion',
  'Is output parity checked before deployment?',
);
path(
  'TensorRT',
  'Optimize an inference engine for a target NVIDIA GPU',
  'TensorRT optimizes a trained model for an NVIDIA processor and builds a runtime engine to produce predictions efficiently.',
  'Compare fixed input shapes with a bounded dynamic shape profile.',
  'Input|Fixed|Dynamic',
  'Import graph|Specify shape|Build engine|Validate output',
  'Import graph|Set min, opt, max|Build engine|Test profile bounds',
  'Do deployed input shapes fit the engine?',
);
function grid(label) {
  return demo(
    [R('Work items', 1, 96, 55), R('Group width', 4, 16, 8, '', 4)],
    'How many unused lanes are in the final group?',
    'Drag across the grid to change the workload.',
    (g, n, b) => {
      const count = Math.ceil(n / b);
      banner(g, label, count + ' groups');
      seq(count * b, (i) =>
        g.r(
          37 + (i % 16) * 22,
          40 + Math.floor(i / 16) * 16,
          17,
          11,
          i >= n ? '#41496a' : Math.floor(i / b) % 2 ? mint : blue,
          3,
        ),
      );
      const out = count * b - n + ' extra lanes · ' + b + ' per group';
      footer(g, out);
      return n + ' items · ' + out + '.';
    },
    (x) => [(96 * (x - 30)) / 360],
  );
}
add(
  'CUDA',
  'Split a compute job into blocks of NVIDIA GPU threads',
  'CUDA lets programs divide large calculations into many parallel tasks that run on an NVIDIA graphics processor.',
  'Round a one-dimensional launch up to whole blocks and bound each index.',
  grid('CUDA blocks'),
);
add(
  'Vulkan Compute',
  'Dispatch parallel workgroups without drawing a frame',
  'Vulkan compute runs groups of small programs in parallel on the GPU to process data such as pixels or arrays.',
  'Choose a local size and calculate workgroup count for a one-dimensional buffer.',
  grid('Shader workgroups'),
);
option(
  'Hardware-Aware Inference',
  'Select a model configuration that fits this machine',
  'Hardware-aware inference adapts model placement and precision to device limits.',
  'Check operation support and memory fit before choosing a device.',
  'Accelerator|Supported|Unsupported',
  'Fits|Yes|No',
  'Profile on accelerator|Reduce or split|Use CPU path|Try smaller model',
  'Are support and capacity checked separately?',
);
add(
  'Mixed Precision Inference',
  'Use higher precision only for sensitive layers',
  'Mixed-precision inference uses fewer bits for some calculations and more for sensitive ones, balancing memory use, speed and accuracy.',
  'Blend 16-bit and 32-bit storage across the chosen share of weights.',
  compare(
    'Ideal storage',
    [R('Million weights', 1, 100, 50), pct('FP32 share', 20)],
    (n, p) => [
      [
        ['All FP32', 4 * n],
        ['Mixed', n * (2 + (2 * p) / 100)],
      ],
      round(16 + (16 * p) / 100) + ' bits on average',
      ' MB',
    ],
    'Are sensitive operations kept at the requested precision?',
  ),
);
add(
  'FP16 / BF16 / INT8 / INT4',
  'Compare model size at four common number formats',
  'These are compact ways to store a model’s numbers. FP16 and BF16 trade precision for range differently, while INT8 and INT4 use fewer bits to reduce memory use.',
  'Compare ideal packed payloads for one or more identical weight sets, excluding scale metadata.',
  compare(
    'Numeric formats',
    [R('Million weights', 1, 50, 16), R('Copies', 1, 4, 1)],
    (a, b) => [
      [
        ['FP16', a * b * 2],
        ['BF16', a * b * 2],
        ['INT8', a * b],
        ['INT4', (a * b) / 2],
      ],
      a * b + ' million values',
      ' MB',
    ],
    'Do both 16-bit formats occupy equal space?',
  ),
);
add(
  'Post-Training Quantization',
  'Round trained weights to a small set of levels and see the error',
  'Post-training quantization converts an already trained model to a lower precision representation.',
  'Quantize a normalized value to the nearest evenly spaced level and measure absolute error.',
  demo(
    [pct('Value', 45), R('Bits', 1, 5, 3)],
    'Does a representable value have zero error?',
    'Drag horizontally to move the gold value between available levels.',
    (g, x, b) => {
      const steps = 2 ** b - 1,
        y = (Math.round((x * steps) / 100) * 100) / steps;
      banner(g, 'Uniform levels', steps + 1 + ' levels');
      seq(steps + 1, (i) => g.r(29 + (360 * i) / steps, 72, 2, 52, blue, 1));
      g.d(30 + x * 3.6, 66, 7, gold);
      g.d(30 + y * 3.6, 128, 7, mint);
      const result = x + '% → ' + round(y) + '% · error ' + round(Math.abs(y - x)) + ' points';
      footer(g, result);
      return result + '.';
    },
    (x) => [(x - 30) / 3.6],
  ),
);
add(
  'Knowledge Distillation',
  'Teach a smaller model to imitate a larger model',
  'Distillation trains a student against predictions or representations of a teacher.',
  'Compare the two models on a binary class probability and track the absolute gap.',
  compare(
    'Class probability',
    [pct('Teacher', 85), pct('Student', 55)],
    (a, b) => [
      [
        ['Teacher', a],
        ['Student', b],
      ],
      Math.abs(a - b) + ' point gap',
      '%',
    ],
    'Does matching the teacher imply matching ground truth?',
  ),
);
add(
  'LoRA / QLoRA',
  'Tune a small adapter while the base weights stay frozen',
  'LoRA adapts a model by training small sets of additional weights while keeping the original weights fixed. QLoRA stores the original model at lower precision to save memory.',
  'Compare a 512 square weight matrix and two 16-bit adapter factors with ideal packed storage.',
  compare(
    'Frozen 512 × 512',
    [R('Rank', 1, 64, 16), P('Base', 'LoRA 16-bit|QLoRA 4-bit')],
    (r, q) => [
      [
        ['Base', q ? 128 : 512],
        ['Adapters', 2 * r],
      ],
      1024 * r + ' trainable parameters',
      ' KiB',
    ],
    'Does changing base precision leave the adapter count unchanged?',
  ),
);
add(
  'CPU Offloading',
  'Move some model weights out of graphics memory',
  'CPU offloading moves some work or model data away from the graphics processor to free graphics memory, often at a cost in speed.',
  'Split equal-sized layers across host and device before budgeting transfer cost.',
  compare(
    'Weight placement',
    [R('Total', 1, 32, 12, 'GB'), pct('CPU share', 25)],
    (n, p) => [
      [
        ['Host', (n * p) / 100],
        ['Device', n * (1 - p / 100)],
      ],
      n + ' GB combined',
      ' GB',
    ],
    'Does moving layers keep total weight storage constant?',
  ),
);
add(
  'Unified Memory',
  'Budget one memory pool shared by the CPU and graphics chip',
  'Unified memory permits processors to share data within a common pool.',
  'Count shared storage only once while adding independent allocations.',
  compare(
    'Shared allocation',
    [R('Shared', 1, 20, 8, 'GB'), R('Private', 1, 20, 4, 'GB')],
    (s, p) => [
      [
        ['Separate', 2 * s + p],
        ['Unified', s + p],
      ],
      s + ' GB duplicate avoided',
      ' GB',
    ],
    'Are private allocations still counted?',
  ),
);
path(
  'Lazy Model Loading',
  'Wait to load model weights until someone needs them',
  'Lazy loading defers allocation and startup cost to first use.',
  'Compare startup behavior when the feature is requested or unused.',
  'Feature|Requested|Unused',
  'Start app|Receive request|Load weights|Predict',
  'Start app|No request|Keep unloaded|No allocation',
  'Can the unused feature avoid a model load?',
  'lazy-evaluation',
);
option(
  'Model Eviction',
  'Free memory by unloading idle models',
  'Eviction reclaims model storage under a policy that protects active work.',
  'Unload idle weights only when memory is constrained.',
  'Model|Idle|Busy',
  'Pressure|High|Low',
  'Evict|Keep warm|Protect active run|Continue work',
  'Can a running model be removed mid-request?',
);
option(
  'Local-First Architecture',
  'Keep AI work on the device whenever possible',
  'Local-first design prioritizes local capability and makes optional remote dependencies explicit.',
  'Use a local model when available and request consent before any optional remote path.',
  'Local model|Ready|Missing',
  'Cloud consent|No|Yes',
  'Run offline|Prefer local|Offer install|Offer remote option',
  'Can the local feature operate without a network?',
);
