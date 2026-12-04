import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { EFFECTS, drawsAlpha, effectDefaults, isTransitionEffect } from '../../assets/library/flair/dist/catalog/index.js';

const catalog = new Map(EFFECTS.map((effect) => [effect.id, effect]));
const safeText = (value, limit) => String(value ?? '').trim().slice(0, limit);

function validate(config) {
  const background = catalog.get(config.backgroundId);
  const vector = catalog.get(config.vectorId);
  const overlay = config.overlayId ? catalog.get(config.overlayId) : undefined;
  if (!background || background.kind !== 'shader' || !(background.tags ?? []).includes('background') || isTransitionEffect(background)) {
    throw new Error('Selecciona un shader de fondo del catálogo local.');
  }
  if (!vector || vector.kind !== 'vector') throw new Error('Selecciona un efecto vectorial del catálogo local.');
  if (config.overlayId && (!overlay || overlay.kind !== 'shader' || !drawsAlpha(overlay, effectDefaults(overlay)) || isTransitionEffect(overlay))) {
    throw new Error('El overlay elegido no está catalogado como shader con transparencia.');
  }
  const duration = Number(config.duration);
  const fps = Number(config.fps);
  const width = Number(config.width), height = Number(config.height);
  if (!Number.isFinite(duration) || duration < 1 || duration > 60) throw new Error('La duración debe ser de 1 a 60 segundos.');
  if (![24, 30, 60].includes(fps)) throw new Error('FPS permitido: 24, 30 o 60.');
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 240 || width > 1920 || height < 240 || height > 1920) throw new Error('Resolución no válida.');
  const accent = String(config.accent ?? '');
  if (!/^#[0-9a-f]{6}$/i.test(accent)) throw new Error('El acento debe ser un color hexadecimal #RRGGBB.');
  return { background, vector, overlay, duration, fps, width, height, title: safeText(config.title, 90), subtitle: safeText(config.subtitle, 140), accent };
}

