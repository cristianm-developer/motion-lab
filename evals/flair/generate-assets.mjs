import { cp, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { EFFECTS, drawsAlpha, effectDefaults, isTransitionEffect, renderVectorEffect } from '../../assets/library/flair/dist/catalog/index.js';
import { svgFrameMarkup } from '../../assets/library/flair/dist/vector/index.js';

const catalog = new Map(EFFECTS.map((effect) => [effect.id, effect]));
const safeText = (value, limit) => String(value ?? '').trim().slice(0, limit);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const localEffect = (effect) => {
  try { return !Object.values(effectDefaults(effect)).some((value) => typeof value === 'string' && /^https?:/i.test(value)); }
  catch { return false; }
};

function validate(config) {
  const background = catalog.get(config.backgroundId);
  const vector = catalog.get(config.vectorId);
  const overlay = config.overlayId ? catalog.get(config.overlayId) : undefined;
  if (!background || background.kind !== 'shader' || !(background.tags ?? []).includes('background') || isTransitionEffect(background) || !localEffect(background)) throw new Error('Selecciona un shader de fondo local, sin imágenes HTTP(S).');
  if (!vector || vector.kind !== 'vector' || !localEffect(vector)) throw new Error('Selecciona un efecto vectorial local, sin imágenes HTTP(S).');
  const vectorMotion = renderVectorEffect(vector, effectDefaults(vector));
  if (/(?:href|src)=["']https?:/i.test(svgFrameMarkup(vectorMotion, { at: 0, steps: vectorMotion.steps ?? [] }))) throw new Error('El vector incluye medios remotos y no se puede integrar en este paquete local.');
  if (config.overlayId && (!overlay || overlay.kind !== 'shader' || !drawsAlpha(overlay, effectDefaults(overlay)) || isTransitionEffect(overlay) || !localEffect(overlay))) throw new Error('El overlay debe ser local y estar catalogado como shader con transparencia.');
  const duration = Number(config.duration), fps = Number(config.fps);
  const width = Number(config.width), height = Number(config.height);
  if (!Number.isFinite(duration) || duration < 1 || duration > 60) throw new Error('La duración debe ser de 1 a 60 segundos.');
  if (![24, 30, 60].includes(fps)) throw new Error('FPS permitido: 24, 30 o 60.');
  if (!Number.isInteger(width) || width < 240 || width > 1920 || !Number.isInteger(height) || height < 240 || height > 1920) throw new Error('Resolución no válida.');
  const accent = String(config.accent ?? '');
  if (!/^#[0-9a-f]{6}$/i.test(accent)) throw new Error('El acento debe ser un color hexadecimal #RRGGBB.');
  return { background, vector, overlay, duration, fps, width, height, title: safeText(config.title, 90), subtitle: safeText(config.subtitle, 140), accent };
}

function fragment(id, scene) {
  const { duration, width, height, title, subtitle, accent } = scene;
  return `<!-- Flair animated asset: add this layer to a HyperFrames scene and adjust data-start/data-duration. -->
<div id="${id}" class="clip ${id}" data-flair-asset="${id}" data-start="0" data-duration="${duration}" data-width="${width}" data-height="${height}" style="--flair-accent:${accent}">
  <canvas class="${id}__background" data-flair-background aria-hidden="true"></canvas>
  ${scene.overlay ? `<canvas class="${id}__overlay" data-flair-overlay aria-hidden="true"></canvas>` : ''}
  <div class="${id}__vector" data-flair-vector aria-hidden="true"></div>
  <div class="${id}__copy" data-flair-copy><h2 data-flair-title>${escapeHtml(title)}</h2><p data-flair-subtitle>${escapeHtml(subtitle)}</p></div>
</div>
<style>
.${id}{position:absolute;inset:0;overflow:hidden;width:100%;height:100%;isolation:isolate}
.${id} [data-flair-background],.${id} [data-flair-overlay],.${id} [data-flair-vector]{position:absolute;inset:0;width:100%;height:100%;display:block}
.${id} [data-flair-background]{z-index:0}.${id} [data-flair-overlay]{z-index:1;pointer-events:none}.${id} [data-flair-vector]{z-index:2;display:grid;place-items:center;pointer-events:none}
.${id} [data-flair-vector] svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 18px var(--flair-accent))}
.${id} [data-flair-copy]{position:absolute;z-index:3;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10%;pointer-events:none;text-shadow:0 3px 26px #080a12}
.${id} [data-flair-title],.${id} [data-flair-subtitle]{background:rgba(8,10,18,.94);box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:10px}
.${id} [data-flair-title]{max-width:90%;margin:0;padding:.16em .26em;color:#fff;font:700 clamp(34px,7vw,92px)/1.02 Arial,ui-sans-serif,sans-serif;letter-spacing:-.045em}
.${id} [data-flair-subtitle]{max-width:72%;margin:18px 0 0;padding:.26em .48em;color:#edf0ff;font:400 clamp(16px,2.4vw,30px)/1.3 Arial,ui-sans-serif,sans-serif}
</style>`;
}

function assetModule(id, scene) {
  const config = JSON.stringify({ backgroundId: scene.background.id, vectorId: scene.vector.id, overlayId: scene.overlay?.id ?? null, duration: scene.duration, fps: scene.fps, width: scene.width, height: scene.height }, null, 2);
  return `import { ShaderFrames } from './runtime/index.js';
import { EFFECTS, effectDefaults, renderVectorEffect } from './runtime/catalog/index.js';
import { svgFrameMarkup } from './runtime/vector/index.js';
import { bindFlairToHyperFrames } from './hyperframes-bridge.js';

export const flairAsset = ${config};

export async function mountFlairAsset(element) {
  if (!(element instanceof Element)) throw new TypeError('Pass the animated asset root element.');
  const get = (name) => element.querySelector('[data-flair-' + name + ']');
  const bgEffect = EFFECTS.find((entry) => entry.id === flairAsset.backgroundId);
  const vectorEffect = EFFECTS.find((entry) => entry.id === flairAsset.vectorId);
  const overlayEffect = flairAsset.overlayId ? EFFECTS.find((entry) => entry.id === flairAsset.overlayId) : null;
  const width = Number(element.dataset.width) || flairAsset.width;
  const height = Number(element.dataset.height) || flairAsset.height;
  const durationSeconds = Number(element.dataset.duration) || flairAsset.duration;
  const startSeconds = Number(element.dataset.start) || 0;
  const fps = flairAsset.fps;
  const backgroundCanvas = get('background');
  const overlayCanvas = get('overlay');
  const vectorLayer = get('vector');
  const title = get('title');
  const subtitle = get('subtitle');
  for (const canvas of [backgroundCanvas, overlayCanvas].filter(Boolean)) { canvas.width = width; canvas.height = height; }
  const backgroundFrames = new ShaderFrames({ source: bgEffect.source, values: effectDefaults(bgEffect), width, height, canvas: backgroundCanvas, alpha: false });
  const overlayFrames = overlayEffect ? new ShaderFrames({ source: overlayEffect.source, values: effectDefaults(overlayEffect), width, height, canvas: overlayCanvas, alpha: true }) : null;
  const vectorMotion = renderVectorEffect(vectorEffect, effectDefaults(vectorEffect));
  await Promise.all([backgroundFrames.ready(), ...(overlayFrames ? [overlayFrames.ready()] : [])]);
  const renderFrame = (seconds, options) => {
    backgroundFrames.render(seconds, options);
    backgroundFrames.readPixels(); // Sync GPU readback so HyperFrames captures the current seek.
    if (overlayFrames) { overlayFrames.render(seconds, options); overlayFrames.readPixels(); }
    vectorLayer.innerHTML = svgFrameMarkup(vectorMotion, { at: seconds * 1000, steps: vectorMotion.steps ?? [] });
    const enter = Math.max(0, Math.min(1, seconds / .65));
    const outAt = Math.max(0, durationSeconds - .45);
    const leave = seconds > outAt ? Math.max(0, (durationSeconds - seconds) / .45) : 1;
    title.style.opacity = String(enter * leave);
    title.style.transform = 'translateY(' + ((1-enter)*26 - (1-leave)*12) + 'px)';
    subtitle.style.opacity = String(Math.max(0, Math.min(1, (seconds-.12)/.62)) * leave);
    subtitle.style.transform = 'translateY(' + ((1-enter)*16) + 'px)';
  };
  const bridge = bindFlairToHyperFrames({ durationSeconds, startSeconds, fps, renderFrame });
  bridge.renderAt(0);
  return { renderAt: bridge.renderAt, dispose() { bridge.dispose(); backgroundFrames.dispose(); overlayFrames?.dispose(); } };
}
`;
}

function previewPage(id, scene, landingName) {
  const html = fragment(id, scene);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(landingName)} · Flair asset</title><style>
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#080a12;color:#fff;font:14px/1.4 Arial,ui-sans-serif,sans-serif}#preview-host{position:absolute;inset:0}.preview-controls{position:fixed;z-index:20;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;width:min(760px,calc(100% - 32px));padding:12px 16px;border:1px solid #3c4054;border-radius:12px;background:#0b0d13eF;box-shadow:0 10px 35px #0008}.preview-controls input{flex:1;accent-color:#a99bff}.preview-controls output{min-width:55px;text-align:right;font-variant-numeric:tabular-nums}.preview-links{position:fixed;z-index:20;top:12px;right:14px;display:flex;gap:12px;padding:8px 10px;border-radius:8px;background:#0b0d13d9}.preview-links a{color:#c8beff}
</style></head><body><main id="preview-host">${html}</main><nav class="preview-links"><a href="./README.md">Integration guide</a><a href="./manifest.json">Manifest</a></nav><label class="preview-controls">Seek <input id="preview-time" type="range" min="0" max="${scene.duration}" value="0" step="${1 / scene.fps}"><output id="preview-label">0.00 s</output></label><script type="module">
import { mountFlairAsset } from './flair-asset.js';
const slider = document.getElementById('preview-time');
const label = document.getElementById('preview-label');
await mountFlairAsset(document.getElementById('${id}'));
function seek(seconds) { const time = Number(seconds); window.dispatchEvent(new CustomEvent('hf-seek', { detail: { time } })); label.value = time.toFixed(2) + ' s'; }
slider.addEventListener('input', () => seek(slider.value));
seek(0);
</script></body></html>`;
}

export async function generateFlairAssets(rawConfig, workspace) {
  const scene = validate(rawConfig);
  const id = `flair-asset-${randomUUID().slice(0, 8)}`;
  const directory = resolve(workspace, 'assets', 'generated', 'flair', id);
  const flairSource = resolve(workspace, 'assets', 'library', 'flair', 'dist');
  const bridgeSource = resolve(workspace, 'evals', 'flair', 'hyperframes', 'bridge.js');
  const flairLicense = resolve(workspace, 'assets', 'library', 'flair', 'LICENSE');
  await Promise.all([
    mkdir(resolve(directory, 'runtime'), { recursive: true }),
    mkdir(resolve(directory, 'licenses'), { recursive: true }),
  ]);
  await Promise.all([
    cp(flairSource, resolve(directory, 'runtime'), { recursive: true }),
    cp(bridgeSource, resolve(directory, 'hyperframes-bridge.js')),
    cp(flairLicense, resolve(directory, 'licenses', 'FLAIR-MIT-LICENSE.txt')),
  ]);
  const manifest = {
    id, kind: 'seekable-hyperframes-asset', name: scene.title || scene.background.name,
    effects: { background: { id: scene.background.id, name: scene.background.name }, vector: { id: scene.vector.id, name: scene.vector.name }, overlay: scene.overlay ? { id: scene.overlay.id, name: scene.overlay.name } : null },
    width: scene.width, height: scene.height, fps: scene.fps, durationSeconds: scene.duration, accent: scene.accent,
    integration: 'Mount with mountFlairAsset(element); the existing HyperFrames root timeline remains the authority for video timing.',
  };
  const readme = `# ${manifest.name}\n\nThis folder is an animated visual asset package for the local HyperFrames lab. Flair creates the shader/vector asset; HyperFrames owns the parent timeline, edit, assembly, audio, and final render. This package does not create a video project or render a finished video.\n\n## Add it to a HyperFrames project\n\n1. Keep this folder under the target project's \`assets/generated/flair/${id}\` path (it is already there when using the lab root).\n2. Copy the HTML and \`<style>\` block from \`flair-layer.fragment.html\` into the scene's \`<template>\`; edit \`data-start\` and \`data-duration\` to place the layer on the video timeline.\n3. In that scene's module script, import \`mountFlairAsset\` from \`../assets/generated/flair/${id}/flair-asset.js\` and call it with the layer element. Await its returned promise before registering the scene's existing paused root timeline. Do not create a second root timeline.\n4. Use HyperFrames to place other scenes, footage, captions and audio, then run its local check and render.\n\nThe module responds to HyperFrames' exact \`hf-seek\` time and can render the same timestamp repeatedly. It includes a synchronous WebGL readback before capture. It uses only the bundled Flair runtime and this local bridge. Keep \`licenses/FLAIR-MIT-LICENSE.txt\` with the asset.\n`;
  const preview = previewPage(id, scene, manifest.name);
  await Promise.all([
    writeFile(resolve(directory, 'index.html'), preview, 'utf8'),
    writeFile(resolve(directory, 'README.md'), readme, 'utf8'),
    writeFile(resolve(directory, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8'),
    writeFile(resolve(directory, 'flair-layer.fragment.html'), fragment(id, scene), 'utf8'),
    writeFile(resolve(directory, 'flair-asset.js'), assetModule(id, scene), 'utf8'),
  ]);
  return { id, name: manifest.name, directory, relativePath: `assets/generated/flair/${id}`, url: `/assets/generated/flair/${id}/` };
}
