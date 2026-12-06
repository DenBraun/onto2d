// The triad fields in the plane on the graphics card (WebGL 2). The scheme is
// the one of kernel.js: leapfrog with the five-point Laplacian on a periodic
// grid, 32-bit fields, and the potential of the repulsion solved at every
// step on a coarser grid by a Fourier transform. The velocities are kept half
// a step ahead of the fields, which is the same leapfrog.
//
// State, three textures of four numbers per cell:
//   A = (psi_1, psi_2), B = (psi_3, dt psi_3), C = (dt psi_1, dt psi_2).
// Added to the equations of kernel.js, for the page only: a wall (a potential
// that rises outside a rounded box, and beyond its top a rim that swallows
// waves), a tilt (a potential that rises evenly from one side of the wall to
// the other), wells under the pointers, and a pour that scales the fields up
// around a point, so that a drop there gains charge. The strengths of the
// repulsion and of the closure can be set apart from those of the model.

const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const HEADER = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform ivec2 uSize;
uniform float uSpacing;
ivec2 wrap(ivec2 p) { return ivec2((p.x + uSize.x) % uSize.x, (p.y + uSize.y) % uSize.y); }
// Place of a cell, measured from the middle of the grid.
vec2 place(ivec2 p) { return (vec2(p) + 0.5 - 0.5 * vec2(uSize)) * uSpacing; }
vec2 times(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
`;

const STEP = `${HEADER}
uniform sampler2D uA, uB, uC, uPhi;
uniform ivec2 uCoarse;
uniform int uDivide;
uniform float uDt, uInverse, uLambda, uQuartic, uRepulsion, uTilt;
uniform vec3 uMass;
uniform vec4 uWall;       // half width, half height, corner radius, softness
uniform vec2 uWallCentre;
uniform vec2 uWallPower;  // height of the potential, damping rate of the rim
uniform vec4 uPointer[4]; // x, y, radius, depth of the well (0: unused)
uniform vec4 uPour;       // x, y, radius, rate (0: unused)
layout(location = 0) out vec4 oA;
layout(location = 1) out vec4 oB;
layout(location = 2) out vec4 oC;

// The fields after the drift of this step.
void drifted(ivec2 p, out vec2 f1, out vec2 f2, out vec2 f3) {
  vec4 a = texelFetch(uA, p, 0), b = texelFetch(uB, p, 0), c = texelFetch(uC, p, 0);
  f1 = a.xy + uDt * c.xy;
  f2 = a.zw + uDt * c.zw;
  f3 = b.xy + uDt * b.zw;
}

float potential(ivec2 p) {
  vec2 f = (vec2(p) + 0.5) / float(uDivide) - 0.5;
  ivec2 i = ivec2(floor(f));
  vec2 t = f - vec2(i);
  ivec2 a = ivec2((i.x + uCoarse.x) % uCoarse.x, (i.y + uCoarse.y) % uCoarse.y);
  ivec2 b = ivec2((i.x + 1 + uCoarse.x) % uCoarse.x, (i.y + 1 + uCoarse.y) % uCoarse.y);
  return mix(mix(texelFetch(uPhi, a, 0).x, texelFetch(uPhi, ivec2(b.x, a.y), 0).x, t.x),
             mix(texelFetch(uPhi, ivec2(a.x, b.y), 0).x, texelFetch(uPhi, b, 0).x, t.x), t.y);
}

void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 f1, f2, f3, e1, e2, e3, w1, w2, w3, n1, n2, n3, s1, s2, s3;
  drifted(p, f1, f2, f3);
  drifted(wrap(p + ivec2(1, 0)), e1, e2, e3);
  drifted(wrap(p - ivec2(1, 0)), w1, w2, w3);
  drifted(wrap(p + ivec2(0, 1)), n1, n2, n3);
  drifted(wrap(p - ivec2(0, 1)), s1, s2, s3);
  vec2 v1 = texelFetch(uC, p, 0).xy, v2 = texelFetch(uC, p, 0).zw, v3 = texelFetch(uB, p, 0).zw;

  vec2 at = place(p);
  vec2 q = abs(at - uWallCentre) - (uWall.xy - uWall.z);
  float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uWall.z;
  float added = uWallPower.x * smoothstep(0.0, uWall.w, outside) + uTilt * clamp(at.x, -uWall.x, uWall.x);
  float damping = uWallPower.y * smoothstep(uWall.w, 2.5 * uWall.w, outside);
  for (int k = 0; k < 4; k++) {
    vec2 d = at - uPointer[k].xy;
    added -= uPointer[k].w * exp(-dot(d, d) / (2.0 * uPointer[k].z * uPointer[k].z + 1e-9));
  }

  float density = dot(f1, f1) + dot(f2, f2) + dot(f3, f3);
  float local = added + uQuartic * density + uRepulsion * potential(p);
  vec2 a1 = uInverse * (e1 + w1 + n1 + s1 - 4.0 * f1) - (uMass.x + local) * f1 + 2.0 * uLambda * times(f2, f3) * vec2(1.0, -1.0);
  vec2 a2 = uInverse * (e2 + w2 + n2 + s2 - 4.0 * f2) - (uMass.y + local) * f2 + 2.0 * uLambda * times(f3, f1) * vec2(1.0, -1.0);
  vec2 a3 = uInverse * (e3 + w3 + n3 + s3 - 4.0 * f3) - (uMass.z + local) * f3 + 2.0 * uLambda * times(f1, f2) * vec2(1.0, -1.0);
  float keep = exp(-damping * uDt);
  vec2 pour = at - uPour.xy;
  float grow = 1.0 + uPour.w * uDt * exp(-dot(pour, pour) / (2.0 * uPour.z * uPour.z));
  oA = grow * vec4(f1, f2);
  oB = grow * vec4(f3, keep * (v3 + uDt * a3));
  oC = grow * keep * vec4(v1 + uDt * a1, v2 + uDt * a2);
}`;

// Mean of the density after the drift over a block of cells: the source of the potential.
const SOURCE = `${HEADER}
uniform sampler2D uA, uB, uC;
uniform int uDivide;
uniform float uDt;
out vec4 oValue;
void main() {
  ivec2 block = ivec2(gl_FragCoord.xy) * uDivide;
  float sum = 0.0;
  for (int y = 0; y < uDivide; y++) {
    for (int x = 0; x < uDivide; x++) {
      ivec2 p = block + ivec2(x, y);
      vec4 a = texelFetch(uA, p, 0), b = texelFetch(uB, p, 0), c = texelFetch(uC, p, 0);
      vec2 f1 = a.xy + uDt * c.xy, f2 = a.zw + uDt * c.zw, f3 = b.xy + uDt * b.zw;
      sum += dot(f1, f1) + dot(f2, f2) + dot(f3, f3);
    }
  }
  oValue = vec4(sum / float(uDivide * uDivide), 0.0, 0.0, 0.0);
}`;

// The Fourier transform along rows or along columns, as the plain sum over a
// line: the grid of the potential is small, and one pass with a long sum
// costs the graphics card far less than the many short passes of a fast
// transform. The density is real, so along the rows the waves above the
// middle one repeat those below it, turned over: only the lower half is
// kept, and the last pass (uHalf) counts every wave between the ends twice.
// The second forward pass also divides by the symbol of (-laplace + mu^2).
const TRANSFORM = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D uSource, uTable;
uniform ivec2 uCoarse;
uniform bool uVertical, uSolve, uHalf;
uniform float uSign, uCoarseSpacing, uRange, uStrength;
out vec4 oValue;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  int count = uVertical ? uCoarse.y : uCoarse.x;
  int last = uHalf ? count / 2 : count - 1;
  int wave = uVertical ? p.y : p.x;
  int turn = 0; // wave * n modulo count
  vec2 value = vec2(0.0);
  for (int n = 0; n <= last; n++) {
    vec2 w = texelFetch(uTable, ivec2(turn, 0), 0).xy;
    w.y *= uSign;
    vec2 v = texelFetch(uSource, uVertical ? ivec2(p.x, n) : ivec2(n, p.y), 0).xy;
    float weight = uHalf && n > 0 && n < last ? 2.0 : 1.0;
    value += weight * vec2(w.x * v.x - w.y * v.y, w.x * v.y + w.y * v.x);
    turn += wave;
    if (turn >= count) turn -= count;
  }
  if (uHalf) value.y = 0.0;
  if (uSolve) {
    vec2 k = 6.283185307179586 * vec2(p) / vec2(uCoarse);
    float symbol = (4.0 - 2.0 * cos(k.x) - 2.0 * cos(k.y)) / (uCoarseSpacing * uCoarseSpacing) + uRange * uRange;
    value *= uStrength / (symbol * float(uCoarse.x * uCoarse.y));
  }
  oValue = vec4(value, 0.0, 0.0);
}`;

