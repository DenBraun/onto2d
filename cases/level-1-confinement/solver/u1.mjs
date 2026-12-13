import { createEstimator, createGeometry, createRandom, creutzRatios, loopIndex, shiftedSites } from "./sampling.mjs";

// Compact U(1) lattice gauge theory in four dimensions with the Wilson action
//
//   S = beta * sum over plaquettes of (1 - cos(theta_plaquette)).
//
// The control of the SU(2) solver: a gauge field whose quanta do not couple
// to each other. A link is an angle. One sweep makes `hits` Metropolis
// proposals for every link and then reflects it about its staple.

const HITS = 4;

export function createU1Lattice({ size, beta, seed = 1 }) {
  const random = createRandom(seed);
  const geometry = createGeometry([size, size, size, size]);
  const { sites, up, down } = geometry;
  const theta = new Float64Array(sites * 4);
  let step = 1;

  // The plaquettes of the link (s, mu) are cos(theta + phi_j); the staple is
  // the sum of exp(i phi_j).
  let stapleReal = 0;
  let stapleImaginary = 0;
  function computeStaple(s, mu) {
    stapleReal = 0;
    stapleImaginary = 0;
    const sMu = up[mu][s];
    for (let nu = 0; nu < 4; nu += 1) {
      if (nu === mu) continue;
      const upper = theta[4 * sMu + nu] - theta[4 * up[nu][s] + mu] - theta[4 * s + nu];
      const sDown = down[nu][s];
      const lower = -theta[4 * down[nu][sMu] + nu] - theta[4 * sDown + mu] + theta[4 * sDown + nu];
      stapleReal += Math.cos(upper) + Math.cos(lower);
      stapleImaginary += Math.sin(upper) + Math.sin(lower);
    }
  }

  // Returns the accepted share of the proposals.
  function sweep() {
    let accepted = 0;
    for (let s = 0; s < sites; s += 1) {
      for (let mu = 0; mu < 4; mu += 1) {
        computeStaple(s, mu);
        const i = 4 * s + mu;
        let current = theta[i];
        let energy = stapleReal * Math.cos(current) - stapleImaginary * Math.sin(current);
        for (let hit = 0; hit < HITS; hit += 1) {
          const trial = current + step * (2 * random() - 1);
          const trialEnergy = stapleReal * Math.cos(trial) - stapleImaginary * Math.sin(trial);
          if (trialEnergy >= energy || random() < Math.exp(beta * (trialEnergy - energy))) {
            current = trial;
            energy = trialEnergy;
            accepted += 1;
          }
        }
        // The reflection about the phase of the staple keeps the action.
        theta[i] = -current - 2 * Math.atan2(stapleImaginary, stapleReal);
      }
    }
    return accepted / (sites * 4 * HITS);
  }

  // A sweep that also moves the size of the proposals towards an acceptance
  // of one half. Used before the measurements only.
  function thermalize() {
    const rate = sweep();
    step = Math.min(Math.PI, Math.max(0.05, step * (rate > 0.5 ? 1.05 : 0.95)));
  }

  // Mean Wilson loops cos(theta_loop) with the sides r <= t up to
  // `maximumSide`, over all sites and orientations.
  const caches = new Map();
  function measureLoops(maximumSide) {
    if (!caches.has(maximumSide)) {
      caches.set(maximumSide, {
        shifted: shiftedSites(geometry, maximumSide),
        // lines[mu][r]: the sum of r link angles from each site along mu.
        lines: [0, 1, 2, 3].map(() => Array.from({ length: maximumSide + 1 }, () => new Float64Array(sites)))
      });
    }
    const { shifted, lines } = caches.get(maximumSide);
    for (let mu = 0; mu < 4; mu += 1) {
      for (let s = 0; s < sites; s += 1) lines[mu][1][s] = theta[4 * s + mu];
      for (let r = 2; r <= maximumSide; r += 1) {
        const displaced = shifted[mu][r - 1];
        for (let s = 0; s < sites; s += 1) lines[mu][r][s] = lines[mu][r - 1][s] + theta[4 * displaced[s] + mu];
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
            for (let s = 0; s < sites; s += 1) sum += Math.cos(a[s] + b[alongMu[s]] - a[alongNu[s]] - b[s]);
            planes += 1;
          }
        }
        loops[loopIndex(maximumSide, r, t)] = sum / sites / planes;
      }
    }
    return loops;
  }

  return { sites, sweep, thermalize, measureLoops, plaquette: () => measureLoops(1)[loopIndex(1, 1, 1)] };
}

// One run from a cold start: `thermalization` sweeps, then `measurements`
// measurements with `sweepsPerMeasurement` sweeps before each. Returns the
// mean plaquette and the Creutz ratios with their jackknife errors.
export function sampleU1({ size, beta, seed, thermalization, measurements, sweepsPerMeasurement, binSize, maximumSide }) {
  const lattice = createU1Lattice({ size, beta, seed });
  for (let i = 0; i < thermalization; i += 1) lattice.thermalize();
  const loops = [];
  for (let i = 0; i < measurements; i += 1) {
    for (let j = 0; j < sweepsPerMeasurement; j += 1) lattice.sweep();
    loops.push(lattice.measureLoops(maximumSide));
  }
  const estimate = createEstimator(loops, binSize);
  return { plaquette: estimate((w) => w[loopIndex(maximumSide, 1, 1)]), creutz: creutzRatios(estimate, maximumSide) };
}
