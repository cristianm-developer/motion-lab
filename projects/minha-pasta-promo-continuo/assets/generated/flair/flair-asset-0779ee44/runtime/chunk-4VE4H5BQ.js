import {
  listedControls,
  listedValues
} from "./chunk-6ZBRIBRV.js";

// src/catalog/timing.ts
var MAX_TIMING_FRAMES = 128;
var DEFAULT_FOOTAGE_FPS = 30;
var num = (values, name, fallback) => {
  const v = values[name];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
};
var flag = (values, name, fallback) => {
  const v = values[name];
  return typeof v === "boolean" ? v : fallback;
};
var smoothstep = (t) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
function atSpeed(s, speed, frameMs, smooth) {
  const step = Math.abs(speed);
  if (!smooth || step === 0) return [{ time: s, weight: 1 }];
  if (step <= 1) {
    const i = s / frameMs;
    const f = Math.floor(i + 1e-6);
    const frac = i - f;
    if (frac < 1e-3) return [{ time: f * frameMs, weight: 1 }];
    return [
      { time: f * frameMs, weight: 1 - frac },
      { time: (f + 1) * frameMs, weight: frac }
    ];
  }
  const n = Math.min(MAX_TIMING_FRAMES, Math.ceil(step));
  const dir = Math.sign(speed);
  return Array.from({ length: n }, (_, k) => ({ time: s + dir * k * step * frameMs / n, weight: 1 }));
}
var SMOOTH = { name: "smooth", type: "bool", label: "Blend frames" };
var retimeSpeed = {
  kind: "timing",
  id: "retime-speed",
  name: "Speed change",
  description: "Footage played slower or faster throughout: slow motion with blended in-between frames, or a sped-up time-lapse with its motion blurred.",
  category: "timing",
  tags: ["timing", "retime", "speed", "slow-motion", "time-lapse", "video"],
  controls: [
    { name: "speed", type: "float", label: "Speed (\xD7)", min: 0.1, max: 8, step: 0.05, default: 0.5 },
    { ...SMOOTH, default: true }
  ],
  motion: {
    length: (footage, values) => footage / num(values, "speed", 0.5),
    sample({ time, fps }, values) {
      const speed = num(values, "speed", 0.5);
      return { frames: atSpeed(time * speed, speed, 1e3 / fps, flag(values, "smooth", true)) };
    }
  },
  presets: [
    { name: "Slow motion", values: { speed: 0.25 } },
    { name: "Double speed", values: { speed: 2 } },
    { name: "Time-lapse", values: { speed: 8 } },
    { name: "Choppy slow motion", values: { speed: 0.25, smooth: false } }
  ]
};
var RAMP_STEPS = 512;
function rampSpeed(s, footage, values) {
  const slow = num(values, "slow", 0.2);
  const fast = num(values, "fast", 1);
  const centre = num(values, "at", 0.5) * footage;
  const inner = num(values, "hold", 0.6) * 1e3 / 2;
  const ramp = Math.max(1, num(values, "ramp", 0.4) * 1e3);
  const d = Math.abs(s - centre);
  return slow + (fast - slow) * smoothstep((d - inner) / ramp);
}
function rampTable(footage, values) {
  const out = new Float64Array(RAMP_STEPS + 1);
  const h = footage / RAMP_STEPS;
  for (let i = 0; i < RAMP_STEPS; i++) {
    out[i + 1] = out[i] + h / 2 * (1 / rampSpeed(i * h, footage, values) + 1 / rampSpeed((i + 1) * h, footage, values));
  }
  return out;
}
var retimeRamp = {
  kind: "timing",
  id: "retime-ramp",
  name: "Speed ramp",
  description: "Footage that eases from full speed into slow motion round one moment and back out again, like a sports replay.",
  category: "timing",
  tags: ["timing", "retime", "speed", "ramp", "slow-motion", "sport", "replay", "video"],
  controls: [
    { name: "at", type: "float", label: "Slow moment (share of the footage)", min: 0, max: 1, step: 0.01, default: 0.5 },
    { name: "slow", type: "float", label: "Slow speed (\xD7)", min: 0.05, max: 1, step: 0.05, default: 0.2 },
    { name: "fast", type: "float", label: "Speed either side (\xD7)", min: 0.25, max: 4, step: 0.05, default: 1 },
    { name: "hold", type: "float", label: "Slow stretch (s of footage)", min: 0, max: 5, step: 0.05, default: 0.6 },
    { name: "ramp", type: "float", label: "Ramp (s of footage)", min: 0.05, max: 2, step: 0.05, default: 0.4 },
    { ...SMOOTH, default: true }
  ],
  motion: {
    length: (footage, values) => rampTable(footage, values)[RAMP_STEPS],
    sample({ time, footage, fps }, values) {
      const table = rampTable(footage, values);
      const h = footage / RAMP_STEPS;
      let s;
      if (time >= table[RAMP_STEPS]) s = footage;
      else if (time <= 0) s = 0;
      else {
        let lo = 0;
        let hi = RAMP_STEPS;
        while (hi - lo > 1) {
          const mid = lo + hi >> 1;
          if (table[mid] <= time) lo = mid;
          else hi = mid;
        }
        s = (lo + (time - table[lo]) / (table[hi] - table[lo])) * h;
      }
      return { frames: atSpeed(s, rampSpeed(s, footage, values), 1e3 / fps, flag(values, "smooth", true)) };
    }
  },
  presets: [
    { name: "Sports replay", values: { fast: 2, slow: 0.15, hold: 0.8, ramp: 0.3 } },
    { name: "Gentle", values: { slow: 0.5, ramp: 1 } },
    { name: "Snap", values: { slow: 0.1, hold: 0.3, ramp: 0.1 } }
  ]
};
var retimeReverse = {
  kind: "timing",
  id: "retime-reverse",
  name: "Reverse",
  description: "Footage played backwards from its last frame to its first.",
  category: "timing",
  tags: ["timing", "retime", "reverse", "rewind", "backwards", "video"],
  controls: [
    { name: "speed", type: "float", label: "Speed (\xD7)", min: 0.25, max: 4, step: 0.05, default: 1 },
    { ...SMOOTH, default: true }
  ],
  motion: {
    length: (footage, values) => footage / num(values, "speed", 1),
    sample({ time, footage, fps }, values) {
      const speed = num(values, "speed", 1);
      const frameMs = 1e3 / fps;
      return { frames: atSpeed(footage - frameMs - time * speed, -speed, frameMs, flag(values, "smooth", true)) };
    }
  },
  presets: [
    { name: "Rewind", values: { speed: 3 } },
    { name: "Slow reverse", values: { speed: 0.5 } }
  ]
};
var retimeBoomerang = {
  kind: "timing",
  id: "retime-boomerang",
  name: "Boomerang",
  description: "Footage played forwards then backwards, again and again, sped up like a social-media boomerang.",
  category: "timing",
  tags: ["timing", "retime", "boomerang", "loop", "ping-pong", "reverse", "social", "video"],
  controls: [
    { name: "speed", type: "float", label: "Speed (\xD7)", min: 0.5, max: 4, step: 0.05, default: 1.5 },
    { name: "loops", type: "int", label: "There and back", min: 1, max: 5, step: 1, default: 2 },
    { ...SMOOTH, default: false }
  ],
  motion: {
    length: (footage, values) => 2 * footage / num(values, "speed", 1.5) * num(values, "loops", 2),
    sample({ time, footage, fps }, values) {
      const speed = num(values, "speed", 1.5);
      const frameMs = 1e3 / fps;
      const span = Math.max(frameMs, footage - frameMs);
      const pass = span / speed;
      const u = (time % (2 * pass) + 2 * pass) % (2 * pass);
      const forward = u < pass;
      const s = forward ? u * speed : (2 * pass - u) * speed;
      return { frames: atSpeed(s, forward ? speed : -speed, frameMs, flag(values, "smooth", false)) };
    }
  },
  presets: [
    { name: "Quick", values: { speed: 2.5, loops: 3 } },
    { name: "Lazy", values: { speed: 0.75, loops: 1, smooth: true } }
  ]
};
var retimeFreeze = {
  kind: "timing",
  id: "retime-freeze",
  name: "Freeze frame",
  description: "Footage that stops dead on one frame, holds it, then plays on from where it stopped.",
  category: "timing",
  tags: ["timing", "retime", "freeze", "freeze-frame", "hold", "pause", "video"],
  controls: [
    { name: "at", type: "float", label: "Freeze at (share of the footage)", min: 0, max: 1, step: 0.01, default: 0.5 },
    { name: "hold", type: "float", label: "Hold (s)", min: 0.1, max: 10, step: 0.1, default: 1.5 }
  ],
  motion: {
    length: (footage, values) => footage + num(values, "hold", 1.5) * 1e3,
    sample({ time, footage, fps }, values) {
      const frameMs = 1e3 / fps;
      const at = Math.floor(num(values, "at", 0.5) * footage / frameMs + 1e-6) * frameMs;
      const hold = num(values, "hold", 1.5) * 1e3;
      const s = time < at ? time : time < at + hold ? at : time - hold;
      return { frames: [{ time: s, weight: 1 }] };
    }
  },
  presets: [
    { name: "Beat", values: { hold: 0.5 } },
    { name: "Long hold", values: { hold: 4 } },
    { name: "Opening still", values: { at: 0, hold: 2 } }
  ]
};
var retimeStutter = {
  kind: "timing",
  id: "retime-stutter",
  name: "Stutter",
  description: "Footage that catches on short snatches, replaying each a few times before it moves on, like a skipping record.",
  category: "timing",
  tags: ["timing", "retime", "stutter", "repeat", "glitch", "skip", "music-video", "video"],
  controls: [
    { name: "chunk", type: "float", label: "Snatch (s)", min: 0.04, max: 1, step: 0.01, default: 0.16 },
    { name: "repeats", type: "int", label: "Plays of each snatch", min: 2, max: 8, step: 1, default: 3 },
    { name: "every", type: "int", label: "Stutter every (snatches)", min: 1, max: 8, step: 1, default: 4 }
  ],
  motion: {
    length(footage, values) {
      const chunk = num(values, "chunk", 0.16) * 1e3;
      const every = num(values, "every", 4);
      return footage + Math.floor(footage / (every * chunk)) * (num(values, "repeats", 3) - 1) * chunk;
    },
    sample({ time, footage }, values) {
      const chunk = num(values, "chunk", 0.16) * 1e3;
      const every = num(values, "every", 4);
      const repeats = num(values, "repeats", 3);
      const groups = Math.floor(footage / (every * chunk));
      const groupOut = (every - 1 + repeats) * chunk;
      const g = Math.floor(Math.max(0, time) / groupOut);
      let s;
      if (g >= groups) s = groups * every * chunk + (time - groups * groupOut);
      else {
        const r = time - g * groupOut;
        const straight = (every - 1) * chunk;
        s = g * every * chunk + (r < straight ? r : straight + (r - straight) % chunk);
      }
      return { frames: [{ time: s, weight: 1 }] };
    }
  },
  presets: [
    { name: "Glitch", values: { chunk: 0.06, repeats: 4, every: 2 } },
    { name: "Beat repeat", values: { chunk: 0.5, repeats: 2, every: 4 } }
  ]
};
var retimeStep = {
  kind: "timing",
  id: "retime-step",
  name: "Step frames",
  description: "Footage that holds each frame a while at a low frame rate, for a choppy stop-motion or animated-on-twos look.",
  category: "timing",
  tags: ["timing", "retime", "frame-rate", "stop-motion", "choppy", "on-twos", "video"],
  controls: [{ name: "rate", type: "float", label: "Frames per second", min: 2, max: 24, step: 1, default: 8 }],
  motion: {
    length: (footage) => footage,
    sample({ time }, values) {
      const hold = 1e3 / num(values, "rate", 8);
      return { frames: [{ time: Math.floor(time / hold + 1e-6) * hold, weight: 1 }] };
    }
  },
  presets: [
    { name: "On twos", values: { rate: 12 } },
    { name: "Stop motion", values: { rate: 6 } },
    { name: "Slideshow", values: { rate: 2 } }
  ]
};
var frameEcho = {
  kind: "timing",
  id: "frame-echo",
  name: "Frame echo",
  description: "Each frame of footage with fading copies of the frames just before it, so moving things leave a trail of ghosts.",
  category: "timing",
  tags: ["timing", "echo", "ghost", "trail", "onion-skin", "video"],
  controls: [
    { name: "echoes", type: "int", label: "Echoes", min: 1, max: 8, step: 1, default: 4 },
    { name: "spacing", type: "float", label: "Spacing (s)", min: 0.02, max: 0.5, step: 0.01, default: 0.1 },
    { name: "decay", type: "float", label: "Each echo's strength", min: 0.1, max: 0.95, step: 0.05, default: 0.6 },
    { name: "lighten", type: "bool", label: "Brightest wins", default: false }
  ],
  motion: {
    length: (footage) => footage,
    sample({ time }, values) {
      const spacing = num(values, "spacing", 0.1) * 1e3;
      const decay = num(values, "decay", 0.6);
      const frames = [];
      for (let k = 0; k <= num(values, "echoes", 4); k++) {
        const t = time - k * spacing;
        if (t < 0) break;
        frames.push({ time: t, weight: Math.pow(decay, k) });
      }
      return { frames, blend: flag(values, "lighten", false) ? "lighten" : "average" };
    }
  },
  presets: [
    { name: "Onion skin", values: { echoes: 6, spacing: 0.15, decay: 0.75 } },
    { name: "Light ghosts", values: { echoes: 8, spacing: 0.05, decay: 0.8, lighten: true } }
  ]
};
var longExposure = {
  kind: "timing",
  id: "long-exposure",
  name: "Long exposure",
  description: "Footage seen through a shutter held open: moving water turns silky and crowds melt away, or the brightest lights draw streaks, while whatever stays still stays sharp.",
  category: "timing",
  tags: ["timing", "long-exposure", "light-trails", "motion-blur", "photography", "silky", "night", "video"],
  controls: [
    { name: "exposure", type: "float", label: "Exposure (s)", min: 0.1, max: 10, step: 0.1, default: 1.5 },
    { name: "lighten", type: "bool", label: "Light trails (brightest wins)", default: false },
    { name: "fade", type: "float", label: "Fade older frames", min: 0, max: 1, step: 0.05, default: 0 },
    { name: "build", type: "bool", label: "Build from the start", default: false }
  ],
  motion: {
    length: (footage) => footage,
    sample({ time, fps }, values) {
      const frameMs = 1e3 / fps;
      const start = flag(values, "build", false) ? 0 : Math.max(0, time - num(values, "exposure", 1.5) * 1e3);
      const span = Math.max(frameMs, time - start);
      const fade = num(values, "fade", 0);
      const count = Math.floor((time - start) / frameMs + 1e-6) + 1;
      const stride = Math.ceil(count / MAX_TIMING_FRAMES);
      const frames = [];
      for (let k = 0; k < count; k += stride) {
        const age = k * frameMs;
        frames.push({ time: time - age, weight: 1 - fade * Math.min(1, age / span) + 1e-3 });
      }
      return { frames, blend: flag(values, "lighten", false) ? "lighten" : "average" };
    }
  },
  presets: [
    { name: "Silky water", values: { exposure: 2 } },
    { name: "Light trails", values: { exposure: 4, lighten: true, fade: 0.5 } },
    { name: "Empty streets", values: { exposure: 8 } },
    { name: "Building trails", values: { lighten: true, build: true } }
  ]
};
var timingEffects = [retimeSpeed, retimeRamp, retimeReverse, retimeBoomerang, retimeFreeze, retimeStutter, retimeStep, frameEcho, longExposure];
var byId = new Map(timingEffects.map((e) => [e.id, e]));
function getTimingEffect(id) {
  return byId.get(id);
}
function timingControls(effect) {
  return listedControls(effect);
}
function timingValues(effect, options = {}) {
  return listedValues(effect, options);
}
function checkFootage(footage, fps) {
  if (typeof footage !== "number" || !Number.isFinite(footage) || footage <= 0) throw new Error(`The footage's length is a number of ms above 0; it was ${String(footage)}.`);
  if (typeof fps !== "number" || !Number.isFinite(fps) || fps <= 0 || fps > 240) throw new Error(`The footage's frame rate is above 0 and at most 240 frames per second; it was ${String(fps)}.`);
}
function checkedValues(effect, values) {
  const checked = timingValues(effect, values ? { values } : {});
  if (checked.issues.length) throw new Error(checked.issues.join(" "));
  return checked.values;
}
function timingLength(effect, footage, values) {
  checkFootage(footage, DEFAULT_FOOTAGE_FPS);
  return Math.max(0, effect.motion.length(footage, checkedValues(effect, values)));
}
function timingSample(effect, ctx, values) {
  const fps = ctx.fps ?? DEFAULT_FOOTAGE_FPS;
  checkFootage(ctx.footage, fps);
  if (typeof ctx.time !== "number" || !Number.isFinite(ctx.time)) throw new Error(`The time is a number of ms into the retimed clip; it was ${String(ctx.time)}.`);
  const frameMs = 1e3 / fps;
  const last = Math.max(0, Math.ceil(ctx.footage / frameMs) - 1);
  const frameOf = (t) => Math.min(last, Math.max(0, Math.floor(t / frameMs + 1e-6)));
  const sample = effect.motion.sample({ time: ctx.time, footage: ctx.footage, fps }, checkedValues(effect, values));
  const weights = /* @__PURE__ */ new Map();
  for (const f of sample.frames) {
    if (!Number.isFinite(f.time) || !Number.isFinite(f.weight) || f.weight <= 0) continue;
    const i = frameOf(f.time);
    weights.set(i, (weights.get(i) ?? 0) + f.weight);
  }
  if (!weights.size) weights.set(frameOf(ctx.time), 1);
  let frames = [...weights.entries()].sort((a, b) => a[0] - b[0]);
  if (frames.length > MAX_TIMING_FRAMES) {
    const stride = frames.length / MAX_TIMING_FRAMES;
    frames = Array.from({ length: MAX_TIMING_FRAMES }, (_, k) => frames[Math.floor(k * stride)]);
  }
  const total = frames.reduce((sum, [, w]) => sum + w, 0);
  return { frames: frames.map(([i, w]) => ({ time: i * 1e3 / fps, weight: w / total })), blend: sample.blend ?? "average" };
}
var FrameBlender = class {
  constructor(pixels) {
    this.pixels = pixels;
    this.sums = new Float64Array(pixels * 4);
  }
  pixels;
  sums;
  /** Writes the blend of `frames` into `out` (straight alpha, rounded). */
  blend(frames, blend, out) {
    const s = this.sums;
    if (out.length !== s.length) throw new Error(`The blend has ${this.pixels} pixels; the output has room for ${out.length / 4}.`);
    for (const f of frames) if (f.rgba.length !== s.length) throw new Error(`A frame of ${f.rgba.length / 4} pixels cannot be blended with frames of ${this.pixels}.`);
    if (!frames.length) throw new Error("There are no frames to blend.");
    if (frames.length === 1) {
      const only = frames[0].rgba;
      for (let i = 0; i < s.length; i++) out[i] = only[i];
      return out;
    }
    s.fill(0);
    if (blend === "lighten") {
      const heaviest = Math.max(...frames.map((f) => f.weight));
      for (const f of frames) {
        const k = heaviest > 0 ? f.weight / heaviest : 1;
        const p = f.rgba;
        for (let i = 0; i < s.length; i += 4) {
          const a = p[i + 3] / 255 * k;
          if (p[i] * a > s[i]) s[i] = p[i] * a;
          if (p[i + 1] * a > s[i + 1]) s[i + 1] = p[i + 1] * a;
          if (p[i + 2] * a > s[i + 2]) s[i + 2] = p[i + 2] * a;
          if (a > s[i + 3]) s[i + 3] = a;
        }
      }
      for (let i = 0; i < s.length; i += 4) {
        const a = s[i + 3];
        out[i] = Math.min(255, Math.round(s[i]));
        out[i + 1] = Math.min(255, Math.round(s[i + 1]));
        out[i + 2] = Math.min(255, Math.round(s[i + 2]));
        out[i + 3] = Math.min(255, Math.round(a * 255));
      }
      return out;
    }
    let total = 0;
    for (const f of frames) {
      total += f.weight;
      const w = f.weight;
      const p = f.rgba;
      for (let i = 0; i < s.length; i += 4) {
        const a = p[i + 3] * w;
        s[i] += p[i] * a;
        s[i + 1] += p[i + 1] * a;
        s[i + 2] += p[i + 2] * a;
        s[i + 3] += a;
      }
    }
    for (let i = 0; i < s.length; i += 4) {
      const a = s[i + 3];
      if (a > 0) {
        out[i] = Math.min(255, Math.round(s[i] / a));
        out[i + 1] = Math.min(255, Math.round(s[i + 1] / a));
        out[i + 2] = Math.min(255, Math.round(s[i + 2] / a));
      } else out[i] = out[i + 1] = out[i + 2] = 0;
      out[i + 3] = total > 0 ? Math.min(255, Math.round(a / total)) : 0;
    }
    return out;
  }
};
var TimingRenderer = class {
  constructor(effect, footage, options = {}) {
    this.effect = effect;
    this.footage = footage;
    checkFootage(footage.duration, this.fps);
    const checked = timingValues(effect, options);
    if (checked.issues.length) throw new Error(checked.issues.join(" "));
    this.values = checked.values;
    this.blender = new FrameBlender(footage.width * footage.height);
  }
  effect;
  footage;
  values;
  blender;
  /** Footage frames by index, the most recently used last. */
  cache = /* @__PURE__ */ new Map();
  get fps() {
    return this.footage.fps ?? DEFAULT_FOOTAGE_FPS;
  }
  /** Ms the retimed clip lasts. */
  get length() {
    return Math.max(0, this.effect.motion.length(this.footage.duration, this.values));
  }
  /** Changes control values (merged over the current ones); throws a sentence for an unknown control or a bad value, leaving them as they were. */
  setValues(values) {
    this.values = checkedValues(this.effect, { ...this.values, ...values });
  }
  /** Forgets the footage frames it keeps: call it when the footage's pictures change. */
  clear() {
    this.cache.clear();
  }
  /** Draws retimed frame `time` (ms) into `out` as straight RGBA, and gives the sample it drew. */
  async render(time, out) {
    const sample = timingSample(this.effect, { time, footage: this.footage.duration, fps: this.fps }, this.values);
    const frameMs = 1e3 / this.fps;
    const frames = [];
    for (const f of sample.frames) frames.push({ rgba: await this.frame(Math.round(f.time / frameMs)), weight: f.weight });
    this.blender.blend(frames, sample.blend, out);
    const keep = Math.max(8, sample.frames.length * 2);
    for (const key of this.cache.keys()) {
      if (this.cache.size <= keep) break;
      this.cache.delete(key);
    }
    return sample;
  }
  async frame(index) {
    const kept = this.cache.get(index);
    if (kept) {
      this.cache.delete(index);
      this.cache.set(index, kept);
      return kept;
    }
    const rgba = new Uint8ClampedArray(this.footage.width * this.footage.height * 4);
    await this.footage.frame(index * 1e3 / this.fps, rgba);
    this.cache.set(index, rgba);
    return rgba;
  }
};

export {
  MAX_TIMING_FRAMES,
  DEFAULT_FOOTAGE_FPS,
  retimeSpeed,
  retimeRamp,
  retimeReverse,
  retimeBoomerang,
  retimeFreeze,
  retimeStutter,
  retimeStep,
  frameEcho,
  longExposure,
  timingEffects,
  getTimingEffect,
  timingControls,
  timingValues,
  timingLength,
  timingSample,
  FrameBlender,
  TimingRenderer
};
//# sourceMappingURL=chunk-4VE4H5BQ.js.map