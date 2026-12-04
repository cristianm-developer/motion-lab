import {
  BACKDROP_FITS,
  ffmpegPath,
  findChrome,
  frameStates,
  imageDataUrl,
  pageControls,
  planOutput,
  rgbaSink,
  runRender
} from "./chunk-E4FJBAHO.js";
import {
  svgAnimatedMarkup
} from "./chunk-ZHUNDWPB.js";
import {
  svgFrameMarkup,
  svgViewBox
} from "./chunk-XYBYWBH4.js";
import {
  subjectValues
} from "./chunk-UYOOPOZG.js";
import {
  FrameAverager,
  checkShutter,
  shutterTimes
} from "./chunk-QKE3IYDH.js";
import {
  wrapSource
} from "./chunk-HZ4D3LEU.js";
import {
  EFFECT_INPUTS,
  EFFECT_INTERACTIONS,
  drawsAlpha,
  effectControls,
  effectDefaults,
  effectInputs,
  effectTags,
  getEffect,
  normaliseTag,
  sanitizeEffectValues
} from "./chunk-5DA5LVOL.js";
import {
  DEFAULT_FOOTAGE_FPS,
  TimingRenderer
} from "./chunk-4VE4H5BQ.js";
import {
  textTreatmentRefusal
} from "./chunk-5ZITEHTO.js";
import {
  EFFECT_CATEGORIES,
  renderVectorEffect
} from "./chunk-2MDUMOWI.js";
import {
  checkControlValue,
  parseColor
} from "./chunk-BONRGKQX.js";
import {
  didYouMean
} from "./chunk-27K5MRB7.js";
import {
  svgDuration
} from "./chunk-V6NS3DQ5.js";
import {
  changeLength
} from "./chunk-EG3ZNDJX.js";

// src/export/effect.ts
import { spawn as spawn2 } from "child_process";
import fs2 from "fs";
import os2 from "os";
import path2 from "path";

