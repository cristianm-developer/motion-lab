import {
  ShaderFrames,
  scenePlan
} from "./chunk-CUCZRZWJ.js";
import {
  SVG_EDGE,
  TextureCache,
  VERTEX_SOURCE,
  compileShader,
  createContext,
  drawFrame,
  resetGlCaches,
  wrapSource
} from "./chunk-HZ4D3LEU.js";
import {
  HOVER_SECONDS,
  MAX_CLICKS,
  MAX_TRAIL,
  TRAIL_SECONDS
} from "./chunk-S7NL67J2.js";
import {
  PAGE_PATH_TEXTURE,
  controlValue,
  imageUrls,
  parseControls,
  pathPageData
} from "./chunk-BONRGKQX.js";

// src/shader/thumbnails.ts
var BUILT_REST = 2;
var ThumbnailPool = class {
  renderWidth;
  renderHeight;
  interval;
  fps;
  stillTime;
  reducedMotion;
  alpha;
  entries = /* @__PURE__ */ new Set();
  byCanvas = /* @__PURE__ */ new WeakMap();
  observer;
  glCanvas = null;
  gl = null;
  textures = null;
  raf = 0;
  last = 0;
  start = null;
  constructor(options = {}) {
    this.renderWidth = options.renderWidth ?? 480;
    this.renderHeight = options.renderHeight ?? 270;
    this.fps = options.fps ?? 30;
    this.interval = 1e3 / this.fps;
    this.stillTime = options.stillTime ?? 2;
    this.alpha = Boolean(options.alpha);
    const mode = options.animateMode ?? (options.hoverOnly ? "hover" : "reduced-motion");
    this.reducedMotion = mode === "hover" ? true : mode === "always" ? false : options.reducedMotion ?? (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  /**
   * Starts drawing `source` into `canvas`, which should be sized with CSS; its
   * drawing buffer follows its CSS size and the device pixel ratio (up to 2).
   * `onStatus` hears whether the source compiled (and `false` without WebGL2).
   */
  register(canvas, source, values, onStatus, options = {}) {
    const observer = this.intersection();
    const entry = {
      canvas,
      ctx: canvas.getContext("2d"),
      source,
      values,
      controls: [],
      shader: null,
      failed: false,
      dirty: true,
      visible: observer === null,
      hovered: false,
      build: options.build && options.build > 0 ? options.build : void 0,
      since: null,
      onStatus
    };
    this.entries.add(entry);
    this.byCanvas.set(canvas, entry);
    observer?.observe(canvas);
    if (!this.context()) onStatus?.(false);
    this.schedule();
    return {
      update: (nextSource, nextValues) => {
        if (nextSource !== entry.source) {
          this.release(entry);
          entry.source = nextSource;
          entry.failed = false;
        }
        entry.values = nextValues;
        entry.dirty = true;
        this.retainTextures();
        this.schedule();
      },
      setHovered: (hovered) => {
        if (hovered && !entry.hovered && this.reducedMotion) entry.since = null;
        entry.hovered = hovered;
        entry.dirty = true;
        this.schedule();
      },
      dispose: () => {
        observer?.unobserve(canvas);
        this.entries.delete(entry);
        this.byCanvas.delete(canvas);
        this.release(entry);
        this.retainTextures();
      }
    };
  }
  /** The number of registered thumbnails. */
  get size() {
    return this.entries.size;
  }
  intersection() {
    if (this.observer !== void 0) return this.observer;
    this.observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      (records) => {
        for (const r of records) {
          const entry = this.byCanvas.get(r.target);
          if (!entry) continue;
          entry.visible = r.isIntersecting;
          if (entry.visible) entry.dirty = true;
          else entry.since = null;
        }
        this.schedule();
      },
      { rootMargin: "100px" }
    );
    return this.observer;
  }
  context() {
    if (this.gl && !this.gl.isContextLost()) return this.gl;
    const canvas = document.createElement("canvas");
    canvas.width = this.renderWidth;
    canvas.height = this.renderHeight;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      for (const entry of this.entries) entry.shader = null;
      this.textures?.dispose();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      resetGlCaches();
      if (this.gl) this.textures = this.textureCache(this.gl);
      for (const entry of this.entries) entry.dirty = true;
      this.schedule();
    });
    resetGlCaches();
    this.glCanvas = canvas;
    this.gl = createContext(canvas, false, this.alpha);
    this.textures = this.gl && this.textureCache(this.gl);
    return this.gl;
  }
  textureCache(gl) {
    return new TextureCache(gl, (url) => {
      for (const entry of this.entries) {
        if (imageUrls(entry.controls, entry.values).includes(url)) entry.dirty = true;
      }
      this.schedule();
    });
  }
  /** Frees the textures no thumbnail shows any more. */
  retainTextures() {
    this.textures?.retain(
      [...this.entries].flatMap((entry) => imageUrls(entry.controls, entry.values))
    );
  }
  release(entry) {
    if (entry.shader) this.gl?.deleteProgram(entry.shader.program);
    entry.shader = null;
  }
  compile(entry, gl) {
    entry.controls = parseControls(entry.source);
    const result = compileShader(gl, entry.source, entry.controls);
    entry.shader = result.ok ? result.shader : null;
    entry.failed = !result.ok;
    entry.onStatus?.(result.ok);
  }
  renderEntry(entry, gl, time) {
    if (!entry.shader && !entry.failed) this.compile(entry, gl);
    if (!entry.shader) return;
    sizeCanvas(entry.canvas);
    const aspect = entry.canvas.width / entry.canvas.height;
    const w = Math.min(this.renderWidth, Math.round(this.renderHeight * aspect));
    const h = Math.min(this.renderHeight, Math.round(w / aspect));
    drawFrame(
      gl,
      entry.shader,
      entry.controls,
      entry.values,
      {
        width: w,
        height: h,
        time,
        delta: this.interval / 1e3,
        frame: Math.floor(time * this.fps),
        mouse: [0, 0, 0, 0],
        // A hovered thumbnail is pointed at in its middle, for effects that answer hovers.
        pointer: [w / 2, h / 2, entry.hovered ? 1 : 0, 0]
      },
      this.textures ?? void 0
    );
    if (this.alpha) {
      entry.ctx.clearRect(0, 0, entry.canvas.width, entry.canvas.height);
    }
    entry.ctx.drawImage(
      this.glCanvas,
      0,
      this.renderHeight - h,
      w,
      h,
      0,
      0,
      entry.canvas.width,
      entry.canvas.height
    );
    entry.dirty = false;
  }
  schedule() {
    if (!this.raf && this.entries.size) this.raf = requestAnimationFrame(this.tick);
  }
  tick = (now) => {
    this.raf = 0;
    const gl = this.context();
    if (!gl) return;
    this.start ??= now;
    const animate = now - this.last >= this.interval;
    const time = (now - this.start) / 1e3;
    let keepGoing = false;
    let compiles = 1;
    for (const entry of this.entries) {
      if (!entry.visible) continue;
      if (!entry.shader && !entry.failed) {
        if (!compiles) {
          keepGoing = true;
          continue;
        }
        compiles--;
      }
      const moving = !this.reducedMotion || entry.hovered;
      if (entry.dirty || moving && animate) {
        this.renderEntry(entry, gl, moving ? this.timeOf(entry, now, time) : entry.build ?? this.stillTime);
      }
      if (moving && entry.shader) keepGoing = true;
    }
    if (animate) this.last = now;
    if (keepGoing) this.schedule();
  };
  /** The `iTime` to draw an entry at: the pool's clock, or for one that builds up its own, replaying. */
  timeOf(entry, now, time) {
    if (entry.build === void 0) return time;
    entry.since ??= now;
    return (now - entry.since) / 1e3 % (entry.build + BUILT_REST);
  }
};
function sizeCanvas(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}
var shared = null;
function sharedThumbnailPool() {
  shared ??= new ThumbnailPool();
  return shared;
}
function registerThumbnail(canvas, source, values, onStatus, options) {
  return sharedThumbnailPool().register(canvas, source, values, onStatus, options);
}

