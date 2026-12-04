import {
  namedElements,
  sceneTimeline
} from "./chunk-LYSYVS3L.js";
import {
  isSlot,
  layerWhat,
  subjectKind
} from "./chunk-TU3HVITW.js";

// src/export/notes.ts
var SCENE_EXPORT_FORMATS = ["lottie", "motn", "fcp7", "edl", "text-template"];
var FORMAT_NAMES = { lottie: "Lottie", motn: "Motion", fcp7: "FCP7 XML", edl: "the EDL", "text-template": "the text template" };
function lottiePicture(layer) {
  if (layer.effect !== void 0 || layer.source !== void 0 || !layer.subject || isSlot(layer.subject)) return void 0;
  const kind = subjectKind(layer.subject);
  if (kind === "image") return { url: layer.subject.image };
  if (kind === "svg") {
    const svg = layer.subject.svg.trim();
    return { url: svg.startsWith("<") ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : svg };
  }
  return void 0;
}
function layerBoard(t, timeline) {
  if (t.layer.rect) return t.layer.rect;
  if (!t.layer.ids) return void 0;
  const els = namedElements(t.layer.ids, timeline.shots[t.shot]?.elements ?? []);
  if (!els.length) return void 0;
  const pad = t.layer.padding ?? 0;
  const x = Math.min(...els.map((e) => e.x)) - pad;
  const y = Math.min(...els.map((e) => e.y)) - pad;
  return { x, y, width: Math.max(...els.map((e) => e.x + e.width)) + pad - x, height: Math.max(...els.map((e) => e.y + e.height)) + pad - y };
}
var named = (t) => `Layer "${t.key}" (${layerWhat(t.layer)})`;
function sceneExportNotes(scene, format, textLayers = /* @__PURE__ */ new Set()) {
  const timeline = sceneTimeline(scene);
  const notes = [];
  const name = FORMAT_NAMES[format];
  const lottie = format === "lottie" || format === "text-template";
  for (const t of timeline.layers) {
    if (textLayers.has(t.key)) {
      if (t.layer.effect !== void 0 || t.layer.source !== void 0)
        notes.push(`${named(t)} is editable text in ${name}, with its words, font, box and word timings but not its look; record it with recordEffect and place it under the text.`);
      continue;
    }
    if (lottie) {
      if (lottiePicture(t.layer)) continue;
      const why = t.layer.source !== void 0 || t.layer.effect !== void 0 ? "Lottie cannot draw shaders or Flair's vector effects" : isSlot(t.layer.subject) ? "its picture comes from a slot, filled only when it plays" : "Lottie only takes pictures (images and SVGs)";
      notes.push(`${named(t)} is left out of ${format === "lottie" ? "the Lottie file" : name}: ${why}. Record it with recordEffect and add it as a picture or video.`);
    } else if (format === "edl") {
      notes.push(`${named(t)} is a comment in the EDL, which has one picture track; place it in your editor from its times.`);
    } else {
      notes.push(`${named(t)} is a placeholder in ${name}, with its place and time but not its look; record it with recordEffect (or recordScene) and swap it in.`);
    }
  }
  for (const t of timeline.transitions) {
    const where = `Shot ${t.shot + 1}'s transition "${t.transition.effect}"`;
    if (lottie) notes.push(`${where} is a marker in ${format === "lottie" ? "the Lottie file" : name}, where the shots cut.`);
    else if (format === "motn") notes.push(`${where} is a comment in Motion, where the shots cut; add a transition there.`);
    else notes.push(`${where} is a cross dissolve in ${name}, ${t.ms} ms long.`);
  }
  if (lottie || format === "motn") {
    scene.shots.forEach((shot, i) => {
      if ((shot.behaviors ?? []).some((b) => b?.type === "path")) notes.push(`Shot ${i + 1}'s path behaviors are left out of ${name}: elements stay where the shot drew them.`);
    });
  }
  return notes;
}

export {
  SCENE_EXPORT_FORMATS,
  lottiePicture,
  layerBoard,
  sceneExportNotes
};
//# sourceMappingURL=chunk-EAVYHAOU.js.map