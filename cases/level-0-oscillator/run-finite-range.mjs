import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  count,
  evaluateInProcesses,
  loadDeclaration,
  ofSetting,
  parseArguments,
  printPotential,
  refineOptimum,
  roundAll,
  rounded,
  verifyOrWrite
} from "./runner-common.mjs";
import {
  createEvolver,
  declaredNode,
  energyCurvature,
  fullLineState,
  isSingleNode,
  lumps,
  measureNode,
  perturb,
  sectorCounts,
  solveAtCharges
} from "./solver/finite-range-solver.mjs";

// Nodes of the triad energy with a repulsion of finite range. One run
// evaluates everything and writes a compact table of results; `--verify`
// recomputes it and compares within a tolerance. The potentials are
// evaluated in parallel processes.

const caseRoot = path.dirname(fileURLToPath(import.meta.url));
const PARAMETERS_PATH = path.join(caseRoot, "finite-range.json");
const EVIDENCE_PATH = path.join(caseRoot, "artifacts", "finite-range.json");
const BLOCK = 4;

export async function loadParameters() {
  const { parameters, nodes, source } = await loadDeclaration(PARAMETERS_PATH);
  return { parameters, nodes, perturbations: source.charged.perturbations };
}

export function gridOf(numerics) {
  return { N: Math.round(numerics.halfWidth / numerics.spacing) + 1, dx: numerics.spacing, halfWidth: numerics.halfWidth };
}

function modelOf(node, setting, frequencies = node.frequencies) {
  return {
    massSquared: node.massSquared,
    lambda: node.lambda,
    quarticCoefficient: node.quarticCoefficient,
    repulsionStrength: setting.repulsionStrength,
    rangeInverse: setting.rangeInverse,
    frequencies: [...frequencies]
  };
}

// Slowest decay rate of the envelopes, sqrt(m2_i - omega_i^2).
const slowestDecay = (model) => Math.min(...model.massSquared.map((m2, i) => Math.sqrt(m2 - model.frequencies[i] ** 2)));

