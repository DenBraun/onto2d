import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  count,
  evaluateInProcesses,
  loadDeclaration,
  nearestRow,
  ofSetting,
  parseArguments,
  printPotential,
  refineOptimum,
  roundAll,
  rounded,
  verifyOrWrite
} from "./runner-common.mjs";
import { addNode, axialGrid, axialLumps, axialZ, createAxialEvolver, emptyState } from "./solver/axial-evolver.mjs";
import {
  declaredNode,
  energyCurvature,
  envelopes,
  measureNode,
  negativeCount,
  sectorCounts,
  solveAtCharges
} from "./solver/spherical-solver.mjs";

// Nodes of the triad energy in three space dimensions with a repulsion
// between densities. Spherical nodes are solved radially; pairs and large
// nodes are evolved with axial symmetry. One run evaluates everything and
// writes a compact table of results; `--verify` recomputes it and compares
// within a tolerance. The potentials are evaluated in parallel processes.

const caseRoot = path.dirname(fileURLToPath(import.meta.url));
const PARAMETERS_PATH = path.join(caseRoot, "three-dimensions.json");
const EVIDENCE_PATH = path.join(caseRoot, "artifacts", "three-dimensions.json");
const BLOCK = 4;

export async function loadParameters() {
  const { parameters, nodes } = await loadDeclaration(PARAMETERS_PATH);
  return { parameters, nodes };
}

export function radialGridOf(numerics) {
  return { N: Math.round(numerics.radialExtent / numerics.radialSpacing) - 1, dx: numerics.radialSpacing, extent: numerics.radialExtent };
}

