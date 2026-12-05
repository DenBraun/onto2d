import { execFile } from "node:child_process";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { addNode, createField } from "../../apps/drops/field/kernel.js";
import { findLumps } from "../../apps/drops/field/tracker.js";
import { loadDeclaration, nearestRow, refineOptimum, roundAll, rounded, verifyOrWrite } from "./runner-common.mjs";
import { declaredNode, envelopes, measureNode, solveAtCharges } from "./solver/planar-solver.mjs";

// Nodes of the triad energy in two space dimensions with a repulsion of
// finite range between densities. Circular nodes are solved radially for the
// six declared potentials. One potential is followed in time on a periodic
// grid of the plane, with the field kernel that the opening page of the site
// steps on the graphics card: once with the numerics of this study and once
// with the numerics of the page. One run evaluates everything and writes a
// compact table of results; `--verify` recomputes it and compares within a
// tolerance. The tasks are evaluated in parallel processes.

const caseRoot = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = fileURLToPath(import.meta.url);
const PARAMETERS_PATH = path.join(caseRoot, "two-dimensions.json");
const EVIDENCE_PATH = path.join(caseRoot, "artifacts", "two-dimensions.json");
const BLOCK = 4;

export async function loadParameters() {
  const { parameters, nodes } = await loadDeclaration(PARAMETERS_PATH);
  return { parameters, nodes };
}

export function radialGridOf(numerics) {
  return { N: Math.round(numerics.radialExtent / numerics.radialSpacing), dx: numerics.radialSpacing, extent: numerics.radialExtent };
}

export function modelOf(node, setting, frequencies = node.frequencies) {
  return {
    massSquared: node.massSquared,
    lambda: node.lambda,
    quarticCoefficient: node.quarticCoefficient,
    repulsionStrength: setting.repulsionStrength,
    rangeInverse: setting.rangeInverse,
    sourceStrength: setting.sourceStrength,
    frequencies: [...frequencies]
  };
}

