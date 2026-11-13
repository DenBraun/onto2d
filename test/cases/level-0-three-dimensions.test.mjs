import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compareEvidence } from "../../cases/level-0-oscillator/runner-common.mjs";
import {
  evaluateBranch,
  loadParameters,
  placeNodes,
  radialGridOf,
  summarize
} from "../../cases/level-0-oscillator/run-three-dimensions.mjs";
import {
  axialGrid,
  axialZ,
  createAxialEvolver,
  createPotentialSolver
} from "../../cases/level-0-oscillator/solver/axial-evolver.mjs";
import { latticeDecay } from "../../cases/level-0-oscillator/solver/finite-range-solver.mjs";
import {
  declaredNode,
  freeDecay,
  measureNode,
  negativeCount,
  solveAtCharges
} from "../../cases/level-0-oscillator/solver/spherical-solver.mjs";
import { inverse, jacobiEigenvalues } from "./level-0-dense-matrix.mjs";

// The full study takes minutes and is replayed by
// `npm run case:level-0:three-dimensions:verify`. These tests check the pieces
// that have an independent answer and recompute one branch.

const { parameters, nodes } = await loadParameters();
const evidence = JSON.parse(await readFile(
  new URL("../../cases/level-0-oscillator/artifacts/three-dimensions.json", import.meta.url),
  "utf8"
));
const node = nodes.find((entry) => entry.id === "inspected-stable-branch");
const coulomb = parameters.settings.find((entry) => entry.id === "coulomb-weak");
const modelOf = (setting, strength = setting.repulsionStrength) => ({
  massSquared: node.massSquared, lambda: node.lambda, quarticCoefficient: node.quarticCoefficient,
  repulsionStrength: strength, rangeInverse: setting.rangeInverse, sourceStrength: setting.sourceStrength,
  frequencies: [...node.frequencies]
});

// A coarse radial grid keeps the tests short.
const coarse = { N: 159, dx: 0.2 };

function nodeWithRepulsion() {
  let model = modelOf(coulomb, 0);
  let u = declaredNode(model, coarse);
  const charges = measureNode(u, model, coarse).charges;
  for (let k = 1; k <= 10; k += 1) {
    const next = { ...model, repulsionStrength: coulomb.repulsionStrength * k / 10 };
    const solved = solveAtCharges(next, coarse, u, charges);
    u = solved.u;
    model = { ...next, frequencies: solved.frequencies };
  }
  return { u, model };
}

test("along a branch the energy changes by omega_1 dQ_1 + omega_2 dQ_2", () => {
  const { u, model } = nodeWithRepulsion();
  const centre = measureNode(u, model, coarse);
  const step = 1e-3;
  const at = (sign) => {
    const solved = solveAtCharges(model, coarse, u, centre.charges.map((value) => value * (1 + sign * step)));
    return measureNode(solved.u, { ...model, frequencies: solved.frequencies }, coarse);
  };
  const [plus, minus] = [at(1), at(-1)];
  const slope = (plus.energy - minus.energy) / (2 * step);
  const expected = model.frequencies[0] * centre.charges[0] + model.frequencies[1] * centre.charges[1];
  assert.ok(Math.abs(slope / expected - 1) < 1e-5, `${slope} against ${expected}`);
});

