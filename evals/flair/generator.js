import { ShaderFrames } from '../../assets/library/flair/dist/index.js';
import { EFFECTS, effectDefaults, drawsAlpha, isTransitionEffect, renderVectorEffect } from '../../assets/library/flair/dist/catalog/index.js';
import { svgFrameMarkup } from '../../assets/library/flair/dist/vector/index.js';

const $ = (id) => document.getElementById(id);
const UI = {
  background: $('gen-background'), vector: $('gen-vector'), overlay: $('gen-overlay'), duration: $('gen-duration'),
  size: $('gen-size'), fps: $('gen-fps'), title: $('gen-title'), subtitle: $('gen-subtitle'), accent: $('gen-accent'),
  play: $('gen-play'), time: $('gen-time'), timeLabel: $('gen-time-label'), create: $('gen-create'), status: $('gen-status'),
  stage: $('gen-stage'), backgroundCanvas: $('gen-bg-canvas'), overlayCanvas: $('gen-overlay-canvas'),
  vectorLayer: $('gen-vector-layer'), titlePreview: $('gen-title-preview'), subtitlePreview: $('gen-subtitle-preview'), note: $('gen-stage-note'),
};

let backgroundFrames;
let overlayFrames;
let vectorMotion;
let playFrame = 0;
let playing = false;
let loading = false;
let renderRevision = 0;

const hasRemoteDefaults = (effect) => {
  try { return Object.values(effectDefaults(effect)).some((value) => typeof value === 'string' && /^https?:/i.test(value)); }
  catch { return true; }
};
const backgrounds = EFFECTS.filter((effect) => effect.kind === 'shader' && (effect.tags ?? []).includes('background') && !isTransitionEffect(effect) && !hasRemoteDefaults(effect));
const vectors = EFFECTS.filter((effect) => effect.kind === 'vector' && !hasRemoteDefaults(effect));
const overlays = EFFECTS.filter((effect) => effect.kind === 'shader' && drawsAlpha(effect, effectDefaults(effect)) && !isTransitionEffect(effect) && !hasRemoteDefaults(effect));

function fill(select, items, placeholder) {
  select.replaceChildren();
  if (placeholder) select.add(new Option(placeholder, ''));
  for (const effect of items) select.add(new Option(`${effect.name} · ${effect.id}`, effect.id));
}

function size() { return UI.size.value.split('x').map(Number); }
function duration() { return Math.max(1, Math.min(60, Number(UI.duration.value) || 6)); }
function fps() { return Number(UI.fps.value) || 30; }
function findEffect(id) { return EFFECTS.find((effect) => effect.id === id); }
function resizeCanvas(canvas, width, height) { if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; } }

async function disposeFrames() {
  backgroundFrames?.dispose(); backgroundFrames = undefined;
  overlayFrames?.dispose(); overlayFrames = undefined;
}

