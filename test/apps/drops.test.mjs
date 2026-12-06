import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { BEYOND, createCell, SMALLEST, TIGHTEST } from "../../apps/drops/cell.js";
import { createDropTracker, findLumps } from "../../apps/drops/field/tracker.js";
import { createPace } from "../../apps/drops/pace.js";
import { reportAddress, TEMPLATE } from "../../apps/drops/report.js";
import { valueAt } from "../../apps/drops/slider.js";
import { BODY_HEIGHT, fitView, GRIP_HEIGHT, planeAt, planeShape, TILT, windowOf } from "../../apps/drops/view/camera.js";
import { RIM, beyondWall } from "../../apps/drops/world.js";

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
const data = JSON.parse(read("apps/drops/data/field.json"));
const study = JSON.parse(read("cases/level-0-oscillator/artifacts/two-dimensions.json"));
const declaration = JSON.parse(read("cases/level-0-oscillator/two-dimensions.json"));

// What the cell sees of a world, with the drops it plants written down.
function worldOf({ visibleWidth = 152, visibleHeight = 108, drops = [] } = {}) {
  const planted = [];
  const world = {
    view: { visibleWidth, visibleHeight },
    wall: { halfWidth: 1e6, halfHeight: 1e6, corner: 0, softness: 1, height: 0, damping: 0, visible: 0, x: 0, y: 0 },
    drops,
    rate: 60,
    plant: (size, place) => planted.push({ size, ...place })
  };
  return { world, planted };
}

// Block means of discs of density one that turn at the frequencies (0.4, 0.4, -0.8).
function reading(width, height, spacing, discs) {
  const numbers = new Float32Array(4 * width * height), fields = new Float32Array(4 * width * height);
  for (let p = 0; p < width * height; p += 1) {
    const x = (p % width + 0.5 - 0.5 * width) * spacing, y = (Math.floor(p / width) + 0.5 - 0.5 * height) * spacing;
    if (!discs.some((disc) => Math.hypot(x - disc.x, y - disc.y) < disc.radius)) continue;
    numbers.set([1, 0.4 / 3, 0.4 / 3, -0.8 / 3], 4 * p);
    fields.set([1 / 3, 1 / 3, 1 / 3, 0], 4 * p);
  }
  return { numbers, fields };
}

test("the lumps of a density are found with their mass, place and shape", () => {
  const width = 48, height = 32, spacing = 0.5;
  const density = new Float32Array(width * height);
  for (let p = 0; p < width * height; p += 1) {
    const x = (p % width + 0.5) * spacing, y = (Math.floor(p / width) + 0.5) * spacing;
    // A long lump across the left and right edges of the grid, and a round one.
    const dx = Math.min(Math.abs(x - 0.5), width * spacing - Math.abs(x - 0.5));
    if ((dx / 4) ** 2 + ((y - 5) / 2) ** 2 < 1) density[p] = 1;
    if (Math.hypot(x - 12, y - 11) < 2) density[p] = 2;
  }
  const lumps = findLumps(width, height, spacing, density, 0.5, [density]);
  assert.equal(lumps.length, 2);
  const [round, long] = lumps;
  assert.ok(Math.abs(round.mass - 2 * Math.PI * 4) < 1.5);
  assert.ok(Math.abs(round.x - 12) < 0.3 && Math.abs(round.y - 11) < 0.3);
  assert.ok(round.major / round.minor < 1.1);
  assert.equal(round.sums[0], round.mass);
  assert.ok(Math.min(long.x, width * spacing - long.x) < 0.8, "a lump across the edge keeps one centre");
  assert.ok(Math.abs(long.major / long.minor - 2) < 0.2);
  assert.ok(Math.abs(long.angle) < 0.1);
});

