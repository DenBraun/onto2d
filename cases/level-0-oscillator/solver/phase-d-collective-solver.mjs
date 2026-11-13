import {
  PHASE_C_CHARGED_CONTROL_PROBE,
  blockTridiagonalNegativeCount,
  probeQuantityPrefix,
  trueVacuumCertificateMargin
} from "./phase-c-charged-solver.mjs";
import {
  portableMetricValue,
  portableTraceValue,
  validatePortableReporting
} from "./portable-reporting.mjs";

// Two rotating-phase nodes of the declared Phase-C energy in one shared field.
// Nothing is added to the energy: every interaction reported here comes from
// the overlap of two copies of a node that the charged Phase-C study already
// qualified. Identity-bearing numbers use IEEE addition, subtraction,
// multiplication, division and square root only.

// Relative sign of each component between the two nodes. The product of the
// three signs is +1: these are the phase offsets (0 or pi per component) that
// the symmetry of the energy allows and that leave no charge current.
export const PHASE_D_CONFIGURATIONS = Object.freeze([
  Object.freeze({ id: "in_phase", signs: Object.freeze([1, 1, 1]) }),
  Object.freeze({ id: "mixed", signs: Object.freeze([-1, -1, 1]) }),
  Object.freeze({ id: "locked_one", signs: Object.freeze([-1, 1, -1]) }),
  Object.freeze({ id: "locked_two", signs: Object.freeze([1, -1, -1]) })
]);

export const PHASE_D_PAIR_SLOTS = Object.freeze([
  Object.freeze({ id: "free_mixed", configuration: "mixed", boxed: false }),
  Object.freeze({ id: "free_locked_one", configuration: "locked_one", boxed: false }),
  Object.freeze({ id: "free_locked_two", configuration: "locked_two", boxed: false }),
  Object.freeze({ id: "boxed_locked_one", configuration: "locked_one", boxed: true }),
  Object.freeze({ id: "boxed_locked_two", configuration: "locked_two", boxed: true })
]);

export const PHASE_D_PROBES = Object.freeze([
  "unperturbed_control",
  "antisymmetric_amplitude",
  "relative_phase_one",
  "relative_phase_two",
  "stretch"
]);

export const PHASE_D_KINDS = Object.freeze(["pairs", "fusion"]);

const COMPONENTS = 3;
const NOT_APPLICABLE = -2;
const NO_DEPARTURE = -1;
const RESIDUAL_IDS = new Set();

export class CollectiveStationaryError extends Error {
  constructor(message) {
    super(message);
    this.name = "CollectiveStationaryError";
    this.code = "COLLECTIVE_STATIONARY_STATE_UNAVAILABLE";
  }
}

const CHARGED_RESOLUTIONS = Object.freeze(["base", "time_refined", "space_refined"]);

// Quantity identifiers of the charged Phase-C study, in its declared order.
// The larger node of a fusion scenario reports each of them as large_node_<id>.
export function chargedNodeQuantityIds(perturbationIds) {
  const ids = [
    "true_vacuum_certificate_margin", "frequency_balance_abs", "evanescence_minimum",
    "stationarity_max_residual_coarse", "stationarity_max_residual_fine",
    "stationarity_max_residual_extended", "stationarity_max_residual_refined",
    "gamma_coarse", "gamma_fine", "gamma_extended", "gamma_grid_relative_change",
    "gamma_domain_relative_change", "profile_grid_relative_l2", "support_radius_90_fine",
    "support_radius_90_extended", "support_radius_relative_change", "peak_density_fine",
    "charge_1_fine", "charge_2_fine", "energy_fine", "free_quanta_energy_ratio_fine",
    "real_sector_negative_count", "real_sector_near_zero_count", "phase_sector_negative_count",
    "phase_sector_near_zero_count", "charge_response_11", "charge_response_12", "charge_response_21",
    "charge_response_22", "charge_response_symmetry_defect", "charge_hessian_determinant",
    "charge_hessian_positive_count", "charge_hessian_positive_count_half_step",
    "constrained_stability_flag"
  ];
  for (const name of [
    "dynamic_departure_count", "dynamic_worst_shape_excursion",
    "dynamic_max_energy_relative_drift", "dynamic_max_charge_relative_drift"
  ]) for (const resolution of CHARGED_RESOLUTIONS) ids.push(`${name}_${resolution}`);
  ids.push("dynamic_time_relative_change", "dynamic_space_relative_change", "dynamic_departure_pattern_agreement");
  const prefixes = [PHASE_C_CHARGED_CONTROL_PROBE, ...perturbationIds].map(probeQuantityPrefix);
  for (const prefix of prefixes) ids.push(`${prefix}_shape_excursion_space_refined`);
  for (const prefix of prefixes) ids.push(`${prefix}_departure_time_space_refined`);
  return ids;
}

export const PHASE_D_CHARGED_PERTURBATION_IDS = Object.freeze([
  "real-amplitude-up", "real-amplitude-down", "complex-common-phase",
  "complex-relative-phase", "real-off-center", "complex-dipole-packet"
]);

export function phaseDQuantityIds(kind) {
  if (kind === "pairs") {
    const ids = [
      "node_stationarity_residual",
      "node_energy",
      "node_charge_1",
      "node_charge_2",
      "node_grand_potential",
      "interaction_initial_separation",
      "box_half_width"
    ];
    for (const { id } of PHASE_D_CONFIGURATIONS) {
      ids.push(
        `${id}_predicted_potential`,
        `${id}_predicted_force`,
        `${id}_predicted_displacement`,
        `${id}_measured_displacement`
      );
    }
    for (const { id } of PHASE_D_PAIR_SLOTS) {
      ids.push(
        `${id}_found`,
        `${id}_residual`,
        `${id}_separation`,
        `${id}_domain_separation_change`,
        `${id}_grand_potential_shift`,
        `${id}_half_charge_ratio_1`,
        `${id}_half_charge_ratio_2`,
        `${id}_half_peak_ratio`,
        `${id}_real_negative_count`,
        `${id}_real_near_zero_count`,
        `${id}_phase_negative_count`,
        `${id}_phase_near_zero_count`
      );
      for (const probe of PHASE_D_PROBES) ids.push(`${id}_${probe}_departure_time`);
      ids.push(
        `${id}_departure_count`,
        `${id}_worst_imbalance_change`,
        `${id}_max_energy_relative_drift`,
        `${id}_max_charge_relative_drift`,
        `${id}_refined_separation`,
        `${id}_refined_control_departure_time`,
        `${id}_refined_amplitude_departure_time`
      );
    }
    return ids;
  }
  if (kind === "fusion") {
    return [
      "node_stationarity_residual",
      "node_energy",
      "node_charge_1",
      "node_bound_mode_count_real",
      "node_bound_mode_count_phase",
      "large_frequency",
      "large_frequency_base",
      "large_frequency_offset",
      "large_stationarity_residual",
      "large_energy",
      "large_charge_1",
      "large_charge_ratio",
      "large_peak_density",
      "large_support_radius_90",
      "large_bound_mode_count_real",
      "large_bound_mode_count_phase",
      "fusion_release_fraction",
      "fusion_initial_separation",
      "fusion_merge_time",
      "fusion_minimum_lump_share",
      "fusion_final_lump_share",
      "fusion_peak_density_maximum",
      "fusion_max_energy_relative_drift",
      "fusion_max_charge_relative_drift",
      "fusion_refined_merge_time",
      "fusion_refined_minimum_lump_share",
      "large_pair_found",
      "large_pair_residual",
      "large_pair_separation",
      "large_pair_domain_separation_change",
      "large_pair_grand_potential_shift",
      "large_pair_real_negative_count",
      "large_pair_phase_negative_count",
      "large_pair_control_departure_time",
      "large_pair_phase_departure_time",
      "large_node_gates_available",
      "large_node_response_step",
      ...chargedNodeQuantityIds(PHASE_D_CHARGED_PERTURBATION_IDS).map((id) => `large_node_${id}`)
    ];
  }
  throw new TypeError(`Unknown Phase-D request kind: ${kind}`);
}

export function finitePositive(value, name) {
  if (!Number.isFinite(value) || value <= 0) throw new TypeError(`${name} must be positive and finite.`);
  return value;
}

export function positiveInteger(value, name) {
  if (!Number.isInteger(value) || value <= 0) throw new TypeError(`${name} must be a positive integer.`);
  return value;
}

export function finiteTriple(value, name) {
  if (!Array.isArray(value) || value.length !== COMPONENTS || !value.every(Number.isFinite)) {
    throw new TypeError(`${name} must contain three finite numbers.`);
  }
  return value;
}

// A length that must be a whole number of grid steps.
export function gridSteps(length, spacing, name) {
  const steps = Math.round(length / spacing);
  if (!(steps > 0) || Math.abs(steps * spacing - length) > 1e-9) {
    throw new TypeError(`${name} must be a positive multiple of the grid spacing.`);
  }
  return steps;
}

