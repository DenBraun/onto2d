// Newton solvers for stationary charged nodes, shared by the solver on the
// half line (finite-range-solver.mjs) and the solver on the radius
// (spherical-solver.mjs). Both carry BLOCK unknowns per grid point, three
// envelopes and the potential, with a block-tridiagonal Jacobian whose lower
// blocks are e I. A solver hands over its scheme:
//
//   linearize(u, model, grid)   { residual, solve } at the state u, or null
//   weight(j, dx)               quadrature weight of the point j
//   measureNode(u, model, grid) energy, charges and mass of a state
//   isSingleNode(u, grid)       whether the envelopes form one node
//   sechStart(grid, amplitudes, width), trialAmplitudes, trialWidths
//                               trial states of the declared node

export const BLOCK = 4;

const TOLERANCE = 1e-11; // largest change of an unknown in the last step
const MAX_ITERATIONS = 60;
const CONTINUATION_STAGES = 120;

export function invert(matrix, size) {
  const a = Float64Array.from(matrix);
  const inverse = new Float64Array(size * size);
  for (let i = 0; i < size; i += 1) inverse[i * size + i] = 1;
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(a[row * size + column]) > Math.abs(a[pivot * size + column])) pivot = row;
    }
    if (pivot !== column) {
      for (let k = 0; k < size; k += 1) {
        [a[column * size + k], a[pivot * size + k]] = [a[pivot * size + k], a[column * size + k]];
        [inverse[column * size + k], inverse[pivot * size + k]] = [inverse[pivot * size + k], inverse[column * size + k]];
      }
    }
    const diagonal = a[column * size + column];
    if (diagonal === 0) return null;
    for (let k = 0; k < size; k += 1) {
      a[column * size + k] /= diagonal;
      inverse[column * size + k] /= diagonal;
    }
    for (let row = 0; row < size; row += 1) {
      const factor = row === column ? 0 : a[row * size + column];
      if (factor === 0) continue;
      for (let k = 0; k < size; k += 1) {
        a[row * size + k] -= factor * a[column * size + k];
        inverse[row * size + k] -= factor * inverse[column * size + k];
      }
    }
  }
  return inverse;
}

// Solver of the factorized block-tridiagonal system of N points: `inverses`
// holds the inverted pivot blocks and `upper` their products with the upper
// blocks.
export function blockTridiagonalSolver(N, e, inverses, upper) {
  return function solve(rhs) {
    const z = new Float64Array(N * BLOCK);
    const x = new Float64Array(N * BLOCK);
    const row = new Float64Array(BLOCK);
    for (let j = 0; j < N; j += 1) {
      for (let i = 0; i < BLOCK; i += 1) row[i] = rhs[j * BLOCK + i] - (j > 0 ? e * z[(j - 1) * BLOCK + i] : 0);
      for (let i = 0; i < BLOCK; i += 1) {
        let sum = 0;
        for (let k = 0; k < BLOCK; k += 1) sum += inverses[j * BLOCK * BLOCK + i * BLOCK + k] * row[k];
        z[j * BLOCK + i] = sum;
      }
    }
    for (let j = N - 1; j >= 0; j -= 1) {
      for (let i = 0; i < BLOCK; i += 1) {
        let value = z[j * BLOCK + i];
        if (j < N - 1) {
          for (let k = 0; k < BLOCK; k += 1) value -= upper[j * BLOCK * BLOCK + i * BLOCK + k] * x[(j + 1) * BLOCK + k];
        }
        x[j * BLOCK + i] = value;
      }
    }
    return x;
  };
}

function largest(values) {
  let size = 0;
  for (const value of values) size = Math.max(size, Math.abs(value));
  return size;
}

// Stationary state at the frequencies of the model.
function newtonAtFrequencies(scheme, model, grid, start) {
  const u = Float64Array.from(start);
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration += 1) {
    const linear = scheme.linearize(u, model, grid);
    if (!linear) return null;
    const step = linear.solve(linear.residual);
    const size = largest(step);
    if (!Number.isFinite(size) || size > 1e3) return null;
    for (let k = 0; k < u.length; k += 1) u[k] -= step[k];
    if (size < TOLERANCE) return u;
  }
  return null;
}

