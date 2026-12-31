import {readFileSync} from 'node:fs';
import {describe, it, expect} from 'vitest';
import * as mathue from '../src/index';
import {createMethodCases, listPublicMethods} from './methodCases.mjs';

// Design rules from README.md, checked for every public method.

const snapshot = (value: unknown) => JSON.stringify(value, (_key, v) =>
  v instanceof Float32Array ? [...v] : v
);

for (const {name: typeName, type, create, methods} of createMethodCases(mathue)) {
  describe(`contract of ${typeName}`, () => {
    it('has a case for every public method', () => {
      expect(Object.keys(methods).sort()).toEqual(listPublicMethods(type).sort());
    });

    for (const [name, {kind, args, outs = []}] of Object.entries<any>(methods)) {
      if (kind === 'mutates') {
        it(`${name}() returns this`, () => {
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

      it(`${name}() does not change its inputs`, () => {
        const values = args();
        const inputs = () => snapshot(values.filter((_: unknown, index: number) => !outs.includes(index)));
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