// ---------------------------------------------------------------------------
// Branch of single nodes along the ray of the declared node's charges.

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
  advance(multiple, strength = this.setting.repulsionStrength) {
    const model = { ...this.model, repulsionStrength: strength };
    const solved = solveAtCharges(model, this.grid, this.u, this.unit.map((value) => value * multiple));
    if (!solved) return "no-solution";
    if (!isSingleNode(solved.u, this.grid)) return "two-humped";
    const limit = this.numerics.thresholdFrequencyFraction;
    if (solved.frequencies.some((w, i) => w * w >= limit * model.massSquared[i])) return "threshold";
    Object.assign(this, { u: solved.u, model: { ...model, frequencies: solved.frequencies }, multiple });
    if (measureNode(this.u, this.model, this.grid).radius90 > this.numerics.domainFraction * this.grid.halfWidth) return "domain";
    return null;
  }

  // From the declared node to the start multiple without the repulsion, then
  // switch the repulsion on at fixed charge.
  // The step in the charge shrinks where Newton does not converge.
  start(target) {
    let factor = this.numerics.chargeStep;
    while (Math.abs(this.multiple - target) > 1e-12) {
      const next = target > this.multiple
        ? Math.min(target, this.multiple * factor)
        : Math.max(target, this.multiple / factor);
      const reason = this.advance(next, 0);
      if (reason && reason !== "domain") {
        if (factor - 1 < this.numerics.minimumChargeStep) return reason;
        factor = Math.sqrt(factor);
      } else {
        factor = Math.min(this.numerics.chargeStep, factor * factor);
      }
    }
    const stages = this.numerics.switchOnStages;
    for (let k = 1; k <= stages; k += 1) {
      const reason = this.advance(this.multiple, this.setting.repulsionStrength * k / stages);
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

function scanBranch(node, setting, grid, numerics) {
  const walker = new Walker(node, setting, grid, numerics);
  const failure = walker.start(numerics.startMultiple);
  if (failure) return { failure };
  const ratio = () => measureNode(walker.u, walker.model, walker.grid).energyPerFreeQuanta;
  const origin = walker.snapshot();
  const rows = [{ ...origin, ratio: ratio() }];
  let lowerEnd = "scan-limit";
  for (;;) {
    const next = walker.multiple / numerics.chargeStep;
    if (next < numerics.minimumMultiple) break;
    const reason = walker.advance(next);
    if (reason === "domain") continue;
    if (reason) {
      lowerEnd = reason;
      break;
    }
    rows.unshift({ ...walker.snapshot(), ratio: ratio() });
  }
  walker.restore(origin);
  let upperEnd = "scan-limit";
  for (;;) {
    const next = walker.multiple * numerics.chargeStep;
    if (next > numerics.maximumMultiple) break;
    const reason = walker.advance(next);
    if (reason === "domain") {
      rows.push({ ...walker.snapshot(), ratio: ratio() });
      upperEnd = "domain";
      break;
    }
    if (reason) {
      upperEnd = reason;
      break;
    }
    rows.push({ ...walker.snapshot(), ratio: ratio() });
  }
  return { walker, rows, lowerEnd, upperEnd };
}

export function evaluateBranch(node, setting, grid, numerics, thresholds) {
  const scan = scanBranch(node, setting, grid, numerics);
  if (scan.failure) return { row: { potential: node.id, setting: setting.id, failure: scan.failure }, optimum: null };
  const { interior, state } = refineOptimum(scan, numerics, measureNode);
  const measured = measureNode(state.u, state.model, grid);
  const counts = sectorCounts(state.u, state.model, grid, numerics.kernelTolerance);
  const curvature = energyCurvature(state.u, state.model, grid, numerics.curvatureStep);
  const identity = measured.energy - state.model.frequencies[0] * measured.charges[0] - state.model.frequencies[1] * measured.charges[1];
  const stableByCount = counts.negative === 0 && counts.realKernel === 1 && counts.phaseKernel === 2 &&
    curvature !== null && curvature.eigenvalues[0] > 0 &&
    curvature.asymmetry <= thresholds.curvatureAsymmetryMaximum * Math.abs(curvature.eigenvalues[1]);
  const row = {
    potential: node.id,
    setting: setting.id,
    lowerMultiple: rounded(scan.rows[0].multiple),
    lowerEnd: scan.lowerEnd,
    upperMultiple: rounded(scan.rows.at(-1).multiple),
    upperEnd: scan.upperEnd,
    interiorOptimum: interior,
    optimumMultiple: rounded(state.multiple),
    charges: roundAll(measured.charges),
    energy: rounded(measured.energy),
    energyPerFreeQuanta: rounded(measured.energyPerFreeQuanta),
    frequencies: roundAll(state.model.frequencies.slice(0, 2)),
    radius90: rounded(measured.radius90),
    peakDensity: rounded(measured.peakDensity),
    slowestDecay: rounded(slowestDecay(state.model)),
    identityDefect: interior ? rounded(Math.abs(identity) / measured.energy) : null,
    negativeDirections: counts.negative,
    kernel: [counts.realKernel, counts.phaseKernel],
    curvature: curvature ? roundAll(curvature.eigenvalues) : null,
    stableByCount
  };
  return { row, optimum: { ...state, measured, interior } };
}

// Node at the charges of another node, on the same ray, at another setting.
function nodeAtCharges(node, setting, multiple, grid, numerics) {
  const walker = new Walker(node, setting, grid, numerics);
  const failure = walker.start(multiple);
  return failure ? null : walker.snapshot();
}

// ---------------------------------------------------------------------------
// Dynamics.

function halfObservables(observed, middle, dx) {
  const halves = [{ mass: 0, moment: 0, charge1: 0, charge2: 0, peak: 0 }, { mass: 0, moment: 0, charge1: 0, charge2: 0, peak: 0 }];
  observed.density.forEach((value, p) => {
    const weight = p === middle ? 0.5 : 1;
    for (const side of p === middle ? [0, 1] : [p < middle ? 0 : 1]) {
      const half = halves[side];
      half.mass += weight * value * dx;
      half.moment += weight * value * dx * (p - middle) * dx;
      half.charge1 += weight * observed.chargeDensity[0][p];
      half.charge2 += weight * observed.chargeDensity[1][p];
      half.peak = Math.max(half.peak, value);
    }
  });
  return {
    separation: halves[1].moment / halves[1].mass - halves[0].moment / halves[0].mass,
    imbalance: [halves[1].charge1 - halves[0].charge1, halves[1].charge2 - halves[0].charge2],
    peaks: [halves[0].peak, halves[1].peak]
  };
}

function conservation(evolver, reference) {
  const observed = evolver.observe();
  const energyDrift = Math.abs(observed.energy - reference.energy) / Math.abs(reference.energy);
  const chargeDrift = Math.max(...observed.charges.map((value, a) => Math.abs(value - reference.charges[a]) / Math.abs(reference.charges[a])));
  return { observed, energyDrift, chargeDrift };
}

// Peak density and the radius about the centroid that holds 90 % of it.
function shape(density, dx) {
  let peak = 0;
  let total = 0;
  let moment = 0;
  density.forEach((value, p) => {
    peak = Math.max(peak, value);
    total += value;
    moment += value * p;
  });
  const centre = moment / total;
  const order = Array.from(density.keys()).sort((a, b) => Math.abs(a - centre) - Math.abs(b - centre) || a - b);
  let inside = 0;
  for (const p of order) {
    inside += density[p];
    if (inside >= 0.9 * total) return { peak, radius: Math.abs(p - centre) * dx };
  }
  return { peak, radius: 0 };
}

function probeDirection(perturbation, u, grid, state) {
  const direction = [0, 1, 2].map(() => new Float64Array(state.total));
  for (let p = 0; p < state.total; p += 1) {
    const x = (p - state.middle) * grid.dx;
    const j = Math.abs(p - state.middle);
    for (let i = 0; i < 3; i += 1) {
      let profile;
      if (perturbation.spatialProfile === "stationary-envelope") {
        profile = j < grid.N ? u[BLOCK * j + i] : 0;
      } else if (perturbation.spatialProfile === "squared-lorentzian-width-0.8-centered-at-1.5") {
        const y = (x - 1.5) / 0.8;
        profile = 1 / (1 + y * y) ** 2;
      } else if (perturbation.spatialProfile === "odd-squared-lorentzian-width-1-centered-at-minus-1.5") {
        const y = x + 1.5;
        profile = y / (1 + y * y) ** 2;
      } else {
        throw new TypeError(`Unsupported profile ${perturbation.spatialProfile}`);
      }
      direction[i][p] = perturbation.componentDirection[i] * profile;
    }
  }
  return direction;
}

const squaredNorm = (fields) => fields.reduce((sum, field) => sum + field.reduce((s, v) => s + v * v, 0), 0);

// The unperturbed node and the six perturbations of the charged study: the
// node departs when its peak density or radius leaves a factor-two band.
function nodeProbes(optimum, perturbations, grid, numerics, thresholds) {
  const { timeStep: dt, nodeDuration, sampleInterval, perturbationFraction, shapeBandFactor } = numerics;
  const stride = Math.round(sampleInterval / dt);
  const steps = Math.round(nodeDuration / dt);
  let departed = 0;
  let worstExcursion = 1;
  let drift = 0;
  for (const perturbation of [null, ...perturbations]) {
    const state = fullLineState([{ u: optimum.u, frequencies: optimum.model.frequencies }], grid);
    if (perturbation) {
      const direction = probeDirection(perturbation, optimum.u, grid, state);
      const scale = perturbationFraction * Math.sqrt(squaredNorm(state.re) / squaredNorm(direction));
      perturb(state, direction, perturbation.field === "imaginary", scale, optimum.model.frequencies);
    }
    const evolver = createEvolver(optimum.model, state);
    const reference = evolver.observe();
    const base = shape(reference.density, grid.dx);
    for (let k = 1; k <= steps; k += 1) {
      evolver.step(dt);
      if (k % stride !== 0) continue;
      const now = shape(evolver.observe().density, grid.dx);
      const excursion = Math.max(now.peak / base.peak, base.peak / now.peak, now.radius / base.radius, base.radius / now.radius);
      worstExcursion = Math.max(worstExcursion, excursion);
      if (!(excursion <= shapeBandFactor)) {
        departed += 1;
        break;
      }
    }
    drift = Math.max(drift, conservation(evolver, reference).energyDrift);
  }
  if (drift > thresholds.energyRelativeDriftMaximum) throw new Error(`Energy drift ${drift} in the node probes`);
  return { probes: perturbations.length + 1, departed, worstExcursion: rounded(worstExcursion) };
}

// Overlap energy of two in-phase nodes at distance d, from superposition:
// V(d) = G[pair] - 2 G[node], G = E - omega_1 Q_1 - omega_2 Q_2.
function overlapPotential(optimum, grid, numerics) {
  const extra = Math.round(Math.max(...numerics.overlapSeparationFactors) * optimum.measured.radius90 / grid.dx);
  const G = (state) => {
    const observed = createEvolver(optimum.model, state).observe();
    return observed.energy - optimum.model.frequencies[0] * observed.charges[0] - optimum.model.frequencies[1] * observed.charges[1];
  };
  const node = { u: optimum.u, frequencies: optimum.model.frequencies };
  const single = G(fullLineState([node], grid, extra));
  const pairEnergy = 2 * optimum.measured.energy;
  return numerics.overlapSeparationFactors.map((factor) => {
    const shift = Math.round(factor * optimum.measured.radius90 / (2 * grid.dx));
    const pair = fullLineState([{ ...node, shift }, { ...node, shift: -shift }], grid, extra);
    return { factor, value: (G(pair) - 2 * single) / pairEnergy };
  });
}

// Two equal in-phase nodes released at rest: they merge, separate, or neither.
function releasePair(state, grid, numerics, thresholds, halfPoints = Math.round(numerics.pairHalfWidth / grid.dx) + 1) {
  const extra = halfPoints - grid.N;
  const shift = Math.round(numerics.pairSeparationFactor * state.measured.radius90 / (2 * grid.dx));
  const node = { u: state.u, frequencies: state.model.frequencies };
  const full = fullLineState([{ ...node, shift }, { ...node, shift: -shift }], grid, extra);
  const evolver = createEvolver(state.model, full);
  const reference = evolver.observe();
  const start = halfObservables(reference, full.middle, grid.dx).separation;
  const stride = Math.round(numerics.sampleInterval / numerics.timeStep);
  const steps = Math.round(numerics.pairDuration / numerics.timeStep);
  let outcome = "persists";
  let time = null;
  for (let k = 1; k <= steps; k += 1) {
    evolver.step(numerics.timeStep);
    if (k % stride !== 0) continue;
    const observed = evolver.observe();
    const count = lumps(observed, full.middle, grid.dx, numerics.lumpFraction).length;
    const ratio = halfObservables(observed, full.middle, grid.dx).separation / start;
    if (count === 1 || ratio < thresholds.mergedFactor) outcome = "merges";
    else if (ratio > thresholds.separatedFactor) outcome = "separates";
    if (outcome !== "persists") {
      time = k * numerics.timeStep;
      break;
    }
  }
  const { energyDrift } = conservation(evolver, reference);
  if (energyDrift > thresholds.energyRelativeDriftMaximum) throw new Error(`Energy drift ${energyDrift} in a released pair`);
  return { separation: rounded(start), outcome, time: rounded(time) };
}

// A node of several optimal charges without the repulsion, evolved with it:
// into how many lumps does it break, and with which charges?
function fission(node, setting, optimum, grid, numerics, thresholds) {
  const lump = nodeAtCharges(node, { ...setting, repulsionStrength: 0 }, numerics.fissionMultiple * optimum.multiple, grid, numerics);
  if (!lump) return { lumpAvailable: false };
  const extra = Math.round(numerics.fissionHalfWidth / grid.dx) - grid.N + 1;
  const state = fullLineState([{ u: lump.u, frequencies: lump.model.frequencies }], grid, extra);
  const radius = measureNode(lump.u, lump.model, grid).radius90;
  const tilt = [0, 1, 2].map(() => new Float64Array(state.total));
  for (let i = 0; i < 3; i += 1) {
    for (let p = 0; p < state.total; p += 1) tilt[i][p] = state.re[i][p] * Math.tanh((p - state.middle) * grid.dx / radius);
  }
  perturb(state, tilt, false, numerics.fissionTilt, lump.model.frequencies);
  const evolver = createEvolver(optimum.model, state);
  const reference = evolver.observe();
  const steps = Math.round(numerics.fissionDuration / numerics.timeStep);
  for (let k = 1; k <= steps; k += 1) evolver.step(numerics.timeStep);
  const { observed, energyDrift, chargeDrift } = conservation(evolver, reference);
  if (energyDrift > thresholds.energyRelativeDriftMaximum || chargeDrift > thresholds.chargeRelativeDriftMaximum) {
    throw new Error(`Drift in a fission run: energy ${energyDrift}, charge ${chargeDrift}`);
  }
  const total = reference.charges[0];
  const found = lumps(observed, state.middle, grid.dx, numerics.lumpFraction)
    .filter((entry) => entry.charge1 / total >= thresholds.lumpChargeShareMinimum);
  return {
    lumpAvailable: true,
    fragments: found.length,
    fragmentCharges: roundAll(found.map((entry) => entry.charge1 / optimum.measured.charges[0])),
    fragmentCentres: roundAll(found.map((entry) => entry.centre)),
    chargeInFragments: rounded(found.reduce((sum, entry) => sum + entry.charge1, 0) / total)
  };
}

// Two nodes between walls: the stationary state at twice the charge, its count
// and the pair probes of the collective study.
function boxedPair(state, grid, numerics, thresholds) {
  const halfWidth = Math.round(numerics.boxFactor * state.measured.radius90 / grid.dx) * grid.dx;
  const box = { N: Math.round(halfWidth / grid.dx), dx: grid.dx, halfWidth };
  const centre = Math.round(box.N / 2);
  const seed = new Float64Array(BLOCK * box.N);
  for (let j = 0; j < box.N; j += 1) {
    for (let k = 0; k < BLOCK; k += 1) {
      const a = Math.abs(j - centre);
      const b = j + centre;
      seed[BLOCK * j + k] = (a < grid.N ? state.u[BLOCK * a + k] : 0) + (b < grid.N ? state.u[BLOCK * b + k] : 0);
    }
  }
  const solved = solveAtCharges(state.model, box, seed, state.measured.charges.map((value) => 2 * value), { maxIterations: 400 });
  if (!solved) return { halfWidth: rounded(halfWidth), stationary: false };
  const model = { ...state.model, frequencies: solved.frequencies };
  const measured = measureNode(solved.u, model, box);
  const density = (j) => solved.u[BLOCK * j] ** 2 + solved.u[BLOCK * j + 1] ** 2 + solved.u[BLOCK * j + 2] ** 2;
  const separate = density(0) < thresholds.separateLumpCentreRatio * measured.peakDensity;
  const row = {
    halfWidth: rounded(halfWidth),
    stationary: true,
    separate,
    centreToPeak: rounded(density(0) / measured.peakDensity),
    excessEnergy: rounded(measured.energy / (2 * state.measured.energy) - 1)
  };
  if (!separate) return row;
  const counts = sectorCounts(solved.u, model, box, numerics.kernelTolerance);
  const curvature = energyCurvature(solved.u, model, box, numerics.curvatureStep);
  Object.assign(row, {
    negativeDirections: counts.negative,
    kernel: [counts.realKernel, counts.phaseKernel],
    curvature: curvature ? roundAll(curvature.eigenvalues) : null
  });
  // Probes: the perturbations act oppositely on the two halves.
  const probes = ["unperturbed", "antisymmetric-amplitude", "relative-phase-one", "relative-phase-two", "stretch"];
  const departures = [];
  for (const probe of probes) {
    const full = fullLineState([{ u: solved.u, frequencies: model.frequencies }], box);
    if (probe !== "unperturbed") {
      const direction = [0, 1, 2].map(() => new Float64Array(full.total));
      for (let p = 0; p < full.total; p += 1) {
        const side = Math.sign(p - full.middle);
        for (let i = 0; i < 3; i += 1) {
          if (probe === "antisymmetric-amplitude") direction[i][p] = side * full.re[i][p];
          if (probe === "relative-phase-one" && i !== 1) direction[i][p] = (i === 0 ? side : -side) * full.re[i][p];
          if (probe === "relative-phase-two" && i !== 0) direction[i][p] = (i === 1 ? side : -side) * full.re[i][p];
          if (probe === "stretch") {
            const left = p > 0 ? full.re[i][p - 1] : 0;
            const right = p < full.total - 1 ? full.re[i][p + 1] : 0;
            direction[i][p] = -side * (right - left) / (2 * box.dx);
          }
        }
      }
      const scale = numerics.perturbationFraction * Math.sqrt(squaredNorm(full.re) / squaredNorm(direction));
      perturb(full, direction, probe.startsWith("relative-phase"), scale, model.frequencies);
    }
    const evolver = createEvolver(model, full);
    const reference = evolver.observe();
    const start = halfObservables(reference, full.middle, box.dx);
    const stride = Math.round(numerics.sampleInterval / numerics.timeStep);
    const steps = Math.round(numerics.boxDuration / numerics.timeStep);
    let departure = null;
    for (let k = 1; k <= steps && departure === null; k += 1) {
      evolver.step(numerics.timeStep);
      if (k % stride !== 0) continue;
      const now = halfObservables(evolver.observe(), full.middle, box.dx);
      const change = Math.max(...now.imbalance.map((value, a) => Math.abs(value - start.imbalance[a]) / (2 * state.measured.charges[a])));
      const separation = now.separation / start.separation;
      const peaks = now.peaks.map((value, side) => value / start.peaks[side]);
      const inside = change <= thresholds.imbalanceChangeMaximum &&
        separation <= thresholds.separationBandFactor && separation * thresholds.separationBandFactor >= 1 &&
        peaks.every((value) => value <= thresholds.peakBandFactor && value * thresholds.peakBandFactor >= 1);
      if (!inside) departure = k * numerics.timeStep;
    }
    departures.push(rounded(departure));
  }
  return { ...row, probes, departures, departed: departures.filter((value) => value !== null).length };
}

// ---------------------------------------------------------------------------

// The declared node of the charged study on its grid, against the least
// energy of free quanta that carry the same two charges.
function declaredRow(node, controlSetting, numerics) {
  const grid = { N: Math.round(numerics.declaredHalfWidth / numerics.spacing) + 1, dx: numerics.spacing };
  const model = modelOf(node, { ...controlSetting, repulsionStrength: 0 });
  const measured = measureNode(declaredNode(model, grid), model, grid);
  return {
    potential: node.id,
    energy: rounded(measured.energy),
    charges: roundAll(measured.charges),
    energyPerFreeQuanta: rounded(measured.energyPerFreeQuanta)
  };
}

// One potential: declared node, branches, and the dynamics at the optima.
export function evaluatePotential(node, parameters, perturbations) {
  const { numerics, thresholds } = parameters;
  const grid = gridOf(numerics);
  const controlSetting = parameters.settings.find((setting) => setting.control);
  const rows = { declaredNodes: [], branches: [], nodeProbes: [], overlap: [], pairs: [], fission: [], boxed: [] };
  rows.declaredNodes.push(declaredRow(node, controlSetting, numerics));
  const optima = {};
  for (const setting of parameters.settings) {
    const { row, optimum } = evaluateBranch(node, setting, grid, numerics, thresholds);
    rows.branches.push(row);
    if (row.identityDefect !== null && row.identityDefect > thresholds.identityDefectMaximum) {
      throw new Error(`${node.id} ${setting.id}: E - omega.Q = ${row.identityDefect} at the optimum`);
    }
    if (!optimum || !optimum.interior) continue;
    optima[setting.id] = optimum;
    const key = { potential: node.id, setting: setting.id };
    rows.nodeProbes.push({ ...key, ...nodeProbes(optimum, perturbations, grid, numerics, thresholds) });
    const overlap = overlapPotential(optimum, grid, numerics);
    const least = overlap.reduce((a, b) => (b.value < a.value ? b : a));
    rows.overlap.push({
      ...key,
      decayOverRange: rounded(slowestDecay(optimum.model) / setting.rangeInverse),
      values: roundAll(overlap.map((entry) => entry.value)),
      leastFactor: least.factor,
      attractive: least.value < 0
    });
    rows.pairs.push({ ...key, ...releasePair(optimum, grid, numerics, thresholds) });
    rows.fission.push({ ...key, ...fission(node, setting, optimum, grid, numerics, thresholds) });
    rows.boxed.push({ ...key, ...boxedPair(optimum, grid, numerics, thresholds) });
  }
  // Control: the same charge without the repulsion.
  const reference = optima[parameters.controlChargeSetting];
  if (reference) {
    const state = nodeAtCharges(node, controlSetting, reference.multiple, grid, numerics);
    const control = { ...state, measured: measureNode(state.u, state.model, grid) };
    const key = { potential: node.id, setting: controlSetting.id };
    rows.pairs.push({ ...key, ...releasePair(control, grid, numerics, thresholds) });
    // Between the walls the control is released, not solved for: two
    // attracting nodes are not near any stationary pair.
    const walls = Math.round(numerics.boxFactor * control.measured.radius90 / grid.dx);
    rows.boxed.push({
      ...key,
      halfWidth: rounded(walls * grid.dx),
      ...releasePair(control, grid, numerics, thresholds, walls)
    });
  }
  return rows;
}

export async function runFiniteRange({ log = () => {} } = {}) {
  const { parameters, nodes } = await loadParameters();
  const evidence = { summary: null, declaredNodes: [], branches: [], nodeProbes: [], overlap: [], pairs: [], fission: [], boxed: [] };
  await evaluateInProcesses(fileURLToPath(import.meta.url), nodes, evidence, log);
  evidence.summary = summarize(evidence, parameters);
  return evidence;
}

export function summarize(evidence, parameters) {
  const repulsive = parameters.settings.filter((setting) => !setting.control).map((setting) => setting.id);
  return {
    declaredAboveFreeQuanta: evidence.declaredNodes.filter((row) => row.energyPerFreeQuanta >= 1).map((row) => row.potential),
    settings: Object.fromEntries(parameters.settings.map((setting) => {
      const branches = ofSetting(evidence.branches, setting.id);
      return [setting.id, {
        branches: branches.length,
        interiorOptimum: count(branches, (row) => row.interiorOptimum),
        stableByCount: count(branches, (row) => row.interiorOptimum && row.stableByCount),
        nodesWithoutDeparture: count(ofSetting(evidence.nodeProbes, setting.id), (row) => row.departed === 0),
        pairsSeparate: count(ofSetting(evidence.pairs, setting.id), (row) => row.outcome === "separates"),
        pairsMerge: count(ofSetting(evidence.pairs, setting.id), (row) => row.outcome === "merges"),
        attractiveOverlap: count(ofSetting(evidence.overlap, setting.id), (row) => row.attractive),
        fissionAvailable: count(ofSetting(evidence.fission, setting.id), (row) => row.lumpAvailable),
        fissionIntoSeveral: count(ofSetting(evidence.fission, setting.id), (row) => row.fragments > 1),
        boxedPairsSeparate: count(ofSetting(evidence.boxed, setting.id), (row) => row.separate === true),
        boxedPairsPersist: count(ofSetting(evidence.boxed, setting.id), (row) => row.separate === true && row.departed === 0),
        boxedPairsMerge: count(ofSetting(evidence.boxed, setting.id), (row) => row.outcome === "merges")
      }];
    })),
    deepestAttraction: (() => {
      const values = evidence.overlap.filter((row) => repulsive.includes(row.setting)).flatMap((row) => row.values);
      return rounded(Math.min(0, ...values));
    })(),
    bindingFractionMinimum: parameters.thresholds.bindingFractionMinimum
  };
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.potential) {
    const { parameters, nodes, perturbations } = await loadParameters();
    printPotential(nodes, options.potential, (node) => evaluatePotential(node, parameters, perturbations));
    return;
  }
  const evidence = await runFiniteRange({ log: (message) => process.stderr.write(`${message}\n`) });
  await verifyOrWrite(evidence, EVIDENCE_PATH, { verify: options.verify, label: "finite-range" });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
