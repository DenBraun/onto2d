// The picture of the fields. A drop stands on the plane as a rounded body
// whose height is the density of its waves; its hue is the phase of its
// first wave, seen from the turn of a drop of the preferred charge; its
// own light is change: how fast its waves grow or fade there. A drop at rest
// only turns its phases and has no light of its own; a drop that is filled,
// carried, struck or about to divide lights up, and the light fades as the
// drop comes to rest. Small waves lie on the plane as a faint mist.
//
// The change at a place is |dt |psi_3|^2| / (2 n): the rate at which the
// third wave grows or fades, for a unit of density. A picture keeps the
// change of the pictures before it for a while, so that waves that swing
// between growing and fading show an even light.
//
// Three passes: density and phase into a texture that can be read at any
// coarseness, the smooth relief of the bodies, then the window.

import { BODY_HEIGHT, TILT } from "./camera.js?v=20261205.6";

const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

// (psi_1 turned back by the phase of a drop at home, times |psi_1|; the change of the third wave, |dt |psi_3|^2| / 2; n)
const DENSITY = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uA, uB, uBefore;
uniform vec2 uTurn;
uniform float uAhead; // the velocities are kept this long ahead of the fields: half a step of time
uniform float uKeep;  // share of the change in the picture before that still shows
out vec4 oValue;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 a = texelFetch(uA, p, 0), b = texelFetch(uB, p, 0);
  float first = dot(a.xy, a.xy);
  vec2 seen = vec2(a.x * uTurn.x + a.y * uTurn.y, a.y * uTurn.x - a.x * uTurn.y) * sqrt(first);
  float change = abs(dot(b.xy + uAhead * b.zw, b.zw)); // psi_3 at the time of its velocity
  oValue = vec4(seen, max(change, uKeep * texelFetch(uBefore, p, 0).b), first + dot(a.zw, a.zw) + dot(b.xy, b.xy));
}`;

const TALLEST = 1.25; // height of the densest body, in heights of a full drop

// The height of the picture over a place of density n. A drop at rest is
// dense and even inside, with a soft edge: the root rounds its shoulders, and
// its foot meets the plane without a step. Denser places, as in a squeezed
// drop, stand taller.
const HEIGHT_OF = `
const float HEIGHT = ${BODY_HEIGHT.toFixed(2)};
float heightOf(float n) {
  float full = clamp((n - 0.05) / 1.3, 0.0, ${(TALLEST ** (1 / 0.45)).toFixed(3)});
  return HEIGHT * pow(full, 0.45) * (1.0 - exp(-full / 0.03));
}`;

// The density texture smoothed over a few cells: a cubic spline through its
// blocks of four by four cells, in four taps, each between two blocks.
const SMOOTHED = `
vec4 smoothed(vec2 uv) {
  vec2 blocks = uCells / 4.0;
  vec2 st = uv * blocks - 0.5;
  vec2 i = floor(st), f = st - i;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0;
  vec2 g0 = w0 + w1, g1 = 1.0 - g0;
  vec2 h0 = (i - 0.5 + w1 / g0) / blocks, h1 = (i + 1.5 + w3 / g1) / blocks;
  return g0.y * (g0.x * textureLod(uDensity, vec2(h0.x, h0.y), 2.0) + g1.x * textureLod(uDensity, vec2(h1.x, h0.y), 2.0))
    + g1.y * (g0.x * textureLod(uDensity, vec2(h0.x, h1.y), 2.0) + g1.x * textureLod(uDensity, vec2(h1.x, h1.y), 2.0));
}`;

// (height of the body; the turned psi_1 as above; n), all smoothed
const RELIEF = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uDensity;
uniform vec2 uCells;
out vec4 oValue;
${HEIGHT_OF}
${SMOOTHED}

void main() {
  vec4 d = smoothed(gl_FragCoord.xy / uCells);
  oValue = vec4(heightOf(d.a), d.rg, d.a);
}`;

const STEPS = 24; // heights at which a line of sight is tested
const FADE = 20; // units of the model's time in which the light of a place that came to rest falls to a third
const BRIGHT = 0.006; // the change that lights a body to two thirds of its full light: about that of a drop of half the preferred charge while it is filled

const WINDOW = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uDensity, uRelief;
uniform vec2 uResolution, uWorld, uVisible, uCells;
uniform vec3 uCamera;        // sine, cosine and tangent of the tilt of the camera
uniform vec4 uWall;          // half width, half height, corner radius, visibility
uniform vec2 uWallCentre;
uniform float uTime;
out vec4 oColor;
${HEIGHT_OF}
${SMOOTHED}