function modelOf(node, setting, frequencies = node.frequencies) {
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
// Spherical nodes.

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

  // The charge is set without the repulsion, then the repulsion is switched
  // on at fixed charge. A strong repulsion unbinds a large node, so smaller
  // start charges are tried in turn.
  start() {
    const origin = this.snapshot();
    const strength = this.setting.repulsionStrength;
    let failure = null;
    for (const multiple of this.numerics.startMultiples) {
      this.restore(origin);
      failure = this.goTo(multiple);
      if (failure) continue;
      const stages = strength > 0 ? this.numerics.switchOnStages : 0;
      for (let k = 1; k <= stages && !failure; k += 1) {
        const reason = this.advance(this.multiple, strength * k / stages);
        if (reason && reason !== "domain") failure = `${reason} while the repulsion is switched on`;
      }
      if (!failure) return null;
    }
    return failure;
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
  return { walker, rows, startMultiple: origin.multiple, lowerEnd, upperEnd };
}

// Counts of the second variation per angular momentum l; a sector l counts
// 2 l + 1 times.
function sectorTable(state, grid, numerics) {
  const counts = numerics.angularMomenta.map((l) => sectorCounts(state.u, state.model, grid, numerics.kernelTolerance, l));
  return {
    negative: counts.map((entry) => entry.negative),
    kernel: counts.map((entry) => [entry.realKernel, entry.phaseKernel]),
    total: counts.reduce((sum, entry, index) => sum + (2 * numerics.angularMomenta[index] + 1) * entry.negative, 0)
  };
}

// Count of Grillakis, Shatah and Strauss: stable when the number of negative
// directions equals the number of negative eigenvalues of E''(Q), with the
// kernel being the symmetries only: two phase rotations (l = 0) and the
// translations (l = 1).
function stableByCount(table, curvature, numerics, thresholds) {
  if (!curvature) return false;
  const kernelExpected = numerics.angularMomenta.every((l, index) => {
    const [real, phase] = table.kernel[index];
    return l === 0 ? real === 0 && phase === 2 : l === 1 ? real === 1 && phase === 0 : real === 0 && phase === 0;
  });
  const negativeCurvature = curvature.eigenvalues.filter((value) => value < 0).length;
  return kernelExpected && table.total === negativeCurvature &&
    curvature.asymmetry <= thresholds.curvatureAsymmetryMaximum * Math.abs(curvature.eigenvalues[1]);
}

// Lowest l >= 2 with a negative direction: the sphere is not the least shape.
function unstableShape(state, grid, numerics) {
  for (const l of numerics.angularMomenta) {
    if (l < 2) continue;
    const negative = negativeCount(state.u, state.model, grid, "real", l, -numerics.kernelTolerance) +
      negativeCount(state.u, state.model, grid, "phase", l, -numerics.kernelTolerance);
    if (negative > 0) return l;
  }
  return null;
}

// Least charge above the optimum at which the sphere loses its shape.
function shapeOnset(scan, optimumMultiple, grid, numerics) {
  const { walker } = scan;
  let stable = null;
  for (const row of scan.rows) {
    if (row.multiple < optimumMultiple) continue;
    const sector = unstableShape(row, grid, numerics);
    if (sector === null) {
      stable = row;
      continue;
    }
    if (!stable) return { state: row, sector };
    let low = stable;
    let high = row;
    let highSector = sector;
    while (high.multiple / low.multiple - 1 > numerics.onsetTolerance) {
      walker.restore(low);
      if (walker.advance(Math.sqrt(low.multiple * high.multiple))) break;
      const middle = walker.snapshot();
      const middleSector = unstableShape(middle, grid, numerics);
      if (middleSector === null) low = middle;
      else [high, highSector] = [middle, middleSector];
    }
    return { state: high, sector: highSector };
  }
  return null;
}

function declaredRow(node, setting, grid, numerics, thresholds) {
  const model = modelOf(node, { ...setting, repulsionStrength: 0 });
  const state = { u: declaredNode(model, grid), model };
  const measured = measureNode(state.u, model, grid);
  const table = sectorTable(state, grid, numerics);
  const curvature = energyCurvature(state.u, model, grid, numerics.curvatureStep);
  return {
    potential: node.id,
    energy: rounded(measured.energy),
    charges: roundAll(measured.charges),
    energyPerFreeQuanta: rounded(measured.energyPerFreeQuanta),
    radius90: rounded(measured.radius90),
    centreDensity: rounded(measured.centreDensity),
    negativeDirections: table.negative,
    kernel: table.kernel,
    curvature: curvature ? roundAll(curvature.eigenvalues) : null,
    stableByCount: stableByCount(table, curvature, numerics, thresholds)
  };
}

export function evaluateBranch(node, setting, grid, numerics, thresholds) {
  const scan = scanBranch(node, setting, grid, numerics);
  if (scan.failure) return { row: { potential: node.id, setting: setting.id, failure: scan.failure }, optimum: null };
  const { interior, state } = refineOptimum(scan, numerics, measureNode);
  const measured = measureNode(state.u, state.model, grid);
  const table = sectorTable(state, grid, numerics);
  const curvature = energyCurvature(state.u, state.model, grid, numerics.curvatureStep);
  const identity = measured.energy - state.model.frequencies[0] * measured.charges[0] - state.model.frequencies[1] * measured.charges[1];
  const shell = scan.rows.find((row) => row.centreToPeak < numerics.shellRatio);
  const onset = interior ? shapeOnset(scan, state.multiple, grid, numerics) : null;
  const row = {
    potential: node.id,
    setting: setting.id,
    startMultiple: rounded(scan.startMultiple),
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
    centreToPeak: rounded(measured.centreDensity / measured.peakDensity),
    identityDefect: interior ? rounded(Math.abs(identity) / measured.energy) : null,
    negativeDirections: table.negative,
    kernel: table.kernel,
    curvature: curvature ? roundAll(curvature.eigenvalues) : null,
    stableByCount: interior && stableByCount(table, curvature, numerics, thresholds),
    // In units of the optimal charge.
    hollowFrom: interior && shell ? rounded(shell.multiple / state.multiple) : null,
    shapeUnstableFrom: onset ? rounded(onset.state.multiple / state.multiple) : null,
    shapeUnstableSector: onset ? onset.sector : null,
    branchEnd: interior ? rounded(scan.rows.at(-1).multiple / state.multiple) : null
  };
  return { row, optimum: { ...state, measured, interior }, scan, onset };
}

// ---------------------------------------------------------------------------
// Dynamics with axial symmetry.

// Axial grid that holds a node of the given radius with a margin.
export function axialGridFor(numerics, radius90, halfLength) {
  return axialGrid({
    spacing: numerics.axialSpacing,
    radius: Math.max(numerics.minimumRadius, numerics.radiusFactor * radius90 + numerics.radiusMargin),
    halfLength
  });
}

// State of spherical nodes on the axis: { u, model, z, stretch, amplitude }.
export function placeNodes(grid, radialGrid, entries) {
  const state = emptyState(grid);
  for (const entry of entries) {
    const amplitude = entry.amplitude ?? 1;
    addNode(state, grid, {
      envelopes: envelopes(entry.u, radialGrid).map((values) => values.map((value) => amplitude * value)),
      dx: radialGrid.dx,
      frequencies: entry.model.frequencies,
      z: entry.z ?? 0,
      stretch: entry.stretch ?? 0
    });
  }
  return state;
}

// Two copies of a node on the axis, `factor` node radii apart.
export function pairOf(state, factor) {
  const half = 0.5 * factor * state.measured.radius90;
  return [{ ...state, z: -half }, { ...state, z: half }];
}

// Distance between the centres of the density in the two halves of the axis,
// and the root-mean-square length of the density along the axis.
export function axialShape(observed, grid) {
  const half = [{ mass: 0, moment: 0 }, { mass: 0, moment: 0 }];
  let mass = 0;
  let moment = 0;
  let second = 0;
  for (let k = 0; k < grid.Nz; k += 1) {
    const z = axialZ(grid, k);
    const value = observed.lineMass[k];
    const side = half[z < 0 ? 0 : 1];
    side.mass += value;
    side.moment += value * z;
    mass += value;
    moment += value * z;
    second += value * z * z;
  }
  const centre = moment / mass;
  return {
    separation: half[1].moment / half[1].mass - half[0].moment / half[0].mass,
    length: Math.sqrt(Math.max(0, second / mass - centre * centre))
  };
}

// Lumps that hold a share of the charge, with their first charge in units of
// `unit` and their centres.
export function fragmentsOf(observed, grid, numerics, thresholds, unit) {
  const lumps = axialLumps(observed, grid, numerics.lumpFraction)
    .filter((lump) => Math.abs(lump.charges[0]) >= thresholds.lumpChargeShareMinimum * Math.abs(observed.charges[0]));
  return { charges: lumps.map((lump) => lump.charges[0] / unit), centres: lumps.map((lump) => lump.centre) };
}

function checkConservation(first, last, thresholds, label) {
  const energyDrift = Math.abs(last.energy - first.energy) / Math.abs(first.energy);
  const chargeDrift = Math.max(...last.charges.map((value, a) => Math.abs(value - first.charges[a]) / Math.abs(first.charges[a])));
  if (energyDrift > thresholds.energyRelativeDriftMaximum || chargeDrift > thresholds.chargeRelativeDriftMaximum) {
    throw new Error(`Drift in ${label}: energy ${energyDrift}, charge ${chargeDrift}`);
  }
}

// Evolves and calls `sample(time, observed)` every `interval` until it returns
// true or the duration ends.
export function evolve(evolver, numerics, duration, sample, interval = numerics.sampleInterval) {
  const stride = Math.round(interval / numerics.timeStep);
  const steps = Math.round(duration / numerics.timeStep);
  for (let k = 1; k <= steps; k += 1) {
    evolver.step(numerics.timeStep);
    if (k % stride === 0 && sample(k * numerics.timeStep, evolver.observe())) return;
  }
}

// The node and four perturbations of it. A probe departs when the peak
// density or the length along the axis leaves a factor band.
function nodeProbes(optimum, radialGrid, numerics, thresholds) {
  const grid = axialGridFor(numerics, optimum.measured.radius90, numerics.nodeHalfLength);
  const probes = [
    { id: "unperturbed" },
    { id: "amplitude-up", amplitude: 1 + numerics.perturbationFraction },
    { id: "amplitude-down", amplitude: 1 - numerics.perturbationFraction },
    { id: "stretch", stretch: numerics.stretchFraction },
    { id: "squeeze", stretch: -numerics.stretchFraction }
  ];
  const band = numerics.shapeBandFactor;
  let reference = null;
  let worst = 1;
  const departures = probes.map((probe) => {
    const evolver = createAxialEvolver(optimum.model, grid, placeNodes(grid, radialGrid, [{ ...optimum, ...probe }]));
    const first = evolver.observe();
    reference ??= { peak: first.peakDensity, length: axialShape(first, grid).length };
    let departure = null;
    let last = first;
    evolve(evolver, numerics, numerics.nodeDuration, (time, observed) => {
      last = observed;
      for (const ratio of [observed.peakDensity / reference.peak, axialShape(observed, grid).length / reference.length]) {
        worst = Math.max(worst, ratio, 1 / ratio);
        if (ratio > band || ratio * band < 1) departure = time;
      }
      return departure !== null;
    });
    checkConservation(first, last, thresholds, `a node probe (${probe.id})`);
    return rounded(departure);
  });
  return {
    probes: probes.map((probe) => probe.id),
    departures,
    departed: departures.filter((value) => value !== null).length,
    worstExcursion: rounded(worst)
  };
}

// V(d) = G[two nodes at d] - 2 G[node], G = E - omega_1 Q_1 - omega_2 Q_2,
// of the superposed nodes, relative to the energy of the pair.
function overlapPotential(optimum, radialGrid, numerics) {
  const grid = axialGridFor(numerics, optimum.measured.radius90, numerics.pairHalfLength);
  const [w1, w2] = optimum.model.frequencies;
  const grand = (entries) => {
    const observed = createAxialEvolver(optimum.model, grid, placeNodes(grid, radialGrid, entries)).observe();
    return { value: observed.energy - w1 * observed.charges[0] - w2 * observed.charges[1], energy: observed.energy };
  };
  const single = grand([optimum]);
  return numerics.overlapSeparationFactors.map((factor) => (
    (grand(pairOf(optimum, factor)).value - 2 * single.value) / (2 * single.energy)
  ));
}

// Two nodes at rest, `factor` radii apart. The pair separates when its
// separation doubles, and merges when one lump is left for the hold time.
function releasePair(state, factor, radialGrid, numerics, thresholds) {
  const grid = axialGridFor(numerics, state.measured.radius90, numerics.pairHalfLength);
  const evolver = createAxialEvolver(state.model, grid, placeNodes(grid, radialGrid, pairOf(state, factor)));
  const first = evolver.observe();
  const start = axialShape(first, grid).separation;
  const unit = state.measured.charges[0];
  let outcome = "persists";
  let time = null;
  let last = first;
  let singleSince = fragmentsOf(first, grid, numerics, thresholds, unit).charges.length === 1 ? 0 : null;
  evolve(evolver, numerics, numerics.pairDuration, (now, observed) => {
    last = observed;
    if (axialShape(observed, grid).separation > thresholds.separatedFactor * start) {
      [outcome, time] = ["separates", now];
      return true;
    }
    if (fragmentsOf(observed, grid, numerics, thresholds, unit).charges.length === 1) {
      singleSince ??= now;
      if (now - singleSince >= numerics.mergeHoldTime) {
        [outcome, time] = ["merges", singleSince];
        return true;
      }
    } else {
      singleSince = null;
    }
    return false;
  });
  checkConservation(first, last, thresholds, "a released pair");
  return {
    factor,
    separation: rounded(start),
    outcome,
    time: rounded(time),
    lumps: roundAll(fragmentsOf(last, grid, numerics, thresholds, unit).charges)
  };
}

// The node of a walker with its measures.
const withMeasures = (walker, grid) => ({ ...walker.snapshot(), measured: measureNode(walker.u, walker.model, grid) });

// Node of the control setting at `multiple` of the declared charges:
// { failure } or { state }.
function controlNode(node, controlSetting, multiple, grid, numerics) {
  const walker = new Walker(node, controlSetting, grid, numerics);
  const failure = walker.goTo(multiple);
  return failure ? { failure } : { state: withMeasures(walker, grid) };
}

// Node of a branch at `factor` times the charge where the sphere loses its
// shape, reached from the nearest scanned node: { target, failure } or
// { target, state }.
function nodeAboveOnset(branch, factor, grid) {
  const { walker, rows } = branch.scan;
  const target = factor * branch.onset.state.multiple;
  walker.restore(nearestRow(rows, target));
  const failure = walker.goTo(target);
  return failure ? { target, failure } : { target, state: withMeasures(walker, grid) };
}

// A spherical node with the repulsion at `factor` times the charge where the
// sphere loses its shape, stretched slightly along the axis: into how many
// lumps does it break, and with which charges?
function fission(branch, factor, radialGrid, numerics, thresholds) {
  const { target, failure, state: lump } = nodeAboveOnset(branch, factor, radialGrid);
  const result = { onsetFactor: factor, multiple: rounded(target / branch.optimum.multiple) };
  if (failure) return { ...result, available: false, reason: failure };
  const grid = axialGridFor(numerics, lump.measured.radius90, numerics.fissionHalfLength);
  const evolver = createAxialEvolver(lump.model, grid, placeNodes(grid, radialGrid, [{ ...lump, stretch: numerics.fissionStretch }]));
  const first = evolver.observe();
  const unit = branch.optimum.measured.charges[0];
  const startLength = axialShape(first, grid).length;
  let last = first;
  let splitTime = null;
  let elongation = 1;
  evolve(evolver, numerics, numerics.fissionDuration, (now, observed) => {
    last = observed;
    elongation = Math.max(elongation, axialShape(observed, grid).length / startLength);
    const { centres } = fragmentsOf(observed, grid, numerics, thresholds, unit);
    if (centres.length > 1) splitTime ??= now;
    // Stop before the outer fragments reach the walls.
    return centres.some((centre) => Math.abs(centre) > 0.7 * grid.halfLength);
  });
  checkConservation(first, last, thresholds, "a fission run");
  const fragments = fragmentsOf(last, grid, numerics, thresholds, unit);
  return {
    ...result,
    available: true,
    unstableSector: unstableShape(lump, radialGrid, numerics),
    fragments: fragments.charges.length,
    fragmentCharges: roundAll(fragments.charges),
    splitTime: rounded(splitTime),
    // Largest root-mean-square length along the axis, relative to the start.
    elongation: rounded(elongation)
  };
}

// ---------------------------------------------------------------------------
// One potential: declared node, branches, and the dynamics at the optima.

export function evaluatePotential(node, parameters) {
  const { numerics, thresholds } = parameters;
  const grid = radialGridOf(numerics);
  const controlSetting = parameters.settings.find((setting) => setting.control);
  const rows = { declaredNodes: [], branches: [], nodeProbes: [], overlap: [], pairs: [], fission: [] };
  rows.declaredNodes.push(declaredRow(node, controlSetting, grid, numerics, thresholds));
  const optima = {};
  for (const setting of parameters.settings) {
    const branch = evaluateBranch(node, setting, grid, numerics, thresholds);
    rows.branches.push(branch.row);
    if (branch.row.identityDefect !== null && branch.row.identityDefect > thresholds.identityDefectMaximum) {
      throw new Error(`${node.id} ${setting.id}: E - omega.Q = ${branch.row.identityDefect} at the optimum`);
    }
    if (!branch.optimum || !branch.optimum.interior) continue;
    optima[setting.id] = branch.optimum;
    if (!setting.dynamics) continue;
    const key = { potential: node.id, setting: setting.id };
    rows.nodeProbes.push({ ...key, ...nodeProbes(branch.optimum, grid, numerics, thresholds) });
    const overlap = overlapPotential(branch.optimum, grid, numerics);
    rows.overlap.push({ ...key, values: roundAll(overlap), attractive: Math.min(...overlap) < 0 });
    for (const factor of numerics.pairSeparationFactors) {
      rows.pairs.push({ ...key, ...releasePair(branch.optimum, factor, grid, numerics, thresholds) });
    }
    for (const factor of numerics.fissionOnsetFactors) {
      rows.fission.push({
        ...key,
        ...(branch.onset ? fission(branch, factor, grid, numerics, thresholds) : { onsetFactor: factor, available: false, reason: "no shape instability on the branch" })
      });
    }
  }
  // Control: nodes of the same charge without the repulsion.
  const reference = optima[parameters.controlChargeSetting];
  if (reference) {
    const { failure, state: control } = controlNode(node, controlSetting, reference.multiple, grid, numerics);
    if (failure) throw new Error(`${node.id}: no control node (${failure})`);
    for (const factor of numerics.pairSeparationFactors) {
      rows.pairs.push({ potential: node.id, setting: controlSetting.id, ...releasePair(control, factor, grid, numerics, thresholds) });
    }
  }
  return rows;
}

// Spherical states of one potential for other tools (the animation): the
// optimum of a setting, the control node of the same charge, and a node at a
// multiple of the charge where the sphere loses its shape.
export function statesOf(node, setting, parameters, onsetFactor = null) {
  const { numerics, thresholds } = parameters;
  const grid = radialGridOf(numerics);
  const branch = evaluateBranch(node, setting, grid, numerics, thresholds);
  if (!branch.optimum) return null;
  const controlSetting = parameters.settings.find((entry) => entry.control);
  const control = controlNode(node, controlSetting, branch.optimum.multiple, grid, numerics).state ?? null;
  const lump = onsetFactor !== null && branch.onset ? nodeAboveOnset(branch, onsetFactor, grid).state ?? null : null;
  return { grid, optimum: branch.optimum, control, lump, row: branch.row };
}

export function summarize(evidence, parameters) {
  const outcomes = (rows) => Object.fromEntries(parameters.numerics.pairSeparationFactors.map((factor) => {
    const atFactor = rows.filter((row) => row.factor === factor);
    return [String(factor), {
      separates: count(atFactor, (row) => row.outcome === "separates"),
      merges: count(atFactor, (row) => row.outcome === "merges"),
      persists: count(atFactor, (row) => row.outcome === "persists")
    }];
  }));
  const [below, above] = parameters.numerics.fissionOnsetFactors;
  return {
    declaredNodes: evidence.declaredNodes.length,
    declaredStableByCount: count(evidence.declaredNodes, (row) => row.stableByCount),
    declaredAboveFreeQuanta: evidence.declaredNodes.filter((row) => row.energyPerFreeQuanta >= 1).map((row) => row.potential),
    settings: Object.fromEntries(parameters.settings.map((setting) => {
      const branches = ofSetting(evidence.branches, setting.id);
      const fissionRows = ofSetting(evidence.fission, setting.id).filter((row) => row.available);
      return [setting.id, {
        branches: branches.length,
        boundNode: count(branches, (row) => !row.failure),
        interiorOptimum: count(branches, (row) => row.interiorOptimum === true),
        stableByCount: count(branches, (row) => row.stableByCount === true),
        shapeInstabilityReached: count(branches, (row) => (row.shapeUnstableFrom ?? null) !== null),
        nodesWithoutDeparture: count(ofSetting(evidence.nodeProbes, setting.id), (row) => row.departed === 0),
        attractiveOverlap: count(ofSetting(evidence.overlap, setting.id), (row) => row.attractive),
        pairs: outcomes(ofSetting(evidence.pairs, setting.id)),
        belowOnsetTested: count(fissionRows, (row) => row.onsetFactor === below),
        belowOnsetWhole: count(fissionRows, (row) => row.onsetFactor === below && row.fragments === 1),
        aboveOnsetTested: count(fissionRows, (row) => row.onsetFactor === above),
        aboveOnsetSplit: count(fissionRows, (row) => row.onsetFactor === above && row.fragments > 1)
      }];
    })),
    bindingFractionMinimum: parameters.thresholds.bindingFractionMinimum
  };
}

export async function runThreeDimensions({ log = () => {} } = {}) {
  const { parameters, nodes } = await loadParameters();
  const evidence = { summary: null, declaredNodes: [], branches: [], nodeProbes: [], overlap: [], pairs: [], fission: [] };
  await evaluateInProcesses(fileURLToPath(import.meta.url), nodes, evidence, log);
  evidence.summary = summarize(evidence, parameters);
  return evidence;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.potential) {
    const { parameters, nodes } = await loadParameters();
    printPotential(nodes, options.potential, (node) => evaluatePotential(node, parameters));
    return;
  }
  const evidence = await runThreeDimensions({ log: (message) => process.stderr.write(`${message}\n`) });
  await verifyOrWrite(evidence, EVIDENCE_PATH, { verify: options.verify, label: "three-dimensions" });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
