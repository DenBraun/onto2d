import {
  CollectiveStationaryError,
  PHASE_D_PROBES,
  chargesOf, componentNorms, effectiveMassSquared, embed, finitePositive, finiteTriple,
  gridSizeFor, gridSteps, hessianBlocks, newtonParity, pairSeed, peakDensity, positiveInteger,
  refine, relativeDrift, safeSectorCounts, solveHalfDomain, staticSeparation, stationaryEnergy,
  stationaryResidual, supportRadius90
} from "./phase-d-collective-solver.mjs";
import {
  portableMetricValue,
  portableTraceValue,
  validatePortableReporting
} from "./portable-reporting.mjs";

// Nodes of growing charge on the symmetric branch of the declared Phase-C
// energy, their free mixed two-node state, and a control in which each node
// has its own field triplet. Nodes and pairs are solved at fixed charges, so
// the frequencies are unknowns; this stays well conditioned near the droplet
// limit, where a solve at fixed frequency does not. Identity-bearing numbers
// use IEEE addition, subtraction, multiplication, division and square root
// only. The grid, Newton and measurement routines are those of the collective
// solver.

export const PHASE_D_LADDER_KINDS = Object.freeze(["ladder", "own-field"]);
export const PHASE_D_LADDER_PROBES = PHASE_D_PROBES;

const COMPONENTS = 3;
const NOT_APPLICABLE = -2;
const NO_DEPARTURE = -1;
const RESIDUAL_IDS = new Set();
// Relative signs of the mixed configuration (-,-,+).
const MIXED_SIGNS = Object.freeze([-1, -1, 1]);
// Small values are reported in units of 1e-6 to keep digits on the grid.
const SCALED = 1e6;

export function phaseDLadderQuantityIds(kind) {
  if (kind === "ladder") {
    return [
      "base_stationarity_residual", "base_energy", "base_charge_1", "base_charge_2",
      "node_stationarity_residual", "node_march_steps",
      "node_frequency_1_base", "node_frequency_1_offset", "node_frequency_2_base", "node_frequency_2_offset",
      "node_charge_1", "node_charge_2", "node_charge_ratio", "node_energy", "node_energy_per_base",
      "node_free_quanta_energy_ratio", "node_support_radius_90", "node_peak_density",
      "node_real_negative_count", "node_real_near_zero_count",
      "node_phase_negative_count", "node_phase_near_zero_count",
      "frequency_response_11", "frequency_response_12", "frequency_response_21", "frequency_response_22",
      "frequency_response_symmetry_defect", "frequency_response_positive_eigenvalue",
      "frequency_response_negative_eigenvalue_scaled", "frequency_response_negative_eigenvalue_half_step_scaled",
      "pair_evaluated", "pair_found", "pair_seed_index", "pair_residual", "pair_separation",
      "pair_domain_separation_change", "pair_frequency_shift_scaled", "pair_binding_fraction_scaled",
      "pair_half_charge_ratio_1", "pair_half_charge_ratio_2", "pair_half_peak_ratio",
      "pair_real_negative_count", "pair_phase_negative_count",
      ...PHASE_D_PROBES.map((probe) => `pair_${probe}_departure_time`),
      ...PHASE_D_PROBES.map((probe) => `pair_${probe}_max_imbalance_change`),
      "pair_departure_count", "pair_max_energy_relative_drift", "pair_max_charge_relative_drift",
      "pair_refined_separation", "pair_refined_probe_index",
      "pair_refined_probe_departure_time", "pair_refined_control_departure_time"
    ];
  }
  if (kind === "own-field") {
    return [
      "node_stationarity_residual", "node_energy", "node_charge_1", "node_charge_2", "box_half_width",
      "own_found", "own_seed_index", "own_residual", "own_separation", "own_centre_density",
      "own_charge_ratio_1", "own_charge_ratio_2", "own_peak_ratio", "own_grand_potential_shift_fraction",
      ...PHASE_D_PROBES.map((probe) => `own_${probe}_departure_time`),
      ...PHASE_D_PROBES.map((probe) => `own_${probe}_max_imbalance_change`),
      "own_departure_count", "own_max_energy_relative_drift", "own_max_charge_relative_drift",
      "own_refined_separation", "own_refined_control_departure_time", "own_refined_amplitude_departure_time"
    ];
  }
  throw new TypeError(`Unsupported ladder kind: ${kind}`);
}

// ------------------------------------------------- charge-constrained solve

function frequencyTriple(omega) {
  return [omega[0], omega[1], -(omega[0] + omega[1])];
}

