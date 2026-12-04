import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compareEvidence } from "../../cases/level-0-oscillator/runner-common.mjs";
import {
  evaluateBranch,
  gridOf,
  loadParameters,
  summarize
} from "../../cases/level-0-oscillator/run-finite-range.mjs";
import {
  declaredNode,
  freeQuantaEnergy,
  latticeDecay,
  measureNode,
  negativeCount
} from "../../cases/level-0-oscillator/solver/finite-range-solver.mjs";
import { inverse, jacobiEigenvalues } from "./level-0-dense-matrix.mjs";

// The full study takes minutes and is replayed by
// `npm run case:level-0:finite-range:verify`. These tests check the pieces
// that have an independent answer and recompute one branch.

const { parameters, nodes } = await loadParameters();
const evidence = JSON.parse(await readFile(
  new URL("../../cases/level-0-oscillator/artifacts/finite-range.json", import.meta.url),
  "utf8"
));
const charged = JSON.parse(await readFile(
  new URL("../../cases/level-0-oscillator/artifacts/charged-collective.json", import.meta.url),
  "utf8"
));

test("without the repulsion the solver reproduces the stored nodes of the charged study", () => {
  // Same grid as the stored study: spacing 0.125 on [-24, 24].
  const grid = { N: 193, dx: 0.125 };
  for (const node of nodes) {
    const model = {
      massSquared: node.massSquared, lambda: node.lambda, quarticCoefficient: node.quarticCoefficient,
      repulsionStrength: 0, rangeInverse: 0.1, frequencies: node.frequencies
    };
    const measured = measureNode(declaredNode(model, grid), model, grid);
    const stored = charged.nodes.find((entry) => entry.id === node.id);
    assert.ok(Math.abs(measured.energy / stored.energy - 1) < 1e-8, node.id);
    assert.ok(Math.abs(measured.charges[0] / stored.charge1 - 1) < 1e-8, node.id);
    assert.ok(Math.abs(measured.charges[1] / stored.charge2 - 1) < 1e-8, node.id);
  }
});

test("the free-quanta energy is the least over the decompositions of the two charges", () => {
  // Equal masses and equal charges: Q anti-quanta of the third field.
  assert.equal(freeQuantaEnergy([1, 1, 1], [2, 2]), 2);
  // A heavy third field: quanta of the first two fields instead.
  assert.equal(freeQuantaEnergy([1, 1, 9], [2, 2]), 4);
  // Opposite charges cannot use the third field.
  assert.equal(freeQuantaEnergy([1, 1, 1], [1, -1]), 2);
  // Brute force over N_3 on a fine grid.
  const masses = [1, 0.6, 3.2];
  for (const charges of [[0.3, 0.25], [1, -0.4], [-0.7, -1.2]]) {
    let least = Infinity;
    for (let t = -3; t <= 3; t += 1e-4) {
      least = Math.min(least, Math.sqrt(masses[0]) * Math.abs(charges[0] + t) +
        Math.sqrt(masses[1]) * Math.abs(charges[1] + t) + Math.sqrt(masses[2]) * Math.abs(t));
    }
    assert.ok(Math.abs(freeQuantaEnergy(masses, charges) - least) < 1e-3);
  }
});

