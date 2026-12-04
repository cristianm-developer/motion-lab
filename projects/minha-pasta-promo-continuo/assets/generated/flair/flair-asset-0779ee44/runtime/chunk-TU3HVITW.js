import {
  cameraEffects,
  cameraMoveValues,
  getCameraMove
} from "./chunk-5HX5MXMS.js";

// src/scene/types.ts
function isElementCommand(cmd) {
  return cmd.type === "element" && "element" in cmd && !!cmd.element;
}
function isUpdateCommand(cmd) {
  return cmd.type === "update" && "id" in cmd && typeof cmd.id === "string";
}
function isReplicateCommand(cmd) {
  return cmd.type === "replicate" && "element" in cmd && !!cmd.element && typeof cmd.count === "number";
}
function isDeleteCommand(cmd) {
  return cmd.type === "delete" && "id" in cmd && typeof cmd.id === "string";
}

// src/scene/layers.ts
var LAYER_ROLES = ["background", "subject", "overlay"];
var SUBJECT_KINDS = ["image", "video", "svg", "text"];
var LAYER_TIMING_FIELDS = ["effect", "preset", "values"];
function layerTiming(layer) {
  const t = layer.timing;
  if (t === void 0) return void 0;
  return typeof t === "string" ? { effect: t } : t;
}
var DEFAULT_TRANSITION_MS = 800;
var TRANSITION_CONTROLS = { from: "uFrom", to: "uTo", progress: "uProgress", animate: "uAnimate" };
var isSlot = (subject) => !!subject && typeof subject === "object" && typeof subject.slot === "string";
var isAsset = (subject) => !!subject && typeof subject === "object" && typeof subject.asset === "string";
var ASSET_REF = /^\S{1,200}$/;
function subjectKind(subject) {
  if (!subject || typeof subject !== "object" || Array.isArray(subject)) return void 0;
  return SUBJECT_KINDS.find((k) => k in subject);
}
function layerRole(layer) {
  return layer.role ?? (layer.rect || layer.ids ? "subject" : "background");
}
function layerKey(layer, shotIndex, layerIndex) {
  return typeof layer.id === "string" && layer.id ? layer.id : `shot${shotIndex + 1}.layer${layerIndex + 1}`;
}
function layerWhat(layer) {
  return layer.effect ?? (layer.source !== void 0 ? "shader" : "picture");
}

