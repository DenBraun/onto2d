// Finds the drops in a density on a periodic grid: connected lumps of
// cells above a threshold, with their size, place and shape. No DOM access.

/**
 * @param {number} width cells along x
 * @param {number} height cells along y
 * @param {number} spacing length of a cell
 * @param {ArrayLike<number>} density
 * @param {number} threshold a cell belongs to a lump when its density is above it
 * @param {ArrayLike<number>[]} [extras] further quantities per cell, summed over each lump
 * @returns {{cells: number, mass: number, sums: number[], x: number, y: number, peak: number, major: number, minor: number, angle: number}[]}
 *   lumps, heaviest first: mass = integral of the density, (x, y) its centre,
 *   major and minor the root-mean-square half axes, angle of the major axis
 */
export function findLumps(width, height, spacing, density, threshold, extras = []) {
  const cells = width * height;
  const seen = new Uint8Array(cells);
  const stack = new Int32Array(cells * 3);
  const area = spacing * spacing;
  const lumps = [];
  for (let start = 0; start < cells; start += 1) {
    if (seen[start] || !(density[start] > threshold)) continue;
    // Cells are visited with their offset from the first one, so a lump that
    // crosses the edge of the grid keeps one centre.
    let top = 0;
    stack[top++] = start; stack[top++] = 0; stack[top++] = 0;
    seen[start] = 1;
    let count = 0, mass = 0, peak = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    const sums = extras.map(() => 0);
    while (top > 0) {
      const dy = stack[--top], dx = stack[--top], p = stack[--top];
      const value = density[p];
      count += 1;
      mass += value;
      peak = Math.max(peak, value);
      sx += value * dx; sy += value * dy;
      sxx += value * dx * dx; syy += value * dy * dy; sxy += value * dx * dy;
      for (let k = 0; k < extras.length; k += 1) sums[k] += extras[k][p];
      const x = p % width, y = (p - x) / width;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = ((y + oy + height) % height) * width + (x + ox + width) % width;
        if (seen[q] || !(density[q] > threshold)) continue;
        seen[q] = 1;
        stack[top++] = q; stack[top++] = dx + ox; stack[top++] = dy + oy;
      }
    }
    const mx = sx / mass, my = sy / mass;
    const vxx = Math.max(0, sxx / mass - mx * mx), vyy = Math.max(0, syy / mass - my * my), vxy = sxy / mass - mx * my;
    const mean = 0.5 * (vxx + vyy), spread = Math.hypot(0.5 * (vxx - vyy), vxy);
    const x0 = start % width, y0 = (start - x0) / width;
    const wrap = (value, length) => ((value % length) + length) % length;
    lumps.push({
      cells: count,
      mass: mass * area,
      sums: sums.map((value) => value * area),
      x: wrap((x0 + 0.5 + mx) * spacing, width * spacing),
      y: wrap((y0 + 0.5 + my) * spacing, height * spacing),
      peak,
      major: Math.sqrt(mean + spread) * spacing,
      minor: Math.sqrt(Math.max(0, mean - spread)) * spacing,
      angle: 0.5 * Math.atan2(2 * vxy, vxx - vyy)
    });
  }
  return lumps.sort((a, b) => b.mass - a.mass);
}

/**
 * Follows the drops of a field through time. Every reading takes the block
 * means that the field reads back: `numbers` holds (density, N_1, N_2, N_3)
 * and `fields` the density of each field, four numbers per block.
 *
 * A drop keeps its id from reading to reading. Its charge is counted with
 * its tail: every block above `tail` goes to the nearest drop. Places are
 * measured from the middle of the grid.
 *
 * @param {object} options
 * @param {number} options.width blocks along x
 * @param {number} options.height blocks along y
 * @param {number} options.spacing length of a block
 * @param {number} options.unitCharge the charge that counts as size 1
 * @param {number} [options.threshold] density above which a block is the body of a drop
 * @param {number} [options.tail] density above which a block is counted to a drop
 */
