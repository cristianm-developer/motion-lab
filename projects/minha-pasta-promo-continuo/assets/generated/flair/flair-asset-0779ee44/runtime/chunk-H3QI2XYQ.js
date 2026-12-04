import {
  drawsAlpha,
  effectControls,
  effectDefaults,
  effectInputs,
  shaderRestTime
} from "./chunk-XSFVJR3T.js";
import {
  LiveAudio,
  PointerTracker,
  SvgPlayer,
  compileShader,
  createContext,
  drawFrame,
  premultiplyOutput,
  resetGlCaches,
  svgDuration
} from "./chunk-G3RBAWRF.js";
import {
  TextureCache,
  preloadImages
} from "./chunk-N655O43C.js";
import {
  DEVICE_KINDS,
  deviceIndex
} from "./chunk-3YXC54DP.js";
import {
  CAMERA_PREVIEW_SOURCE,
  cameraPreviewLength,
  cameraPreviewValues
} from "./chunk-EZREE25N.js";
import {
  effectUi,
  loadEffect,
  uiValues
} from "./chunk-TJPJVTLC.js";
import {
  renderVectorEffect
} from "./chunk-G2HJ4IKN.js";
import {
  imageUrls,
  parseControls
} from "./chunk-ZIHP7NDO.js";
import {
  SAMPLE_IMAGES,
  svgMarkupUrl,
  textImage
} from "./chunk-L6W37QMS.js";

// src/scene/assets.ts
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

// src/embed/montage.ts
function orderOf(n, shuffle) {
  const order = Array.from({ length: n }, (_, i) => i);
  if (shuffle)
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  return order;
}
function startMontage(def, host, options = {}) {
  const spec = def.items;
  const n = host.items.length;
  const order = orderOf(n, options.shuffle ?? false);
  const loop = options.loop ?? true;
  const itemMs = (i) => Math.max(200, host.items[i]?.duration ?? options.itemDuration ?? 2500);
  const overlap = Math.max(0, options.overlap ?? 700);
  const shown = /* @__PURE__ */ new Set();
  const pauseVideo = options.pauseOffscreenVideo ?? true;
  const syncVideos = () => {
    if (!pauseVideo) return;
    host.items.forEach((item, i) => {
      const v = item.video;
      if (!v || typeof v.play !== "function") return;
      if (shown.has(i)) void v.play()?.catch?.(() => void 0);
      else v.pause();
    });
  };
  const preload = (i) => {
    const url = host.items[i]?.url;
    if (url) void preloadImages([url]).catch(() => void 0);
  };
  if (spec.cycle === "carousel") {
    const [from, to] = spec.slots;
    const progress = spec.progress;
    let at = 0;
    host.fill(from, order[0]);
    host.fill(to, order[1 % n]);
    shown.add(order[0]);
    syncVideos();
    if (n < 2) return () => void 0;
    let phase = "hold";
    let elapsed2 = 0;
    let last2 = 0;
    let raf2 = 0;
    let stopped2 = false;
    const frame2 = (now) => {
      if (stopped2) return;
      raf2 = requestAnimationFrame(frame2);
      const dt = last2 ? Math.min(now - last2, 100) : 0;
      last2 = now;
      if (!host.playing()) return;
      elapsed2 += dt;
      const cur = order[at];
      const next = order[(at + 1) % n];
      if (phase === "hold" && elapsed2 >= itemMs(cur)) {
        if (!loop && at >= n - 1) return stop2();
        phase = "change";
        elapsed2 = 0;
        shown.add(next);
        syncVideos();
        options.onItem?.(next);
      }
      if (phase === "change") {
        const p = overlap ? Math.min(1, elapsed2 / overlap) : 1;
        if (progress) host.set({ [progress]: p });
        if (p >= 1) {
          at = (at + 1) % n;
          shown.delete(cur);
          host.fill(from, next);
          host.fill(to, order[(at + 1) % n]);
          if (progress) host.set({ [progress]: 0 });
          syncVideos();
          phase = "hold";
          elapsed2 = 0;
        }
      }
    };
    const stop2 = () => {
      stopped2 = true;
      cancelAnimationFrame(raf2);
    };
    raf2 = requestAnimationFrame(frame2);
    return stop2;
  }
  const slots = spec.slots;
  const count = Math.min(n, slots.length);
  const inSlot = order.slice(0, count);
  inSlot.forEach((item, s) => host.fill(slots[s], item));
  for (let s = count; s < slots.length; s++) host.fill(slots[s], -1);
  inSlot.forEach((i) => shown.add(i));
  syncVideos();
  if (n <= slots.length) return () => void 0;
  let nextAt = count;
  let step = 0;
  let elapsed = 0;
  let last = 0;
  let raf = 0;
  let stopped = false;
  preload(order[nextAt % n]);
  const frame = (now) => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (!host.playing()) return;
    elapsed += dt;
    const slot = step % count;
    if (elapsed < itemMs(inSlot[slot])) return;
    if (!loop && nextAt >= n) return stop();
    const item = order[nextAt % n];
    shown.delete(inSlot[slot]);
    inSlot[slot] = item;
    shown.add(item);
    host.fill(slots[slot], item);
    syncVideos();
    options.onItem?.(item);
    nextAt++;
    step++;
    elapsed = 0;
    preload(order[nextAt % n]);
  };
  const stop = () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
  raf = requestAnimationFrame(frame);
  return stop;
}