function positive(u, grid) {
  for (let j = 0; j < grid.N; j += 1) {
    for (let i = 0; i < 3; i += 1) if (u[BLOCK * j + i] < -1e-9) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Circular nodes.

// Continuation of a node in its charge along the ray of its two charges,
// from the declared node without the repulsion.
class Walker {
  constructor(node, setting, grid, numerics) {
    Object.assign(this, { setting, grid, numerics });
    const base = modelOf(node, { ...setting, repulsionStrength: 0 });
    this.u = declaredNode(base, grid);
    if (!this.u) throw new Error(`No declared node for ${node.id}`);
    this.model = base;
    this.unit = measureNode(this.u, base, grid).charges;
    this.multiple = 1;
  }

  // Moves to `multiple` at `strength`; returns null or the reason it cannot.
  advance(multiple, strength = this.model.repulsionStrength) {
    const model = { ...this.model, repulsionStrength: strength };
    const solved = solveAtCharges(model, this.grid, this.u, this.unit.map((value) => value * multiple));
    if (!solved) return "no-solution";
    if (!positive(solved.u, this.grid)) return "sign-change";
    const limit = this.numerics.thresholdFrequencyFraction;
    if (solved.frequencies.some((w, i) => w * w >= limit * model.massSquared[i])) return "threshold";
    Object.assign(this, { u: solved.u, model: { ...model, frequencies: solved.frequencies }, multiple });
    if (measureNode(this.u, this.model, this.grid).radius90 > this.numerics.domainFraction * this.grid.extent) return "domain";
    return null;
  }

  // To `target` at the present strength; the step shrinks where Newton fails.
  goTo(target) {
    let factor = this.numerics.chargeStep;
    while (Math.abs(this.multiple - target) > 1e-12) {
      const next = target > this.multiple
        ? Math.min(target, this.multiple * factor)
        : Math.max(target, this.multiple / factor);
      const reason = this.advance(next);
      if (reason && reason !== "domain") {
        if (factor - 1 < this.numerics.minimumChargeStep) return reason;
        factor = Math.sqrt(factor);
      } else {
        factor = Math.min(this.numerics.chargeStep, factor * factor);
      }
    }
    return null;
  }

  // The repulsion is switched on in stages at the declared charge.
  start() {
    const strength = this.setting.repulsionStrength;
    const stages = strength > 0 ? this.numerics.switchOnStages : 0;
    for (let k = 1; k <= stages; k += 1) {
      const reason = this.advance(this.multiple, strength * k / stages);
      if (reason && reason !== "domain") return `${reason} while the repulsion is switched on`;
    }
    return null;
  }

  snapshot() {
    return { u: this.u, model: this.model, multiple: this.multiple };
  }

  restore(state) {
    Object.assign(this, { u: state.u, model: state.model, multiple: state.multiple });
  }
}

export function scanBranch(node, setting, grid, numerics) {
  const walker = new Walker(node, setting, grid, numerics);
  const failure = walker.start();
  if (failure) return { failure };
  const rowOf = () => {
    const measured = measureNode(walker.u, walker.model, grid);
    return { ...walker.snapshot(), ratio: measured.energyPerFreeQuanta, centreToPeak: measured.centreDensity / measured.peakDensity };
  };
  const origin = walker.snapshot();
  const rows = [rowOf()];
  const scan = (up) => {
    for (;;) {
      const next = up ? walker.multiple * numerics.chargeStep : walker.multiple / numerics.chargeStep;
      if (next < numerics.minimumMultiple || next > numerics.maximumMultiple) return "scan-limit";
      const reason = walker.advance(next);
      if (reason && reason !== "domain") return reason;
      if (up) rows.push(rowOf());
      else rows.unshift(rowOf());
      if (reason === "domain") return "domain";
    }
  };
  const lowerEnd = scan(false);
  walker.restore(origin);
  const upperEnd = scan(true);
  return { walker, rows, lowerEnd, upperEnd };
}

const withMeasures = (state, grid) => ({ ...state, measured: measureNode(state.u, state.model, grid) });

// The branch of one potential under one setting: its node of least energy
// per charge, the identity E = omega_1 Q_1 + omega_2 Q_2 that holds there, and
// where the nodes of the branch become rings.
export function evaluateBranch(node, setting, grid, numerics) {
  const scan = scanBranch(node, setting, grid, numerics);
  const row = { potential: node.id, setting: setting.id };
  if (scan.failure) return { row: { ...row, available: false, failure: scan.failure } };
  const { interior, state } = refineOptimum(scan, numerics, measureNode);
  const optimum = withMeasures(state, grid);
  const { energy, charges, radius90, energyPerFreeQuanta } = optimum.measured;
  const [w1, w2] = optimum.model.frequencies;
  const ring = scan.rows.find((entry) => entry.multiple > optimum.multiple && entry.centreToPeak < numerics.ringRatio);
  return {
    scan,
    optimum,
    row: {
      ...row,
      available: true,
      interiorOptimum: interior,
      optimumMultiple: rounded(optimum.multiple),
      energyPerFreeQuanta: rounded(energyPerFreeQuanta),
      radius90,
      frequencies: roundAll(optimum.model.frequencies),
      identityDefect: interior ? Number(Math.abs(1 - (w1 * charges[0] + w2 * charges[1]) / energy).toExponential(2)) : null,
      lowerMultiple: rounded(scan.rows[0].multiple),
      upperMultiple: rounded(scan.rows.at(-1).multiple),
      upperEnd: scan.upperEnd,
      ringFrom: ring ? Number((ring.multiple / optimum.multiple).toFixed(2)) : null
    }
  };
}

function declaredRow(node, setting, grid) {
  const model = modelOf(node, { ...setting, repulsionStrength: 0 });
  const u = declaredNode(model, grid);
  if (!u) return { potential: node.id, exists: false };
  const measured = measureNode(u, model, grid);
  return {
    potential: node.id,
    exists: true,
    energyPerFreeQuanta: rounded(measured.energyPerFreeQuanta),
    radius90: measured.radius90,
    charges: roundAll(measured.charges)
  };
}

function evaluateRadial(node, parameters) {
  const grid = radialGridOf(parameters.numerics);
  return {
    declaredNodes: [declaredRow(node, parameters.settings[0], grid)],
    branches: parameters.settings.map((setting) => evaluateBranch(node, setting, grid, parameters.numerics).row)
  };
}

// ---------------------------------------------------------------------------
// The plane.

/** A circular state as the profile that the field kernel places on its grid. */
export function profileOf(state, grid) {
  return { spacing: grid.dx, envelopes: envelopes(state.u, grid), frequencies: state.model.frequencies };
}

function planeOf(model, numerics, variant) {
  return createField({
    width: numerics.gridCells,
    height: numerics.gridCells,
    spacing: numerics.gridSpacing,
    model,
    divide: variant.divide,
    precision: variant.precision
  });
}

// Lumps that hold a share of the first charge, heaviest first, with that
// charge in units of `unit`.
function lumpsOf(field, numerics, thresholds, unit) {
  const { width, height, spacing } = field;
  const density = field.density();
  let peak = 0;
  let total = 0;
  const charge = new Float64Array(width * height);
  for (let p = 0; p < charge.length; p += 1) {
    peak = Math.max(peak, density[p]);
    charge[p] = field.numberDensity(0, p) - field.numberDensity(2, p);
    total += charge[p];
  }
  total *= spacing * spacing;
  return findLumps(width, height, spacing, density, numerics.lumpFraction * peak, [charge])
    .filter((lump) => Math.abs(lump.sums[0]) >= thresholds.lumpChargeShareMinimum * Math.abs(total))
    .map((lump) => ({ ...lump, charge: lump.sums[0] / unit }));
}

// Steps the field and hands every sample to `sample(time)`, which may stop
// the run by returning a value. Returns { time, value }; throws when the
// energy or a charge drifts beyond its threshold.
function evolve(field, numerics, thresholds, variant, duration, label, sample) {
  const first = field.observe();
  const steps = Math.round(numerics.sampleInterval / numerics.timeStep);
  let time = 0;
  let value;
  while (time < duration && value === undefined) {
    for (let k = 0; k < steps; k += 1) field.step(numerics.timeStep);
    time += numerics.sampleInterval;
    value = sample(time);
  }
  const last = field.observe();
  const energyDrift = Math.abs(last.energy - first.energy) / Math.abs(first.energy);
  const chargeDrift = Math.max(...[0, 1].map((a) => Math.abs(last.charges[a] - first.charges[a]) / Math.abs(first.charges[a])));
  if (energyDrift > thresholds.energyRelativeDriftMaximum) throw new Error(`${label}: the energy drifts by ${energyDrift.toExponential(1)}`);
  if (chargeDrift > thresholds.chargeRelativeDriftMaximum[variant.id]) throw new Error(`${label}: a charge drifts by ${chargeDrift.toExponential(1)}`);
  return { time, value };
}

const centreOf = (numerics) => 0.5 * numerics.gridCells * numerics.gridSpacing;

// Distance between two points of the periodic grid.
function distance(a, b, numerics) {
  const length = numerics.gridCells * numerics.gridSpacing;
  const wrap = (value) => value - length * Math.round(value / length);
  return Math.hypot(wrap(a.x - b.x), wrap(a.y - b.y));
}

// The node of least energy per charge, enlarged by a factor: does it stay one node?
function probe(states, parameters, variant) {
  const { numerics, thresholds } = parameters;
  const { optimum, grid, model } = states;
  const field = planeOf(model, numerics, variant);
  addNode(field, profileOf(optimum, grid), { x: centreOf(numerics), y: centreOf(numerics), amplitude: numerics.probeAmplitude });
  const unit = optimum.measured.charges[0];
  let most = 1;
  let widest = 0;
  evolve(field, numerics, thresholds, variant, numerics.probeDuration, "probe", () => {
    const lumps = lumpsOf(field, numerics, thresholds, unit);
    most = Math.max(most, lumps.length);
    widest = Math.max(widest, lumps[0].major / lumps[0].minor);
  });
  const lumps = lumpsOf(field, numerics, thresholds, unit);
  return { variant: variant.id, lumps: lumps.length, mostLumps: most, largestAxisRatio: Number(widest.toFixed(3)) };
}

// Two equal nodes at rest, `factor` node radii apart.
function releasePair(state, setting, factor, states, parameters, variant) {
  const { numerics, thresholds } = parameters;
  const field = planeOf({ ...states.model, repulsionStrength: setting.repulsionStrength }, numerics, variant);
  const half = 0.5 * factor * state.measured.radius90;
  const centre = centreOf(numerics);
  for (const sign of [-1, 1]) addNode(field, profileOf(state, states.grid), { x: centre + sign * half, y: centre });
  const unit = state.measured.charges[0];
  let merged = 0;
  const { time, value } = evolve(field, numerics, thresholds, variant, numerics.pairDuration, `pair ${setting.id} ${factor}`, () => {
    const lumps = lumpsOf(field, numerics, thresholds, unit);
    merged = lumps.length === 1 ? merged + numerics.sampleInterval : 0;
    if (merged >= numerics.mergeHoldTime) return "merges";
    if (lumps.length === 2 && distance(lumps[0], lumps[1], numerics) >= thresholds.separatedFactor * 2 * half) return "separates";
    return undefined;
  });
  return { variant: variant.id, setting: setting.id, factor, outcome: value ?? "undecided", time };
}

// A node with `times` the preferred charge, stretched: does it divide?
function fission(times, states, parameters, variant) {
  const { numerics, thresholds } = parameters;
  const row = { variant: variant.id, multiple: times };
  const walker = states.scan.walker;
  walker.restore(nearestRow(states.scan.rows, times * states.optimum.multiple));
  if (walker.goTo(times * states.optimum.multiple)) return { ...row, available: false };
  const state = withMeasures(walker.snapshot(), states.grid);
  const field = planeOf(states.model, numerics, variant);
  addNode(field, profileOf(state, states.grid), { x: centreOf(numerics), y: centreOf(numerics), stretch: numerics.fissionStretch });
  const unit = states.optimum.measured.charges[0];
  let held = 0;
  let count = 1;
  const { time } = evolve(field, numerics, thresholds, variant, numerics.fissionDuration, `fission ${times}`, () => {
    const lumps = lumpsOf(field, numerics, thresholds, unit);
    held = lumps.length === count ? held + numerics.sampleInterval : 0;
    count = lumps.length;
    return count > 1 && held >= numerics.fragmentHoldTime ? true : undefined;
  });
  const lumps = lumpsOf(field, numerics, thresholds, unit);
  return {
    ...row,
    available: true,
    ring: state.measured.centreDensity < numerics.ringRatio * state.measured.peakDensity,
    fragments: lumps.length,
    charges: lumps.map((lump) => Number(lump.charge.toFixed(2))),
    time
  };
}

// The radial states that the runs in the plane start from.
function planeStates(node, parameters) {
  const { numerics } = parameters;
  const grid = radialGridOf(numerics);
  const [control, repulsive] = [parameters.settings.find((setting) => setting.control), parameters.settings.find((setting) => !setting.control)];
  const { scan, optimum } = evaluateBranch(node, repulsive, grid, numerics);
  // Without the repulsion: the node with the charge that the repulsion prefers.
  const free = new Walker(node, control, grid, numerics);
  if (free.goTo(optimum.multiple)) throw new Error("The control node is not available");
  return { grid, scan, optimum, control, repulsive, model: modelOf(node, repulsive), controlNode: withMeasures(free.snapshot(), grid) };
}

// Tasks of the dynamics, each one run of the field.
function dynamicsTasks(parameters) {
  const { numerics } = parameters;
  const tasks = [];
  for (const variant of numerics.variants) {
    tasks.push({ id: `probe:${variant.id}`, key: "probes" });
    for (const setting of parameters.settings) {
      for (const factor of numerics.pairSeparationFactors) tasks.push({ id: `pair:${variant.id}:${setting.id}:${factor}`, key: "pairs" });
    }
    for (const times of numerics.fissionMultiples) tasks.push({ id: `fission:${variant.id}:${times}`, key: "fission" });
  }
  return tasks;
}

function evaluateDynamics(id, node, parameters) {
  const [kind, variantId, ...rest] = id.split(":");
  const variant = parameters.numerics.variants.find((entry) => entry.id === variantId);
  const states = planeStates(node, parameters);
  if (kind === "probe") return { probes: [probe(states, parameters, variant)] };
  if (kind === "pair") {
    const setting = parameters.settings.find((entry) => entry.id === rest[0]);
    const state = setting.control ? states.controlNode : states.optimum;
    return { pairs: [releasePair(state, setting, Number(rest[1]), states, parameters, variant)] };
  }
  if (kind === "fission") return { fission: [fission(Number(rest[0]), states, parameters, variant)] };
  throw new TypeError(`Unknown task ${id}`);
}

// ---------------------------------------------------------------------------

export function summarize(evidence) {
  const of = (rows, predicate) => rows.filter(predicate).length;
  const repulsive = evidence.branches.filter((row) => row.setting !== "no-repulsion");
  const control = evidence.branches.filter((row) => row.setting === "no-repulsion");
  const sameOutcome = (rows, key, fields) => {
    const signature = (variant) => JSON.stringify(rows.filter((row) => row.variant === variant).map((row) => [...key.map((name) => row[name]), ...fields.map((name) => row[name])]));
    return signature("study") === signature("page");
  };
  const study = (rows) => rows.filter((row) => row.variant === "study");
  return {
    declaredNodes: evidence.declaredNodes.length,
    declaredExisting: of(evidence.declaredNodes, (row) => row.exists),
    declaredBelowFreeQuanta: of(evidence.declaredNodes, (row) => row.exists && row.energyPerFreeQuanta < 1),
    controlBranches: control.length,
    controlInteriorOptimum: of(control, (row) => row.available && row.interiorOptimum),
    repulsiveBranches: repulsive.length,
    repulsiveInteriorOptimum: of(repulsive, (row) => row.available && row.interiorOptimum),
    largestIdentityDefect: Math.max(...repulsive.filter((row) => row.interiorOptimum).map((row) => row.identityDefect)),
    probeStaysOne: study(evidence.probes).every((row) => row.mostLumps === 1),
    controlPairsMerging: of(study(evidence.pairs), (row) => row.setting === "no-repulsion" && row.outcome === "merges"),
    controlPairs: of(study(evidence.pairs), (row) => row.setting === "no-repulsion"),
    pairOutcomes: Object.fromEntries(study(evidence.pairs).filter((row) => row.setting !== "no-repulsion").map((row) => [String(row.factor), row.outcome])),
    fragmentsByMultiple: Object.fromEntries(study(evidence.fission).map((row) => [String(row.multiple), row.fragments])),
    pageAgrees: sameOutcome(evidence.probes, [], ["mostLumps"]) &&
      sameOutcome(evidence.pairs, ["setting", "factor"], ["outcome"]) &&
      sameOutcome(evidence.fission, ["multiple"], ["fragments"])
  };
}

async function inProcesses(tasks, log) {
  const workers = Math.max(1, Math.min(6, os.cpus().length - 1));
  const results = new Array(tasks.length);
  let next = 0;
  const run = promisify(execFile);
  await Promise.all(Array.from({ length: Math.min(workers, tasks.length) }, async () => {
    while (next < tasks.length) {
      const index = next;
      next += 1;
      log(`${tasks[index].id}: started`);
      const { stdout } = await run(process.execPath, [SCRIPT, `--task=${tasks[index].id}`], { maxBuffer: 1 << 26 });
      results[index] = JSON.parse(stdout);
      log(`${tasks[index].id}: finished`);
    }
  }));
  return results;
}

async function main() {
  const { parameters, nodes } = await loadParameters();
  const task = process.argv.find((argument) => argument.startsWith("--task="))?.slice("--task=".length);
  const dynamicsNode = nodes.find((node) => node.id === parameters.dynamicsPotential);
  if (task) {
    const [kind, id] = task.split(/:(.*)/s);
    const rows = kind === "radial" ? evaluateRadial(nodes.find((node) => node.id === id), parameters) : evaluateDynamics(task, dynamicsNode, parameters);
    process.stdout.write(`${JSON.stringify(rows)}\n`);
    return;
  }
  const unknown = process.argv.slice(2).filter((argument) => argument !== "--verify");
  if (unknown.length > 0) throw new TypeError(`Unsupported argument: ${unknown[0]}`);
  const log = (message) => process.stderr.write(`${message}\n`);
  const evidence = {
    format: "onto2d-level-zero-two-dimensions",
    formatVersion: "1",
    parameters: "cases/level-0-oscillator/two-dimensions.json",
    declaredNodes: [],
    branches: [],
    probes: [],
    pairs: [],
    fission: []
  };
  const tasks = [...nodes.map((node) => ({ id: `radial:${node.id}` })), ...dynamicsTasks(parameters)];
  for (const rows of await inProcesses(tasks, log)) {
    for (const key of Object.keys(rows)) evidence[key].push(...rows[key]);
  }
  evidence.summary = summarize(evidence);
  await verifyOrWrite(evidence, EVIDENCE_PATH, { verify: process.argv.includes("--verify"), label: "Two-dimensional" });
}

if (process.argv[1] && path.resolve(process.argv[1]) === SCRIPT) await main();
