import {readFileSync} from 'node:fs';
import {describe, it, expect} from 'vitest';
import * as mathue from '../src/index';
import {createMethodCases, listPublicMethods} from './methodCases.mjs';

// Design rules from README.md, checked for every public method.

// Existing violations. Remove an entry when it is fixed: the test then fails until you do.
// Never add one to make a new method pass.
const KNOWN_NOT_CHAINABLE = [
  'Matrix3.copy',
  'Matrix4.copy',
  'Quaternion.setIdentity',
  'Quaternion.setAxisAndAngle',
  'Vector4.set',
  'Vector4.copy',
];
const KNOWN_ARGUMENT_MUTATION = [
  'Quaternion.setAxisAndAngle',
];

const snapshot = (value: unknown) => JSON.stringify(value, (_key, v) =>
  v instanceof Float32Array ? [...v] : v
);

for (const {name: typeName, type, create, methods} of createMethodCases(mathue)) {
  describe(`contract of ${typeName}`, () => {
    it('has a case for every public method', () => {
      expect(Object.keys(methods).sort()).toEqual(listPublicMethods(type).sort());
    });

    for (const [name, {kind, args, out}] of Object.entries<any>(methods)) {
      const fullName = `${typeName}.${name}`;

      if (kind === 'mutates') {
        const test = KNOWN_NOT_CHAINABLE.includes(fullName) ? it.fails : it;
        test(`${name}() returns this`, () => {
          const self = create() as any;
          expect(self[name](...args())).toBe(self);
        });
      } else {
        it(`${name}() does not change the instance`, () => {
          const self = create() as any;
          const before = snapshot(self);
          self[name](...args());
          expect(snapshot(self)).toBe(before);
        });
      }

      const test = KNOWN_ARGUMENT_MUTATION.includes(fullName) ? it.fails : it;
      test(`${name}() does not change its inputs`, () => {
        const values = args();
        const inputs = () => snapshot(values.filter((_: unknown, index: number) => index !== out));
        const before = inputs();
        (create() as any)[name](...values);
        expect(inputs()).toBe(before);
      });
    }
  });
}

describe('contract of package', () => {
  it('is standalone', () => {
    const json = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    expect(json.dependencies ?? {}).toEqual({});
    expect(json.peerDependencies ?? {}).toEqual({});
  });
});
