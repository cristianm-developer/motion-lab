import { ShaderFrames } from './runtime/index.js';
import { EFFECTS, effectDefaults, renderVectorEffect } from './runtime/catalog/index.js';
import { svgFrameMarkup } from './runtime/vector/index.js';
import { bindFlairToHyperFrames } from './hyperframes-bridge.js';

export const flairAsset = {
  "backgroundId": "aurora",
  "vectorId": "blob-morph",
  "overlayId": "bokeh",
  "duration": 18,
  "fps": 30,
  "width": 1280,
  "height": 720
};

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
