import {
  srgbToLinear
} from "./chunk-B5YH2NQZ.js";
import {
  ASSET_REF,
  DEFAULT_CAMERA_MOVE,
  DEFAULT_TRANSITION_MS,
  LAYER_ROLES,
  LAYER_TIMING_FIELDS,
  SUBJECT_KINDS,
  cameraMoveIds,
  isAsset,
  isElementCommand,
  isReplicateCommand,
  isSlot,
  layerKey,
  replicaIds,
  replicateIssues,
  resolveCameraMove,
  subjectKind
} from "./chunk-TU3HVITW.js";
import {
  ShaderCompileError,
  TextureCache,
  compileShader,
  createContext,
  drawFrame,
  linkUtilityProgram
} from "./chunk-HZ4D3LEU.js";
import {
  SPECTRUM_BINS,
  clicksUniform,
  trailUniform
} from "./chunk-S7NL67J2.js";
import {
  montageValues
} from "./chunk-MXLHLXDK.js";
import {
  MAX_TILT,
  getCameraMove
} from "./chunk-5HX5MXMS.js";
import {
  getTimingEffect,
  timingEffects,
  timingValues
} from "./chunk-4VE4H5BQ.js";
import {
  getTextTreatment
} from "./chunk-5ZITEHTO.js";
import {
  checkControlValue,
  imageUrls,
  parseControls
} from "./chunk-BONRGKQX.js";
import {
  didYouMean
} from "./chunk-27K5MRB7.js";
import {
  BEHAVIOR_TYPES
} from "./chunk-CRFXIIZB.js";

// src/shader/glstate.ts
var SAVED_UNITS = 16;
function saveGlState(gl) {
  const activeTexture = gl.getParameter(gl.ACTIVE_TEXTURE);
  const textures = [];
  for (let unit = 0; unit < SAVED_UNITS; unit++) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    textures.push(gl.getParameter(gl.TEXTURE_BINDING_2D));
  }
  gl.activeTexture(activeTexture);
  const caps = [gl.SCISSOR_TEST, gl.DEPTH_TEST, gl.STENCIL_TEST, gl.CULL_FACE, gl.BLEND];
  const state = {
    drawFramebuffer: gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),
    readFramebuffer: gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),
    viewport: gl.getParameter(gl.VIEWPORT),
    program: gl.getParameter(gl.CURRENT_PROGRAM),
    activeTexture,
    textures,
    vertexArray: gl.getParameter(gl.VERTEX_ARRAY_BINDING),
    blend: gl.isEnabled(gl.BLEND),
    blendFunc: [gl.BLEND_SRC_RGB, gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA].map((p) => gl.getParameter(p)),
    enabled: Object.fromEntries(caps.map((cap) => [cap, gl.isEnabled(cap)])),
    colorMask: gl.getParameter(gl.COLOR_WRITEMASK),
    clearColor: gl.getParameter(gl.COLOR_CLEAR_VALUE),
    flipY: gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),
    premultiply: gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)
  };
  gl.bindVertexArray(null);
  for (const cap of caps) gl.disable(cap);
  gl.colorMask(true, true, true, true);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  return state;
}
function restoreGlState(gl, state) {
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, state.drawFramebuffer);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, state.readFramebuffer);
  const [x, y, w, h] = state.viewport;
  gl.viewport(x, y, w, h);
  gl.useProgram(state.program);
  state.textures.forEach((texture, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  });
  gl.activeTexture(state.activeTexture);
  gl.bindVertexArray(state.vertexArray);
  for (const [cap, on] of Object.entries(state.enabled)) (on ? gl.enable : gl.disable).call(gl, Number(cap));
  gl.blendFuncSeparate(...state.blendFunc);
  const [r, g, b, a] = state.colorMask;
  gl.colorMask(r, g, b, a);
  const [cr, cg, cb, ca] = state.clearColor;
  gl.clearColor(cr, cg, cb, ca);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, state.flipY);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, state.premultiply);
}