const float TOP = ${(TALLEST * BODY_HEIGHT).toFixed(3)};
const float STRIDE = TOP / float(${STEPS});
const float BRIM = ${(0.42 * BODY_HEIGHT).toFixed(3)}; // height of the picture of the wall
const vec3 STAGE = vec3(0.043, 0.082, 0.078);
const vec3 LIGHT = vec3(0.780, 0.930, 0.880);
const vec3 PALE = vec3(0.940, 0.980, 0.960);
// The colours of a full turn of the phase, a sixth of a turn apart.
const vec3 WHEEL[6] = vec3[6](
  vec3(0.200, 0.700, 0.580), vec3(0.220, 0.560, 0.860), vec3(0.500, 0.420, 0.920),
  vec3(0.860, 0.450, 0.620), vec3(0.880, 0.620, 0.250), vec3(0.550, 0.720, 0.280));

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec4 reliefAt(vec2 at) { return textureLod(uRelief, at / uWorld + 0.5, 0.0); }

float heightAt(vec2 at) { return heightOf(reliefAt(at).a); }

// The light of waves of a density that change: none at rest, full where they grow or fade fast.
float lightOf(float change, float density) { return 1.0 - exp(-change / (${BRIGHT.toFixed(4)} * (density + 1e-3))); }

vec3 hueOf(vec2 turned) {
  float sixths = atan(turned.y, turned.x + 1e-9) / 6.2831853 * 6.0 + 6.0;
  int from = int(floor(sixths));
  return mix(WHEEL[from % 6], WHEEL[(from + 1) % 6], smoothstep(0.0, 1.0, fract(sixths)));
}

// Distance of a place of the plane from the wall, positive outside it.
float beyondWall(vec2 at) {
  vec2 q = abs(at - uWallCentre) - (uWall.xy - uWall.z);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uWall.z;
}