async function loadScene() {
  const revision = ++renderRevision;
  loading = true;
  UI.play.disabled = true;
  UI.create.disabled = true;
  UI.status.textContent = 'Preparando el shader y el vector seleccionados…';
  await disposeFrames();
  const [width, height] = size();
  UI.stage.style.aspectRatio = `${width} / ${height}`;
  resizeCanvas(UI.backgroundCanvas, width, height);
  resizeCanvas(UI.overlayCanvas, width, height);
  UI.titlePreview.textContent = UI.title.value;
  UI.subtitlePreview.textContent = UI.subtitle.value;
  UI.stage.style.setProperty('--gen-accent', UI.accent.value);

  try {
    const background = findEffect(UI.background.value);
    const vector = findEffect(UI.vector.value);
    const overlay = findEffect(UI.overlay.value);
    if (background) {
      backgroundFrames = new ShaderFrames({ source: background.source, values: effectDefaults(background), width, height, canvas: UI.backgroundCanvas, alpha: false });
      await backgroundFrames.ready();
    }
    if (overlay) {
      overlayFrames = new ShaderFrames({ source: overlay.source, values: effectDefaults(overlay), width, height, canvas: UI.overlayCanvas, alpha: true });
      await overlayFrames.ready();
    }
    vectorMotion = vector ? renderVectorEffect(vector, effectDefaults(vector)) : undefined;
    if (vectorMotion && /(?:href|src)=["']https?:/i.test(svgFrameMarkup(vectorMotion, { at: 0, steps: vectorMotion.steps ?? [] }))) throw new Error('El vector incluye medios remotos; el generador solo exporta assets locales.');
    if (revision !== renderRevision) return;
    UI.time.max = String(duration());
    UI.time.value = '0';
    renderAt(0);
    UI.play.disabled = false;
    UI.create.disabled = false;
    UI.status.textContent = `Vista lista · ${background?.name ?? 'sin fondo'} + ${vector?.name ?? 'sin vector'}${overlay ? ` + ${overlay.name}` : ''} · ${width}×${height} · ${fps()} fps.`;
  } catch (error) {
    if (revision !== renderRevision) return;
    UI.status.textContent = `No se pudo preparar el efecto: ${error.message}`;
    UI.note.textContent = 'Error al inicializar el efecto';
  } finally {
    if (revision === renderRevision) loading = false;
  }
}

function renderAt(seconds) {
  const [width, height] = size();
  const time = Math.max(0, Math.min(duration(), seconds));
  const options = { delta: 1 / fps(), frame: Math.round(time * fps()) };
  if (backgroundFrames) { backgroundFrames.render(time, options); backgroundFrames.readPixels(); }
  if (overlayFrames) { overlayFrames.render(time, options); overlayFrames.readPixels(); }
  if (vectorMotion) UI.vectorLayer.innerHTML = svgFrameMarkup(vectorMotion, { at: time * 1000, steps: vectorMotion.steps ?? [] });
  UI.vectorLayer.style.filter = `drop-shadow(0 0 18px ${UI.accent.value}99)`;
  const enter = Math.max(0, Math.min(1, time / 0.65));
  const leaveAt = Math.max(0, duration() - 0.45);
  const leave = time > leaveAt ? Math.max(0, (duration() - time) / 0.45) : 1;
  UI.titlePreview.style.opacity = String(enter * leave);
  UI.subtitlePreview.style.opacity = String(Math.max(0, Math.min(1, (time - 0.12) / 0.62)) * leave);
  UI.titlePreview.style.transform = `translateY(${(1 - enter) * 26 - (1 - leave) * 12}px)`;
  UI.subtitlePreview.style.transform = `translateY(${(1 - enter) * 16}px)`;
  UI.time.value = String(time);
  UI.timeLabel.value = `${time.toFixed(2)} s`;
  UI.note.textContent = `${time.toFixed(2)} s · cuadro ${options.frame}`;
}

function animate(now) {
  if (!playing) return;
  if (!playFrame) playFrame = now;
  const elapsed = (now - playFrame) / 1000;
  if (elapsed >= duration()) {
    playing = false; playFrame = 0; UI.play.textContent = '▶ Reproducir'; renderAt(duration()); return;
  }
  renderAt(elapsed);
  requestAnimationFrame(animate);
}

async function createProject() {
  UI.create.disabled = true;
  UI.status.textContent = 'Exportando el paquete visual y copiando el runtime local…';
  const config = {
    backgroundId: UI.background.value,
    vectorId: UI.vector.value,
    overlayId: UI.overlay.value || null,
    duration: duration(),
    fps: fps(),
    width: size()[0],
    height: size()[1],
    title: UI.title.value.trim(),
    subtitle: UI.subtitle.value.trim(),
    accent: UI.accent.value,
  };
  try {
    const response = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Falló la generación local.');
    UI.status.replaceChildren(document.createTextNode('Paquete de assets listo: '));
    const link = document.createElement('a');
    link.href = result.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = result.name;
    const details = document.createTextNode(` · carpeta ${result.relativePath}. Sigue su guía para montarlo en la timeline de HyperFrames.`);
    UI.status.append(link, details);
  } catch (error) {
    UI.status.textContent = `No se pudo exportar el paquete: ${error.message}`;
  } finally {
    UI.create.disabled = false;
  }
}

fill(UI.background, backgrounds);
fill(UI.vector, vectors);
fill(UI.overlay, overlays, 'Sin overlay');
UI.background.value = backgrounds.some((effect) => effect.id === 'aurora') ? 'aurora' : backgrounds[0]?.id;
UI.vector.value = vectors.some((effect) => effect.id === 'blob-morph') ? 'blob-morph' : vectors[0]?.id;
UI.overlay.value = overlays.some((effect) => effect.id === 'bokeh') ? 'bokeh' : '';
UI.titlePreview.textContent = UI.title.value;
UI.subtitlePreview.textContent = UI.subtitle.value;
UI.stage.style.setProperty('--gen-accent', UI.accent.value);
UI.time.addEventListener('input', () => renderAt(Number(UI.time.value)));
for (const control of [UI.background, UI.vector, UI.overlay, UI.size, UI.duration, UI.fps]) control.addEventListener('change', loadScene);
for (const control of [UI.title, UI.subtitle, UI.accent]) control.addEventListener('input', () => {
  UI.titlePreview.textContent = UI.title.value;
  UI.subtitlePreview.textContent = UI.subtitle.value;
  UI.stage.style.setProperty('--gen-accent', UI.accent.value);
  renderAt(Number(UI.time.value));
});
UI.play.addEventListener('click', () => {
  if (loading) return;
  if (playing) { playing = false; playFrame = 0; UI.play.textContent = '▶ Reproducir'; return; }
  playing = true; playFrame = 0; UI.play.textContent = 'Ⅱ Pausar'; renderAt(0); requestAnimationFrame(animate);
});
UI.create.addEventListener('click', createProject);
loadScene();