// Adds a circular node: f_i(r) with the phases of a state that turns at its
// frequencies, the velocities half a step ahead. A twisted node turns the
// phase of its first wave around its middle a whole number of times and that
// of its third wave back, so that the three stay closed; both waves fall to
// zero in the middle, where their phase has no direction.
const PLANT = `${HEADER}
uniform sampler2D uA, uB, uC, uProfile;
uniform vec4 uNode;      // x, y, spacing of the profile, number of its points
uniform vec3 uOmega;
uniform vec4 uShape;     // amplitude, stretch, angle, time step
uniform vec2 uPhase;
uniform vec2 uTwist;     // turns of the phase around the node, radius of the empty middle
layout(location = 0) out vec4 oA;
layout(location = 1) out vec4 oB;
layout(location = 2) out vec4 oC;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 a = texelFetch(uA, p, 0), b = texelFetch(uB, p, 0), c = texelFetch(uC, p, 0);
  vec2 d = place(p) - uNode.xy;
  float cs = cos(uShape.z), sn = sin(uShape.z);
  vec2 turned = vec2((d.x * cs + d.y * sn) / (1.0 + uShape.y), (-d.x * sn + d.y * cs) * (1.0 + uShape.y));
  float at = length(turned) / uNode.z - 0.5;
  if (at < uNode.w - 1.0) {
    float cell = max(0.0, floor(at));
    float t = max(0.0, at - cell);
    vec3 f = uShape.x * mix(texelFetch(uProfile, ivec2(int(cell), 0), 0).xyz, texelFetch(uProfile, ivec2(int(cell) + 1, 0), 0).xyz, t);
    float around = 0.0;
    if (uTwist.x != 0.0) {
      float r2 = dot(d, d) / (uTwist.y * uTwist.y);
      f.xz *= pow(r2 / (1.0 + r2), 0.5 * abs(uTwist.x));
      around = uTwist.x * atan(d.y, d.x + 1e-7);
    }
    vec3 phase = vec3(uPhase.x + around, uPhase.y, -uPhase.x - around - uPhase.y);
    vec3 ahead = phase + 0.5 * uShape.w * uOmega;
    a += vec4(f.x * cos(phase.x), f.x * sin(phase.x), f.y * cos(phase.y), f.y * sin(phase.y));
    b += vec4(f.z * cos(phase.z), f.z * sin(phase.z), uOmega.z * f.z * -sin(ahead.z), uOmega.z * f.z * cos(ahead.z));
    c += vec4(uOmega.x * f.x * -sin(ahead.x), uOmega.x * f.x * cos(ahead.x), uOmega.y * f.y * -sin(ahead.y), uOmega.y * f.y * cos(ahead.y));
  }
  oA = a; oB = b; oC = c;
}`;

