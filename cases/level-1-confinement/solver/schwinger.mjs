// Quantum electrodynamics in one space dimension (the Schwinger model) on a
// staggered chain with open ends. Gauss's law removes the gauge field, so the
// states of N sites are those of N spins and are treated exactly:
//
//   W = 2 H / (a g^2) = sum_n L_n^2 + (mu / 2) sum_n (-1)^n sz_n
//                       + x sum_n (s+_n s-_{n+1} + h.c.),
//   L_n = sum_{k <= n} ((sz_k + (-1)^k) / 2 + q_k),
//   x = 1 / (a g)^2,   mu = 2 (m / g) sqrt(x).
//
// L_n is the electric field on the link after site n in units of g, and q_k
// are static external charges. Energies and times are returned in units of g
// and 1 / g: an energy is W / (2 sqrt(x)), a time is 2 sqrt(x) tau.

const sign = (n) => (n % 2 === 0 ? 1 : -1);

// Eigenvalues and vectors of a symmetric tridiagonal matrix with the diagonal
// `alpha` and the off-diagonal `beta` (implicit QL); returns the least
// eigenvalue and its vector.
function leastOfTridiagonal(alpha, beta) {
  const n = alpha.length;
  const d = Float64Array.from(alpha);
  const e = new Float64Array(n);
  for (let i = 0; i < n - 1; i += 1) e[i] = beta[i];
  const z = Array.from({ length: n }, (_, i) => {
    const row = new Float64Array(n);
    row[i] = 1;
    return row;
  });
  for (let l = 0; l < n; l += 1) {
    for (let iteration = 0; iteration < 200; iteration += 1) {
      let m = l;
      for (; m < n - 1; m += 1) {
        if (Math.abs(e[m]) <= 1e-15 * (Math.abs(d[m]) + Math.abs(d[m + 1]))) break;
      }
      if (m === l) break;
      let g = (d[l + 1] - d[l]) / (2 * e[l]);
      let r = Math.hypot(g, 1);
      g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r));
      let s = 1;
      let c = 1;
      let p = 0;
      let i = m - 1;
      for (; i >= l; i -= 1) {
        let f = s * e[i];
        const b = c * e[i];
        r = Math.hypot(f, g);
        e[i + 1] = r;
        if (r === 0) {
          d[i + 1] -= p;
          e[m] = 0;
          break;
        }
        s = f / r;
        c = g / r;
        g = d[i + 1] - p;
        r = (d[i] - g) * s + 2 * c * b;
        p = s * r;
        d[i + 1] = g + p;
        g = c * r - b;
        for (let k = 0; k < n; k += 1) {
          f = z[k][i + 1];
          z[k][i + 1] = s * z[k][i] + c * f;
          z[k][i] = c * z[k][i] - s * f;
        }
      }
      if (r === 0 && i >= l) continue;
      d[l] -= p;
      e[l] = g;
      e[m] = 0;
    }
  }
  let least = 0;
  for (let i = 1; i < n; i += 1) if (d[i] < d[least]) least = i;
  return { value: d[least], vector: z.map((row) => row[least]) };
}

