import { execFile } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";

// What the runners of the studies share. For every study: the compact table
// of results that a run writes and that `--verify` recomputes, with the
// rounding of its numbers, the comparison within a tolerance and its layout
// as JSON. For the finite-range study and the study in three dimensions
// also: the declaration, the search for the optimum on a branch of nodes, and
// the evaluation of the potentials in parallel processes.

// ---------------------------------------------------------------------------
// The evidence table.

// Relative tolerance of `--verify`, with an absolute floor of the same size.
const VERIFY_TOLERANCE = 1e-6;

export const rounded = (value) => (value === null ? null : Number.parseFloat(value.toPrecision(12)));
export const roundAll = (values) => values.map(rounded);

export const count = (rows, predicate) => rows.filter(predicate).length;
export const ofSetting = (rows, id) => rows.filter((row) => row.setting === id);

// Differences between two evidence tables. Numbers agree within the relative
// tolerance (with an absolute floor of the same size); everything else must
// be equal.
export function compareEvidence(actual, expected, tolerance = VERIFY_TOLERANCE, at = "evidence") {
  if (typeof actual === "number" && typeof expected === "number") {
    const scale = Math.max(1, Math.abs(actual), Math.abs(expected));
    return Math.abs(actual - expected) <= tolerance * scale ? [] : [`${at}: ${actual} != ${expected}`];
  }
  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return [`${at}: length ${actual.length} != ${expected.length}`];
    return actual.flatMap((entry, index) => compareEvidence(entry, expected[index], tolerance, `${at}[${index}]`));
  }
  if (actual && expected && typeof actual === "object" && typeof expected === "object" &&
      !Array.isArray(actual) && !Array.isArray(expected)) {
    const keys = [...new Set([...Object.keys(actual), ...Object.keys(expected)])];
    return keys.flatMap((key) => (
      key in actual && key in expected
        ? compareEvidence(actual[key], expected[key], tolerance, `${at}.${key}`)
        : [`${at}.${key}: present on one side only`]
    ));
  }
  return actual === expected ? [] : [`${at}: ${JSON.stringify(actual)} != ${JSON.stringify(expected)}`];
}

function inlineJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return value.length === 0 ? "[]" : `[${value.map(inlineJson).join(", ")}]`;
  const entries = Object.entries(value);
  if (entries.length === 0) return "{}";
  return `{ ${entries.map(([key, entry]) => `${JSON.stringify(key)}: ${inlineJson(entry)}`).join(", ")} }`;
}

function nesting(value) {
  if (value === null || typeof value !== "object") return 0;
  return 1 + Math.max(0, ...Object.values(value).map(nesting));
}

// JSON with shallow arrays and objects kept on one line.
export function formatEvidence(value, indent = "") {
  const inline = inlineJson(value);
  if (value === null || typeof value !== "object") return inline;
  if (nesting(value) <= 2 && indent.length + inline.length <= 180) return inline;
  const next = `${indent}  `;
  if (Array.isArray(value)) {
    return `[\n${value.map((entry) => `${next}${formatEvidence(entry, next)}`).join(",\n")}\n${indent}]`;
  }
  return `{\n${Object.entries(value)
    .map(([key, entry]) => `${next}${JSON.stringify(key)}: ${formatEvidence(entry, next)}`)
    .join(",\n")}\n${indent}}`;
}

// The end of a run: with `verify` the evidence is compared with the stored
// table, otherwise it replaces the table and its summary is printed.
export async function verifyOrWrite(evidence, evidencePath, { verify, label }) {
  if (verify) {
    const expected = JSON.parse(await readFile(evidencePath, "utf8"));
    const differences = compareEvidence(evidence, expected);
    if (differences.length > 0) {
      throw new Error(`The evidence table is not reproduced:\n${differences.slice(0, 20).join("\n")}`);
    }
    process.stdout.write(`${label} evidence reproduced within tolerance\n`);
    return;
  }
  await mkdir(path.dirname(evidencePath), { recursive: true });
  await writeFile(evidencePath, `${formatEvidence(evidence)}\n`);
  process.stdout.write(`${JSON.stringify(evidence.summary, null, 2)}\n`);
}

