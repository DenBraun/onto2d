// Radix-2 Fourier transform on a periodic grid, and the solver of the
// screened Poisson equation that carries the repulsion between densities:
//   (-laplace + mu^2) Phi = s n,
// with the five-point Laplacian of the grid. No DOM access here.

/** In-place transform of `count` complex values read with a stride. */
export function createTransform(count) {
  const bits = Math.round(Math.log2(count));
  if (1 << bits !== count) throw new RangeError("The grid size must be a power of two");
  const reverse = new Uint32Array(count);
  for (let i = 0; i < count; i += 1) {
    let x = i;
    let y = 0;
    for (let b = 0; b < bits; b += 1) {
      y = (y << 1) | (x & 1);
      x >>= 1;
    }
    reverse[i] = y;
  }
  const cos = new Float64Array(count / 2);
  const sin = new Float64Array(count / 2);
  for (let i = 0; i < count / 2; i += 1) {
    cos[i] = Math.cos(2 * Math.PI * i / count);
    sin[i] = -Math.sin(2 * Math.PI * i / count);
  }
  const re = new Float64Array(count);
  const im = new Float64Array(count);
  // sign = 1: forward; sign = -1: inverse without the factor 1 / count.
  return function transform(real, imaginary, offset, stride, sign) {
    for (let i = 0; i < count; i += 1) {
      re[reverse[i]] = real[offset + i * stride];
      im[reverse[i]] = imaginary[offset + i * stride];
    }
    for (let size = 2; size <= count; size *= 2) {
      const half = size / 2;
      const step = count / size;
      for (let start = 0; start < count; start += size) {
        for (let i = 0; i < half; i += 1) {
          const c = cos[i * step];
          const s = sign * sin[i * step];
          const a = start + i;
          const b = a + half;
          const tr = re[b] * c - im[b] * s;
          const ti = re[b] * s + im[b] * c;
          re[b] = re[a] - tr;
          im[b] = im[a] - ti;
          re[a] += tr;
          im[a] += ti;
        }
      }
    }
    for (let i = 0; i < count; i += 1) {
      real[offset + i * stride] = re[i];
      imaginary[offset + i * stride] = im[i];
    }
  };
}

/**
 * Solver of (-laplace + mu^2) Phi = s n on a periodic grid of width x height
 * cells of the given spacing: solve(density, phi) with arrays of width * height.
 */
export function createScreenedPoisson(width, height, spacing, rangeInverse, sourceStrength) {
  if (!(rangeInverse > 0)) throw new RangeError("The repulsion in the plane needs a finite range");
  const along = createTransform(width);
  const across = createTransform(height);
  const cells = width * height;
  const real = new Float64Array(cells);
  const imaginary = new Float64Array(cells);
  const symbol = (k, count) => (2 - 2 * Math.cos(2 * Math.PI * k / count)) / (spacing * spacing);
  const factor = new Float64Array(cells);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      factor[y * width + x] = sourceStrength / ((symbol(x, width) + symbol(y, height) + rangeInverse * rangeInverse) * cells);
    }
  }
  return function solve(density, phi) {
    real.set(density);
    imaginary.fill(0);
    for (let y = 0; y < height; y += 1) along(real, imaginary, y * width, 1, 1);
    for (let x = 0; x < width; x += 1) across(real, imaginary, x, width, 1);
    for (let p = 0; p < cells; p += 1) {
      real[p] *= factor[p];
      imaginary[p] *= factor[p];
    }
    for (let y = 0; y < height; y += 1) along(real, imaginary, y * width, 1, -1);
    for (let x = 0; x < width; x += 1) across(real, imaginary, x, width, -1);
    phi.set(real);
  };
}