function validateParameters(parameters) {
  if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) {
    throw new TypeError("Phase-D parameters must be an object.");
  }
  if (!PHASE_D_KINDS.includes(parameters.kind)) throw new TypeError("Phase-D kind is not supported.");
  finiteTriple(parameters.massSquared, "massSquared");
  finiteTriple(parameters.frequencies, "frequencies");
  finitePositive(parameters.lambda, "lambda");
  finitePositive(parameters.quarticCoefficient, "quarticCoefficient");
  const node = parameters.node;
  if (!node || typeof node !== "object") throw new TypeError("node must be an object.");
  finitePositive(node.halfWidth, "node.halfWidth");
  positiveInteger(node.intervals, "node.intervals");
  if (
    !Array.isArray(node.components) || node.components.length !== COMPONENTS ||
    !node.components.every((component) =>
      Array.isArray(component) && component.length === node.intervals - 1 &&
      component.every(Number.isFinite))
  ) {
    throw new TypeError("node.components must hold three interior grid profiles.");
  }
  finitePositive(parameters.spacing, "spacing");
  if (Math.abs(2 * node.halfWidth / node.intervals - parameters.spacing) > 1e-12) {
    throw new TypeError("node grid spacing differs from spacing.");
  }
  finitePositive(node.supportRadius90, "node.supportRadius90");
  gridSteps(2 * node.supportRadius90, parameters.spacing, "twice node.supportRadius90");
  for (const name of [
    "pairHalfWidth", "pairExtendedHalfWidth", "fusionHalfWidth", "timeStep", "newtonTolerance",
    "kernelTolerance", "interactionDuration", "pairDuration", "sampleInterval",
    "conservationSampleInterval", "perturbationFraction", "imbalanceChangeMaximum",
    "separationBandFactor", "peakBandFactor", "minimumSeparationFactor", "lumpRadiusFactor",
    "lumpShareMinimum", "fusionDuration", "fusionEvaluationStart", "largePairDuration",
    "frequencyMarchStep", "frequencyMarchStepMinimum", "boundModeEdgeFraction", "chargeMultiple"
  ]) finitePositive(parameters[name], name);
  for (const name of [
    "newtonMaxIterations", "traceCount", "interactionSeparationFactor", "boxHalfWidthNumerator",
    "boxHalfWidthDenominator", "frequencyBisectionSteps", "frequencyMarchLimit", "responseStepHalvingLimit"
  ]) positiveInteger(parameters[name], name);
  if (
    !Array.isArray(parameters.seedSeparationFactors) || parameters.seedSeparationFactors.length === 0 ||
    !parameters.seedSeparationFactors.every((factor) => Number.isInteger(factor) && factor > 0)
  ) {
    throw new TypeError("seedSeparationFactors must be positive integers.");
  }
  if (parameters.pairExtendedHalfWidth <= parameters.pairHalfWidth) {
    throw new TypeError("pairExtendedHalfWidth must exceed pairHalfWidth.");
  }
  for (const name of ["pairHalfWidth", "pairExtendedHalfWidth", "fusionHalfWidth"]) {
    gridSteps(parameters[name], parameters.spacing, name);
    if (parameters[name] < node.halfWidth) {
      throw new TypeError(`${name} must not be smaller than the node domain.`);
    }
  }
  for (const name of [
    "interactionDuration", "pairDuration", "fusionDuration", "fusionEvaluationStart",
    "largePairDuration", "sampleInterval", "conservationSampleInterval"
  ]) gridSteps(parameters[name], parameters.timeStep, name);
  // Charge drift is read from the shape samples, so both strides must align.
  gridSteps(parameters.conservationSampleInterval, parameters.sampleInterval, "conservationSampleInterval");
  if (parameters.kind === "fusion") {
    const charged = parameters.chargedStudy;
    if (!charged || typeof charged !== "object") throw new TypeError("chargedStudy must be an object.");
    for (const name of [
      "baseHalfWidth", "extendedHalfWidth", "frequencyResponseStep", "kernelTolerance", "dynamicDuration",
      "shapeSampleInterval", "conservationSampleInterval", "perturbationFraction", "shapeBandFactor"
    ]) finitePositive(charged[name], `chargedStudy.${name}`);
    for (const name of [
      "coarseIntervals", "fineIntervals", "extendedIntervals", "dynamicRefinedIntervals",
      "dynamicBaseSteps", "timeRefinementFactor"
    ]) positiveInteger(charged[name], `chargedStudy.${name}`);
    if (
      charged.baseHalfWidth !== node.halfWidth || charged.fineIntervals !== node.intervals ||
      charged.fineIntervals !== 2 * charged.coarseIntervals ||
      charged.dynamicRefinedIntervals !== 2 * charged.fineIntervals ||
      Math.abs(2 * charged.extendedHalfWidth / charged.extendedIntervals - parameters.spacing) > 1e-12
    ) {
      throw new TypeError("chargedStudy grids differ from the node grid.");
    }
    if (
      !Array.isArray(charged.perturbations) ||
      charged.perturbations.length !== PHASE_D_CHARGED_PERTURBATION_IDS.length ||
      !charged.perturbations.every((perturbation, index) =>
        perturbation.id === PHASE_D_CHARGED_PERTURBATION_IDS[index] &&
        (perturbation.field === "real" || perturbation.field === "imaginary") &&
        Array.isArray(perturbation.componentDirection) && perturbation.componentDirection.length === COMPONENTS)
    ) {
      throw new TypeError("chargedStudy perturbations differ from the charged study.");
    }
    if (
      parameters.frequencies[0] !== parameters.frequencies[1] ||
      parameters.massSquared[0] !== parameters.massSquared[1]
    ) {
      throw new TypeError("The fusion request requires a node symmetric in its first two components.");
    }
  }
  validatePortableReporting(parameters, { requireTraceDigits: true, identityExcludedQuantities: [] });
  return parameters;
}

export function effectiveMassSquared(massSquared, frequencies) {
  return [
    massSquared[0] - frequencies[0] * frequencies[0],
    massSquared[1] - frequencies[1] * frequencies[1],
    massSquared[2] - frequencies[2] * frequencies[2]
  ];
}

export function stationaryResidual(fields, dx, effectiveMass, lambda, quartic, residual) {
  const size = fields[0].length;
  const inverseDxSquared = 1 / (dx * dx);
  let maximum = 0;
  for (let index = 0; index < size; index += 1) {
    const f0 = fields[0][index];
    const f1 = fields[1][index];
    const f2 = fields[2][index];
    const sumSquared = f0 * f0 + f1 * f1 + f2 * f2;
    for (let component = 0; component < COMPONENTS; component += 1) {
      const field = fields[component];
      const value = field[index];
      const left = index === 0 ? 0 : field[index - 1];
      const right = index === size - 1 ? 0 : field[index + 1];
      const product = component === 0 ? f1 * f2 : component === 1 ? f0 * f2 : f0 * f1;
      const entry = -(left - 2 * value + right) * inverseDxSquared +
        effectiveMass[component] * value -
        2 * lambda * product +
        quartic * sumSquared * value;
      residual[COMPONENTS * index + component] = entry;
      const magnitude = Math.abs(entry);
      if (magnitude > maximum) maximum = magnitude;
    }
  }
  return maximum;
}

// Symmetric 3x3 diagonal blocks (m00, m01, m02, m11, m12, m22) of the second
// variation in real-amplitude ("real") or imaginary-phase ("phase") directions.
export function hessianBlocks(fields, dx, effectiveMass, lambda, quartic, sector, blocks) {
  const size = fields[0].length;
  const inverseDxSquared = 1 / (dx * dx);
  const real = sector === "real";
  for (let index = 0; index < size; index += 1) {
    const f0 = fields[0][index];
    const f1 = fields[1][index];
    const f2 = fields[2][index];
    const sumSquared = f0 * f0 + f1 * f1 + f2 * f2;
    const base = 6 * index;
    const common = 2 * inverseDxSquared + quartic * sumSquared;
    if (real) {
      blocks[base] = common + effectiveMass[0] + 2 * quartic * f0 * f0;
      blocks[base + 3] = common + effectiveMass[1] + 2 * quartic * f1 * f1;
      blocks[base + 5] = common + effectiveMass[2] + 2 * quartic * f2 * f2;
      blocks[base + 1] = -2 * lambda * f2 + 2 * quartic * f0 * f1;
      blocks[base + 2] = -2 * lambda * f1 + 2 * quartic * f0 * f2;
      blocks[base + 4] = -2 * lambda * f0 + 2 * quartic * f1 * f2;
    } else {
      blocks[base] = common + effectiveMass[0];
      blocks[base + 3] = common + effectiveMass[1];
      blocks[base + 5] = common + effectiveMass[2];
      blocks[base + 1] = 2 * lambda * f2;
      blocks[base + 2] = 2 * lambda * f1;
      blocks[base + 4] = 2 * lambda * f0;
    }
  }
  return blocks;
}

function inverseSymmetric3(m, out) {
  const c00 = m[3] * m[5] - m[4] * m[4];
  const c01 = m[2] * m[4] - m[1] * m[5];
  const c02 = m[1] * m[4] - m[2] * m[3];
  const determinant = m[0] * c00 + m[1] * c01 + m[2] * c02;
  if (!Number.isFinite(determinant) || Math.abs(determinant) < 1e-280) {
    throw new CollectiveStationaryError("A three-component Schur block is singular.");
  }
  const scale = 1 / determinant;
  out[0] = c00 * scale;
  out[1] = c01 * scale;
  out[2] = c02 * scale;
  out[3] = (m[0] * m[5] - m[2] * m[2]) * scale;
  out[4] = (m[1] * m[2] - m[0] * m[4]) * scale;
  out[5] = (m[0] * m[3] - m[1] * m[1]) * scale;
  return out;
}

function applySymmetric3(m, base, v0, v1, v2, out, row) {
  out[row] = m[base] * v0 + m[base + 1] * v1 + m[base + 2] * v2;
  out[row + 1] = m[base + 1] * v0 + m[base + 3] * v1 + m[base + 4] * v2;
  out[row + 2] = m[base + 2] * v0 + m[base + 4] * v1 + m[base + 5] * v2;
}

// Block-tridiagonal solve on the half-domain x >= 0. Off-diagonal blocks are
// offDiagonal * identity, except the link between the centre block and its
// neighbour, which is diag(firstCoupling): an odd component is pinned to zero
// at the centre and does not couple to it.
export function solveHalfDomain(blocks, offDiagonal, firstCoupling, rightHandSide) {
  const blockCount = rightHandSide.length / COMPONENTS;
  const inverses = new Float64Array(6 * blockCount);
  const schur = new Float64Array(6);
  const inverse = new Float64Array(6);
  const scratch = new Float64Array(COMPONENTS);
  for (let block = 0; block < blockCount; block += 1) {
    const base = 6 * block;
    const row = COMPONENTS * block;
    for (let entry = 0; entry < 6; entry += 1) schur[entry] = blocks[base + entry];
    if (block > 0) {
      const c0 = block === 1 ? firstCoupling[0] : offDiagonal;
      const c1 = block === 1 ? firstCoupling[1] : offDiagonal;
      const c2 = block === 1 ? firstCoupling[2] : offDiagonal;
      schur[0] -= c0 * c0 * inverse[0];
      schur[1] -= c0 * c1 * inverse[1];
      schur[2] -= c0 * c2 * inverse[2];
      schur[3] -= c1 * c1 * inverse[3];
      schur[4] -= c1 * c2 * inverse[4];
      schur[5] -= c2 * c2 * inverse[5];
      const previous = row - COMPONENTS;
      applySymmetric3(
        inverse, 0,
        rightHandSide[previous], rightHandSide[previous + 1], rightHandSide[previous + 2],
        scratch, 0
      );
      rightHandSide[row] -= c0 * scratch[0];
      rightHandSide[row + 1] -= c1 * scratch[1];
      rightHandSide[row + 2] -= c2 * scratch[2];
    }
    inverseSymmetric3(schur, inverse);
    for (let entry = 0; entry < 6; entry += 1) inverses[base + entry] = inverse[entry];
  }
  for (let block = blockCount - 1; block >= 0; block -= 1) {
    const row = COMPONENTS * block;
    let r0 = rightHandSide[row];
    let r1 = rightHandSide[row + 1];
    let r2 = rightHandSide[row + 2];
    if (block < blockCount - 1) {
      const next = row + COMPONENTS;
      r0 -= (block === 0 ? firstCoupling[0] : offDiagonal) * rightHandSide[next];
      r1 -= (block === 0 ? firstCoupling[1] : offDiagonal) * rightHandSide[next + 1];
      r2 -= (block === 0 ? firstCoupling[2] : offDiagonal) * rightHandSide[next + 2];
    }
    applySymmetric3(inverses, 6 * block, r0, r1, r2, rightHandSide, row);
  }
  return rightHandSide;
}

