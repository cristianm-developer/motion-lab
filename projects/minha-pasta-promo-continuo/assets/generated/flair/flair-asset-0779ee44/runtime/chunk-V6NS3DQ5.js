import {
  STEP_MS,
  SVG_PICTURE,
  changeLength,
  easeFunction,
  formatCount,
  svgFrame,
  svgOpeningTag
} from "./chunk-EG3ZNDJX.js";
import {
  realClock
} from "./chunk-L3RJCXUX.js";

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
function animateCount(options) {
  const clock = options.clock ?? realClock;
  const ms = options.ms ?? STEP_MS;
  const delay = options.delay ?? 0;
  const ease = easeFunction(options.ease, "out", ms);
  const start = clock.now();
  let stopped = false;
  const emit = (u) => {
    const v = options.from + (options.to - options.from) * ease(u);
    options.onUpdate(formatCount(v, options), v);
  };
  emit(ms <= 0 && delay <= 0 ? 1 : 0);
  if (ms <= 0 && delay <= 0) return () => {
  };
  void (async () => {
    while (!stopped) {
      await clock.frame();
      if (stopped) return;
      const elapsed = clock.now() - start - delay;
      if (elapsed < 0) continue;
      if (ms <= 0 || elapsed >= ms) {
        emit(1);
        return;
      }
      emit(elapsed / ms);
    }
  })();
  return () => {
    stopped = true;
  };
}

export {
  parseSvg,
  svgView,
  svgDuration,
  SCROLL_RANGE,
  SvgPlayer,
  animateCount
};
//# sourceMappingURL=chunk-V6NS3DQ5.js.map