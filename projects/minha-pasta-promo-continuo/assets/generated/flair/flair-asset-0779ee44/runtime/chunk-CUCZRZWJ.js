import {
  MemorySceneBoard,
  cameraSamples,
  playScene,
  sceneStage,
  sceneTimeline
} from "./chunk-LYSYVS3L.js";
import {
  TRANSITION_CONTROLS,
  isAsset,
  isSlot,
  layerTiming,
  subjectKind
} from "./chunk-TU3HVITW.js";
import {
  ShaderCompileError,
  TextureCache,
  compileShader,
  createContext,
  drawFrame,
  premultiplyOutput,
  resetGlCaches
} from "./chunk-HZ4D3LEU.js";
import {
  LiveAudio,
  PointerTracker,
  SPECTRUM_BINS,
  clicksUniform,
  trailUniform
} from "./chunk-S7NL67J2.js";
import {
  montageValues
} from "./chunk-MXLHLXDK.js";
import {
  getTimingEffect,
  timingValues
} from "./chunk-4VE4H5BQ.js";
import {
  controlValue,
  imageUrls,
  parseControls
} from "./chunk-BONRGKQX.js";
import {
  ManualClock
} from "./chunk-L3RJCXUX.js";

// src/shader/scroll.ts
var SCROLL_SMOOTHING = 0.12;
var SCROLL_SETTLE = 0.4;
var clamp01 = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x;
var smooth = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
function viewportProgress(top, height, viewport) {
  const travel = viewport + height;
  return travel > 0 ? clamp01((viewport - top) / travel) : 0;
}
var ScrollTracker = class {
  progress = 0;
  page = 0;
  offset;
  last;
  velocity = 0;
  movedAt = -Infinity;
  seen = false;
  /**
   * Where things are at `time` seconds: the element's `progress` (see
   * {@link viewportProgress}), the page's scroll share, and the element's
   * top in viewport heights (from which the velocity comes; any steady
   * measure that grows as the page scrolls down will do).
   */
  sample(progress, page, offset, time) {
    const dt = this.last === void 0 ? 0 : time - this.last;
    if (this.offset !== void 0 && dt > 0) {
      const moved = offset - this.offset;
      const speed = moved / dt;
      this.velocity += (speed - this.velocity) * (1 - Math.exp(-dt / SCROLL_SMOOTHING));
      if (Math.abs(moved) > 1e-6) this.movedAt = time;
    }
    if (this.offset !== void 0 && Math.abs(offset - this.offset) > 1e-6 && dt <= 0) this.movedAt = time;
    this.progress = clamp01(progress);
    this.page = clamp01(page);
    this.offset = offset;
    this.last = time;
    this.seen = true;
  }
  /** Whether scrolling has settled (nothing more to animate until it moves). */
  settled(time) {
    return time - this.movedAt > SCROLL_SETTLE && Math.abs(this.velocity) < 2e-3;
  }
  /** `iScroll` at `time` (all zero before the first sample). */
  scroll(time) {
    if (!this.seen) return [0, 0, 0, 0];
    const active = 1 - smooth((time - this.movedAt) / SCROLL_SETTLE);
    return [Math.max(this.progress, 1e-4), this.page, Math.abs(this.velocity) < 2e-3 ? 0 : this.velocity, active];
  }
  /** Forgets the velocity and activity (when the page jumps, say). */
  clear() {
    this.velocity = 0;
    this.movedAt = -Infinity;
    this.offset = void 0;
    this.last = void 0;
  }
};

