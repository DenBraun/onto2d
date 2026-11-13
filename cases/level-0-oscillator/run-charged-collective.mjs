import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { rounded, verifyOrWrite } from "./runner-common.mjs";
import {
  PHASE_C_CHARGED_CONTROL_PROBE,
  evaluatePhaseCCharged,
  probeQuantityPrefix
} from "./solver/phase-c-charged-solver.mjs";
import {
  PHASE_D_CHARGED_PERTURBATION_IDS,
  PHASE_D_CONFIGURATIONS,
  PHASE_D_PAIR_SLOTS,
  PHASE_D_PROBES,
  chargedNodeQuantityIds,
  evaluatePhaseD
} from "./solver/phase-d-collective-solver.mjs";
import { evaluatePhaseDLadder } from "./solver/phase-d-ladder-solver.mjs";

// Charged nodes, two nodes in one shared field, and larger nodes on the same
// branches. One run evaluates everything and writes a compact table of
// results; `--verify` recomputes it and compares within a tolerance.

const caseRoot = path.dirname(fileURLToPath(import.meta.url));
const MODEL_PATH = path.join(caseRoot, "charged-collective.json");
const EVIDENCE_PATH = path.join(caseRoot, "artifacts", "charged-collective.json");
const RESOLUTIONS = ["base", "time_refined", "space_refined"];
const CHARGED_PROBES = [PHASE_C_CHARGED_CONTROL_PROBE, ...PHASE_D_CHARGED_PERTURBATION_IDS];
// Small values are reported by the solvers in units of 1e-6.
const SCALED = 1e6;
const STABILITY_GATE = "charge-constrained-stability";
const STATIC_COUNT_CHECKS = ["symmetry-kernel", "charge-response"];

function relativeDifference(value, reference) {
  const scale = Math.abs(reference);
  return scale === 0 ? Math.abs(value) : Math.abs(value - reference) / scale;
}

function within(value, deviation) {
  return Math.abs(value - 1) <= deviation;
}

function failedOf(checks) {
  return Object.entries(checks).filter(([, passed]) => !passed).map(([id]) => id);
}