// Block-Newton iteration inside one parity sector: component c is even when
// signs[c] is +1 and odd when it is -1. The unknowns are the values at
// x >= 0. An even component closes the centre row with the mirror condition
// and that row is halved to keep the reduced system symmetric; an odd
// component is pinned to zero at the centre. A sector fixes the position of
// the state, so the translation direction is absent.
export function newtonParity(initial, signs, dx, effectiveMass, lambda, quartic, parameters) {
  const size = initial[0].length;
  const centre = (size - 1) / 2;
  const half = centre + 1;
  let fields = initial.map((field, component) => {
    const projected = new Float64Array(size);
    for (let offset = 0; offset < half; offset += 1) {
      const value = offset === 0 && signs[component] < 0
        ? 0
        : 0.5 * (field[centre + offset] + signs[component] * field[centre - offset]);
      projected[centre + offset] = value;
      projected[centre - offset] = signs[component] * value;
    }
    return projected;
  });
  const residual = new Float64Array(COMPONENTS * size);
  const proposalResidual = new Float64Array(COMPONENTS * size);
  const blocks = new Float64Array(6 * size);
  const halfBlocks = new Float64Array(6 * half);
  const delta = new Float64Array(COMPONENTS * half);
  const offDiagonal = -1 / (dx * dx);
  const firstCoupling = signs.map((sign) => (sign > 0 ? offDiagonal : 0));
  const pair = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];
  let maximum = stationaryResidual(fields, dx, effectiveMass, lambda, quartic, residual);
  let iterations = 0;
  while (maximum > parameters.newtonTolerance && iterations < parameters.newtonMaxIterations) {
    hessianBlocks(fields, dx, effectiveMass, lambda, quartic, "real", blocks);
    for (let entry = 0; entry < 6 * half; entry += 1) halfBlocks[entry] = blocks[6 * centre + entry];
    for (let entry = 0; entry < COMPONENTS * half; entry += 1) {
      delta[entry] = -residual[COMPONENTS * centre + entry];
    }
    for (let entry = 0; entry < 6; entry += 1) {
      const [i, j] = pair[entry];
      if (signs[i] > 0 && signs[j] > 0) halfBlocks[entry] /= 2;
      else halfBlocks[entry] = i === j ? 1 : 0;
    }
    for (let component = 0; component < COMPONENTS; component += 1) {
      if (signs[component] > 0) delta[component] /= 2;
      else delta[component] = 0;
    }
    solveHalfDomain(halfBlocks, offDiagonal, firstCoupling, delta);
    let accepted = false;
    let scale = 1;
    for (let power = 0; power <= 28; power += 1) {
      const proposal = fields.map((field, component) => {
        const next = new Float64Array(size);
        for (let offset = 0; offset < half; offset += 1) {
          const value = field[centre + offset] + scale * delta[COMPONENTS * offset + component];
          next[centre + offset] = value;
          next[centre - offset] = signs[component] * value;
        }
        return next;
      });
      const proposalMaximum = stationaryResidual(
        proposal, dx, effectiveMass, lambda, quartic, proposalResidual
      );
      if (proposalMaximum < maximum || proposalMaximum <= parameters.newtonTolerance) {
        fields = proposal;
        residual.set(proposalResidual);
        maximum = proposalMaximum;
        accepted = true;
        break;
      }
      scale /= 2;
    }
    if (!accepted) throw new CollectiveStationaryError("Parity-sector Newton line search failed.");
    iterations += 1;
  }
  if (!(maximum <= parameters.newtonTolerance)) {
    throw new CollectiveStationaryError("Parity-sector Newton solve did not converge.");
  }
  return { fields, maxResidual: maximum };
}

export function embed(fields, targetSize) {
  const size = fields[0].length;
  const offset = (targetSize - size) / 2;
  if (!Number.isInteger(offset) || offset < 0) throw new TypeError("Cannot embed into a smaller grid.");
  return fields.map((field) => {
    const out = new Float64Array(targetSize);
    out.set(field, offset);
    return out;
  });
}

// Centred crop to a smaller grid; used only to seed a boxed state.
function crop(fields, targetSize) {
  const size = fields[0].length;
  const offset = (size - targetSize) / 2;
  if (!Number.isInteger(offset) || offset < 0) throw new TypeError("Cannot crop to a larger grid.");
  return fields.map((field) => field.slice(offset, offset + targetSize));
}

// Linear interpolation to half the grid spacing (Dirichlet values outside).
export function refine(fields) {
  const size = fields[0].length;
  return fields.map((field) => {
    const out = new Float64Array(2 * size + 1);
    for (let index = 0; index <= size; index += 1) {
      const left = index === 0 ? 0 : field[index - 1];
      const right = index === size ? 0 : field[index];
      out[2 * index] = 0.5 * (left + right);
      if (index < size) out[2 * index + 1] = field[index];
    }
    return out;
  });
}

// Two copies of a centred node, each moved by `steps` grid steps away from the
// centre; the left copy carries the relative signs.
export function pairSeed(node, steps, signs) {
  const size = node[0].length;
  return node.map((field, component) => {
    const out = new Float64Array(size);
    for (let index = 0; index < size; index += 1) {
      const right = index - steps;
      const left = index + steps;
      let value = 0;
      if (right >= 0 && right < size) value += field[right];
      if (left >= 0 && left < size) value += signs[component] * field[left];
      out[index] = value;
    }
    return out;
  });
}

// Rotating-frame functional G = E - sum_i omega_i N_i of a real envelope.
function grandPotential(fields, dx, effectiveMass, lambda, quartic) {
  const size = fields[0].length;
  let gradient = 0;
  let potential = 0;
  for (let component = 0; component < COMPONENTS; component += 1) {
    const field = fields[component];
    let previous = 0;
    for (let index = 0; index <= size; index += 1) {
      const current = index === size ? 0 : field[index];
      gradient += (current - previous) * (current - previous);
      previous = current;
    }
  }
  for (let index = 0; index < size; index += 1) {
    const f0 = fields[0][index];
    const f1 = fields[1][index];
    const f2 = fields[2][index];
    const sumSquared = f0 * f0 + f1 * f1 + f2 * f2;
    potential += 0.5 * (effectiveMass[0] * f0 * f0 + effectiveMass[1] * f1 * f1 + effectiveMass[2] * f2 * f2) -
      2 * lambda * f0 * f1 * f2 + 0.25 * quartic * sumSquared * sumSquared;
  }
  return 0.5 * gradient / dx + dx * potential;
}

export function componentNorms(fields, dx, from, to) {
  const norms = [0, 0, 0];
  for (let component = 0; component < COMPONENTS; component += 1) {
    let total = 0;
    for (let index = from; index < to; index += 1) total += fields[component][index] * fields[component][index];
    norms[component] = dx * total;
  }
  return norms;
}

export function chargesOf(norms, frequencies) {
  const n0 = frequencies[0] * norms[0];
  const n1 = frequencies[1] * norms[1];
  const n2 = frequencies[2] * norms[2];
  return [n0 - n2, n1 - n2];
}

export function stationaryEnergy(fields, dx, parameters, frequencies) {
  const effective = effectiveMassSquared(parameters.massSquared, frequencies);
  const norms = componentNorms(fields, dx, 0, fields[0].length);
  // E = G + sum_i omega_i N_i with N_i = omega_i * integral f_i^2.
  return grandPotential(fields, dx, effective, parameters.lambda, parameters.quarticCoefficient) +
    frequencies[0] * frequencies[0] * norms[0] +
    frequencies[1] * frequencies[1] * norms[1] +
    frequencies[2] * frequencies[2] * norms[2];
}

export function peakDensity(fields, from, to) {
  let peak = 0;
  for (let index = from; index < to; index += 1) {
    const density = fields[0][index] * fields[0][index] + fields[1][index] * fields[1][index] +
      fields[2][index] * fields[2][index];
    if (density > peak) peak = density;
  }
  return peak;
}

// Distance between the density centroids of the two halves, in grid units of
// length. The centre point belongs to neither half.
export function staticSeparation(fields, dx) {
  const size = fields[0].length;
  const centre = (size - 1) / 2;
  let leftWeight = 0;
  let leftMoment = 0;
  let rightWeight = 0;
  let rightMoment = 0;
  for (let index = 0; index < size; index += 1) {
    if (index === centre) continue;
    const density = fields[0][index] * fields[0][index] + fields[1][index] * fields[1][index] +
      fields[2][index] * fields[2][index];
    const position = (index - centre) * dx;
    if (index < centre) {
      leftWeight += density;
      leftMoment += position * density;
    } else {
      rightWeight += density;
      rightMoment += position * density;
    }
  }
  if (leftWeight === 0 || rightWeight === 0) return 0;
  return rightMoment / rightWeight - leftMoment / leftWeight;
}

export function supportRadius90(fields, dx) {
  const size = fields[0].length;
  const centre = (size - 1) / 2;
  let total = 0;
  const weights = new Float64Array(size);
  for (let index = 0; index < size; index += 1) {
    const composite = fields[0][index] + fields[1][index] + fields[2][index];
    weights[index] = composite * composite;
    total += weights[index];
  }
  if (total === 0) return 0;
  let accumulated = weights[centre];
  if (accumulated >= 0.9 * total) return 0;
  for (let offset = 1; offset <= centre; offset += 1) {
    accumulated += weights[centre - offset];
    if (accumulated >= 0.9 * total) return offset * dx;
    accumulated += weights[centre + offset];
    if (accumulated >= 0.9 * total) return offset * dx;
  }
  return centre * dx;
}

function sectorCounts(fields, dx, effectiveMass, parameters, sector) {
  const blocks = hessianBlocks(
    fields, dx, effectiveMass, parameters.lambda, parameters.quarticCoefficient, sector,
    new Float64Array(6 * fields[0].length)
  );
  const offDiagonal = -1 / (dx * dx);
  let negative;
  let upToTolerance;
  try {
    negative = blockTridiagonalNegativeCount(blocks, offDiagonal, parameters.kernelTolerance);
    upToTolerance = blockTridiagonalNegativeCount(blocks, offDiagonal, -parameters.kernelTolerance);
  } catch (error) {
    throw new CollectiveStationaryError(`Inertia count failed: ${error.message}`);
  }
  return { negative, nearZero: upToTolerance - negative, blocks, offDiagonal };
}

// Counts are diagnostics of a two-node state; a singular block is reported
// as -1 instead of discarding the state.
export function safeSectorCounts(fields, dx, effectiveMass, parameters, sector) {
  try {
    return sectorCounts(fields, dx, effectiveMass, parameters, sector);
  } catch (error) {
    if (!(error instanceof CollectiveStationaryError)) throw error;
    return { negative: -1, nearZero: -1 };
  }
}

// Eigenvalues of both second-variation operators that lie strictly between
// the symmetry directions and a fixed fraction of the continuum edge.
function boundModeCounts(fields, dx, effectiveMass, parameters) {
  const edge = Math.min(effectiveMass[0], effectiveMass[1], effectiveMass[2]);
  const threshold = parameters.boundModeEdgeFraction * edge;
  const counts = {};
  for (const sector of ["real", "phase"]) {
    const { blocks, offDiagonal } = sectorCounts(fields, dx, effectiveMass, parameters, sector);
    let below;
    let symmetry;
    try {
      below = blockTridiagonalNegativeCount(blocks, offDiagonal, -threshold);
      symmetry = blockTridiagonalNegativeCount(blocks, offDiagonal, -parameters.kernelTolerance);
    } catch (error) {
      throw new CollectiveStationaryError(`Bound-mode count failed: ${error.message}`);
    }
    counts[sector] = below - symmetry;
  }
  return counts;
}

// ---------------------------------------------------------------- dynamics

function createState(fields, frequencies) {
  const size = fields[0].length;
  const state = {
    size,
    real: new Float64Array(COMPONENTS * size),
    imaginary: new Float64Array(COMPONENTS * size),
    realVelocity: new Float64Array(COMPONENTS * size),
    imaginaryVelocity: new Float64Array(COMPONENTS * size)
  };
  for (let component = 0; component < COMPONENTS; component += 1) {
    state.real.set(fields[component], component * size);
    for (let index = 0; index < size; index += 1) {
      state.imaginaryVelocity[component * size + index] = frequencies[component] * fields[component][index];
    }
  }
  return state;
}

// Adds a perturbation delta_psi with co-rotating momentum i * omega * delta_psi.
function addPerturbation(state, direction, imaginary, scale, frequencies) {
  const size = state.size;
  for (let component = 0; component < COMPONENTS; component += 1) {
    const offset = component * size;
    const omega = frequencies[component];
    for (let index = 0; index < size; index += 1) {
      const value = scale * direction[component][index];
      if (imaginary) {
        state.imaginary[offset + index] += value;
        state.realVelocity[offset + index] -= omega * value;
      } else {
        state.real[offset + index] += value;
        state.imaginaryVelocity[offset + index] += omega * value;
      }
    }
  }
}

