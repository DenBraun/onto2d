// Charged nodes of the triad energy with a repulsion of finite range, in one
// space dimension:
//
//   E = integral( 0.5 sum_i( |dt psi_i|^2 + |dx psi_i|^2 + m2_i |psi_i|^2 )
//                 - 2 lambda Re(psi_1 psi_2 psi_3) + 0.25 g n^2 + 0.25 h n Phi ) dx,
//   n = sum_i |psi_i|^2,   (-dxx + mu^2) Phi = mu^2 n.
//
// Phi is the density smoothed with the kernel (mu / 2) exp(-mu |x - y|), whose
// integral is one, so the last term is 0.25 h integral n(x) K(x - y) n(y): a
// repulsion of strength h and range 1 / mu. With h = 0 the energy is the one
// of the charged-collective study. The term depends only on n, so the two
// charges Q_1 = N_1 - N_3 and Q_2 = N_2 - N_3 stay conserved.
//
// A node is psi_i = f_i(x) exp(i omega_i t) with omega_1 + omega_2 + omega_3 = 0.
// Stationary states are solved on the half line x_j = j dx, j = 0..N-1, with
// even envelopes, f = 0 beyond the last point, and Phi continued with its free
// decay; the unknowns per point are f_1, f_2, f_3 and Phi. A model is
// { massSquared, lambda, quarticCoefficient, repulsionStrength, rangeInverse,
// frequencies }.

import {
  BLOCK,
  blockTridiagonalSolver,
  countsAtTolerance,
  curvatureAtCharges,
  invert,
  newtonAtCharges,
  nodeAtDeclaredFrequencies
} from "./node-newton.mjs";

export function latticeDecay(rangeInverse, dx) {
  const a = 1 + 0.5 * rangeInverse * rangeInverse * dx * dx;
  return a - Math.sqrt(a * a - 1);
}

// Residual of the stationary equations
//   -f_i'' + (m2_i - omega_i^2) f_i - 2 lambda f_j f_k + (g n + h Phi) f_i = 0,
//   -Phi'' + mu^2 (Phi - n) = 0,
// and a block-tridiagonal factorization of their Jacobian.
function linearize(u, model, grid) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu } = model;
  const shifted = model.massSquared.map((value, i) => value - model.frequencies[i] ** 2);
  const e = -1 / (dx * dx);
  const decay = latticeDecay(mu, dx);
  const residual = new Float64Array(N * BLOCK);
  const inverses = new Float64Array(N * BLOCK * BLOCK);
  const upper = new Float64Array(N * BLOCK * BLOCK);
  const block = new Float64Array(BLOCK * BLOCK);
  for (let j = 0; j < N; j += 1) {
    const o = BLOCK * j;
    const f = [u[o], u[o + 1], u[o + 2]];
    const phi = u[o + 3];
    const n = f[0] * f[0] + f[1] * f[1] + f[2] * f[2];
    block.fill(0);
    for (let i = 0; i < BLOCK; i += 1) {
      const left = j === 0 ? u[o + BLOCK + i] : u[o - BLOCK + i];
      const right = j === N - 1 ? (i === 3 ? decay * phi : 0) : u[o + BLOCK + i];
      const laplace = e * (left - 2 * u[o + i] + right);
      if (i < 3) {
        const a = (i + 1) % 3;
        const b = (i + 2) % 3;
        residual[o + i] = laplace + shifted[i] * f[i] - 2 * lambda * f[a] * f[b] + (g * n + h * phi) * f[i];
        block[i * BLOCK + i] = -2 * e + shifted[i] + g * n + 2 * g * f[i] * f[i] + h * phi;
        block[i * BLOCK + a] = -2 * lambda * f[b] + 2 * g * f[i] * f[a];
        block[i * BLOCK + b] = -2 * lambda * f[a] + 2 * g * f[i] * f[b];
        block[i * BLOCK + 3] = h * f[i];
      } else {
        residual[o + 3] = laplace + mu * mu * (phi - n);
        block[3 * BLOCK + 3] = -2 * e + mu * mu + (j === N - 1 ? e * decay : 0);
        for (let k = 0; k < 3; k += 1) block[3 * BLOCK + k] = -2 * mu * mu * f[k];
      }
    }
    // Lower blocks are e I; upper blocks e I, and 2 e at the symmetry point.
    if (j > 0) {
      const previous = (j - 1) * BLOCK * BLOCK;
      for (let k = 0; k < BLOCK * BLOCK; k += 1) block[k] -= e * upper[previous + k];
    }
    const inverse = invert(block, BLOCK);
    if (!inverse) return null;
    inverses.set(inverse, j * BLOCK * BLOCK);
    const coupling = j === N - 1 ? 0 : j === 0 ? 2 * e : e;
    for (let k = 0; k < BLOCK * BLOCK; k += 1) upper[j * BLOCK * BLOCK + k] = inverse[k] * coupling;
  }
  return { residual, solve: blockTridiagonalSolver(N, e, inverses, upper) };
}

