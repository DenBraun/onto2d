// Display values of the Level-0 page, derived from the evidence tables of the
// case, and the geometry of the recorded scenes. No DOM access here: the page
// script writes these values into the document, and the tests call them.

// What the page reads from the tables by role. The test holds each of these
// against the declarations of the studies.
export const CONTROL = "no-repulsion"; // the setting without a repulsion
export const COULOMB_SETTINGS = Object.freeze(["coulomb-weak", "coulomb-strong"]); // repulsion without a range
export const RELEASED_AT = 2.5; // separation of a pair released apart, in node radii
export const CONTACT_AT = 2; // separation of a pair released in contact

export const POTENTIAL_LABELS = Object.freeze({
  "inspected-stable-branch": "Reference",
  "stiffer-quartic": "Stiffer quartic term",
  "weaker-coupling": "Weaker coupling",
  "asymmetric-frequencies": "Unequal frequencies",
  "equal-effective-mass": "Equal effective mass",
  "phase-b-mass-ratios": "Unequal masses"
});

export const SETTING_LABELS = Object.freeze({
  "coulomb-weak": "Coulomb type, weak",
  "coulomb-strong": "Coulomb type, strong",
  "range-10": "Range 10"
});

/** Axis of the node-energy chart, in units of the energy of free quanta. */
export const ENERGY_AXIS = Object.freeze({ low: 0.65, high: 1.05, ticks: Object.freeze([0.7, 0.8, 0.9, 1]) });

// A reader never sees an id: a row without a plain name stops the page.
function named(labels, id) {
  if (!Object.hasOwn(labels, id)) throw new Error(`No plain name for ${id}`);
  return labels[id];
}

const of = (part, whole) => `${part} of ${whole}`;
const share = (rows, predicate) => of(rows.filter(predicate).length, rows.length);
const fixed = (value, digits) => Number(value).toFixed(digits);
const span = (values, digits) => `${fixed(Math.min(...values), digits)} to ${fixed(Math.max(...values), digits)}`;
const repulsive = (rows) => rows.filter((row) => row.setting !== CONTROL);
const control = (rows) => rows.filter((row) => row.setting === CONTROL);
const releasedAt = (rows, factor) => rows.filter((row) => row.factor === factor);

const hasMinimum = (row) => row.interiorOptimum;
const stableByCount = (row) => row.stableByCount;
const keepsShape = (row) => row.departed === 0;
const merges = (row) => row.outcome === "merges";
const separates = (row) => row.outcome === "separates";
const divides = (row) => row.fragments > 1;
// A pair counts as bound when its deepest overlap energy reaches the declared share of the pair energy.
const binds = (minimum) => (row) => -Math.min(...row.values) >= minimum;

/** Scientific notation without Unicode: 0.0000031 reads "3.1e-6". */
export function compact(value) {
  if (value === 0) return "0";
  const [mantissa, exponent] = Math.abs(value).toExponential(1).split("e");
  return `${mantissa}e${Number(exponent)}`;
}

/**
 * Every value the page shows, keyed by the data-value attribute that carries it.
 * @param {{validation: object, charged: object, finite: object, three: object}} evidence
 */
export function summarizeEvidence({ validation, charged, finite, three }) {
  const phases = validation.phases;
  const oneBranches = repulsive(finite.branches);
  const oneOptima = oneBranches.filter(hasMinimum);
  const threeBranches = repulsive(three.branches);
  const threeOptima = threeBranches.filter(hasMinimum);
  const stretched = three.fission.filter((row) => row.available);
  const lumps = repulsive(finite.fission).filter((row) => row.lumpAvailable);
  const hollow = threeOptima.filter((row) => row.hollowFrom !== null).map((row) => row.hollowFrom);
  const onsets = threeOptima.filter((row) => row.shapeUnstableFrom !== null);
  const onsetSpan = (coulomb) => span(onsets.filter((row) => COULOMB_SETTINGS.includes(row.setting) === coulomb).map((row) => row.shapeUnstableFrom), 1);
  return {
    static: {
      triad: phases.phaseB.status === "passed-declared-gate" ? "Yes" : "No",
      qualified: of(phases.phaseCExpanded.qualifiedScenarioIds.length, phases.phaseCExpanded.preregisteredScenarioCount),
      validated: validation.conclusion.declaredModelLevelZeroValidated ? "validated" : "not validated"
    },
    node: {
      one: of(charged.summary.qualifiedNodeIds.length, charged.summary.declaredNodeCount),
      three: of(three.summary.declaredStableByCount, three.summary.declaredNodes),
      potentials: String(three.summary.declaredNodes),
      sectors: `0 to ${Math.min(...three.declaredNodes.map((row) => row.negativeDirections.length)) - 1}`
    },
    shared: {
      states: String(charged.summary.twoNodeStateCount),
      persistent: of(charged.summary.persistentTwoNodeStates.length, charged.summary.twoNodeStateCount)
    },
    minimum: {
      noneOne: share(control(finite.branches), hasMinimum),
      noneThree: share(control(three.branches), hasMinimum),
      one: of(oneOptima.length, oneBranches.length),
      three: of(threeOptima.length, threeBranches.length)
    },
    stable: {
      one: share(oneOptima, stableByCount),
      three: share(threeOptima, stableByCount),
      probesOne: share(repulsive(finite.nodeProbes), keepsShape),
      probesThree: share(repulsive(three.nodeProbes), keepsShape)
    },
    released: {
      noneOne: share(control(finite.pairs), merges),
      noneThree: share(releasedAt(control(three.pairs), RELEASED_AT), merges),
      one: share(repulsive(finite.pairs), separates),
      three: share(releasedAt(repulsive(three.pairs), RELEASED_AT), separates)
    },
    contact: {
      noneThree: share(releasedAt(control(three.pairs), CONTACT_AT), merges),
      three: share(releasedAt(repulsive(three.pairs), CONTACT_AT), merges)
    },
    bound: {
      one: share(repulsive(finite.overlap), binds(finite.summary.bindingFractionMinimum)),
      three: share(repulsive(three.overlap), binds(three.summary.bindingFractionMinimum)),
      deepest: compact(finite.summary.deepestAttraction),
      required: compact(finite.summary.bindingFractionMinimum)
    },
    walls: {
      noneOne: share(control(finite.boxed), merges),
      one: share(repulsive(finite.boxed), (row) => row.separate === true && row.departed === 0)
    },
    large: {
      one: share(lumps, divides),
      above: share(stretched.filter((row) => row.onsetFactor > 1), divides),
      below: share(stretched.filter((row) => row.onsetFactor < 1), (row) => row.fragments === 1),
      hollow: of(hollow.length, threeOptima.length),
      hollowFrom: span(hollow, 1),
      coulombOnset: onsetSpan(true),
      rangedOnset: onsetSpan(false)
    }
  };
}

