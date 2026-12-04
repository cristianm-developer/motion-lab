import {
  LAYER_ROLES,
  isDeleteCommand,
  isElementCommand,
  isReplicateCommand,
  isSlot,
  isUpdateCommand,
  layerKey,
  layerRole,
  moveView,
  replicateCommands,
  resolveCameraMove,
  shotHoldMove,
  shotInMove,
  shotTransitionMs
} from "./chunk-TU3HVITW.js";
import {
  CAMERA_STEPS,
  DEFAULT_STAGE,
  areaOf,
  boardHeight,
  boundsOf,
  calculateFramingRect,
  cameraAngle,
  centreOf,
  frame,
  isAngled,
  overlapArea,
  projectPoint,
  viewAt
} from "./chunk-5HX5MXMS.js";
import {
  ManualClock
} from "./chunk-L3RJCXUX.js";
import {
  behaviorProps
} from "./chunk-CRFXIIZB.js";

// src/scene/check.ts
var NO_CHECK = { framing: [], overlaps: [], edges: [], underTitle: [] };
var SMALL_TEXT_PX = 24;
function titleBox(title, stage) {
  const width = Math.min(stage.width, title.length * 20 + 64);
  return { x: (stage.width - width) / 2, y: 24, width, height: 60 };
}
function touchedIds(shot) {
  const ids = /* @__PURE__ */ new Set();
  for (const cmd of shot.run ?? []) {
    if (isElementCommand(cmd)) {
      ids.add(cmd.element.id);
    } else if ("id" in cmd && typeof cmd.id === "string") {
      ids.add(cmd.id);
    }
  }
  return [...ids];
}
var IN_FRAME = 0.95;
function screenBox(box, view, stage) {
  const corners = [
    [box.x, box.y],
    [box.x + box.width, box.y],
    [box.x, box.y + box.height],
    [box.x + box.width, box.y + box.height]
  ].map(([x2, y2]) => projectPoint(view, stage, [x2, y2]));
  if (corners.some((c) => !c)) return null;
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}
function checkShot(shot, elements, view, stage, title) {
  const screen = { x: 0, y: 0, width: stage.width, height: boardHeight(stage) };
  const touched = new Set(touchedIds(shot));
  const framing = [];
  const edges = [];
  const overlaps = [];
  const activeElements = elements.filter((e) => !e.isDeleted && (e.opacity === void 0 || e.opacity > 0));
  for (const el of activeElements) {
    const box = screenBox(boundsOf(el), view, stage);
    const overlap = box ? overlapArea(box, screen) : 0;
    const boxArea = box ? areaOf(box) : 0;
    if (touched.has(el.id)) {
      if (overlap === 0) {
        framing.push({ id: el.id, how: "outside" });
      } else if (boxArea > 0 && overlap / boxArea < IN_FRAME) {
        framing.push({ id: el.id, how: "cut" });
      }
    } else if (overlap > 0 && boxArea > 0 && overlap / boxArea < IN_FRAME) {
      edges.push(el.id);
    }
  }
  const touchedList = activeElements.filter((e) => touched.has(e.id));
  for (let i = 0; i < touchedList.length; i++) {
    for (let j = i + 1; j < touchedList.length; j++) {
      const a = touchedList[i];
      const b = touchedList[j];
      const aBox = boundsOf(a);
      const bBox = boundsOf(b);
      const ol = overlapArea(aBox, bBox);
      const minArea = Math.min(areaOf(aBox), areaOf(bBox));
      if (minArea > 0 && ol / minArea > 0.3) {
        overlaps.push([a.id, b.id]);
      }
    }
  }
  const smallTexts = [];
  let smallestText;
  for (const el of activeElements) {
    if (el.text && el.fontSize) {
      const b = boundsOf(el);
      const top = projectPoint(view, stage, [b.x + b.width / 2, b.y + b.height / 2]);
      const bottom = projectPoint(view, stage, [b.x + b.width / 2, b.y + b.height / 2 + el.fontSize]);
      if (!top || !bottom) continue;
      const px = Math.round(Math.hypot(bottom[0] - top[0], bottom[1] - top[1]));
      const item = { id: el.id, text: el.text, px };
      if (!smallestText || px < smallestText.px) {
        smallestText = item;
      }
      if (px < SMALL_TEXT_PX) {
        smallTexts.push(item);
      }
    }
  }
  const underTitle = [];
  if (title) {
    const tBox = titleBox(title, stage);
    for (const el of activeElements) {
      const box = screenBox(boundsOf(el), view, stage);
      if (box && overlapArea(box, tBox) > 0) {
        underTitle.push(el.id);
      }
    }
  }
  return {
    framing,
    overlaps,
    smallestText,
    smallTexts: smallTexts.length ? smallTexts : void 0,
    edges,
    underTitle
  };
}

