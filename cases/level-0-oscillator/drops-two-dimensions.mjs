import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { nearestRow } from "./runner-common.mjs";
import { evaluateBranch, loadParameters, radialGridOf } from "./run-two-dimensions.mjs";
import { envelopes, measureNode } from "./solver/planar-solver.mjs";

// Writes what the Drops page of the site needs from the plane study: the
// model, the grid of the page, the node of least energy per charge, the
// frequency and radius of the circular nodes by their charge, and a few
// circular profiles that the page places as drops. All of it is recomputed
// here with the parameters of two-dimensions.json; it illustrates the evidence
// in artifacts/two-dimensions.json and adds nothing to it.
//
//   node cases/level-0-oscillator/drops-two-dimensions.mjs [output file]
//
// Sizes are charges in units of the charge of the node of least energy per
// charge. A profile holds f_i at the radii (j + 1/2) spacing.

const caseRoot = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUTPUT = path.resolve(caseRoot, "../../apps/drops/data/field.json");
const PROFILE_SIZES = [0.15, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
const TABLE_SIZES = [0.1, 8]; // range of the table of circular nodes
const TAIL = 1e-5; // a profile ends where its envelopes fall below this share of its peak
const DIGITS = 5;

const short = (value) => Number.parseFloat(value.toPrecision(DIGITS));

// Every second point of the radial grid, as the mean of the two it lies between.
function profileOf(state, grid) {
  const fine = envelopes(state.u, grid);
  const peak = Math.max(...fine.map((values) => Math.max(...values)));
  let last = 0;
  for (let j = 0; j < grid.N; j += 1) if (fine.some((values) => values[j] > TAIL * peak)) last = j;
  const count = Math.min(Math.floor(grid.N / 2), Math.ceil((last + 1) / 2) + 1);
  return {
    spacing: 2 * grid.dx,
    frequencies: state.model.frequencies.map(short),
    envelopes: fine.map((values) => Array.from({ length: count }, (unused, k) => short(0.5 * (values[2 * k] + values[2 * k + 1]))))
  };
}

async function main() {
  const output = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_OUTPUT;
  const { parameters, nodes } = await loadParameters();
  const { numerics } = parameters;
  const node = nodes.find((entry) => entry.id === parameters.dynamicsPotential);
  const setting = parameters.settings.find((entry) => !entry.control);
  const page = numerics.variants.find((variant) => variant.id === "page");
  const grid = radialGridOf(numerics);
  const { scan, optimum } = evaluateBranch(node, setting, grid, numerics);
  if (!optimum) throw new Error("The branch of the page is not available");
  const sizeOf = (multiple) => multiple / optimum.multiple;

  const nodesBySize = scan.rows
    .filter((row) => sizeOf(row.multiple) >= TABLE_SIZES[0] && sizeOf(row.multiple) <= TABLE_SIZES[1])
    .map((row) => {
      const measured = measureNode(row.u, row.model, grid);
      return {
        size: short(sizeOf(row.multiple)),
        frequency: short(row.model.frequencies[0]),
        radius: measured.radius90,
        mass: short(measured.mass),
        peakDensity: short(measured.peakDensity),
        ring: row.centreToPeak < numerics.ringRatio
      };
    });

  const profiles = PROFILE_SIZES.map((size) => {
    const target = size * optimum.multiple;
    scan.walker.restore(nearestRow(scan.rows, target));
    const failure = scan.walker.goTo(target);
    if (failure) throw new Error(`No node of size ${size}: ${failure}`);
    const state = scan.walker.snapshot();
    return { size, radius: measureNode(state.u, state.model, grid).radius90, ...profileOf(state, grid) };
  });

  const { massSquared, lambda, quarticCoefficient, repulsionStrength, rangeInverse, sourceStrength } = optimum.model;
  const data = {
    format: "onto2d-drops-field",
    formatVersion: "1",
    parameters: "cases/level-0-oscillator/two-dimensions.json",
    model: { massSquared, lambda, quarticCoefficient, repulsionStrength, rangeInverse, sourceStrength },
    grid: { spacing: numerics.gridSpacing, timeStep: numerics.timeStep, divide: page.divide },
    preferred: {
      charge: short(optimum.measured.charges[0]),
      frequency: short(optimum.model.frequencies[0]),
      radius: optimum.measured.radius90,
      mass: short(optimum.measured.mass)
    },
    nodes: nodesBySize,
    profiles
  };
  const lines = [
    "{",
    ...["format", "formatVersion", "parameters", "model", "grid", "preferred"].map((key) => `  ${JSON.stringify(key)}: ${JSON.stringify(data[key])},`),
    `  "nodes": [\n${data.nodes.map((row) => `    ${JSON.stringify(row)}`).join(",\n")}\n  ],`,
    `  "profiles": [\n${data.profiles.map((row) => `    ${JSON.stringify(row)}`).join(",\n")}\n  ]`,
    "}"
  ];
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, `${lines.join("\n")}\n`);
  console.log(`${path.relative(process.cwd(), output)}: ${data.nodes.length} nodes, ${data.profiles.length} profiles`);
}

await main();
