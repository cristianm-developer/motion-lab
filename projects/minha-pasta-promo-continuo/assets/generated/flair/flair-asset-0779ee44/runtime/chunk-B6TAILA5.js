import {
  DEFAULT_TEXT_TREATMENT,
  getTextTreatment,
  textTreatmentControls,
  textTreatmentPlan
} from "./chunk-JLNOBK6N.js";
import {
  MAX_TIMING_FRAMES,
  getTimingEffect,
  timingControls,
  timingEffects,
  timingSample,
  timingValues
} from "./chunk-5JMPGPHA.js";
import {
  BACKGROUND_OPACITY_CONTROL
} from "./chunk-JOHOL7UB.js";
import {
  EFFECT_META
} from "./chunk-BVOKSDVM.js";
import {
  ASSET_REF,
  DEFAULT_TRANSITION_MS,
  LAYER_ROLES,
  LAYER_TIMING_FIELDS,
  MAX_TRAIL,
  SPECTRUM_BINS,
  SUBJECT_KINDS,
  ShaderCompileError,
  clicksUniform,
  compileShader,
  createContext,
  drawFrame,
  isAsset,
  isSlot,
  layerKey,
  layerRole,
  linkUtilityProgram,
  subjectKind,
  svgDuration,
  svgView,
  trailUniform
} from "./chunk-G3RBAWRF.js";
import {
  TextureCache
} from "./chunk-N655O43C.js";
import {
  DEVICE_KINDS,
  deviceIndex
} from "./chunk-3YXC54DP.js";
import {
  CAMERA_STEPS,
  DEFAULT_STAGE,
  MAX_TILT,
  boardHeight,
  boundsOf,
  calculateFramingRect,
  cameraAngle,
  cameraEffects,
  cameraMoveControls,
  cameraMoveValues,
  centreOf,
  frame,
  getCameraMove,
  isAngled,
  projectPoint,
  viewAt
} from "./chunk-EZREE25N.js";
import {
  BEHAVIOR_TYPES,
  behaviorProps,
  isSvgEase,
  svgMotionIssues
} from "./chunk-K7ZUCJ7V.js";
import {
  loadEffect
} from "./chunk-TJPJVTLC.js";
import {
  didYouMean,
  resolveParams,
  sentence
} from "./chunk-27K5MRB7.js";
import {
  renderVectorEffect
} from "./chunk-G2HJ4IKN.js";
import {
  MAX_PATH_POINTS,
  checkControlValue,
  componentCount,
  imageUrls,
  parseControls,
  rgbToHex
} from "./chunk-ZIHP7NDO.js";
import {
  pathBounds
} from "./chunk-KSOQVLHT.js";
import {
  svgMarkupUrl
} from "./chunk-L6W37QMS.js";