// src/scene/report.ts
function reviewScene(scene, logs, options = {}) {
  const warnings = [];
  const notes = [];
  const minTextPx = options.minTextPx ?? 18;
  const totalMs = logs.length > 0 ? logs[logs.length - 1].end : 0;
  const totalSec = (totalMs / 1e3).toFixed(1);
  if (scene.target) {
    const [minS, maxS] = scene.target;
    const durS = totalMs / 1e3;
    if (durS < minS) {
      warnings.push(`Scene is ${totalSec}s, shorter than target minimum (${minS}s).`);
    } else if (durS > maxS) {
      warnings.push(`Scene is ${totalSec}s, longer than target maximum (${maxS}s).`);
    }
  }
  for (const log of logs) {
    const shotPrefix = `Shot ${log.index}:`;
    if (log.failed.length > 0) {
      warnings.push(`${shotPrefix} ${log.failed.length} command(s) failed: ${log.failed.join(", ")}`);
    }
    for (const f of log.framing) {
      warnings.push(`${shotPrefix} element "${f.id}" is ${f.how} of the camera frame.`);
    }
    for (const [a, b] of log.overlaps) {
      notes.push(`${shotPrefix} elements "${a}" and "${b}" overlap significantly.`);
    }
    if (log.smallTexts) {
      for (const t of log.smallTexts) {
        if (t.px < minTextPx) {
          warnings.push(`${shotPrefix} text "${t.text}" is only ${t.px}px on screen (less than ${minTextPx}px minimum).`);
        }
      }
    }
    for (const id of log.underTitle) {
      warnings.push(`${shotPrefix} element "${id}" is partially covered by the title bar.`);
    }
  }
  const lines = [
    `# Scene Preview Review: ${scene.title || scene.name}`,
    `**Total Duration:** ${totalSec}s (${logs.length} shots)`,
    ""
  ];
  if (warnings.length > 0) {
    lines.push("### \u26A0\uFE0F Warnings to Address:");
    for (const w of warnings) lines.push(`- ${w}`);
    lines.push("");
  } else {
    lines.push("\u2705 No critical layout or framing warnings.");
    lines.push("");
  }
  if (notes.length > 0) {
    lines.push("### \u2139\uFE0F Layout Notes:");
    for (const n of notes) lines.push(`- ${n}`);
    lines.push("");
  }
  lines.push("### Shot Breakdown");
  lines.push("| Shot | Start | End | Duration | Title / Caption |");
  lines.push("|:---:|:---:|:---:|:---:|:---|");
  for (const log of logs) {
    const dur = ((log.end - log.start) / 1e3).toFixed(1);
    const text = log.title || log.caption || "\u2014";
    lines.push(`| ${log.index} | ${(log.start / 1e3).toFixed(1)}s | ${(log.end / 1e3).toFixed(1)}s | ${dur}s | ${text.slice(0, 40)} |`);
  }
  return {
    totalMs,
    warnings,
    notes,
    markdown: lines.join("\n")
  };
}

