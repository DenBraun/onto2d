// Plays the recorded scenes of the Level-0 case: the density of the three
// fields in a plane through the symmetry axis, frame by frame. The data are
// axisymmetric, so the volume view turns each frame around its axis.

import { RAMP, RAMP_RGB, frameOf, rampColor, scaleBar, sceneExtent, viewHalfWidths } from "./level-zero-model.js?v=20261204.1";

const STAGE = RAMP[0]; // empty space
const STEPS = RAMP.length - 1;
const YAW = 0.42; // default turn of the camera around the vertical, in radians
const PITCH = 0.3; // default height of the camera above the axis
const FRAMES_PER_SECOND = 24;

const VERTEX = `
attribute vec2 aPosition;
varying vec2 vPosition;
void main() {
  vPosition = aPosition;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

// One ray per pixel through a cylinder around the axis. Samples are composited
// front to back; with the cut, the quarter towards the viewer is removed and
// the two cut faces show the section in flat colour.
const FRAGMENT = `
precision highp float;
varying vec2 vPosition;
uniform sampler2D uDensity;
uniform vec2 uExtent;
uniform float uRows;
uniform vec2 uHalfView;
uniform vec2 uAngles;
uniform float uSection;
uniform float uCut;
uniform float uStep;
uniform vec3 uRamp[${RAMP.length}];

float density(vec3 p) {
  float radius = length(p.yz);
  vec2 uv = vec2((p.x + uExtent.x) / (2.0 * uExtent.x), radius / uExtent.y);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
  uv.y = max(uv.y, 0.5 / uRows);
  return texture2D(uDensity, uv).r;
}

vec3 ramp(float value) {
  float position = clamp(value, 0.0, 1.0) * ${STEPS}.0;
  vec3 color = uRamp[0];
  for (int i = 0; i < ${STEPS}; i++) color = mix(color, uRamp[i + 1], clamp(position - float(i), 0.0, 1.0));
  return color;
}