// ---------------------------------------------------------------------------
// Studies of declared potentials with a repulsion.

// Parameters of a study and the declared potentials it names, with the file
// that declares them.
export async function loadDeclaration(parametersPath) {
  const parameters = JSON.parse(await readFile(parametersPath, "utf8"));
  const source = JSON.parse(await readFile(path.join(path.dirname(parametersPath), parameters.potentials.source), "utf8"));
  const nodes = parameters.potentials.nodes.map((id) => {
    const node = source.nodes.find((entry) => entry.id === id);
    if (!node) throw new TypeError(`Unknown node ${id}`);
    return node;
  });
  return { parameters, nodes, source };
}

// Row of a scanned branch nearest to a multiple of the charge.
export function nearestRow(rows, multiple) {
  return rows.reduce((a, b) => (Math.abs(b.multiple - multiple) < Math.abs(a.multiple - multiple) ? b : a));
}

// Golden-section search for the least energy per free-quanta energy between
// the neighbours of the best scanned node. `measureNode` is the one of the
// solver that the walker of the scan uses.
export function refineOptimum(scan, numerics, measureNode) {
  const { walker, rows } = scan;
  let best = 0;
  rows.forEach((row, index) => {
    if (row.ratio < rows[best].ratio) best = index;
  });
  const interior = best > 0 && best < rows.length - 1;
  if (!interior) return { interior, state: rows[best] };
  const evaluate = (multiple) => {
    walker.restore(nearestRow(rows, multiple));
    if (walker.advance(multiple)) throw new Error("The branch is lost inside its scanned range");
    return measureNode(walker.u, walker.model, walker.grid).energyPerFreeQuanta;
  };
  const golden = (Math.sqrt(5) - 1) / 2;
  let a = rows[best - 1].multiple;
  let b = rows[best + 1].multiple;
  let c = b - golden * (b - a);
  let d = a + golden * (b - a);
  let fc = evaluate(c);
  let fd = evaluate(d);
  while (b - a > numerics.optimumTolerance * rows[best].multiple) {
    if (fc < fd) {
      [b, d, fd] = [d, c, fc];
      c = b - golden * (b - a);
      fc = evaluate(c);
    } else {
      [a, c, fc] = [c, d, fd];
      d = a + golden * (b - a);
      fd = evaluate(d);
    }
  }
  evaluate(fc < fd ? c : d);
  return { interior, state: walker.snapshot() };
}

export function parseArguments(argv) {
  const options = { verify: false, potential: null };
  for (const argument of argv) {
    if (argument === "--verify") options.verify = true;
    else if (argument.startsWith("--potential=")) options.potential = argument.slice("--potential=".length);
    else throw new TypeError(`Unsupported argument: ${argument}`);
  }
  return options;
}

// The process of one potential: prints its rows, a list per key of the
// evidence, as JSON.
export function printPotential(nodes, id, evaluate) {
  const node = nodes.find((entry) => entry.id === id);
  if (!node) throw new TypeError(`Unknown potential ${id}`);
  process.stdout.write(`${JSON.stringify(evaluate(node))}\n`);
}

// Evaluates the potentials in parallel processes, `script --potential=<id>`
// each, and appends their rows to the lists of `evidence` in the declared
// order of the potentials.
export async function evaluateInProcesses(script, nodes, evidence, log) {
  const workers = Math.max(1, Math.min(6, os.cpus().length - 1));
  const results = new Array(nodes.length);
  let next = 0;
  const run = promisify(execFile);
  await Promise.all(Array.from({ length: Math.min(workers, nodes.length) }, async () => {
    while (next < nodes.length) {
      const index = next;
      next += 1;
      log(`${nodes[index].id}: started`);
      const { stdout } = await run(process.execPath, [script, `--potential=${nodes[index].id}`], { maxBuffer: 1 << 26 });
      results[index] = JSON.parse(stdout);
      log(`${nodes[index].id}: finished`);
    }
  }));
  for (const rows of results) {
    for (const key of Object.keys(rows)) evidence[key].push(...rows[key]);
  }
}
