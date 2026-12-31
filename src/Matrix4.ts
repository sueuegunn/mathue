import type { Matrix } from "./Matrix";
import type { AdditiveGroup } from "./AdditiveGroup";
import type { Scalable } from "./Scalable";
import type { Clonable } from "./Clonable";
import type { Quaternion } from "./Quaternion";
import type { Vector3 } from "./Vector3";
import type { PartialMultiplicativeGroup } from "./PartialMultiplicativeGroup";

const EPSILON = 1.0e-8;

/**
 * Options for generating a projection matrix.
 */
type ProjectionOptions = {
  /**
   * Determines the normalized device coordinate (NDC) Z range for the clip planes. [1, 2]
   * 
   * - `false` (default): Corresponds to a Z range of **[-1, 1]**, which matches the clip volume 
   *   requirements for **WebGL and OpenGL**. [1]
   * - `true`: Corresponds to a Z range of ****, which matches the clip volume 
   *   requirements for modern APIs such as **WebGPU, Vulkan, DirectX, and Metal**. [2]
   * 
   * @default false
   */
  depthZeroToOne?: boolean;
};

/**
 * 4x4 matrix class. It looks column-major order. And post multiplied.
 */
class Matrix4 implements Matrix<4>, AdditiveGroup<Matrix4>, PartialMultiplicativeGroup<Matrix4>, Scalable<Matrix4>, Clonable<Matrix4> {
  /**
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * console.log(m.order); // 4
   * ```
   */
  readonly order = 4;

  /**
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * console.log(m.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  readonly elements: Float32Array;

  private static _tmpMatrix?: Matrix4;
  private static get tmpMatrix(): Matrix4 {
    if (!this._tmpMatrix) {
      this._tmpMatrix = Matrix4.identity();
    }
    return this._tmpMatrix;
  }

  /**
   * Creates a new 4x4 matrix with the specified elements. \
   * The internal data is stored in **column-major** order in a `Float32Array`.
   * 
   * The parameters `e(column)(row)` correspond to the following matrix positions: \
   * ```
   * | e00 e10 e20 e30 |
   * | e01 e11 e21 e31 |
   * | e02 e12 e22 e32 |
   * | e03 e13 e23 e33 |
   * ```
   * 
   * The `elements` array stores each column sequentialy: \
   * `[e00, e01, e02, e03, e10, e11, e12, e13, e20, e21, e22, e23, e30, e31, e32, e33]`
   * 
   * @param e00 element in column 0, row 0
   * @param e01 element in column 0, row 1
   * @param e02 element in column 0, row 2
   * @param e03 element in column 0, row 3
   * @param e10 element in column 1, row 0
   * @param e11 element in column 1, row 1
   * @param e12 element in column 1, row 2
   * @param e13 element in column 1, row 3
   * @param e20 element in column 2, row 0
   * @param e21 element in column 2, row 1
   * @param e22 element in column 2, row 2
   * @param e23 element in column 2, row 3
   * @param e30 element in column 3, row 0
   * @param e31 element in column 3, row 1
   * @param e32 element in column 3, row 2
   * @param e33 element in column 3, row 3
   * 
   * @example
   * ```ts
   * const m = new Matrix4(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15);
   * console.log(m.elements);
   * // [ 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15 ]
   * ```
   */
  constructor(
    e00: number,
    e01: number,
    e02: number,
    e03: number,
    e10: number,
    e11: number,
    e12: number,
    e13: number,
    e20: number,
    e21: number,
    e22: number,
    e23: number,
    e30: number,
    e31: number,
    e32: number,
    e33: number,
  ) {
    this.elements = Float32Array.of(e00, e01, e02, e03, e10, e11, e12, e13, e20, e21, e22, e23, e30, e31, e32, e33);
  }

