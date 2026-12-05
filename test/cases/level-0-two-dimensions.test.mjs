import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createScreenedPoisson } from "../../apps/drops/field/fft.js";
import { addNode, createField } from "../../apps/drops/field/kernel.js";
import { findLumps } from "../../apps/drops/field/tracker.js";
import { compareEvidence } from "../../cases/level-0-oscillator/runner-common.mjs";
import {
  evaluateBranch,
  loadParameters,
  modelOf,
  profileOf,
  radialGridOf,
  summarize
} from "../../cases/level-0-oscillator/run-two-dimensions.mjs";
import {
  besselK0,
  declaredNode,
  measureNode,
  solveAtCharges
} from "../../cases/level-0-oscillator/solver/planar-solver.mjs";

// The full study takes minutes and is replayed by
// `npm run case:level-0:two-dimensions:verify`. These tests check the pieces
// that have an independent answer, recompute one branch, and compare the
// stored table with its declaration.

const { parameters, nodes } = await loadParameters();
const evidence = JSON.parse(await readFile(
  new URL("../../cases/level-0-oscillator/artifacts/two-dimensions.json", import.meta.url),
  "utf8"
));
const node = nodes.find((entry) => entry.id === parameters.dynamicsPotential);
const control = parameters.settings.find((entry) => entry.control);
const repulsive = parameters.settings.find((entry) => !entry.control);

// A coarse radial grid keeps the tests short.
const coarse = { N: 200, dx: 0.2 };

// The declared node with the repulsion of the study, at its declared charge.
function nodeWithRepulsion() {
  let model = modelOf(node, control);
  let u = declaredNode(model, coarse);
  const charges = measureNode(u, model, coarse).charges;
  for (let k = 1; k <= 10; k += 1) {
    const next = { ...model, repulsionStrength: repulsive.repulsionStrength * k / 10 };
    const solved = solveAtCharges(next, coarse, u, charges);
    u = solved.u;
    model = { ...next, frequencies: solved.frequencies };
  }
  return { u, model };
}

test("K_0 matches its tabulated values", () => {
  // M. Abramowitz and I. A. Stegun, Handbook of Mathematical Functions, table 9.8.
  for (const [x, expected] of [[0.1, 2.4270690247], [1, 0.4210244382], [2, 0.1138938727], [5, 0.003691098334]]) {
    assert.ok(Math.abs(besselK0(x) / expected - 1) < 1e-9, `K_0(${x}) = ${besselK0(x)}`);
  }
  assert.throws(() => besselK0(0), RangeError);
});

test("the potential of the plane solves its equation and falls like K_0 around a point", () => {
  const width = 128;
  const height = 64;
  const spacing = 0.5;
  const mu = 0.3;
  const strength = 1.7;
  const solve = createScreenedPoisson(width, height, spacing, mu, strength);
  const at = (x, y) => ((y + height) % height) * width + (x + width) % width;

  // Any density: the five-point equation holds at every cell.
  const density = new Float64Array(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) density[at(x, y)] = Math.sin(0.37 * x * y) + 0.5 * Math.cos(1.3 * x - 0.7 * y);
  }
  const phi = new Float64Array(width * height);
  solve(density, phi);
  let worst = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const laplace = (phi[at(x + 1, y)] + phi[at(x - 1, y)] + phi[at(x, y + 1)] + phi[at(x, y - 1)] - 4 * phi[at(x, y)]) / (spacing * spacing);
      worst = Math.max(worst, Math.abs(-laplace + mu * mu * phi[at(x, y)] - strength * density[at(x, y)]));
    }
  }
  assert.ok(worst < 1e-10, `residual ${worst}`);

  // One cell of unit charge: s K_0(mu r) / (2 pi) away from it.
  density.fill(0);
  density[at(40, 30)] = 1 / (spacing * spacing);
  solve(density, phi);
  for (const [dx, dy] of [[8, 0], [0, 10], [9, 7], [-12, 5]]) {
    const expected = strength * besselK0(mu * spacing * Math.hypot(dx, dy)) / (2 * Math.PI);
    const value = phi[at(40 + dx, 30 + dy)];
    assert.ok(Math.abs(value / expected - 1) < 1e-2, `at (${dx}, ${dy}): ${value} against ${expected}`);
  }
});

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

// One lump above the declared share of the peak density.
function lumpCount(field) {
  const density = field.density();
  let peak = 0;
  for (let p = 0; p < density.length; p += 1) peak = Math.max(peak, density[p]);
  return findLumps(field.width, field.height, field.spacing, density, parameters.numerics.lumpFraction * peak).length;
}

function follow(field, steps, timeStep) {
  const first = field.observe();
  let low = first.peakDensity;
  let high = first.peakDensity;
  for (let k = 1; k <= steps; k += 1) {
    field.step(timeStep);
    if (k % 10 === 0) {
      const { peakDensity } = field.observe();
      low = Math.min(low, peakDensity);
      high = Math.max(high, peakDensity);
    }
  }
  const last = field.observe();
  return {
    first,
    last,
    spread: high / low,
    energyDrift: Math.abs(last.energy / first.energy - 1),
    chargeDrift: Math.abs(last.charges[0] / first.charges[0] - 1)
  };
}