function accelerations(state, inverseDxSquared, parameters, realAcceleration, imaginaryAcceleration) {
  const size = state.size;
  const re = state.real;
  const im = state.imaginary;
  const lambda2 = 2 * parameters.lambda;
  const quartic = parameters.quarticCoefficient;
  const m0 = parameters.massSquared[0];
  const m1 = parameters.massSquared[1];
  const m2 = parameters.massSquared[2];
  const o1 = size;
  const o2 = 2 * size;
  for (let index = 0; index < size; index += 1) {
    const r0 = re[index];
    const r1 = re[o1 + index];
    const r2 = re[o2 + index];
    const i0 = im[index];
    const i1 = im[o1 + index];
    const i2 = im[o2 + index];
    const sumSquared = r0 * r0 + i0 * i0 + r1 * r1 + i1 * i1 + r2 * r2 + i2 * i2;
    const first = index === 0;
    const last = index === size - 1;
    const damping = quartic * sumSquared;
    realAcceleration[index] =
      ((first ? 0 : re[index - 1]) - 2 * r0 + (last ? 0 : re[index + 1])) * inverseDxSquared -
      m0 * r0 + lambda2 * (r1 * r2 - i1 * i2) - damping * r0;
    imaginaryAcceleration[index] =
      ((first ? 0 : im[index - 1]) - 2 * i0 + (last ? 0 : im[index + 1])) * inverseDxSquared -
      m0 * i0 - lambda2 * (r1 * i2 + i1 * r2) - damping * i0;
    realAcceleration[o1 + index] =
      ((first ? 0 : re[o1 + index - 1]) - 2 * r1 + (last ? 0 : re[o1 + index + 1])) * inverseDxSquared -
      m1 * r1 + lambda2 * (r0 * r2 - i0 * i2) - damping * r1;
    imaginaryAcceleration[o1 + index] =
      ((first ? 0 : im[o1 + index - 1]) - 2 * i1 + (last ? 0 : im[o1 + index + 1])) * inverseDxSquared -
      m1 * i1 - lambda2 * (r0 * i2 + i0 * r2) - damping * i1;
    realAcceleration[o2 + index] =
      ((first ? 0 : re[o2 + index - 1]) - 2 * r2 + (last ? 0 : re[o2 + index + 1])) * inverseDxSquared -
      m2 * r2 + lambda2 * (r0 * r1 - i0 * i1) - damping * r2;
    imaginaryAcceleration[o2 + index] =
      ((first ? 0 : im[o2 + index - 1]) - 2 * i2 + (last ? 0 : im[o2 + index + 1])) * inverseDxSquared -
      m2 * i2 - lambda2 * (r0 * i1 + i0 * r1) - damping * i2;
  }
}

function stateEnergy(state, dx, parameters) {
  const size = state.size;
  let kinetic = 0;
  let gradient = 0;
  let potential = 0;
  for (let component = 0; component < COMPONENTS; component += 1) {
    const offset = component * size;
    let previousReal = 0;
    let previousImaginary = 0;
    for (let index = 0; index <= size; index += 1) {
      const currentReal = index === size ? 0 : state.real[offset + index];
      const currentImaginary = index === size ? 0 : state.imaginary[offset + index];
      gradient += (currentReal - previousReal) * (currentReal - previousReal) +
        (currentImaginary - previousImaginary) * (currentImaginary - previousImaginary);
      previousReal = currentReal;
      previousImaginary = currentImaginary;
    }
    for (let index = 0; index < size; index += 1) {
      const vr = state.realVelocity[offset + index];
      const vi = state.imaginaryVelocity[offset + index];
      kinetic += vr * vr + vi * vi;
    }
  }
  const o1 = size;
  const o2 = 2 * size;
  for (let index = 0; index < size; index += 1) {
    const r0 = state.real[index];
    const r1 = state.real[o1 + index];
    const r2 = state.real[o2 + index];
    const i0 = state.imaginary[index];
    const i1 = state.imaginary[o1 + index];
    const i2 = state.imaginary[o2 + index];
    const n0 = r0 * r0 + i0 * i0;
    const n1 = r1 * r1 + i1 * i1;
    const n2 = r2 * r2 + i2 * i2;
    const sumSquared = n0 + n1 + n2;
    const productReal = r0 * r1 * r2 - r0 * i1 * i2 - i0 * r1 * i2 - i0 * i1 * r2;
    potential += 0.5 * (
      parameters.massSquared[0] * n0 + parameters.massSquared[1] * n1 + parameters.massSquared[2] * n2
    ) - 2 * parameters.lambda * productReal + 0.25 * parameters.quarticCoefficient * sumSquared * sumSquared;
  }
  return 0.5 * dx * kinetic + 0.5 * gradient / dx + dx * potential;
}

// One pass over the grid: per-half density weight, moment and peak, and the
// per-half conserved charges Q_1 = N_1 - N_3, Q_2 = N_2 - N_3 with
// N_i = integral Im(conj(psi_i) dt psi_i).
function halfObservables(state, dx, out) {
  const size = state.size;
  const centre = (size - 1) / 2;
  const o1 = size;
  const o2 = 2 * size;
  let leftWeight = 0;
  let leftMoment = 0;
  let leftPeak = 0;
  let rightWeight = 0;
  let rightMoment = 0;
  let rightPeak = 0;
  let left1 = 0;
  let left2 = 0;
  let right1 = 0;
  let right2 = 0;
  let centre1 = 0;
  let centre2 = 0;
  for (let index = 0; index < size; index += 1) {
    const r0 = state.real[index];
    const r1 = state.real[o1 + index];
    const r2 = state.real[o2 + index];
    const i0 = state.imaginary[index];
    const i1 = state.imaginary[o1 + index];
    const i2 = state.imaginary[o2 + index];
    const density = r0 * r0 + i0 * i0 + r1 * r1 + i1 * i1 + r2 * r2 + i2 * i2;
    const n0 = r0 * state.imaginaryVelocity[index] - i0 * state.realVelocity[index];
    const n1 = r1 * state.imaginaryVelocity[o1 + index] - i1 * state.realVelocity[o1 + index];
    const n2 = r2 * state.imaginaryVelocity[o2 + index] - i2 * state.realVelocity[o2 + index];
    const position = (index - centre) * dx;
    if (index === centre) {
      centre1 = n0 - n2;
      centre2 = n1 - n2;
    } else if (index < centre) {
      leftWeight += density;
      leftMoment += position * density;
      if (density > leftPeak) leftPeak = density;
      left1 += n0 - n2;
      left2 += n1 - n2;
    } else {
      rightWeight += density;
      rightMoment += position * density;
      if (density > rightPeak) rightPeak = density;
      right1 += n0 - n2;
      right2 += n1 - n2;
    }
  }
  out.separation = leftWeight === 0 || rightWeight === 0
    ? 0
    : rightMoment / rightWeight - leftMoment / leftWeight;
  out.leftPeak = leftPeak;
  out.rightPeak = rightPeak;
  out.leftCharge1 = dx * left1;
  out.leftCharge2 = dx * left2;
  out.rightCharge1 = dx * right1;
  out.rightCharge2 = dx * right2;
  // The centre point belongs to neither half but to the conserved totals.
  out.totalCharge1 = dx * (left1 + centre1 + right1);
  out.totalCharge2 = dx * (left2 + centre2 + right2);
  return out;
}

function createStepper(state, dx, dt, parameters) {
  const length = COMPONENTS * state.size;
  const realAcceleration = new Float64Array(length);
  const imaginaryAcceleration = new Float64Array(length);
  const inverseDxSquared = 1 / (dx * dx);
  const halfStep = 0.5 * dt;
  accelerations(state, inverseDxSquared, parameters, realAcceleration, imaginaryAcceleration);
  return function step() {
    const re = state.real;
    const im = state.imaginary;
    const vr = state.realVelocity;
    const vi = state.imaginaryVelocity;
    for (let entry = 0; entry < length; entry += 1) {
      vr[entry] += halfStep * realAcceleration[entry];
      vi[entry] += halfStep * imaginaryAcceleration[entry];
      re[entry] += dt * vr[entry];
      im[entry] += dt * vi[entry];
    }
    accelerations(state, inverseDxSquared, parameters, realAcceleration, imaginaryAcceleration);
    for (let entry = 0; entry < length; entry += 1) {
      vr[entry] += halfStep * realAcceleration[entry];
      vi[entry] += halfStep * imaginaryAcceleration[entry];
    }
  };
}

export function relativeDrift(value, reference) {
  const scale = Math.abs(reference);
  return scale === 0 ? Math.abs(value) : Math.abs(value - reference) / scale;
}

// Perturbation directions of a two-node state; `sign(x)` makes each of them
// act oppositely on the two nodes.
function pairDirection(fields, dx, probe) {
  const size = fields[0].length;
  const centre = (size - 1) / 2;
  const direction = [new Float64Array(size), new Float64Array(size), new Float64Array(size)];
  for (let index = 0; index < size; index += 1) {
    const side = index === centre ? 0 : index < centre ? -1 : 1;
    if (probe === "antisymmetric_amplitude") {
      for (let component = 0; component < COMPONENTS; component += 1) {
        direction[component][index] = side * fields[component][index];
      }
    } else if (probe === "relative_phase_one") {
      direction[0][index] = side * fields[0][index];
      direction[2][index] = -side * fields[2][index];
    } else if (probe === "relative_phase_two") {
      direction[1][index] = side * fields[1][index];
      direction[2][index] = -side * fields[2][index];
    } else if (probe === "stretch") {
      for (let component = 0; component < COMPONENTS; component += 1) {
        const left = index === 0 ? 0 : fields[component][index - 1];
        const right = index === size - 1 ? 0 : fields[component][index + 1];
        direction[component][index] = -side * (right - left) / (2 * dx);
      }
    }
  }
  return { direction, imaginary: probe === "relative_phase_one" || probe === "relative_phase_two" };
}

function squaredNorm(fields) {
  let total = 0;
  for (const field of fields) for (let index = 0; index < field.length; index += 1) total += field[index] * field[index];
  return total;
}

function pairInitialState(fields, dx, probe, parameters) {
  const state = createState(fields, parameters.frequencies);
  if (probe !== "unperturbed_control") {
    const { direction, imaginary } = pairDirection(fields, dx, probe);
    const norm = squaredNorm(direction);
    if (!(norm > 0)) throw new CollectiveStationaryError(`Perturbation ${probe} vanishes.`);
    const scale = parameters.perturbationFraction * Math.sqrt(squaredNorm(fields) / norm);
    addPerturbation(state, direction, imaginary, scale, parameters.frequencies);
  }
  return state;
}

