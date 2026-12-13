import { execFile } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { formatEvidence, rounded } from "../level-0-oscillator/runner-common.mjs";
import { createChain } from "./solver/schwinger.mjs";
import { sampleSu2 } from "./solver/su2.mjs";
import { sampleU1 } from "./solver/u1.mjs";

// Confinement on the lattice. One run evaluates every declared row and writes
// a compact table of results; `--verify` recomputes it and compares within
// the declared tolerances. The rows are evaluated in parallel processes.

const caseRoot = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = fileURLToPath(import.meta.url);
const PARAMETERS_PATH = path.join(caseRoot, "confinement.json");
const EVIDENCE_PATH = path.join(caseRoot, "artifacts", "confinement.json");

export async function loadParameters() {
  return JSON.parse(await readFile(PARAMETERS_PATH, "utf8"));
}

// ---------------------------------------------------------------------------
// Estimates.

// A Monte Carlo estimate as the table keeps it. It is null when it cannot be
// formed (the logarithm of a loop ratio that the noise made negative) or
// when its error exceeds `noiseAbove`.
function estimateOf({ value, error }, noiseAbove = Infinity) {
  if (!Number.isFinite(value) || !Number.isFinite(error) || error > noiseAbove) return null;
  return { value: Number(value.toFixed(6)), error: Number(error.toPrecision(2)) };
}

const estimatesOf = (entries, noiseAbove) => Object.fromEntries(
  Object.entries(entries).map(([key, entry]) => [key, estimateOf(entry, noiseAbove)])
);

// The quotient of two independent estimates.
function quotient(a, b) {
  const value = a.value / b.value;
  return estimateOf({ value, error: Math.abs(value) * Math.hypot(a.error / a.value, b.error / b.value) });
}

// ---------------------------------------------------------------------------
// The declared rows.

// Every row of the study in the declared order: the list of the table it
// belongs to, a relative cost for the order of evaluation, and its evaluation.
export function declaredRows(parameters) {
  const { su2, u1, schwinger } = parameters;
  const { noiseAbove } = parameters.creutz;
  const rows = [];
  const zero = su2.zeroTemperature;
  for (const { beta, maximumSide } of zero.rows) {
    rows.push({
      id: `su2-zero-${beta}`,
      list: "su2Zero",
      cost: zero.size ** 4 * (zero.thermalization + zero.measurements * (1 + 0.02 * maximumSide ** 2)),
      evaluate: () => {
        const sampled = sampleSu2({ ...zero, spatial: zero.size, beta, maximumSide, overrelaxations: su2.overrelaxations });
        return {
          beta,
          plaquette: estimateOf(sampled.plaquette),
          ...(sampled.creutz ? { creutz: estimatesOf(sampled.creutz, noiseAbove) } : {})
        };
      }
    });
  }
  const hot = su2.finiteTemperature;
  for (const volume of hot.volumes) {
    for (const beta of hot.betas) {
      rows.push({
        id: `su2-hot-${volume.spatial}-${beta}`,
        list: "su2Polyakov",
        cost: volume.spatial ** 3 * hot.temporal * (volume.thermalization + volume.measurements),
        evaluate: () => {
          const sampled = sampleSu2({ ...volume, temporal: hot.temporal, beta, polyakov: true, overrelaxations: su2.overrelaxations });
          return { beta, spatial: volume.spatial, polyakov: estimateOf(sampled.polyakov) };
        }
      });
    }
  }
  for (const beta of u1.betas) {
    rows.push({
      id: `u1-${beta}`,
      list: "u1",
      cost: 0.3 * u1.size ** 4 * (u1.thermalization + u1.measurements * (u1.sweepsPerMeasurement + 1)),
      evaluate: () => {
        const sampled = sampleU1({ ...u1, beta });
        return { beta, plaquette: estimateOf(sampled.plaquette), creutz: estimatesOf(sampled.creutz, noiseAbove) };
      }
    });
  }
  for (const massOverG of schwinger.static.massesOverG) {
    rows.push({
      id: `schwinger-static-${massOverG}`,
      list: "schwingerStatic",
      cost: 2e7,
      evaluate: () => staticPotential({ sites: schwinger.static.sites, x: schwinger.x, massOverG })
    });
  }
  rows.push({
    id: "schwinger-quench",
    list: "schwingerQuench",
    cost: 1e7,
    evaluate: () => quench({ x: schwinger.x, ...schwinger.quench })
  });
  return rows;
}

