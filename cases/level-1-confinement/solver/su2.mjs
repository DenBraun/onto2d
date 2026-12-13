import { createEstimator, createGeometry, createRandom, creutzRatios, loopIndex, shiftedSites } from "./sampling.mjs";

// Pure SU(2) lattice gauge theory in four dimensions with the Wilson action
//
//   S = beta * sum over plaquettes of (1 - Tr U_plaquette / 2),
//
// the setting of Creutz, Phys. Rev. D 21, 2308 (1980). A link is a unit
// quaternion U = a0 + i (a1 s1 + a2 s2 + a3 s3) with the Pauli matrices s.
// One update is a heat-bath sweep followed by overrelaxation sweeps.

// out = x y; a dagger flips the sign of the vector part of its factor.
function multiply(out, xa, xo, xDagger, ya, yo, yDagger) {
  const a0 = xa[xo];
  const sx = xDagger ? -1 : 1;
  const a1 = sx * xa[xo + 1];
  const a2 = sx * xa[xo + 2];
  const a3 = sx * xa[xo + 3];
  const b0 = ya[yo];
  const sy = yDagger ? -1 : 1;
  const b1 = sy * ya[yo + 1];
  const b2 = sy * ya[yo + 2];
  const b3 = sy * ya[yo + 3];
  out[0] = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3;
  out[1] = a0 * b1 + b0 * a1 - (a2 * b3 - a3 * b2);
  out[2] = a0 * b2 + b0 * a2 - (a3 * b1 - a1 * b3);
  out[3] = a0 * b3 + b0 * a3 - (a1 * b2 - a2 * b1);
}

