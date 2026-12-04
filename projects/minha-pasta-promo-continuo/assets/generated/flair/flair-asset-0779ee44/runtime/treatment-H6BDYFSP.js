import {
  checkStage,
  getTextTreatment,
  planResolvedStage,
  resolveTextTreatment,
  textTreatmentPlan,
  textTreatmentValues,
  textTreatments
} from "./chunk-JLNOBK6N.js";
import "./chunk-MLMEMUYU.js";
import {
  didYouMean
} from "./chunk-27K5MRB7.js";
import "./chunk-G2HJ4IKN.js";
import "./chunk-ZIHP7NDO.js";
import "./chunk-KSOQVLHT.js";

// src/embed/treatment.ts
var SVG_NS = "http://www.w3.org/2000/svg";
function originOf(container) {
  const box = container.getBoundingClientRect();
  return { x: box.left + container.clientLeft - container.scrollLeft, y: box.top + container.clientTop - container.scrollTop };
}
function textPieces(range) {
  const out = [];
  const root = range.commonAncestorContainer;
  if (root.nodeType === Node.TEXT_NODE) {
    out.push({ node: root, start: range.startOffset, end: range.endOffset });
    return out;
  }
  const doc = root.ownerDocument ?? document;
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!range.intersectsNode(node)) continue;
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    if (end > start) out.push({ node, start, end });
  }
  return out;
}
function rangeRects(range, container) {
  const origin = originOf(container);
  const doc = container.ownerDocument;
  const rects = [];
  for (const piece of textPieces(range)) {
    const sub = doc.createRange();
    sub.setStart(piece.node, piece.start);
    sub.setEnd(piece.node, piece.end);
    for (const r of Array.from(sub.getClientRects?.() ?? [])) {
      if (r.width > 0.5 && r.height > 0.5) rects.push({ x: r.left - origin.x, y: r.top - origin.y, width: r.width, height: r.height });
    }
  }
  const lines = [];
  for (const r of rects) {
    const mid = r.y + r.height / 2;
    const line = lines.find((l) => mid > l.y && mid < l.y + l.height);
    if (!line) {
      lines.push({ ...r });
      continue;
    }
    const left = Math.min(line.x, r.x);
    const top = Math.min(line.y, r.y);
    line.width = Math.max(line.x + line.width, r.x + r.width) - left;
    line.height = Math.max(line.y + line.height, r.y + r.height) - top;
    line.x = left;
    line.y = top;
  }
  return lines;
}
function caretAt(node, offset, container) {
  const origin = originOf(container);
  const doc = container.ownerDocument;
  const range = doc.createRange();
  const at = Math.max(0, Math.min(offset, node.length));
  const after = at < node.length;
  if (!after && at === 0) return void 0;
  range.setStart(node, after ? at : at - 1);
  range.setEnd(node, after ? at + 1 : at);
  const r = Array.from(range.getClientRects?.() ?? []).find((x) => x.height > 0.5);
  if (!r) return void 0;
  return { x: (after ? r.left : r.right) - origin.x, y: r.top - origin.y, height: r.height };
}
var rgb = (c) => `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;
var rgba = (c) => `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${c[3]})`;
var num = (v) => String(Math.round(v * 1e3) / 1e3);
function el(doc, name, attrs) {
  const node = doc.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}
function textWidth(text, label, size) {
  try {
    const w = text.getComputedTextLength?.();
    if (typeof w === "number" && w > 0) return w;
  } catch {
  }
  return label.length * size * 0.58;
}
function drawLayer(svg, defs, layer, id) {
  const doc = svg.ownerDocument;
  const style = [];
  if (layer.blend !== "normal") style.push(`mix-blend-mode: ${layer.blend}`);
  if (layer.glow) style.push(`filter: drop-shadow(0 0 ${num(layer.glow)}px ${rgba(layer.color)})`);
  const common = { opacity: num(layer.opacity), "data-source": layer.source };
  if (style.length) common.style = style.join("; ");
  if (layer.kind === "path") {
    const g = el(doc, "g", common);
    for (const seg of layer.segments ?? []) {
      g.appendChild(el(doc, "polygon", { points: seg.points.map(([x, y]) => `${num(x)},${num(y)}`).join(" "), fill: rgb(seg.color), "fill-opacity": num(seg.color[3]) }));
    }
    svg.appendChild(g);
    return;
  }
  if (layer.kind === "text") {
    const text = el(doc, "text", { ...common, x: num(layer.x), y: num(layer.y + layer.height / 2), "dominant-baseline": "central", fill: rgb(layer.color), "fill-opacity": num(layer.color[3]), "xml:space": "preserve" });
    text.style.whiteSpace = "pre";
    if (layer.font) text.style.font = layer.font;
    text.textContent = layer.text ?? "";
    svg.appendChild(text);
    return;
  }
  if (layer.kind === "tag") {
    const g = el(doc, "g", common);
    const size = layer.size ?? 11;
    const padX = layer.padX ?? size * 0.6;
    const pill = el(doc, "rect", { x: num(layer.x), y: num(layer.y), height: num(layer.height), rx: num(layer.radius), fill: rgb(layer.color), "fill-opacity": num(layer.color[3]) });
    const text = el(doc, "text", { x: num(layer.x + padX), y: num(layer.y + layer.height / 2), "dominant-baseline": "central", fill: rgb(layer.textColor ?? [1, 1, 1, 1]) });
    text.style.font = `600 ${num(size)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    text.style.whiteSpace = "pre";
    text.textContent = layer.text ?? "";
    g.append(pill, text);
    svg.appendChild(g);
    pill.setAttribute("width", num(textWidth(text, layer.text ?? "", size) + 2 * padX));
    return;
  }
  const attrs = { ...common, x: num(layer.x), y: num(layer.y), width: num(layer.width), height: num(layer.height) };
  if (layer.radius > 0) attrs.rx = num(layer.radius);
  if (layer.stroke) {
    const s = Math.min(layer.stroke, layer.width / 2, layer.height / 2);
    Object.assign(attrs, { x: num(layer.x + s / 2), y: num(layer.y + s / 2), width: num(layer.width - s), height: num(layer.height - s), fill: "none", stroke: rgb(layer.color), "stroke-opacity": num(layer.color[3]), "stroke-width": num(s) });
    if (layer.radius > 0) attrs.rx = num(Math.max(0, layer.radius - s / 2));
  } else if (layer.gradient) {
    const gid = id();
    const g = layer.gradient;
    const grad = el(doc, "linearGradient", { id: gid, gradientUnits: "userSpaceOnUse", x1: num(g.x0), y1: num(g.y0), x2: num(g.x1), y2: num(g.y1) });
    for (const stop of g.stops) grad.appendChild(el(doc, "stop", { offset: num(stop.offset), "stop-color": rgb(stop.color), "stop-opacity": num(stop.color[3]) }));
    defs.appendChild(grad);
    attrs.fill = `url(#${gid})`;
  } else {
    attrs.fill = rgb(layer.color);
    attrs["fill-opacity"] = num(layer.color[3]);
  }
  svg.appendChild(el(doc, "rect", attrs));
}
var overlays = 0;
function drawTextTreatmentPlans(svgs, plans, idPrefix = `flair-tt${++overlays}`) {
  let next = 0;
  const id = () => `${idPrefix}-g${next++}`;
  for (const [z, svg] of [["behind", svgs.behind], ["above", svgs.above]]) {
    svg.replaceChildren();
    const defs = el(svg.ownerDocument, "defs", {});
    svg.appendChild(defs);
    for (const plan of plans) for (const layer of plan.layers) if (layer.z === z) drawLayer(svg, defs, layer, id);
  }
}
function treatmentOf(effect) {
  if (typeof effect !== "string") {
    if (effect?.kind !== "text-treatment") throw new Error(`"${effect?.id}" is not a text treatment; the treatments are ${textTreatments.map((e) => e.id).join(", ")}.`);
    return effect;
  }
  const found = getTextTreatment(effect);
  if (!found) throw new Error(`There is no text treatment "${effect}".${didYouMean(effect, textTreatments.map((e) => e.id))} The treatments are ${textTreatments.map((e) => e.id).join(", ")}.`);
  return found;
}
function prefersReducedMotion() {
  try {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
function mountTextTreatment(container, effect, options = {}) {
  let def = treatmentOf(effect);
  const doc = container.ownerDocument;
  const view = doc.defaultView;
  const clock = options.clock ?? (() => typeof performance !== "undefined" ? performance.now() : Date.now());
  const autoplay = options.autoplay ?? true;
  const checkValues = (d, values2, preset) => {
    const checked = textTreatmentValues(d, { ...preset !== void 0 && { preset }, ...values2 && { values: values2 } });
    if (checked.issues.length) throw new Error(checked.issues.join(" "));
    return checked.values;
  };
  let values = checkValues(def, options.values, options.preset);
  let given = { ...options.values };
  let resolved = resolveTextTreatment(def, values);
  const restore = { position: container.style.position, isolation: container.style.isolation };
  const computed = view?.getComputedStyle(container);
  if (!computed || computed.position === "static" || computed.position === "") container.style.position = "relative";
  container.style.isolation = "isolate";
  const svg = (z) => {
    const s = doc.createElementNS(SVG_NS, "svg");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("data-flair-treatment", def.id);
    Object.assign(s.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", zIndex: String(z) });
    return s;
  };
  const behind = svg(-1);
  const above = svg(1);
  container.prepend(behind);
  container.append(above);
  const prefix = `flair-tt${++overlays}`;
  const playing = /* @__PURE__ */ new Set();
  let frame = 0;
  let drawn = "";
  const reduceNow = () => options.reducedMotion === "always" || options.reducedMotion !== "never" && prefersReducedMotion();
  const finish = (p) => {
    if (!playing.delete(p)) return;
    p.done();
    p.onDone?.();
  };
  const render = () => {
    const now = clock();
    const plans = [];
    for (const p of [...playing]) {
      const target = typeof p.target === "function" ? p.target() : p.target;
      p.plan = planResolvedStage(resolved, p.stage, Math.max(0, now - p.start), target, p.reduce);
      if (p.plan.done) finish(p);
      else plans.push(p.plan);
    }
    const key = JSON.stringify(plans.map((p) => p.layers));
    if (key === drawn) return;
    drawn = key;
    drawTextTreatmentPlans({ behind, above }, plans, prefix);
  };
  const tick = () => {
    frame = 0;
    render();
    schedule();
  };
  const schedule = () => {
    if (!autoplay || frame || playing.size === 0 || typeof requestAnimationFrame !== "function") return;
    frame = requestAnimationFrame(tick);
  };
  const overlay = {
    get effect() {
      return def;
    },
    behind,
    above,
    get reduceMotion() {
      return reduceNow();
    },
    play(stageName, target, playOptions = {}) {
      const stage = checkStage(stageName);
      const first = typeof target === "function" ? target() : target;
      const reduce = reduceNow();
      const length = textTreatmentPlan(def, { stage, time: 0, target: first, values, reduceMotion: reduce }).duration;
      let done;
      const finished = new Promise((resolve) => done = resolve);
      const p = { stage, start: clock(), target, reduce, done, ...playOptions.onDone && { onDone: playOptions.onDone } };
      playing.add(p);
      schedule();
      if (autoplay && !def.stages[stage].loop) {
        const check = () => {
          if (!playing.has(p)) return;
          render();
          if (playing.has(p)) setTimeout(check, 250);
        };
        setTimeout(check, length + 30);
      }
      return {
        stage,
        finished,
        get plan() {
          return p.plan;
        },
        update(next) {
          const t = typeof next === "function" ? next() : next;
          textTreatmentPlan(def, { stage, time: 0, target: t, values });
          p.target = next;
        },
        stop() {
          finish(p);
          if (!autoplay || typeof requestAnimationFrame !== "function") render();
        }
      };
    },
    setValues(next) {
      values = checkValues(def, { ...values, ...next });
      given = { ...given, ...next };
      resolved = resolveTextTreatment(def, values);
    },
    setEffect(next) {
      const d = treatmentOf(next);
      const names = new Set(d.controls.map((c) => c.name));
      const kept = Object.fromEntries(Object.entries(given).filter(([k]) => names.has(k)));
      def = d;
      values = checkValues(d, kept);
      resolved = resolveTextTreatment(d, values);
      behind.setAttribute("data-flair-treatment", d.id);
      above.setAttribute("data-flair-treatment", d.id);
    },
    render,
    clear() {
      for (const p of [...playing]) finish(p);
      render();
    },
    dispose() {
      if (frame && typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
      frame = 0;
      for (const p of [...playing]) finish(p);
      behind.remove();
      above.remove();
      container.style.position = restore.position;
      container.style.isolation = restore.isolation;
    }
  };
  return overlay;
}
var TREATMENT_PREVIEW_SCRIPT = {
  lead: "A writing partner reads along as you go. ",
  sentence: [
    { text: "It checks each " },
    { text: "sentance", fix: "sentence" },
    { text: ", fixes the odd " },
    { text: "wrod", fix: "word" },
    { text: " and leaves the rest alone." }
  ],
  label: "Partner"
};
function backgroundOf(el2) {
  const view = el2.ownerDocument.defaultView;
  for (let node = el2; node && view; node = node.parentElement) {
    const bg = view.getComputedStyle(node).backgroundColor;
    if (bg && bg !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(bg)) return bg;
  }
  return "#ffffff";
}
function measure(el2, text) {
  const view = el2.ownerDocument.defaultView;
  const style = view?.getComputedStyle(el2);
  try {
    const canvas = el2.ownerDocument.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx && style) {
      ctx.font = style.font || `${style.fontSize} ${style.fontFamily}`;
      return ctx.measureText(text).width;
    }
  } catch {
  }
  const size = parseFloat(style?.fontSize ?? "16") || 16;
  return text.length * size * 0.52;
}
function previewTextTreatment(host, effect, options = {}) {
  const doc = host.ownerDocument;
  const element = doc.createElement("div");
  element.className = "flair-treatment-preview";
  Object.assign(element.style, { padding: "1em 1.25em", lineHeight: "1.6", font: "inherit", color: "inherit" });
  const p = doc.createElement("p");
  p.style.margin = "0";
  element.appendChild(p);
  host.appendChild(element);
  const base = options.clock ?? (() => typeof performance !== "undefined" ? performance.now() : Date.now());
  let pausedAt;
  let offset = 0;
  const clock = () => (pausedAt ?? base()) - offset;
  const overlay = mountTextTreatment(element, effect, { ...options, clock, autoplay: true });
  const typeMs = options.typeMs ?? 70;
  const label = options.label ?? TREATMENT_PREVIEW_SCRIPT.label;
  let run = 0;
  let disposed = false;
  let stopRun = () => void 0;
  let stopped = new Promise(() => void 0);
  const newRun = () => {
    stopRun();
    stopped = new Promise((_, reject) => stopRun = () => reject(new Error("stopped")));
    stopped.catch(() => void 0);
  };
  const wait = (ms, id) => Promise.race([
    stopped,
    new Promise((resolve) => {
      const end = clock() + ms;
      const step = () => {
        if (disposed || id !== run) return;
        if (pausedAt !== void 0) return void setTimeout(step, 200);
        const left = end - clock();
        if (left <= 0) resolve();
        else setTimeout(step, left);
      };
      step();
    })
  ]);
  const until = (playback) => Promise.race([stopped, playback.finished]);
  const build = () => {
    p.replaceChildren();
    p.append(doc.createTextNode(TREATMENT_PREVIEW_SCRIPT.lead));
    const spans = TREATMENT_PREVIEW_SCRIPT.sentence.map((part) => {
      const span = doc.createElement("span");
      span.textContent = part.text;
      p.appendChild(span);
      return { span, part };
    });
    return spans;
  };
  const textOf = (span) => span.firstChild;
  const rangeOver = (from, fromOffset, to, toOffset) => {
    const r = doc.createRange();
    r.setStart(from, fromOffset);
    r.setEnd(to, toOffset);
    return r;
  };
  const colours = () => {
    const view = doc.defaultView;
    const style = view?.getComputedStyle(p);
    return { background: backgroundOf(element), ...style?.color && { color: style.color }, ...style?.font && { font: style.font } };
  };
  const hostColour = (c) => {
    if (!c) return void 0;
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return c;
    const parts = m[1].split(",").map((x) => parseFloat(x));
    return parts.slice(0, 3).map((x) => x / 255).concat(parts[3] !== void 0 ? [parts[3]] : []);
  };
  const target = (t) => {
    const c = colours();
    return { ...t, background: hostColour(c.background), ...c.color && { color: hostColour(c.color) }, ...c.font && { font: c.font } };
  };
  const script = async (id) => {
    const spans = build();
    const first = textOf(spans[0].span);
    let caretAtNode = { node: first, offset: 0 };
    const caretTarget = () => target({ ...(() => {
      const c = caretAt(caretAtNode.node, caretAtNode.offset, element);
      return c ? { caret: c } : {};
    })(), label });
    let caret = overlay.play("caret", caretTarget);
    await wait(500, id);
    const last = textOf(spans[spans.length - 1].span);
    await until(overlay.play("checking", target({ lines: rangeRects(rangeOver(first, 0, last, last.length), element) })));
    for (const { span, part } of spans) {
      if (!("fix" in part)) continue;
      const word = textOf(span);
      caretAtNode = { node: word, offset: 0 };
      await wait(220, id);
      caretAtNode = { node: word, offset: word.length };
      await until(overlay.play("selecting", target({ lines: rangeRects(rangeOver(word, 0, word, word.length), element), .../* @__PURE__ */ ((c) => c ? { caret: c } : {})(caretAt(word, word.length, element)) })));
      caret.stop();
      const lines = rangeRects(rangeOver(word, 0, word, word.length), element);
      const start2 = caretAt(word, 0, element);
      let typed = "";
      const typing = overlay.play(
        "typing",
        () => target({ lines, text: typed, ...start2 && { caret: { ...start2, x: start2.x + measure(p, typed) } } })
      );
      for (const letter of part.fix) {
        await wait(typeMs, id);
        typed += letter;
      }
      await wait(typeMs * 2, id);
      word.data = part.fix;
      typing.stop();
      const end = caretAt(word, word.length, element);
      overlay.play("landed", target({ lines: rangeRects(rangeOver(word, 0, word, word.length), element), ...end && { caret: end } }));
      caretAtNode = { node: word, offset: word.length };
      caret = overlay.play("caret", caretTarget);
      await wait(320, id);
    }
    await wait(900, id);
    caret.stop();
    await wait(1400, id);
  };
  const loop = async (id) => {
    try {
      do
        await script(id);
      while (options.loop !== false && !disposed && id === run);
    } catch {
    }
  };
  const start = () => {
    run++;
    newRun();
    overlay.clear();
    void loop(run);
  };
  if (options.autoplay !== false) start();
  else build();
  let userPaused = false;
  let visible = true;
  const settle = () => {
    if (userPaused || !visible) {
      if (pausedAt === void 0) pausedAt = base();
    } else if (pausedAt !== void 0) {
      offset += base() - pausedAt;
      pausedAt = void 0;
      overlay.render();
    }
  };
  const observer = options.pauseWhenHidden !== false && typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    settle();
  }) : void 0;
  observer?.observe(element);
  return {
    get effect() {
      return overlay.effect;
    },
    element,
    overlay,
    play() {
      userPaused = false;
      if (run === 0) start();
      settle();
    },
    pause() {
      userPaused = true;
      settle();
    },
    setValues: (values) => overlay.setValues(values),
    setEffect: (next) => overlay.setEffect(next),
    dispose() {
      disposed = true;
      run++;
      stopRun();
      observer?.disconnect();
      overlay.dispose();
      element.remove();
    }
  };
}
export {
  TREATMENT_PREVIEW_SCRIPT,
  caretAt,
  drawTextTreatmentPlans,
  mountTextTreatment,
  previewTextTreatment,
  rangeRects,
  treatmentOf
};
//# sourceMappingURL=treatment-H6BDYFSP.js.map