// src/scene/moves.ts
var DEFAULT_CAMERA_MOVE = "camera-glide";
function cameraMoveIds(role) {
  return cameraEffects.filter((m) => m.motion.role === role).map((m) => `"${m.id}"`).join(", ");
}
function resolveCameraMove(spec, role, holdMs) {
  const field = role === "transition" ? "in" : "during";
  if (typeof spec !== "string" && !(spec && typeof spec === "object" && !Array.isArray(spec))) {
    return { issues: [`Camera "${field}" is a camera move's id, or { "move": id, "ms"?, "preset"?, "values"? }; the moves for it are ${cameraMoveIds(role)}.`] };
  }
  const given = typeof spec === "string" ? { move: spec } : spec;
  const issues = [];
  for (const key of Object.keys(given)) {
    if (!["move", "ms", "preset", "values"].includes(key)) issues.push(`Camera "${field}" has no field "${key}"; it takes move, ms, preset and values.`);
  }
  const id = given.move;
  const move = typeof id === "string" ? getCameraMove(id) : void 0;
  if (!move) {
    issues.push(`There is no camera move ${JSON.stringify(id)}; camera "${field}" takes one of ${cameraMoveIds(role)}.`);
    return { issues };
  }
  if (move.motion.role !== role) {
    const other = role === "transition" ? "during" : "in";
    issues.push(
      `"${move.id}" moves the camera ${move.motion.role === "hold" ? "while a shot holds" : "into a shot"}, so it goes in camera "${other}", not "${field}"; camera "${field}" takes one of ${cameraMoveIds(role)}.`
    );
    return { issues };
  }
  let ms = role === "hold" ? holdMs ?? 800 : move.motion.duration;
  if (given.ms !== void 0) {
    if (role === "hold") issues.push(`A move while the shot holds plays across the shot's hold; set the shot's "hold" instead of "ms".`);
    else if (typeof given.ms === "number" && given.ms >= 0 && given.ms <= 1e4) ms = given.ms;
    else issues.push(`Camera "in" ms is how long the move takes, 0 to 10000 (default ${move.motion.duration} for "${move.id}").`);
  }
  if (given.values !== void 0 && (typeof given.values !== "object" || given.values === null || Array.isArray(given.values))) {
    issues.push(`Camera "${field}" values are an object of the move's controls, like { "motionBlur": 1 }.`);
  }
  const resolved = cameraMoveValues(move, {
    ...typeof given.preset === "string" ? { preset: given.preset } : {},
    ...given.values && typeof given.values === "object" && !Array.isArray(given.values) ? { values: given.values } : {}
  });
  if (given.preset !== void 0 && typeof given.preset !== "string") issues.push(`Camera "${field}" preset is a preset's name.`);
  issues.push(...resolved.issues);
  return { move: { move, values: resolved.values, ms: move.motion.duration === 0 && role === "transition" ? 0 : ms }, issues };
}
var TRANSITION_CAMERA_MOVE = "camera-cut";
function shotInMove(shot) {
  if (!shot.camera) return void 0;
  const spec = shot.camera.in ?? (shot.transition ? TRANSITION_CAMERA_MOVE : DEFAULT_CAMERA_MOVE);
  return resolveCameraMove(spec, "transition").move ?? resolveCameraMove(DEFAULT_CAMERA_MOVE, "transition").move;
}
function shotTransitionMs(shot) {
  const t = shot.transition;
  if (!t || typeof t !== "object") return 0;
  return typeof t.ms === "number" && t.ms >= 0 ? t.ms : DEFAULT_TRANSITION_MS;
}
function shotHoldMove(shot) {
  const spec = shot.camera?.during;
  return spec === void 0 ? void 0 : resolveCameraMove(spec, "hold", shot.hold ?? 800).move;
}
function moveView(move, from, to, u, stage) {
  return move.move.motion.view({ from, to, u, stage, ms: move.ms }, move.values);
}

