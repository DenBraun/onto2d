import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { formatEvidence } from "./runner-common.mjs";
import {
  axialGridFor,
  axialShape,
  evolve,
  fragmentsOf,
  loadParameters,
  pairOf,
  placeNodes,
  statesOf
} from "./run-three-dimensions.mjs";
import { axialLumps, axialZ, createAxialEvolver } from "./solver/axial-evolver.mjs";

// Records the scenes that the Level-0 page of the site plays: the density of
// the fields in a plane through the symmetry axis, frame by frame. The scenes
// are recomputed here with the parameters of three-dimensions.json. They
// illustrate the evidence in artifacts/three-dimensions.json and add nothing
// to it. Each scene names the number of lumps that its caption describes at
// the end, and the recording fails when the run ends with another number.
//
//   node cases/level-0-oscillator/animate-three-dimensions.mjs [output directory]
//
// Output: index.json (one record per scene) and one <id>.frames file per
// scene, a gzip stream of frames x rows x columns bytes. A byte is the density
// in units of maximum / 255; row 0 lies on the axis.

const caseRoot = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUTPUT = path.resolve(caseRoot, "../../apps/level-zero-validation/scenes");
const FRAME_INTERVAL = 1; // time units between frames
const BLOCK = 2; // grid cells per stored pixel, in each direction
const MARGIN = 6; // length kept around the density along the axis
const WALL_FRACTION = 0.75; // a scene ends before a lump comes this close to a wall

function scenesOf(nodes, parameters) {
  const { numerics } = parameters;
  const setting = (id) => parameters.settings.find((entry) => entry.id === id);
  const node = (id) => nodes.find((entry) => entry.id === id);
  const above = numerics.fissionOnsetFactors.at(-1);
  const coulomb = statesOf(node("inspected-stable-branch"), setting("coulomb-weak"), parameters);
  const ranged = statesOf(node("inspected-stable-branch"), setting("range-10"), parameters, above);
  const other = statesOf(node("equal-effective-mass"), setting("coulomb-weak"), parameters, above);
  if (!coulomb?.control || !ranged?.lump || !other?.lump) throw new Error("The states of the scenes are not available");
  const [contact, near] = numerics.pairSeparationFactors;
  const times = (states) => (states.lump.multiple / states.optimum.multiple).toFixed(1);
  const stretched = (states) => [{ ...states.lump, stretch: numerics.fissionStretch }];
  return [
    {
      id: "merge",
      tab: "Merge",
      title: "Without a repulsion, two nodes merge",
      caption: `Two equal nodes in one shared field, at rest, ${near} node radii apart. Their overlapping tails attract. They merge into one larger node, which keeps ringing.`,
      radialGrid: coulomb.grid, state: coulomb.control, entries: pairOf(coulomb.control, near), duration: 320, halfLength: 64, lumps: 1
    },
    {
      id: "part",
      tab: "Part",
      title: "With a repulsion, two nodes part",
      caption: `The same release with a repulsion of Coulomb type between densities. Each node carries the charge of least energy per charge. They move apart and keep their size.`,
      radialGrid: coulomb.grid, state: coulomb.optimum, entries: pairOf(coulomb.optimum, near), duration: 420, halfLength: 128, lumps: 2
    },
    {
      id: "fuse",
      tab: "Fuse",
      title: "Released in contact, they fuse",
      caption: `The same two nodes, ${contact} node radii apart, so that they touch. On contact the fields rearrange into one heavier node, which swings between long and flat.`,
      radialGrid: coulomb.grid, state: coulomb.optimum, entries: pairOf(coulomb.optimum, contact), duration: 400, halfLength: 64, lumps: 1
    },
    {
      id: "split",
      tab: "Split",
      title: "A node that is too large divides",
      caption: `One spherical node with ${times(ranged)} times the preferred charge under a repulsion of finite range, stretched by ${100 * numerics.fissionStretch} %. Its centre is less dense than the shell around it. Above the charge where a sphere loses its shape, it lengthens, forms a neck and divides.`,
      radialGrid: ranged.grid, state: ranged.lump, entries: stretched(ranged), duration: 520, halfLength: 64, lumps: 2
    },
    {
      id: "three",
      tab: "Split in three",
      title: "A larger node leaves a third piece",
      caption: `Another declared potential under a repulsion of Coulomb type: a spherical node with ${times(other)} times the preferred charge, stretched by ${100 * numerics.fissionStretch} %. The neck does not close in one point, and a small node stays between the two halves.`,
      radialGrid: other.grid, state: other.lump, entries: stretched(other), duration: 640, halfLength: 128, lumps: 3
    }
  ];
}