// The discretization on the half line for the shared Newton solvers. The
// point on the symmetry axis counts once, every other point with its mirror
// image.
const scheme = {
  linearize,
  weight: (j, dx) => (j === 0 ? 1 : 2) * dx,
  measureNode,
  isSingleNode,
  sechStart,
  trialAmplitudes: [0.05, 0.1, 0.15, 0.2, 0.3],
  trialWidths: [2, 3, 4, 6]
};

// Stationary state at prescribed charges. The two free frequencies are
// unknowns (omega_3 = -omega_1 - omega_2), so a branch can be followed through
// turning points in the frequency. Returns { u, frequencies }.
export function solveAtCharges(model, grid, start, charges, { maxIterations } = {}) {
  return newtonAtCharges(scheme, model, grid, start, charges, maxIterations);
}

// Least energy of free quanta that carry the charges (Q_1, Q_2). A quantum of
// field i has energy sqrt(m2_i) per unit of |N_i|, and N_1 = Q_1 + t,
// N_2 = Q_2 + t, N_3 = t for some t; the minimum lies at t = 0, -Q_1 or -Q_2.
export function freeQuantaEnergy(massSquared, [charge1, charge2]) {
  const masses = massSquared.map(Math.sqrt);
  return Math.min(...[0, -charge1, -charge2].map((t) =>
    masses[0] * Math.abs(charge1 + t) + masses[1] * Math.abs(charge2 + t) + masses[2] * Math.abs(t)));
}

// Energy, charges and shape of a half-line state (both halves counted).
export function measureNode(u, model, grid) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h } = model;
  let energy = 0;
  let mass = 0;
  let peakDensity = 0;
  const squares = [0, 0, 0];
  for (let j = 0; j < N; j += 1) {
    const o = BLOCK * j;
    const weight = (j === 0 ? 1 : 2) * dx;
    const n = u[o] * u[o] + u[o + 1] * u[o + 1] + u[o + 2] * u[o + 2];
    let local = -2 * lambda * u[o] * u[o + 1] * u[o + 2] + 0.25 * g * n * n + 0.25 * h * n * u[o + 3];
    for (let i = 0; i < 3; i += 1) {
      local += 0.5 * (model.frequencies[i] ** 2 + model.massSquared[i]) * u[o + i] * u[o + i];
      squares[i] += weight * u[o + i] * u[o + i];
      const next = j === N - 1 ? 0 : u[o + BLOCK + i];
      energy += (next - u[o + i]) ** 2 / dx; // the interval and its mirror image
    }
    energy += weight * local;
    mass += weight * n;
    peakDensity = Math.max(peakDensity, n);
  }
  const numbers = squares.map((value, i) => model.frequencies[i] * value);
  const charges = [numbers[0] - numbers[2], numbers[1] - numbers[2]];
  let inside = 0;
  let radius90 = 0;
  for (let j = 0; j < N && radius90 === 0; j += 1) {
    const o = BLOCK * j;
    inside += (j === 0 ? 1 : 2) * dx * (u[o] * u[o] + u[o + 1] * u[o + 1] + u[o + 2] * u[o + 2]);
    if (inside >= 0.9 * mass) radius90 = j * dx;
  }
  const free = freeQuantaEnergy(model.massSquared, charges);
  return { energy, charges, mass, peakDensity, radius90, energyPerFreeQuanta: energy / free };
}

// Positive envelopes that do not increase away from the centre.
export function isSingleNode(u, grid) {
  let peak = 0;
  for (let j = 0; j < grid.N; j += 1) {
    for (let i = 0; i < 3; i += 1) {
      const value = u[BLOCK * j + i];
      if (value < -1e-9) return false;
      if (j > 0 && value > u[BLOCK * (j - 1) + i] + 1e-8) return false;
      peak = Math.max(peak, value);
    }
  }
  return peak > 1e-3;
}

