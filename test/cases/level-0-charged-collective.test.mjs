import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compareEvidence } from "../../cases/level-0-oscillator/runner-common.mjs";
import {
  evaluateChargedNode,
  loadModel,
  summarize
} from "../../cases/level-0-oscillator/run-charged-collective.mjs";
import {
  blockTridiagonalNegativeCount,
  symmetricNegativeCount3,
  trueVacuumCertificateMargin
} from "../../cases/level-0-oscillator/solver/phase-c-charged-solver.mjs";

// The full study takes minutes and is replayed by
// `npm run case:level-0:charged-collective:verify`. These tests check the
// pieces that have an independent answer and recompute one node.

const model = await loadModel();
const evidence = JSON.parse(await readFile(
  new URL("../../cases/level-0-oscillator/artifacts/charged-collective.json", import.meta.url),
  "utf8"
));

// Declared potential with aligned phases, where the cubic term is most
// negative: Re(psi_1 psi_2 psi_3) <= |psi_1| |psi_2| |psi_3|.
function alignedPotential(u, { massSquared, lambda, quarticCoefficient }) {
  const squares = u[0] * u[0] + u[1] * u[1] + u[2] * u[2];
  return 0.5 * (massSquared[0] * u[0] * u[0] + massSquared[1] * u[1] * u[1] + massSquared[2] * u[2] * u[2]) -
    2 * lambda * u[0] * u[1] * u[2] +
    0.25 * quarticCoefficient * squares * squares;
}

test("the block inertia count matches closed-form spectra", () => {
  assert.equal(symmetricNegativeCount3([2, 1, 0, 2, 1, 2]), 0);
  assert.equal(symmetricNegativeCount3([-2, -1, 0, -2, -1, -2]), 3);
  assert.equal(symmetricNegativeCount3([0, 1, 1, 0, 1, 0]), 2);
  assert.equal(symmetricNegativeCount3([-1, 0, 0, 2, 0, 3]), 1);

  // A (x) I + off * (I (x) T) with T the path adjacency has the eigenvalues
  // a_j + 2 * off * cos(k * pi / (N + 1)).
  const blockEigenvalues = [2 - Math.SQRT2, 2, 2 + Math.SQRT2];
  const blockCount = 37;
  const offDiagonal = -1.7;
  const blocks = new Float64Array(6 * blockCount);
  for (let block = 0; block < blockCount; block += 1) blocks.set([2, 1, 0, 2, 1, 2], 6 * block);
  const spectrum = [];
  for (let mode = 1; mode <= blockCount; mode += 1) {
    for (const value of blockEigenvalues) {
      spectrum.push(value + 2 * offDiagonal * Math.cos(mode * Math.PI / (blockCount + 1)));
    }
  }
  const counts = [];
  for (const shift of [-7.1, -6.3, -3.1, -1.45, -0.37, 0.61, 1.9, 3.3]) {
    assert.ok(Math.min(...spectrum.map((value) => Math.abs(value + shift))) > 1e-6);
    const expected = spectrum.filter((value) => value + shift < 0).length;
    assert.equal(blockTridiagonalNegativeCount(blocks, offDiagonal, shift), expected);
    counts.push(expected);
  }
  assert.equal(counts[0], 3 * blockCount);
  assert.equal(counts[counts.length - 1], 0);
  assert.ok(new Set(counts).size >= 6);
});