// The least energy of the chain with charges +1 and -1 at each separation,
// above the vacuum, and the field between them. The field of the string is
// the field on the middle link minus its value in the vacuum.
export function staticPotential({ sites, x, massOverG }) {
  const chain = createChain({ sites, x, massOverG });
  const middle = sites / 2 - 1;
  const none = chain.externalPair(0);
  const vacuum = chain.groundState(none);
  const vacuumField = chain.field(none, vacuum.state)[middle];
  const potential = [];
  for (let separation = 2; separation <= sites - 4; separation += 2) {
    const external = chain.externalPair(separation);
    const state = chain.groundState(external);
    potential.push({
      distanceG: rounded(separation / Math.sqrt(x)),
      energyG: rounded(state.energyG - vacuum.energyG),
      stringOnlyG: rounded(separation * chain.toG),
      stringField: rounded(chain.field(external, state.state)[middle] - vacuumField)
    });
  }
  return { massOverG, vacuumField: rounded(vacuumField), potential };
}

// The vacuum with the two charges put in at once, followed in time.
export function quench({ sites, x, massOverG, separationSites, durationG, everyG, step }) {
  const chain = createChain({ sites, x, massOverG });
  const middle = sites / 2 - 1;
  const none = chain.externalPair(0);
  const vacuum = chain.groundState(none);
  const vacuumField = chain.field(none, vacuum.state)[middle];
  const external = chain.externalPair(separationSites);
  const field = [];
  let first = null;
  let last = null;
  chain.evolve(external, vacuum.state, { durationG, everyG, step }, (timeG, re, im) => {
    let norm = 0;
    for (let i = 0; i < chain.dimension; i += 1) norm += re[i] * re[i] + im[i] * im[i];
    last = { norm, energy: chain.energy(external, re, im) };
    first ??= last;
    field.push([rounded(timeG), rounded(chain.field(external, re, im)[middle] - vacuumField)]);
  });
  return {
    massOverG,
    distanceG: rounded(separationSites / Math.sqrt(x)),
    normDrift: rounded(Math.abs(last.norm - first.norm)),
    energyDrift: rounded(Math.abs(last.energy - first.energy) / Math.abs(first.energy)),
    field
  };
}

// ---------------------------------------------------------------------------
// Comparison with the published values and the summary.

const byBeta = (rows, beta) => rows.find((row) => row.beta === beta);

// The couplings whose quotient passes `first` and those whose quotient passes
// `second`; the published point agrees when it lies between the last of the
// former and the first of the latter and no coupling is on the wrong side.
function bracket(quotients, published, first, second) {
  const firstKind = quotients.filter(({ ratio }) => ratio !== null && first(ratio.value)).map(({ beta }) => beta);
  const secondKind = quotients.filter(({ ratio }) => ratio !== null && second(ratio.value)).map(({ beta }) => beta);
  const below = Math.max(...firstKind);
  const above = Math.min(...secondKind);
  return {
    below: firstKind.length > 0 ? below : null,
    above: secondKind.length > 0 ? above : null,
    agrees: firstKind.length > 0 && secondKind.length > 0 && below < published && published < above
  };
}