// Negative eigenvalues of a small symmetric matrix (symmetric elimination
// with diagonal or 2 x 2 pivots; inertia is preserved).
export function symmetricNegativeCount(matrix, size) {
  const a = Float64Array.from(matrix);
  const active = Array.from({ length: size }, (_, i) => i);
  let negatives = 0;
  while (active.length > 0) {
    let best = 0;
    for (let k = 1; k < active.length; k += 1) {
      if (Math.abs(a[active[k] * size + active[k]]) > Math.abs(a[active[best] * size + active[best]])) best = k;
    }
    const p = active[best];
    const pivot = a[p * size + p];
    let offMaximum = 0;
    let q = -1;
    for (const k of active) {
      if (k !== p && Math.abs(a[p * size + k]) > offMaximum) {
        offMaximum = Math.abs(a[p * size + k]);
        q = k;
      }
    }
    if (q < 0 || Math.abs(pivot) >= 0.6 * offMaximum) {
      if (pivot < 0) negatives += 1;
      active.splice(best, 1);
      if (pivot !== 0) {
        for (const i of active) for (const k of active) a[i * size + k] -= a[i * size + p] * a[p * size + k] / pivot;
      }
    } else {
      const app = a[p * size + p];
      const aqq = a[q * size + q];
      const apq = a[p * size + q];
      const determinant = app * aqq - apq * apq;
      negatives += determinant < 0 ? 1 : app + aqq < 0 ? 2 : 0;
      active.splice(active.indexOf(p), 1);
      active.splice(active.indexOf(q), 1);
      for (const i of active) {
        const x = (aqq * a[i * size + p] - apq * a[i * size + q]) / determinant;
        const y = (app * a[i * size + q] - apq * a[i * size + p]) / determinant;
        for (const k of active) a[i * size + k] -= x * a[p * size + k] + y * a[q * size + k];
      }
    }
  }
  return negatives;
}

// Number of eigenvalues below `shift` of the second variation of
// E - sum_i omega_i N_i, on the full line built from the even half-line state,
// for real (envelope) or imaginary (phase) perturbations. The repulsion is
// non-local; its perturbation is carried as a fourth variable z per point:
//   [[A, h f], [h f^T, -(h / (2 mu^2)) L]],  L = -dxx + mu^2,
// whose Schur complement is the second variation A + 2 h mu^2 f L^-1 f^T and
// whose extra block adds exactly one negative direction per point.
export function negativeCount(u, model, grid, sector, shift = 0) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu } = model;
  const shifted = model.massSquared.map((value, i) => value - model.frequencies[i] ** 2);
  const e = -1 / (dx * dx);
  const decay = latticeDecay(mu, dx);
  const bordered = sector === "real" && h > 0;
  const size = bordered ? 4 : 3;
  const scale = bordered ? h / (2 * mu * mu) : 0;
  const total = 2 * N - 1;
  const off = new Float64Array(size).fill(e);
  if (bordered) off[3] = -e * scale;
  let negatives = 0;
  let previous = null;
  for (let p = 0; p < total; p += 1) {
    const o = BLOCK * Math.abs(p - (N - 1));
    const f = [u[o], u[o + 1], u[o + 2]];
    const phi = u[o + 3];
    const n = f[0] * f[0] + f[1] * f[1] + f[2] * f[2];
    const block = new Float64Array(size * size);
    for (let i = 0; i < 3; i += 1) {
      const a = (i + 1) % 3;
      const b = (i + 2) % 3;
      if (sector === "real") {
        block[i * size + i] = -2 * e + shifted[i] + g * n + 2 * g * f[i] * f[i] + h * phi - shift;
        block[i * size + a] = -2 * lambda * f[b] + 2 * g * f[i] * f[a];
        block[i * size + b] = -2 * lambda * f[a] + 2 * g * f[i] * f[b];
        if (bordered) {
          block[i * size + 3] = h * f[i];
          block[3 * size + i] = h * f[i];
        }
      } else {
        block[i * size + i] = -2 * e + shifted[i] + g * n + h * phi - shift;
        block[i * size + a] = 2 * lambda * f[b];
        block[i * size + b] = 2 * lambda * f[a];
      }
    }
    if (bordered) {
      const end = p === 0 || p === total - 1 ? e * decay : 0;
      block[3 * size + 3] = -scale * (-2 * e + mu * mu + end);
    }
    if (previous) {
      const inverse = invert(previous, size);
      for (let i = 0; i < size; i += 1) {
        for (let k = 0; k < size; k += 1) block[i * size + k] -= off[i] * inverse[i * size + k] * off[k];
      }
    }
    negatives += symmetricNegativeCount(block, size);
    previous = block;
  }
  return bordered ? negatives - total : negatives;
}