// The chain of `sites` sites (an even number) in the sector of zero total
// charge of the matter.
export function createChain({ sites: N, x, massOverG }) {
  const mu = 2 * massOverG * Math.sqrt(x);
  const toG = 1 / (2 * Math.sqrt(x));

  // Basis: bit n set means sz_n = +1; zero total charge means N / 2 bits set.
  const basis = [];
  for (let s = 0; s < 1 << N; s += 1) {
    let bits = 0;
    for (let v = s; v; v &= v - 1) bits += 1;
    if (bits === N / 2) basis.push(s);
  }
  const dimension = basis.length;
  const index = new Int32Array(1 << N).fill(-1);
  basis.forEach((s, i) => {
    index[s] = i;
  });
  // hops[i (N - 1) + n]: the state reached from state i by a hop over link n.
  const hops = new Int32Array(dimension * (N - 1)).fill(-1);
  for (let i = 0; i < dimension; i += 1) {
    for (let n = 0; n < N - 1; n += 1) {
      if (((basis[i] >> n) & 1) !== ((basis[i] >> (n + 1)) & 1)) hops[i * (N - 1) + n] = index[basis[i] ^ (3 << n)];
    }
  }
  const chargeAt = (s, n) => ((((s >> n) & 1) * 2 - 1) + sign(n)) / 2;

  // Charges +1 and -1 at `separation` sites from each other about the middle.
  function externalPair(separation) {
    const external = new Float64Array(N);
    if (separation > 0) {
      const left = Math.floor((N - separation) / 2) - 1;
      external[left] += 1;
      external[left + separation] -= 1;
    }
    return external;
  }

  // The diagonal of W: the energy of the field and of the masses.
  function diagonal(external) {
    const d = new Float64Array(dimension);
    for (let i = 0; i < dimension; i += 1) {
      const s = basis[i];
      let field = 0;
      let energy = 0;
      for (let n = 0; n < N; n += 1) {
        field += chargeAt(s, n) + external[n];
        if (n < N - 1) energy += field * field;
        energy += 0.5 * mu * sign(n) * (((s >> n) & 1) * 2 - 1);
      }
      d[i] = energy;
    }
    return d;
  }

  function apply(d, input, output) {
    for (let i = 0; i < dimension; i += 1) {
      let sum = d[i] * input[i];
      const base = i * (N - 1);
      for (let n = 0; n < N - 1; n += 1) {
        const j = hops[base + n];
        if (j >= 0) sum += x * input[j];
      }
      output[i] = sum;
    }
  }

  // The state of least W with the given external charges, by Lanczos in two
  // passes: the first finds the energy, the second assembles the state.
  function groundState(external, { block = 40, maximumSteps = 800, tolerance = 1e-13 } = {}) {
    const d = diagonal(external);
    const start = new Float64Array(dimension);
    let norm = 0;
    for (let i = 0; i < dimension; i += 1) {
      start[i] = 1 + 0.01 * Math.sin(12.9898 * (i + 1));
      norm += start[i] * start[i];
    }
    norm = Math.sqrt(norm);
    for (let i = 0; i < dimension; i += 1) start[i] /= norm;

    // One Lanczos pass of at most `maximum` steps. With `coefficients` it sums
    // the Lanczos vectors with them; without, it stops once the least
    // eigenvalue of the tridiagonal matrix no longer changes.
    const pass = (maximum, coefficients = null) => {
      let previous = new Float64Array(dimension);
      let current = Float64Array.from(start);
      let w = new Float64Array(dimension);
      const alpha = [];
      const beta = [];
      const state = coefficients ? new Float64Array(dimension) : null;
      let lastBeta = 0;
      let least = null;
      for (let k = 0; k < maximum; k += 1) {
        if (state) for (let i = 0; i < dimension; i += 1) state[i] += coefficients[k] * current[i];
        apply(d, current, w);
        let a = 0;
        for (let i = 0; i < dimension; i += 1) a += current[i] * w[i];
        let b = 0;
        for (let i = 0; i < dimension; i += 1) {
          w[i] -= a * current[i] + lastBeta * previous[i];
          b += w[i] * w[i];
        }
        b = Math.sqrt(b);
        alpha.push(a);
        const last = k === maximum - 1 || b < 1e-12;
        if (!state && (last || (k + 1) % block === 0)) {
          const next = leastOfTridiagonal(alpha, beta);
          const settled = least !== null && Math.abs(next.value - least.value) <= tolerance * Math.max(1, Math.abs(next.value));
          least = next;
          if (settled) break;
        }
        if (last) break;
        beta.push(b);
        for (let i = 0; i < dimension; i += 1) w[i] /= b;
        [previous, current, w] = [current, w, previous];
        lastBeta = b;
      }
      return { least, state };
    };

    const { least } = pass(Math.min(maximumSteps, dimension));
    const { state } = pass(least.vector.length, least.vector);
    norm = 0;
    for (let i = 0; i < dimension; i += 1) norm += state[i] * state[i];
    norm = Math.sqrt(norm);
    for (let i = 0; i < dimension; i += 1) state[i] /= norm;
    return { energy: least.value, energyG: least.value * toG, state, steps: least.vector.length };
  }

  // Mean field on every link of a real or complex state.
  function field(external, re, im = null) {
    const mean = new Float64Array(N - 1);
    for (let i = 0; i < dimension; i += 1) {
      const weight = re[i] * re[i] + (im ? im[i] * im[i] : 0);
      let running = 0;
      for (let n = 0; n < N - 1; n += 1) {
        running += chargeAt(basis[i], n) + external[n];
        mean[n] += weight * running;
      }
    }
    return mean;
  }

  // Mean of W in a state.
  function energy(external, re, im = null) {
    const d = diagonal(external);
    const out = new Float64Array(dimension);
    let sum = 0;
    for (const part of im ? [re, im] : [re]) {
      apply(d, part, out);
      for (let i = 0; i < dimension; i += 1) sum += part[i] * out[i];
    }
    return sum;
  }

  // Follows a real initial state in time under W with the given external
  // charges: i d psi / d tau = W psi, by Runge-Kutta steps of order four of
  // the size `step` in tau. Calls `observe(timeG, re, im)` at the start and
  // after every interval `everyG` up to `durationG`.
  function evolve(external, initial, { durationG, everyG, step }, observe) {
    const d = diagonal(external);
    const re = Float64Array.from(initial);
    const im = new Float64Array(dimension);
    const k = [0, 1, 2, 3].map(() => [new Float64Array(dimension), new Float64Array(dimension)]);
    const tr = new Float64Array(dimension);
    const ti = new Float64Array(dimension);
    const derivative = (ar, ai, outR, outI) => {
      apply(d, ai, outR);
      apply(d, ar, outI);
      for (let i = 0; i < dimension; i += 1) outI[i] = -outI[i];
    };
    const stage = (from, factor) => {
      for (let i = 0; i < dimension; i += 1) {
        tr[i] = re[i] + factor * from[0][i];
        ti[i] = im[i] + factor * from[1][i];
      }
    };
    const stepsPerObservation = Math.round((everyG * toG) / step);
    const observations = Math.round(durationG / everyG);
    observe(0, re, im);
    for (let o = 1; o <= observations; o += 1) {
      for (let j = 0; j < stepsPerObservation; j += 1) {
        derivative(re, im, k[0][0], k[0][1]);
        stage(k[0], 0.5 * step);
        derivative(tr, ti, k[1][0], k[1][1]);
        stage(k[1], 0.5 * step);
        derivative(tr, ti, k[2][0], k[2][1]);
        stage(k[2], step);
        derivative(tr, ti, k[3][0], k[3][1]);
        for (let i = 0; i < dimension; i += 1) {
          re[i] += (step / 6) * (k[0][0][i] + 2 * k[1][0][i] + 2 * k[2][0][i] + k[3][0][i]);
          im[i] += (step / 6) * (k[0][1][i] + 2 * k[1][1][i] + 2 * k[2][1][i] + k[3][1][i]);
        }
      }
      observe((o * stepsPerObservation * step) / toG, re, im);
    }
  }

  return { sites: N, dimension, toG, basis, hops, externalPair, diagonal, groundState, field, energy, evolve };
}
