// Spherical charged nodes of the triad energy in three space dimensions, with
// a repulsion between densities:
//
//   E = integral( 0.5 sum_i( |dt psi_i|^2 + |grad psi_i|^2 + m2_i |psi_i|^2 )
//                 - 2 lambda Re(psi_1 psi_2 psi_3) + 0.25 g n^2 + 0.25 h n Phi ) d^3x,
//   n = sum_i |psi_i|^2,   (-laplace + mu^2) Phi = s n.
//
// With mu = 0 and s = 1 the repulsion is of Coulomb type, h / (16 pi |x - y|)
// between densities; with s = mu^2 it is the density smoothed over the range
// 1 / mu, as in the one-dimensional study. The term depends only on n, so the
// two charges Q_1 = N_1 - N_3 and Q_2 = N_2 - N_3 stay conserved.
//
// A node is psi_i = f_i(r) exp(i omega_i t) with omega_1 + omega_2 + omega_3 = 0.
// The unknowns are u_i = r f_i and p = r Phi on r_j = (j + 1) dx, j = 0..N-1,
// with u = p = 0 at r = 0, u = 0 beyond the last point and p continued with
// its free decay. In these variables the radial Laplacian is the second
// difference and integrals over space are 4 pi integral( ... ) dr.
// A model is { massSquared, lambda, quarticCoefficient, repulsionStrength,
// rangeInverse, sourceStrength, frequencies }.

import { freeQuantaEnergy, latticeDecay, symmetricNegativeCount } from "./finite-range-solver.mjs";
import {
  BLOCK,
  blockTridiagonalSolver,
  countsAtTolerance,
  curvatureAtCharges,
  invert,
  newtonAtCharges,
  nodeAtDeclaredFrequencies
} from "./node-newton.mjs";

const SPHERE = 4 * Math.PI;

// Source strength s of the potential; a model has to declare it.
export function sourceOf(model) {
  if (typeof model.sourceStrength !== "number") throw new TypeError("The model declares no sourceStrength");
  return model.sourceStrength;
}

// Residual of the stationary equations
//   -u_i'' + (m2_i - omega_i^2) u_i - 2 lambda u_j u_k / r + (g nu / r^2 + h p / r) u_i = 0,
//   -p'' + mu^2 p - s nu / r = 0,          nu = sum_i u_i^2,
// and a block-tridiagonal factorization of their Jacobian.
function linearize(u, model, grid) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu } = model;
  const s = sourceOf(model);
  const shifted = model.massSquared.map((value, i) => value - model.frequencies[i] ** 2);
  const e = -1 / (dx * dx);
  const decay = latticeDecay(mu, dx);
  const residual = new Float64Array(N * BLOCK);
  const inverses = new Float64Array(N * BLOCK * BLOCK);
  const upper = new Float64Array(N * BLOCK * BLOCK);
  const block = new Float64Array(BLOCK * BLOCK);
  for (let j = 0; j < N; j += 1) {
    const o = BLOCK * j;
    const r = (j + 1) * dx;
    const f = [u[o], u[o + 1], u[o + 2]];
    const p = u[o + 3];
    const nu = f[0] * f[0] + f[1] * f[1] + f[2] * f[2];
    const local = g * nu / (r * r) + h * p / r;
    block.fill(0);
    for (let i = 0; i < BLOCK; i += 1) {
      const left = j === 0 ? 0 : u[o - BLOCK + i];
      const right = j === N - 1 ? (i === 3 ? decay * p : 0) : u[o + BLOCK + i];
      const laplace = e * (left - 2 * u[o + i] + right);
      if (i < 3) {
        const a = (i + 1) % 3;
        const b = (i + 2) % 3;
        residual[o + i] = laplace + shifted[i] * f[i] - 2 * lambda * f[a] * f[b] / r + local * f[i];
        block[i * BLOCK + i] = -2 * e + shifted[i] + local + 2 * g * f[i] * f[i] / (r * r);
        block[i * BLOCK + a] = -2 * lambda * f[b] / r + 2 * g * f[i] * f[a] / (r * r);
        block[i * BLOCK + b] = -2 * lambda * f[a] / r + 2 * g * f[i] * f[b] / (r * r);
        block[i * BLOCK + 3] = h * f[i] / r;
      } else {
        residual[o + 3] = laplace + mu * mu * p - s * nu / r;
        block[3 * BLOCK + 3] = -2 * e + mu * mu + (j === N - 1 ? e * decay : 0);
        for (let k = 0; k < 3; k += 1) block[3 * BLOCK + k] = -2 * s * f[k] / r;
      }
    }
    if (j > 0) {
      const previous = (j - 1) * BLOCK * BLOCK;
      for (let k = 0; k < BLOCK * BLOCK; k += 1) block[k] -= e * upper[previous + k];
    }
    const inverse = invert(block, BLOCK);
    if (!inverse) return null;
    inverses.set(inverse, j * BLOCK * BLOCK);
    const coupling = j === N - 1 ? 0 : e;
    for (let k = 0; k < BLOCK * BLOCK; k += 1) upper[j * BLOCK * BLOCK + k] = inverse[k] * coupling;
  }
  return { residual, solve: blockTridiagonalSolver(N, e, inverses, upper) };
}