// src/shader/renderer.ts
function holdsStill(reducedMotion) {
  if (reducedMotion === "always") return true;
  if (reducedMotion === "never") return false;
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
var ShaderRenderer = class {
  canvas;
  gl;
  alpha;
  shader = null;
  textures = null;
  /** Live sources by image control, kept to set again on a restored context. */
  live = /* @__PURE__ */ new Map();
  controls = [];
  values;
  source = "";
  raf = 0;
  lastNow = 0;
  frame = 0;
  fpsFrames = 0;
  fpsSince = 0;
  ownsCanvas = false;
  resizeObserver;
  intersectionObserver;
  wasPlayingBeforeHidden = false;
  hasEnteredViewport = false;
  mouse = [0, 0, 0, 0];
  /** `iPointer` and `iClicks`. */
  pointer = new PointerTracker();
  /** `iAudio`, `iSpectrum` and `iBeat`, from `setAudioSource`. */
  audio = null;
  audioFrame;
  /** `iScroll`. */
  scrollTracker = new ScrollTracker();
  scrollOverride = null;
  scrollMoved = true;
  /** The page clock's latest reading, in seconds, for `iScroll`'s easing. */
  scrollNow = 0;
  /** `iScroll` as last drawn, so a paused preview redraws only when it changes. */
  drawnScroll = [0, 0, 0, 0];
  disposed = false;
  /** The latest source's status. */
  status = { ok: true, errors: [] };
  /** `iTime`, in seconds. Use `seek` to change it. */
  time = 0;
  /** Playback speed: 1 is real time. */
  speed = 1;
  /** Device pixels per CSS pixel; lower renders faster. Use `setPixelRatio` to change it. */
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  playing = true;
  /** True when it holds one still frame (see `ShaderRendererOptions.reducedMotion`): `play()` does nothing. */
  reducedMotion;
  restTime;
  fps = 0;
  onStats;
  /** Called with `true` when the GL context is lost and `false` once it is restored and recompiled. */
  onContextLost;
  /** Called when an image control's URL (or live video) cannot be loaded; the control shows black. */
  onImageError;
  /**
   * Creates a canvas in `target` (with `className` or options), or attaches to an existing
   * `HTMLCanvasElement`, and starts the animation loop. Size the canvas with CSS.
   */
  constructor(target, options) {
    const opts = typeof options === "string" ? { className: options } : options ?? {};
    let canvas;
    if (target instanceof HTMLCanvasElement || "tagName" in target && target.tagName === "CANVAS") {
      canvas = target;
      if (opts.className) canvas.className = opts.className;
    } else {
      canvas = document.createElement("canvas");
      if (opts.className) canvas.className = opts.className;
      target.appendChild(canvas);
      this.ownsCanvas = true;
    }
    this.canvas = canvas;
    this.alpha = Boolean(opts.alpha);
    this.gl = createContext(canvas, true, this.alpha, true);
    this.textures = this.gl && this.textureCache(this.gl);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    const needsObserver = (opts.pauseWhenHidden || opts.playOnEnter) && typeof IntersectionObserver !== "undefined";
    if (needsObserver) {
      this.intersectionObserver = new IntersectionObserver(([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (opts.playOnEnter && !this.hasEnteredViewport) {
            this.hasEnteredViewport = true;
            if (opts.autoplay ?? true) {
              this.play();
            }
          } else if (this.wasPlayingBeforeHidden) {
            this.wasPlayingBeforeHidden = false;
            this.play();
          }
        } else {
          if (this.playing && opts.pauseWhenHidden) {
            this.wasPlayingBeforeHidden = true;
            this.pause();
          }
        }
      });
      this.intersectionObserver.observe(canvas);
    }
    this.reducedMotion = holdsStill(opts.reducedMotion);
    const shouldAutoplay = (opts.autoplay ?? true) && !opts.playOnEnter && !this.reducedMotion;
    this.playing = shouldAutoplay;
    this.restTime = Math.max(0, opts.restTime ?? 0);
    if (this.reducedMotion) this.time = this.restTime;
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerenter", this.onPointerEnter);
    canvas.addEventListener("pointerleave", this.onPointerLeave);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("scroll", this.onScroll, { capture: true, passive: true });
    this.resize();
    this.raf = requestAnimationFrame(this.tick);
  }
  /** False when the browser has no WebGL2. */
  get supported() {
    return this.gl !== null;
  }
  /** Compiles a new source; returns its status. Keeps the previous program when it fails. */
  setSource(source) {
    this.source = source;
    const controls = parseControls(source);
    if (!this.gl) {
      this.status = {
        ok: false,
        errors: [{ line: 0, message: "WebGL2 is not available in this browser." }]
      };
      return this.status;
    }
    const result = compileShader(this.gl, source, controls);
    if (result.ok) {
      if (this.shader) this.gl.deleteProgram(this.shader.program);
      this.shader = result.shader;
      this.controls = controls;
      this.status = { ok: true, errors: [] };
      if (result.shader.builtins.iScroll) this.sampleScroll(performance.now() / 1e3);
    } else {
      this.status = { ok: false, errors: result.errors };
    }
    this.syncTextures();
    if (!this.playing) this.render();
    return this.status;
  }
  /**
   * Sets control values (see `controlValue`); a paused preview redraws.
   * Images load in the background and show once they arrive: await
   * `ready()` before a `capture` that needs them.
   */
  setValues(values) {
    this.values = values;
    this.syncTextures();
    if (!this.playing) this.render();
  }
  /**
   * Shows a `<video>`, a canvas or a still (an `ImageBitmap`, `VideoFrame`
   * or `ImageData`; see {@link LiveSource}) in the image control `name` (the
   * uniform's name, such as `uImage`) in place of its URL, frame by frame;
   * `null` goes back to the URL. The preview follows the video even while
   * the shader's own clock is paused, and the video plays, seeks and loops
   * on its own: the renderer never controls it. A video from another site
   * needs `crossOrigin = "anonymous"` and CORS, or `onImageError` hears why
   * it shows black. The value stays as it is, so documents, presets and
   * agents keep seeing the URL.
   */
  setLiveSource(name, source) {
    if (source) this.live.set(name, source);
    else this.live.delete(name);
    this.textures?.setLive(name, source);
    if (!this.playing) this.render();
  }
  /**
   * Feeds `iAudio`, `iSpectrum` and `iBeat` from a sound (`null` stops):
   * - an `<audio>` or `<video>` element: it keeps playing to the speakers,
   *   now through Web Audio (an element can only be wired in once, so the
   *   same node is reused by every renderer that listens to it);
   * - a `MediaStream`, such as a microphone from `getUserMedia`: listened
   *   to, not played;
   * - any Web Audio node (an oscillator, a gain, a player's output), in its
   *   own context.
   *
   * The `AudioContext` and `AnalyserNode` are made on first use (see
   * `sharedAudioContext`). Browsers keep a new context suspended until the
   * page has a click or key press (autoplay policy): call this from one, or
   * the context resumes on the first. While a source is set, a paused
   * preview still follows the sound. A media element from another site needs
   * `crossOrigin = "anonymous"` and CORS, or the browser feeds silence.
   */
  setAudioSource(source) {
    this.audio?.dispose();
    this.audio = source ? new LiveAudio(source) : null;
    this.audioFrame = void 0;
    if (!this.playing) this.render();
  }
  /**
   * Pins `iScroll` to a scroll position of your own (0–1, for x and y; the
   * velocity and "scrolling" follow its changes), for scrubbers and hosts
   * that scroll in their own way; `null` goes back to following the page.
   */
  setScrollProgress(progress) {
    this.scrollOverride = progress === null ? null : Math.min(1, Math.max(0, progress));
    this.scrollMoved = true;
    if (!this.playing) {
      this.sampleScroll(performance.now() / 1e3);
      this.render();
    }
  }
  /**
   * Settles once the images the current controls show have loaded, and
   * every live video has a frame. Rejects with an {@link ImageLoadError}
   * when one cannot be (it shows black).
   */
  async ready() {
    await Promise.all([
      this.textures?.ready(imageUrls(this.controls, this.values)),
      this.textures?.liveReady()
    ]);
  }
  /** Starts the clock; does nothing while it holds a still under reduced motion. */
  play() {
    if (this.reducedMotion) return;
    this.playing = true;
    this.emit();
  }
  pause() {
    this.playing = false;
    this.emit();
  }
  /** Back to `iTime` 0 (the rest time, while it holds a still) and frame 0. */
  restart() {
    this.time = this.reducedMotion ? this.restTime : 0;
    this.pointer.clear();
    this.frame = 0;
    this.render();
    this.emit();
  }
  /** Jumps to `time` seconds (not below 0) and draws it. */
  seek(time) {
    if (time < this.time) this.pointer.clear();
    this.time = Math.max(0, time);
    this.render();
    this.emit();
  }
  setPixelRatio(ratio) {
    this.pixelRatio = ratio;
    this.resize();
  }
  /**
   * Captures the current frame (optionally at another time) as a data URL
   * (JPEG unless `type` says PNG), at most `maxEdge` pixels on the long side
   * (default 1024). Playback time is left as it was. Null when nothing has
   * compiled yet.
   */
  capture(options = {}) {
    if (!this.gl || !this.shader) return null;
    const saved = this.time;
    if (options.time !== void 0) this.time = Math.max(0, options.time);
    this.render();
    const { width, height } = this.canvas;
    const scale = Math.min(1, (options.maxEdge ?? 1024) / Math.max(width, height));
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(width * scale));
    out.height = Math.max(1, Math.round(height * scale));
    out.getContext("2d").drawImage(this.canvas, 0, 0, out.width, out.height);
    this.time = saved;
    if (options.time !== void 0) this.render();
    return out.toDataURL(options.type ?? "image/jpeg", 0.85);
  }
  /** Stops the loop, releases the context and removes the canvas. The renderer cannot be used again. */
  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.intersectionObserver?.disconnect();
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerenter", this.onPointerEnter);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("scroll", this.onScroll, { capture: true });
    this.audio?.dispose();
    this.audio = null;
    if (this.gl && this.shader) this.gl.deleteProgram(this.shader.program);
    this.textures?.dispose();
    this.textures = null;
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
    this.gl = null;
    if (this.ownsCanvas) this.canvas.remove();
  }
  resize() {
    const w = Math.max(1, Math.round(this.canvas.clientWidth * this.pixelRatio));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * this.pixelRatio));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.render();
    }
  }
  render(delta = 0) {
    if (!this.gl || !this.shader || this.gl.isContextLost()) return;
    premultiplyOutput(this.gl, this.alpha);
    drawFrame(
      this.gl,
      this.shader,
      this.controls,
      this.values,
      {
        width: this.canvas.width,
        height: this.canvas.height,
        time: this.time,
        delta,
        frame: this.frame,
        mouse: this.mouse,
        pointer: this.pointer.pointer(this.time),
        clicks: this.pointer.clicksAt(this.time),
        trail: this.pointer.trailAt(this.time),
        ...this.audioFrame ?? {},
        scroll: this.drawnScroll = this.scrollTracker.scroll(this.scrollNow)
      },
      this.textures ?? void 0
    );
  }
  textureCache(gl) {
    const cache = new TextureCache(gl, (_url, error) => {
      if (error) this.onImageError?.(error);
      else if (!this.playing) this.render();
    });
    for (const [name, source] of this.live) cache.setLive(name, source);
    return cache;
  }
  /** Starts loading the images now shown, and frees the ones no longer shown. */
  syncTextures() {
    if (!this.textures) return;
    const urls = imageUrls(this.controls, this.values);
    this.textures.retain(urls);
    for (const url of urls) this.textures.request(url);
  }
  tick = (now) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
    const delta = this.lastNow ? Math.min((now - this.lastNow) / 1e3, 0.1) : 0;
    this.lastNow = now;
    const seconds = now / 1e3;
    let follow = false;
    const b = this.shader?.builtins;
    if (this.audio && b && (b.iAudio || b.iSpectrum || b.iBeat)) {
      this.audioFrame = this.audio.read(seconds);
      follow = true;
    }
    this.scrollNow = seconds;
    if (b?.iScroll) {
      if (this.scrollMoved || this.scrollOverride === null || !this.scrollTracker.settled(seconds)) this.sampleScroll(seconds);
      const scroll = this.scrollTracker.scroll(seconds);
      if (scroll.some((v, i) => v !== this.drawnScroll[i])) follow = true;
    }
    if (this.playing) {
      this.time += delta * this.speed;
      this.frame += 1;
      this.render(delta * this.speed);
      this.fpsFrames += 1;
    } else if (this.textures?.liveChanged() || follow) {
      this.render();
    }
    if (now - this.fpsSince >= 500) {
      this.fps = this.playing ? Math.round(this.fpsFrames * 1e3 / (now - this.fpsSince || 1)) : 0;
      this.fpsFrames = 0;
      this.fpsSince = now;
      this.emit();
    }
  };
  emit() {
    this.onStats?.({
      time: this.time,
      fps: this.fps,
      playing: this.playing,
      width: this.canvas.width,
      height: this.canvas.height
    });
  }
  /** Where the canvas is in the viewport (or the pinned progress), into the scroll tracker. */
  sampleScroll(seconds) {
    this.scrollMoved = false;
    this.scrollNow = seconds;
    if (this.scrollOverride !== null) {
      const p = this.scrollOverride;
      this.scrollTracker.sample(p, p, p * 2, seconds);
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const viewport = window.innerHeight || document.documentElement.clientHeight || 1;
    const page = document.scrollingElement ?? document.documentElement;
    const range = page.scrollHeight - page.clientHeight;
    this.scrollTracker.sample(viewportProgress(rect.top, rect.height, viewport), range > 0 ? page.scrollTop / range : 0, -rect.top / viewport, seconds);
  }
  onScroll = () => {
    this.scrollMoved = true;
  };
  /** Pointer position in shader pixels (origin bottom-left, like gl_FragCoord). */
  toPixels(e) {
    const rect = this.canvas.getBoundingClientRect();
    return [
      (e.clientX - rect.left) * (this.canvas.width / rect.width),
      (rect.bottom - e.clientY) * (this.canvas.height / rect.height)
    ];
  }
  onPointerDown = (e) => {
    const [x, y] = this.toPixels(e);
    this.mouse = [x, y, x, y];
    this.pointer.down(x, y, this.time);
    if (!this.playing) this.render();
  };
  onPointerMove = (e) => {
    const [x, y] = this.toPixels(e);
    this.pointer.move(x, y, this.time);
    if (this.mouse[2] <= 0 || e.buttons === 0) {
      if (!this.playing) this.render();
      return;
    }
    this.mouse = [x, y, this.mouse[2], this.mouse[3]];
    if (!this.playing) this.render();
  };
  onPointerEnter = (e) => {
    this.pointer.move(...this.toPixels(e), this.time);
    this.pointer.hover(true, this.time);
  };
  onPointerLeave = () => {
    this.pointer.hover(false, this.time);
  };
  onPointerUp = () => {
    this.pointer.up(this.time);
    if (this.mouse[2] > 0)
      this.mouse = [this.mouse[0], this.mouse[1], -this.mouse[2], -Math.abs(this.mouse[3])];
  };
  onLost = (e) => {
    e.preventDefault();
    this.shader = null;
    this.textures?.dispose();
    this.textures = null;
    this.onContextLost?.(true);
  };
  onRestored = () => {
    resetGlCaches();
    this.gl = createContext(this.canvas, true, this.alpha, true);
    this.textures = this.gl && this.textureCache(this.gl);
    this.setSource(this.source);
    this.onContextLost?.(false);
  };
};