test("every declared potential is bounded below by its vacuum", () => {
  for (const node of model.nodes) {
    const certificate = 27 * Math.min(...node.massSquared) * node.quarticCoefficient - 8 * node.lambda ** 2;
    assert.ok(Math.abs(trueVacuumCertificateMargin(node) - certificate) < 1e-12);
    assert.ok(certificate >= 0, `${node.id} is not vacuum-certified`);
    // Outside radius 8 lambda / (3 sqrt(3) g) the quartic term dominates the
    // cubic bound, so the cube [0, 4]^3 contains every point that could be
    // negative. The declared potential must be non-negative on all of it.
    assert.ok(8 * node.lambda / (3 * Math.sqrt(3) * node.quarticCoefficient) < 4);
    let minimum = Infinity;
    for (let a = 0; a <= 100; a += 1) {
      for (let b = 0; b <= 100; b += 1) {
        for (let c = 0; c <= 100; c += 1) {
          const value = alignedPotential([0.04 * a, 0.04 * b, 0.04 * c], node);
          if (value < minimum) minimum = value;
        }
      }
    }
    assert.equal(minimum, 0, `${node.id} potential drops below the vacuum`);
  }
});

test("a recomputed node reproduces the evidence row and an analytic continuum envelope", () => {
  const node = model.nodes.find((entry) => entry.id === "equal-effective-mass");
  const { row, values, block } = evaluateChargedNode(model, node);
  const stored = evidence.nodes.find((entry) => entry.id === node.id);
  assert.deepEqual(compareEvidence(row, stored), []);
  assert.equal(row.status, "qualified");

  const effective = node.massSquared.map((value, index) => value - node.frequencies[index] ** 2);
  assert.ok(Math.max(...effective) - Math.min(...effective) < 1e-12);
  // With one effective mass mu the three envelopes coincide and solve
  // -f'' + mu f - 2 lambda f^2 + 3 g f^3 = 0, whose first integral
  // f'^2 = mu f^2 - alpha f^3 + beta f^4 has the localized solution below.
  const mu = effective[0];
  const alpha = 4 * node.lambda / 3;
  const beta = 1.5 * node.quarticCoefficient;
  const root = Math.sqrt(alpha * alpha - 4 * beta * mu);
  const envelope = (position) => 2 * mu / (alpha + root * Math.cosh(Math.sqrt(mu) * position));

  let analyticResidual = 0;
  const step = 1e-3;
  for (let position = -6; position <= 6; position += 0.37) {
    const value = envelope(position);
    const second = (envelope(position - step) - 2 * value + envelope(position + step)) / (step * step);
    analyticResidual = Math.max(analyticResidual, Math.abs(
      -second + mu * value - 2 * node.lambda * value * value + 3 * node.quarticCoefficient * value ** 3
    ));
  }
  assert.ok(analyticResidual < 1e-6);

  const dx = 2 * block.halfWidth / block.intervals;
  let pointwise = 0;
  for (let index = 0; index < block.intervals - 1; index += 1) {
    const position = -block.halfWidth + (index + 1) * dx;
    for (const component of block.components) {
      pointwise = Math.max(pointwise, Math.abs(component[index] - envelope(position)));
    }
  }
  assert.ok(pointwise < 5e-4);

  let continuumGamma = 0;
  const quadratureStep = 1 / 512;
  for (let sample = -24 * 512; sample <= 24 * 512; sample += 1) {
    continuumGamma += 9 * envelope(sample * quadratureStep) ** 2 * quadratureStep;
  }
  const continuumPeakDensity = 3 * envelope(0) ** 2;
  assert.ok(Math.abs(continuumGamma - 8.67741) < 1e-5);
  assert.ok(Math.abs(continuumPeakDensity - 0.726290) < 1e-6);
  assert.ok(Math.abs(values.gamma_fine - continuumGamma) / continuumGamma < 5e-4);
  assert.ok(Math.abs(values.peak_density_fine - continuumPeakDensity) / continuumPeakDensity < 5e-4);
  // Second-order convergence: Richardson extrapolation of the two grids
  // removes the leading discretization error.
  const extrapolated = (4 * values.gamma_fine - values.gamma_coarse) / 3;
  assert.ok(Math.abs(extrapolated - continuumGamma) < 1e-5);
  // N_i = omega_i * integral f^2 and Gamma = 9 * integral f^2.
  const expectedCharge = (node.frequencies[0] - node.frequencies[2]) * values.gamma_fine / 9;
  assert.ok(Math.abs(values.charge_1_fine - expectedCharge) < 1e-8);
  assert.ok(Math.abs(values.charge_2_fine - expectedCharge) < 1e-8);
});