// Stationary state at prescribed charges. The two free frequencies are
// unknowns (omega_3 = -omega_1 - omega_2), so a branch can be followed through
// turning points in the frequency. Returns { u, frequencies }.
export function newtonAtCharges(scheme, model, grid, start, charges, maxIterations = MAX_ITERATIONS) {
  const { N, dx } = grid;
  const u = Float64Array.from(start);
  const omega = [...model.frequencies];
  const dot = (p, q) => {
    let sum = 0;
    for (let k = 0; k < p.length; k += 1) sum += p[k] * q[k];
    return sum;
  };
  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    const linear = scheme.linearize(u, { ...model, frequencies: omega }, grid);
    if (!linear) return null;
    // Derivatives of the residual in omega_1 and omega_2, and of the charges in u.
    const dResidual = [new Float64Array(N * BLOCK), new Float64Array(N * BLOCK)];
    const dCharge = [new Float64Array(N * BLOCK), new Float64Array(N * BLOCK)];
    const squares = [0, 0, 0];
    for (let j = 0; j < N; j += 1) {
      const o = BLOCK * j;
      const weight = scheme.weight(j, dx);
      for (let i = 0; i < 3; i += 1) squares[i] += weight * u[o + i] * u[o + i];
      for (let b = 0; b < 2; b += 1) {
        dResidual[b][o + b] = -2 * omega[b] * u[o + b];
        dResidual[b][o + 2] = 2 * omega[2] * u[o + 2];
        dCharge[b][o + b] = 2 * omega[b] * u[o + b] * weight;
        dCharge[b][o + 2] = -2 * omega[2] * u[o + 2] * weight;
      }
    }
    const current = [omega[0] * squares[0] - omega[2] * squares[2], omega[1] * squares[1] - omega[2] * squares[2]];
    const base = linear.solve(linear.residual);
    const tangent = [linear.solve(dResidual[0]), linear.solve(dResidual[1])];
    const direct = [[squares[0] + squares[2], squares[2]], [squares[2], squares[1] + squares[2]]];
    const A = [0, 1].map((a) => [0, 1].map((b) => direct[a][b] - dot(dCharge[a], tangent[b])));
    const rhs = [0, 1].map((a) => charges[a] - current[a] + dot(dCharge[a], base));
    const determinant = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    if (determinant === 0) return null;
    const dOmega = [
      (rhs[0] * A[1][1] - rhs[1] * A[0][1]) / determinant,
      (A[0][0] * rhs[1] - A[1][0] * rhs[0]) / determinant
    ];
    let size = Math.max(Math.abs(dOmega[0]), Math.abs(dOmega[1]));
    for (let k = 0; k < u.length; k += 1) {
      const change = -base[k] - tangent[0][k] * dOmega[0] - tangent[1][k] * dOmega[1];
      u[k] += change;
      size = Math.max(size, Math.abs(change));
    }
    omega[0] += dOmega[0];
    omega[1] += dOmega[1];
    omega[2] = -omega[0] - omega[1];
    if (!Number.isFinite(size) || size > 1e3) return null;
    if (size < TOLERANCE) return { u, frequencies: omega };
  }
  return null;
}

// E''(Q) = d omega_a / d Q_b by central differences at fixed charges, with
// its eigenvalues. A node with no negative direction of the second variation
// is stable by the count of Grillakis, Shatah and Strauss when E''(Q) has no
// negative eigenvalue either.
export function curvatureAtCharges(scheme, u, model, grid, relativeStep) {
  const charges = scheme.measureNode(u, model, grid).charges;
  const columns = [];
  for (let b = 0; b < 2; b += 1) {
    const step = relativeStep * Math.abs(charges[b]);
    const at = (sign) => newtonAtCharges(scheme, model, grid, u, charges.map((value, a) => value + (a === b ? sign * step : 0)));
    const plus = at(1);
    const minus = at(-1);
    if (!plus || !minus) return null;
    columns.push([0, 1].map((a) => (plus.frequencies[a] - minus.frequencies[a]) / (2 * step)));
  }
  const offDiagonal = 0.5 * (columns[0][1] + columns[1][0]);
  const trace = columns[0][0] + columns[1][1];
  const determinant = columns[0][0] * columns[1][1] - offDiagonal * offDiagonal;
  const root = Math.sqrt(Math.max(0, trace * trace / 4 - determinant));
  return {
    eigenvalues: [trace / 2 - root, trace / 2 + root],
    asymmetry: Math.abs(columns[0][1] - columns[1][0])
  };
}

// Counts at +-tolerance, from count(sector, shift) = number of eigenvalues
// below the shift: negative directions, and the kernel of the real and of
// the phase perturbations.
export function countsAtTolerance(count, tolerance) {
  const real = [count("real", -tolerance), count("real", tolerance)];
  const phase = [count("phase", -tolerance), count("phase", tolerance)];
  return { negative: real[0] + phase[0], realKernel: real[1] - real[0], phaseKernel: phase[1] - phase[0] };
}

// Node of the energy without the repulsion at the declared frequencies: start
// close to the threshold of a common frequency scale, where several small
// states exist and the node is the one of least mass among the trials, then
// continue to the frequencies.
export function nodeAtDeclaredFrequencies(scheme, model, grid) {
  const local = { ...model, repulsionStrength: 0 };
  const start = 0.94 * Math.min(...model.frequencies.map((w, i) => Math.sqrt(model.massSquared[i]) / Math.abs(w)));
  const at = (scale) => ({ ...local, frequencies: model.frequencies.map((w) => w * scale) });
  let current = null;
  let least = Infinity;
  for (const a of scheme.trialAmplitudes) {
    for (const ratio of [1, 1.5, 2]) {
      for (const width of scheme.trialWidths) {
        const trial = newtonAtFrequencies(scheme, at(start), grid, scheme.sechStart(grid, [a, a, a * ratio], width));
        if (!trial || !scheme.isSingleNode(trial, grid)) continue;
        const { mass } = scheme.measureNode(trial, at(start), grid);
        if (mass < least) {
          least = mass;
          current = trial;
        }
      }
    }
  }
  for (let k = 1; k <= CONTINUATION_STAGES && current; k += 1) {
    current = newtonAtFrequencies(scheme, at(start + (1 - start) * (k / CONTINUATION_STAGES)), grid, current);
    if (current && !scheme.isSingleNode(current, grid)) current = null;
  }
  return current;
}