// src/shader/frames.ts
var SILENT = new Float32Array(SPECTRUM_BINS);
var ShaderFrames = class {
  canvas;
  width;
  height;
  controls;
  gl;
  shader;
  textures;
  values;
  rendered = 0;
  lastTime = null;
  pixels;
  constructor(options) {
    const { source, values, width, height } = options;
    this.width = Math.max(1, Math.round(width));
    this.height = Math.max(1, Math.round(height));
    this.canvas = options.canvas ?? newCanvas(this.width, this.height);
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.values = values;
    const gl = createContext(this.canvas, true, Boolean(options.alpha));
    if (!gl) throw new Error("WebGL2 is not available in this browser.");
    this.gl = gl;
    this.controls = parseControls(source);
    const compiled = compileShader(gl, source, this.controls);
    if (!compiled.ok) {
      this.dispose();
      throw new ShaderCompileError(compiled.errors);
    }
    this.shader = compiled.shader;
    this.textures = new TextureCache(gl);
    this.syncTextures();
    this.pixels = new Uint8Array(this.width * this.height * 4);
  }
  /** Changes control values for the frames that follow. */
  setValues(values) {
    this.values = values;
    this.syncTextures();
  }
  /**
   * Draws a `<video>`, a canvas or a still picture (an `ImageBitmap`,
   * `VideoFrame` or `ImageData`) in the image control `name` instead of its
   * URL, as it is when `render` runs; `null` goes back to the URL. A still
   * uploads once: pass the next picture (or the same one again, after
   * changing its pixels) before the frame that should show it. See
   * {@link LiveSource}.
   */
  setLiveSource(name, source) {
    this.textures.setLive(name, source);
  }
  /**
   * Settles once every image the controls show has loaded, and every live
   * video has a frame. Rejects with an {@link ImageLoadError} when one
   * cannot be.
   */
  async ready() {
    await Promise.all([this.textures.ready(imageUrls(this.controls, this.values)), this.textures.liveReady()]);
  }
  /** Draws the frame at `time` seconds onto `canvas`. */
  render(time, options = {}) {
    const gl = this.context();
    const delta = options.delta ?? (this.lastTime === null ? 0 : time - this.lastTime);
    drawFrame(
      gl,
      this.shader,
      this.controls,
      this.values,
      {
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
      },
      this.textures
    );
    this.rendered += 1;
    this.lastTime = time;
  }
  /**
   * The last rendered frame as RGBA bytes, rows top down (as in `ImageData`;
   * WebGL itself reads bottom up). Pass `out` to reuse a buffer of
   * `width * height * 4` bytes.
   */
  readPixels(out) {
    const gl = this.context();
    const { width, height } = this;
    const target = out ?? new Uint8Array(width * height * 4);
    if (target.length !== width * height * 4) {
      throw new RangeError(`readPixels needs a buffer of ${width * height * 4} bytes.`);
    }
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, this.pixels);
    const row = width * 4;
    for (let y = 0; y < height; y++) {
      target.set(this.pixels.subarray((height - 1 - y) * row, (height - y) * row), y * row);
    }
    return target;
  }
  /**
   * The last rendered frame as an `ImageData` (see {@link FramePixels}):
   * RGBA, rows top down, ready for `putImageData`, a `VideoFrame` or an
   * encoder.
   */
  readImageData() {
    const data = new Uint8ClampedArray(this.width * this.height * 4);
    this.readPixels(data);
    if (typeof ImageData !== "undefined") return new ImageData(data, this.width, this.height);
    return { data, width: this.width, height: this.height, colorSpace: "srgb" };
  }
  /**
   * The last rendered frame as an `ImageBitmap`, which a Worker can transfer
   * to the page (`postMessage(bitmap, [bitmap])`) without copying, to draw
   * with `drawImage` or a `bitmaprenderer` context. Close it when done.
   */
  async toImageBitmap() {
    this.context();
    return createImageBitmap(this.canvas);
  }
  /** Releases the GL context now rather than at garbage collection (browsers cap live contexts). */
  dispose() {
    if (!this.gl) return;
    if (this.shader) this.gl.deleteProgram(this.shader.program);
    this.textures?.dispose();
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.gl = null;
  }
  syncTextures() {
    const urls = imageUrls(this.controls, this.values);
    this.textures.retain(urls);
    for (const url of urls) this.textures.request(url);
  }
  context() {
    if (!this.gl) throw new Error("These frames have been disposed.");
    if (this.gl.isContextLost()) throw new Error("The graphics context was lost.");
    return this.gl;
  }
};
function newCanvas(width, height) {
  if (typeof document !== "undefined") return document.createElement("canvas");
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(width, height);
  throw new Error("There is no canvas here: ShaderFrames needs a page or a Worker with OffscreenCanvas.");
}

