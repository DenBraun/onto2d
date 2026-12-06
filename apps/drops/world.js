// The world of the page: the fields on the graphics card, the drops that the
// tracker reads from them, the wall around them, and the wells and the pour
// of the hands.

import { createGpuField } from "./field/gpu.js?v=20261205.6";
import { createDropTracker } from "./field/tracker.js?v=20261205.6";
import { createPace } from "./pace.js?v=20261205.6";
import { fitView, planeShape } from "./view/camera.js?v=20261205.6";
import { createRenderer } from "./view/renderer.js?v=20261205.6";

/** Length of the grid kept outside the window on every side: room for an open wall and the rim behind it that damps waves. */
export const RIM = 10;

const STEPS_PER_SECOND = 600; // 60 units of the model's time in a second
const STEPS = { fewest: 3, most: 20 }; // in one frame
const READ_EVERY = 3; // frames between two readings of the drops
const LONG_SIDE = 512, SHORT_SIDE = 256; // cells of the grid
const TILT = 0.003; // rise of the potential for a unit of length at the full tilt of the plane

/**
 * @param {WebGL2RenderingContext} gl
 * @param {object} data the page data of the plane study (data/field.json)
 * @param {number} aspect width over height of the window; the long side of the grid lies along the long side of its view
 * @param {number} [refresh] seconds between two frames of the idle screen
 */
export function createWorld(gl, data, aspect, refresh) {
  const { spacing, timeStep, divide } = data.grid;
  const landscape = planeShape(aspect) >= 1;
  const width = landscape ? LONG_SIDE : SHORT_SIDE, height = landscape ? SHORT_SIDE : LONG_SIDE;
  const field = createGpuField(gl, { width, height, spacing, timeStep, divide, model: data.model });
  const renderer = createRenderer(gl, { width, height, spacing, timeStep });
  const tracker = createDropTracker({ width: width / divide, height: height / divide, spacing: spacing * divide, unitCharge: data.preferred.charge });
  const blocks = (width / divide) * (height / divide);
  const numbers = new Float32Array(4 * blocks), fields = new Float32Array(4 * blocks);
  const pace = createPace({ stepsPerSecond: STEPS_PER_SECOND, ...STEPS, refresh });
  let frame = 0;
  let due = 0; // share of a step that a slowed field has not taken yet

  const world = {
    preferred: data.preferred,
    extent: { width: width * spacing, height: height * spacing },
    /** The part of the plane in the window: { visibleWidth, visibleHeight }. */
    view: null,
    /** The wall as the field and the picture use it; at first there is none. */
    wall: { halfWidth: 1e6, halfHeight: 1e6, corner: 0, softness: 1, height: 0, damping: 0, visible: 0, x: 0, y: 0 },
    drops: [],
    time: 0,
    /** Units of the model's time in a second at full pace: also the length that a wave can run in a second. */
    rate: STEPS_PER_SECOND * timeStep,
    paused: false,
    /** The pace of the field as a share of its full pace, up to 1. */
    tempo: 1,
    /** The strengths of the repulsion and of the closure, as multiples of those of the model. */
    repulsion: 1,
    bond: 1,
    /** The tilt of the plane inside the wall: -1 lowers the right side as far as it goes, 1 the left side. */
    tilt: 0,
    wells: [], // {x, y, radius, depth}: where the hands hold
    pour: null, // {x, y, radius, rate}: where a hand pours charge in, or null

    /** Most steps of the field in a frame at present. */
    get budget() {
      return pace.budget;
    },

    /**
     * Whether the grid still lies well for a window of this shape. A window
     * that was turned onto its other side needs a new world.
     */
    suits(shape) {
      return landscape ? planeShape(shape) > 0.8 : planeShape(shape) < 1.25;
    },

    /** Fits the view to the shape of the window. */
    resize(shape) {
      world.view = fitView(world.extent.width - 2 * RIM, world.extent.height - 2 * RIM, shape);
    },

    clear() {
      field.clear();
      tracker.reset();
      Object.assign(world, { drops: [], wells: [], pour: null, time: 0 });
    },

    /**
     * Places a circular drop of a size (in preferred charges) at (x, y): the
     * node of the study that is nearest in size, a little higher or lower. A
     * drop of more charge than the largest of those nodes is that node laid
     * wider, as dense as it is. `twist` turns the phase of the first wave
     * that many times around the drop.
     */
    plant(size, { x, y, phases = [2 * Math.PI * Math.random(), 2 * Math.PI * Math.random()], twist = 0 }) {
      const profile = data.profiles.reduce((a, b) => (Math.abs(Math.log(b.size / size)) < Math.abs(Math.log(a.size / size)) ? b : a));
      const share = size / profile.size, beyond = share > 1 && profile === data.profiles.at(-1);
      field.plant(profile, { x, y, phases, amplitude: beyond ? 1 : Math.sqrt(share), widen: beyond ? Math.sqrt(share) : 1, twist });
    },

    /** The drop under a place, or null. */
    dropAt(x, y) {
      let best = null, least = Infinity;
      for (const drop of world.drops) {
        const away = Math.hypot(drop.x - x, drop.y - y);
        if (away < 1.2 * drop.radius + 2 && away < least) {
          best = drop;
          least = away;
        }
      }
      return best;
    },

    /**
     * Reads the drops from the fields now. Returns what happened to them
     * since the last reading (see the tracker).
     */
    look() {
      field.readSummary(numbers, fields);
      const { drops, events } = tracker.update(numbers, fields, world.time);
      world.drops = drops;
      return events;
    },

    /**
     * Advances the fields by the time of one frame and, every few frames,
     * reads the drops. Returns what happened to the drops since the last
     * reading, or an empty list. A paused world stands still and is not read.
     */
    advance(seconds) {
      if (world.paused) return [];
      frame += 1;
      // A reading waits for the graphics card. It comes before the steps of
      // this frame are asked for: those of the last frame are done by now.
      const events = frame % READ_EVERY === 0 ? world.look() : [];
      due += world.tempo * pace.steps(seconds);
      const steps = Math.floor(due);
      due -= steps;
      if (steps > 0) {
        field.step(steps, { repulsion: world.repulsion * data.model.repulsionStrength, bond: world.bond * data.model.lambda, tilt: world.tilt * TILT,
          wall: world.wall, pointers: world.wells, pour: world.pour });
      }
      world.time += steps * timeStep;
      return events;
    },

    /** Draws the fields; `seconds` is the time of the page. */
    draw(seconds) {
      renderer.draw(field.textures(), world.view, { wall: world.wall, turn: world.preferred.frequency * world.time, clock: world.time, time: seconds });
    },

    /** Gives the fields and the picture back to the graphics card. The world cannot be used afterwards. */
    dispose() {
      field.dispose();
      renderer.dispose();
    }
  };
  world.resize(aspect);
  return world;
}

/**
 * Distance of a place (x, y) from a wall, positive outside it: the rounded
 * box of the field and of the picture.
 */
export function beyondWall(wall, x, y) {
  const qx = Math.abs(x - wall.x) - (wall.halfWidth - wall.corner), qy = Math.abs(y - wall.y) - (wall.halfHeight - wall.corner);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - wall.corner;
}