// Evolves one probe of a two-node state and stops at the first departure:
// transferred charge above the declared fraction, separation outside its
// band, or a node's peak density outside its band.
function runPairProbe(fields, dx, dt, duration, probe, parameters, chargeScale, includeTrace) {
  const state = pairInitialState(fields, dx, probe, parameters);
  const steps = Math.round(duration / dt);
  const sampleStride = Math.round(parameters.sampleInterval / dt);
  const conservationStride = Math.round(parameters.conservationSampleInterval / dt);
  const traceStride = Math.max(sampleStride, Math.round(steps / (parameters.traceCount - 1) / sampleStride) * sampleStride);
  const observed = {};
  halfObservables(state, dx, observed);
  const reference = {
    separation: observed.separation,
    leftPeak: observed.leftPeak,
    rightPeak: observed.rightPeak,
    imbalance1: (observed.rightCharge1 - observed.leftCharge1) / (2 * chargeScale),
    imbalance2: (observed.rightCharge2 - observed.leftCharge2) / (2 * chargeScale)
  };
  const energy0 = stateEnergy(state, dx, parameters);
  const total1 = observed.totalCharge1;
  const total2 = observed.totalCharge2;
  const step = createStepper(state, dx, dt, parameters);
  let departureTime = NO_DEPARTURE;
  let maximumImbalanceChange = 0;
  let maximumEnergyDrift = 0;
  let maximumChargeDrift = 0;
  const trace = [];
  for (let index = 0; index <= steps; index += 1) {
    if (index % sampleStride === 0) {
      if (index > 0) halfObservables(state, dx, observed);
      const change1 = Math.abs((observed.rightCharge1 - observed.leftCharge1) / (2 * chargeScale) - reference.imbalance1);
      const change2 = Math.abs((observed.rightCharge2 - observed.leftCharge2) / (2 * chargeScale) - reference.imbalance2);
      const change = Math.max(change1, change2);
      if (change > maximumImbalanceChange) maximumImbalanceChange = change;
      const separationRatio = reference.separation === 0 ? 0 : observed.separation / reference.separation;
      const leftRatio = observed.leftPeak / reference.leftPeak;
      const rightRatio = observed.rightPeak / reference.rightPeak;
      if (includeTrace && index % traceStride === 0) {
        trace.push({
          time: portableTraceValue(index * dt, parameters),
          imbalanceChange: portableTraceValue(change, parameters),
          separationRatio: portableTraceValue(separationRatio, parameters),
          peakRatio: portableTraceValue(Math.max(leftRatio, rightRatio), parameters)
        });
      }
      const inside =
        change <= parameters.imbalanceChangeMaximum &&
        separationRatio <= parameters.separationBandFactor &&
        separationRatio * parameters.separationBandFactor >= 1 &&
        leftRatio <= parameters.peakBandFactor && leftRatio * parameters.peakBandFactor >= 1 &&
        rightRatio <= parameters.peakBandFactor && rightRatio * parameters.peakBandFactor >= 1;
      if (!inside) {
        departureTime = index * dt;
        break;
      }
    }
    if (index % conservationStride === 0 && index > 0) {
      const energyDrift = relativeDrift(stateEnergy(state, dx, parameters), energy0);
      if (energyDrift > maximumEnergyDrift) maximumEnergyDrift = energyDrift;
      const drift1 = relativeDrift(observed.totalCharge1, total1);
      const drift2 = relativeDrift(observed.totalCharge2, total2);
      if (drift1 > maximumChargeDrift) maximumChargeDrift = drift1;
      if (drift2 > maximumChargeDrift) maximumChargeDrift = drift2;
    }
    if (index === steps) break;
    step();
  }
  return { id: probe, departureTime, maximumImbalanceChange, maximumEnergyDrift, maximumChargeDrift, trace };
}

// ------------------------------------------- charged-study node quantities

function relativeChange(left, right) {
  const scale = Math.max(Math.abs(left), Math.abs(right));
  return scale === 0 ? 0 : Math.abs(left - right) / scale;
}

function gammaOf(fields, dx) {
  let total = 0;
  for (let index = 0; index < fields[0].length; index += 1) {
    const composite = fields[0][index] + fields[1][index] + fields[2][index];
    total += composite * composite;
  }
  return dx * total;
}

// Density peak and 90-percent support radius about the density centroid.
function nodeShape(state, dx, halfWidth, density) {
  const size = state.size;
  const o1 = size;
  const o2 = 2 * size;
  let peak = 0;
  let total = 0;
  let moment = 0;
  for (let index = 0; index < size; index += 1) {
    const value = state.real[index] * state.real[index] + state.imaginary[index] * state.imaginary[index] +
      state.real[o1 + index] * state.real[o1 + index] + state.imaginary[o1 + index] * state.imaginary[o1 + index] +
      state.real[o2 + index] * state.real[o2 + index] + state.imaginary[o2 + index] * state.imaginary[o2 + index];
    density[index] = value;
    if (value > peak) peak = value;
    total += value;
    moment += (-halfWidth + (index + 1) * dx) * value;
  }
  if (!(total > 0)) return { peak, radius: 0 };
  const centroid = moment / total;
  let left = Math.floor((centroid + halfWidth) / dx) - 1;
  if (left < -1) left = -1;
  if (left > size - 1) left = size - 1;
  let right = left + 1;
  const target = 0.9 * total;
  let accumulated = 0;
  let radius = 0;
  while (accumulated < target && (left >= 0 || right < size)) {
    const leftDistance = left >= 0 ? centroid - (-halfWidth + (left + 1) * dx) : Infinity;
    const rightDistance = right < size ? (-halfWidth + (right + 1) * dx) - centroid : Infinity;
    if (leftDistance <= rightDistance) {
      accumulated += density[left];
      radius = leftDistance;
      left -= 1;
    } else {
      accumulated += density[right];
      radius = rightDistance;
      right += 1;
    }
  }
  return { peak, radius };
}

function nodePerturbationProfile(perturbation, fields, component, position, index) {
  if (perturbation.spatialProfile === "stationary-envelope") return fields[component][index];
  if (perturbation.spatialProfile === "squared-lorentzian-width-0.8-centered-at-1.5") {
    const y = (position - 1.5) / 0.8;
    const denominator = 1 + y * y;
    return 1 / (denominator * denominator);
  }
  if (perturbation.spatialProfile === "odd-squared-lorentzian-width-1-centered-at-minus-1.5") {
    const y = position + 1.5;
    const denominator = 1 + y * y;
    return y / (denominator * denominator);
  }
  throw new TypeError(`Unsupported charged-study profile: ${perturbation.spatialProfile}`);
}

function nodeInitialState(fields, dx, halfWidth, frequencies, perturbation, fraction) {
  const state = createState(fields, frequencies);
  if (perturbation) {
    const size = state.size;
    const direction = [new Float64Array(size), new Float64Array(size), new Float64Array(size)];
    for (let component = 0; component < COMPONENTS; component += 1) {
      for (let index = 0; index < size; index += 1) {
        direction[component][index] = perturbation.componentDirection[component] *
          nodePerturbationProfile(perturbation, fields, component, -halfWidth + (index + 1) * dx, index);
      }
    }
    const norm = squaredNorm(direction);
    const background = squaredNorm(fields);
    if (!(norm > 0) || !(background > 0)) throw new CollectiveStationaryError("A node perturbation vanishes.");
    addPerturbation(
      state, direction, perturbation.field === "imaginary", fraction * Math.sqrt(background / norm), frequencies
    );
  }
  return state;
}

// One probe of the charged-study bank on a single node: the state departs
// when its density peak or support radius leaves the declared band.
function runNodeProbe(fields, dx, halfWidth, physical, frequencies, perturbation, charged, steps) {
  const dt = charged.dynamicDuration / steps;
  const shapeStride = Math.round(steps * charged.shapeSampleInterval / charged.dynamicDuration);
  const conservationStride = shapeStride * Math.round(charged.conservationSampleInterval / charged.shapeSampleInterval);
  const density = new Float64Array(fields[0].length);
  const reference = nodeShape(
    nodeInitialState(fields, dx, halfWidth, frequencies, null, charged.perturbationFraction),
    dx, halfWidth, density
  );
  const state = nodeInitialState(fields, dx, halfWidth, frequencies, perturbation, charged.perturbationFraction);
  const energy0 = stateEnergy(state, dx, physical);
  const observed = {};
  halfObservables(state, dx, observed);
  const charge1 = observed.totalCharge1;
  const charge2 = observed.totalCharge2;
  const step = createStepper(state, dx, dt, physical);
  let worstExcursion = 1;
  let maximumEnergyDrift = 0;
  let maximumChargeDrift = 0;
  let departureTime = NO_DEPARTURE;
  for (let index = 0; index <= steps; index += 1) {
    if (index % shapeStride === 0) {
      const shape = nodeShape(state, dx, halfWidth, density);
      const excursion = !(shape.peak > 0) || !(shape.radius > 0)
        ? Infinity
        : Math.max(
          shape.peak / reference.peak, reference.peak / shape.peak,
          shape.radius / reference.radius, reference.radius / shape.radius
        );
      if (excursion > worstExcursion) worstExcursion = excursion;
      if (index % conservationStride === 0) {
        const energyDrift = relativeChange(stateEnergy(state, dx, physical), energy0);
        if (energyDrift > maximumEnergyDrift) maximumEnergyDrift = energyDrift;
        halfObservables(state, dx, observed);
        const drift = Math.max(
          relativeChange(observed.totalCharge1, charge1), relativeChange(observed.totalCharge2, charge2)
        );
        if (drift > maximumChargeDrift) maximumChargeDrift = drift;
      }
      if (!(excursion <= charged.shapeBandFactor)) {
        departureTime = (index / shapeStride) * charged.shapeSampleInterval;
        break;
      }
    }
    if (index === steps) break;
    step();
  }
  if (!Number.isFinite(worstExcursion)) worstExcursion = Number.MAX_SAFE_INTEGER;
  return { departed: departureTime >= 0, departureTime, worstExcursion, maximumEnergyDrift, maximumChargeDrift };
}

