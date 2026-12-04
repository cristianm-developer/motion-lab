import {
  applyTextureSettings
} from "./chunk-N655O43C.js";
import {
  SVG_PICTURE,
  changeLength,
  svgFrame,
  svgOpeningTag
} from "./chunk-K7ZUCJ7V.js";
import {
  bindPathTexture,
  controlValue
} from "./chunk-ZIHP7NDO.js";

// src/shader/audio.ts
var SPECTRUM_BINS = 64;
var AUDIO_BANDS = { bass: [20, 250], mid: [250, 2e3], treble: [2e3, 16e3] };
var clamp01 = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x;
var AudioAnalysis = class {
  sampleRate;
  fftSize;
  minDb;
  maxDb;
  attack;
  release;
  beatThreshold;
  beatGap;
  /** Each spectrum bin's range of FFT bins, [from, to), fractional. */
  ranges;
  bands;
  raw = new Float32Array(SPECTRUM_BINS);
  smoothed = new Float32Array(SPECTRUM_BINS);
  values = [0, 0, 0, 0];
  last;
  bassAverage = 0;
  armed = true;
  lastBeat;
  normalised = new Float32Array(0);
  constructor(options = {}) {
    this.sampleRate = options.sampleRate ?? 48e3;
    this.fftSize = options.fftSize ?? 2048;
    this.minDb = options.minDecibels ?? -100;
    this.maxDb = options.maxDecibels ?? -30;
    this.attack = options.attack ?? 0.03;
    this.release = options.release ?? 0.25;
    this.beatThreshold = options.beatThreshold ?? 0.12;
    this.beatGap = options.beatGap ?? 0.22;
    const binHz = this.sampleRate / this.fftSize;
    const minHz = options.minHz ?? 30;
    const maxHz = Math.min(options.maxHz ?? 16e3, this.sampleRate / 2);
    this.ranges = Array.from({ length: SPECTRUM_BINS }, (_, i) => {
      const f0 = minHz * (maxHz / minHz) ** (i / SPECTRUM_BINS);
      const f1 = minHz * (maxHz / minHz) ** ((i + 1) / SPECTRUM_BINS);
      return [f0 / binHz, f1 / binHz];
    });
    this.bands = [AUDIO_BANDS.bass, AUDIO_BANDS.mid, AUDIO_BANDS.treble].map(([a, b]) => [a / binHz, Math.min(b, this.sampleRate / 2) / binHz]);
  }
  /** Forgets everything heard: the next update starts afresh. */
  reset() {
    this.smoothed.fill(0);
    this.values = [0, 0, 0, 0];
    this.last = void 0;
    this.bassAverage = 0;
    this.armed = true;
    this.lastBeat = void 0;
  }
  /**
   * Takes one reading at `time` seconds: `frequency` is `fftSize / 2`
   * values, bytes 0–255 (`getByteFrequencyData`) or decibels
   * (`getFloatFrequencyData`). `waveform` (time-domain samples, -1–1, or
   * bytes centred on 128) gives the level its RMS; without it the level
   * comes from the spectrum.
   */
  update(frequency, time, waveform) {
    const n = frequency.length;
    if (this.normalised.length !== n) this.normalised = new Float32Array(n);
    const v = this.normalised;
    if (frequency instanceof Uint8Array) for (let i = 0; i < n; i++) v[i] = frequency[i] / 255;
    else {
      const range = this.maxDb - this.minDb;
      for (let i = 0; i < n; i++) {
        const db = frequency[i];
        v[i] = Number.isFinite(db) ? clamp01((db - this.minDb) / range) : 0;
      }
    }
    for (let b = 0; b < SPECTRUM_BINS; b++) {
      const [k0, k1] = this.ranges[b];
      const from = Math.ceil(k0);
      const to = Math.min(n - 1, Math.floor(k1));
      let value = 0;
      if (to >= from) for (let k = from; k <= to; k++) value = Math.max(value, v[k]);
      else {
        const k = Math.min(n - 1.001, (k0 + k1) / 2);
        const i = Math.floor(k);
        value = v[i] + (v[Math.min(n - 1, i + 1)] - v[i]) * (k - i);
      }
      this.raw[b] = value;
    }
    const band = ([k0, k1]) => {
      const from = Math.max(0, Math.ceil(k0));
      const to = Math.min(n - 1, Math.floor(k1));
      let sum = 0;
      for (let k = from; k <= to; k++) sum += v[k];
      return to >= from ? sum / (to - from + 1) : 0;
    };
    const bass = band(this.bands[0]);
    const mid = band(this.bands[1]);
    const treble = band(this.bands[2]);
    let level;
    if (waveform && waveform.length) {
      let sum = 0;
      const bytes = waveform instanceof Uint8Array;
      for (let i = 0; i < waveform.length; i++) {
        const s = bytes ? (waveform[i] - 128) / 128 : waveform[i];
        sum += s * s;
      }
      level = rmsLevel(Math.sqrt(sum / waveform.length));
    } else {
      let sum = 0;
      for (let b = 0; b < SPECTRUM_BINS; b++) sum += this.raw[b] * this.raw[b];
      level = Math.sqrt(sum / SPECTRUM_BINS);
    }
    const dt = this.last === void 0 ? Infinity : Math.max(0, time - this.last);
    const rise = 1 - Math.exp(-dt / this.attack);
    const fall = 1 - Math.exp(-dt / this.release);
    const ease = (from, to) => from + (to - from) * (to > from ? rise : fall);
    for (let b = 0; b < SPECTRUM_BINS; b++) this.smoothed[b] = ease(this.smoothed[b], this.raw[b]);
    const [l, bs, m, t] = this.values;
    this.values = [ease(l, level), ease(bs, bass), ease(m, mid), ease(t, treble)];
    const onset = bass - this.bassAverage;
    const threshold = this.beatThreshold + 0.15 * this.bassAverage;
    if (this.last !== void 0 && this.armed && onset > threshold && bass > 0.2 && (this.lastBeat === void 0 || time - this.lastBeat >= this.beatGap)) {
      this.lastBeat = time;
      this.armed = false;
    } else if (onset < threshold * 0.5) this.armed = true;
    this.bassAverage = this.last === void 0 ? bass : this.bassAverage + (bass - this.bassAverage) * (1 - Math.exp(-dt / 0.6));
    this.last = time;
  }
  /** The uniforms after the latest update, with `iBeat` measured to `time` (default the latest update's). */
  frame(time = this.last ?? 0) {
    return {
      audio: [...this.values],
      spectrum: Float32Array.from(this.smoothed),
      beat: this.lastBeat === void 0 ? -1 : Math.max(0, time - this.lastBeat)
    };
  }
};
function rmsLevel(rms) {
  return rms > 0 ? clamp01(1 + 20 * Math.log10(rms) / 60) : 0;
}
var shared;
function sharedAudioContext() {
  if (!shared || shared.state === "closed") {
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Context) throw new Error("This browser has no Web Audio (AudioContext), so effects cannot hear audio.");
    shared = new Context();
    const ctx = shared;
    const resume = () => {
      if (ctx.state === "running") return;
      void ctx.resume().catch(() => void 0);
    };
    if (typeof window !== "undefined") {
      for (const type of ["pointerdown", "keydown", "touchend"]) window.addEventListener(type, resume, { capture: true, passive: true });
      ctx.addEventListener?.("statechange", () => {
        if (ctx.state !== "running") return;
        for (const type of ["pointerdown", "keydown", "touchend"]) window.removeEventListener(type, resume, { capture: true });
      });
    }
  }
  return shared;
}
var elementSources = /* @__PURE__ */ new WeakMap();
var LiveAudio = class {
  context;
  analyser;
  analysis;
  input;
  ownsInput;
  freq;
  wave;
  constructor(source, options = {}) {
    const isNode = typeof AudioNode !== "undefined" && source instanceof AudioNode;
    const context = isNode ? source.context : sharedAudioContext();
    this.context = context;
    if (isNode) {
      this.input = source;
      this.ownsInput = false;
    } else if (typeof MediaStream !== "undefined" && source instanceof MediaStream) {
      this.input = context.createMediaStreamSource(source);
      this.ownsInput = true;
    } else {
      const element = source;
      let node = elementSources.get(element);
      if (!node) {
        node = context.createMediaElementSource(element);
        node.connect(context.destination);
        elementSources.set(element, node);
      }
      this.input = node;
      this.ownsInput = false;
    }
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = options.fftSize ?? 2048;
    this.analyser.smoothingTimeConstant = 0;
    this.analyser.minDecibels = options.minDecibels ?? -100;
    this.analyser.maxDecibels = options.maxDecibels ?? -30;
    this.input.connect(this.analyser);
    this.analysis = new AudioAnalysis({ ...options, sampleRate: context.sampleRate, fftSize: this.analyser.fftSize });
    this.freq = new Float32Array(this.analyser.frequencyBinCount);
    this.wave = new Float32Array(this.analyser.fftSize);
    if ("resume" in context && context.state === "suspended") void context.resume().catch(() => void 0);
  }
  /** Reads the analyser now and returns the uniforms, `time` in seconds (a steady clock, such as `performance.now() / 1000`). */
  read(time) {
    this.analyser.getFloatFrequencyData(this.freq);
    this.analyser.getFloatTimeDomainData(this.wave);
    this.analysis.update(this.freq, time, this.wave);
    return this.analysis.frame(time);
  }
  /** Stops listening. A media element goes on playing to the speakers. */
  dispose() {
    try {
      this.input.disconnect(this.analyser);
    } catch {
    }
    if (this.ownsInput) this.input.disconnect();
  }
};

