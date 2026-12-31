import { describe, it, expect } from "vitest";
import {Matrix4} from '../src/Matrix4';
import { Vector3 } from "../src/Vector3";
import { range } from "../src/functions";
import { Quaternion } from "../src/Quaternion";

const PRECISION = 6;

describe('Matrix4', () => {
  it('identity()', () => {
    const m = Matrix4.identity();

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
    const m = Matrix4.zero();

    const {order} = m;
    for (const index of range(order ** 2)) {
      expect(m.elements[index]).toBe(0);
    }
  });

  it('clone()', () => {
    const m = Matrix4.identity();
    const c = m.clone();

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(c.elements[index]).toBe(1);
        } else {
          expect(c.elements[index]).toBe(0);
        }
      }
    }
  });

  it('set()', () => {
    const m = Matrix4.zero();
    m.set(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16);
    
    const {order} = m;
    for (const index of range(order ** 2)) {
      expect(m.elements[index]).toBe(index + 1);
    }
  });

  it('copy()', () => {
    const m = Matrix4.zero();
    m.copy(Matrix4.identity());
    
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

  it('setRotation()', () => {
    const axis = new Vector3(1, 0, 0);
    const radian = Math.PI / 2;
    const q = Quaternion.fromAxisAndAngle(axis, radian);
    const m = Matrix4.identity();
    m.setRotation(q);
    const v = new Vector3(0, 1, 0);
    v.applyMatrix4(m);
    expect(v.x).toBeCloseTo(0, PRECISION);
    expect(v.y).toBeCloseTo(0, PRECISION);
    expect(v.z).toBeCloseTo(1, PRECISION);
  });

  it('add()', () => {
    const m1 = Matrix4.identity();
    const m2 = new Matrix4(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16);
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
    const m1 = new Matrix4(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16);
    const m2 = Matrix4.identity();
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
    const m = Matrix4.identity();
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
    const m = Matrix4.identity();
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
    const m1 = Matrix4.identity();
    const m2 = Matrix4.identity();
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
    const m = Matrix4.identity();
    expect(m.determinant()).toBe(1);
  });

  it('invert()', () => {
    const m = Matrix4.identity();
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
    const m = Matrix4.zero();
    const i = m.invert();
    expect(i).toBeNull();
  });

  it('transpose()', () => {
    const m = new Matrix4(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15);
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
    const m1 = Matrix4.identity();
    const m2 = Matrix4.identity();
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
    const m1 = Matrix4.identity();
    const m2 = Matrix4.zero();
    const result = m1.divide(m2);
    expect(result).toBeNull();
  });

  it('setScale()', () => {
    const m = Matrix4.identity();
    m.setScale(new Vector3(2, 3, 4));

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          const e = row === 3 ? 1 : row + 2;
          expect(m.elements[index]).toBeCloseTo(e, PRECISION);
        } else {
          expect(m.elements[index]).toBeCloseTo(0, PRECISION);
        }
      }
    }
  });

  it('setTranslation()', () => {
    const m = Matrix4.identity();
    m.setTranslation(new Vector3(2, 3, 4));

    const {order} = m;
    for (const row of range(order)) {
      for (const column of range(order)) {
        const index = row * order + column;
        if (row === column) {
          expect(m.elements[index]).toBeCloseTo(1, PRECISION);
        } else if (row === 3) {
          const e = column === 3 ? 1 : column + 2;
          expect(m.elements[index]).toBeCloseTo(e, PRECISION);
        } else {
          expect(m.elements[index]).toBeCloseTo(0, PRECISION);
        }
      }
    }
  });

  it('lookAt()', () => {
    const position = new Vector3(0, -1, 0);
    const target = Vector3.zero();
    const up = new Vector3(0, 0, 1);
    const m = Matrix4.identity();
    m.lookAt(position, target, up);

    const {order} = m;
    for (const index of range(order ** 2)) {
      const element = m.elements[index];
      switch(index) {
        case 0:
        case 9:
        case 15:
          expect(element).toBeCloseTo(1, PRECISION);
          continue;
        case 6:
        case 14:
          expect(element).toBeCloseTo(-1, PRECISION);
          continue;
        default:
          expect(element).toBeCloseTo(0, PRECISION);
      }
    }
  });

  it('lookAt() does not mutate this when position equals target', () => {
    const position = Vector3.one();
    const target = Vector3.one();
    const up = new Vector3(0, 0, 1);
    const m = Matrix4.zero();
    m.lookAt(position, target, up);

    const {order} = m;
    for (const index of range(order ** 2)) {
      expect(m.elements[index]).toBe(0);
    }
  });

  it('orthographic()', () => {
    const left = -1;
    const right = 1;
    const bottom = -1;
    const top = 1;
    const near = 0.1;
    const far = 2;
    const m = Matrix4.zero();
    m.orthographic(left, right, bottom, top, near, far);

    const {order} = m;
    for (const index of range(order ** 2)) {
      const element = m.elements[index];
      switch(index) {
        case 0:
        case 5:
        case 15:
          expect(element).toBeCloseTo(1, PRECISION);
          continue;
        case 10:
          expect(element).toBeCloseTo(-2 / 1.9, PRECISION);
          continue;
        case 14:
          expect(element).toBeCloseTo(-2.1 / 1.9, PRECISION);
          continue;
        default:
          expect(element).toBeCloseTo(0, PRECISION);
      }
    }
  });

  it('orthographic() for WebGPU', () => {
    const left = -1;
    const right = 1;
    const bottom = -1;
    const top = 1;
    const near = 0.1;
    const far = 2;
    const m = Matrix4.zero();
    m.orthographic(left, right, bottom, top, near, far, {depthZeroToOne: true});

    const {order} = m;
    for (const index of range(order ** 2)) {
      const element = m.elements[index];
      switch(index) {
        case 0:
        case 5:
        case 15:
          expect(element).toBeCloseTo(1, PRECISION);
          continue;
        case 10:
          expect(element).toBeCloseTo(-1 / 1.9, PRECISION);
          continue;
        case 14:
          expect(element).toBeCloseTo(-0.1 / 1.9, PRECISION);
          continue;
        default:
          expect(element).toBeCloseTo(0, PRECISION);
      }
    }
  });

  it('perspective()', () => {
    const fov = Math.PI / 2;
    const near = 0.1;
    const far = 2;
    const aspect = 1;
    const m = Matrix4.zero();
    m.perspective(fov, near, far, aspect);

    const {order} = m;
    for (const index of range(order ** 2)) {
      const element = m.elements[index];
      switch(index) {
        case 0:
        case 5:
          expect(element).toBeCloseTo(1, PRECISION);
          continue;
        case 10:
          expect(element).toBeCloseTo(-2.1 / 1.9, PRECISION);
          continue;
        case 11:
          expect(element).toBeCloseTo(-1, PRECISION);
          continue;
        case 14:
          expect(element).toBeCloseTo(-0.4 / 1.9, PRECISION);
          continue;
        default:
          expect(element).toBeCloseTo(0, PRECISION);
      }
    }
  });

  it('perspective() for WebGPU', () => {
    const fov = Math.PI / 2;
    const near = 0.1;
    const far = 2;
    const aspect = 1;
    const m = Matrix4.zero();
    m.perspective(fov, near, far, aspect, {depthZeroToOne: true});

    const expected10 = -far / (far - near);
    const {order} = m;
    for (const index of range(order ** 2)) {
      const element = m.elements[index];
      switch(index) {
        case 0:
        case 5:
          expect(element).toBeCloseTo(1, PRECISION);
          continue;
        case 10:
          expect(element).toBeCloseTo(expected10, PRECISION);
          continue;
        case 11:
          expect(element).toBeCloseTo(-1, PRECISION);
          continue;
        case 14:
          expect(element).toBeCloseTo(expected10 / 10, PRECISION);
          continue;
        default:
          expect(element).toBeCloseTo(0, PRECISION);
      }
    }
  });

  it('perspective() when far=Infinity', () => {
    const fov = Math.PI / 2;
    const near = 0.1;
    const far = Infinity;
    const aspect = 1;
    const m = Matrix4.zero();
    m.perspective(fov, near, far, aspect);

    const {order} = m;
    for (const index of range(order ** 2)) {
      const element = m.elements[index];
      switch(index) {
        case 0:
        case 5:
          expect(element).toBeCloseTo(1, PRECISION);
          continue;
        case 10:
        case 11:
          expect(element).toBeCloseTo(-1, PRECISION);
          continue;
        case 14:
          expect(element).toBeCloseTo(-0.2, PRECISION);
          continue;
        default:
          expect(element).toBeCloseTo(0, PRECISION);
      }
    }
  });

  it('calculates model matrix', () => {
    const position = new Vector3(1, 2, 3);
    const axis = new Vector3(0, 0, 1);
    const angle = Math.PI / 2;
    const rotation = Quaternion.fromAxisAndAngle(axis, angle);
    const scale = new Vector3(2, 3, 4);

    const model = Matrix4.identity();
    model
      .multiplyTranslation(position)
      .multiplyRotation(rotation)
      .multiplyScale(scale);

    const vertex = Vector3.one();
    vertex.applyMatrix4(model);

    expect(vertex.x).toBeCloseTo(-2, PRECISION);
    expect(vertex.y).toBeCloseTo(4, PRECISION);
    expect(vertex.z).toBeCloseTo(7, PRECISION);
  });

  it('invert() calculates matrix of small scale', () => {
    const scale = 0.0001;
    const m = Matrix4.identity()
      .multiplyTranslation(new Vector3(1, 2, 3))
      .multiplyScale(new Vector3(scale, scale, scale));
    const i = m.clone().invert();
    expect(i).not.toBeNull();

    const v = new Vector3(4, 5, 6).applyMatrix4(m).applyMatrix4(i!);
    expect(v.x).toBeCloseTo(4, 1);
    expect(v.y).toBeCloseTo(5, 1);
    expect(v.z).toBeCloseTo(6, 1);
  });

  it('invert() does not calculate matrix with NaN', () => {
    const m = Matrix4.identity().multiplyScalar(NaN);
    expect(m.invert()).toBeNull();
  });

  // expected: right and up vectors of the camera
  it.each([
    ['down', [0, 5, 0], [0, 1, 0], [1, 0, 0], [0, 0, -1]],
    ['up', [0, -5, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]],
    ['down (z-up)', [0, 0, 5], [0, 0, 1], [0, 1, 0], [-1, 0, 0]],
  ])('lookAt() straight %s', (_name, position, up, right, screenUp) => {
    const [px, py, pz] = position;
    const [ux, uy, uz] = up;
    const m = Matrix4.identity();
    m.lookAt(new Vector3(px, py, pz), Vector3.zero(), new Vector3(ux, uy, uz));
    const {elements: e} = m;
    [e[0], e[4], e[8]].forEach((value, index) => expect(value).toBeCloseTo(right[index], PRECISION));
    [e[1], e[5], e[9]].forEach((value, index) => expect(value).toBeCloseTo(screenUp[index], PRECISION));
    expect(m.determinant()).toBeCloseTo(1, PRECISION);
  });

  it('lookAt() along up vector of any direction', () => {
    const up = new Vector3(1, 2, 3);
    const m = Matrix4.identity().lookAt(new Vector3(0.3, 0.6, 0.9), Vector3.zero(), up);
    expect(m.determinant()).toBeCloseTo(1, 5);
  });

  it('lookAt() with zero up vector', () => {
    const m = Matrix4.identity().lookAt(new Vector3(0, 0, 5), Vector3.zero(), Vector3.zero());
    expect(m.determinant()).toBeCloseTo(1, 5);
  });

  // compared with q * v * conjugate(q), which does not depend on setRotation()
  it.each([
    [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, -1, 1], [1, 2, 3], [-3, 1, -2],
  ])('setRotation() around axis (%d, %d, %d)', (x, y, z) => {
    const q = Quaternion.fromAxisAndAngle(new Vector3(x, y, z), 0.7);
    const m = Matrix4.identity().setRotation(q);
    const v = new Vector3(4, 5, 6).applyMatrix4(m);

    const expected = q.clone().multiply(new Quaternion(0, 4, 5, 6)).multiply(q.clone().conjugate());
    expect(v.x).toBeCloseTo(expected.b, 5);
    expect(v.y).toBeCloseTo(expected.c, 5);
    expect(v.z).toBeCloseTo(expected.d, 5);
    expect(m.determinant()).toBeCloseTo(1, 5);
  });

  // the angles near PI cover each branch of the rotation
  it.each([
    [[1, 2, 3], 0.7, [2, 3, 4]],
    [[5, 1, 1], 3, [2, 3, 4]],
    [[1, 5, 1], 3, [2, 3, 4]],
    [[1, 1, 5], 3, [2, 3, 4]],
    [[1, 2, 3], 0.7, [-2, 3, 4]],
    [[1, 2, 3], 0.7, [0.001, 0.001, 0.001]],
  ])('decompose() axis %j, angle %d, scale %j', ([ax, ay, az], angle, [sx, sy, sz]) => {
    const q = Quaternion.fromAxisAndAngle(new Vector3(ax, ay, az), angle);
    const m = Matrix4.identity()
      .multiplyTranslation(new Vector3(5, 6, 7))
      .multiplyRotation(q)
      .multiplyScale(new Vector3(sx, sy, sz));
    const position = Vector3.zero();
    const rotation = Quaternion.identity();
    const scale = Vector3.zero();
    m.decompose(position, rotation, scale);

    expect(position.elements).toEqual([5, 6, 7]);
    [sx, sy, sz].forEach((value, index) => expect(scale.elements[index]).toBeCloseTo(value, 5));
    q.elements.forEach((value, index) => expect(rotation.elements[index]).toBeCloseTo(value, 5));
  });

  it('decompose() mirrored on another axis gives the same matrix', () => {
    const m = Matrix4.identity()
      .multiplyRotation(Quaternion.fromAxisAndAngle(new Vector3(1, 2, 3), 0.7))
      .multiplyScale(new Vector3(2, -3, 4));
    const position = Vector3.zero();
    const rotation = Quaternion.identity();
    const scale = Vector3.zero();
    m.decompose(position, rotation, scale);

    const composed = Matrix4.identity()
      .multiplyTranslation(position)
      .multiplyRotation(rotation)
      .multiplyScale(scale);
    composed.elements.forEach((value, index) => expect(value).toBeCloseTo(m.elements[index], 5));
  });

  it('decompose() with zero scale', () => {
    const rotation = new Quaternion(0, 1, 0, 0);
    const scale = Vector3.one();
    Matrix4.identity().setScale(new Vector3(0, 1, 2)).decompose(Vector3.zero(), rotation, scale);
    expect(scale.elements).toEqual([0, 1, 2]);
    expect(rotation.elements).toEqual([1, 0, 0, 0]);
  });
});