// Every quantity of the charged Phase-C study for a node given by its
// fine-grid solution. The other grids are solved from that solution, so the
// evaluation also reaches nodes close to the droplet limit.
function chargedNodeMetrics(fineFields, frequencies, parameters) {
  const charged = parameters.chargedStudy;
  const physical = {
    massSquared: parameters.massSquared,
    lambda: parameters.lambda,
    quarticCoefficient: parameters.quarticCoefficient
  };
  const numerics = { ...parameters, kernelTolerance: charged.kernelTolerance };
  const effective = effectiveMassSquared(parameters.massSquared, frequencies);
  const dx = 2 * charged.baseHalfWidth / charged.fineIntervals;
  const solve = (seed, spacing, effectiveMass = effective) => newtonParity(
    seed, [1, 1, 1], spacing, effectiveMass, parameters.lambda, parameters.quarticCoefficient, parameters
  );
  const fine = solve(fineFields, dx);
  const coarse = solve(fine.fields.map((field) => {
    const out = new Float64Array(charged.coarseIntervals - 1);
    for (let index = 0; index < out.length; index += 1) out[index] = field[2 * index + 1];
    return out;
  }), 2 * dx);
  const extended = solve(embed(fine.fields, charged.extendedIntervals - 1), dx);
  const refined = solve(refine(fine.fields), dx / 2);

  const gammaCoarse = gammaOf(coarse.fields, 2 * dx);
  const gammaFine = gammaOf(fine.fields, dx);
  const gammaExtended = gammaOf(extended.fields, dx);
  let difference = 0;
  let reference = 0;
  for (let component = 0; component < COMPONENTS; component += 1) {
    for (let index = 0; index < coarse.fields[component].length; index += 1) {
      const fineValue = fine.fields[component][2 * index + 1];
      const delta = coarse.fields[component][index] - fineValue;
      difference += delta * delta * 2 * dx;
      reference += fineValue * fineValue * 2 * dx;
    }
  }
  const radiusFine = supportRadius90(fine.fields, dx);
  const radiusExtended = supportRadius90(extended.fields, dx);
  const size = fine.fields[0].length;
  const norms = componentNorms(fine.fields, dx, 0, size);
  const numbers = [frequencies[0] * norms[0], frequencies[1] * norms[1], frequencies[2] * norms[2]];
  const energy = stationaryEnergy(fine.fields, dx, parameters, frequencies);
  const freeQuantaEnergy =
    Math.sqrt(parameters.massSquared[0]) * Math.abs(numbers[0]) +
    Math.sqrt(parameters.massSquared[1]) * Math.abs(numbers[1]) +
    Math.sqrt(parameters.massSquared[2]) * Math.abs(numbers[2]);
  const realSector = sectorCounts(fine.fields, dx, effective, numerics, "real");
  const phaseSector = sectorCounts(fine.fields, dx, effective, numerics, "phase");

  const responseAt = (step) => {
    const response = [[0, 0], [0, 0]];
    for (let column = 0; column < 2; column += 1) {
      const chargesAt = (direction) => {
        const shifted = frequencies.slice();
        shifted[column] += direction * step;
        shifted[2] = -(shifted[0] + shifted[1]);
        const neighbour = solve(fine.fields, dx, effectiveMassSquared(parameters.massSquared, shifted));
        if (!localized(neighbour.fields)) throw new CollectiveStationaryError("A neighbouring node is not localized.");
        return chargesOf(componentNorms(neighbour.fields, dx, 0, size), shifted);
      };
      const plus = chargesAt(1);
      const minus = chargesAt(-1);
      response[0][column] = (plus[0] - minus[0]) / (2 * step);
      response[1][column] = (plus[1] - minus[1]) / (2 * step);
    }
    const offDiagonal = 0.5 * (response[0][1] + response[1][0]);
    const determinant = response[0][0] * response[1][1] - offDiagonal * offDiagonal;
    const trace = -(response[0][0] + response[1][1]);
    const positiveCount = determinant < 0 ? 1 : determinant > 0 ? (trace > 0 ? 2 : 0) : (trace > 0 ? 1 : 0);
    return { response, symmetryDefect: Math.abs(response[0][1] - response[1][0]), determinant, positiveCount };
  };
  // The step of the charged study is used when both neighbouring
  // nodes exist. A node closer to the droplet limit than that step has no
  // neighbour below it, so the step is halved until both exist.
  let responseStep = charged.frequencyResponseStep;
  let response = null;
  for (let halving = 0; halving <= parameters.responseStepHalvingLimit && response === null; halving += 1) {
    try {
      response = responseAt(responseStep);
    } catch (error) {
      if (!(error instanceof CollectiveStationaryError)) throw error;
      responseStep /= 2;
    }
  }
  if (response === null) throw new CollectiveStationaryError("No charge response step has both neighbours.");
  const halfStepResponse = responseAt(responseStep / 2);
  const constrainedStability =
    realSector.nearZero === 1 && phaseSector.nearZero === 2 &&
    response.positiveCount === halfStepResponse.positiveCount &&
    realSector.negative + phaseSector.negative === response.positiveCount;

  const probes = [null, ...charged.perturbations];
  const baseSteps = charged.dynamicBaseSteps;
  const refinedSteps = charged.timeRefinementFactor * baseSteps;
  const bank = (fields, spacing, steps) => probes.map((perturbation) => runNodeProbe(
    fields, spacing, charged.baseHalfWidth, physical, frequencies, perturbation, charged, steps
  ));
  const banks = {
    base: bank(fine.fields, dx, baseSteps),
    time_refined: bank(fine.fields, dx, refinedSteps),
    space_refined: bank(refined.fields, dx / 2, refinedSteps)
  };
  const maximumOf = (entries, field) => entries.reduce((value, entry) => Math.max(value, entry[field]), 0);
  const worst = Object.fromEntries(
    CHARGED_RESOLUTIONS.map((id) => [id, maximumOf(banks[id], "worstExcursion")])
  );
  const patternAgreement = banks.base.every((entry, index) =>
    entry.departed === banks.time_refined[index].departed &&
    entry.departed === banks.space_refined[index].departed);

  const metrics = {
    true_vacuum_certificate_margin: trueVacuumCertificateMargin(physical),
    frequency_balance_abs: Math.abs(frequencies[0] + frequencies[1] + frequencies[2]),
    evanescence_minimum: Math.min(effective[0], effective[1], effective[2]),
    stationarity_max_residual_coarse: coarse.maxResidual,
    stationarity_max_residual_fine: fine.maxResidual,
    stationarity_max_residual_extended: extended.maxResidual,
    stationarity_max_residual_refined: refined.maxResidual,
    gamma_coarse: gammaCoarse,
    gamma_fine: gammaFine,
    gamma_extended: gammaExtended,
    gamma_grid_relative_change: relativeChange(gammaCoarse, gammaFine),
    gamma_domain_relative_change: relativeChange(gammaFine, gammaExtended),
    profile_grid_relative_l2: reference === 0 ? 0 : Math.sqrt(difference / reference),
    support_radius_90_fine: radiusFine,
    support_radius_90_extended: radiusExtended,
    support_radius_relative_change: relativeChange(radiusFine, radiusExtended),
    peak_density_fine: peakDensity(fine.fields, 0, size),
    charge_1_fine: numbers[0] - numbers[2],
    charge_2_fine: numbers[1] - numbers[2],
    energy_fine: energy,
    free_quanta_energy_ratio_fine: freeQuantaEnergy === 0 ? 0 : energy / freeQuantaEnergy,
    real_sector_negative_count: realSector.negative,
    real_sector_near_zero_count: realSector.nearZero,
    phase_sector_negative_count: phaseSector.negative,
    phase_sector_near_zero_count: phaseSector.nearZero,
    charge_response_11: response.response[0][0],
    charge_response_12: response.response[0][1],
    charge_response_21: response.response[1][0],
    charge_response_22: response.response[1][1],
    charge_response_symmetry_defect: response.symmetryDefect,
    charge_hessian_determinant: response.determinant,
    charge_hessian_positive_count: response.positiveCount,
    charge_hessian_positive_count_half_step: halfStepResponse.positiveCount,
    constrained_stability_flag: constrainedStability ? 1 : 0,
    dynamic_time_relative_change: relativeChange(worst.base, worst.time_refined),
    dynamic_space_relative_change: relativeChange(worst.time_refined, worst.space_refined),
    dynamic_departure_pattern_agreement: patternAgreement ? 1 : 0
  };
  metrics.response_step = responseStep;
  for (const id of CHARGED_RESOLUTIONS) {
    metrics[`dynamic_departure_count_${id}`] = banks[id].filter((entry) => entry.departed).length;
    metrics[`dynamic_worst_shape_excursion_${id}`] = worst[id];
    metrics[`dynamic_max_energy_relative_drift_${id}`] = maximumOf(banks[id], "maximumEnergyDrift");
    metrics[`dynamic_max_charge_relative_drift_${id}`] = maximumOf(banks[id], "maximumChargeDrift");
  }
  const prefixes = [PHASE_C_CHARGED_CONTROL_PROBE, ...charged.perturbations.map((entry) => entry.id)]
    .map(probeQuantityPrefix);
  banks.space_refined.forEach((probe, index) => {
    metrics[`${prefixes[index]}_shape_excursion_space_refined`] = probe.worstExcursion;
    metrics[`${prefixes[index]}_departure_time_space_refined`] = probe.departureTime;
  });
  return metrics;
}

// ---------------------------------------------------------------- analysis

function prepareNode(parameters) {
  const dx = parameters.spacing;
  const effective = effectiveMassSquared(parameters.massSquared, parameters.frequencies);
  if (!(Math.min(effective[0], effective[1], effective[2]) > 0)) {
    throw new CollectiveStationaryError("A component of the node is not evanescent.");
  }
  const seed = parameters.node.components.map((component) => Float64Array.from(component));
  const { fields, maxResidual } = newtonParity(
    seed, [1, 1, 1], dx, effective, parameters.lambda, parameters.quarticCoefficient, parameters
  );
  const norms = componentNorms(fields, dx, 0, fields[0].length);
  const [charge1, charge2] = chargesOf(norms, parameters.frequencies);
  return {
    fields,
    dx,
    effective,
    residual: maxResidual,
    energy: stationaryEnergy(fields, dx, parameters, parameters.frequencies),
    grand: grandPotential(fields, dx, effective, parameters.lambda, parameters.quarticCoefficient),
    charge1,
    charge2,
    peak: peakDensity(fields, 0, fields[0].length),
    radiusSteps: Math.round(parameters.node.supportRadius90 / dx)
  };
}

export function gridSizeFor(halfWidth, dx) {
  return Math.round(2 * halfWidth / dx) - 1;
}

// Searches a stationary two-node state in one parity sector from superposed
// seeds. A state counts only when it has two separated lobes.
function searchPair(nodeFields, radiusSteps, signs, dx, effective, parameters, size, seedFactors) {
  const centred = nodeFields[0].length === size ? nodeFields : embedOrCrop(nodeFields, size);
  for (const factor of seedFactors) {
    // Each node sits factor * r90 / 2 from the centre.
    const steps = Math.round(factor * radiusSteps / 2);
    if (steps < 1 || 2 * steps >= size) continue;
    let solution;
    try {
      solution = newtonParity(
        pairSeed(centred, steps, signs), signs, dx, effective,
        parameters.lambda, parameters.quarticCoefficient, parameters
      );
    } catch (error) {
      if (!(error instanceof CollectiveStationaryError)) throw error;
      continue;
    }
    const separation = staticSeparation(solution.fields, dx);
    if (separation >= parameters.minimumSeparationFactor * radiusSteps * dx) {
      return { fields: solution.fields, residual: solution.maxResidual, separation };
    }
  }
  return null;
}

function embedOrCrop(fields, size) {
  return fields[0].length <= size ? embed(fields, size) : crop(fields, size);
}

function emptySlotMetrics(metrics, slot) {
  for (const name of [
    "found", "residual", "separation", "domain_separation_change", "grand_potential_shift",
    "half_charge_ratio_1", "half_charge_ratio_2", "half_peak_ratio", "real_negative_count",
    "real_near_zero_count", "phase_negative_count", "phase_near_zero_count", "departure_count",
    "worst_imbalance_change", "max_energy_relative_drift", "max_charge_relative_drift",
    "refined_separation"
  ]) metrics[`${slot}_${name}`] = 0;
  for (const probe of PHASE_D_PROBES) metrics[`${slot}_${probe}_departure_time`] = NOT_APPLICABLE;
  metrics[`${slot}_refined_control_departure_time`] = NOT_APPLICABLE;
  metrics[`${slot}_refined_amplitude_departure_time`] = NOT_APPLICABLE;
}

