import {Matrix4} from '../src/Matrix4';
import {Vector3} from '../src/Vector3';
import {Quaternion} from '../src/Quaternion';
import { describe, it, expect } from "vitest";
import { Matrix3 } from '../src/Matrix3';
import { range } from "../src/functions";

const PRECISION = 8;

describe('Matrix3', () => {
  it('identity()', () => {
    const m = Matrix3.identity();

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m.elements[index]).toBe(1);
        } else {
          expect(m.elements[index]).toBe(0);
        }
      }
    }
  });

  it('zero()', () => {
    const m = Matrix3.zero();

    const {order} = m;
    for (const index of range(order ** 2)) {
      expect(m.elements[index]).toBe(0);
    }
  });

  it('clone()', () => {
    const m = Matrix3.identity();
    const c = m.clone();

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m.elements[index]).toBe(1);
        } else {
          expect(m.elements[index]).toBe(0);
        }
      }
    }
  });

  it('set()', () => {
    const m = Matrix3.zero();
    m.set(1, 2, 3, 4, 5, 6, 7, 8, 9);

    const {order} = m;
    for (const index of range(order ** 2)) {
      expect(m.elements[index]).toBe(index + 1);
    }
  });

  it('copy()', () => {
    const m = Matrix3.zero();
    m.copy(Matrix3.identity());

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m.elements[index]).toBe(1);
        } else {
          expect(m.elements[index]).toBe(0);
        }
      }
    }
  });

  it('add()', () => {
    const m1 = Matrix3.identity();
    const m2 = new Matrix3(1, 2, 3, 4, 5, 6, 7, 8, 9);
    m1.add(m2);

    const {order} = m1;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m1.elements[index]).toBe(index + 1 + 1);
        } else {
          expect(m1.elements[index]).toBe(index + 1);
        }
      }
    }
  });

  it('subtract()', () => {
    const m1 = new Matrix3(1, 2, 3, 4, 5, 6, 7, 8, 9);
    const m2 = Matrix3.identity();
    m1.subtract(m2);

    const {order} = m1;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m1.elements[index]).toBe(index);
        } else {
          expect(m1.elements[index]).toBe(index + 1);
        }
      }
    }
  });

  it('multiplyScalar()', () => {
    const m = Matrix3.identity();
    m.multiplyScalar(2);

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m.elements[index]).toBe(2);
        } else {
          expect(m.elements[index]).toBe(0);
        }
      }
    }
  });

  it('divideScalar()', () => {
    const m = Matrix3.identity();
    m.divideScalar(2);

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m.elements[index]).toBeCloseTo(0.5, PRECISION);
        } else {
          expect(m.elements[index]).toBe(0);
        }
      }
    }
  });

  it('multiply()', () => {
    const m1 = Matrix3.identity();
    const m2 = Matrix3.identity();
    m1.multiply(m2);

    const {order} = m1;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m1.elements[index]).toBe(1);
        } else {
          expect(m1.elements[index]).toBe(0);
        }
      }
    }
  });

  it('determinant()', () => {
    const m = Matrix3.identity();
    expect(m.determinant()).toBe(1);
  });

  it('invert()', () => {
    const m = Matrix3.identity();
    const i = m.invert();

    if (!i) {
      expect.fail();
    }
    
    const {order} = i;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(i.elements[index]).toBeCloseTo(1, PRECISION);
        } else {
          expect(i.elements[index]).toBeCloseTo(0, PRECISION);
        }
      }
    }
  });

  it('invert() does not calculates zero matrix', () => {
    const m = Matrix3.zero();
    const i = m.invert();
    expect(i).toBeNull();
  });

  it('transpose()', () => {
    const m = new Matrix3(0, 1, 2, 3, 4, 5, 6, 7, 8);
    m.transpose();

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const element = m.elements[order * column + row];
        const expected = order * row + column;
        expect(element).toBe(expected);
      }
    }
  });

  it('divide()', () => {
    const m1 = Matrix3.identity();
    const m2 = Matrix3.identity();
    const result = m1.divide(m2);
    expect(result).toBeTruthy();

    const {order} = m1;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m1.elements[index]).toBeCloseTo(1, PRECISION);
        } else {
          expect(m1.elements[index]).toBeCloseTo(0, PRECISION);
        }
      }
    }
  });

  it('divide() does not calculates zero matrix', () => {
    const m1 = Matrix3.identity();
    const m2 = Matrix3.zero();
    const result = m1.divide(m2);
    expect(result).toBeNull();
  });

  it('invert() calculates matrix of small scale', () => {
    const scale = 0.0001;
    const m = Matrix3.identity().multiplyScalar(scale);
    const i = m.clone().invert();
    expect(i).not.toBeNull();
    expect(i!.elements[0] * scale).toBeCloseTo(1, 5);
  });

  it('invert() does not calculate matrix with NaN', () => {
    const m = Matrix3.identity().multiplyScalar(NaN);
    expect(m.invert()).toBeNull();
  });

  it('setNormalMatrix() keeps normals perpendicular to surfaces', () => {
    const model = Matrix4.identity()
      .multiplyTranslation(new Vector3(1, 2, 3))
      .multiplyRotation(Quaternion.fromAxisAndAngle(new Vector3(1, 2, 3), 0.7))
      .multiplyScale(new Vector3(2, 0.5, -3));
    const m = Matrix3.identity();
    expect(m.setNormalMatrix(model)).toBe(m);

    const tangent1 = new Vector3(1, -1, 0);
    const tangent2 = new Vector3(0, 1, -1);
    const normal = tangent1.clone().cross(tangent2).applyMatrix3(m);
    expect(normal.length()).toBeGreaterThan(0.1);
    expect(normal.dot(tangent1.applyMatrix4(model, {asDirection: true}))).toBeCloseTo(0, 5);
    expect(normal.dot(tangent2.applyMatrix4(model, {asDirection: true}))).toBeCloseTo(0, 5);
  });

  it('setNormalMatrix() equals inverse transpose', () => {
    const model = new Matrix4(2, 1, 0, 0, -1, 3, 1, 0, 0.5, 0, 4, 0, 7, 8, 9, 1);
    const expected = new Matrix3(2, 1, 0, -1, 3, 1, 0.5, 0, 4).invert()!.transpose();
    const m = Matrix3.identity().setNormalMatrix(model)!;
    m.elements.forEach((value, index) => expect(value).toBeCloseTo(expected.elements[index], 6));
  });

  it('setNormalMatrix() does not calculate singular matrix', () => {
    expect(Matrix3.identity().setNormalMatrix(Matrix4.zero())).toBeNull();
  });
});
