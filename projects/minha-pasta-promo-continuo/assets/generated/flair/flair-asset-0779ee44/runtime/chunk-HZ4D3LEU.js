import {
  MAX_CLICKS,
  MAX_TRAIL,
  SPECTRUM_BINS
} from "./chunk-S7NL67J2.js";
import {
  bindPathTexture,
  controlValue
} from "./chunk-BONRGKQX.js";

// src/shader/textures.ts
var ImageLoadError = class extends Error {
  url;
  constructor(url, cause, message) {
    super(
      message ?? `Could not load the image at ${shortUrl(url)}. If it is on another site, that site must allow cross-origin use (CORS).`,
      { cause }
    );
    this.name = "ImageLoadError";
    this.url = url;
  }
};
function shortUrl(url) {
  if (url.startsWith("data:")) return `${url.slice(0, Math.min(url.indexOf(",") + 1 || 40, 40))}\u2026`;
  return url.length > 120 ? `${url.slice(0, 119)}\u2026` : url;
}
var SVG_EDGE = 2048;
var SVG_TYPE = "image/svg+xml";
function isSvgUrl(url) {
  return /^data:image\/svg\+xml[;,]/i.test(url) || /^(?!data:)[^?#]*\.svg([?#]|$)/i.test(url);
}
function svgLength(value) {
  const match = value?.trim().match(/^([\d.]+)(px)?$/);
  const n = match ? Number(match[1]) : NaN;
  return n > 0 ? n : void 0;
}
function sizeSvg(markup, edge) {
  const doc = new DOMParser().parseFromString(markup, SVG_TYPE);
  const svg = doc.documentElement;
  if (svg.localName !== "svg" || doc.getElementsByTagName("parsererror").length) {
    throw new Error("Not an SVG document.");
  }
  const box = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
  const hasBox = box.length === 4 && box[2] > 0 && box[3] > 0;
  const width = svgLength(svg.getAttribute("width")) ?? (hasBox ? box[2] : 300);
  const height = svgLength(svg.getAttribute("height")) ?? (hasBox ? box[3] : 150);
  if (!hasBox) svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const scale = edge / Math.max(width, height);
  svg.setAttribute("width", String(Math.max(1, Math.round(width * scale))));
  svg.setAttribute("height", String(Math.max(1, Math.round(height * scale))));
  return new XMLSerializer().serializeToString(svg);
}
async function loadImage(url) {
  if (isSvgUrl(url)) return loadSvg(url);
  return decode(url, url, !/^(data|blob):/i.test(url));
}
var canDecodeImages = () => typeof Image !== "undefined";
async function loadImageSource(url) {
  if (canDecodeImages()) return loadImage(url);
  if (isSvgUrl(url)) {
    throw new ImageLoadError(
      url,
      void 0,
      `Could not load the SVG at ${shortUrl(url)}: a Worker cannot decode SVG. Draw it on the page and pass the ImageBitmap with setLiveSource instead.`
    );
  }
  try {
    const response = await fetch(url, { mode: /^(data|blob):/i.test(url) ? void 0 : "cors" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await createImageBitmap(await response.blob());
  } catch (e) {
    throw new ImageLoadError(url, e);
  }
}
async function loadSvg(url) {
  let markup;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    markup = sizeSvg(await response.text(), SVG_EDGE);
  } catch (e) {
    throw new ImageLoadError(url, e);
  }
  const sized = URL.createObjectURL(new Blob([markup], { type: SVG_TYPE }));
  try {
    return await decode(sized, url, false);
  } finally {
    URL.revokeObjectURL(sized);
  }
}
async function decode(src, url, cors) {
  const image = new Image();
  if (cors) image.crossOrigin = "anonymous";
  image.src = src;
  try {
    await image.decode();
  } catch (e) {
    throw new ImageLoadError(url, e);
  }
  return image;
}
var preloaded = /* @__PURE__ */ new Map();
var decoded = /* @__PURE__ */ new Map();
async function preloadImages(urls) {
  const loads = [...new Set(urls)].filter(Boolean).map((url) => {
    let load = preloaded.get(url);
    if (!load) {
      load = loadImageSource(url).then(
        (image) => {
          if (preloaded.get(url) === load) decoded.set(url, image);
          return image;
        },
        (e) => {
          if (preloaded.get(url) === load) preloaded.delete(url);
          throw e;
        }
      );
      preloaded.set(url, load);
    }
    return load;
  });
  const results = await Promise.allSettled(loads);
  const failed = results.find((r) => r.status === "rejected");
  if (failed) throw failed.reason;
}
function releaseImages(urls) {
  for (const url of urls ?? [...preloaded.keys()]) {
    preloaded.delete(url);
    decoded.delete(url);
  }
}
function isVideo(source) {
  return "readyState" in source && "currentTime" in source;
}
function isCanvas(source) {
  return "getContext" in source;
}
function isBitmap(source) {
  return typeof source === "object" && source !== null && "close" in source && !("codedWidth" in source) && "width" in source;
}
var HAVE_CURRENT_DATA = 2;
function liveName(name, source) {
  return isVideo(source) && (source.currentSrc || source.src) || name;
}
async function seekVideo(video, time) {
  if (video.readyState < 1) {
    await new Promise((resolve, reject) => {
      video.addEventListener("loadedmetadata", () => resolve(), { once: true });
      video.addEventListener("error", () => reject(new Error(`Could not load the video ${shortUrl(video.currentSrc || video.src)}.`)), { once: true });
    });
  }
  const target = Math.max(0, Math.min(time, Number.isFinite(video.duration) ? video.duration : time));
  if (Math.abs(video.currentTime - target) < 1e-6 && video.readyState >= HAVE_CURRENT_DATA && !video.seeking) return;
  await new Promise((resolve) => {
    video.addEventListener("seeked", () => resolve(), { once: true });
    video.currentTime = target;
  });
}
var TextureCache = class {
  gl;
  entries = /* @__PURE__ */ new Map();
  live = /* @__PURE__ */ new Map();
  onLoad;
  load;
  placeholder = null;
  disposed = false;
  flipper = null;
  around;
  /**
   * `around` wraps each upload that happens on its own, when an image
   * arrives: a context shared with someone else saves and restores its
   * state there.
   */
  constructor(gl, onLoad = () => {
  }, load = loadImageSource, around = (upload) => upload()) {
    this.gl = gl;
    this.onLoad = onLoad;
    this.load = load;
    this.around = around;
  }
  texture(url) {
    return url && this.entry(url).texture || this.blank();
  }
  /** Starts loading `url` if it is new. */
  request(url) {
    if (url) this.entry(url);
  }
  entry(url) {
    const existing = this.entries.get(url);
    if (existing) return existing;
    const created = { texture: null, loaded: Promise.resolve(), error: null };
    const ready = decoded.get(url);
    if (ready && !this.gl.isContextLost()) {
      created.texture = this.upload(ready);
      this.entries.set(url, created);
      return created;
    }
    created.loaded = this.load(url).then(
      (image) => {
        if (this.entries.get(url) !== created || this.disposed || this.gl.isContextLost()) return;
        this.around(() => {
          created.texture = this.upload(image);
        });
        this.onLoad(url, null);
      },
      (e) => {
        if (this.entries.get(url) !== created || this.disposed) return;
        created.error = e instanceof ImageLoadError ? e : new ImageLoadError(url, e);
        this.onLoad(url, created.error);
      }
    );
    this.entries.set(url, created);
    return created;
  }
  /**
   * Shows `source` in the image control `name` instead of its URL, frame by
   * frame (`null` goes back to the URL). Its texture is uploaded as it is
   * drawn: a video's whenever it has moved to another frame, a canvas's on
   * every frame. Until a video has a frame it shows black. A video from
   * another site needs CORS (`crossOrigin = "anonymous"` and the site's
   * consent); without it the upload fails, `onLoad` hears an
   * {@link ImageLoadError}, and the control shows black.
   */
  setLive(name, source) {
    const existing = this.live.get(name);
    if (existing && existing.source === source) {
      if (!isVideo(existing.source)) existing.uploaded = NaN;
      return;
    }
    if (existing?.texture) this.gl.deleteTexture(existing.texture);
    this.live.delete(name);
    if (source) this.live.set(name, { source, texture: null, uploaded: NaN, error: null });
  }
  liveTexture(name) {
    const live = this.live.get(name);
    if (!live) return void 0;
    if (live.error || this.gl.isContextLost()) return this.blank();
    const { source } = live;
    if (isVideo(source)) {
      if (source.readyState < HAVE_CURRENT_DATA) return live.texture ?? this.blank();
      if (live.texture && live.uploaded === source.currentTime) return live.texture;
      live.uploaded = source.currentTime;
    } else if (!isCanvas(source)) {
      if (live.texture && live.uploaded === 0) return live.texture;
      live.uploaded = 0;
    }
    const gl = this.gl;
    live.texture ??= gl.createTexture();
    try {
      this.uploadUpright(live.texture, source);
    } catch (e) {
      const url = liveName(name, source);
      live.error = new ImageLoadError(
        url,
        e,
        isVideo(source) ? `Could not draw the video at ${shortUrl(url)}. If it is on another site, set crossOrigin = "anonymous" on the <video> and make sure that site allows cross-origin use (CORS).` : `Could not draw the picture in ${name}: a VideoFrame or ImageBitmap that has been closed cannot be drawn, nor pixels from another site without CORS. Pass a new picture with setLiveSource.`
      );
      this.onLoad(url, live.error);
      return this.blank();
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    return live.texture;
  }
  /**
   * Whether a live video has moved to a frame not yet drawn (or has its
   * first frame ready), so a paused preview knows to draw again.
   */
  liveChanged() {
    for (const live of this.live.values()) {
      const { source } = live;
      if (live.error || !isVideo(source) || source.readyState < HAVE_CURRENT_DATA) continue;
      if (!live.texture || live.uploaded !== source.currentTime) return true;
    }
    return false;
  }
  /**
   * Settles once every live video has a frame to show. Rejects with an
   * {@link ImageLoadError} when one fails to load.
   */
  async liveReady() {
    await Promise.all(
      [...this.live.entries()].map(([name, { source }]) => {
        if (!isVideo(source) || source.readyState >= HAVE_CURRENT_DATA) return void 0;
        return new Promise((resolve, reject) => {
          source.addEventListener("loadeddata", () => resolve(), { once: true });
          source.addEventListener(
            "error",
            () => reject(new ImageLoadError(liveName(name, source), source.error, `Could not load the video at ${shortUrl(liveName(name, source))}.`)),
            { once: true }
          );
        });
      })
    );
  }
  /** The error for `url`, if it failed to load. */
  error(url) {
    return this.entries.get(url)?.error ?? null;
  }
  /**
   * Settles once every one of `urls` has loaded or failed (starting any that
   * are new). Rejects with the first {@link ImageLoadError}.
   */
  async ready(urls) {
    const entries = [...urls].filter(Boolean).map((url) => this.entry(url));
    await Promise.all(entries.map((e) => e.loaded));
    const failed = entries.find((e) => e.error);
    if (failed) throw failed.error;
  }
  /** Deletes the textures of every URL not in `urls`; a later request loads them again. */
  retain(urls) {
    const keep = new Set(urls);
    for (const [url, entry] of this.entries) {
      if (keep.has(url)) continue;
      if (entry.texture) this.gl.deleteTexture(entry.texture);
      this.entries.delete(url);
    }
  }
  /** Deletes every texture; loads still in flight are dropped. */
  dispose() {
    this.retain([]);
    for (const name of [...this.live.keys()]) this.setLive(name, null);
    if (this.placeholder) this.gl.deleteTexture(this.placeholder);
    this.placeholder = null;
    if (this.flipper) {
      this.gl.deleteTexture(this.flipper.scratch);
      this.gl.deleteFramebuffer(this.flipper.read);
      this.gl.deleteFramebuffer(this.flipper.draw);
      this.flipper = null;
    }
    this.disposed = true;
  }
  blank() {
    if (this.placeholder) return this.placeholder;
    const gl = this.gl;
    this.placeholder = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.placeholder);
    const black = new Uint8Array([0, 0, 0, 255]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, black);
    return this.placeholder;
  }
  upload(image) {
    const gl = this.gl;
    const texture = gl.createTexture();
    this.uploadUpright(texture, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  }
  /**
   * Uploads `source` into `texture` upright (row 0 at the bottom, as
   * `fragCoord` counts), leaving `texture` bound. Most sources are flipped by
   * `UNPACK_FLIP_Y_WEBGL`; WebGL ignores it for an `ImageBitmap`, so that is
   * uploaded as it is and copied upside down on the GPU.
   */
  uploadUpright(texture, source) {
    const gl = this.gl;
    if (!isBitmap(source)) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      } finally {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      }
      return;
    }
    const { width, height } = source;
    const f = this.flipper ??= { scratch: gl.createTexture(), read: gl.createFramebuffer(), draw: gl.createFramebuffer() };
    gl.bindTexture(gl.TEXTURE_2D, f.scratch);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f.read);
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.scratch, 0);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f.draw);
    gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.blitFramebuffer(0, 0, width, height, 0, height, width, 0, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  }
};
function applyTextureSettings(gl, settings) {
  const min = { mipmap: gl.LINEAR_MIPMAP_LINEAR, linear: gl.LINEAR, nearest: gl.NEAREST }[settings.filter];
  const wrap = { repeat: gl.REPEAT, clamp: gl.CLAMP_TO_EDGE, mirror: gl.MIRRORED_REPEAT }[settings.wrap];
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MAG_FILTER,
    settings.filter === "nearest" ? gl.NEAREST : gl.LINEAR
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
}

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

export {
  ImageLoadError,
  SVG_EDGE,
  isSvgUrl,
  sizeSvg,
  loadImage,
  loadImageSource,
  preloadImages,
  releaseImages,
  seekVideo,
  TextureCache,
  applyTextureSettings,
  BUILTIN_UNIFORMS,
  VERTEX_SOURCE,
  ShaderCompileError,
  formatCompileError,
  wrapSource,
  parseCompileLog,
  linkUtilityProgram,
  resetGlCaches,
  compileShader,
  drawFrame,
  premultiplyOutput,
  createContext
};
//# sourceMappingURL=chunk-HZ4D3LEU.js.map