function analysePairSlot(slot, node, parameters, metrics, visualization) {
  const configuration = PHASE_D_CONFIGURATIONS.find((entry) => entry.id === slot.configuration);
  const signs = configuration.signs;
  const dx = node.dx;
  emptySlotMetrics(metrics, slot.id);
  let pair;
  let domainChange = 0;
  if (slot.boxed) {
    const size = gridSizeFor(metrics.box_half_width, dx);
    // The two nodes start at the quarter points of the box.
    const quarterFactor = [Math.round(metrics.box_half_width / (node.radiusSteps * dx))];
    pair = searchPair(node.fields, node.radiusSteps, signs, dx, node.effective, parameters, size, quarterFactor);
  } else {
    const size = gridSizeFor(parameters.pairHalfWidth, dx);
    pair = searchPair(
      node.fields, node.radiusSteps, signs, dx, node.effective, parameters, size,
      parameters.seedSeparationFactors
    );
    if (pair) {
      // A free pair must not depend on the walls: repeat on the wider domain.
      const wideSize = gridSizeFor(parameters.pairExtendedHalfWidth, dx);
      let wide = null;
      try {
        wide = newtonParity(
          embed(pair.fields, wideSize), signs, dx, node.effective,
          parameters.lambda, parameters.quarticCoefficient, parameters
        );
      } catch (error) {
        if (!(error instanceof CollectiveStationaryError)) throw error;
      }
      if (!wide) pair = null;
      else domainChange = relativeDrift(staticSeparation(wide.fields, dx), pair.separation);
    }
  }
  if (!pair) return;
  const size = pair.fields[0].length;
  const centre = (size - 1) / 2;
  const rightNorms = componentNorms(pair.fields, dx, centre + 1, size);
  const [half1, half2] = chargesOf(rightNorms, parameters.frequencies);
  const real = safeSectorCounts(pair.fields, dx, node.effective, parameters, "real");
  const phase = safeSectorCounts(pair.fields, dx, node.effective, parameters, "phase");
  metrics[`${slot.id}_found`] = 1;
  metrics[`${slot.id}_residual`] = pair.residual;
  metrics[`${slot.id}_separation`] = pair.separation;
  metrics[`${slot.id}_domain_separation_change`] = domainChange;
  metrics[`${slot.id}_grand_potential_shift`] =
    grandPotential(pair.fields, dx, node.effective, parameters.lambda, parameters.quarticCoefficient) -
    2 * node.grand;
  metrics[`${slot.id}_half_charge_ratio_1`] = half1 / node.charge1;
  metrics[`${slot.id}_half_charge_ratio_2`] = half2 / node.charge2;
  metrics[`${slot.id}_half_peak_ratio`] = peakDensity(pair.fields, centre + 1, size) / node.peak;
  metrics[`${slot.id}_real_negative_count`] = real.negative;
  metrics[`${slot.id}_real_near_zero_count`] = real.nearZero;
  metrics[`${slot.id}_phase_negative_count`] = phase.negative;
  metrics[`${slot.id}_phase_near_zero_count`] = phase.nearZero;

  const chargeScale = Math.max(Math.abs(node.charge1), Math.abs(node.charge2));
  const dt = parameters.timeStep;
  const probes = PHASE_D_PROBES.map((probe) =>
    runPairProbe(pair.fields, dx, dt, parameters.pairDuration, probe, parameters, chargeScale, true));
  let departures = 0;
  let worstImbalance = 0;
  let energyDrift = 0;
  let chargeDrift = 0;
  for (const probe of probes) {
    metrics[`${slot.id}_${probe.id}_departure_time`] = probe.departureTime;
    if (probe.departureTime >= 0) departures += 1;
    if (probe.maximumImbalanceChange > worstImbalance) worstImbalance = probe.maximumImbalanceChange;
    if (probe.maximumEnergyDrift > energyDrift) energyDrift = probe.maximumEnergyDrift;
    if (probe.maximumChargeDrift > chargeDrift) chargeDrift = probe.maximumChargeDrift;
  }
  metrics[`${slot.id}_departure_count`] = departures;
  metrics[`${slot.id}_worst_imbalance_change`] = worstImbalance;
  metrics[`${slot.id}_max_energy_relative_drift`] = energyDrift;
  metrics[`${slot.id}_max_charge_relative_drift`] = chargeDrift;

  // Half the grid spacing and half the time step for two probes. When the
  // refined state cannot be solved the refined quantities stay not-applicable
  // and the refinement check of this pair fails.
  let refined = null;
  try {
    refined = newtonParity(
      refine(pair.fields), signs, dx / 2, node.effective,
      parameters.lambda, parameters.quarticCoefficient, parameters
    );
  } catch (error) {
    if (!(error instanceof CollectiveStationaryError)) throw error;
  }
  if (refined) {
    metrics[`${slot.id}_refined_separation`] = staticSeparation(refined.fields, dx / 2);
    for (const [probe, name] of [
      ["unperturbed_control", "refined_control_departure_time"],
      ["antisymmetric_amplitude", "refined_amplitude_departure_time"]
    ]) {
      metrics[`${slot.id}_${name}`] = runPairProbe(
        refined.fields, dx / 2, dt / 2, parameters.pairDuration, probe, parameters, chargeScale, false
      ).departureTime;
    }
  }
  visualization.pairs.push({
    slot: slot.id,
    halfWidth: (size + 1) * dx / 2,
    dx: portableTraceValue(dx, parameters),
    components: pair.fields.map((field) => Array.from(field, (value) => portableTraceValue(value, parameters))),
    probes: probes.map((probe) => ({
      id: probe.id,
      departureTime: portableTraceValue(probe.departureTime, parameters),
      trace: probe.trace
    }))
  });
}

// Superposition potential V = G[two nodes] - 2 G[node] at a separation of
// 2 * steps grid steps, from the single-node profile alone.
function superpositionPotential(centred, steps, signs, node, parameters) {
  return grandPotential(
    pairSeed(centred, steps, signs), node.dx, node.effective, parameters.lambda, parameters.quarticCoefficient
  ) - 2 * node.grand;
}

function measuredDisplacement(centred, steps, signs, node, parameters) {
  const state = createState(pairSeed(centred, steps, signs), parameters.frequencies);
  const observed = {};
  const initial = halfObservables(state, node.dx, observed).separation;
  const count = Math.round(parameters.interactionDuration / parameters.timeStep);
  const step = createStepper(state, node.dx, parameters.timeStep, parameters);
  for (let index = 0; index < count; index += 1) step();
  return { initial, displacement: halfObservables(state, node.dx, observed).separation - initial };
}

function runPairs(parameters) {
  const node = prepareNode(parameters);
  const dx = node.dx;
  const metrics = {
    node_stationarity_residual: node.residual,
    node_energy: node.energy,
    node_charge_1: node.charge1,
    node_charge_2: node.charge2,
    node_grand_potential: node.grand,
    box_half_width: 2 * Math.round(
      parameters.boxHalfWidthNumerator * parameters.node.supportRadius90 / parameters.boxHalfWidthDenominator
    )
  };
  const visualization = { schemaVersion: "1", scenarioId: parameters.scenarioId, pairs: [] };

  // Family I: the pair force predicted from one node against the first motion
  // of two nodes released at rest.
  const centred = embed(node.fields, gridSizeFor(parameters.pairHalfWidth, dx));
  const steps = Math.round(parameters.interactionSeparationFactor * node.radiusSteps / 2);
  const duration = parameters.interactionDuration;
  for (const { id, signs } of PHASE_D_CONFIGURATIONS) {
    const potential = superpositionPotential(centred, steps, signs, node, parameters);
    // The separation changes by 2 dx when each node moves one grid step.
    const slope = (
      superpositionPotential(centred, steps + 1, signs, node, parameters) -
      superpositionPotential(centred, steps - 1, signs, node, parameters)
    ) / (4 * dx);
    const measured = measuredDisplacement(centred, steps, signs, node, parameters);
    metrics[`${id}_predicted_potential`] = potential;
    metrics[`${id}_predicted_force`] = -slope;
    // Reduced mass E / 2 of two nodes of energy E: d'' = -V' / (E / 2).
    metrics[`${id}_predicted_displacement`] = -slope * duration * duration / node.energy;
    metrics[`${id}_measured_displacement`] = measured.displacement;
    metrics.interaction_initial_separation = measured.initial;
  }

  // Family II: stationary two-node states and their persistence.
  for (const slot of PHASE_D_PAIR_SLOTS) analysePairSlot(slot, node, parameters, metrics, visualization);
  return { metrics, visualization };
}

// Share of the dominant conserved charge inside a window around the density
// centroid, and the peak density.
function lumpObservables(state, dx, windowSteps, useFirstCharge, out) {
  const size = state.size;
  const o1 = size;
  const o2 = 2 * size;
  let weight = 0;
  let moment = 0;
  let peak = 0;
  for (let index = 0; index < size; index += 1) {
    const density = state.real[index] * state.real[index] + state.imaginary[index] * state.imaginary[index] +
      state.real[o1 + index] * state.real[o1 + index] + state.imaginary[o1 + index] * state.imaginary[o1 + index] +
      state.real[o2 + index] * state.real[o2 + index] + state.imaginary[o2 + index] * state.imaginary[o2 + index];
    weight += density;
    moment += index * density;
    if (density > peak) peak = density;
  }
  const centroid = weight === 0 ? (size - 1) / 2 : moment / weight;
  const offset = useFirstCharge ? 0 : o1;
  let inside = 0;
  let total = 0;
  for (let index = 0; index < size; index += 1) {
    const charge =
      state.real[offset + index] * state.imaginaryVelocity[offset + index] -
      state.imaginary[offset + index] * state.realVelocity[offset + index] -
      (state.real[o2 + index] * state.imaginaryVelocity[o2 + index] -
        state.imaginary[o2 + index] * state.realVelocity[o2 + index]);
    total += charge;
    const distance = index - centroid;
    if (distance <= windowSteps && -distance <= windowSteps) inside += charge;
  }
  out.share = total === 0 ? 0 : inside / total;
  out.peak = peak;
  out.totalCharge = dx * total;
  return out;
}

// Two in-phase nodes released at rest in a closed box. Reports when one lump
// first holds the declared share of the charge and the smallest share it
// holds afterwards.
function runFusion(nodeFields, node, dx, dt, parameters, includeTrace) {
  const size = gridSizeFor(parameters.fusionHalfWidth, dx);
  const scale = Math.round(node.dx / dx);
  const radiusSteps = node.radiusSteps * scale;
  const steps = Math.round(parameters.interactionSeparationFactor * radiusSteps / 2);
  const centred = embedOrCrop(nodeFields, size);
  const state = createState(pairSeed(centred, steps, [1, 1, 1]), parameters.frequencies);
  const windowSteps = parameters.lumpRadiusFactor * radiusSteps;
  const useFirstCharge = Math.abs(node.charge1) >= Math.abs(node.charge2);
  const count = Math.round(parameters.fusionDuration / dt);
  const sampleStride = Math.round(parameters.conservationSampleInterval / dt);
  const traceStride = Math.round(count / (parameters.traceCount - 1) / sampleStride) * sampleStride;
  const observed = {};
  const energy0 = stateEnergy(state, dx, parameters);
  const charge0 = lumpObservables(state, dx, windowSteps, useFirstCharge, observed).totalCharge;
  const step = createStepper(state, dx, dt, parameters);
  let mergeTime = NO_DEPARTURE;
  let minimumShare = 1;
  let finalShare = 0;
  let peakMaximum = 0;
  let maximumEnergyDrift = 0;
  let maximumChargeDrift = 0;
  const trace = [];
  for (let index = 0; index <= count; index += 1) {
    if (index % sampleStride === 0) {
      lumpObservables(state, dx, windowSteps, useFirstCharge, observed);
      const time = index * dt;
      if (mergeTime < 0 && observed.share >= parameters.lumpShareMinimum) mergeTime = time;
      if (time >= parameters.fusionEvaluationStart && observed.share < minimumShare) minimumShare = observed.share;
      if (observed.peak > peakMaximum) peakMaximum = observed.peak;
      finalShare = observed.share;
      if (index > 0) {
        const energyDrift = relativeDrift(stateEnergy(state, dx, parameters), energy0);
        if (energyDrift > maximumEnergyDrift) maximumEnergyDrift = energyDrift;
        const chargeDrift = relativeDrift(observed.totalCharge, charge0);
        if (chargeDrift > maximumChargeDrift) maximumChargeDrift = chargeDrift;
      }
      if (includeTrace && index % traceStride === 0) {
        trace.push({
          time: portableTraceValue(time, parameters),
          lumpShare: portableTraceValue(observed.share, parameters),
          peakDensity: portableTraceValue(observed.peak, parameters)
        });
      }
    }
    if (index === count) break;
    step();
  }
  return {
    initialSeparation: 2 * steps * dx,
    mergeTime,
    minimumShare,
    finalShare,
    peakMaximum,
    maximumEnergyDrift,
    maximumChargeDrift,
    trace
  };
}