  /**
   * Creates a identity matrix instance
   * @returns new identity matrix instance
   * @group Factory Methods
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * console.log(m.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  static identity(): Matrix4 {
    const matrix = Matrix4.zero();
    return matrix.setIdentity();
  }

  /**
   * Creates a new zero matrix instance
   * @returns new zero matrix instance
   * @group Factory Methods
   * 
   * @example
   * ```ts
   * const m = Matrix4.zero();
   * console.log(m.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  static zero(): Matrix4 {
    return new Matrix4(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  }

  /**
   * Creates new instance has same elements (pure)
   * @returns new cloned matrix instance
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * const c = m.clone();
   * console.log(c.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  clone(): Matrix4 {
    const [e00, e01, e02, e03, e10, e11, e12, e13, e20, e21, e22, e23, e30, e31, e32, e33] = this.elements;
    return new Matrix4(e00, e01, e02, e03, e10, e11, e12, e13, e20, e21, e22, e23, e30, e31, e32, e33);
  }

  /**
   * Sets all elements (mutates this)
   * @param e00 element in column 0, row 0
   * @param e01 element in column 0, row 1
   * @param e02 element in column 0, row 2
   * @param e03 element in column 0, row 3
   * @param e10 element in column 1, row 0
   * @param e11 element in column 1, row 1
   * @param e12 element in column 1, row 2
   * @param e13 element in column 1, row 3
   * @param e20 element in column 2, row 0
   * @param e21 element in column 2, row 1
   * @param e22 element in column 2, row 2
   * @param e23 element in column 2, row 3
   * @param e30 element in column 3, row 0
   * @param e31 element in column 3, row 1
   * @param e32 element in column 3, row 2
   * @param e33 element in column 3, row 3
   * @returns this instance, for method chaining
   * 
   * @example
   * const m = Matrix4.zero();
   * m.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
   * console.log(m.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   */
  set(
    e00: number,
    e01: number,
    e02: number,
    e03: number,
    e10: number,
    e11: number,
    e12: number,
    e13: number,
    e20: number,
    e21: number,
    e22: number,
    e23: number,
    e30: number,
    e31: number,
    e32: number,
    e33: number,
  ): Matrix4 {
    this.elements[0] = e00;
    this.elements[1] = e01;
    this.elements[2] = e02;
    this.elements[3] = e03;
    this.elements[4] = e10;
    this.elements[5] = e11;
    this.elements[6] = e12;
    this.elements[7] = e13;
    this.elements[8] = e20;
    this.elements[9] = e21;
    this.elements[10] = e22;
    this.elements[11] = e23;
    this.elements[12] = e30;
    this.elements[13] = e31;
    this.elements[14] = e32;
    this.elements[15] = e33;
    return this;
  }

  /**
   * Copies all elements from other matrix (mutates this)
   * @param other other matrix
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.zero();
   * const i = Matrix4.identity();
   * m.set(i);
   * console.log(m.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  copy(other: Matrix4): Matrix4 {
    this.elements.set(other.elements);
    return this;
  }

  /**
   * Sets identity matrix (mutates this)
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.zero();
   * m.setIdentity();
   * console.log(m.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  setIdentity(): Matrix4 {
    this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    return this;
  }

  /**
   * Sets scale transformation matrix (mutates this)
   * @param scale 3D scale vector
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * const s = new Vector3(2, 3, 4);
   * m.setScale(s);
   * console.log(m.elements);
   * // [ 2, 0, 0, 0,
   * //   0, 3, 0, 0,
   * //   0, 0, 4, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  setScale(scale: Vector3): Matrix4 {
    const {x, y, z} = scale;
    return this.set(x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1);
  }

  /**
   * Sets translation transformation matrix (mutates this)
   * @param translation translation vector
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * const t = new Vector3(2, 3, 4);
   * m.setTranslation(t);
   * console.log(m.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   2, 3, 4, 1 ]
   * ```
   */
  setTranslation(translation: Vector3): Matrix4 {
    const {x, y, z} = translation;
    this.setIdentity();
    this.elements[12] = x;
    this.elements[13] = y;
    this.elements[14] = z;
    return this;
  }

  /**
   * Sets rotation matrix from quaternion  (mutates this)
   * @param rotation
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.zero();
   * const q = Quaternion.identity();
   * m.setRotation(q);
   * console.log(m.elements);
   * // [ 0, 0, 0, 0,
   * //   0, 0, 0, 0,
   * //   0, 0, 0, 0,
   * //   0, 0, 0, 0 ]
   * ```
   */
  setRotation(rotation: Quaternion): Matrix4 {
    const {a, b, c, d} = rotation;
    const s = 2 / rotation.squaredNorm();
    const b2 = b ** 2;
    const c2 = c ** 2;
    const d2 = d ** 2;
    const ab = a * b;
    const ac = a * c;
    const ad = a * d;
    const bc = b * c;
    const bd = b * d;
    const cd = c * d;
    this.set(
      1 - s * (c2 + d2),
      s * (bc + ad),
      s * (bd - ac),
      0,
      s * (bc - ad),
      1 - s * (b2 + d2),
      s * (cd + ab),
      0,
      s * (bd + ac),
      s * (cd - ab),
      1 - s * (b2 + c2),
      0,
      0,
      0,
      0,
      1
    );
    return this;
  }