// Block means for the reader of drops: the density and the numbers of the
// three fields, and the density of each field.
const SUMMARY = `${HEADER}
uniform sampler2D uA, uB, uC;
uniform int uDivide;
layout(location = 0) out vec4 oNumbers;
layout(location = 1) out vec4 oFields;
void main() {
  ivec2 block = ivec2(gl_FragCoord.xy) * uDivide;
  vec4 numbers = vec4(0.0), fields = vec4(0.0);
  for (int y = 0; y < uDivide; y++) {
    for (int x = 0; x < uDivide; x++) {
      ivec2 p = block + ivec2(x, y);
      vec4 a = texelFetch(uA, p, 0), b = texelFetch(uB, p, 0), c = texelFetch(uC, p, 0);
      vec3 each = vec3(dot(a.xy, a.xy), dot(a.zw, a.zw), dot(b.xy, b.xy));
      numbers += vec4(each.x + each.y + each.z, a.x * c.y - a.y * c.x, a.z * c.w - a.w * c.z, b.x * b.w - b.y * b.z);
      fields += vec4(each, 0.0);
    }
  }
  float cells = float(uDivide * uDivide);
  oNumbers = numbers / cells;
  oFields = fields / cells;
}`;

const TWIST_CORE = 1.5; // radius of the empty middle of a twisted node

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
    const name = gl.getActiveUniform(program, i).name.replace(/\[0\]$/, "");
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