test("a circular node with the repulsion stays stationary in the plane", () => {
  const { u, model } = nodeWithRepulsion();
  const radial = measureNode(u, model, coarse);
  const field = createField({ width: 128, height: 128, spacing: 0.25, model });
  addNode(field, profileOf({ u, model }, coarse), { x: 16, y: 16 });
  const { first, spread, energyDrift, chargeDrift } = follow(field, 200, 0.1);
  // Two independent discretizations of the same state; the plane is periodic
  // and adds the potential of the neighbouring images.
  assert.ok(Math.abs(first.energy / radial.energy - 1) < 3e-3, `${first.energy} against ${radial.energy}`);
  assert.ok(Math.abs(first.charges[0] / radial.charges[0] - 1) < 3e-3);
  assert.ok(Math.abs(first.charges[1] / radial.charges[1] - 1) < 3e-3);
  assert.ok(spread < 1.02, `peak density changes by a factor ${spread}`);
  assert.ok(energyDrift < 1e-5, `energy drift ${energyDrift}`);
  assert.ok(chargeDrift < 1e-10, `charge drift ${chargeDrift}`);
  assert.equal(lumpCount(field), 1);
});

test("the numerics of the page keep the same node within the declared drifts", () => {
  const { u, model } = nodeWithRepulsion();
  const { numerics, thresholds } = parameters;
  const page = numerics.variants.find((entry) => entry.id === "page");
  const field = createField({ width: 64, height: 64, spacing: numerics.gridSpacing, model, divide: page.divide, precision: page.precision });
  addNode(field, profileOf({ u, model }, coarse), { x: 16, y: 16 });
  const { spread, energyDrift, chargeDrift } = follow(field, 200, numerics.timeStep);
  assert.ok(energyDrift < thresholds.energyRelativeDriftMaximum, `energy drift ${energyDrift}`);
  assert.ok(chargeDrift < thresholds.chargeRelativeDriftMaximum.page, `charge drift ${chargeDrift}`);
  assert.ok(spread < 1.05, `peak density changes by a factor ${spread}`);
  assert.equal(lumpCount(field), 1);
});

test("a recomputed branch reproduces its evidence row", () => {
  const { numerics } = parameters;
  const grid = radialGridOf(numerics);
  const { row, optimum } = evaluateBranch(node, repulsive, grid, numerics);
  const stored = evidence.branches.find((entry) => entry.potential === node.id && entry.setting === repulsive.id);
  assert.deepEqual(compareEvidence(row, stored), []);
  // At the least energy per charge, E = omega_1 Q_1 + omega_2 Q_2 (dE/dQ_a = omega_a).
  assert.ok(row.interiorOptimum);
  assert.ok(row.identityDefect < parameters.thresholds.identityDefectMaximum);

  // The closest released pair is two lumps before it moves: where the table
  // has one lump from the first sample, the nodes have joined.
  const field = createField({ width: numerics.gridCells, height: numerics.gridCells, spacing: numerics.gridSpacing, model: modelOf(node, repulsive) });
  const centre = 0.5 * numerics.gridCells * numerics.gridSpacing;
  const half = 0.5 * Math.min(...numerics.pairSeparationFactors) * optimum.measured.radius90;
  for (const sign of [-1, 1]) addNode(field, profileOf(optimum, grid), { x: centre + sign * half, y: centre });
  assert.equal(lumpCount(field), 2);
});

test("the stored table covers the declaration", () => {
  const { numerics, settings, thresholds } = parameters;
  const sorted = (values) => [...values].sort();
  assert.deepEqual(evidence.declaredNodes.map((row) => row.potential), nodes.map((entry) => entry.id));
  assert.deepEqual(
    sorted(evidence.branches.map((row) => `${row.potential}:${row.setting}`)),
    sorted(nodes.flatMap((entry) => settings.map((setting) => `${entry.id}:${setting.id}`)))
  );
  for (const row of evidence.branches) {
    assert.ok(row.available, `${row.potential}, ${row.setting}`);
    if (row.interiorOptimum) assert.ok(row.identityDefect < thresholds.identityDefectMaximum, `${row.potential}, ${row.setting}`);
  }
  const variants = numerics.variants.map((variant) => variant.id);
  assert.deepEqual(sorted(evidence.probes.map((row) => row.variant)), sorted(variants));
  assert.deepEqual(
    sorted(evidence.pairs.map((row) => `${row.variant}:${row.setting}:${row.factor}`)),
    sorted(variants.flatMap((variant) => settings.flatMap((setting) => numerics.pairSeparationFactors.map((factor) => `${variant}:${setting.id}:${factor}`))))
  );
  assert.deepEqual(
    sorted(evidence.fission.map((row) => `${row.variant}:${row.multiple}`)),
    sorted(variants.flatMap((variant) => numerics.fissionMultiples.map((times) => `${variant}:${times}`)))
  );
  for (const row of evidence.pairs) assert.ok(row.time <= numerics.pairDuration);
  for (const row of evidence.fission) {
    assert.ok(row.available, `${row.variant}, ${row.multiple}`);
    assert.equal(row.charges.length, row.fragments);
    assert.ok(row.time <= numerics.fissionDuration);
  }
});

test("the stored summary follows from the stored rows and holds what the report states", () => {
  const { summary } = evidence;
  assert.deepEqual(summarize(evidence), summary);
  assert.equal(summary.declaredExisting, summary.declaredNodes);
  assert.equal(summary.controlInteriorOptimum, 0);
  assert.equal(summary.repulsiveInteriorOptimum, summary.repulsiveBranches);
  assert.ok(summary.probeStaysOne);
  assert.ok(summary.pageAgrees);
  assert.deepEqual(summary.pairOutcomes, { 2.5: "merges", 3: "separates", 4: "separates" });
  assert.deepEqual(summary.fragmentsByMultiple, { 1.5: 1, 2: 1, 3: 2, 4: 3, 6: 1 });
});