// src/scene/player.ts
var MemorySceneBoard = class {
  view;
  elMap = /* @__PURE__ */ new Map();
  currentTitle = "";
  currentCaption = "";
  /** The layers last shown, bottom of the stack first. */
  layers = [];
  /** The transition last shown, while one plays. */
  transition;
  constructor(stage = DEFAULT_STAGE) {
    this.view = viewAt(stage.width / 2, stage.height / 2, 1, stage);
  }
  getView() {
    return this.view;
  }
  setView(view) {
    this.view = view;
  }
  elements() {
    return Array.from(this.elMap.values());
  }
  runCommand(cmd) {
    if (isReplicateCommand(cmd)) {
      for (const { command } of replicateCommands(cmd)) this.runCommand(command);
    } else if (isElementCommand(cmd)) {
      this.elMap.set(cmd.element.id, { ...cmd.element });
    } else if (isUpdateCommand(cmd)) {
      const existing = this.elMap.get(cmd.id);
      if (existing) {
        this.elMap.set(cmd.id, { ...existing, ...cmd.props });
      }
    } else if (isDeleteCommand(cmd)) {
      this.elMap.delete(cmd.id);
    } else if (cmd.type === "clear") {
      this.elMap.clear();
    }
  }
  setTitle(text) {
    this.currentTitle = text;
  }
  setCaption(text) {
    this.currentCaption = text;
  }
  setLayers(layers, _ms) {
    this.layers = layers;
  }
  setTransition(transition) {
    this.transition = transition;
  }
};
function namedElements(ids, elements) {
  const wanted = new Set(ids);
  return elements.filter((el) => wanted.has(el.id) || wanted.has(el.id.replace(/_\d+$/, "")));
}
function behaviorBase(board, behaviors) {
  const base = /* @__PURE__ */ new Map();
  for (const b of behaviors) {
    const el = board.elements().find((e) => e.id === b.target);
    if (el && !base.has(b.target)) base.set(b.target, { ...el });
  }
  return base;
}
function applyBehaviors(board, behaviors, elapsedMs, holdMs, base, layerValues = /* @__PURE__ */ new Map()) {
  const layers = /* @__PURE__ */ new Map();
  for (const b of behaviors) {
    if (!b || typeof b !== "object" || typeof b.target !== "string") continue;
    const element = base.get(b.target);
    if (element) {
      board.runCommand({ type: "update", id: b.target, props: behaviorProps(b, elapsedMs / 1e3, holdMs / 1e3, element) });
    } else if (layerValues.has(b.target) && b.type !== "path") {
      layers.set(b.target, { ...layers.get(b.target), ...behaviorProps(b, elapsedMs / 1e3, holdMs / 1e3, layerValues.get(b.target)) });
    }
  }
  return layers;
}
function activeLayer(timed, ms, subjects, changed) {
  const { layer } = timed;
  const given = layer.subject;
  const subject = isSlot(given) && subjects && subjects[given.slot] !== void 0 ? subjects[given.slot] : given;
  return {
    key: timed.key,
    shot: timed.shot,
    layer,
    role: timed.role,
    ...subject !== void 0 ? { subject } : {},
    values: { ...layer.values ?? {}, ...changed ?? {} },
    opacity: layerOpacityAt(timed, ms),
    ms: ms - timed.startMs,
    startMs: timed.startMs,
    endMs: timed.endMs
  };
}
function sceneSlots(scene) {
  const slots = /* @__PURE__ */ new Map();
  scene.shots.forEach((shot, s) => {
    for (const layer of Array.isArray(shot?.layers) ? shot.layers : []) {
      if (isSlot(layer?.subject) && !slots.has(layer.subject.slot)) slots.set(layer.subject.slot, s);
    }
  });
  return slots;
}
function shotView(shot, elements, stage, current) {
  const camera = shot.camera;
  if (!camera) return void 0;
  let view = { zoom: current.zoom, scrollX: current.scrollX, scrollY: current.scrollY };
  let framed;
  if ("frame" in camera) {
    const targetElements = namedElements(camera.frame, elements);
    if (targetElements.length === 0) {
      const drawn = [];
      for (const cmd of shot.run ?? []) {
        if (isElementCommand(cmd)) drawn.push(cmd.element);
        else if (isReplicateCommand(cmd)) drawn.push(...replicateCommands(cmd).map((r) => r.command.element));
      }
      targetElements.push(...namedElements(camera.frame, drawn));
    }
    framed = calculateFramingRect(targetElements, stage, {
      padding: camera.padding,
      minWidth: camera.minWidth,
      minHeight: camera.minHeight
    });
  } else if ("width" in camera) {
    framed = camera;
  }
  if (framed) view = frame(framed, stage);
  const angle = cameraAngle({
    tilt: camera.tilt ?? current.tilt,
    turn: camera.turn ?? current.turn,
    roll: camera.roll ?? current.roll,
    perspective: camera.perspective ?? current.perspective
  });
  const angled = { ...view, ...angle };
  return framed && isAngled(angled) ? fitAngled(angled, framed, stage) : angled;
}
function fitAngled(view, box, stage) {
  const [cx, cy] = centreOf(view, stage);
  const halfW = stage.width / 2;
  const halfH = boardHeight(stage) / 2;
  let fitted = view;
  for (let i = 0; i < 4; i++) {
    let spread = 0;
    for (const corner of [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]]) {
      const p = projectPoint(fitted, stage, corner);
      spread = p ? Math.max(spread, Math.abs(p[0] - halfW) / halfW, Math.abs(p[1] - halfH) / halfH) : Infinity;
      if (!p) break;
    }
    if (spread <= 1.001) break;
    const zoom = fitted.zoom / (Number.isFinite(spread) ? spread : 2);
    fitted = { ...fitted, ...viewAt(cx, cy, zoom, stage) };
  }
  return fitted;
}
var STEP_MS = 50;
async function playScene(scene, board, clock, options = {}) {
  const stage = {
    width: scene.stage?.width ?? DEFAULT_STAGE.width,
    height: scene.stage?.height ?? DEFAULT_STAGE.height,
    caption: scene.stage?.caption ?? DEFAULT_STAGE.caption
  };
  const timeline = sceneTimeline(scene);
  const shots = [];
  const begin = clock.now();
  let showing = [];
  const changed = /* @__PURE__ */ new Map();
  const missing = /* @__PURE__ */ new Map();
  if (options.subjects) {
    for (const [slot, shotIdx] of sceneSlots(scene)) {
      if (options.subjects[slot] === void 0) {
        const given = Object.keys(options.subjects);
        const list = missing.get(shotIdx) ?? [];
        list.push(`No subject was given for the slot "${slot}"; pass subjects: { ${slot}: { image | video | svg | text } }${given.length ? ` (the subjects given fill ${given.map((g) => `"${g}"`).join(", ")})` : ""}.`);
        missing.set(shotIdx, list);
      }
    }
  }
  for (const [idx, shot] of scene.shots.entries()) {
    const shotStart = clock.now() - begin;
    const shotBegan = clock.now();
    const failedCmds = [...missing.get(idx) ?? []];
    const entry = timeline.shots[idx];
    const shown = /* @__PURE__ */ new Set();
    const showLayers = () => {
      const ms = Math.min(entry.startMs + (clock.now() - shotBegan), timeline.durationMs - 1e-3);
      showing = layersAt(timeline, ms).map((t) => activeLayer(t, ms, options.subjects, changed.get(t.key)));
      for (const l of showing) shown.add(l.key);
      board.setLayers?.(showing, ms);
    };
    showLayers();
    const targetView = shotView(shot, board.elements(), stage, board.getView());
    if (shot.camera?.in !== void 0) failedCmds.push(...resolveCameraMove(shot.camera.in, "transition").issues);
    if (shot.camera?.during !== void 0) failedCmds.push(...resolveCameraMove(shot.camera.during, "hold", shot.hold ?? 800).issues);
    const move = idx === 0 || !targetView ? void 0 : shotInMove(shot);
    const fromView = board.getView();
    const later = [];
    const runCommands = async () => {
      for (const cmd of shot.run ?? []) {
        try {
          if (isReplicateCommand(cmd)) {
            for (const copy of replicateCommands(cmd)) {
              if (copy.delayMs > 0) later.push(copy);
              else await board.runCommand(copy.command);
            }
          } else {
            await board.runCommand(cmd);
          }
        } catch (err) {
          failedCmds.push(err.message || String(err));
        }
      }
    };
    const transitionFirst = entry.transitionMs > 0 && !!shot.transition;
    if (transitionFirst) await runCommands();
    if (transitionFirst && shot.transition) {
      const steps = Math.max(1, Math.round(entry.moveMs / STEP_MS));
      const stepMs = entry.moveMs / steps;
      board.setTransition?.({ shot: idx, transition: shot.transition, progress: 0 });
      if (targetView && !(move && move.ms > 0)) board.setView(targetView);
      for (let s = 1; s <= steps; s++) {
        await clock.sleep(stepMs);
        const t = s * stepMs;
        if (targetView && move && move.ms > 0) board.setView(t >= move.ms ? targetView : moveView(move, fromView, targetView, t / move.ms, stage));
        board.setTransition?.(t < entry.transitionMs ? { shot: idx, transition: shot.transition, progress: t / entry.transitionMs } : void 0);
        showLayers();
      }
      board.setTransition?.(void 0);
    } else if (targetView) {
      if (!move || !(move.ms > 0)) {
        board.setView(targetView);
      } else {
        const stepMs = move.ms / CAMERA_STEPS;
        for (let s = 1; s <= CAMERA_STEPS; s++) {
          board.setView(moveView(move, fromView, targetView, s / CAMERA_STEPS, stage));
          await clock.sleep(stepMs);
          showLayers();
        }
      }
    }
    if (shot.title !== void 0) {
      board.setTitle?.(shot.title, 1);
    }
    if (shot.caption !== void 0) {
      board.setCaption?.(shot.caption);
    }
    if (!transitionFirst) await runCommands();
    const drawnTime = clock.now() - begin;
    const check = options.check ? checkShot(shot, board.elements(), board.getView(), stage, shot.title) : { framing: [], overlaps: [], edges: [], underTitle: [] };
    const holdMs = shot.hold ?? 800;
    const behaviors = Array.isArray(shot.behaviors) ? shot.behaviors : [];
    const during = targetView ? shotHoldMove(shot) : void 0;
    const settled = board.getView();
    if (behaviors.length > 0 || during || later.length > 0 || timeline.layers.length > 0) {
      const base = behaviorBase(board, behaviors);
      const layerValues = new Map(showing.map((l) => [l.key, l.values]));
      const steps = Math.max(1, Math.round(holdMs / STEP_MS));
      const actualStepMs = holdMs / steps;
      for (let s = 1; s <= steps; s++) {
        await clock.sleep(actualStepMs);
        const elapsed = s * actualStepMs;
        while (later.length && later[0].delayMs <= elapsed) await board.runCommand(later.shift().command);
        if (during) board.setView(moveView(during, settled, settled, s / steps, stage));
        if (behaviors.length) {
          for (const [key, values] of applyBehaviors(board, behaviors, elapsed, holdMs, base, layerValues)) changed.set(key, values);
        }
        showLayers();
      }
      for (const copy of later) await board.runCommand(copy.command);
    } else {
      await clock.sleep(holdMs);
    }
    const shotEnd = clock.now() - begin;
    const log = {
      ...check,
      index: idx + 1,
      start: shotStart,
      drawn: drawnTime,
      end: shotEnd,
      caption: shot.caption,
      title: shot.title,
      failed: failedCmds,
      layers: timeline.layers.filter((l) => shown.has(l.key)).map((l) => l.key)
    };
    shots.push(log);
    if (options.afterShot) {
      await options.afterShot(log);
    }
  }
  board.setLayers?.([], timeline.durationMs);
  const duration = clock.now() - begin;
  const ok = shots.every((s) => s.failed.length === 0 && s.framing.every((f) => f.how !== "outside"));
  return { ok, duration, shots };
}
async function simulateScene(scene, options = {}) {
  const clock = new ManualClock();
  const board = new MemorySceneBoard();
  let done = false;
  let playError = null;
  const playPromise = playScene(scene, board, clock, { check: true }).then((res) => {
    done = true;
    return res;
  }).catch((err) => {
    done = true;
    playError = err;
    throw err;
  });
  for (let i = 0; i < 5e3 && !done; i++) {
    await clock.advance(50);
  }
  if (playError) throw playError;
  const result = await playPromise;
  const review = reviewScene(scene, result.shots, {
    target: scene.target,
    minTextPx: options.minTextPx
  });
  return { result, review };
}