// src/scene/replicator.ts
function expandReplicator(prototype, config) {
  const count = Math.max(0, Math.floor(config.count));
  if (count === 0) return [];
  const originX = config.origin ? config.origin[0] : prototype.x;
  const originY = config.origin ? config.origin[1] : prototype.y;
  const elements = [];
  for (let i = 0; i < count; i++) {
    const el = {
      ...prototype,
      id: `${prototype.id}_${i}`
    };
    let px = originX;
    let py = originY;
    switch (config.pattern) {
      case "grid": {
        const cols = config.columns ?? Math.ceil(Math.sqrt(count));
        const colSpacing = config.columnSpacing ?? prototype.width + 20;
        const rowSpacing = config.rowSpacing ?? prototype.height + 20;
        const col = i % cols;
        const row = Math.floor(i / cols);
        px = originX + col * colSpacing;
        py = originY + row * rowSpacing;
        break;
      }
      case "line": {
        if (config.startPoint && config.endPoint) {
          const t = count > 1 ? i / (count - 1) : 0;
          px = config.startPoint[0] + (config.endPoint[0] - config.startPoint[0]) * t;
          py = config.startPoint[1] + (config.endPoint[1] - config.startPoint[1]) * t;
        } else {
          const spacing = config.spacing ?? prototype.width + 20;
          px = originX + i * spacing;
          py = originY;
        }
        break;
      }
      case "circle": {
        const radius = config.radius ?? 150;
        const angleStep = 2 * Math.PI / count;
        const angle = (config.startAngle ?? 0) + i * angleStep;
        px = originX + radius * Math.cos(angle);
        py = originY + radius * Math.sin(angle);
        break;
      }
      case "spiral": {
        const baseRadius = config.radius ?? 40;
        const tightness = config.spiralTightness ?? 12;
        const angleStep = Math.PI / 4;
        const angle = (config.startAngle ?? 0) + i * angleStep;
        const r = baseRadius + tightness * i;
        px = originX + r * Math.cos(angle);
        py = originY + r * Math.sin(angle);
        break;
      }
    }
    el.x = px;
    el.y = py;
    if (config.sequence && config.sequence.offset !== void 0) {
      const { property, offset } = config.sequence;
      if (property === "opacity") {
        const base = prototype.opacity ?? 1;
        el.opacity = Math.max(0, Math.min(1, base + i * offset));
      } else if (property === "rotation") {
        const base = prototype.rotation ?? 0;
        el.rotation = base + i * offset;
      } else if (property === "scale") {
        const factor = 1 + i * offset;
        el.width = Math.max(1, prototype.width * factor);
        el.height = Math.max(1, prototype.height * factor);
      } else if (property === "x") {
        el.x += i * offset;
      } else if (property === "y") {
        el.y += i * offset;
      }
    }
    elements.push(el);
  }
  return elements;
}
var REPLICATOR_PATTERNS = ["grid", "line", "circle", "spiral"];
var MAX_REPLICAS = 500;
function replicateCommands(cmd) {
  const delay = cmd.sequence?.delayPerItem ?? 0;
  return expandReplicator(cmd.element, cmd).map((element, i) => ({ command: { type: "element", element }, delayMs: Math.max(0, delay) * i }));
}
function replicaIds(cmd) {
  const count = Math.max(0, Math.min(MAX_REPLICAS, Math.floor(cmd.count)));
  return Array.from({ length: count }, (_, i) => `${cmd.element.id}_${i}`);
}
function replicateIssues(cmd) {
  const issues = [];
  const el = cmd.element;
  if (!el || typeof el !== "object" || typeof el.id !== "string" || !["x", "y", "width", "height"].every((k) => typeof el[k] === "number"))
    issues.push('A "replicate" command needs an "element" to copy, with a string id and numbers x, y, width and height.');
  if (!REPLICATOR_PATTERNS.includes(cmd.pattern))
    issues.push(`A "replicate" pattern is one of ${REPLICATOR_PATTERNS.map((p) => `"${p}"`).join(", ")}, not ${JSON.stringify(cmd.pattern)}.`);
  if (!(typeof cmd.count === "number" && Number.isInteger(cmd.count) && cmd.count >= 1 && cmd.count <= MAX_REPLICAS))
    issues.push(`A "replicate" count is a whole number of copies, 1 to ${MAX_REPLICAS}.`);
  const seq = cmd.sequence;
  if (seq !== void 0) {
    const props = ["opacity", "rotation", "scale", "x", "y"];
    if (typeof seq !== "object" || seq === null) issues.push('A "replicate" sequence is { property?, offset?, delayPerItem? }.');
    else {
      if (seq.property !== void 0 && !props.includes(seq.property)) issues.push(`A "replicate" sequence's property is one of ${props.map((p) => `"${p}"`).join(", ")}.`);
      if (seq.delayPerItem !== void 0 && !(typeof seq.delayPerItem === "number" && seq.delayPerItem >= 0)) issues.push(`A "replicate" sequence's delayPerItem is ms, 0 or more.`);
    }
  }
  return issues;
}

export {
  isElementCommand,
  isUpdateCommand,
  isReplicateCommand,
  isDeleteCommand,
  LAYER_ROLES,
  SUBJECT_KINDS,
  LAYER_TIMING_FIELDS,
  layerTiming,
  DEFAULT_TRANSITION_MS,
  TRANSITION_CONTROLS,
  isSlot,
  isAsset,
  ASSET_REF,
  subjectKind,
  layerRole,
  layerKey,
  layerWhat,
  DEFAULT_CAMERA_MOVE,
  cameraMoveIds,
  resolveCameraMove,
  TRANSITION_CAMERA_MOVE,
  shotInMove,
  shotTransitionMs,
  shotHoldMove,
  moveView,
  expandReplicator,
  REPLICATOR_PATTERNS,
  MAX_REPLICAS,
  replicateCommands,
  replicaIds,
  replicateIssues
};
//# sourceMappingURL=chunk-TU3HVITW.js.map