// src/embed/mount.ts
var META_KEYS = /* @__PURE__ */ new Set(["font", "weight", "device", "label", "focus", "duration"]);
var kindOf = (subject) => Object.keys(subject).find((k) => !META_KEYS.has(k));
var svgUrl = svgMarkupUrl;
function pick(slots, wanted, name, effect, what) {
  const slot = name ? slots.find((s) => s.name === name) : slots.find(wanted);
  if (!slot) {
    const names = slots.map((s) => s.name).join(", ");
    throw new Error(
      name ? `"${effect.id}" has no control "${name}" for ${what}${names ? `; it has ${names}` : ""}.` : `"${effect.id}" takes no ${what}; see effectInputs(effect).accepts, or findEffects({ accepts: [...] }) for effects that do.`
    );
  }
  return slot;
}
function subjectValues(effect, subject, slot) {
  if (effect.items && slot === void 0) return itemValues(effect, Array.isArray(subject) ? subject : [subject]);
  const out = { values: {}, live: {} };
  const inputs = effectInputs(effect);
  const used = /* @__PURE__ */ new Set();
  if (effect.kind === "text-treatment")
    throw new Error(`"${effect.id}" is a text treatment: it draws over a host's own text, so it takes no subject. Put it over your text with mountTextTreatment(container, "${effect.id}") and play stages over rangeRects(range, container); mountEffect plays its scripted preview on a paragraph of its own.`);
  for (const s of Array.isArray(subject) ? subject : [subject]) {
    const kind = kindOf(s);
    if (kind === "asset")
      throw new Error(`The subject is the asset "${s.asset}", which only the host's library can turn into artwork; pass resolveAsset to mountEffect, or resolve it first with resolveSubject().`);
    const free = (slots) => slots.filter((x) => !used.has(x.name));
    if (kind === "audio") {
      if (!inputs.accepts.includes("audio"))
        throw new Error(`"${effect.id}" does not react to sound; findEffects({ accepts: ["audio"] }) lists the effects that do.`);
      out.audio = s.audio;
      continue;
    }
    if (kind === "path" || kind === "text" && effect.kind === "vector") {
      const holds = kind === "path" ? "path" : "copy";
      const text = pick(free(inputs.texts), (t) => t.holds === holds, slot, effect, kind === "path" ? "path data" : "text");
      out.values[text.name] = kind === "path" ? s.path : s.text;
      used.add(text.name);
      continue;
    }
    if (effect.kind === "timing" && kind !== "video")
      throw new Error(`"${effect.id}" is a timing effect: it retimes video footage, so give it { video: videoElement }, not ${{ svg: "an SVG", image: "an image", text: "words" }[kind]}.`);
    if (effect.kind === "vector")
      throw new Error(`"${effect.id}" is a vector effect: it draws its own picture and takes words or path data (${inputs.accepts.join(", ") || "nothing"}), not ${{ svg: "an SVG", image: "an image", video: "a video" }[kind]}.`);
    const wanted = (x) => kind === "text" ? x.wants !== "picture" : kind === "video" ? x.wants === "picture" : true;
    const image = pick(free(inputs.images), wanted, slot, effect, kind === "text" ? "text" : `${kind === "svg" ? "SVG" : kind}`);
    used.add(image.name);
    if (kind === "video") {
      if (!inputs.accepts.includes("video")) throw new Error(`"${effect.id}" is not made for video (video: "${inputs.video}"); give it a picture.`);
      out.live[image.name] = s.video;
    } else if (kind === "text") {
      const t = s;
      out.values[image.name] = textImage(t.text, { ...t.font ? { font: t.font } : {}, ...t.weight !== void 0 ? { weight: t.weight } : {} });
    } else out.values[image.name] = kind === "svg" ? svgUrl(s.svg) : s.image;
  }
  return out;
}
function itemValues(effect, items) {
  const spec = effect.items;
  if (items.length < spec.min || items.length > spec.max)
    throw new Error(`"${effect.id}" is a montage that takes ${spec.min} to ${spec.max} items (pictures, videos or SVGs); it was given ${items.length}.`);
  const plain = { ...effect, items: void 0 };
  const out = { values: {}, live: {} };
  items.forEach((item, i) => {
    const kind = kindOf(item);
    if (kind !== "image" && kind !== "video" && kind !== "svg" && kind !== "asset")
      throw new Error(`"${effect.id}" is a montage: its items are pictures, videos or SVGs ({ image }, { video }, { svg }), but item ${i + 1} is ${kind === "text" ? "words" : `a ${kind}`}.`);
    const device = item.device;
    if (device !== void 0 && deviceIndex(device) === void 0)
      throw new Error(`Item ${i + 1} names the device ${JSON.stringify(device)}; devices are ${DEVICE_KINDS.join(", ")}.`);
  });
  if (spec.cycle === "repeat") {
    out.values[spec.list] = JSON.stringify(items.map((item, i) => vectorItem(effect, item, i)));
    return out;
  }
  const fill = (slot, item) => {
    const one = subjectValues(plain, item, slot);
    Object.assign(out.values, one.values);
    Object.assign(out.live, one.live);
    const device = item.device;
    const at = spec.slots.indexOf(slot);
    const control = spec.devices?.[at];
    if (control && device) out.values[control] = deviceIndex(device);
  };
  if (spec.cycle === "carousel") {
    fill(spec.slots[0], items[0]);
    fill(spec.slots[1], items[1 % items.length]);
    if (spec.progress) out.values[spec.progress] = 0;
    if (effectControls(effect).some((c) => c.name === "uAnimate")) out.values.uAnimate = false;
  } else {
    spec.slots.forEach((slot, i) => {
      if (i < items.length) fill(slot, items[i]);
    });
  }
  if (spec.count) out.values[spec.count] = Math.min(items.length, spec.slots.length);
  return out;
}
function vectorItem(effect, item, i) {
  const label = item.label;
  const out = label !== void 0 ? { label } : {};
  if ("svg" in item) return { href: svgUrl(item.svg), ...out };
  if ("image" in item) {
    if (/^data:image\//i.test(item.image.trim())) return { href: item.image.trim(), ...out };
    throw new Error(`Item ${i + 1} of "${effect.id}" is the picture ${JSON.stringify(item.image.slice(0, 80))}; "${effect.id}" is a vector montage, drawn inside an SVG, which shows only pictures given as data:image/\u2026 URLs. Give it the SVG markup ({ svg }) or a data: URL, or use a shader montage for pictures by URL (findEffects({ category: "montage", kind: "shader" })).`);
  }
  if ("asset" in item) throw new Error(`Item ${i + 1} is the asset "${item.asset}", which only the host's library can turn into artwork; pass resolveAsset to mountEffect, or resolve it first with resolveSubject().`);
  throw new Error(`Item ${i + 1} of "${effect.id}" is a video; "${effect.id}" is a vector montage, which shows SVGs and data:image/\u2026 pictures, not video.`);
}
var asList = (subject) => Array.isArray(subject) ? subject : [subject];
var hasAsset = (subject) => !!subject && asList(subject).some((s) => "asset" in s);
async function resolveSubject(subject, resolve) {
  const out = [];
  for (const s of asList(subject)) {
    if (!("asset" in s)) {
      out.push(s);
      continue;
    }
    const found = await resolveAsset(s.asset, resolve);
    if (typeof found === "string") throw new Error(found);
    out.push(found);
  }
  return Array.isArray(subject) ? out : out[0];
}
function resolvingAssets(mounted, resolve, first) {
  const set = mounted.setSubject.bind(mounted);
  const ready = mounted.ready.bind(mounted);
  const transition = mounted.transitionTo?.bind(mounted);
  let pending = Promise.resolve();
  const take = (subject) => {
    pending = resolveSubject(subject, resolve).then(set);
    pending.catch(() => void 0);
  };
  if (first) take(first);
  mounted.setSubject = (subject) => hasAsset(subject) ? take(subject) : set(subject);
  mounted.ready = async () => {
    await pending;
    await ready();
  };
  if (transition) mounted.transitionTo = async (next, options) => transition("asset" in next ? await resolveSubject(next, resolve) : next, options);
  return mounted;
}
function mountDefinition(host, def, options = {}, kinds) {
  if (options.resolveAsset) {
    const { resolveAsset: resolveAsset2, subject, ...rest } = options;
    const first = hasAsset(subject) ? subject : void 0;
    const mounted = mountDefinition(host, def, first ? rest : { ...rest, ...subject ? { subject } : {} }, kinds);
    return resolvingAssets(mounted, resolveAsset2, first);
  }
  let values = { ...effectDefaults(def, { ...options.preset ? { preset: options.preset } : {}, ...options.values ? { values: options.values } : {} }) };
  let live = {};
  let audio;
  const apply = (subject) => {
    if (!subject) return;
    const s = subjectValues(def, subject);
    values = { ...values, ...s.values };
    live = s.live;
    audio = s.audio;
  };
  apply(options.subject);
  if (def.kind === "camera") return mountCameraMove(host, def, values, live, options);
  if (def.kind === "text-treatment") {
    if (!kinds) throw new Error(`"${def.id}" is a text treatment, which this entry does not preview; use @pixerate/flair/embed.`);
    const preview = kinds.previewTextTreatment(host, def, {
      values,
      ...options.loop !== void 0 && { loop: options.loop },
      ...options.autoplay !== void 0 && { autoplay: options.autoplay },
      ...options.reducedMotion && { reducedMotion: options.reducedMotion }
    });
    if (options.className) preview.element.className += ` ${options.className}`;
    return {
      effect: def,
      element: preview.element,
      setSubject: (subject) => void subjectValues(def, subject),
      setValues: (next) => preview.setValues(next),
      play: () => preview.play(),
      pause: () => preview.pause(),
      dispose: () => preview.dispose(),
      ready: () => Promise.resolve()
    };
  }
  if (def.kind === "timing") {
    if (!kinds) throw new Error(`"${def.id}" is a timing effect, which this entry does not mount; use @pixerate/flair/embed.`);
    const timing = kinds.mountTiming(host, def, values, live, options);
    return {
      effect: def,
      element: timing.element,
      setSubject(subject) {
        timing.setLive(subjectValues(def, subject).live);
      },
      setValues: (next) => timing.setValues(next),
      play: () => timing.play(),
      pause: () => timing.pause(),
      dispose: () => timing.dispose(),
      ready: () => timing.ready()
    };
  }
  if (def.kind === "shader") {
    const still2 = holdsStill(options.reducedMotion);
    const ui2 = effectUi(def);
    if (!ui2 && (options.data || options.state)) throw new Error(`"${def.id}" is not offered as a UI component, so it takes no data or state; give it values instead (UI_HINTS lists the effects that are).`);
    if (ui2 && options.state) throw new Error(`"${def.id}" (${ui2.ui.implements}) has no controlled state; give it data instead.`);
    let base = values;
    let data = {};
    const fill = (next) => {
      const input = uiValues(def, next);
      data = next;
      values = { ...base, ...input.values };
    };
    if (ui2) fill(options.data ?? {});
    const isOneShot = !def.items && options.loop === false && ("uProgress" in values || "uAnimate" in values);
    if (isOneShot) {
      if ("uAnimate" in values) values.uAnimate = false;
      if ("uProgress" in values) values.uProgress = still2 ? 1 : 0;
    }
    const renderer = new ShaderRenderer(host, {
      alpha: drawsAlpha(def),
      autoplay: isOneShot ? false : options.autoplay ?? true,
      pauseWhenHidden: options.pauseWhenHidden ?? true,
      reducedMotion: still2 ? "always" : "never",
      restTime: shaderRestTime(def) ?? 0,
      ...options.playOnEnter !== void 0 ? { playOnEnter: options.playOnEnter } : {},
      ...options.className ? { className: options.className } : {}
    });
    renderer.setSource(def.source);
    renderer.setValues(values);
    const describe = () => {
      if (ui2) describeUi(renderer.canvas, ui2, values, data, options.label);
    };
    describe();
    let stopMontage = () => {
    };
    const runMontage = (subject) => {
      stopMontage();
      stopMontage = () => {
      };
      if (!def.items || still2 || !subject) return;
      const list = asList(subject);
      const plain = { ...def, items: void 0 };
      const spec = def.items;
      const items = list.map((item) => ({
        ..."image" in item ? { url: item.image } : {},
        ..."video" in item ? { video: item.video } : {},
        ...item.duration !== void 0 ? { duration: item.duration } : {}
      }));
      stopMontage = startMontage(
        def,
        {
          items,
          fill(slot, index) {
            if (index < 0) return;
            const item = list[index];
            const one = subjectValues(plain, item, slot);
            const device = item.device;
            const control = spec.devices?.[spec.slots.indexOf(slot)];
            values = { ...values, ...one.values, ...control && device ? { [control]: deviceIndex(device) } : {} };
            renderer.setLiveSource(slot, one.live[slot] ?? null);
            renderer.setValues(values);
          },
          set(next) {
            values = { ...values, ...next };
            renderer.setValues(values);
          },
          playing: () => renderer.playing
        },
        options
      );
    };
    runMontage(options.subject);
    const setLive = (previous) => {
      for (const name of Object.keys(previous)) if (!(name in live)) renderer.setLiveSource(name, null);
      for (const [name, source] of Object.entries(live)) renderer.setLiveSource(name, source);
    };
    setLive({});
    if (audio) renderer.setAudioSource(audio);
    let tweenRaf = 0;
    const cancelTween = () => {
      if (tweenRaf) {
        cancelAnimationFrame(tweenRaf);
        tweenRaf = 0;
      }
    };
    let observer;
    const playOneShot = () => {
      cancelTween();
      if (still2) return;
      const defDuration = "duration" in def && typeof def.duration === "number" ? def.duration : void 0;
      const dur = options.duration ?? (defDuration ?? 2500);
      const startTime = performance.now();
      renderer.play();
      const frame = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / dur);
        values = { ...values, uProgress: t };
        renderer.setValues(values);
        if (t < 1) {
          tweenRaf = requestAnimationFrame(frame);
        } else {
          tweenRaf = 0;
          renderer.pause();
        }
      };
      tweenRaf = requestAnimationFrame(frame);
    };
    if (isOneShot && (options.autoplay ?? true)) {
      if (options.playOnEnter && typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(([entry]) => {
          if (entry?.isIntersecting) {
            observer?.disconnect();
            observer = void 0;
            playOneShot();
          }
        });
        observer.observe(renderer.canvas);
      } else {
        playOneShot();
      }
    }
    const transitionTo = async (nextSubject, transitionOptions) => {
      cancelTween();
      const currentTo = values.uTo;
      const nextUrl = "image" in nextSubject ? nextSubject.image : "";
      if (nextUrl) {
        await preloadImages([nextUrl]);
      }
      values = {
        ...values,
        ...currentTo ? { uFrom: currentTo } : {},
        ...nextUrl ? { uTo: nextUrl } : {},
        uAnimate: false,
        uProgress: 0
      };
      renderer.setValues(values);
      await renderer.ready();
      if (still2) {
        values = { ...values, uProgress: 1 };
        renderer.setValues(values);
        return;
      }
      const dur = transitionOptions?.duration ?? options.duration ?? 1e3;
      const easing = transitionOptions?.easing ?? ((t) => t);
      const startTime = performance.now();
      renderer.play();
      return new Promise((resolve) => {
        const step = (now) => {
          const elapsed = now - startTime;
          const p = Math.min(1, elapsed / dur);
          values = { ...values, uProgress: easing(p) };
          renderer.setValues(values);
          if (p < 1) {
            tweenRaf = requestAnimationFrame(step);
          } else {
            tweenRaf = 0;
            resolve();
          }
        };
        tweenRaf = requestAnimationFrame(step);
      });
    };
    return {
      effect: def,
      element: renderer.canvas,
      renderer,
      setSubject(subject) {
        const before = live;
        const heard = audio;
        apply(subject);
        renderer.setValues(values);
        setLive(before);
        if (audio !== heard) renderer.setAudioSource(audio ?? null);
        runMontage(subject);
      },
      setValues(next) {
        base = { ...base, ...next };
        values = { ...values, ...next };
        renderer.setValues(values);
        describe();
      },
      ...ui2 && {
        setData(next) {
          fill({ ...data, ...next });
          renderer.setValues(values);
          describe();
        }
      },
      play() {
        if (isOneShot) playOneShot();
        else renderer.play();
      },
      pause() {
        cancelTween();
        renderer.pause();
      },
      dispose() {
        cancelTween();
        stopMontage();
        observer?.disconnect();
        renderer.dispose();
      },
      ready: () => renderer.ready(),
      transitionTo
    };
  }
  const ui = effectUi(def);
  if (ui) return mountComponent(host, def, ui, values, options);
  if (options.data || options.state) throw new Error(`"${def.id}" is not offered as a UI component, so it takes no data or state; give it values instead (UI_HINTS lists the effects that are).`);
  let player;
  const still = holdsStill(options.reducedMotion);
  const build = () => {
    player?.dispose();
    player = new SvgPlayer(host, renderVectorEffect(def, values), {
      hold: def.hold,
      ...options.loop !== void 0 ? { loop: options.loop } : {},
      ...options.playOnEnter !== void 0 ? { playOnEnter: options.playOnEnter } : {},
      ...options.duration !== void 0 ? { duration: options.duration } : {},
      ...def.trigger ? { trigger: def.trigger } : {},
      autoplay: !still && (options.autoplay ?? true),
      pauseWhenHidden: options.pauseWhenHidden ?? true
    });
    if (options.className) player.view.element.className = options.className;
    if (still && !def.trigger) player.settle();
  };
  build();
  return {
    effect: def,
    get element() {
      return player.view.element;
    },
    get player() {
      return player;
    },
    setSubject(subject) {
      apply(subject);
      build();
    },
    setValues(next) {
      values = { ...values, ...next };
      build();
    },
    play: () => {
      if (!still) player.play();
    },
    pause: () => player.pause(),
    dispose: () => player.dispose(),
    ready: async () => {
    }
  };
}
var KEYS = { " ": "Space", Spacebar: "Space", Enter: "Enter" };
function describeUi(el, hint, values, data, label) {
  const contract = hint.ui.contract ?? {};
  const a11y = contract.a11y;
  if (a11y?.role) el.setAttribute("role", a11y.role);
  if (a11y && Object.keys(a11y.keyboard ?? {}).length) el.tabIndex = 0;
  const name = a11y?.labelFrom === "prop" ? values[hint.bindings.props.label ?? ""] : a11y?.labelFrom === "aria-label" ? label : void 0;
  if (typeof name === "string" && name) el.setAttribute("aria-label", name);
  if (hint.bindings.progress) {
    const value = data.value;
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");
    if (typeof value === "number") el.setAttribute("aria-valuenow", String(Math.round(value * 100)));
    else el.removeAttribute("aria-valuenow");
    return;
  }
  const valueControl = hint.bindings.props.value;
  if (valueControl !== void 0 && typeof values[valueControl] === "number") {
    const maxControl = hint.bindings.props.max;
    const schemaMax = contract.props?.properties?.value?.maximum;
    const max = maxControl !== void 0 && typeof values[maxControl] === "number" ? values[maxControl] : schemaMax ?? 100;
    const unit = hint.bindings.props.unit !== void 0 ? values[hint.bindings.props.unit] : void 0;
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", String(max));
    el.setAttribute("aria-valuenow", String(values[valueControl]));
    if (typeof unit === "string" && unit) el.setAttribute("aria-valuetext", `${values[valueControl]}${unit}`);
  }
}
function mountComponent(host, def, hint, initial, options) {
  const contract = hint.ui.contract ?? {};
  const a11y = contract.a11y;
  const still = holdsStill(options.reducedMotion);
  const [flag] = Object.entries(hint.bindings.state ?? {}).find(([, b]) => b.interaction === "click") ?? [];
  const event = contract.state?.find((s) => s.name === flag)?.event;
  let base = initial;
  let data = {};
  let values = initial;
  const fill = (next) => {
    const input = uiValues(def, next);
    data = next;
    values = { ...base, ...input.values };
    return input.state;
  };
  const given = fill(options.data ?? {});
  const controlled = !!flag && options.state !== void 0 && flag in options.state;
  let on = flag ? Boolean((controlled ? options.state[flag] : given[flag]) ?? false) : false;
  const emit = (name, detail) => options.onEvent?.(name, detail);
  let player;
  const step = () => {
    player.advance();
    if (still) player.settle();
  };
  const toggle = () => {
    if (!flag) return;
    const next = !on;
    if (!controlled) {
      on = next;
      step();
      describe();
    }
    if (event) emit(event, { [flag]: next });
  };
  const onKey = (e) => {
    const action = a11y?.keyboard?.[KEYS[e.key] ?? e.key];
    if (action !== "toggle") return;
    e.preventDefault();
    toggle();
  };
  const describe = () => {
    const el = player.view.element;
    describeUi(el, hint, values, data, options.label);
    if (flag) el.setAttribute("aria-checked", String(on));
  };
  const build = () => {
    player?.dispose();
    const motion = renderVectorEffect(def, values);
    const rest = Math.max(1, Math.round((a11y?.reducedMotionAt ?? 1) * (svgDuration(motion) + (def.hold ?? 600))));
    player = new SvgPlayer(host, motion, {
      hold: def.hold,
      loop: options.loop ?? false,
      duration: options.duration ?? rest,
      ...options.playOnEnter !== void 0 ? { playOnEnter: options.playOnEnter } : {},
      ...def.trigger ? { trigger: def.trigger } : {},
      // A component's clicks go through its state, so a controlled one changes only when the host says.
      ...flag ? {
        onTrigger: () => {
          toggle();
          return false;
        }
      } : {},
      autoplay: !still && (options.autoplay ?? true),
      pauseWhenHidden: options.pauseWhenHidden ?? true
    });
    if (options.className) player.view.element.className = options.className;
    player.view.element.addEventListener("keydown", onKey);
    if (flag && on) {
      player.advance();
      player.settle();
    } else if (still && !def.trigger) player.settle();
    describe();
  };
  build();
  return {
    effect: def,
    get element() {
      return player.view.element;
    },
    get player() {
      return player;
    },
    get state() {
      return flag ? { [flag]: on } : {};
    },
    setSubject(subject) {
      const taken = subjectValues(def, subject).values;
      base = { ...base, ...taken };
      values = { ...values, ...taken };
      build();
    },
    setValues(next) {
      base = { ...base, ...next };
      values = { ...values, ...next };
      build();
    },
    setData(next) {
      fill({ ...data, ...next });
      build();
    },
    setState(next) {
      if (!flag || !(flag in next)) return;
      const want = Boolean(next[flag]);
      if (want === on) return;
      on = want;
      step();
      describe();
    },
    play: () => player.play(),
    pause: () => player.pause(),
    dispose: () => player.dispose(),
    ready: async () => {
    }
  };
}
function mountCameraMove(host, def, initial, initialLive, options) {
  let values = initial;
  let live = initialLive;
  const renderer = new ShaderRenderer(host, {
    autoplay: false,
    pauseWhenHidden: options.pauseWhenHidden ?? true,
    ...options.className ? { className: options.className } : {}
  });
  renderer.setSource(CAMERA_PREVIEW_SOURCE);
  const picture = () => ({ uImage: typeof values.uImage === "string" && values.uImage ? values.uImage : SAMPLE_IMAGES.landscape });
  const setLive = (previous) => {
    for (const name of Object.keys(previous)) if (!(name in live)) renderer.setLiveSource(name, null);
    for (const [name, source] of Object.entries(live)) renderer.setLiveSource(name, source);
  };
  setLive({});
  const length = cameraPreviewLength(def, options.duration);
  const aspect = () => {
    const c = renderer.canvas;
    const w = c.clientWidth || c.width;
    const h = c.clientHeight || c.height;
    return w > 0 && h > 0 ? w / h : 16 / 9;
  };
  const draw = (ms) => renderer.setValues({ ...picture(), ...cameraPreviewValues(def, values, ms, aspect(), options.duration) });
  let raf = 0;
  let started = 0;
  let at = 0;
  const frame = (now) => {
    at = now - started;
    if (options.loop === false && at >= length) {
      draw(length - 1);
      raf = 0;
      renderer.pause();
      return;
    }
    draw(at);
    raf = requestAnimationFrame(frame);
  };
  const play = () => {
    if (raf) return;
    if (options.loop === false && at >= length) at = 0;
    started = performance.now() - at;
    renderer.play();
    raf = requestAnimationFrame(frame);
  };
  const pause = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    renderer.pause();
  };
  draw(0);
  let observer;
  if (options.autoplay ?? true) {
    if (options.playOnEnter && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer?.disconnect();
        observer = void 0;
        play();
      });
      observer.observe(renderer.canvas);
    } else play();
  }
  return {
    effect: def,
    element: renderer.canvas,
    renderer,
    setSubject(subject) {
      const before = live;
      const next = subjectValues(def, subject);
      values = { ...values, ...next.values };
      if (!("uImage" in next.values)) delete values.uImage;
      live = next.live;
      setLive(before);
      draw(at);
    },
    setValues(next) {
      values = { ...values, ...next };
      draw(at);
    },
    play,
    pause,
    dispose() {
      pause();
      observer?.disconnect();
      renderer.dispose();
    },
    ready: () => renderer.ready()
  };
}