// Newton iteration at fixed charges inside one parity sector. The unknowns
// are the envelope at x >= 0 and the two independent frequencies
// (Omega_1, Omega_2); the third frequency is -(Omega_1 + Omega_2). Two extra
// equations fix Q_1 and Q_2. Each iteration solves the half-domain block
// system of the collective solver three times (the residual and the two
// frequency columns) and closes with a 2x2 system for the frequencies.
function newtonCharge(
  initial, signs, dx, physical, startOmega, targets, parameters,
  maxIterations = parameters.newtonMaxIterations
) {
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
  let omega = [startOmega[0], startOmega[1]];
  const residual = new Float64Array(COMPONENTS * size);
  const proposalResidual = new Float64Array(COMPONENTS * size);
  const blocks = new Float64Array(6 * size);
  const halfBlocks = new Float64Array(6 * half);
  const delta = new Float64Array(COMPONENTS * half);
  const columnOne = new Float64Array(COMPONENTS * half);
  const columnTwo = new Float64Array(COMPONENTS * half);
  const offDiagonal = -1 / (dx * dx);
  const firstCoupling = signs.map((sign) => (sign > 0 ? offDiagonal : 0));
  const pair = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];
  const evaluate = (candidateFields, candidateOmega, out) => {
    const frequencies = frequencyTriple(candidateOmega);
    const effective = effectiveMassSquared(physical.massSquared, frequencies);
    if (!(Math.min(effective[0], effective[1], effective[2]) > 0)) {
      return { maximum: Number.POSITIVE_INFINITY };
    }
    const fieldMaximum = stationaryResidual(
      candidateFields, dx, effective, physical.lambda, physical.quarticCoefficient, out
    );
    const norms = componentNorms(candidateFields, dx, 0, size);
    const charges = chargesOf(norms, frequencies);
    const mismatchOne = charges[0] - targets[0];
    const mismatchTwo = charges[1] - targets[1];
    return {
      maximum: Math.max(fieldMaximum, Math.abs(mismatchOne), Math.abs(mismatchTwo)),
      mismatchOne,
      mismatchTwo,
      frequencies,
      effective,
      norms
    };
  };
  // Sum over the whole domain of f_c * v_c for a half-domain vector v that
  // has the parity of component c.
  const weighted = (component, vector) => {
    const field = fields[component];
    let total = field[centre] * vector[component];
    for (let offset = 1; offset < half; offset += 1) {
      total += 2 * field[centre + offset] * vector[COMPONENTS * offset + component];
    }
    return dx * total;
  };
  let state = evaluate(fields, omega, residual);
  if (!Number.isFinite(state.maximum)) {
    throw new CollectiveStationaryError("A component is not evanescent at the starting frequencies.");
  }
  let iterations = 0;
  while (state.maximum > parameters.newtonTolerance && iterations < maxIterations) {
    const frequencies = state.frequencies;
    hessianBlocks(fields, dx, state.effective, physical.lambda, physical.quarticCoefficient, "real", blocks);
    for (let entry = 0; entry < 6 * half; entry += 1) halfBlocks[entry] = blocks[6 * centre + entry];
    for (let entry = 0; entry < 6; entry += 1) {
      const [i, j] = pair[entry];
      if (signs[i] > 0 && signs[j] > 0) halfBlocks[entry] /= 2;
      else halfBlocks[entry] = i === j ? 1 : 0;
    }
    // Residual and the columns dR/dOmega_1, dR/dOmega_2 on the half-domain.
    for (let offset = 0; offset < half; offset += 1) {
      const row = COMPONENTS * offset;
      const index = centre + offset;
      delta[row] = -residual[COMPONENTS * index];
      delta[row + 1] = -residual[COMPONENTS * index + 1];
      delta[row + 2] = -residual[COMPONENTS * index + 2];
      const third = 2 * frequencies[2] * fields[2][index];
      columnOne[row] = -2 * frequencies[0] * fields[0][index];
      columnOne[row + 1] = 0;
      columnOne[row + 2] = third;
      columnTwo[row] = 0;
      columnTwo[row + 1] = -2 * frequencies[1] * fields[1][index];
      columnTwo[row + 2] = third;
    }
    for (let component = 0; component < COMPONENTS; component += 1) {
      if (signs[component] > 0) {
        delta[component] /= 2;
        columnOne[component] /= 2;
        columnTwo[component] /= 2;
      } else {
        delta[component] = 0;
        columnOne[component] = 0;
        columnTwo[component] = 0;
      }
    }
    solveHalfDomain(halfBlocks, offDiagonal, firstCoupling, delta);
    solveHalfDomain(halfBlocks, offDiagonal, firstCoupling, columnOne);
    solveHalfDomain(halfBlocks, offDiagonal, firstCoupling, columnTwo);
    // Rows dQ_a/df and the block dQ_a/dOmega_b of the bordered system.
    const charge = (a, vector) =>
      2 * frequencies[a] * weighted(a, vector) - 2 * frequencies[2] * weighted(2, vector);
    const m00 = state.norms[0] + state.norms[2] - charge(0, columnOne);
    const m01 = state.norms[2] - charge(0, columnTwo);
    const m10 = state.norms[2] - charge(1, columnOne);
    const m11 = state.norms[1] + state.norms[2] - charge(1, columnTwo);
    const r0 = -state.mismatchOne - charge(0, delta);
    const r1 = -state.mismatchTwo - charge(1, delta);
    const determinant = m00 * m11 - m01 * m10;
    if (!Number.isFinite(determinant) || Math.abs(determinant) < 1e-280) {
      throw new CollectiveStationaryError("The frequency block of the charge-constrained system is singular.");
    }
    const stepOne = (r0 * m11 - m01 * r1) / determinant;
    const stepTwo = (m00 * r1 - r0 * m10) / determinant;
    let accepted = false;
    let scale = 1;
    for (let power = 0; power <= 28; power += 1) {
      const proposal = fields.map((field, component) => {
        const next = new Float64Array(size);
        for (let offset = 0; offset < half; offset += 1) {
          const row = COMPONENTS * offset + component;
          const value = field[centre + offset] +
            scale * (delta[row] - stepOne * columnOne[row] - stepTwo * columnTwo[row]);
          next[centre + offset] = value;
          next[centre - offset] = signs[component] * value;
        }
        return next;
      });
      const proposalOmega = [omega[0] + scale * stepOne, omega[1] + scale * stepTwo];
      const proposalState = evaluate(proposal, proposalOmega, proposalResidual);
      if (proposalState.maximum < state.maximum || proposalState.maximum <= parameters.newtonTolerance) {
        fields = proposal;
        omega = proposalOmega;
        residual.set(proposalResidual);
        state = proposalState;
        accepted = true;
        break;
      }
      scale /= 2;
    }
    if (!accepted) throw new CollectiveStationaryError("Charge-constrained Newton line search failed.");
    iterations += 1;
  }
  if (!(state.maximum <= parameters.newtonTolerance)) {
    throw new CollectiveStationaryError("Charge-constrained Newton solve did not converge.");
  }
  return { fields, omega, frequencies: state.frequencies, maxResidual: state.maximum };
}

// Symmetrized eigenvalues of a 2x2 matrix [[a, b], [c, d]].
function symmetricEigenvalues(matrix) {
  const offDiagonal = 0.5 * (matrix[0][1] + matrix[1][0]);
  const mean = 0.5 * (matrix[0][0] + matrix[1][1]);
  const halfDifference = 0.5 * (matrix[0][0] - matrix[1][1]);
  const radius = Math.sqrt(halfDifference * halfDifference + offDiagonal * offDiagonal);
  return { negative: mean - radius, positive: mean + radius };
}

// d Omega_a / d Q_b of a node by central differences in the charges. This
// matrix is the second derivative of the energy with respect to the charges.
function frequencyResponse(node, dx, physical, charges, relativeStep, parameters) {
  const response = [[0, 0], [0, 0]];
  for (let column = 0; column < 2; column += 1) {
    const step = relativeStep * charges[column];
    const at = (direction) => {
      const targets = [charges[0], charges[1]];
      targets[column] += direction * step;
      return newtonCharge(node.fields, [1, 1, 1], dx, physical, node.omega, targets, parameters).omega;
    };
    const plus = at(1);
    const minus = at(-1);
    response[0][column] = (plus[0] - minus[0]) / (2 * step);
    response[1][column] = (plus[1] - minus[1]) / (2 * step);
  }
  return response;
}

// ------------------------------------------- dynamics of one or two triplets

// A state holds `triplets` field triplets, each with its own triad term; the
// quartic term couples all of them through the total density. One triplet is
// the shared-field model, two triplets are the own-field control.
function createFieldState(fields, frequencies) {
  const count = fields.length;
  const size = fields[0].length;
  const state = {
    size,
    count,
    real: new Float64Array(count * size),
    imaginary: new Float64Array(count * size),
    realVelocity: new Float64Array(count * size),
    imaginaryVelocity: new Float64Array(count * size)
  };
  for (let component = 0; component < count; component += 1) {
    const omega = frequencies[component % COMPONENTS];
    state.real.set(fields[component], component * size);
    for (let index = 0; index < size; index += 1) {
      state.imaginaryVelocity[component * size + index] = omega * fields[component][index];
    }
  }
  return state;
}