test("the count per angular momentum matches the dense non-local second variation", () => {
  // Any state will do: the count is a property of the matrix, not of a solution.
  const grid = { N: 24, dx: 0.4 };
  const model = {
    massSquared: [1, 0.8, 1.3], lambda: 2, quarticCoefficient: 1.6,
    repulsionStrength: 0.4, rangeInverse: 0.3, sourceStrength: 1.7, frequencies: [0.45, 0.4, -0.85]
  };
  const u = new Float64Array(4 * grid.N);
  for (let j = 0; j < grid.N; j += 1) {
    const r = (j + 1) * grid.dx;
    u[4 * j] = 0.9 * r / Math.cosh(r / 2);
    u[4 * j + 1] = 0.7 * r / Math.cosh(r / 1.6);
    u[4 * j + 2] = 1.1 * r / Math.cosh(r / 2.4);
    u[4 * j + 3] = 0.5 * r / Math.cosh(r / 5);
  }
  const { N, dx } = grid;
  const e = -1 / (dx * dx);
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu, sourceStrength: s } = model;
  const size = 3 * N;
  const dense = (sector, l) => {
    const L = new Float64Array(N * N);
    for (let j = 0; j < N; j += 1) {
      const r = (j + 1) * dx;
      L[j * N + j] = -2 * e + mu * mu + l * (l + 1) / (r * r) + (j === N - 1 ? e * freeDecay(l, mu, dx, r) : 0);
      if (j > 0) L[j * N + j - 1] = e;
      if (j < N - 1) L[j * N + j + 1] = e;
    }
    const Linverse = inverse(L, N);
    const M = new Float64Array(size * size);
    for (let j = 0; j < N; j += 1) {
      const r = (j + 1) * dx;
      const f = [u[4 * j], u[4 * j + 1], u[4 * j + 2]];
      const local = g * (f[0] ** 2 + f[1] ** 2 + f[2] ** 2) / (r * r) + h * u[4 * j + 3] / r + l * (l + 1) / (r * r);
      for (let i = 0; i < 3; i += 1) {
        const a = (i + 1) % 3;
        const b = (i + 2) % 3;
        const row = 3 * j + i;
        const shifted = model.massSquared[i] - model.frequencies[i] ** 2;
        if (sector === "real") {
          M[row * size + row] = -2 * e + shifted + local + 2 * g * f[i] ** 2 / (r * r);
          M[row * size + 3 * j + a] = -2 * lambda * f[b] / r + 2 * g * f[i] * f[a] / (r * r);
          M[row * size + 3 * j + b] = -2 * lambda * f[a] / r + 2 * g * f[i] * f[b] / (r * r);
        } else {
          M[row * size + row] = -2 * e + shifted + local;
          M[row * size + 3 * j + a] = 2 * lambda * f[b] / r;
          M[row * size + 3 * j + b] = 2 * lambda * f[a] / r;
        }
        if (j > 0) M[row * size + row - 3] = e;
        if (j < N - 1) M[row * size + row + 3] = e;
      }
    }
    if (sector === "real") {
      for (let j = 0; j < N; j += 1) {
        for (let k = 0; k < N; k += 1) {
          for (let i = 0; i < 3; i += 1) {
            for (let c = 0; c < 3; c += 1) {
              M[(3 * j + i) * size + 3 * k + c] += 2 * h * s * (u[4 * j + i] / ((j + 1) * dx)) * Linverse[j * N + k] * (u[4 * k + c] / ((k + 1) * dx));
            }
          }
        }
      }
    }
    return jacobiEigenvalues(M, size);
  };
  for (const l of [0, 1, 2, 3]) {
    for (const sector of ["real", "phase"]) {
      const spectrum = dense(sector, l);
      const tried = [];
      for (const shift of [-0.9, -0.31, 0.05, 0.42, 1.1, 2.7]) {
        if (Math.min(...spectrum.map((value) => Math.abs(value - shift))) < 1e-6) continue;
        const expected = spectrum.filter((value) => value < shift).length;
        assert.equal(negativeCount(u, model, grid, sector, l, shift), expected, `${sector}, l = ${l}, at ${shift}`);
        tried.push(expected);
      }
      assert.ok(new Set(tried).size >= 3, `${sector}, l = ${l}: the shifts must separate several eigenvalues`);
    }
  }
});