/** The value of a data-value key such as "node.one" in the summary. */
export function valueAt(summary, key) {
  return key.split(".").reduce((scope, part) => scope?.[part], summary);
}

/**
 * Energy of each declared node relative to free quanta of the same charges, in
 * one and in three dimensions. A potential that only one table declares has no
 * pair of values to compare and is left out.
 */
export function nodeEnergies(finite, three) {
  const one = new Map(finite.declaredNodes.map((row) => [row.potential, row.energyPerFreeQuanta]));
  return three.declaredNodes.filter((row) => one.has(row.potential)).map((row) => ({
    label: named(POTENTIAL_LABELS, row.potential),
    one: one.get(row.potential),
    three: row.energyPerFreeQuanta
  }));
}

/**
 * What happens along each branch of nodes with a preferred charge in three
 * dimensions, with the charge in units of that preferred charge. A stage lasts
 * from its onset to the onset of the next one, or to the end of the branch.
 */
export function branchLives(three) {
  const stretched = three.fission.filter((row) => row.available);
  return repulsive(three.branches).filter(hasMinimum).map((row) => {
    const start = row.lowerMultiple / row.optimumMultiple;
    const onsets = [["solid", start], ["hollow", row.hollowFrom], ["unstable", row.shapeUnstableFrom]].filter(([, from]) => from !== null);
    return {
      potential: named(POTENTIAL_LABELS, row.potential),
      setting: named(SETTING_LABELS, row.setting),
      start,
      hollowFrom: row.hollowFrom,
      shapeFrom: row.shapeUnstableFrom,
      end: row.branchEnd,
      stages: onsets
        .map(([name, from], index) => ({ name, from, to: onsets[index + 1]?.[1] ?? row.branchEnd }))
        .filter((stage) => stage.to > stage.from),
      tests: stretched.filter((entry) => entry.potential === row.potential && entry.setting === row.setting)
        .map((entry) => ({ charge: entry.multiple, fragments: entry.fragments }))
    };
  });
}

// ---------------------------------------------------------------- scenes

/** Density ramp of the scenes on the dark stage: one hue, dark to light. */
export const RAMP = Object.freeze(["#132320", "#17403c", "#1b5f58", "#218074", "#3aa392", "#6cc4b0", "#a9dfce", "#e6f7ef"]);

/** The steps of the ramp as [red, green, blue] in 0..255. */
export const RAMP_RGB = Object.freeze(RAMP.map((hex) => Object.freeze([1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)))));

/** Colour of a density between 0 and 1, as [red, green, blue] in 0..255. */
export function rampColor(value) {
  const position = Math.min(1, Math.max(0, value)) * (RAMP.length - 1);
  const lower = Math.min(RAMP.length - 2, Math.floor(position));
  const weight = position - lower;
  return RAMP_RGB[lower].map((channel, index) => Math.round(channel * (1 - weight) + RAMP_RGB[lower + 1][index] * weight));
}

/** Length of the recorded stretch of the axis and the recorded radius, in length units. */
export function sceneExtent(scene) {
  return { length: scene.columns * scene.spacing, radius: scene.rows * scene.spacing };
}

/** The bytes of one frame: rows from the axis outward, columns along the axis. */
export function frameOf(bytes, scene, index) {
  const size = scene.rows * scene.columns;
  if (!Number.isInteger(index) || index < 0 || index >= scene.frames) throw new RangeError(`No frame ${index}`);
  if (bytes.length !== size * scene.frames) throw new RangeError("The scene data do not match its record");
  return bytes.subarray(index * size, (index + 1) * size);
}

/** A round scale bar that takes between a tenth and a quarter of the given width. */
export function scaleBar(pixelsPerUnit, width) {
  const steps = [1, 2, 5, 10, 20, 50, 100, 200];
  const units = steps.findLast((step) => step * pixelsPerUnit <= 0.25 * width) ?? steps[0];
  return { units, pixels: units * pixelsPerUnit };
}

/**
 * Half width of the view at each frame, in length units: wide enough for the
 * density at that frame and at every earlier one, so the view only zooms out.
 */
export function viewHalfWidths(scene) {
  const { length, radius } = sceneExtent(scene);
  const widths = [];
  let widest = 0;
  for (const spread of scene.spread) {
    widest = Math.max(widest, Math.min(0.5 * length, 1.25 * spread + radius));
    widths.push(widest);
  }
  return widths;
}