// The passes of one solve: forward along rows and along columns with the
// division, then back along columns and along rows.
const PASSES = [
  { sign: 1, vertical: false, solve: false, half: false },
  { sign: 1, vertical: true, solve: true, half: false },
  { sign: -1, vertical: true, solve: false, half: false },
  { sign: -1, vertical: false, solve: false, half: true }
];

// The turns of the transform of `count` values: exp(-2 pi i m / count) at m.
function transformTable(count) {
  const table = new Float32Array(4 * count);
  for (let m = 0; m < count; m += 1) table.set([Math.cos(2 * Math.PI * m / count), -Math.sin(2 * Math.PI * m / count)], 4 * m);
  return table;
}

/** Whether this context can keep and draw 32-bit fields. */
export function supportsField(gl) {
  return Boolean(gl && gl.getExtension("EXT_color_buffer_float"));
}

/**
 * @param {WebGL2RenderingContext} gl
 * @param {{width: number, height: number, spacing: number, timeStep: number, divide: number, model: object}} options
 */
export function createGpuField(gl, { width, height, spacing, timeStep, divide, model }) {
  if (!supportsField(gl)) throw new Error("This browser cannot draw into 32-bit textures.");
  const coarse = [width / divide, height / divide];
  const made = { textures: [], framebuffers: [] }; // what dispose gives back
  const texture = (w, h, data = null) => {
    const id = gl.createTexture();
    made.textures.push(id);
    gl.bindTexture(gl.TEXTURE_2D, id);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
    return id;
  };
  const target = (textures) => {
    const framebuffer = gl.createFramebuffer();
    made.framebuffers.push(framebuffer);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    textures.forEach((id, index) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + index, gl.TEXTURE_2D, id, 0));
    gl.drawBuffers(textures.map((unused, index) => gl.COLOR_ATTACHMENT0 + index));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("This browser cannot draw the fields.");
    return { framebuffer, textures };
  };
  const states = [0, 1].map(() => target([0, 1, 2].map(() => texture(width, height))));
  const work = [0, 1].map(() => target([texture(coarse[0], coarse[1])]));
  const summary = target([texture(coarse[0], coarse[1]), texture(coarse[0], coarse[1])]);
  if (!coarse.every(Number.isInteger) || coarse[0] % 2 !== 0) throw new RangeError("The grid of the potential does not divide the grid of the fields, or its rows have an odd length");
  const tables = coarse.map((count) => texture(count, 1, transformTable(count)));
  const programs = { step: build(gl, STEP), source: build(gl, SOURCE), transform: build(gl, TRANSFORM), plant: build(gl, PLANT), summary: build(gl, SUMMARY) };
  const vertexArray = gl.createVertexArray();
  const profiles = new WeakMap(); // profile -> its texture
  let current = 0;

  const bind = (program, names, textures) => {
    names.forEach((name, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
      gl.uniform1i(program.uniforms[name], unit);
    });
  };
  const draw = (into, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, into.framebuffer);
    gl.viewport(0, 0, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const begin = (program) => {
    gl.useProgram(program.program);
    gl.bindVertexArray(vertexArray);
    gl.disable(gl.BLEND);
    if (program.uniforms.uSize) gl.uniform2i(program.uniforms.uSize, width, height);
    if (program.uniforms.uSpacing) gl.uniform1f(program.uniforms.uSpacing, spacing);
    return program.uniforms;
  };

  // The potential of the density after the drift; returns the texture that holds it.
  function solvePotential(strength) {
    let u = begin(programs.source);
    bind(programs.source, ["uA", "uB", "uC"], states[current].textures);
    gl.uniform1i(u.uDivide, divide);
    gl.uniform1f(u.uDt, timeStep);
    draw(work[0], coarse[0], coarse[1]);
    let from = 0;
    u = begin(programs.transform);
    gl.uniform2i(u.uCoarse, coarse[0], coarse[1]);
    gl.uniform1f(u.uCoarseSpacing, spacing * divide);
    gl.uniform1f(u.uRange, model.rangeInverse);
    gl.uniform1f(u.uStrength, strength);
    const kept = coarse[0] / 2 + 1; // waves along the rows that all but the last pass keep
    for (const { sign, vertical, solve, half } of PASSES) {
      bind(programs.transform, ["uSource", "uTable"], [work[from].textures[0], tables[vertical ? 1 : 0]]);
      gl.uniform1i(u.uVertical, vertical ? 1 : 0);
      gl.uniform1i(u.uSolve, solve ? 1 : 0);
      gl.uniform1i(u.uHalf, half ? 1 : 0);
      gl.uniform1f(u.uSign, sign);
      draw(work[1 - from], half ? coarse[0] : kept, coarse[1]);
      from = 1 - from;
    }
    return work[from].textures[0];
  }

  const NO_WALL = { halfWidth: 1e6, halfHeight: 1e6, corner: 0, softness: 1, height: 0, damping: 0, x: 0, y: 0 };

  return {
    width, height, spacing, timeStep, divide, coarse,

    /** The textures A and B of the present fields, for the picture. */
    textures: () => states[current].textures,

    /**
     * Advances the fields by `count` steps.
     * @param {number} count
     * @param {{repulsion?: number, bond?: number, tilt?: number, wall?: {halfWidth:number,halfHeight:number,corner:number,softness:number,height:number,damping:number,x?:number,y?:number}, pointers?: {x:number,y:number,radius:number,depth:number}[], pour?: {x:number,y:number,radius:number,rate:number}|null}} [controls]
     *   `repulsion` and `bond` are the strengths of the repulsion and of the closure (those of the model unless given);
     *   `tilt` is the rise of the potential for a unit of length from left to right, inside the wall
     */
    step(count, { repulsion = model.repulsionStrength, bond = model.lambda, tilt = 0, wall = NO_WALL, pointers = [], pour = null } = {}) {
      for (let k = 0; k < count; k += 1) {
        const phi = repulsion > 0 ? solvePotential(model.sourceStrength) : work[0].textures[0];
        const u = begin(programs.step);
        bind(programs.step, ["uA", "uB", "uC", "uPhi"], [...states[current].textures, phi]);
        gl.uniform2i(u.uCoarse, coarse[0], coarse[1]);
        gl.uniform1i(u.uDivide, divide);
        gl.uniform1f(u.uDt, timeStep);
        gl.uniform1f(u.uInverse, 1 / (spacing * spacing));
        gl.uniform1f(u.uLambda, bond);
        gl.uniform1f(u.uQuartic, model.quarticCoefficient);
        gl.uniform1f(u.uRepulsion, repulsion);
        gl.uniform1f(u.uTilt, tilt);
        gl.uniform3fv(u.uMass, model.massSquared);
        gl.uniform4f(u.uWall, wall.halfWidth, wall.halfHeight, wall.corner, wall.softness);
        gl.uniform2f(u.uWallCentre, wall.x ?? 0, wall.y ?? 0);
        gl.uniform2f(u.uWallPower, wall.height, wall.damping);
        const packed = new Float32Array(16);
        pointers.slice(0, 4).forEach((pointer, index) => packed.set([pointer.x, pointer.y, pointer.radius, pointer.depth], 4 * index));
        gl.uniform4fv(u.uPointer, packed);
        gl.uniform4f(u.uPour, pour?.x ?? 0, pour?.y ?? 0, pour?.radius ?? 1, pour?.rate ?? 0);
        draw(states[1 - current], width, height);
        current = 1 - current;
      }
    },

    /**
     * Adds a circular node at (x, y), measured from the middle of the grid.
     * `profile` is { spacing, envelopes, frequencies } with envelopes[i][j] =
     * f_i at the radius (j + 1/2) spacing; `phases` are those of the first two
     * fields, the third follows from them. `widen` lays the node this many
     * times wider, as dense as it is. `twist` turns the phase of the first
     * field that many times around the node and that of the third back.
     */
    plant(profile, { x, y, amplitude = 1, widen = 1, stretch = 0, angle = 0, phases = [0, 0], twist = 0 }) {
      const count = profile.envelopes[0].length;
      if (!profiles.has(profile)) {
        const data = new Float32Array(count * 4);
        for (let j = 0; j < count; j += 1) data.set([profile.envelopes[0][j], profile.envelopes[1][j], profile.envelopes[2][j], 0], 4 * j);
        profiles.set(profile, texture(count, 1, data));
      }
      const u = begin(programs.plant);
      bind(programs.plant, ["uA", "uB", "uC", "uProfile"], [...states[current].textures, profiles.get(profile)]);
      gl.uniform4f(u.uNode, x, y, profile.spacing * widen, count);
      gl.uniform3fv(u.uOmega, profile.frequencies);
      gl.uniform4f(u.uShape, amplitude, stretch, angle, timeStep);
      gl.uniform2fv(u.uPhase, phases);
      gl.uniform2f(u.uTwist, twist, TWIST_CORE);
      draw(states[1 - current], width, height);
      current = 1 - current;
    },

    /** Empties the fields. */
    clear() {
      for (const state of states) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, state.framebuffer);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    },

    /**
     * Block means over `divide` x `divide` cells, read back: `numbers` holds
     * (density, N_1, N_2, N_3) and `fields` the density of each field.
     */
    readSummary(numbers, fields) {
      const u = begin(programs.summary);
      bind(programs.summary, ["uA", "uB", "uC"], states[current].textures);
      gl.uniform1i(u.uDivide, divide);
      draw(summary, coarse[0], coarse[1]);
      gl.readBuffer(gl.COLOR_ATTACHMENT0);
      gl.readPixels(0, 0, coarse[0], coarse[1], gl.RGBA, gl.FLOAT, numbers);
      gl.readBuffer(gl.COLOR_ATTACHMENT1);
      gl.readPixels(0, 0, coarse[0], coarse[1], gl.RGBA, gl.FLOAT, fields);
    },

    /** Gives the textures and programs back to the graphics card. The field cannot be used afterwards. */
    dispose() {
      for (const id of made.textures) gl.deleteTexture(id);
      for (const id of made.framebuffers) gl.deleteFramebuffer(id);
      for (const { program } of Object.values(programs)) gl.deleteProgram(program);
      gl.deleteVertexArray(vertexArray);
    }
  };
}