function sameStrings(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

export async function loadModel() {
  return JSON.parse(await readFile(MODEL_PATH, "utf8"));
}

// ---------------------------------------------------------------------------
// Gates of a charged node.

// Numerical checks and necessary gates of a rotating-phase node. The same
// function judges the eight declared nodes and every larger node.
export function chargedNodeGates(values, thresholds) {
  const all = (ids, test) => ids.every((id) => test(values[id]));
  const resolutionIds = (prefix) => RESOLUTIONS.map((id) => `${prefix}_${id}`);
  // The two off-diagonal central differences approximate the same mixed
  // derivative with different stencils, so their defect is judged relative to
  // the size of the response.
  const responseScale = Math.max(
    Math.abs(values.charge_response_11),
    Math.abs(values.charge_response_12),
    Math.abs(values.charge_response_21),
    Math.abs(values.charge_response_22)
  );
  const controlPrefix = probeQuantityPrefix(PHASE_C_CHARGED_CONTROL_PROBE);
  const failedNumericalChecks = failedOf({
    stationarity: all([
      "stationarity_max_residual_coarse",
      "stationarity_max_residual_fine",
      "stationarity_max_residual_extended",
      "stationarity_max_residual_refined"
    ], (value) => value <= thresholds.stationarityMaxResidual),
    "grid-convergence":
      values.gamma_grid_relative_change <= thresholds.gammaGridRelativeChangeMaximum &&
      values.profile_grid_relative_l2 <= thresholds.profileGridRelativeL2Maximum,
    "symmetry-kernel":
      values.real_sector_near_zero_count === thresholds.realSectorNearZeroCount &&
      values.phase_sector_near_zero_count === thresholds.phaseSectorNearZeroCount,
    "charge-response":
      responseScale > 0 &&
      values.charge_response_symmetry_defect <=
        thresholds.chargeResponseRelativeSymmetryDefectMaximum * responseScale &&
      values.charge_hessian_positive_count === values.charge_hessian_positive_count_half_step,
    conservation:
      all(
        resolutionIds("dynamic_max_energy_relative_drift"),
        (value) => value <= thresholds.energyRelativeDriftMaximum
      ) &&
      all(
        resolutionIds("dynamic_max_charge_relative_drift"),
        (value) => value <= thresholds.chargeRelativeDriftMaximum
      ),
    "dynamic-refinement":
      values.dynamic_departure_pattern_agreement === thresholds.departurePatternAgreementFlag &&
      values.dynamic_time_relative_change <= thresholds.dynamicRefinementRelativeChangeMaximum &&
      values.dynamic_space_relative_change <= thresholds.dynamicRefinementRelativeChangeMaximum
  });
  const failedGates = failedOf({
    "vacuum-admissibility":
      values.true_vacuum_certificate_margin >= thresholds.trueVacuumCertificateMinimum,
    "frequency-balance": values.frequency_balance_abs <= thresholds.frequencyBalanceMaximum,
    evanescence: values.evanescence_minimum > thresholds.evanescenceMinimumExclusive,
    "nontrivial-gamma": values.gamma_fine >= thresholds.gammaMinimum,
    "nontrivial-charge": Math.max(
      Math.abs(values.charge_1_fine),
      Math.abs(values.charge_2_fine)
    ) >= thresholds.chargeMagnitudeMinimum,
    "intrinsic-localization":
      values.gamma_domain_relative_change <= thresholds.gammaDomainRelativeChangeMaximum &&
      values.support_radius_relative_change <= thresholds.supportRadiusRelativeChangeMaximum,
    [STABILITY_GATE]: values.constrained_stability_flag === thresholds.constrainedStabilityFlag,
    // The departure pattern must agree across resolutions (a numerical check
    // above), so the space-refined control decides unperturbed persistence.
    "unperturbed-persistence": values[`${controlPrefix}_departure_time_space_refined`] < 0,
    "dynamic-bank": all(
      resolutionIds("dynamic_departure_count"),
      (value) => value <= thresholds.departureCountMaximum
    )
  });
  return { failedNumericalChecks, failedGates };
}

function gateStatus(gates) {
  if (gates.failedNumericalChecks.length > 0) return "numerically-indeterminate";
  return gates.failedGates.length > 0 ? "rejected" : "qualified";
}

// Concavity of the node energy in charge: the magnitude of the negative
// eigenvalue of E''(Q) = (dQ/dOmega)^-1, from the symmetrized charge response.
// Null when the response has no negative eigenvalue.
export function chargeConcavity(values) {
  const offDiagonal = 0.5 * (values.charge_response_12 + values.charge_response_21);
  const mean = 0.5 * (values.charge_response_11 + values.charge_response_22);
  const halfDifference = 0.5 * (values.charge_response_11 - values.charge_response_22);
  const radius = Math.sqrt(halfDifference * halfDifference + offDiagonal * offDiagonal);
  const negative = mean - radius;
  return negative < 0 ? rounded(-1 / negative) : null;
}

function earliestDeparture(values, prefix) {
  let time = -1;
  let probe = null;
  for (const id of PHASE_D_PROBES) {
    const departure = values[`${prefix}_${id}_departure_time`];
    if (departure >= 0 && (time < 0 || departure < time)) {
      time = departure;
      probe = id;
    }
  }
  return { time, probe };
}

// ---------------------------------------------------------------------------
// Charged nodes.

function potentialOf(node) {
  return {
    massSquared: node.massSquared,
    lambda: node.lambda,
    quarticCoefficient: node.quarticCoefficient,
    frequencies: node.frequencies
  };
}

function chargedStudyOf(model) {
  return {
    ...model.charged.numerics,
    reportingPolicy: model.reportingPolicy,
    perturbations: model.charged.perturbations
  };
}

function chargedParameters(model, node, frequencies = node.frequencies) {
  return { scenarioId: node.id, ...chargedStudyOf(model), ...potentialOf(node), frequencies };
}

// One declared node: its gates, the quantities quoted in the report, and the
// stationary profile that seeds the later stages.
export function evaluateChargedNode(model, node) {
  const parameters = chargedParameters(model, node);
  const outcome = evaluatePhaseCCharged(parameters);
  const base = { id: node.id, control: node.control, ...potentialOf(node) };
  if (outcome === null) {
    return { row: { ...base, status: "numerically-indeterminate" }, parameters, values: null, block: null };
  }
  const { values } = outcome;
  const gates = chargedNodeGates(values, model.charged.thresholds);
  const departures = {};
  for (const probe of CHARGED_PROBES) {
    const time = values[`${probeQuantityPrefix(probe)}_departure_time_space_refined`];
    if (time >= 0) departures[probe] = time;
  }
  const stationary = outcome.visualization.stationary;
  return {
    row: {
      ...base,
      status: gateStatus(gates),
      failedGates: gates.failedGates,
      failedNumericalChecks: gates.failedNumericalChecks,
      energy: values.energy_fine,
      charge1: values.charge_1_fine,
      charge2: values.charge_2_fine,
      gamma: values.gamma_fine,
      peakDensity: values.peak_density_fine,
      supportRadius90: values.support_radius_90_fine,
      freeQuantaEnergyRatio: values.free_quanta_energy_ratio_fine,
      negativeDirections: values.real_sector_negative_count + values.phase_sector_negative_count,
      chargeResponse: [
        [values.charge_response_11, values.charge_response_12],
        [values.charge_response_21, values.charge_response_22]
      ],
      chargeResponsePositiveCount: values.charge_hessian_positive_count,
      concavity: chargeConcavity(values),
      departedProbes: values.dynamic_departure_count_space_refined,
      worstExcursion: values.dynamic_worst_shape_excursion_space_refined,
      departures
    },
    parameters,
    values,
    block: {
      scenarioId: node.id,
      halfWidth: stationary.halfWidth,
      intervals: stationary.intervals,
      components: stationary.components,
      supportRadius90: values.support_radius_90_fine,
      energy: values.energy_fine,
      charge1: values.charge_1_fine,
      charge2: values.charge_2_fine
    }
  };
}

// ---------------------------------------------------------------------------
// Two nodes in one shared field.

function evaluatePairs(model, node, charged) {
  const thresholds = model.collective.thresholds;
  const parameters = {
    scenarioId: `${node.id}-pairs`,
    kind: "pairs",
    ...model.collective.numerics,
    reportingPolicy: model.reportingPolicy,
    ...potentialOf(node),
    node: charged.block
  };
  const outcome = evaluatePhaseD(parameters);
  const base = { node: node.id, control: node.control };
  if (outcome === null) {
    return { row: { ...base, failedNumericalChecks: ["no-solution"] }, parameters, values: null };
  }
  const { values } = outcome;
  const consistent = (value, expected) =>
    relativeDifference(value, expected) <= thresholds.dependencyConsistencyRelativeMaximum;
  const failedNumericalChecks = failedOf({
    "node-polish": values.node_stationarity_residual <= thresholds.nodeStationarityMaxResidual,
    "node-consistency":
      consistent(values.node_energy, charged.block.energy) &&
      consistent(values.node_charge_1, charged.block.charge1) &&
      consistent(values.node_charge_2, charged.block.charge2)
  });

  // Displacement of two nodes released at rest, against the displacement
  // predicted from the superposition potential of one node.
  const interaction = PHASE_D_CONFIGURATIONS.map(({ id }) => {
    const predicted = values[`${id}_predicted_displacement`];
    const measured = values[`${id}_measured_displacement`];
    const resolved = Math.abs(predicted) >= thresholds.interactionResolutionMinimum;
    const ratio = resolved ? rounded(measured / predicted) : null;
    return {
      configuration: id,
      predictedDisplacement: predicted,
      measuredDisplacement: measured,
      ratio,
      agrees: resolved
        ? ratio >= thresholds.interactionRatioMinimum && ratio <= thresholds.interactionRatioMaximum
        : null
    };
  });

  const states = PHASE_D_PAIR_SLOTS.map((slot) => {
    const value = (name) => values[`${slot.id}_${name}`];
    if (value("found") !== 1) return { slot: slot.id, status: "no-stationary-state" };
    if (!slot.boxed && value("domain_separation_change") > thresholds.freePairDomainSeparationChangeMaximum) {
      return { slot: slot.id, status: "wall-dependent-state" };
    }
    const amplitudeDeparted = value("antisymmetric_amplitude_departure_time") >= 0;
    const refinedAmplitude = value("refined_amplitude_departure_time");
    const failed = failedOf({
      stationarity: value("residual") <= thresholds.pairStationarityMaxResidual,
      conservation:
        value("max_energy_relative_drift") <= thresholds.energyRelativeDriftMaximum &&
        value("max_charge_relative_drift") <= thresholds.chargeRelativeDriftMaximum,
      refinement:
        value("refined_separation") > 0 &&
        relativeDifference(value("refined_separation"), value("separation")) <=
          thresholds.refinedSeparationRelativeChangeMaximum &&
        refinedAmplitude > -2 &&
        (refinedAmplitude >= 0) === amplitudeDeparted
    });
    // Each half must carry the charges and the peak density of one node.
    const carrierClosure =
      within(value("half_charge_ratio_1"), thresholds.halfChargeRatioDeviationMaximum) &&
      within(value("half_charge_ratio_2"), thresholds.halfChargeRatioDeviationMaximum) &&
      within(value("half_peak_ratio"), thresholds.halfPeakRatioDeviationMaximum);
    const bankPassed =
      value("departure_count") <= thresholds.pairDepartureCountMaximum &&
      value("refined_control_departure_time") < 0 &&
      refinedAmplitude < 0;
    const earliest = earliestDeparture(values, slot.id);
    return {
      slot: slot.id,
      status: failed.length > 0
        ? "numerically-indeterminate"
        : !carrierClosure
          ? "not-a-two-node-state"
          : bankPassed ? "persistent" : "departs",
      separation: value("separation"),
      departureCount: value("departure_count"),
      earliestDepartureTime: earliest.time,
      earliestDepartureProbe: earliest.probe
    };
  });
  return { row: { ...base, failedNumericalChecks, interaction, states }, parameters, values };
}

function largeNodeParameters(model, node, charged, multiple) {
  return {
    scenarioId: `${node.id}-x${multiple}`,
    kind: "fusion",
    ...model.collective.numerics,
    chargeMultiple: multiple,
    chargedStudy: chargedStudyOf(model),
    reportingPolicy: model.reportingPolicy,
    ...potentialOf(node),
    node: charged.block
  };
}

// The node of `multiple` times the charge on the symmetric branch: its gates,
// and the merger of that many in-phase nodes.
function evaluateLargeNode(model, node, charged, multiple) {
  const parameters = largeNodeParameters(model, node, charged, multiple);
  const outcome = evaluatePhaseD(parameters);
  if (outcome === null) return { parameters, values: null, gateValues: null, gates: null };
  const { values } = outcome;
  const gateValues = values.large_node_gates_available === 1
    ? Object.fromEntries(
      chargedNodeQuantityIds(PHASE_D_CHARGED_PERTURBATION_IDS).map((id) => [id, values[`large_node_${id}`]])
    )
    : null;
  return {
    parameters,
    values,
    gateValues,
    gates: gateValues === null ? null : chargedNodeGates(gateValues, model.charged.thresholds)
  };
}

function evaluateFusion(model, node, charged, large, pairValues) {
  const thresholds = model.collective.thresholds;
  const base = { node: node.id, control: node.control };
  if (large.values === null) return { ...base, failedNumericalChecks: ["no-solution"] };
  const { values, gateValues, gates } = large;
  const multiple = model.collective.numerics.chargeMultiple;

  // The charged solver, run at the frequency found for the larger node, is an
  // independent check of that node. Its continuation does not reach every
  // node close to the droplet limit; then the check is unavailable.
  const frequency = values.large_frequency_base + values.large_frequency_offset / SCALED;
  const cross = evaluatePhaseCCharged(
    chargedParameters(model, node, [frequency, frequency, -2 * frequency])
  );
  let chargedSolverAgreement = "unavailable";
  if (cross !== null && gateValues !== null) {
    chargedSolverAgreement = Object.keys(gateValues).every((id) =>
      id.startsWith("stationarity_max_residual") ||
      Math.abs(gateValues[id] - cross.values[id]) <=
        thresholds.crossSolverAgreementMaximum *
          Math.max(1, Math.abs(gateValues[id]), Math.abs(cross.values[id])))
      ? "agrees"
      : "disagrees";
  }

  const consistent = (value, expected) =>
    relativeDifference(value, expected) <= thresholds.dependencyConsistencyRelativeMaximum;
  const failedNumericalChecks = failedOf({
    "node-polish": values.node_stationarity_residual <= thresholds.nodeStationarityMaxResidual,
    "node-consistency":
      consistent(values.node_energy, charged.block.energy) &&
      consistent(values.node_charge_1, charged.block.charge1),
    "large-node":
      values.large_stationarity_residual <= thresholds.nodeStationarityMaxResidual &&
      relativeDifference(values.large_charge_ratio, multiple) <=
        thresholds.chargeMultipleRelativeDeviationMaximum,
    "charged-solver-agreement": chargedSolverAgreement !== "disagrees",
    conservation:
      values.fusion_max_energy_relative_drift <= thresholds.energyRelativeDriftMaximum &&
      values.fusion_max_charge_relative_drift <= thresholds.chargeRelativeDriftMaximum,
    refinement:
      Math.abs(values.fusion_minimum_lump_share - values.fusion_refined_minimum_lump_share) <=
        thresholds.lumpShareRefinementChangeMaximum
  });

  const nodeConcavity = chargeConcavity(charged.values);
  const largeConcavity = gateValues === null ? null : chargeConcavity(gateValues);
  // Charge exchange: the mixed pair of larger nodes against the mixed pair of
  // the node itself, under the same relative-phase probe.
  const nodePairExists = pairValues !== null && pairValues.free_mixed_found === 1 &&
    pairValues.free_mixed_domain_separation_change <= thresholds.freePairDomainSeparationChangeMaximum;
  const largePairExists = values.large_pair_found === 1 &&
    values.large_pair_domain_separation_change <= thresholds.freePairDomainSeparationChangeMaximum;
  return {
    ...base,
    failedNumericalChecks,
    largeNode: gates === null ? "unavailable" : gateStatus(gates),
    chargedSolverAgreement,
    largeFrequency: values.large_frequency,
    releaseFraction: values.fusion_release_fraction,
    mergeTime: values.fusion_merge_time,
    minimumLumpShare: values.fusion_minimum_lump_share,
    refinedMinimumLumpShare: values.fusion_refined_minimum_lump_share,
    concavity: {
      node: nodeConcavity,
      large: largeConcavity,
      ratio: nodeConcavity === null || largeConcavity === null ? null : rounded(largeConcavity / nodeConcavity)
    },
    freeQuantaEnergyRatio: {
      node: charged.values.free_quanta_energy_ratio_fine,
      large: gateValues === null ? null : gateValues.free_quanta_energy_ratio_fine
    },
    boundModes: {
      node: values.node_bound_mode_count_real + values.node_bound_mode_count_phase,
      large: values.large_bound_mode_count_real + values.large_bound_mode_count_phase
    },
    mixedPairPhaseDeparture: {
      node: nodePairExists ? pairValues.free_mixed_relative_phase_one_departure_time : null,
      large: largePairExists ? values.large_pair_phase_departure_time : null
    }
  };
}

// ---------------------------------------------------------------------------
// Larger nodes and the own-field control.

// Status of a larger node from the gates of a charged node.
function ladderNodeStatus(gates) {
  if (gates === null) return "unavailable";
  if (gates.failedNumericalChecks.length === 0 && gates.failedGates.length === 0) return "qualified";
  // Marginal: the only failures belong to the static count group, as when the
  // soft size mode of a large node enters the kernel tolerance.
  if (
    sameStrings(gates.failedGates, [STABILITY_GATE]) &&
    gates.failedNumericalChecks.every((id) => STATIC_COUNT_CHECKS.includes(id))
  ) return "marginal";
  return "rejected";
}

// Concavity of the node energy in charge at fixed charge: minus the negative
// symmetrized eigenvalue of dOmega/dQ, accepted when the half step agrees.
function ladderConcavity(values, thresholds) {
  const negative = values.frequency_response_negative_eigenvalue_scaled / SCALED;
  const halfStep = values.frequency_response_negative_eigenvalue_half_step_scaled / SCALED;
  const floor = thresholds.concavityResolutionFloor;
  if (!(negative < -floor) || !(halfStep < -floor)) return { value: floor, resolution: "below-floor" };
  if (Math.abs(negative - halfStep) > thresholds.responseHalfStepRelativeChangeMaximum * Math.abs(negative)) {
    return { value: rounded(-negative), resolution: "step-dependent" };
  }
  return { value: rounded(-negative), resolution: "resolved" };
}

// A two-node state is a collective only when its separation does not follow
// the walls, each half carries one node, it is bound, and no probe departs.
function ladderPair(values, nodeStatus, thresholds) {
  if (nodeStatus !== "qualified") return { status: "not-evaluated" };
  if (values.pair_evaluated !== 1) return { status: "numerically-indeterminate" };
  if (values.pair_found !== 1) return { status: "no-stationary-state" };
  if (!(values.pair_domain_separation_change <= thresholds.pairDomainSeparationChangeMaximum)) {
    return { status: "wall-dependent-state", separation: values.pair_separation };
  }
  const bindingFraction = rounded(values.pair_binding_fraction_scaled / SCALED);
  const bound = Math.abs(bindingFraction) >= thresholds.bindingFractionMinimum && bindingFraction < 0;
  const carrierClosure =
    within(values.pair_half_charge_ratio_1, thresholds.halfChargeRatioDeviationMaximum) &&
    within(values.pair_half_charge_ratio_2, thresholds.halfChargeRatioDeviationMaximum) &&
    within(values.pair_half_peak_ratio, thresholds.halfPeakRatioDeviationMaximum);
  // Checks of the evolution and of the refinement. The static solution, and
  // with it the binding, does not depend on them.
  const failed = failedOf({
    "energy-conservation": values.pair_max_energy_relative_drift <= thresholds.energyRelativeDriftMaximum,
    "charge-conservation": values.pair_max_charge_relative_drift <= thresholds.chargeRelativeDriftMaximum,
    refinement:
      values.pair_refined_separation > 0 &&
      Math.abs(values.pair_refined_separation - values.pair_separation) <=
        thresholds.refinedSeparationRelativeChangeMaximum * values.pair_separation
  });
  const earliest = earliestDeparture(values, "pair");
  const result = {
    separation: values.pair_separation,
    bindingFraction,
    earliestDepartureTime: earliest.time,
    earliestDepartureProbe: earliest.probe
  };
  if (!(values.pair_residual <= thresholds.pairStationarityMaxResidual)) {
    return { status: "numerically-indeterminate", ...result };
  }
  if (!carrierClosure) return { status: "not-a-two-node-state", ...result };
  const baseDeparts = values.pair_departure_count > 0;
  const refinedDeparts =
    values.pair_refined_probe_departure_time >= 0 || values.pair_refined_control_departure_time >= 0;
  if (failed.length === 0 && baseDeparts && refinedDeparts) return { status: "departs", ...result };
  if (failed.length === 0 && !baseDeparts && !refinedDeparts) {
    return { status: bound ? "collective" : "persists-unbound", ...result };
  }
  // A check of the evolution failed, or the base and refined runs disagree on
  // departure within the horizon. A bound state is then undecided; an unbound
  // state is not a collective either way.
  return { status: bound ? "numerically-indeterminate" : "unbound-resolution-dependent", ...result };
}

function evaluateLadderStep(model, node, charged, large, multiple) {
  const thresholds = model.ladder.thresholds;
  const nodeStatus = ladderNodeStatus(large.gates);
  const parameters = {
    scenarioId: `${node.id}-x${multiple}`,
    kind: "ladder",
    ...model.ladder.numerics,
    chargeMultiple: multiple,
    evaluatePair: nodeStatus === "qualified",
    reportingPolicy: model.reportingPolicy,
    ...potentialOf(node),
    node: charged.block
  };
  const outcome = evaluatePhaseDLadder(parameters);
  const base = {
    multiple,
    node: nodeStatus,
    failedGates: large.gates === null ? [] : large.gates.failedGates,
    boundModes: large.values === null
      ? null
      : { real: large.values.large_bound_mode_count_real, phase: large.values.large_bound_mode_count_phase }
  };
  if (outcome === null) {
    return { row: { ...base, failedNumericalChecks: ["no-solution"] }, parameters, values: null };
  }
  const { values } = outcome;
  const frequency = values.node_frequency_1_base + values.node_frequency_1_offset / SCALED;
  const checks = {
    "node-stationarity": values.node_stationarity_residual <= thresholds.nodeStationarityMaxResidual,
    "charge-multiple":
      Math.abs(values.node_charge_ratio - multiple) <=
        thresholds.chargeRatioRelativeDeviationMaximum * multiple
  };
  // The node solved at fixed charge must agree with the node found by the
  // branch search of the collective solver.
  if (large.values !== null) {
    const branchFrequency = large.values.large_frequency_base + large.values.large_frequency_offset / SCALED;
    checks["solver-agreement"] =
      Math.abs(values.node_energy - large.values.large_energy) <=
        thresholds.crossSolverEnergyRelativeMaximum * Math.abs(large.values.large_energy) &&
      Math.abs(frequency - branchFrequency) <= thresholds.crossSolverFrequencyAbsoluteMaximum;
  }
  const concavity = ladderConcavity(values, thresholds);
  const pair = ladderPair(values, nodeStatus, thresholds);
  return {
    row: {
      ...base,
      failedNumericalChecks: failedOf(checks),
      frequency: rounded(frequency),
      energy: values.node_energy,
      releaseFraction: rounded(1 - values.node_energy_per_base),
      concavity: concavity.value,
      concavityResolution: concavity.resolution,
      positiveResponseEigenvalue: values.frequency_response_positive_eigenvalue,
      pair: pair.status,
      pairSeparation: pair.separation ?? null,
      bindingFraction: pair.bindingFraction ?? null,
      earliestDepartureTime: pair.earliestDepartureTime ?? null,
      earliestDepartureProbe: pair.earliestDepartureProbe ?? null
    },
    parameters,
    values
  };
}

function concavityRatio(steps, upper, lower) {
  const high = steps.find((step) => step.multiple === upper);
  const low = steps.find((step) => step.multiple === lower);
  if (high.failedNumericalChecks.length > 0 || low.failedNumericalChecks.length > 0) return null;
  if (low.concavityResolution !== "resolved" || high.concavityResolution === "step-dependent") return null;
  return rounded(high.concavity / low.concavity);
}

// Two nodes, each with its own field triplet, in the box of the shared-field
// boxed pairs. Only the quartic term couples the two triplets.
function evaluateOwnField(model, node, charged, pairRow) {
  const thresholds = model.ladder.thresholds;
  const parameters = {
    scenarioId: `${node.id}-own-field`,
    kind: "own-field",
    ...model.ladder.numerics,
    reportingPolicy: model.reportingPolicy,
    ...potentialOf(node),
    node: charged.block
  };
  const outcome = evaluatePhaseDLadder(parameters);
  const base = {
    node: node.id,
    control: node.control,
    // No states when the shared-field pairs were not run or had no solution.
    sharedFieldBoxed: (pairRow?.states ?? [])
      .filter((state) => state.slot.startsWith("boxed_"))
      .map((state) => ({
        slot: state.slot,
        status: state.status,
        separation: state.separation ?? null,
        earliestDepartureTime: state.earliestDepartureTime ?? null
      }))
  };
  if (outcome === null) return { row: { ...base, status: "numerically-indeterminate" }, parameters, values: null };
  const { values } = outcome;
  if (values.own_found !== 1) return { row: { ...base, status: "no-stationary-state" }, parameters, values };
  const failed = failedOf({
    "node-stationarity": values.node_stationarity_residual <= thresholds.nodeStationarityMaxResidual,
    stationarity: values.own_residual <= thresholds.pairStationarityMaxResidual,
    "energy-conservation": values.own_max_energy_relative_drift <= thresholds.energyRelativeDriftMaximum,
    "charge-conservation": values.own_max_charge_relative_drift <= thresholds.chargeRelativeDriftMaximum,
    refinement:
      values.own_refined_separation > 0 &&
      Math.abs(values.own_refined_separation - values.own_separation) <=
        thresholds.refinedSeparationRelativeChangeMaximum * values.own_separation
  });
  const carrierClosure =
    within(values.own_charge_ratio_1, thresholds.ownChargeRatioDeviationMaximum) &&
    within(values.own_charge_ratio_2, thresholds.ownChargeRatioDeviationMaximum) &&
    within(values.own_peak_ratio, thresholds.ownPeakRatioDeviationMaximum);
  const refinedDeparts =
    values.own_refined_control_departure_time >= 0 || values.own_refined_amplitude_departure_time >= 0;
  let status;
  if (failed.length > 0) status = "numerically-indeterminate";
  else if (!carrierClosure) status = "not-a-two-node-state";
  else if (values.own_departure_count > 0) status = "departs";
  else status = refinedDeparts ? "numerically-indeterminate" : "persistent";
  return {
    row: {
      ...base,
      status,
      separation: values.own_separation,
      // Largest change of the charge imbalance between the two halves, as a
      // fraction of the pair charge, over the five probes.
      largestChargeTransfer: Math.max(
        ...PHASE_D_PROBES.map((probe) => values[`own_${probe}_max_imbalance_change`])
      )
    },
    parameters,
    values
  };
}

// ---------------------------------------------------------------------------
// The whole study.

export async function runChargedCollective({ model: supplied, log = () => {} } = {}) {
  const model = supplied ?? await loadModel();
  const byId = new Map(model.nodes.map((node) => [node.id, node]));
  const nodeOf = (id) => {
    const node = byId.get(id);
    if (!node) throw new TypeError(`Unknown node: ${id}`);
    return node;
  };
  // Parameters and rounded quantities of every solver call, for the
  // independent reference. Not part of the committed evidence.
  const dump = { charged: [], collective: [], ladder: [] };
  const record = (list, kind, outcome) => {
    list.push({ id: outcome.parameters.scenarioId, kind, parameters: outcome.parameters, values: outcome.values });
  };

  const charged = new Map();
  for (const node of model.nodes) {
    log(`charged node ${node.id}`);
    const outcome = evaluateChargedNode(model, node);
    charged.set(node.id, outcome);
    record(dump.charged, "charged", outcome);
  }
  // The later stages take nodes that passed every gate of the charged study;
  // a node that did not is never passed on.
  const requireNode = (id) => {
    const outcome = charged.get(id);
    if (outcome.block === null) throw new TypeError(`The node ${id} has no stationary state.`);
    if (outcome.row.status !== "qualified") {
      throw new TypeError(`The node ${id} is not qualified (${outcome.row.status}); the later stages take qualified nodes only.`);
    }
    return outcome;
  };

  const pairs = new Map();
  for (const id of model.collective.pairNodes) {
    log(`two-node states of ${id}`);
    const outcome = evaluatePairs(model, nodeOf(id), requireNode(id));
    pairs.set(id, outcome);
    record(dump.collective, "pairs", outcome);
  }

  // Larger nodes, keyed by node and charge multiple. The merger of two nodes
  // and the ladder share the node of twice the charge.
  const largeNodes = new Map();
  const largeNode = (id, multiple) => {
    const key = `${id}:${multiple}`;
    if (!largeNodes.has(key)) {
      log(`node of ${multiple} times the charge of ${id}`);
      const outcome = evaluateLargeNode(model, nodeOf(id), requireNode(id), multiple);
      largeNodes.set(key, outcome);
      record(dump.collective, "fusion", outcome);
    }
    return largeNodes.get(key);
  };

  const fusion = model.collective.fusionNodes.map((id) => evaluateFusion(
    model,
    nodeOf(id),
    requireNode(id),
    largeNode(id, model.collective.numerics.chargeMultiple),
    pairs.get(id)?.values ?? null
  ));

  const ladder = model.ladder.nodes.map((id) => {
    const steps = model.ladder.multiples.map((multiple) => {
      const large = largeNode(id, multiple);
      log(`fixed-charge node and pair of ${id} at ${multiple} times the charge`);
      const outcome = evaluateLadderStep(model, nodeOf(id), requireNode(id), large, multiple);
      record(dump.ladder, "ladder", outcome);
      return outcome.row;
    });
    const qualified = steps.filter((step) => step.node === "qualified");
    return {
      node: id,
      control: nodeOf(id).control,
      largestQualifiedMultiple: qualified.length === 0 ? null : qualified[qualified.length - 1].multiple,
      concavityRatios: {
        fourOverTwo: concavityRatio(steps, 4, 2),
        sixOverThree: concavityRatio(steps, 6, 3)
      },
      steps
    };
  });

  const ownField = model.ladder.ownFieldNodes.map((id) => {
    log(`own-field pair of ${id}`);
    const outcome = evaluateOwnField(model, nodeOf(id), requireNode(id), pairs.get(id)?.row);
    record(dump.ladder, "own-field", outcome);
    return outcome.row;
  });

  const nodes = model.nodes.map((node) => charged.get(node.id).row);
  const pairRows = model.collective.pairNodes.map((id) => pairs.get(id).row);
  const evidence = {
    summary: summarize({ nodes, pairs: pairRows, ladder, ownField }),
    nodes,
    pairs: pairRows,
    fusion,
    ladder,
    ownField
  };
  return { evidence, dump };
}

// Counts over the declared nodes; controls are listed apart.
export function summarize({ nodes, pairs, ladder, ownField }) {
  const declared = (rows) => rows.filter((row) => !row.control);
  const states = declared(pairs).flatMap((row) => (row.states ?? [])
    .filter((state) => state.separation !== undefined)
    .map((state) => ({ node: row.node, ...state })));
  const ladderPairs = declared(ladder).flatMap((entry) => entry.steps
    .filter((step) => step.node === "qualified")
    .map((step) => ({ node: entry.node, ...step })));
  return {
    declaredNodeCount: declared(nodes).length,
    qualifiedNodeIds: declared(nodes).filter((node) => node.status === "qualified").map((node) => node.id),
    twoNodeStateCount: states.length,
    persistentTwoNodeStates: states
      .filter((state) => state.status === "persistent")
      .map((state) => `${state.node}:${state.slot}`),
    evaluatedLargerNodePairCount: ladderPairs.length,
    collectives: ladderPairs
      .filter((step) => step.pair === "collective")
      .map((step) => `${step.node}:x${step.multiple}`),
    ownFieldPairCount: declared(ownField).length,
    persistentOwnFieldPairs: declared(ownField)
      .filter((row) => row.status === "persistent")
      .map((row) => row.node)
  };
}

function parseArguments(argv) {
  const options = { verify: false, dump: null };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--verify") options.verify = true;
    else if (argv[index] === "--dump" && argv[index + 1]) options.dump = argv[++index];
    else throw new TypeError(`Unsupported argument: ${argv[index]}`);
  }
  return options;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const { evidence, dump } = await runChargedCollective({
    log: (message) => process.stderr.write(`${message}\n`)
  });
  if (options.dump !== null) {
    await mkdir(path.dirname(path.resolve(options.dump)), { recursive: true });
    await writeFile(options.dump, JSON.stringify(dump));
  }
  await verifyOrWrite(evidence, EVIDENCE_PATH, { verify: options.verify, label: "charged and collective" });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