// Adds a perturbation delta_psi with co-rotating momentum i * omega * delta_psi.
function addFieldPerturbation(state, direction, imaginary, scale, frequencies) {
  const size = state.size;
  for (let component = 0; component < state.count; component += 1) {
    const offset = component * size;
    const omega = frequencies[component % COMPONENTS];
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

// d2_t psi_i = d2_x psi_i - m2_i psi_i + 2 lambda conj(psi_j psi_k) - g S psi_i
// with S the density of every triplet and (i, j, k) inside one triplet.
function fieldAccelerations(state, inverseDxSquared, physical, realAcceleration, imaginaryAcceleration) {
  const size = state.size;
  const count = state.count;
  const re = state.real;
  const im = state.imaginary;
  const lambda2 = 2 * physical.lambda;
  const quartic = physical.quarticCoefficient;
  const mass = physical.massSquared;
  for (let index = 0; index < size; index += 1) {
    let density = 0;
    for (let component = 0; component < count; component += 1) {
      const r = re[component * size + index];
      const i = im[component * size + index];
      density += r * r + i * i;
    }
    const damping = quartic * density;
    for (let triplet = 0; triplet < count; triplet += COMPONENTS) {
      const o0 = triplet * size + index;
      const o1 = (triplet + 1) * size + index;
      const o2 = (triplet + 2) * size + index;
      const r0 = re[o0];
      const r1 = re[o1];
      const r2 = re[o2];
      const i0 = im[o0];
      const i1 = im[o1];
      const i2 = im[o2];
      const leftEdge = index === 0;
      const rightEdge = index === size - 1;
      const lapR0 = ((leftEdge ? 0 : re[o0 - 1]) - 2 * r0 + (rightEdge ? 0 : re[o0 + 1])) * inverseDxSquared;
      const lapR1 = ((leftEdge ? 0 : re[o1 - 1]) - 2 * r1 + (rightEdge ? 0 : re[o1 + 1])) * inverseDxSquared;
      const lapR2 = ((leftEdge ? 0 : re[o2 - 1]) - 2 * r2 + (rightEdge ? 0 : re[o2 + 1])) * inverseDxSquared;
      const lapI0 = ((leftEdge ? 0 : im[o0 - 1]) - 2 * i0 + (rightEdge ? 0 : im[o0 + 1])) * inverseDxSquared;
      const lapI1 = ((leftEdge ? 0 : im[o1 - 1]) - 2 * i1 + (rightEdge ? 0 : im[o1 + 1])) * inverseDxSquared;
      const lapI2 = ((leftEdge ? 0 : im[o2 - 1]) - 2 * i2 + (rightEdge ? 0 : im[o2 + 1])) * inverseDxSquared;
      realAcceleration[o0] = lapR0 - mass[0] * r0 + lambda2 * (r1 * r2 - i1 * i2) - damping * r0;
      imaginaryAcceleration[o0] = lapI0 - mass[0] * i0 - lambda2 * (r1 * i2 + i1 * r2) - damping * i0;
      realAcceleration[o1] = lapR1 - mass[1] * r1 + lambda2 * (r0 * r2 - i0 * i2) - damping * r1;
      imaginaryAcceleration[o1] = lapI1 - mass[1] * i1 - lambda2 * (r0 * i2 + i0 * r2) - damping * i1;
      realAcceleration[o2] = lapR2 - mass[2] * r2 + lambda2 * (r0 * r1 - i0 * i1) - damping * r2;
      imaginaryAcceleration[o2] = lapI2 - mass[2] * i2 - lambda2 * (r0 * i1 + i0 * r1) - damping * i2;
    }
  }
}

function fieldEnergy(state, dx, physical) {
  const size = state.size;
  const count = state.count;
  let kinetic = 0;
  let gradient = 0;
  let potential = 0;
  for (let component = 0; component < count; component += 1) {
    const offset = component * size;
    let previousReal = 0;
    let previousImaginary = 0;
    for (let index = 0; index <= size; index += 1) {
      const currentReal = index === size ? 0 : state.real[offset + index];
      const currentImaginary = index === size ? 0 : state.imaginary[offset + index];
      const dr = currentReal - previousReal;
      const di = currentImaginary - previousImaginary;
      gradient += dr * dr + di * di;
      previousReal = currentReal;
      previousImaginary = currentImaginary;
    }
    for (let index = 0; index < size; index += 1) {
      const vr = state.realVelocity[offset + index];
      const vi = state.imaginaryVelocity[offset + index];
      kinetic += vr * vr + vi * vi;
    }
  }
  for (let index = 0; index < size; index += 1) {
    let density = 0;
    let quadratic = 0;
    let cubic = 0;
    for (let triplet = 0; triplet < count; triplet += COMPONENTS) {
      const o0 = triplet * size + index;
      const o1 = (triplet + 1) * size + index;
      const o2 = (triplet + 2) * size + index;
      const r0 = state.real[o0];
      const r1 = state.real[o1];
      const r2 = state.real[o2];
      const i0 = state.imaginary[o0];
      const i1 = state.imaginary[o1];
      const i2 = state.imaginary[o2];
      const d0 = r0 * r0 + i0 * i0;
      const d1 = r1 * r1 + i1 * i1;
      const d2 = r2 * r2 + i2 * i2;
      density += d0 + d1 + d2;
      quadratic += physical.massSquared[0] * d0 + physical.massSquared[1] * d1 + physical.massSquared[2] * d2;
      cubic += r0 * (r1 * r2 - i1 * i2) - i0 * (r1 * i2 + i1 * r2);
    }
    potential += 0.5 * quadratic - 2 * physical.lambda * cubic +
      0.25 * physical.quarticCoefficient * density * density;
  }
  return 0.5 * dx * kinetic + 0.5 * gradient / dx + dx * potential;
}

// Per-half observables of the total density and of the two conserved charge
// densities, summed over every triplet. The centre point belongs to neither
// half but to the conserved totals.
function fieldHalfObservables(state, dx, out) {
  const size = state.size;
  const count = state.count;
  const centre = (size - 1) / 2;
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
    let density = 0;
    let q1 = 0;
    let q2 = 0;
    for (let triplet = 0; triplet < count; triplet += COMPONENTS) {
      const o0 = triplet * size + index;
      const o1 = (triplet + 1) * size + index;
      const o2 = (triplet + 2) * size + index;
      const r0 = state.real[o0];
      const r1 = state.real[o1];
      const r2 = state.real[o2];
      const i0 = state.imaginary[o0];
      const i1 = state.imaginary[o1];
      const i2 = state.imaginary[o2];
      density += r0 * r0 + i0 * i0 + r1 * r1 + i1 * i1 + r2 * r2 + i2 * i2;
      const n0 = r0 * state.imaginaryVelocity[o0] - i0 * state.realVelocity[o0];
      const n1 = r1 * state.imaginaryVelocity[o1] - i1 * state.realVelocity[o1];
      const n2 = r2 * state.imaginaryVelocity[o2] - i2 * state.realVelocity[o2];
      q1 += n0 - n2;
      q2 += n1 - n2;
    }
    const position = (index - centre) * dx;
    if (index === centre) {
      centre1 = q1;
      centre2 = q2;
    } else if (index < centre) {
      leftWeight += density;
      leftMoment += position * density;
      if (density > leftPeak) leftPeak = density;
      left1 += q1;
      left2 += q2;
    } else {
      rightWeight += density;
      rightMoment += position * density;
      if (density > rightPeak) rightPeak = density;
      right1 += q1;
      right2 += q2;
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
  out.totalCharge1 = dx * (left1 + centre1 + right1);
  out.totalCharge2 = dx * (left2 + centre2 + right2);
  return out;
}

function createFieldStepper(state, dx, dt, physical) {
  const length = state.count * state.size;
  const realAcceleration = new Float64Array(length);
  const imaginaryAcceleration = new Float64Array(length);
  const inverseDxSquared = 1 / (dx * dx);
  const halfStep = 0.5 * dt;
  fieldAccelerations(state, inverseDxSquared, physical, realAcceleration, imaginaryAcceleration);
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
    fieldAccelerations(state, inverseDxSquared, physical, realAcceleration, imaginaryAcceleration);
    for (let entry = 0; entry < length; entry += 1) {
      vr[entry] += halfStep * realAcceleration[entry];
      vi[entry] += halfStep * imaginaryAcceleration[entry];
    }
  };
}

// Perturbation directions of the collective-study bank, applied to every
// triplet; `sign(x)` makes each of them act oppositely on the two nodes.
function fieldDirection(fields, dx, probe) {
  const size = fields[0].length;
  const centre = (size - 1) / 2;
  const direction = fields.map(() => new Float64Array(size));
  for (let index = 0; index < size; index += 1) {
    const side = index === centre ? 0 : index < centre ? -1 : 1;
    for (let triplet = 0; triplet < fields.length; triplet += COMPONENTS) {
      if (probe === "antisymmetric_amplitude") {
        for (let component = 0; component < COMPONENTS; component += 1) {
          direction[triplet + component][index] = side * fields[triplet + component][index];
        }
      } else if (probe === "relative_phase_one") {
        direction[triplet][index] = side * fields[triplet][index];
        direction[triplet + 2][index] = -side * fields[triplet + 2][index];
      } else if (probe === "relative_phase_two") {
        direction[triplet + 1][index] = side * fields[triplet + 1][index];
        direction[triplet + 2][index] = -side * fields[triplet + 2][index];
      } else if (probe === "stretch") {
        for (let component = 0; component < COMPONENTS; component += 1) {
          const field = fields[triplet + component];
          const left = index === 0 ? 0 : field[index - 1];
          const right = index === size - 1 ? 0 : field[index + 1];
          direction[triplet + component][index] = -side * (right - left) / (2 * dx);
        }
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

// Evolves one probe of a two-node state and stops at the first departure, by
// the rule of the collective study: transferred charge above the declared
// fraction, separation outside its band, or a node's peak density outside
// its band.
function runFieldProbe(fields, frequencies, dx, dt, duration, probe, physical, parameters, chargeScale, includeTrace) {
  const state = createFieldState(fields, frequencies);
  if (probe !== "unperturbed_control") {
    const { direction, imaginary } = fieldDirection(fields, dx, probe);
    const norm = squaredNorm(direction);
    if (!(norm > 0)) throw new CollectiveStationaryError(`Perturbation ${probe} vanishes.`);
    const scale = parameters.perturbationFraction * Math.sqrt(squaredNorm(fields) / norm);
    addFieldPerturbation(state, direction, imaginary, scale, frequencies);
  }
  const steps = Math.round(duration / dt);
  const sampleStride = Math.round(parameters.sampleInterval / dt);
  const conservationStride = Math.round(parameters.conservationSampleInterval / dt);
  const traceStride = Math.max(
    sampleStride,
    Math.round(steps / (parameters.traceCount - 1) / sampleStride) * sampleStride
  );
  const observed = {};
  fieldHalfObservables(state, dx, observed);
  const reference = {
    separation: observed.separation,
    leftPeak: observed.leftPeak,
    rightPeak: observed.rightPeak,
    imbalance1: (observed.rightCharge1 - observed.leftCharge1) / (2 * chargeScale),
    imbalance2: (observed.rightCharge2 - observed.leftCharge2) / (2 * chargeScale)
  };
  const energy0 = fieldEnergy(state, dx, physical);
  const total1 = observed.totalCharge1;
  const total2 = observed.totalCharge2;
  const step = createFieldStepper(state, dx, dt, physical);
  let departureTime = NO_DEPARTURE;
  let maximumImbalanceChange = 0;
  let maximumEnergyDrift = 0;
  let maximumChargeDrift = 0;
  const trace = [];
  for (let index = 0; index <= steps; index += 1) {
    if (index % sampleStride === 0) {
      if (index > 0) fieldHalfObservables(state, dx, observed);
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
      const energyDrift = relativeDrift(fieldEnergy(state, dx, physical), energy0);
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

// Runs the five probes of the bank and writes their metrics under `prefix`.
function runBank(prefix, fields, frequencies, dx, dt, duration, physical, parameters, chargeScale, metrics) {
  const probes = PHASE_D_PROBES.map((probe) => runFieldProbe(
    fields, frequencies, dx, dt, duration, probe, physical, parameters, chargeScale, true
  ));
  let departureCount = 0;
  let energyDrift = 0;
  let chargeDrift = 0;
  for (const probe of probes) {
    metrics[`${prefix}_${probe.id}_departure_time`] = probe.departureTime;
    metrics[`${prefix}_${probe.id}_max_imbalance_change`] = probe.maximumImbalanceChange;
    if (probe.departureTime >= 0) departureCount += 1;
    if (probe.maximumEnergyDrift > energyDrift) energyDrift = probe.maximumEnergyDrift;
    if (probe.maximumChargeDrift > chargeDrift) chargeDrift = probe.maximumChargeDrift;
  }
  metrics[`${prefix}_departure_count`] = departureCount;
  metrics[`${prefix}_max_energy_relative_drift`] = energyDrift;
  metrics[`${prefix}_max_charge_relative_drift`] = chargeDrift;
  return probes;
}

function traceOf(probes) {
  return probes.map((probe) => ({ id: probe.id, departureTime: probe.departureTime, trace: probe.trace }));
}

function portableProfile(fields, parameters) {
  return fields.map((field) => Array.from(field, (value) => portableTraceValue(value, parameters)));
}

// ---------------------------------------------------------------- the ladder

function physicalOf(parameters) {
  return {
    massSquared: parameters.massSquared,
    lambda: parameters.lambda,
    quarticCoefficient: parameters.quarticCoefficient
  };
}

function splitFrequency(value) {
  const base = Math.round(value * SCALED) / SCALED;
  return { base, offset: (value - base) * SCALED };
}

function runLadder(parameters) {
  const dx = parameters.spacing;
  const dt = parameters.timeStep;
  const physical = physicalOf(parameters);
  const size = gridSizeFor(parameters.pairHalfWidth, dx);
  const baseEffective = effectiveMassSquared(parameters.massSquared, parameters.frequencies);
  if (!(Math.min(baseEffective[0], baseEffective[1], baseEffective[2]) > 0)) {
    throw new CollectiveStationaryError("A component of the node is not evanescent.");
  }
  const base = newtonParity(
    embed(parameters.node.components.map((component) => Float64Array.from(component)), size),
    [1, 1, 1], dx, baseEffective, parameters.lambda, parameters.quarticCoefficient, parameters
  );
  const baseCharges = chargesOf(componentNorms(base.fields, dx, 0, size), parameters.frequencies);
  const baseEnergy = stationaryEnergy(base.fields, dx, parameters, parameters.frequencies);

  // The charge is raised in steps of at most the declared factor; every
  // solve starts from the previous node.
  let node = { fields: base.fields, omega: [parameters.frequencies[0], parameters.frequencies[1]], maxResidual: base.maxResidual };
  let multiple = 1;
  let marchSteps = 0;
  while (multiple < parameters.chargeMultiple) {
    let next = multiple * parameters.chargeMarchFactor;
    if (next > parameters.chargeMultiple) next = parameters.chargeMultiple;
    node = newtonCharge(
      node.fields, [1, 1, 1], dx, physical, node.omega,
      [next * baseCharges[0], next * baseCharges[1]], parameters
    );
    multiple = next;
    marchSteps += 1;
  }
  const frequencies = frequencyTriple(node.omega);
  const effective = effectiveMassSquared(parameters.massSquared, frequencies);
  const norms = componentNorms(node.fields, dx, 0, size);
  const charges = chargesOf(norms, frequencies);
  const energy = stationaryEnergy(node.fields, dx, parameters, frequencies);
  const freeQuantaEnergy =
    Math.sqrt(parameters.massSquared[0]) * Math.abs(frequencies[0] * norms[0]) +
    Math.sqrt(parameters.massSquared[1]) * Math.abs(frequencies[1] * norms[1]) +
    Math.sqrt(parameters.massSquared[2]) * Math.abs(frequencies[2] * norms[2]);
  const radius = supportRadius90(node.fields, dx);
  const peak = peakDensity(node.fields, 0, size);
  const realSector = safeSectorCounts(node.fields, dx, effective, parameters, "real");
  const phaseSector = safeSectorCounts(node.fields, dx, effective, parameters, "phase");
  const response = frequencyResponse(node, dx, physical, charges, parameters.chargeResponseStep, parameters);
  const halfResponse = frequencyResponse(node, dx, physical, charges, parameters.chargeResponseStep / 2, parameters);
  const eigenvalues = symmetricEigenvalues(response);
  const halfEigenvalues = symmetricEigenvalues(halfResponse);
  const frequencyOne = splitFrequency(node.omega[0]);
  const frequencyTwo = splitFrequency(node.omega[1]);

  const metrics = {
    base_stationarity_residual: base.maxResidual,
    base_energy: baseEnergy,
    base_charge_1: baseCharges[0],
    base_charge_2: baseCharges[1],
    node_stationarity_residual: node.maxResidual,
    node_march_steps: marchSteps,
    node_frequency_1_base: frequencyOne.base,
    node_frequency_1_offset: frequencyOne.offset,
    node_frequency_2_base: frequencyTwo.base,
    node_frequency_2_offset: frequencyTwo.offset,
    node_charge_1: charges[0],
    node_charge_2: charges[1],
    node_charge_ratio: charges[0] / baseCharges[0],
    node_energy: energy,
    node_energy_per_base: energy / (parameters.chargeMultiple * baseEnergy),
    node_free_quanta_energy_ratio: freeQuantaEnergy === 0 ? 0 : energy / freeQuantaEnergy,
    node_support_radius_90: radius,
    node_peak_density: peak,
    node_real_negative_count: realSector.negative,
    node_real_near_zero_count: realSector.nearZero,
    node_phase_negative_count: phaseSector.negative,
    node_phase_near_zero_count: phaseSector.nearZero,
    frequency_response_11: response[0][0],
    frequency_response_12: response[0][1],
    frequency_response_21: response[1][0],
    frequency_response_22: response[1][1],
    frequency_response_symmetry_defect: Math.abs(response[0][1] - response[1][0]),
    frequency_response_positive_eigenvalue: eigenvalues.positive,
    frequency_response_negative_eigenvalue_scaled: SCALED * eigenvalues.negative,
    frequency_response_negative_eigenvalue_half_step_scaled: SCALED * halfEigenvalues.negative,
    pair_evaluated: parameters.evaluatePair ? 1 : 0,
    pair_found: 0,
    pair_seed_index: NOT_APPLICABLE,
    pair_residual: 0,
    pair_separation: 0,
    pair_domain_separation_change: 0,
    pair_frequency_shift_scaled: 0,
    pair_binding_fraction_scaled: 0,
    pair_half_charge_ratio_1: 0,
    pair_half_charge_ratio_2: 0,
    pair_half_peak_ratio: 0,
    pair_real_negative_count: 0,
    pair_phase_negative_count: 0,
    pair_departure_count: 0,
    pair_max_energy_relative_drift: 0,
    pair_max_charge_relative_drift: 0,
    pair_refined_separation: 0,
    pair_refined_probe_index: NOT_APPLICABLE,
    pair_refined_probe_departure_time: NOT_APPLICABLE,
    pair_refined_control_departure_time: NOT_APPLICABLE
  };
  for (const probe of PHASE_D_PROBES) {
    metrics[`pair_${probe}_departure_time`] = NOT_APPLICABLE;
    metrics[`pair_${probe}_max_imbalance_change`] = 0;
  }
  const visualization = {
    schemaVersion: "1",
    scenarioId: parameters.scenarioId,
    node: {
      halfWidth: parameters.pairHalfWidth,
      dx: portableTraceValue(dx, parameters),
      components: portableProfile(node.fields, parameters)
    },
    pair: null
  };
  if (!parameters.evaluatePair) return { metrics, visualization };

  // The free mixed two-node state at twice the node's charges. Seeds are two
  // copies of the node whose separation is 2 * r90 plus a declared offset.
  // The equilibrium distance is a very soft direction, so these solves get
  // their own, larger iteration limit.
  const radiusSteps = Math.round(radius / dx);
  const targets = [2 * charges[0], 2 * charges[1]];
  let pair = null;
  let seedIndex = NOT_APPLICABLE;
  for (let index = 0; index < parameters.pairSeedOffsets.length && pair === null; index += 1) {
    const steps = radiusSteps + Math.round(parameters.pairSeedOffsets[index] / (2 * dx));
    if (steps < 1 || 2 * steps >= size) continue;
    let solution;
    try {
      solution = newtonCharge(
        pairSeed(node.fields, steps, MIXED_SIGNS), MIXED_SIGNS, dx, physical, node.omega, targets, parameters,
        parameters.pairNewtonMaxIterations
      );
    } catch (error) {
      if (!(error instanceof CollectiveStationaryError)) throw error;
      continue;
    }
    const separation = staticSeparation(solution.fields, dx);
    if (separation >= parameters.minimumSeparationFactor * radius) {
      pair = { ...solution, separation };
      seedIndex = index;
    }
  }
  let domainChange = 0;
  if (pair !== null) {
    let wide = null;
    try {
      wide = newtonCharge(
        embed(pair.fields, gridSizeFor(parameters.pairExtendedHalfWidth, dx)), MIXED_SIGNS, dx, physical,
        pair.omega, targets, parameters, parameters.pairNewtonMaxIterations
      );
    } catch (error) {
      if (!(error instanceof CollectiveStationaryError)) throw error;
    }
    if (wide === null) pair = null;
    else domainChange = relativeDrift(staticSeparation(wide.fields, dx), pair.separation);
  }
  if (pair === null) return { metrics, visualization };

  const centre = (size - 1) / 2;
  const pairEffective = effectiveMassSquared(parameters.massSquared, pair.frequencies);
  const halfCharges = chargesOf(componentNorms(pair.fields, dx, centre + 1, size), pair.frequencies);
  const pairEnergy = stationaryEnergy(pair.fields, dx, parameters, pair.frequencies);
  metrics.pair_found = 1;
  metrics.pair_seed_index = seedIndex;
  metrics.pair_residual = pair.maxResidual;
  metrics.pair_separation = pair.separation;
  metrics.pair_domain_separation_change = domainChange;
  // A state whose separation follows the walls is held by them and is not a
  // free two-node state; it is reported without the bank.
  if (domainChange > parameters.wallDependenceSeparationChange) {
    visualization.pair = {
      halfWidth: parameters.pairHalfWidth,
      dx: portableTraceValue(dx, parameters),
      components: portableProfile(pair.fields, parameters),
      probes: []
    };
    return { metrics, visualization };
  }
  metrics.pair_frequency_shift_scaled = SCALED * (pair.omega[0] - node.omega[0]);
  metrics.pair_binding_fraction_scaled = SCALED * (pairEnergy - 2 * energy) / (2 * energy);
  metrics.pair_half_charge_ratio_1 = halfCharges[0] / charges[0];
  metrics.pair_half_charge_ratio_2 = halfCharges[1] / charges[1];
  metrics.pair_half_peak_ratio = peakDensity(pair.fields, centre + 1, size) / peak;
  metrics.pair_real_negative_count = safeSectorCounts(pair.fields, dx, pairEffective, parameters, "real").negative;
  metrics.pair_phase_negative_count = safeSectorCounts(pair.fields, dx, pairEffective, parameters, "phase").negative;
  const chargeScale = Math.abs(charges[0]);
  const probes = runBank(
    "pair", pair.fields, pair.frequencies, dx, dt, parameters.pairDuration, physical, parameters, chargeScale, metrics
  );

  // Refinement: the pair is solved again at half the spacing, and the
  // unperturbed control and one probe are evolved at half the spacing and
  // half the time step. The probe is the earliest one to depart at the base
  // resolution, or the first relative-phase probe when none departs.
  let refinedProbe = PHASE_D_PROBES.indexOf("relative_phase_one");
  let earliest = Number.POSITIVE_INFINITY;
  probes.forEach((probe, index) => {
    if (index > 0 && probe.departureTime >= 0 && probe.departureTime < earliest) {
      earliest = probe.departureTime;
      refinedProbe = index;
    }
  });
  metrics.pair_refined_probe_index = refinedProbe;
  let refined = null;
  try {
    refined = newtonCharge(
      refine(pair.fields), MIXED_SIGNS, dx / 2, physical, pair.omega, targets, parameters,
      parameters.pairNewtonMaxIterations
    );
  } catch (error) {
    if (!(error instanceof CollectiveStationaryError)) throw error;
  }
  if (refined !== null) {
    metrics.pair_refined_separation = staticSeparation(refined.fields, dx / 2);
    metrics.pair_refined_control_departure_time = runFieldProbe(
      refined.fields, refined.frequencies, dx / 2, dt / 2, parameters.pairDuration, "unperturbed_control",
      physical, parameters, chargeScale, false
    ).departureTime;
    metrics.pair_refined_probe_departure_time = runFieldProbe(
      refined.fields, refined.frequencies, dx / 2, dt / 2, parameters.pairDuration, PHASE_D_PROBES[refinedProbe],
      physical, parameters, chargeScale, false
    ).departureTime;
  }
  visualization.pair = {
    halfWidth: parameters.pairHalfWidth,
    dx: portableTraceValue(dx, parameters),
    components: portableProfile(pair.fields, parameters),
    probes: traceOf(probes)
  };
  return { metrics, visualization };
}

// ------------------------------------------------------- own-field control

// Inverse of a dense m x m matrix by Gauss-Jordan elimination with partial
// pivoting; `matrix` is overwritten.
function invertDense(matrix, m, out) {
  for (let i = 0; i < m; i += 1) for (let j = 0; j < m; j += 1) out[i * m + j] = i === j ? 1 : 0;
  for (let column = 0; column < m; column += 1) {
    let pivot = column;
    let magnitude = Math.abs(matrix[column * m + column]);
    for (let row = column + 1; row < m; row += 1) {
      const candidate = Math.abs(matrix[row * m + column]);
      if (candidate > magnitude) {
        magnitude = candidate;
        pivot = row;
      }
    }
    if (!Number.isFinite(magnitude) || magnitude < 1e-280) {
      throw new CollectiveStationaryError("A six-component Schur block is singular.");
    }
    if (pivot !== column) {
      for (let j = 0; j < m; j += 1) {
        const a = matrix[column * m + j];
        matrix[column * m + j] = matrix[pivot * m + j];
        matrix[pivot * m + j] = a;
        const b = out[column * m + j];
        out[column * m + j] = out[pivot * m + j];
        out[pivot * m + j] = b;
      }
    }
    const scale = 1 / matrix[column * m + column];
    for (let j = 0; j < m; j += 1) {
      matrix[column * m + j] *= scale;
      out[column * m + j] *= scale;
    }
    for (let row = 0; row < m; row += 1) {
      if (row === column) continue;
      const factor = matrix[row * m + column];
      if (factor === 0) continue;
      for (let j = 0; j < m; j += 1) {
        matrix[row * m + j] -= factor * matrix[column * m + j];
        out[row * m + j] -= factor * out[column * m + j];
      }
    }
  }
  return out;
}

// Stationary residual of two triplets coupled through the total density.
function ownResidual(fields, dx, effectiveMass, lambda, quartic, residual) {
  const size = fields[0].length;
  const count = fields.length;
  const inverseDxSquared = 1 / (dx * dx);
  let maximum = 0;
  for (let index = 0; index < size; index += 1) {
    let density = 0;
    for (let component = 0; component < count; component += 1) {
      density += fields[component][index] * fields[component][index];
    }
    for (let component = 0; component < count; component += 1) {
      const triplet = component - (component % COMPONENTS);
      const local = component % COMPONENTS;
      const field = fields[component];
      const value = field[index];
      const left = index === 0 ? 0 : field[index - 1];
      const right = index === size - 1 ? 0 : field[index + 1];
      const product = fields[triplet + ((local + 1) % COMPONENTS)][index] *
        fields[triplet + ((local + 2) % COMPONENTS)][index];
      const entry = -(left - 2 * value + right) * inverseDxSquared +
        effectiveMass[local] * value - 2 * lambda * product + quartic * density * value;
      residual[count * index + component] = entry;
      const magnitude = Math.abs(entry);
      if (magnitude > maximum) maximum = magnitude;
    }
  }
  return maximum;
}

// Block Newton for the own-field pair: dense 6 x 6 blocks per grid point and
// a block-tridiagonal elimination over the whole box.
function newtonOwnField(initial, dx, effectiveMass, lambda, quartic, parameters) {
  const count = initial.length;
  const size = initial[0].length;
  const blockSize = count * count;
  let fields = initial.map((field) => Float64Array.from(field));
  const residual = new Float64Array(count * size);
  const proposalResidual = new Float64Array(count * size);
  const inverses = new Float64Array(blockSize * size);
  const schur = new Float64Array(blockSize);
  const delta = new Float64Array(count * size);
  const scratch = new Float64Array(count);
  const inverseDxSquared = 1 / (dx * dx);
  const offDiagonalSquared = inverseDxSquared * inverseDxSquared;
  let maximum = ownResidual(fields, dx, effectiveMass, lambda, quartic, residual);
  let iterations = 0;
  while (maximum > parameters.newtonTolerance && iterations < parameters.newtonMaxIterations) {
    for (let entry = 0; entry < count * size; entry += 1) delta[entry] = -residual[entry];
    for (let index = 0; index < size; index += 1) {
      let density = 0;
      for (let component = 0; component < count; component += 1) {
        density += fields[component][index] * fields[component][index];
      }
      for (let a = 0; a < count; a += 1) {
        const fa = fields[a][index];
        for (let b = 0; b < count; b += 1) {
          let value;
          if (a === b) {
            value = 2 * inverseDxSquared + effectiveMass[a % COMPONENTS] + quartic * density + 2 * quartic * fa * fa;
          } else {
            value = 2 * quartic * fa * fields[b][index];
            const tripletA = a - (a % COMPONENTS);
            if (tripletA === b - (b % COMPONENTS)) {
              const third = tripletA + (COMPONENTS - (a % COMPONENTS) - (b % COMPONENTS));
              value -= 2 * lambda * fields[third][index];
            }
          }
          schur[a * count + b] = value;
        }
      }
      if (index > 0) {
        const previous = blockSize * (index - 1);
        for (let entry = 0; entry < blockSize; entry += 1) {
          schur[entry] -= offDiagonalSquared * inverses[previous + entry];
        }
        // right-hand side: rhs_i -= off * inverse_{i-1} * rhs_{i-1}, off = -1/dx^2
        const row = count * (index - 1);
        for (let a = 0; a < count; a += 1) {
          let total = 0;
          for (let b = 0; b < count; b += 1) total += inverses[previous + a * count + b] * delta[row + b];
          scratch[a] = total;
        }
        for (let a = 0; a < count; a += 1) delta[count * index + a] += inverseDxSquared * scratch[a];
      }
      invertDense(schur, count, inverses.subarray(blockSize * index, blockSize * (index + 1)));
    }
    for (let index = size - 1; index >= 0; index -= 1) {
      const row = count * index;
      for (let a = 0; a < count; a += 1) {
        scratch[a] = delta[row + a] + (index < size - 1 ? inverseDxSquared * delta[row + count + a] : 0);
      }
      const base = blockSize * index;
      for (let a = 0; a < count; a += 1) {
        let total = 0;
        for (let b = 0; b < count; b += 1) total += inverses[base + a * count + b] * scratch[b];
        delta[row + a] = total;
      }
    }
    let accepted = false;
    let scale = 1;
    for (let power = 0; power <= 28; power += 1) {
      const proposal = fields.map((field, component) => {
        const next = new Float64Array(size);
        for (let index = 0; index < size; index += 1) next[index] = field[index] + scale * delta[count * index + component];
        return next;
      });
      const proposalMaximum = ownResidual(proposal, dx, effectiveMass, lambda, quartic, proposalResidual);
      if (proposalMaximum < maximum || proposalMaximum <= parameters.newtonTolerance) {
        fields = proposal;
        residual.set(proposalResidual);
        maximum = proposalMaximum;
        accepted = true;
        break;
      }
      scale /= 2;
    }
    if (!accepted) throw new CollectiveStationaryError("Own-field Newton line search failed.");
    iterations += 1;
  }
  if (!(maximum <= parameters.newtonTolerance)) {
    throw new CollectiveStationaryError("Own-field Newton solve did not converge.");
  }
  return { fields, maxResidual: maximum };
}

// Density centroid of one triplet.
function tripletCentroid(fields, triplet, dx) {
  const size = fields[0].length;
  const centre = (size - 1) / 2;
  let weight = 0;
  let moment = 0;
  for (let index = 0; index < size; index += 1) {
    const density = fields[triplet][index] * fields[triplet][index] +
      fields[triplet + 1][index] * fields[triplet + 1][index] +
      fields[triplet + 2][index] * fields[triplet + 2][index];
    weight += density;
    moment += (index - centre) * dx * density;
  }
  return weight === 0 ? 0 : moment / weight;
}

function runOwnField(parameters) {
  const dx = parameters.spacing;
  const dt = parameters.timeStep;
  const physical = physicalOf(parameters);
  const frequencies = parameters.frequencies;
  const effective = effectiveMassSquared(parameters.massSquared, frequencies);
  if (!(Math.min(effective[0], effective[1], effective[2]) > 0)) {
    throw new CollectiveStationaryError("A component of the node is not evanescent.");
  }
  const node = newtonParity(
    parameters.node.components.map((component) => Float64Array.from(component)),
    [1, 1, 1], dx, effective, parameters.lambda, parameters.quarticCoefficient, parameters
  );
  const nodeSize = node.fields[0].length;
  const nodeCentre = (nodeSize - 1) / 2;
  const nodeCharges = chargesOf(componentNorms(node.fields, dx, 0, nodeSize), frequencies);
  const nodeEnergy = stationaryEnergy(node.fields, dx, parameters, frequencies);
  const nodePeak = peakDensity(node.fields, 0, nodeSize);
  // The box of the collective study for this node.
  const boxHalfWidth = 2 * Math.round(
    parameters.boxHalfWidthNumerator * parameters.node.supportRadius90 / parameters.boxHalfWidthDenominator
  );
  const size = gridSizeFor(boxHalfWidth, dx);
  const centre = (size - 1) / 2;
  const metrics = {
    node_stationarity_residual: node.maxResidual,
    node_energy: nodeEnergy,
    node_charge_1: nodeCharges[0],
    node_charge_2: nodeCharges[1],
    box_half_width: boxHalfWidth,
    own_found: 0,
    own_seed_index: NOT_APPLICABLE,
    own_residual: 0,
    own_separation: 0,
    own_centre_density: 0,
    own_charge_ratio_1: 0,
    own_charge_ratio_2: 0,
    own_peak_ratio: 0,
    own_grand_potential_shift_fraction: 0,
    own_departure_count: 0,
    own_max_energy_relative_drift: 0,
    own_max_charge_relative_drift: 0,
    own_refined_separation: 0,
    own_refined_control_departure_time: NOT_APPLICABLE,
    own_refined_amplitude_departure_time: NOT_APPLICABLE
  };
  for (const probe of PHASE_D_PROBES) {
    metrics[`own_${probe}_departure_time`] = NOT_APPLICABLE;
    metrics[`own_${probe}_max_imbalance_change`] = 0;
  }
  const visualization = { schemaVersion: "1", scenarioId: parameters.scenarioId, own: null };

  // Triplet A is the node centred at -s, triplet B the same node at +s.
  const quarter = Math.round(boxHalfWidth / (2 * dx));
  let own = null;
  let seedIndex = NOT_APPLICABLE;
  for (let index = 0; index < parameters.ownFieldSeedShifts.length && own === null; index += 1) {
    const steps = quarter + Math.round(parameters.ownFieldSeedShifts[index] / dx);
    if (steps < 1 || steps >= centre) continue;
    const seed = [];
    for (const direction of [1, -1]) {
      for (let component = 0; component < COMPONENTS; component += 1) {
        const field = new Float64Array(size);
        for (let position = 0; position < size; position += 1) {
          const source = position - centre + direction * steps + nodeCentre;
          if (source >= 0 && source < nodeSize) field[position] = node.fields[component][source];
        }
        seed.push(field);
      }
    }
    let solution;
    try {
      solution = newtonOwnField(seed, dx, effective, parameters.lambda, parameters.quarticCoefficient, parameters);
    } catch (error) {
      if (!(error instanceof CollectiveStationaryError)) throw error;
      continue;
    }
    const separation = tripletCentroid(solution.fields, COMPONENTS, dx) - tripletCentroid(solution.fields, 0, dx);
    if (separation >= parameters.minimumSeparationFactor * parameters.node.supportRadius90) {
      own = { ...solution, separation };
      seedIndex = index;
    }
  }
  if (own === null) return { metrics, visualization };

  const ownCharges = chargesOf(componentNorms(own.fields.slice(0, COMPONENTS), dx, 0, size), frequencies);
  let centreDensity = 0;
  for (const field of own.fields) centreDensity += field[centre] * field[centre];
  // Rotating-frame functional G = E - sum_i omega_i N_i; its shift against two
  // free nodes at the same frequencies measures the wall and overlap cost.
  const rotatingFunctional = (energyValue, fieldSet) => {
    let total = energyValue;
    for (let component = 0; component < fieldSet.length; component += 1) {
      const omega = frequencies[component % COMPONENTS];
      let norm = 0;
      for (let position = 0; position < fieldSet[component].length; position += 1) {
        norm += fieldSet[component][position] * fieldSet[component][position];
      }
      total -= omega * omega * dx * norm;
    }
    return total;
  };
  const ownGrand = rotatingFunctional(
    fieldEnergy(createFieldState(own.fields, frequencies), dx, physical), own.fields
  );
  const nodeGrand = rotatingFunctional(nodeEnergy, node.fields);
  metrics.own_found = 1;
  metrics.own_seed_index = seedIndex;
  metrics.own_residual = own.maxResidual;
  metrics.own_separation = own.separation;
  metrics.own_centre_density = centreDensity;
  metrics.own_charge_ratio_1 = ownCharges[0] / nodeCharges[0];
  metrics.own_charge_ratio_2 = ownCharges[1] / nodeCharges[1];
  metrics.own_peak_ratio = peakDensity(own.fields.slice(0, COMPONENTS), 0, size) / nodePeak;
  metrics.own_grand_potential_shift_fraction = (ownGrand - 2 * nodeGrand) / (2 * nodeEnergy);
  const chargeScale = Math.abs(nodeCharges[0]);
  const probes = runBank(
    "own", own.fields, frequencies, dx, dt, parameters.ownFieldDuration, physical, parameters, chargeScale, metrics
  );
  let refined = null;
  try {
    refined = newtonOwnField(
      refine(own.fields), dx / 2, effective, parameters.lambda, parameters.quarticCoefficient, parameters
    );
  } catch (error) {
    if (!(error instanceof CollectiveStationaryError)) throw error;
  }
  if (refined !== null) {
    metrics.own_refined_separation =
      tripletCentroid(refined.fields, COMPONENTS, dx / 2) - tripletCentroid(refined.fields, 0, dx / 2);
    metrics.own_refined_control_departure_time = runFieldProbe(
      refined.fields, frequencies, dx / 2, dt / 2, parameters.ownFieldDuration, "unperturbed_control",
      physical, parameters, chargeScale, false
    ).departureTime;
    metrics.own_refined_amplitude_departure_time = runFieldProbe(
      refined.fields, frequencies, dx / 2, dt / 2, parameters.ownFieldDuration, "antisymmetric_amplitude",
      physical, parameters, chargeScale, false
    ).departureTime;
  }
  visualization.own = {
    halfWidth: boxHalfWidth,
    dx: portableTraceValue(dx, parameters),
    components: portableProfile(own.fields, parameters),
    probes: traceOf(probes)
  };
  return { metrics, visualization };
}

// -------------------------------------------------------------- validation

function validateParameters(parameters) {
  if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) {
    throw new TypeError("Ladder parameters must be an object.");
  }
  if (!PHASE_D_LADDER_KINDS.includes(parameters.kind)) throw new TypeError("Ladder kind is not supported.");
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
  for (const name of [
    "timeStep", "newtonTolerance", "kernelTolerance", "sampleInterval", "conservationSampleInterval",
    "perturbationFraction", "imbalanceChangeMaximum", "separationBandFactor", "peakBandFactor",
    "minimumSeparationFactor"
  ]) finitePositive(parameters[name], name);
  for (const name of ["newtonMaxIterations", "traceCount"]) positiveInteger(parameters[name], name);
  for (const name of ["sampleInterval", "conservationSampleInterval"]) {
    gridSteps(parameters[name], parameters.timeStep, name);
  }
  gridSteps(parameters.conservationSampleInterval, parameters.sampleInterval, "conservationSampleInterval");
  if (parameters.kind === "ladder") {
    for (const name of [
      "pairHalfWidth", "pairExtendedHalfWidth", "pairDuration", "chargeMultiple", "chargeMarchFactor",
      "chargeResponseStep", "wallDependenceSeparationChange"
    ]) finitePositive(parameters[name], name);
    positiveInteger(parameters.pairNewtonMaxIterations, "pairNewtonMaxIterations");
    if (!(parameters.chargeMultiple > 1) || !(parameters.chargeMarchFactor > 1)) {
      throw new TypeError("chargeMultiple and chargeMarchFactor must exceed one.");
    }
    if (typeof parameters.evaluatePair !== "boolean") throw new TypeError("evaluatePair must be a boolean.");
    if (parameters.pairExtendedHalfWidth <= parameters.pairHalfWidth) {
      throw new TypeError("pairExtendedHalfWidth must exceed pairHalfWidth.");
    }
    for (const name of ["pairHalfWidth", "pairExtendedHalfWidth"]) {
      gridSteps(parameters[name], parameters.spacing, name);
      if (parameters[name] < node.halfWidth) throw new TypeError(`${name} must not be smaller than the node domain.`);
    }
    gridSteps(parameters.pairDuration, parameters.timeStep, "pairDuration");
    if (
      !Array.isArray(parameters.pairSeedOffsets) || parameters.pairSeedOffsets.length === 0 ||
      !parameters.pairSeedOffsets.every((offset) => Number.isFinite(offset) && offset > 0)
    ) {
      throw new TypeError("pairSeedOffsets must be positive numbers.");
    }
    if (
      parameters.frequencies[0] !== parameters.frequencies[1] ||
      parameters.massSquared[0] !== parameters.massSquared[1]
    ) {
      throw new TypeError("The ladder requires a node symmetric in its first two components.");
    }
  } else {
    for (const name of ["ownFieldDuration"]) finitePositive(parameters[name], name);
    for (const name of ["boxHalfWidthNumerator", "boxHalfWidthDenominator"]) positiveInteger(parameters[name], name);
    gridSteps(parameters.ownFieldDuration, parameters.timeStep, "ownFieldDuration");
    if (
      !Array.isArray(parameters.ownFieldSeedShifts) || parameters.ownFieldSeedShifts.length === 0 ||
      !parameters.ownFieldSeedShifts.every(Number.isFinite)
    ) {
      throw new TypeError("ownFieldSeedShifts must be finite numbers.");
    }
  }
  validatePortableReporting(parameters, { requireTraceDigits: true, identityExcludedQuantities: [] });
  return parameters;
}

export function runPhaseDLadderNumerics(rawParameters) {
  const parameters = validateParameters(rawParameters);
  return parameters.kind === "ladder" ? runLadder(parameters) : runOwnField(parameters);
}

// Rounded quantities and display profiles of one scenario, or null when the
// node could not be polished or the charge march did not converge.
export function evaluatePhaseDLadder(rawParameters) {
  const parameters = validateParameters(rawParameters);
  let outcome;
  try {
    outcome = runPhaseDLadderNumerics(parameters);
  } catch (error) {
    if (!(error instanceof CollectiveStationaryError)) throw error;
    return null;
  }
  const values = {};
  for (const id of phaseDLadderQuantityIds(parameters.kind)) {
    if (!Object.prototype.hasOwnProperty.call(outcome.metrics, id)) {
      throw new TypeError(`Missing ladder quantity: ${id}`);
    }
    values[id] = portableMetricValue(id, outcome.metrics[id], parameters, RESIDUAL_IDS);
  }
  return { values, visualization: outcome.visualization };
}