// src/embed/moment.ts
function place(overlay, anchor, outset) {
  const [ox, oy] = typeof outset === "number" ? [outset, outset] : outset ?? [0, 0];
  const rect = anchor === "viewport" ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight } : anchor.getBoundingClientRect();
  overlay.style.left = `${rect.left - ox}px`;
  overlay.style.top = `${rect.top - oy}px`;
  overlay.style.width = `${Math.max(1, rect.width + 2 * ox)}px`;
  overlay.style.height = `${Math.max(1, rect.height + 2 * oy)}px`;
}
function momentLength(effect, values, duration) {
  if (duration !== void 0) return Math.max(0, duration);
  if (effect.kind === "shader") {
    if ("uProgress" in values || "uAnimate" in values) return 2500;
    return effect.loop ? effect.loop * 1e3 : 2e3;
  }
  if (effect.kind === "vector") return svgDuration(renderVectorEffect(effect, values));
  return 0;
}
async function playMomentWith(anchor, load, options = {}) {
  if (holdsStill(options.reducedMotion) || typeof document === "undefined" || options.signal?.aborted) return false;
  const def = typeof load === "function" ? await load() : load;
  if (def.kind !== "shader" && def.kind !== "vector")
    throw new Error(`"${def.id}" is a ${def.kind} effect; a moment plays a shader or vector effect over an element (findEffects({ kind: "shader" }) or { kind: "vector" }).`);
  if (options.signal?.aborted) return false;
  if (anchor !== "viewport" && !anchor.isConnected) return false;
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  overlay.dataset.flairMoment = def.id;
  if (options.className) overlay.className = options.className;
  Object.assign(overlay.style, { position: "fixed", pointerEvents: "none", zIndex: String(options.zIndex ?? 2147483e3), overflow: "visible", contain: "layout paint" });
  place(overlay, anchor, options.outset);
  document.body.appendChild(overlay);
  const values = effectDefaults(def, { ...options.preset ? { preset: options.preset } : {}, ...options.values ? { values: options.values } : {} });
  const length = momentLength(def, values, options.duration);
  let mounted;
  try {
    mounted = mountDefinition(overlay, def, {
      ...options.subject ? { subject: options.subject } : {},
      ...options.resolveAsset ? { resolveAsset: options.resolveAsset } : {},
      ...options.preset ? { preset: options.preset } : {},
      ...options.values ? { values: options.values } : {},
      loop: false,
      autoplay: true,
      pauseWhenHidden: false,
      reducedMotion: "never",
      duration: length
    });
  } catch (error) {
    overlay.remove();
    throw error;
  }
  Object.assign(mounted.element.style, { display: "block", width: "100%", height: "100%" });
  if (mounted.renderer && !mounted.renderer.supported) {
    mounted.dispose();
    overlay.remove();
    return false;
  }
  return new Promise((resolve) => {
    let raf = 0;
    let done = false;
    const finish = (played) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", abort);
      mounted.dispose();
      overlay.remove();
      resolve(played);
    };
    const abort = () => finish(false);
    const follow = () => {
      if (anchor !== "viewport" && !anchor.isConnected) return finish(false);
      place(overlay, anchor, options.outset);
      raf = requestAnimationFrame(follow);
    };
    const timer = setTimeout(() => finish(true), length + 32);
    options.signal?.addEventListener("abort", abort, { once: true });
    raf = requestAnimationFrame(follow);
  });
}

// src/embed/lazy.ts
async function resolveEffect(effect) {
  return typeof effect === "string" ? loadEffect(effect) : effect;
}
async function mountEffect(host, effect, options = {}) {
  const def = await resolveEffect(effect);
  let kinds;
  if (def.kind === "timing" || def.kind === "text-treatment") {
    const [{ mountTiming }, { previewTextTreatment }] = await Promise.all([import("./timing-AGUE37CH.js"), import("./treatment-H6BDYFSP.js")]);
    kinds = { mountTiming, previewTextTreatment };
  }
  return mountDefinition(host, def, options, kinds);
}
function playMoment(anchor, effect, options = {}) {
  return playMomentWith(anchor, () => resolveEffect(effect), options);
}

export {
  subjectValues,
  resolveSubject,
  momentLength,
  resolveEffect,
  mountEffect,
  playMoment
};
//# sourceMappingURL=chunk-H3QI2XYQ.js.map