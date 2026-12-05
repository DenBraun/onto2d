// Circular charged nodes of the triad energy in two space dimensions, with a
// repulsion of finite range between densities:
//
//   E = integral( 0.5 sum_i( |dt psi_i|^2 + |grad psi_i|^2 + m2_i |psi_i|^2 )
//                 - 2 lambda Re(psi_1 psi_2 psi_3) + 0.25 g n^2 + 0.25 h n Phi ) d^2x,
//   n = sum_i |psi_i|^2,   (-laplace + mu^2) Phi = s n,   mu > 0.
//
// In the plane the potential of a point is s K_0(mu r) / (2 pi). Without a
// range it grows like a logarithm, so only mu > 0 is solved here.
//
// A node is psi_i = f_i(r) exp(i omega_i t) with omega_1 + omega_2 + omega_3 = 0.
// The unknowns are f_i and Phi on r_j = (j + 1/2) dx, j = 0..N-1. The radial
// Laplacian is in flux form,
//   (L f)_j = ((j + 1) (f_{j+1} - f_j) - j (f_j - f_{j-1})) / ((j + 1/2) dx^2),
// with no flux through the centre, f = 0 beyond the last point and Phi
// continued with its free decay. Integrals over the plane are
// sum_j 2 pi r_j dx ( ... ).
// A model is { massSquared, lambda, quarticCoefficient, repulsionStrength,
// rangeInverse, sourceStrength, frequencies }.

import { freeQuantaEnergy } from "./finite-range-solver.mjs";
import { BLOCK, curvatureAtCharges, invert, newtonAtCharges, nodeAtDeclaredFrequencies } from "./node-newton.mjs";
import { sourceOf } from "./spherical-solver.mjs";

const TWO_PI = 2 * Math.PI;

// K_0(x) = integral_0^inf exp(-x cosh t) dt, by the trapezoid rule.
export function besselK0(x) {
  if (!(x > 0)) throw new RangeError("K_0 needs a positive argument");
  const step = 0.02;
  let sum = 0.5 * Math.exp(-x);
  for (let k = 1; k < 2000; k += 1) {
    const term = Math.exp(-x * Math.cosh(k * step));
    sum += term;
    if (term < 1e-17 * sum) break;
  }
  return step * sum;
}

// Ratio Phi(r + dx) / Phi(r) of the free decay beyond the last grid point.
function freeDecay(mu, dx, r) {
  return besselK0(mu * (r + dx)) / besselK0(mu * r);
}

const lowerOf = (j, dx) => -j / ((j + 0.5) * dx * dx);
const upperOf = (j, dx) => -(j + 1) / ((j + 0.5) * dx * dx);

// Residual of the stationary equations
//   -L f_i + (m2_i - omega_i^2) f_i - 2 lambda f_j f_k + (g n + h Phi) f_i = 0,
//   -L Phi + mu^2 Phi - s n = 0,
// and a block-tridiagonal factorization of their Jacobian.
function linearize(u, model, grid) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu } = model;
  if (h > 0 && !(mu > 0)) throw new RangeError("The planar solver needs a repulsion of finite range");
  const s = sourceOf(model);
  const shifted = model.massSquared.map((value, i) => value - model.frequencies[i] ** 2);
  const decay = mu > 0 ? freeDecay(mu, dx, (N - 0.5) * dx) : 0;
  const residual = new Float64Array(N * BLOCK);
  const inverses = new Float64Array(N * BLOCK * BLOCK);
  const upper = new Float64Array(N * BLOCK * BLOCK);
  const block = new Float64Array(BLOCK * BLOCK);
  for (let j = 0; j < N; j += 1) {
    const o = BLOCK * j;
    const lower = lowerOf(j, dx);
    const above = upperOf(j, dx);
    const f = [u[o], u[o + 1], u[o + 2]];
    const p = u[o + 3];
    const n = f[0] * f[0] + f[1] * f[1] + f[2] * f[2];
    const local = g * n + h * p;
    block.fill(0);
    for (let i = 0; i < BLOCK; i += 1) {
      const left = j === 0 ? 0 : u[o - BLOCK + i];
      const right = j === N - 1 ? (i === 3 ? decay * p : 0) : u[o + BLOCK + i];
      const laplace = lower * left - (lower + above) * u[o + i] + above * right;
      if (i < 3) {
        const a = (i + 1) % 3;
        const b = (i + 2) % 3;
        residual[o + i] = laplace + shifted[i] * f[i] - 2 * lambda * f[a] * f[b] + local * f[i];
        block[i * BLOCK + i] = -(lower + above) + shifted[i] + local + 2 * g * f[i] * f[i];
        block[i * BLOCK + a] = -2 * lambda * f[b] + 2 * g * f[i] * f[a];
        block[i * BLOCK + b] = -2 * lambda * f[a] + 2 * g * f[i] * f[b];
        block[i * BLOCK + 3] = h * f[i];
      } else {
        residual[o + 3] = laplace + mu * mu * p - s * n;
        block[3 * BLOCK + 3] = -(lower + above) + mu * mu + (j === N - 1 ? above * decay : 0);
        for (let k = 0; k < 3; k += 1) block[3 * BLOCK + k] = -2 * s * f[k];
      }
    }
    if (j > 0) {
      const previous = (j - 1) * BLOCK * BLOCK;
      for (let k = 0; k < BLOCK * BLOCK; k += 1) block[k] -= lower * upper[previous + k];
    }
    const inverse = invert(block, BLOCK);
    if (!inverse) return null;
    inverses.set(inverse, j * BLOCK * BLOCK);
    const coupling = j === N - 1 ? 0 : above;
    for (let k = 0; k < BLOCK * BLOCK; k += 1) upper[j * BLOCK * BLOCK + k] = inverse[k] * coupling;
  }
  // Solver of the factorized system; the lower blocks are lowerOf(j) I.
  const solve = (rhs) => {
    const z = new Float64Array(N * BLOCK);
    const x = new Float64Array(N * BLOCK);
    const row = new Float64Array(BLOCK);
    for (let j = 0; j < N; j += 1) {
      const lower = lowerOf(j, dx);
      for (let i = 0; i < BLOCK; i += 1) row[i] = rhs[j * BLOCK + i] - (j > 0 ? lower * z[(j - 1) * BLOCK + i] : 0);
      for (let i = 0; i < BLOCK; i += 1) {
        let sum = 0;
        for (let k = 0; k < BLOCK; k += 1) sum += inverses[j * BLOCK * BLOCK + i * BLOCK + k] * row[k];
        z[j * BLOCK + i] = sum;
      }
    }
    for (let j = N - 1; j >= 0; j -= 1) {
      for (let i = 0; i < BLOCK; i += 1) {
        let value = z[j * BLOCK + i];
        if (j < N - 1) {
          for (let k = 0; k < BLOCK; k += 1) value -= upper[j * BLOCK * BLOCK + i * BLOCK + k] * x[(j + 1) * BLOCK + k];
        }
        x[j * BLOCK + i] = value;
      }
    }
    return x;
  };
  return { residual, solve };
}

