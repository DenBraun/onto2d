// The triad fields in the plane, stepped in time on a periodic grid:
//
//   dtt psi_i = laplace psi_i - (m2_i + V + g n + h Phi) psi_i + 2 lambda conj(psi_j psi_k),
//   n = sum_i |psi_i|^2,   (-laplace + mu^2) Phi = s n.
//
// This is the reference of the page's field: plain arrays, no DOM access.
// gpu.js steps the same scheme on the graphics card (leapfrog with the
// five-point Laplacian); the plane study of the Level-0 case runs this file.
// V is an added potential (walls, tools), and `damping` removes energy where
// it is set (the rim that swallows outgoing waves).
//
// A model is { massSquared, lambda, quarticCoefficient, repulsionStrength,
// rangeInverse, sourceStrength }.

import { createScreenedPoisson } from "./fft.js";

/**
 * @param {object} options
 * @param {number} options.width cells along x, a power of two
 * @param {number} options.height cells along y, a power of two
 * @param {number} options.spacing length of a cell
 * @param {object} options.model
 * @param {number} [options.divide] the grid of the potential is this many times coarser
 * @param {32|64} [options.precision] bits of the stored fields; the graphics card keeps 32
 */
export function createField({ width, height, spacing, model, divide = 1, precision = 64 }) {
  const cells = width * height;
  const { lambda, quarticCoefficient: g, repulsionStrength: h, massSquared } = model;
  const Store = precision === 32 ? Float32Array : Float64Array;
  const field = () => [0, 1, 2].map(() => new Store(cells));
  const re = field(), im = field(), vre = field(), vim = field(), are = field(), aim = field();
  const offset = new Float64Array(cells);
  const damping = new Float64Array(cells);
  const density = new Float64Array(cells);
  const phi = new Float64Array(cells);
  const inverse = 1 / (spacing * spacing);
  const area = spacing * spacing;
  const coarseWidth = width / divide, coarseHeight = height / divide;
  if (!Number.isInteger(coarseWidth) || !Number.isInteger(coarseHeight)) throw new RangeError("The grid of the potential does not divide the grid of the fields");
  const solve = h > 0 ? createScreenedPoisson(coarseWidth, coarseHeight, spacing * divide, model.rangeInverse, model.sourceStrength) : null;
  const coarseDensity = new Float64Array(coarseWidth * coarseHeight);
  const coarsePhi = new Float64Array(coarseWidth * coarseHeight);
  let current = false; // whether the density belongs to the present fields

  function refreshDensity() {
    const [r0, r1, r2] = re;
    const [i0, i1, i2] = im;
    for (let p = 0; p < cells; p += 1) {
      density[p] = r0[p] * r0[p] + i0[p] * i0[p] + r1[p] * r1[p] + i1[p] * i1[p] + r2[p] * r2[p] + i2[p] * i2[p];
    }
    current = true;
  }

  // The potential on its own grid: block means of the density, the solve, and
  // the value at a cell by linear interpolation between the block centres.
  function refreshPotential() {
    if (!solve) return;
    if (divide === 1) {
      solve(density, phi);
      return;
    }
    coarseDensity.fill(0);
    for (let y = 0; y < height; y += 1) {
      const row = Math.floor(y / divide) * coarseWidth;
      for (let x = 0; x < width; x += 1) coarseDensity[row + Math.floor(x / divide)] += density[y * width + x];
    }
    for (let p = 0; p < coarseDensity.length; p += 1) coarseDensity[p] /= divide * divide;
    solve(coarseDensity, coarsePhi);
    for (let y = 0; y < height; y += 1) {
      const fy = (y + 0.5) / divide - 0.5;
      const y0 = Math.floor(fy);
      const ty = fy - y0;
      const rowA = ((y0 + coarseHeight) % coarseHeight) * coarseWidth;
      const rowB = ((y0 + 1 + coarseHeight) % coarseHeight) * coarseWidth;
      for (let x = 0; x < width; x += 1) {
        const fx = (x + 0.5) / divide - 0.5;
        const x0 = Math.floor(fx);
        const tx = fx - x0;
        const a = (x0 + coarseWidth) % coarseWidth;
        const b = (x0 + 1 + coarseWidth) % coarseWidth;
        phi[y * width + x] = (1 - ty) * ((1 - tx) * coarsePhi[rowA + a] + tx * coarsePhi[rowA + b]) +
          ty * ((1 - tx) * coarsePhi[rowB + a] + tx * coarsePhi[rowB + b]);
      }
    }
  }

  function accelerate() {
    refreshDensity();
    refreshPotential();
    const [r0, r1, r2] = re;
    const [i0, i1, i2] = im;
    for (let y = 0; y < height; y += 1) {
      const up = ((y + 1) % height) * width;
      const down = ((y + height - 1) % height) * width;
      const row = y * width;
      for (let x = 0; x < width; x += 1) {
        const p = row + x;
        const e = row + (x + 1) % width;
        const w = row + (x + width - 1) % width;
        const n = up + x;
        const s = down + x;
        const local = offset[p] + g * density[p] + h * phi[p];
        const a0 = r0[p], b0 = i0[p], a1 = r1[p], b1 = i1[p], a2 = r2[p], b2 = i2[p];
        are[0][p] = inverse * (r0[e] + r0[w] + r0[n] + r0[s] - 4 * a0) - (massSquared[0] + local) * a0 + 2 * lambda * (a1 * a2 - b1 * b2);
        aim[0][p] = inverse * (i0[e] + i0[w] + i0[n] + i0[s] - 4 * b0) - (massSquared[0] + local) * b0 - 2 * lambda * (a1 * b2 + b1 * a2);
        are[1][p] = inverse * (r1[e] + r1[w] + r1[n] + r1[s] - 4 * a1) - (massSquared[1] + local) * a1 + 2 * lambda * (a2 * a0 - b2 * b0);
        aim[1][p] = inverse * (i1[e] + i1[w] + i1[n] + i1[s] - 4 * b1) - (massSquared[1] + local) * b1 - 2 * lambda * (a2 * b0 + b2 * a0);
        are[2][p] = inverse * (r2[e] + r2[w] + r2[n] + r2[s] - 4 * a2) - (massSquared[2] + local) * a2 + 2 * lambda * (a0 * a1 - b0 * b1);
        aim[2][p] = inverse * (i2[e] + i2[w] + i2[n] + i2[s] - 4 * b2) - (massSquared[2] + local) * b2 - 2 * lambda * (a0 * b1 + b0 * a1);
      }
    }
  }

  function kick(dt) {
    for (let i = 0; i < 3; i += 1) {
      const v = vre[i], w = vim[i], a = are[i], b = aim[i];
      for (let p = 0; p < cells; p += 1) {
        v[p] += dt * a[p];
        w[p] += dt * b[p];
      }
    }
  }

  let started = false;

  return {
    width, height, spacing, model, re, im, vre, vim, offset, damping,

    /** One step of the leapfrog (velocity Verlet). */
    step(dt) {
      if (!started) {
        accelerate();
        started = true;
      }
      kick(0.5 * dt);
      for (let i = 0; i < 3; i += 1) {
        const x = re[i], y = im[i], v = vre[i], w = vim[i];
        for (let p = 0; p < cells; p += 1) {
          x[p] += dt * v[p];
          y[p] += dt * w[p];
        }
      }
      accelerate();
      kick(0.5 * dt);
      for (let i = 0; i < 3; i += 1) {
        const v = vre[i], w = vim[i];
        for (let p = 0; p < cells; p += 1) {
          if (damping[p] === 0) continue;
          const keep = Math.exp(-damping[p] * dt);
          v[p] *= keep;
          w[p] *= keep;
        }
      }
    },

    /** Call after the fields were changed from outside. */
    touch() {
      started = false;
      current = false;
    },

    /** The density n of the present fields; the array is reused. */
    density() {
      if (!current) refreshDensity();
      return density;
    },

    /** Density of the number N_i = Im(conj(psi_i) dt psi_i) of field i at a cell. */
    numberDensity(i, p) {
      return re[i][p] * vim[i][p] - im[i][p] * vre[i][p];
    },

    /** Energy, the numbers N_i, the two conserved charges, the mass and the peak density. */
    observe() {
      if (!current) refreshDensity();
      if (!started) refreshPotential();
      let energy = 0;
      let mass = 0;
      let peakDensity = 0;
      const numbers = [0, 0, 0];
      for (let y = 0; y < height; y += 1) {
        const up = ((y + 1) % height) * width;
        const row = y * width;
        for (let x = 0; x < width; x += 1) {
          const p = row + x;
          const e = row + (x + 1) % width;
          const n = up + x;
          const d = density[p];
          let local = 0.25 * g * d * d + 0.25 * h * d * phi[p] + 0.5 * offset[p] * d;
          for (let i = 0; i < 3; i += 1) {
            const a = re[i][p], b = im[i][p];
            local += 0.5 * (vre[i][p] ** 2 + vim[i][p] ** 2 + massSquared[i] * (a * a + b * b)) +
              0.5 * inverse * ((re[i][e] - a) ** 2 + (im[i][e] - b) ** 2 + (re[i][n] - a) ** 2 + (im[i][n] - b) ** 2);
            numbers[i] += area * (a * vim[i][p] - b * vre[i][p]);
          }
          const a0 = re[0][p], b0 = im[0][p], a1 = re[1][p], b1 = im[1][p], a2 = re[2][p], b2 = im[2][p];
          local -= 2 * lambda * (a0 * (a1 * a2 - b1 * b2) - b0 * (a1 * b2 + b1 * a2));
          energy += area * local;
          mass += area * d;
          peakDensity = Math.max(peakDensity, d);
        }
      }
      return { energy, numbers, charges: [numbers[0] - numbers[2], numbers[1] - numbers[2]], mass, peakDensity };
    }
  };
}