// A solved state is a localized node only when it vanishes at the walls.
function localized(fields) {
  const size = fields[0].length;
  let peak = 0;
  let edge = 0;
  for (const field of fields) {
    for (let index = 0; index < size; index += 1) {
      const magnitude = Math.abs(field[index]);
      if (magnitude > peak) peak = magnitude;
    }
    edge = Math.max(edge, Math.abs(field[0]), Math.abs(field[size - 1]));
  }
  return peak > 0 && edge <= 1e-6 * peak;
}

// Follows the symmetric branch omega = (w, w, -2w) downward in w until the
// first charge reaches the declared multiple of the node's charge, then
// bisects. Every solve starts from a neighbouring solved state. Near the
// droplet limit the charge grows without bound over a vanishing frequency
// range, so a step that fails, loses localization or does not raise the
// charge is halved, and the final frequency is reported as a base on a
// 1e-6 grid plus an offset in units of 1e-6.
function findLargeNode(node, parameters) {
  const dx = node.dx;
  const target = parameters.chargeMultiple * node.charge1;
  const sign = node.charge1 >= 0 ? 1 : -1;
  const solveAt = (w, seeds) => {
    const frequencies = [w, w, -2 * w];
    const effective = effectiveMassSquared(parameters.massSquared, frequencies);
    if (!(w > 0) || !(Math.min(effective[0], effective[1], effective[2]) > 0)) return null;
    for (const seed of seeds) {
      let solution;
      try {
        solution = newtonParity(
          seed, [1, 1, 1], dx, effective, parameters.lambda, parameters.quarticCoefficient, parameters
        );
      } catch (error) {
        if (!(error instanceof CollectiveStationaryError)) throw error;
        continue;
      }
      if (!localized(solution.fields)) continue;
      const charge = chargesOf(componentNorms(solution.fields, dx, 0, solution.fields[0].length), frequencies)[0];
      return { w, frequencies, effective, fields: solution.fields, residual: solution.maxResidual, charge };
    }
    return null;
  };
  let lower = { w: parameters.frequencies[0], fields: node.fields, charge: node.charge1 };
  let upper = null;
  let step = parameters.frequencyMarchStep;
  for (let attempt = 0; attempt < parameters.frequencyMarchLimit && !upper; attempt += 1) {
    const next = solveAt(lower.w - step, [lower.fields]);
    if (next === null || !(sign * next.charge > sign * lower.charge)) {
      step /= 2;
      if (step < parameters.frequencyMarchStepMinimum) break;
    } else if (sign * next.charge >= sign * target) {
      upper = next;
    } else {
      lower = next;
    }
  }
  if (!upper) throw new CollectiveStationaryError("The branch did not reach the declared charge.");
  for (let iteration = 0; iteration < parameters.frequencyBisectionSteps; iteration += 1) {
    const middle = solveAt(0.5 * (lower.w + upper.w), [upper.fields, lower.fields]);
    if (middle === null) throw new CollectiveStationaryError("The branch could not be bisected.");
    if (sign * middle.charge >= sign * target) upper = middle;
    else lower = middle;
  }
  const converged = 0.5 * (lower.w + upper.w);
  const base = Math.round(converged * 1e6) / 1e6;
  const offset = portableMetricValue("large_frequency_offset", (converged - base) * 1e6, parameters, RESIDUAL_IDS);
  const large = solveAt(base + offset * 1e-6, [upper.fields, lower.fields]);
  if (large === null) throw new CollectiveStationaryError("The larger node could not be solved.");
  return { ...large, base, offset };
}

function runFusionKind(parameters) {
  const node = prepareNode(parameters);
  const dx = node.dx;
  const dt = parameters.timeStep;
  const large = findLargeNode(node, parameters);
  const largeParameters = { ...parameters, frequencies: large.frequencies };
  const largeEnergy = stationaryEnergy(large.fields, dx, parameters, large.frequencies);
  const largeRadius = supportRadius90(large.fields, dx);
  const nodeModes = boundModeCounts(node.fields, dx, node.effective, parameters);
  const largeModes = boundModeCounts(large.fields, dx, large.effective, parameters);
  const fusion = runFusion(node.fields, node, dx, dt, parameters, true);
  const refinedNode = newtonParity(
    refine(node.fields), [1, 1, 1], dx / 2, node.effective,
    parameters.lambda, parameters.quarticCoefficient, parameters
  );
  const refinedFusion = runFusion(refinedNode.fields, node, dx / 2, dt / 2, parameters, false);
  const metrics = {
    node_stationarity_residual: node.residual,
    node_energy: node.energy,
    node_charge_1: node.charge1,
    node_bound_mode_count_real: nodeModes.real,
    node_bound_mode_count_phase: nodeModes.phase,
    large_frequency: large.w,
    large_frequency_base: large.base,
    large_frequency_offset: large.offset,
    large_stationarity_residual: large.residual,
    large_energy: largeEnergy,
    large_charge_1: large.charge,
    large_charge_ratio: large.charge / node.charge1,
    large_peak_density: peakDensity(large.fields, 0, large.fields[0].length),
    large_support_radius_90: largeRadius,
    large_bound_mode_count_real: largeModes.real,
    large_bound_mode_count_phase: largeModes.phase,
    fusion_release_fraction: 1 - largeEnergy / (parameters.chargeMultiple * node.energy),
    fusion_initial_separation: fusion.initialSeparation,
    fusion_merge_time: fusion.mergeTime,
    fusion_minimum_lump_share: fusion.minimumShare,
    fusion_final_lump_share: fusion.finalShare,
    fusion_peak_density_maximum: fusion.peakMaximum,
    fusion_max_energy_relative_drift: fusion.maximumEnergyDrift,
    fusion_max_charge_relative_drift: fusion.maximumChargeDrift,
    fusion_refined_merge_time: refinedFusion.mergeTime,
    fusion_refined_minimum_lump_share: refinedFusion.minimumShare,
    large_pair_found: 0,
    large_pair_residual: 0,
    large_pair_separation: 0,
    large_pair_domain_separation_change: 0,
    large_pair_grand_potential_shift: 0,
    large_pair_real_negative_count: 0,
    large_pair_phase_negative_count: 0,
    large_pair_control_departure_time: NOT_APPLICABLE,
    large_pair_phase_departure_time: NOT_APPLICABLE
  };

  // The mixed pair of two large nodes: how fast charge moves between them.
  const mixed = PHASE_D_CONFIGURATIONS.find((entry) => entry.id === "mixed").signs;
  const radiusSteps = Math.max(1, Math.round(largeRadius / dx));
  const size = gridSizeFor(parameters.pairHalfWidth, dx);
  let pair = searchPair(
    large.fields, radiusSteps, mixed, dx, large.effective, largeParameters, size,
    parameters.seedSeparationFactors
  );
  let domainChange = 0;
  if (pair) {
    let wide = null;
    try {
      wide = newtonParity(
        embed(pair.fields, gridSizeFor(parameters.pairExtendedHalfWidth, dx)), mixed, dx, large.effective,
        parameters.lambda, parameters.quarticCoefficient, parameters
      );
    } catch (error) {
      if (!(error instanceof CollectiveStationaryError)) throw error;
    }
    if (!wide) pair = null;
    else domainChange = relativeDrift(staticSeparation(wide.fields, dx), pair.separation);
  }
  if (pair) {
    const largeGrand = grandPotential(large.fields, dx, large.effective, parameters.lambda, parameters.quarticCoefficient);
    metrics.large_pair_found = 1;
    metrics.large_pair_residual = pair.residual;
    metrics.large_pair_separation = pair.separation;
    metrics.large_pair_domain_separation_change = domainChange;
    metrics.large_pair_grand_potential_shift =
      grandPotential(pair.fields, dx, large.effective, parameters.lambda, parameters.quarticCoefficient) -
      2 * largeGrand;
    metrics.large_pair_real_negative_count =
      safeSectorCounts(pair.fields, dx, large.effective, parameters, "real").negative;
    metrics.large_pair_phase_negative_count =
      safeSectorCounts(pair.fields, dx, large.effective, parameters, "phase").negative;
    const chargeScale = Math.abs(large.charge);
    metrics.large_pair_control_departure_time = runPairProbe(
      pair.fields, dx, dt, parameters.largePairDuration, "unperturbed_control", largeParameters, chargeScale, false
    ).departureTime;
    metrics.large_pair_phase_departure_time = runPairProbe(
      pair.fields, dx, dt, parameters.largePairDuration, "relative_phase_one", largeParameters, chargeScale, false
    ).departureTime;
  }
  // The gates of the charged study are evaluated on these quantities.
  // When they cannot be computed the larger node stays unqualified and the
  // remaining results of the scenario are kept.
  let nodeMetrics = null;
  try {
    nodeMetrics = chargedNodeMetrics(large.fields, large.frequencies, parameters);
  } catch (error) {
    if (!(error instanceof CollectiveStationaryError)) throw error;
  }
  metrics.large_node_gates_available = nodeMetrics === null ? 0 : 1;
  metrics.large_node_response_step = nodeMetrics === null ? 0 : nodeMetrics.response_step;
  for (const id of chargedNodeQuantityIds(PHASE_D_CHARGED_PERTURBATION_IDS)) {
    metrics[`large_node_${id}`] = nodeMetrics === null
      ? (id.includes("departure_time") ? NOT_APPLICABLE : 0)
      : nodeMetrics[id];
  }
  return {
    metrics,
    visualization: {
      schemaVersion: "1",
      scenarioId: parameters.scenarioId,
      large: {
        halfWidth: parameters.node.halfWidth,
        dx: portableTraceValue(dx, parameters),
        components: large.fields.map((field) => Array.from(field, (value) => portableTraceValue(value, parameters)))
      },
      fusion: fusion.trace
    }
  };
}

export function runPhaseDNumerics(rawParameters) {
  const parameters = validateParameters(rawParameters);
  return parameters.kind === "pairs" ? runPairs(parameters) : runFusionKind(parameters);
}

// Rounded quantities and display profiles of one scenario, or null when the
// node could not be polished, the branch did not reach the declared charge,
// or an inertia count met a singular block.
export function evaluatePhaseD(rawParameters) {
  const parameters = validateParameters(rawParameters);
  let outcome;
  try {
    outcome = runPhaseDNumerics(parameters);
  } catch (error) {
    if (!(error instanceof CollectiveStationaryError)) throw error;
    return null;
  }
  const values = {};
  for (const id of phaseDQuantityIds(parameters.kind)) {
    if (!Object.prototype.hasOwnProperty.call(outcome.metrics, id)) {
      throw new TypeError(`Missing Phase-D quantity: ${id}`);
    }
    values[id] = portableMetricValue(id, outcome.metrics[id], parameters, RESIDUAL_IDS);
  }
  return { values, visualization: outcome.visualization };
}
