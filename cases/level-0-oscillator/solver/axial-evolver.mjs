// Time evolution of the triad fields in three space dimensions for states
// that are symmetric about one axis: psi_i(r, z, t) in cylindrical
// coordinates. The energy is the one of spherical-solver.mjs. Such states stay
// axially symmetric, so this is the full dynamics for head-on configurations;
// perturbations that break the axial symmetry are not represented.
//
// Grid: r_j = (j + 1/2) dr, j = 0..Nr-1 and z_k = (k - (Nz - 1) / 2) dz,
// k = 0..Nz-1, with psi = 0 beyond the last points (walls). The Laplacian is
// in flux form, so the discrete energy and charges are conserved by the
// leapfrog (velocity Verlet) step up to the time-step error. Phi solves
// (-laplace + mu^2) Phi = s n at every step: sine transform in z, tridiagonal
// systems in r, and boundary values from the free-space potential of the
// density (line charges on the axis with their second radial moments).

import { sourceOf } from "./spherical-solver.mjs";

const TWO_PI = 2 * Math.PI;

// Nz + 1 must be a power of two for the sine transform.
export function axialGrid({ spacing, radius, halfLength }) {
  const Nr = Math.round(radius / spacing);
  let Nz = 1;
  while ((Nz + 1) * spacing < 2 * halfLength) Nz = 2 * Nz + 1;
  return { Nr, Nz, dr: spacing, dz: spacing, radius: (Nr + 0.5) * spacing, halfLength: 0.5 * (Nz + 1) * spacing };
}

export const axialZ = (grid, k) => (k - 0.5 * (grid.Nz - 1)) * grid.dz;

function createTransform(Nz) {
  const L = 2 * (Nz + 1);
  const bits = Math.round(Math.log2(L));
  if (1 << bits !== L) throw new RangeError("Nz + 1 must be a power of two");
  const reverse = new Uint32Array(L);
  for (let i = 0; i < L; i += 1) {
    let x = i;
    let y = 0;
    for (let b = 0; b < bits; b += 1) {
      y = (y << 1) | (x & 1);
      x >>= 1;
    }
    reverse[i] = y;
  }
  const cos = new Float64Array(L / 2);
  const sin = new Float64Array(L / 2);
  for (let i = 0; i < L / 2; i += 1) {
    cos[i] = Math.cos(TWO_PI * i / L);
    sin[i] = -Math.sin(TWO_PI * i / L);
  }
  const re = new Float64Array(L);
  const im = new Float64Array(L);
  // y_m = sum_k x_k sin(pi (k + 1) (m + 1) / (Nz + 1)), in place on `values`
  // read and written with the given offset and stride.
  return function sine(values, offset, stride) {
    re.fill(0);
    im.fill(0);
    for (let k = 0; k < Nz; k += 1) {
      const value = values[offset + k * stride];
      re[reverse[k + 1]] = value;
      re[reverse[L - k - 1]] = -value;
    }
    for (let size = 2; size <= L; size *= 2) {
      const half = size / 2;
      const step = L / size;
      for (let start = 0; start < L; start += size) {
        for (let i = 0; i < half; i += 1) {
          const c = cos[i * step];
          const s = sin[i * step];
          const a = start + i;
          const b = a + half;
          const tr = re[b] * c - im[b] * s;
          const ti = re[b] * s + im[b] * c;
          re[b] = re[a] - tr;
          im[b] = im[a] - ti;
          re[a] += tr;
          im[a] += ti;
        }
      }
    }
    for (let m = 0; m < Nz; m += 1) values[offset + m * stride] = -0.5 * im[m + 1];
  };
}