// Counts at +-tolerance: negative directions, and the kernel of each sector.
export function sectorCounts(u, model, grid, tolerance) {
  return countsAtTolerance((sector, shift) => negativeCount(u, model, grid, sector, shift), tolerance);
}

// E''(Q) = d omega_a / d Q_b by central differences at fixed charges, with
// its eigenvalues.
export function energyCurvature(u, model, grid, relativeStep) {
  return curvatureAtCharges(scheme, u, model, grid, relativeStep);
}

function sechStart(grid, amplitudes, width) {
  const u = new Float64Array(BLOCK * grid.N);
  for (let j = 0; j < grid.N; j += 1) {
    for (let i = 0; i < 3; i += 1) u[BLOCK * j + i] = amplitudes[i] / Math.cosh(j * grid.dx / width);
  }
  return u;
}

// Node of the energy without the repulsion at the declared frequencies.
export function declaredNode(model, grid) {
  return nodeAtDeclaredFrequencies(scheme, model, grid);
}

// ---------------------------------------------------------------------------
// Time evolution on the full line: walls for psi beyond the last points, free
// decay for Phi. Leapfrog (velocity Verlet) with step dt.

export function fullLineState(nodes, grid, extra = 0) {
  // nodes: [{ u, frequencies, shift (in points) }], each with real envelopes
  const total = 2 * (grid.N + extra) - 1;
  const middle = grid.N + extra - 1;
  const field = () => [0, 1, 2].map(() => new Float64Array(total));
  const state = { re: field(), im: field(), vre: field(), vim: field(), total, middle, dx: grid.dx };
  for (const node of nodes) {
    for (let p = 0; p < total; p += 1) {
      const j = Math.abs(p - middle - (node.shift ?? 0));
      if (j >= grid.N) continue;
      for (let i = 0; i < 3; i += 1) {
        const value = node.u[BLOCK * j + i];
        state.re[i][p] += value;
        state.vim[i][p] += node.frequencies[i] * value;
      }
    }
  }
  return state;
}

// Adds `scale * direction` to the real or imaginary part, with the velocity of
// the rotating phase, as in the charged-collective study.
export function perturb(state, direction, imaginary, scale, frequencies) {
  for (let i = 0; i < 3; i += 1) {
    for (let p = 0; p < state.total; p += 1) {
      const value = scale * direction[i][p];
      if (imaginary) {
        state.im[i][p] += value;
        state.vre[i][p] -= frequencies[i] * value;
      } else {
        state.re[i][p] += value;
        state.vim[i][p] += frequencies[i] * value;
      }
    }
  }
}

