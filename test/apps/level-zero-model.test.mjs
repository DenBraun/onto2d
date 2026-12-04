import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import {
  CONTACT_AT,
  CONTROL,
  COULOMB_SETTINGS,
  ENERGY_AXIS,
  POTENTIAL_LABELS,
  RAMP,
  RELEASED_AT,
  SETTING_LABELS,
  branchLives,
  compact,
  frameOf,
  nodeEnergies,
  rampColor,
  scaleBar,
  sceneExtent,
  summarizeEvidence,
  valueAt,
  viewHalfWidths
} from "../../apps/level-zero-validation/level-zero-model.js";

const root = new URL("../../", import.meta.url);
const text = (relative) => readFileSync(new URL(relative, root), "utf8");
const json = (relative) => JSON.parse(text(relative));
const artifact = (name) => json(`cases/level-0-oscillator/artifacts/${name}.json`);
const declaration = (name) => json(`cases/level-0-oscillator/${name}.json`);
const evidence = {
  validation: artifact("level-zero-validation-v3"),
  charged: artifact("charged-collective"),
  finite: artifact("finite-range"),
  three: artifact("three-dimensions")
};
const declared = { charged: declaration("charged-collective"), finite: declaration("finite-range"), three: declaration("three-dimensions") };
const summary = summarizeEvidence(evidence);
const markup = text("apps/level-zero-validation/index.html");
const sceneIndex = json("apps/level-zero-validation/scenes/index.json");

// Every id of a potential or of a setting that the studies declare. None may reach a reader.
const TECHNICAL_IDS = [...new Set([
  ...declared.charged.nodes.map((node) => node.id),
  ...declared.finite.potentials.nodes,
  ...declared.three.potentials.nodes,
  ...declared.finite.settings.map((setting) => setting.id),
  ...declared.three.settings.map((setting) => setting.id)
])];
const technicalIn = (shown) => TECHNICAL_IDS.filter((id) => shown.includes(id));

