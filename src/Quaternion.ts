import type { Vector } from "./Vector";
import type { AdditiveGroup } from "./AdditiveGroup";
import type { PartialMultiplicativeGroup } from "./PartialMultiplicativeGroup";
import type { Scalable } from "./Scalable";
import type { Normalizable } from "./Normalizable";
import type { Clonable } from "./Clonable";
import type { Vector3 } from "./Vector3";

const INDEX_A = 0;
const INDEX_B = 1;
const INDEX_C = 2;
const INDEX_D = 3;

// sin(angle) is too small to divide by when two rotations are nearer than this
const SLERP_LINEAR_THRESHOLD = 0.9995;

/**
 * Represents a quaternion using Hamilton's notation: q = a + bi + cj + dk \
 * As a 4-dimensional vector, `elements` stores the real component first: `[a, b, c, d]`. \
 * Note that glTF and most shaders use the order `[x, y, z, w]`, which corresponds to `[b, c, d, a]`.
 */
class Quaternion implements Vector<4>, AdditiveGroup<Quaternion>, PartialMultiplicativeGroup<Quaternion>, Scalable<Quaternion>, Normalizable<Quaternion>, Clonable<Quaternion> {
  readonly dimension = 4;
  readonly elements: [number, number, number, number];

  private static temporary = Quaternion.identity();

   /**
   * Constructor of quaternion: q = a + bi + cj + dk
   * @param a the first real component
   * @param b the i-coefficient
   * @param c the j-coefficient
   * @param d the k-coefficient
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 0, 0, 0);
   * ```
   */
  constructor(a: number, b: number, c: number, d: number) {
    this.elements = [a, b, c, d];
  }

  /**
   * Gets the first real component of this quaternion
   * @readonly
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * console.log(q.a); // 1
   * ```
   */
  get a(): number {
    return this.elements[INDEX_A];
  }

   /**
   * Gets the i-coefficient of this quaternion
   * @readonly
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * console.log(q.b); // 2
   * ```
   */
  get b(): number {
    return this.elements[INDEX_B];
  }

   /**
   * Gets the j-coefficient of this quaternion
   * @readonly
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * console.log(q.c); // 3
   * ```
   */
  get c(): number {
    return this.elements[INDEX_C];
  }

  /**
   * Gets the k-coefficient of this quaternion
   * @readonly
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * console.log(q.d); // 4
   * ```
   */
  get d(): number {
    return this.elements[INDEX_D];
  }

  /**
   * @returns new identity quaternion instance
   * 
   * @group Factory Methods
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * console.log(q); // (1, 0, 0, 0)
   * ```
   */
  static identity(): Quaternion {
    return new Quaternion(1, 0, 0, 0);
  }

  /**
   * @param axis the rotation axis
   * @param angle the rotation angle in radians
   * @returns new normalized quaternion instance from axis and radian
   * 
   * @group Factory Methods
   * 
   * @example
   * ```ts
   * const axis = new Vector3(0, 1, 0);
   * const radian = Math.PI / 3;
   * const q = Quaternion.identity(axis, radian);
   * ```
   */
  static fromAxisAndAngle(axis: Vector3, angle: number): Quaternion {
    const quaternion = Quaternion.identity();
    quaternion.setAxisAndAngle(axis, angle);
    return quaternion;
  }

  /**
   * @returns new cloned quaternion instance
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * const c = q.clone();
   * console.log(c); // (1, 0, 0, 0)
   * ```
   */
  clone(): Quaternion {
    const {a, b, c, d} = this;
    return new Quaternion(a, b, c, d);
  }

  /**
   * Sets all components of this quaternion: q = a + bi + cj + dk (mutates this)
   * @param a the first real component
   * @param b the i-coefficient
   * @param c the j-coefficient
   * @param d the k-coefficient
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * console.log(q); // (1, 0, 0, 0)
   * q.set(0, 0, 0, 1);
   * console.log(q); // (0, 0, 0, 1)
   * ```
   */
  set(a: number, b: number, c: number, d: number): Quaternion {
    this.elements[INDEX_A] = a;
    this.elements[INDEX_B] = b;
    this.elements[INDEX_C] = c;
    this.elements[INDEX_D] = d;
    return this;
  }

  /**
   * Sets this quaternion to other quaternion (mutates this)
   * @param other the other quaternion
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q1 = new Quaternion(1, 2, 3, 4);
   * const q2 = new Quaternion(5, 6, 7, 8);
   * q1.copy(q2);
   * console.log(q1); // (5, 6, 7, 8)
   * console.log(q2); // (5, 6, 7, 8)
   * ```
   */
  copy(other: Quaternion): Quaternion {
    const {a, b, c, d} = other;
    return this.set(a, b, c, d);
  }

  /**
   * Sets this instance to identity quaternion (mutates this)
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * q.setIdentity();
   * console.log(q); // (1, 0, 0, 0)
   * ```
   */
  setIdentity(): Quaternion {
    return this.set(1, 0, 0, 0);
  }

