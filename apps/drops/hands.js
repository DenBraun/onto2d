// The hands of the player: tweezers. Every pointer on the field holds a well
// that carries the drop under it. The well follows the pointer no faster
// than a drop can move: waves have a largest speed, and a well that outruns
// it tears the drop or leaves it behind. A held drop also swings in its well
// like a pendulum, and a well that starts or stops at once would set it
// swinging until it tears. So the well makes half of every move at once and
// the other half one swing later: the two pushes cancel, and the drop
// arrives at rest. A mouse that only moves over the field points at the drop
// under it. The hands move in the time of the field: while it stands still,
// a well neither closes nor opens.
//
// A hand pressed on the empty plane inside the frame creates a node there, of
// the charge and the twist that the page chose for new drops, and in step
// with the other new drops if the page chose so. A hand held still on a drop
// fills it after a moment. Once a hand moves, it only carries until it is
// lifted.

import { GRIP_HEIGHT, planeAt } from "./view/camera.js?v=20261205.6";
import { beyondWall } from "./world.js?v=20261205.6";

const WELL = { depth: 0.16, radius: 5 }; // in the potential of the fields
const GRIP = 0.15; // seconds of play in which a well closes on a drop and lets it go
const PACE = 0.35; // largest speed of a well, in units of the speed of the waves
// Half of the period at which a held drop swings in its well, in units of
// the model's time: `base + perSize * size` for a drop of a size in preferred
// charges. Measured on this page for sizes from a half to two.
const SWING = { base: 26, perSize: 22 };
const MOST_HANDS = 4;
// The fields under a pouring hand grow at the rate FLOW / size in a unit of
// the model's time, so that a drop gains charge evenly, whatever its size.
const FLOW = 0.009;
const LEAST_SIZE = 0.25; // the rate grows no further below this size
const KEPT_IN = 3; // a node is created only this far inside the frame or farther
const REST = 0.5; // seconds of play that a hand is held still on a drop before it fills it
const SLIP = 8; // pixels that a pointer may move and still be held still
const FULL = 40; // no node is created and no charge is poured while the drops hold this many preferred charges