// The discretization on the radius for the shared Newton solvers.
const scheme = {
  linearize,
  weight: (j, dx) => TWO_PI * (j + 0.5) * dx * dx,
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

// Envelope f_i at r_j = (j + 1/2) dx.
export function envelopes(u, grid) {
  return [0, 1, 2].map((i) => Float64Array.from({ length: grid.N }, (unused, j) => u[BLOCK * j + i]));
}

// Energy, charges and shape of a circular state.
export function measureNode(u, model, grid) {
  const { N, dx } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h } = model;
  let energy = 0;
  let mass = 0;
  let peakDensity = 0;
  const squares = [0, 0, 0];
  const rings = new Float64Array(N);
  for (let j = 0; j < N; j += 1) {
    const o = BLOCK * j;
    const area = TWO_PI * (j + 0.5) * dx * dx;
    const n = u[o] * u[o] + u[o + 1] * u[o + 1] + u[o + 2] * u[o + 2];
    let local = -2 * lambda * u[o] * u[o + 1] * u[o + 2] + 0.25 * g * n * n + 0.25 * h * n * u[o + 3];
    for (let i = 0; i < 3; i += 1) {
      local += 0.5 * (model.frequencies[i] ** 2 + model.massSquared[i]) * u[o + i] * u[o + i];
      squares[i] += area * u[o + i] * u[o + i];
      const next = j === N - 1 ? 0 : u[o + BLOCK + i];
      energy += TWO_PI * (j + 1) * 0.5 * (next - u[o + i]) ** 2;
    }
    energy += area * local;
    rings[j] = area * n;
    mass += rings[j];
    peakDensity = Math.max(peakDensity, n);
  }
  const numbers = squares.map((value, i) => model.frequencies[i] * value);
  const charges = [numbers[0] - numbers[2], numbers[1] - numbers[2]];
  let inside = 0;
  let radius90 = 0;
  for (let j = 0; j < N && radius90 === 0; j += 1) {
    inside += rings[j];
    if (inside >= 0.9 * mass) radius90 = (j + 1) * dx;
  }
  const centreDensity = u[0] * u[0] + u[1] * u[1] + u[2] * u[2];
  const free = freeQuantaEnergy(model.massSquared, charges);
  return { energy, charges, mass, peakDensity, centreDensity, radius90, energyPerFreeQuanta: energy / free };
}

// Positive envelopes that do not increase away from the centre.
function isSingleNode(u, grid) {
  let peak = 0;
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < grid.N; j += 1) {
      const value = u[BLOCK * j + i];
      if (value < -1e-9) return false;
      if (j > 0 && value > u[BLOCK * (j - 1) + i] + 1e-8) return false;
      peak = Math.max(peak, value);
    }
  }
  return peak > 1e-3;
}

// E''(Q) = d omega_a / d Q_b by central differences at fixed charges, with
// its eigenvalues.
export function energyCurvature(u, model, grid, relativeStep) {
  return curvatureAtCharges(scheme, u, model, grid, relativeStep);
}

function sechStart(grid, amplitudes, width) {
  const u = new Float64Array(BLOCK * grid.N);
  for (let j = 0; j < grid.N; j += 1) {
    const r = (j + 0.5) * grid.dx;
    for (let i = 0; i < 3; i += 1) u[BLOCK * j + i] = amplitudes[i] / Math.cosh(r / width);
  }
  return u;
}

// Node of the energy without the repulsion at the declared frequencies.
export function declaredNode(model, grid) {
  return nodeAtDeclaredFrequencies(scheme, model, grid);
}