test("drops keep their identity, and divisions and mergers are reported", () => {
  const width = 64, height = 32, spacing = 2;
  // The charge of one disc of radius 6 as the blocks of this grid hold it.
  const one = reading(width, height, spacing, [{ x: -30, y: 0, radius: 6 }]).numbers;
  const unitCharge = 0.4 * spacing * spacing * one.filter((value, index) => index % 4 === 0 && value > 0).length;
  const tracker = createDropTracker({ width, height, spacing, unitCharge });
  const look = (discs, time) => {
    const { numbers, fields } = reading(width, height, spacing, discs);
    return tracker.update(numbers, fields, time);
  };

  let seen = look([{ x: -30, y: 0, radius: 6 }, { x: 30, y: 0, radius: 6 }], 0);
  assert.deepEqual(seen.events.map((event) => event.type), ["appear", "appear"]);
  assert.equal(seen.drops.length, 2);
  const left = seen.drops.find((drop) => drop.x < 0), right = seen.drops.find((drop) => drop.x > 0);
  assert.notEqual(left.id, right.id);
  for (const drop of seen.drops) {
    assert.ok(Math.abs(drop.size - 1) < 1e-6, `size ${drop.size}`);
    assert.ok(Math.abs(drop.frequency - 0.4) < 1e-6);
    assert.ok(Math.abs(drop.radius - 6) < 1);
    assert.ok(drop.elongation < 0.15);
  }

  seen = look([{ x: -26, y: 0, radius: 6 }, { x: 30, y: 4, radius: 6 }], 10);
  assert.deepEqual(seen.events, []);
  const moved = seen.drops.find((drop) => drop.id === left.id);
  assert.ok(Math.abs(moved.x + 26) < 0.5);
  assert.ok(Math.abs(moved.vx - 0.4) < 0.05);
  assert.ok(Math.abs(seen.drops.find((drop) => drop.id === right.id).vy - 0.4) < 0.05);

  seen = look([{ x: -34, y: 0, radius: 4.3 }, { x: -18, y: 0, radius: 4.3 }, { x: 30, y: 4, radius: 6 }], 20);
  assert.deepEqual(seen.events.map((event) => event.type), ["split"]);
  assert.equal(seen.drops.length, 3);
  assert.equal(seen.events[0].other.id, left.id, "the nearer half keeps the identity");
  const half = seen.events[0].drop;
  assert.ok(![left.id, right.id].includes(half.id));
  assert.equal(half.born, 20);

  seen = look([{ x: -26, y: 0, radius: 6 }, { x: 30, y: 4, radius: 6 }], 30);
  assert.deepEqual(seen.events.map((event) => event.type), ["merge"]);
  assert.equal(seen.drops.length, 2);
  assert.ok([left.id, half.id].includes(seen.events[0].other.id));

  seen = look([{ x: -26, y: 0, radius: 6 }], 40);
  assert.deepEqual(seen.events.map((event) => event.type), ["vanish"]);
  assert.equal(seen.events[0].drop.id, right.id);

  tracker.reset();
  seen = look([{ x: -26, y: 0, radius: 6 }], 0);
  assert.deepEqual(seen.events.map((event) => event.type), ["appear"]);
});

test("the charge of a drop counts its tail", () => {
  const width = 32, height = 32, spacing = 2;
  const numbers = new Float32Array(4 * width * height), fields = new Float32Array(4 * width * height);
  let whole = 0;
  for (let p = 0; p < width * height; p += 1) {
    const x = (p % width + 0.5 - 0.5 * width) * spacing, y = (Math.floor(p / width) + 0.5 - 0.5 * height) * spacing;
    const density = Math.exp(-(x * x + y * y) / 40);
    numbers.set([density, 0.4 * density / 3, 0.4 * density / 3, -0.8 * density / 3], 4 * p);
    fields.set([density / 3, density / 3, density / 3, 0], 4 * p);
    whole += 0.4 * density * spacing * spacing;
  }
  const { drops } = createDropTracker({ width, height, spacing, unitCharge: whole }).update(numbers, fields, 0);
  assert.equal(drops.length, 1);
  assert.ok(drops[0].size > 0.985 && drops[0].size <= 1.0001, `size ${drops[0].size}`);
});

