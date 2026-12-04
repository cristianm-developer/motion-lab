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
var fftTables = /* @__PURE__ */ new Map();
function fft(re, im) {
  const n = re.length;
  if (n !== im.length || n < 2 || (n & n - 1) !== 0) throw new RangeError(`An FFT needs two arrays of one power-of-two length (got ${re.length} and ${im.length}).`);
  let table = fftTables.get(n);
  if (!table) {
    const bits = Math.log2(n);
    const reverse2 = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) r = r << 1 | i >>> b & 1;
      reverse2[i] = r;
    }
    const cos2 = new Float64Array(n / 2);
    const sin2 = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      cos2[i] = Math.cos(2 * Math.PI * i / n);
      sin2[i] = -Math.sin(2 * Math.PI * i / n);
    }
    fftTables.set(n, table = { reverse: reverse2, cos: cos2, sin: sin2 });
  }
  const { reverse, cos, sin } = table;
  for (let i = 0; i < n; i++) {
    const j = reverse[i];
    if (j > i) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2;
    const step = n / size;
    for (let start = 0; start < n; start += size) {
      for (let k = 0; k < half; k++) {
        const wr = cos[k * step];
        const wi = sin[k * step];
        const a = start + k;
        const b = a + half;
        const xr = re[b] * wr - im[b] * wi;
        const xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] = re[a] + xr;
        im[a] = im[a] + xi;
      }
    }
  }
}
var windows = /* @__PURE__ */ new Map();
function blackman(n) {
  let w = windows.get(n);
  if (!w) {
    w = new Float32Array(n);
    for (let i = 0; i < n; i++) w[i] = 0.42 - 0.5 * Math.cos(2 * Math.PI * i / n) + 0.08 * Math.cos(4 * Math.PI * i / n);
    windows.set(n, w);
  }
  return w;
}
function frequencyData(samples, end, fftSize, out, waveform) {
  const re = new Float64Array(fftSize);
  const im = new Float64Array(fftSize);
  const w = blackman(fftSize);
  const start = end - fftSize;
  for (let i = 0; i < fftSize; i++) {
    const at = start + i;
    const s = at >= 0 && at < samples.length ? samples[at] : 0;
    if (waveform) waveform[i] = s;
    re[i] = s * w[i];
  }
  fft(re, im);
  for (let k = 0; k < fftSize / 2; k++) {
    const mag = Math.hypot(re[k], im[k]) / fftSize;
    out[k] = mag > 0 ? 20 * Math.log10(mag) : -Infinity;
  }
}
function analyseAudioBuffer(buffer, options = {}) {
  const fftSize = options.fftSize ?? 2048;
  const rate = options.rate ?? 120;
  const { sampleRate, length } = buffer;
  const mono = new Float32Array(length);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < length; i++) mono[i] += data[i] / buffer.numberOfChannels;
  }
  const analysis = new AudioAnalysis({ ...options, sampleRate, fftSize });
  const freq = new Float32Array(fftSize / 2);
  const wave = new Float32Array(fftSize);
  const stride = 4 + SPECTRUM_BINS + 1;
  let readings = new Float32Array(stride * 256);
  let count = 0;
  const step = () => {
    const time = count / rate;
    frequencyData(mono, Math.round(time * sampleRate), fftSize, freq, wave);
    analysis.update(freq, time, wave);
    const f = analysis.frame(time);
    if ((count + 1) * stride > readings.length) {
      const grown = new Float32Array(readings.length * 2);
      grown.set(readings);
      readings = grown;
    }
    const at = count * stride;
    readings.set(f.audio, at);
    readings.set(f.spectrum, at + 4);
    readings[at + stride - 1] = f.beat < 0 ? NaN : time - f.beat;
    count++;
  };
  return {
    duration: length / sampleRate,
    at(time) {
      const index = Math.max(0, Math.floor(time * rate + 1e-6));
      while (count <= index) step();
      const at = index * stride;
      const lastBeat = readings[at + stride - 1];
      return {
        audio: [readings[at], readings[at + 1], readings[at + 2], readings[at + 3]],
        spectrum: readings.slice(at + 4, at + 4 + SPECTRUM_BINS),
        beat: Number.isNaN(lastBeat) || time < 0 ? -1 : Math.max(0, time - lastBeat)
      };
    }
  };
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

export {
  SPECTRUM_BINS,
  AUDIO_BANDS,
  AudioAnalysis,
  rmsLevel,
  fft,
  frequencyData,
  analyseAudioBuffer,
  sharedAudioContext,
  LiveAudio,
  MAX_CLICKS,
  MAX_TRAIL,
  TRAIL_SECONDS,
  HOVER_SECONDS,
  clicksUniform,
  trailUniform,
  PointerTracker
};
//# sourceMappingURL=chunk-S7NL67J2.js.map