// Solver of (-laplace + mu^2) Phi = s n on the grid.
export function createPotentialSolver(grid, rangeInverse, sourceStrength) {
  const { Nr, Nz, dr, dz } = grid;
  const mu = rangeInverse;
  const s = sourceStrength;
  const sine = createTransform(Nz);
  const plus = new Float64Array(Nr);
  const minus = new Float64Array(Nr);
  for (let j = 0; j < Nr; j += 1) {
    plus[j] = (j + 1) / ((j + 0.5) * dr * dr);
    minus[j] = j / ((j + 0.5) * dr * dr);
  }
  // Thomas factors of the radial systems, one per sine mode.
  const pivot = new Float64Array(Nz * Nr);
  for (let m = 0; m < Nz; m += 1) {
    const kappa = (2 - 2 * Math.cos(Math.PI * (m + 1) / (Nz + 1))) / (dz * dz) + mu * mu;
    for (let j = 0; j < Nr; j += 1) {
      let value = plus[j] + minus[j] + kappa;
      if (j > 0) value -= minus[j] * plus[j - 1] / pivot[m * Nr + j - 1];
      pivot[m * Nr + j] = value;
    }
  }
  const work = new Float64Array(Nr * Nz);
  const group = 4; // rows per line-charge element of the boundary potential
  const elements = Math.ceil(Nz / group);
  const charge = new Float64Array(elements);
  const centre = new Float64Array(elements);
  const moment = new Float64Array(elements);
  const side = new Float64Array(Nz);
  const low = new Float64Array(Nr);
  const high = new Float64Array(Nr);
  const sideRadius = (Nr + 0.5) * dr;
  // Free-space potential at (r, z) of the line elements, to second order in
  // their radial extent: G + (S / 4) (G'' sin^2 + (G' / R) (1 + cos^2)).
  function freeSpace(r, z) {
    let sum = 0;
    for (let a = 0; a < elements; a += 1) {
      if (charge[a] === 0) continue;
      const d = z - centre[a];
      const R2 = r * r + d * d;
      const R = Math.sqrt(R2);
      const decay = mu === 0 ? 1 : Math.exp(-mu * R);
      const G = decay / R;
      const G1 = -decay * (1 + mu * R) / R2;
      const G2 = decay * (2 + 2 * mu * R + mu * mu * R2) / (R2 * R);
      const cos2 = d * d / R2;
      sum += charge[a] * G + 0.25 * moment[a] * (G2 * (1 - cos2) + (G1 / R) * (1 + cos2));
    }
    return s * sum / (4 * Math.PI);
  }
  // density and phi are Nz rows of Nr values.
  return function solve(density, phi) {
    charge.fill(0);
    centre.fill(0);
    moment.fill(0);
    for (let k = 0; k < Nz; k += 1) {
      const a = Math.floor(k / group);
      const z = (k - 0.5 * (Nz - 1)) * dz;
      let row = 0;
      let second = 0;
      for (let j = 0; j < Nr; j += 1) {
        const r = (j + 0.5) * dr;
        const weight = TWO_PI * r * dr * dz * density[k * Nr + j];
        row += weight;
        second += weight * r * r;
      }
      charge[a] += row;
      centre[a] += row * z;
      moment[a] += second;
    }
    for (let a = 0; a < elements; a += 1) if (charge[a] > 0) centre[a] /= charge[a];
    for (let k = 0; k < Nz; k += 1) side[k] = freeSpace(sideRadius, (k - 0.5 * (Nz - 1)) * dz);
    const zLow = (-1 - 0.5 * (Nz - 1)) * dz;
    for (let j = 0; j < Nr; j += 1) {
      low[j] = freeSpace((j + 0.5) * dr, zLow);
      high[j] = freeSpace((j + 0.5) * dr, -zLow);
    }
    for (let k = 0; k < Nz; k += 1) {
      for (let j = 0; j < Nr; j += 1) work[k * Nr + j] = s * density[k * Nr + j];
      work[k * Nr + Nr - 1] += plus[Nr - 1] * side[k];
    }
    for (let j = 0; j < Nr; j += 1) {
      work[j] += low[j] / (dz * dz);
      work[(Nz - 1) * Nr + j] += high[j] / (dz * dz);
    }
    for (let j = 0; j < Nr; j += 1) sine(work, j, Nr);
    for (let m = 0; m < Nz; m += 1) {
      const o = m * Nr;
      for (let j = 1; j < Nr; j += 1) work[o + j] += minus[j] * work[o + j - 1] / pivot[o + j - 1];
      work[o + Nr - 1] /= pivot[o + Nr - 1];
      for (let j = Nr - 2; j >= 0; j -= 1) work[o + j] = (work[o + j] + plus[j] * work[o + j + 1]) / pivot[o + j];
    }
    for (let j = 0; j < Nr; j += 1) sine(work, j, Nr);
    const scale = 2 / (Nz + 1);
    for (let p = 0; p < Nr * Nz; p += 1) phi[p] = scale * work[p];
  };
}

// Fields with one layer of zeros around the grid; index of (j, k) is
// (k + 1) (Nr + 2) + j + 1.
export function emptyState(grid) {
  const size = (grid.Nr + 2) * (grid.Nz + 2);
  const field = () => [0, 1, 2].map(() => new Float64Array(size));
  return { re: field(), im: field(), vre: field(), vim: field() };
}