// src/scene/cameratrack.ts
function shotMoveMs(shot, index) {
  return index > 0 ? Math.max(shotInMove(shot)?.ms ?? 0, shotTransitionMs(shot)) : 0;
}
function sceneStage(scene) {
  return {
    width: scene.stage?.width ?? DEFAULT_STAGE.width,
    height: scene.stage?.height ?? DEFAULT_STAGE.height,
    caption: scene.stage?.caption ?? DEFAULT_STAGE.caption
  };
}
function cameraTrack(scene) {
  const stage = sceneStage(scene);
  const board = new MemorySceneBoard(stage);
  let view = viewAt(stage.width / 2, (stage.height - (stage.caption ?? 0)) / 2, 1, stage);
  let startMs = 0;
  return scene.shots.map((shot, index) => {
    const target = shotView(shot, board.elements(), stage, view);
    const moveMs = shotMoveMs(shot, index);
    const cameraMs = index > 0 ? shotInMove(shot)?.ms ?? 0 : 0;
    const transitionMs = index > 0 ? shotTransitionMs(shot) : 0;
    const from = index === 0 && target ? target : view;
    const to = target ?? view;
    const holdMs = shot.hold ?? 800;
    const move = index > 0 ? shotInMove(shot) : void 0;
    const during = shotHoldMove(shot);
    for (const cmd of shot.run ?? []) board.runCommand(cmd);
    const elements = board.elements().map((e) => ({ ...e }));
    if (shot.behaviors?.length) applyBehaviors(board, shot.behaviors, holdMs, holdMs, behaviorBase(board, shot.behaviors));
    const end = during ? moveView(during, to, to, 1, stage) : to;
    const entry = {
      shot,
      index,
      startMs,
      moveMs,
      cameraMs,
      transitionMs,
      holdMs,
      from,
      to,
      ...move ? { move } : {},
      ...during ? { during } : {},
      end: stripBlur(end),
      elements
    };
    view = entry.end;
    startMs += moveMs + holdMs;
    return entry;
  });
}
function stripBlur(view) {
  const { blur: _blur, blurAngle: _angle, ...still } = view;
  return still;
}
var CAMERA_STEP_MS = 600 / CAMERA_STEPS;
function cameraAt(entry, ms, stage) {
  if (entry.move && entry.cameraMs > 0 && ms < entry.cameraMs) return moveView(entry.move, entry.from, entry.to, Math.max(0, ms) / entry.cameraMs, stage);
  if (ms < entry.moveMs) return entry.to;
  if (entry.during) return moveView(entry.during, entry.to, entry.to, entry.holdMs > 0 ? Math.min(1, (ms - entry.moveMs) / entry.holdMs) : 1, stage);
  return entry.to;
}
var moveCut = (entry) => entry.cameraMs > 0 ? entry.move?.move.motion.cut : void 0;
function cameraSamples(scene, frameRate, every = 2) {
  const stage = sceneStage(scene);
  const samples = [];
  const add = (sample) => {
    if (samples.at(-1)?.frame === sample.frame) samples.pop();
    samples.push(sample);
  };
  for (const entry of cameraTrack(scene)) {
    const start = Math.round(entry.startMs / 1e3 * frameRate);
    const moveFrames = Math.round(entry.moveMs / 1e3 * frameRate);
    const at = (f) => add({ frame: start + f, view: cameraAt(entry, f / frameRate * 1e3, stage), shot: entry.index });
    const jump = moveCut(entry);
    const cut = jump !== void 0 ? Math.ceil(entry.cameraMs * jump / 1e3 * frameRate) : -1;
    for (let f = 0; f < moveFrames; f += every) {
      if (cut > 0 && f < cut && f + every >= cut) {
        at(f);
        if (cut - 1 > f) at(cut - 1);
        at(cut);
        continue;
      }
      at(f);
    }
    add({ frame: start + moveFrames, view: entry.to, shot: entry.index });
    if (entry.during) {
      const holdFrames = Math.round((entry.moveMs + entry.holdMs) / 1e3 * frameRate) - moveFrames;
      for (let f = every; f < holdFrames; f += every) at(moveFrames + f);
      if (holdFrames > 0) at(moveFrames + holdFrames);
    }
  }
  return samples;
}