test("the camera shows the plane at a slant, and a place in the window leads back to the plane", () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
  assert.ok(TILT > 0.3 && TILT < 1.1, "the camera looks down at a slant");
  assert.ok(GRIP_HEIGHT > 0 && GRIP_HEIGHT < BODY_HEIGHT);

  // A wide window is limited by the height of the grid, a tall one by its width.
  for (const [widest, tallest, aspect] of [[236, 108, 16 / 9], [236, 108, 3.2], [108, 236, 0.46], [108, 236, 1]]) {
    const view = fitView(widest, tallest, aspect);
    assert.ok(view.visibleWidth <= widest + 1e-9 && view.visibleHeight <= tallest + 1e-9);
    near(view.visibleWidth / view.visibleHeight, planeShape(aspect));
    assert.ok(Math.abs(view.visibleWidth - widest) < 1e-9 || Math.abs(view.visibleHeight - tallest) < 1e-9, "the view fills one side");
  }
  // The window shows more of the plane away from the camera than across it.
  near(planeShape(1), Math.cos(TILT));

  const view = fitView(236, 108, 16 / 9);
  for (const [u, v, z] of [[0, 0, 0], [0.31, -0.42, 0], [-0.5, 0.5, GRIP_HEIGHT], [0.12, 0.2, BODY_HEIGHT]]) {
    const place = planeAt(view, u, v, z);
    const back = windowOf(view, place.x, place.y, z);
    near(back.u, u);
    near(back.v, v);
  }
  near(windowOf(view, 0, 0).u, 0);
  near(windowOf(view, 0, 0).v, 0);
  near(windowOf(view, 0.5 * view.visibleWidth, 0.5 * view.visibleHeight).u, 0.5);
  near(windowOf(view, 0.5 * view.visibleWidth, 0.5 * view.visibleHeight).v, 0.5);
  // A higher place shows farther up the window, where the plane place behind it shows.
  const raised = windowOf(view, 10, -20, 3), behind = windowOf(view, 10, -20 + 3 * Math.tan(TILT));
  assert.ok(raised.v > windowOf(view, 10, -20).v);
  near(raised.u, behind.u);
  near(raised.v, behind.v);
});