  /**
   * Adds by other matrix (mutates this)
   * @param other other matrix
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m1 = Matrix4.zero();
   * const m2 = Matrix4.identity();
   * m1.add(m2);
   * console.log(m1.elements);
   * // [ 1, 0, 0, 0,
   * //   0, 1, 0, 0,
   * //   0, 0, 1, 0,
   * //   0, 0, 0, 1 ]
   * ```
   */
  add(other: Matrix4): Matrix4 {
    const {elements} = this;
    const {elements: otherElements} = other;
    for (let index = 0; index < elements.length; index++) {
      elements[index] += otherElements[index];
    }
    return this;
  }

  /**
   * Subtracts by other matrix (mutates this)
   * @param other other matrix
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m1 = Matrix4.zero();
   * const m2 = Matrix4.identity();
   * m1.subtract(m2);
   * console.log(m1.lements);
   * // [ -1,  0,  0,  0,
   * //    0, -1,  0,  0,
   * //    0,  0, -1,  0,
   * //    0,  0,  0, -1 ]
   * ```
   */
  subtract(other: Matrix4): Matrix4 {
    const {elements} = this;
    const {elements: otherElements} = other;
    for (let index = 0; index < elements.length; index++) {
      elements[index] -= otherElements[index];
    }
    return this;
  }

  /**
   * Multiplies all elements by scalar (mutates this)
   * @param scalar 
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * m.multiplyScalar(2);
   * console.log(m.elements);
   * // [ 2, 0, 0, 0,
   * //   0, 2, 0, 0,
   * //   0, 0, 2, 0,
   * //   0, 0, 0, 2 ]
   * ```
   */
  multiplyScalar(scalar: number): Matrix4 {
    const {elements} = this;
    for (let index = 0; index < elements.length; index++) {
      elements[index] *= scalar;
    }
    return this;
  }

  /**
   * Divides all elements by scalar (mutates this)
   * @param scalar 
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * m.divideScalar(2);
   * console.log(m.elements);
   * // [ 0.5,   0,   0,   0,
   * //     0, 0.5,   0,   0,
   * //     0,   0, 0.5,   0,
   * //     0,   0,   0, 0.5 ]
   * ```
   */
  divideScalar(scalar: number): Matrix4 {
    const {elements} = this;
    for (let index = 0; index < elements.length; index++) {
      elements[index] /= scalar;
    }
    return this;
  }