// The discretization on the radius for the shared Newton solvers: integrals
// over space are 4 pi integral( ... ) dr.
const scheme = {
  linearize,
  weight: (j, dx) => SPHERE * dx,
  measureNode,
  isSingleNode,
  sechStart,
  trialAmplitudes: [0.1, 0.2, 0.3, 0.5, 0.8],
  trialWidths: [1.5, 2, 3, 4, 6]
};

// Stationary state at prescribed charges. The two free frequencies are
// unknowns (omega_3 = -omega_1 - omega_2). Returns { u, frequencies }.
export function solveAtCharges(model, grid, start, charges) {
  return newtonAtCharges(scheme, model, grid, start, charges);
}

// Envelope f_i = u_i / r at the grid points and, extrapolated as an even
// function, at the centre.
export function envelopes(u, grid) {
  const { N, dx } = grid;
  const f = [0, 1, 2].map(() => new Float64Array(N + 1));
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < N; j += 1) f[i][j + 1] = u[BLOCK * j + i] / ((j + 1) * dx);
    f[i][0] = (4 * f[i][1] - f[i][2]) / 3;
  }
  return f; // f[i][j] at r = j dx
}

// Energy, charges and shape of a spherical state.
export function measureNode(u, model, grid) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h } = model;
  let energy = 0;
  let mass = 0;
  const squares = [0, 0, 0];
  const shells = new Float64Array(N);
  for (let j = 0; j < N; j += 1) {
    const o = BLOCK * j;
    const r = (j + 1) * dx;
    const nu = u[o] * u[o] + u[o + 1] * u[o + 1] + u[o + 2] * u[o + 2];
    let local = -2 * lambda * u[o] * u[o + 1] * u[o + 2] / r + 0.25 * g * nu * nu / (r * r) + 0.25 * h * nu * u[o + 3] / r;
    for (let i = 0; i < 3; i += 1) {
      local += 0.5 * (model.frequencies[i] ** 2 + model.massSquared[i]) * u[o + i] * u[o + i];
      squares[i] += SPHERE * dx * u[o + i] * u[o + i];
      const previous = j === 0 ? 0 : u[o - BLOCK + i];
      energy += SPHERE * 0.5 * (u[o + i] - previous) ** 2 / dx;
      if (j === N - 1) energy += SPHERE * 0.5 * u[o + i] ** 2 / dx;
    }
    energy += SPHERE * dx * local;
    shells[j] = SPHERE * dx * nu;
    mass += shells[j];
  }
  const numbers = squares.map((value, i) => model.frequencies[i] * value);
  const charges = [numbers[0] - numbers[2], numbers[1] - numbers[2]];
  let inside = 0;
  let radius90 = 0;
  for (let j = 0; j < N && radius90 === 0; j += 1) {
    inside += shells[j];
    if (inside >= 0.9 * mass) radius90 = (j + 1) * dx;
  }
  const f = envelopes(u, grid);
  let peakDensity = 0;
  for (let j = 0; j <= N; j += 1) peakDensity = Math.max(peakDensity, f[0][j] ** 2 + f[1][j] ** 2 + f[2][j] ** 2);
  const centreDensity = f[0][0] ** 2 + f[1][0] ** 2 + f[2][0] ** 2;
  const free = freeQuantaEnergy(model.massSquared, charges);
  return { energy, charges, mass, peakDensity, centreDensity, radius90, energyPerFreeQuanta: energy / free };
}

// Positive envelopes that do not increase away from the centre.
function isSingleNode(u, grid) {
  const f = envelopes(u, grid);
  let peak = 0;
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j <= grid.N; j += 1) {
      if (f[i][j] < -1e-9) return false;
      if (j > 0 && f[i][j] > f[i][j - 1] + 1e-8) return false;
      peak = Math.max(peak, f[i][j]);
    }
  }
  return peak > 1e-3;
}

