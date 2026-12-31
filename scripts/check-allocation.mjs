// Measures the bytes each public method allocates per call once optimized by V8.
// Run `npm run build` first, then `npm run check:alloc`.
import * as mathue from '../dist/mathue.js';
import {createMethodCases} from '../test/methodCases.mjs';

const CALLS = 2000;
const WARMUP_ROUNDS = 30;
const MEASURE_ROUNDS = 5;
const MAX_ATTEMPTS = 6;
const MAX_BYTES_PER_CALL = 1;

if (typeof gc !== 'function') {
  throw new Error('Run with node --expose-gc');
}

async function measure(create, name, createArgs) {
  const self = create();
  const args = createArgs();
  // a dedicated function per method keeps the call site monomorphic
  const names = args.map((_, index) => `a${index}`);
  const run = new Function('self', 'n', ...names, `for (let i = 0; i < n; i++) self.${name}(${names});`);
  let bytes = Infinity;
  // V8 optimizes in the background at its own pace, so retry before calling it an allocation
  for (let attempt = 1; attempt <= MAX_ATTEMPTS && bytes > MAX_BYTES_PER_CALL * CALLS; attempt++) {
    for (let i = 0; i < WARMUP_ROUNDS; i++) {
      run(self, CALLS, ...args);
    }
    await new Promise((resolve) => setTimeout(resolve, 5 * attempt));
    run(self, CALLS, ...args);

    for (let i = 0; i < MEASURE_ROUNDS; i++) {
      gc();
      const before = process.memoryUsage().heapUsed;
      run(self, CALLS, ...args);
      bytes = Math.min(bytes, process.memoryUsage().heapUsed - before);
    }
  }
  return bytes / CALLS;
}

const failed = [];
let measured = 0;
for (const {name: typeName, create, methods} of createMethodCases(mathue)) {
  for (const [name, {kind, args}] of Object.entries(methods)) {
    if (kind === 'creates') {
      continue;
    }
    const bytes = await measure(create, name, args);
    measured++;
    if (bytes > MAX_BYTES_PER_CALL) {
      failed.push(`${typeName}.${name}: ${bytes.toFixed(0)} bytes/call`);
    }
  }
}

if (failed.length > 0) {
  console.error(`Allocating methods:\n  ${failed.join('\n  ')}`);
  process.exitCode = 1;
} else {
  console.log(`No allocations in ${measured} methods`);
}