// src/scene/timeline.ts
function layerTimeMs(time, shot, shots, durationMs, fallback) {
  const t = time ?? fallback;
  const start = shots[shot]?.startMs ?? durationMs;
  if (typeof t === "number") return start + Math.max(0, t);
  if (t && typeof t === "object" && typeof t.shots === "number") {
    const later = shots[shot + Math.max(0, Math.floor(t.shots))];
    return later ? later.startMs : durationMs;
  }
  return start;
}
var ROLE_ORDER = new Map(LAYER_ROLES.map((r, i) => [r, i]));
function sceneTimeline(scene) {
  const shots = cameraTrack(scene);
  const last = shots.at(-1);
  const durationMs = last ? last.startMs + last.moveMs + last.holdMs : 0;
  const layers = [];
  const transitions = [];
  scene.shots.forEach((shot, s) => {
    (Array.isArray(shot.layers) ? shot.layers : []).forEach((layer, i) => {
      if (!layer || typeof layer !== "object") return;
      const startMs = layerTimeMs(layer.from, s, shots, durationMs, 0);
      const endMs = layerTimeMs(layer.until, s, shots, durationMs, { shots: 1 });
      layers.push({ key: layerKey(layer, s, i), shot: s, index: i, layer, role: layerRole(layer), startMs, endMs });
    });
    const entry = shots[s];
    if (s > 0 && shot.transition && typeof shot.transition.effect === "string" && entry.transitionMs > 0) {
      transitions.push({ shot: s, transition: shot.transition, startMs: entry.startMs, ms: entry.transitionMs });
    }
  });
  layers.sort((a, b) => ROLE_ORDER.get(a.role) - ROLE_ORDER.get(b.role) || a.shot - b.shot || a.index - b.index);
  return { durationMs, shots, layers, transitions };
}
function layerOpacityAt(timed, ms) {
  if (ms < timed.startMs || ms >= timed.endMs) return 0;
  const base = typeof timed.layer.opacity === "number" ? Math.min(1, Math.max(0, timed.layer.opacity)) : 1;
  const fade = typeof timed.layer.fade === "number" && timed.layer.fade > 0 ? timed.layer.fade : 0;
  if (!fade) return base;
  return base * Math.min(1, (ms - timed.startMs) / fade, (timed.endMs - ms) / fade);
}
function layersAt(timeline, ms) {
  return timeline.layers.filter((l) => ms >= l.startMs && ms < l.endMs);
}
function transitionAt(timeline, ms) {
  const timed = timeline.transitions.find((t) => ms >= t.startMs && ms < t.startMs + t.ms);
  return timed ? { timed, progress: timed.ms > 0 ? (ms - timed.startMs) / timed.ms : 1 } : void 0;
}
function shotAt(timeline, ms) {
  let shot = 0;
  for (const entry of timeline.shots) if (ms >= entry.startMs) shot = entry.index;
  return shot;
}

export {
  NO_CHECK,
  SMALL_TEXT_PX,
  titleBox,
  touchedIds,
  screenBox,
  checkShot,
  reviewScene,
  layerTimeMs,
  sceneTimeline,
  layerOpacityAt,
  layersAt,
  transitionAt,
  shotAt,
  MemorySceneBoard,
  namedElements,
  behaviorBase,
  applyBehaviors,
  activeLayer,
  sceneSlots,
  shotView,
  playScene,
  simulateScene,
  shotMoveMs,
  sceneStage,
  cameraTrack,
  CAMERA_STEP_MS,
  cameraAt,
  moveCut,
  cameraSamples
};
//# sourceMappingURL=chunk-LYSYVS3L.js.map