// src/scene/assets.ts
function sceneAssets(scene) {
  const refs = /* @__PURE__ */ new Map();
  scene.shots.forEach((shot, i) => {
    for (const layer of Array.isArray(shot?.layers) ? shot.layers : []) {
      if (!isAsset(layer?.subject)) continue;
      const shots = refs.get(layer.subject.asset) ?? [];
      if (!shots.includes(i)) shots.push(i);
      refs.set(layer.subject.asset, shots);
    }
  });
  return refs;
}
var isResolved = (value) => {
  if (!value || typeof value !== "object") return false;
  const v = value;
  return typeof v.svg === "string" && !!v.svg || typeof v.image === "string" && !!v.image;
};
async function resolveAsset(ref, resolve) {
  let found;
  try {
    found = await resolve(ref);
  } catch (error) {
    return `The asset "${ref}" could not be loaded (${error instanceof Error ? error.message : String(error)}).`;
  }
  if (found === void 0) return `The host's asset library has no asset "${ref}"; check the reference, or use an { "image" }, { "svg" } or { "slot" } subject instead.`;
  if (!isResolved(found)) return `The asset "${ref}" resolved to something that is not { svg } or { image }; the host's resolver must give one of those.`;
  return "svg" in found && typeof found.svg === "string" ? { svg: found.svg } : { image: found.image };
}
async function resolveSceneAssets(scene, resolve) {
  const refs = sceneAssets(scene);
  if (!refs.size) return { scene, issues: [] };
  const issues = [];
  const found = /* @__PURE__ */ new Map();
  for (const [ref, shots2] of refs) {
    const result = resolve ? await resolveAsset(ref, resolve) : `The layer's subject is the asset "${ref}", but no asset resolver was given; pass resolveAsset (the host's library), or use an { "image" }, { "svg" } or { "slot" } subject instead.`;
    if (typeof result === "string") for (const shot of shots2) issues.push({ shot: shot + 1, message: result });
    else found.set(ref, result);
  }
  const shots = scene.shots.map((shot) => {
    if (!Array.isArray(shot?.layers) || !shot.layers.some((l) => isAsset(l?.subject) && found.has(l.subject.asset))) return shot;
    return { ...shot, layers: shot.layers.map((l) => isAsset(l?.subject) && found.has(l.subject.asset) ? { ...l, subject: found.get(l.subject.asset) } : l) };
  });
  return { scene: { ...scene, shots }, issues };
}

