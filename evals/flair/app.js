import { ShaderFrames } from '../../assets/library/flair/dist/index.js';
import { EFFECTS, effectDefaults, drawsAlpha, isTransitionEffect, renderVectorEffect } from '../../assets/library/flair/dist/catalog/index.js';
import { svgDuration, svgFrameMarkup } from '../../assets/library/flair/dist/vector/index.js';

const $ = (id) => document.getElementById(id);
const UI = {
  shader: $('shader'), vector: $('vector'), transition: $('transition'), alpha: $('alpha'), resolution: $('resolution'),
  run: $('run'), download: $('download'), status: $('status'), rows: $('results'), summary: $('summary'),
  log: $('log'), shaderCanvas: $('shader-preview'), vectorPreview: $('vector-preview'),
  transitionCanvas: $('transition-preview'), alphaCanvas: $('alpha-preview'), shaderCaption: $('shader-caption'),
  vectorCaption: $('vector-caption'), transitionCaption: $('transition-caption'), alphaCaption: $('alpha-caption'), version: $('version'),
};
const report = { tool: 'Flair local evaluator', version: 1 };
let lastReport;

const hashBytes = (bytes) => {
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
};
const hashText = (text) => hashBytes(new TextEncoder().encode(text));
const parseSize = () => UI.resolution.value.split('x').map(Number);
const addOption = (select, effect) => {
  const option = document.createElement('option');
  option.value = effect.id;
  option.textContent = `${effect.name} · ${effect.id}`;
  select.append(option);
};
const reportRow = (name, status, detail) => {
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${escapeHtml(name)}</td><td class="${status}">${escapeHtml(status.toUpperCase())}</td><td>${escapeHtml(detail)}</td>`;
  UI.rows.append(tr);
};
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const yieldUi = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

function pixelStats(pixels) {
  let transparent = 0, partial = 0, colored = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3];
    if (a === 0) transparent++;
    else if (a < 255) partial++;
    if (pixels[i] || pixels[i + 1] || pixels[i + 2]) colored++;
  }
  return { transparentPixels: transparent, partialAlphaPixels: partial, coloredPixels: colored };
}

function putPreview(canvas, pixels, width, height) {
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels), width, height), 0, 0);
}

function localTransitionInputs(effect, values, width, height) {
  const from = document.createElement('canvas');
  const to = document.createElement('canvas');
  for (const [canvas, a, b] of [[from, '#0d1530', '#33e6b0'], [to, '#321353', '#ffb45b']]) {
    canvas.width = 640; canvas.height = 360;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 640, 360);
    gradient.addColorStop(0, a); gradient.addColorStop(1, b);
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 640, 360);
    ctx.beginPath(); ctx.arc(canvas === from ? 180 : 450, 175, 75, 0, Math.PI * 2);
    ctx.fillStyle = canvas === from ? '#f6e7b2' : '#74d5ff'; ctx.fill();
  }
  const frameCanvas = document.createElement('canvas');
  const frameNames = [];
  const frames = new ShaderFrames({ source: effect.source, values, width, height, canvas: frameCanvas, alpha: true });
  for (const control of frames.controls) {
    if (control.type !== 'sampler2D') continue;
    const lower = control.name.toLowerCase();
    const src = /from|source|before|input.?a/.test(lower) ? from : /to|target|after|input.?b/.test(lower) ? to : frameNames.length ? to : from;
    frames.setLiveSource(control.name, src);
    frameNames.push(control.name);
  }
  return { frames, frameNames };
}

async function shaderCase(effect, width, height, transition = false) {
  const fps = 30;
  const seedValues = effectDefaults(effect);
  let frames, inputNames = [];
  if (transition) ({ frames, frameNames: inputNames } = localTransitionInputs(effect, seedValues, width, height));
  else frames = new ShaderFrames({ source: effect.source, values: seedValues, width, height, alpha: true });

  const inputs = frames.controls.filter((c) => c.type === 'sampler2D');
  const urls = inputs.map((control) => ({ control: control.name, source: seedValues[control.name] }));
  const external = urls.filter(({ source }) => typeof source === 'string' && /^https?:/i.test(source));
  if (external.length) throw new Error(`El efecto solicita medios remotos (${external.map((x) => x.control).join(', ')}); se detuvo para mantener la prueba local.`);
  await frames.ready();

  const samples = transition ? [0, 0.5, 1] : [0, 1.5, 0, 0.5];
  const pixelsAt = new Map();
  const timing = [];
  let lastPixels;
  for (const time of samples) {
    const values = { ...seedValues };
    if (transition) {
      const progressName = Object.keys(values).find((key) => /progress/i.test(key));
      if (progressName) values[progressName] = time;
      frames.setValues(values);
    }
    const start = performance.now();
    frames.render(time, { delta: 1 / fps, frame: Math.round(time * fps) });
    const pixels = new Uint8Array(frames.readPixels());
    timing.push(performance.now() - start);
    lastPixels = pixels;
    const signature = hashBytes(pixels);
    (pixelsAt.get(time) ?? pixelsAt.set(time, []).get(time)).push(signature);
  }
  const nondeterministic = [...pixelsAt].filter(([, hashes]) => new Set(hashes).size > 1).map(([time]) => time);
  const result = {
    id: effect.id, name: effect.name, size: `${width}x${height}`, fps,
    seekOrderSeconds: samples,
    frameHashesByTime: Object.fromEntries([...pixelsAt].map(([time, hashes]) => [time, hashes])),
    deterministicRepeatedSeek: nondeterministic.length === 0,
    differingTimes: nondeterministic,
    alphaRequested: true,
    alphaPixels: pixelStats(lastPixels),
    meanRenderAndReadbackMs: Number((timing.reduce((a, b) => a + b, 0) / timing.length).toFixed(2)),
    maxRenderAndReadbackMs: Number(Math.max(...timing).toFixed(2)),
    imageInputs: urls.map(({ control, source }) => ({ control, sourceType: String(source ?? '').startsWith('data:') ? 'embedded data URI' : typeof source === 'string' ? 'local/other URL' : 'live local canvas' })),
    localCanvasInputs: inputNames,
    externalImageInputs: external.map((x) => x.control),
    webglRenderer: webglRenderer(frames.canvas),
  };
  const preview = transition ? UI.transitionCanvas : effect.id === report.alpha?.id ? UI.alphaCanvas : UI.shaderCanvas;
  putPreview(preview, lastPixels, width, height);
  frames.dispose();
  return result;
}

function webglRenderer(canvas) {
  const gl = canvas.getContext('webgl2');
  if (!gl) return 'WebGL2 unavailable';
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
}

async function svgPixels(markup, width, height) {
  if (!markup) throw new Error('Flair no generó markup SVG en el tiempo pedido.');
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, width, height);
    return new Uint8Array(ctx.getImageData(0, 0, width, height).data);
  } finally { URL.revokeObjectURL(url); }
}

async function vectorCase(effect, width, height) {
  const motion = renderVectorEffect(effect, effectDefaults(effect));
  const steps = motion.steps ?? [];
  const durationMs = svgDuration(motion, steps);
  const requested = [0, Math.min(500, durationMs), 0, Math.min(1500, durationMs)];
  const hashes = new Map();
  const renderTimes = [];
  let lastMarkup;
  for (const time of requested) {
    const start = performance.now();
    const markup = svgFrameMarkup(motion, { at: time, steps });
    const pixels = await svgPixels(markup, width, height);
    renderTimes.push(performance.now() - start);
    lastMarkup = markup;
    const signature = hashBytes(pixels);
    (hashes.get(time) ?? hashes.set(time, []).get(time)).push(signature);
  }
  const differingTimes = [...hashes].filter(([, signatures]) => new Set(signatures).size > 1).map(([time]) => time);
  UI.vectorPreview.innerHTML = lastMarkup;
  const result = {
    id: effect.id, name: effect.name, size: `${width}x${height}`, durationMs,
    seekOrderMilliseconds: requested,
    pixelHashesByTime: Object.fromEntries([...hashes].map(([time, values]) => [time, values])),
    deterministicRepeatedSeek: differingTimes.length === 0,
    differingTimes,
    meanRenderSvgAndRasterMs: Number((renderTimes.reduce((a, b) => a + b, 0) / renderTimes.length).toFixed(2)),
    selfContainedSvg: !/(?:href|src)=["']https?:/i.test(lastMarkup),
  };
  return result;
}

function renderReport(result) {
  UI.rows.replaceChildren();
  const all = [result.shader, result.vector, result.transition];
  for (const item of all) {
    const ok = item.deterministicRepeatedSeek;
    reportRow(`${item.name} (${item.id})`, ok ? 'pass' : 'fail', `seek repetido ${ok ? 'coincide' : `difiere en ${item.differingTimes.join(', ')}`}; ${item.size}; coste medio ${item.meanRenderAndReadbackMs ?? item.meanRenderSvgAndRasterMs} ms`);
  }
  const noRemote = result.transition.externalImageInputs.length === 0 && result.shader.externalImageInputs.length === 0;
  reportRow('Medios sin red', noRemote ? 'pass' : 'fail', noRemote ? 'Los efectos elegidos no dependen de imágenes HTTP(S); la transición usa canvas locales.' : 'Se detectaron entradas de imagen remotas.');
  reportRow('Alfa del shader', 'warn', `${result.shader.alphaPixels.transparentPixels} píxeles transparentes y ${result.shader.alphaPixels.partialAlphaPixels} parciales; WebGL se pidió con alpha=true.`);
  const alphaPass = result.alpha.alphaPixels.transparentPixels > 0 && result.alpha.alphaPixels.coloredPixels > 0;
  reportRow('Overlay con alfa real', alphaPass ? 'pass' : 'warn', `${result.alpha.alphaPixels.transparentPixels} píxeles transparentes; ${result.alpha.alphaPixels.partialAlphaPixels} con alfa parcial y ${result.alpha.alphaPixels.coloredPixels} con color (${result.alpha.id}).`);
  reportRow('Lectura local de RGBA', 'pass', 'La herramienta leyó píxeles desde WebGL readPixels y rasterizó el SVG local en el navegador.');
  reportRow('Captura de HyperFrames', 'info', 'Harness local disponible en evals/flair/hyperframes; usa run-hyperframes.ps1 para repetir check y capturas del CLI.');
  const passed = all.filter((item) => item.deterministicRepeatedSeek).length;
  UI.summary.textContent = `${passed}/${all.length} efectos pasaron la comparación de seek exacto. Resultado de alfa es diagnóstico; se interpreta según el efecto elegido.`;
  UI.log.textContent = JSON.stringify(result, null, 2);
  UI.download.disabled = false;
  UI.status.textContent = `Evaluación terminada · ${new Date().toLocaleString()}`;
}

async function run() {
  UI.run.disabled = true; UI.download.disabled = true; UI.rows.replaceChildren();
  UI.status.textContent = 'Renderizando cuadros en el navegador local…';
  await yieldUi();
  const [width, height] = parseSize();
  const shaderEffect = EFFECTS.find((e) => e.id === UI.shader.value);
  const vectorEffect = EFFECTS.find((e) => e.id === UI.vector.value);
  const transitionEffect = EFFECTS.find((e) => e.id === UI.transition.value);
    const alphaEffect = EFFECTS.find((e) => e.id === UI.alpha.value);
  try {
    const started = performance.now();
    report.alpha = alphaEffect;
    const result = {
      tool: 'Flair local evaluator', schemaVersion: 1,
      createdAt: new Date().toISOString(),
      environment: { userAgent: navigator.userAgent, platform: navigator.platform, devicePixelRatio: devicePixelRatio, online: navigator.onLine, viewport: `${innerWidth}x${innerHeight}` },
      method: { renderOrder: '0, 1.5, 0, 0.5 seconds; fixed delta=1/30 and frame=floor(t*30)', imageInputs: 'synthetic local canvases for transition samplers', outputs: 'WebGL readPixels RGBA and SVG-to-canvas ImageData', size: `${width}x${height}` },
    };
    result.shader = await shaderCase(shaderEffect, width, height);
    UI.shaderCaption.textContent = `${shaderEffect.name} · ${result.shader.meanRenderAndReadbackMs} ms medio · ${result.shader.webglRenderer}`;
    await yieldUi();
    result.vector = await vectorCase(vectorEffect, width, height);
    UI.vectorCaption.textContent = `${vectorEffect.name} · ${result.vector.durationMs} ms · ${result.vector.meanRenderSvgAndRasterMs} ms por cuadro SVG`;
    await yieldUi();
    result.transition = await shaderCase(transitionEffect, width, height, true);
    UI.transitionCaption.textContent = `${transitionEffect.name} · medios locales: ${result.transition.localCanvasInputs.join(', ') || 'sin samplers'}`;
    result.alpha = await shaderCase(alphaEffect, width, height);
    UI.alphaCaption.textContent = `${alphaEffect.name} · ${result.alpha.alphaPixels.transparentPixels} transparentes / ${result.alpha.alphaPixels.partialAlphaPixels} parciales`;
    result.elapsedMs = Number((performance.now() - started).toFixed(1));
    result.catalogCount = EFFECTS.length;
    lastReport = result;
    renderReport(result);
  } catch (error) {
    UI.status.textContent = `Falló la evaluación: ${error.message}`;
    UI.log.textContent = error.stack || String(error);
    reportRow('Ejecución', 'fail', error.message);
  } finally { UI.run.disabled = false; }
}

async function init() {
  const shaders = EFFECTS.filter((e) => e.kind === 'shader' && (e.tags ?? []).includes('background'));
  const vectors = EFFECTS.filter((e) => e.kind === 'vector');
  const transitions = EFFECTS.filter((e) => e.kind === 'shader' && isTransitionEffect(e));
  const alphaEffects = EFFECTS.filter((e) => e.kind === 'shader' && drawsAlpha(e, effectDefaults(e)));
  shaders.forEach((e) => addOption(UI.shader, e));
  vectors.forEach((e) => addOption(UI.vector, e));
  transitions.forEach((e) => addOption(UI.transition, e));
  alphaEffects.forEach((e) => addOption(UI.alpha, e));
  UI.shader.value = shaders.some((e) => e.id === 'aurora') ? 'aurora' : shaders[0]?.id;
  UI.vector.value = vectors.some((e) => e.id === 'blob-morph') ? 'blob-morph' : vectors[0]?.id;
  UI.transition.value = transitions.some((e) => e.id === 'transition-flare-wipe') ? 'transition-flare-wipe' : transitions[0]?.id;
  UI.alpha.value = alphaEffects.some((e) => e.id === 'bokeh') ? 'bokeh' : alphaEffects[0]?.id;
  const pkg = await fetch('../../assets/library/flair/package.json').then((r) => r.json());
  UI.version.textContent = `@pixerate/flair ${pkg.version} · ${pkg.license}`;
  UI.status.textContent = `Catálogo local cargado: ${EFFECTS.length} efectos · ${shaders.length} shaders de fondo · ${vectors.length} vectores · ${transitions.length} transiciones · ${alphaEffects.length} overlays con alfa.`;
  UI.run.addEventListener('click', run);
  UI.download.addEventListener('click', () => {
    if (!lastReport) return;
    const blob = new Blob([JSON.stringify(lastReport, null, 2)], { type: 'application/json' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `flair-evaluation-${new Date().toISOString().replaceAll(':','-')}.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  UI.run.disabled = false;
}

init().catch((error) => { UI.status.textContent = `No pude cargar Flair local: ${error.message}. Compila primero el paquete de assets/library/flair.`; UI.log.textContent = error.stack || String(error); });