// src/export/timing.ts
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
var NO_FFMPEG = "A timing effect needs ffmpeg to decode its video, and it is not installed (or not on the PATH); install it (brew install ffmpeg, apt install ffmpeg), or set FFMPEG_PATH.";
function ffmpeg(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath(), args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (d) => stderr += d.toString());
    proc.on("error", (err) => reject(err.code === "ENOENT" ? new Error(NO_FFMPEG) : err));
    proc.on("close", (code) => resolve({ code: code ?? 1, stderr }));
  });
}
async function probeFootage(file) {
  const { stderr } = await ffmpeg(["-hide_banner", "-i", file]);
  const line = stderr.split("\n").find((l) => /Stream #\d+:\d+.*Video:/.test(l));
  if (!line) throw new Error(`There is no video stream in ${file}${/No such file|Invalid data/.test(stderr) ? ` (${stderr.trim().split("\n").pop()})` : ""}.`);
  const size = /\b(\d{2,5})x(\d{2,5})\b/.exec(line);
  const fps = /,\s*(\d+(?:\.\d+)?)\s*fps\b/.exec(line) ?? /,\s*(\d+(?:\.\d+)?)\s*tbr\b/.exec(line);
  const rate = fps ? Number(fps[1]) : void 0;
  return {
    ...rate && rate > 0 && rate <= 240 ? { fps: rate } : {},
    ...size ? { width: Number(size[1]), height: Number(size[2]) } : {}
  };
}
async function decodeFootage(file, width, height, options = {}) {
  const fps = options.fps ?? (await probeFootage(file)).fps ?? DEFAULT_FOOTAGE_FPS;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flair-footage-"));
  const raw = path.join(dir, "frames.rgba");
  const cleanup = () => fs.rmSync(dir, { recursive: true, force: true });
  try {
    const { code, stderr } = await ffmpeg([
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      file,
      "-an",
      "-vf",
      `fps=${fps},scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},format=rgba`,
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      raw
    ]);
    const bytes = width * height * 4;
    const count = fs.existsSync(raw) ? Math.floor(fs.statSync(raw).size / bytes) : 0;
    if (code !== 0 || count === 0) throw new Error(`ffmpeg could not decode the video at ${file}: ${stderr.trim() || `exit ${code}`}`);
    const fd = fs.openSync(raw, "r");
    return {
      footage: {
        width,
        height,
        fps,
        duration: count * 1e3 / fps,
        frame(ms, out) {
          const i = Math.min(count - 1, Math.max(0, Math.round(ms * fps / 1e3)));
          fs.readSync(fd, out, 0, bytes, i * bytes);
        }
      },
      dispose() {
        fs.closeSync(fd);
        cleanup();
      }
    };
  } catch (err) {
    cleanup();
    throw err;
  }
}

// src/export/effect.ts
var isUrl = (s) => /^(https?|data):/i.test(s);
async function svgMarkup(svg) {
  const text = svg.trim();
  if (text.startsWith("<")) return text;
  if (/^data:image\/svg\+xml/i.test(text)) {
    const comma = text.indexOf(",");
    const meta = text.slice(0, comma);
    const body = text.slice(comma + 1);
    return /;base64/i.test(meta) ? Buffer.from(body, "base64").toString("utf8") : decodeURIComponent(body);
  }
  if (/^https?:/i.test(text)) {
    const res = await fetch(text);
    if (!res.ok) throw new Error(`Could not download the SVG at ${text} (HTTP ${res.status}).`);
    return res.text();
  }
  const file = path2.resolve(text);
  if (!fs2.existsSync(file)) throw new Error(`There is no SVG at ${file}; give a file path, a URL, or markup starting with "<svg".`);
  return fs2.readFileSync(file, "utf8");
}
async function nodeSubjectValues(effect, subject) {
  const list = Array.isArray(subject) ? subject : [subject];
  const browser = [];
  const videoFiles = [];
  for (const s of list) {
    if ("image" in s) browser.push({ image: await imageDataUrl(s.image) });
    else if ("svg" in s) browser.push({ svg: await svgMarkup(s.svg) });
    else if ("video" in s) {
      const file = path2.resolve(s.video);
      if (!isUrl(s.video) && !fs2.existsSync(file)) throw new Error(`There is no video at ${file}.`);
      videoFiles.push(isUrl(s.video) ? s.video : file);
      browser.push({ video: { readyState: 0, currentTime: 0 } });
    } else browser.push(s);
  }
  const { values, live } = subjectValues(effect, browser);
  const video = {};
  Object.keys(live).forEach((name, i) => video[name] = videoFiles[i]);
  return { values, video };
}
function resolveEffect(effect) {
  if (typeof effect !== "string") return effect;
  const def = getEffect(effect);
  if (!def) throw new Error(`There is no effect "${effect}" in the catalog; "flair effects" (or findEffects()) lists them.`);
  return def;
}
async function checkEffectValues(effect, values, options = {}) {
  const controls = new Map(effectControls(effect).map((c) => [c.name, c]));
  const out = {};
  for (const [name, raw] of Object.entries(values)) {
    const control = controls.get(name);
    if (!control) {
      if (options.ignoreUnknownControls) continue;
      throw new Error(`"${effect.id}" has no control "${name}"; it has ${[...controls.keys()].join(", ") || "none"}.`);
    }
    if (control.type === "sampler2D" && typeof raw === "string") {
      out[name] = await imageDataUrl(raw);
      continue;
    }
    if (effect.kind === "vector" && control.color && typeof raw === "string" && raw.trim().toLowerCase() === "currentcolor") {
      out[name] = raw;
      continue;
    }
    const check = checkControlValue(control, raw);
    if (!check.ok) throw new Error(check.message);
    out[name] = check.value;
  }
  return out;
}
var REST = 300;
function vectorTimeline(effect, motion) {
  const hold = effect.hold ?? 600;
  const d = svgDuration(motion);
  if (effect.trigger === "hover" || effect.trigger === "press" || effect.trigger === "scroll") {
    const length2 = REST + d + hold + d;
    return {
      length: length2,
      steps: [],
      at(ms) {
        const p = ms % length2;
        const time = p < REST ? 0 : p < REST + d ? p - REST : p < REST + d + hold ? d : Math.max(0, d - (p - REST - d - hold));
        return { time, steps: [] };
      }
    };
  }
  if (effect.trigger === "click") {
    const anims = motion.animate ?? [];
    const last = anims.reduce((n, a) => Math.max(n, a.step ?? 0), 0);
    if (last === 0) {
      const length3 = REST + d + hold;
      return { length: length3, steps: [], at: (ms) => ({ time: Math.max(0, ms % length3 - REST), steps: [] }) };
    }
    const clicks = [];
    let at = REST;
    for (let step = 1; step <= last; step++) {
      clicks.push(at);
      const ends = anims.filter((a) => (a.step ?? 0) === step).map((a) => (a.delay ?? 0) + changeLength(a));
      at += Math.max(0, ...ends) + hold;
    }
    const length2 = at;
    return {
      length: length2,
      steps: clicks,
      at(ms) {
        const p = ms % length2;
        return { time: p, steps: clicks.filter((c) => c <= p) };
      }
    };
  }
  const length = d + hold;
  return { length, steps: [], at: (ms) => ({ time: ms % length, steps: [] }) };
}
var even = (n) => Math.max(2, Math.round(n / 2) * 2);
function defaultSize(effect, motion) {
  if (effect.kind === "vector") {
    const box = svgViewBox((motion ?? effect.motion).svg);
    const aspect = box && box[2] > 0 && box[3] > 0 ? box[2] / box[3] : 1;
    return aspect >= 1 ? { width: 720, height: even(720 / aspect) } : { width: even(720 * aspect), height: 720 };
  }
  return effectInputs(effect).images.length ? { width: 1280, height: 720 } : { width: 720, height: 720 };
}
function run(bin, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn2(bin, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (d) => stderr += d.toString());
    proc.on(
      "error",
      (err) => reject(err.code === "ENOENT" ? new Error("A video subject needs ffmpeg to decode it, and it is not installed (or not on the PATH); install it, or set FFMPEG_PATH.") : err)
    );
    proc.on("close", (code) => resolve({ code: code ?? 1, stderr }));
  });
}
async function probeVideo(file) {
  const { stderr } = await run(ffmpegPath(), ["-hide_banner", "-i", file]);
  const durMatch = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  const duration = durMatch ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3]) : void 0;
  const vidLine = stderr.split("\n").find((l) => /Stream #\d+:\d+.*Video:/.test(l));
  let width;
  let height;
  if (vidLine) {
    const m = /\b(\d{2,5})x(\d{2,5})\b/.exec(vidLine);
    if (m) {
      width = Number(m[1]);
      height = Number(m[2]);
    }
  }
  const hasAudio = /Stream #\d+:\d+.*Audio:/.test(stderr);
  return { duration, width, height, hasAudio };
}
async function videoSeconds(file) {
  const probe = await probeVideo(file);
  return probe.duration;
}
async function muxAudio(videoPath, audioSource, format, duration, strict = false) {
  const isVideoFormat = format === "mp4" || format === "webm" || format === "mov";
  if (!isVideoFormat) return;
  const ext = path2.extname(videoPath);
  const muxedPath = path2.join(path2.dirname(videoPath), `.${path2.basename(videoPath, ext)}.muxed${ext}`);
  const aCodec = format === "webm" ? ["-c:a", "libopus"] : ["-c:a", "aac"];
  const muxArgs = [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    videoPath,
    "-i",
    audioSource,
    "-c:v",
    "copy",
    ...aCodec,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-t",
    String(duration),
    ...format === "mp4" ? ["-movflags", "+faststart"] : [],
    muxedPath
  ];
  let muxRes = await run(ffmpegPath(), muxArgs);
  if (muxRes.code !== 0) {
    const fallbackArgs = [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      videoPath,
      "-i",
      audioSource,
      "-c:v",
      "copy",
      "-c:a",
      "copy",
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-t",
      String(duration),
      ...format === "mp4" ? ["-movflags", "+faststart"] : [],
      muxedPath
    ];
    muxRes = await run(ffmpegPath(), fallbackArgs);
  }
  if (muxRes.code === 0 && fs2.existsSync(muxedPath)) {
    fs2.renameSync(muxedPath, videoPath);
  } else {
    try {
      fs2.unlinkSync(muxedPath);
    } catch {
    }
    if (strict) {
      throw new Error(`ffmpeg could not mux audio from "${audioSource}": ${muxRes.stderr.trim() || `exit ${muxRes.code}`}`);
    }
  }
}
async function extractVideoFrames(file, fps, frames, dir) {
  fs2.mkdirSync(dir, { recursive: true });
  const { code, stderr } = await run(ffmpegPath(), [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-stream_loop",
    "-1",
    "-i",
    file,
    "-vf",
    `fps=${fps},scale='if(gte(iw,ih),min(2048,iw),-2)':'if(gte(iw,ih),-2,min(2048,ih))'`,
    "-frames:v",
    String(frames),
    "-start_number",
    "0",
    path2.join(dir, "%06d.png")
  ]);
  const files = fs2.readdirSync(dir).filter((f) => f.endsWith(".png")).sort().map((f) => path2.join(dir, f));
  if (code !== 0 || !files.length) throw new Error(`ffmpeg could not decode the video at ${file}: ${stderr.trim() || `exit ${code}`}`);
  return files;
}
function imageNaturalSize(data) {
  const b = Buffer.isBuffer(data) ? data : Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  const ok = (width, height) => width > 0 && height > 0 ? { width, height } : void 0;
  if (b.length >= 24 && b.readUInt32BE(0) === 2303741511 && b.toString("ascii", 12, 16) === "IHDR") return ok(b.readUInt32BE(16), b.readUInt32BE(20));
  if (b.length >= 10 && b.toString("ascii", 0, 4) === "GIF8") return ok(b.readUInt16LE(6), b.readUInt16LE(8));
  if (b.length >= 26 && b.toString("ascii", 0, 2) === "BM") return ok(b.readInt32LE(18), Math.abs(b.readInt32LE(22)));
  if (b.length >= 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8 ") return ok(b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383);
    if (chunk === "VP8L") {
      const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]];
      return ok(1 + ((b1 & 63) << 8 | b0), 1 + ((b3 & 15) << 10 | b2 << 2 | (b1 & 192) >> 6));
    }
    if (chunk === "VP8X") return ok(1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3));
    return void 0;
  }
  if (b.length >= 4 && b[0] === 255 && b[1] === 216) {
    let orientation = 1;
    let off = 2;
    while (off + 9 < b.length) {
      if (b[off] !== 255) return void 0;
      const marker = b[off + 1];
      if (marker === 216 || marker === 1 || marker >= 208 && marker <= 215) {
        off += 2;
        continue;
      }
      const len = b.readUInt16BE(off + 2);
      if (marker === 225 && b.toString("ascii", off + 4, off + 10) === "Exif\0\0") orientation = exifOrientation(b, off + 10) ?? orientation;
      if (marker >= 192 && marker <= 207 && marker !== 196 && marker !== 200 && marker !== 204) {
        const height = b.readUInt16BE(off + 5);
        const width = b.readUInt16BE(off + 7);
        return orientation >= 5 && orientation <= 8 ? ok(height, width) : ok(width, height);
      }
      off += 2 + len;
    }
    return void 0;
  }
  const text = b.subarray(0, 4096).toString("utf8");
  if (/<svg\b/i.test(text)) {
    const open = /<svg\b[^>]*>/i.exec(b.toString("utf8"))?.[0] ?? "";
    const len = (name) => {
      const m = new RegExp(`\\s${name}\\s*=\\s*["']\\s*([\\d.]+)(px)?\\s*["']`, "i").exec(open);
      return m && Number(m[1]) > 0 ? Number(m[1]) : 0;
    };
    const box = svgViewBox(open);
    const hasBox = box && box[2] > 0 && box[3] > 0;
    return ok(Math.round(len("width") || (hasBox ? box[2] : 300)), Math.round(len("height") || (hasBox ? box[3] : 150)));
  }
  return void 0;
}
function exifOrientation(b, tiff) {
  if (tiff + 8 > b.length) return void 0;
  const le = b.toString("ascii", tiff, tiff + 2) === "II";
  const u16 = (o) => le ? b.readUInt16LE(o) : b.readUInt16BE(o);
  const u32 = (o) => le ? b.readUInt32LE(o) : b.readUInt32BE(o);
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > b.length) return void 0;
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > b.length) return void 0;
    if (u16(entry) === 274) return u16(entry + 8);
  }
  return void 0;
}
function dataUrlBytes(url) {
  const comma = url.indexOf(",");
  if (!/^data:/i.test(url) || comma < 0) return Buffer.alloc(0);
  const meta = url.slice(0, comma);
  const body = url.slice(comma + 1);
  return /;base64/i.test(meta) ? Buffer.from(body, "base64") : Buffer.from(decodeURIComponent(body), "utf8");
}
function backdropSize(dataUrl) {
  return imageNaturalSize(dataUrlBytes(dataUrl));
}
function checkRegion(region) {
  const bad = (why) => new Error(`region takes [x, y, width, height], normalized 0 to 1 from the top left (like [0.5, 0, 0.5, 1] for the right half); ${why}.`);
  if (!Array.isArray(region) || region.length !== 4) throw bad(`not ${JSON.stringify(region)}`);
  if (!region.every((n) => typeof n === "number" && Number.isFinite(n))) throw bad(`every entry must be a number, not ${JSON.stringify(region)}`);
  const [x, y, w, h] = region;
  if (x < 0 || y < 0 || x > 1 || y > 1) throw bad(`x and y must be between 0 and 1, not ${x} and ${y}`);
  if (!(w > 0) || !(h > 0)) throw bad(`width and height must be more than 0, not ${w} and ${h}`);
  const eps = 1e-6;
  if (x + w > 1 + eps || y + h > 1 + eps) throw bad(`x + width and y + height must be at most 1 (the box leaves the frame: ${x + w}, ${y + h})`);
  return [x, y, w, h];
}
function regionPixels(region, width, height) {
  const x = Math.min(width - 1, Math.round(region[0] * width));
  const y = Math.min(height - 1, Math.round(region[1] * height));
  const w = Math.max(1, Math.min(width - x, Math.round(region[2] * width)));
  const h = Math.max(1, Math.min(height - y, Math.round(region[3] * height)));
  return [x, y, w, h];
}
function effectFrameSize(effect, options, natural, motion) {
  const fallback = natural && natural.width > 0 && natural.height > 0 ? { width: even(natural.width), height: even(natural.height) } : defaultSize(effect, motion);
  const width = Math.max(1, Math.round(options.width ?? fallback.width));
  const height = Math.max(1, Math.round(options.height ?? (options.width ? options.width * fallback.height / fallback.width : fallback.height)));
  return { width, height };
}
function pageExtras(backdrop, box) {
  return { ...backdrop ? { backdrop: { src: backdrop.src, fit: backdrop.fit } } : {}, ...box ? { region: box } : {} };
}
async function resolveBackdrop(def, options, values, format) {
  if (!options.backdrop) return void 0;
  if (format === "svg") {
    throw new Error("An animated SVG cannot carry a backdrop picture; write .mp4, .webm, .mov, .gif or .png frames to render over it, or drop the backdrop.");
  }
  if (def.kind === "shader" && !drawsAlpha(def, values)) {
    throw new Error(
      effectInputs(def).images.length ? `"${def.id}" draws every pixel itself, so a backdrop would be hidden under it; pass the picture as its subject instead (subject: { image }, or --image).` : `"${def.id}" draws every pixel itself and takes no picture, so a backdrop would be hidden under it; pick an overlay effect ("flair effects --transparent", or findEffects({ transparent: true })), or drop the backdrop.`
    );
  }
  const src = await imageDataUrl(options.backdrop);
  return { src, fit: options.backdropFit ?? "cover", size: backdropSize(src) };
}
async function exportTiming(def, options, values, video, shutter) {
  if (!video) throw new Error(`"${def.id}" retimes video footage, so it needs a video: subject: { video: "clip.mp4" } (or --video clip.mp4).`);
  if (options.backdrop) throw new Error(`"${def.id}" fills the frame with its footage, so a backdrop would be hidden under it; drop the backdrop.`);
  if (options.region) throw new Error(`"${def.id}" retimes the whole frame, so it cannot be confined to a region; drop the region.`);
  if (options.audio === true || options.audio === "copy") {
    throw new Error(`"${def.id}" changes the footage's timing, so the video's own sound would not follow it; leave audio out, or pass an audio file to mux (audio: "track.mp3", or --audio).`);
  }
  const probe = await probeFootage(video);
  const { width, height } = effectFrameSize(def, options, probe.width && probe.height ? { width: probe.width, height: probe.height } : void 0);
  const decoded = await decodeFootage(video, width, height, probe.fps ? { fps: probe.fps } : {});
  try {
    const retime = new TimingRenderer(def, decoded.footage, { values });
    const fps = options.fps ?? decoded.footage.fps ?? 30;
    const duration = options.duration ?? retime.length / 1e3;
    const frames = Math.max(1, Math.round(duration * fps));
    const plan = planOutput(options.outputPath, { alpha: options.alpha, frames });
    const sink = await rgbaSink(plan, fps, width, height);
    const out = new Uint8ClampedArray(width * height * 4);
    const sub = shutter ? new Uint8ClampedArray(out.length) : void 0;
    const average = shutter ? new FrameAverager(width * height) : void 0;
    try {
      for (let i = 0; i < frames; i++) {
        const time = i / fps;
        if (shutter) {
          for (const t of shutterTimes(time, fps, shutter)) {
            await retime.render(t * 1e3, sub);
            average.add(sub);
          }
          average.result(out);
        } else await retime.render(time * 1e3, out);
        await sink.write(i, out);
        options.onProgress?.(i + 1, frames);
      }
      await sink.finish();
    } catch (err) {
      sink.abort();
      throw err;
    }
    if (typeof options.audio === "string" && options.audio !== "mute") await muxAudio(plan.path, options.audio, plan.format, duration, true);
    return plan.path;
  } finally {
    decoded.dispose();
  }
}
async function exportEffect(effect, options) {
  const def = resolveEffect(effect);
  if (def.kind === "camera") {
    throw new Error(`"${def.id}" is a camera move, which moves a scene's camera rather than drawing a picture; use it in a scene shot's camera ("in" or "during") and export the scene (flair scene html, lottie, motn, fcp7 or edl), or record a preview of it on a picture in a browser with recordEffect.`);
  }
  if (def.kind === "text-treatment") {
    throw new Error(textTreatmentRefusal(def.id));
  }
  if (options.preset && !def.presets?.some((p) => p.name === options.preset)) {
    const names = def.presets?.map((p) => `"${p.name}"`).join(", ");
    throw new Error(`"${def.id}" has no preset "${options.preset}"; ${names ? `its presets are ${names}` : "it has no presets"}.`);
  }
  const fromSubject = options.subject ? await nodeSubjectValues(def, options.subject) : { values: {}, video: {} };
  const explicit = await checkEffectValues(def, options.values ?? {}, { ignoreUnknownControls: options.ignoreUnknownControls });
  const values = { ...effectDefaults(def, options.preset ? { preset: options.preset } : {}), ...fromSubject.values, ...explicit };
  const fps = options.fps ?? 30;
  const shutter = checkShutter(options);
  const background = options.background ?? (def.kind === "vector" ? "#ffffff" : "#000000");
  const region = options.region === void 0 ? void 0 : checkRegion(options.region);
  if (options.backdropFit !== void 0 && !BACKDROP_FITS.includes(options.backdropFit)) {
    throw new Error(`backdropFit (--backdrop-fit) takes ${BACKDROP_FITS.join(", ")}; not "${options.backdropFit}".`);
  }
  if (options.backdrop && options.alpha) {
    throw new Error("A backdrop fills the frame, so there is no transparency left to keep; drop alpha (--alpha) to render over the backdrop, or drop the backdrop to render the effect alone with alpha.");
  }
  if (def.kind === "timing") return exportTiming(def, options, values, fromSubject.video.footage, shutter);
  if (def.kind === "vector") {
    const motion = renderVectorEffect(def, values);
    const timeline = vectorTimeline(def, motion);
    const duration2 = options.duration ?? timeline.length / 1e3;
    const frames2 = Math.max(1, Math.round(duration2 * fps));
    const plan2 = planOutput(options.outputPath, { alpha: options.alpha, frames: frames2 });
    const backdrop2 = await resolveBackdrop(def, options, values, plan2.format);
    if (plan2.format === "svg") {
      if (region) throw new Error("An animated SVG cannot be confined to a region; write .mp4, .webm, .mov, .gif or .png frames, or drop the region.");
      if (shutter) throw new Error("An animated SVG has no frames to motion-blur; write .mp4, .webm, .mov, .gif or .png frames for shutterAngle (--shutter-angle), or drop it.");
      const markup = svgAnimatedMarkup(motion, {
        ...def.hold !== void 0 ? { hold: def.hold } : {},
        ...timeline.steps.length ? { steps: timeline.steps, duration: timeline.length } : {},
        ...options.duration !== void 0 ? { duration: options.duration * 1e3 } : {},
        fps
      });
      if (!markup) throw new Error(`"${def.id}" has no <svg> to write.`);
      const size = defaultSize(def, motion);
      const w = Math.round(options.width ?? size.width);
      const h = Math.round(options.height ?? (options.width ? options.width * size.height / size.width : size.height));
      const style = !plan2.alpha && options.background ? ` style="background:${options.background.replace(/["<>&]/g, "")}"` : "";
      const out = markup.replace(
        /^<svg\b[^>]*>/,
        (open) => open.replace(/\swidth="100%"/, ` width="${w}"`).replace(/\sheight="100%"/, ` height="${h}"`).replace(/>$/, `${style}>`)
      );
      fs2.mkdirSync(path2.dirname(plan2.path), { recursive: true });
      fs2.writeFileSync(plan2.path, out, "utf8");
      options.onProgress?.(1, 1);
      return plan2.path;
    }
    const { width: width2, height: height2 } = effectFrameSize(def, options, backdrop2?.size, motion);
    const box2 = region ? regionPixels(region, width2, height2) : void 0;
    const base = frameStates(frames2, fps, box2?.[2] ?? width2, box2?.[3] ?? height2, "none", shutter);
    const pointer = options.pointer ?? "auto";
    const state = (i) => {
      const ms = shutter ? base[i].time * 1e3 : i / fps * 1e3;
      const { time, steps } = pointer === "none" && def.trigger ? { time: 0, steps: [] } : timeline.at(ms);
      return { ...base[i], svg: svgFrameMarkup(motion, { at: time, steps }) };
    };
    const rendered = await runRender({
      page: { width: width2, height: height2, frames: frames2, alpha: plan2.alpha, background, send: plan2.format === "gif" ? "rgba" : "png", ...pageExtras(backdrop2, box2) },
      state,
      plan: plan2,
      fps,
      chromeFlags: options.chromeFlags,
      software: options.software,
      ...shutter ? { subframes: shutter.samples } : {},
      ...options.onProgress ? { onProgress: options.onProgress } : {}
    });
    if (typeof options.audio === "string" && options.audio !== "mute" && options.audio !== "copy") {
      await muxAudio(rendered, options.audio, plan2.format, duration2, true);
    }
    return rendered;
  }
  const videoEntries = Object.entries(fromSubject.video);
  let duration = options.duration;
  let probedVideo;
  if (videoEntries.length) {
    probedVideo = await probeVideo(videoEntries[0][1]);
  }
  if (duration === void 0 && probedVideo?.duration !== void 0) {
    duration = probedVideo.duration;
  }
  duration ??= def.loop && def.loop <= 12 ? def.loop : 3;
  const frames = Math.max(1, Math.round(duration * fps));
  const plan = planOutput(options.outputPath, { alpha: options.alpha, frames });
  if (plan.format === "svg") {
    throw new Error(`"${def.id}" is a shader effect, which draws pixels; write .mp4, .webm, .mov, .gif or .png frames (only vector effects become SVG).`);
  }
  const backdrop = await resolveBackdrop(def, options, values, plan.format);
  const video = probedVideo?.width && probedVideo.height ? { width: probedVideo.width, height: probedVideo.height } : void 0;
  const { width, height } = effectFrameSize(def, options, backdrop?.size ?? video);
  const box = region ? regionPixels(region, width, height) : void 0;
  const interactive = effectInputs(def).interactions.length > 0;
  const states = frameStates(frames, fps, box?.[2] ?? width, box?.[3] ?? height, options.pointer ?? (interactive ? "auto" : "none"), shutter);
  const tmp = videoEntries.length ? fs2.mkdtempSync(path2.join(os2.tmpdir(), "flair-video-")) : void 0;
  try {
    const videoFrames = {};
    for (const [name, file] of videoEntries) videoFrames[name] = await extractVideoFrames(file, fps, frames, path2.join(tmp, name));
    const state = (i) => {
      if (!videoEntries.length) return states[i];
      const at = states[i].frame;
      const video2 = Object.fromEntries(Object.entries(videoFrames).map(([name, files]) => [name, files[Math.min(at, files.length - 1)]]));
      return { ...states[i], video: video2 };
    };
    const rendered = await runRender({
      page: {
        width,
        height,
        frames,
        alpha: plan.alpha,
        background,
        send: plan.format === "gif" ? "rgba" : "png",
        ...pageExtras(backdrop, box),
        shader: {
          fragment: wrapSource(def.source),
          controls: await pageControls(def.source, values),
          opaque: !plan.alpha && !drawsAlpha(def, values)
        }
      },
      state,
      plan,
      fps,
      chromeFlags: options.chromeFlags,
      software: options.software,
      stallTimeoutMs: options.stallTimeoutMs,
      ...shutter ? { subframes: shutter.samples } : {},
      ...options.onProgress ? { onProgress: options.onProgress } : {}
    });
    const audioSource = options.audio === false || options.audio === "mute" ? void 0 : typeof options.audio === "string" && options.audio !== "copy" ? options.audio : (options.audio === true || options.audio === "copy" || options.audio === void 0) && probedVideo?.hasAudio && videoEntries.length ? videoEntries[0][1] : void 0;
    if (audioSource) {
      await muxAudio(rendered, audioSource, plan.format, duration, Boolean(options.audio));
    }
    return rendered;
  } finally {
    if (tmp) fs2.rmSync(tmp, { recursive: true, force: true });
  }
}
var FORMAT_MIME_TYPES = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  gif: "image/gif",
  png: "image/png",
  svg: "image/svg+xml"
};
async function exportEffectBuffer(effect, options = {}) {
  const def = resolveEffect(effect);
  const { format = "mp4", subject: rawSubject, values: rawValues, backdrop: rawBackdrop, ...restOptions } = options;
  if (!process.env.CHROME_PATH) {
    const detectedChrome = findChrome();
    if (detectedChrome) {
      process.env.CHROME_PATH = detectedChrome;
    }
  }
  const tmpDir = fs2.mkdtempSync(path2.join(os2.tmpdir(), "flair-export-"));
  try {
    let resolvedSubject;
    if (rawSubject) {
      const list = Array.isArray(rawSubject) ? rawSubject : [rawSubject];
      const mapped = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if ("imageBuffer" in item) {
          const ext = item.ext && /^[a-z0-9]+$/i.test(item.ext) ? item.ext.toLowerCase() : "png";
          const inputPath = path2.join(tmpDir, `input_${i}.${ext}`);
          fs2.writeFileSync(inputPath, item.imageBuffer);
          mapped.push({ image: inputPath });
        } else {
          mapped.push(item);
        }
      }
      resolvedSubject = Array.isArray(rawSubject) ? mapped : mapped[0];
    }
    let backdrop;
    if (rawBackdrop !== void 0 && rawBackdrop !== "") {
      if (typeof rawBackdrop === "string") backdrop = rawBackdrop;
      else {
        const ext = rawBackdrop.ext && /^[a-z0-9]+$/i.test(rawBackdrop.ext) ? rawBackdrop.ext.toLowerCase() : "png";
        backdrop = path2.join(tmpDir, `backdrop.${ext}`);
        fs2.writeFileSync(backdrop, rawBackdrop.imageBuffer);
      }
      if (!restOptions.alpha && format !== "svg") backdrop = await imageDataUrl(backdrop);
    }
    const natural = backdrop && /^data:/i.test(backdrop) ? backdropSize(backdrop) : void 0;
    const baseSize = natural ? { width: even(natural.width), height: even(natural.height) } : defaultSize(def);
    const given = (n) => n && Number.isFinite(n) && n > 0 ? even(n) : void 0;
    const givenWidth = given(restOptions.width);
    const givenHeight = given(restOptions.height);
    const width = givenWidth ?? (givenHeight && natural ? even(givenHeight * natural.width / natural.height) : baseSize.width);
    const height = givenHeight ?? (givenWidth && natural ? even(givenWidth * natural.height / natural.width) : baseSize.height);
    const duration = format === "png" ? restOptions.duration ?? 1 : restOptions.duration;
    const fps = format === "png" ? restOptions.fps ?? 1 : restOptions.fps;
    const outputPath = path2.join(tmpDir, `output.${format}`);
    const sanitized = rawValues ? sanitizeEffectValues(def, rawValues) : void 0;
    const writtenPath = await exportEffect(def, {
      ...restOptions,
      outputPath,
      width,
      height,
      ...duration !== void 0 ? { duration } : {},
      ...fps !== void 0 ? { fps } : {},
      ...sanitized ? { values: sanitized } : {},
      ...resolvedSubject ? { subject: resolvedSubject } : {},
      ...backdrop ? { backdrop } : {},
      ignoreUnknownControls: restOptions.ignoreUnknownControls ?? true
    });
    let finalFilePath = writtenPath || outputPath;
    if (!fs2.existsSync(finalFilePath)) {
      const sequenceCandidate = outputPath.replace(/\.png$/i, "_0000.png");
      if (fs2.existsSync(sequenceCandidate)) {
        finalFilePath = sequenceCandidate;
      } else {
        finalFilePath = outputPath;
      }
    }
    const buffer = fs2.readFileSync(finalFilePath);
    return {
      buffer,
      format,
      mimeType: FORMAT_MIME_TYPES[format] ?? "application/octet-stream",
      width,
      height
    };
  } finally {
    fs2.rmSync(tmpDir, { recursive: true, force: true });
  }
}
function parseSize(size) {
  const m = /^\s*(\d+)\s*[x×X]\s*(\d+)\s*$/.exec(size);
  if (!m || Number(m[1]) < 1 || Number(m[2]) < 1) throw new Error(`--size takes width x height in pixels, like 1280x720, not "${size}".`);
  return { width: Number(m[1]), height: Number(m[2]) };
}
function parseRegion(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    throw new Error(`--region takes x,y,width,height, normalized 0 to 1 from the top left, like 0.5,0,0.5,1 for the right half; not "${text}".`);
  }
  return checkRegion(parts);
}
function parseSetValue(control, raw) {
  const text = raw.trim();
  switch (control.type) {
    case "float":
    case "int": {
      const n = Number(text);
      if (text === "" || !Number.isFinite(n)) throw new Error(`${control.name} takes a number, not "${raw}".`);
      return n;
    }
    case "bool": {
      if (/^(true|1|yes|on)$/i.test(text)) return true;
      if (/^(false|0|no|off)$/i.test(text)) return false;
      throw new Error(`${control.name} takes true or false, not "${raw}".`);
    }
    case "sampler2D":
    case "text":
      return raw;
    default: {
      if (control.color && (parseColor(text) || /^currentcolor$/i.test(text)) && !/^[-\d.]+([\s,]+[-\d.]+)*$/.test(text)) return text;
      const parts = text.split(/[\s,]+/).filter(Boolean).map(Number);
      if (!parts.length || parts.some((n) => !Number.isFinite(n))) {
        throw new Error(`${control.name} takes ${control.type === "vec2" ? 2 : control.type === "vec3" ? 3 : 4} numbers separated by commas${control.color ? ', or a colour like "#77C16A"' : ""}, not "${raw}".`);
      }
      return parts;
    }
  }
}
function parseSets(effect, sets) {
  const controls = new Map(effectControls(effect).map((c) => [c.name, c]));
  const out = {};
  for (const set of sets) {
    const eq = set.indexOf("=");
    if (eq <= 0) throw new Error(`--set takes name=value, like --set uSpeed=2, not "${set}".`);
    const name = set.slice(0, eq).trim();
    const control = controls.get(name);
    if (!control) throw new Error(`"${effect.id}" has no control "${name}"; it has ${[...controls.keys()].join(", ") || "none"}.`);
    out[name] = parseSetValue(control, set.slice(eq + 1));
  }
  return out;
}
function subjectsFromFlags(flags) {
  const weight = flags.weight === void 0 ? void 0 : /^\d+$/.test(flags.weight) ? Number(flags.weight) : flags.weight;
  return [
    ...(flags.image ?? []).map((image) => ({ image })),
    ...(flags.svg ?? []).map((svg) => ({ svg })),
    ...(flags.video ?? []).map((video) => ({ video })),
    ...(flags.text ?? []).map((text) => ({ text, ...flags.font ? { font: flags.font } : {}, ...weight !== void 0 ? { weight } : {} })),
    ...(flags.path ?? []).map((p) => ({ path: p }))
  ];
}
function parseChoices(flag, values, allowed) {
  if (!values?.length) return void 0;
  const list = values.flatMap((v) => v.split(",")).map((v) => v.trim()).filter(Boolean);
  const bad = list.filter((v) => !allowed.includes(v));
  if (bad.length) throw new Error(`${flag} takes ${allowed.join(", ")}; not ${bad.map((b) => `"${b}"`).join(", ")}.`);
  return list;
}
function effectQueryFromFlags(flags) {
  const accepts = parseChoices("--accepts", flags.accepts, EFFECT_INPUTS);
  const interaction = parseChoices("--interaction", flags.interaction, EFFECT_INTERACTIONS);
  const tags = flags.tag?.length ? flags.tag.flatMap((t) => t.split(",")).map(normaliseTag).filter(Boolean) : void 0;
  if (tags) {
    const known = effectTags().map((t) => t.tag);
    const unknown = tags.find((t) => !known.includes(t));
    if (unknown !== void 0) throw new Error(`No effect is tagged "${unknown}".${didYouMean(unknown, known)} \`flair tags\` lists the tags there are.`);
  }
  if (flags.category && !EFFECT_CATEGORIES.includes(flags.category)) {
    throw new Error(`--category takes one of ${EFFECT_CATEGORIES.join(", ")}; not "${flags.category}".`);
  }
  if (flags.kind && !["shader", "vector", "camera", "timing", "text-treatment"].includes(flags.kind)) throw new Error(`--kind takes shader, vector, camera, timing or text-treatment; not "${flags.kind}".`);
  return {
    ...accepts ? { accepts } : {},
    ...interaction ? { interaction } : {},
    ...flags.category ? { category: flags.category } : {},
    ...flags.kind ? { kind: flags.kind } : {},
    ...flags.search ? { text: flags.search } : {},
    ...tags ? { tags } : {},
    ...flags.transparent !== void 0 ? { transparent: flags.transparent } : {},
    ...flags.swift !== void 0 ? { swiftReady: flags.swift } : {}
  };
}
function describeEffect(effect) {
  const inputs = effectInputs(effect);
  const parts = [
    `${effect.kind}/${effect.category}`,
    `takes ${inputs.accepts.join(", ") || "nothing"}`,
    ...inputs.video ? [`video: ${inputs.video}`] : [],
    ...inputs.interactions.length ? [`answers ${inputs.interactions.join(", ")}`] : [],
    ...inputs.transparent ? ["overlay"] : [],
    ...effect.presets?.length ? [`presets: ${effect.presets.map((p) => p.name).join(", ")}`] : []
  ];
  return `${effect.id.padEnd(24)} ${parts.join(" \xB7 ")}`;
}

export {
  nodeSubjectValues,
  resolveEffect,
  checkEffectValues,
  vectorTimeline,
  defaultSize,
  probeVideo,
  videoSeconds,
  extractVideoFrames,
  imageNaturalSize,
  backdropSize,
  checkRegion,
  regionPixels,
  effectFrameSize,
  exportEffect,
  exportEffectBuffer,
  parseSize,
  parseRegion,
  parseSetValue,
  parseSets,
  subjectsFromFlags,
  parseChoices,
  effectQueryFromFlags,
  describeEffect
};
//# sourceMappingURL=chunk-VA7JCATY.js.map