void main() {
  vec2 screen = vPosition * uHalfView;
  if (uSection > 0.5) {
    gl_FragColor = vec4(ramp(density(vec3(screen.x, screen.y, 0.0))), 1.0);
    return;
  }
  float cy = cos(uAngles.x), sy = sin(uAngles.x), cp = cos(uAngles.y), sp = sin(uAngles.y);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 level = vec3(sy, 0.0, cy);
  vec3 toViewer = cp * level + sp * vec3(0.0, 1.0, 0.0);
  vec3 up = cp * vec3(0.0, 1.0, 0.0) - sp * level;
  vec3 origin = screen.x * right + screen.y * up + 4.0 * (uExtent.x + uExtent.y) * toViewer;
  vec3 dir = -toViewer;

  float a = dot(dir.yz, dir.yz);
  float b = dot(origin.yz, dir.yz);
  float c = dot(origin.yz, origin.yz) - uExtent.y * uExtent.y;
  float disc = b * b - a * c;
  vec3 color = vec3(0.0);
  float alpha = 0.0;
  if (a > 1e-6 && disc > 0.0) {
    float root = sqrt(disc);
    float near = (-b - root) / a;
    float far = (-b + root) / a;
    if (abs(dir.x) > 1e-6) {
      float t0 = (-uExtent.x - origin.x) / dir.x;
      float t1 = (uExtent.x - origin.x) / dir.x;
      near = max(near, min(t0, t1));
      far = min(far, max(t0, t1));
    }
    if (far > near) {
      float dt = (far - near) / 112.0;
      bool opened = false;
      vec3 light = normalize(0.35 * right + 0.75 * up + 0.55 * toViewer);
      for (int i = 0; i < 112; i++) {
        float t = near + (float(i) + 0.5) * dt;
        vec3 p = origin + t * dir;
        if (uCut > 0.5 && p.y > 0.0 && p.z > 0.0) { opened = true; continue; }
        if (opened) {
          opened = false;
          // The ray leaves the removed quarter through one of its two faces:
          // take the density exactly on that face, a little dimmer on the level one.
          float hit = t;
          float face = 1.0;
          float ty = abs(dir.y) > 1e-6 ? -origin.y / dir.y : -1.0;
          float tz = abs(dir.z) > 1e-6 ? -origin.z / dir.z : -1.0;
          if (ty > t - dt && ty <= t) { hit = ty; face = 0.84; }
          if (tz > t - dt && tz <= t && tz < hit) { hit = tz; face = 1.0; }
          float onFace = density(origin + hit * dir);
          if (onFace > 0.035) {
            color += (1.0 - alpha) * ramp(onFace) * face;
            alpha = 1.0;
            break;
          }
        }
        float value = density(p);
        float weight = smoothstep(0.10, 0.26, value) * (0.5 + 2.5 * value);
        float opacity = 1.0 - exp(-1.6 * weight * dt);
        if (opacity > 0.004) {
          float radius = max(length(p.yz), 1e-4);
          vec3 outward = vec3(0.0, p.y, p.z) / radius;
          float along = density(p + vec3(uStep, 0.0, 0.0)) - density(p - vec3(uStep, 0.0, 0.0));
          float across = density(p + uStep * outward) - density(p - uStep * outward);
          vec3 gradient = along * vec3(1.0, 0.0, 0.0) + across * outward;
          float size = length(gradient);
          vec3 normal = size > 1e-5 ? -gradient / size : toViewer;
          // Wrapped light: the side turned away from the lamp stays readable.
          float lit = 0.42 + 0.58 * (0.5 + 0.5 * dot(normal, light));
          float rim = pow(1.0 - max(0.0, dot(normal, toViewer)), 3.0);
          vec3 shade = ramp(0.38 + 0.56 * value) * lit + 0.10 * rim * uRamp[${STEPS}];
          color += (1.0 - alpha) * opacity * shade;
          alpha += (1.0 - alpha) * opacity;
          if (alpha > 0.985) break;
        }
      }
    }
  }
  gl_FragColor = vec4(color + (1.0 - alpha) * uRamp[0], 1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function volumeRenderer(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }
  const at = Object.fromEntries(["uExtent", "uRows", "uHalfView", "uAngles", "uSection", "uCut", "uStep"].map((name) => [name, gl.getUniformLocation(program, name)]));
  gl.uniform3fv(gl.getUniformLocation(program, "uRamp[0]"), RAMP_RGB.flat().map((channel) => channel / 255));
  return (frame, scene, view) => {
    const { length, radius } = sceneExtent(scene);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, scene.columns, scene.rows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, frame);
    gl.uniform2f(at.uExtent, 0.5 * length, radius);
    gl.uniform1f(at.uRows, scene.rows);
    gl.uniform2f(at.uHalfView, view.halfWidth, view.halfWidth * canvas.height / canvas.width);
    gl.uniform2f(at.uAngles, view.yaw, view.pitch);
    gl.uniform1f(at.uSection, view.section ? 1 : 0);
    gl.uniform1f(at.uCut, view.cut ? 1 : 0);
    gl.uniform1f(at.uStep, scene.spacing);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

// Without WebGL: the section only, one pixel per recorded cell, scaled up by the canvas.
function sectionRenderer(canvas) {
  const context = canvas.getContext("2d");
  const buffer = document.createElement("canvas");
  const bufferContext = buffer.getContext("2d");
  // One packed pixel per density byte, in the byte order of the image data.
  const bytes = new Uint8ClampedArray(4 * 256);
  for (let value = 0; value < 256; value += 1) bytes.set([...rampColor(value / 255), 255], 4 * value);
  const colors = new Uint32Array(bytes.buffer);
  let image = null;
  let pixels = null;
  return (frame, scene, view) => {
    const { length, radius } = sceneExtent(scene);
    const { rows, columns } = scene;
    if (!image || image.width !== columns || image.height !== 2 * rows) {
      buffer.width = columns;
      buffer.height = 2 * rows;
      image = bufferContext.createImageData(columns, 2 * rows);
      pixels = new Uint32Array(image.data.buffer);
    }
    // The recorded half plane below the axis and its mirror image above it.
    for (let row = 0; row < rows; row += 1) {
      const below = (rows + row) * columns;
      const above = (rows - 1 - row) * columns;
      for (let column = 0; column < columns; column += 1) {
        const color = colors[frame[row * columns + column]];
        pixels[below + column] = color;
        pixels[above + column] = color;
      }
    }
    bufferContext.putImageData(image, 0, 0);
    const scale = canvas.width / (2 * view.halfWidth);
    context.fillStyle = STAGE;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.drawImage(buffer, 0.5 * (canvas.width - length * scale), 0.5 * canvas.height - radius * scale, length * scale, 2 * radius * scale);
  };
}

/**
 * A renderer of scene frames on a canvas. A canvas that has started a WebGL
 * context cannot draw in 2D, so the fallback draws on a copy that takes its place.
 * @returns {{draw: (frame: Uint8Array, scene: object, view: object) => void, volume: boolean, canvas: HTMLCanvasElement}}
 */
export function createSceneRenderer(canvas) {
  try {
    const draw = volumeRenderer(canvas);
    if (draw) return { draw, volume: true, canvas };
  } catch (error) {
    console.warn(`The volume view is not available: ${error.message}`);
  }
  let plain = canvas;
  if (!canvas.getContext("2d")) {
    plain = canvas.cloneNode(false);
    canvas.replaceWith(plain);
  }
  return { draw: sectionRenderer(plain), volume: false, canvas: plain };
}

/** Half width of the view that shows the given half width of the scene from the given angles. */
export function fitView(scene, needed, view, aspect) {
  const { radius } = sceneExtent(scene);
  if (view.section) return 1.04 * Math.max(needed, radius * aspect);
  const wide = needed * Math.cos(view.yaw) + radius * Math.abs(Math.sin(view.yaw));
  const tall = radius * Math.cos(view.pitch) + needed * Math.abs(Math.sin(view.yaw) * Math.sin(view.pitch));
  return 1.04 * Math.max(wide, tall * aspect);
}

async function unpack(response) {
  if (typeof DecompressionStream !== "function") throw new Error("This browser cannot unpack the recorded scenes.");
  return new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}

/** Loads the frames of one scene: frames x rows x columns bytes. */
export async function loadFrames(base, scene) {
  const response = await fetch(new URL(scene.file, base));
  if (!response.ok) throw new Error(`The scene could not be loaded (${response.status}).`);
  const bytes = await unpack(response);
  frameOf(bytes, scene, 0);
  return bytes;
}

/**
 * Connects the player's controls and shows the first scene. `elements` holds
 * the nodes of the page.
 */
export async function mountScenePlayer(elements, indexUrl) {
  const { tabs, title, caption, play, speed, time, clock, track, cut, views, bar, barLabel, ramp, status } = elements;
  const response = await fetch(indexUrl);
  if (!response.ok) throw new Error(`The scenes could not be loaded (${response.status}).`);
  const { scenes } = await response.json();
  const renderer = createSceneRenderer(elements.canvas);
  const { canvas } = renderer;
  const frames = new Map(); // scene id -> promise of its frames
  const state = { scene: null, bytes: null, widths: [], frame: 0, playing: false, yaw: YAW, pitch: PITCH, section: !renderer.volume, cut: true, last: 0, carry: 0 };
  ramp.style.background = `linear-gradient(90deg, ${RAMP.join(", ")})`;
  if (!renderer.volume) {
    views.hidden = true;
    cut.closest("label").hidden = true;
  }

  // Fits the drawing buffer to the canvas on the page; true when its size changed.
  const resize = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width === width && canvas.height === height) return false;
    canvas.width = width;
    canvas.height = height;
    return true;
  };
  const view = () => {
    const base = { yaw: state.yaw, pitch: state.pitch, section: state.section, cut: state.cut && !state.section };
    return { ...base, halfWidth: fitView(state.scene, state.widths[state.frame], base, canvas.width / canvas.height) };
  };
  const draw = () => {
    if (!state.bytes) return;
    resize();
    const current = view();
    renderer.draw(frameOf(state.bytes, state.scene, state.frame), state.scene, current);
    const along = state.section ? 1 : Math.cos(state.yaw);
    const { units, pixels } = scaleBar(along * canvas.clientWidth / (2 * current.halfWidth), canvas.clientWidth);
    bar.style.width = `${pixels.toFixed(1)}px`;
    barLabel.textContent = `${units} length units`;
    const moment = state.frame * state.scene.frameInterval;
    time.value = String(state.frame);
    time.setAttribute("aria-valuetext", `time ${moment}`);
    clock.textContent = `time ${moment} of ${(state.scene.frames - 1) * state.scene.frameInterval}, spread ${state.scene.spread[state.frame].toFixed(1)}`;
    track.style.setProperty("--played", (state.frame / (state.scene.frames - 1)).toFixed(4));
  };

  // At most one draw per display frame: a change marks the picture stale, and
  // the next animation frame advances the playback and draws once.
  let stale = false;
  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(onFrame);
  };
  const redraw = () => { stale = true; schedule(); };
  const setPlaying = (playing) => {
    state.playing = playing;
    play.setAttribute("aria-pressed", String(playing));
    play.textContent = playing ? "Pause" : "Play";
    if (playing) { state.last = 0; schedule(); }
  };
  const advance = (now) => {
    if (state.last) state.carry += (now - state.last) / 1000 * FRAMES_PER_SECOND * Number(speed.value);
    state.last = now;
    const steps = Math.floor(state.carry);
    if (steps === 0) return;
    const last = state.scene.frames - 1;
    state.carry -= steps;
    state.frame = Math.min(last, state.frame + steps);
    if (state.frame === last) setPlaying(false);
    stale = true;
  };
  function onFrame(now) {
    scheduled = false;
    if (state.playing) advance(now);
    if (stale) { stale = false; draw(); }
    if (state.playing) schedule();
  }
  const step = (frame) => {
    setPlaying(false);
    state.frame = Math.min(state.scene.frames - 1, Math.max(0, frame));
    redraw();
  };

  const drawTrack = () => {
    const values = state.scene.spread;
    const top = Math.max(...values) * 1.08;
    const points = values.map((value, index) => `${(100 * index / (values.length - 1)).toFixed(2)},${(100 - 100 * value / top).toFixed(2)}`);
    track.querySelector("polyline").setAttribute("points", points.join(" "));
  };
  // Only the latest selection takes the stage: a scene that finishes loading
  // after another one was chosen is kept for later and not shown.
  let selection = 0;
  const select = async (scene, autoplay) => {
    const current = ++selection;
    setPlaying(false);
    for (const tab of tabs.querySelectorAll("button")) tab.setAttribute("aria-selected", String(tab.dataset.scene === scene.id));
    title.textContent = scene.title;
    caption.textContent = scene.caption;
    status.hidden = false;
    status.textContent = "Loading the scene...";
    let bytes;
    try {
      if (!frames.has(scene.id)) frames.set(scene.id, loadFrames(indexUrl, scene));
      bytes = await frames.get(scene.id);
    } catch (error) {
      frames.delete(scene.id);
      if (current === selection) status.textContent = error.message;
      return;
    }
    if (current !== selection) return;
    status.hidden = true;
    Object.assign(state, { scene, bytes, widths: viewHalfWidths(scene), frame: 0, carry: 0 });
    time.max = String(scene.frames - 1);
    drawTrack();
    redraw();
    if (autoplay) setPlaying(true);
  };

  for (const scene of scenes) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.role = "tab";
    tab.dataset.scene = scene.id;
    tab.textContent = scene.tab;
    tab.addEventListener("click", () => select(scene, true));
    tabs.append(tab);
  }
  // The controls do nothing until a scene is on the stage.
  play.addEventListener("click", () => {
    if (!state.scene) return;
    if (!state.playing && state.frame >= state.scene.frames - 1) { state.frame = 0; redraw(); }
    setPlaying(!state.playing);
  });
  time.addEventListener("input", () => { if (state.scene) step(Number(time.value)); });
  cut.addEventListener("change", () => { state.cut = cut.checked; redraw(); });
  for (const button of views.querySelectorAll("button")) {
    button.addEventListener("click", () => {
      state.section = button.dataset.view === "section";
      for (const other of views.querySelectorAll("button")) other.setAttribute("aria-pressed", String(other === button));
      cut.disabled = state.section;
      redraw();
    });
  }
  // Drag turns the camera; the range keeps the cut faces towards the viewer.
  let drag = null;
  canvas.addEventListener("pointerdown", (event) => { if (!state.section) { drag = { x: event.clientX, y: event.clientY, yaw: state.yaw, pitch: state.pitch }; canvas.setPointerCapture(event.pointerId); } });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    state.yaw = Math.min(1.1, Math.max(-1.1, drag.yaw - 0.006 * (event.clientX - drag.x)));
    state.pitch = Math.min(1.0, Math.max(0.05, drag.pitch + 0.006 * (event.clientY - drag.y)));
    redraw();
  });
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => { drag = null; });
  canvas.addEventListener("keydown", (event) => {
    if (event.key === " ") { event.preventDefault(); play.click(); }
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (move && state.scene) { event.preventDefault(); step(state.frame + move); }
  });
  window.addEventListener("resize", () => { if (resize()) redraw(); });
  await select(scenes[0], false);
}