/**
 * Adds a circular node to the fields. `profile` is { spacing, envelopes,
 * frequencies } with envelopes[i][j] = f_i at the radius (j + 1/2) spacing.
 * `stretch` e deforms the circle at fixed area into the ellipse with axes
 * (1 + e) along `angle` and 1 / (1 + e) across; `velocity` is not set here:
 * a node starts at rest.
 */
export function addNode(field, profile, { x, y, stretch = 0, angle = 0, amplitude = 1 }) {
  const { width, height, spacing } = field;
  const count = profile.envelopes[0].length;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const reach = (count - 0.5) * profile.spacing * (1 + Math.abs(stretch));
  for (let row = 0; row < height; row += 1) {
    let dy = (row + 0.5) * spacing - y;
    dy -= height * spacing * Math.round(dy / (height * spacing));
    if (Math.abs(dy) > reach) continue;
    for (let column = 0; column < width; column += 1) {
      let dx = (column + 0.5) * spacing - x;
      dx -= width * spacing * Math.round(dx / (width * spacing));
      if (Math.abs(dx) > reach) continue;
      const along = (dx * cos + dy * sin) / (1 + stretch);
      const across = (-dx * sin + dy * cos) * (1 + stretch);
      const at = Math.hypot(along, across) / profile.spacing - 0.5;
      if (at >= count - 1) continue;
      const cell = Math.max(0, Math.floor(at));
      const t = Math.max(0, at - cell);
      const p = row * width + column;
      for (let i = 0; i < 3; i += 1) {
        const value = amplitude * ((1 - t) * profile.envelopes[i][cell] + t * profile.envelopes[i][cell + 1]);
        field.re[i][p] += value;
        field.vim[i][p] += profile.frequencies[i] * value;
      }
    }
  }
  field.touch();
}