test("the axial potential solver reproduces the potential of a ball", () => {
  const grid = axialGrid({ spacing: 0.25, radius: 20, halfLength: 32 });
  for (const mu of [0, 0.1]) {
    const density = new Float64Array(grid.Nr * grid.Nz);
    const phi = new Float64Array(grid.Nr * grid.Nz);
    const distance = (j, k) => Math.hypot((j + 0.5) * grid.dr, axialZ(grid, k) - 3);
    const profile = (d) => 1 / (1 + Math.exp((d - 5) / 0.5));
    for (let k = 0; k < grid.Nz; k += 1) {
      for (let j = 0; j < grid.Nr; j += 1) density[k * grid.Nr + j] = profile(distance(j, k));
    }
    createPotentialSolver(grid, mu, 1)(density, phi);
    // Reference: -p'' + mu^2 p = r n on a fine radial grid, Phi = p / r.
    const dx = 0.01;
    const N = 6000;
    const e = 1 / (dx * dx);
    const decay = latticeDecay(mu, dx);
    const rhs = new Float64Array(N);
    const diagonal = new Float64Array(N);
    const p = new Float64Array(N);
    for (let j = 0; j < N; j += 1) {
      rhs[j] = (j + 1) * dx * profile((j + 1) * dx);
      diagonal[j] = 2 * e + mu * mu - (j === N - 1 ? e * decay : 0);
    }
    for (let j = 1; j < N; j += 1) {
      const w = -e / diagonal[j - 1];
      diagonal[j] += w * e;
      rhs[j] -= w * rhs[j - 1];
    }
    p[N - 1] = rhs[N - 1] / diagonal[N - 1];
    for (let j = N - 2; j >= 0; j -= 1) p[j] = (rhs[j] + e * p[j + 1]) / diagonal[j];
    let worst = 0;
    let largest = 0;
    for (let k = 0; k < grid.Nz; k += 1) {
      for (let j = 0; j < grid.Nr; j += 1) {
        const d = distance(j, k);
        if (d < 0.3) continue;
        const x = d / dx - 1;
        const cell = Math.floor(x);
        const reference = ((1 - (x - cell)) * p[cell] + (x - cell) * p[cell + 1]) / d;
        worst = Math.max(worst, Math.abs(phi[k * grid.Nr + j] - reference));
        largest = Math.max(largest, reference);
      }
    }
    assert.ok(worst < 2e-3 * largest, `mu = ${mu}: ${worst} of ${largest}`);
  }
});

test("a spherical node with the repulsion stays stationary in the axial evolution", () => {
  const { u, model } = nodeWithRepulsion();
  const radial = measureNode(u, model, coarse);
  const grid = axialGrid({ spacing: 0.25, radius: 16, halfLength: 16 });
  const evolver = createAxialEvolver(model, grid, placeNodes(grid, coarse, [{ u, model }]));
  const first = evolver.observe();
  // Two independent discretizations of the same state.
  assert.ok(Math.abs(first.energy / radial.energy - 1) < 3e-3);
  assert.ok(Math.abs(first.charges[0] / radial.charges[0] - 1) < 3e-3);
  let low = first.peakDensity;
  let high = first.peakDensity;
  for (let k = 1; k <= 200; k += 1) {
    evolver.step(0.1);
    if (k % 10 === 0) {
      const { peakDensity } = evolver.observe();
      low = Math.min(low, peakDensity);
      high = Math.max(high, peakDensity);
    }
  }
  const last = evolver.observe();
  assert.ok(high / low < 1.01, `peak density between ${low} and ${high}`);
  assert.ok(Math.abs(last.energy / first.energy - 1) < 1e-5);
  assert.ok(Math.abs(last.charges[0] / first.charges[0] - 1) < 1e-10);
});

test("a recomputed branch reproduces its evidence row", () => {
  const { row } = evaluateBranch(node, coulomb, radialGridOf(parameters.numerics), parameters.numerics, parameters.thresholds);
  const stored = evidence.branches.find((entry) => entry.potential === node.id && entry.setting === coulomb.id);
  assert.deepEqual(compareEvidence(row, stored), []);
  // At the least energy per charge, E = omega_1 Q_1 + omega_2 Q_2 (dE/dQ_a = omega_a).
  assert.ok(row.interiorOptimum);
  assert.ok(row.identityDefect < parameters.thresholds.identityDefectMaximum);
});

test("the stored summary follows from the stored rows", () => {
  assert.deepEqual(summarize(evidence, parameters), evidence.summary);
});