void main() {
  vec2 window = gl_FragCoord.xy / uResolution - 0.5;
  vec2 ground = window * uVisible; // where the line of sight meets the plane
  vec2 back = vec2(0.0, uCamera.z); // a place one length higher shows this much farther up the plane

  // The plane: a soft light in the middle, the glow of the drops, the mist.
  vec2 uv = ground / uWorld + 0.5;
  vec4 near = textureLod(uDensity, uv, 3.0), wide = textureLod(uDensity, uv, 4.5);
  vec3 color = STAGE + 0.04 * vec3(0.5, 1.0, 0.9) * (1.0 - smoothstep(0.0, 0.75, length(window * vec2(1.0, uResolution.y / uResolution.x) * 1.4)));
  color += (0.13 + 0.22 * lightOf(near.b + 0.6 * wide.b, near.a + 0.6 * wide.a)) * hueOf(near.rg) * smoothstep(0.0, 0.9, near.a + 0.6 * wide.a);
  color += 0.09 * WHEEL[0] * smoothstep(-8.0, -2.5, log(textureLod(uDensity, uv, 1.5).a + 1e-9));

  // The wall: a low glass rim that stands on the plane. The line of sight
  // meets it where its foot and its brim lie on different sides of the wall.
  float foot = beyondWall(ground), brim = beyondWall(ground - BRIM * back);
  color *= 1.0 - 0.4 * uWall.w * smoothstep(0.0, 6.0, foot);
  float face = foot * brim < 0.0 ? 1.0 : 0.0;
  vec3 glass = uWall.w * LIGHT * (max(0.20 * exp(-foot * foot / 0.5), 0.34 * exp(-brim * brim / 0.35))
    + face * (0.035 + 0.05 * abs(foot) / (abs(foot) + abs(brim) + 1e-6)));
  // The near side of the wall stands before the drops, the far side and most of the flanks behind them.
  float before = 1.0 - smoothstep(-1.0, -0.55, (ground.y - uWallCentre.y) / uWall.y);
  color += (1.0 - before) * glass;

  // The bodies: the first place along the line of sight that lies under the
  // surface. The coarse relief tells where no body is near.
  if (textureLod(uRelief, (ground - 0.5 * TOP * back) / uWorld + 0.5, 4.5).r > 0.0) {
    float z = TOP, under = 0.0;
    bool met = false;
    for (int k = 1; k <= ${STEPS}; k++) {
      z = max(0.0, TOP - float(k) * STRIDE);
      under = heightAt(ground - z * back) - z;
      if (under > 0.0) { met = true; break; }
    }
    if (met) {
      // How deep the line of sight runs under the surface: little at the
      // outline of a body, which is drawn soft.
      float deep = max(under, heightAt(ground));
      for (int k = 1; k <= 3; k++) {
        float lower = z - float(k) * STRIDE;
        if (lower > 0.0) deep = max(deep, heightAt(ground - lower * back) - lower);
      }
      float low = z, high = z + STRIDE;
      for (int k = 0; k < 5; k++) {
        float middle = 0.5 * (low + high);
        if (heightAt(ground - middle * back) > middle) low = middle; else high = middle;
      }
      z = 0.5 * (low + high);
      vec2 at = ground - z * back;
      vec2 slope = vec2(heightAt(at + vec2(0.6, 0.0)) - heightAt(at - vec2(0.6, 0.0)), heightAt(at + vec2(0.0, 0.6)) - heightAt(at - vec2(0.0, 0.6))) / 1.2;
      vec3 normal = normalize(vec3(-slope, 1.0));
      vec3 eye = vec3(0.0, -uCamera.x, uCamera.y);
      vec3 lamp = normalize(vec3(-0.50, 0.45, 0.74));
      vec3 hue = hueOf(reliefAt(at).gb);
      float lit = 0.5 + 0.5 * dot(normal, lamp);
      float turn = 1.0 - max(0.0, dot(normal, eye));
      // The lamp only shows the shape. The light of the body itself is the
      // change of its waves around the place, weighed by their density.
      vec4 here = smoothed(at / uWorld + 0.5);
      float glow = lightOf(here.b, here.a);
      vec3 body = hue * (0.30 + 0.78 * lit) * (0.80 + 0.30 * z / HEIGHT) * (1.0 + 0.30 * glow);
      body += (0.18 + 0.36 * glow) * pow(turn, 1.6) * mix(hue, LIGHT, 0.6) * (0.35 + 0.65 * lit);
      body += (0.16 + 0.60 * glow) * pow(max(0.0, dot(normal, normalize(lamp + eye))), 64.0) * PALE;
      body += 0.16 * glow * mix(hue, PALE, 0.5);
      color = mix(color, body, smoothstep(0.0, 0.3, deep));
    }
  }
  color += before * glass;

  color += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0 * 2.0;
  oColor = vec4(color, 1.0);
}`;

// A program with the places of its uniforms by name.
function build(gl, fragment) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  for (const shader of gl.getAttachedShaders(program)) gl.deleteShader(shader); // they live on inside the program
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i += 1) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

/**
 * @param {WebGL2RenderingContext} gl
 * @param {{width: number, height: number, spacing: number, timeStep: number}} grid
 */
export function createRenderer(gl, { width, height, spacing, timeStep }) {
  // A texture of the size of the grid that a pass draws into and the next reads at any coarseness.
  function layer() {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("This browser cannot draw the picture of the fields.");
    return { texture, framebuffer };
  }
  const densities = [layer(), layer()], relief = layer(); // the density of this picture and of the one before
  let drawn = null; // the time of the model in the picture before
  const programs = { density: build(gl, DENSITY), relief: build(gl, RELIEF), window: build(gl, WINDOW) };
  const vertexArray = gl.createVertexArray();

  // Makes a program the present one and gives it its textures, in the order of their units.
  function begin({ program, uniforms }, sources) {
    gl.useProgram(program);
    sources.forEach(([name, texture], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uniforms[name], unit);
    });
    return uniforms;
  }

  // Draws over the grid into a layer, then makes the layer's coarser levels.
  function fill(target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, width, height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  return {
    /**
     * @param {WebGLTexture[]} textures the textures A and B of the fields
     * @param {{visibleWidth: number, visibleHeight: number}} view the part of the plane in the window
     * @param {{wall?: {halfWidth: number, halfHeight: number, corner: number, visible: number, x?: number, y?: number}, turn?: number, clock?: number, time?: number}} [scene]
     *   `turn` is the phase of a drop of the preferred charge, `clock` the time of the model, `time` the seconds of the page
     */
    draw(textures, view, { wall = null, turn = 0, clock = 0, time = 0 } = {}) {
      gl.bindVertexArray(vertexArray);
      gl.disable(gl.BLEND);
      densities.reverse();
      const [density, before] = densities;
      let u = begin(programs.density, [["uA", textures[0]], ["uB", textures[1]], ["uBefore", before.texture]]);
      gl.uniform2f(u.uTurn, Math.cos(turn), Math.sin(turn));
      gl.uniform1f(u.uAhead, 0.5 * timeStep);
      // A field that started over (its time ran back) shows nothing of the pictures before.
      gl.uniform1f(u.uKeep, drawn !== null && clock >= drawn ? 3 ** ((drawn - clock) / FADE) : 0);
      drawn = clock;
      fill(density);
      u = begin(programs.relief, [["uDensity", density.texture]]);
      gl.uniform2f(u.uCells, width, height);
      fill(relief);

      u = begin(programs.window, [["uDensity", density.texture], ["uRelief", relief.texture]]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(u.uResolution, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(u.uWorld, width * spacing, height * spacing);
      gl.uniform2f(u.uVisible, view.visibleWidth, view.visibleHeight);
      gl.uniform3f(u.uCamera, Math.sin(TILT), Math.cos(TILT), Math.tan(TILT));
      gl.uniform4f(u.uWall, wall?.halfWidth ?? 1e6, wall?.halfHeight ?? 1e6, wall?.corner ?? 0, wall?.visible ?? 0);
      gl.uniform2f(u.uWallCentre, wall?.x ?? 0, wall?.y ?? 0);
      gl.uniform1f(u.uTime, time);
      gl.uniform2f(u.uCells, width, height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },

    /** Gives the textures and programs back to the graphics card. The renderer cannot be used afterwards. */
    dispose() {
      for (const { texture, framebuffer } of [...densities, relief]) {
        gl.deleteTexture(texture);
        gl.deleteFramebuffer(framebuffer);
      }
      for (const { program } of Object.values(programs)) gl.deleteProgram(program);
      gl.deleteVertexArray(vertexArray);
    }
  };
}