// src/shader/pointer.ts
var MAX_CLICKS = 8;
var MAX_TRAIL = 32;
var TRAIL_SECONDS = 1 / 30;
var HOVER_SECONDS = 0.25;
var smooth = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
function clicksUniform(clicks, time) {
  return latest(clicks, time, MAX_CLICKS);
}
function trailUniform(trail, time) {
  return latest(trail, time, MAX_TRAIL);
}
function latest(events, time, max) {
  const out = new Float32Array(max * 4);
  let i = 0;
  for (let k = events.length - 1; k >= 0 && i < max; k--) {
    const c = events[k];
    if (c.time > time) continue;
    out.set([c.x, c.y, c.time, 1], i * 4);
    i++;
  }
  return out;
}
var PointerTracker = class {
  x = 0;
  y = 0;
  over = false;
  hoverFrom = 0;
  changedAt = -Infinity;
  pressedAt = null;
  releasedAt = null;
  clicks = [];
  trail = [];
  /**
   * The pointer moved to (x, y), in pixels from the bottom left. With a
   * `time`, the move joins the trail: a new point at most every
   * {@link TRAIL_SECONDS}, the newest point following the pointer between.
   */
  move(x, y, time) {
    this.x = x;
    this.y = y;
    if (time === void 0) return;
    const last = this.trail[this.trail.length - 1];
    if (last && time >= last.time && time - last.time < TRAIL_SECONDS) {
      last.x = x;
      last.y = y;
      return;
    }
    this.trail.push({ x, y, time });
    if (this.trail.length > MAX_TRAIL) this.trail.shift();
  }
  /** The pointer came over the canvas (`true`) or left it. */
  hover(over, time) {
    if (over === this.over) return;
    this.hoverFrom = this.hovered(time);
    this.changedAt = time;
    this.over = over;
  }
  /** A press at (x, y): counts as a click. */
  down(x, y, time) {
    this.move(x, y);
    this.pressedAt = time;
    this.clicks.push({ x, y, time });
    if (this.clicks.length > MAX_CLICKS) this.clicks.shift();
  }
  up(time) {
    if (this.pressedAt !== null) this.releasedAt = time;
    this.pressedAt = null;
  }
  /** Forgets clicks, presses and the trail (when time jumps back, say). */
  clear() {
    this.clicks = [];
    this.trail = [];
    this.pressedAt = null;
    this.releasedAt = null;
  }
  /** How hovered the canvas is at `time`, 0–1, eased. */
  hovered(time) {
    const t = smooth((time - this.changedAt) / HOVER_SECONDS);
    return this.hoverFrom + ((this.over ? 1 : 0) - this.hoverFrom) * t;
  }
  /**
   * `iPointer` at `time`: x, y, how hovered (0–1), and the press: seconds
   * held while pressed, minus the seconds since it was let go after, 0
   * before the first press.
   */
  pointer(time) {
    let press = 0;
    if (this.pressedAt !== null) press = Math.max(0, time - this.pressedAt);
    else if (this.releasedAt !== null) press = -Math.max(1e-3, time - this.releasedAt);
    return [this.x, this.y, this.hovered(time), press];
  }
  /** `iClicks` at `time` (see {@link clicksUniform}). */
  clicksAt(time) {
    return clicksUniform(this.clicks, time);
  }
  /** `iTrail` at `time` (see {@link trailUniform}). */
  trailAt(time) {
    return trailUniform(this.trail, time);
  }
};

