// The cell: the frame around the drops. At rest it lies beyond the edge of
// the window, so the field looks open. Squeezing brings it in from all sides
// and presses the drops together; shaking swings it. Slow waves stay inside
// with the drops; waves fast enough to climb the wall die out behind it.
//
// The cell moves in the time of the field: while the field stands still the
// wall waits, and a field that runs slowly has a wall that moves slowly.

/** At rest the frame lies this far outside the window. */
export const BEYOND = 4;
/** The sides of the cell at full squeeze, as a share of its sides at rest. */
export const TIGHTEST = 0.55;
/** A lump of less than this share of the preferred charge is not counted as a drop. */
export const SMALLEST = 0.08;

const WALL = { height: 3, softness: 3, damping: 0.6 };
const CORNER = { open: 6, tight: 18, share: 0.45 }; // an open cell keeps its corners out of the window; no corner is longer than this share of a half side
const EASE = 1.5; // share of the way to the chosen squeeze that the cell moves in a second
const FOLLOW = { share: 3, pace: 0.35 }; // an open cell moves this share of the way to a window that changed in a second, no faster than this share of the speed of the waves
const SHAKE = { seconds: 1.4, reach: 5, turns: 4 };

/**
 * @param {object} world
 */
export function createCell(world) {
  let squeeze = 0, chosen = 0;
  let shaking = 0; // seconds of the shake that are left
  let open = null; // half sides of the open cell: those of the window and a little more

  // Moves the cell by `seconds` and writes the wall of the world.
  function lay(seconds) {
    const { wall, view } = world;
    const around = { halfWidth: 0.5 * view.visibleWidth + BEYOND, halfHeight: 0.5 * view.visibleHeight + BEYOND };
    // A window that changed is followed at a pace that drops can keep, so that the wall pushes them and does not run over them.
    const toward = (from, to) => from + Math.sign(to - from) * Math.min(Math.abs(to - from), seconds * Math.min(FOLLOW.share * Math.abs(to - from), FOLLOW.pace * world.rate));
    open = open ? { halfWidth: toward(open.halfWidth, around.halfWidth), halfHeight: toward(open.halfHeight, around.halfHeight) } : around;
    squeeze += (chosen - squeeze) * Math.min(1, EASE * seconds);
    shaking = Math.max(0, shaking - seconds);
    const scale = 1 - (1 - TIGHTEST) * squeeze;
    const done = 1 - shaking / SHAKE.seconds; // share of a shake that has passed
    const swing = SHAKE.reach * Math.sin(Math.PI * done), turn = 2 * Math.PI * SHAKE.turns * done;
    const halfWidth = scale * open.halfWidth, halfHeight = scale * open.halfHeight;
    Object.assign(wall, WALL, {
      halfWidth,
      halfHeight,
      corner: Math.min(CORNER.open + (CORNER.tight - CORNER.open) * squeeze, CORNER.share * Math.min(halfWidth, halfHeight)),
      visible: 1,
      x: shaking > 0 ? swing * Math.cos(turn) : 0,
      y: shaking > 0 ? swing * Math.sin(1.7 * turn) : 0
    });
  }

  return {
    /** Opens the cell at once; it starts empty. */
    start() {
      squeeze = 0;
      chosen = 0;
      shaking = 0;
      open = null;
      lay(0);
    },

    /** Chooses how far the cell is squeezed: 0 open, 1 tightest. The cell follows smoothly. */
    squeezeTo(value) {
      chosen = Math.min(1, Math.max(0, value));
    },

    /** Swings the cell around its place once. */
    shake() {
      shaking = SHAKE.seconds;
    },

    /** Moves the wall by the seconds that the field played in a frame. */
    frame(seconds) {
      lay(seconds);
    },

    /** The drops in the cell, without the lumps that are too small to count. */
    drops() {
      return world.drops.filter((drop) => drop.size >= SMALLEST);
    }
  };
}