// A lattice of `spatial`^3 x `temporal` sites with every link at the unit
// element (a cold start) or drawn at random (`hot`).
export function createSu2Lattice({ spatial, temporal = spatial, beta, seed = 1, hot = false }) {
  const random = createRandom(seed);
  const geometry = createGeometry([spatial, spatial, spatial, temporal]);
  const { sites, up, down } = geometry;

  // links[4 * (4 * site + direction) + component]
  const links = new Float64Array(sites * 16);
  const offset = (s, mu) => 4 * (4 * s + mu);
  for (let i = 0; i < sites * 4; i += 1) {
    if (!hot) {
      links[4 * i] = 1;
      continue;
    }
    const q = [0, 0, 0, 0].map(() => random() - 0.5);
    const norm = Math.hypot(...q);
    for (let k = 0; k < 4; k += 1) links[4 * i + k] = q[k] / norm;
  }

  const p = new Float64Array(4);
  const q = new Float64Array(4);
  const staple = new Float64Array(4);
  const sample = new Float64Array(4);

  // Sum of the six products of three links that close the plaquettes of the
  // link (s, mu); returns its length and leaves the unit quaternion.
  function unitStaple(s, mu) {
    staple[0] = 0;
    staple[1] = 0;
    staple[2] = 0;
    staple[3] = 0;
    const sMu = up[mu][s];
    for (let nu = 0; nu < 4; nu += 1) {
      if (nu === mu) continue;
      // U_nu(s + mu) U_mu(s + nu)^+ U_nu(s)^+
      multiply(p, links, offset(sMu, nu), false, links, offset(up[nu][s], mu), true);
      multiply(q, p, 0, false, links, offset(s, nu), true);
      staple[0] += q[0];
      staple[1] += q[1];
      staple[2] += q[2];
      staple[3] += q[3];
      // U_nu(s + mu - nu)^+ U_mu(s - nu)^+ U_nu(s - nu)
      const sDown = down[nu][s];
      multiply(p, links, offset(down[nu][sMu], nu), true, links, offset(sDown, mu), true);
      multiply(q, p, 0, false, links, offset(sDown, nu), false);
      staple[0] += q[0];
      staple[1] += q[1];
      staple[2] += q[2];
      staple[3] += q[3];
    }
    const length = Math.hypot(staple[0], staple[1], staple[2], staple[3]);
    staple[0] /= length;
    staple[1] /= length;
    staple[2] /= length;
    staple[3] /= length;
    return length;
  }

  // Each link is drawn from its exact distribution in the field of its
  // neighbours (Creutz): with the staple A = k W, the new link is X W^+ where
  // the first component of X has the density sqrt(1 - x0^2) exp(beta k x0).
  function heatBathSweep() {
    for (let s = 0; s < sites; s += 1) {
      for (let mu = 0; mu < 4; mu += 1) {
        const bk = beta * unitStaple(s, mu);
        const floor = Math.exp(-2 * bk);
        let x0;
        for (;;) {
          x0 = 1 + Math.log(floor + (1 - floor) * random()) / bk;
          const r = random();
          if (r * r <= 1 - x0 * x0) break;
        }
        const radius = Math.sqrt(1 - x0 * x0);
        const cosine = 2 * random() - 1;
        const sine = Math.sqrt(1 - cosine * cosine);
        const angle = 2 * Math.PI * random();
        sample[0] = x0;
        sample[1] = radius * sine * Math.cos(angle);
        sample[2] = radius * sine * Math.sin(angle);
        sample[3] = radius * cosine;
        multiply(q, sample, 0, false, staple, 0, true);
        const o = offset(s, mu);
        links[o] = q[0];
        links[o + 1] = q[1];
        links[o + 2] = q[2];
        links[o + 3] = q[3];
      }
    }
  }

  // The reflection U -> W^+ U^+ W^+ keeps the action and moves the link far.
  function overrelaxationSweep() {
    for (let s = 0; s < sites; s += 1) {
      for (let mu = 0; mu < 4; mu += 1) {
        unitStaple(s, mu);
        const o = offset(s, mu);
        multiply(p, staple, 0, true, links, o, true);
        multiply(q, p, 0, false, staple, 0, true);
        const norm = Math.hypot(q[0], q[1], q[2], q[3]);
        links[o] = q[0] / norm;
        links[o + 1] = q[1] / norm;
        links[o + 2] = q[2] / norm;
        links[o + 3] = q[3] / norm;
      }
    }
  }

  function update(overrelaxations) {
    heatBathSweep();
    for (let j = 0; j < overrelaxations; j += 1) overrelaxationSweep();
  }

  // Mean Wilson loops Tr U / 2 with the sides r <= t up to `maximumSide`,
  // over all sites and orientations, at `loopIndex(maximumSide, r, t)`.
  const caches = new Map();
  function measureLoops(maximumSide) {
    if (!caches.has(maximumSide)) {
      caches.set(maximumSide, {
        shifted: shiftedSites(geometry, maximumSide),
        // lines[mu][r]: the product of r links from each site along mu.
        lines: [0, 1, 2, 3].map(() => Array.from({ length: maximumSide + 1 }, () => new Float64Array(sites * 4)))
      });
    }
    const { shifted, lines } = caches.get(maximumSide);
    for (let mu = 0; mu < 4; mu += 1) {
      const first = lines[mu][1];
      for (let s = 0; s < sites; s += 1) {
        const o = offset(s, mu);
        first[4 * s] = links[o];
        first[4 * s + 1] = links[o + 1];
        first[4 * s + 2] = links[o + 2];
        first[4 * s + 3] = links[o + 3];
      }
      for (let r = 2; r <= maximumSide; r += 1) {
        const previous = lines[mu][r - 1];
        const current = lines[mu][r];
        const displaced = shifted[mu][r - 1];
        for (let s = 0; s < sites; s += 1) {
          multiply(p, previous, 4 * s, false, links, offset(displaced[s], mu), false);
          current[4 * s] = p[0];
          current[4 * s + 1] = p[1];
          current[4 * s + 2] = p[2];
          current[4 * s + 3] = p[3];
        }
      }
    }
    const loops = new Float64Array((maximumSide + 1) ** 2);
    for (let r = 1; r <= maximumSide; r += 1) {
      for (let t = r; t <= maximumSide; t += 1) {
        let sum = 0;
        let planes = 0;
        for (let mu = 0; mu < 4; mu += 1) {
          // A square loop in the plane (nu, mu) is the one in (mu, nu).
          for (let nu = r === t ? mu + 1 : 0; nu < 4; nu += 1) {
            if (nu === mu) continue;
            const a = lines[mu][r];
            const b = lines[nu][t];
            const alongMu = shifted[mu][r];
            const alongNu = shifted[nu][t];
            for (let s = 0; s < sites; s += 1) {
              // The loop is A(s) B(s + r mu) (B(s) A(s + t nu))^+.
              multiply(p, a, 4 * s, false, b, 4 * alongMu[s], false);
              multiply(q, b, 4 * s, false, a, 4 * alongNu[s], false);
              sum += p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3];
            }
            planes += 1;
          }
        }
        loops[loopIndex(maximumSide, r, t)] = sum / sites / planes;
      }
    }
    return loops;
  }

  // Mean over space of the trace of the product of the links along time.
  function polyakov() {
    const volume = sites / temporal;
    const product = new Float64Array(4);
    let total = 0;
    for (let x = 0; x < volume; x += 1) {
      let s = x;
      product[0] = 1;
      product[1] = 0;
      product[2] = 0;
      product[3] = 0;
      for (let t = 0; t < temporal; t += 1) {
        multiply(p, product, 0, false, links, offset(s, 3), false);
        product[0] = p[0];
        product[1] = p[1];
        product[2] = p[2];
        product[3] = p[3];
        s = up[3][s];
      }
      total += product[0];
    }
    return total / volume;
  }

  return { sites, update, measureLoops, plaquette: () => measureLoops(1)[loopIndex(1, 1, 1)], polyakov };
}

// One run: `thermalization` updates, then `measurements` updates with a
// measurement after each. With `maximumSide` it returns the mean plaquette
// and the Creutz ratios; with `polyakov` the mean modulus of the Polyakov
// loop. Every estimate carries its jackknife error.
export function sampleSu2({ spatial, temporal = spatial, beta, seed, thermalization, measurements, overrelaxations, binSize, maximumSide = 0, polyakov = false }) {
  const lattice = createSu2Lattice({ spatial, temporal, beta, seed });
  for (let i = 0; i < thermalization; i += 1) lattice.update(overrelaxations);
  const loops = [];
  const moduli = [];
  for (let i = 0; i < measurements; i += 1) {
    lattice.update(overrelaxations);
    if (maximumSide > 0) loops.push(lattice.measureLoops(maximumSide));
    if (polyakov) moduli.push(Float64Array.of(Math.abs(lattice.polyakov())));
  }
  const result = {};
  if (maximumSide > 0) {
    const estimate = createEstimator(loops, binSize);
    result.plaquette = estimate((w) => w[loopIndex(maximumSide, 1, 1)]);
    if (maximumSide > 1) result.creutz = creutzRatios(estimate, maximumSide);
  }
  if (polyakov) result.polyakov = createEstimator(moduli, binSize)((mean) => mean[0]);
  return result;
}