// Adds spherical nodes to a state. A node is { envelopes, dx, frequencies,
// z, stretch }: envelopes[i][j] is f_i at radius j dx, the centre is at z on
// the axis, and `stretch` e deforms the sphere at fixed volume into the
// spheroid with axes (1 + e) along z and (1 + e)^(-1/2) across.
export function addNode(state, grid, node) {
  const { Nr, Nz, dr } = grid;
  const stride = Nr + 2;
  const stretch = node.stretch ?? 0;
  const along = 1 / (1 + stretch);
  const across = Math.sqrt(1 + stretch);
  const last = node.envelopes[0].length - 1;
  for (let k = 0; k < Nz; k += 1) {
    const dz = (axialZ(grid, k) - node.z) * along;
    for (let j = 0; j < Nr; j += 1) {
      const rho = (j + 0.5) * dr * across;
      const x = Math.sqrt(rho * rho + dz * dz) / node.dx;
      const cell = Math.floor(x);
      if (cell >= last) continue;
      const t = x - cell;
      const p = (k + 1) * stride + j + 1;
      for (let i = 0; i < 3; i += 1) {
        const value = (1 - t) * node.envelopes[i][cell] + t * node.envelopes[i][cell + 1];
        state.re[i][p] += value;
        state.vim[i][p] += node.frequencies[i] * value;
      }
    }
  }
}

