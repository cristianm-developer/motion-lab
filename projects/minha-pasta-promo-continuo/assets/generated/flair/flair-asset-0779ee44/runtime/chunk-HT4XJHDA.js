import {
  SCENE_EXPORT_FORMATS,
  layerBoard,
  lottiePicture,
  sceneExportNotes
} from "./chunk-EAVYHAOU.js";
import {
  cameraSamples,
  cameraTrack,
  layerOpacityAt,
  sceneStage,
  sceneTimeline,
  shotMoveMs
} from "./chunk-LYSYVS3L.js";
import {
  DEFAULT_CAMERA_MOVE,
  isElementCommand,
  isReplicateCommand,
  isSlot,
  isUpdateCommand,
  layerWhat,
  replicateCommands,
  subjectKind
} from "./chunk-TU3HVITW.js";
import {
  textWidthEm
} from "./chunk-CFAGONHM.js";
import {
  DEFAULT_PERSPECTIVE,
  DEFAULT_STAGE,
  boardHeight,
  centreOf,
  isAngled,
  projectPoint
} from "./chunk-5HX5MXMS.js";

// src/export/motn.ts
function escapeXml(unsafe) {
  return unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
var r3 = (n) => Math.round(n * 1e3) / 1e3;
function layerPlaceholder(t, box, frameOf, id, width, height, indent) {
  const inFrame = frameOf(t.startMs);
  const outFrame = Math.max(inFrame, frameOf(t.endMs) - 1);
  const x = box ? box.x + box.width / 2 : width / 2;
  const y = box ? box.y + box.height / 2 : height / 2;
  const lines = [
    `${indent}<scenenode name="Layer ${escapeXml(t.key)}: ${escapeXml(layerWhat(t.layer))}" id="${id}" factoryID="3" version="1">`,
    `${indent}  <!-- ${escapeXml(t.role)} layer, ${t.layer.ids ? `over ${escapeXml(t.layer.ids.join(", "))}` : box ? "on the board" : "over the screen"}${t.layer.fade ? `, fading over ${t.layer.fade} ms` : ""} -->`,
    `${indent}  <timing in="${inFrame}" out="${outFrame}" offset="${inFrame}"/>`,
    `${indent}  <parameter name="Properties" id="1">`,
    `${indent}    <parameter name="Transform" id="100">`,
    `${indent}      <parameter name="Position" id="101">`,
    `${indent}        <parameter name="X" id="1" value="${r3(x)}"/>`,
    `${indent}        <parameter name="Y" id="2" value="${r3(-y)}"/>`,
    `${indent}      </parameter>`,
    `${indent}      <parameter name="Scale" id="102">`,
    `${indent}        <parameter name="X" id="1" value="${box?.width ?? width}"/>`,
    `${indent}        <parameter name="Y" id="2" value="${box?.height ?? height}"/>`,
    `${indent}      </parameter>`,
    `${indent}    </parameter>`,
    `${indent}    <parameter name="Opacity" id="4" value="${r3(typeof t.layer.opacity === "number" ? t.layer.opacity : 1)}"/>`,
    `${indent}  </parameter>`,
    `${indent}</scenenode>`
  ];
  return lines;
}
function drawnCommands(run) {
  return (run ?? []).flatMap((cmd) => isReplicateCommand(cmd) ? replicateCommands(cmd).map((c) => c.command) : [cmd]);
}
function curveParameter(name, id, samples, value, indent) {
  const values = samples.map((x) => r3(value(x.view)));
  if (values.every((v) => v === values[0])) return [`${indent}<parameter name="${name}" id="${id}" value="${values[0]}"/>`];
  return [
    `${indent}<parameter name="${name}" id="${id}" value="${values[0]}">`,
    `${indent}  <curve type="1" default="${values[0]}" value="${values[0]}">`,
    ...samples.map((x, i) => `${indent}    <keypoint interpolation="1"><time>${x.frame}</time><value>${values[i]}</value></keypoint>`),
    `${indent}  </curve>`,
    `${indent}</parameter>`
  ];
}
function cameraGroupOpen(scene, frameRate, totalFrames, id) {
  const stage = sceneStage(scene);
  const samples = cameraSamples(scene, frameRate);
  const angled = samples.some((x) => isAngled(x.view));
  const lines = [`    <group name="Camera" id="${id}">`];
  if (angled) {
    const distance = r3((samples.find((x) => x.view.perspective)?.view.perspective ?? DEFAULT_PERSPECTIVE) * stage.width);
    lines.push(`      <!-- 3D group: view it through a camera ${distance}px from the canvas -->`);
  }
  for (const entry of cameraTrack(scene)) {
    const title = escapeXml(entry.shot.title ?? "Shot");
    const move = entry.moveMs > 0 ? entry.move : void 0;
    if (move && move.move.id !== DEFAULT_CAMERA_MOVE) lines.push(`      <!-- ${title}: ${move.move.id} in -->`);
    const blur = move?.values.motionBlur;
    if (typeof blur === "number" && blur > 0) lines.push(`      <!-- ${title}: motion blur ${blur} on the move in -->`);
    if (entry.during) lines.push(`      <!-- ${title}: ${entry.during.move.id} while it holds -->`);
  }
  lines.push(`      <timing in="0" out="${totalFrames - 1}" offset="0"/>`);
  lines.push('      <parameter name="Properties" id="1">');
  lines.push('        <parameter name="Transform" id="100">');
  lines.push('          <parameter name="Position" id="101">');
  lines.push('            <parameter name="X" id="1" value="0"/>');
  lines.push('            <parameter name="Y" id="2" value="0"/>');
  lines.push("          </parameter>");
  lines.push('          <parameter name="Scale" id="102">');
  lines.push(...curveParameter("X", 1, samples, (v) => v.zoom * 100, "            "));
  lines.push(...curveParameter("Y", 2, samples, (v) => v.zoom * 100, "            "));
  lines.push("          </parameter>");
  lines.push('          <parameter name="Rotation" id="103">');
  lines.push(...curveParameter("X", 1, samples, (v) => 0 - (v.tilt ?? 0), "            "));
  lines.push(...curveParameter("Y", 2, samples, (v) => v.turn ?? 0, "            "));
  lines.push(...curveParameter("Z", 3, samples, (v) => 0 - (v.roll ?? 0), "            "));
  lines.push("          </parameter>");
  lines.push('          <parameter name="Anchor Point" id="104">');
  lines.push(...curveParameter("X", 1, samples, (v) => centreOf(v, stage)[0], "            "));
  lines.push(...curveParameter("Y", 2, samples, (v) => 0 - centreOf(v, stage)[1], "            "));
  lines.push("          </parameter>");
  lines.push("        </parameter>");
  lines.push("      </parameter>");
  return lines;
}
function exportMotn(scene, options = {}) {
  const frameRate = options.frameRate ?? 30;
  const width = scene.stage?.width ?? DEFAULT_STAGE.width;
  const height = scene.stage?.height ?? DEFAULT_STAGE.height;
  let currentMs = 0;
  const shotTimings = scene.shots.map((shot, idx) => {
    const camMs = shotMoveMs(shot, idx);
    const holdMs = shot.hold ?? 800;
    const durationMs = camMs + holdMs;
    const startMs = currentMs;
    currentMs += durationMs;
    const startFrame = Math.round(startMs / 1e3 * frameRate);
    const durationFrames = Math.max(1, Math.round(durationMs / 1e3 * frameRate));
    const endFrame = startFrame + durationFrames - 1;
    return {
      shot,
      startFrame,
      durationFrames,
      endFrame
    };
  });
  const totalFrames = Math.max(1, Math.round(currentMs / 1e3 * frameRate));
  let nodeId = 1e4;
  const lines = [];
  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push("<!DOCTYPE ozxmlscene>");
  lines.push('<ozml version="4.0">');
  if (scene.name) {
    lines.push(`  <!-- Scene: ${escapeXml(scene.name)} -->`);
  }
  for (const note of sceneExportNotes(scene, "motn")) lines.push(`  <!-- ${note.replace(/--/g, "- -")} -->`);
  lines.push("");
  lines.push("  <displayversion>5.0</displayversion>");
  lines.push("");
  lines.push('  <factory id="1" uuid="044beba5ad3211d7ac9b000393833f6a">');
  lines.push("    <description>Style</description>");
  lines.push("    <manufacturer>Apple</manufacturer>");
  lines.push("    <version>1</version>");
  lines.push("  </factory>");
  lines.push('  <factory id="2" uuid="babfc7777f4711d7aaa7000393833f6a">');
  lines.push("    <description>Text</description>");
  lines.push("    <manufacturer>Apple</manufacturer>");
  lines.push("    <version>1</version>");
  lines.push("  </factory>");
  lines.push('  <factory id="3" uuid="712462a4323911d78f8400039389b702">');
  lines.push("    <description>Shape</description>");
  lines.push("    <manufacturer>Apple</manufacturer>");
  lines.push("    <version>1</version>");
  lines.push("  </factory>");
  lines.push('  <factory id="4" uuid="65cb4dc9d4504fa281921f5f751fba06">');
  lines.push("    <description>Widget</description>");
  lines.push("    <manufacturer>Apple</manufacturer>");
  lines.push("    <version>1</version>");
  lines.push("  </factory>");
  lines.push("");
  lines.push("  <scene>");
  lines.push("    <sceneSettings>");
  lines.push(`      <width>${width}</width>`);
  lines.push(`      <height>${height}</height>`);
  lines.push(`      <duration>${totalFrames}</duration>`);
  lines.push(`      <frameRate>${frameRate}</frameRate>`);
  lines.push("      <NTSC>0</NTSC>");
  lines.push("      <channels>4</channels>");
  lines.push("      <channelDepth>8</channelDepth>");
  lines.push("      <pixelAspectRatio>1</pixelAspectRatio>");
  lines.push('      <backgroundColor red="0" green="0" blue="0" alpha="1"/>');
  lines.push("    </sceneSettings>");
  lines.push("    <currentFrame>0</currentFrame>");
  lines.push(`    <timeRange offset="0" duration="${totalFrames}"/>`);
  lines.push(`    <playRange offset="0" duration="${totalFrames}"/>`);
  lines.push("    <flags>1</flags>");
  if (scene.rig && Object.keys(scene.rig.widgets).length > 0) {
    lines.push(`    <scenenode name="Rigs" id="${nodeId++}" factoryID="4" version="1">`);
    for (const [widgetName, widget] of Object.entries(scene.rig.widgets)) {
      lines.push(`      <scenenode name="${escapeXml(widgetName)}" id="${nodeId++}" factoryID="4" version="1">`);
      lines.push('        <parameter name="Object" id="2">');
      if (widget.type === "slider") {
        lines.push(`          <parameter name="Widget" id="100" default="0" value="${widget.value}"/>`);
      } else if (widget.type === "toggle") {
        lines.push(`          <parameter name="Widget" id="100" default="0" value="${widget.enabled ? 1 : 0}"/>`);
      } else if (widget.type === "popup") {
        lines.push(`          <parameter name="Widget" id="100" default="0" value="${escapeXml(widget.selected)}"/>`);
      }
      lines.push("        </parameter>");
      lines.push("      </scenenode>");
    }
    lines.push("    </scenenode>");
  }
  const timeline = sceneTimeline(scene);
  const frameOf = (ms) => Math.round(ms / 1e3 * frameRate);
  const onScreen = timeline.layers.filter((t) => !t.layer.rect && !t.layer.ids);
  const screenGroup = (role, name) => {
    const these = onScreen.filter((t) => role === "background" ? t.role === "background" : t.role !== "background");
    if (!these.length) return;
    lines.push(`    <group name="${name}" id="${nodeId++}">`);
    lines.push(`      <timing in="0" out="${totalFrames - 1}" offset="0"/>`);
    for (const t of these) lines.push(...layerPlaceholder(t, layerBoard(t, timeline), frameOf, nodeId++, width, height, "      "));
    lines.push("    </group>");
  };
  screenGroup("background", "Background layers");
  const hasCamera = scene.shots.some((s) => s.camera);
  if (hasCamera) lines.push(...cameraGroupOpen(scene, frameRate, totalFrames, nodeId++));
  for (const [idx, item] of shotTimings.entries()) {
    const shotLabel = item.shot.title ? `Shot ${idx + 1}: ${escapeXml(item.shot.title)}` : `Shot ${idx + 1}`;
    lines.push(`    <group name="${shotLabel}" id="${nodeId++}">`);
    lines.push(`      <timing in="${item.startFrame}" out="${item.endFrame}" offset="${item.startFrame}"/>`);
    const into = timeline.transitions.find((t) => t.shot === idx);
    if (into) lines.push(`      <!-- transition in: ${escapeXml(into.transition.effect)}, ${into.ms} ms -->`);
    for (const t of timeline.layers.filter((l) => l.shot === idx && (l.layer.rect || l.layer.ids))) lines.push(...layerPlaceholder(t, layerBoard(t, timeline), frameOf, nodeId++, width, height, "      "));
    if (item.shot.run) {
      for (const cmd of drawnCommands(item.shot.run)) {
        if (isElementCommand(cmd) && cmd.element) {
          const el = cmd.element;
          const isText = el.type === "text";
          const factoryId = isText ? 2 : 3;
          lines.push(`      <scenenode name="${escapeXml(el.id)}" id="${nodeId++}" factoryID="${factoryId}" version="1">`);
          lines.push(`        <timing in="${item.startFrame}" out="${item.endFrame}" offset="${item.startFrame}"/>`);
          lines.push('        <parameter name="Properties" id="1">');
          lines.push('          <parameter name="Transform" id="100">');
          lines.push('            <parameter name="Position" id="101">');
          lines.push(`              <parameter name="X" id="1" value="${el.x}"/>`);
          lines.push(`              <parameter name="Y" id="2" value="${-el.y}"/>`);
          lines.push("            </parameter>");
          if (!isText) {
            lines.push('            <parameter name="Scale" id="102">');
            lines.push(`              <parameter name="X" id="1" value="${el.width}"/>`);
            lines.push(`              <parameter name="Y" id="2" value="${el.height}"/>`);
            lines.push("            </parameter>");
          }
          lines.push("          </parameter>");
          lines.push("        </parameter>");
          if (isText && el.text) {
            lines.push(`        <text>${escapeXml(el.text)}</text>`);
          }
          lines.push("      </scenenode>");
        }
      }
    }
    lines.push("    </group>");
  }
  if (hasCamera) lines.push("    </group>");
  screenGroup("overlay", "Overlay layers");
  lines.push("  </scene>");
  lines.push("</ozml>");
  lines.push("");
  return lines.join("\n");
}

// src/export/lottie.ts
function drawnCommands2(run) {
  return (run ?? []).flatMap((cmd) => isReplicateCommand(cmd) ? replicateCommands(cmd).map((c) => c.command) : [cmd]);
}
function createLottieEase(durationFrames, deltaVal, outEase, inEase) {
  const infOut = Math.max(1e-3, Math.min(1, (outEase?.influence ?? 33.333) / 100));
  const infIn = Math.max(1e-3, Math.min(1, (inEase?.influence ?? 33.333) / 100));
  const safeDelta = Math.abs(deltaVal) > 1e-6 ? deltaVal : 1;
  const speedOut = outEase?.speed ?? 0;
  const speedIn = inEase?.speed ?? 0;
  const ox = infOut;
  const oy = Math.max(0, Math.min(1, speedOut * infOut * durationFrames / safeDelta));
  const ix = 1 - infIn;
  const iy = Math.max(0, Math.min(1, 1 - speedIn * infIn * durationFrames / safeDelta));
  return {
    o: { x: Number(ox.toFixed(4)), y: Number(oy.toFixed(4)) },
    i: { x: Number(ix.toFixed(4)), y: Number(iy.toFixed(4)) }
  };
}
function sampled(samples) {
  const same = samples.every((x) => JSON.stringify(x.v) === JSON.stringify(samples[0].v));
  if (same) return { a: 0, k: samples[0].v };
  const keys = samples.map((x, i) => {
    const s = Array.isArray(x.v) ? x.v : [x.v];
    return i < samples.length - 1 ? { t: x.t, s, o: { x: 0, y: 0 }, i: { x: 1, y: 1 } } : { t: x.t, s };
  });
  return { a: 1, k: keys };
}
var r32 = (n) => Math.round(n * 1e3) / 1e3;
function cameraLayers(scene, fr, totalFrames) {
  if (!scene.shots.some((s) => s.camera)) return null;
  const stage = sceneStage(scene);
  const samples = cameraSamples(scene, fr).map((x) => ({ t: x.frame, view: x.view }));
  const ddd = samples.some((x) => isAngled(x.view)) ? 1 : 0;
  const w = stage.width;
  const h = boardHeight(stage);
  const at = (fn) => sampled(samples.map((x) => ({ t: x.t, v: fn(x.view) })));
  const ks = {
    a: at((v) => {
      const [cx, cy] = centreOf(v, stage);
      return [r32(cx), r32(cy), 0];
    }),
    p: { a: 0, k: [w / 2, h / 2, 0] },
    s: at((v) => [r32(v.zoom * 100), r32(v.zoom * 100), 100]),
    o: { a: 0, k: 100 }
  };
  if (ddd) {
    ks.or = { a: 0, k: [0, 0, 0] };
    ks.rx = at((v) => r32(0 - (v.tilt ?? 0)));
    ks.ry = at((v) => r32(0 - (v.turn ?? 0)));
    ks.rz = at((v) => r32(v.roll ?? 0));
  } else ks.r = at((v) => r32(v.roll ?? 0));
  const layers = [];
  if (ddd) {
    const distance = at((v) => r32((v.perspective ?? DEFAULT_PERSPECTIVE) * w));
    const d0 = DEFAULT_PERSPECTIVE * w;
    layers.push({
      ddd: 1,
      ind: 1,
      ty: 13,
      nm: "Camera Lens",
      sr: 1,
      pe: distance,
      ks: {
        p: { a: 0, k: [w / 2, h / 2, -d0] },
        a: { a: 0, k: [w / 2, h / 2, 0] },
        s: { a: 0, k: [100, 100, 100] },
        or: { a: 0, k: [0, 0, 0] },
        rx: { a: 0, k: 0 },
        ry: { a: 0, k: 0 },
        rz: { a: 0, k: 0 },
        o: { a: 0, k: 100 }
      },
      ao: 0,
      ip: 0,
      op: totalFrames,
      st: 0,
      bm: 0
    });
  }
  const rig = layers.length + 1;
  layers.push({ ddd, ind: rig, ty: 3, nm: "Camera", sr: 1, ks, ao: 0, ip: 0, op: totalFrames, st: 0, bm: 0 });
  return { layers, rig, ddd };
}
function exportLottie(scene, options = {}) {
  const fr = options.frameRate ?? 30;
  const width = scene.stage?.width ?? DEFAULT_STAGE.width;
  const height = scene.stage?.height ?? DEFAULT_STAGE.height;
  let currentMs = 0;
  const shotTimings = scene.shots.map((shot, idx) => {
    const camMs = shotMoveMs(shot, idx);
    const holdMs = shot.hold ?? 800;
    const durationMs = camMs + holdMs;
    const startMs = currentMs;
    currentMs += durationMs;
    const startFrame = Math.round(startMs / 1e3 * fr);
    const durationFrames = Math.max(1, Math.round(durationMs / 1e3 * fr));
    const endFrame = startFrame + durationFrames;
    return {
      shot,
      startFrame,
      durationFrames,
      endFrame
    };
  });
  const totalFrames = Math.max(1, Math.round(currentMs / 1e3 * fr));
  const tracks = /* @__PURE__ */ new Map();
  for (const timing of shotTimings) {
    const shot = timing.shot;
    if (!shot.run) continue;
    for (const cmd of drawnCommands2(shot.run)) {
      if (isElementCommand(cmd)) {
        const el = cmd.element;
        if (!tracks.has(el.id)) {
          tracks.set(el.id, {
            id: el.id,
            type: el.type,
            initialX: el.x,
            initialY: el.y,
            width: el.width,
            height: el.height,
            text: el.text,
            opacity: el.opacity ?? 1,
            inFrame: timing.startFrame,
            outFrame: totalFrames,
            posKeyframes: [
              {
                t: timing.startFrame,
                s: [el.x + el.width * 0.5, el.y + el.height * 0.5, 0]
              }
            ],
            opacityKeyframes: [
              {
                t: timing.startFrame,
                s: [(el.opacity ?? 1) * 100]
              }
            ]
          });
        }
      } else if (isUpdateCommand(cmd)) {
        const track = tracks.get(cmd.id);
        if (track) {
          const props = cmd.props;
          const prevPos = track.posKeyframes[track.posKeyframes.length - 1];
          const newX = props.x !== void 0 ? props.x : prevPos.s[0] - track.width * 0.5;
          const newY = props.y !== void 0 ? props.y : prevPos.s[1] - track.height * 0.5;
          const ease = createLottieEase(timing.durationFrames, 1);
          prevPos.o = ease.o;
          prevPos.i = ease.i;
          track.posKeyframes.push({
            t: timing.endFrame,
            s: [newX + track.width * 0.5, newY + track.height * 0.5, 0]
          });
          if (props.opacity !== void 0) {
            const prevOp = track.opacityKeyframes[track.opacityKeyframes.length - 1];
            prevOp.o = ease.o;
            prevOp.i = ease.i;
            track.opacityKeyframes.push({
              t: timing.endFrame,
              s: [props.opacity * 100]
            });
          }
        }
      }
    }
  }
  const camera = cameraLayers(scene, fr, totalFrames);
  const layers = camera ? [...camera.layers] : [];
  let layerIndex = layers.length + 1;
  for (const track of tracks.values()) {
    const isPosAnimated = track.posKeyframes.length > 1;
    const isOpAnimated = track.opacityKeyframes.length > 1;
    const p = isPosAnimated ? { a: 1, k: track.posKeyframes } : { a: 0, k: [track.initialX + track.width * 0.5, track.initialY + track.height * 0.5, 0] };
    const o = isOpAnimated ? { a: 1, k: track.opacityKeyframes } : { a: 0, k: track.opacity * 100 };
    const ks = {
      p,
      a: { a: 0, k: [0, 0, 0] },
      s: { a: 0, k: [100, 100, 100] },
      r: { a: 0, k: 0 },
      o
    };
    const shapes = [
      {
        ty: "gr",
        nm: track.id,
        it: [
          {
            ty: "rc",
            nm: "Rectangle Path",
            d: 1,
            s: { a: 0, k: [track.width, track.height] },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 8 }
          },
          {
            ty: "fl",
            nm: "Fill",
            c: { a: 0, k: [0.2, 0.4, 0.9, 1] },
            o: { a: 0, k: 100 },
            r: 1
          },
          {
            ty: "tr",
            nm: "Transform",
            p: { a: 0, k: [0, 0] },
            a: { a: 0, k: [0, 0] },
            s: { a: 0, k: [100, 100] },
            r: { a: 0, k: 0 },
            o: { a: 0, k: 100 }
          }
        ]
      }
    ];
    layers.push({
      ddd: camera?.ddd ?? 0,
      ind: layerIndex++,
      ...camera && { parent: camera.rig },
      ty: 4,
      // Shape layer
      nm: track.id,
      sr: 1,
      ks,
      ao: 0,
      ip: track.inFrame,
      op: track.outFrame,
      st: track.inFrame,
      bm: 0,
      // Normal blend mode
      shapes
    });
  }
  const timeline = sceneTimeline(scene);
  const frameOf = (ms) => Math.round(ms / 1e3 * fr);
  const assets = [];
  const above = [];
  const below = [];
  for (const t of timeline.layers) {
    const picture = lottiePicture(t.layer);
    const box = t.layer.rect;
    if (!picture || !box && t.layer.ids) continue;
    const id = `image_${assets.length}`;
    const w = box?.width ?? width;
    const h = box?.height ?? height;
    assets.push({ id, w, h, u: "", p: picture.url, e: picture.url.startsWith("data:") ? 1 : 0 });
    const ip = frameOf(t.startMs);
    const op = Math.max(ip + 1, frameOf(t.endMs));
    const fade = t.layer.fade ?? 0;
    const at = (ms) => Math.round(layerOpacityAt(t, Math.min(Math.max(ms, t.startMs), t.endMs - 1e-3)) * 100);
    const o = fade > 0 ? { a: 1, k: [t.startMs, t.startMs + fade, t.endMs - fade, t.endMs - 1e-3].map((ms) => ({ t: frameOf(ms), s: [at(ms)] })) } : { a: 0, k: at(t.startMs) };
    (t.role === "background" ? below : above).push({
      ddd: camera?.ddd ?? 0,
      ind: layerIndex++,
      ...camera && box ? { parent: camera.rig } : {},
      ty: 2,
      nm: t.key,
      refId: id,
      sr: 1,
      ks: { p: { a: 0, k: [(box?.x ?? 0) + w / 2, (box?.y ?? 0) + h / 2, 0] }, a: { a: 0, k: [w / 2, h / 2, 0] }, s: { a: 0, k: [100, 100, 100] }, r: { a: 0, k: 0 }, o },
      ao: 0,
      ip,
      op,
      st: ip,
      bm: 0
    });
  }
  layers.splice(camera?.layers.length ?? 0, 0, ...above.reverse());
  layers.push(...below.reverse());
  const notes = sceneExportNotes(scene, "lottie");
  const markers = timeline.transitions.map((t) => ({ tm: frameOf(t.startMs), cm: `transition: ${t.transition.effect}`, dr: frameOf(t.ms) }));
  return {
    v: "5.5.2",
    fr,
    ip: 0,
    op: totalFrames,
    w: width,
    h: height,
    nm: scene.name || "Flair Animation",
    ddd: camera?.ddd ?? 0,
    assets,
    layers,
    ...markers.length ? { markers } : {},
    meta: { g: "Flair", ...notes.length ? { d: notes.join(" ") } : {} }
  };
}