  /**
   * Multiplies this matrix by other matrix (mutates this)
   * @param other other matrix
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m1 = Matrix4.identity();
   * const m2 = Matrix4.zero();
   * m1.multiply(m2);
   * console.log(m.elements);
   * // [ 0, 0, 0, 0,
   * //   0, 0, 0, 0,
   * //   0, 0, 0, 0,
   * //   0, 0, 0, 0 ]
   * ```
   */
  multiply(other: Matrix4): Matrix4 {
    const {elements} = this;
    const a00 = elements[0];
    const a01 = elements[1];
    const a02 = elements[2];
    const a03 = elements[3];
    const a10 = elements[4];
    const a11 = elements[5];
    const a12 = elements[6];
    const a13 = elements[7];
    const a20 = elements[8];
    const a21 = elements[9];
    const a22 = elements[10];
    const a23 = elements[11];
    const a30 = elements[12];
    const a31 = elements[13];
    const a32 = elements[14];
    const a33 = elements[15];
    const {elements: otherElements} = other;
    const b00 = otherElements[0];
    const b01 = otherElements[1];
    const b02 = otherElements[2];
    const b03 = otherElements[3];
    const b10 = otherElements[4];
    const b11 = otherElements[5];
    const b12 = otherElements[6];
    const b13 = otherElements[7];
    const b20 = otherElements[8];
    const b21 = otherElements[9];
    const b22 = otherElements[10];
    const b23 = otherElements[11];
    const b30 = otherElements[12];
    const b31 = otherElements[13];
    const b32 = otherElements[14];
    const b33 = otherElements[15];
    this.elements[0] = b00 * a00 + b01 * a10 + b02 * a20 + b03 * a30;
    this.elements[1] = b00 * a01 + b01 * a11 + b02 * a21 + b03 * a31;
    this.elements[2] = b00 * a02 + b01 * a12 + b02 * a22 + b03 * a32;
    this.elements[3] = b00 * a03 + b01 * a13 + b02 * a23 + b03 * a33;
    this.elements[4] = b10 * a00 + b11 * a10 + b12 * a20 + b13 * a30;
    this.elements[5] = b10 * a01 + b11 * a11 + b12 * a21 + b13 * a31;
    this.elements[6] = b10 * a02 + b11 * a12 + b12 * a22 + b13 * a32;
    this.elements[7] = b10 * a03 + b11 * a13 + b12 * a23 + b13 * a33;
    this.elements[8] = b20 * a00 + b21 * a10 + b22 * a20 + b23 * a30;
    this.elements[9] = b20 * a01 + b21 * a11 + b22 * a21 + b23 * a31;
    this.elements[10] = b20 * a02 + b21 * a12 + b22 * a22 + b23 * a32;
    this.elements[11] = b20 * a03 + b21 * a13 + b22 * a23 + b23 * a33;
    this.elements[12] = b30 * a00 + b31 * a10 + b32 * a20 + b33 * a30;
    this.elements[13] = b30 * a01 + b31 * a11 + b32 * a21 + b33 * a31;
    this.elements[14] = b30 * a02 + b31 * a12 + b32 * a22 + b33 * a32;
    this.elements[15] = b30 * a03 + b31 * a13 + b32 * a23 + b33 * a33;
    return this;
  }

  /**
   * Multiplies scale matrix to this instance (mutates this)
   * @param scale 3D scale vector
   * @returns this instance, for method chaining
   */
  multiplyScale(scale: Vector3): Matrix4 {
    return this.multiply(Matrix4.tmpMatrix.setScale(scale));
  }

  /**
   * Multiplies translation matrix to this instance (mutates this)
   * @param position translation vector
   * @returns this instance, for method chaining
   */
  multiplyTranslation(position: Vector3): Matrix4 {
    return this.multiply(Matrix4.tmpMatrix.setTranslation(position));
  }

  /**
   * Multiplies rotation matrix to this instance (mutates this)
   * @param rotation rotation quaternion
   * @returns this instance, for method chaining
   */
  multiplyRotation(rotation: Quaternion): Matrix4 {
    return this.multiply(Matrix4.tmpMatrix.setRotation(rotation));
  }

  /**
   * Calculates determinant of this matrix (pure)
   * @returns determinant of this matrix
   */
  determinant(): number {
    const {elements} = this;
    const a00 = elements[0];
    const a01 = elements[1];
    const a02 = elements[2];
    const a03 = elements[3];
    const a10 = elements[4];
    const a11 = elements[5];
    const a12 = elements[6];
    const a13 = elements[7];
    const a20 = elements[8];
    const a21 = elements[9];
    const a22 = elements[10];
    const a23 = elements[11];
    const a30 = elements[12];
    const a31 = elements[13];
    const a32 = elements[14];
    const a33 = elements[15];
    return (
      a00 * (a11 * (a22 * a33 - a23 * a32) -
      a12 * (a21 * a33 - a23 * a31) +
      a13 * (a21 * a32 - a22 * a31)) -
      a01 * (a10 * (a22 * a33 - a23 * a32) -
      a12 * (a20 * a33 - a23 * a30) +
      a13 * (a20 * a32 - a22 * a30)) +
      a02 * (a10 * (a21 * a33 - a23 * a31) -
      a11 * (a20 * a33 - a23 * a30) +
      a13 * (a20 * a31 - a21 * a30)) -
      a03 * (a10 * (a21 * a32 - a22 * a31) -
      a11 * (a20 * a32 - a22 * a30) +
      a12 * (a20 * a31 - a21 * a30))
    );
  }

