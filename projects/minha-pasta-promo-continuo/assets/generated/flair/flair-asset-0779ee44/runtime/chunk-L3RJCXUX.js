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
var settle = () => new Promise((resolve) => setTimeout(resolve, 0));
var ManualClock = class {
  live = false;
  time;
  frames = [];
  sleepers = [];
  seq = 0;
  constructor(start = 0) {
    this.time = start;
  }
  now() {
    return this.time;
  }
  frame() {
    return new Promise((resolve) => this.frames.push(resolve));
  }
  sleep(ms) {
    return new Promise(
      (resolve) => this.sleepers.push({ at: this.time + Math.max(0, ms), seq: this.seq++, resolve })
    );
  }
  get pending() {
    return this.frames.length > 0 || this.sleepers.length > 0;
  }
  async advance(ms) {
    const end = this.time + Math.max(0, ms);
    await settle();
    for (; ; ) {
      let next;
      for (const s of this.sleepers)
        if (s.at <= end && (!next || s.at < next.at || s.at === next.at && s.seq < next.seq))
          next = s;
      if (!next) break;
      this.sleepers.splice(this.sleepers.indexOf(next), 1);
      this.time = Math.max(this.time, next.at);
      next.resolve();
      await settle();
    }
    this.time = end;
    const frames = this.frames;
    this.frames = [];
    for (const resolve of frames) resolve();
    await settle();
  }
  tick(fps = 60) {
    return this.advance(1e3 / fps);
  }
};
function jitter(key, n) {
  let h = 2166136261 ^ n;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h = Math.imul(h ^ h >>> 15, 2246822507);
  h = Math.imul(h ^ h >>> 13, 3266489909);
  return ((h ^ h >>> 16) >>> 0) / 2 ** 32;
}

export {
  pageHidden,
  realClock,
  ManualClock,
  jitter
};
//# sourceMappingURL=chunk-L3RJCXUX.js.map