test("the cell starts empty and open beyond the window", () => {
  const { world, planted } = worldOf();
  const cell = createCell(world);
  cell.start();
  const { wall, view } = world;
  assert.ok(BEYOND > 0 && BEYOND < RIM, "the open wall lies between the window and the edge of the grid");
  assert.equal(wall.halfWidth, 0.5 * view.visibleWidth + BEYOND);
  assert.equal(wall.halfHeight, 0.5 * view.visibleHeight + BEYOND);
  assert.deepEqual([wall.x, wall.y, wall.visible], [0, 0, 1]);
  assert.ok(wall.height > 0 && wall.softness > 0);
  assert.ok(wall.damping > 0, "fast waves must be able to leave");
  assert.ok(wall.softness + BEYOND < RIM, "the wall reaches its top inside the grid");
  // Nothing of the frame shows: every edge and corner of the window lies well inside the wall.
  for (const [u, v] of [[0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [0.5, 0], [0, -0.5]]) {
    assert.ok(beyondWall(wall, u * view.visibleWidth, v * view.visibleHeight) < -2, `window place ${u}, ${v}`);
  }

  assert.equal(planted.length, 0, "the player creates the nodes");

  // The wall distance is that of a rounded box: zero on its side, negative inside, growing outside.
  const box = { halfWidth: 40, halfHeight: 20, corner: 5, x: 3, y: -2 };
  assert.equal(beyondWall(box, 43, -2), 0);
  assert.equal(beyondWall(box, 3, -2), -20);
  assert.equal(beyondWall(box, 3, 21), 3);
  assert.ok(Math.abs(beyondWall(box, 43 + 4, 18 + 4) - Math.hypot(9, 9) + 5) < 1e-9, "a corner is rounded");
});

test("squeezing brings the wall into the window, and shaking swings it", () => {
  const { world } = worldOf();
  const cell = createCell(world);
  cell.start();
  const { wall, view } = world;
  const open = { halfWidth: wall.halfWidth, halfHeight: wall.halfHeight, corner: wall.corner };

  cell.squeezeTo(1);
  cell.frame(1 / 60);
  assert.ok(wall.halfWidth < open.halfWidth && wall.halfWidth > 0.97 * open.halfWidth, "the wall follows the slider smoothly");
  for (let k = 0; k < 400; k += 1) cell.frame(1 / 60);
  assert.ok(Math.abs(wall.halfWidth - TIGHTEST * open.halfWidth) < 0.05 && Math.abs(wall.halfHeight - TIGHTEST * open.halfHeight) < 0.05);
  assert.ok(wall.halfWidth < 0.5 * view.visibleWidth && wall.halfHeight < 0.5 * view.visibleHeight, "the squeezed wall shows in the window");
  assert.ok(wall.corner > open.corner && wall.corner <= 0.5 * Math.min(wall.halfWidth, wall.halfHeight));

  // While the field stands still the wall waits, also for a window that changed.
  cell.squeezeTo(0);
  const waiting = wall.halfWidth;
  world.view = { visibleWidth: 120, visibleHeight: 108 };
  for (let k = 0; k < 60; k += 1) cell.frame(0);
  assert.equal(wall.halfWidth, waiting);
  // When time runs again the wall follows the window smoothly.
  cell.squeezeTo(1);
  cell.frame(1 / 60);
  assert.ok(wall.halfWidth < waiting && wall.halfWidth > TIGHTEST * (60 + BEYOND) + 1);
  for (let k = 0; k < 400; k += 1) cell.frame(1 / 60);
  assert.ok(Math.abs(wall.halfWidth - TIGHTEST * (60 + BEYOND)) < 0.05);
  world.view = view;
  cell.squeezeTo(0);

  for (let k = 0; k < 500; k += 1) cell.frame(1 / 60);
  assert.ok(Math.abs(wall.halfWidth - open.halfWidth) < 0.01, "the cell opens again");
  cell.squeezeTo(7);
  for (let k = 0; k < 500; k += 1) cell.frame(1 / 60);
  assert.ok(wall.halfWidth >= TIGHTEST * open.halfWidth - 1e-9, "a squeeze beyond the slider is the tightest squeeze");

  cell.shake();
  let farthest = 0;
  for (let k = 0; k < 60; k += 1) {
    cell.frame(1 / 60);
    farthest = Math.max(farthest, Math.hypot(wall.x, wall.y));
  }
  assert.ok(farthest > 2 && farthest < 8);
  assert.ok(farthest + wall.softness + BEYOND < RIM + 0.5 * (view.visibleWidth - 2 * wall.halfWidth), "a shaken wall stays inside the grid");
  for (let k = 0; k < 60; k += 1) cell.frame(1 / 60);
  assert.deepEqual([wall.x, wall.y], [0, 0]);

  // Starting over opens the cell at once.
  cell.shake();
  cell.start();
  assert.deepEqual([wall.halfWidth, wall.halfHeight, wall.x, wall.y], [open.halfWidth, open.halfHeight, 0, 0]);

  world.drops = [{ size: 1 }, { size: 2.2 }, { size: 0.5 * SMALLEST }];
  assert.deepEqual(cell.drops().map((drop) => drop.size), [1, 2.2]);
  assert.ok(SMALLEST < 0.1, "the smallest drop that a click creates counts as a drop");

  // A window that shrinks at once is followed no faster than drops can move: well under the speed of the waves.
  const sudden = worldOf();
  const follower = createCell(sudden.world);
  follower.start();
  sudden.world.view = { visibleWidth: 60, visibleHeight: 108 };
  let before = sudden.world.wall.halfWidth, fastest = 0;
  for (let k = 0; k < 600; k += 1) {
    follower.frame(1 / 60);
    fastest = Math.max(fastest, (before - sudden.world.wall.halfWidth) * 60);
    before = sudden.world.wall.halfWidth;
  }
  assert.ok(fastest > 5 && fastest < 0.5 * sudden.world.rate, `the wall moved at ${fastest}`);
  assert.ok(Math.abs(sudden.world.wall.halfWidth - (30 + BEYOND)) < 0.01);

  // A narrow cell keeps straight sides: its corners stay short.
  const narrow = worldOf({ visibleWidth: 44, visibleHeight: 120 });
  const tight = createCell(narrow.world);
  tight.start();
  tight.squeezeTo(1);
  for (let k = 0; k < 400; k += 1) tight.frame(1 / 60);
  assert.ok(narrow.world.wall.corner <= 0.5 * narrow.world.wall.halfWidth);
});

// Runs a pace over frames whose length may depend on the steps of the frame before; returns the steps of every frame.
function runPace(pace, frames, lengthOf) {
  const taken = [];
  let steps = 0;
  for (let k = 0; k < frames; k += 1) {
    steps = pace.steps(lengthOf(steps, k));
    taken.push(steps);
  }
  return taken;
}
const sum = (values) => values.reduce((total, value) => total + value, 0);
const paceOf = (refresh) => createPace({ stepsPerSecond: 600, fewest: 3, most: 20, refresh });

test("the field keeps its pace on screens of any frame rate", () => {
  // Ten seconds on each screen should hold six thousand steps.
  for (const rate of [60, 50, 144, 240]) {
    const taken = runPace(paceOf(1 / rate), 10 * rate, () => 1 / rate);
    assert.ok(Math.abs(sum(taken) - 6000) <= 12, `${rate} frames in a second gave ${sum(taken)} steps`);
    assert.ok(Math.max(...taken) - Math.min(...taken) <= 1, "the steps are spread evenly");
  }
  // A screen with thirty frames in a second is not a slow card: every frame gets twice the steps.
  const slowScreen = paceOf(1 / 30);
  const taken = runPace(slowScreen, 900, () => 1 / 30);
  assert.ok(Math.min(...taken) >= 19, "no step is taken away");
  assert.equal(sum(taken.slice(-300)), 6000);
  assert.equal(slowScreen.budget, 20);
  // A screen whose frame was not measured counts as one of sixty frames in a second,
  // and a frame that was measured a little long needs no step more.
  assert.equal(createPace({ stepsPerSecond: 600, fewest: 3, most: 20 }).budget, 10);
  assert.equal(paceOf(0.0167).budget, 10);

  // A frame that the screen missed now and then is not a slow card, and its steps are not made up for with a burst.
  const missing = paceOf(1 / 60);
  const some = runPace(missing, 1200, (steps, k) => (k % 12 === 5 ? 2 / 60 : 1 / 60));
  assert.equal(missing.budget, 10);
  assert.equal(Math.max(...some), 10);
  assert.ok(sum(some) >= 11990, `${sum(some)} steps`);
  const steady = paceOf(1 / 60);
  for (let round = 0; round < 40; round += 1) {
    runPace(steady, 13, () => 1 / 60);
    assert.ok(steady.steps(5) <= 10);
    assert.ok(steady.steps(1 / 60) <= 10);
  }
  assert.equal(steady.budget, 10);
});

test("a slow graphics card gets fewer steps, and a screen that turns slow does not", () => {
  // A card that needs two frames of the screen for more than six steps.
  const card = paceOf(1 / 60);
  const taken = runPace(card, 500, (steps) => (steps > 6 ? 1 / 30 : 1 / 60));
  assert.ok(card.budget >= 3 && card.budget <= 6, `budget ${card.budget}`);
  assert.ok(taken.slice(-100).every((steps) => steps <= 6 && steps >= 3));

  // A card that falls behind shows it in the frame that reads the drops: every third frame is long.
  const behind = paceOf(1 / 60);
  runPace(behind, 300, (steps, k) => (steps > 8 && k % 3 === 0 ? 2 / 60 : 1 / 60));
  assert.ok(behind.budget >= 6 && behind.budget <= 8, `budget ${behind.budget}`);

  // The screen falls to thirty frames in a second, whatever the steps: the
  // pace tries fewer steps, finds that they do not help, and then doubles them.
  const screen = paceOf(1 / 60);
  runPace(screen, 300, () => 1 / 60);
  assert.equal(screen.budget, 10);
  const after = runPace(screen, 1500, () => 1 / 30);
  assert.ok(Math.min(...after) >= 3, "the field never stops");
  assert.ok(after.slice(0, 400).some((steps) => steps < 10), "fewer steps were tried");
  assert.ok(after.slice(0, 400).filter((steps) => steps < 10).length < 120, "and not for long");
  assert.equal(sum(after.slice(-300)), 6000);
  assert.equal(screen.budget, 20);
  // Back at sixty frames the field keeps its pace at once, and a frame gets no more steps than it needs.
  assert.equal(sum(runPace(screen, 600, () => 1 / 60).slice(-300)), 3000);
  assert.equal(screen.budget, 10);

  // A screen that already gets the fewest steps and turns slow is found out as well.
  const fast = paceOf(1 / 240);
  assert.equal(fast.budget, 3);
  assert.equal(sum(runPace(fast, 600, () => 1 / 60).slice(-300)), 3000);
});

test("the data of the page are those of the plane study", () => {
  const { numerics } = declaration;
  const setting = declaration.settings.find((entry) => !entry.control);
  const branch = study.branches.find((row) => row.potential === declaration.dynamicsPotential && row.setting === setting.id);
  const declared = study.declaredNodes.find((row) => row.potential === declaration.dynamicsPotential);
  assert.equal(data.parameters, "cases/level-0-oscillator/two-dimensions.json");
  for (const key of ["repulsionStrength", "rangeInverse", "sourceStrength"]) assert.equal(data.model[key], setting[key], key);
  assert.deepEqual(data.grid, { spacing: numerics.gridSpacing, timeStep: numerics.timeStep, divide: numerics.variants.find((variant) => variant.id === "page").divide });
  const near = (a, b, tolerance) => assert.ok(Math.abs(a - b) <= tolerance * Math.abs(b), `${a} is not ${b}`);
  near(data.preferred.charge, branch.optimumMultiple * declared.charges[0], 1e-4);
  near(data.preferred.frequency, branch.frequencies[0], 1e-4);
  assert.equal(data.preferred.radius, branch.radius90);

  assert.ok(data.nodes.length > 40);
  data.nodes.forEach((node, index) => {
    if (index > 0) assert.ok(node.size > data.nodes[index - 1].size);
    assert.ok(node.frequency > 0.3 && node.frequency < 0.5);
  });
  const ring = data.nodes.find((node) => node.ring);
  near(ring.size, branch.ringFrom, 0.02);
  const at = (size) => data.nodes.reduce((a, b) => (Math.abs(b.size - size) < Math.abs(a.size - size) ? b : a));
  near(at(1).frequency, data.preferred.frequency, 5e-3);
  assert.ok(at(2).frequency > at(1).frequency && at(3).frequency > at(2).frequency, "a drop above its size turns faster");

  // Every profile carries the charge of its size: Q_1 = N_1 - N_3, N_i = omega_i integral f_i^2.
  assert.ok(data.profiles.some((profile) => profile.size === 1));
  assert.ok(Math.min(...data.profiles.map((profile) => profile.size)) <= 0.15);
  for (const profile of data.profiles) {
    const squares = profile.envelopes.map((values) => values.reduce((sum, value, j) => sum + 2 * Math.PI * (j + 0.5) * profile.spacing ** 2 * value * value, 0));
    near(profile.frequencies[0] * squares[0] - profile.frequencies[2] * squares[2], profile.size * data.preferred.charge, 5e-3);
    assert.ok(Math.abs(profile.frequencies[0] + profile.frequencies[1] + profile.frequencies[2]) < 1e-4);
    assert.ok(profile.envelopes.every((values) => values.at(-1) < 1e-4 * Math.max(...values)), "a profile ends in its tail");
  }
});

test("a slider takes its value from the place of the pointer and snaps to the value it opened at", () => {
  const bond = { min: 0.5, max: 1.5, step: 0.01, home: 1 };
  assert.equal(valueAt(0, bond), 0.5);
  assert.equal(valueAt(1, bond), 1.5);
  assert.equal(valueAt(-3, bond), 0.5, "a pointer beyond the pill stays at its end");
  assert.equal(valueAt(7, bond), 1.5);
  assert.equal(valueAt(0.82, bond), 1.32);
  assert.equal(valueAt(0.333, bond), 0.83, "the value keeps to the steps of the slider");
  // Near the opening value the slider returns to it exactly.
  assert.equal(valueAt(0.515, bond), 1);
  assert.equal(valueAt(0.48, bond), 1);
  assert.notEqual(valueAt(0.55, bond), 1);
  const repulsion = { min: 0, max: 4, step: 0.05, home: 1 };
  assert.equal(valueAt(0.262, repulsion), 1);
  assert.equal(valueAt(0.6, repulsion), 2.4);
  // A slider that opened at an end snaps to that end.
  assert.equal(valueAt(0.02, { min: -1, max: 1, step: 0.02, home: -1 }), -1);
  assert.equal(valueAt(0.98, { min: 0.1, max: 1, step: 0.05, home: 1 }), 1);
  assert.equal(valueAt(0.7, { min: 0, max: 3, step: 1, home: 0 }), 2);
});

test("the bug report opens the bug form of the repository with what the page knows", () => {
  const lines = ["Page: https://example.org/", "Field: 2 drops (1.00x, 0.52x)", "Settings: Bond 1.2x & more"];
  const address = new URL(reportAddress("Main page: ", lines));
  assert.equal(address.origin + address.pathname, "https://github.com/DenBraun/Onto2D/issues/new");
  assert.equal(address.searchParams.get("title"), "[Bug]: Main page: ");
  assert.equal(address.searchParams.get(TEMPLATE.field), lines.join("\n"), "the lines arrive as they were written");
  // The form exists, has that field and starts its titles the same way.
  const form = read(`.github/ISSUE_TEMPLATE/${address.searchParams.get("template")}`);
  assert.match(form, new RegExp(`^    id: ${TEMPLATE.field}$`, "m"));
  assert.match(form, /^title: "\[Bug\]: "$/m);
  // Without the script the link still opens the form.
  assert.ok(read("index.html").includes(`id="drops-report" href="https://github.com/DenBraun/Onto2D/issues/new?template=${TEMPLATE.file}" target="_blank" rel="noopener noreferrer"`));
});

test("the page offers every element that its script asks for", () => {
  const page = read("index.html");
  const script = read("apps/drops/drops.js");
  const ids = new Set([...script.matchAll(/\$\("#([a-z-]+)"\)/g)].map((match) => match[1]));
  assert.ok(ids.size >= 8);
  for (const id of ids) assert.equal(page.split(`id="${id}"`).length, 2, `#${id} must be on the page once`);
  for (const [, id] of page.matchAll(/id="(drops-[a-z-]+)"/g)) assert.ok(ids.has(id), `#${id} is on the page but the script does not use it`);
  for (const selector of [".drops-controls", ".drops-play"]) assert.ok(page.includes(`class="${selector.slice(1)}"`), selector);
  // Every slider is a pill with its name, its value and a range input, and opens at the value that the page shows.
  const sliders = [...page.matchAll(/<label class="drops-slider"><span>([^<]+)<\/span><span class="drops-value" id="(drops-[a-z]+)-value" aria-hidden="true">([^<]+)<\/span><input type="range" id="(drops-[a-z]+)" min="([-\d.]+)" max="([-\d.]+)" step="([\d.]+)" value="([-\d.]+)"><\/label>/g)]
    .map(([, name, valueOf, shown, id, min, max, step, value]) => ({ name, valueOf, shown, id, min: Number(min), max: Number(max), step: Number(step), value: Number(value) }));
  assert.deepEqual(sliders.map((slider) => slider.name), ["New drop", "Twist", "Repulsion", "Bond", "Squeeze", "Tilt", "Time"]);
  assert.equal(page.split('class="drops-slider"').length - 1, sliders.length, "every slider is written the same way");
  const slider = Object.fromEntries(sliders.map((entry) => [entry.id.slice(6), entry]));
  for (const entry of sliders) {
    assert.equal(entry.valueOf, entry.id, `${entry.name} shows its own value`);
    assert.ok(entry.min < entry.max && entry.value >= entry.min && entry.value <= entry.max, entry.name);
  }
  // The charge of a new drop runs over the powers of ten, from a tenth of the preferred charge to ten of them, and starts at a tenth.
  assert.deepEqual([slider.seed.min, slider.seed.max, slider.seed.value, slider.seed.shown], [-1, 1, -1, "0.1&times;"]);
  assert.match(script, /10 \*\* value/);
  // The field opens as the model of the study: its own repulsion and closure, a level plane, an open frame, full pace, no twist.
  for (const name of ["repulsion", "bond", "tempo"]) assert.deepEqual([slider[name].value, slider[name].shown], [1, "1&times;"], name);
  for (const name of ["tilt", "twist", "squeeze"]) assert.equal(slider[name].value, 0, name);
  assert.ok(slider.tilt.min === -slider.tilt.max && slider.tempo.max === 1 && slider.tempo.min > 0);
  assert.ok(Number.isInteger(slider.twist.max) && slider.twist.step === 1);

  // Every module of the page asks for the others at the revision of the page, and they exist.
  const revision = page.match(/apps\/drops\/drops\.js\?v=(\d{8}\.\d+)/)[1];
  const root = new URL("../../apps/drops/", import.meta.url);
  // Paths with forward slashes on every system: Windows lists them with back slashes.
  const modules = readdirSync(root, { recursive: true }).map((file) => String(file).replaceAll("\\", "/")).filter((file) => file.endsWith(".js")).sort();
  assert.ok(modules.includes("drops.js") && modules.includes("cell.js") && modules.includes("view/camera.js"));
  for (const file of modules) {
    for (const [, target, used] of read(`apps/drops/${file}`).matchAll(/["'](\.{1,2}\/[\w./-]+\.js(?:on)?)(?:\?v=(\d{8}\.\d+))?["']/g)) {
      assert.ok(existsSync(new URL(target, new URL(file, root))), `${file} asks for ${target}, which does not exist`);
      // The reference kernel also runs under Node, where a revision has no use.
      if (!file.startsWith("field/kernel") && !file.startsWith("field/fft")) assert.equal(used, revision, `${file} asks for ${target} at another revision`);
    }
  }
  assert.match(page, new RegExp(`assets/css/drops\\.css\\?v=${revision.replace(".", "\\.")}`));
});