// src/shader/gif.ts
var yieldToBrowser = () => new Promise((resolve) => setTimeout(resolve, 0));
async function recordGif(options) {
  const { source, values, width, height, fps, duration, start = 0, onProgress, signal } = options;
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const frames = new ShaderFrames({ source, values, width, height });
  try {
    await frames.ready();
    const total = Math.max(1, Math.round(duration * fps));
    const delay = 1e3 / fps;
    const rgba = new Uint8Array(frames.width * frames.height * 4);
    const gif = GIFEncoder();
    for (let i = 0; i < total; i++) {
      if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
      frames.render(start + i / fps, { frame: i, delta: 1 / fps });
      frames.readPixels(rgba);
      const palette = quantize(rgba, 256);
      gif.writeFrame(applyPalette(rgba, palette), frames.width, frames.height, {
        palette,
        delay,
        ...i === 0 ? { repeat: 0 } : {}
      });
      onProgress?.(i + 1, total);
      if (i % 2 === 1) await yieldToBrowser();
    }
    gif.finish();
    return new Blob([gif.bytes()], { type: "image/gif" });
  } finally {
    frames.dispose();
  }
}

// src/shader/standalone.ts
var escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
var scriptJson = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
var AUDIO_SCRIPT = `
// iAudio, iSpectrum and iBeat, as Flair's AudioAnalysis works them out: dB to 0\u20131, 64 log bins, band
// averages, loudness from RMS, attack/release smoothing, and beats on the bass over its recent average.
let hear = null;
function listen(ctx, node) {
  const an = ctx.createAnalyser();
  an.fftSize = 2048; an.smoothingTimeConstant = 0; an.minDecibels = -100; an.maxDecibels = -30;
  node.connect(an);
  const n = an.frequencyBinCount, hz = ctx.sampleRate / an.fftSize, top = Math.min(16000, ctx.sampleRate / 2);
  const freq = new Float32Array(n), wave = new Float32Array(an.fftSize), raw = new Float32Array(64), spec = new Float32Array(64), v = new Float32Array(n);
  const bins = [...Array(64)].map((_, i) => [30 * (top / 30) ** (i / 64) / hz, 30 * (top / 30) ** ((i + 1) / 64) / hz]);
  const bands = [[20, 250], [250, 2000], [2000, 16000]].map(([a, b]) => [Math.max(0, Math.ceil(a / hz)), Math.min(n - 1, Math.floor(Math.min(b, ctx.sampleRate / 2) / hz))]);
  let vals = [0, 0, 0, 0], last = null, avg = 0, armed = true, beatAt = null;
  hear = (t) => {
    an.getFloatFrequencyData(freq); an.getFloatTimeDomainData(wave);
    for (let k = 0; k < n; k++) v[k] = isFinite(freq[k]) ? Math.min(1, Math.max(0, (freq[k] + 100) / 70)) : 0;
    bins.forEach(([k0, k1], b) => {
      const from = Math.ceil(k0), to = Math.min(n - 1, Math.floor(k1));
      let x = 0;
      if (to >= from) for (let k = from; k <= to; k++) x = Math.max(x, v[k]);
      else { const k = Math.min(n - 1.001, (k0 + k1) / 2), i = Math.floor(k); x = v[i] + (v[Math.min(n - 1, i + 1)] - v[i]) * (k - i); }
      raw[b] = x;
    });
    const band = ([a, b]) => { let s = 0; for (let k = a; k <= b; k++) s += v[k]; return b >= a ? s / (b - a + 1) : 0; };
    let rms = 0; for (const s of wave) rms += s * s; rms = Math.sqrt(rms / wave.length);
    const level = rms > 0 ? Math.min(1, Math.max(0, 1 + 20 * Math.log10(rms) / 60)) : 0;
    const bass = band(bands[0]), now = [level, bass, band(bands[1]), band(bands[2])];
    const dt = last === null ? Infinity : Math.max(0, t - last), up = 1 - Math.exp(-dt / 0.03), down = 1 - Math.exp(-dt / 0.25);
    const ease = (a, b) => a + (b - a) * (b > a ? up : down);
    for (let b = 0; b < 64; b++) spec[b] = ease(spec[b], raw[b]);
    vals = vals.map((x, i) => ease(x, now[i]));
    const onset = bass - avg, th = 0.12 + 0.15 * avg;
    if (last !== null && armed && onset > th && bass > 0.2 && (beatAt === null || t - beatAt >= 0.22)) { beatAt = t; armed = false; }
    else if (onset < th * 0.5) armed = true;
    avg = last === null ? bass : avg + (bass - avg) * (1 - Math.exp(-dt / 0.6));
    last = t;
    return { a: vals, s: spec, b: beatAt === null ? -1 : t - beatAt };
  };
}
const audioCtx = () => (window.flairAudio ??= new (window.AudioContext || window.webkitAudioContext)());
const player = document.getElementById("a");
if (player) player.addEventListener("play", () => {
  const ctx = audioCtx();
  ctx.resume();
  if (!hear) { const src = ctx.createMediaElementSource(player); src.connect(ctx.destination); listen(ctx, src); }
});
const mic = document.getElementById("m");
if (mic) mic.addEventListener("click", async () => {
  const ctx = audioCtx();
  await ctx.resume();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    listen(ctx, ctx.createMediaStreamSource(stream));
    mic.textContent = "Listening";
    mic.disabled = true;
  } catch (e) { mic.textContent = "No microphone"; }
});`;
function standaloneHtml(title, source, values, options = {}) {
  const controls = parseControls(source).map((c) => ({
    name: c.name,
    type: c.type,
    value: controlValue(c, values),
    ...c.texture ? { texture: c.texture } : {},
    ...c.type === "path" ? { path: pathPageData(controlValue(c, values), c.path?.fit ?? "contain", c.path?.margin ?? 0.1) } : {}
  }));
  const credit = (options.credit ?? "Exported with Flair.").replace(/\n/g, " ");
  const corner = "position:fixed;left:12px;bottom:12px;z-index:1";
  const audio = options.audio === void 0 ? "" : options.audio === "mic" ? `<button id="m" style="${corner};font:14px system-ui,sans-serif;padding:6px 12px;border-radius:6px;border:0;background:#fff;color:#000;cursor:pointer">Use microphone</button>
` : `<audio id="a" src="${escapeHtml(options.audio)}" controls loop crossorigin="anonymous" style="${corner}"></audio>
`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>html,body{margin:0;height:100%;background:#000}canvas{display:block;width:100%;height:100%}</style>
</head>
<body>
<canvas id="c"></canvas>
${audio}<script>
// ${credit.replace(/</g, "\\u003c")} Shadertoy-style fragment shader on WebGL2.
const VERTEX = ${scriptJson(VERTEX_SOURCE)};
const FRAGMENT = ${scriptJson(wrapSource(source))};
const CONTROLS = ${scriptJson(controls)};
const canvas = document.getElementById("c");
const gl = canvas.getContext("webgl2");
if (!gl) document.body.textContent = "WebGL2 is not available.";
function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
const program = gl.createProgram();
gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
gl.linkProgram(program);
gl.useProgram(program);
const u = (n) => gl.getUniformLocation(program, n);
let unit = 0;
// An SVG decodes at its own, often icon, size: give it ${SVG_EDGE} px on its long edge (and a
// viewBox, so the drawing scales) to keep it sharp.
async function sizedSvg(url) {
  const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), "image/svg+xml");
  const svg = doc.documentElement;
  const len = (n) => { const m = (svg.getAttribute(n) || "").trim().match(/^([\\d.]+)(px)?$/); return m && +m[1] > 0 ? +m[1] : 0; };
  const box = (svg.getAttribute("viewBox") || "").trim().split(/[\\s,]+/).map(Number);
  const hasBox = box.length === 4 && box[2] > 0 && box[3] > 0;
  const w = len("width") || (hasBox ? box[2] : 300), h = len("height") || (hasBox ? box[3] : 150);
  const scale = ${SVG_EDGE} / Math.max(w, h);
  if (!hasBox) svg.setAttribute("viewBox", "0 0 " + w + " " + h);
  svg.setAttribute("width", Math.max(1, Math.round(w * scale)));
  svg.setAttribute("height", Math.max(1, Math.round(h * scale)));
  return URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
}
${PAGE_PATH_TEXTURE}
function image(loc, url, texture) {
  const i = unit++, t = gl.createTexture();
  const bind = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
  const filter = { mipmap: gl.LINEAR_MIPMAP_LINEAR, linear: gl.LINEAR, nearest: gl.NEAREST }[texture.filter];
  const wrap = { repeat: gl.REPEAT, clamp: gl.CLAMP_TO_EDGE, mirror: gl.MIRRORED_REPEAT }[texture.wrap];
  bind();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, texture.filter === "nearest" ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.uniform1i(loc, i);
  if (!url) return;
  const img = new Image();
  if (!/^(data|blob):/i.test(url)) img.crossOrigin = "anonymous";
  img.onload = () => {
    bind();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  if (/^data:image\\/svg\\+xml[;,]/i.test(url) || /^(?!data:)[^?#]*\\.svg([?#]|$)/i.test(url)) {
    sizedSvg(url).then((src) => { img.src = src; }, () => {});
  } else img.src = url;
}
for (const c of CONTROLS) {
  const loc = u(c.name);
  const v = c.value;
  if (c.type === "float") gl.uniform1f(loc, v);
  else if (c.type === "int" || c.type === "bool") gl.uniform1i(loc, Number(v));
  else if (c.type === "sampler2D") image(loc, v, c.texture);
  else if (c.type === "path") { pathTexture(gl, unit, c.path); gl.uniform1i(loc, unit++); }
  else gl["uniform" + v.length + "fv"](loc, v);
}
let mouse = [0, 0, 0, 0];
const px = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (r.bottom - e.clientY) * canvas.height / r.height]; };
canvas.addEventListener("pointerdown", (e) => { const [x, y] = px(e); mouse = [x, y, x, y]; });
canvas.addEventListener("pointermove", (e) => { if (e.buttons && mouse[2] > 0) { const [x, y] = px(e); mouse = [x, y, mouse[2], mouse[3]]; } });
addEventListener("pointerup", () => { if (mouse[2] > 0) mouse = [mouse[0], mouse[1], -mouse[2], -Math.abs(mouse[3])]; });
let start = performance.now(), last = start, frame = 0;
// iPointer (where, how hovered, seconds pressed), iClicks (the latest clicks) and iTrail (where it has just been), newest first.
const seconds = () => (performance.now() - start) / 1000;
let at = [0, 0], over = false, hoverFrom = 0, hoverAt = -1e9, pressedAt = -1, releasedAt = -1, clicks = [], trail = [];
const hovered = (t) => { const k = Math.min(1, Math.max(0, (t - hoverAt) / ${HOVER_SECONDS})); return hoverFrom + ((over ? 1 : 0) - hoverFrom) * k * k * (3 - 2 * k); };
const hover = (on) => { const t = seconds(); hoverFrom = hovered(t); hoverAt = t; over = on; };
canvas.addEventListener("pointerenter", (e) => { at = px(e); hover(true); toTrail(); });
canvas.addEventListener("pointerleave", () => hover(false));
// A trail point at most every ${TRAIL_SECONDS.toFixed(4)} s; moves in between update the newest.
const toTrail = () => { const t = seconds(); if (trail.length && t - trail[0][2] < ${TRAIL_SECONDS}) trail[0] = [at[0], at[1], trail[0][2], 1]; else trail = [[at[0], at[1], t, 1], ...trail].slice(0, ${MAX_TRAIL}); };
canvas.addEventListener("pointermove", (e) => { at = px(e); toTrail(); });
canvas.addEventListener("pointerdown", (e) => { at = px(e); pressedAt = seconds(); clicks.unshift([at[0], at[1], pressedAt, 1]); clicks = clicks.slice(0, ${MAX_CLICKS}); });
addEventListener("pointerup", () => { if (pressedAt >= 0) releasedAt = seconds(); pressedAt = -1; });${options.audio === void 0 ? "" : AUDIO_SCRIPT}
function draw(now) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  gl.uniform3f(u("iResolution"), w, h, 1);
  gl.uniform1f(u("iTime"), (now - start) / 1000);
  gl.uniform1f(u("iTimeDelta"), (now - last) / 1000);
  gl.uniform1i(u("iFrame"), frame++);
  gl.uniform4f(u("iMouse"), mouse[0], mouse[1], mouse[2], mouse[3]);
  const t = (now - start) / 1000;
  gl.uniform4f(u("iPointer"), at[0], at[1], hovered(t), pressedAt >= 0 ? Math.max(0, t - pressedAt) : releasedAt >= 0 ? -Math.max(1e-3, t - releasedAt) : 0);
  const c = new Float32Array(${MAX_CLICKS * 4});
  clicks.forEach((k, i) => c.set(k, i * 4));
  gl.uniform4fv(u("iClicks"), c);
  const p = new Float32Array(${MAX_TRAIL * 4});
  trail.forEach((k, i) => p.set(k, i * 4));
  gl.uniform4fv(u("iTrail"), p);${options.audio === void 0 ? "" : `
  // With no sound yet every audio uniform stays 0, and audio effects play their idle demos.
  if (hear) { const s = hear(now / 1000); gl.uniform4f(u("iAudio"), s.a[0], s.a[1], s.a[2], s.a[3]); gl.uniform4fv(u("iSpectrum"), s.s); gl.uniform1f(u("iBeat"), s.b); }`}
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  last = now;
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
</script>
</body>
</html>
`;
}

// src/shader/blend.ts
var ALL_BLEND_MODES = [
  "normal",
  "dissolve",
  "dancingDissolve",
  "darken",
  "multiply",
  "colorBurn",
  "classicColorBurn",
  "linearBurn",
  "darkerColor",
  "add",
  "lighten",
  "screen",
  "colorDodge",
  "classicColorDodge",
  "linearDodge",
  "lighterColor",
  "overlay",
  "softLight",
  "hardLight",
  "linearLight",
  "vividLight",
  "pinLight",
  "hardMix",
  "difference",
  "classicDifference",
  "exclusion",
  "subtract",
  "divide",
  "hue",
  "saturation",
  "color",
  "luminosity",
  "stencilAlpha",
  "stencilLuma",
  "silhouetteAlpha",
  "silhouetteLuma",
  "alphaAdd",
  "luminescentPremul"
];
function lum(r, g, b) {
  return 0.3 * r + 0.59 * g + 0.11 * b;
}
function sat(r, g, b) {
  return Math.max(r, g, b) - Math.min(r, g, b);
}
function clipColor(r, g, b) {
  const l = lum(r, g, b);
  const n = Math.min(r, g, b);
  const x = Math.max(r, g, b);
  let cr = r;
  let cg = g;
  let cb = b;
  if (n < 0) {
    const denom = Math.max(1e-9, l - n);
    cr = l + (cr - l) * l / denom;
    cg = l + (cg - l) * l / denom;
    cb = l + (cb - l) * l / denom;
  }
  if (x > 1) {
    const denom = Math.max(1e-9, x - l);
    cr = l + (cr - l) * (1 - l) / denom;
    cg = l + (cg - l) * (1 - l) / denom;
    cb = l + (cb - l) * (1 - l) / denom;
  }
  return [cr, cg, cb];
}
function setLum(r, g, b, l) {
  const d = l - lum(r, g, b);
  return clipColor(r + d, g + d, b + d);
}
function setSat(r, g, b, s) {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  if (mx - mn <= 1e-9) return [0, 0, 0];
  const f = (v) => (v - mn) * s / (mx - mn);
  return [f(r), f(g), f(b)];
}
function burn(cb, cs) {
  if (cb >= 1) return 1;
  if (cs <= 0) return 0;
  return 1 - Math.min(1, (1 - cb) / cs);
}
function dodge(cb, cs) {
  if (cb <= 0) return 0;
  if (cs >= 1) return 1;
  return Math.min(1, cb / (1 - cs));
}
function hardLight(cb, cs) {
  if (cs <= 0.5) {
    return cb * 2 * cs;
  }
  const s = 2 * cs - 1;
  return cb + s - cb * s;
}
function softLight(cb, cs) {
  if (cs <= 0.5) {
    return cb - (1 - 2 * cs) * cb * (1 - cb);
  }
  const d = cb <= 0.25 ? ((16 * cb - 12) * cb + 4) * cb : Math.sqrt(Math.max(0, cb));
  return cb + (2 * cs - 1) * (d - cb);
}
function vividLight(cb, cs) {
  return cs <= 0.5 ? burn(cb, 2 * cs) : dodge(cb, 2 * (cs - 0.5));
}
function separableBlend(mode, cb, cs) {
  switch (mode) {
    case "darken":
      return Math.min(cb, cs);
    case "multiply":
      return cb * cs;
    case "colorBurn":
      return burn(cb, cs);
    case "classicColorBurn":
      return cs <= 0 ? 0 : 1 - (1 - cb) / cs;
    case "linearBurn":
      return Math.max(0, cb + cs - 1);
    case "add":
    case "linearDodge":
      return cb + cs;
    case "lighten":
      return Math.max(cb, cs);
    case "screen":
      return cb + cs - cb * cs;
    case "colorDodge":
      return dodge(cb, cs);
    case "classicColorDodge":
      return cs >= 1 ? 1 : Math.min(1, cb / (1 - cs));
    case "overlay":
      return hardLight(cs, cb);
    case "softLight":
      return softLight(cb, cs);
    case "hardLight":
      return hardLight(cb, cs);
    case "linearLight":
      return Math.min(1, Math.max(0, cb + 2 * cs - 1));
    case "vividLight":
      return vividLight(cb, cs);
    case "pinLight":
      return cs <= 0.5 ? Math.min(cb, 2 * cs) : Math.max(cb, 2 * cs - 1);
    case "hardMix":
      return cb + cs >= 1 ? 1 : 0;
    case "difference":
    case "classicDifference":
      return Math.abs(cb - cs);
    case "exclusion":
      return cb + cs - 2 * cb * cs;
    case "subtract":
      return Math.max(0, cb - cs);
    case "divide":
      return cs <= 0 ? cb > 0 ? 1 : 0 : cb / cs;
    default:
      return cs;
  }
}
function blendRgba(mode, dst, src, noise = 0) {
  const sa = src[3];
  const da = dst[3];
  switch (mode) {
    case "normal": {
      const k = 1 - sa;
      return [src[0] + dst[0] * k, src[1] + dst[1] * k, src[2] + dst[2] * k, sa + da * k];
    }
    case "dissolve":
    case "dancingDissolve": {
      if (sa <= 0 || noise >= sa) return [...dst];
      const inv = 1 / sa;
      return [src[0] * inv, src[1] * inv, src[2] * inv, 1];
    }
    case "stencilAlpha":
      return [dst[0] * sa, dst[1] * sa, dst[2] * sa, dst[3] * sa];
    case "silhouetteAlpha": {
      const k = 1 - sa;
      return [dst[0] * k, dst[1] * k, dst[2] * k, dst[3] * k];
    }
    case "stencilLuma":
    case "silhouetteLuma": {
      const l = lum(src[0], src[1], src[2]);
      const k = mode === "stencilLuma" ? l : 1 - l;
      return [dst[0] * k, dst[1] * k, dst[2] * k, dst[3] * k];
    }
    case "alphaAdd": {
      const k = 1 - sa;
      return [src[0] + dst[0] * k, src[1] + dst[1] * k, src[2] + dst[2] * k, Math.min(1, sa + da)];
    }
    case "luminescentPremul": {
      const k = 1 - sa;
      return [src[0] + dst[0] * k, src[1] + dst[1] * k, src[2] + dst[2] * k, sa + da - sa * da];
    }
  }
  if (sa <= 0) return [...dst];
  if (da <= 0) return [...src];
  const cs = [src[0] / sa, src[1] / sa, src[2] / sa];
  const cb = [dst[0] / da, dst[1] / da, dst[2] / da];
  let b;
  switch (mode) {
    case "hue":
      b = setLum(...setSat(cs[0], cs[1], cs[2], sat(...cb)), lum(...cb));
      break;
    case "saturation":
      b = setLum(...setSat(cb[0], cb[1], cb[2], sat(...cs)), lum(...cb));
      break;
    case "color":
      b = setLum(cs[0], cs[1], cs[2], lum(...cb));
      break;
    case "luminosity":
      b = setLum(cb[0], cb[1], cb[2], lum(...cs));
      break;
    case "darkerColor":
      b = lum(...cs) < lum(...cb) ? cs : cb;
      break;
    case "lighterColor":
      b = lum(...cs) > lum(...cb) ? cs : cb;
      break;
    default:
      b = [
        separableBlend(mode, cb[0], cs[0]),
        separableBlend(mode, cb[1], cs[1]),
        separableBlend(mode, cb[2], cs[2])
      ];
      break;
  }
  const ao = sa + da - sa * da;
  return [
    (1 - da) * src[0] + (1 - sa) * dst[0] + sa * da * b[0],
    (1 - da) * src[1] + (1 - sa) * dst[1] + sa * da * b[1],
    (1 - da) * src[2] + (1 - sa) * dst[2] + sa * da * b[2],
    ao
  ];
}
function getGlslBlendFunction(mode) {
  switch (mode) {
    case "multiply":
      return `vec4 blend(vec4 dst, vec4 src) {
  return vec4(src.rgb * dst.rgb * src.a + dst.rgb * (1.0 - src.a), src.a + dst.a * (1.0 - src.a));
}`;
    case "screen":
      return `vec4 blend(vec4 dst, vec4 src) {
  vec3 res = src.rgb + dst.rgb - src.rgb * dst.rgb;
  return vec4(mix(dst.rgb, res, src.a), src.a + dst.a * (1.0 - src.a));
}`;
    case "add":
    case "linearDodge":
      return `vec4 blend(vec4 dst, vec4 src) {
  return vec4(min(vec3(1.0), dst.rgb + src.rgb * src.a), min(1.0, dst.a + src.a));
}`;
    case "overlay":
      return `vec4 blend(vec4 dst, vec4 src) {
  vec3 res = mix(2.0 * dst.rgb * src.rgb, 1.0 - 2.0 * (1.0 - dst.rgb) * (1.0 - src.rgb), step(vec3(0.5), dst.rgb));
  return vec4(mix(dst.rgb, res, src.a), src.a + dst.a * (1.0 - src.a));
}`;
    case "difference":
      return `vec4 blend(vec4 dst, vec4 src) {
  return vec4(mix(dst.rgb, abs(dst.rgb - src.rgb), src.a), src.a + dst.a * (1.0 - src.a));
}`;
    case "normal":
    default:
      return `vec4 blend(vec4 dst, vec4 src) {
  return src + dst * (1.0 - src.a);
}`;
  }
}

// src/scene/standalone.ts
var scriptJson2 = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
async function standaloneSceneHtml(scene, options = {}) {
  const plan = await scenePlan(scene, { ...options.subjects ? { subjects: options.subjects } : {}, ...options.fps ? { fps: options.fps } : {}, ...options.resolveAsset ? { resolveAsset: options.resolveAsset } : {} });
  const { SCENE_RUNTIME } = await import("./runtime.generated-ODOMUJZS.js");
  const { stage } = plan;
  const title = scene.title || scene.name;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml2(title)} - Flair</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #0f1117;
      color: #e2e8f0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      user-select: none;
    }
    .player-container {
      position: relative;
      width: 100%;
      max-width: 1200px;
      aspect-ratio: ${stage.width} / ${stage.height};
      background: #000;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.1);
    }
    #scene { display: block; width: 100%; height: 100%; }
    .status {
      position: absolute;
      top: 16px;
      left: 16px;
      right: 16px;
      background: rgba(127, 29, 29, 0.9);
      color: #fff;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 0.9rem;
    }
    .controls-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 52px;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.9), transparent);
      display: flex;
      align-items: center;
      padding: 0 16px;
      gap: 12px;
      z-index: 10;
    }
    .btn {
      background: rgba(255, 255, 255, 0.15);
      border: none;
      color: #fff;
      padding: 6px 14px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 500;
      transition: background 0.15s;
    }
    .btn:hover { background: rgba(255, 255, 255, 0.25); }
    .timeline {
      flex: 1;
      height: 6px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 3px;
      cursor: pointer;
      position: relative;
    }
    .timeline-progress {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background: #3b82f6;
      border-radius: 3px;
      width: 0%;
    }
    .shot-badge {
      font-size: 0.85rem;
      color: #94a3b8;
      font-variant-numeric: tabular-nums;
    }
  </style>
</head>
<body>
  <div class="player-container">
    <canvas id="scene" width="${stage.width}" height="${stage.height}"></canvas>
    <div id="status" class="status" role="alert" hidden></div>
    <div class="controls-bar">
      <button id="playBtn" class="btn">Play</button>
      <button id="prevBtn" class="btn" aria-label="Previous shot">\u23EE</button>
      <button id="nextBtn" class="btn" aria-label="Next shot">\u23ED</button>
      <div id="timeline" class="timeline">
        <div id="progress" class="timeline-progress"></div>
      </div>
      <div id="shotBadge" class="shot-badge">Shot 1 / ${plan.shots.length}</div>
    </div>
  </div>
  <script type="application/json" id="flair-scene-plan">${scriptJson2(plan)}</script>
  <script>
// Exported with Flair: the scene compositor, drawing the plan above on the scene's clock.
${SCENE_RUNTIME.replace(/<\/script/gi, "<\\/script")}
  </script>
</body>
</html>`;
}
function escapeHtml2(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export {
  ThumbnailPool,
  sharedThumbnailPool,
  registerThumbnail,
  recordGif,
  standaloneHtml,
  ALL_BLEND_MODES,
  blendRgba,
  getGlslBlendFunction,
  standaloneSceneHtml
};
//# sourceMappingURL=chunk-WL5UXEPX.js.map