function projectHtml(id, scene) {
  const { width, height, duration } = scene;
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${id}</title>
<style>
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080a12}#${id}{position:absolute;inset:0;overflow:hidden;background:#080a12;color:white;font-family:Arial,ui-sans-serif,sans-serif}
.layer{position:absolute;inset:0;width:100%;height:100%;display:block}.canvas-layer{z-index:0}.vector-layer{z-index:1;pointer-events:none}.vector-layer svg{width:100%;height:100%;overflow:visible}.copy{position:absolute;z-index:2;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10%;pointer-events:none;text-shadow:0 3px 26px #080a12}.copy h1,.copy p{background:rgba(8,10,18,.94);box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:10px}.copy h1{max-width:90%;margin:0;padding:.16em .26em;color:#fff;font-size:clamp(34px,7vw,92px);line-height:1.02;letter-spacing:-.045em}.copy p{max-width:72%;margin:18px 0 0;padding:.26em .48em;color:#edf0ff;font-size:clamp(16px,2.4vw,30px)}
</style></head><body>
<main id="${id}" data-composition-id="${id}" data-start="0" data-duration="${duration}" data-width="${width}" data-height="${height}">
  <canvas id="flair-background" class="layer canvas-layer clip" data-start="0" data-duration="${duration}" data-track-index="0" data-layout-allow-overflow="intentional full-frame shader layer"></canvas>
  ${scene.overlay ? `<canvas id="flair-overlay" class="layer canvas-layer clip" data-start="0" data-duration="${duration}" data-track-index="1" data-layout-allow-overflow="intentional transparent shader overlay"></canvas>` : ''}
  <div id="flair-vector" class="layer vector-layer clip" data-start="0" data-duration="${duration}" data-track-index="2" data-layout-allow-overflow="intentional full-frame SVG layer"></div>
  <section id="flair-copy" class="copy"><h1 id="flair-title"></h1><p id="flair-subtitle"></p></section>
</main>
<script src="./assets/gsap/gsap.min.js"></script><script type="module" src="./main.js"></script></body></html>`;
}

function projectMain(id, scene) {
  const config = JSON.stringify({
    backgroundId: scene.background.id, vectorId: scene.vector.id, overlayId: scene.overlay?.id ?? null,
    duration: scene.duration, fps: scene.fps, width: scene.width, height: scene.height,
    title: scene.title, subtitle: scene.subtitle, accent: scene.accent,
  }, null, 2);
  return `import { ShaderFrames } from './assets/flair/index.js';
import { EFFECTS, effectDefaults, renderVectorEffect } from './assets/flair/catalog/index.js';
import { svgFrameMarkup } from './assets/flair/vector/index.js';
import { bindFlairToHyperFrames } from './bridge.js';

const config = ${config};
const getEffect = (id) => EFFECTS.find((effect) => effect.id === id);
const root = document.getElementById('${id}');
const title = document.getElementById('flair-title');
const subtitle = document.getElementById('flair-subtitle');
title.textContent = config.title;
subtitle.textContent = config.subtitle;
root.style.setProperty('--accent', config.accent);
const bgEffect = getEffect(config.backgroundId);
const bgFrames = new ShaderFrames({ source: bgEffect.source, values: effectDefaults(bgEffect), width: config.width, height: config.height, canvas: document.getElementById('flair-background'), alpha: false });
const overlayEffect = config.overlayId ? getEffect(config.overlayId) : null;
const overlayFrames = overlayEffect ? new ShaderFrames({ source: overlayEffect.source, values: effectDefaults(overlayEffect), width: config.width, height: config.height, canvas: document.getElementById('flair-overlay'), alpha: true }) : null;
const vectorEffect = getEffect(config.vectorId);
const vectorMotion = renderVectorEffect(vectorEffect, effectDefaults(vectorEffect));
const vectorLayer = document.getElementById('flair-vector');
const ready = Promise.all([bgFrames.ready(), ...(overlayFrames ? [overlayFrames.ready()] : [])]).then(() => {
  const optionsAt = (seconds) => ({ delta: 1 / config.fps, frame: Math.round(seconds * config.fps) });
  const renderScene = (seconds, options) => {
    bgFrames.render(seconds, options);
    bgFrames.readPixels(); // Synchronous GPU barrier so local HyperFrames capture sees this exact seek.
    if (overlayFrames) { overlayFrames.render(seconds, options); overlayFrames.readPixels(); }
    vectorLayer.innerHTML = svgFrameMarkup(vectorMotion, { at: seconds * 1000, steps: vectorMotion.steps ?? [] });
    const enter = Math.max(0, Math.min(1, seconds / .65));
    const outAt = Math.max(0, config.duration - .45);
    const leave = seconds > outAt ? Math.max(0, (config.duration - seconds) / .45) : 1;
    title.style.opacity = String(enter * leave);
    title.style.transform = 'translateY(' + ((1-enter)*26 - (1-leave)*12) + 'px)';
    subtitle.style.opacity = String(Math.max(0, Math.min(1, (seconds-.12)/.62)) * leave);
    subtitle.style.transform = 'translateY(' + ((1-enter)*16) + 'px)';
  };
  const bridge = bindFlairToHyperFrames({ durationSeconds: config.duration, fps: config.fps, renderFrame: renderScene });
  bridge.renderAt(0);
  window.__timelines = window.__timelines || {};
  const timeline = gsap.timeline({ paused: true });
  timeline.to({}, { duration: config.duration });
  window.__timelines['${id}'] = timeline;
  window.__flairScene = { config, bridge, bgFrames, overlayFrames, vectorMotion };
});
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady['${id}'] = ready;
`;
}

export async function generateFlairProject(rawConfig, workspace) {
  const scene = validate(rawConfig);
  const id = `flair-scene-${randomUUID().slice(0, 8)}`;
  const directory = resolve(workspace, 'evals', 'flair', 'generated', id);
  const flairSource = resolve(workspace, 'assets', 'library', 'flair', 'dist');
  const gsapSource = resolve(workspace, 'evals', 'flair', 'hyperframes', 'node_modules', 'gsap', 'dist', 'gsap.min.js');
  const bridgeSource = resolve(workspace, 'evals', 'flair', 'hyperframes', 'bridge.js');
  const flairLicense = resolve(workspace, 'assets', 'library', 'flair', 'LICENSE');
  const gsapNotice = resolve(workspace, 'evals', 'flair', 'hyperframes', 'licenses', 'GSAP-LICENSE-NOTICE.md');
  await Promise.all([
    mkdir(resolve(directory, 'assets', 'flair'), { recursive: true }),
    mkdir(resolve(directory, 'assets', 'gsap'), { recursive: true }),
    mkdir(resolve(directory, 'licenses'), { recursive: true }),
  ]);
  await Promise.all([
    cp(flairSource, resolve(directory, 'assets', 'flair'), { recursive: true }),
    cp(gsapSource, resolve(directory, 'assets', 'gsap', 'gsap.min.js')),
    cp(bridgeSource, resolve(directory, 'bridge.js')),
    cp(flairLicense, resolve(directory, 'licenses', 'FLAIR-MIT-LICENSE.txt')),
    cp(gsapNotice, resolve(directory, 'licenses', 'GSAP-LICENSE-NOTICE.md')),
  ]);
  const packageJson = {
    name: id, private: true, type: 'module',
    scripts: { check: 'corepack pnpm exec hyperframes check . --no-cache', snapshot: 'corepack pnpm exec hyperframes snapshot . --at 0,1,3', render: 'corepack pnpm exec hyperframes render .' },
  };
  const meta = { id, name: safeText(scene.title || 'Flair HyperFrames Scene', 64), width: scene.width, height: scene.height, fps: scene.fps, duration: scene.duration };
  const readme = `# ${meta.name}\n\nGenerated locally by the Flair scene builder. The shader, vector renderer, GSAP file, and licenses are included under this folder. No CDN or hosted API is used.\n\n## Open and render\n\nOpen this folder with the local HyperFrames app, or from the lab workspace run:\n\n\`\`\`powershell\ncorepack pnpm exec hyperframes check .\\evals\\flair\\generated\\${id} --no-cache\ncorepack pnpm exec hyperframes snapshot .\\evals\\flair\\generated\\${id} --at 0,1,3\n\`\`\`\n\nEdit \`main.js\` and \`index.html\` to customize the scene. Flair is included locally in \`assets/flair\`; GSAP is included at \`assets/gsap/gsap.min.js\`. Keep the notices in \`licenses\`.\n`;
  await Promise.all([
    writeFile(resolve(directory, 'index.html'), projectHtml(id, scene), 'utf8'),
    writeFile(resolve(directory, 'main.js'), projectMain(id, scene), 'utf8'),
    writeFile(resolve(directory, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8'),
    writeFile(resolve(directory, 'package.json'), JSON.stringify(packageJson, null, 2), 'utf8'),
    writeFile(resolve(directory, 'README.md'), readme, 'utf8'),
  ]);
  return { id, name: meta.name, directory, relativePath: `evals/flair/generated/${id}`, url: `/evals/flair/generated/${id}/` };
}
