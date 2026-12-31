import {describe, it, expect} from 'vitest';
import {Quaternion} from '../src/Quaternion';
import { Vector3 } from '../src/Vector3';

const PRECISION = 8;

describe('Quaternion', () => {
  it('gets a', () => {
    const q = Quaternion.identity();
    expect(q.a).toBe(1);
  });

  it('gets b', () => {
    const q = Quaternion.identity();
    expect(q.b).toBe(0);
  });

  it('gets c', () => {
    const q = Quaternion.identity();
    expect(q.c).toBe(0);
  });

  it('gets d', () => {
    const q = Quaternion.identity();
    expect(q.d).toBe(0);
  });

  it('identity()', () => {
    const q = Quaternion.identity();
    expect(q.a).toBe(1);
    expect(q.b).toBe(0);
    expect(q.c).toBe(0);
    expect(q.d).toBe(0);
  });

  it('fromAxisAndAngle()', () => {
    const axis = new Vector3(0, 1, 0);
    const angle = Math.PI / 2;
    const q = Quaternion.fromAxisAndAngle(axis, angle);
    const v = new Vector3(0, 0, 1);
    v.applyQuaternion(q);
    expect(v.x).toBeCloseTo(1, PRECISION);
    expect(v.y).toBeCloseTo(0, PRECISION);
    expect(v.z).toBeCloseTo(0, PRECISION);
  });

  it('fromAxisAndAngle() returns identity when axis is zero', () => {
    const axis = Vector3.zero();
    const angle = Math.PI;
    const q = Quaternion.fromAxisAndAngle(axis, angle);
    expect(q.a).toBe(1);
    expect(q.b).toBe(0);
    expect(q.c).toBe(0);
    expect(q.d).toBe(0);
  });

  it('clone()', () => {
    const q = Quaternion.identity();
    const c = q.clone();
    expect(c.a).toBe(1);
    expect(c.b).toBe(0);
    expect(c.c).toBe(0);
    expect(c.d).toBe(0);
  });

  it('set()', () => {
    const q = Quaternion.identity();
    q.set(2, 3, 4, 5);
    expect(q.a).toBe(2);
    expect(q.b).toBe(3);
    expect(q.c).toBe(4);
    expect(q.d).toBe(5);
  });

  it('copy()', () => {
    const q1 = Quaternion.identity();
    const q2 = new Quaternion(2, 3, 4, 5);
    q1.copy(q2);
    expect(q1.a).toBe(2);
    expect(q1.b).toBe(3);
    expect(q1.c).toBe(4);
    expect(q1.d).toBe(5);
  });

  it('setIdentity()', () => {
    const q = new Quaternion(2, 3, 4, 5);
    q.setIdentity();
    expect(q.a).toBe(1);
    expect(q.b).toBe(0);
    expect(q.c).toBe(0);
    expect(q.d).toBe(0);
  });

  it('norm()', () => {
    const q = new Quaternion(1, 2, 2, 4);
    expect(q.norm()).toBeCloseTo(5, PRECISION);
  });

  it('conjugate()', () => {
    const q = new Quaternion(2, 3, 4, 5);
    q.conjugate();
    expect(q.a).toBe(2);
    expect(q.b).toBe(-3);
    expect(q.c).toBe(-4);
    expect(q.d).toBe(-5);
  });

  it('add()', () => {
    const q1 = new Quaternion(1, 2, 3, 4);
    const q2 = new Quaternion(5, 6, 7, 8);
    q1.add(q2);
    expect(q1.a).toBe(6);
    expect(q1.b).toBe(8);
    expect(q1.c).toBe(10);
    expect(q1.d).toBe(12);
  });

  it('subtract()', () => {
    const q1 = new Quaternion(1, 2, 3, 4);
    const q2 = new Quaternion(5, 6, 7, 8);
    q1.subtract(q2);
    expect(q1.a).toBe(-4);
    expect(q1.b).toBe(-4);
    expect(q1.c).toBe(-4);
    expect(q1.d).toBe(-4);
  });

  it('multiply()', () => {
    const i = new Quaternion(0, 1, 0, 0);
    const j = new Quaternion(0, 0, 1, 0);
    const k = new Quaternion(0, 0, 0, 1);

    const ij = i.clone().multiply(j);
    const ji = j.clone().multiply(i);

    expect(ij.a - k.a).toBeCloseTo(0, PRECISION);
    expect(ij.b - k.b).toBeCloseTo(0, PRECISION);
    expect(ij.c - k.c).toBeCloseTo(0, PRECISION);
    expect(ij.d - k.d).toBeCloseTo(0, PRECISION);
    
    expect(ji.a + k.a).toBeCloseTo(0, PRECISION);
    expect(ji.b + k.b).toBeCloseTo(0, PRECISION);
    expect(ji.c + k.c).toBeCloseTo(0, PRECISION);
    expect(ji.d + k.d).toBeCloseTo(0, PRECISION);
  });

  it('invert()', () => {
    const i = new Quaternion(0, 1, 0, 0);
    const result = i.invert();
    if (!result) {
      expect.fail();
    }
    expect(i.a).toBeCloseTo(0, PRECISION);
    expect(i.b).toBeCloseTo(-1, PRECISION);
    expect(i.c).toBeCloseTo(0, PRECISION);
    expect(i.d).toBeCloseTo(0, PRECISION);
  });

  it('invert() returns null when zero quaternion', () => {
    const q = new Quaternion(0, 0, 0, 0);
    expect(q.invert()).toBeNull();
  });

  it('divide()', () => {
    const q = Quaternion.identity();
    q.divide(Quaternion.identity());
    expect(q.a).toBeCloseTo(1, PRECISION);
    expect(q.b).toBeCloseTo(0, PRECISION);
    expect(q.c).toBeCloseTo(0, PRECISION);
    expect(q.d).toBeCloseTo(0, PRECISION);
  });

  it('divide() returns null when zero quaternion', () => {
    const q = Quaternion.identity();
    const result = q.divide(new Quaternion(0, 0, 0, 0));
    expect(result).toBeNull();
  });

  it('multiplyScalar()', () => {
    const q = new Quaternion(1, 2, 3, 4);
    q.multiplyScalar(2);
    expect(q.a).toBeCloseTo(2, PRECISION);
    expect(q.b).toBeCloseTo(4, PRECISION);
    expect(q.c).toBeCloseTo(6, PRECISION);
    expect(q.d).toBeCloseTo(8, PRECISION);
  });

  it('divideScalar()', () => {
    const q = new Quaternion(2, 4, 6, 8);
    q.divideScalar(2);
    expect(q.a).toBeCloseTo(1, PRECISION);
    expect(q.b).toBeCloseTo(2, PRECISION);
    expect(q.c).toBeCloseTo(3, PRECISION);
    expect(q.d).toBeCloseTo(4, PRECISION);
  });

  it('rotateX()', () => {
    const q = Quaternion.identity();
    q.rotateX(Math.PI / 2);
    expect(q.a).toBeCloseTo(Math.SQRT1_2, PRECISION);
    expect(q.b).toBeCloseTo(Math.SQRT1_2, PRECISION);
    expect(q.c).toBeCloseTo(0, PRECISION);
    expect(q.d).toBeCloseTo(0, PRECISION);
  });

  it('rotateY()', () => {
    const q = Quaternion.identity();
    q.rotateY(Math.PI / 2);
    expect(q.a).toBeCloseTo(Math.SQRT1_2, PRECISION);
    expect(q.b).toBeCloseTo(0, PRECISION);
    expect(q.c).toBeCloseTo(Math.SQRT1_2, PRECISION);
    expect(q.d).toBeCloseTo(0, PRECISION);
  });

  it('rotateZ()', () => {
    const q = Quaternion.identity();
    q.rotateZ(Math.PI / 2);
    expect(q.a).toBeCloseTo(Math.SQRT1_2, PRECISION);
    expect(q.b).toBeCloseTo(0, PRECISION);
    expect(q.c).toBeCloseTo(0, PRECISION);
    expect(q.d).toBeCloseTo(Math.SQRT1_2, PRECISION);
  });

  it('elements are ordered as a, b, c, d', () => {
    const q = new Quaternion(1, 2, 3, 4);
    expect(q.dimension).toBe(4);
    expect(q.elements).toEqual([1, 2, 3, 4]);
  });

  it('length()', () => {
    const q = new Quaternion(1, 2, 2, 4);
    expect(q.length()).toBe(5);
  });

  it('normalize()', () => {
    const q = new Quaternion(1, 2, 2, 4);
    q.normalize();
    expect(q.a).toBeCloseTo(0.2, PRECISION);
    expect(q.b).toBeCloseTo(0.4, PRECISION);
    expect(q.c).toBeCloseTo(0.4, PRECISION);
    expect(q.d).toBeCloseTo(0.8, PRECISION);
  });

  it('normalize() does not change zero', () => {
    const q = new Quaternion(0, 0, 0, 0);
    q.normalize();
    expect(q.elements).toEqual([0, 0, 0, 0]);
  });

  it('setFromXyzw()', () => {
    const q = Quaternion.identity().setFromXyzw(2, 3, 4, 1);
    expect(q.elements).toEqual([1, 2, 3, 4]);
  });

  it.each([0, 0.25, 0.5, 1])('slerp() rotates at constant speed (t = %d)', (t) => {
    // the second angle is near enough to use linear interpolation
    for (const angle of [2, 0.01]) {
      const axis = new Vector3(1, 2, 3);
      const q = Quaternion.fromAxisAndAngle(axis, 0.3);
      q.slerp(Quaternion.fromAxisAndAngle(axis, 0.3 + angle), t);
      const expected = Quaternion.fromAxisAndAngle(axis, 0.3 + angle * t);
      q.elements.forEach((value, index) => expect(value).toBeCloseTo(expected.elements[index], PRECISION));
    }
  });

  it('slerp() takes the shortest path', () => {
    const axis = new Vector3(0, 1, 0);
    const q = Quaternion.identity();
    q.slerp(Quaternion.fromAxisAndAngle(axis, 1).multiplyScalar(-1), 0.5);
    const expected = Quaternion.fromAxisAndAngle(axis, 0.5);
    q.elements.forEach((value, index) => expect(value).toBeCloseTo(expected.elements[index], PRECISION));
  });
});
