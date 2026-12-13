import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  compare,
  declaredRows,
  differences,
  loadParameters,
  summarize
} from "../../cases/level-1-confinement/run-confinement.mjs";
import { createEstimator, creutzRatios, loopIndex } from "../../cases/level-1-confinement/solver/sampling.mjs";
import { createChain } from "../../cases/level-1-confinement/solver/schwinger.mjs";
import { createSu2Lattice, sampleSu2 } from "../../cases/level-1-confinement/solver/su2.mjs";
import { createU1Lattice, sampleU1 } from "../../cases/level-1-confinement/solver/u1.mjs";
import { jacobiEigenvalues } from "./level-0-dense-matrix.mjs";

// The full study takes minutes and is replayed by
// `npm run case:level-1:confinement:verify`. These tests check the pieces
// that have an independent answer and recompute one row.

const parameters = await loadParameters();
const evidence = JSON.parse(await readFile(
  new URL("../../cases/level-1-confinement/artifacts/confinement.json", import.meta.url),
  "utf8"
));

const within = (estimate, expected, tolerance) => Math.abs(estimate.value - expected) <= 5 * estimate.error + tolerance;

test("an estimate of a mean carries the standard error of its bins", () => {
  const series = Array.from({ length: 40 }, (_, i) => Float64Array.of((i * 7) % 11));
  const bins = [0, 1, 2, 3].map((b) => series.slice(10 * b, 10 * b + 10).reduce((sum, entry) => sum + entry[0], 0) / 10);
  const mean = bins.reduce((a, b) => a + b, 0) / 4;
  const variance = bins.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (4 * 3);
  const estimate = createEstimator(series, 10)((values) => values[0]);
  assert.ok(Math.abs(estimate.value - mean) < 1e-12);
  assert.ok(Math.abs(estimate.error - Math.sqrt(variance)) < 1e-12);
});

test("the Creutz ratio of loops with an area law is the string tension", () => {
  const side = 4;
  const loops = new Float64Array((side + 1) ** 2);
  for (let r = 1; r <= side; r += 1) {
    for (let t = r; t <= side; t += 1) loops[loopIndex(side, r, t)] = Math.exp(-0.17 * r * t - 0.4 * (r + t) - 0.3);
  }
  const ratios = creutzRatios(createEstimator([loops, loops], 1), side);
  assert.deepEqual(Object.keys(ratios), ["2,2", "2,3", "3,3", "3,4", "4,4"]);
  for (const ratio of Object.values(ratios)) {
    assert.ok(Math.abs(ratio.value - 0.17) < 1e-12);
    assert.ok(ratio.error < 1e-12);
  }
});

test("SU(2): the cold lattice is ordered and strong coupling gives the single-plaquette mean", () => {
  const cold = createSu2Lattice({ spatial: 4, temporal: 4, beta: 2.3, seed: 1 });
  assert.deepEqual([...cold.measureLoops(2)].filter((value) => value !== 0), [1, 1, 1]);
  assert.equal(cold.polyakov(), 1);

  // To the third order in beta the mean plaquette is that of one plaquette,
  // I_2(beta) / I_1(beta) = beta / 4 - beta^3 / 96.
  const beta = 0.5;
  const sampled = sampleSu2({ spatial: 4, beta, seed: 3, thermalization: 50, measurements: 400, overrelaxations: 1, binSize: 10, maximumSide: 1 });
  assert.ok(within(sampled.plaquette, beta / 4 - beta ** 3 / 96, 1e-3), JSON.stringify(sampled.plaquette));
});

test("SU(2): a hot lattice is disordered and stays in the group", () => {
  const hot = createSu2Lattice({ spatial: 4, temporal: 4, beta: 2.3, seed: 5, hot: true });
  assert.ok(Math.abs(hot.plaquette()) < 0.1);
  for (let i = 0; i < 20; i += 1) hot.update(3);
  const plaquette = hot.plaquette();
  assert.ok(plaquette > 0.5 && plaquette < 0.7, `${plaquette}`);
});

test("U(1): the cold lattice is ordered and weak coupling gives free photons", () => {
  assert.equal(createU1Lattice({ size: 4, beta: 1, seed: 1 }).plaquette(), 1);

  // With three free modes for every six plaquettes, each plaquette holds the
  // action 1 / (4 beta).
  const beta = 10;
  const sampled = sampleU1({ size: 4, beta, seed: 7, thermalization: 100, measurements: 200, sweepsPerMeasurement: 1, binSize: 10, maximumSide: 2 });
  assert.ok(within(sampled.plaquette, 1 - 1 / (4 * beta), 2e-3), JSON.stringify(sampled.plaquette));
});

test("the chain: the ground state agrees with a dense diagonalization", () => {
  const x = 4;
  const chain = createChain({ sites: 8, x, massOverG: 0.5 });
  for (const separation of [0, 4]) {
    const external = chain.externalPair(separation);
    const size = chain.dimension;
    const matrix = new Float64Array(size * size);
    chain.diagonal(external).forEach((value, i) => {
      matrix[i * size + i] = value;
    });
    for (let i = 0; i < size; i += 1) {
      for (let n = 0; n < 7; n += 1) {
        const j = chain.hops[i * 7 + n];
        if (j >= 0) matrix[i * size + j] = x;
      }
    }
    const least = Math.min(...jacobiEigenvalues(matrix, size));
    const ground = chain.groundState(external);
    assert.ok(Math.abs(ground.energy - least) < 1e-9, `${ground.energy} against ${least}`);
    assert.ok(Math.abs(chain.energy(external, ground.state) - least) < 1e-9);
  }
});

test("the chain: with heavy matter the energy of the pair is the energy of the string", () => {
  const chain = createChain({ sites: 10, x: 4, massOverG: 20 });
  const vacuum = chain.groundState(chain.externalPair(0));
  for (const separation of [2, 4, 6]) {
    const pair = chain.groundState(chain.externalPair(separation));
    const string = separation * chain.toG;
    assert.ok(Math.abs(pair.energyG - vacuum.energyG - string) < 1e-4 * string);
  }
});

test("the comparison of estimates uses the declared statistical tolerance", () => {
  const { verification } = parameters;
  const stored = { beta: 2.4, plaquette: { value: 0.63, error: 0.0001 }, creutz: { "4,4": null } };
  const pass = { beta: 2.4, plaquette: { value: 0.6305, error: 0.00012 }, creutz: { "4,4": { value: 0.1, error: 0.5 } } };
  assert.deepEqual(differences(pass, stored, verification), []);
  assert.equal(differences({ ...pass, plaquette: { value: 0.64, error: 0.0001 } }, stored, verification).length, 1);
  assert.equal(differences({ ...pass, plaquette: { value: 0.63, error: 0.001 } }, stored, verification).length, 1);
  assert.equal(differences({ ...pass, beta: 2.5 }, stored, verification).length, 1);
});

test("the stored comparisons and summary follow from the stored rows and the published values", () => {
  assert.deepEqual(compare(evidence, parameters), evidence.comparisons);
  assert.deepEqual(summarize(evidence, parameters), evidence.summary);
  assert.deepEqual(evidence.summary.disagree, []);
});

test("the quench of the chain is reproduced", () => {
  const row = declaredRows(parameters).find((entry) => entry.id === "schwinger-quench");
  assert.deepEqual(differences([row.evaluate()], evidence.schwingerQuench, parameters.verification), []);
  const [quenched] = evidence.schwingerQuench;
  assert.equal(quenched.field[0][1], 1);
  assert.ok(quenched.normDrift < 1e-5 && quenched.energyDrift < 1e-5);
});