test("every value the Level-0 page asks for exists in the summary of the evidence", () => {
  const keys = [...markup.matchAll(/data-value="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(keys.length > 30);
  for (const key of new Set(keys)) {
    const value = valueAt(summary, key);
    assert.equal(typeof value, "string", `no value for ${key}`);
    assert.doesNotMatch(value, /NaN|undefined|Infinity/, key);
  }
  assert.deepEqual(technicalIn(markup), [], "the markup names no potential or setting by its id");
});

test("the roles the page model reads by id are the declared ones", () => {
  for (const study of [declared.finite, declared.three]) {
    assert.deepEqual(study.settings.filter((setting) => setting.control).map((setting) => setting.id), [CONTROL]);
  }
  const withoutRange = declared.three.settings.filter((setting) => !setting.control && setting.rangeInverse === 0).map((setting) => setting.id);
  assert.deepEqual([...COULOMB_SETTINGS], withoutRange);
  for (const factor of [RELEASED_AT, CONTACT_AT]) assert.ok(declared.three.numerics.pairSeparationFactors.includes(factor), `no pair is released at ${factor} radii`);
  // Every potential and every setting drawn in the charts has a plain name.
  for (const id of declared.three.potentials.nodes) assert.ok(POTENTIAL_LABELS[id], id);
  for (const setting of declared.three.settings) assert.ok(setting.control || SETTING_LABELS[setting.id], setting.id);
  // The one parameter the text names is the declared one.
  assert.match(markup, new RegExp(`A node stretched by ${100 * declared.three.numerics.fissionStretch} % above that charge`));
});

test("the fixed wording of the Level-0 page agrees with the evidence tables", () => {
  // The page states these outcomes in words; the tables must say the same.
  assert.equal(summary.static.triad, "Yes");
  assert.match(summary.static.qualified, /^0 of \d+$/);
  assert.equal(summary.static.validated, "not validated");
  assert.equal(summary.node.three, "6 of 6");
  assert.equal(summary.node.one, "5 of 6");
  assert.match(summary.shared.persistent, /^0 of \d+$/);
  for (const count of [summary.minimum.noneOne, summary.minimum.noneThree, summary.bound.one, summary.bound.three]) assert.match(count, /^0 of \d+$/);
  for (const count of [summary.released.one, summary.released.three, summary.walls.one, summary.large.above, summary.large.below, summary.stable.three]) {
    const [part, whole] = count.split(" of ").map(Number);
    assert.equal(part, whole, count);
  }
  assert.equal(summary.minimum.one, "17 of 18");
  assert.equal(summary.minimum.three, "16 of 18");
  assert.equal(summary.contact.three, "8 of 12");
  assert.equal(summary.node.sectors, "0 to 4");
  assert.ok(Number(summary.bound.deepest) < Number(summary.bound.required));
});

test("node energies and branch lives carry plain names and ordered stages", () => {
  const energies = nodeEnergies(evidence.finite, evidence.three);
  assert.equal(String(energies.length), summary.node.potentials);
  for (const row of energies) {
    assert.deepEqual(technicalIn(row.label), []);
    for (const value of [row.one, row.three]) assert.ok(value > ENERGY_AXIS.low && value < ENERGY_AXIS.high, `${row.label} lies on the axis`);
    assert.ok(row.three < 1, "a node in three dimensions lies below free quanta");
  }
  const lives = branchLives(evidence.three);
  assert.equal(`${lives.length} of 18`, summary.minimum.three);
  for (const row of lives) {
    const name = `${row.potential}, ${row.setting}`;
    assert.deepEqual(technicalIn(name), []);
    assert.ok(row.start < 1 && row.end > 1, "a branch spans its preferred charge");
    // The stages cover the branch from its first node to its last, in order and without a gap.
    assert.deepEqual(row.stages.map((stage) => stage.name), ["solid", "hollow", "unstable"].filter((stage) => row.stages.some((entry) => entry.name === stage)), name);
    assert.equal(row.stages[0].from, row.start, name);
    assert.equal(row.stages.at(-1).to, row.end, name);
    row.stages.forEach((stage, index) => {
      assert.ok(stage.to > stage.from, name);
      if (index > 0) assert.equal(stage.from, row.stages[index - 1].to, name);
    });
    assert.equal(row.stages.find((stage) => stage.name === "hollow")?.from ?? null, row.hollowFrom, name);
    assert.equal(row.stages.find((stage) => stage.name === "unstable")?.from ?? null, row.shapeFrom, name);
    for (const probe of row.tests) {
      assert.equal(probe.fragments > 1, probe.charge > row.shapeFrom, `${name}, ${probe.charge}`);
    }
  }
  assert.equal(lives.flatMap((row) => row.tests).length, 13);
  // A row without a plain name stops the page instead of showing its id.
  const unnamed = { declaredNodes: [{ potential: "unnamed", energyPerFreeQuanta: 0.9 }] };
  assert.throws(() => nodeEnergies(unnamed, unnamed), /No plain name/);
});

test("compact numbers and the density ramp are plain and bounded", () => {
  assert.equal(compact(0.0000031), "3.1e-6");
  assert.equal(compact(-0.0004), "4.0e-4");
  assert.equal(compact(0), "0");
  assert.deepEqual(rampColor(-1), rampColor(0));
  assert.deepEqual(rampColor(0), [0x13, 0x23, 0x20]);
  assert.deepEqual(rampColor(2), [0xe6, 0xf7, 0xef]);
  const lightness = RAMP.map((hex, index) => rampColor(index / (RAMP.length - 1)).reduce((sum, value) => sum + value, 0));
  assert.deepEqual(lightness, [...lightness].sort((a, b) => a - b), "the ramp runs from dark to light");
  // The stage is painted in the first colour of the ramp before a scene is drawn.
  assert.match(text("assets/css/study-level-zero.css"), new RegExp(`--stage:${RAMP[0]};`));
  assert.deepEqual(scaleBar(10, 400), { units: 10, pixels: 100 });
  assert.equal(scaleBar(1000, 400).units, 1);
});

test("recorded scenes match their records and the view only zooms out", () => {
  assert.deepEqual(sceneIndex.scenes.map((scene) => scene.id), ["merge", "part", "fuse", "split", "three"]);
  for (const scene of sceneIndex.scenes) {
    assert.deepEqual(technicalIn(`${scene.tab} ${scene.title} ${scene.caption}`), []);
    assert.equal(scene.spread.length, scene.frames);
    const bytes = new Uint8Array(gunzipSync(readFileSync(new URL(`apps/level-zero-validation/scenes/${scene.file}`, root))));
    assert.equal(bytes.length, scene.frames * scene.rows * scene.columns, scene.id);
    assert.equal(frameOf(bytes, scene, scene.frames - 1).length, scene.rows * scene.columns);
    assert.throws(() => frameOf(bytes, scene, scene.frames), RangeError);
    assert.throws(() => frameOf(bytes.subarray(1), scene, 0), RangeError);
    assert.ok(bytes.reduce((most, value) => Math.max(most, value), 0) >= 240, "densities are stored relative to the largest of the scene");
    const { length, radius } = sceneExtent(scene);
    const widths = viewHalfWidths(scene);
    assert.equal(widths.length, scene.frames);
    for (let index = 1; index < widths.length; index += 1) assert.ok(widths[index] >= widths[index - 1]);
    assert.ok(widths.at(-1) <= 0.5 * length && widths[0] >= Math.min(0.5 * length, radius));
  }
});