export function compare(evidence, parameters) {
  const { published, su2 } = parameters;
  const comparisons = [];
  for (const entry of published.plaquette.values) {
    const computed = byBeta(evidence.su2Zero, entry.beta).plaquette;
    comparisons.push({
      id: `su2-plaquette-${entry.beta}`,
      computed,
      published: entry.value,
      agrees: Math.abs(computed.value - entry.value) <= published.plaquette.absoluteTolerance
    });
  }
  for (const entry of published.stringTension.values) {
    const { creutz } = byBeta(evidence.su2Zero, entry.beta);
    const computed = creutz[entry.comparedLoop];
    const tension = rounded(entry.aSqrtSigma ** 2);
    comparisons.push({
      id: `su2-string-tension-${entry.beta}`,
      loop: entry.comparedLoop,
      computed,
      published: tension,
      fallsWithLoop: computed !== null && creutz["2,2"].value > creutz["3,3"].value && creutz["3,3"].value > computed.value,
      agrees: computed !== null && computed.value >= tension && computed.value <= tension * (1 + published.stringTension.largestExcess)
    });
  }
  {
    const [small, large] = su2.finiteTemperature.volumes.map(({ spatial }) => spatial);
    const at = (spatial, beta) => evidence.su2Polyakov.find((row) => row.spatial === spatial && row.beta === beta).polyakov;
    const ratios = su2.finiteTemperature.betas.map((beta) => ({ beta, ratio: quotient(at(large, beta), at(small, beta)) }));
    const { below, above, agrees } = bracket(ratios, published.deconfinement.betaCritical,
      (ratio) => ratio <= published.deconfinement.fallsBelow, (ratio) => ratio >= published.deconfinement.constantAbove);
    comparisons.push({
      id: "su2-deconfinement",
      ratios,
      noiseRatio: rounded((small / large) ** 1.5),
      fallsUpTo: below,
      constantFrom: above,
      published: published.deconfinement.betaCritical,
      agrees
    });
  }
  {
    const ratios = evidence.u1.map(({ beta, creutz }) => ({ beta, ratio: quotient(creutz["2,3"], creutz["2,2"]) }));
    const { below, above, agrees } = bracket(ratios, published.u1Transition.betaTransition,
      (ratio) => ratio >= published.u1Transition.constantAbove, (ratio) => ratio <= published.u1Transition.fallsBelow);
    comparisons.push({
      id: "u1-transition",
      ratios,
      constantUpTo: below,
      fallsFrom: above,
      published: published.u1Transition.betaTransition,
      agrees
    });
  }
  return comparisons;
}

export function summarize(evidence, parameters) {
  const { brokenBelow } = parameters.schwinger;
  const [{ field }] = evidence.schwingerQuench;
  // The first time the field of the string stops falling, and its largest
  // value after that.
  const turn = field.findIndex(([, value], index) => index > 0 && index + 1 < field.length && value < field[index + 1][1]);
  const later = turn < 0 ? [] : field.slice(turn + 1);
  return {
    comparisons: evidence.comparisons.length,
    agree: evidence.comparisons.filter((entry) => entry.agrees).length,
    disagree: evidence.comparisons.filter((entry) => !entry.agrees).map((entry) => entry.id),
    // Without matter the energy of the pair is the energy of the string at
    // every distance; with matter the field of the string falls below
    // `brokenBelow` between these two distances.
    stringBreaks: evidence.schwingerStatic.map(({ massOverG, potential }) => {
      const broken = potential.findIndex((row) => row.stringField < brokenBelow);
      return {
        massOverG,
        betweenG: broken > 0 ? [potential[broken - 1].distanceG, potential[broken].distanceG] : null,
        largestEnergyG: Math.max(...potential.map((row) => row.energyG)),
        largestStringOnlyG: Math.max(...potential.map((row) => row.stringOnlyG))
      };
    }),
    quench: {
      brokenFromG: field.find(([, value]) => value < brokenBelow)?.[0] ?? null,
      firstMinimum: turn < 0 ? null : field[turn],
      laterMaximum: later.length > 0 ? later.reduce((a, b) => (b[1] > a[1] ? b : a)) : null,
      last: field.at(-1)
    }
  };
}

// ---------------------------------------------------------------------------
// Verification.

const isEstimate = (value) => value !== null && typeof value === "object" && !Array.isArray(value) &&
  Object.keys(value).length === 2 && "value" in value && "error" in value;

