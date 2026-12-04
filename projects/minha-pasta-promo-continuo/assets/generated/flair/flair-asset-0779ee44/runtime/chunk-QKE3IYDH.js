// src/export/shutter.ts
var DEFAULT_SHUTTER_SAMPLES = 8;
function checkShutter(options) {
  const { shutterAngle: angle = 0, shutterSamples: samples = DEFAULT_SHUTTER_SAMPLES } = options;
  if (typeof angle !== "number" || !Number.isFinite(angle) || angle < 0 || angle > 360) {
    throw new Error(`shutterAngle is 0 to 360 degrees (180 is a film camera's usual, 0 is no motion blur); it was ${String(angle)}.`);
  }
  if (typeof samples !== "number" || !Number.isInteger(samples) || samples < 2 || samples > 32) {
    throw new Error(`shutterSamples is a whole number of sub-frames from 2 to 32 (default ${DEFAULT_SHUTTER_SAMPLES}); it was ${String(samples)}.`);
  }
  return angle > 0 ? { angle, samples } : void 0;
}
function shutterTimes(time, fps, shutter) {
  const open = shutter.angle / 360 / fps;
  return Array.from({ length: shutter.samples }, (_, k) => time + (k + 0.5) / shutter.samples * open);
}
var FrameAverager = class {
  constructor(pixels) {
    this.pixels = pixels;
    this.sums = new Float64Array(pixels * 4);
  }
  pixels;
  sums;
  count = 0;
  /** How many frames have been added since the last result. */
  get added() {
    return this.count;
  }
  /** Adds one straight-alpha RGBA frame. */
  add(rgba) {
    if (rgba.length !== this.sums.length) throw new Error(`A frame of ${rgba.length / 4} pixels cannot be averaged with frames of ${this.pixels}.`);
    const s = this.sums;
    for (let i = 0; i < s.length; i += 4) {
      const a = rgba[i + 3];
      s[i] += rgba[i] * a;
      s[i + 1] += rgba[i + 1] * a;
      s[i + 2] += rgba[i + 2] * a;
      s[i + 3] += a;
    }
    this.count++;
  }
  /** Writes the average (straight alpha, rounded) into `out`, and starts over. */
  result(out) {
    if (!this.count) throw new Error("There are no frames to average yet.");
    if (out.length !== this.sums.length) throw new Error(`The average has ${this.pixels} pixels; the output has room for ${out.length / 4}.`);
    const s = this.sums;
    const n = this.count;
    for (let i = 0; i < s.length; i += 4) {
      const a = s[i + 3];
      if (a > 0) {
        out[i] = Math.min(255, Math.round(s[i] / a));
        out[i + 1] = Math.min(255, Math.round(s[i + 1] / a));
        out[i + 2] = Math.min(255, Math.round(s[i + 2] / a));
      } else {
        out[i] = out[i + 1] = out[i + 2] = 0;
      }
      out[i + 3] = Math.min(255, Math.round(a / n));
    }
    s.fill(0);
    this.count = 0;
    return out;
  }
};

// src/export/zip.ts
var table;
function crc32(data) {
  table ??= Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
    return c >>> 0;
  });
  let crc = 4294967295;
  for (let i = 0; i < data.length; i++) crc = table[(crc ^ data[i]) & 255] ^ crc >>> 8;
  return (crc ^ 4294967295) >>> 0;
}
var DOS_DATE = 0 << 9 | 1 << 5 | 1;
function zipStore(entries) {
  const encoder = new TextEncoder();
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = encoder.encode(name);
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const l = new DataView(local.buffer);
    l.setUint32(0, 67324752, true);
    l.setUint16(4, 20, true);
    l.setUint16(6, 2048, true);
    l.setUint16(8, 0, true);
    l.setUint16(10, 0, true);
    l.setUint16(12, DOS_DATE, true);
    l.setUint32(14, crc, true);
    l.setUint32(18, data.length, true);
    l.setUint32(22, data.length, true);
    l.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    const central = new Uint8Array(46 + nameBytes.length);
    const c = new DataView(central.buffer);
    c.setUint32(0, 33639248, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 2048, true);
    c.setUint16(10, 0, true);
    c.setUint16(12, 0, true);
    c.setUint16(14, DOS_DATE, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, data.length, true);
    c.setUint32(24, data.length, true);
    c.setUint16(28, nameBytes.length, true);
    c.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    locals.push(local, data);
    centrals.push(central);
    offset += local.length + data.length;
  }
  const centralSize = centrals.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const e = new DataView(end.buffer);
  e.setUint32(0, 101010256, true);
  e.setUint16(8, entries.length, true);
  e.setUint16(10, entries.length, true);
  e.setUint32(12, centralSize, true);
  e.setUint32(16, offset, true);
  const out = new Uint8Array(offset + centralSize + 22);
  let at = 0;
  for (const part of [...locals, ...centrals, end]) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

export {
  DEFAULT_SHUTTER_SAMPLES,
  checkShutter,
  shutterTimes,
  FrameAverager,
  crc32,
  zipStore
};
//# sourceMappingURL=chunk-QKE3IYDH.js.map