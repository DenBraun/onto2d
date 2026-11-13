// Dense linear algebra for the tests of the Level-0 solvers: independent
// references for the counts of negative directions.

// Eigenvalues of a dense symmetric matrix by cyclic Jacobi rotations.
export function jacobiEigenvalues(matrix, size) {
  const a = Float64Array.from(matrix);
  for (let sweep = 0; sweep < 80; sweep += 1) {
    let off = 0;
    for (let p = 0; p < size; p += 1) for (let q = p + 1; q < size; q += 1) off += a[p * size + q] ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < size; p += 1) {
      for (let q = p + 1; q < size; q += 1) {
        const apq = a[p * size + q];
        if (Math.abs(apq) < 1e-300) continue;
        const theta = (a[q * size + q] - a[p * size + p]) / (2 * apq);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < size; k += 1) {
          const akp = a[k * size + p];
          const akq = a[k * size + q];
          a[k * size + p] = c * akp - s * akq;
          a[k * size + q] = s * akp + c * akq;
        }
        for (let k = 0; k < size; k += 1) {
          const apk = a[p * size + k];
          const aqk = a[q * size + k];
          a[p * size + k] = c * apk - s * aqk;
          a[q * size + k] = s * apk + c * aqk;
        }
      }
    }
  }
  return Array.from({ length: size }, (_, i) => a[i * size + i]);
}

export function inverse(matrix, size) {
  const a = Float64Array.from(matrix);
  const b = new Float64Array(size * size);
  for (let i = 0; i < size; i += 1) b[i * size + i] = 1;
  for (let c = 0; c < size; c += 1) {
    const pivot = a[c * size + c];
    for (let k = 0; k < size; k += 1) {
      a[c * size + k] /= pivot;
      b[c * size + k] /= pivot;
    }
    for (let r = 0; r < size; r += 1) {
      if (r === c) continue;
      const factor = a[r * size + c];
      for (let k = 0; k < size; k += 1) {
        a[r * size + k] -= factor * a[c * size + k];
        b[r * size + k] -= factor * b[c * size + k];
      }
    }
  }
  return b;
}