export function createEvolver(model, state) {
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu } = model;
  const { total, dx } = state;
  const e = 1 / (dx * dx);
  const decay = latticeDecay(mu, dx);
  const diagonal = new Float64Array(total).fill(2 * e + mu * mu);
  diagonal[0] -= e * decay;
  diagonal[total - 1] -= e * decay;
  const ratio = new Float64Array(total);
  const pivot = new Float64Array(total);
  pivot[0] = diagonal[0];
  ratio[0] = -e / pivot[0];
  for (let p = 1; p < total; p += 1) {
    pivot[p] = diagonal[p] + e * ratio[p - 1];
    ratio[p] = -e / pivot[p];
  }
  const density = new Float64Array(total);
  const phi = new Float64Array(total);
  const work = new Float64Array(total);
  const acceleration = { re: [0, 1, 2].map(() => new Float64Array(total)), im: [0, 1, 2].map(() => new Float64Array(total)) };
  function smooth() {
    for (let p = 0; p < total; p += 1) {
      let n = 0;
      for (let i = 0; i < 3; i += 1) n += state.re[i][p] ** 2 + state.im[i][p] ** 2;
      density[p] = n;
    }
    if (h === 0) return;
    work[0] = mu * mu * density[0] / pivot[0];
    for (let p = 1; p < total; p += 1) work[p] = (mu * mu * density[p] + e * work[p - 1]) / pivot[p];
    phi[total - 1] = work[total - 1];
    for (let p = total - 2; p >= 0; p -= 1) phi[p] = work[p] - ratio[p] * phi[p + 1];
  }
  function accelerate() {
    smooth();
    for (let i = 0; i < 3; i += 1) {
      const a = (i + 1) % 3;
      const b = (i + 2) % 3;
      const re = state.re[i];
      const im = state.im[i];
      for (let p = 0; p < total; p += 1) {
        const laplaceRe = (p > 0 ? re[p - 1] : 0) - 2 * re[p] + (p < total - 1 ? re[p + 1] : 0);
        const laplaceIm = (p > 0 ? im[p - 1] : 0) - 2 * im[p] + (p < total - 1 ? im[p + 1] : 0);
        const productRe = state.re[a][p] * state.re[b][p] - state.im[a][p] * state.im[b][p];
        const productIm = state.re[a][p] * state.im[b][p] + state.im[a][p] * state.re[b][p];
        const stiffness = model.massSquared[i] + g * density[p] + h * phi[p];
        acceleration.re[i][p] = e * laplaceRe - stiffness * re[p] + 2 * lambda * productRe;
        acceleration.im[i][p] = e * laplaceIm - stiffness * im[p] - 2 * lambda * productIm;
      }
    }
  }
  let ready = false;
  function step(dt) {
    if (!ready) {
      accelerate();
      ready = true;
    }
    for (let i = 0; i < 3; i += 1) {
      for (let p = 0; p < total; p += 1) {
        state.vre[i][p] += 0.5 * dt * acceleration.re[i][p];
        state.vim[i][p] += 0.5 * dt * acceleration.im[i][p];
        state.re[i][p] += dt * state.vre[i][p];
        state.im[i][p] += dt * state.vim[i][p];
      }
    }
    accelerate();
    for (let i = 0; i < 3; i += 1) {
      for (let p = 0; p < total; p += 1) {
        state.vre[i][p] += 0.5 * dt * acceleration.re[i][p];
        state.vim[i][p] += 0.5 * dt * acceleration.im[i][p];
      }
    }
  }
  // Energy, charges and density; charges also per point for lump bookkeeping.
  function observe() {
    smooth();
    let energy = 0;
    const numbers = [0, 0, 0];
    const chargeDensity = [new Float64Array(total), new Float64Array(total)];
    for (let p = 0; p < total; p += 1) {
      let productRe = 1;
      let productIm = 0;
      const local = [0, 0, 0];
      for (let i = 0; i < 3; i += 1) {
        const re = state.re[i][p];
        const im = state.im[i][p];
        energy += 0.5 * (state.vre[i][p] ** 2 + state.vim[i][p] ** 2 + model.massSquared[i] * (re * re + im * im)) * dx;
        const nextRe = p < total - 1 ? state.re[i][p + 1] : 0;
        const nextIm = p < total - 1 ? state.im[i][p + 1] : 0;
        energy += 0.5 * ((nextRe - re) ** 2 + (nextIm - im) ** 2) / dx;
        if (p === 0) energy += 0.5 * (re * re + im * im) / dx;
        local[i] = (re * state.vim[i][p] - im * state.vre[i][p]) * dx;
        numbers[i] += local[i];
        [productRe, productIm] = [productRe * re - productIm * im, productRe * im + productIm * re];
      }
      chargeDensity[0][p] = local[0] - local[2];
      chargeDensity[1][p] = local[1] - local[2];
      energy += (-2 * lambda * productRe + 0.25 * g * density[p] * density[p] + 0.25 * h * density[p] * phi[p]) * dx;
    }
    return { energy, charges: [numbers[0] - numbers[2], numbers[1] - numbers[2]], density, chargeDensity };
  }
  return { step, observe };
}

// Lumps of the density: runs above `fraction` of the peak, extended to the
// minima between them, with their first charge and their centres.
export function lumps({ density, chargeDensity }, middle, dx, fraction) {
  let peak = 0;
  for (const value of density) peak = Math.max(peak, value);
  const runs = [];
  let start = -1;
  for (let p = 0; p <= density.length; p += 1) {
    const above = p < density.length && density[p] > fraction * peak;
    if (above && start < 0) start = p;
    if (!above && start >= 0) {
      runs.push([start, p - 1]);
      start = -1;
    }
  }
  // Each point belongs to the nearest run, so radiation between lumps is shared.
  const found = runs.map(() => ({ mass: 0, moment: 0, charge1: 0 }));
  for (let p = 0; p < density.length && runs.length > 0; p += 1) {
    let owner = 0;
    let distance = Infinity;
    runs.forEach(([a, b], index) => {
      const d = p < a ? a - p : p > b ? p - b : 0;
      if (d < distance) {
        distance = d;
        owner = index;
      }
    });
    const lump = found[owner];
    lump.mass += density[p] * dx;
    lump.moment += density[p] * dx * (p - middle) * dx;
    lump.charge1 += chargeDensity[0][p];
  }
  return found.map((lump) => ({ centre: lump.moment / lump.mass, charge1: lump.charge1 }));
}