  /**
   * Sets this quaternion from axis and radian (mutates this)
   * @param axis the rotation axis
   * @param angle the rotation angle in radians
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * const axis = new Vector3(0, 1, 0);
   * const radian = Math.PI / 3;
   * q.setAxisAndAngle(axis, radian);
   * ```
   */

  setAxisAndAngle(axis: Vector3, angle: number): Quaternion {
    if (axis.isZero()) {
      return this.setIdentity();
    }

    const {x, y, z} = axis;
    const sin = Math.sin(angle / 2) / axis.length();
    return this.set(Math.cos(angle / 2), x * sin, y * sin, z * sin);
  }

  /**
   * Calculates squared norm of this quaternion (pure)
   * @returns squared norm of this quaternion
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 2, 4);
   * console.log(q.squaredNorm()); // 25
   * ```
   */
  squaredNorm(): number {
    const {a, b, c, d} = this;
    return a ** 2 + b ** 2 + c ** 2 + d ** 2;
  }

  /**
   * Calculates norm of this quaternion (pure)
   * @returns norm of this quaternion
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 2, 4);
   * console.log(q.norm()); // 5
   * ```
   */
  norm(): number {
    return Math.sqrt(this.squaredNorm());
  }

  /**
   * Calculates length of this quaternion as a 4-dimensional vector, same as {@link norm} (pure)
   * @returns length of this quaternion
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 2, 4);
   * console.log(q.length()); // 5
   * ```
   */
  length(): number {
    return this.norm();
  }

  /**
   * Normalizes this quaternion to norm 1 (mutates this) \
   * The zero quaternion is left unchanged.
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 2, 4);
   * q.normalize();
   * console.log(q); // (1/5, 2/5, 2/5, 4/5)
   * ```
   */
  normalize(): Quaternion {
    const norm = this.norm();
    if (norm <= 0) {
      return this;
    }
    return this.divideScalar(norm);
  }

  /**
   * Calculates conjugate of this quaternion (mutates this)
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * q.conjugate();
   * console.log(q); // (1, -2, -3, -4)
   * ```
   */
  conjugate(): Quaternion {
    this.elements[INDEX_B] *= -1;
    this.elements[INDEX_C] *= -1;
    this.elements[INDEX_D] *= -1;
    return this;
  }

  /**
   * Adds other quaternion to this instance (mutates this)
   * @param other other quaternion
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q1 = new Quaternion(1, 2, 3, 4);
   * const q2 = new Quaternion(5, 6, 7, 8);
   * q1.add(q2);
   * console.log(q1); // (6, 8, 10, 12)
   * console.log(q2); // (5, 6, 7, 8)
   * ```
   */
  add(other: Quaternion): Quaternion {
    const {a, b, c, d} = other;
    this.elements[INDEX_A] += a;
    this.elements[INDEX_B] += b;
    this.elements[INDEX_C] += c;
    this.elements[INDEX_D] += d;
    return this;
  }

  /**
   * Subtracts other quaternion from this instance (mutates this)
   * @param other other quaternion
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q1 = new Quaternion(5, 6, 7, 8);
   * const q2 = new Quaternion(1, 2, 3, 4);
   * q1.subtract(q2);
   * console.log(q1); // (4, 4, 4, 4)
   * console.log(q2); // (1, 2, 3, 4)
   * ```
   */
  subtract(other: Quaternion): Quaternion {
    const {a, b, c, d} = other;
    this.elements[INDEX_A] -= a;
    this.elements[INDEX_B] -= b;
    this.elements[INDEX_C] -= c;
    this.elements[INDEX_D] -= d;
    return this;
  }

  /**
   * Multiplies this instance by other quaternion (mutates this)
   * @param other other quaternion
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q1 = new Quaternion(1, 2, 3, 4);
   * const q2 = new Quaternion(5, 6, 7, 8);
   * q1.multiply(q2);
   * console.log(q1); // (-60, 12, 30, 24)
   * console.log(q2); // (5, 6, 7, 8)
   * ```
   */
  multiply(other: Quaternion): Quaternion {
    const {a: ta, b: tb, c: tc, d: td} = this;
    const {a: oa, b: ob, c: oc, d: od} = other;
    this.elements[INDEX_A] = ta * oa - tb * ob - tc * oc - td * od;
    this.elements[INDEX_B] = ta * ob + tb * oa + tc * od - td * oc;
    this.elements[INDEX_C] = ta * oc - tb * od + tc * oa + td * ob;
    this.elements[INDEX_D] = ta * od + tb * oc - tc * ob + td * oa;
    return this;
  }

  /**
   * Calculates inverse of this quaternion (mutates this)
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * q.inverse();
   * console.log(q); // (0.0333, -0.0667, -0.1, -0.1333)
   * ```
   */
  invert(): Quaternion | null {
    const norm2 = this.squaredNorm();
    if (norm2 <= 0) {
      return null;
    }
    return this.conjugate().divideScalar(norm2);
  }

  /**
   * Divides this instance by other quaternion (mutates this)
   * @param other other quaternion
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q1 = new Quaternion(1, 2, 3, 4);
   * const q2 = new Quaternion(5, 6, 7, 8);
   * q1.divide(q2);
   * console.log(q1); // (0.1333, 0.0667, 0.1, 0.1333)
   * console.log(q2); // (5, 6, 7, 8)
   * ```
   */
  divide(other: Quaternion): Quaternion | null {
    const {temporary} = Quaternion;
    temporary.copy(other);
    if (!temporary.invert()) {
      return null;
    }
    return this.multiply(temporary);
  }