// Differences between a recomputed table and the stored one under the
// declared tolerances.
export function differences(actual, expected, verification, at = "evidence") {
  if (isEstimate(actual) || isEstimate(expected)) {
    if (actual === null || expected === null) return [];
    if (!isEstimate(actual) || !isEstimate(expected)) return [`${at}: an estimate on one side only`];
    const allowed = verification.standardErrors * Math.hypot(actual.error, expected.error) + verification.absoluteFloor;
    const found = [];
    if (Math.abs(actual.value - expected.value) > allowed) found.push(`${at}: ${actual.value} != ${expected.value} within ${allowed}`);
    if (Math.max(actual.error, expected.error) > verification.errorFactor * Math.min(actual.error, expected.error)) {
      found.push(`${at}: error ${actual.error} against ${expected.error}`);
    }
    return found;
  }
  if (typeof actual === "number" && typeof expected === "number") {
    const scale = Math.max(1, Math.abs(actual), Math.abs(expected));
    return Math.abs(actual - expected) <= verification.deterministic * scale ? [] : [`${at}: ${actual} != ${expected}`];
  }
  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return [`${at}: length ${actual.length} != ${expected.length}`];
    return actual.flatMap((entry, index) => differences(entry, expected[index], verification, `${at}[${index}]`));
  }
  if (actual && expected && typeof actual === "object" && typeof expected === "object" &&
      !Array.isArray(actual) && !Array.isArray(expected)) {
    const keys = [...new Set([...Object.keys(actual), ...Object.keys(expected)])];
    return keys.flatMap((key) => (
      key in actual && key in expected
        ? differences(actual[key], expected[key], verification, `${at}.${key}`)
        : [`${at}.${key}: present on one side only`]
    ));
  }
  return actual === expected ? [] : [`${at}: ${JSON.stringify(actual)} != ${JSON.stringify(expected)}`];
}

// ---------------------------------------------------------------------------
// The run.

// Evaluates the rows in parallel processes, `script --row=<id>` each, the
// costly ones first; returns their results in the declared order.
async function evaluateInProcesses(rows, log) {
  const workers = Math.max(1, Math.min(6, os.cpus().length - 1));
  const order = rows.map((_, index) => index).sort((a, b) => rows[b].cost - rows[a].cost);
  const results = new Array(rows.length);
  const run = promisify(execFile);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(workers, rows.length) }, async () => {
    while (next < order.length) {
      const index = order[next];
      next += 1;
      log(`${rows[index].id}: started`);
      const { stdout } = await run(process.execPath, [SCRIPT_PATH, `--row=${rows[index].id}`], { maxBuffer: 1 << 26 });
      results[index] = JSON.parse(stdout);
      log(`${rows[index].id}: finished`);
    }
  }));
  return results;
}

export async function runConfinement({ log = () => {} } = {}) {
  const parameters = await loadParameters();
  const rows = declaredRows(parameters);
  const results = await evaluateInProcesses(rows, log);
  const evidence = { summary: null, comparisons: null, su2Zero: [], su2Polyakov: [], u1: [], schwingerStatic: [], schwingerQuench: [] };
  rows.forEach((row, index) => evidence[row.list].push(results[index]));
  evidence.comparisons = compare(evidence, parameters);
  evidence.summary = summarize(evidence, parameters);
  return { evidence, parameters };
}

function parseArguments(argv) {
  const options = { verify: false, row: null };
  for (const argument of argv) {
    if (argument === "--verify") options.verify = true;
    else if (argument.startsWith("--row=")) options.row = argument.slice("--row=".length);
    else throw new TypeError(`Unsupported argument: ${argument}`);
  }
  return options;
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.row) {
    const row = declaredRows(await loadParameters()).find((entry) => entry.id === options.row);
    if (!row) throw new TypeError(`Unknown row ${options.row}`);
    process.stdout.write(`${JSON.stringify(row.evaluate())}\n`);
    return;
  }
  const { evidence, parameters } = await runConfinement({ log: (message) => process.stderr.write(`${message}\n`) });
  if (options.verify) {
    const expected = JSON.parse(await readFile(EVIDENCE_PATH, "utf8"));
    const found = differences(evidence, expected, parameters.verification);
    if (found.length > 0) throw new Error(`The evidence table is not reproduced:\n${found.slice(0, 20).join("\n")}`);
    process.stdout.write("confinement evidence reproduced within tolerance\n");
    return;
  }
  await mkdir(path.dirname(EVIDENCE_PATH), { recursive: true });
  await writeFile(EVIDENCE_PATH, `${formatEvidence(evidence)}\n`);
  process.stdout.write(`${JSON.stringify(evidence.summary, null, 2)}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === SCRIPT_PATH) {
  await main();
}