// src/shader/program.ts
var BUILTIN_UNIFORMS = [
  { name: "iResolution", type: "vec3", doc: "viewport size in pixels (z = 1)" },
  { name: "iTime", type: "float", doc: "seconds since the shader started" },
  { name: "iTimeDelta", type: "float", doc: "seconds since the previous frame" },
  { name: "iFrame", type: "int", doc: "frame number" },
  {
    name: "iMouse",
    type: "vec4",
    doc: "xy = pointer while pressed (pixels), zw = press position (negative once released)"
  },
  {
    name: "iPointer",
    type: "vec4",
    doc: "xy = pointer while over the canvas (pixels), z = how hovered (0\u20131, eased), w = seconds held while pressed, minus seconds since release after (0 before any press)"
  },
  {
    name: "iClicks",
    type: "vec4",
    size: MAX_CLICKS,
    doc: "the latest clicks, newest first: xy = where (pixels), z = when (iTime seconds), w = 1 for a click, 0 for an empty slot"
  },
  {
    name: "iTrail",
    type: "vec4",
    size: MAX_TRAIL,
    doc: "where the pointer has just been over the canvas, newest first (about 30 points a second, so a second of path): xy = where (pixels), z = when (iTime seconds), w = 1 for a point, 0 for an empty slot"
  },
  {
    name: "iAudio",
    type: "vec4",
    doc: "the sound (see setAudioSource): x = level (loudness 0\u20131), y = bass, z = mid, w = treble (0\u20131, smoothed); all zero with no audio"
  },
  {
    name: "iSpectrum",
    type: "vec4",
    size: SPECTRUM_BINS / 4,
    doc: "64 log-spaced frequency bins (about 30 Hz to 16 kHz), 0\u20131, four to a vec4, low to high: bin i is iSpectrum[i / 4][i % 4]"
  },
  {
    name: "iBeat",
    type: "float",
    doc: "seconds since the last beat (an onset on the bass), -1 before the first; 0 like every audio uniform when there is no audio at all"
  },
  {
    name: "iScroll",
    type: "vec4",
    doc: "scrolling: x = the canvas's progress through the viewport (0 as its top enters at the bottom, 1 as its bottom leaves at the top), y = page scroll (0\u20131), z = velocity (viewport heights per second, + down, smoothed), w = 1 while scrolling, easing to 0; all zero where nothing scrolls"
  }
];
var PRELUDE = `#version 300 es
precision highp float;
precision highp int;
uniform vec3 iResolution;
uniform float iTime;
uniform float iTimeDelta;
uniform int iFrame;
uniform vec4 iMouse;
uniform vec4 iPointer;
uniform vec4 iClicks[${MAX_CLICKS}];
uniform vec4 iTrail[${MAX_TRAIL}];
uniform vec4 iAudio;
uniform vec4 iSpectrum[${SPECTRUM_BINS / 4}];
uniform float iBeat;
uniform vec4 iScroll;
out vec4 flair_FragColor;
`;
var EPILOGUE = `
void main() {
  vec4 flair_color = vec4(0.0, 0.0, 0.0, 1.0);
  mainImage(flair_color, gl_FragCoord.xy);
  flair_FragColor = vec4(flair_color.rgb, clamp(flair_color.a, 0.0, 1.0));
}
`;
var VERTEX_SOURCE = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;
var ShaderCompileError = class extends Error {
  errors;
  constructor(errors) {
    super(formatCompileError(errors));
    this.name = "ShaderCompileError";
    this.errors = errors;
  }
};
function formatCompileError(errors) {
  const first = errors[0];
  return `The shader does not compile${first?.line ? ` (line ${first.line})` : ""}: ${first?.message ?? "unknown error"}`;
}
function wrapSource(source) {
  return `${PRELUDE}#line 1
${source.replace(/^\s*#version[^\n]*/m, "")}
${EPILOGUE}`;
}
function parseCompileLog(log, lineCount) {
  const errors = [];
  for (const raw of log.split("\n")) {
    const text = raw.trim();
    if (!text) continue;
    const m = /^(?:ERROR|WARNING):\s*\d+:(\d+):\s*(.*)$/.exec(text);
    if (m) {
      const line = Number(m[1]);
      errors.push({ line: line >= 1 && line <= lineCount ? line : 0, message: m[2].trim() });
    } else if (!/^\W*$/.test(text)) {
      errors.push({ line: 0, message: text.replace(/^ERROR:\s*/, "") });
    }
  }
  if (!errors.length) errors.push({ line: 0, message: "The shader did not compile." });
  const seen = /* @__PURE__ */ new Set();
  return errors.filter((e) => {
    const key = `${e.line}:${e.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
var vertexCache = /* @__PURE__ */ new WeakMap();
function vertexShader(gl) {
  let vs = vertexCache.get(gl);
  if (!vs) {
    vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, VERTEX_SOURCE);
    gl.compileShader(vs);
    vertexCache.set(gl, vs);
  }
  return vs;
}
function linkUtilityProgram(gl, fragment) {
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!fs) throw new Error("WebGL could not create a shader (the context may be lost).");
  gl.shaderSource(fs, fragment);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(fs);
    gl.deleteShader(fs);
    throw new Error(`Flair's own shader did not compile: ${log}`);
  }
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader(gl));
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Flair's own shader did not link: ${gl.getProgramInfoLog(program)}`);
  return program;
}
function resetGlCaches() {
  vertexCache = /* @__PURE__ */ new WeakMap();
}
function compileShader(gl, source, controls) {
  const lineCount = source.split("\n").length;
  if (gl.isContextLost()) {
    return {
      ok: false,
      errors: [
        {
          line: 0,
          message: "The graphics context was lost; reload the page if the preview does not come back."
        }
      ]
    };
  }
  if (!/\bmainImage\s*\(/.test(source)) {
    return {
      ok: false,
      errors: [
        { line: 0, message: "Define void mainImage(out vec4 fragColor, in vec2 fragCoord)." }
      ]
    };
  }
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!fs) {
    return {
      ok: false,
      errors: [{ line: 0, message: "WebGL could not create a shader (the context may be lost)." }]
    };
  }
  gl.shaderSource(fs, wrapSource(source));
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    const errors = parseCompileLog(gl.getShaderInfoLog(fs) ?? "", lineCount);
    gl.deleteShader(fs);
    return { ok: false, errors };
  }
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader(gl));
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const errors = parseCompileLog(gl.getProgramInfoLog(program) ?? "", lineCount);
    gl.deleteProgram(program);
    return { ok: false, errors };
  }
  const builtins = {};
  for (const u of BUILTIN_UNIFORMS) builtins[u.name] = gl.getUniformLocation(program, u.name);
  const uniforms = new Map(
    controls.map((c) => [c.name, gl.getUniformLocation(program, c.name)])
  );
  return { ok: true, shader: { program, builtins, uniforms } };
}
var NO_CLICKS = new Float32Array(MAX_CLICKS * 4);
var NO_TRAIL = new Float32Array(MAX_TRAIL * 4);
var NO_SPECTRUM = new Float32Array(SPECTRUM_BINS);
function drawFrame(gl, shader, controls, values, state, textures) {
  gl.viewport(0, 0, state.width, state.height);
  gl.useProgram(shader.program);
  const b = shader.builtins;
  if (b.iResolution) gl.uniform3f(b.iResolution, state.width, state.height, 1);
  if (b.iTime) gl.uniform1f(b.iTime, state.time);
  if (b.iTimeDelta) gl.uniform1f(b.iTimeDelta, state.delta);
  if (b.iFrame) gl.uniform1i(b.iFrame, state.frame);
  if (b.iMouse) gl.uniform4f(b.iMouse, ...state.mouse);
  if (b.iPointer) gl.uniform4f(b.iPointer, ...state.pointer ?? [0, 0, 0, 0]);
  if (b.iClicks) gl.uniform4fv(b.iClicks, state.clicks ?? NO_CLICKS);
  if (b.iTrail) gl.uniform4fv(b.iTrail, state.trail ?? NO_TRAIL);
  if (b.iAudio) gl.uniform4f(b.iAudio, ...state.audio ?? [0, 0, 0, 0]);
  if (b.iSpectrum) gl.uniform4fv(b.iSpectrum, state.spectrum ?? NO_SPECTRUM);
  if (b.iBeat) gl.uniform1f(b.iBeat, state.beat ?? 0);
  if (b.iScroll) gl.uniform4f(b.iScroll, ...state.scroll ?? [0, 0, 0, 0]);
  let unit = 0;
  for (const control of controls) {
    const loc = shader.uniforms.get(control.name);
    if (!loc) continue;
    const v = controlValue(control, values);
    switch (control.type) {
      case "float":
        gl.uniform1f(loc, v);
        break;
      case "int":
        gl.uniform1i(loc, Math.round(v));
        break;
      case "bool":
        gl.uniform1i(loc, v ? 1 : 0);
        break;
      case "vec2":
        gl.uniform2fv(loc, v);
        break;
      case "vec3":
        gl.uniform3fv(loc, v);
        break;
      case "vec4":
        gl.uniform4fv(loc, v);
        break;
      case "sampler2D": {
        gl.activeTexture(gl.TEXTURE0 + unit);
        const live = textures?.liveTexture?.(control.name);
        const texture = (live === void 0 ? textures?.texture(v) : live) ?? null;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        if (texture && control.texture) applyTextureSettings(gl, control.texture);
        gl.uniform1i(loc, unit++);
        break;
      }
      case "path": {
        gl.activeTexture(gl.TEXTURE0 + unit);
        bindPathTexture(gl, v, control.path?.fit ?? "contain", control.path?.margin ?? 0.1);
        gl.uniform1i(loc, unit++);
        break;
      }
    }
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function premultiplyOutput(gl, on = true) {
  if (!on) {
    gl.disable(gl.BLEND);
    return;
  }
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ZERO, gl.ONE, gl.ZERO);
}
function createContext(canvas, preserveDrawingBuffer = false, alpha = false, premultiplied = false) {
  return canvas.getContext("webgl2", {
    alpha,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: alpha && premultiplied,
    preserveDrawingBuffer,
    powerPreference: "high-performance"
  });
}

// src/time/clock.ts
var pageHidden = () => typeof document !== "undefined" && document.hidden;
var realClock = {
  live: true,
  now: () => typeof performance !== "undefined" ? performance.now() : Date.now(),
  frame: () => new Promise(
    (resolve) => typeof requestAnimationFrame === "function" && !pageHidden() ? requestAnimationFrame(() => resolve()) : setTimeout(resolve, 16)
  ),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms))
};