  /**
   * Multiplies this quaternion by a scalar (mutates this)
   * @param scalar scalar value
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = new Quaternion(1, 2, 3, 4);
   * q.multiplyScalar(2);
   * console.log(q); // (2, 4, 6, 8)
   * ```
   */
  multiplyScalar(scalar: number): Quaternion {
    this.elements[INDEX_A] *= scalar;
    this.elements[INDEX_B] *= scalar;
    this.elements[INDEX_C] *= scalar;
    this.elements[INDEX_D] *= scalar;
    return this;
  }

  /**
   * Divides this quaternion by a scalar (mutates this)
   * @param scalar scalar value
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = new Quaternion(2, 4, 6, 8);
   * q.divideScalar(2);
   * console.log(q); // (1, 2, 3, 4)
   * ```
   */
  divideScalar(scalar: number): Quaternion {
    this.elements[INDEX_A] /= scalar;
    this.elements[INDEX_B] /= scalar;
    this.elements[INDEX_C] /= scalar;
    this.elements[INDEX_D] /= scalar;
    return this;
  }

  /**
   * Rotates this quaternion around X axis by given radian (mutates this)
   * @param radian the rotation angle in radians
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * q.rotateX(Math.PI / 2);
   * console.log(q); // (0.7071, 0.7071, 0, 0)
   * ```
   */
  rotateX(radian: number): Quaternion {
    const {temporary} = Quaternion;
    const sin = Math.sin(radian / 2);
    temporary.set(Math.cos(radian / 2), sin, 0, 0);
    return this.multiply(temporary);
  }

  /**
   * Rotates this quaternion around Y axis by given radian (mutates this)
   * @param radian the rotation angle in radians
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * q.rotateY(Math.PI / 2);
   * console.log(q); // (0.7071, 0, 0.7071, 0)
   * ```
   */
  rotateY(radian: number): Quaternion {
    const {temporary} = Quaternion;
    const sin = Math.sin(radian / 2);
    temporary.set(Math.cos(radian / 2), 0, sin, 0);
    return this.multiply(temporary);
  }

  /**
   * Rotates this quaternion around Z axis by given radian (mutates this)
   * @param radian the rotation angle in radians 
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * q.rotateZ(Math.PI / 2);
   * console.log(q); // (0.7071, 0, 0, 0.7071)
   * ```
   */
  rotateZ(radian: number): Quaternion {
    const {temporary} = Quaternion;
    const sin = Math.sin(radian / 2);
    temporary.set(Math.cos(radian / 2), 0, 0, sin);
    return this.multiply(temporary);
  }

  /**
   * Sets components given in the order x, y, z, w, used by glTF and most shaders (mutates this)
   * @param x the i-coefficient
   * @param y the j-coefficient
   * @param z the k-coefficient
   * @param w the real component
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q = Quaternion.identity();
   * q.setFromXyzw(2, 3, 4, 1);
   * console.log(q.a, q.b, q.c, q.d); // 1 2 3 4
   * ```
   */
  setFromXyzw(x: number, y: number, z: number, w: number): Quaternion {
    return this.set(w, x, y, z);
  }

  /**
   * Interpolates spherically between this rotation and other rotation along the shortest path (mutates this) \
   * Both quaternions must be normalized.
   * @param other rotation at t = 1
   * @param t interpolation ratio, this rotation at t = 0
   * @returns this instance, for method chaining
   * 
   * @example
   * ```ts
   * const q1 = Quaternion.identity();
   * const q2 = Quaternion.fromAxisAndAngle(new Vector3(1, 0, 0), Math.PI);
   * q1.slerp(q2, 0.5);
   * console.log(q1); // (0.7071, 0.7071, 0, 0)
   * ```
   */
  slerp(other: Quaternion, t: number): Quaternion {
    const {a, b, c, d} = this;
    const {a: oa, b: ob, c: oc, d: od} = other;
    const dot = a * oa + b * ob + c * oc + d * od;
    // q and -q are the same rotation: choose the nearer one
    const sign = dot < 0 ? -1 : 1;
    const cos = dot * sign;

    let thisRatio = 1 - t;
    let otherRatio = t * sign;
    const isNear = cos > SLERP_LINEAR_THRESHOLD;
    if (!isNear) {
      const angle = Math.acos(cos);
      const sin = Math.sin(angle);
      thisRatio = Math.sin((1 - t) * angle) / sin;
      otherRatio = Math.sin(t * angle) / sin * sign;
    }

    const {elements} = this;
    elements[INDEX_A] = a * thisRatio + oa * otherRatio;
    elements[INDEX_B] = b * thisRatio + ob * otherRatio;
    elements[INDEX_C] = c * thisRatio + oc * otherRatio;
    elements[INDEX_D] = d * thisRatio + od * otherRatio;
    return isNear ? this.normalize() : this;
  }
}

export {Quaternion};