// Ratio q(r + dx) / q(r) of the decaying solution of
//   -q'' + (l (l + 1) / r^2 + mu^2) q = 0
// beyond the last grid point: r k_l(mu r) for mu > 0 and r^-l for mu = 0.
export function freeDecay(l, mu, dx, r) {
  if (l === 0) return latticeDecay(mu, dx);
  if (mu === 0) return (r / (r + dx)) ** l;
  const tail = (x) => {
    let sum = 0;
    let coefficient = 1;
    for (let k = 0; k <= l; k += 1) {
      sum += coefficient / x ** k;
      coefficient *= (l + k + 1) * (l - k) / (2 * (k + 1));
    }
    return Math.exp(-x) * sum;
  };
  return tail(mu * (r + dx)) / tail(mu * r);
}

// Number of eigenvalues below `shift` of the second variation of
// E - sum_i omega_i N_i in the sector of angular momentum l, for real
// (envelope) or imaginary (phase) perturbations a(r) Y_lm / r. Every sector
// l counts 2 l + 1 times. The repulsion is non-local; its perturbation is
// carried as a fourth variable per point:
//   [[A, h u / r], [h (u / r)^T, -(h / (2 s)) L_l]],  L_l = -drr + l (l + 1) / r^2 + mu^2,
// whose Schur complement is the second variation
// A + 2 h s (u / r) L_l^-1 (u / r)^T and whose extra block adds exactly one
// negative direction per point.
export function negativeCount(u, model, grid, sector, l = 0, shift = 0) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu } = model;
  const s = sourceOf(model);
  const shifted = model.massSquared.map((value, i) => value - model.frequencies[i] ** 2);
  const e = -1 / (dx * dx);
  const bordered = sector === "real" && h > 0;
  const size = bordered ? 4 : 3;
  const scale = bordered ? h / (2 * s) : 0;
  const off = new Float64Array(size).fill(e);
  if (bordered) off[3] = -e * scale;
  let negatives = 0;
  let previous = null;
  for (let j = 0; j < N; j += 1) {
    const o = BLOCK * j;
    const r = (j + 1) * dx;
    const f = [u[o], u[o + 1], u[o + 2]];
    const p = u[o + 3];
    const nu = f[0] * f[0] + f[1] * f[1] + f[2] * f[2];
    const centrifugal = l * (l + 1) / (r * r);
    const local = g * nu / (r * r) + h * p / r + centrifugal;
    const block = new Float64Array(size * size);
    for (let i = 0; i < 3; i += 1) {
      const a = (i + 1) % 3;
      const b = (i + 2) % 3;
      if (sector === "real") {
        block[i * size + i] = -2 * e + shifted[i] + local + 2 * g * f[i] * f[i] / (r * r) - shift;
        block[i * size + a] = -2 * lambda * f[b] / r + 2 * g * f[i] * f[a] / (r * r);
        block[i * size + b] = -2 * lambda * f[a] / r + 2 * g * f[i] * f[b] / (r * r);
        if (bordered) {
          block[i * size + 3] = h * f[i] / r;
          block[3 * size + i] = h * f[i] / r;
        }
      } else {
        block[i * size + i] = -2 * e + shifted[i] + local - shift;
        block[i * size + a] = 2 * lambda * f[b] / r;
        block[i * size + b] = 2 * lambda * f[a] / r;
      }
    }
    if (bordered) {
      const end = j === N - 1 ? e * freeDecay(l, mu, dx, r) : 0;
      block[3 * size + 3] = -scale * (-2 * e + mu * mu + centrifugal + end);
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
  return bordered ? negatives - N : negatives;
}

// Counts at +-tolerance in the sector l: negative directions, and the kernel
// of the real and of the phase perturbations.
export function sectorCounts(u, model, grid, tolerance, l = 0) {
  return countsAtTolerance((sector, shift) => negativeCount(u, model, grid, sector, l, shift), tolerance);
}

// E''(Q) = d omega_a / d Q_b by central differences at fixed charges, with
// its eigenvalues.
export function energyCurvature(u, model, grid, relativeStep) {
  return curvatureAtCharges(scheme, u, model, grid, relativeStep);
}

function sechStart(grid, amplitudes, width) {
  const u = new Float64Array(BLOCK * grid.N);
  for (let j = 0; j < grid.N; j += 1) {
    const r = (j + 1) * grid.dx;
    for (let i = 0; i < 3; i += 1) u[BLOCK * j + i] = r * amplitudes[i] / Math.cosh(r / width);
  }
  return u;
}

// Node of the energy without the repulsion at the declared frequencies.
export function declaredNode(model, grid) {
  return nodeAtDeclaredFrequencies(scheme, model, grid);
}