// src/vector/svg.ts
var SVG_NS = "http://www.w3.org/2000/svg";
function parseSvg(markup) {
  let source = markup.trim();
  const open = svgOpeningTag(source);
  if (!/\sxmlns\s*=/i.test(open)) source = source.replace(/^<svg/i, `<svg xmlns="${SVG_NS}"`);
  if (/xlink:/.test(source) && !/\sxmlns:xlink\s*=/i.test(open))
    source = source.replace(/^<svg/i, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  const doc = new DOMParser().parseFromString(source, "image/svg+xml");
  const svg = doc.documentElement;
  if (svg.namespaceURI !== SVG_NS || svg.localName !== "svg" || doc.querySelector("parsererror"))
    return void 0;
  for (const bad of svg.querySelectorAll("script, foreignObject")) bad.remove();
  for (const el of [svg, ...svg.querySelectorAll("*")]) {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const link = name === "href" || name === "xlink:href" || name === "src";
      if (name.startsWith("on") || link && !/^(#|data:image\/)/i.test(attr.value.trim()))
        el.removeAttribute(attr.name);
    }
  }
  return document.importNode(svg, true);
}
var views = 0;
var URL_REF = /url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g;
function scopeIds(svg, suffix) {
  const all = [svg, ...svg.querySelectorAll("*")];
  const referred = /* @__PURE__ */ new Set();
  for (const el of all) {
    const texts = [...el.attributes].map((a) => [a.name.toLowerCase(), a.value]);
    if (el.localName === "style") texts.push(["", el.textContent ?? ""]);
    for (const [name, value] of texts) {
      if ((name === "href" || name === "xlink:href") && value.startsWith("#")) referred.add(value.slice(1));
      for (const m of value.matchAll(URL_REF)) referred.add(m[2]);
    }
  }
  const ids = /* @__PURE__ */ new Map();
  for (const el of all) {
    if (!el.id || !referred.has(el.id) || ids.has(el.id)) continue;
    ids.set(el.id, `${el.id}-${suffix}`);
    el.setAttribute("data-flair-id", el.id);
    el.id = `${el.id}-${suffix}`;
  }
  if (ids.size)
    for (const el of [svg, ...svg.querySelectorAll("*")]) {
      for (const attr of [...el.attributes]) {
        const scoped = scopedRefs(attr.value, ids, attr.name);
        if (scoped !== attr.value) attr.value = scoped;
      }
      if (el.localName === "style" && el.textContent) el.textContent = scopedRefs(el.textContent, ids);
    }
  return ids;
}
function scopedRefs(value, ids, attr = "") {
  const name = attr.toLowerCase();
  if (name === "href" || name === "xlink:href") {
    const to = value.startsWith("#") ? ids.get(value.slice(1)) : void 0;
    return to ? `#${to}` : value;
  }
  if (!value.includes("url(")) return value;
  return value.replace(URL_REF, (whole, quote, id) => {
    const to = ids.get(id);
    return to ? `url(${quote}#${to}${quote})` : whole;
  });
}
var VIEW_MARGIN = 0.12;
function viewBox(view, whole, byId) {
  if (view === null) return whole;
  if (typeof view !== "string") return view;
  const el = byId.get(view);
  let box;
  try {
    box = el?.getBBox?.();
  } catch {
  }
  if (!box || !(box.width > 0 || box.height > 0)) return whole;
  try {
    const svg = el.ownerSVGElement;
    const m = svg?.getScreenCTM()?.inverse().multiply(el.getScreenCTM());
    if (m) {
      const corners = [
        [box.x, box.y],
        [box.x + box.width, box.y],
        [box.x, box.y + box.height],
        [box.x + box.width, box.y + box.height]
      ].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
      const xs = corners.map((p) => p.x);
      const ys = corners.map((p) => p.y);
      box = new DOMRect(
        Math.min(...xs),
        Math.min(...ys),
        Math.max(...xs) - Math.min(...xs),
        Math.max(...ys) - Math.min(...ys)
      );
    }
  } catch {
  }
  const aspect = whole[2] / whole[3];
  let w = box.width * (1 + 2 * VIEW_MARGIN);
  let h = box.height * (1 + 2 * VIEW_MARGIN);
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  return [box.x + box.width / 2 - w / 2, box.y + box.height / 2 - h / 2, w, h];
}
function keepSize(svg, whole, nonscaling) {
  if (!nonscaling.length) return;
  const width = Number((svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/)[2]);
  const zoom = width > 0 ? width / whole[2] : 1;
  const transform = Math.abs(zoom - 1) < 1e-4 ? "" : `scale(${+zoom.toFixed(4)})`;
  for (const el of nonscaling)
    if ((el.getAttribute("transform") ?? "") !== transform)
      if (transform) el.setAttribute("transform", transform);
      else el.removeAttribute("transform");
}
function apply(svg, whole, byId, motion, timeMs, steps, ids = /* @__PURE__ */ new Map()) {
  for (const [id, frame] of svgFrame(motion.animate ?? [], steps, timeMs)) {
    if (id === SVG_PICTURE && frame.view) {
      const a = viewBox(frame.view.from, whole, byId);
      const b = viewBox(frame.view.to, whole, byId);
      const u = frame.view.u;
      svg.setAttribute("viewBox", a.map((n, i) => +(n + (b[i] - n) * u).toFixed(2)).join(" "));
      continue;
    }
    const el = byId.get(id);
    if (!el) continue;
    for (const [name, value] of Object.entries(frame.attrs)) el.setAttribute(name, scopedRefs(value, ids, name));
    if (frame.draw !== void 0) {
      el.setAttribute("pathLength", "1");
      el.setAttribute("stroke-dasharray", "1 1");
      el.setAttribute("stroke-dashoffset", String(1 - frame.draw));
    }
    if (frame.text !== void 0) el.textContent = frame.text;
    if (frame.solo !== void 0) {
      const children = Array.from(el.children);
      children.forEach((child, idx) => {
        if (child instanceof SVGElement || child instanceof HTMLElement) {
          if (idx === frame.solo) {
            child.removeAttribute("display");
          } else {
            child.setAttribute("display", "none");
          }
        }
      });
    }
    if (frame.along) {
      const path = byId.get(frame.along.path);
      try {
        const length = path?.getTotalLength?.();
        if (path && length !== void 0) {
          const p = path.getPointAtLength(frame.along.at * length);
          let turn = "";
          if (frame.along.orient && length > 0) {
            const d = Math.min(0.5, length / 1e3);
            const a = path.getPointAtLength(Math.max(0, frame.along.at * length - d));
            const b = path.getPointAtLength(Math.min(length, frame.along.at * length + d));
            turn = ` rotate(${+(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI).toFixed(2)})`;
          }
          el.setAttribute("transform", `translate(${+p.x.toFixed(2)} ${+p.y.toFixed(2)})${turn}`);
        }
      } catch {
      }
    }
  }
}
var VAR = /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g;
function resolveVariables(live, copy) {
  const originals = [live, ...live.querySelectorAll("*")];
  const copies = [copy, ...copy.querySelectorAll("*")];
  copies.forEach((el, i) => {
    let style;
    for (const attr of [...el.attributes]) {
      if (!attr.value.includes("var(")) continue;
      style ??= getComputedStyle(originals[i] ?? live);
      el.setAttribute(
        attr.name,
        attr.value.replace(
          VAR,
          (_, name, fallback) => style.getPropertyValue(name).trim() || fallback?.trim() || ""
        )
      );
    }
  });
}
async function rasterize(layers, pixels) {
  const canvas = document.createElement("canvas");
  canvas.width = pixels.width;
  canvas.height = pixels.height;
  const defs = layers[0]?.querySelector("defs");
  for (const [i, svg] of layers.entries()) {
    const copy = svg.cloneNode(true);
    resolveVariables(svg, copy);
    if (i > 0 && defs) copy.prepend(defs.cloneNode(true));
    copy.setAttribute("xmlns", SVG_NS);
    copy.setAttribute("width", String(pixels.width));
    copy.setAttribute("height", String(pixels.height));
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" })
    );
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      canvas.getContext("2d").drawImage(image, 0, 0, pixels.width, pixels.height);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return canvas;
}
function fixedLayer(svg) {
  const fixed = [...svg.querySelectorAll("[data-fixed]")].filter(
    (el) => !el.parentElement?.closest("[data-fixed]")
  );
  if (!fixed.length) return void 0;
  const layer = svg.cloneNode(false);
  layer.removeAttribute("id");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;overflow:visible";
  for (const el of fixed) layer.appendChild(el);
  return layer;
}
function svgView(motion, options = {}) {
  const element = document.createElement("div");
  element.style.width = "100%";
  element.style.height = "100%";
  const { onPick } = options;
  if (onPick)
    element.addEventListener("click", (event) => {
      for (let el = event.target; el && el !== element; el = el.parentElement)
        if (el.id && el.localName !== "svg") return onPick(el.getAttribute("data-flair-id") ?? el.id);
    });
  let svg = null;
  let fixed;
  let nonscaling = [];
  let whole = [0, 0, 100, 100];
  const byId = /* @__PURE__ */ new Map();
  let ids = /* @__PURE__ */ new Map();
  const suffix = `f${++views}`;
  return {
    element,
    draw(timeMs, steps = []) {
      if (svg === null) {
        svg = parseSvg(motion.svg);
        if (svg) {
          ids = scopeIds(svg, suffix);
          svg.setAttribute("width", "100%");
          svg.setAttribute("height", "100%");
          element.appendChild(svg);
          fixed = fixedLayer(svg);
          if (fixed) {
            element.style.position = "relative";
            element.appendChild(fixed);
          }
          for (const layer of [svg, fixed])
            for (const el of layer?.querySelectorAll("[id]") ?? [])
              byId.set(el.getAttribute("data-flair-id") ?? el.id, el);
          nonscaling = [...svg.querySelectorAll("[data-nonscaling]")];
          const box = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
          if (box.length === 4 && box.every(Number.isFinite)) whole = box;
        }
      }
      if (svg) {
        apply(svg, whole, byId, motion, timeMs, steps, ids);
        keepSize(svg, whole, nonscaling);
      }
    },
    capture: async (pixels) => svg ? rasterize(fixed ? [svg, fixed] : [svg], pixels) : void 0
  };
}
function svgDuration(motion, steps = []) {
  let end = 0;
  for (const a of motion.animate ?? []) {
    const step = a.step ?? 0;
    const start = step <= 0 ? 0 : steps[step - 1];
    if (start === void 0) continue;
    end = Math.max(end, start + (a.delay ?? 0) + changeLength(a));
  }
  return Math.max(1, end);
}
var SCROLL_RANGE = [0.1, 0.6];
var SvgPlayer = class {
  constructor(container, motion, options = {}) {
    this.container = container;
    this.clock = options.clock ?? realClock;
    this.motion = motion;
    this.trigger = options.trigger;
    this.onTrigger = options.onTrigger;
    this.steps = this.trigger ? [] : options.steps ?? [];
    this.loop = this.trigger ? false : options.loop ?? true;
    this.speed = options.speed ?? 1;
    this.hideWhenPaused = Boolean(options.hideWhenPaused);
    this.scrollRange = options.scrollRange ?? SCROLL_RANGE;
    this.length = options.duration ?? svgDuration(motion, this.steps) + (options.hold ?? 600);
    this.view = svgView(motion, options);
    container.appendChild(this.view.element);
    this.view.draw(0, this.steps);
    const needsObserver = (options.pauseWhenHidden || options.playOnEnter) && typeof IntersectionObserver !== "undefined";
    if (needsObserver) {
      this.intersectionObserver = new IntersectionObserver(([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (options.playOnEnter && !this.hasEnteredViewport) {
            this.hasEnteredViewport = true;
            if (options.autoplay ?? true) {
              this.play();
            }
          } else if (this.wasPlayingBeforeHidden) {
            this.wasPlayingBeforeHidden = false;
            this.play();
          }
        } else {
          if (this.playing && options.pauseWhenHidden) {
            this.wasPlayingBeforeHidden = true;
            this.pause();
          }
        }
      });
      this.intersectionObserver.observe(this.view.element);
    }
    if (this.trigger === "scroll") {
      this.length = options.duration ?? svgDuration(motion);
      this.triggerTarget = options.triggerTarget ?? container;
      this.followingScroll = true;
      this.listen(true);
      this.followScroll();
      return;
    }
    if (this.trigger) {
      this.length = this.trigger === "click" ? Infinity : options.duration ?? svgDuration(motion);
      this.triggerTarget = options.triggerTarget ?? container;
      this.listen(true);
      return;
    }
    const shouldAutoplay = (options.autoplay ?? true) && !(options.playOnEnter && needsObserver);
    if (shouldAutoplay) {
      this.play();
    } else if (this.hideWhenPaused) {
      this.view.element.style.visibility = "hidden";
    }
  }
  container;
  view;
  clock;
  steps;
  loop;
  length;
  motion;
  trigger;
  triggerTarget;
  onTrigger;
  /** With a hover or press trigger: 1 playing to the end, -1 back to the start. */
  direction = 1;
  /** With a click trigger: when each click came, in ms of playback. */
  clicks = [];
  hideWhenPaused;
  speed;
  time = 0;
  last = 0;
  playing = false;
  disposed = false;
  wasPlayingBeforeHidden = false;
  hasEnteredViewport = false;
  intersectionObserver;
  scrollRange;
  /** A scroll trigger's pending update (one per frame). */
  scrollFrame = 0;
  followingScroll = false;
  /** The loop length in ms. */
  get duration() {
    return this.length;
  }
  /** The time shown, in ms. */
  get currentTime() {
    return this.time;
  }
  get isPlaying() {
    return this.playing;
  }
  play() {
    if (this.playing || this.disposed) return;
    this.playing = true;
    if (this.hideWhenPaused) this.view.element.style.visibility = "visible";
    this.last = this.clock.now();
    void this.run();
  }
  pause() {
    this.playing = false;
    if (this.hideWhenPaused) this.view.element.style.visibility = "hidden";
  }
  /** Stops playback, rewinds to `0 ms`, and hides the view if `hideWhenPaused` is enabled. */
  reset() {
    this.playing = false;
    this.wasPlayingBeforeHidden = false;
    this.seek(0);
    if (this.hideWhenPaused) this.view.element.style.visibility = "hidden";
  }
  /** Shows the picture at `ms` (wrapped into the loop when looping). */
  seek(ms) {
    this.time = this.loop ? (ms % this.length + this.length) % this.length : Math.min(Math.max(ms, 0), this.length);
    this.view.draw(this.time, this.steps);
  }
  /**
   * Shows the picture at `progress` of the way through it, 0–1: how hosts
   * scrub it themselves (a slider, a scroll position of their own). A scroll
   * trigger stops following the page once a host calls this.
   */
  setProgress(progress) {
    if (this.followingScroll) {
      this.followingScroll = false;
      this.listen(false);
    }
    this.playing = false;
    this.seek(Math.min(1, Math.max(0, progress)) * (Number.isFinite(this.length) ? this.length : svgDuration(this.motion, this.steps)));
  }
  /**
   * A scroll trigger's playback position, 0–1, for the trigger target's
   * `progress` through the viewport (see {@link SvgPlayerOptions.scrollRange}).
   */
  scrollPosition(progress) {
    const [from, to] = this.scrollRange;
    return to > from ? Math.min(1, Math.max(0, (progress - from) / (to - from))) : progress >= to ? 1 : 0;
  }
  setSpeed(speed) {
    this.speed = speed;
  }
  /**
   * Plays to the end (`true`) or back to the start (`false`) from wherever it
   * is: what a hover or press trigger does, for hosts that drive it themselves
   * (a hovered card, a focused button).
   */
  setActive(active) {
    this.direction = active ? 1 : -1;
    this.play();
  }
  /**
   * Plays the picture's next step (what a click trigger does): steps 1, 2, …
   * in turn, then step 1 again, so a picture whose last step leads back to
   * how it started toggles; one with no steps plays again from the start.
   */
  advance() {
    const last = Math.max(0, ...(this.motion.animate ?? []).map((a) => a.step ?? 0));
    if (last === 0) {
      this.clicks = [];
      this.time = 0;
    } else {
      this.clicks.push(this.time);
      this.steps = this.clicks.slice(Math.floor((this.clicks.length - 1) / last) * last);
    }
    this.view.draw(this.time, this.steps);
    this.play();
  }
  /**
   * Jumps, without animating, to where the current play comes to rest: the
   * end of the latest step for a click trigger, else the end. What a host
   * shows under reduced motion, or for a state set before anyone looked.
   */
  settle() {
    this.playing = false;
    if (this.trigger === "click") {
      this.time = Math.max(this.time, svgDuration(this.motion, this.steps));
      this.view.draw(this.time, this.steps);
    } else this.seek(this.length);
  }
  dispose() {
    this.disposed = true;
    this.playing = false;
    if (this.trigger && (this.trigger !== "scroll" || this.followingScroll)) this.listen(false);
    if (this.scrollFrame && typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(this.scrollFrame);
    this.intersectionObserver?.disconnect();
    this.view.element.remove();
  }
  onEnter = () => this.setActive(true);
  onLeave = () => this.setActive(false);
  onClick = () => {
    if (this.onTrigger?.() === false) return;
    this.advance();
  };
  /** Seeks to where the trigger target is in the viewport. */
  followScroll = () => {
    this.scrollFrame = 0;
    if (!this.followingScroll || this.disposed) return;
    const rect = this.triggerTarget.getBoundingClientRect();
    const viewport = window.innerHeight || document.documentElement.clientHeight || 1;
    const travel = viewport + rect.height;
    const progress = travel > 0 ? Math.min(1, Math.max(0, (viewport - rect.top) / travel)) : 0;
    this.seek(this.scrollPosition(progress) * this.length);
  };
  /** A scroll or resize: follow it on the next frame (or now, without frames). */
  onScroll = () => {
    if (typeof requestAnimationFrame === "undefined") return this.followScroll();
    if (!this.scrollFrame) this.scrollFrame = requestAnimationFrame(this.followScroll);
  };
  listen(on) {
    const target = this.triggerTarget;
    const method = on ? "addEventListener" : "removeEventListener";
    if (this.trigger === "scroll") {
      window[method]("scroll", this.onScroll, { capture: true, passive: true });
      window[method]("resize", this.onScroll, { passive: true });
    } else if (this.trigger === "hover") {
      target[method]("pointerenter", this.onEnter);
      target[method]("pointerleave", this.onLeave);
    } else if (this.trigger === "press") {
      target[method]("pointerdown", this.onEnter);
      window[method]("pointerup", this.onLeave);
      window[method]("pointercancel", this.onLeave);
    } else target[method]("click", this.onClick);
  }
  async run() {
    while (this.playing && !this.disposed) {
      await this.clock.frame();
      if (!this.playing || this.disposed) return;
      const now = this.clock.now();
      const dt = (now - this.last) * this.speed;
      this.last = now;
      if (this.trigger === "click") {
        const end = svgDuration(this.motion, this.steps);
        this.time = Math.min(this.time + dt, Math.max(end, this.time));
        this.view.draw(this.time, this.steps);
        if (this.time >= end) this.playing = false;
        continue;
      }
      if (this.trigger) {
        const next2 = Math.min(Math.max(this.time + dt * this.direction, 0), this.length);
        this.seek(next2);
        if (next2 === 0 || next2 === this.length) this.playing = false;
        continue;
      }
      const next = this.time + dt;
      if (!this.loop && next >= this.length) {
        this.seek(this.length);
        this.playing = false;
        if (this.hideWhenPaused) this.view.element.style.visibility = "hidden";
        return;
      }
      this.seek(next);
    }
  }
};

// src/scene/layers.ts
var LAYER_ROLES = ["background", "subject", "overlay"];
var SUBJECT_KINDS = ["image", "video", "svg", "text"];
var LAYER_TIMING_FIELDS = ["effect", "preset", "values"];
var DEFAULT_TRANSITION_MS = 800;
var isSlot = (subject) => !!subject && typeof subject === "object" && typeof subject.slot === "string";
var isAsset = (subject) => !!subject && typeof subject === "object" && typeof subject.asset === "string";
var ASSET_REF = /^\S{1,200}$/;
function subjectKind(subject) {
  if (!subject || typeof subject !== "object" || Array.isArray(subject)) return void 0;
  return SUBJECT_KINDS.find((k) => k in subject);
}
function layerRole(layer) {
  return layer.role ?? (layer.rect || layer.ids ? "subject" : "background");
}
function layerKey(layer, shotIndex, layerIndex) {
  return typeof layer.id === "string" && layer.id ? layer.id : `shot${shotIndex + 1}.layer${layerIndex + 1}`;
}

export {
  realClock,
  svgView,
  svgDuration,
  SvgPlayer,
  SPECTRUM_BINS,
  LiveAudio,
  MAX_TRAIL,
  clicksUniform,
  trailUniform,
  PointerTracker,
  ShaderCompileError,
  linkUtilityProgram,
  resetGlCaches,
  compileShader,
  drawFrame,
  premultiplyOutput,
  createContext,
  LAYER_ROLES,
  SUBJECT_KINDS,
  LAYER_TIMING_FIELDS,
  DEFAULT_TRANSITION_MS,
  isSlot,
  isAsset,
  ASSET_REF,
  subjectKind,
  layerRole,
  layerKey
};
//# sourceMappingURL=chunk-G3RBAWRF.js.map