// src/shader/color.ts
function srgbToLinear(c) {
  const v = Math.max(0, c);
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function linearToSrgb(c) {
  const v = Math.max(0, c);
  return v <= 31308e-7 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}
function srgbToLinearRgb(rgb) {
  return [srgbToLinear(rgb[0]), srgbToLinear(rgb[1]), srgbToLinear(rgb[2])];
}
function linearRgbToSrgb(rgb) {
  return [linearToSrgb(rgb[0]), linearToSrgb(rgb[1]), linearToSrgb(rgb[2])];
}
function linearSrgbToOklab(rgb) {
  const [r, g, b] = rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bVal = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, a, bVal];
}
function oklabToLinearSrgb(lab) {
  const [L, a, b] = lab;
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bVal = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [r, g, bVal];
}
function srgbToOklab(rgb) {
  return linearSrgbToOklab(srgbToLinearRgb(rgb));
}
function oklabToSrgb(lab) {
  const linear = oklabToLinearSrgb(lab);
  return linearRgbToSrgb(linear);
}
function interpolateOklab(c1, c2, t) {
  const lab1 = srgbToOklab(c1);
  const lab2 = srgbToOklab(c2);
  const clampedT = Math.max(0, Math.min(1, t));
  const lab = [
    lab1[0] + (lab2[0] - lab1[0]) * clampedT,
    lab1[1] + (lab2[1] - lab1[1]) * clampedT,
    lab1[2] + (lab2[2] - lab1[2]) * clampedT
  ];
  const res = oklabToSrgb(lab);
  return [
    Math.max(0, Math.min(1, res[0])),
    Math.max(0, Math.min(1, res[1])),
    Math.max(0, Math.min(1, res[2]))
  ];
}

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
  setValues(pass, values2) {
    return this.guard(() => {
      this.pass(pass).values = values2;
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

// src/integrations/effects.ts
import {
  applyEffectMask,
  EffectDisposedError,
  isCameraView,
  sampleCameraViews,
  EffectUnsupportedError,
  isEffectPixels,
  resolveEffectValues,
  searchEffectSummaries,
  searchTemplateSummaries,
  UnknownEffectError,
  UnknownTemplateError
} from "@pixerate/editor/effects";

// src/vector/animated.ts
var HALFWAY = { linear: 0.5, "in-out": 0.5, out: 1 - 0.5 ** (1 / 3) };
var NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
function transformList(value) {
  return [...value.matchAll(/([a-z]+)\s*\(([^)]*)\)/gi)].map((m) => [m[1], (m[2].match(NUMBER) ?? []).map(Number)]);
}
function transformMatrix(value) {
  let m = [1, 0, 0, 1, 0, 0];
  const times = (n) => {
    const [a, b, c, d, e, f] = m;
    m = [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f];
  };
  const rad = Math.PI / 180;
  for (const [name, [p = 0, q, r = 0, s = 0, t = 0, u = 0]] of transformList(value)) {
    if (name === "translate") times([1, 0, 0, 1, p, q ?? 0]);
    else if (name === "scale") times([p, 0, 0, q ?? p, 0, 0]);
    else if (name === "rotate") {
      const [cos, sin] = [Math.cos(p * rad), Math.sin(p * rad)];
      const [cx, cy] = [q ?? 0, r];
      times([1, 0, 0, 1, cx, cy]);
      times([cos, sin, -sin, cos, 0, 0]);
      times([1, 0, 0, 1, -cx, -cy]);
    } else if (name === "skewX") times([1, 0, Math.tan(p * rad), 1, 0, 0]);
    else if (name === "skewY") times([1, Math.tan(p * rad), 0, 1, 0, 0]);
    else if (name === "matrix") times([p, q ?? 0, r, s, t, u]);
  }
  return m;
}

// src/motion/markup.ts
var TOKEN = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<[!?][^>]*>|<\/\s*([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[^\s=/>"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?)*)\s*(\/?)>/g;
var ATTR = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
var ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
var decode = (s) => s.replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ENTITIES[e]);
var escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function scanMarkup(svg) {
  const top = { tag: "", attrs: {}, start: 0, openEnd: 0, closeStart: svg.length, end: svg.length, children: [] };
  const stack = [top];
  const byId2 = /* @__PURE__ */ new Map();
  for (const m of svg.matchAll(TOKEN)) {
    const [whole, close, open, attrs = "", selfClosing] = m;
    if (close) {
      const tag = close.toLowerCase();
      let i = stack.length - 1;
      while (i > 0 && stack[i].tag.toLowerCase() !== tag) i--;
      if (i === 0) continue;
      for (let j = stack.length - 1; j >= i; j--) {
        stack[j].closeStart = m.index;
        stack[j].end = m.index + whole.length;
      }
      stack.length = i;
    } else if (open) {
      const el = { tag: open, attrs: {}, start: m.index, openEnd: m.index + whole.length, closeStart: m.index + whole.length, end: m.index + whole.length, parent: stack[stack.length - 1], children: [] };
      for (const a of attrs.matchAll(ATTR)) el.attrs[a[1]] = decode(a[2] ?? a[3] ?? a[4] ?? "");
      el.parent.children.push(el);
      if (el.attrs.id !== void 0 && !byId2.has(el.attrs.id)) byId2.set(el.attrs.id, el);
      if (!selfClosing) stack.push(el);
    }
  }
  const root = top.children[0];
  if (root) root.parent = void 0;
  return { root, byId: byId2 };
}
function ancestorsOf(el) {
  const out = [];
  for (let p = el.parent; p; p = p.parent) out.push(p);
  return out;
}
function tagged(svg, tag) {
  const { root } = scanMarkup(svg);
  const find = (el) => {
    if (el.attrs["data-flair-tag"] === tag) return el;
    for (const c of el.children) {
      const hit = find(c);
      if (hit) return hit;
    }
    return void 0;
  };
  return root && find(root);
}
var UNWRAPPED = /* @__PURE__ */ new Set(["g", "textpath", "tspan"]);
function removeTagged(svg, tag) {
  let removed = 0;
  for (let el = tagged(svg, tag); el; el = tagged(svg, tag)) {
    removed++;
    const tagName = el.tag.toLowerCase();
    svg = UNWRAPPED.has(tagName) ? svg.slice(0, el.start) + svg.slice(el.openEnd, el.closeStart) + svg.slice(el.end) : svg.slice(0, el.start) + svg.slice(el.end);
  }
  return { svg, removed };
}
function markupIds(svg) {
  return new Set([...svg.matchAll(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => decode(m[1] ?? m[2] ?? "")));
}

// src/motion/geometry.ts
var IDENTITY = [1, 0, 0, 1, 0, 0];
function multiply(m, n) {
  const [a, b, c, d, e, f] = m;
  return [a * n[0] + c * n[1], b * n[0] + d * n[1], a * n[2] + c * n[3], b * n[2] + d * n[3], a * n[4] + c * n[5] + e, b * n[4] + d * n[5] + f];
}
function invert([a, b, c, d, e, f]) {
  const det = a * d - b * c;
  if (!det || !Number.isFinite(det)) return void 0;
  return [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
}
function transformBox(box, m) {
  const [x, y, w, h] = box;
  const pts = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h]
  ].map(([px, py]) => [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
}
function union(boxes) {
  if (!boxes.length) return void 0;
  const x = Math.min(...boxes.map((b) => b[0]));
  const y = Math.min(...boxes.map((b) => b[1]));
  return [x, y, Math.max(...boxes.map((b) => b[0] + b[2])) - x, Math.max(...boxes.map((b) => b[1] + b[3])) - y];
}
var UNDRAWN = /* @__PURE__ */ new Set(["defs", "clippath", "mask", "symbol", "marker", "pattern", "lineargradient", "radialgradient", "filter", "title", "desc", "metadata", "style", "script"]);
function isUndrawn(el) {
  return [el, ...ancestorsOf(el)].some((e) => UNDRAWN.has(e.tag.toLowerCase()));
}
function ownTransform(el) {
  const t = el.attrs.transform;
  if (!t || !t.trim()) return IDENTITY;
  if (/\{\{/.test(t)) return void 0;
  const m = transformMatrix(t);
  return m.every(Number.isFinite) ? m : void 0;
}
function parentMatrix(el) {
  let m = IDENTITY;
  for (const a of ancestorsOf(el)) {
    if (!a.parent) break;
    if (a.tag.toLowerCase() === "svg") {
      if (a.attrs.viewBox) return void 0;
      const [x, y] = [Number(a.attrs.x ?? 0), Number(a.attrs.y ?? 0)];
      if (!Number.isFinite(x) || !Number.isFinite(y)) return void 0;
      m = multiply([1, 0, 0, 1, x, y], m);
      continue;
    }
    const t = ownTransform(a);
    if (!t) return void 0;
    m = multiply(t, m);
  }
  return m;
}
var numberOf = (el, name, fallback = 0) => {
  const v = el.attrs[name];
  if (v === void 0 || v.trim() === "") return fallback;
  return /^\s*-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?\s*(?:px)?\s*$/i.test(v) ? parseFloat(v) : NaN;
};
var finite = (box) => box && box.every(Number.isFinite) ? box : void 0;
function localBox(el, byId2, depth = 0) {
  if (depth > 32) return void 0;
  const n = (name, fallback = 0) => numberOf(el, name, fallback);
  switch (el.tag.toLowerCase()) {
    case "rect":
    case "image":
      return finite([n("x"), n("y"), n("width"), n("height")]);
    case "circle":
      return finite([n("cx") - n("r"), n("cy") - n("r"), 2 * n("r"), 2 * n("r")]);
    case "ellipse":
      return finite([n("cx") - n("rx"), n("cy") - n("ry"), 2 * n("rx"), 2 * n("ry")]);
    case "line": {
      const [x1, y1, x2, y2] = [n("x1"), n("y1"), n("x2"), n("y2")];
      return finite([Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)]);
    }
    case "polyline":
    case "polygon": {
      const pts = (el.attrs.points ?? "").trim().split(/[\s,]+/).filter(Boolean).map(Number);
      if (pts.length < 2 || pts.some((p) => !Number.isFinite(p))) return void 0;
      const xs = pts.filter((_, i) => i % 2 === 0);
      const ys = pts.filter((_, i) => i % 2 === 1);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    }
    case "path": {
      const d = el.attrs.d;
      return d && !/\{\{/.test(d) ? pathBounds(d) : void 0;
    }
    case "use": {
      const ref = (el.attrs.href ?? el.attrs["xlink:href"] ?? "").replace(/^#/, "");
      const used = byId2.get(ref);
      if (!used || used === el) return void 0;
      const inner = localBox(used, byId2, depth + 1);
      const t = ownTransform(used);
      if (!inner || !t) return void 0;
      return finite(transformBox(transformBox(inner, t), [1, 0, 0, 1, n("x"), n("y")]));
    }
    case "g":
    case "a":
    case "switch":
    case "svg": {
      const boxes = [];
      for (const c of el.children) {
        if (UNDRAWN.has(c.tag.toLowerCase())) continue;
        const b = boxInParent(c, byId2, depth + 1);
        if (!b) return void 0;
        boxes.push(b);
      }
      const box = union(boxes);
      return box && el.tag.toLowerCase() === "svg" && el.parent ? transformBox(box, [1, 0, 0, 1, n("x"), n("y")]) : box;
    }
    default:
      return void 0;
  }
}
function boxInParent(el, byId2, depth = 0) {
  const box = localBox(el, byId2, depth);
  const t = ownTransform(el);
  return box && t ? finite(transformBox(box, t)) : void 0;
}
function strokeWidth(el) {
  const read = (e, name) => {
    const style = new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(e.attrs.style ?? "")?.[1];
    return (style ?? e.attrs[name])?.trim();
  };
  let stroke;
  let width;
  for (const e of [el, ...ancestorsOf(el)]) {
    stroke ??= read(e, "stroke");
    width ??= read(e, "stroke-width");
  }
  if (!stroke || stroke === "none") return 0;
  const w = width === void 0 ? 1 : parseFloat(width);
  return Number.isFinite(w) && w > 0 ? w : 1;
}

// src/motion/library.ts
var ENTRANCE_EASE = [1 / 3, 1, 2 / 3, 1];
var EXIT_EASE = [0.42, 0, 1, 1];
var MOVE_EASE = [0.65, 0, 0.35, 1];
var BACK_EASE = [0.34, 1.56, 0.64, 1];
var PrimitiveError = class extends Error {
};
var fmt = (n) => String(Math.round(n * 1e3) / 1e3);
var scaleAbout = ([cx, cy], s) => `translate(${fmt(cx)} ${fmt(cy)}) scale(${fmt(s)}) translate(${fmt(-cx)} ${fmt(-cy)})`;
var rotateAbout = ([cx, cy], a) => `rotate(${fmt(a)} ${fmt(cx)} ${fmt(cy)})`;
var translate = (x, y) => `translate(${fmt(x)} ${fmt(y)})`;
var DIRECTIONS = ["up", "down", "left", "right"];
var STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
var OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };
var param = (p) => p;
var direction = (fallback, description) => param({ name: "direction", type: "enum", label: "Direction", default: fallback, options: DIRECTIONS, description });
var distance = (fallback) => param({ name: "distance", type: "float", label: "Distance", default: fallback, min: 0, max: 2e3, step: 1, unit: "viewBox units" });
var count = (fallback, max = 20) => param({ name: "count", type: "int", label: "Count", default: fallback, min: 1, max, step: 1 });
var SHAPES = "a shape (path, line, polyline, polygon, rect, circle, ellipse)";
var ANY = "any drawn element (a shape, text, image, group or use)";
function restValue(attrs, name, fallback) {
  const v = attrs[name]?.trim();
  if (v === void 0 || v === "") return fallback;
  const placeholder = /^\{\{\s*([A-Za-z_]\w*)\s*(?::[^}]*)?\}\}$/.exec(v);
  if (placeholder) return `{{${placeholder[1]}}}`;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function wipeRect(dir, reveal, [px, py]) {
  if (!reveal) {
    const shown = wipeRect(OPPOSITE[dir], true, [px, py]);
    return Object.fromEntries(Object.entries(shown).map(([k, v]) => [k, typeof v === "number" ? v : [v[1], v[0]]]));
  }
  const [w, h] = [1 + 2 * px, 1 + 2 * py];
  switch (dir) {
    case "right":
      return { x: -px, y: -py, width: [0, w], height: h };
    case "left":
      return { x: [1 + px, -px], y: -py, width: [0, w], height: h };
    case "down":
      return { x: -px, y: -py, width: w, height: [0, h] };
    case "up":
      return { x: -px, y: [1 + py, -py], width: w, height: [0, h] };
  }
}
function clipParts(attrs) {
  const fixed = {};
  const changing = {};
  const r = (n) => Math.round(n * 1e4) / 1e4;
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === "number") fixed[k] = r(v);
    else {
      fixed[k] = r(v[0]);
      changing[k] = [r(v[0]), r(v[1])];
    }
  }
  return { fixed, changing };
}
function clipReveal(ctx, name, shape, attrs) {
  const { fixed, changing } = clipParts(attrs);
  ctx.wrap(name);
  const clip = ctx.clip(shape, fixed);
  ctx.add({ id: clip, ...ctx.timing(), attrs: changing });
}
function drawOn(ctx, on) {
  if (!["path", "line", "polyline", "polygon", "rect", "circle", "ellipse"].includes(ctx.tagName))
    throw new PrimitiveError(
      `${on ? "entrance.draw" : "exit.undraw"} draws a stroke, so it needs ${SHAPES}; "${ctx.id}" is a <${ctx.tagName}>. Apply it to each shape inside, or use ${on ? "entrance.fade or entrance.wipe" : "exit.fade or exit.wipe"} on the whole element.`
    );
  const rest = restValue(ctx.attrs, "fill-opacity", 1);
  if (on) {
    ctx.add({ id: ctx.id, ...ctx.timing(0, 0.75), draw: true });
    if (ctx.values.fill) ctx.add({ id: ctx.id, ...ctx.timing(0.6, 1, ENTRANCE_EASE), attrs: { "fill-opacity": [0, rest] } });
  } else {
    if (ctx.values.fill) ctx.add({ id: ctx.id, ...ctx.timing(0, 0.4, EXIT_EASE), attrs: { "fill-opacity": [rest, 0] } });
    ctx.add({ id: ctx.id, ...ctx.timing(), draw: [1, 0] });
  }
}
function restColour(ctx, name) {
  const style = new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(ctx.attrs.style ?? "")?.[1];
  const v = (style ?? ctx.attrs[name])?.trim();
  const placeholder = v && /^\{\{\s*([A-Za-z_]\w*)\s*(?::[^}]*)?\}\}$/.exec(v);
  if (placeholder) return `{{${placeholder[1]}}}`;
  if (v && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) return v;
  throw new PrimitiveError(
    `emphasis.color-pulse tints the element's own ${name}, so "${ctx.id}" needs a ${name} written #rrggbb (or a {{colour}} control)${v ? `; it has ${JSON.stringify(v)}` : `, and it has none (a group's children keep their own colours: apply it to each shape)`}. Set its ${name} to a hex colour with effect.setMotion first.`
  );
}
function seedOf(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) % 2147483647 || 1;
}
var PRIMITIVE_LIST = [
  // ── Entrances ─────────────────────────────────────────────────────
  {
    descriptor: { id: "entrance.fade", name: "Fade in", kind: "entrance", description: "Fades the element in from nothing.", appliesTo: ANY, params: [], ms: 600, ease: ENTRANCE_EASE, needsBox: false },
    expand(ctx) {
      const w = ctx.wrap("fade");
      ctx.add({ id: w, ...ctx.timing(), attrs: { opacity: [0, 1] } });
    }
  },
  {
    descriptor: {
      id: "entrance.pop",
      name: "Pop in",
      kind: "entrance",
      description: "Scales up from `from` past full size and settles (a back ease), fading in over the first 40%.",
      appliesTo: ANY,
      params: [{ name: "from", type: "float", label: "Starting scale", default: 0.5, min: 0, max: 1, step: 0.05, unit: "\xD7" }],
      ms: 600,
      ease: BACK_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("pop");
      ctx.add({ id: w, ...ctx.timing(0, 0.4, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, ctx.values.from), scaleAbout(c, 1)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.slap",
      name: "Slap on",
      kind: "entrance",
      description: "Slaps down like a sticker: starts `from` times its size and turned `turn` degrees, comes down past full size with a counter-twist over the first 48%, bounces up a touch and settles straight, fading in over the first 25%.",
      appliesTo: ANY,
      params: [
        { name: "from", type: "float", label: "Starting scale", default: 2.2, min: 1, max: 4, step: 0.1, unit: "\xD7" },
        { name: "turn", type: "float", label: "Starting turn", default: 14, min: -45, max: 45, step: 1, unit: "\xB0" }
      ],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("slap");
      const turn = ctx.values.turn;
      const keys = [
        [0, ctx.values.from, turn],
        [0.48, 0.9, -turn * 0.4],
        [0.65, 1.06, -turn * 0.15],
        [1, 1, 0]
      ];
      const pose = (s, a) => `${rotateAbout(c, a)} ${scaleAbout(c, s)}`;
      ctx.add({ id: w, ...ctx.timing(0, 0.25, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      keys.slice(1).forEach(([at, s, a], i) => {
        const [was, ws, wa] = keys[i];
        ctx.add({ id: w, ...ctx.timing(was, at, i === 0 ? EXIT_EASE : MOVE_EASE), attrs: { transform: [pose(ws, wa), pose(s, a)] } });
      });
    }
  },
  {
    descriptor: {
      id: "entrance.grow",
      name: "Grow in",
      kind: "entrance",
      description: "Grows from nothing at its centre to full size, fading in over the first 30%.",
      appliesTo: ANY,
      params: [],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("grow");
      ctx.add({ id: w, ...ctx.timing(0, 0.3, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, 0), scaleAbout(c, 1)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.slide",
      name: "Slide in",
      kind: "entrance",
      description: "Slides into place travelling `direction` (from `distance` the other way), fading in as it goes.",
      appliesTo: ANY,
      params: [direction("up", "The way it travels: up comes from below."), distance(40)],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [dx, dy] = STEP[ctx.values.direction];
      const d = ctx.values.distance;
      const w = ctx.wrap("slide");
      ctx.add({ id: w, ...ctx.timing(0, 1, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [translate(-dx * d, -dy * d), translate(0, 0)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.wipe",
      name: "Wipe in",
      kind: "entrance",
      description: "Reveals the element behind an edge travelling `direction` (a clip path over its box).",
      appliesTo: `${ANY} with a width and a height (not a lone straight line)`,
      params: [direction("right", "The way the edge travels: right reveals from the left.")],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      clipReveal(ctx, "wipe", "rect", wipeRect(ctx.values.direction, true, ctx.padding()));
    }
  },
  {
    descriptor: {
      id: "entrance.iris",
      name: "Iris in",
      kind: "entrance",
      description: "Reveals the element from its centre outwards, through a circle (an ellipse on a box that is not square) or a box.",
      appliesTo: `${ANY} with a width and a height`,
      params: [{ name: "shape", type: "enum", label: "Shape", default: "circle", options: ["circle", "box"] }],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [px, py] = ctx.padding();
      if (ctx.values.shape === "circle") clipReveal(ctx, "iris", "circle", { cx: 0.5, cy: 0.5, r: [0, Math.hypot(0.5 + px, 0.5 + py)] });
      else clipReveal(ctx, "iris", "rect", { x: [0.5, -px], y: [0.5, -py], width: [0, 1 + 2 * px], height: [0, 1 + 2 * py] });
    }
  },
  {
    descriptor: {
      id: "entrance.split",
      name: "Split in",
      kind: "entrance",
      description: "Reveals the element from a line through its middle outwards: horizontal opens up and down from a horizontal line, vertical opens left and right.",
      appliesTo: `${ANY} with a width and a height`,
      params: [{ name: "orientation", type: "enum", label: "Orientation", default: "horizontal", options: ["horizontal", "vertical"] }],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [px, py] = ctx.padding();
      if (ctx.values.orientation === "horizontal") clipReveal(ctx, "split", "rect", { x: -px, y: [0.5, -py], width: 1 + 2 * px, height: [0, 1 + 2 * py] });
      else clipReveal(ctx, "split", "rect", { x: [0.5, -px], y: -py, width: [0, 1 + 2 * px], height: 1 + 2 * py });
    }
  },
  {
    descriptor: {
      id: "entrance.zoom",
      name: "Zoom in",
      kind: "entrance",
      description: "Settles from `from` times its size (larger by default, as if the camera pulls back onto it) to full size round its centre, fading in over the first half.",
      appliesTo: ANY,
      params: [{ name: "from", type: "float", label: "Starting scale", default: 1.6, min: 0, max: 8, step: 0.1, unit: "\xD7" }],
      ms: 600,
      ease: ENTRANCE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("zoom");
      ctx.add({ id: w, ...ctx.timing(0, 0.5, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, ctx.values.from), scaleAbout(c, 1)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.rise",
      name: "Rise in",
      kind: "entrance",
      description: "Rises a short way into place, overshooting a touch and settling (a back ease), fading in over the first half.",
      appliesTo: ANY,
      params: [distance(20)],
      ms: 600,
      ease: BACK_EASE,
      needsBox: false
    },
    expand(ctx) {
      const w = ctx.wrap("rise");
      ctx.add({ id: w, ...ctx.timing(0, 0.5, ENTRANCE_EASE), attrs: { opacity: [0, 1] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [translate(0, ctx.values.distance), translate(0, 0)] } });
    }
  },
  {
    descriptor: {
      id: "entrance.draw",
      name: "Draw in",
      kind: "entrance",
      description: "Draws the outline on along its length over the first 75%, then (with `fill`) fades the fill in over the last 40%, easing out.",
      appliesTo: `${SHAPES} with a stroke`,
      params: [{ name: "fill", type: "bool", label: "Fade the fill in", default: true }],
      ms: 600,
      ease: MOVE_EASE,
      needsBox: false
    },
    expand(ctx) {
      drawOn(ctx, true);
    }
  },
  // ── Exits ─────────────────────────────────────────────────────────
  {
    descriptor: { id: "exit.fade", name: "Fade out", kind: "exit", description: "Fades the element out to nothing.", appliesTo: ANY, params: [], ms: 450, ease: EXIT_EASE, needsBox: false },
    expand(ctx) {
      const w = ctx.wrap("fade-out");
      ctx.add({ id: w, ...ctx.timing(), attrs: { opacity: [1, 0] } });
    }
  },
  {
    descriptor: {
      id: "exit.shrink",
      name: "Shrink out",
      kind: "exit",
      description: "Shrinks to nothing at its centre, fading out over the last 40% (ease in).",
      appliesTo: ANY,
      params: [],
      ms: 450,
      ease: EXIT_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("shrink");
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [scaleAbout(c, 1), scaleAbout(c, 0)] } });
      ctx.add({ id: w, ...ctx.timing(0.6, 1, EXIT_EASE), attrs: { opacity: [1, 0] } });
    }
  },
  {
    descriptor: {
      id: "exit.slide",
      name: "Slide out",
      kind: "exit",
      description: "Slides `distance` away travelling `direction`, fading out as it goes: slide in reversed.",
      appliesTo: ANY,
      params: [direction("down", "The way it travels."), distance(40)],
      ms: 450,
      ease: EXIT_EASE,
      needsBox: false
    },
    expand(ctx) {
      const [dx, dy] = STEP[ctx.values.direction];
      const d = ctx.values.distance;
      const w = ctx.wrap("slide-out");
      ctx.add({ id: w, ...ctx.timing(), attrs: { opacity: [1, 0] } });
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [translate(0, 0), translate(dx * d, dy * d)] } });
    }
  },
  {
    descriptor: {
      id: "exit.wipe",
      name: "Wipe out",
      kind: "exit",
      description: "Hides the element behind an edge travelling `direction` (right hides from the left): wipe in reversed in time.",
      appliesTo: `${ANY} with a width and a height`,
      params: [direction("right", "The way the edge travels.")],
      ms: 450,
      ease: EXIT_EASE,
      needsBox: false
    },
    expand(ctx) {
      clipReveal(ctx, "wipe-out", "rect", wipeRect(ctx.values.direction, false, ctx.padding()));
    }
  },
  {
    descriptor: {
      id: "exit.undraw",
      name: "Undraw out",
      kind: "exit",
      description: "Fades the fill out over the first 40% (with `fill`, ease in), and takes the outline back along its length: draw in reversed.",
      appliesTo: `${SHAPES} with a stroke`,
      params: [{ name: "fill", type: "bool", label: "Fade the fill out", default: true }],
      ms: 450,
      ease: MOVE_EASE,
      needsBox: false
    },
    expand(ctx) {
      drawOn(ctx, false);
    }
  },
  // ── Emphasis ──────────────────────────────────────────────────────
  {
    descriptor: {
      id: "emphasis.pulse",
      name: "Pulse",
      kind: "emphasis",
      description: "Swells by `amount` and back round its centre, `count` times (scale \xD7 (1 + amount \xB7 sin\xB2(\u03C0 \xB7 count \xB7 t))).",
      appliesTo: ANY,
      params: [{ name: "amount", type: "float", label: "Amount", default: 0.15, min: 0, max: 2, step: 0.01, unit: "\xD7", description: "Extra scale at the peak." }, count(1)],
      ms: 600,
      ease: "linear",
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("pulse");
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "pulse", count: ctx.values.count }, attrs: { transform: [scaleAbout(c, 1), scaleAbout(c, 1 + ctx.values.amount)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.shake",
      name: "Shake",
      kind: "emphasis",
      description: "Shakes side to side (or up and down) by `amount`, `count` times, settling as it goes (amount \xB7 sin(2\u03C0 \xB7 count \xB7 t) \xB7 (1 \u2212 t)).",
      appliesTo: ANY,
      params: [
        { name: "amount", type: "float", label: "Amount", default: 8, min: 0, max: 500, step: 1, unit: "viewBox units" },
        count(3, 40),
        { name: "axis", type: "enum", label: "Axis", default: "horizontal", options: ["horizontal", "vertical"] }
      ],
      ms: 500,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const a = ctx.values.amount;
      const w = ctx.wrap("shake");
      const to = ctx.values.axis === "vertical" ? translate(0, a) : translate(a, 0);
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "oscillate", count: ctx.values.count, decay: 1 }, attrs: { transform: [translate(0, 0), to] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.teeter",
      name: "Teeter",
      kind: "emphasis",
      description: "Rocks round its centre by `angle` either way, `count` times, settling as it goes (a decaying sine).",
      appliesTo: ANY,
      params: [{ name: "angle", type: "float", label: "Angle", default: 8, min: 0, max: 180, step: 1, unit: "degrees" }, count(3, 40)],
      ms: 600,
      ease: "linear",
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("teeter");
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "oscillate", count: ctx.values.count, decay: 1 }, attrs: { transform: [rotateAbout(c, 0), rotateAbout(c, ctx.values.angle)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.wave",
      name: "Wave",
      kind: "emphasis",
      description: "Bobs up and down by `amount`, `count` times, smoothly and without settling, like something floating on a swell.",
      appliesTo: ANY,
      params: [{ name: "amount", type: "float", label: "Amount", default: 6, min: 0, max: 500, step: 1, unit: "viewBox units" }, count(2, 40)],
      ms: 1e3,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const w = ctx.wrap("wave");
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "oscillate", count: ctx.values.count }, attrs: { transform: [translate(0, 0), translate(0, -ctx.values.amount)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.color-pulse",
      name: "Colour pulse",
      kind: "emphasis",
      description: "Tints the element's fill (or stroke) toward `color` and back, `count` times.",
      appliesTo: "an element with its own fill (or stroke) written #rrggbb or as a {{colour}} control",
      params: [
        { name: "color", type: "color", label: "Colour", default: "#f59e0b" },
        { name: "attribute", type: "enum", label: "Paints", default: "fill", options: ["fill", "stroke"] },
        count(1)
      ],
      ms: 600,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const name = ctx.values.attribute;
      ctx.add({ id: ctx.id, ...ctx.timing(), behavior: { type: "pulse", count: ctx.values.count }, attrs: { [name]: [restColour(ctx, name), ctx.values.color] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.spin",
      name: "Spin",
      kind: "emphasis",
      description: "Turns round its centre by `angle` (a whole turn by default, so it ends as it began).",
      appliesTo: ANY,
      params: [{ name: "angle", type: "float", label: "Angle", default: 360, min: -3600, max: 3600, step: 15, unit: "degrees", description: "Positive turns clockwise." }],
      ms: 700,
      ease: MOVE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const c = ctx.centre();
      const w = ctx.wrap("spin");
      ctx.add({ id: w, ...ctx.timing(), attrs: { transform: [rotateAbout(c, 0), rotateAbout(c, ctx.values.angle)] } });
    }
  },
  {
    descriptor: {
      id: "emphasis.wiggle",
      name: "Wiggle",
      kind: "emphasis",
      description: "Wanders round its place by up to about `amount` (and turns by up to about `rotate`), as smooth seeded noise at `frequency` Hz with `octaves` layers of detail, easing out of and back to rest. The same seed always wanders the same way.",
      appliesTo: ANY,
      params: [
        { name: "amount", type: "float", label: "Amount", default: 6, min: 0, max: 500, step: 1, unit: "viewBox units" },
        { name: "frequency", type: "float", label: "Frequency", default: 3, min: 0.1, max: 30, step: 0.1, unit: "Hz" },
        { name: "octaves", type: "int", label: "Octaves", default: 2, min: 1, max: 8, step: 1, description: "Layers of finer detail." },
        { name: "rotate", type: "float", label: "Turn", default: 0, min: 0, max: 180, step: 1, unit: "degrees", description: "How far it also turns round its centre (needs its box)." },
        { name: "seed", type: "int", label: "Seed", default: 0, min: 0, max: 2147483647, step: 1, description: "0 picks one from the element's id, so each element wanders its own way." }
      ],
      ms: 1500,
      ease: "linear",
      needsBox: false
    },
    expand(ctx) {
      const a = ctx.values.amount;
      const r = ctx.values.rotate;
      const c = r > 0 ? ctx.centre() : void 0;
      const w = ctx.wrap("wiggle");
      const seed = ctx.values.seed || seedOf(ctx.id);
      const from = c ? `${translate(0, 0)} ${rotateAbout(c, 0)}` : translate(0, 0);
      const to = c ? `${translate(a, a)} ${rotateAbout(c, r)}` : translate(a, a);
      ctx.add({ id: w, ...ctx.timing(), behavior: { type: "wriggle", frequency: ctx.values.frequency, octaves: ctx.values.octaves, seed }, attrs: { transform: [from, to] } });
    }
  },
  // ── Path ──────────────────────────────────────────────────────────
  {
    descriptor: {
      id: "path.follow",
      name: "Follow a path",
      kind: "path",
      description: "Moves the element's centre along a path in the picture (by id) from `from` to `to` of its length, turning with it when `orient` is on (draw it pointing right). It sits at the path's `from` point until it starts.",
      appliesTo: `${ANY}; \`path\` is the id of a path, line, polyline or polygon in the same units as the element's parent`,
      params: [
        { name: "path", type: "text", label: "Path id", default: "", description: "The id of the path to follow." },
        { name: "orient", type: "bool", label: "Turn with the path", default: false },
        { name: "from", type: "float", label: "From", default: 0, min: 0, max: 1, step: 0.01, unit: "fraction" },
        { name: "to", type: "float", label: "To", default: 1, min: 0, max: 1, step: 0.01, unit: "fraction" }
      ],
      ms: 1400,
      ease: MOVE_EASE,
      needsBox: true
    },
    expand(ctx) {
      const path = ctx.values.path.trim();
      if (!path) throw new PrimitiveError('path.follow needs `path`: the id of a path, line, polyline or polygon in the picture to follow (params: {path: "route"}).');
      if (path === ctx.id) throw new PrimitiveError(`"${ctx.id}" cannot follow itself; give the id of another path.`);
      const el = ctx.element(path);
      if (!el) throw new PrimitiveError(`There is no element "${path}" to follow; give the id of a path, line, polyline or polygon in the picture.`);
      if (!["path", "line", "polyline", "polygon"].includes(el.tagName)) throw new PrimitiveError(`path.follow follows a path, line, polyline or polygon; "${path}" is a <${el.tagName}>.`);
      if (ctx.sameUnits(path) === false)
        throw new PrimitiveError(`"${path}" and "${ctx.id}" sit in groups with different transforms, so the element would follow it in the wrong place; put the path beside the element (in the same group) and try again.`);
      const c = ctx.centre();
      const w = ctx.wrap("follow");
      ctx.wrap("follow-centre", { transform: translate(-c[0], -c[1]) });
      ctx.add({ id: w, ...ctx.timing(), along: path, at: [ctx.values.from, ctx.values.to], ...ctx.values.orient ? { orient: true } : {} });
    }
  },
  {
    descriptor: {
      id: "path.text",
      name: "Text along a path",
      kind: "path",
      description: "Sets a <text>'s words along a path in the picture (by id) and moves them from `from` to `to` of its length, where the text's anchor sits (its middle with text-anchor=\"middle\"); with `from` equal to `to` the words just sit on the path. `lift` raises them off it.",
      appliesTo: "a <text> with words in it; `path` is the id of a <path> in the picture",
      params: [
        { name: "path", type: "text", label: "Path id", default: "", description: "The id of the path the words follow." },
        { name: "from", type: "float", label: "From", default: 0, min: 0, max: 1, step: 0.01, unit: "fraction" },
        { name: "to", type: "float", label: "To", default: 0.5, min: 0, max: 1, step: 0.01, unit: "fraction" },
        { name: "lift", type: "float", label: "Lift", default: 0, min: -100, max: 100, step: 1, unit: "viewBox units", description: "How far above the path the words sit (below when negative)." }
      ],
      ms: 1600,
      ease: MOVE_EASE,
      needsBox: false
    },
    expand(ctx) {
      if (ctx.tagName !== "text") throw new PrimitiveError(`path.text sets a <text>'s words along a path; "${ctx.id}" is a <${ctx.tagName}>. Apply it to a <text>, or use path.follow to move a shape along the path.`);
      const path = ctx.values.path.trim();
      if (!path) throw new PrimitiveError('path.text needs `path`: the id of a <path> in the picture for the words to follow (params: {path: "curve"}).');
      const el = ctx.element(path);
      if (!el) throw new PrimitiveError(`There is no element "${path}" for the words to follow; give the id of a <path> in the picture.`);
      if (el.tagName !== "path") throw new PrimitiveError(`path.text follows a <path> (browsers set text along paths only); "${path}" is a <${el.tagName}>.`);
      const pct = (v) => `${+(v * 100).toFixed(2)}%`;
      const from = pct(ctx.values.from);
      const along = ctx.wrapContent("along", "textPath", { href: `#${path}`, startOffset: from });
      ctx.wrapContent("on-path", "tspan", { x: "0", y: "0", dy: String(-ctx.values.lift) });
      ctx.add({ id: along, ...ctx.timing(), attrs: { startOffset: [from, pct(ctx.values.to)] } });
    }
  }
];
var PRIMITIVES = PRIMITIVE_LIST.map((p) => p.descriptor);
var BY_ID = new Map(PRIMITIVE_LIST.map((p) => [p.descriptor.id, p]));
var primitiveById = (id) => BY_ID.get(id);
function getPrimitive(id) {
  return BY_ID.get(id)?.descriptor;
}
function listPrimitives(kind) {
  return PRIMITIVES.filter((p) => !kind || p.kind === kind);
}

// src/motion/apply.ts
var MOVABLE = /* @__PURE__ */ new Set(["g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "image", "use", "a", "svg", "switch"]);
var ids = (list3) => [...list3].filter(Boolean);
var listIds = (list3) => list3.length > 12 ? `${list3.slice(0, 12).map((i) => `"${i}"`).join(", ")} and ${list3.length - 12} more` : list3.map((i) => `"${i}"`).join(", ");
function primitiveTags(motion) {
  const tags = /* @__PURE__ */ new Set();
  for (const a of motion.animate ?? []) if (typeof a?.tag === "string") tags.add(a.tag);
  for (const m of (motion.svg ?? "").matchAll(/\sdata-flair-tag\s*=\s*"([^"]*)"/g)) tags.add(m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<"));
  return [...tags];
}
function timingProblems(use) {
  const problems = [];
  if (use.step !== void 0 && !(Number.isInteger(use.step) && use.step >= 0)) problems.push("`step` is a whole number, 0 or more (0 when the picture starts, 1 with the next shot, \u2026)");
  if (use.delay !== void 0 && !(typeof use.delay === "number" && use.delay >= 0 && Number.isFinite(use.delay))) problems.push("`delay` is a number of ms, 0 or more");
  if (use.ms !== void 0 && !(typeof use.ms === "number" && use.ms > 0 && Number.isFinite(use.ms))) problems.push("`ms` is a number of ms above 0");
  if (use.ease !== void 0 && !isSvgEase(use.ease))
    problems.push('`ease` is "linear", "out", "in-out", a cubic-bezier [x1, y1, x2, y2] with x1 and x2 from 0 to 1, or {spring: {mass?, stiffness?, damping?, velocity?}}');
  if (use.repeat !== void 0 && !(Number.isInteger(use.repeat) && use.repeat >= 1)) problems.push("`repeat` is a whole number of cycles, 1 or more");
  if (use.alternate !== void 0 && typeof use.alternate !== "boolean") problems.push("`alternate` is true or false");
  if (use.box !== void 0) {
    const b = use.box;
    if (!Array.isArray(b) || b.length !== 4 || !b.every((n) => typeof n === "number" && Number.isFinite(n)) || !(b[2] >= 0 && b[3] >= 0))
      problems.push("`box` is [x, y, width, height] in the viewBox's units, width and height 0 or more");
  }
  return problems;
}
function unmeasurable(el) {
  const all = [];
  const walk2 = (e) => {
    all.push(e);
    e.children.forEach(walk2);
  };
  walk2(el);
  if (all.some((e) => e.tag.toLowerCase() === "text")) return "text needs layout to measure";
  if (all.some((e) => Object.values(e.attrs).some((v) => v.includes("{{")))) return "its numbers are {{placeholders}}";
  return `Flair cannot measure a <${el.tag}> from its markup`;
}
function applyPrimitive(motion, use, options = {}) {
  const fail = (message) => ({ ok: false, message });
  if (!motion || typeof motion.svg !== "string" || !motion.svg.trim()) return fail("The motion needs `svg`: one <svg>\u2026</svg> element with a viewBox.");
  if (!use || typeof use !== "object") return fail("A use is {primitive, target, params?, step?, delay?, ms?, ease?, repeat?, alternate?, box?}.");
  if (typeof use.primitive !== "string" || !use.primitive) return fail(`\`primitive\` is a primitive's id: ${PRIMITIVES.map((p) => p.id).join(", ")}.`);
  const primitive = primitiveById(use.primitive);
  if (!primitive)
    return fail(`There is no primitive "${use.primitive}".${didYouMean(use.primitive, PRIMITIVES.map((p) => p.id))} The primitives are ${PRIMITIVES.map((p) => p.id).join(", ")}.`);
  const { descriptor } = primitive;
  const { root, byId: byId2 } = scanMarkup(motion.svg);
  if (!root || root.tag.toLowerCase() !== "svg") return fail("The motion's `svg` must be one <svg>\u2026</svg> element.");
  const elementIds = ids([...byId2].filter(([, el]) => el !== root && MOVABLE.has(el.tag.toLowerCase()) && !isUndrawn(el)).map(([id]) => id));
  if (typeof use.target !== "string" || !use.target) return fail(`\`target\` is the id of the element to move; the elements it can move are ${listIds(elementIds) || "none (give the element an id first)"}.`);
  const target = byId2.get(use.target);
  if (!target)
    return fail(
      `There is no element "${use.target}" in the picture.${didYouMean(use.target, elementIds)} ${elementIds.length ? `The elements it can move are ${listIds(elementIds)}.` : "No drawn element has an id yet: give the one to move an id with effect.setMotion."}`
    );
  const tagName = target.tag.toLowerCase();
  if (target === root) return fail(`"${use.target}" is the whole picture; apply ${descriptor.id} to an element inside it.`);
  if (isUndrawn(target)) return fail(`"${use.target}" is inside a <defs>, <clipPath>, <mask> or similar, which is not drawn where it is written; apply ${descriptor.id} to a drawn element.`);
  if (!MOVABLE.has(tagName))
    return fail(`${descriptor.id} moves a drawn element (a shape, text, image, group or use); "${use.target}" is a <${target.tag}>${tagName === "tspan" || tagName === "textpath" ? ": apply it to its <text>" : ""}.`);
  const problems = timingProblems(use);
  if ((use.repeat !== void 0 || use.alternate !== void 0) && descriptor.kind !== "emphasis")
    problems.push(`\`repeat\` and \`alternate\` go with emphasis primitives (${PRIMITIVES.filter((p) => p.kind === "emphasis").map((p) => p.id).join(", ")}); ${descriptor.id} is ${descriptor.kind === "entrance" ? "an" : "a"} ${descriptor.kind} primitive`);
  const params = resolveParams(descriptor, use.params);
  if (!params.ok) problems.push(...params.problems);
  if (problems.length) return fail(`Cannot apply ${descriptor.id} to "${use.target}": ${problems.map(sentence).join(" ")}`);
  const values2 = params.values;
  const measured = options.measure ? scanMarkup(options.measure.svg) : { root, byId: byId2 };
  const measuredTarget = measured.byId.get(use.target) ?? target;
  const parentBox = () => {
    if (use.box) {
      const m = parentMatrix(measuredTarget);
      const inverse = m && invert(m);
      return inverse ? transformBox(use.box, inverse) : void 0;
    }
    return boxInParent(measuredTarget, measured.byId);
  };
  const taken = new Set(primitiveTags(motion));
  let tag = `${descriptor.id}@${use.target}`;
  for (let n = 2; taken.has(tag); n++) tag = `${descriptor.id}@${use.target}#${n}`;
  const usedIds = markupIds(motion.svg);
  const freshId = (name) => {
    let id = `${use.target}--${name}`;
    for (let n = 2; usedIds.has(id); n++) id = `${use.target}--${name}-${n}`;
    usedIds.add(id);
    return id;
  };
  const step = use.step ?? 0;
  const delay = use.delay ?? 0;
  const ms = use.ms ?? descriptor.ms;
  const mainEase = use.ease ?? descriptor.ease;
  const wraps = [];
  const contentWraps = [];
  const added = [];
  const ctx = {
    id: use.target,
    tagName,
    attrs: target.attrs,
    values: values2,
    timing: (from = 0, to = 1, ease) => ({
      ...step ? { step } : {},
      ...delay + ms * from ? { delay: +(delay + ms * from).toFixed(3) } : {},
      ms: +(ms * (to - from)).toFixed(3),
      ease: ease ?? mainEase
    }),
    wrap(name, attrs = {}) {
      const id = freshId(name);
      wraps.push({ id, attrs });
      return id;
    },
    wrapContent(name, element2, attrs = {}) {
      if (target.closeStart <= target.openEnd) throw new PrimitiveError(`"${use.target}" has nothing inside it for ${descriptor.id} to wrap.`);
      const id = freshId(name);
      contentWraps.push({ id, element: element2, attrs });
      return id;
    },
    clip(shape, attrs) {
      const wrap = wraps[wraps.length - 1];
      if (!wrap) throw new Error("clip() needs a wrapper first");
      const clipId = `${wrap.id}-clip`;
      const shapeId = `${wrap.id}-clip-shape`;
      usedIds.add(clipId);
      usedIds.add(shapeId);
      const shapeAttrs = Object.entries(attrs).map(([k, v]) => ` ${k}="${+v.toFixed(4)}"`).join("");
      wrap.attrs["clip-path"] = `url(#${clipId})`;
      wrap.defs = `<defs data-flair-tag="${escapeAttr(tag)}"><clipPath id="${escapeAttr(clipId)}" clipPathUnits="objectBoundingBox"><${shape} id="${escapeAttr(shapeId)}"${shapeAttrs}/></clipPath></defs>`;
      return shapeId;
    },
    centre() {
      const box = parentBox();
      if (!box)
        throw new PrimitiveError(
          `${descriptor.id} turns or scales "${use.target}" round its centre, but ${unmeasurable(measuredTarget)}; pass \`box\`: its [x, y, width, height] in the viewBox's units.`
        );
      return [box[0] + box[2] / 2, box[1] + box[3] / 2];
    },
    padding() {
      const box = parentBox();
      if (box && (box[2] <= 0 || box[3] <= 0))
        throw new PrimitiveError(`${descriptor.id} reveals through a clip over "${use.target}"'s box, which has no ${box[2] <= 0 ? "width" : "height"} (a straight line); use entrance.draw or entrance.fade for it instead.`);
      if (!box) return [0.05, 0.05];
      const s = strokeWidth(measuredTarget) / 2;
      return [Math.min(1, s / box[2] + 0.02), Math.min(1, s / box[3] + 0.02)];
    },
    add(anim) {
      added.push({ ...anim, ...use.repeat && use.repeat > 1 ? { repeat: use.repeat } : {}, ...use.alternate ? { alternate: true } : {}, tag });
    },
    element(id) {
      const el = byId2.get(id);
      return el && { tagName: el.tag.toLowerCase() };
    },
    sameUnits(pathId) {
      const path = measured.byId.get(pathId);
      if (!path) return void 0;
      const [pm, own, tm] = [parentMatrix(path), ownTransform(path), parentMatrix(measuredTarget)];
      if (!pm || !own || !tm) return void 0;
      const a = multiply(pm, own);
      return a.every((v, i) => Math.abs(v - tm[i]) < 1e-6);
    }
  };
  try {
    primitive.expand(ctx);
  } catch (e) {
    if (e instanceof PrimitiveError) return fail(e.message);
    throw e;
  }
  const attrsOf = (attrs) => Object.entries(attrs).map(([k, v]) => ` ${k}="${escapeAttr(v)}"`).join("");
  let element = motion.svg.slice(target.start, target.end);
  if (contentWraps.length) {
    const [from, to] = [target.openEnd - target.start, target.closeStart - target.start];
    const open = contentWraps.map((w) => `<${w.element} id="${escapeAttr(w.id)}" data-flair-tag="${escapeAttr(tag)}"${attrsOf(w.attrs)}>`).join("");
    const close = [...contentWraps].reverse().map((w) => `</${w.element}>`).join("");
    element = element.slice(0, from) + open + element.slice(from, to) + close + element.slice(to);
  }
  if (wraps.length) {
    const open = wraps.map((w) => `<g id="${escapeAttr(w.id)}" data-flair-tag="${escapeAttr(tag)}"${attrsOf(w.attrs)}>${w.defs ?? ""}`).join("");
    element = open + element + "</g>".repeat(wraps.length);
  }
  const svg = motion.svg.slice(0, target.start) + element + motion.svg.slice(target.end);
  const next = { ...motion, svg, animate: [...motion.animate ?? [], ...added] };
  const before = new Set(svgMotionIssues(motion));
  const issues = svgMotionIssues(next).filter((i) => !before.has(i));
  if (issues.length) return fail(`Applying ${descriptor.id} to "${use.target}" would break the picture: ${issues.join("; ")}.`);
  const elements = [...wraps.flatMap((w) => w.defs ? [w.id, `${w.id}-clip`] : [w.id]), ...contentWraps.map((w) => w.id)];
  return { ok: true, motion: next, tag, added, elements };
}
function removePrimitive(motion, tag) {
  if (!motion || typeof motion.svg !== "string") return { ok: false, message: "The motion needs `svg`: one <svg>\u2026</svg> element with a viewBox." };
  const tags = primitiveTags(motion);
  if (typeof tag !== "string" || !tags.includes(tag))
    return {
      ok: false,
      message: tags.length ? `No primitive in the picture is tagged ${JSON.stringify(tag)}.${typeof tag === "string" ? didYouMean(tag, tags) : ""} The tags are ${tags.map((t) => `"${t}"`).join(", ")}.` : "No primitive has been applied to this picture, so there is nothing to remove."
    };
  const removed = (motion.animate ?? []).filter((a) => a?.tag === tag);
  const animate = (motion.animate ?? []).filter((a) => a?.tag !== tag);
  const { svg } = removeTagged(motion.svg, tag);
  const next = { ...motion, svg };
  if (motion.animate !== void 0 || animate.length) next.animate = animate;
  return { ok: true, motion: next, removed };
}

// src/shader/schema.ts
var JSON_SCHEMA_DIALECT = "https://json-schema.org/draft/2020-12/schema";
var LABEL_UNITS = {
  px: "pixels",
  "\xB0": "degrees",
  deg: "degrees",
  s: "seconds",
  ms: "milliseconds",
  "%": "percent",
  hz: "hertz",
  x: "times"
};
function controlUnit(control) {
  if (control.unit) return control.unit;
  if (control.color || control.type === "bool" || control.type === "sampler2D" || control.type === "text" || control.type === "path") return void 0;
  const bracket = /\(([^)]+)\)\s*$/.exec(control.label)?.[1]?.trim().toLowerCase();
  return bracket ? LABEL_UNITS[bracket] : void 0;
}
function bareLabel(control) {
  return controlUnit(control) && !control.unit ? control.label.replace(/\s*\([^)]+\)\s*$/, "") : control.label;
}
var shortUrl = (url) => url.startsWith("data:") ? `a ${url.slice(5, url.search(/[;,]/))} data URL` : url.length > 80 ? `${url.slice(0, 79)}\u2026` : url;
var round = (n) => Math.round(n * 1e3) / 1e3;
var show = (value) => JSON.stringify(Array.isArray(value) ? value.map(round) : typeof value === "number" ? round(value) : value);
function anyCase(word) {
  return [...word].map((c) => `[${c.toUpperCase()}${c}]`).join("");
}
var IMAGE_URL_PATTERN = `^(?:|\\s*(?:${anyCase("http")}[Ss]?:|${anyCase("blob")}:|${anyCase("data")}:${anyCase("image")}/).*|(?!\\s*[A-Za-z][A-Za-z0-9+.-]*:)\\s*\\S.*)$`;
var CSS_COLOR_PATTERN = "^\\s*(?:#?(?:[0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})|(?:rgba?|hsla?|RGBA?|HSLA?)\\([^)]*\\))\\s*$";
function controlSchema(control, options = {}) {
  const title = bareLabel(control);
  const unit = controlUnit(control);
  const n = componentCount(control.type);
  const def = control.default;
  const range2 = `${round(control.min)} to ${round(control.max)}`;
  const inUnit = unit ? ` in ${unit}` : "";
  switch (control.type) {
    case "bool":
      return { type: "boolean", title, description: `${title}: on or off (default ${def}).`, default: def };
    case "text":
      return { type: "string", title, description: `${title}: text (default ${show(def)}).`, default: def };
    case "path": {
      const fit = control.path?.fit ?? "contain";
      const placed = fit === "none" ? "read in frame pixels from the top left" : `fitted into the frame (${fit}, keeping ${round((control.path?.margin ?? 0.1) * 100)}% of the shorter side clear)`;
      const d = String(def);
      return {
        title,
        description: `${title}: SVG path data like "M 10 80 C 40 10 65 10 95 80" (${placed}), or points [x0, y0, x1, y1, \u2026] in frame pixels from the top left, or "" for none. Resampled to at most ${MAX_PATH_POINTS} points (default ${d.length > 80 ? `${JSON.stringify(d.slice(0, 79) + "\u2026")}` : JSON.stringify(d)}).`,
        anyOf: [
          { type: "string", format: "svg-path", pattern: "^\\s*[Mm]" },
          { const: "" },
          { type: "array", items: { type: "number" }, minItems: 4 }
        ],
        default: def
      };
    }
    case "sampler2D":
      return {
        type: "string",
        title,
        description: `${title}: an image URL (https:, http:, blob:, data:image/\u2026 or a relative path), or "" for none (default ${def ? shortUrl(String(def)) : "none"}).`,
        pattern: IMAGE_URL_PATTERN,
        default: def
      };
    case "float":
    case "int":
      return {
        type: control.type === "int" ? "integer" : "number",
        title,
        description: `${title}${inUnit}: ${control.type === "int" ? "a whole number " : ""}from ${range2} (default ${show(def)}).`,
        minimum: control.min,
        maximum: control.max,
        default: def
      };
  }
  if (control.color) {
    const channels = n === 4 ? "red, green, blue and alpha" : "red, green and blue";
    const hex2 = Array.isArray(def) ? rgbToHex(def) : String(def);
    const current = options.currentColor ? ', or "currentColor" to follow the surrounding text' : "";
    return {
      title,
      description: `${title}: a colour, as ${n} sRGB channels (${channels}) from 0 to 1, or a CSS colour string such as "${hex2}"${current} (default ${hex2}).`,
      anyOf: [
        { type: "array", items: { type: "number", minimum: 0, maximum: 1 }, minItems: n, maxItems: n },
        { type: "string", pattern: CSS_COLOR_PATTERN },
        ...options.currentColor ? [{ const: "currentColor" }] : []
      ],
      default: def,
      examples: [hex2]
    };
  }
  const axes = ["x", "y", "z", "w"].slice(0, n).join(", ");
  return {
    type: "array",
    title,
    description: `${title}${inUnit}: ${n} numbers (${axes}), each from ${range2} (default ${show(def)}).`,
    items: { type: "number", minimum: control.min, maximum: control.max },
    minItems: n,
    maxItems: n,
    default: def
  };
}
function controlsSchema(controls, meta = {}) {
  return {
    $schema: JSON_SCHEMA_DIALECT,
    ...meta.$id && { $id: meta.$id },
    ...meta.title && { title: meta.title },
    ...meta.description && { description: meta.description },
    type: "object",
    properties: Object.fromEntries(controls.map((c) => [c.name, controlSchema(c, meta)])),
    additionalProperties: false
  };
}

// src/scene/moves.ts
var DEFAULT_CAMERA_MOVE = "camera-glide";
function cameraMoveIds(role) {
  return cameraEffects.filter((m) => m.motion.role === role).map((m) => `"${m.id}"`).join(", ");
}
function resolveCameraMove(spec, role, holdMs) {
  const field = role === "transition" ? "in" : "during";
  if (typeof spec !== "string" && !(spec && typeof spec === "object" && !Array.isArray(spec))) {
    return { issues: [`Camera "${field}" is a camera move's id, or { "move": id, "ms"?, "preset"?, "values"? }; the moves for it are ${cameraMoveIds(role)}.`] };
  }
  const given = typeof spec === "string" ? { move: spec } : spec;
  const issues = [];
  for (const key of Object.keys(given)) {
    if (!["move", "ms", "preset", "values"].includes(key)) issues.push(`Camera "${field}" has no field "${key}"; it takes move, ms, preset and values.`);
  }
  const id = given.move;
  const move = typeof id === "string" ? getCameraMove(id) : void 0;
  if (!move) {
    issues.push(`There is no camera move ${JSON.stringify(id)}; camera "${field}" takes one of ${cameraMoveIds(role)}.`);
    return { issues };
  }
  if (move.motion.role !== role) {
    const other = role === "transition" ? "during" : "in";
    issues.push(
      `"${move.id}" moves the camera ${move.motion.role === "hold" ? "while a shot holds" : "into a shot"}, so it goes in camera "${other}", not "${field}"; camera "${field}" takes one of ${cameraMoveIds(role)}.`
    );
    return { issues };
  }
  let ms = role === "hold" ? holdMs ?? 800 : move.motion.duration;
  if (given.ms !== void 0) {
    if (role === "hold") issues.push(`A move while the shot holds plays across the shot's hold; set the shot's "hold" instead of "ms".`);
    else if (typeof given.ms === "number" && given.ms >= 0 && given.ms <= 1e4) ms = given.ms;
    else issues.push(`Camera "in" ms is how long the move takes, 0 to 10000 (default ${move.motion.duration} for "${move.id}").`);
  }
  if (given.values !== void 0 && (typeof given.values !== "object" || given.values === null || Array.isArray(given.values))) {
    issues.push(`Camera "${field}" values are an object of the move's controls, like { "motionBlur": 1 }.`);
  }
  const resolved = cameraMoveValues(move, {
    ...typeof given.preset === "string" ? { preset: given.preset } : {},
    ...given.values && typeof given.values === "object" && !Array.isArray(given.values) ? { values: given.values } : {}
  });
  if (given.preset !== void 0 && typeof given.preset !== "string") issues.push(`Camera "${field}" preset is a preset's name.`);
  issues.push(...resolved.issues);
  return { move: { move, values: resolved.values, ms: move.motion.duration === 0 && role === "transition" ? 0 : ms }, issues };
}
var TRANSITION_CAMERA_MOVE = "camera-cut";
function shotInMove(shot) {
  if (!shot.camera) return void 0;
  const spec = shot.camera.in ?? (shot.transition ? TRANSITION_CAMERA_MOVE : DEFAULT_CAMERA_MOVE);
  return resolveCameraMove(spec, "transition").move ?? resolveCameraMove(DEFAULT_CAMERA_MOVE, "transition").move;
}
function shotTransitionMs(shot) {
  const t = shot.transition;
  if (!t || typeof t !== "object") return 0;
  return typeof t.ms === "number" && t.ms >= 0 ? t.ms : DEFAULT_TRANSITION_MS;
}
function shotHoldMove(shot) {
  const spec = shot.camera?.during;
  return spec === void 0 ? void 0 : resolveCameraMove(spec, "hold", shot.hold ?? 800).move;
}
function moveView(move, from, to, u, stage) {
  return move.move.motion.view({ from, to, u, stage, ms: move.ms }, move.values);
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

// src/catalog/montage.ts
var MONTAGE_ITEM_FIELDS = ["image", "svg", "device", "label"];
function montageValues(id, spec, items) {
  if (!Array.isArray(items)) return { ok: false, issues: [`"${id}"'s items are a list of { "image": url } or { "svg": markup } items, each with an optional "device" and "label".`] };
  const issues = [];
  if (items.length < spec.min || items.length > spec.max) issues.push(`"${id}" takes ${spec.min} to ${spec.max} items; ${items.length} ${items.length === 1 ? "was" : "were"} given.`);
  const pictures = [];
  items.forEach((raw, i) => {
    const where = `Item ${i + 1}`;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return void issues.push(`${where} is an object: { "image": url } or { "svg": markup }, with an optional "device" and "label".`);
    const item = raw;
    const extra = Object.keys(item).filter((k) => !MONTAGE_ITEM_FIELDS.includes(k));
    if (extra.length) issues.push(`${where} has no field ${extra.map((k) => `"${k}"`).join(", ")}; items take ${MONTAGE_ITEM_FIELDS.map((k) => `"${k}"`).join(", ")}.`);
    const hasImage = typeof item.image === "string" && item.image.trim() !== "";
    const hasSvg = typeof item.svg === "string" && item.svg.trim() !== "";
    if (hasImage === hasSvg) return void issues.push(`${where} needs one picture: "image" (a URL or data: URL) or "svg" (markup), not ${hasImage ? "both" : "neither"}.`);
    const href = hasSvg ? svgMarkupUrl(item.svg) : item.image.trim();
    if (spec.cycle === "repeat" && !/^data:image\//i.test(href))
      issues.push(`${where} is the picture ${JSON.stringify(href.slice(0, 80))}; "${id}" is a vector montage, drawn inside an SVG, which shows only SVG markup ("svg") or data:image/\u2026 URLs. Give it one of those, or use a shader montage for pictures by URL.`);
    if (item.device !== void 0 && (typeof item.device !== "string" || deviceIndex(item.device) === void 0))
      issues.push(`${where} names the device ${JSON.stringify(item.device)}; devices are ${DEVICE_KINDS.join(", ")}.`);
    if (item.label !== void 0 && typeof item.label !== "string") issues.push(`${where}'s "label" is words.`);
    pictures.push({ href, ...typeof item.device === "string" && deviceIndex(item.device) !== void 0 && { device: deviceIndex(item.device) }, ...typeof item.label === "string" && { label: item.label } });
  });
  if (issues.length) return { ok: false, issues };
  const values2 = {};
  if (spec.cycle === "repeat") {
    values2[spec.list] = JSON.stringify(pictures.map((p) => ({ href: p.href, ...p.label !== void 0 && { label: p.label } })));
    return { ok: true, values: values2, shown: pictures.length };
  }
  const put = (slot, p) => {
    values2[spec.slots[slot]] = p.href;
    const control = spec.devices?.[slot];
    if (control && p.device !== void 0) values2[control] = p.device;
  };
  if (spec.cycle === "carousel") {
    put(0, pictures[0]);
    put(1, pictures[1 % pictures.length]);
    if (spec.progress) values2[spec.progress] = 0;
  } else pictures.slice(0, spec.slots.length).forEach((p, i) => put(i, p));
  if (spec.count) values2[spec.count] = Math.min(pictures.length, spec.slots.length);
  return { ok: true, values: values2, shown: Math.min(pictures.length, spec.cycle === "carousel" ? 1 : spec.slots.length) };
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
  let values2;
  if (typeof timing === "string") id = timing;
  else if (isObject(timing)) {
    const extra = Object.keys(timing).filter((k) => !LAYER_TIMING_FIELDS.includes(k));
    if (extra.length) return [`${named} "timing" has no field ${list(extra)}; it takes ${list(LAYER_TIMING_FIELDS)}.`];
    ({ effect: id, preset, values: values2 } = timing);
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
    else if (values2 !== void 0 && !isObject(values2)) issues.push(`${named} "timing" "values" is an object of control values, like { "speed": 0.5 }.`);
    else issues.push(...timingValues(effect, { ...preset !== void 0 ? { preset } : {}, ...values2 !== void 0 ? { values: values2 } : {} }).issues.map((m) => `${named} "timing": ${m}`));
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
function valueIssues(controls, values2, who, skip = []) {
  if (!isObject(values2)) return [];
  const issues = [];
  for (const [name, value] of Object.entries(values2)) {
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

// src/scene/replicator.ts
function expandReplicator(prototype, config) {
  const count2 = Math.max(0, Math.floor(config.count));
  if (count2 === 0) return [];
  const originX = config.origin ? config.origin[0] : prototype.x;
  const originY = config.origin ? config.origin[1] : prototype.y;
  const elements = [];
  for (let i = 0; i < count2; i++) {
    const el = {
      ...prototype,
      id: `${prototype.id}_${i}`
    };
    let px = originX;
    let py = originY;
    switch (config.pattern) {
      case "grid": {
        const cols = config.columns ?? Math.ceil(Math.sqrt(count2));
        const colSpacing = config.columnSpacing ?? prototype.width + 20;
        const rowSpacing = config.rowSpacing ?? prototype.height + 20;
        const col = i % cols;
        const row = Math.floor(i / cols);
        px = originX + col * colSpacing;
        py = originY + row * rowSpacing;
        break;
      }
      case "line": {
        if (config.startPoint && config.endPoint) {
          const t = count2 > 1 ? i / (count2 - 1) : 0;
          px = config.startPoint[0] + (config.endPoint[0] - config.startPoint[0]) * t;
          py = config.startPoint[1] + (config.endPoint[1] - config.startPoint[1]) * t;
        } else {
          const spacing = config.spacing ?? prototype.width + 20;
          px = originX + i * spacing;
          py = originY;
        }
        break;
      }
      case "circle": {
        const radius = config.radius ?? 150;
        const angleStep = 2 * Math.PI / count2;
        const angle = (config.startAngle ?? 0) + i * angleStep;
        px = originX + radius * Math.cos(angle);
        py = originY + radius * Math.sin(angle);
        break;
      }
      case "spiral": {
        const baseRadius = config.radius ?? 40;
        const tightness = config.spiralTightness ?? 12;
        const angleStep = Math.PI / 4;
        const angle = (config.startAngle ?? 0) + i * angleStep;
        const r = baseRadius + tightness * i;
        px = originX + r * Math.cos(angle);
        py = originY + r * Math.sin(angle);
        break;
      }
    }
    el.x = px;
    el.y = py;
    if (config.sequence && config.sequence.offset !== void 0) {
      const { property, offset } = config.sequence;
      if (property === "opacity") {
        const base = prototype.opacity ?? 1;
        el.opacity = Math.max(0, Math.min(1, base + i * offset));
      } else if (property === "rotation") {
        const base = prototype.rotation ?? 0;
        el.rotation = base + i * offset;
      } else if (property === "scale") {
        const factor = 1 + i * offset;
        el.width = Math.max(1, prototype.width * factor);
        el.height = Math.max(1, prototype.height * factor);
      } else if (property === "x") {
        el.x += i * offset;
      } else if (property === "y") {
        el.y += i * offset;
      }
    }
    elements.push(el);
  }
  return elements;
}
var REPLICATOR_PATTERNS = ["grid", "line", "circle", "spiral"];
var MAX_REPLICAS = 500;
function replicateCommands(cmd) {
  const delay = cmd.sequence?.delayPerItem ?? 0;
  return expandReplicator(cmd.element, cmd).map((element, i) => ({ command: { type: "element", element }, delayMs: Math.max(0, delay) * i }));
}
function replicaIds(cmd) {
  const count2 = Math.max(0, Math.min(MAX_REPLICAS, Math.floor(cmd.count)));
  return Array.from({ length: count2 }, (_, i) => `${cmd.element.id}_${i}`);
}
function replicateIssues(cmd) {
  const issues = [];
  const el = cmd.element;
  if (!el || typeof el !== "object" || typeof el.id !== "string" || !["x", "y", "width", "height"].every((k) => typeof el[k] === "number"))
    issues.push('A "replicate" command needs an "element" to copy, with a string id and numbers x, y, width and height.');
  if (!REPLICATOR_PATTERNS.includes(cmd.pattern))
    issues.push(`A "replicate" pattern is one of ${REPLICATOR_PATTERNS.map((p) => `"${p}"`).join(", ")}, not ${JSON.stringify(cmd.pattern)}.`);
  if (!(typeof cmd.count === "number" && Number.isInteger(cmd.count) && cmd.count >= 1 && cmd.count <= MAX_REPLICAS))
    issues.push(`A "replicate" count is a whole number of copies, 1 to ${MAX_REPLICAS}.`);
  const seq = cmd.sequence;
  if (seq !== void 0) {
    const props = ["opacity", "rotation", "scale", "x", "y"];
    if (typeof seq !== "object" || seq === null) issues.push('A "replicate" sequence is { property?, offset?, delayPerItem? }.');
    else {
      if (seq.property !== void 0 && !props.includes(seq.property)) issues.push(`A "replicate" sequence's property is one of ${props.map((p) => `"${p}"`).join(", ")}.`);
      if (seq.delayPerItem !== void 0 && !(typeof seq.delayPerItem === "number" && seq.delayPerItem >= 0)) issues.push(`A "replicate" sequence's delayPerItem is ms, 0 or more.`);
    }
  }
  return issues;
}

// src/scene/rig.ts
function rigTargets(rig) {
  const keys = /* @__PURE__ */ new Set();
  for (const widget of Object.values(rig.widgets ?? {})) {
    const records = widget.type === "popup" ? Object.values(widget.options ?? {}) : widget.type === "toggle" ? [widget.on, widget.off] : (widget.snapshots ?? []).map((s) => s.values);
    for (const r of records) for (const k of Object.keys(r ?? {})) keys.add(k);
  }
  return [...keys];
}

// src/scene/types.ts
function isElementCommand(cmd) {
  return cmd.type === "element" && "element" in cmd && !!cmd.element;
}
function isUpdateCommand(cmd) {
  return cmd.type === "update" && "id" in cmd && typeof cmd.id === "string";
}
function isReplicateCommand(cmd) {
  return cmd.type === "replicate" && "element" in cmd && !!cmd.element && typeof cmd.count === "number";
}
function isDeleteCommand(cmd) {
  return cmd.type === "delete" && "id" in cmd && typeof cmd.id === "string";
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
    const ids2 = legacy.media && typeof legacy.media === "object" ? Object.keys(legacy.media) : [];
    say(0, `Scene "media" was replaced by layers: put each shader on the shot that shows it as { "layers": [{ "source": "\u2026", "role": "background", "until": { "shots": N } }] } (or a catalog effect's id in "effect"), and remove "media"${ids2.length ? ` (it has ${list2(ids2)})` : ""}.`);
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
var slotList = (template) => template.slots.length ? `"${template.id}" has ${template.slots.map((s) => `${s.name} (${s.type})`).join(", ")}` : `"${template.id}" has no slots`;
function instantiateTemplate(template, values2 = {}, options = {}) {
  const errors = [];
  if (!objectLike(values2)) return { ok: false, errors: [`Values are an object of slot names to values; ${slotList(template)}.`] };
  const slots = new Map(template.slots.map((s) => [s.name, s]));
  for (const [name, value] of Object.entries(values2)) {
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
  const filled = (slot) => values2[slot.name] ?? slot.default;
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
function describeTemplateSlots(template) {
  return template.slots.map((slot) => {
    const { default: fallback, ...rest } = slot;
    return isSubjectSlotType(slot.type) ? { ...rest, hasDefault: fallback !== void 0 } : { ...rest, default: fallback };
  });
}

// src/integrations/path-trail.ts
function isPathTrailEffect(controls) {
  return controls.some((c) => c.name === "uDemo" && c.type === "bool") && controls.some((c) => c.type === "path");
}
function pathTrail(controls, values2, height, time) {
  if (!isPathTrailEffect(controls)) return void 0;
  const control = controls.find((c) => c.type === "path");
  const points = trailPoints(values2[control.name]);
  if (!points) return void 0;
  const life = typeof values2.uLife === "number" && values2.uLife > 0 ? values2.uLife : 1;
  return { trail: trailFromPoints(points, height, time, life), values: { ...values2, uDemo: false } };
}
function trailPoints(value) {
  if (!Array.isArray(value) || value.length < 4) return void 0;
  const out = [];
  for (let i = 0; i + 1 < value.length; i += 2) {
    const x = value[i];
    const y = value[i + 1];
    if (!Number.isFinite(x) || !Number.isFinite(y)) return void 0;
    out.push([x, y]);
  }
  return out;
}
function trailFromPoints(points, height, time, life) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    lengths.push(lengths[i - 1] + Math.hypot(bx - ax, by - ay));
  }
  const total = lengths[lengths.length - 1];
  const step = life / 2 / (MAX_TRAIL - 1);
  const out = [];
  let seg = 1;
  for (let k = 0; k < MAX_TRAIL; k++) {
    const along = total * (k / (MAX_TRAIL - 1));
    while (seg < points.length - 1 && lengths[seg] < along) seg++;
    const a = points[seg - 1];
    const b = points[Math.min(seg, points.length - 1)];
    const span = lengths[seg] - lengths[seg - 1];
    const t = span > 0 ? Math.min(1, Math.max(0, (along - lengths[seg - 1]) / span)) : 0;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    out.push({ x, y: height - y, time: time - (MAX_TRAIL - 1 - k) * step });
  }
  return out;
}

// src/scene/timeline.ts
function layerTimeMs(time, shot, shots, durationMs, fallback) {
  const t = time ?? fallback;
  const start = shots[shot]?.startMs ?? durationMs;
  if (typeof t === "number") return start + Math.max(0, t);
  if (t && typeof t === "object" && typeof t.shots === "number") {
    const later = shots[shot + Math.max(0, Math.floor(t.shots))];
    return later ? later.startMs : durationMs;
  }
  return start;
}
var ROLE_ORDER = new Map(LAYER_ROLES.map((r, i) => [r, i]));
function sceneTimeline(scene) {
  const shots = cameraTrack(scene);
  const last = shots.at(-1);
  const durationMs = last ? last.startMs + last.moveMs + last.holdMs : 0;
  const layers = [];
  const transitions = [];
  scene.shots.forEach((shot, s) => {
    (Array.isArray(shot.layers) ? shot.layers : []).forEach((layer, i) => {
      if (!layer || typeof layer !== "object") return;
      const startMs = layerTimeMs(layer.from, s, shots, durationMs, 0);
      const endMs = layerTimeMs(layer.until, s, shots, durationMs, { shots: 1 });
      layers.push({ key: layerKey(layer, s, i), shot: s, index: i, layer, role: layerRole(layer), startMs, endMs });
    });
    const entry = shots[s];
    if (s > 0 && shot.transition && typeof shot.transition.effect === "string" && entry.transitionMs > 0) {
      transitions.push({ shot: s, transition: shot.transition, startMs: entry.startMs, ms: entry.transitionMs });
    }
  });
  layers.sort((a, b) => ROLE_ORDER.get(a.role) - ROLE_ORDER.get(b.role) || a.shot - b.shot || a.index - b.index);
  return { durationMs, shots, layers, transitions };
}

// src/scene/player.ts
var MemorySceneBoard = class {
  view;
  elMap = /* @__PURE__ */ new Map();
  currentTitle = "";
  currentCaption = "";
  /** The layers last shown, bottom of the stack first. */
  layers = [];
  /** The transition last shown, while one plays. */
  transition;
  constructor(stage = DEFAULT_STAGE) {
    this.view = viewAt(stage.width / 2, stage.height / 2, 1, stage);
  }
  getView() {
    return this.view;
  }
  setView(view) {
    this.view = view;
  }
  elements() {
    return Array.from(this.elMap.values());
  }
  runCommand(cmd) {
    if (isReplicateCommand(cmd)) {
      for (const { command } of replicateCommands(cmd)) this.runCommand(command);
    } else if (isElementCommand(cmd)) {
      this.elMap.set(cmd.element.id, { ...cmd.element });
    } else if (isUpdateCommand(cmd)) {
      const existing = this.elMap.get(cmd.id);
      if (existing) {
        this.elMap.set(cmd.id, { ...existing, ...cmd.props });
      }
    } else if (isDeleteCommand(cmd)) {
      this.elMap.delete(cmd.id);
    } else if (cmd.type === "clear") {
      this.elMap.clear();
    }
  }
  setTitle(text) {
    this.currentTitle = text;
  }
  setCaption(text) {
    this.currentCaption = text;
  }
  setLayers(layers, _ms) {
    this.layers = layers;
  }
  setTransition(transition) {
    this.transition = transition;
  }
};
function namedElements(ids2, elements) {
  const wanted = new Set(ids2);
  return elements.filter((el) => wanted.has(el.id) || wanted.has(el.id.replace(/_\d+$/, "")));
}
function behaviorBase(board, behaviors) {
  const base = /* @__PURE__ */ new Map();
  for (const b of behaviors) {
    const el = board.elements().find((e) => e.id === b.target);
    if (el && !base.has(b.target)) base.set(b.target, { ...el });
  }
  return base;
}
function applyBehaviors(board, behaviors, elapsedMs, holdMs, base, layerValues = /* @__PURE__ */ new Map()) {
  const layers = /* @__PURE__ */ new Map();
  for (const b of behaviors) {
    if (!b || typeof b !== "object" || typeof b.target !== "string") continue;
    const element = base.get(b.target);
    if (element) {
      board.runCommand({ type: "update", id: b.target, props: behaviorProps(b, elapsedMs / 1e3, holdMs / 1e3, element) });
    } else if (layerValues.has(b.target) && b.type !== "path") {
      layers.set(b.target, { ...layers.get(b.target), ...behaviorProps(b, elapsedMs / 1e3, holdMs / 1e3, layerValues.get(b.target)) });
    }
  }
  return layers;
}
function shotView(shot, elements, stage, current) {
  const camera = shot.camera;
  if (!camera) return void 0;
  let view = { zoom: current.zoom, scrollX: current.scrollX, scrollY: current.scrollY };
  let framed;
  if ("frame" in camera) {
    const targetElements = namedElements(camera.frame, elements);
    if (targetElements.length === 0) {
      const drawn = [];
      for (const cmd of shot.run ?? []) {
        if (isElementCommand(cmd)) drawn.push(cmd.element);
        else if (isReplicateCommand(cmd)) drawn.push(...replicateCommands(cmd).map((r) => r.command.element));
      }
      targetElements.push(...namedElements(camera.frame, drawn));
    }
    framed = calculateFramingRect(targetElements, stage, {
      padding: camera.padding,
      minWidth: camera.minWidth,
      minHeight: camera.minHeight
    });
  } else if ("width" in camera) {
    framed = camera;
  }
  if (framed) view = frame(framed, stage);
  const angle = cameraAngle({
    tilt: camera.tilt ?? current.tilt,
    turn: camera.turn ?? current.turn,
    roll: camera.roll ?? current.roll,
    perspective: camera.perspective ?? current.perspective
  });
  const angled = { ...view, ...angle };
  return framed && isAngled(angled) ? fitAngled(angled, framed, stage) : angled;
}
function fitAngled(view, box, stage) {
  const [cx, cy] = centreOf(view, stage);
  const halfW = stage.width / 2;
  const halfH = boardHeight(stage) / 2;
  let fitted = view;
  for (let i = 0; i < 4; i++) {
    let spread = 0;
    for (const corner of [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]]) {
      const p = projectPoint(fitted, stage, corner);
      spread = p ? Math.max(spread, Math.abs(p[0] - halfW) / halfW, Math.abs(p[1] - halfH) / halfH) : Infinity;
      if (!p) break;
    }
    if (spread <= 1.001) break;
    const zoom = fitted.zoom / (Number.isFinite(spread) ? spread : 2);
    fitted = { ...fitted, ...viewAt(cx, cy, zoom, stage) };
  }
  return fitted;
}

// src/scene/cameratrack.ts
function shotMoveMs(shot, index) {
  return index > 0 ? Math.max(shotInMove(shot)?.ms ?? 0, shotTransitionMs(shot)) : 0;
}
function sceneStage(scene) {
  return {
    width: scene.stage?.width ?? DEFAULT_STAGE.width,
    height: scene.stage?.height ?? DEFAULT_STAGE.height,
    caption: scene.stage?.caption ?? DEFAULT_STAGE.caption
  };
}
function cameraTrack(scene) {
  const stage = sceneStage(scene);
  const board = new MemorySceneBoard(stage);
  let view = viewAt(stage.width / 2, (stage.height - (stage.caption ?? 0)) / 2, 1, stage);
  let startMs = 0;
  return scene.shots.map((shot, index) => {
    const target = shotView(shot, board.elements(), stage, view);
    const moveMs = shotMoveMs(shot, index);
    const cameraMs = index > 0 ? shotInMove(shot)?.ms ?? 0 : 0;
    const transitionMs = index > 0 ? shotTransitionMs(shot) : 0;
    const from = index === 0 && target ? target : view;
    const to = target ?? view;
    const holdMs = shot.hold ?? 800;
    const move = index > 0 ? shotInMove(shot) : void 0;
    const during = shotHoldMove(shot);
    for (const cmd of shot.run ?? []) board.runCommand(cmd);
    const elements = board.elements().map((e) => ({ ...e }));
    if (shot.behaviors?.length) applyBehaviors(board, shot.behaviors, holdMs, holdMs, behaviorBase(board, shot.behaviors));
    const end = during ? moveView(during, to, to, 1, stage) : to;
    const entry = {
      shot,
      index,
      startMs,
      moveMs,
      cameraMs,
      transitionMs,
      holdMs,
      from,
      to,
      ...move ? { move } : {},
      ...during ? { during } : {},
      end: stripBlur(end),
      elements
    };
    view = entry.end;
    startMs += moveMs + holdMs;
    return entry;
  });
}
function stripBlur(view) {
  const { blur: _blur, blurAngle: _angle, ...still } = view;
  return still;
}
var CAMERA_STEP_MS = 600 / CAMERA_STEPS;

// src/integrations/templates.ts
function templateSummaryOf(template) {
  const filled = instantiateTemplate(template);
  const durationMs = filled.ok ? Math.round(sceneTimeline(filled.scene).durationMs) : void 0;
  return {
    id: template.id,
    name: template.name,
    description: template.description,
    ...template.tags?.length && { tags: template.tags },
    shots: template.scene.shots.length,
    ...durationMs !== void 0 && { durationMs }
  };
}
function templateDescriptionOf(template) {
  return { ...templateSummaryOf(template), slots: describeTemplateSlots(template) };
}
var round2 = (n) => Math.round(n * 100) / 100 + 0;
function framingOf(view, stage) {
  return { x: round2(-view.scrollX), y: round2(-view.scrollY), width: round2(stage.width / view.zoom), height: round2(boardHeight(stage) / view.zoom) };
}
var values = (v) => v;
function sequenceOf(scene, offered) {
  const notes = [];
  const stage = sceneStage(scene);
  const track = cameraTrack(scene);
  const shots = scene.shots.map((shot, s) => {
    const at = `Shot ${s + 1}`;
    const entry = track[s];
    const lens = shot.camera;
    const move = (spec, field) => {
      if (spec === void 0) return void 0;
      const id = typeof spec === "string" ? spec : spec.move;
      if (offered(id)) return spec;
      notes.push(`${at}: its camera move "${id}" (camera.${field}) is left out, as this provider does not offer camera moves.`);
      return void 0;
    };
    const into = move(s > 0 && lens ? lens.in ?? DEFAULT_CAMERA_MOVE : void 0, "in");
    const during = move(lens?.during, "during");
    if (entry.to.tilt || entry.to.turn || entry.to.roll) notes.push(`${at}: its camera angle (tilt, turn or roll) is left out; the sequence frames it flat.`);
    if (shot.run?.length) notes.push(`${at}: its ${shot.run.length} element command${shot.run.length === 1 ? "" : "s"} (run) are left out; a sequence has only layers.`);
    if (shot.behaviors?.length) notes.push(`${at}: its behaviors are left out.`);
    const layers = [];
    (shot.layers ?? []).forEach((layer, i) => {
      const name = layer.id ? `layer "${layer.id}"` : `layer ${i + 1}`;
      if (layer.source !== void 0) return notes.push(`${at}: ${name} is a custom shader (source), which a sequence cannot carry; it is left out.`);
      if (layer.effect !== void 0 && !offered(layer.effect)) return notes.push(`${at}: ${name}'s effect "${layer.effect}" is not offered by this provider; it is left out.`);
      const { ids: ids2, padding, source: _source, values: given, ...rest } = layer;
      let rect = layer.rect;
      if (ids2?.length) {
        const placed = entry.elements.filter((e) => ids2.includes(e.id)).map(boundsOf);
        if (!placed.length) return notes.push(`${at}: ${name} is placed by elements ${ids2.join(", ")}, which are not on the board; it is left out.`);
        const pad = padding ?? 0;
        const x = Math.min(...placed.map((b) => b.x)) - pad;
        const y = Math.min(...placed.map((b) => b.y)) - pad;
        rect = { x, y, width: Math.max(...placed.map((b) => b.x + b.width)) + pad - x, height: Math.max(...placed.map((b) => b.y + b.height)) + pad - y };
        notes.push(`${at}: ${name} is placed by elements; the sequence places it at their box when the shot starts, and it does not follow them.`);
      }
      layers.push({ ...rest, ...given && { values: values(given) }, ...rect && { rect } });
    });
    let transition;
    const t = shot.transition;
    if (t && s > 0) {
      if (offered(t.effect)) transition = { ...t, ...t.values && { values: values(t.values) } };
      else notes.push(`${at}: its transition "${t.effect}" is not offered by this provider; it is left out.`);
    }
    const camera = { framing: framingOf(entry.to, stage), ...into !== void 0 && { in: into }, ...during !== void 0 && { during } };
    return {
      hold: entry.holdMs,
      ...shot.title !== void 0 && { title: shot.title },
      ...shot.caption !== void 0 && { caption: shot.caption },
      camera,
      layers,
      ...transition && { transition }
    };
  });
  if (scene.rig) notes.push("The scene's rig is left out.");
  return { sequence: { name: scene.name, ...scene.title !== void 0 && { title: scene.title }, stage: { width: stage.width, height: stage.height }, shots }, notes };
}

// src/integrations/effects.ts
var FLAIR_PROVIDER_ID = "flair";
var TITLE_CATEGORIES = /* @__PURE__ */ new Set(["text", "broadcast"]);
var TRANSITION_DRIVEN = /* @__PURE__ */ new Set(["uAnimate", "uProgress"]);
function wantsText(wants) {
  if (wants === "mask") return "a shape whose transparency the effect uses (an icon, a logo, a word)";
  if (wants === "text") return "rendered words on transparency";
  return "a picture";
}
function planOf(meta) {
  const move = meta.kind === "camera" ? getCameraMove(meta.id) : void 0;
  if (move) return { meta, uses: ["camera"], inputs: [], controls: cameraMoveControls(move), transition: false };
  const retime = meta.kind === "timing" ? getTimingEffect(meta.id) : void 0;
  if (retime) return { meta, uses: ["timing"], inputs: [], controls: timingControls(retime), transition: false };
  const treatment = meta.kind === "text-treatment" ? getTextTreatment(meta.id) : void 0;
  if (treatment) return { meta, uses: ["text-treatment"], inputs: [], controls: textTreatmentControls(treatment), transition: false };
  const transition = meta.video === "transition";
  const uses = /* @__PURE__ */ new Set();
  const images = meta.inputs.images;
  const firstPicture = images.find((i) => i.wants === "picture");
  if (transition) uses.add("transition");
  else if (meta.video === "filter" || meta.video === "stills" || meta.video === "interactive") uses.add("filter");
  if (meta.video === "interactive" || meta.inputs.interactions.length || meta.category === "audio") uses.add("interactive");
  if (TITLE_CATEGORIES.has(meta.category) || images.some((i) => i.wants === "text")) uses.add("title");
  if (meta.transparent || meta.kind === "vector") uses.add("overlay");
  if (!uses.size || !uses.has("filter") && !uses.has("transition") && !uses.has("title") && meta.kind === "shader" && !meta.transparent) uses.add("generator");
  const inputs = images.map((slot) => {
    if (transition && slot.name === "uFrom") return { uniform: slot.name, name: "from", kind: "image", required: true, description: "The picture the transition starts from." };
    if (transition && slot.name === "uTo") return { uniform: slot.name, name: "to", kind: "image", required: true, description: "The picture the transition ends on." };
    if (uses.has("filter") && slot === firstPicture) return { uniform: slot.name, name: "source", kind: "image", required: true, description: `The picture the effect changes (${slot.label}).` };
    return {
      uniform: slot.name,
      name: slot.name,
      kind: "image",
      required: false,
      description: `${slot.label}: ${wantsText(slot.wants)}. Without it the effect shows its own sample.`
    };
  });
  return withControls({ meta, uses: [...uses], inputs, controls: [], transition }, meta.controls);
}
function withControls(plan, controls) {
  const bound = new Set(plan.inputs.map((i) => i.uniform));
  return { ...plan, controls: controls.filter((c) => !bound.has(c.name) && c.type !== "sampler2D" && !(plan.transition && TRANSITION_DRIVEN.has(c.name))) };
}
var ENDLESS_PLAY_MS = 4e3;
function playOf(meta) {
  if (meta.duration !== void 0 && meta.duration > 0) return meta.duration;
  return meta.kind === "shader" && meta.animated ? ENDLESS_PLAY_MS : void 0;
}
function paintOf(plan) {
  const hint = plan.meta.paint;
  if (!hint) return void 0;
  const controls = new Map(plan.controls.map((c) => [c.name, c]));
  const named = [...hint.colors ?? [], ...Object.keys(hint.values ?? {})];
  if (!named.every((name) => controls.has(name)) || hint.map === "path" && !plan.controls.some((c) => c.type === "path")) return void 0;
  return {
    map: hint.map,
    colors: [...hint.colors ?? []],
    values: Object.fromEntries(Object.entries(hint.values ?? {}).map(([name, value]) => [name, contractValue(controls.get(name), value)])),
    live: hint.live ?? false,
    ...hint.map === "stroke" && { repeat: hint.repeat ?? "mirror" },
    ...hint.size !== void 0 && { size: hint.size }
  };
}
function uiOf(plan) {
  const { ui, uiBindings } = plan.meta;
  if (!ui || !uiBindings) return {};
  const controls = new Set(plan.controls.map((c) => c.name));
  const named = [...Object.values(uiBindings.props), ...Object.values(uiBindings.colors)];
  return named.every((name) => controls.has(name)) ? { ui, uiBindings } : {};
}
function summaryOf(plan) {
  const { meta } = plan;
  const paint = paintOf(plan);
  const duration = playOf(meta);
  const move = meta.kind === "camera" ? getCameraMove(meta.id) : void 0;
  const background = plan.controls.find((c) => c.name === BACKGROUND_OPACITY_CONTROL && c.type === "float");
  return {
    id: meta.id,
    name: meta.name,
    kind: meta.kind,
    category: meta.category,
    uses: plan.uses,
    description: meta.description,
    tags: meta.tags,
    transparent: meta.kind === "vector" || Boolean(meta.transparent),
    loop: meta.kind === "vector" ? !meta.trigger : meta.kind !== "timing" && meta.loop !== void 0,
    ...duration !== void 0 && { duration },
    ...background && { backgroundOpacity: background.name },
    // Effects that draw along a path given at run time say so, for search.
    ...plan.controls.some((c) => c.type === "path") && { accepts: ["path"] },
    ...move && { camera: { role: move.motion.role, durationMs: move.motion.duration, ...move.motion.cut !== void 0 && { cut: move.motion.cut } } },
    ...paint && { paint },
    ...uiOf(plan)
  };
}
function primitiveSummary(p) {
  return {
    id: p.id,
    name: p.name,
    kind: "motion",
    category: p.kind,
    uses: ["motion"],
    description: p.description,
    tags: ["motion", p.kind],
    transparent: false,
    loop: false,
    duration: p.ms
  };
}
var round3 = (n) => Math.round(n * 1e3) / 1e3;
function hex(value) {
  if (!Array.isArray(value)) return value;
  const alpha = value.length === 4 && value[3] < 1 ? Math.round(Math.min(1, Math.max(0, value[3])) * 255).toString(16).padStart(2, "0") : "";
  return rgbToHex(value) + alpha;
}
function contractValue(control, value) {
  return control.color ? hex(value) : value;
}
function controlSchemaOf(plan) {
  const schema = controlsSchema(plan.controls, { title: `${plan.meta.name} controls`, description: plan.meta.description, currentColor: plan.meta.kind === "vector" });
  const treatment = plan.meta.kind === "text-treatment";
  for (const control of plan.controls) {
    if (!control.color) continue;
    const prop = schema.properties[control.name];
    schema.properties[control.name] = treatment ? { type: "string", title: prop.title, description: `${control.label}: a colour, "#rrggbb" (default ${hex(control.default)}).`, pattern: "^#[0-9A-Fa-f]{6}$", default: hex(control.default) } : { ...prop, default: hex(control.default) };
  }
  return schema;
}
function flairValues(controls, values2) {
  const out = {};
  for (const control of controls) {
    const value = values2[control.name];
    if (value === void 0) continue;
    if (control.color && typeof value === "string" && value.trim().toLowerCase() === "currentcolor") {
      out[control.name] = value;
      continue;
    }
    const checked = checkControlValue(control, value);
    out[control.name] = checked.ok ? checked.value : value;
  }
  return out;
}
function primitiveParamSchema(param2) {
  const unit = param2.unit ? ` in ${param2.unit}` : "";
  const about = param2.description ? ` ${param2.description.replace(/\.?$/, ".")}` : "";
  const def = JSON.stringify(param2.default);
  switch (param2.type) {
    case "float":
    case "int": {
      const range2 = param2.min !== void 0 && param2.max !== void 0 ? ` From ${round3(param2.min)} to ${round3(param2.max)}.` : "";
      return {
        type: param2.type === "int" ? "integer" : "number",
        title: param2.label,
        description: `${param2.label}${unit}.${about}${range2} Default ${def}.`,
        ...param2.min !== void 0 && { minimum: param2.min },
        ...param2.max !== void 0 && { maximum: param2.max },
        default: param2.default
      };
    }
    case "bool":
      return { type: "boolean", title: param2.label, description: `${param2.label}: on or off.${about} Default ${def}.`, default: param2.default };
    case "color":
      return { type: "string", title: param2.label, description: `${param2.label}: a colour, "#rrggbb".${about} Default ${def}.`, pattern: "^#[0-9A-Fa-f]{6}$", default: param2.default };
    case "enum":
      return { enum: [...param2.options ?? []], title: param2.label, description: `${param2.label}: one of ${(param2.options ?? []).join(", ")}.${about} Default ${def}.`, default: param2.default };
    default:
      return { type: "string", title: param2.label, description: `${param2.label}: text.${about} Default ${def}.`, default: param2.default };
  }
}
function describePrimitive(p) {
  const controls = {
    $schema: JSON_SCHEMA_DIALECT,
    title: `${p.name} parameters`,
    description: p.description,
    type: "object",
    properties: Object.fromEntries(p.params.map((param2) => [param2.name, primitiveParamSchema(param2)])),
    additionalProperties: false
  };
  return {
    ...primitiveSummary(p),
    controls,
    defaults: Object.fromEntries(p.params.map((param2) => [param2.name, param2.default])),
    presets: [],
    inputs: []
  };
}
function describePlan(plan, presets) {
  const controls = new Map(plan.controls.map((c) => [c.name, c]));
  return {
    ...summaryOf(plan),
    controls: controlSchemaOf(plan),
    defaults: Object.fromEntries(plan.controls.map((c) => [c.name, contractValue(c, c.default)])),
    presets: presets.map(
      (preset) => ({
        name: preset.name,
        values: Object.fromEntries(
          Object.entries(preset.values).filter(([name]) => controls.has(name)).map(([name, value]) => [name, contractValue(controls.get(name), value)])
        )
      })
    ),
    inputs: plan.inputs.map(({ uniform: _, ...spec }) => spec)
  };
}
function passInput(source) {
  if (isEffectPixels(source)) {
    if (source.float) return { width: source.width, height: source.height, data: source.float };
    if (typeof ImageData !== "undefined") return new ImageData(source.data, source.width, source.height);
    return source;
  }
  return source;
}
var floatSupport;
function canRenderFloat() {
  if (floatSupport !== void 0) return floatSupport;
  try {
    const canvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1) : typeof document !== "undefined" ? document.createElement("canvas") : void 0;
    const gl = canvas?.getContext("webgl2");
    floatSupport = Boolean(gl?.getExtension("EXT_color_buffer_float"));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    floatSupport = false;
  }
  return floatSupport;
}
function decodedFloat(data) {
  const out = new Float32Array(data.length);
  for (let i = 0; i < data.length; i += 4) {
    out[i] = srgbToLinear(data[i] / 255);
    out[i + 1] = srgbToLinear(data[i + 1] / 255);
    out[i + 2] = srgbToLinear(data[i + 2] / 255);
    out[i + 3] = data[i + 3] / 255;
  }
  return out;
}
var NOT_DRAWN = /^(defs|clipPath|mask|linearGradient|radialGradient|pattern|filter|symbol|marker|style|title|desc|metadata)$/;
function targetIds(svg, nodeIds) {
  if (nodeIds) return [...nodeIds];
  const ids2 = [];
  const covered = [];
  for (const [, closing, name, attrs, selfClosing] of svg.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<(\/?)([A-Za-z][\w:.-]*)([^>]*?)(\/?)>/g)) {
    if (closing) {
      covered.pop();
      continue;
    }
    const inside = covered.at(-1) ?? false;
    const id = /\sid\s*=\s*["']([^"']+)["']/.exec(` ${attrs}`)?.[1];
    const root = name === "svg" && covered.length === 0;
    if (id && !root && !inside && !NOT_DRAWN.test(name)) ids2.push(id);
    if (!selfClosing) covered.push(inside || NOT_DRAWN.test(name) || Boolean(id) && !root);
  }
  return ids2;
}
var pageRasterizer = async (motion, timeMs, { width, height }) => {
  const view = svgView(motion);
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = `position:fixed;left:-100000px;top:0;width:${width}px;height:${height}px;pointer-events:none;`;
  host.appendChild(view.element);
  document.body.appendChild(host);
  try {
    view.draw(timeMs);
    const canvas = await view.capture({ width, height });
    const context = canvas?.getContext("2d");
    if (!context) throw new EffectUnsupportedError("This browser could not draw the vector effect on a canvas.");
    return { width, height, data: context.getImageData(0, 0, width, height).data };
  } finally {
    host.remove();
  }
};
function rendererSize(id, options, call = "createRenderer") {
  const width = Math.round(options?.width);
  const height = Math.round(options?.height);
  if (!(width >= 1 && height >= 1)) {
    throw new EffectUnsupportedError(`${call} needs a width and height of at least 1 pixel; got ${options?.width} \xD7 ${options?.height}.`, id);
  }
  const depth = options.depth ?? 8;
  if (depth !== 8 && depth !== 16 && depth !== 32) throw new EffectUnsupportedError(`depth is 8, 16 or 32 bits a channel; got ${JSON.stringify(options.depth)}.`, id);
  return { width, height, depth };
}
function checkRenderRequest(plan, id, request) {
  if (!request || typeof request.time !== "number" || !Number.isFinite(request.time)) {
    throw new EffectUnsupportedError(`render needs { time } in ms, a finite number; got ${JSON.stringify(request?.time)}.`, id);
  }
  const given = request.inputs ?? {};
  const names = new Set(plan.inputs.map((i) => i.name));
  for (const name of Object.keys(given)) {
    if (!names.has(name)) {
      throw new EffectUnsupportedError(
        `"${id}" has no input "${name}"; ${plan.inputs.length ? `its inputs are ${plan.inputs.map((i) => `"${i.name}"`).join(", ")}` : "it takes none"}.`,
        id
      );
    }
  }
  for (const input of plan.inputs) {
    if (input.required && !given[input.name]) throw new EffectUnsupportedError(`"${id}" needs the input "${input.name}": ${input.description}`, id);
  }
}
var FORMATS2 = { 8: "rgba8", 16: "rgba16f", 32: "rgba32f" };
function shaderPipeline(source, name, width, height, depth) {
  const make = (format) => new ShaderPipeline({ passes: [{ source, name }], width, height, alpha: true, format });
  try {
    return { pipeline: make(FORMATS2[depth]), depth };
  } catch (e) {
    if (depth === 8 || !/float/i.test(e instanceof Error ? e.message : "")) throw e;
    return { pipeline: make("rgba8"), depth: 8 };
  }
}
async function drawShaderFrame(pipeline, plan, request, values2, frame2) {
  const given = request.inputs ?? {};
  const traced = pathTrail(plan.controls, values2, frame2.height, request.time / 1e3);
  const flair = { ...traced?.values ?? values2 };
  for (const input of plan.inputs) {
    const source = given[input.name];
    pipeline.setInput(0, input.uniform, source ? passInput(source) : null);
    if (source) flair[input.uniform] = "";
  }
  if (plan.transition) {
    flair.uAnimate = false;
    flair.uProgress = Math.min(1, Math.max(0, request.progress ?? request.time / frame2.duration));
  }
  if (request.mask) {
    const untouched = given.source ?? given.from;
    pipeline.setMask({ picture: passInput(request.mask), ...untouched ? { under: passInput(untouched) } : {} });
  } else pipeline.setMask(null);
  pipeline.setValues(0, flair);
  await pipeline.ready().catch(() => void 0);
  if (frame2.disposed()) throw new EffectDisposedError(plan.meta.id);
  pipeline.render(request.time / 1e3, traced ? { trail: traced.trail } : {});
  const data = pipeline.readImageData().data;
  return { width: frame2.width, height: frame2.height, data, ...frame2.depth > 8 ? { float: pipeline.readFloatPixels() } : {} };
}
function finishVectorFrame(pixels, id, request, frame2) {
  if (request.mask) {
    if (!isEffectPixels(request.mask) || request.mask.width !== frame2.width || request.mask.height !== frame2.height) {
      throw new EffectUnsupportedError(`A vector effect's mask is EffectPixels the renderer's size (${frame2.width} \xD7 ${frame2.height}).`, id);
    }
    applyEffectMask(pixels, request.mask);
  }
  return frame2.depth > 8 ? { ...pixels, float: decodedFloat(pixels.data) } : pixels;
}
var BaseRenderer = class {
  constructor(plan, description, width, height) {
    this.plan = plan;
    this.description = description;
    this.width = width;
    this.height = height;
  }
  plan;
  description;
  width;
  height;
  disposed = false;
  get effectId() {
    return this.plan.meta.id;
  }
  async render(request) {
    if (this.disposed) throw new EffectDisposedError(this.effectId);
    checkRenderRequest(this.plan, this.effectId, request);
    const values2 = resolveEffectValues(this.description, request.values);
    return this.draw(request, flairValues(this.plan.controls, values2));
  }
  dispose() {
    this.disposed = true;
  }
};
var ShaderRenderer = class extends BaseRenderer {
  depth;
  pipeline;
  constructor(plan, description, effect, width, height, depth) {
    super(plan, description, width, height);
    try {
      const made = shaderPipeline(effect.source, effect.id, width, height, depth);
      this.pipeline = made.pipeline;
      this.depth = made.depth;
    } catch (e) {
      throw new EffectUnsupportedError(`"${effect.id}" cannot render here: ${e instanceof Error ? e.message : String(e)}`, effect.id);
    }
  }
  draw(request, values2) {
    const { width, height, depth } = this;
    return drawShaderFrame(this.pipeline, this.plan, request, values2, { width, height, depth, duration: this.plan.meta.duration ?? ENDLESS_PLAY_MS, disposed: () => this.disposed });
  }
  dispose() {
    if (!this.disposed) this.pipeline.dispose();
    super.dispose();
  }
};
var VectorRenderer = class extends BaseRenderer {
  constructor(plan, description, effect, width, height, rasterize, depth) {
    super(plan, description, width, height);
    this.effect = effect;
    this.rasterize = rasterize;
    this.depth = depth;
  }
  effect;
  rasterize;
  depth;
  async draw(request, values2) {
    const motion = renderVectorEffect(this.effect, values2);
    const pixels = await this.rasterize(motion, request.time, { width: this.width, height: this.height });
    if (this.disposed) throw new EffectDisposedError(this.effectId);
    return finishVectorFrame(pixels, this.effectId, request, this);
  }
};
function flairEffects(options = {}) {
  const kinds = new Set(options.kinds ?? ["shader", "vector", "motion", "camera", "timing", "text-treatment"]);
  const plans = new Map(EFFECT_META.filter((m) => kinds.has(m.kind)).map((m) => [m.id, planOf(m)]));
  const primitives = kinds.has("motion") ? PRIMITIVES : [];
  const summaries = [...[...plans.values()].map(summaryOf), ...primitives.map((p) => primitiveSummary(p))];
  const descriptions = /* @__PURE__ */ new Map();
  const inWorker = typeof document === "undefined";
  const rasterize = options.rasterizeSvg ?? (inWorker ? void 0 : pageRasterizer);
  const capabilities = {
    supportsWorker: inWorker,
    supportsFloat: kinds.has("shader") && canRenderFloat(),
    supportsMask: true,
    supportsHostImages: true,
    supportsVector: kinds.has("vector") || kinds.has("motion"),
    supportsAuthoring: kinds.has("shader") || kinds.has("vector"),
    supportsCamera: kinds.has("camera"),
    supportsTiming: kinds.has("timing"),
    supportsTextTreatments: kinds.has("text-treatment"),
    ...kinds.has("text-treatment") && { defaultTextTreatment: DEFAULT_TEXT_TREATMENT },
    supportsTemplates: true,
    // Effects that make good paint say how (`paint`); the rest are not meant as paint.
    paintHints: true,
    // Effects that work as UI components say how (`ui`); the rest are not meant as UI.
    uiHints: true
  };
  let templates;
  function loadTemplates() {
    templates ??= import("./templates-DNCEAI3L.js").then(({ SCENE_TEMPLATES }) => ({
      byId: new Map(SCENE_TEMPLATES.map((t) => [t.id, t])),
      summaries: SCENE_TEMPLATES.map(templateSummaryOf)
    }));
    return templates;
  }
  async function template(id) {
    const found = (await loadTemplates()).byId.get(id);
    if (!found) throw new UnknownTemplateError(String(id), "Flair");
    return found;
  }
  const offered = (id) => plans.has(id);
  const unknown = (id) => new UnknownEffectError(String(id), "Flair");
  async function catalogEffect(id) {
    const plan = plans.get(id);
    if (!plan) throw unknown(id);
    const effect = await loadEffect(id);
    return { plan, effect, description: await describe(id) };
  }
  async function describeCatalog(plan) {
    return describePlan(plan, (await loadEffect(plan.meta.id)).presets ?? []);
  }
  const cameraDescriptions = /* @__PURE__ */ new Map();
  function cameraMove(id, u) {
    const plan = plans.get(id);
    const move = plan && getCameraMove(id);
    if (!plan || !move) {
      if (!plan && !(kinds.has("motion") && getPrimitive(id))) throw unknown(id);
      throw new EffectUnsupportedError(`"${id}" is not a camera move, so it has no camera view; list the camera moves with list({ kind: "camera" }).`, id);
    }
    if (u !== void 0 && !(u >= 0 && u <= 1)) throw new EffectUnsupportedError(`u is how far through the move, 0 to 1; got ${u}.`, id);
    let description = cameraDescriptions.get(id);
    if (!description) cameraDescriptions.set(id, description = describePlan(plan, move.presets ?? []));
    return { plan, move, description };
  }
  function cameraView(id, ctx, values2) {
    const { plan, move, description } = cameraMove(id, ctx?.u);
    for (const [name, view] of [["from", ctx.from], ["to", ctx.to]]) {
      if (!isCameraView(view)) throw new EffectUnsupportedError(`ctx.${name} is not a camera view: it needs a zoom above 0 and finite scrollX and scrollY.`, id);
    }
    const stage = ctx.stage;
    if (!(stage?.width > 0 && stage?.height > 0)) throw new EffectUnsupportedError(`ctx.stage needs a width and height above 0 (the stage in pixels).`, id);
    const resolved = flairValues(plan.controls, resolveEffectValues(description, values2));
    const ms = Number.isFinite(ctx.ms) && ctx.ms >= 0 ? ctx.ms : move.motion.duration;
    return { ...move.motion.view({ from: ctx.from, to: ctx.to, u: ctx.u, ms, stage: { width: stage.width, height: stage.height } }, resolved) };
  }
  const timingDescriptions = /* @__PURE__ */ new Map();
  function timingEffect(id) {
    const plan = plans.get(id);
    const retime = plan && getTimingEffect(id);
    if (!plan || !retime) {
      if (!plan && !(kinds.has("motion") && getPrimitive(id))) throw unknown(id);
      throw new EffectUnsupportedError(`"${id}" is not a timing effect, so it retimes no footage; list the timing effects with list({ kind: "timing" }).`, id);
    }
    let description = timingDescriptions.get(id);
    if (!description) timingDescriptions.set(id, description = describePlan(plan, retime.presets ?? []));
    return { plan, retime, description };
  }
  function footageMs(id, footage) {
    if (typeof footage !== "number" || !Number.isFinite(footage) || footage <= 0) throw new EffectUnsupportedError(`The footage's length is a number of ms above 0; got ${String(footage)}.`, id);
    return footage;
  }
  function timingLength(id, footage, values2) {
    const { plan, retime, description } = timingEffect(id);
    const resolved = flairValues(plan.controls, resolveEffectValues(description, values2));
    return Math.max(0, retime.motion.length(footageMs(id, footage), resolved));
  }
  function timingSample2(id, request, values2) {
    const { plan, retime, description } = timingEffect(id);
    const resolved = flairValues(plan.controls, resolveEffectValues(description, values2));
    const footage = footageMs(id, request?.footage);
    if (typeof request.time !== "number" || !Number.isFinite(request.time)) throw new EffectUnsupportedError(`request.time is ms into the retimed clip, a finite number; got ${String(request.time)}.`, id);
    if (request.fps !== void 0 && !(typeof request.fps === "number" && request.fps > 0 && request.fps <= 240)) {
      throw new EffectUnsupportedError(`request.fps is the footage's frames per second, above 0 and at most 240; got ${String(request.fps)}.`, id);
    }
    const sample = timingSample(retime, { time: request.time, footage, ...request.fps !== void 0 && { fps: request.fps } }, resolved);
    return { frames: sample.frames.slice(0, MAX_TIMING_FRAMES).map((f) => ({ time: f.time, weight: f.weight })), blend: sample.blend };
  }
  const treatmentDescriptions = /* @__PURE__ */ new Map();
  function textTreatmentPlan2(id, request, values2) {
    const plan = plans.get(id);
    const treatment = plan && getTextTreatment(id);
    if (!plan || !treatment) {
      if (!plan && !(kinds.has("motion") && getPrimitive(id))) throw unknown(id);
      throw new EffectUnsupportedError(`"${id}" is not a text treatment, so it draws nothing over text; list the text treatments with list({ kind: "text-treatment" }).`, id);
    }
    if (!request || typeof request !== "object") throw new EffectUnsupportedError("A text treatment request is { stage, time, target, reduceMotion? }.", id);
    if (request.reduceMotion !== void 0 && typeof request.reduceMotion !== "boolean") throw new EffectUnsupportedError("reduceMotion is true or false.", id);
    let description = treatmentDescriptions.get(id);
    if (!description) treatmentDescriptions.set(id, description = describePlan(plan, treatment.presets ?? []));
    const resolved = flairValues(plan.controls, resolveEffectValues(description, values2));
    try {
      return textTreatmentPlan(treatment, { stage: request.stage, time: request.time, target: request.target, values: resolved, reduceMotion: request.reduceMotion ?? false });
    } catch (err) {
      throw new EffectUnsupportedError(err instanceof Error ? err.message : String(err), id);
    }
  }
  function describe(id) {
    let found = descriptions.get(id);
    if (!found) {
      const primitive = kinds.has("motion") ? getPrimitive(id) : void 0;
      const plan = plans.get(id);
      if (primitive) found = Promise.resolve(describePrimitive(primitive));
      else if (plan) found = describeCatalog(plan);
      else return Promise.reject(unknown(id));
      descriptions.set(id, found);
    }
    return found;
  }
  return {
    id: FLAIR_PROVIDER_ID,
    name: "Flair",
    ...{ version: "0.145.0" },
    capabilities,
    list(searchOptions) {
      return searchEffectSummaries(summaries, "", searchOptions);
    },
    search(query, searchOptions) {
      return searchEffectSummaries(summaries, query ?? "", searchOptions);
    },
    describe,
    async createRenderer(id, rendererOptions) {
      if (kinds.has("motion") && getPrimitive(id)) {
        throw new EffectUnsupportedError(`"${id}" is motion for vector art, not a picture: use applyVectorEffect to apply it to an SVG.`, id);
      }
      const { width, height, depth } = rendererSize(id, rendererOptions);
      const { plan, effect, description } = await catalogEffect(id);
      if (effect.kind === "shader") return new ShaderRenderer(plan, description, effect, width, height, depth);
      if (effect.kind === "camera") throw new EffectUnsupportedError(`"${id}" is a camera move, which moves a scene's camera rather than drawing a picture: use cameraView (or sampleCameraMove) for where it puts the camera.`, id);
      if (effect.kind === "timing") throw new EffectUnsupportedError(`"${id}" is a timing effect, which retimes footage rather than drawing a picture: use timingSample for the footage frames each moment shows (and timingLength for how long the retime lasts).`, id);
      if (effect.kind === "text-treatment") throw new EffectUnsupportedError(`"${id}" is a text treatment, which draws over a host's text rather than a picture: use textTreatmentPlan for the layers each stage draws over the text's line rectangles.`, id);
      if (!rasterize) {
        throw new EffectUnsupportedError(
          `"${id}" is a vector effect, and a Worker has no DOM to draw SVG in: render it on the page, pass rasterizeSvg to flairEffects, or use applyVectorEffect for the animated SVG.`,
          id
        );
      }
      return new VectorRenderer(plan, description, effect, width, height, rasterize, depth);
    },
    cameraView,
    timingLength,
    timingSample: timingSample2,
    textTreatmentPlan: textTreatmentPlan2,
    async listTemplates(searchOptions) {
      return searchTemplateSummaries((await loadTemplates()).summaries, searchOptions);
    },
    async describeTemplate(id) {
      return templateDescriptionOf(await template(id));
    },
    async instantiateTemplate(id, values2, templateOptions) {
      const filled = instantiateTemplate(await template(id), values2 ?? {}, templateOptions ?? {});
      if (!filled.ok) return { ok: false, errors: filled.errors };
      const { sequence, notes } = sequenceOf(filled.scene, offered);
      const issues = filled.issues.map((issue) => `${issue.shot ? `Shot ${issue.shot}` : "The scene"}: ${issue.message}`);
      return { ok: true, sequence, openSlots: filled.openSlots, notes: [...notes, ...issues] };
    },
    async sampleCameraMove(id, request) {
      const { move } = cameraMove(id);
      if (!(Number.isFinite(request?.ms) && request.ms >= 0)) throw new EffectUnsupportedError(`ms is the move's length in ms, 0 or more; got ${request?.ms}.`, id);
      if (!(request.fps > 0)) throw new EffectUnsupportedError(`fps is keys per second, above 0; got ${request.fps}.`, id);
      cameraView(id, { from: request.from, to: request.to, u: 0, ms: request.ms, stage: request.stage }, request.values);
      return sampleCameraViews((u) => cameraView(id, { from: request.from, to: request.to, u, ms: request.ms, stage: request.stage }, request.values), {
        ms: request.ms,
        fps: request.fps,
        ...move.motion.cut !== void 0 && { cut: move.motion.cut }
      });
    },
    async openAuthoring(source) {
      const { openFlairAuthoring } = await import("./authoring-OARVQ5AK.js");
      return openFlairAuthoring(source, { plans, isPrimitive: (id) => kinds.has("motion") && getPrimitive(id) !== void 0, rasterize });
    },
    async applyVectorEffect(id, target, values2) {
      const primitive = kinds.has("motion") ? getPrimitive(id) : void 0;
      if (primitive) {
        const description2 = await describe(id);
        const params = resolveEffectValues(description2, values2);
        const svg = typeof target === "string" ? target : target?.svg;
        if (typeof svg !== "string" || !/<svg[\s>]/.test(svg)) throw new EffectUnsupportedError(`"${id}" needs an SVG to animate: pass its markup, or { svg, nodeIds }.`, id);
        const ids2 = targetIds(svg, typeof target === "string" ? void 0 : target.nodeIds);
        if (!ids2.length) throw new EffectUnsupportedError(`"${id}" animates elements by id, and the SVG has no element with an id: give the ones to animate ids, or pass nodeIds.`, id);
        let motion2 = { svg };
        const problems = [];
        for (const elementId of ids2) {
          const result = applyPrimitive(motion2, { primitive: id, target: elementId, params });
          if (result.ok) motion2 = result.motion;
          else problems.push(`${elementId}: ${result.message}`);
        }
        if (problems.length === ids2.length) throw new EffectUnsupportedError(`"${id}" could not be applied. ${problems.join(" ")}`, id);
        return { svg: motion2.svg, animate: motion2.animate ?? [], duration: Math.max(1, Math.round(svgDuration(motion2))), loop: false };
      }
      const plan = plans.get(id);
      if (!plan) throw unknown(id);
      if (plan.meta.kind !== "vector") {
        throw new EffectUnsupportedError(`"${id}" is a shader, drawn as pixels: use createRenderer. Vector effects and motion primitives give SVG.`, id);
      }
      const { effect, description } = await catalogEffect(id);
      const resolved = resolveEffectValues(description, values2);
      const vector = effect;
      const motion = renderVectorEffect(vector, flairValues(plan.controls, resolved));
      return {
        svg: motion.svg,
        animate: motion.animate ?? [],
        duration: Math.max(1, Math.round(svgDuration(motion) + (vector.hold ?? 600))),
        loop: !vector.trigger,
        hold: vector.hold ?? 600
      };
    }
  };
}

export {
  PRIMITIVES,
  getPrimitive,
  listPrimitives,
  primitiveTags,
  applyPrimitive,
  removePrimitive,
  interpolateOklab,
  PassCompileError,
  controlSchema,
  controlsSchema,
  montageValues,
  FLAIR_PROVIDER_ID,
  withControls,
  ENDLESS_PLAY_MS,
  contractValue,
  flairValues,
  describePlan,
  rendererSize,
  checkRenderRequest,
  shaderPipeline,
  drawShaderFrame,
  finishVectorFrame,
  flairEffects
};
//# sourceMappingURL=chunk-B6TAILA5.js.map