function record(scene, parameters, log) {
  const { numerics, thresholds } = parameters;
  const radius90 = scene.state.measured.radius90;
  const grid = axialGridFor(numerics, radius90, scene.halfLength);
  const evolver = createAxialEvolver(scene.state.model, grid, placeNodes(grid, scene.radialGrid, scene.entries));
  const rows = Math.min(Math.floor(grid.Nr / BLOCK), Math.round((1.5 * radius90 + 8) / (BLOCK * grid.dr)));
  const columns = Math.floor(grid.Nz / BLOCK);
  const frames = [];
  const spread = [];
  const capture = (observed) => {
    const density = evolver.density();
    const frame = new Float32Array(rows * columns);
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        let sum = 0;
        for (let a = 0; a < BLOCK; a += 1) {
          for (let b = 0; b < BLOCK; b += 1) sum += density[(BLOCK * column + b) * grid.Nr + BLOCK * row + a];
        }
        frame[row * columns + column] = sum / (BLOCK * BLOCK);
      }
    }
    frames.push(frame);
    // Root-mean-square distance of the density from its centre, along the axis.
    spread.push(Number(axialShape(observed, grid).length.toFixed(3)));
  };
  let last = evolver.observe();
  capture(last);
  evolve(evolver, numerics, scene.duration, (time, observed) => {
    last = observed;
    capture(observed);
    const lumps = axialLumps(observed, grid, numerics.lumpFraction);
    return lumps.some((lump) => Math.abs(lump.centre) > WALL_FRACTION * grid.halfLength);
  }, FRAME_INTERVAL);
  // Lumps that hold a share of the charge, as the study counts them.
  const lumpsAtEnd = fragmentsOf(last, grid, numerics, thresholds, scene.state.measured.charges[0]).charges.length;
  if (lumpsAtEnd !== scene.lumps) throw new Error(`${scene.id}: the scene ends with ${lumpsAtEnd} lumps, not with ${scene.lumps}`);
  let maximum = 0;
  for (const frame of frames) for (const value of frame) maximum = Math.max(maximum, value);
  // Keep the stretch of the axis that the density reaches in any frame.
  let reach = 0;
  for (const frame of frames) {
    for (let p = 0; p < frame.length; p += 1) {
      if (frame[p] > 0.01 * maximum) reach = Math.max(reach, Math.abs(p % columns + 0.5 - 0.5 * columns));
    }
  }
  const first = Math.max(0, Math.floor(0.5 * columns - reach - MARGIN / (BLOCK * grid.dz)));
  const kept = columns - 2 * first;
  maximum *= 1.02;
  const bytes = new Uint8Array(frames.length * rows * kept);
  frames.forEach((frame, index) => {
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < kept; column += 1) {
        bytes[(index * rows + row) * kept + column] = Math.round(255 * frame[row * columns + first + column] / maximum);
      }
    }
  });
  const packed = gzipSync(bytes, { level: 9 });
  log(`${scene.id}: ${frames.length} frames of ${kept} x ${rows}, ${(packed.length / 1024).toFixed(0)} kB`);
  return {
    packed,
    entry: {
      id: scene.id,
      tab: scene.tab,
      title: scene.title,
      caption: scene.caption,
      file: `${scene.id}.frames`,
      frames: frames.length,
      rows,
      columns: kept,
      // Length of one pixel, position of the centre of the first column, the
      // density of byte 255, and the time between frames.
      spacing: BLOCK * grid.dz,
      origin: Number((0.5 * (axialZ(grid, BLOCK * first) + axialZ(grid, BLOCK * first + BLOCK - 1))).toFixed(4)),
      maximum: Number(maximum.toPrecision(4)),
      frameInterval: FRAME_INTERVAL,
      spread
    }
  };
}

async function main() {
  const output = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_OUTPUT;
  const log = (message) => process.stderr.write(`${message}\n`);
  const { parameters, nodes } = await loadParameters();
  await mkdir(output, { recursive: true });
  const scenes = [];
  for (const scene of scenesOf(nodes, parameters)) {
    const { packed, entry } = record(scene, parameters, log);
    await writeFile(path.join(output, entry.file), packed);
    scenes.push(entry);
  }
  const index = {
    format: "onto2d-level-zero-scenes",
    formatVersion: "1",
    parameters: "cases/level-0-oscillator/three-dimensions.json",
    scenes
  };
  await writeFile(path.join(output, "index.json"), `${formatEvidence(index)}\n`);
  process.stdout.write(`${output}\n`);
}

await main();