test("the evidence table is internally consistent and carries the reported result", () => {
  assert.deepEqual(summarize(evidence), evidence.summary);
  assert.deepEqual(evidence.nodes.map((node) => node.id), model.nodes.map((node) => node.id));

  // Stability count: one negative direction of the second variation is
  // compensated only if the charge response has one positive direction.
  for (const node of evidence.nodes) {
    assert.equal(node.negativeDirections, 1, node.id);
    assert.equal(
      node.failedGates.includes("charge-constrained-stability"),
      node.chargeResponsePositiveCount !== 1,
      node.id
    );
  }
  const byId = Object.fromEntries(evidence.nodes.map((node) => [node.id, node]));
  assert.equal(byId["inspected-stable-branch"].status, "qualified");
  assert.deepEqual(byId["inspected-unstable-branch"].failedGates, [
    "charge-constrained-stability",
    "unperturbed-persistence",
    "dynamic-bank"
  ]);
  // The count passes the near-threshold node; the dynamics reject it.
  assert.deepEqual(byId["near-threshold"].failedGates, ["dynamic-bank"]);
  assert.equal(evidence.summary.qualifiedNodeIds.length, 5);

  // No two-node state persists in the shared field, whatever the node.
  const states = evidence.pairs.flatMap((pair) => pair.states);
  assert.ok(states.length > 0);
  assert.ok(states.every((state) => state.status === "departs" || state.status === "no-stationary-state"));
  assert.deepEqual(evidence.summary.persistentTwoNodeStates, []);

  // Merging releases energy and the concavity of E(Q) falls with size
  // without changing sign.
  for (const fusion of evidence.fusion) {
    assert.ok(fusion.releaseFraction > 0, fusion.node);
    assert.ok(fusion.concavity.ratio > 0 && fusion.concavity.ratio < 1, fusion.node);
  }
  for (const entry of evidence.ladder) {
    const resolved = entry.steps.filter((step) => typeof step.concavity === "number");
    for (let index = 1; index < resolved.length; index += 1) {
      assert.ok(resolved[index].concavity > 0, `${entry.node} x${resolved[index].multiple}`);
      assert.ok(resolved[index].concavity < resolved[index - 1].concavity, `${entry.node} x${resolved[index].multiple}`);
    }
    assert.ok(entry.steps.every((step) => step.pair !== "collective"), entry.node);
  }
  assert.deepEqual(evidence.summary.collectives, []);

  // With each half in its own field the same pairs persist: the shared field
  // is what lets the charge flow.
  assert.ok(evidence.ownField.every((row) => row.status === "persistent"));
  assert.ok(evidence.ownField.every((row) => row.sharedFieldBoxed.length > 0), "each own-field pair has shared-field pairs in the same box to compare with");
  assert.ok(evidence.ownField.every((row) => row.sharedFieldBoxed.every((state) => state.status === "departs")));
});

test("the tolerance comparison accepts rounding noise and reports real changes", () => {
  const copy = structuredClone(evidence);
  copy.nodes[0].energy *= 1 + 1e-8;
  assert.deepEqual(compareEvidence(copy, evidence), []);
  copy.nodes[0].energy *= 1 + 1e-4;
  copy.pairs[1].states[0].status = "persistent";
  delete copy.fusion[0].mergeTime;
  const differences = compareEvidence(copy, evidence);
  assert.equal(differences.length, 3);
  assert.match(differences[0], /^evidence\.nodes\[0\]\.energy: /);
  assert.match(differences[1], /^evidence\.pairs\[1\]\.states\[0\]\.status: /);
  assert.match(differences[2], /^evidence\.fusion\[0\]\.mergeTime: present on one side only$/);
});
