// Measures the bytes each public method allocates per call once optimized by V8.
// Run `npm run build` first, then `npm run check:alloc`.
import * as mathue from '../dist/mathue.js';
import {createMethodCases} from '../test/methodCases.mjs';

// Existing violations. Remove an entry when it is fixed. Never add one to make a new method pass.
const KNOWN_ALLOCATING = new Set([
  'Quaternion.add',
  'Quaternion.conjugate',
  'Quaternion.divide',
  'Quaternion.divideScalar',
  'Quaternion.invert',
  'Quaternion.multiply',
  'Quaternion.multiplyScalar',
  'Quaternion.rotateX',
  'Quaternion.rotateY',
  'Quaternion.rotateZ',
  'Quaternion.setAxisAndAngle',
  'Quaternion.subtract',
]);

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
const known = [];
const fixed = [];
for (const {name: typeName, create, methods} of createMethodCases(mathue)) {
  for (const [name, {kind, args}] of Object.entries(methods)) {
    if (kind === 'creates') {
      continue;
    }
    const fullName = `${typeName}.${name}`;
    const bytes = await measure(create, name, args);
    const line = `${fullName}: ${bytes.toFixed(0)} bytes/call`;
    if (bytes > MAX_BYTES_PER_CALL) {
      (KNOWN_ALLOCATING.has(fullName) ? known : failed).push(line);
    } else if (KNOWN_ALLOCATING.has(fullName)) {
      fixed.push(fullName);
    }
  }
}

console.log(`Known allocating methods: ${known.length}`);
if (fixed.length > 0) {
  console.log(`No longer allocating, remove from KNOWN_ALLOCATING:\n  ${fixed.join('\n  ')}`);
}
if (failed.length > 0) {
  console.error(`Allocating methods:\n  ${failed.join('\n  ')}`);
  process.exitCode = 1;
}