export function createDropTracker({ width, height, spacing, unitCharge, threshold = 0.2, tail = 0.004 }) {
  const cells = width * height;
  const density = new Float32Array(cells);
  const extras = Array.from({ length: 6 }, () => new Float32Array(cells));
  const area = spacing * spacing;
  let drops = [];
  let nextId = 1;
  let lastTime = null;

  function measure() {
    const lumps = findLumps(width, height, spacing, density, threshold, extras);
    const charges = lumps.map(() => 0);
    const reach = lumps.map((lump) => 2 * Math.sqrt(lump.major * Math.max(lump.minor, 0.5 * spacing)));
    for (let p = 0; p < cells && lumps.length > 0; p += 1) {
      if (!(density[p] > tail)) continue;
      const x = (p % width + 0.5) * spacing, y = (Math.floor(p / width) + 0.5) * spacing;
      let best = -1, least = Infinity;
      for (let k = 0; k < lumps.length; k += 1) {
        const away = Math.hypot(x - lumps[k].x, y - lumps[k].y) - reach[k];
        if (away < least && away < reach[k] + 8) {
          least = away;
          best = k;
        }
      }
      if (best >= 0) charges[best] += 0.5 * area * (extras[0][p] + extras[1][p] - 2 * extras[2][p]);
    }
    return lumps.map((lump, k) => {
      const [n1, n2, , d1, d2] = lump.sums;
      return {
        id: 0,
        x: lump.x - 0.5 * width * spacing,
        y: lump.y - 0.5 * height * spacing,
        charge: charges[k],
        size: charges[k] / unitCharge,
        radius: reach[k],
        elongation: lump.major / Math.max(lump.minor, 0.5 * spacing) - 1,
        angle: lump.angle,
        frequency: 0.5 * (n1 / Math.max(d1, 1e-9) + n2 / Math.max(d2, 1e-9)),
        peak: lump.peak,
        vx: 0,
        vy: 0,
        born: 0
      };
    });
  }

  return {
    /** Forgets every drop, as after the fields were emptied. */
    reset() {
      drops = [];
      lastTime = null;
    },

    /**
     * @returns {{drops: object[], events: {type: "appear"|"split"|"merge"|"vanish", drop: object, other?: object}[]}}
     *   the drops of this reading, and what happened since the last one: a
     *   drop appeared, split off `other`, merged into `other`, or vanished
     */
    update(numbers, fields, time) {
      for (let p = 0; p < cells; p += 1) {
        density[p] = numbers[4 * p];
        for (let k = 0; k < 3; k += 1) {
          extras[k][p] = numbers[4 * p + 1 + k];
          extras[3 + k][p] = fields[4 * p + k];
        }
      }
      const found = measure();
      const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius + 4;
      const pairs = [];
      drops.forEach((old, i) => found.forEach((now, j) => {
        if (near(old, now)) pairs.push([Math.hypot(old.x - now.x, old.y - now.y), i, j]);
      }));
      pairs.sort((a, b) => a[0] - b[0]);
      const heir = new Map(); // old drop -> the found drop that keeps its id
      const elapsed = lastTime === null ? 0 : time - lastTime;
      for (const [, i, j] of pairs) {
        if (heir.has(i) || found[j].id) continue;
        const old = drops[i], now = found[j];
        heir.set(i, now);
        now.id = old.id;
        now.born = old.born;
        if (elapsed > 0) {
          now.vx = (now.x - old.x) / elapsed;
          now.vy = (now.y - old.y) / elapsed;
        }
      }
      const events = [];
      for (const now of found) {
        if (now.id) continue;
        now.id = nextId;
        nextId += 1;
        now.born = time;
        const parent = pairs.find(([, i, j]) => found[j] === now && heir.has(i));
        if (parent) events.push({ type: "split", drop: now, other: heir.get(parent[1]) });
        else events.push({ type: "appear", drop: now });
      }
      drops.forEach((old, i) => {
        if (heir.has(i)) return;
        const into = pairs.find(([, k]) => k === i);
        if (into) events.push({ type: "merge", drop: old, other: found[into[2]] });
        else events.push({ type: "vanish", drop: old });
      });
      drops = found;
      lastTime = time;
      return { drops, events };
    }
  };
}