  /**
   * Sets inverse of this matrix to this instance (mutates this)
   * @returns `this` instance for method chaining if this is invertible, `null` otherwise
   */
  invert(): Matrix4 | null {
    const determinant = this.determinant();
    if (determinant === 0 || !Number.isFinite(determinant)) {
      return null;
    }

    const {elements} = this;
    const a00 = elements[0];
    const a01 = elements[1];
    const a02 = elements[2];
    const a03 = elements[3];
    const a10 = elements[4];
    const a11 = elements[5];
    const a12 = elements[6];
    const a13 = elements[7];
    const a20 = elements[8];
    const a21 = elements[9];
    const a22 = elements[10];
    const a23 = elements[11];
    const a30 = elements[12];
    const a31 = elements[13];
    const a32 = elements[14];
    const a33 = elements[15];

    const tmp0 = a22 * a33 - a23 * a32;
    const tmp1 = a21 * a33 - a23 * a31;
    const tmp2 = a21 * a32 - a22 * a31;
    const tmp3 = a12 * a33 - a13 * a32;
    const tmp4 = a11 * a33 - a13 * a31;
    const tmp5 = a11 * a32 - a12 * a31;
    const tmp6 = a12 * a23 - a13 * a22;
    const tmp7 = a11 * a23 - a13 * a21;
    const tmp8 = a11 * a22 - a12 * a21;
    const tmp9 = a20 * a33 - a23 * a30;
    const tmp10 = a20 * a32 - a22 * a30;
    const tmp11 = a10 * a33 - a13 * a30;
    const tmp12 = a10 * a32 - a12 * a30;
    const tmp13 = a10 * a23 - a13 * a20;
    const tmp14 = a10 * a22 - a12 * a20;
    const tmp15 = a20 * a31 - a21 * a30;
    const tmp16 = a10 * a31 - a11 * a30;
    const tmp17 = a10 * a21 - a11 * a20;

    this.elements[0] = (a11 * tmp0 - a12 * tmp1 + a13 * tmp2) / determinant;
    this.elements[1] = -(a01 * tmp0 - a02 * tmp1 + a03 * tmp2) / determinant;
    this.elements[2] = (a01 * tmp3 - a02 * tmp4 + a03 * tmp5) / determinant;
    this.elements[3] = -(a01 * tmp6 - a02 * tmp7 + a03 * tmp8) / determinant;
    this.elements[4] = -(a10 * tmp0 - a12 * tmp9 + a13 * tmp10) / determinant;
    this.elements[5] = (a00 * tmp0 - a02 * tmp9 + a03 * tmp10) / determinant;
    this.elements[6] = -(a00 * tmp3 - a02 * tmp11 + a03 * tmp12) / determinant;
    this.elements[7] = (a00 * tmp6 - a02 * tmp13 + a03 * tmp14) / determinant;
    this.elements[8] = (a10 * tmp1 - a11 * tmp9 + a13 * tmp15) / determinant;
    this.elements[9] = -(a00 * tmp1 - a01 * tmp9 + a03 * tmp15) / determinant;
    this.elements[10] = (a00 * tmp4 - a01 * tmp11 + a03 * tmp16) / determinant;
    this.elements[11] = -(a00 * tmp7 - a01 * tmp13 + a03 * tmp17) / determinant;
    this.elements[12] = -(a10 * tmp2 - a11 * tmp10 + a12 * tmp15) / determinant;
    this.elements[13] = (a00 * tmp2 - a01 * tmp10 + a02 * tmp15) / determinant;
    this.elements[14] = -(a00 * tmp5 - a01 * tmp12 + a02 * tmp16) / determinant;
    this.elements[15] = (a00 * tmp8 - a01 * tmp14 + a02 * tmp17) / determinant;

    return this;
  }

  /**
   * Transposes this matrix (mutates this)
   * @returns this instance, for method chaining
   */
  transpose(): Matrix4 {
    const {elements} = this;
    const e01 = elements[1];
    const e02 = elements[2];
    const e03 = elements[3];
    const e10 = elements[4];
    const e12 = elements[6];
    const e13 = elements[7];
    const e20 = elements[8];
    const e21 = elements[9];
    const e23 = elements[11];
    const e30 = elements[12];
    const e31 = elements[13];
    const e32 = elements[14];
    this.elements[1] = e10;
    this.elements[2] = e20;
    this.elements[3] = e30;
    this.elements[4] = e01;
    this.elements[6] = e21;
    this.elements[7] = e31;
    this.elements[8] = e02;
    this.elements[9] = e12;
    this.elements[11] = e32;
    this.elements[12] = e03;
    this.elements[13] = e13;
    this.elements[14] = e23;
    return this;
  }