// The place on a trail [{at, x, y}] at a time; entries before that time are dropped from the trail.
function placeAt(trail, time) {
  while (trail.length > 1 && trail[1].at <= time) trail.shift();
  const [a, b] = trail;
  if (!b || time <= a.at) return a;
  const t = (time - a.at) / (b.at - a.at);
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

/**
 * @param {HTMLCanvasElement} canvas
 */
export function createHands(canvas) {
  // A hand is {u, v, x, y, grip, lead, trail, clock, swing, pressed, moved}:
  // where its pointer is in the window, in shares of the sides from the
  // middle; where its well is on the plane; the place that goes straight for
  // the pointer (the lead) and its way so far; the seconds that the hand has
  // played; half of the swing of the drop that it took, in seconds of play;
  // where in the window it was pressed, in pixels; and whether it moved since.
  const held = new Map(); // pointer id -> hand
  let leaving = []; // hands that were lifted, while their wells fade
  let hover = null; // {u, v} of a mouse on the field, pressed or not
  let seed = { size: 1, twist: 0, together: false }; // a new node: its charge in preferred charges, the turns of its phase around it, whether it is in step with the others

  const spot = (event) => {
    const box = canvas.getBoundingClientRect();
    return { u: (event.clientX - box.left) / box.width - 0.5, v: 0.5 - (event.clientY - box.top) / box.height };
  };

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    // The keys of the page belong to the field again, not to the button that was used last.
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur();
    canvas.setPointerCapture(event.pointerId);
    held.set(event.pointerId, { ...spot(event), x: null, y: null, grip: 0, lead: null, trail: [], clock: 0, swing: null,
      pressed: { x: event.clientX, y: event.clientY }, moved: false });
    canvas.classList.add("is-holding");
  });
  canvas.addEventListener("pointermove", (event) => {
    const at = spot(event);
    if (event.pointerType === "mouse") hover = at;
    const hand = held.get(event.pointerId);
    if (!hand) return;
    Object.assign(hand, at);
    if (Math.hypot(event.clientX - hand.pressed.x, event.clientY - hand.pressed.y) > SLIP) hand.moved = true;
  });
  canvas.addEventListener("pointerleave", () => {
    hover = null;
  });
  const lift = (event) => {
    const hand = held.get(event.pointerId);
    if (!hand) return;
    leaving.push(hand);
    held.delete(event.pointerId);
    if (held.size === 0) canvas.classList.remove("is-holding");
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(type, lift);
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  return {
    /**
     * Chooses the nodes that a press creates: `size` is their charge in
     * preferred charges and `twist` the turns of their phase around them;
     * nodes created `together` start at the phase that a drop of the preferred
     * charge has by then, so that they are in step with each other.
     */
    sow({ size, twist = 0, together = false }) {
      seed = { size, twist, together };
    },

    /** Lets go of everything at once. */
    release() {
      held.clear();
      leaving = [];
      canvas.classList.remove("is-holding");
    },

    /**
     * Sets the wells and the pour of a world for a frame in which the field
     * plays `seconds`, and creates the nodes of new hands on the empty plane.
     * Returns the drop that the player points at (the one under the first
     * hand, else the one under the mouse, or null), whether a hand would pour
     * but the drops hold all the charge they may, and whether a node was
     * created. A world that stands still gets its nodes as well.
     */
    apply(world, seconds) {
      // A pointer picks the place of the plane under the middle height of a body.
      const reach = (at) => planeAt(world.view, at.u, at.v, GRIP_HEIGHT);
      const step = Math.min(1, seconds / GRIP);
      const walk = PACE * world.rate * seconds;
      const room = world.drops.reduce((sum, drop) => sum + drop.size, 0) < FULL;
      let created = false;
      // A new hand, also one that was lifted already (a quick click), takes its place and creates its node.
      for (const hand of [...held.values(), ...leaving]) {
        if (hand.lead) continue;
        const to = reach(hand);
        hand.lead = { ...to };
        Object.assign(hand, to);
        if (room && !world.dropAt(to.x, to.y) && beyondWall(world.wall, to.x, to.y) < -KEPT_IN) {
          const turn = world.preferred.frequency * world.time;
          world.plant(seed.size, { ...to, twist: seed.twist, phases: seed.together ? [turn, turn] : undefined });
          created = true;
        }
      }
      for (const hand of held.values()) {
        const to = reach(hand);
        hand.grip = Math.min(1, hand.grip + step);
        const { lead } = hand;
        const away = Math.hypot(to.x - lead.x, to.y - lead.y);
        if (away > 0) {
          const share = Math.min(1, walk / away);
          lead.x += share * (to.x - lead.x);
          lead.y += share * (to.y - lead.y);
        }
        if (seconds > 0) {
          hand.clock += seconds;
          hand.trail.push({ at: hand.clock, x: lead.x, y: lead.y });
        }
        if (hand.swing === null) {
          const drop = world.dropAt(hand.x, hand.y);
          if (drop) hand.swing = (SWING.base + SWING.perSize * drop.size) / world.rate;
        }
        // The well stands midway between the lead and the place where the lead was one swing ago.
        const before = hand.trail.length ? placeAt(hand.trail, hand.clock - (hand.swing ?? (SWING.base + SWING.perSize) / world.rate)) : lead;
        hand.x = 0.5 * (lead.x + before.x);
        hand.y = 0.5 * (lead.y + before.y);
      }
      for (const hand of leaving) hand.grip -= step;
      leaving = leaving.filter((hand) => hand.grip > 0);
      world.wells = [...held.values(), ...leaving].slice(0, MOST_HANDS)
        .map((hand) => ({ x: hand.x, y: hand.y, radius: WELL.radius, depth: hand.grip * WELL.depth }));

      // The pour of the first hand that is held still on a drop.
      let pour = null, full = false;
      for (const hand of held.values()) {
        const drop = hand.moved || hand.clock < REST ? null : world.dropAt(hand.x, hand.y);
        if (!drop || pour) continue;
        if (!room) {
          full = true;
          continue;
        }
        pour = { x: hand.x, y: hand.y, radius: Math.max(4, 0.8 * drop.radius), rate: FLOW / Math.max(LEAST_SIZE, drop.size) };
      }
      world.pour = pour;
      const at = held.values().next().value ?? (hover && reach(hover));
      return { drop: at ? world.dropAt(at.x, at.y) : null, full, created };
    }
  };
}