// src/scene/plan-types.ts
var SCENE_PLAN_VERSION = 1;
function keyAt(keys, ms) {
  let lo = 0;
  let hi = keys.length - 1;
  let found;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    if (keys[mid].ms <= ms) {
      found = keys[mid];
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}
function planLayerOpacity(layer, ms) {
  if (ms < layer.startMs || ms >= layer.endMs) return 0;
  if (!(layer.fade > 0)) return layer.opacity;
  return layer.opacity * Math.min(1, (ms - layer.startMs) / layer.fade, (layer.endMs - ms) / layer.fade);
}

// src/scene/plan.ts
var RecordingBoard = class extends MemorySceneBoard {
  elementKeys = /* @__PURE__ */ new Map();
  layerTracks = /* @__PURE__ */ new Map();
  last = /* @__PURE__ */ new Map();
  setLayers(layers, ms) {
    super.setLayers(layers);
    const now = new Map(this.elements().map((e) => [e.id, e]));
    for (const id of /* @__PURE__ */ new Set([...this.last.keys(), ...now.keys()])) {
      const el = now.get(id);
      const json = el ? JSON.stringify(el) : "null";
      if (this.last.get(id) === json || !el && !this.last.has(id)) continue;
      const keys = this.elementKeys.get(id) ?? [];
      keys.push({ ms, element: el ? { ...el } : null });
      this.elementKeys.set(id, keys);
      if (el) this.last.set(id, json);
      else this.last.delete(id);
    }
    for (const layer of layers) {
      const changed = Object.fromEntries(Object.entries(layer.values).filter(([k, v]) => typeof v === "number" && layer.layer.values?.[k] !== v));
      if (!Object.keys(changed).length) continue;
      const track = this.layerTracks.get(layer.key) ?? [];
      if (JSON.stringify(track.at(-1)?.values) !== JSON.stringify(changed)) track.push({ ms, values: changed });
      this.layerTracks.set(layer.key, track);
    }
  }
};
function imageControlFor(meta, kind) {
  const images = meta.inputs.images;
  const slot = kind === "text" ? images.find((x) => x.wants !== "picture") : kind === "video" ? images.find((x) => x.wants === "picture") : images[0];
  return slot?.name;
}
function resolved(controls, preset, values, leaveOut) {
  const merged = { ...preset, ...values };
  return Object.fromEntries(controls.filter((c) => !leaveOut.includes(c.name)).map((c) => [c.name, controlValue(c, merged)]));
}
async function scenePlan(given, options = {}) {
  const assets = await resolveSceneAssets(given, options.resolveAsset);
  const scene = assets.scene;
  const fps = options.fps ?? 30;
  const stage = sceneStage(scene);
  const timeline = sceneTimeline(scene);
  const notes = assets.issues.map((i) => `Shot ${i.shot}: ${i.message}`);
  const board = new RecordingBoard(stage);
  const clock = new ManualClock();
  let done = false;
  const played = playScene(scene, board, clock, options.subjects ? { subjects: options.subjects } : {}).finally(() => done = true);
  for (let i = 0; i < 1e5 && !done; i++) await clock.advance(50);
  await played;
  const ids = /* @__PURE__ */ new Set();
  for (const t of timeline.layers) if (typeof t.layer.effect === "string") ids.add(t.layer.effect);
  for (const t of timeline.transitions) ids.add(t.transition.effect);
  const lazy = ids.size ? await import("@pixerate/flair/catalog/lazy") : void 0;
  const effects = /* @__PURE__ */ new Map();
  for (const id of ids) {
    const meta = lazy.getEffectMeta(id);
    if (!meta || meta.kind === "camera" || meta.kind === "timing" || meta.kind === "text-treatment") {
      notes.push(`There is no catalog effect "${id}" for a layer; it is left out.`);
      continue;
    }
    effects.set(id, { meta, def: await lazy.loadEffect(id) });
  }
  const { renderVectorEffect } = await import("./types-NWI32AH3.js");
  const presetOf = (def, name) => typeof name === "string" ? def.presets?.find((p) => p.name === name)?.values : void 0;
  const fill = (subject) => {
    if (isSlot(subject)) return options.subjects?.[subject.slot] ?? subject;
    if (isAsset(subject)) return void 0;
    return subject;
  };
  const layers = [];
  for (const t of timeline.layers) {
    const { layer } = t;
    const subject = fill(layer.subject);
    const kind = subject && !isSlot(subject) ? subjectKind(subject) : void 0;
    let draw;
    if (typeof layer.source === "string") {
      const controls = parseControls(layer.source);
      const images = controls.filter((c) => c.type === "sampler2D");
      const subjectControl = subject ? images[0]?.name : void 0;
      draw = { kind: "shader", source: layer.source, values: resolved(controls, void 0, layer.values, subjectControl ? [subjectControl] : []), transparent: false, ...subjectControl ? { subjectControl } : {} };
    } else if (typeof layer.effect === "string") {
      const found = effects.get(layer.effect);
      if (!found) continue;
      const { meta, def } = found;
      const spec = meta.inputs.items;
      let itemValues = {};
      if (spec && Array.isArray(layer.items)) {
        const filled = montageValues(def.id, spec, layer.items);
        if (!filled.ok) notes.push(`Layer "${t.key}"'s items are left out: ${filled.issues.join(" ")}`);
        else {
          itemValues = filled.values;
          if (layer.items.length > filled.shown && spec.cycle === "swap") notes.push(`Layer "${t.key}" shows the first ${filled.shown} of its ${layer.items.length} items (a scene does not rotate them in); give later shots their own layers for the rest.`);
          if (spec.cycle === "carousel" && layer.items.length > 2) notes.push(`Layer "${t.key}" swaps between its first 2 of ${layer.items.length} items (a scene does not rotate them in); give later shots their own layers for the rest.`);
        }
      }
      if (def.kind === "shader") {
        const subjectControl = subject ? imageControlFor(meta, kind ?? "image") : void 0;
        draw = {
          kind: "shader",
          effect: def.id,
          source: def.source,
          values: resolved(meta.controls, presetOf(def, layer.preset), { ...layer.values, ...itemValues }, subjectControl ? [subjectControl] : []),
          transparent: !!def.transparent,
          ...subjectControl ? { subjectControl } : {}
        };
      } else if (def.kind === "vector") {
        const values = resolved(meta.controls, presetOf(def, layer.preset), { ...layer.values, ...itemValues }, []);
        if (kind === "text") {
          const copy = meta.inputs.texts.find((x) => x.holds === "copy");
          if (copy) values[copy.name] = subject.text;
        } else if (isSlot(subject)) notes.push(`Layer "${t.key}" takes its words from the slot "${subject.slot}", which was not filled when the plan was made; it shows its default words.`);
        draw = { kind: "vector", effect: def.id, motion: renderVectorEffect(def, values), holdMs: def.hold ?? 600 };
      }
    } else {
      draw = { kind: "picture" };
    }
    if (!draw) continue;
    if (isSlot(subject)) notes.push(`Layer "${t.key}" shows the slot "${subject.slot}", which the player fills (it was not given when the plan was made).`);
    let timing;
    const retime = layerTiming(layer);
    if (retime) {
      const effect = getTimingEffect(retime.effect);
      const checked = effect && timingValues(effect, { ...retime.preset !== void 0 ? { preset: retime.preset } : {}, ...retime.values ? { values: retime.values } : {} });
      if (!effect) notes.push(`Layer "${t.key}" names "${retime.effect}" as its timing, which is not a timing effect; its video plays as it is.`);
      else if (kind !== void 0 && kind !== "video") notes.push(`Layer "${t.key}" retimes its subject with "${effect.id}", but the subject is not a video; it is shown as it is.`);
      else {
        if (checked.issues.length) notes.push(`Layer "${t.key}"'s timing: ${checked.issues.join(" ")} Those values keep their defaults.`);
        timing = { effect: effect.id, values: checked.values };
      }
    }
    const place = layer.rect ? { rect: { ...layer.rect } } : layer.ids ? { ids: [...layer.ids], padding: layer.padding ?? 0 } : { screen: true };
    const tracks = board.layerTracks.get(t.key);
    layers.push({
      key: t.key,
      shot: t.shot,
      role: t.role,
      startMs: t.startMs,
      endMs: t.endMs,
      opacity: typeof layer.opacity === "number" ? layer.opacity : 1,
      fade: typeof layer.fade === "number" ? layer.fade : 0,
      place,
      draw,
      ...subject !== void 0 ? { subject } : {},
      ...timing ? { timing } : {},
      ...tracks?.length ? { tracks } : {}
    });
  }
  const transitions = [];
  for (const t of timeline.transitions) {
    const found = effects.get(t.transition.effect);
    if (!found || found.def.kind !== "shader") continue;
    const { meta, def } = found;
    const values = resolved(meta.controls, presetOf(def, t.transition.preset), t.transition.values, [TRANSITION_CONTROLS.from, TRANSITION_CONTROLS.to]);
    values[TRANSITION_CONTROLS.animate] = false;
    transitions.push({
      shot: t.shot,
      startMs: t.startMs,
      ms: t.ms,
      draw: { kind: "shader", effect: def.id, source: def.source, values, transparent: !!def.transparent },
      controls: TRANSITION_CONTROLS
    });
  }
  let title;
  let caption;
  const shots = timeline.shots.map((entry) => {
    title = entry.shot.title ?? title;
    caption = entry.shot.caption ?? caption;
    return { index: entry.index, startMs: entry.startMs, moveMs: entry.moveMs, holdMs: entry.holdMs, ...title !== void 0 ? { title } : {}, ...caption !== void 0 ? { caption } : {} };
  });
  return {
    version: SCENE_PLAN_VERSION,
    name: scene.name,
    ...scene.title ? { title: scene.title } : {},
    stage,
    durationMs: timeline.durationMs,
    fps,
    shots,
    camera: cameraSamples(scene, fps, 1).map((s) => ({ ms: Math.round(s.frame / fps * 1e3 * 1e3) / 1e3, view: s.view })),
    elements: [...board.elementKeys].map(([id, keys]) => ({ id, keys })),
    layers,
    transitions,
    notes
  };
}

export {
  SCROLL_SMOOTHING,
  SCROLL_SETTLE,
  viewportProgress,
  ScrollTracker,
  holdsStill,
  ShaderRenderer,
  ShaderFrames,
  sceneAssets,
  resolveAsset,
  resolveSceneAssets,
  SCENE_PLAN_VERSION,
  keyAt,
  planLayerOpacity,
  scenePlan
};
//# sourceMappingURL=chunk-CUCZRZWJ.js.map