  /**
   * Divides by other matrix (mutates this)
   * @param other other matrix
   * @returns `this` instance for method chaining if other is invertible, `null` otherwise
   */
  divide(other: Matrix4): Matrix4 | null {
    const {tmpMatrix} = Matrix4;
    tmpMatrix.copy(other);
    if (!tmpMatrix.invert()) {
      return null;
    }
    return this.multiply(tmpMatrix);
  }

  /**
   * Sets view transformation matrix (mutates this) \
   * When looking along the up vector, the right vector is chosen from another axis.
   * @param position camera position
   * @param target camera target looking at
   * @param up up vector of camera
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * const p = new Vector3(0, -2, 0);
   * const t = Vector3.zero();
   * const u = new Vector3(0, 0, 1);
   * m.lookAt(p, t, u);
   * ```
   */
  lookAt(position: Vector3, target: Vector3, up: Vector3): Matrix4 {
    const {x: px, y: py, z: pz} = position;
    const {x: ux, y: uy, z: uz} = up;
    let cx = position.x - target.x;
    let cy = position.y - target.y;
    let cz = position.z - target.z;
    const cLength = Math.sqrt(cx ** 2 + cy ** 2 + cz ** 2);
    if (cLength < EPSILON) {
      return this;
    }

    cx /= cLength;
    cy /= cLength;
    cz /= cLength;

    let ax = uy * cz - uz * cy;
    let ay = uz * cx - ux * cz;
    let az = ux * cy - uy * cx;
    let aLength = Math.sqrt(ax ** 2 + ay ** 2 + az ** 2);
    const uLength = Math.sqrt(ux ** 2 + uy ** 2 + uz ** 2);
    if (aLength <= EPSILON * uLength) {
      // looking along the up vector: choose the right vector from another axis
      const vx = uLength > 0 ? ux / uLength : cx;
      const vy = uLength > 0 ? uy / uLength : cy;
      const vz = uLength > 0 ? uz / uLength : cz;
      const isAlongZ = Math.abs(vz) > 0.9;
      ax = isAlongZ ? 0 : vy;
      ay = isAlongZ ? vz : -vx;
      az = isAlongZ ? -vy : 0;
      aLength = Math.sqrt(ax ** 2 + ay ** 2 + az ** 2);
    }
    ax /= aLength;
    ay /= aLength;
    az /= aLength;

    let bx = cy * az - cz * ay;
    let by = cz * ax - cx * az;
    let bz = cx * ay - cy * ax;
    const bLength = Math.sqrt(bx ** 2 + by ** 2 + bz ** 2);
    if (bLength > 0) {
      bx /= bLength;
      by /= bLength;
      bz /= bLength;
    }

    const dx = -(ax * px + ay * py + az * pz);
    const dy = -(bx * px + by * py + bz * pz);
    const dz = -(cx * px + cy * py + cz * pz);
    this.set(ax, bx, cx, 0, ay, by, cy, 0, az, bz, cz, 0, dx, dy, dz, 1);

    return this;
  }

  /**
   * Sets projection matrix of orthographic camera (mutates this)
   * @param left left boundary of the view frustum (negative X coordinate)
   * @param right right boundary of the view frustum (positive X coordinate)
   * @param bottom bottom boundary of the view frustum (negative Y coordinate)
   * @param top top boundary of the view frustum (positive Y coordinate)
   * @param near near clipping plane distance (positive value)
   * @param far far clipping plane distance (positive value)
   * @param options options for orthographic projection matrix
   * @returns this instance, for method chaining
   */
  orthographic(
    left: number,
    right: number,
    bottom: number,
    top: number,
    near: number,
    far: number,
    options?: ProjectionOptions
  ): Matrix4 {
    const depthZeroToOne = options?.depthZeroToOne ?? false;

    const width = right - left;
    const height = top - bottom;
    const depth = far - near;
    const e10 = (depthZeroToOne ? -1 : -2) / depth;
    const e12 = -(right + left) / width;
    const e13 = -(top + bottom) / height;
    const e14 = (depthZeroToOne ? -near : -(far + near)) / depth;
    this.set(2 / width, 0, 0, 0, 0, 2 / height, 0, 0, 0, 0, e10, 0, e12, e13, e14, 1);
    return this;
  }

