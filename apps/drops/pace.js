// The pace of the field: how many steps of the model fit into a frame.
//
// The field should run at a fixed number of steps in a second, whatever the
// screen: a screen with fewer frames in a second gets more steps in each. A
// graphics card that cannot keep up gets fewer steps, so that the picture
// stays smooth and the field runs more slowly. The two are told apart by
// trying: steps are taken away while many frames are late, and if frames stay
// long with the fewest steps, the steps were not the reason and the screen
// itself is taken to be that slow. One long frame changes nothing, and the
// steps of a frame that the screen missed are not made up for: a burst of
// steps would make the next frame late as well. No DOM access.

const CHECK = 30; // frames in one look at the pace
const WARM_UP = 10; // first frames that are not counted: the page is still settling
const PATIENCE = 600; // frames before the number of steps is raised again after it was lowered
const KEPT = 0.75; // share of the steps that is kept when they are too many
const LATE = 1.4; // a frame this many times longer than the frame of the screen is late
const MANY = 0.25; // with a larger share of late frames the steps are too many
const FEW = 0.1; // with no larger share of late frames there is room for a step more

/**
 * @param {object} options
 * @param {number} options.stepsPerSecond the pace that the field should keep
 * @param {number} options.fewest fewest steps in a frame
 * @param {number} options.most most steps in a frame
 * @param {number} [options.refresh] seconds between two frames of the idle screen
 */
export function createPace({ stepsPerSecond, fewest, most, refresh = 1 / 60 }) {
  // The steps that a frame of the screen needs to keep the pace; a frame that was measured a little long needs no step more.
  const needed = () => Math.min(most, Math.max(fewest, Math.ceil(stepsPerSecond * refresh - 0.1)));
  let budget = needed();
  const recent = []; // lengths of the frames since the last look, in seconds
  let owed = 0; // steps that are due and not yet taken
  let frames = 0;
  let lowered = -PATIENCE; // frame at which the number of steps was last lowered
  let trial = null; // while steps are taken away: the length of a frame before the first was

  function adjust() {
    recent.sort((a, b) => a - b);
    const typical = recent[recent.length >> 1];
    if (typical < refresh) {
      // The screen is faster than it seemed.
      refresh = typical;
      budget = Math.min(budget, needed());
    }
    const late = recent.filter((length) => length > LATE * refresh).length / recent.length;
    if (late <= FEW) {
      trial = null;
      if (budget < needed() && frames - lowered > PATIENCE) budget += 1;
    } else if (late > MANY) {
      if (budget > fewest) {
        trial = trial ?? typical;
        budget = Math.max(fewest, Math.floor(KEPT * budget));
        lowered = frames;
      } else if (trial === null) {
        trial = typical;
      } else if (typical > LATE * refresh && typical > 0.9 * trial) {
        // Fewer steps did not shorten the frames: the screen itself shows fewer frames now.
        refresh = typical;
        budget = needed();
        trial = null;
      }
    }
    recent.length = 0;
  }

  return {
    /** Most steps that a frame gets at present. */
    get budget() {
      return budget;
    },

    /** Takes the length of a frame in seconds and returns the number of steps for it. */
    steps(seconds) {
      const length = Math.min(0.1, Math.max(0.002, seconds));
      frames += 1;
      if (frames > WARM_UP) recent.push(length);
      if (recent.length === CHECK) adjust();
      owed = Math.min(owed + stepsPerSecond * length, budget + 1);
      const steps = Math.min(budget, Math.floor(owed));
      owed -= steps;
      return steps;
    }
  };
}