// src/shader/pipeline.ts
var PassCompileError = class extends ShaderCompileError {
  pass;
  constructor(pass, label, errors) {
    super(errors);
    this.name = "PassCompileError";
    this.pass = pass;
    this.message = `${label}: ${this.message}`;
  }
};
var FORMATS = {
  rgba8: (gl) => [gl.RGBA8, gl.UNSIGNED_BYTE],
  rgba16f: (gl) => [gl.RGBA16F, gl.HALF_FLOAT],
  rgba32f: (gl) => [gl.RGBA32F, gl.FLOAT]
};
var SILENT = new Float32Array(SPECTRUM_BINS);
var COPY_SOURCE = `#version 300 es
precision highp float;
uniform sampler2D flair_source;
out vec4 flair_out;
void main() {
  flair_out = texelFetch(flair_source, ivec2(gl_FragCoord.xy), 0);
}
`;
var passLabel = (i, spec) => `pass ${i}${spec.name ? ` (${spec.name})` : ""}`;
var CURVES = `
vec3 flair_toSrgb(vec3 c) {
  vec3 a = abs(c);
  return sign(c) * mix(1.055 * pow(a, vec3(1.0 / 2.4)) - 0.055, a * 12.92, step(a, vec3(0.0031308)));
}
vec3 flair_toLinear(vec3 c) {
  vec3 a = abs(c);
  return sign(c) * mix(pow((a + 0.055) / 1.055, vec3(2.4)), a / 12.92, step(a, vec3(0.04045)));
}
`;
var ENCODE_SOURCE = `#version 300 es
precision highp float;
uniform sampler2D flair_source;
out vec4 flair_out;
${CURVES}
void main() {
  ivec2 size = textureSize(flair_source, 0);
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 c = texelFetch(flair_source, ivec2(at.x, size.y - 1 - at.y), 0);
  flair_out = vec4(flair_toSrgb(c.rgb), c.a);
}
`;
var DECODE_SOURCE = `#version 300 es
precision highp float;
uniform sampler2D flair_source;
out vec4 flair_out;
${CURVES}
void main() {
  vec4 c = texelFetch(flair_source, ivec2(gl_FragCoord.xy), 0);
  flair_out = vec4(flair_toLinear(c.rgb), c.a);
}
`;
var COMPOSITE_SOURCE = `#version 300 es
precision highp float;
uniform sampler2D flair_source;
uniform sampler2D flair_mask;
uniform sampler2D flair_under;
uniform int flair_hasMask;
uniform int flair_hasUnder;
uniform int flair_luminance;
uniform int flair_invert;
uniform int flair_hasRegion;
uniform vec4 flair_region;
uniform float flair_feather;
uniform vec2 flair_size;
out vec4 flair_out;
void main() {
  vec4 effect = texelFetch(flair_source, ivec2(gl_FragCoord.xy), 0);
  vec2 uv = gl_FragCoord.xy / flair_size;
  float k = 1.0;
  if (flair_hasMask == 1) {
    vec4 m = texture(flair_mask, uv);
    k *= flair_luminance == 1 ? dot(m.rgb, vec3(0.2126, 0.7152, 0.0722)) * m.a : m.a;
  }
  if (flair_hasRegion == 1) {
    vec2 lo = flair_region.xy;
    vec2 hi = flair_region.xy + flair_region.zw;
    float f = max(flair_feather, 0.001) * 0.5;
    vec2 inside = smoothstep(lo - f, lo + f, gl_FragCoord.xy) * (1.0 - smoothstep(hi - f, hi + f, gl_FragCoord.xy));
    k *= inside.x * inside.y;
  }
  k = clamp(flair_invert == 1 ? 1.0 - k : k, 0.0, 1.0);
  flair_out = flair_hasUnder == 1 ? mix(texture(flair_under, uv), effect, k) : vec4(effect.rgb, effect.a * k);
}
`;
var isHostTexture = (input) => typeof input === "object" && input !== null && "texture" in input && typeof input.width === "number" && !(input instanceof Float32Array);
var isFloatPicture = (input) => typeof input === "object" && input !== null && input.data instanceof Float32Array && typeof input.width === "number";
var isPassRef = (input) => typeof input === "object" && input !== null && "pass" in input && typeof input.pass === "number";
var ShaderPipeline = class {
  canvas;
  width;
  height;
  gl;
  passes = [];
  textures;
  copy;
  encode = null;
  decode = null;
  decoded = null;
  /** Float pictures converted to what shaders expect, by `pass:control` (or `mask`, `under`). */
  converted = /* @__PURE__ */ new Map();
  mask = null;
  compositor = null;
  composed = null;
  /** What the last frame's output is in: the last pass's target, or the masked composite. */
  result = null;
  format;
  rendered = 0;
  lastTime = null;
  pixels;
  /** Whether the context is the host's: then every call puts its state back. */
  hosted;
  /** Host textures in image controls or the mask, copied at each render, by `pass:control` (or `mask`, `under`). */
  hostInputs = /* @__PURE__ */ new Map();
  constructor(options) {
    const { passes, width, height } = options;
    if (!passes?.length) throw new Error("A pipeline needs at least one pass.");
    this.width = Math.max(1, Math.round(width));
    this.height = Math.max(1, Math.round(height));
    if (options.gl && options.canvas) throw new Error("Give a pipeline a canvas or a host's gl context, not both.");
    this.hosted = Boolean(options.gl);
    let gl;
    if (options.gl) {
      gl = options.gl;
      this.canvas = gl.canvas;
    } else {
      this.canvas = options.canvas ?? newCanvas(this.width, this.height);
      this.canvas.width = this.width;
      this.canvas.height = this.height;
      gl = createContext(this.canvas, true, Boolean(options.alpha));
    }
    if (!gl) throw new Error("WebGL2 is not available in this browser.");
    this.gl = gl;
    const saved = this.hosted ? saveGlState(gl) : null;
    this.textures = new TextureCache(gl, () => {
    }, void 0, (upload) => this.guard(upload));
    this.pixels = new Uint8Array(this.width * this.height * 4);
    this.format = options.format ?? "rgba8";
    try {
      if (!(this.format in FORMATS)) throw new Error(`The format "${String(this.format)}" is not one of ${Object.keys(FORMATS).join(", ")}.`);
      if (this.format !== "rgba8" && !gl.getExtension("EXT_color_buffer_float")) {
        throw new Error(`This GPU cannot render to float textures (EXT_color_buffer_float), so the format "${this.format}" is not available here; use "rgba8".`);
      }
      if (this.format === "rgba32f" && !gl.getExtension("OES_texture_float_linear")) {
        throw new Error('This GPU cannot sample 32-bit float textures smoothly (OES_texture_float_linear); use "rgba16f", which keeps HDR at half precision.');
      }
      this.copy = linkUtilityProgram(gl, COPY_SOURCE);
      passes.forEach((spec, i) => {
        const label = passLabel(i, spec);
        const controls = parseControls(spec.source);
        const compiled = compileShader(gl, spec.source, controls);
        if (!compiled.ok) throw new PassCompileError(i, label, compiled.errors);
        this.passes.push({ label, spec, controls, shader: compiled.shader, values: spec.values, inputs: /* @__PURE__ */ new Map(), current: this.target(), previous: null });
      });
      passes.forEach((spec, i) => {
        for (const [name, input] of Object.entries(spec.inputs ?? {})) this.setInput(i, name, input);
      });
      this.syncTextures();
      if (options.mask) this.setMask(options.mask);
    } catch (e) {
      this.dispose();
      throw e;
    } finally {
      if (saved) restoreGlState(gl, saved);
    }
  }
  /**
   * The last frame's output as a texture in the pipeline's context: rows
   * bottom up, sRGB-encoded (in the pipeline's format), straight alpha, with
   * mipmaps. It is the pipeline's: sample it, do not change it. It holds the
   * frame until the next `render`. With a host `gl`, this is how the output
   * reaches the host without a read back.
   */
  get outputTexture() {
    this.context();
    return this.resultTarget().texture;
  }
  /** Runs `work` with the host's state saved and put back (with a context of the pipeline's own, just runs it). */
  guard(work) {
    const gl = this.gl;
    if (!this.hosted || !gl) return work();
    const saved = saveGlState(gl);
    try {
      return work();
    } finally {
      restoreGlState(gl, saved);
    }
  }
  /** Each pass's controls, in pass order. */
  get controls() {
    return this.passes.map((p) => p.controls);
  }
  /** Changes a pass's control values for the frames that follow. */
  setValues(pass, values) {
    return this.guard(() => {
      this.pass(pass).values = values;
      this.syncTextures();
    });
  }
  /**
   * Feeds a pass's image control `name` from another pass, its own last
   * frame, or a picture (see {@link PassInput}); `null` goes back to the
   * control's URL. Throws for a name that is not an image control of the
   * pass, or a pass that does not exist.
   */
  setInput(pass, name, input) {
    return this.guard(() => {
      const state = this.pass(pass);
      const control = state.controls.find((c) => c.name === name);
      if (!control || control.type !== "sampler2D") {
        const images = state.controls.filter((c) => c.type === "sampler2D").map((c) => c.name);
        throw new Error(`${state.label} has no image control "${name}"; ${images.length ? `its image controls are ${images.join(", ")}` : "it has none"}.`);
      }
      const key = `${pass}:${name}`;
      state.inputs.delete(name);
      this.textures.setLive(key, null);
      if (!isFloatPicture(input) && !isHostTexture(input)) this.forget(key);
      if (!isHostTexture(input)) this.hostInputs.delete(key);
      if (input === null) return void this.syncTextures();
      if (input === "previous") {
        if (pass === 0) throw new Error(`${state.label} is the first pass: it has no previous pass to read. Give "${name}" a picture instead.`);
      } else if (input === "feedback") {
        this.history(pass);
      } else if (isPassRef(input)) {
        if (!Number.isInteger(input.pass) || input.pass < 0 || input.pass >= this.passes.length) {
          throw new Error(`${state.label} reads pass ${input.pass}, and there are ${this.passes.length} passes (0 to ${this.passes.length - 1}).`);
        }
        if (input.pass >= pass) this.history(input.pass);
      } else if (isFloatPicture(input)) {
        this.convert(key, `${state.label}: a float picture for "${name}"`, input);
      } else if (isHostTexture(input)) {
        this.hostInput(key, `${state.label}: the texture for "${name}"`, input);
      } else {
        this.textures.setLive(key, input);
      }
      state.inputs.set(name, input);
      this.syncTextures();
    });
  }
  /**
   * Limits where the pipeline's effect applies (see {@link PipelineMask}):
   * by a coverage picture, a rectangle, or both. Where coverage is 0 the
   * picture `under` shows (or, without one, the output is transparent);
   * where it is 1, the effect. `null` removes it. Pictures are read when
   * set: set the mask again for the next frame's.
   */
  setMask(mask) {
    return this.guard(() => {
      for (const key of ["mask", "under"]) {
        this.textures.setLive(key, null);
        this.forget(key);
        this.hostInputs.delete(key);
      }
      this.mask = null;
      if (!mask) return;
      if (mask.picture === void 0 && mask.region === void 0) throw new Error("A mask needs a picture (its coverage), a region, or both.");
      if (mask.region !== void 0) {
        const r = mask.region;
        if (!Array.isArray(r) || r.length !== 4 || !r.every((v) => typeof v === "number" && Number.isFinite(v)) || !(r[2] > 0 && r[3] > 0)) {
          throw new Error(`A mask's region is [x, y, width, height] in output pixels from the top left, with a width and height above 0; got ${JSON.stringify(r)}.`);
        }
      }
      if (mask.channel !== void 0 && mask.channel !== "alpha" && mask.channel !== "luminance") {
        throw new Error(`A mask's channel is "alpha" or "luminance"; got ${JSON.stringify(mask.channel)}.`);
      }
      const under = mask.under;
      if (under !== void 0 && isPassRef(under) && !this.passes[under.pass]) {
        throw new Error(`A mask's under reads pass ${under.pass}, and there are ${this.passes.length} passes (0 to ${this.passes.length - 1}).`);
      }
      for (const [key, picture] of [
        ["mask", mask.picture],
        ["under", under]
      ]) {
        if (picture === void 0 || isPassRef(picture)) continue;
        const what = `A mask's ${key === "mask" ? "picture" : "under"}`;
        if (isFloatPicture(picture)) this.convert(key, what, picture);
        else if (isHostTexture(picture)) this.hostInput(key, what, picture);
        else this.textures.setLive(key, picture);
      }
      this.mask = mask;
    });
  }
  /** Settles once every image the passes show has loaded, and every live video has a frame (see `ShaderFrames.ready`). */
  async ready() {
    await Promise.all([this.textures.ready(this.urls()), this.textures.liveReady()]);
  }
  /**
   * Draws the frame at `time` seconds: every pass in order, the output on
   * `canvas`. With a host `gl` the output stays in {@link outputTexture}
   * unless `target` says where to draw it: a framebuffer of the host's, or
   * `null` for the context's canvas.
   */
  render(time, options = {}) {
    this.guard(() => this.draw(time, options));
  }
  draw(time, options) {
    const gl = this.context();
    for (const [key, host] of this.hostInputs) this.copyHost(key, host);
    const delta = options.delta ?? (this.lastTime === null ? 0 : time - this.lastTime);
    const state = {
      width: this.width,
      height: this.height,
      time,
      delta,
      frame: options.frame ?? this.rendered,
      mouse: options.mouse ?? [0, 0, 0, 0],
      pointer: options.pointer,
      clicks: options.clicks && clicksUniform(options.clicks, time),
      trail: options.trail && trailUniform(options.trail, time),
      ...options.audio ? { audio: options.audio.audio ?? [0, 0, 0, 0], spectrum: options.audio.spectrum ?? SILENT, beat: options.audio.beat ?? -1 } : {},
      ...options.scroll ? { scroll: options.scroll } : {}
    };
    this.passes.forEach((pass, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, pass.current.framebuffer);
      gl.viewport(0, 0, this.width, this.height);
      if (pass.spec.blend === "over" && i > 0) {
        this.drawCopy(this.passes[i - 1].current.texture);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      drawFrame(gl, pass.shader, pass.controls, pass.values, state, this.sourceFor(i));
      gl.disable(gl.BLEND);
      gl.bindTexture(gl.TEXTURE_2D, pass.current.texture);
      gl.generateMipmap(gl.TEXTURE_2D);
    });
    const result = this.mask ? this.composite(this.output.current) : this.output.current;
    const present = this.hosted ? options.target : options.target ?? null;
    if (present !== void 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, present);
      gl.viewport(0, 0, this.width, this.height);
      this.drawCopy(result.texture);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.result = result;
    for (const pass of this.passes) {
      if (pass.previous) [pass.current, pass.previous] = [pass.previous, pass.current];
    }
    this.rendered += 1;
    this.lastTime = time;
  }
  /** Clears every pass's last frame, so feedback starts again as on the first frame. */
  resetFeedback() {
    return this.guard(() => {
      const gl = this.context();
      for (const pass of this.passes) {
        if (pass.previous) this.clear(pass.previous);
        if (pass.previous) this.clear(pass.current);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.rendered = 0;
      this.lastTime = null;
    });
  }
  /** The last frame's output as RGBA bytes, rows top down (as `ShaderFrames.readPixels`). */
  readPixels(out) {
    return this.guard(() => {
      const gl = this.context();
      const { width, height } = this;
      const target = out ?? new Uint8Array(width * height * 4);
      if (target.length !== width * height * 4) throw new RangeError(`readPixels needs a buffer of ${width * height * 4} bytes.`);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.resultTarget().framebuffer);
      if (this.format === "rgba8") gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, this.pixels);
      else {
        const floats = new Float32Array(width * height * 4);
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, floats);
        for (let i = 0; i < floats.length; i++) this.pixels[i] = Math.round(Math.min(1, Math.max(0, floats[i])) * 255);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const row = width * 4;
      for (let y = 0; y < height; y++) target.set(this.pixels.subarray((height - 1 - y) * row, (height - y) * row), y * row);
      return target;
    });
  }
  /**
   * The last frame's output as floats: RGBA, rows top down, in linear light
   * (sRGB primaries), straight alpha, as {@link FloatPicture}. With a float
   * `format` colour keeps its precision and may exceed 1; with `rgba8` it is
   * the 8-bit output, decoded. Pass `out` to reuse a buffer.
   */
  readFloatPixels(out) {
    return this.guard(() => {
      const gl = this.context();
      const { width, height } = this;
      const n = width * height * 4;
      const target = out ?? new Float32Array(n);
      if (target.length !== n) throw new RangeError(`readFloatPixels needs a buffer of ${n} floats.`);
      if (this.format === "rgba8") {
        const bytes = this.readPixels();
        for (let i = 0; i < n; i += 4) {
          target[i] = srgbToLinear(bytes[i] / 255);
          target[i + 1] = srgbToLinear(bytes[i + 1] / 255);
          target[i + 2] = srgbToLinear(bytes[i + 2] / 255);
          target[i + 3] = bytes[i + 3] / 255;
        }
        return target;
      }
      this.decode ??= linkUtilityProgram(gl, DECODE_SOURCE);
      this.decoded ??= this.target();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.decoded.framebuffer);
      gl.viewport(0, 0, width, height);
      this.drawWith(this.decode, this.resultTarget().texture);
      const rows = new Float32Array(n);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, rows);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const row = width * 4;
      for (let y = 0; y < height; y++) target.set(rows.subarray((height - 1 - y) * row, (height - y) * row), y * row);
      return target;
    });
  }
  /** The last frame's output as an `ImageData` (see `ShaderFrames.readImageData`). */
  readImageData() {
    const data = new Uint8ClampedArray(this.width * this.height * 4);
    this.readPixels(data);
    if (typeof ImageData !== "undefined") return new ImageData(data, this.width, this.height);
    return { data, width: this.width, height: this.height, colorSpace: "srgb" };
  }
  /** The last frame's output as an `ImageBitmap` (see `ShaderFrames.toImageBitmap`). */
  async toImageBitmap() {
    this.context();
    if (this.hosted) throw new Error("A pipeline in a host's context does not own its canvas: use outputTexture, render(t, { target }) or readImageData.");
    return createImageBitmap(this.canvas);
  }
  /** Releases the GL context now rather than at garbage collection. */
  dispose() {
    if (this.gl) this.guard(() => this.free());
  }
  free() {
    const gl = this.gl;
    if (!gl) return;
    for (const pass of this.passes) {
      gl.deleteProgram(pass.shader.program);
      for (const t of [pass.current, pass.previous]) {
        if (!t) continue;
        gl.deleteFramebuffer(t.framebuffer);
        gl.deleteTexture(t.texture);
      }
    }
    for (const t of this.converted.values()) this.deleteTarget(t);
    for (const t of [this.decoded, this.composed]) if (t) this.deleteTarget(t);
    for (const program of [this.copy, this.encode, this.decode]) if (program) gl.deleteProgram(program);
    if (this.compositor) gl.deleteProgram(this.compositor);
    this.textures?.dispose();
    if (!this.hosted) gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.gl = null;
  }
  /** The last frame's output (before any frame: the last pass's empty target). */
  resultTarget() {
    return this.result ?? this.output.current;
  }
  get output() {
    return this.passes[this.passes.length - 1];
  }
  pass(index) {
    const state = this.passes[index];
    if (!state) throw new Error(`There is no pass ${index}; the pipeline has ${this.passes.length} (0 to ${this.passes.length - 1}).`);
    return state;
  }
  /** Gives a pass a second target, so its last frame can be read while it draws the next. */
  history(index) {
    const state = this.passes[index];
    if (!state.previous) state.previous = this.clear(this.target());
  }
  /** What `drawFrame` binds for pass `index`'s image controls: other passes' outputs, pictures, or URLs. */
  sourceFor(index) {
    const state = this.passes[index];
    return {
      texture: (url) => this.textures.texture(url),
      liveTexture: (name) => {
        const input = state.inputs.get(name);
        if (input === void 0) return void 0;
        if (input === "previous") return this.passes[index - 1].current.texture;
        if (input === "feedback") return state.previous.texture;
        if (isPassRef(input)) {
          const source = this.passes[input.pass];
          return input.pass < index ? source.current.texture : source.previous.texture;
        }
        if (isFloatPicture(input) || isHostTexture(input)) return this.converted.get(`${index}:${name}`).texture;
        return this.textures.liveTexture(`${index}:${name}`);
      }
    };
  }
  target(width = this.width, height = this.height) {
    const gl = this.context();
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const [internal, type] = FORMATS[this.format](gl);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, width, height, 0, gl.RGBA, type, null);
    gl.generateMipmap(gl.TEXTURE_2D);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, framebuffer };
  }
  /** Fills a target with transparent black. */
  clear(target) {
    const gl = this.context();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return target;
  }
  /** Blends the effect's output with what is under it by the mask's coverage, into the composite target. */
  composite(effect) {
    const gl = this.context();
    const mask = this.mask;
    this.compositor ??= linkUtilityProgram(gl, COMPOSITE_SOURCE);
    this.composed ??= this.target();
    const program = this.compositor;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.composed.framebuffer);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(program);
    const at = (name) => gl.getUniformLocation(program, name);
    const bind = (unit, name, texture) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture ?? null);
      if (texture && unit > 0) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      gl.uniform1i(at(name), unit);
    };
    const picture = (key, value) => {
      if (value === void 0) return void 0;
      if (isPassRef(value)) return this.passes[value.pass].current.texture;
      if (isFloatPicture(value) || isHostTexture(value)) return this.converted.get(key).texture;
      return this.textures.liveTexture(key);
    };
    const maskTexture = picture("mask", mask.picture);
    const underTexture = picture("under", mask.under);
    bind(0, "flair_source", effect.texture);
    bind(1, "flair_mask", maskTexture);
    bind(2, "flair_under", underTexture);
    gl.uniform1i(at("flair_hasMask"), maskTexture ? 1 : 0);
    gl.uniform1i(at("flair_hasUnder"), underTexture ? 1 : 0);
    gl.uniform1i(at("flair_luminance"), mask.channel === "luminance" ? 1 : 0);
    gl.uniform1i(at("flair_invert"), mask.invert ? 1 : 0);
    gl.uniform2f(at("flair_size"), this.width, this.height);
    const [x, y, w, h] = mask.region ?? [0, 0, this.width, this.height];
    gl.uniform4f(at("flair_region"), x, this.height - y - h, w, h);
    gl.uniform1i(at("flair_hasRegion"), mask.region ? 1 : 0);
    gl.uniform1f(at("flair_feather"), Math.max(0, mask.feather ?? 0));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, this.composed.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    return this.composed;
  }
  /** Draws `texture` as it is into the bound framebuffer. */
  drawCopy(texture) {
    this.drawWith(this.copy, texture);
  }
  /** Runs one of Flair's own programs over `texture` into the bound framebuffer. */
  drawWith(program, texture) {
    const gl = this.context();
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(program, "flair_source"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /**
   * Uploads a float picture and converts it, on the GPU, to what shaders
   * expect: sRGB-encoded (extended past 0–1), rows bottom up, in the
   * pipeline's format, with mipmaps. Done when the input is set: set it
   * again for the next frame's picture.
   */
  convert(key, what, picture) {
    const gl = this.context();
    const { width, height, data } = picture;
    if (!(width >= 1 && height >= 1) || data.length !== width * height * 4) {
      throw new RangeError(`${what} needs width \xD7 height \xD7 4 floats (${width} \xD7 ${height} \xD7 4 = ${width * height * 4}); it has ${data.length}.`);
    }
    const raw = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, raw);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    let target = this.converted.get(key);
    if (!target || target.width !== width || target.height !== height) {
      if (target) this.deleteTarget(target);
      target = { ...this.target(width, height), width, height };
      this.converted.set(key, target);
    }
    this.encode ??= linkUtilityProgram(gl, ENCODE_SOURCE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, width, height);
    this.drawWith(this.encode, raw);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteTexture(raw);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  /** Takes a host texture for `key`, copied into a texture of the pipeline's at each render. */
  hostInput(key, what, host) {
    const gl = this.context();
    if (!this.hosted) throw new Error(`${what} is a texture, which only a pipeline in the host's own context can read (the gl option).`);
    if (!gl.isTexture(host.texture) || !(host.width >= 1 && host.height >= 1)) {
      throw new Error(`${what} needs { texture, width, height }: a texture of this context, and its size in pixels (at least 1 \xD7 1).`);
    }
    this.hostInputs.set(key, host);
    this.copyHost(key, host);
  }
  /** Copies a host texture as it is (its own filtering left alone) into the pipeline's texture for `key`, with mipmaps. */
  copyHost(key, host) {
    const gl = this.context();
    const { width, height } = host;
    let target = this.converted.get(key);
    if (!target || target.width !== width || target.height !== height) {
      if (target) this.deleteTarget(target);
      target = { ...this.target(width, height), width, height };
      this.converted.set(key, target);
    }
    gl.bindTexture(gl.TEXTURE_2D, host.texture);
    const minFilter = gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    gl.viewport(0, 0, width, height);
    this.drawCopy(host.texture);
    gl.bindTexture(gl.TEXTURE_2D, host.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  /** Frees a converted float picture. */
  forget(key) {
    const target = this.converted.get(key);
    if (target) this.deleteTarget(target);
    this.converted.delete(key);
  }
  deleteTarget(target) {
    const gl = this.gl;
    if (!gl) return;
    gl.deleteFramebuffer(target.framebuffer);
    gl.deleteTexture(target.texture);
  }
  /** The URLs image controls show: those not fed by an input. */
  urls() {
    return this.passes.flatMap((p) => imageUrls(p.controls.filter((c) => !p.inputs.has(c.name)), p.values));
  }
  syncTextures() {
    const urls = this.urls();
    this.textures.retain(urls);
    for (const url of urls) this.textures.request(url);
  }
  context() {
    if (!this.gl) throw new Error("This pipeline has been disposed.");
    if (this.gl.isContextLost()) throw new Error("The graphics context was lost.");
    return this.gl;
  }
};
function newCanvas(width, height) {
  if (typeof document !== "undefined") return document.createElement("canvas");
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(width, height);
  throw new Error("There is no canvas here: ShaderPipeline needs a page or a Worker with OffscreenCanvas.");
}

// src/catalog/layer-index.generated.ts
var LAYER_INDEX = "mesh-gradient:s:: aurora:s:: gradient-flow:s:: conic-sweep:s:: silk:s:: grainy-gradient:s:: stripe-gradient:s:: holographic-gradient:s:: radial-glow:s:: stepped-gradient:s:: marble:s:: smoke:s:: lava-lamp:s:: plasma:s:: caustics:s:: flames:s:: reaction-diffusion:s:: cell-division:s:: coral-growth:s:: veins:s:: ferrofluid:s:: jellyfish:s:: fur:s:: neon-fluid:s:: molten-web:s:: iridescent-blobs:s:: spider-web:s:: blob-morph:v:: dot-wave:s:: truchet:s:: hex-pulse:s:: voronoi:s:: moire:s:: kaleidoscope:s:: stripes:s:: memphis-pattern:s:: chevron-tunnel:s:: neon-circuit:s:: ribbon-bands:s:: concentric-shapes:s:: shape-tiles:s:: pixel-bloom:s::o stained-glass:s:: neon-worms:s:: bokeh:s::o god-rays:s:: sparkles:s::o neon-ripple:s:: light-ribbons:s:: light-waves:s:: tarot-reveal:s:ivg: prism-light:s:: prism-burst:s:: orbit-swoosh:s::o tick-ring-burst:s::o seed-head-burst:s::o relight:s:ivg: point-light:s:ivg: studio-lighting:s:ivg: time-of-day:s:ivg: gobo-projection:s:ivgtm: neon-spill:s:ivg: candlelight:s:ivg: pool-caustics:s:ivg: party-lights:s:ivg: lamp-switch:v:: starfield:s:: nebula:s:: event-horizon:s:: planet:s:: spiral-galaxy:s:: solar-system:s:: shooting-star:s::o meteor-shower:s:: comet:s:: northern-lights:s:: satellite-pass:s:: star-trails:s:: neon-warp:s:: synthwave:s:: digital-rain:s:: dither-gradient:s:: image-8bit:s:ivg: gameboy-screen:s:ivg: pixel-fire:s:: pixel-landscape:s:: outrun-road:s:: palette-cycle:s:: raster-bars:s:igtm: loading-stripes:s:: pixel-water:s:: image-pixel-sort:s:ivg: image-led-wall:s:ivg: image-subpixel:s:ivg: image-bricks:s:ivg: pixel-sprites:s:: pixel-city:s:: pixel-text:v:t: coin-spin:v:: space-invader:v:: pixel-heart-health:v:: rpg-dialog:v:t: led-ticker:v:t: tv-static:s:: crt:s:ivg: crt-power:s:ivg: vertical-roll:s:ivg: crt-television:s:ivg: crt-terminal:v:t: led-net:s:ivg: image-ripple:s:ivg: image-glitch:s:ivg: image-duotone:s:ivg: image-halftone:s:ivg: image-pixelate:s:ivg: image-ken-burns:s:ivg: image-ascii:s:ivg: image-shatter:s:ivg: image-melt:s:ivg: image-risograph:s:ivg: image-thermal:s:ivg: image-edge-glow:s:ivg: image-tilt-shift:s:ivg: image-slit-scan:s:ivg: image-mosaic:s:ivg: image-chromatic-lens:s:ivg: image-oil-paint:s:ivg: image-chroma-key:s:ivg: image-lut-grade:s:ivg: scratch-card:s:ivg: polaroid-develop:s:ivg: censor-pixelate:s:ivg: censor-blur:s:ivg: censor-scramble:s:ivg: redaction-bars:s:ivg: image-pencil-sketch:s:ivg: image-watercolor:s:ivg: image-crosshatch:s:ivg: image-charcoal:s:ivg: sketch-reveal:s:ivg: wireframe-reveal:s:ivg: film-look:s:ivg: image-pixel-stretch:s:ivg: image-photocopy:s:ivg: image-stained-glass:s:ivg: anamorphic-lens:s:ivg: rack-focus:s:ivg: bleach-bypass:s:ivg: technicolor:s:ivg: day-for-night:s:ivg: trailer-title-slam:s:igtm: dolly-zoom:s:ivg: daydream:s:ivg: opening-credits:v:t: end-credits-roll:v:t: letterbox:s::o academy-leader:s:: cinema-projector:s:ivg: film-strip:s:ivg: film-damage:s:ivg: dramatic-letterbox:s:ivg: film-projector:v:: beauty-skin-smooth:s:ivg: beauty-dewy-glow:s:ivg: beauty-soft-focus:s:ivg: beauty-brighten:s:ivg: beauty-lip-tint:s:ivg: beauty-blush:s:ivg: beauty-eyeshadow:s:ivg: beauty-highlighter:s:ivg: beauty-retouch-reveal:s:ivg: beauty-product-shine:s:ivg: lipstick-swipe:v:t: swatch-reveal:v:t: rain-on-glass:s::o snowfall:s::o lens-flare:s::o vignette-grain:s::o scanline-sweep:s::o spotlight:s::o embers:s::o shine-sweep:s::o glare-sweep:s::o frost-creep:s::o pixel-speckles:s::o cobweb-corners:s::o viewfinder:v:t: light-strand-text:s:igtm:o shader-text:s:igtm: swash-text:s:igtm:o echo-text:s:igtm: stretch-text:s:igtm: glass-text:s:ivgtm: chrome-text:s:igtm:o iridescent-text:s:igtm:o drip-text:v:t: typewriter:v:t: scramble-text:v:t: kinetic-stagger:v:t: caption-word-bounce:v:t: caption-karaoke:v:t: caption-pop:v:t: neon-sign:v:t: stroke-draw-text:v:t: split-reveal:v:t: highlighter:v:t: word-cycle:v:t: liquid-fill:v:t: glitch-text:v:t: extruded-text:v:t: circle-text:v:t: zalgo-text:v:t: fogged-mirror-writing:v:t: scratched-text:v:t: ransom-note:v:t: carved-pumpkin-text:v:t: feature-morph:s:ivg: silhouette-morph:s:igtm: shape-morph:v:p: icon-toggle:v:: morph-sequence:v:: gooey-morph:v:: particle-morph:v:p: digit-morph:v:: word-to-icons:v:t: click-ripple:s::o click-burst:s::o cursor-glow:s::o hover-liquid:s:ivg: hover-reveal:s:ivg: magnifier:s:ivg: holo-card:s:ivg:o card-flip:s:ivg:o press-charge:s::o hover-swap:s:ivg: dragover-attract:s::o condensation-wipe:s:ivg: web-shot:s::o before-after:s:ivg: cursor-follow-eyes:s::o mirror-mismatch:s:ivg: like-button:v:: toggle-switch:v:: checkbox:v:t: menu-toggle:v:: bookmark:v:: copy-button:v:t: send-button:v:t: download-button:v:: link-hover:v:t: button-hover-fill:v:t: tooltip-pop:v:t: press-button:v:t: toast-notification:v:t: slider-scrub:v:t: card-fan:v:t: haunted-hover:v:t: fireworks:s::o sparkler:s::o explosion:s::o spark-fountain:s::o roman-candle:s::o fuse-burn:s::o smoke-bomb:s::o light-show:s:: card-complete-burst:s::o firework-burst:v:: time-echo:s:ivg: chrono-split:s:ivg: time-slice:s:ivg: rewind:s:ivg: bullet-time:s:ivg: time-tunnel:s:ivg: speed-ramp:s:ivg: stutter-freeze:s:ivg: time-lapse-clock:v:: drip-melt:s:ivg: heat-haze:s:ivg: wax-melt:s:igtm: melting-text:s:igtm:o liquify:s:ivg: dali-clock:s:: lava-flow:s:: ice-cube-melt:v:: candle:v:: device-showcase:s:ivgn:o screenshot-carousel:s:ivgn:o device-morph:s:ivgn:o bento-montage:s:ivgn:o photo-scatter:s:ivgn:o filmstrip-montage:s:ivgn:o split-grid-reveal:s:ivgn:o orbit-gallery:s:ivgn:o before-after-series:s:ivgn:o wall-zoom:s:ivgn: logo-wall:v:n: lightning:s::o tesla-arc:s::o plasma-ball:s:: electric-border:s::o electric-text:s:igtm: jacobs-ladder:s:: short-circuit:s::o power-surge:s:ivg: electric-field:s:: zap-icon:v:: power-button:v:: fire-border:s::o flaming-text:s:igtm:o burn-away:s:ivg:o fire-ring:s::o fireball:s::o campfire:s:: flame-icon:v:: match-strike:v:: hologram:s:ivg:o hologram-text:s:igtm:o hologram-projector:s::o holo-hud:v:t: holo-panel:v:t: paint-splatter:s::o ink-splash:s:: splash-crown:s:: goo-splat:s::o paint-roller:s:ivg:t water-splash:s::o slime-curtain-wipe:s:ivg:t gooey-frame:s::o goo-vortex:s:: splat-stamp:v:: slime-drop:v:t: soap-bubbles:s::o underwater-bubbles:s:ivg: fizz:s:: foam:s:: bubble-wrap:s:: lava-bubbles:s:: chat-bubble:v:t: holo-foil-sticker:s:igtm:o sticker-cutout:s:igtm:o sticker-peel-reveal:s:ivg:t sticker-slap:v:t: sticker-peel:v:t: holo-sticker:v:t: sticker-sheet:v:t: stamp-badge:v:t: washi-tape:v:: seal-badge:v:t: die-cut-sticker:v:t: sticker-label:v:t: speech-sticker:v:t: sticker-wrap:v:p: motion-streak:v:: dotted-trail:v:: comet-trail:s:p:o ribbon-trail:s:p:o sparkle-trail:s:p:o pixerate-paint:s:p:o brush-trail:s:p:o ghost-trail:s:p:o light-painting:s:p: border-beam:s:p:o glass-tube:s:p: glass-writing:s:p: swoosh-underline:s:p:o route:v:p: signature:v:p: text-on-path:v:tp: flow-particles:s:: magnetic-swarm:s::o dust-in-light:s::o boids:s:: particle-text:s:igtm: confetti-cannon:s::o fireflies:s:: plexus-web:s:: live-network:s:: network-bloom:s:: rubble-fall:s::o glass-shatter:s:ivg: crumbling-text:s:igtm:o paper-shreds:s::o leaves-blowing:s::o sand-erosion:s:igtm:o money-rain:s::o petal-fall:s::o shockwave:s:ivg: ground-slam:s:: impact-frame:s:ivg: meteor-strike:s:: screen-shake:s:ivg: pixel-explosion:v:: hit-marker:v:: comic-book:s:ivg: cel-shade:s:ivg: action-lines:s:ivg: sound-effect:v:t: speech-bubble:v:t: fight-cloud:v:: dizzy-stars:v:: cartoon-poof:v:t: line-boil:v:p: doodle-burst:v:t: focus-lines:s::o manga-tone:s:ivg: anime-sky:s:: sakura-petals:s::o shoujo-sparkles:s:: gloom-lines:s::o anime-emotes:v:: menacing:v:t: eyecatch:v:t: vhs-tracking:s:ivg: night-vision-cam:s:ivg: signal-lost:s:ivg: trail-cam:s:ivg: ghost-apparition:s:ivg: ectoplasm-wisps:s:: spirit-orbs:s:ivg: eyes-in-the-dark:s:: creeping-dark:s:ivg: shadow-hands:s:ivg: rust-spread:s:ivg: mold-bloom:s:ivg: wither:s:ivg: peeling-wallpaper:s:ivg: aged-photo:s:ivg: film-burn:s:ivg: tentacles:s:: bat-swarm:s:: passing-silhouette:s:ivg: summoning-circle:s:: cauldron:s:: candle-ring:s:: scare-cut:s:ivg: subliminal-flicker:s:ivg: failing-light:s:ivg: heartbeat-vignette:s:ivg: blood-drip-border:s::o claw-slash:s:ivg: blood-moon:s:: possessed-text:v:t: rune-glow:v:t: bleeding-text:v:t: emergency-broadcast:v:t: poltergeist:v:t: siren-lights:s::o red-alert:s:ivg: caution-tape:v:t: emergency-alert:v:t: deep-fried:s:ivg: dramatic-zoom:s:ivg: laser-eyes:s:ivg: to-be-continued:s:ivgtm: needs-more-jpeg:s:ivg: triggered:s:ivgtm: vaporwave-grade:s:ivgtm: galaxy-brain:s:ivg: sad-mode:s:ivg: game-over-banner:s:ivgtm: impact-caption:v:t: deal-with-it:v:t: stonks-chart:v:t: error-cascade:v:t: bonk:v:t: hitmarker-montage:v:t: reaction-rain:v:: wordart-text:v:t: volumetric-clouds:s:: fog-banks:s::o rising-steam:s::o mist-over-image:s:ivg: sky-timelapse:s:: smoke-curl:s::o dry-ice-fog:s::o aura:s:ivg: bloom:s:ivg: pulsing-halo:s::o neon-outline:s:igtm:o backlight-glow:s:igtm: rim-light:s:ivg: glow-ring-pulse:v:: glow-button:v:t: long-shadow:s:igtm: drop-shadow-lift:s:igtm: light-sweep-shadows:s:: contact-shadow:s:: window-shadows:s:ivg: shadow-puppets:s:: floor-reflection:s:ivg:o lift-card:v:t: exploded-layers:v:: relief-hex-tiles:s:: relief-hex-ink:s:: relief-paper-text:s:igtm: relief-paper-waves:s:: relief-emboss:s:ivg: twirl:s:ivg: pinch-bulge:s:ivg: fisheye:s:ivg: mirror-tiles:s:ivg: wave-warp:s:ivg: ribbed-glass:s:ivg: shower-glass:s:ivg: datamosh:s:ivg: polar-warp:s:ivg: texture-displace:s:ivg: corner-pin:s:ivg: glass-orb:s:ivg: glass-blocks:s:ivg: cracked-glass:s:ivg: infinity-mirror:s:ivg: funhouse-mirror:s:ivg: spectrum-bars:s:a: circular-spectrum:s:ivga:o waveform-line:s:a:o bass-pulse:s:ivga:o audio-particles:s:a:o audio-plasma:s:a: vinyl:s:ivga:o black-hole-spectrum:s:a: cymatics:s:a: liquid-chrome:s:a: aurora-curtain:s:a: neon-skyline:s:a: fractal-pulse:s:a: ferrofluid-spikes:s:a: saturn-rings:s:a: solar-prominence:s:a: plasma-globe:s:a: pulsar:s:a: nebula-pillars:s:a: black-hole-silhouette:s:igtma: arcane-sigil:s:igtma: spell-trace:s:igtma:o ripple-dot:s:a:o scroll-reveal:s:ivg:o parallax-layers:s:: scroll-progress-glow:s::o scroll-velocity-blur:s:ivg: scroll-zoom:s:ivg: scroll-draw:v:p: scroll-counter:v:t: scroll-steps:v:t: lower-third:v:t: lower-third-stacked:v:tp: title-card:v:t: logo-reveal:v:tp: logo-sting:v:tp: end-card:v:t: countdown:v:t: subscribe-button:v:t: news-ticker:v:t: scoreboard:v:t: chapter-marker:v:t: hand-circle:v:: hand-arrow:v:t: callout:v:t: bracket-note:v:t: scribble-out:v:t: redact-box:v:t: step-badges:v:t: focus-box:v:: fake-cursor:v:t: tooltip-tour:v:t: presence-cursors:v:t: selection-frame:v:t: agent-working-border:s::o change-pulse:s::o gradient-border:s::o meteors:s::o background-beams:s:: grid-spotlight:s:: dot-grid:s:: glass-card:s:ivg: liquid-glass:s:ivg: noise-grain-bg:s:: metal-card:s::o card-spotlight:s:: dichroic-glass:s:ivg: marquee:v:t: number-ticker:v:t: animated-badge:v:t: swipe-stack:v:t: pack-opening:v:t: ai-prompt-bar:v:t: insight-cards:v:t: detail-panel:v:t: logo-cloud:v:t: app-window:v:t: globe:s:: rotating-shapes:s:: isometric-city:s:: wireframe-terrain:s:: metaballs-3d:s:: torus-knot:s:: cover-flow:s:ivg: gemstone:s::o rain-streaks:s::o thunderstorm:s:: rainbow:s:ivg: wind-gust:s::o hail:s::o ocean-waves:s:: underwater-scene:s:: pond-ripples:s:ivg: waterfall:s:: water-reflection:s:ivg: transition-focus-pull:s:ivg:t transition-flare-wipe:s:ivg:t transition-color-blocks:s:ivg:t transition-liquid-morph:s:ivg:t transition-displacement:s:ivg:t transition-luma:s:ivg:t transition-particle-swap:s:ivg:t transition-ink-bleed:s:ivg:t transition-whip-pan:s:ivg:t denoise-reveal:s:ivg: transition-pixel-dissolve:s:ivg:t transition-screen-melt:s:ivg:t transition-pixel-staircase:s:ivg:t transition-pixel-bloom:s:ivg:t transition-comic-panels:s:ivg:t transition-mirror-fold:s:ivg:t knockout-wipe:s:ivg:t transition-claw-slash:s:ivg:t transition-blood-wipe:s:ivg:t transition-shadow-swallow:s:ivg:t transition-static-cut:s:ivg:t transition-film-burn:s:ivg:t transition-wipe:s:ivg:t transition-iris:s:ivg:t transition-block-dissolve:s:ivg:t transition-grid-wipe:s:ivg:t transition-glass-wipe:s:ivg:t transition-twister:s:ivg:t transition-light-leak:s:ivg:t transition-cross-zoom:s:ivg:t goo-drop-reveal:v:t: liquid-loader:s::o glow-ring-spinner:s::o metaball-loader:s::o flame-loader:s::o ringed-orb:s::o generating-field:s::o pixel-bloom-reveal:s::o spinner:v:: bouncing-dots:v:: pulse-ping:v:: equalizer:v:: progress-ring:v:: upload-card:v:t: battery-charge:v:: chomp-loader:v:: pixel-snake-loader:v:: bubble-pop-loader:v:: skeleton-shimmer:v:: progress-bar:v:t: indeterminate-bar:v:: step-progress:v:t: circle-dots-loader:v:: wave-bars:v:: hourglass:v:: infinity-loader:v:: orbit-loader:v:: shape-morph-loader:v:: riffle-shuffle:v:: slop-vat:v:: spider-web-loader:v:: coffin-loader:v:: candle-burndown:v:: ghost-loader:v:: skeleton-hand-loader:v:: bar-chart:v:: line-chart:v:: stat-counter:v:t: timeline-track:v:: flow-network:v:t: donut-chart:v:t: pie-chart:v:t: gauge:v:t: bar-race:v:t: sparkline:v:t: leaderboard:v:t: area-chart:v:t: kpi-tile:v:t: rolodex:v:t: fan-out-links:v:t: hub-spoke-graph:v:t: stat-cards:v:t: year-scrubber:v:t: sentiment-tile:v:t: branch-menu:v:t: metric-strip:v:t: sticky-board:v:t: sheet-fill:v:t: success-check:v:: error-cross:v:: heartbeat:v:: confetti:v:: pixel-weather:v:: memphis-burst:v:: weather-icons:v:: notification-bell:v:: animated-arrows:v:: emoji-reactions:v:: bookmark-star:v:: trash-delete:v:: lock-unlock:v:: wifi-signal:v:: wish-star:v:: jack-o-lantern:v:: bat-flap:v:: skull-chatter:v::";

// src/catalog/layer-index.ts
var INPUT_LETTERS = { image: "i", video: "v", svg: "g", text: "t", mask: "m", path: "p", audio: "a", items: "n" };
var byId;
function entries() {
  if (byId) return byId;
  const inputs = new Map(Object.entries(INPUT_LETTERS).map(([k, v]) => [v, k]));
  byId = /* @__PURE__ */ new Map();
  for (const packed of LAYER_INDEX.split(" ")) {
    const [id, kind, accepts, flags] = packed.split(":");
    byId.set(id, { id, kind: kind === "s" ? "shader" : "vector", accepts: [...accepts].map((c) => inputs.get(c)), transition: flags.includes("t"), transparent: flags.includes("o") });
  }
  return byId;
}
function layerEffect(id) {
  return entries().get(id);
}
function layerEffectIds() {
  return [...entries().keys()];
}

// src/scene/layercheck.ts
var list = (names) => names.map((n) => `"${n}"`).join(", ");
var LAYER_FIELDS = ["id", "effect", "source", "preset", "values", "subject", "items", "timing", "role", "rect", "ids", "padding", "from", "until", "opacity", "fade"];
var TRANSITION_FIELDS = ["effect", "ms", "preset", "values"];
var MAX_TRANSITION_MS = 1e4;
function transitionIds() {
  return layerEffectIds().filter((id) => layerEffect(id).transition);
}
var LEGACY_EFFECTS = {
  gradient: '{ "effect": "mesh-gradient", "role": "background" }',
  flow: '{ "effect": "flow-network", "ids": [...] }',
  glow: '{ "effect": "glow-ring-pulse", "ids": [...] }',
  spotlight: '{ "effect": "spotlight", "role": "overlay" }',
  shimmer: '{ "effect": "skeleton-shimmer", "ids": [...] }',
  ripple: '{ "effect": "click-ripple", "ids": [...] }',
  timer: 'a timer from find_layer_effects ({ "text": "timer" })',
  counter: '{ "effect": "stat-counter", "ids": [...] }',
  highlight: '{ "effect": "highlighter", "ids": [...] }',
  blur: '{ "effect": "censor-blur", "ids": [...] }',
  burst: '{ "effect": "tick-ring-burst", "ids": [...] }',
  media: '{ "source": "<the shader from scene media>" }'
};
function legacyEffectIssues(shot) {
  const issues = [];
  if (shot.effects !== void 0) {
    const types = Array.isArray(shot.effects) ? [...new Set(shot.effects.map((e) => e && typeof e === "object" ? String(e.type) : "?"))] : [];
    const instead = types.map((t) => `${t} \u2192 ${LEGACY_EFFECTS[t] ?? "a catalog effect from find_layer_effects"}`).join("; ");
    issues.push(`Shot "effects" were replaced by "layers" of catalog effects; write "layers" instead${instead ? ` (${instead})` : ""}. A layer stops with its "until" ({ "shots": n } or ms).`);
  }
  if (shot.stopEffects !== void 0) issues.push(`Shot "stopEffects" was replaced by each layer's "until": give the layer that should stop { "until": { "shots": n } } (n shots after its own) or ms after its shot starts.`);
  return issues;
}
var isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function effectIdIssue(id, where) {
  if (typeof id !== "string") return `${where} "effect" is a catalog effect's id, like "aurora"; find_layer_effects lists them.`;
  if (layerEffect(id)) return void 0;
  if (getCameraMove(id)) return `${where} names "${id}", a camera move: it goes in the shot's camera "in" or "during", not in layers.`;
  if (getTextTreatment(id)) return `${where} names "${id}", a text treatment, which draws over a host's text (an agent's edits) rather than a picture a shot can show; it has no place in a scene. Use find_layer_effects for effects a layer can use.`;
  if (getTimingEffect(id)) return `${where} names "${id}", a timing effect, which retimes the layer's video: it goes in the layer's "timing": "${id}" (with a { "video": url } subject), not in "effect".`;
  return `There is no catalog effect "${id}" for ${where.toLowerCase()}.${didYouMean(id, layerEffectIds())} find_layer_effects lists the effects a layer can use.`;
}
var timingIds = () => timingEffects.map((e) => e.id);
function timingIssues(layer, named) {
  const timing = layer.timing;
  const shape = `${named} "timing" is a timing effect's id, like "retime-speed", or { "effect": id, "preset"?, "values"? }; find_layer_effects with { "kind": "timing" } lists them.`;
  let id;
  let preset;
  let values;
  if (typeof timing === "string") id = timing;
  else if (isObject(timing)) {
    const extra = Object.keys(timing).filter((k) => !LAYER_TIMING_FIELDS.includes(k));
    if (extra.length) return [`${named} "timing" has no field ${list(extra)}; it takes ${list(LAYER_TIMING_FIELDS)}.`];
    ({ effect: id, preset, values } = timing);
  } else return [shape];
  if (typeof id !== "string") return [shape];
  const issues = [];
  const effect = getTimingEffect(id);
  if (!effect) {
    if (layerEffect(id)) issues.push(`${named} "timing" names "${id}", which is not a timing effect: it draws a picture, so it goes in the layer's "effect". The timing effects are ${list(timingIds())}.`);
    else if (getCameraMove(id)) issues.push(`${named} "timing" names "${id}", a camera move: it goes in the shot's camera "in" or "during". The timing effects are ${list(timingIds())}.`);
    else issues.push(`There is no timing effect "${id}" for ${named.toLowerCase()}.${didYouMean(id, timingIds())} The timing effects are ${list(timingIds())}.`);
  } else {
    if (preset !== void 0 && typeof preset !== "string") issues.push(`${named} "timing" "preset" is a preset's name; "${id}"'s presets are ${list((effect.presets ?? []).map((p) => p.name))}.`);
    else if (values !== void 0 && !isObject(values)) issues.push(`${named} "timing" "values" is an object of control values, like { "speed": 0.5 }.`);
    else issues.push(...timingValues(effect, { ...preset !== void 0 ? { preset } : {}, ...values !== void 0 ? { values } : {} }).issues.map((m) => `${named} "timing": ${m}`));
  }
  const subject = layer.subject;
  if (subject === void 0) issues.push(`${named} has a "timing", which retimes a video, but no subject; give it { "subject": { "video": url } } (or { "slot": name } for the host to fill with a video).`);
  else if (isAsset(subject)) issues.push(`${named} has a "timing", which retimes a video, but its subject is an asset (an SVG or a picture, with only the one frame); give it { "video": url } or leave "timing" out.`);
  else if (!isSlot(subject)) {
    const kind = subjectKind(subject);
    if (kind && kind !== "video") issues.push(`${named} has a "timing", which retimes a video, but its subject is ${kind === "text" ? "text" : kind === "svg" ? "an SVG" : "an image"}, with only the one frame; give it { "video": url } or leave "timing" out.`);
  }
  return issues;
}
function timeIssue(value, field, where, ctx) {
  if (value === void 0) return void 0;
  if (typeof value === "number") return value >= 0 && Number.isFinite(value) ? void 0 : `${where} "${field}" in ms is 0 or more.`;
  if (isObject(value) && Object.keys(value).length === 1 && typeof value.shots === "number" && Number.isInteger(value.shots) && value.shots >= (field === "until" ? 1 : 0)) {
    const left = ctx.shots - 1 - ctx.shot;
    if (value.shots > left + (field === "until" ? 1 : 0))
      return `${where} "${field}" is { "shots": ${value.shots} }, but only ${left} shot${left === 1 ? "" : "s"} come${left === 1 ? "s" : ""} after shot ${ctx.shot + 1}; ${field === "until" ? `{ "shots": ${left + 1} } lasts to the end of the scene` : `use 0 to ${left}`}.`;
    return void 0;
  }
  return `${where} "${field}" is ms after its shot starts (like 400), or { "shots": n } for when the n-th shot after its own starts${field === "until" ? ' (default { "shots": 1 }: the next shot)' : ""}.`;
}
function checkLayer(layer, ctx) {
  const where = `Layer ${ctx.index + 1}`;
  if (!isObject(layer)) return [`${where} must be an object, like { "effect": "aurora" }.`];
  const issues = [];
  const named = typeof layer.id === "string" ? `${where} ("${layer.id}")` : where;
  for (const key of Object.keys(layer)) {
    if (!LAYER_FIELDS.includes(key)) issues.push(`${named} has no field "${key}"; layer fields are ${list(LAYER_FIELDS)}.`);
  }
  if (layer.id !== void 0 && !(typeof layer.id === "string" && /^[A-Za-z][\w-]*$/.test(layer.id)))
    issues.push(`${named} "id" is a name of letters, digits, "-" and "_", starting with a letter.`);
  let accepts;
  if (layer.effect !== void 0 && layer.source !== void 0) {
    issues.push(`${named} has both "effect" and "source"; give a catalog effect's id or a custom shader's source, not both.`);
  } else if (layer.effect !== void 0) {
    const problem = effectIdIssue(layer.effect, named);
    if (problem) issues.push(problem);
    else {
      const entry = layerEffect(layer.effect);
      if (entry.transition)
        issues.push(`"${entry.id}" is a transition: it blends the last shot into this one, so it goes in the shot's "transition": { "effect": "${entry.id}" }, not in "layers".`);
      accepts = entry.accepts;
    }
  } else if (layer.source !== void 0) {
    if (typeof layer.source !== "string" || !/\bmainImage\s*\(/.test(layer.source)) {
      issues.push(`${named} "source" is a GLSL ES 3.00 shader with void mainImage(out vec4 fragColor, in vec2 fragCoord), its uniforms declared with // @control.`);
    } else {
      issues.push(...valueIssues(parseControls(layer.source), layer.values, `${named}'s shader`));
    }
    if (layer.preset !== void 0) issues.push(`${named} has a custom "source", which has no presets; set its "values" instead.`);
  } else if (layer.subject === void 0) {
    issues.push(`${named} draws nothing: give it a catalog "effect" (find_layer_effects lists them), a custom shader "source", or a "subject" to show as a picture.`);
  } else if (layer.preset !== void 0 || layer.values !== void 0) {
    issues.push(`${named} is a bare picture (no "effect" or "source"), so it has no preset or values; add an "effect" to treat the picture.`);
  }
  if (layer.timing !== void 0) issues.push(...timingIssues(layer, named));
  if (layer.preset !== void 0 && typeof layer.preset !== "string") issues.push(`${named} "preset" is a preset's name.`);
  if (layer.values !== void 0 && !isObject(layer.values)) issues.push(`${named} "values" is an object of control values, like { "uSpeed": 0.5 }.`);
  const subject = layer.subject;
  if (subject !== void 0) {
    if (isSlot(subject)) {
      if (!/^[A-Za-z][\w-]*$/.test(subject.slot) || Object.keys(subject).length !== 1)
        issues.push(`${named} "subject" { "slot": name } names a slot the host fills at play time: letters, digits, "-" and "_", starting with a letter.`);
    } else if (isAsset(subject)) {
      if (!ASSET_REF.test(subject.asset) || Object.keys(subject).length !== 1)
        issues.push(`${named} "subject" { "asset": ref } names artwork in the host's library, like "pixerate:cat-heart": no spaces, at most 200 characters.`);
      else if (accepts && !accepts.includes("image") && !accepts.includes("svg"))
        issues.push(
          `"${layer.effect}" takes ${accepts.length ? list(accepts.filter((a) => SUBJECT_KINDS.includes(a) || a === "mask")) : "no subject"}, but an asset is an SVG or a picture; find_layer_effects with { "accepts": ["svg"] } finds effects that take one.`
        );
    } else {
      const kind = subjectKind(subject);
      const value = kind ? subject[kind] : void 0;
      if (!kind || typeof value !== "string" || !value) {
        issues.push(`${named} "subject" is one of { "image": url }, { "video": url }, { "svg": markup or url }, { "text": words }, { "slot": name } for the host to fill, or { "asset": ref } for the host's library to resolve.`);
      } else if (accepts) {
        const takes2 = kind === "text" ? accepts.includes("text") || accepts.includes("mask") : accepts.includes(kind);
        if (!takes2) {
          issues.push(
            accepts.length ? `"${layer.effect}" takes ${list(accepts.filter((a) => SUBJECT_KINDS.includes(a) || a === "mask"))}, not ${kind === "svg" ? "an SVG" : kind === "image" ? "an image" : `${kind === "text" ? "text" : "a video"}`}; give it one of those, or find_layer_effects with { "accepts": ["${kind}"] } finds effects that take one.` : `"${layer.effect}" makes its picture from nothing, so it takes no subject; leave "subject" out, or find_layer_effects with { "accepts": ["${kind}"] } finds effects that take one.`
          );
        }
      }
    }
  }
  if (layer.items !== void 0) {
    if (!Array.isArray(layer.items)) issues.push(`${named} "items" is a list of { "image": url } or { "svg": markup } items, each with an optional "device" and "label".`);
    else if (layer.effect === void 0) issues.push(`${named} has "items", which only a montage effect takes; give it one ("effect": "device-showcase", or find_layer_effects with { "accepts": ["items"] }).`);
    else if (accepts && !accepts.includes("items")) issues.push(`"${layer.effect}" is not a montage, so it takes no "items"; give it a "subject", or pick a montage (find_layer_effects with { "accepts": ["items"] }).`);
    if (layer.subject !== void 0) issues.push(`${named} has both "subject" and "items"; a montage takes its media as "items", so leave "subject" out.`);
  }
  if (layer.role !== void 0 && !LAYER_ROLES.includes(layer.role)) issues.push(`${named} "role" is one of ${list(LAYER_ROLES)}.`);
  if (layer.rect !== void 0 && layer.ids !== void 0) issues.push(`${named} has both "rect" and "ids"; place it by a box or by elements, not both.`);
  if (layer.rect !== void 0) {
    const r = layer.rect;
    if (!isObject(r) || !["x", "y", "width", "height"].every((k) => typeof r[k] === "number") || !(r.width > 0 && r.height > 0))
      issues.push(`${named} "rect" is a box on the board in scene units, { "x", "y", "width", "height" }, with a positive width and height.`);
  }
  if (layer.ids !== void 0) {
    if (!Array.isArray(layer.ids) || layer.ids.length === 0 || !layer.ids.every((id) => typeof id === "string")) {
      issues.push(`${named} "ids" is a non-empty list of element ids to place it over.`);
    } else {
      const missing = layer.ids.filter((id) => !ctx.drawn.has(id));
      if (missing.length) {
        const known = [...ctx.drawn];
        issues.push(`${named} is placed over ${list(missing)}, which no shot has drawn by the end of shot ${ctx.shot + 1}; ${known.length ? `the elements are ${list(known.slice(0, 12))}${known.length > 12 ? ` and ${known.length - 12} more` : ""}` : "no elements are drawn yet"}.`);
      }
    }
  }
  if (layer.padding !== void 0 && !(typeof layer.padding === "number" && layer.padding >= 0)) issues.push(`${named} "padding" is scene units, 0 or more.`);
  for (const field of ["from", "until"]) {
    const problem = timeIssue(layer[field], field, named, ctx);
    if (problem) issues.push(problem);
  }
  if (typeof layer.from === "number" && typeof layer.until === "number" && layer.until <= layer.from)
    issues.push(`${named} stops (until ${layer.until} ms) before it starts (from ${layer.from} ms); "until" comes after "from".`);
  if (isObject(layer.from) && typeof layer.until === "number") issues.push(`${named} starts a shot later but stops ${layer.until} ms into its own shot; give "until" as { "shots": n } too.`);
  if (isObject(layer.from) && isObject(layer.until) && layer.until.shots <= layer.from.shots)
    issues.push(`${named} stops ({ "shots": ${layer.until.shots} }) no later than it starts ({ "shots": ${layer.from.shots} }); "until" comes after "from".`);
  if (layer.opacity !== void 0 && !(typeof layer.opacity === "number" && layer.opacity >= 0 && layer.opacity <= 1)) issues.push(`${named} "opacity" is 0 to 1.`);
  if (layer.fade !== void 0 && !(typeof layer.fade === "number" && layer.fade >= 0)) issues.push(`${named} "fade" is ms to fade in and out over, 0 or more.`);
  return issues;
}
function checkTransition(transition, shot) {
  if (!isObject(transition)) return [`A shot's "transition" is { "effect": id, "ms"?, "preset"?, "values"? }, with a catalog transition: ${list(transitionIds())}.`];
  const issues = [];
  for (const key of Object.keys(transition)) {
    if (!TRANSITION_FIELDS.includes(key)) issues.push(`The transition has no field "${key}"; it takes ${list(TRANSITION_FIELDS)}.`);
  }
  if (shot === 0) issues.push("The first shot has nothing to come from, so it has no transition; give it to a later shot.");
  const id = transition.effect;
  const entry = typeof id === "string" ? layerEffect(id) : void 0;
  if (!entry || !entry.transition) {
    const transitions = transitionIds();
    issues.push(
      entry ? `"${id}" is not a transition (it does not blend one picture into another); it goes in "layers". The transitions are ${list(transitions)}.` : `There is no transition ${JSON.stringify(id)}.${typeof id === "string" ? didYouMean(id, transitions) : ""} The transitions are ${list(transitions)}.`
    );
  }
  if (transition.ms !== void 0 && !(typeof transition.ms === "number" && transition.ms > 0 && transition.ms <= MAX_TRANSITION_MS))
    issues.push(`The transition's "ms" is how long it takes, more than 0 and up to ${MAX_TRANSITION_MS} (default ${DEFAULT_TRANSITION_MS}).`);
  if (transition.preset !== void 0 && typeof transition.preset !== "string") issues.push(`The transition's "preset" is a preset's name.`);
  if (transition.values !== void 0 && !isObject(transition.values)) issues.push(`The transition's "values" is an object of control values.`);
  return issues;
}
function valueIssues(controls, values, who, skip = []) {
  if (!isObject(values)) return [];
  const issues = [];
  for (const [name, value] of Object.entries(values)) {
    if (skip.includes(name)) continue;
    const control = controls.find((c) => c.name === name);
    if (!control) {
      const names = controls.map((c) => c.name).filter((n) => !skip.includes(n));
      issues.push(`${who} has no control "${name}";${didYouMean(name, names)} ${names.length ? `its controls are ${names.join(", ")}` : "it has none"}.`);
      continue;
    }
    const check = checkControlValue(control, value);
    if (!check.ok) issues.push(`${who}: ${check.message}`);
  }
  return issues;
}
async function checkSceneLayers(scene) {
  const uses = (Array.isArray(scene?.shots) ? scene.shots : []).some((s) => Array.isArray(s?.layers) && s.layers.some((l) => typeof l?.effect === "string") || typeof s?.transition?.effect === "string");
  if (!uses) return [];
  const { getEffectMeta } = await import("@pixerate/flair/catalog/lazy");
  const issues = [];
  const check = (shot, id, preset, values, who, playerControls = []) => {
    const meta = getEffectMeta(id);
    if (!meta || meta.kind === "camera" || meta.kind === "timing") return;
    if (typeof preset === "string" && !meta.presets.includes(preset))
      issues.push({ shot, message: `"${id}" has no preset "${preset}"; ${meta.presets.length ? `its presets are ${list(meta.presets)}` : "it has none"}.` });
    if (isObject(values)) {
      for (const name of playerControls) {
        if (name in values) issues.push({ shot, message: `${who} sets "${name}", which the player drives (uFrom is the last shot, uTo this one, uProgress runs 0 to 1); leave it out.` });
      }
    }
    for (const message of valueIssues(meta.controls, values, `"${id}"`, playerControls)) issues.push({ shot, message });
  };
  scene.shots.forEach((shot, s) => {
    (Array.isArray(shot?.layers) ? shot.layers : []).forEach((layer, i) => {
      if (layer && typeof layer.effect === "string") {
        check(s + 1, layer.effect, layer.preset, layer.values, `Layer ${i + 1}`);
        const spec = getEffectMeta(layer.effect)?.inputs.items;
        if (spec && Array.isArray(layer.items)) {
          const filled = montageValues(layer.effect, spec, layer.items);
          if (!filled.ok) for (const message of filled.issues) issues.push({ shot: s + 1, message: `Layer ${i + 1}: ${message}` });
        }
      }
    });
    const t = shot?.transition;
    if (t && typeof t.effect === "string") check(s + 1, t.effect, t.preset, t.values, "The transition", ["uFrom", "uTo", "uProgress", "uAnimate"]);
  });
  return issues;
}

// src/scene/rig.ts
function setRigWidget(rig, widgetName, value) {
  const widget = rig.widgets[widgetName];
  if (!widget) {
    throw new Error(`Rig widget "${widgetName}" not found.`);
  }
  const updatedWidgets = { ...rig.widgets };
  if (widget.type === "slider") {
    if (typeof value !== "number") {
      throw new Error(`Slider widget "${widgetName}" expects numeric value.`);
    }
    updatedWidgets[widgetName] = { ...widget, value };
  } else if (widget.type === "popup") {
    if (typeof value !== "string") {
      throw new Error(`Popup widget "${widgetName}" expects string value.`);
    }
    updatedWidgets[widgetName] = { ...widget, selected: value };
  } else if (widget.type === "toggle") {
    if (typeof value !== "boolean") {
      throw new Error(`Toggle widget "${widgetName}" expects boolean value.`);
    }
    updatedWidgets[widgetName] = { ...widget, enabled: value };
  }
  return { widgets: updatedWidgets };
}
function resolveWidgetValues(widget) {
  if (widget.type === "popup") {
    return widget.options[widget.selected] ?? {};
  }
  if (widget.type === "toggle") {
    return widget.enabled ? widget.on : widget.off;
  }
  if (widget.type === "slider") {
    const { snapshots, value } = widget;
    if (!snapshots || snapshots.length === 0) return {};
    const sorted = [...snapshots].sort((a, b) => a.at - b.at);
    if (value <= sorted[0].at) {
      return { ...sorted[0].values };
    }
    if (value >= sorted[sorted.length - 1].at) {
      return { ...sorted[sorted.length - 1].values };
    }
    let idx = 0;
    while (idx < sorted.length - 1 && sorted[idx + 1].at < value) {
      idx++;
    }
    const s0 = sorted[idx];
    const s1 = sorted[idx + 1];
    const span = s1.at - s0.at;
    const t = span > 0 ? (value - s0.at) / span : 0;
    const result = {};
    const allKeys = /* @__PURE__ */ new Set([...Object.keys(s0.values), ...Object.keys(s1.values)]);
    for (const k of allKeys) {
      const v0 = s0.values[k];
      const v1 = s1.values[k];
      if (typeof v0 === "number" && typeof v1 === "number") {
        result[k] = v0 + (v1 - v0) * t;
      } else if (v0 !== void 0 && v1 !== void 0) {
        result[k] = t < 0.5 ? v0 : v1;
      } else {
        result[k] = v1 !== void 0 ? v1 : v0;
      }
    }
    return result;
  }
  return {};
}
function rigTargets(rig) {
  const keys = /* @__PURE__ */ new Set();
  for (const widget of Object.values(rig.widgets ?? {})) {
    const records = widget.type === "popup" ? Object.values(widget.options ?? {}) : widget.type === "toggle" ? [widget.on, widget.off] : (widget.snapshots ?? []).map((s) => s.values);
    for (const r of records) for (const k of Object.keys(r ?? {})) keys.add(k);
  }
  return [...keys];
}
function applyRig(rig, scene) {
  const nextShots = scene.shots.map((shot) => ({
    ...shot,
    ...shot.layers ? { layers: shot.layers.map((l) => ({ ...l, values: { ...l.values ?? {} } })) } : {},
    ...shot.run ? {
      run: shot.run.map((cmd) => {
        if (cmd.type === "element" && "element" in cmd && cmd.element) {
          return { ...cmd, element: { ...cmd.element } };
        }
        if (cmd.type === "update" && "props" in cmd && cmd.props) {
          return { ...cmd, props: { ...cmd.props } };
        }
        return { ...cmd };
      })
    } : {}
  }));
  const allLayers = nextShots.flatMap((s) => s.layers ?? []);
  const resolvedAll = {};
  for (const widget of Object.values(rig.widgets)) {
    Object.assign(resolvedAll, resolveWidgetValues(widget));
  }
  for (const [targetKey, val] of Object.entries(resolvedAll)) {
    if (targetKey.startsWith("layers.")) {
      const parts = targetKey.split(".");
      const layerId = parts[1];
      const prop = parts.length > 3 && parts[2] === "values" ? parts[3] : parts[2];
      for (const layer of allLayers) if (layer.id === layerId) layer.values[prop] = val;
    } else if (targetKey.startsWith("element.")) {
      const parts = targetKey.split(".");
      const elId = parts[1];
      const prop = parts[2];
      for (const shot of nextShots) {
        if (shot.run) {
          for (const cmd of shot.run) {
            if (cmd.type === "element" && "element" in cmd && cmd.element?.id === elId) {
              cmd.element[prop] = val;
            } else if (cmd.type === "update" && "id" in cmd && cmd.id === elId) {
              cmd.props[prop] = val;
            }
          }
        }
      }
    } else {
      const control = targetKey.replace(/^uniforms\./, "");
      for (const layer of allLayers) {
        const declared = typeof layer.source === "string" && parseControls(layer.source).some((c) => c.name === control);
        if (declared || control in layer.values) layer.values[control] = val;
      }
    }
  }
  return {
    ...scene,
    shots: nextShots,
    rig
  };
}

// src/scene/validate.ts
var LEGACY_TRANSITIONS = { move: "camera-glide", whip: "camera-whip-pan", zoom: "camera-punch-zoom", cut: "camera-cut" };
var LONG_CAPTION = 120;
var LONG_TITLE = 60;
var MAX_LAYERS_PER_SHOT = 8;
var SCENE_FIELDS = ["name", "title", "description", "stage", "target", "rig", "shots"];
var SHOT_FIELDS = ["caption", "title", "camera", "hold", "run", "layers", "transition", "behaviors"];
var LEGACY_SCENE_FIELDS = ["media"];
var LEGACY_SHOT_FIELDS = ["effects", "stopEffects"];
var list2 = (names) => names.map((n) => `"${n}"`).join(", ");
function validateScene(scene) {
  const issues = [];
  const say = (shot, message) => issues.push({ shot, message });
  if (!scene.name || typeof scene.name !== "string") {
    say(0, "Scene needs a string name.");
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(scene.name)) {
    say(0, `Scene name "${scene.name}" should be lowercase words and dashes.`);
  }
  for (const key of Object.keys(scene)) {
    if (!SCENE_FIELDS.includes(key) && !LEGACY_SCENE_FIELDS.includes(key)) say(0, `Scene has an unknown field "${key}"; scene fields are ${list2(SCENE_FIELDS)}.`);
  }
  const legacy = scene;
  if (legacy.media !== void 0) {
    const ids = legacy.media && typeof legacy.media === "object" ? Object.keys(legacy.media) : [];
    say(0, `Scene "media" was replaced by layers: put each shader on the shot that shows it as { "layers": [{ "source": "\u2026", "role": "background", "until": { "shots": N } }] } (or a catalog effect's id in "effect"), and remove "media"${ids.length ? ` (it has ${list2(ids)})` : ""}.`);
  }
  if (scene.rig && typeof scene.rig === "object") {
    const layerIds = new Set((Array.isArray(scene.shots) ? scene.shots : []).flatMap((s) => Array.isArray(s?.layers) ? s.layers.map((l) => l?.id).filter(Boolean) : []));
    for (const target of rigTargets(scene.rig)) {
      if (target.startsWith("media.")) say(0, `Rig target "${target}" names scene media, which layers replaced; give the layer an "id" and write "layers.<id>.${target.split(".").slice(target.split(".")[2] === "values" ? 3 : 2).join(".") || "<control>"}".`);
      else if (target.startsWith("layers.") && !layerIds.has(target.split(".")[1]))
        say(0, `Rig target "${target}" names no layer; ${layerIds.size ? `the layers with ids are ${list2([...layerIds])}` : 'no layer has an "id" yet: give the layer one'}.`);
    }
  }
  if (!Array.isArray(scene.shots) || scene.shots.length === 0) {
    say(0, "Scene needs at least one shot.");
    return issues;
  }
  const drawn = /* @__PURE__ */ new Set();
  const layerKeys = /* @__PURE__ */ new Map();
  for (const [idx, shot] of scene.shots.entries()) {
    const shotNum = idx + 1;
    if (!shot || typeof shot !== "object" || Array.isArray(shot)) {
      say(shotNum, "Each shot must be an object.");
      continue;
    }
    for (const key of Object.keys(shot)) {
      if (!SHOT_FIELDS.includes(key) && !LEGACY_SHOT_FIELDS.includes(key)) say(shotNum, `Shot has an unknown field "${key}"; shot fields are ${list2(SHOT_FIELDS)}.`);
    }
    for (const issue of legacyEffectIssues(shot)) say(shotNum, issue);
    for (const key of ["caption", "title"]) {
      if (shot[key] !== void 0 && typeof shot[key] !== "string") say(shotNum, `Shot ${key} must be a string.`);
    }
    if (shot.hold !== void 0 && typeof shot.hold !== "number") say(shotNum, "Shot hold must be a number of milliseconds.");
    for (const key of ["run", "layers", "behaviors"]) {
      if (shot[key] !== void 0 && !Array.isArray(shot[key])) say(shotNum, `Shot ${key} must be an array.`);
    }
    if (Array.isArray(shot.run)) {
      shot.run.forEach((cmd, i) => {
        if (!cmd || typeof cmd !== "object" || typeof cmd.type !== "string") {
          say(shotNum, `Command ${i + 1} in run needs a string type ("element", "update", "delete", "clear" or "replicate").`);
          return;
        }
        if (cmd.type === "replicate") {
          const problems = replicateIssues(cmd);
          for (const p of problems) say(shotNum, `Command ${i + 1} in run: ${p}`);
          if (!problems.length && isReplicateCommand(cmd)) {
            drawn.add(cmd.element.id);
            for (const id of replicaIds(cmd)) drawn.add(id);
          }
        } else if (isElementCommand(cmd)) drawn.add(cmd.element.id);
      });
    }
    if (Array.isArray(shot.behaviors)) {
      const keysSoFar = /* @__PURE__ */ new Set([...layerKeys.keys(), ...Array.isArray(shot.layers) ? shot.layers.map((l, i) => layerKey(l ?? {}, idx, i)) : []]);
      shot.behaviors.forEach((b, i) => {
        const where = `Behavior ${i + 1}`;
        if (!b || typeof b !== "object") return say(shotNum, `${where} must be an object.`);
        if (!BEHAVIOR_TYPES.includes(b.type)) say(shotNum, `${where} has type ${JSON.stringify(b.type)}; behavior types are ${list2([...BEHAVIOR_TYPES])}.`);
        if (typeof b.target !== "string") return say(shotNum, `${where} needs a "target": an element's id, or a layer's id.`);
        const known = drawn.has(b.target) || b.type !== "path" && keysSoFar.has(b.target);
        if (!known) {
          const els = [...drawn];
          say(shotNum, `${where} targets "${b.target}", which no shot has drawn by now${b.type === "path" ? "" : " and no layer is called"}; ${els.length ? `the elements drawn are ${list2(els.slice(0, 12))}${els.length > 12 ? ` and ${els.length - 12} more` : ""}` : "no elements are drawn yet"}.`);
        }
        if (b.type === "path") {
          const wps = b.waypoints;
          const point = (w) => w && Array.isArray(w.point) && (w.point.length === 2 || w.point.length === 3) && w.point.every((n) => typeof n === "number");
          if (!Array.isArray(wps) || wps.length < 2 || !wps.every(point))
            say(shotNum, `${where} is a path: its "waypoints" are at least two { "point": [x, y] } (with optional "inTangent" and "outTangent" handles, [dx, dy]).`);
        } else if (typeof b.property !== "string") {
          say(shotNum, `${where} needs a "property" to change: an element's (x, y, rotation, opacity\u2026) or a layer's control.`);
        }
      });
    }
    if (Array.isArray(shot.layers)) {
      if (shot.layers.length > MAX_LAYERS_PER_SHOT) say(shotNum, `Shot starts ${shot.layers.length} layers at once; keep a shot to ${MAX_LAYERS_PER_SHOT} or fewer so each reads.`);
      shot.layers.forEach((layer, i) => {
        for (const issue of checkLayer(layer, { shot: idx, index: i, shots: scene.shots.length, drawn })) say(shotNum, issue);
        if (layer && typeof layer === "object") {
          const key = layerKey(layer, idx, i);
          if (layerKeys.has(key)) say(shotNum, `Layer id "${key}" is already used in shot ${layerKeys.get(key) + 1}; layer ids are unique in the scene.`);
          else layerKeys.set(key, idx);
        }
      });
    }
    if (shot.transition !== void 0) for (const issue of checkTransition(shot.transition, idx)) say(shotNum, issue);
    if (shot.camera) {
      if ("frame" in shot.camera) {
        if (!Array.isArray(shot.camera.frame) || shot.camera.frame.length === 0) {
          say(shotNum, "Dynamic camera framing requires a non-empty frame array of element IDs.");
        }
      } else if ("width" in shot.camera && (shot.camera.width <= 0 || shot.camera.height <= 0)) {
        say(shotNum, "Camera rectangle width and height must be positive.");
      }
      const cam = shot.camera;
      const angle = (name, max) => {
        const v = cam[name];
        if (v !== void 0 && !(typeof v === "number" && Math.abs(v) <= max))
          say(shotNum, `Camera ${name} is degrees between -${max} and ${max}.`);
      };
      angle("tilt", MAX_TILT);
      angle("turn", MAX_TILT);
      angle("roll", 180);
      if (cam.perspective !== void 0 && !(typeof cam.perspective === "number" && cam.perspective >= 0.3))
        say(shotNum, "Camera perspective is the lens distance as a multiple of the stage width, 0.3 or more (1.2 by default).");
      const old = cam;
      if (old.transition !== void 0 || old.motionBlur !== void 0) {
        const id = typeof old.transition === "string" ? LEGACY_TRANSITIONS[old.transition] ?? DEFAULT_CAMERA_MOVE : DEFAULT_CAMERA_MOVE;
        const replacement = old.motionBlur !== void 0 ? `{ "in": { "move": "${id}", "values": { "motionBlur": ${JSON.stringify(old.motionBlur)} } } }` : `{ "in": "${id}" }`;
        say(shotNum, `Camera "transition" and "motionBlur" were replaced by camera moves from the catalog; write ${replacement}. Camera "in" takes one of ${cameraMoveIds("transition")}.`);
      }
      if (cam.in !== void 0) {
        for (const issue of resolveCameraMove(cam.in, "transition").issues) say(shotNum, issue);
        if (idx === 0) say(shotNum, 'The first shot has no framing to move from, so its camera starts in place and its "in" does nothing; give the move to a later shot or leave it out.');
      }
      if (cam.during !== void 0) for (const issue of resolveCameraMove(cam.during, "hold", shot.hold ?? 800).issues) say(shotNum, issue);
    }
    if (shot.hold !== void 0 && shot.hold < 0) {
      say(shotNum, "Shot hold cannot be negative.");
    }
    if (typeof shot.caption === "string" && shot.caption.length > LONG_CAPTION) {
      say(shotNum, `Caption is long (${shot.caption.length} chars); consider breaking into multiple shots.`);
    }
    if (typeof shot.title === "string" && shot.title.length > LONG_TITLE) {
      say(shotNum, `Title is long (${shot.title.length} chars); titles should be concise headings.`);
    }
  }
  return issues;
}

// src/scene/template.ts
var SUBJECT_SLOT_TYPES = ["image", "video", "svg"];
var TEMPLATE_SLOT_TYPES = [...SUBJECT_SLOT_TYPES, "text", "color", "number"];
var SLOT_NAME = /^[A-Za-z][\w-]*$/;
var COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
var PLACEHOLDER = /\{\{([A-Za-z][\w-]*)\}\}/g;
var WHOLE_PLACEHOLDER = /^\{\{([A-Za-z][\w-]*)\}\}$/;
var isSubjectSlotType = (type) => SUBJECT_SLOT_TYPES.includes(type);
var typeName = (value) => value === null ? "null" : Array.isArray(value) ? "a list" : typeof value === "object" ? "an object" : typeof value === "string" ? `the words ${JSON.stringify(value.length > 40 ? `${value.slice(0, 40)}\u2026` : value)}` : `${typeof value === "number" ? "the number" : "the value"} ${String(value)}`;
function range(slot) {
  const whole = slot.integer ? "whole number" : "number";
  if (slot.min !== void 0 && slot.max !== void 0) return `a ${whole} from ${slot.min} to ${slot.max}`;
  if (slot.min !== void 0) return `a ${whole} of at least ${slot.min}`;
  if (slot.max !== void 0) return `a ${whole} of at most ${slot.max}`;
  return `a ${whole}`;
}
function takes(slot) {
  switch (slot.type) {
    case "text":
      return `words${slot.maxLength !== void 0 ? ` (up to ${slot.maxLength} characters)` : ""}`;
    case "color":
      return `a colour like "${slot.default}"`;
    case "number":
      return range(slot);
    case "video":
      return "a video URL";
    case "svg":
      return "SVG markup or an SVG URL";
    default:
      return "a picture: a URL, a data: URL or <svg> markup";
  }
}
function templateSlotSummary(slot) {
  const fallback = isSubjectSlotType(slot.type) ? slot.default !== void 0 ? "a placeholder by default" : "the host fills it when none is given" : `default ${JSON.stringify(slot.default)}`;
  return `${slot.name} (${slot.type}): ${slot.label}; takes ${takes(slot)}; ${fallback}.`;
}
function valueProblem(slot, value) {
  const no = (extra = "") => `Slot "${slot.name}" takes ${takes(slot)}${extra}, not ${typeName(value)}.`;
  switch (slot.type) {
    case "text":
      if (typeof value !== "string") return no();
      if (slot.maxLength !== void 0 && value.length > slot.maxLength) return `Slot "${slot.name}" takes up to ${slot.maxLength} characters; ${JSON.stringify(value.slice(0, 20) + "\u2026")} has ${value.length}. Shorten it.`;
      return void 0;
    case "color":
      return typeof value === "string" && COLOR.test(value) ? void 0 : no();
    case "number":
      if (typeof value !== "number" || !Number.isFinite(value)) return no();
      if (slot.integer && !Number.isInteger(value)) return `Slot "${slot.name}" takes ${range(slot)}; ${value} is not whole.`;
      if (slot.min !== void 0 && value < slot.min || slot.max !== void 0 && value > slot.max) return `Slot "${slot.name}" takes ${range(slot)}; ${value} is out of range.`;
      return void 0;
    default: {
      const host = ` (or { "slot": "${slot.name}" } to leave it for the host)`;
      if (typeof value === "string") return value.trim() ? void 0 : no(host);
      if (isSlot(value)) return Object.keys(value).length === 1 && SLOT_NAME.test(value.slot) ? void 0 : `Slot "${slot.name}" left for the host is { "slot": name }, the name letters, digits, "-" and "_", starting with a letter.`;
      const kind = subjectKind(value);
      if (!kind) return no(host);
      const ok = kind === slot.type || slot.type === "image" && kind === "svg";
      const field = value[kind];
      if (!ok) return `Slot "${slot.name}" takes { "${slot.type}": \u2026 }${slot.type === "image" ? ' or { "svg": \u2026 }' : ""}, not { "${kind}": \u2026 }.`;
      return typeof field === "string" && field.trim() ? void 0 : `Slot "${slot.name}"'s "${kind}" is a non-empty string.`;
    }
  }
}
function subjectOf(slot, value) {
  if (typeof value !== "string") return value;
  if (value.trimStart().startsWith("<svg") || slot.type === "svg") return { svg: value };
  return slot.type === "video" ? { video: value } : { image: value };
}
var objectLike = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function walk(value, text, subject, key) {
  if (typeof value === "string") return text(value);
  if (Array.isArray(value)) return value.map((v) => walk(v, text, subject));
  if (!objectLike(value)) return value;
  if (key === "subject" && isSlot(value)) return subject(value);
  const out = {};
  for (const [k, v] of Object.entries(value)) out[k] = walk(v, text, subject, k);
  return out;
}
function templateUses(template) {
  const placeholders = /* @__PURE__ */ new Set();
  const subjects = /* @__PURE__ */ new Set();
  walk(
    template.scene,
    (s) => {
      for (const m of s.matchAll(PLACEHOLDER)) placeholders.add(m[1]);
      return s;
    },
    (s) => {
      subjects.add(s.slot);
      return s;
    }
  );
  return { placeholders, subjects };
}
var slotList = (template) => template.slots.length ? `"${template.id}" has ${template.slots.map((s) => `${s.name} (${s.type})`).join(", ")}` : `"${template.id}" has no slots`;
function instantiateTemplate(template, values = {}, options = {}) {
  const errors = [];
  if (!objectLike(values)) return { ok: false, errors: [`Values are an object of slot names to values; ${slotList(template)}.`] };
  const slots = new Map(template.slots.map((s) => [s.name, s]));
  for (const [name, value] of Object.entries(values)) {
    const slot = slots.get(name);
    if (!slot) errors.push(`There is no slot "${name}"; ${slotList(template)}.`);
    else if (value !== void 0) {
      const problem = valueProblem(slot, value);
      if (problem) errors.push(problem);
    }
  }
  if (options.name !== void 0 && (typeof options.name !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(options.name)))
    errors.push(`The scene name is lowercase words and dashes (like "${template.id}"), not ${typeName(options.name)}.`);
  if (errors.length) return { ok: false, errors };
  const filled = (slot) => values[slot.name] ?? slot.default;
  const asText = (name, whole) => {
    const slot = slots.get(name);
    if (!slot || isSubjectSlotType(slot.type)) return whole;
    return String(filled(slot));
  };
  const openSlots = /* @__PURE__ */ new Set();
  const scene = walk(
    template.scene,
    (s) => {
      const whole = WHOLE_PLACEHOLDER.exec(s);
      const slot = whole ? slots.get(whole[1]) : void 0;
      if (slot && !isSubjectSlotType(slot.type)) return filled(slot);
      return s.replace(PLACEHOLDER, (m, name) => asText(name, m));
    },
    (s) => {
      const slot = slots.get(s.slot);
      const value = slot && isSubjectSlotType(slot.type) ? filled(slot) : void 0;
      const subject = slot && value !== void 0 ? subjectOf(slot, value) : s;
      if (isSlot(subject)) openSlots.add(subject.slot);
      return subject;
    }
  );
  if (options.name) scene.name = options.name;
  return { ok: true, scene, issues: validateScene(scene), openSlots: [...openSlots] };
}
function checkTemplate(template) {
  const problems = [];
  if (!objectLike(template)) return ["A template is an object with id, name, description, slots and scene."];
  if (typeof template.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(template.id)) problems.push(`Template id ${typeName(template.id)} should be lowercase words and dashes.`);
  for (const field of ["name", "description"]) if (typeof template[field] !== "string" || !template[field]) problems.push(`Template "${template.id}" needs a "${field}".`);
  if (!Array.isArray(template.slots)) return [...problems, `Template "${template.id}" needs a "slots" list (it may be empty).`];
  if (!objectLike(template.scene) || !Array.isArray(template.scene.shots)) return [...problems, `Template "${template.id}" needs a "scene" with shots.`];
  const seen = /* @__PURE__ */ new Set();
  for (const slot of template.slots) {
    const named = `Slot ${JSON.stringify(slot?.name)}`;
    if (!objectLike(slot) || typeof slot.name !== "string" || !SLOT_NAME.test(slot.name)) {
      problems.push(`${named} needs a name of letters, digits, "-" and "_", starting with a letter.`);
      continue;
    }
    if (seen.has(slot.name)) problems.push(`${named} is declared twice.`);
    seen.add(slot.name);
    if (!TEMPLATE_SLOT_TYPES.includes(slot.type)) {
      problems.push(`${named} has the type ${typeName(slot.type)}; types are ${TEMPLATE_SLOT_TYPES.join(", ")}.`);
      continue;
    }
    if (typeof slot.label !== "string" || !slot.label) problems.push(`${named} needs a "label".`);
    if (slot.type === "number" && slot.min !== void 0 && slot.max !== void 0 && slot.min > slot.max) problems.push(`${named} has a "min" above its "max".`);
    if (slot.default === void 0 && !isSubjectSlotType(slot.type)) problems.push(`${named} needs a "default".`);
    else if (slot.default !== void 0) {
      const problem = valueProblem(slot, slot.default);
      if (problem) problems.push(`${named}'s default does not fit: ${problem}`);
    }
  }
  const { placeholders, subjects } = templateUses(template);
  const declared = new Map(template.slots.filter(objectLike).map((s) => [s.name, s]));
  for (const name of placeholders) {
    const slot = declared.get(name);
    if (!slot) problems.push(`The scene uses {{${name}}}, which is not a declared slot; declare it in "slots".`);
    else if (isSubjectSlotType(slot.type)) problems.push(`The scene uses {{${name}}}, but "${name}" is a subject slot: use it as a layer's "subject": { "slot": "${name}" }.`);
  }
  for (const name of subjects) {
    const slot = declared.get(name);
    if (!slot) problems.push(`A layer's subject is { "slot": "${name}" }, which is not a declared slot; declare it in "slots" with type image, video or svg.`);
    else if (!isSubjectSlotType(slot.type)) problems.push(`A layer's subject is { "slot": "${name}" }, but "${name}" is a ${slot.type} slot; a subject slot is image, video or svg (for words, write { "text": "{{${name}}}" }).`);
  }
  for (const name of declared.keys()) if (!placeholders.has(name) && !subjects.has(name)) problems.push(`Slot "${name}" is declared but the scene never uses it.`);
  if (!problems.length) {
    const result = instantiateTemplate(template);
    if (!result.ok) problems.push(...result.errors);
    else for (const issue of result.issues) problems.push(`With its defaults, ${issue.shot ? `shot ${issue.shot}` : "the scene"}: ${issue.message}`);
  }
  return problems;
}
function describeTemplateSlots(template) {
  return template.slots.map((slot) => {
    const { default: fallback, ...rest } = slot;
    return isSubjectSlotType(slot.type) ? { ...rest, hasDefault: fallback !== void 0 } : { ...rest, default: fallback };
  });
}

export {
  PassCompileError,
  ShaderPipeline,
  LAYER_FIELDS,
  TRANSITION_FIELDS,
  MAX_TRANSITION_MS,
  transitionIds,
  legacyEffectIssues,
  timingIssues,
  checkLayer,
  checkTransition,
  valueIssues,
  checkSceneLayers,
  setRigWidget,
  rigTargets,
  applyRig,
  validateScene,
  SUBJECT_SLOT_TYPES,
  TEMPLATE_SLOT_TYPES,
  isSubjectSlotType,
  templateSlotSummary,
  instantiateTemplate,
  checkTemplate,
  describeTemplateSlots
};
//# sourceMappingURL=chunk-ND5PSSHW.js.map