// The Drops page: a live field of the Level-0 model in a plane. This file
// joins the parts: the world (fields, drops, wall), the cell that squeezes
// and shakes them, the hands of the player, the sound, the controls, the tag
// at the drop that the player points at, and the invitation in the middle of
// an empty field.

import { createCell, SMALLEST } from "./cell.js?v=20261205.3";
import { supportsField } from "./field/gpu.js?v=20261205.3";
import { createHands } from "./hands.js?v=20261205.3";
import { createSound } from "./sound/synth.js?v=20261205.3";
import { BODY_HEIGHT, windowOf } from "./view/camera.js?v=20261205.3";
import { createWorld } from "./world.js?v=20261205.3";

const DATA = new URL("./data/field.json?v=20261205.3", import.meta.url);
const SHARPEST = 2; // most canvas pixels per CSS pixel
const MOST_PIXELS = 3.7e6; // of the canvas; a larger window is drawn coarser
const TAG = { gap: 10, edge: 8, follow: 0.4 }; // pixels between a drop and its tag, pixels kept from the edges, share of the way moved in a frame
const WORDS = { unit: " the charge it prefers", full: " the charge it prefers; the field is full" }; // after the number of the tag
const $ = (selector) => document.querySelector(selector);

function show(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

// The shortest of a few frames of the idle page, in seconds: what the screen allows.
function screenFrame(count = 8) {
  return new Promise((resolve) => {
    let last = null, shortest = Infinity, seen = 0;
    const tick = (now) => {
      if (last !== null) shortest = Math.min(shortest, (now - last) / 1000);
      last = now;
      seen += 1;
      if (seen > count) resolve(Math.min(1 / 20, Math.max(1 / 240, shortest)));
      else window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  });
}

// Where the tag of a drop can go, in shares of the sides of the window: `u`
// across, `over` just above the picture of the drop and `under` just below it.
function tagPlaces(view, drop) {
  const stretch = Math.sqrt(1 + drop.elongation);
  const reach = drop.radius * Math.hypot(stretch * Math.sin(drop.angle), Math.cos(drop.angle) / stretch); // of the body, toward the camera and away from it
  const far = windowOf(view, drop.x, drop.y + reach, 0.2 * BODY_HEIGHT), near = windowOf(view, drop.x, drop.y - reach);
  return { u: far.u, over: far.v, under: near.v };
}

async function main() {
  const canvas = $("#drops-field");
  const squeeze = $("#drops-squeeze"), soundButton = $("#drops-sound"), pauseButton = $("#drops-pause");
  const status = $("#drops-status"), tag = $("#drops-tag"), invite = $("#drops-invite");
  let running = true;

  // Shows the note in the middle of the page in place of the field; without a reason, the note as the page wrote it.
  function fail(title, reason) {
    running = false;
    const message = $("#drops-message");
    if (title) {
      message.querySelector("h2").textContent = title;
      message.querySelector("span").textContent = reason;
    }
    message.hidden = false;
    for (const element of [$(".drops-controls"), $(".drops-play"), tag, invite]) element.hidden = true;
  }

  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!supportsField(gl)) return fail();
  let data, refresh;
  try {
    const [response, frame] = await Promise.all([fetch(DATA), screenFrame()]);
    if (!response.ok) throw new Error(`The data of the field did not load (${response.status}).`);
    data = await response.json();
    refresh = frame;
  } catch (error) {
    console.error(error);
    return fail("The field did not start", "Its data did not load. Reload the page to try again.");
  }

  // A world for a window of a shape, or null when the graphics card refuses it.
  function worldFor(shape) {
    try {
      return createWorld(gl, data, shape, refresh);
    } catch (error) {
      console.error(error);
      fail("The field did not start", "The graphics card could not set it up.");
      return null;
    }
  }
  let world = worldFor(canvas.clientWidth / Math.max(1, canvas.clientHeight));
  if (!world) return;
  let cell = createCell(world);
  const hands = createHands(canvas);
  const sound = createSound(data.preferred);
  canvas.world = world; // for the console and for checks of the page
  let shown = false; // whether the picture of a field that stands still is already on the screen
  let clear = 0; // pixels at the top of the window that the logo, the menu and the buttons take

  function report(count) {
    show(status, `${count} ${count === 1 ? "drop" : "drops"}`);
    canvas.dataset.drops = String(count);
    invite.classList.toggle("is-gone", count > 0);
  }

  function start() {
    hands.release();
    world.clear();
    squeeze.value = "0";
    cell.start();
    report(0); // the field starts empty
    shown = false;
  }

  function resize() {
    const ratio = Math.min(SHARPEST, window.devicePixelRatio || 1, Math.sqrt(MOST_PIXELS / Math.max(1, canvas.clientWidth * canvas.clientHeight)));
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio)), height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    clear = Math.max($(".drops-top").getBoundingClientRect().bottom, $(".drops-controls").getBoundingClientRect().bottom) + TAG.edge;
    shown = false;
    if (world.suits(width / height)) return world.resize(width / height);
    // The window was turned onto its other side: the grid is laid along its
    // long side again, and the field starts over empty.
    const { paused } = world;
    world.dispose();
    const next = worldFor(width / height);
    if (!next) return;
    world = next;
    world.paused = paused;
    cell = createCell(world);
    canvas.world = world;
    start();
  }

  async function toggleSound() {
    if (sound.on) sound.stop();
    else await sound.start();
    soundButton.setAttribute("aria-pressed", String(sound.on));
  }
  function togglePause() {
    world.paused = !world.paused;
    pauseButton.setAttribute("aria-pressed", String(world.paused));
    shown = false;
  }

  // The charge of the drop that the player points at, shown just above the
  // drop, or just below it where the top of the window is taken; and when
  // a hand would pour into a field that is full, that it is.
  let tagged = null; // the top left corner of the tag, in pixels
  function label(drop, fresh, full) {
    tag.hidden = !drop;
    if (!drop) {
      tagged = null;
      return;
    }
    if (fresh || !tagged) show(tag.firstElementChild, `${drop.size.toFixed(2)}\u00d7`);
    const words = full ? WORDS.full : WORDS.unit;
    if (tag.lastChild.textContent !== words) tag.lastChild.textContent = words;
    const { u, over, under } = tagPlaces(world.view, drop);
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const box = { width: tag.offsetWidth, height: tag.offsetHeight };
    const above = (0.5 - over) * height - TAG.gap - box.height;
    const to = {
      x: Math.min(width - TAG.edge - box.width, Math.max(TAG.edge, (u + 0.5) * width - 0.5 * box.width)),
      y: above >= clear ? above : Math.min(height - TAG.edge - box.height, (0.5 - under) * height + TAG.gap)
    };
    tagged = tagged ? { x: tagged.x + TAG.follow * (to.x - tagged.x), y: tagged.y + TAG.follow * (to.y - tagged.y) } : to;
    tag.style.transform = `translate(${tagged.x.toFixed(1)}px, ${tagged.y.toFixed(1)}px)`;
  }

  squeeze.addEventListener("input", () => cell.squeezeTo(Number(squeeze.value)));
  $("#drops-shake").addEventListener("click", () => cell.shake());
  soundButton.addEventListener("click", toggleSound);
  pauseButton.addEventListener("click", togglePause);
  $("#drops-reset").addEventListener("click", start);
  window.addEventListener("keydown", (event) => {
    const from = event.target instanceof HTMLElement ? event.target.tagName : "";
    if (!running || event.repeat || from === "INPUT" || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === " " && from !== "BUTTON" && from !== "SUMMARY" && from !== "A") {
      event.preventDefault();
      togglePause();
    } else if (event.key.toLowerCase() === "m") {
      toggleSound();
    }
  });
  window.addEventListener("resize", () => {
    if (running) resize();
  });
  document.addEventListener("visibilitychange", () => sound.rest(document.hidden));
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    sound.stop();
    fail("The field stopped", "The graphics card let go of it. Reload the page to start again.");
  });

  resize();
  start();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) togglePause();

  let last = performance.now();
  let frames = 0;
  let played = 0; // seconds that the field played in the last frame, at its full pace
  function frame(now) {
    if (!running) return;
    const seconds = (now - last) / 1000;
    last = now;
    frames += 1;
    const { drop: pointed, full, created } = hands.apply(world, played);
    // A new node is read at once: it is pointed at, heard, and drawn also in a field that stands still.
    const met = created ? world.look() : [];
    if (created) {
      report(cell.drops().length);
      shown = false;
    }
    cell.frame(played);
    const before = world.time;
    const events = [...met, ...world.advance(seconds)];
    played = (world.time - before) / world.rate;
    const drops = cell.drops();
    const halfWidth = 0.5 * world.view.visibleWidth;
    for (const event of events) {
      if (event.drop.size >= SMALLEST) sound.play(event, halfWidth);
    }
    if (frames % 3 === 0) sound.update(world.paused ? [] : drops, halfWidth);
    if (frames % 10 === 0) report(drops.length);
    label(pointed, frames % 6 === 0, full);
    // A field that stands still is drawn once and then left on the screen.
    if (!world.paused || !shown) {
      world.draw(now / 1000);
      shown = world.paused;
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}

main();
