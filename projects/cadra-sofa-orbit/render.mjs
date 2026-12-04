import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here);
const threeRoot = resolve(here, "../../Cadra/packages/renderer/node_modules/three");
const require = createRequire(new URL("../../Cadra/packages/encode/package.json", import.meta.url));
const { chromium } = require("playwright");
const fps = 30;
const previewOnly = process.argv.includes("--preview");
const frames = previewOnly ? 1 : 240;
const outputDir = resolve(here, "frames");
const output = resolve("C:/Users/crist/Downloads/sofa-camera-orbit.mp4");

function serveFile(res, filename) {
  if (!existsSync(filename)) { res.writeHead(404); res.end("not found"); return; }
  const mime = filename.endsWith(".js") ? "text/javascript" : filename.endsWith(".glb") ? "model/gltf-binary" : filename.endsWith(".json") ? "application/json" : filename.endsWith(".png") ? "image/png" : "text/html";
  res.writeHead(200, { "content-type": mime, "access-control-allow-origin": "*", "cache-control": "no-store" });
  createReadStream(filename).pipe(res);
}

const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (pathname.startsWith("/vendor/three/")) {
    const relative = normalize(pathname.slice("/vendor/three/".length));
    const filename = resolve(threeRoot, relative);
    if (!filename.startsWith(threeRoot)) { res.writeHead(403); res.end(); return; }
    serveFile(res, filename);
    return;
  }
  const relative = normalize(pathname === "/" ? "index.html" : pathname.slice(1));
  const filename = resolve(root, relative);
  if (!filename.startsWith(root)) { res.writeHead(403); res.end(); return; }
  serveFile(res, filename);
});

await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
const address = server.address();
const browser = await chromium.launch({
  headless: true,
  executablePath: "C:/Users/crist/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on("console", (msg) => { if (msg.type() === "error") console.error("browser:", msg.text()); });
page.on("pageerror", (error) => console.error("page:", error.message));

try {
  await page.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => window.__hf.ready);
  await page.evaluate(() => window.__hf.render(0));
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });
  for (let frame = 0; frame < frames; frame += 1) {
    await page.evaluate((time) => window.__hf.render(time), frame / fps);
    await page.screenshot({ path: join(outputDir, `frame-${String(frame).padStart(4, "0")}.jpg`), type: "jpeg", quality: 94 });
    if (frame % 30 === 0) console.log(`Rendered ${frame}/${frames} frames`);
  }
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}

if (previewOnly) {
  const preview = resolve("C:/Users/crist/Downloads/sofa-camera-orbit-preview.jpg");
  const { copyFileSync } = await import("node:fs");
  copyFileSync(join(outputDir, "frame-0000.jpg"), preview);
  console.log(`Wrote ${preview}`);
  process.exit(0);
}

const ffmpeg = spawn("ffmpeg", [
  "-y", "-hide_banner", "-loglevel", "error", "-framerate", String(fps),
  "-i", join(outputDir, "frame-%04d.jpg"), "-c:v", "libx264", "-preset", "slow",
  "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", output,
], { stdio: "inherit" });
ffmpeg.on("error", (error) => { throw error; });
await new Promise((resolveExit, reject) => ffmpeg.on("exit", (code) => code === 0 ? resolveExit() : reject(new Error(`ffmpeg exited ${code}`))));
console.log(`Wrote ${output}`);