// The evolver owns `state`: nothing else may change its fields afterwards.
export function createAxialEvolver(model, grid, state) {
  const { Nr, Nz, dr, dz } = grid;
  const { lambda, quarticCoefficient: g, repulsionStrength: h, massSquared } = model;
  const mu = model.rangeInverse;
  const stride = Nr + 2;
  const cells = Nr * Nz;
  const plus = new Float64Array(Nr);
  const minus = new Float64Array(Nr);
  const volume = new Float64Array(Nr);
  for (let j = 0; j < Nr; j += 1) {
    plus[j] = (j + 1) / ((j + 0.5) * dr * dr);
    minus[j] = j / ((j + 0.5) * dr * dr);
    volume[j] = TWO_PI * (j + 0.5) * dr * dr * dz;
  }
  const ez = 1 / (dz * dz);
  const density = new Float64Array(cells);
  const phi = new Float64Array(cells);
  const solvePotential = h > 0 ? createPotentialSolver(grid, mu, sourceOf(model)) : null;
  const size = (Nr + 2) * (Nz + 2);
  const are = [0, 1, 2].map(() => new Float64Array(size));
  const aim = [0, 1, 2].map(() => new Float64Array(size));
  const { re, im, vre, vim } = state;
  // Whether the density and the potential belong to the present fields.
  let refreshed = false;

  function refresh() {
    for (let k = 0; k < Nz; k += 1) {
      for (let j = 0; j < Nr; j += 1) {
        const p = (k + 1) * stride + j + 1;
        density[k * Nr + j] = re[0][p] * re[0][p] + im[0][p] * im[0][p] + re[1][p] * re[1][p] + im[1][p] * im[1][p] +
          re[2][p] * re[2][p] + im[2][p] * im[2][p];
      }
    }
    if (solvePotential) solvePotential(density, phi);
    refreshed = true;
  }

  function accelerate() {
    refresh();
    const [r0, r1, r2] = re;
    const [i0, i1, i2] = im;
    for (let k = 0; k < Nz; k += 1) {
      for (let j = 0; j < Nr; j += 1) {
        const p = (k + 1) * stride + j + 1;
        const q = k * Nr + j;
        const local = g * density[q] + h * phi[q];
        const cp = plus[j];
        const cm = minus[j];
        const a0 = r0[p], b0 = i0[p], a1 = r1[p], b1 = i1[p], a2 = r2[p], b2 = i2[p];
        const up = p + stride;
        const down = p - stride;
        are[0][p] = cp * (r0[p + 1] - a0) - cm * (a0 - r0[p - 1]) + ez * (r0[up] - 2 * a0 + r0[down]) -
          (massSquared[0] + local) * a0 + 2 * lambda * (a1 * a2 - b1 * b2);
        aim[0][p] = cp * (i0[p + 1] - b0) - cm * (b0 - i0[p - 1]) + ez * (i0[up] - 2 * b0 + i0[down]) -
          (massSquared[0] + local) * b0 - 2 * lambda * (a1 * b2 + b1 * a2);
        are[1][p] = cp * (r1[p + 1] - a1) - cm * (a1 - r1[p - 1]) + ez * (r1[up] - 2 * a1 + r1[down]) -
          (massSquared[1] + local) * a1 + 2 * lambda * (a2 * a0 - b2 * b0);
        aim[1][p] = cp * (i1[p + 1] - b1) - cm * (b1 - i1[p - 1]) + ez * (i1[up] - 2 * b1 + i1[down]) -
          (massSquared[1] + local) * b1 - 2 * lambda * (a2 * b0 + b2 * a0);
        are[2][p] = cp * (r2[p + 1] - a2) - cm * (a2 - r2[p - 1]) + ez * (r2[up] - 2 * a2 + r2[down]) -
          (massSquared[2] + local) * a2 + 2 * lambda * (a0 * a1 - b0 * b1);
        aim[2][p] = cp * (i2[p + 1] - b2) - cm * (b2 - i2[p - 1]) + ez * (i2[up] - 2 * b2 + i2[down]) -
          (massSquared[2] + local) * b2 - 2 * lambda * (a0 * b1 + b0 * a1);
      }
    }
  }

  function kick(dt) {
    for (let i = 0; i < 3; i += 1) {
      const v = vre[i], w = vim[i], a = are[i], b = aim[i];
      for (let k = 0; k < Nz; k += 1) {
        const start = (k + 1) * stride + 1;
        for (let p = start; p < start + Nr; p += 1) {
          v[p] += dt * a[p];
          w[p] += dt * b[p];
        }
      }
    }
  }

  function drift(dt) {
    for (let i = 0; i < 3; i += 1) {
      const x = re[i], y = im[i], v = vre[i], w = vim[i];
      for (let k = 0; k < Nz; k += 1) {
        const start = (k + 1) * stride + 1;
        for (let p = start; p < start + Nr; p += 1) {
          x[p] += dt * v[p];
          y[p] += dt * w[p];
        }
      }
    }
    refreshed = false;
  }

  accelerate();

  return {
    step(dt) {
      kick(0.5 * dt);
      drift(dt);
      accelerate();
      kick(0.5 * dt);
    },
    // Energy, the two charges, and per row of the grid the density and the
    // charge densities integrated over the cross-section.
    observe() {
      if (!refreshed) refresh();
      let energy = 0;
      let peakDensity = 0;
      const numbers = [0, 0, 0];
      const lineMass = new Float64Array(Nz);
      const lineCharge = [new Float64Array(Nz), new Float64Array(Nz)];
      for (let k = 0; k < Nz; k += 1) {
        for (let j = 0; j < Nr; j += 1) {
          const p = (k + 1) * stride + j + 1;
          const q = k * Nr + j;
          const n = density[q];
          const a0 = re[0][p], b0 = im[0][p], a1 = re[1][p], b1 = im[1][p], a2 = re[2][p], b2 = im[2][p];
          let local = -2 * lambda * (a0 * (a1 * a2 - b1 * b2) - b0 * (a1 * b2 + b1 * a2)) + 0.25 * g * n * n + 0.25 * h * n * phi[q];
          let gradient = 0;
          const rowNumbers = [0, 0, 0];
          for (let i = 0; i < 3; i += 1) {
            const x = re[i][p], y = im[i][p], v = vre[i][p], w = vim[i][p];
            local += 0.5 * (v * v + w * w + massSquared[i] * (x * x + y * y));
            // Flux form: the outer radial face and the upper face of the cell,
            // and the lower face of the first row.
            gradient += 0.5 * plus[j] * ((re[i][p + 1] - x) ** 2 + (im[i][p + 1] - y) ** 2);
            gradient += 0.5 * ez * ((re[i][p + stride] - x) ** 2 + (im[i][p + stride] - y) ** 2);
            if (k === 0) gradient += 0.5 * ez * (x * x + y * y);
            rowNumbers[i] = x * w - y * v;
            numbers[i] += volume[j] * rowNumbers[i];
          }
          energy += volume[j] * (local + gradient);
          lineMass[k] += volume[j] * n;
          lineCharge[0][k] += volume[j] * (rowNumbers[0] - rowNumbers[2]);
          lineCharge[1][k] += volume[j] * (rowNumbers[1] - rowNumbers[2]);
          if (n > peakDensity) peakDensity = n;
        }
      }
      return { energy, peakDensity, charges: [numbers[0] - numbers[2], numbers[1] - numbers[2]], lineMass, lineCharge };
    },
    // Density on the grid (Nz rows of Nr values); valid until the next step.
    density() {
      if (!refreshed) refresh();
      return density;
    }
  };
}

// Contiguous stretches along the axis where the density per unit length is
// above `fraction` of its largest value, with their charges and centre.
export function axialLumps(observed, grid, fraction) {
  const { Nz } = grid;
  let peak = 0;
  for (let k = 0; k < Nz; k += 1) peak = Math.max(peak, observed.lineMass[k]);
  const lumps = [];
  let current = null;
  for (let k = 0; k <= Nz; k += 1) {
    const inside = k < Nz && observed.lineMass[k] > fraction * peak;
    if (inside) {
      current ??= { mass: 0, moment: 0, charges: [0, 0] };
      current.mass += observed.lineMass[k];
      current.moment += observed.lineMass[k] * axialZ(grid, k);
      current.charges[0] += observed.lineCharge[0][k];
      current.charges[1] += observed.lineCharge[1][k];
    } else if (current) {
      lumps.push({ centre: current.moment / current.mass, charges: current.charges });
      current = null;
    }
  }
  return lumps;
}
