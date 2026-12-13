// What the two Monte Carlo solvers share: the seeded generator, the lattice
// of sites with periodic neighbours, the estimate of a quantity with its
// error from a series of measurements, and the Creutz ratios of Wilson loops.

// Uniform numbers in [0, 1) with 53 random bits from a seeded counter
// generator. The same seed gives the same sequence on every machine.
export function createRandom(seed) {
  let a = (0x9e3779b9 ^ seed) | 0;
  let b = 0x243f6a88 | 0;
  let c = 0xb7e15162 | 0;
  let d = (seed * 2 + 1) | 0;
  const next = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 32; i += 1) next();
  return () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
}

// Sites of a periodic lattice with the sizes `dims` and, for every direction,
// the neighbour of each site one step up and one step down.
export function createGeometry(dims) {
  const sites = dims.reduce((a, b) => a * b, 1);
  const strides = dims.map((_, mu) => dims.slice(0, mu).reduce((a, b) => a * b, 1));
  const up = dims.map(() => new Int32Array(sites));
  const down = dims.map(() => new Int32Array(sites));
  for (let s = 0; s < sites; s += 1) {
    for (let mu = 0; mu < dims.length; mu += 1) {
      const coordinate = Math.floor(s / strides[mu]) % dims[mu];
      up[mu][s] = s + (((coordinate + 1) % dims[mu]) - coordinate) * strides[mu];
      down[mu][s] = s + (((coordinate - 1 + dims[mu]) % dims[mu]) - coordinate) * strides[mu];
    }
  }
  return { dims, sites, up, down };
}

// For every direction the site reached from each site by 0, 1, ...,
// `maximumSide` steps up.
export function shiftedSites(geometry, maximumSide) {
  return geometry.up.map((up) => {
    const table = [Int32Array.from({ length: geometry.sites }, (_, s) => s)];
    for (let r = 1; r <= maximumSide; r += 1) table.push(table[r - 1].map((s) => up[s]));
    return table;
  });
}

// Estimates from a series of measurements. Each measurement is a vector of
// numbers. `evaluate` maps the mean vector to the quantity; its error is the
// jackknife error over bins of `binSize` consecutive measurements.
export function createEstimator(series, binSize) {
  const width = series[0].length;
  const bins = Math.floor(series.length / binSize);
  if (bins < 2) throw new RangeError("An error estimate needs at least two bins");
  const means = [];
  const total = new Float64Array(width);
  for (let b = 0; b < bins; b += 1) {
    const mean = new Float64Array(width);
    for (let i = b * binSize; i < (b + 1) * binSize; i += 1) {
      for (let k = 0; k < width; k += 1) mean[k] += series[i][k] / binSize;
    }
    for (let k = 0; k < width; k += 1) total[k] += mean[k] / bins;
    means.push(mean);
  }
  const without = new Float64Array(width);
  return (evaluate) => {
    const value = evaluate(total);
    let variance = 0;
    for (const mean of means) {
      for (let k = 0; k < width; k += 1) without[k] = (total[k] * bins - mean[k]) / (bins - 1);
      variance += (evaluate(without) - value) ** 2;
    }
    return { value, error: Math.sqrt((variance * (bins - 1)) / bins) };
  };
}

// Index of the loop with the sides r and t in a measurement of loops up to
// `maximumSide`.
export const loopIndex = (maximumSide, r, t) => (maximumSide + 1) * r + t;

// Creutz ratios chi(r, r) and chi(r, r + 1) of the mean Wilson loops W:
//
//   chi(r, t) = -ln( W(r, t) W(r - 1, t - 1) / (W(r, t - 1) W(r - 1, t)) ).
//
// The perimeter and corner terms of the loops cancel in the ratio, so with an
// area law it equals the string tension in lattice units. The loops are
// symmetric in their sides.
export function creutzRatios(estimate, maximumSide) {
  const at = (w, r, t) => w[loopIndex(maximumSide, Math.min(r, t), Math.max(r, t))];
  const chi = (r, t) => estimate((w) => -Math.log((at(w, r, t) * at(w, r - 1, t - 1)) / (at(w, r, t - 1) * at(w, r - 1, t))));
  const ratios = {};
  for (let r = 2; r <= maximumSide; r += 1) {
    ratios[`${r},${r}`] = chi(r, r);
    if (r + 1 <= maximumSide) ratios[`${r},${r + 1}`] = chi(r, r + 1);
  }
  return ratios;
}