  /**
   * Sets projection matrix of perspective camera (mutates this)
   * @param verticalFov vertical field of view in radians
   * @param near near clipping plane distance
   * @param far far clipping plane distance
   * @param aspect aspect ratio (width / height)
   * @param options options for perspective projection matrix
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const m = Matrix4.identity();
   * const fov = Math.PI / 4;
   * const near = 0.01;
   * const far = 4.0;
   * const aspect = 300 / 150;
   * 
   * // for OpenGL, WebGL
   * m.perspective(fov, near, far, aspect);
   * 
   * // for WebGPU, Vulkan, DirectX, Metal
   * m.perspective(fov, near, far, aspect, {depthZeroToOne: true});
   * ```
   */
  perspective(
    verticalFov: number,
    near: number,
    far: number,
    aspect: number,
    options?: ProjectionOptions
  ): Matrix4 {
    const f = 1.0 / Math.tan(verticalFov / 2);
    this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, -1, 0, 0, 1, 0);
    this.elements[0] = f / aspect;
    this.elements[5] = f;

    const depthZeroToOne = options?.depthZeroToOne ?? false;
    const coefficient = depthZeroToOne ? 1 : 2;

    if (far !== Infinity) {
      const numerator = depthZeroToOne ? far : (far + near);
      this.elements[10] = -numerator / (far - near);
      this.elements[14] = -coefficient * far * near / (far - near);
    } else {
      this.elements[10] = -1;
      this.elements[14] = -coefficient * near;
    }

    return this;
  }

  /**
   * Decomposes this matrix into translation, rotation and scale (pure) \
   * The matrix must be a product of them in this order, without shear. \
   * If the matrix is mirrored, x of the scale is negative. If any scale is 0, the rotation is identity.
   * @param position output of translation
   * @param rotation output of rotation
   * @param scale output of scale
   * 
   * @example
   * ```ts
   * const position = Vector3.zero();
   * const rotation = Quaternion.identity();
   * const scale = Vector3.one();
   * matrix.decompose(position, rotation, scale);
   * ```
   */
  decompose(position: Vector3, rotation: Quaternion, scale: Vector3): void {
    const {elements: e} = this;
    position.x = e[12];
    position.y = e[13];
    position.z = e[14];

    const sign = this.determinant() < 0 ? -1 : 1;
    const sx = Math.sqrt(e[0] ** 2 + e[1] ** 2 + e[2] ** 2) * sign;
    const sy = Math.sqrt(e[4] ** 2 + e[5] ** 2 + e[6] ** 2);
    const sz = Math.sqrt(e[8] ** 2 + e[9] ** 2 + e[10] ** 2);
    scale.x = sx;
    scale.y = sy;
    scale.z = sz;
    if (sx === 0 || sy === 0 || sz === 0) {
      rotation.setIdentity();
      return;
    }

    const r00 = e[0] / sx;
    const r01 = e[1] / sx;
    const r02 = e[2] / sx;
    const r10 = e[4] / sy;
    const r11 = e[5] / sy;
    const r12 = e[6] / sy;
    const r20 = e[8] / sz;
    const r21 = e[9] / sz;
    const r22 = e[10] / sz;

    // starts from the largest component to avoid dividing by a small number
    const {elements: q} = rotation;
    const trace = r00 + r11 + r22;
    if (trace > 0) {
      const s = 2 * Math.sqrt(1 + trace);
      q[0] = s / 4;
      q[1] = (r12 - r21) / s;
      q[2] = (r20 - r02) / s;
      q[3] = (r01 - r10) / s;
    } else if (r00 > r11 && r00 > r22) {
      const s = 2 * Math.sqrt(1 + r00 - r11 - r22);
      q[0] = (r12 - r21) / s;
      q[1] = s / 4;
      q[2] = (r01 + r10) / s;
      q[3] = (r02 + r20) / s;
    } else if (r11 > r22) {
      const s = 2 * Math.sqrt(1 + r11 - r00 - r22);
      q[0] = (r20 - r02) / s;
      q[1] = (r01 + r10) / s;
      q[2] = s / 4;
      q[3] = (r12 + r21) / s;
    } else {
      const s = 2 * Math.sqrt(1 + r22 - r00 - r11);
      q[0] = (r01 - r10) / s;
      q[1] = (r02 + r20) / s;
      q[2] = (r12 + r21) / s;
      q[3] = s / 4;
    }
  }
}

export {Matrix4};
export type {ProjectionOptions};
