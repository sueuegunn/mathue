// Every public instance method must have an entry here. The entries drive both
// test/contract.test.ts and scripts/check-allocation.mjs.
//
// kind:
//   mutates - changes the instance and returns it
//   reads   - returns a primitive and changes nothing
//   out     - writes the result to the arguments at indices `outs`
//   creates - returns a new instance (the only kind that may allocate)

export function createMethodCases(mathue) {
  const {Matrix3, Matrix4, PolarCoordinate3, Quaternion, Vector1, Vector2, Vector3, Vector4} = mathue;

  // unit quaternion, so that repeated multiplication neither overflows nor vanishes
  const quaternion = () => new Quaternion(0.5, 0.5, 0.5, 0.5);
  const matrix3 = () => new Matrix3(0, 1, 0, -1, 0, 0, 0, 0, 1);
  const matrix4 = () => new Matrix4(0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0.5, 0.25, 0.75, 1);
  const vector1 = () => new Vector1(1.5);
  const vector2 = () => new Vector2(1.5, 0.5);
  const vector3 = () => new Vector3(1.5, 0.5, 0.25);
  const vector4 = () => new Vector4(1.5, 0.5, 0.25, 1.25);
  const polar = () => new PolarCoordinate3(0.3, 0.7, 2.5);

  const mutates = (args = () => []) => ({kind: 'mutates', args});
  const reads = () => ({kind: 'reads', args: () => []});
  const creates = () => ({kind: 'creates', args: () => []});
  const out = (outs, args) => ({kind: 'out', outs, args});

  const arithmetic = (create) => ({
    clone: creates(),
    copy: mutates(() => [create()]),
    add: mutates(() => [create()]),
    subtract: mutates(() => [create()]),
    multiplyScalar: mutates(() => [1.0001]),
    divideScalar: mutates(() => [1.0001]),
  });
  const vector = (create) => ({
    ...arithmetic(create),
    isZero: reads(),
    length: reads(),
    normalize: mutates(),
    setX: mutates(() => [0.5]),
    applyMatrix4: mutates(() => [matrix4()]),
    applyQuaternion: mutates(() => [quaternion()]),
  });
  const matrix = (create) => ({
    ...arithmetic(create),
    setIdentity: mutates(),
    multiply: mutates(() => [create()]),
    determinant: reads(),
    invert: mutates(),
    transpose: mutates(),
    divide: mutates(() => [create()]),
  });

  return [
    {name: 'Matrix3', type: Matrix3, create: matrix3, methods: {
      ...matrix(matrix3),
      setNormalMatrix: mutates(() => [matrix4()]),
      set: mutates(() => [1.5, 2, 3, 4, 5, 6, 7, 8, 9]),
    }},
    {name: 'Matrix4', type: Matrix4, create: matrix4, methods: {
      ...matrix(matrix4),
      decompose: out([0, 1, 2], () => [Vector3.zero(), Quaternion.identity(), Vector3.zero()]),
      set: mutates(() => [1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]),
      setScale: mutates(() => [vector3()]),
      setTranslation: mutates(() => [vector3()]),
      setRotation: mutates(() => [quaternion()]),
      multiplyScale: mutates(() => [new Vector3(1, -1, 1)]),
      multiplyTranslation: mutates(() => [vector3()]),
      multiplyRotation: mutates(() => [quaternion()]),
      lookAt: mutates(() => [new Vector3(1.5, 2, 3), vector3(), new Vector3(0, 1, 0)]),
      orthographic: mutates(() => [-1.5, 1.5, -1, 1, 0.1, 100]),
      perspective: mutates(() => [1.2, 0.1, 100, 1.5]),
    }},
    {name: 'PolarCoordinate3', type: PolarCoordinate3, create: polar, methods: {
      toVector3: out([0], () => [Vector3.zero()]),
      toTangentZ: out([0], () => [Vector3.zero()]),
    }},
    {name: 'Quaternion', type: Quaternion, create: quaternion, methods: {
      ...arithmetic(quaternion),
      setFromXyzw: mutates(() => [0.5, 0.5, 0.5, 0.5]),
      slerp: mutates(() => [new Quaternion(0.8, 0, 0.6, 0), 0.3]),
      set: mutates(() => [0.5, 0.5, 0.5, 0.5]),
      setIdentity: mutates(),
      // not a unit vector, to detect that the argument is normalized in place
      setAxisAndAngle: mutates(() => [new Vector3(0, 2.5, 0), 0.7]),
      squaredNorm: reads(),
      norm: reads(),
      length: reads(),
      normalize: mutates(),
      conjugate: mutates(),
      multiply: mutates(() => [quaternion()]),
      invert: mutates(),
      divide: mutates(() => [quaternion()]),
      rotateX: mutates(() => [0.7]),
      rotateY: mutates(() => [0.7]),
      rotateZ: mutates(() => [0.7]),
    }},
    {name: 'Vector1', type: Vector1, create: vector1, methods: {
      ...vector(vector1),
      set: mutates(() => [0.5]),
      applyMatrix3: mutates(() => [matrix3()]),
    }},
    {name: 'Vector2', type: Vector2, create: vector2, methods: {
      ...vector(vector2),
      dot: {kind: 'reads', args: () => [vector2()]},
      lerp: mutates(() => [vector2(), 0.3]),
      set: mutates(() => [0.5, 1.5]),
      setY: mutates(() => [0.5]),
      rotate: mutates(() => [0.7]),
      applyMatrix3: mutates(() => [matrix3()]),
    }},
    {name: 'Vector3', type: Vector3, create: vector3, methods: {
      ...vector(vector3),
      dot: {kind: 'reads', args: () => [vector3()]},
      lerp: mutates(() => [vector3(), 0.3]),
      set: mutates(() => [0.5, 1.5, 2.5]),
      setY: mutates(() => [0.5]),
      setZ: mutates(() => [0.5]),
      cross: mutates(() => [new Vector3(0, 1, 0)]),
      crossTo: out([1], () => [new Vector3(0, 1, 0), Vector3.zero()]),
      applyMatrix3: mutates(() => [matrix3()]),
    }},
    {name: 'Vector4', type: Vector4, create: vector4, methods: {
      ...vector(vector4),
      dot: {kind: 'reads', args: () => [vector4()]},
      lerp: mutates(() => [vector4(), 0.3]),
      set: mutates(() => [0.5, 1.5, 2.5, 3.5]),
      setY: mutates(() => [0.5]),
      setZ: mutates(() => [0.5]),
      setW: mutates(() => [0.5]),
    }},
  ];
}

/** Lists public instance methods, except accessors and `_internal` ones. */
export function listPublicMethods(type) {
  return Object.entries(Object.getOwnPropertyDescriptors(type.prototype))
    .filter(([name, {value}]) => typeof value === 'function' && name !== 'constructor' && !name.startsWith('_'))
    .map(([name]) => name);
}
