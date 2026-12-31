# Changelog

## 0.2.0

### Fixed

- `Matrix4.setRotation()` gave wrong results for rotations around axes other than x, y and z. `multiplyRotation()` and `applyQuaternion()` of vectors were affected too. **If you compensated for this in your code, remove the workaround.**
- `Matrix4.lookAt()` gave a broken matrix when looking along the up vector.
- `Quaternion.setAxisAndAngle()` and `Quaternion.fromAxisAndAngle()` no longer normalize the given axis in place.
- Methods no longer allocate memory on each call, except `clone()`. Many matrix, quaternion and vector methods did.

### Changed

- `invert()` and `divide()` of matrices return `null` only when the determinant is zero or not finite. They used to return `null` for determinants below 1e-8, which includes matrices of small scale. Nearly singular matrices now give very large values instead of `null`.
- `copy()` of matrices, `Vector4.set()`, `Vector4.copy()`, `Quaternion.setIdentity()` and `Quaternion.setAxisAndAngle()` return `this`.
- `Quaternion` stores its components in `elements`, in the order `[a, b, c, d]`.

### Added

- `dot()` and `lerp()` of `Vector2`, `Vector3` and `Vector4`
- `Quaternion.slerp()`, `setFromXyzw()`, `normalize()` and `length()`
- `Matrix4.decompose()`
- `Matrix3.setNormalMatrix()`