// src/export/interchange.ts
function shotMotionBlur(entry) {
  const blur = (values) => typeof values?.motionBlur === "number" ? values.motionBlur : 0;
  return Math.max(entry && entry.moveMs > 0 ? blur(entry.move?.values) : 0, blur(entry?.during?.values));
}
function escapeXml2(unsafe) {
  return unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function calculateShotTimings(scene, frameRate = 30) {
  let currentMs = 0;
  return scene.shots.map((shot, index) => {
    const camMs = shotMoveMs(shot, index);
    const holdMs = shot.hold ?? 800;
    const durationMs = camMs + holdMs;
    const startMs = currentMs;
    currentMs += durationMs;
    const startFrame = Math.round(startMs / 1e3 * frameRate);
    const durationFrames = Math.max(1, Math.round(durationMs / 1e3 * frameRate));
    const endFrame = startFrame + durationFrames;
    return {
      shot,
      index,
      startFrame,
      endFrame,
      durationFrames,
      startMs,
      durationMs
    };
  });
}
function framesToTimecode(frame, timebase = 30, dropFrame = false) {
  const roundedFps = Math.round(timebase);
  let totalFrames = Math.max(0, Math.floor(frame));
  if (dropFrame && (roundedFps === 30 || roundedFps === 29)) {
    const dropFramesPer10Mins = 18;
    const framesPer10Mins = 17982;
    const framesPerMinute = 1798;
    const d = Math.floor(totalFrames / framesPer10Mins);
    const m = totalFrames % framesPer10Mins;
    if (m >= 2) {
      totalFrames += dropFramesPer10Mins * d + 2 * Math.floor((m - 2) / framesPerMinute);
    } else {
      totalFrames += dropFramesPer10Mins * d;
    }
  }
  const ff = totalFrames % roundedFps;
  const totalSeconds = Math.floor(totalFrames / roundedFps);
  const ss = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mm = totalMinutes % 60;
  const hh = Math.floor(totalMinutes / 60);
  const pad = (n) => n.toString().padStart(2, "0");
  const separator = dropFrame ? ";" : ":";
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}${separator}${pad(ff)}`;
}
function timecodeToFrames(timecode, timebase = 30, dropFrame = false) {
  const parts = timecode.split(/[:;]/).map(Number);
  if (parts.length !== 4 || parts.some(isNaN)) {
    return 0;
  }
  const [hh, mm, ss, ff] = parts;
  const roundedFps = Math.round(timebase);
  if (dropFrame && (roundedFps === 30 || roundedFps === 29)) {
    const totalMinutes = hh * 60 + mm;
    const dropCount = (totalMinutes - Math.floor(totalMinutes / 10)) * 2;
    return (hh * 3600 + mm * 60 + ss) * roundedFps + ff - dropCount;
  }
  return (hh * 3600 + mm * 60 + ss) * roundedFps + ff;
}
var r4 = (n) => Math.round(n * 1e4) / 1e4;
var CORNERS = [
  ["ulcorner", "Upper Left", 0, 0],
  ["urcorner", "Upper Right", 1, 0],
  ["lrcorner", "Lower Right", 1, 1],
  ["llcorner", "Lower Left", 0, 1]
];
function cornerPins(view, stage) {
  const w = stage.width;
  const h = boardHeight(stage);
  return CORNERS.map(([, , cx, cy]) => {
    const p = projectPoint(view, stage, [cx * w, cy * h]) ?? [cx * w, cy * h];
    return [r4((p[0] - w / 2) / w), r4((p[1] - h / 2) / h)];
  });
}
function cameraFilters(samples, stage, startFrame, motionBlur, indent) {
  const pins = samples.map((x) => cornerPins(x.view, stage));
  const untouched = pins.every((corners) => corners.every(([hz, vt], i) => hz === CORNERS[i][2] - 0.5 && vt === CORNERS[i][3] - 0.5));
  const lines = [];
  if (!untouched) {
    lines.push(`${indent}<filter>`, `${indent}  <effect>`, `${indent}    <name>Distort</name>`, `${indent}    <effectid>deformation</effectid>`, `${indent}    <effectcategory>motion</effectcategory>`, `${indent}    <effecttype>motion</effecttype>`, `${indent}    <mediatype>video</mediatype>`);
    CORNERS.forEach(([id, name], i) => {
      lines.push(`${indent}    <parameter>`, `${indent}      <parameterid>${id}</parameterid>`, `${indent}      <name>${name}</name>`);
      const point = (k) => `<value><horiz>${pins[k][i][0]}</horiz><vert>${pins[k][i][1]}</vert></value>`;
      if (samples.length === 1) lines.push(`${indent}      ${point(0)}`);
      else samples.forEach((x, k) => lines.push(`${indent}      <keyframe><when>${x.frame - startFrame}</when>${point(k)}</keyframe>`));
      lines.push(`${indent}    </parameter>`);
    });
    lines.push(`${indent}  </effect>`, `${indent}</filter>`);
  }
  if (motionBlur > 0) {
    lines.push(
      `${indent}<filter>`,
      `${indent}  <effect>`,
      `${indent}    <name>Motion Blur</name>`,
      `${indent}    <effectid>motionblur</effectid>`,
      `${indent}    <effectcategory>motion</effectcategory>`,
      `${indent}    <effecttype>motion</effecttype>`,
      `${indent}    <mediatype>video</mediatype>`,
      `${indent}    <parameter>`,
      `${indent}      <parameterid>duration</parameterid>`,
      `${indent}      <name>% Blur</name>`,
      `${indent}      <value>${Math.round(Math.min(1e3, motionBlur * 250))}</value>`,
      `${indent}    </parameter>`,
      `${indent}    <parameter>`,
      `${indent}      <parameterid>samples</parameterid>`,
      `${indent}      <name>Samples</name>`,
      `${indent}      <value>8</value>`,
      `${indent}    </parameter>`,
      `${indent}  </effect>`,
      `${indent}</filter>`
    );
  }
  return lines;
}
function exportFcp7Xml(scene, options = {}) {
  const frameRate = options.frameRate ?? 30;
  const timebase = Math.round(frameRate);
  const ntsc = options.ntsc ?? (Math.abs(frameRate - 29.97) < 0.05 || Math.abs(frameRate - 59.94) < 0.05);
  const ntscStr = ntsc ? "TRUE" : "FALSE";
  const width = scene.stage?.width ?? DEFAULT_STAGE.width;
  const height = scene.stage?.height ?? DEFAULT_STAGE.height;
  const sequenceName = options.sequenceName ?? scene.name ?? "Flair Sequence";
  const timecodeStart = options.timecodeStart ?? "00:00:00:00";
  const mediaPrefix = options.mediaPathPrefix ?? "file://localhost/media/";
  const includeTextTrack = options.includeTextTrack ?? true;
  const includeMarkers = options.includeMarkers ?? true;
  const timings = calculateShotTimings(scene, frameRate);
  const totalFrames = timings.length > 0 ? timings[timings.length - 1].endFrame : 0;
  const startFrameOffset = timecodeToFrames(timecodeStart, frameRate);
  const stage = sceneStage(scene);
  const samples = scene.shots.some((s) => s.camera) ? cameraSamples(scene, frameRate) : [];
  const track = scene.shots.some((s) => s.camera) ? cameraTrack(scene) : [];
  const shotSamples = (index, startFrame) => {
    const own = samples.filter((x) => x.shot === index);
    const before = samples.filter((x) => x.shot < index).at(-1);
    if (own.length === 0) return before ? [{ ...before, frame: startFrame, shot: index }] : [];
    return own[0].frame > startFrame && before ? [{ ...before, frame: startFrame, shot: index }, ...own] : own;
  };
  const lines = [];
  lines.push('<?xml version="1.0" encoding="UTF-8"?>');
  lines.push("<!DOCTYPE xmeml>");
  lines.push('<xmeml version="4">');
  for (const note of sceneExportNotes(scene, "fcp7")) lines.push(`  <!-- ${note.replace(/--/g, "- -")} -->`);
  lines.push(`  <sequence id="sequence-1">`);
  lines.push(`    <name>${escapeXml2(sequenceName)}</name>`);
  lines.push(`    <duration>${totalFrames}</duration>`);
  lines.push("    <rate>");
  lines.push(`      <timebase>${timebase}</timebase>`);
  lines.push(`      <ntsc>${ntscStr}</ntsc>`);
  lines.push("    </rate>");
  lines.push("    <timecode>");
  lines.push("      <rate>");
  lines.push(`        <timebase>${timebase}</timebase>`);
  lines.push(`        <ntsc>${ntscStr}</ntsc>`);
  lines.push("      </rate>");
  lines.push(`      <string>${timecodeStart}</string>`);
  lines.push(`      <frame>${startFrameOffset}</frame>`);
  lines.push("      <displayformat>NDF</displayformat>");
  lines.push("    </timecode>");
  if (includeMarkers) {
    timings.forEach(({ shot, index, startFrame, endFrame }) => {
      const name = shot.title || `Shot ${index + 1}`;
      const comment = shot.caption || "";
      lines.push("    <marker>");
      lines.push(`      <name>${escapeXml2(name)}</name>`);
      lines.push(`      <comment>${escapeXml2(comment)}</comment>`);
      lines.push(`      <in>${startFrame}</in>`);
      lines.push(`      <out>${endFrame}</out>`);
      lines.push("    </marker>");
    });
  }
  lines.push("    <media>");
  lines.push("      <video>");
  lines.push("        <format>");
  lines.push("          <samplecharacteristics>");
  lines.push(`            <width>${width}</width>`);
  lines.push(`            <height>${height}</height>`);
  lines.push("            <pixelaspectratio>square</pixelaspectratio>");
  lines.push("            <rate>");
  lines.push(`              <timebase>${timebase}</timebase>`);
  lines.push(`              <ntsc>${ntscStr}</ntsc>`);
  lines.push("            </rate>");
  lines.push("          </samplecharacteristics>");
  lines.push("        </format>");
  lines.push("        <track>");
  lines.push("          <enabled>TRUE</enabled>");
  lines.push("          <locked>FALSE</locked>");
  const timeline = sceneTimeline(scene);
  const frameOf = (ms) => Math.round(ms / 1e3 * frameRate);
  timings.forEach(({ shot, index, startFrame, endFrame, durationFrames }) => {
    const into = timeline.transitions.find((t) => t.shot === index);
    if (into) {
      lines.push(`          <!-- ${escapeXml2(into.transition.effect)} -->`);
      lines.push("          <transitionitem>");
      lines.push(`            <start>${startFrame}</start>`);
      lines.push(`            <end>${startFrame + Math.max(1, frameOf(into.ms))}</end>`);
      lines.push("            <alignment>start</alignment>");
      lines.push("            <rate>");
      lines.push(`              <timebase>${timebase}</timebase>`);
      lines.push(`              <ntsc>${ntscStr}</ntsc>`);
      lines.push("            </rate>");
      lines.push("            <effect>");
      lines.push("              <name>Cross Dissolve</name>");
      lines.push("              <effectid>Cross Dissolve</effectid>");
      lines.push("              <effectcategory>Dissolve</effectcategory>");
      lines.push("              <effecttype>transition</effecttype>");
      lines.push("              <mediatype>video</mediatype>");
      lines.push("            </effect>");
      lines.push("          </transitionitem>");
    }
    const shotName = shot.title || `Shot_${index + 1}`;
    const fileId = `file-${index + 1}`;
    const clipId = `clipitem-${index + 1}`;
    const fileName = `${shotName.replace(/[^a-zA-Z0-9_-]/g, "_")}.mov`;
    const fileUrl = `${mediaPrefix.replace(/\/+$/, "")}/${fileName}`;
    lines.push(`          <clipitem id="${clipId}">`);
    lines.push(`            <name>${escapeXml2(shotName)}</name>`);
    lines.push(`            <duration>${durationFrames}</duration>`);
    lines.push("            <rate>");
    lines.push(`              <timebase>${timebase}</timebase>`);
    lines.push(`              <ntsc>${ntscStr}</ntsc>`);
    lines.push("            </rate>");
    lines.push(`            <start>${startFrame}</start>`);
    lines.push(`            <end>${endFrame}</end>`);
    lines.push("            <in>0</in>");
    lines.push(`            <out>${durationFrames}</out>`);
    lines.push(`            <file id="${fileId}">`);
    lines.push(`              <name>${escapeXml2(fileName)}</name>`);
    lines.push(`              <pathurl>${escapeXml2(fileUrl)}</pathurl>`);
    lines.push("              <rate>");
    lines.push(`                <timebase>${timebase}</timebase>`);
    lines.push(`                <ntsc>${ntscStr}</ntsc>`);
    lines.push("              </rate>");
    lines.push(`              <duration>${durationFrames}</duration>`);
    lines.push("              <timecode>");
    lines.push("                <rate>");
    lines.push(`                  <timebase>${timebase}</timebase>`);
    lines.push(`                  <ntsc>${ntscStr}</ntsc>`);
    lines.push("                </rate>");
    lines.push("                <string>00:00:00:00</string>");
    lines.push("                <frame>0</frame>");
    lines.push("                <displayformat>NDF</displayformat>");
    lines.push("              </timecode>");
    lines.push("              <media>");
    lines.push("                <video>");
    lines.push("                  <samplecharacteristics>");
    lines.push(`                    <width>${width}</width>`);
    lines.push(`                    <height>${height}</height>`);
    lines.push("                  </samplecharacteristics>");
    lines.push("                </video>");
    lines.push("              </media>");
    lines.push("            </file>");
    if (shot.caption) {
      lines.push("            <marker>");
      lines.push(`              <name>${escapeXml2(shotName)} Narration</name>`);
      lines.push(`              <comment>${escapeXml2(shot.caption)}</comment>`);
      lines.push("              <in>0</in>");
      lines.push(`              <out>${durationFrames}</out>`);
      lines.push("            </marker>");
    }
    lines.push("            <filter>");
    lines.push("              <effect>");
    lines.push("                <name>Basic Motion</name>");
    lines.push("                <effectid>basic</effectid>");
    lines.push("                <effectcategory>motion</effectcategory>");
    lines.push("                <effecttype>motion</effecttype>");
    lines.push("                <mediatype>video</mediatype>");
    lines.push("                <parameter>");
    lines.push("                  <parameterid>scale</parameterid>");
    lines.push("                  <name>Scale</name>");
    lines.push("                  <value>100</value>");
    lines.push("                </parameter>");
    lines.push("              </effect>");
    lines.push("            </filter>");
    const keys = shotSamples(index, startFrame);
    if (keys.length > 0) lines.push(...cameraFilters(keys, stage, startFrame, shotMotionBlur(track[index]), "            "));
    lines.push("          </clipitem>");
  });
  lines.push("        </track>");
  const lanes = [];
  for (const t of timeline.layers) {
    const lane = lanes.find((l) => l.every((o) => o.endMs <= t.startMs || o.startMs >= t.endMs));
    if (lane) lane.push(t);
    else lanes.push([t]);
  }
  lanes.forEach((lane, li) => {
    lines.push("        <track>");
    lines.push("          <enabled>TRUE</enabled>");
    lines.push("          <locked>FALSE</locked>");
    lane.forEach((t, k) => {
      const start = frameOf(t.startMs);
      const end = Math.max(start + 1, frameOf(t.endMs));
      const name = `${t.key}: ${layerWhat(t.layer)}`;
      lines.push(`          <clipitem id="layer-${li + 1}-${k + 1}">`);
      lines.push(`            <name>${escapeXml2(name)}</name>`);
      lines.push(`            <duration>${end - start}</duration>`);
      lines.push("            <rate>");
      lines.push(`              <timebase>${timebase}</timebase>`);
      lines.push(`              <ntsc>${ntscStr}</ntsc>`);
      lines.push("            </rate>");
      lines.push(`            <start>${start}</start>`);
      lines.push(`            <end>${end}</end>`);
      lines.push("            <in>0</in>");
      lines.push(`            <out>${end - start}</out>`);
      lines.push("            <effect>");
      lines.push("              <name>Slug</name>");
      lines.push("              <effectid>slug</effectid>");
      lines.push("              <effectcategory>Matte</effectcategory>");
      lines.push("              <effecttype>generator</effecttype>");
      lines.push("              <mediatype>video</mediatype>");
      lines.push("            </effect>");
      lines.push("            <marker>");
      lines.push(`              <name>${escapeXml2(name)}</name>`);
      lines.push(`              <comment>${escapeXml2(`${t.role} layer, ${t.layer.rect || t.layer.ids ? "on the board" : "over the screen"}, opacity ${typeof t.layer.opacity === "number" ? t.layer.opacity : 1}; render it with recordEffect and swap it in`)}</comment>`);
      lines.push("              <in>0</in>");
      lines.push(`              <out>${end - start}</out>`);
      lines.push("            </marker>");
      lines.push("          </clipitem>");
    });
    lines.push("        </track>");
  });
  const hasTextOverlays = timings.some((t) => t.shot.title || t.shot.caption);
  if (includeTextTrack && hasTextOverlays) {
    lines.push("        <track>");
    lines.push("          <enabled>TRUE</enabled>");
    lines.push("          <locked>FALSE</locked>");
    timings.forEach(({ shot, index, startFrame, endFrame, durationFrames }) => {
      const text = shot.title ?? shot.caption;
      if (!text) return;
      const generatorId = `generator-title-${index + 1}`;
      lines.push(`          <clipitem id="${generatorId}">`);
      lines.push(`            <name>${escapeXml2(text)}</name>`);
      lines.push(`            <duration>${durationFrames}</duration>`);
      lines.push("            <rate>");
      lines.push(`              <timebase>${timebase}</timebase>`);
      lines.push(`              <ntsc>${ntscStr}</ntsc>`);
      lines.push("            </rate>");
      lines.push(`            <start>${startFrame}</start>`);
      lines.push(`            <end>${endFrame}</end>`);
      lines.push("            <in>0</in>");
      lines.push(`            <out>${durationFrames}</out>`);
      lines.push("            <effect>");
      lines.push("              <name>Text</name>");
      lines.push("              <effectid>Text</effectid>");
      lines.push("              <effectcategory>Text</effectcategory>");
      lines.push("              <effecttype>generator</effecttype>");
      lines.push("              <mediatype>video</mediatype>");
      lines.push("              <parameter>");
      lines.push("                <parameterid>str</parameterid>");
      lines.push("                <name>Text</name>");
      lines.push(`                <value>${escapeXml2(text)}</value>`);
      lines.push("              </parameter>");
      lines.push("            </effect>");
      lines.push("          </clipitem>");
    });
    lines.push("        </track>");
  }
  lines.push("      </video>");
  lines.push("    </media>");
  lines.push("  </sequence>");
  lines.push("</xmeml>");
  return lines.join("\n");
}
function describeCamera(entry, stage) {
  const view = entry.to;
  const motionBlur = shotMotionBlur(entry);
  const [cx, cy] = centreOf(view, stage);
  const move = entry.moveMs > 0 || entry.move?.move.motion.duration === 0 ? entry.move?.move.id : void 0;
  const lead = move && move !== DEFAULT_CAMERA_MOVE ? `${move} to ` : "";
  const parts = [`${lead}zoom ${r4(view.zoom).toFixed(2)}x on (${Math.round(cx)}, ${Math.round(cy)})`];
  if (view.tilt) parts.push(`tilt ${r4(view.tilt)}\xB0`);
  if (view.turn) parts.push(`turn ${r4(view.turn)}\xB0`);
  if (view.roll) parts.push(`roll ${r4(view.roll)}\xB0`);
  if (view.perspective) parts.push(`perspective ${view.perspective}`);
  if (motionBlur > 0) parts.push(`motion blur ${motionBlur}`);
  if (entry.during) parts.push(`then ${entry.during.move.id}`);
  return parts.join(", ");
}
function exportCmx3600Edl(scene, options = {}) {
  const frameRate = options.frameRate ?? 30;
  const timebase = Math.round(frameRate);
  const dropFrame = options.dropFrame ?? false;
  const reel = (options.reel ?? "AX").slice(0, 8).padEnd(8, " ");
  const title = (scene.name ?? "UNTITLED").toUpperCase().replace(/[^A-Z0-9_ -]/g, "");
  const startTc = options.timecodeStart ?? "01:00:00:00";
  const timings = calculateShotTimings(scene, frameRate);
  let recordFrame = timecodeToFrames(startTc, timebase, dropFrame);
  const track = scene.shots.some((s) => s.camera) ? cameraTrack(scene) : void 0;
  const lines = [];
  lines.push(`TITLE: ${title}`);
  lines.push(dropFrame ? "FCM: DROP FRAME" : "FCM: NON-DROP FRAME");
  for (const note of sceneExportNotes(scene, "edl")) lines.push(`* FLAIR NOTE: ${note}`);
  lines.push("");
  const timeline = sceneTimeline(scene);
  const startFrame = timecodeToFrames(startTc, timebase, dropFrame);
  const tcAt = (ms) => framesToTimecode(startFrame + Math.round(ms / 1e3 * frameRate), timebase, dropFrame);
  timings.forEach(({ shot, index, durationFrames }) => {
    const eventNum = (index + 1).toString().padStart(3, "0");
    const srcInTc = "00:00:00:00";
    const srcOutTc = framesToTimecode(durationFrames, timebase, dropFrame);
    const recInTc = framesToTimecode(recordFrame, timebase, dropFrame);
    recordFrame += durationFrames;
    const recOutTc = framesToTimecode(recordFrame, timebase, dropFrame);
    const into = timeline.transitions.find((t) => t.shot === index);
    if (into) {
      const frames = Math.min(999, Math.max(1, Math.round(into.ms / 1e3 * frameRate)));
      lines.push(`${eventNum}  ${reel} V     C        ${srcInTc} ${srcInTc} ${recInTc} ${recInTc}`);
      lines.push(`${eventNum}  ${reel} V     D    ${String(frames).padStart(3, "0")} ${srcInTc} ${srcOutTc} ${recInTc} ${recOutTc}`);
      lines.push(`* FLAIR TRANSITION: ${into.transition.effect}`);
    } else {
      lines.push(`${eventNum}  ${reel} V     C        ${srcInTc} ${srcOutTc} ${recInTc} ${recOutTc}`);
    }
    const clipName = shot.title || `Shot ${index + 1}`;
    lines.push(`* FROM CLIP NAME: ${clipName}`);
    if (shot.caption) {
      lines.push(`* COMMENT: ${shot.caption}`);
    }
    const camera = track?.[index];
    if (camera && shot.camera) lines.push(`* CAMERA: ${describeCamera(camera, sceneStage(scene))}`);
    for (const t of timeline.layers.filter((l) => l.shot === index)) {
      lines.push(`* LAYER: ${t.key} (${layerWhat(t.layer)}), ${t.role}, ${tcAt(t.startMs)} to ${tcAt(t.endMs)}`);
    }
    lines.push("");
  });
  return lines.join("\n");
}

// src/export/text-template.ts
var TEXT_TEMPLATE_FORMAT = "flair-text-template";
var TEXT_TEMPLATE_VERSION = 1;
var TITLE = { family: "system-ui, sans-serif", weight: 600, size: 30, fill: "#ffffff" };
var CAPTION = { family: "system-ui, sans-serif", weight: 400, size: 28, fill: "#f1f5f9" };
var ELEMENT = { family: "sans-serif", weight: 400, fill: "#ffffff" };
var SUBJECT = { family: "'Arial Black', 'Helvetica Neue', Helvetica, Arial, system-ui, sans-serif", weight: 900, fill: "#ffffff" };
var MID_TO_BASE = 0.35;
var ASCENT = 0.8;
var LINE_HEIGHT = 1.2;
var PACE_LABELS = {
  "ms per word": "word",
  "ms between words": "word",
  "ms per letter": "letter",
  "ms between letters": "letter"
};
var INK = /^(ink|color|colour|text|textcolor|base|fill)$/i;
var r2 = (n) => Math.round(n * 100) / 100;
var hexOf = (rgb) => `#${rgb.slice(0, 3).map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")).join("")}`;
var rgbOf = (hex) => [1, 3, 5].map((i) => r2(parseInt(hex.slice(i, i + 2), 16) / 255));
var widthEm = (text, weight) => textWidthEm(text) * (weight >= 800 ? 1.25 : weight <= 500 ? 0.92 : 1);
function styleOf(weight) {
  if (weight >= 900) return "Black";
  if (weight >= 800) return "ExtraBold";
  if (weight >= 700) return "Bold";
  if (weight >= 600) return "SemiBold";
  if (weight >= 500) return "Medium";
  if (weight <= 300) return "Light";
  return "Regular";
}
function pacedSegments(text, startMs, endMs, pace) {
  const words = [...text.matchAll(/\S+/g)];
  if (!pace || words.length < 2) return [{ text, startMs, endMs }];
  return words.map((w, i) => {
    const at = pace.by === "word" ? i : Array.from(text.slice(0, w.index)).length;
    return { text: w[0], startMs: Math.min(endMs, Math.round(startMs + at * pace.every)), endMs };
  });
}
function wordDrafts(timeline, stage) {
  const drafts = [];
  for (const which of ["title", "caption"]) {
    const style = which === "title" ? TITLE : CAPTION;
    let open;
    timeline.shots.forEach((entry, i) => {
      const words = entry.shot[which];
      if (words === void 0) return;
      if (open) open.outMs = open.segments[0].endMs = entry.startMs;
      open = void 0;
      if (!words) return;
      const width = widthEm(words, style.weight) * style.size;
      const band = stage.caption ?? 0;
      const middle = which === "title" ? 24 + 30 : band > 0 ? boardHeight(stage) + band / 2 : stage.height - 64 - 26;
      const baseline = middle + MID_TO_BASE * style.size;
      open = {
        id: `shot${i + 1}.${which}`,
        source: which,
        text: words,
        font: { family: style.family, weight: style.weight, size: style.size, tracking: 0, lineHeight: style.size * LINE_HEIGHT },
        fill: style.fill,
        align: "center",
        box: { x: r2(stage.width / 2 - width / 2), y: r2(baseline - ASCENT * style.size), width: r2(width), height: r2(style.size * LINE_HEIGHT) },
        onBoard: false,
        inMs: entry.startMs,
        outMs: timeline.durationMs,
        segments: [{ text: words, startMs: entry.startMs, endMs: timeline.durationMs }],
        origin: [stage.width / 2, r2(baseline)],
        opacity: { a: 0, k: 100 }
      };
      drafts.push(open);
    });
  }
  return drafts;
}
function elementDrafts(timeline) {
  const drafts = [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of timeline.shots) {
    for (const el of entry.elements) {
      if (seen.has(el.id)) continue;
      seen.add(el.id);
      if (typeof el.text !== "string" || !el.text) continue;
      const size = el.fontSize ?? 24;
      const baseline = Math.min(el.height - 8, 16 + size);
      drafts.push({
        id: `element.${el.id}`,
        source: "element",
        text: el.text,
        font: { family: ELEMENT.family, weight: ELEMENT.weight, size, tracking: 0, lineHeight: size * LINE_HEIGHT },
        fill: ELEMENT.fill,
        align: "left",
        box: { x: el.x + 16, y: r2(el.y + baseline - ASCENT * size), width: r2(widthEm(el.text, ELEMENT.weight) * size), height: r2(size * LINE_HEIGHT) },
        onBoard: true,
        inMs: entry.startMs,
        outMs: timeline.durationMs,
        segments: [{ text: el.text, startMs: entry.startMs, endMs: timeline.durationMs }],
        // Relative to the shape layer, whose origin is the element's middle.
        origin: [16 - el.width / 2, baseline - el.height / 2],
        element: el.id,
        opacity: { a: 0, k: 100 }
      });
    }
  }
  return drafts;
}
function layerOpacity(t, frameOf) {
  const fade = t.layer.fade ?? 0;
  const at = (ms) => Math.round(layerOpacityAt(t, Math.min(Math.max(ms, t.startMs), t.endMs - 1e-3)) * 100);
  return fade > 0 ? { a: 1, k: [t.startMs, t.startMs + fade, t.endMs - fade, t.endMs - 1e-3].map((ms) => ({ t: frameOf(ms), s: [at(ms)] })) } : { a: 0, k: at(t.startMs) };
}
async function layerDrafts(timeline, stage, frameOf) {
  const stacked = [];
  const effectIds = new Set(timeline.layers.map((t) => t.layer.effect).filter((id) => typeof id === "string"));
  const lazy = effectIds.size ? await import("@pixerate/flair/catalog/lazy") : void 0;
  for (const t of timeline.layers) {
    const drafts = [];
    stacked.push(drafts);
    const layer = t.layer;
    const box = layerBoard(t, timeline);
    const area = box ?? { x: 0, y: 0, width: stage.width, height: boardHeight(stage) };
    const subject = layer.subject;
    const words = subjectKind(subject) === "text" ? subject : void 0;
    const meta = typeof layer.effect === "string" ? lazy?.getEffectMeta(layer.effect) : void 0;
    const base = { source: "layer", layerKey: t.key, onBoard: !!box, inMs: t.startMs, outMs: t.endMs, opacity: layerOpacity(t, frameOf) };
    if (meta?.kind === "vector") {
      const copies = meta.inputs.texts.filter((x) => x.holds === "copy");
      if (!copies.length) continue;
      const preset = typeof layer.preset === "string" ? (await lazy.loadEffect(meta.id)).presets?.find((p) => p.name === layer.preset)?.values : void 0;
      const value = (name) => layer.values?.[name] ?? preset?.[name] ?? meta.controls.find((c) => c.name === name)?.default;
      const fontInput = meta.inputs.texts.find((x) => x.holds === "font");
      const family = String(fontInput && value(fontInput.name) || SUBJECT.family);
      const weight = Number(value("weight")) || 400;
      const ink = meta.controls.find((c) => c.color && (INK.test(c.name) || /text|ink/i.test(c.label)));
      const inkValue = ink ? value(ink.name) : void 0;
      const fill = Array.isArray(inkValue) ? hexOf(inkValue) : "#ffffff";
      const paceControl = meta.controls.find((c) => PACE_LABELS[c.label.toLowerCase()]);
      const pace = paceControl ? { by: PACE_LABELS[paceControl.label.toLowerCase()], every: Number(value(paceControl.name)) } : void 0;
      const band = area.height / copies.length;
      copies.forEach((copy, i) => {
        const slot = i === 0 && isSlot(subject) ? subject.slot : void 0;
        const text = i === 0 && words ? words.text : String(value(copy.name) ?? copy.default);
        if (!text.trim()) return;
        const size = r2(Math.min(area.height * 0.3, band * 0.6, area.width * 0.9 / Math.max(0.6, widthEm(text, weight))));
        const width = widthEm(text, weight) * size;
        const baseline = area.y + band * i + band / 2 + MID_TO_BASE * size;
        drafts.push({
          ...base,
          id: `${t.key}.${copy.name}`,
          text,
          effect: meta.id,
          font: { family, weight, size, tracking: 0, lineHeight: r2(size * LINE_HEIGHT) },
          fill,
          align: "center",
          box: { x: r2(area.x + area.width / 2 - width / 2), y: r2(baseline - ASCENT * size), width: r2(width), height: r2(size * LINE_HEIGHT) },
          segments: pacedSegments(text, t.startMs, t.endMs, i === 0 && pace && pace.every > 0 ? pace : void 0),
          origin: [area.x + area.width / 2, r2(baseline)],
          ...slot ? { slotOf: { id: slot, label: copy.label, sceneSlot: slot, default: text } } : { slotOf: { id: `${t.key}.${copy.name}`, label: copy.label, default: text } }
        });
      });
    } else if (words && (layer.effect === void 0 || meta?.kind === "shader")) {
      const weight = Number(words.weight ?? SUBJECT.weight) || SUBJECT.weight;
      const size = r2(Math.min(area.height * 0.78, area.width * 0.9 / Math.max(0.5, widthEm(words.text, weight))));
      const width = widthEm(words.text, weight) * size;
      const baseline = area.y + area.height / 2 + MID_TO_BASE * size;
      drafts.push({
        ...base,
        id: `${t.key}.text`,
        text: words.text,
        ...meta ? { effect: meta.id } : {},
        font: { family: words.font ?? SUBJECT.family, weight, size, tracking: 0, lineHeight: r2(size * LINE_HEIGHT) },
        fill: SUBJECT.fill,
        align: "center",
        box: { x: r2(area.x + area.width / 2 - width / 2), y: r2(baseline - ASCENT * size), width: r2(width), height: r2(size * LINE_HEIGHT) },
        segments: [{ text: words.text, startMs: t.startMs, endMs: t.endMs }],
        origin: [area.x + area.width / 2, r2(baseline)]
      });
    }
  }
  return stacked.reverse().flat();
}
function wordReveal(segments, frameOf) {
  const n = segments.length;
  return {
    nm: "Words",
    s: {
      t: 0,
      xe: { a: 0, k: 0 },
      ne: { a: 0, k: 0 },
      a: { a: 0, k: 100 },
      b: 3,
      // based on words
      rn: 0,
      sh: 1,
      // square
      s: { a: 1, k: segments.map((seg, i) => ({ t: frameOf(seg.startMs), s: [r2((i + 1) / n * 100)], h: 1 })) },
      e: { a: 0, k: 100 },
      o: { a: 0, k: 0 },
      r: 1
      // percent
    },
    a: { o: { a: 0, k: 0 } }
  };
}
async function exportTextTemplate(scene, options = {}) {
  const fr = options.frameRate ?? 30;
  const base = exportLottie(scene, { frameRate: fr });
  const stage = sceneStage(scene);
  const timeline = sceneTimeline(scene);
  const frameOf = (ms) => Math.round(ms / 1e3 * fr);
  const drafts = [...wordDrafts(timeline, stage), ...await layerDrafts(timeline, stage, frameOf), ...elementDrafts(timeline)];
  const fonts = [];
  const fontFor = (family, weight) => {
    const found = fonts.find((f) => f.family === family && f.weight === weight);
    if (found) return found.name;
    const first = family.split(",")[0].trim().replace(/^['"]|['"]$/g, "").replace(/[^A-Za-z0-9]+/g, "") || "Font";
    const name = `${first}-${styleOf(weight)}${fonts.some((f) => f.name.startsWith(`${first}-${styleOf(weight)}`)) ? `-${fonts.length}` : ""}`;
    fonts.push({ name, family, weight });
    return name;
  };
  const rig = base.layers.find((l) => l.ty === 3 && l.nm === "Camera")?.ind;
  const shapeOf = new Map(base.layers.filter((l) => l.ty === 4).map((l) => [l.nm, l]));
  let ind = Math.max(0, ...base.layers.map((l) => l.ind)) + 1;
  const texts = [];
  const textLayers = [];
  const lottieSlots = {};
  const fields = [];
  const usedSids = /* @__PURE__ */ new Set();
  for (const d of drafts) {
    const name = fontFor(d.font.family, d.font.weight);
    const parent = d.element ? shapeOf.get(d.element) : void 0;
    const ip = parent ? parent.ip : frameOf(d.inMs);
    const op = Math.max(ip + 1, parent ? parent.op : frameOf(d.outMs));
    let sid = d.id;
    for (let k = 2; usedSids.has(sid); k++) sid = `${d.id}.${k}`;
    usedSids.add(sid);
    const doc = {
      s: d.font.size,
      f: name,
      t: d.text,
      j: d.align === "left" ? 0 : d.align === "right" ? 1 : 2,
      tr: d.font.tracking,
      lh: d.font.lineHeight,
      ls: 0,
      fc: rgbOf(d.fill)
    };
    const data = { k: [{ s: doc, t: 0 }], sid };
    lottieSlots[sid] = { p: { k: [{ s: doc, t: 0 }] } };
    const parentInd = parent?.ind ?? (d.onBoard ? rig : void 0);
    textLayers.push({
      ddd: 0,
      ind,
      ...parentInd !== void 0 ? { parent: parentInd } : {},
      ty: 5,
      nm: d.id,
      sr: 1,
      ks: { p: { a: 0, k: [d.origin[0], d.origin[1], 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [100, 100, 100] }, r: { a: 0, k: 0 }, o: d.opacity },
      ao: 0,
      ip,
      op,
      st: 0,
      bm: 0,
      t: { d: data, p: {}, m: { g: 1, a: { a: 0, k: [0, 0] } }, a: d.segments.length > 1 ? [wordReveal(d.segments, frameOf)] : [] }
    });
    const { origin: _o, element: _e, layerKey: _k, opacity: _p, slotOf, ...meta } = d;
    const fieldId = slotOf?.sceneSlot ?? sid;
    texts.push({ ...meta, layer: ind, slot: sid, field: fieldId, font: { name, ...d.font }, ip, op });
    const shared = fields.find((f) => f.id === fieldId);
    if (shared) shared.texts.push(d.id);
    else
      fields.push({
        id: fieldId,
        label: slotOf?.label ?? (d.source === "title" ? "Title" : d.source === "caption" ? "Caption" : "Text"),
        default: slotOf?.default ?? d.text,
        texts: [d.id],
        ...slotOf?.sceneSlot ? { sceneSlot: slotOf.sceneSlot } : {}
      });
    ind++;
  }
  const cameraCount = base.layers.filter((l) => l.ty === 13 || l.ty === 3 && l.nm === "Camera").length;
  const layers = [...base.layers.slice(0, cameraCount), ...textLayers, ...base.layers.slice(cameraCount)];
  const notes = sceneExportNotes(scene, "text-template", new Set(drafts.map((d) => d.layerKey).filter((k) => !!k)));
  return {
    format: TEXT_TEMPLATE_FORMAT,
    version: TEXT_TEMPLATE_VERSION,
    name: base.nm,
    width: base.w,
    height: base.h,
    frameRate: fr,
    durationMs: timeline.durationMs,
    animation: {
      ...base,
      // Text documents' `sid` and the `slots` they name came to Lottie in 5.12.
      v: "5.12.1",
      layers,
      fonts: { list: fonts.map((f) => ({ fName: f.name, fFamily: f.family, fStyle: styleOf(f.weight), fWeight: String(f.weight), ascent: ASCENT * 100 })) },
      ...Object.keys(lottieSlots).length ? { slots: lottieSlots } : {},
      meta: { g: "Flair", ...notes.length ? { d: notes.join(" ") } : {} }
    },
    fonts,
    texts,
    fields,
    notes
  };
}

// src/export/scene-export.ts
var FILES = {
  lottie: { extension: "json", mediaType: "application/json" },
  motn: { extension: "motn", mediaType: "application/xml" },
  fcp7: { extension: "xml", mediaType: "application/xml" },
  edl: { extension: "edl", mediaType: "text/plain" },
  "text-template": { extension: "json", mediaType: "application/json" }
};
async function exportScene(scene, format, options = {}) {
  if (!SCENE_EXPORT_FORMATS.includes(format)) throw new Error(`There is no export format "${format}"; the formats are ${SCENE_EXPORT_FORMATS.join(", ")}.`);
  const frameRate = options.frameRate ?? 30;
  if (!Number.isFinite(frameRate) || frameRate < 1 || frameRate > 240) throw new Error(`The frame rate is ${frameRate}; give 1 to 240 frames per second.`);
  const file = { format, ...FILES[format] };
  if (format === "text-template") {
    const template = await exportTextTemplate(scene, { frameRate });
    return { ...file, content: JSON.stringify(template, null, 2), notes: template.notes, template };
  }
  const content = format === "lottie" ? JSON.stringify(exportLottie(scene, { frameRate }), null, 2) : format === "motn" ? exportMotn(scene, { frameRate }) : format === "fcp7" ? exportFcp7Xml(scene, { frameRate }) : exportCmx3600Edl(scene, { frameRate, ...options.reel !== void 0 ? { reel: options.reel } : {} });
  return { ...file, content, notes: sceneExportNotes(scene, format) };
}

export {
  createLottieEase,
  exportLottie,
  exportMotn,
  calculateShotTimings,
  framesToTimecode,
  timecodeToFrames,
  exportFcp7Xml,
  exportCmx3600Edl,
  TEXT_TEMPLATE_FORMAT,
  TEXT_TEMPLATE_VERSION,
  exportTextTemplate,
  exportScene
};
//# sourceMappingURL=chunk-HT4XJHDA.js.map