test("the bordered count of negative directions matches the dense non-local second variation", () => {
  // Any state will do: the count is a property of the matrix, not of a solution.
  const grid = { N: 21, dx: 0.4 };
  const model = {
    massSquared: [1, 0.8, 1.3], lambda: 2, quarticCoefficient: 1.6,
    repulsionStrength: 1.3, rangeInverse: 0.35, frequencies: [0.45, 0.4, -0.85]
  };
  const u = new Float64Array(4 * grid.N);
  for (let j = 0; j < grid.N; j += 1) {
    const x = j * grid.dx;
    u[4 * j] = 0.7 / Math.cosh(x / 2);
    u[4 * j + 1] = 0.5 / Math.cosh(x / 1.6);
    u[4 * j + 2] = 0.9 / Math.cosh(x / 2.4);
    u[4 * j + 3] = 0.4 / Math.cosh(x / 5);
  }
  const total = 2 * grid.N - 1;
  const size = 3 * total;
  const e = -1 / (grid.dx * grid.dx);
  const { lambda, quarticCoefficient: g, repulsionStrength: h, rangeInverse: mu } = model;
  const point = (p) => {
    const o = 4 * Math.abs(p - (grid.N - 1));
    return { f: [u[o], u[o + 1], u[o + 2]], phi: u[o + 3] };
  };
  // L = -dxx + mu^2 with the free decay at both ends of the line.
  const L = new Float64Array(total * total);
  for (let p = 0; p < total; p += 1) {
    L[p * total + p] = -2 * e + mu * mu + (p === 0 || p === total - 1 ? e * latticeDecay(mu, grid.dx) : 0);
    if (p > 0) L[p * total + p - 1] = e;
    if (p < total - 1) L[p * total + p + 1] = e;
  }
  const Linverse = inverse(L, total);
  const dense = (sector) => {
    const M = new Float64Array(size * size);
    for (let p = 0; p < total; p += 1) {
      const { f, phi } = point(p);
      const n = f[0] ** 2 + f[1] ** 2 + f[2] ** 2;
      for (let i = 0; i < 3; i += 1) {
        const a = (i + 1) % 3;
        const b = (i + 2) % 3;
        const row = 3 * p + i;
        const shifted = model.massSquared[i] - model.frequencies[i] ** 2;
        if (sector === "real") {
          M[row * size + row] = -2 * e + shifted + g * n + 2 * g * f[i] ** 2 + h * phi;
          M[row * size + 3 * p + a] = -2 * lambda * f[b] + 2 * g * f[i] * f[a];
          M[row * size + 3 * p + b] = -2 * lambda * f[a] + 2 * g * f[i] * f[b];
        } else {
          M[row * size + row] = -2 * e + shifted + g * n + h * phi;
          M[row * size + 3 * p + a] = 2 * lambda * f[b];
          M[row * size + 3 * p + b] = 2 * lambda * f[a];
        }
        if (p > 0) M[row * size + row - 3] = e;
        if (p < total - 1) M[row * size + row + 3] = e;
      }
    }
    if (sector === "real") {
      for (let p = 0; p < total; p += 1) {
        for (let q = 0; q < total; q += 1) {
          const fp = point(p).f;
          const fq = point(q).f;
          for (let i = 0; i < 3; i += 1) {
            for (let k = 0; k < 3; k += 1) {
              M[(3 * p + i) * size + 3 * q + k] += 2 * h * mu * mu * fp[i] * Linverse[p * total + q] * fq[k];
            }
          }
        }
      }
    }
    return jacobiEigenvalues(M, size);
  };
  for (const sector of ["real", "phase"]) {
    const spectrum = dense(sector);
    const tried = [];
    for (const shift of [-0.9, -0.31, 0.05, 0.42, 1.1, 2.7]) {
      if (Math.min(...spectrum.map((value) => Math.abs(value - shift))) < 1e-6) continue;
      const expected = spectrum.filter((value) => value < shift).length;
      assert.equal(negativeCount(u, model, grid, sector, shift), expected, `${sector} at ${shift}`);
      tried.push(expected);
    }
    assert.ok(new Set(tried).size >= 3, `${sector}: the shifts must separate several eigenvalues`);
  }
});

test("a recomputed branch reproduces its evidence row", () => {
  const node = nodes.find((entry) => entry.id === "stiffer-quartic");
  const setting = parameters.settings.find((entry) => entry.id === "range-10");
  const { row } = evaluateBranch(node, setting, gridOf(parameters.numerics), parameters.numerics, parameters.thresholds);
  const stored = evidence.branches.find((entry) => entry.potential === node.id && entry.setting === setting.id);
  assert.deepEqual(compareEvidence(row, stored), []);
  // At the least energy per charge, E = omega_1 Q_1 + omega_2 Q_2 (dE/dQ_a = omega_a).
  assert.ok(row.interiorOptimum);
  assert.ok(row.identityDefect < parameters.thresholds.identityDefectMaximum);
});

test("the stored summary follows from the stored rows", () => {
  assert.deepEqual(summarize(evidence, parameters), evidence.summary);
});
