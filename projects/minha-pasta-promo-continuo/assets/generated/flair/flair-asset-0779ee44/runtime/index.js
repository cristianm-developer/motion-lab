import {
  TEXT_TEMPLATE_FORMAT,
  TEXT_TEMPLATE_VERSION,
  calculateShotTimings,
  createLottieEase,
  exportCmx3600Edl,
  exportFcp7Xml,
  exportLottie,
  exportMotn,
  exportScene,
  exportTextTemplate,
  framesToTimecode,
  timecodeToFrames
} from "./chunk-HT4XJHDA.js";
import {
  ALL_BLEND_MODES,
  ThumbnailPool,
  blendRgba,
  getGlslBlendFunction,
  recordGif,
  registerThumbnail,
  sharedThumbnailPool,
  standaloneHtml,
  standaloneSceneHtml
} from "./chunk-WL5UXEPX.js";
import {
  SCENE_EXPORT_FORMATS,
  layerBoard,
  lottiePicture,
  sceneExportNotes
} from "./chunk-EAVYHAOU.js";
import {
  LAYER_FIELDS,
  MAX_TRANSITION_MS,
  PassCompileError,
  SUBJECT_SLOT_TYPES,
  ShaderPipeline,
  TEMPLATE_SLOT_TYPES,
  TRANSITION_FIELDS,
  applyRig,
  checkLayer,
  checkSceneLayers,
  checkTemplate,
  checkTransition,
  describeTemplateSlots,
  instantiateTemplate,
  isSubjectSlotType,
  legacyEffectIssues,
  rigTargets,
  setRigWidget,
  templateSlotSummary,
  timingIssues,
  transitionIds,
  validateScene,
  valueIssues
} from "./chunk-ND5PSSHW.js";
import {
  applyAscCdl,
  applyLiftGammaGain,
  applyVibrance,
  convertColorSpace,
  getColorGradingGLSL,
  getOklabGLSL,
  getWhiteBalanceGains,
  interpolateOklab,
  interpolateOklch,
  linearRgbToSrgb,
  linearSrgbToOklab,
  linearToSrgb,
  oklabToLinearSrgb,
  oklabToOklch,
  oklabToSrgb,
  oklchToOklab,
  srgbToLinear,
  srgbToLinearRgb,
  srgbToOklab
} from "./chunk-B5YH2NQZ.js";
import {
  computeBoxFit,
  formatUnit,
  layoutStack,
  remap,
  stepVariant
} from "./chunk-SQ5F5M5M.js";
import {
  PRIMITIVE_KINDS
} from "./chunk-7E3YQUEH.js";
import {
  BACK_EASE,
  ENTRANCE_EASE,
  EXIT_EASE,
  MOVE_EASE,
  PRIMITIVES,
  applyPrimitive,
  getPrimitive,
  listPrimitives,
  primitiveTags,
  removePrimitive
} from "./chunk-HKAXOQCR.js";
import {
  svgAnimatedMarkup
} from "./chunk-ZHUNDWPB.js";
import {
  parseViewBox,
  svgFrameMarkup,
  svgInlineLayout,
  svgViewBox
} from "./chunk-XYBYWBH4.js";
import {
  SCENE_PLAN_VERSION,
  SCROLL_SETTLE,
  SCROLL_SMOOTHING,
  ScrollTracker,
  ShaderFrames,
  ShaderRenderer,
  keyAt,
  planLayerOpacity,
  resolveAsset,
  resolveSceneAssets,
  sceneAssets,
  scenePlan,
  viewportProgress
} from "./chunk-CUCZRZWJ.js";
import {
  CAMERA_STEP_MS,
  MemorySceneBoard,
  NO_CHECK,
  SMALL_TEXT_PX,
  activeLayer,
  applyBehaviors,
  behaviorBase,
  cameraAt,
  cameraSamples,
  cameraTrack,
  checkShot,
  layerOpacityAt,
  layerTimeMs,
  layersAt,
  moveCut,
  namedElements,
  playScene,
  reviewScene,
  sceneSlots,
  sceneStage,
  sceneTimeline,
  screenBox,
  shotAt,
  shotMoveMs,
  shotView,
  simulateScene,
  titleBox,
  touchedIds,
  transitionAt
} from "./chunk-LYSYVS3L.js";
import {
  ASSET_REF,
  DEFAULT_CAMERA_MOVE,
  DEFAULT_TRANSITION_MS,
  LAYER_ROLES,
  LAYER_TIMING_FIELDS,
  MAX_REPLICAS,
  REPLICATOR_PATTERNS,
  SUBJECT_KINDS,
  TRANSITION_CAMERA_MOVE,
  TRANSITION_CONTROLS,
  cameraMoveIds,
  expandReplicator,
  isAsset,
  isDeleteCommand,
  isElementCommand,
  isReplicateCommand,
  isSlot,
  isUpdateCommand,
  layerKey,
  layerRole,
  layerTiming,
  layerWhat,
  moveView,
  replicaIds,
  replicateCommands,
  replicateIssues,
  resolveCameraMove,
  shotHoldMove,
  shotInMove,
  shotTransitionMs,
  subjectKind
} from "./chunk-TU3HVITW.js";
import {
  BUILTIN_UNIFORMS,
  ImageLoadError,
  SVG_EDGE,
  ShaderCompileError,
  TextureCache,
  VERTEX_SOURCE,
  applyTextureSettings,
  compileShader,
  createContext,
  drawFrame,
  formatCompileError,
  isSvgUrl,
  loadImage,
  loadImageSource,
  parseCompileLog,
  preloadImages,
  premultiplyOutput,
  releaseImages,
  resetGlCaches,
  seekVideo,
  sizeSvg,
  wrapSource
} from "./chunk-HZ4D3LEU.js";
import {
  AUDIO_BANDS,
  AudioAnalysis,
  HOVER_SECONDS,
  LiveAudio,
  MAX_CLICKS,
  MAX_TRAIL,
  PointerTracker,
  SPECTRUM_BINS,
  TRAIL_SECONDS,
  analyseAudioBuffer,
  clicksUniform,
  fft,
  frequencyData,
  rmsLevel,
  sharedAudioContext,
  trailUniform
} from "./chunk-S7NL67J2.js";
import {
  CSS_COLOR_PATTERN,
  IMAGE_URL_PATTERN,
  JSON_SCHEMA_DIALECT,
  controlSchema,
  controlUnit,
  controlsSchema,
  montageValues
} from "./chunk-MXLHLXDK.js";
import "./chunk-L5KJULHX.js";
import {
  ALL_TRANSITION_TYPES,
  blendTransitionPixel,
  getTransitionGLSL,
  sampleTransition
} from "./chunk-GJ7LEF52.js";
import {
  BACKGROUND_OPACITY_CONTROL,
  takesBackgroundOpacity,
  withBackgroundOpacity
} from "./chunk-53FUHB72.js";
import "./chunk-CFAGONHM.js";
import {
  CAMERA_STEPS,
  DEFAULT_PERSPECTIVE,
  DEFAULT_STAGE,
  MAX_TILT,
  areaOf,
  between,
  boardHeight,
  boundsOf,
  calculateFramingRect,
  cameraAngle,
  cameraBlur,
  cameraEffects,
  cameraFilter,
  cameraMoveControls,
  cameraTransform,
  centreOf,
  easeInOutCubic,
  frame,
  isAngled,
  motionBlur,
  motionBlurAngle,
  moveBlur,
  overlapArea,
  projectPoint,
  viewAt,
  visibleRect
} from "./chunk-5HX5MXMS.js";
import {
  getTimingEffect,
  timingValues
} from "./chunk-4VE4H5BQ.js";
import "./chunk-5ZITEHTO.js";
import "./chunk-6ZBRIBRV.js";
import "./chunk-2MDUMOWI.js";
import {
  MAX_PATH_POINTS,
  PATH_FITS,
  checkControlValue,
  coerceControlValue,
  componentCount,
  controlValue,
  describeValue,
  hexToRgb,
  humanise,
  imageUrls,
  isImageUrl,
  parseColor,
  parseControls,
  pathPlacement,
  pathProblem,
  pathTexture,
  rgbToHex
} from "./chunk-BONRGKQX.js";
import {
  HANDWRITING_FONTS,
  textPath,
  textPathProblem
} from "./chunk-SBBXAOYQ.js";
import "./chunk-27K5MRB7.js";
import {
  SCROLL_RANGE,
  SvgPlayer,
  animateCount,
  parseSvg,
  svgDuration,
  svgView
} from "./chunk-V6NS3DQ5.js";
import {
  EASES,
  SCRAMBLE_MS,
  SPRING_DEFAULTS,
  STEP_MS,
  SVG_BEHAVIORS,
  SVG_PICTURE,
  behaviorProgress,
  changeCycles,
  changeLength,
  changeProgress,
  changeTime,
  cubicBezierEase,
  defaultDataKey,
  easeFunction,
  formatCount,
  isCubicBezier,
  isSpringEase,
  isSvgEase,
  lerpAttr,
  lerpData,
  springProgress,
  springSettleMs,
  stepData,
  stepProgress,
  stepStart,
  svgFrame,
  svgMotionIssues,
  svgOpeningTag,
  writtenText
} from "./chunk-EG3ZNDJX.js";
import {
  ManualClock,
  jitter,
  pageHidden,
  realClock
} from "./chunk-L3RJCXUX.js";
import {
  BEHAVIOR_TYPES,
  EASY_EASE,
  behaviorProps,
  bez1d,
  bez1dDerivative,
  createMotionPath,
  easeProgress,
  evaluateBehavior,
  evaluateKeyframeSegment,
  fractalWiggle,
  hash64,
  mixSeeds,
  noise1d,
  noise3d,
  quinticFade,
  sampleMotionPath,
  sampleMotionPathAtTime,
  solveBezierU,
  unitFloat
} from "./chunk-CRFXIIZB.js";
import {
  morphPaths,
  morphSequence
} from "./chunk-KSOQVLHT.js";

// src/time/retiming.ts
function loopTime(t, duration, start = 0) {
  if (duration <= 0) return start;
  const rel = t - start;
  const mod = (rel % duration + duration) % duration;
  return start + mod;
}
function pingPongTime(t, duration, start = 0) {
  if (duration <= 0) return start;
  const period = 2 * duration;
  const rel = t - start;
  const mod = (rel % period + period) % period;
  const offset = mod <= duration ? mod : period - mod;
  return start + offset;
}
function holdTime(_t, holdAt) {
  return holdAt;
}
function strobeTime(t, fps, unit = "ms") {
  if (fps <= 0) return t;
  const interval = (unit === "ms" ? 1e3 : 1) / fps;
  return Math.floor(t / interval) * interval;
}
function speedRampTime(t, start, duration, ease = "easeInOut") {
  if (duration <= 0 || t <= start) return t;
  if (t >= start + duration) return t;
  const p = (t - start) / duration;
  let eased;
  switch (ease) {
    case "linear":
      eased = p;
      break;
    case "easeIn":
      eased = p * p;
      break;
    case "easeOut":
      eased = p * (2 - p);
      break;
    case "easeInOut":
    default:
      eased = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      break;
  }
  return start + eased * duration;
}

// src/time/timecode.ts
var COMMON_FRAME_RATES = {
  FPS_23_976: { num: 24e3, den: 1001 },
  FPS_24: { num: 24, den: 1 },
  FPS_25: { num: 25, den: 1 },
  FPS_29_97: { num: 3e4, den: 1001 },
  FPS_30: { num: 30, den: 1 },
  FPS_48: { num: 48, den: 1 },
  FPS_50: { num: 50, den: 1 },
  FPS_59_94: { num: 6e4, den: 1001 },
  FPS_60: { num: 60, den: 1 },
  FPS_120: { num: 120, den: 1 }
};
function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}
function createFrameRate(num2, den = 1) {
  if (den <= 0 || num2 <= 0) {
    return { num: 30, den: 1 };
  }
  const g = gcd(num2, den);
  return { num: Math.round(num2 / g), den: Math.round(den / g) };
}
function getTimecodeBase(rate) {
  return Math.ceil(rate.num / rate.den);
}
function supportsDropFrame(rate) {
  return rate.den === 1001 && getTimecodeBase(rate) % 30 === 0;
}
function getDropFrameCount(rate) {
  const base = getTimecodeBase(rate);
  return Math.floor(base / 15);
}
function framesToSMPTE(frame2, rate = COMMON_FRAME_RATES.FPS_30, dropFrame = false) {
  const isDrop = dropFrame && supportsDropFrame(rate);
  const neg = frame2 < 0;
  let n = Math.abs(Math.round(frame2));
  const base = getTimecodeBase(rate);
  const drop = getDropFrameCount(rate);
  if (isDrop) {
    const perMinute = base * 60 - drop;
    const per10Minutes = perMinute * 10 + drop;
    const d = Math.floor(n / per10Minutes);
    const m = n % per10Minutes;
    n += drop * 9 * d;
    if (m > drop) {
      n += drop * Math.floor((m - drop) / perMinute);
    }
  }
  const frames = n % base;
  const seconds = Math.floor(n / base) % 60;
  const minutes = Math.floor(n / (base * 60)) % 60;
  const hours = Math.floor(n / (base * 3600));
  return { negative: neg, hours, minutes, seconds, frames };
}
function smpteToFrames(fields, rate = COMMON_FRAME_RATES.FPS_30, dropFrame = false) {
  const isDrop = dropFrame && supportsDropFrame(rate);
  const base = getTimecodeBase(rate);
  const drop = getDropFrameCount(rate);
  const totalSecs = fields.hours * 3600 + fields.minutes * 60 + fields.seconds;
  let n = totalSecs * base + fields.frames;
  if (isDrop) {
    const totalMinutes = fields.hours * 60 + fields.minutes;
    n -= drop * (totalMinutes - Math.floor(totalMinutes / 10));
  }
  return n;
}
function formatTimecode(frame2, rate = COMMON_FRAME_RATES.FPS_30, dropFrame = false) {
  const isDrop = dropFrame && supportsDropFrame(rate);
  const { negative, hours, minutes, seconds, frames } = framesToSMPTE(frame2, rate, isDrop);
  const sep = isDrop ? ";" : ":";
  const base = getTimecodeBase(rate);
  const frameWidth = base >= 100 ? 3 : 2;
  const hStr = String(hours).padStart(2, "0");
  const mStr = String(minutes).padStart(2, "0");
  const sStr = String(seconds).padStart(2, "0");
  const fStr = String(frames).padStart(frameWidth, "0");
  return `${negative ? "-" : ""}${hStr}${sep}${mStr}${sep}${sStr}${sep}${fStr}`;
}
function parseTimecode(input, rate = COMMON_FRAME_RATES.FPS_30, dropFrame = false, currentFrame = 0) {
  const s = input.trim();
  if (!s) {
    throw new Error("Empty timecode string");
  }
  let relativeSign = null;
  let body = s;
  if (s.startsWith("+")) {
    relativeSign = 1;
    body = s.slice(1);
  } else if (s.startsWith("-")) {
    relativeSign = -1;
    body = s.slice(1);
  }
  const parts = body.split(/[:;.,]/);
  let parsedFrame = 0;
  if (parts.length === 1) {
    const digits = parts[0];
    if (!/^\d+$/.test(digits)) {
      throw new Error(`Invalid timecode: "${input}"`);
    }
    if (relativeSign !== null) {
      const count = parseInt(digits, 10);
      return currentFrame + relativeSign * count;
    }
    const nums = [];
    let end = digits.length;
    while (end > 0) {
      const start = Math.max(0, end - 2);
      nums.unshift(parseInt(digits.slice(start, end), 10));
      end = start;
    }
    const padded = [0, 0, 0, 0];
    const offset = 4 - nums.length;
    for (let i = 0; i < nums.length; i++) {
      padded[offset + i] = nums[i];
    }
    const [h, m, sec, fr] = padded;
    parsedFrame = smpteToFrames(
      { hours: h, minutes: m, seconds: sec, frames: fr },
      rate,
      dropFrame
    );
  } else {
    if (parts.length > 4) {
      throw new Error(`Too many timecode fields in "${input}"`);
    }
    const nums = parts.map((p) => p.length === 0 ? 0 : parseInt(p, 10));
    if (nums.some((n) => isNaN(n))) {
      throw new Error(`Invalid number in timecode: "${input}"`);
    }
    const padded = [0, 0, 0, 0];
    const offset = 4 - nums.length;
    for (let i = 0; i < nums.length; i++) {
      padded[offset + i] = nums[i];
    }
    const [h, m, sec, fr] = padded;
    parsedFrame = smpteToFrames(
      { hours: h, minutes: m, seconds: sec, frames: fr },
      rate,
      dropFrame
    );
  }
  if (relativeSign !== null) {
    return currentFrame + relativeSign * parsedFrame;
  }
  return parsedFrame;
}

// src/scene/plan-schema.ts
var num = { type: "number" };
var str = { type: "string" };
var rect = { type: "object", required: ["x", "y", "width", "height"], properties: { x: num, y: num, width: num, height: num } };
var controlValues = { type: "object", additionalProperties: { type: ["number", "boolean", "string", "array"] } };
var subject = {
  type: "object",
  description: "A picture, video URL, SVG (markup or URL) or words; or { slot } when the player fills it.",
  oneOf: [
    { required: ["image"], properties: { image: str } },
    { required: ["video"], properties: { video: str } },
    { required: ["svg"], properties: { svg: str } },
    { required: ["text"], properties: { text: str, font: str, weight: { type: ["number", "string"] } } },
    { required: ["slot"], properties: { slot: str } }
  ]
};
var shader = {
  type: "object",
  required: ["kind", "source", "values", "transparent"],
  properties: {
    kind: { const: "shader" },
    effect: str,
    source: { type: "string", description: "GLSL ES 3.00 with void mainImage(out vec4 fragColor, in vec2 fragCoord), its uniforms declared with // @control." },
    values: controlValues,
    transparent: { type: "boolean" },
    subjectControl: str
  }
};
var SCENE_PLAN_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://pixerate.github.io/flair/schemas/scene-plan.json",
  title: "Flair scene plan",
  description: "A scene with everything a player needs worked out: shots, the camera at every frame, elements as they change, and layers and transitions with their shaders or pictures and values. Times are ms on the scene timeline; board units are the stage's.",
  type: "object",
  required: ["version", "name", "stage", "durationMs", "fps", "shots", "camera", "elements", "layers", "transitions", "notes"],
  properties: {
    version: { const: SCENE_PLAN_VERSION },
    name: str,
    title: str,
    stage: { type: "object", required: ["width", "height"], properties: { width: num, height: num, caption: num } },
    durationMs: num,
    fps: num,
    shots: {
      type: "array",
      items: { type: "object", required: ["index", "startMs", "moveMs", "holdMs"], properties: { index: { type: "integer" }, startMs: num, moveMs: num, holdMs: num, title: str, caption: str } }
    },
    camera: {
      type: "array",
      description: "The view at each frame: hold each to the next.",
      items: {
        type: "object",
        required: ["ms", "view"],
        properties: {
          ms: num,
          view: { type: "object", required: ["zoom", "scrollX", "scrollY"], properties: { zoom: num, scrollX: num, scrollY: num, tilt: num, turn: num, roll: num, perspective: num, blur: num, blurAngle: num } }
        }
      }
    },
    elements: {
      type: "array",
      items: {
        type: "object",
        required: ["id", "keys"],
        properties: {
          id: str,
          keys: {
            type: "array",
            items: { type: "object", required: ["ms", "element"], properties: { ms: num, element: { type: ["object", "null"], required: ["id", "type", "x", "y", "width", "height"] } } }
          }
        }
      }
    },
    layers: {
      type: "array",
      description: "Bottom of the stack first.",
      items: {
        type: "object",
        required: ["key", "shot", "role", "startMs", "endMs", "opacity", "fade", "place", "draw"],
        properties: {
          key: str,
          shot: { type: "integer" },
          role: { enum: ["background", "subject", "overlay"] },
          startMs: num,
          endMs: num,
          opacity: num,
          fade: num,
          place: {
            oneOf: [
              { type: "object", required: ["screen"], properties: { screen: { const: true } } },
              { type: "object", required: ["rect"], properties: { rect } },
              { type: "object", required: ["ids", "padding"], properties: { ids: { type: "array", items: str }, padding: num } }
            ]
          },
          draw: {
            oneOf: [
              shader,
              { type: "object", required: ["kind", "effect", "motion", "holdMs"], properties: { kind: { const: "vector" }, effect: str, motion: { type: "object", required: ["svg"] }, holdMs: num } },
              { type: "object", required: ["kind"], properties: { kind: { const: "picture" } } }
            ]
          },
          subject,
          timing: {
            type: "object",
            description: "A timing effect retiming the subject's video: draw the footage frames its sample names for each moment, blended, looping over its length.",
            required: ["effect", "values"],
            properties: { effect: str, values: controlValues }
          },
          tracks: { type: "array", items: { type: "object", required: ["ms", "values"], properties: { ms: num, values: { type: "object", additionalProperties: num } } } }
        }
      }
    },
    transitions: {
      type: "array",
      items: {
        type: "object",
        required: ["shot", "startMs", "ms", "draw", "controls"],
        properties: {
          shot: { type: "integer" },
          startMs: num,
          ms: num,
          draw: shader,
          controls: { type: "object", required: ["from", "to", "progress", "animate"], properties: { from: str, to: str, progress: str, animate: str } }
        }
      }
    },
    notes: { type: "array", items: str }
  }
};

// src/agent/batch.ts
function getByPath(obj, path) {
  if (!obj || typeof obj !== "object") return void 0;
  const parts = path.replace(/\[(\w+)\]/g, ".$1").split(".");
  let curr = obj;
  for (const part of parts) {
    if (curr === void 0 || curr === null) return void 0;
    curr = curr[part];
  }
  return curr;
}
var REFERENCE = /\$(\d+)\.([A-Za-z_][\w.[\]]*)/g;
function resolve(stepResults, stepStr, path, text) {
  const stepIdx = parseInt(stepStr, 10);
  const prevResult = stepResults.get(stepIdx);
  if (!prevResult) {
    throw new Error(`"${text}" refers to step ${stepIdx}, which has not run before this step.`);
  }
  const resolved = getByPath(prevResult, path);
  if (resolved === void 0) {
    throw new Error(`"${text}" does not resolve: step ${stepIdx}'s result has nothing at "${path}".`);
  }
  return resolved;
}
function substituteVariables(value, stepResults) {
  if (typeof value === "string") {
    const match = /^\$(\d+)\.([A-Za-z_][\w.[\]]*)$/.exec(value);
    if (match) return resolve(stepResults, match[1], match[2], value);
    return value.replace(
      REFERENCE,
      (fullMatch, stepStr, path) => String(resolve(stepResults, stepStr, path, fullMatch))
    );
  }
  if (Array.isArray(value)) {
    return value.map((item) => substituteVariables(item, stepResults));
  }
  if (value !== null && typeof value === "object") {
    const copy = {};
    for (const [k, v] of Object.entries(value)) {
      copy[k] = substituteVariables(v, stepResults);
    }
    return copy;
  }
  return value;
}
async function applySceneBatch(scene, commands, options = {}) {
  let currentScene = scene;
  const stepResults = /* @__PURE__ */ new Map();
  const executedSteps = [];
  for (let i = 0; i < commands.length; i++) {
    const stepNumber = i + 1;
    const cmd = commands[i];
    if (cmd.tool === "batch_scene") {
      return {
        ok: false,
        scene,
        // Rollback
        steps: executedSteps,
        error: `Step ${stepNumber} is a batch_scene; batches cannot be nested, so list its steps here instead.`,
        failedStep: stepNumber
      };
    }
    let resolvedParams;
    try {
      resolvedParams = substituteVariables(cmd.params || {}, stepResults);
    } catch (err) {
      return {
        ok: false,
        scene,
        // Rollback
        steps: executedSteps,
        error: `Step ${stepNumber} (${cmd.tool}) failed: ${err.message}`,
        failedStep: stepNumber
      };
    }
    const stepResult = await applySceneTool(currentScene, cmd.tool, resolvedParams, options);
    stepResults.set(stepNumber, stepResult);
    executedSteps.push({
      step: stepNumber,
      tool: cmd.tool,
      result: stepResult
    });
    if (!stepResult.ok) {
      return {
        ok: false,
        scene,
        // Rollback to initial
        steps: executedSteps,
        error: `Step ${stepNumber} (${cmd.tool}) failed: ${stepResult.error}`,
        failedStep: stepNumber
      };
    }
    currentScene = stepResult.scene;
  }
  return {
    ok: true,
    scene: currentScene,
    steps: executedSteps
  };
}

// src/agent/schema.ts
function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}
function described(type) {
  if (type === "integer") return "a whole number";
  if (type === "null") return "null";
  return `${/^[aeiou]/.test(type) ? "an" : "a"} ${type}`;
}
function fits(value, type) {
  const actual = typeOf(value);
  return actual === type || type === "number" && actual === "integer";
}
function checkSchema(schema, value, at = "arguments") {
  const problems = [];
  if (schema.type !== void 0) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => fits(value, t))) {
      const actual = typeOf(value) === "integer" ? "number" : typeOf(value);
      problems.push(`${at} must be ${types.map(described).join(" or ")}, not ${described(actual)}.`);
      return problems;
    }
  }
  if (schema.enum && !schema.enum.includes(value)) {
    problems.push(`${at} must be one of ${schema.enum.map((v) => JSON.stringify(v)).join(", ")}.`);
  }
  if (typeof value === "number" && typeof schema.minimum === "number" && value < schema.minimum) {
    problems.push(`${at} must be at least ${schema.minimum}.`);
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, i) => problems.push(...checkSchema(schema.items, item, `${at}[${i}]`)));
  }
  if (typeOf(value) === "object") {
    const obj = value;
    const props = schema.properties ?? {};
    for (const name of schema.required ?? []) {
      if (obj[name] === void 0) problems.push(`${at}.${name} is required.`);
    }
    for (const [name, v] of Object.entries(obj)) {
      if (props[name]) problems.push(...checkSchema(props[name], v, `${at}.${name}`));
      else if (schema.additionalProperties === false) {
        const known = Object.keys(props);
        problems.push(`${at}.${name} is not a parameter${known.length ? `; expected ${known.map((k) => `"${k}"`).join(", ")}` : ""}.`);
      }
    }
  }
  return problems;
}

// src/agent/tools.ts
var SHOT_GUIDE = `A shot's "layers" are catalog effects ({"effect": id, "preset"?, "values"?}), custom shaders ({"source": GLSL with void mainImage}) or bare pictures, each with an optional "subject" ({"image": url}, {"video": url}, {"svg": markup}, {"text": words}, {"slot": name} that the host fills when it plays or records, or {"asset": "provider:id"} for artwork from the host's asset library, when it has one), "items" for a montage effect in place of a subject (a list of {"image": url} or {"svg": markup}, each with an optional "device" and "label"; set_layer_items sets it), a "timing" that retimes a video subject ("retime-speed", or {"effect": "long-exposure", "preset"?, "values"?}; retime_layer sets it), a "role" ("background", "subject" or "overlay"), a place on the board ("rect" {x, y, width, height} or "ids" of elements; without either it fills the screen), "from"/"until" (ms after the shot starts, or {"shots": n}; by default it lasts until the next shot), "opacity" and "fade" (ms). find_layer_effects finds effects and what they take. A shot's "transition" is a catalog transition from the last shot ({"effect": "transition-wipe", "ms"?, "preset"?, "values"?}); without a camera "in" the camera cuts and the transition does the move. A run command {"type": "replicate", "element": {...}, "pattern": "grid"|"line"|"circle"|"spiral", "count"} draws copies <id>_0\u2026, and a behavior {"type": "path", "target": id, "waypoints": [{"point": [x, y]}, ...], "orient"?} moves an element along a curve while the shot holds.`;
var FLAIR_AGENT_TOOLS = [
  {
    name: "get_scene",
    description: 'Returns the current scene JSON, or with view "outline" a concise structural outline instead, and any static validation issues. Start here.',
    input_schema: {
      type: "object",
      properties: {
        view: {
          type: "string",
          enum: ["full", "outline"],
          description: 'When "outline", returns scene hierarchy, timing, and framing without dense commands or raw media sources.'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: "write_scene",
    description: "Overwrites the entire scene with a new specification and validates it. Prefer update_shot, insert_shots and delete_shots for smaller changes, and use_template to start from a ready-made scene (find_templates lists them).",
    input_schema: {
      type: "object",
      properties: {
        scene: {
          type: "object",
          description: "Full Scene object with name, stage and shots. " + SHOT_GUIDE + ' A shot camera frames a box {x, y, width, height} or elements {frame: [ids]}, and may add tilt, turn, roll (degrees, tilt/turn up to 75) and perspective (default 1.2); angles persist until changed. Its "in" is the camera move into the shot ("camera-glide" by default; "camera-whip-pan", "camera-punch-zoom", "camera-cut") and its "during" a move while the shot holds ("camera-ken-burns", "camera-crash-zoom", "camera-handheld"): an id, or {move, ms?, preset?, values?} like {"move": "camera-whip-pan", "values": {"motionBlur": 3}}. find_camera_moves lists the moves with their controls.'
        }
      },
      required: ["scene"],
      additionalProperties: false
    }
  },
  {
    name: "update_shot",
    description: "Updates fields of a specific shot (1-based index) without rewriting the whole scene.",
    input_schema: {
      type: "object",
      properties: {
        shot: { type: "integer", minimum: 1, description: "1-based index of the shot to update." },
        set: {
          type: "object",
          description: "Fields to set or replace on this shot: caption, title, camera, hold (ms), run, layers, transition, behaviors. " + SHOT_GUIDE
        },
        remove: {
          type: "array",
          items: { type: "string" },
          description: "Field names to delete from this shot."
        }
      },
      required: ["shot"],
      additionalProperties: false
    }
  },
  {
    name: "insert_shots",
    description: "Inserts one or more shots at a given position.",
    input_schema: {
      type: "object",
      properties: {
        after: {
          type: "integer",
          minimum: 0,
          description: "0 to insert at the beginning, or 1-based index of shot to insert after."
        },
        shots: {
          type: "array",
          items: { type: "object" },
          description: "Shot objects to insert (fields as for update_shot)."
        }
      },
      required: ["after", "shots"],
      additionalProperties: false
    }
  },
  {
    name: "delete_shots",
    description: "Deletes one or more shots by 1-based index.",
    input_schema: {
      type: "object",
      properties: {
        shots: {
          type: "array",
          items: { type: "integer", minimum: 1 },
          description: "1-based shot numbers to delete."
        }
      },
      required: ["shots"],
      additionalProperties: false
    }
  },
  {
    name: "find_layer_effects",
    description: `Searches the catalog for effects a shot can use as layers (shader and vector effects), as a layer's "timing" (timing effects, which retime a video subject: speed changes, ramps, reverses, freezes, long exposures) or as its transition, with where each goes ("goesIn"), what it takes as a subject, its controls (name, type, range, default) and presets. Results are limited; "total" says how many match, and "offset" pages through them.`,
    input_schema: {
      type: "object",
      properties: {
        text: { type: "string", description: "Words to look for in the id, name, description, category and tags (all must match)." },
        accepts: { type: "array", items: { type: "string", enum: ["image", "video", "svg", "text", "items"] }, description: 'Only effects that take all of these as a subject ("items": montages, which take a list of media; set_layer_items gives them one).' },
        kind: { type: "string", enum: ["shader", "vector", "timing"], description: `Only shaders (WebGL), only vector (animated SVG) effects, or only timing effects (for a layer's "timing").` },
        transition: { type: "boolean", description: `true: only transitions (for a shot's "transition"); false: only effects for "layers".` },
        transparent: { type: "boolean", description: "true: only shaders that draw over what is under them (overlays)." },
        limit: { type: "integer", minimum: 1, description: "How many to return (default 10, at most 50)." },
        offset: { type: "integer", minimum: 0, description: "How many matches to skip, to page through them (default 0)." }
      },
      additionalProperties: false
    }
  },
  {
    name: "retime_layer",
    description: `Retimes a layer's video with a timing effect, setting the layer's "timing" (or removing it with null): slow motion, a speed ramp, a reverse, a boomerang, a freeze frame, a stutter, step frames, frame echoes or a long exposure. The layer needs a {"video": url} subject (or a {"slot": name} the host fills with a video); any "effect" on the layer is applied to the retimed video. find_layer_effects with {"kind": "timing"} lists the timing effects with their controls and presets. A bad effect, preset or value is refused and the scene is left as it was.`,
    input_schema: {
      type: "object",
      properties: {
        shot: { type: "integer", minimum: 1, description: "1-based index of the layer's shot." },
        layer: { type: ["integer", "string"], description: `The layer: its 1-based place in the shot's "layers", or its id (get_scene with view "outline" lists them).` },
        timing: {
          type: ["string", "object", "null"],
          description: `A timing effect's id ("retime-speed"), or {"effect": id, "preset"?: name, "values"?: {control: value}} like {"effect": "long-exposure", "values": {"exposure": 2}}; null removes the layer's timing.`
        }
      },
      required: ["shot", "layer", "timing"],
      additionalProperties: false
    }
  },
  {
    name: "set_layer_items",
    description: `Gives a montage layer (an effect find_layer_effects lists with "items", like "device-showcase", "bento-montage" or "logo-wall") its list of media, setting the layer's "items" (or removing them with null). Each item is {"image": url} (a URL or data: URL) or {"svg": markup}, with an optional "device" (phone, tablet, laptop, desktop, watch, browser) and "label". A shader montage shows its first few items (as many as it has slots; "shown" says how many); a vector montage draws every item, but takes only SVG markup and data:image/ URLs. A list out of the effect's range, a bad item or device, or a layer that is not a montage is refused and the scene is left as it was.`,
    input_schema: {
      type: "object",
      properties: {
        shot: { type: "integer", minimum: 1, description: "1-based index of the layer's shot." },
        layer: { type: ["integer", "string"], description: `The layer: its 1-based place in the shot's "layers", or its id (get_scene with view "outline" lists them).` },
        items: {
          type: ["array", "null"],
          items: {
            type: "object",
            properties: {
              image: { type: "string", description: "A picture: a URL or data: URL." },
              svg: { type: "string", description: "SVG markup, instead of image." },
              device: { type: "string", enum: ["phone", "tablet", "laptop", "desktop", "watch", "browser"] },
              label: { type: "string" }
            },
            additionalProperties: false
          },
          description: "The media in order; null removes the layer's items."
        }
      },
      required: ["shot", "layer", "items"],
      additionalProperties: false
    }
  },
  {
    name: "find_camera_moves",
    description: 'Lists the camera moves a shot can use: "transition" moves for its camera "in" (how the camera gets into the shot) and "hold" moves for its camera "during" (how it moves while the shot holds), each with its controls, defaults and presets.',
    input_schema: {
      type: "object",
      properties: {
        role: { type: "string", enum: ["transition", "hold"], description: 'Only moves for camera "in" (transition) or camera "during" (hold).' },
        text: { type: "string", description: "Words to look for in the id, name, description and tags (all must match)." }
      },
      additionalProperties: false
    }
  },
  {
    name: "find_templates",
    description: 'Lists sequence templates: finished scenes (a product reveal, a before and after, a stat countdown, a title card into a feature tour\u2026) with slots to fill (pictures, words, colours, numbers). Start a new scene from one with use_template. Results are limited; "total" says how many match, and "offset" pages through them.',
    input_schema: {
      type: "object",
      properties: {
        text: { type: "string", description: "Words to look for in the id, name, description and tags (all must match)." },
        limit: { type: "integer", minimum: 1, description: "How many to return (default 10, at most 20)." },
        offset: { type: "integer", minimum: 0, description: "How many matches to skip, to page through them (default 0)." }
      },
      additionalProperties: false
    }
  },
  {
    name: "describe_template",
    description: `Describes one template: each slot's name, type ("image", "video", "svg", "text", "color" or "number"), label, default and range or length, and an outline of its shots. Read it before use_template.`,
    input_schema: {
      type: "object",
      properties: { template: { type: "string", description: "The template's id, from find_templates." } },
      required: ["template"],
      additionalProperties: false
    }
  },
  {
    name: "use_template",
    description: `Replaces the scene with a template filled with values, and validates it. Slots left out take their defaults (subject slots show a placeholder picture). Values: words for text, "#RRGGBB" for a colour, a number within the slot's range, and for an image, video or svg slot a URL, a data: URL or <svg> markup, or {"slot": name} to leave it for the host to fill at play time. A value that does not fit is refused and the scene is left as it was. Edit the result with update_shot and the other tools.`,
    input_schema: {
      type: "object",
      properties: {
        template: { type: "string", description: "The template's id, from find_templates." },
        values: { type: "object", description: 'Values by slot name, as describe_template lists them: {"headline": "Meet Nova", "accent": "#FF5A36", "product": "https://\u2026/product.png"}.' },
        name: { type: "string", description: "The new scene's name, lowercase words and dashes (default the template's id)." }
      },
      required: ["template"],
      additionalProperties: false
    }
  },
  {
    name: "preview_scene",
    description: "Simulates the scene fast and off-screen, returning its total length, layout and timing warnings, and notes. Run it after a round of edits.",
    input_schema: {
      type: "object",
      properties: {},
      additionalProperties: false
    }
  },
  {
    name: "export_scene",
    description: 'Exports the scene for another tool and returns a summary: its notes (what the format leaves out) and, for "text-template", the editable text fields. The host keeps the file. Formats: "text-template" (an animated Lottie title template for video editors: editable text layers for titles, captions, element text and text effects, with fonts, boxes, Lottie slots and word timings), "lottie" (Lottie JSON), "motn" (Apple Motion), "fcp7" (Final Cut Pro 7 XML), "edl" (CMX 3600). The scene is not changed.',
    input_schema: {
      type: "object",
      properties: {
        format: { type: "string", enum: ["text-template", "lottie", "motn", "fcp7", "edl"], description: "The format to export to." },
        frameRate: { type: "number", minimum: 1, maximum: 240, description: "Frames per second (default 30)." },
        reel: { type: "string", description: 'For "edl": the reel name, up to 8 characters (default "AX").' }
      },
      required: ["format"],
      additionalProperties: false
    }
  },
  {
    name: "set_rig_widget",
    description: "Adjusts a high-level creative rig widget (slider, popup, or toggle) and propagates parameters to shaders and elements.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Rig widget identifier/name." },
        value: {
          type: ["number", "string", "boolean"],
          description: "New value (number for slider, string for popup, boolean for toggle)."
        }
      },
      required: ["name", "value"],
      additionalProperties: false
    }
  },
  {
    name: "batch_scene",
    description: `Runs several of these tools in order as one all-or-nothing change: if a step fails, none of the steps apply. A string param "$N.path" is replaced by that path in step N's result (1-based; e.g. "$1.output.outline.shots[0].hold" or "$2.scene.shots[1].title"), and "$N.path" inside a longer string is filled in; a reference that does not resolve fails its step.`,
    input_schema: {
      type: "object",
      properties: {
        steps: {
          type: "array",
          items: {
            type: "object",
            properties: {
              tool: { type: "string", description: "A tool name (not batch_scene)." },
              params: { type: "object", description: "That tool's arguments." }
            },
            required: ["tool"],
            additionalProperties: false
          },
          description: "The tool calls to run, in order."
        }
      },
      required: ["steps"],
      additionalProperties: false
    }
  }
];
var TOOL_NAMES = FLAIR_AGENT_TOOLS.map((t) => t.name);
function fail(error, failedStep) {
  return { ok: false, error, ...failedStep !== void 0 && { failedStep }, output: { ok: false, error } };
}
async function sceneIssues(scene) {
  const issues = validateScene(scene);
  for (const issue of await checkSceneLayers(scene)) if (!issues.some((i) => i.shot === issue.shot && i.message === issue.message)) issues.push(issue);
  return issues;
}
async function edited(scene, summary) {
  const issues = await sceneIssues(scene);
  return { ok: true, scene, issues, output: { ok: true, summary, shotCount: scene.shots.length, issues } };
}
var shotsWord = (n) => `${n} shot${n === 1 ? "" : "s"}`;
function outlineScene(scene) {
  return {
    name: scene.name,
    title: scene.title,
    description: scene.description,
    stage: scene.stage,
    target: scene.target,
    slots: [...new Set(scene.shots.flatMap((s) => (Array.isArray(s.layers) ? s.layers : []).map((l) => isSlot(l?.subject) ? l.subject.slot : void 0).filter((x) => !!x)))],
    shots: scene.shots.map((s, i) => ({
      shot: i + 1,
      caption: s.caption,
      title: s.title,
      hold: s.hold,
      camera: s.camera,
      commandCount: Array.isArray(s.run) ? s.run.length : 0,
      ...Array.isArray(s.layers) && s.layers.length ? {
        layers: s.layers.map((l, j) => ({
          layer: layerKey(l ?? {}, i, j),
          draws: layerWhat(l ?? {}),
          role: layerRole(l ?? {}),
          ...isSlot(l?.subject) ? { slot: l.subject.slot } : {},
          ...isAsset(l?.subject) ? { asset: l.subject.asset } : {},
          ...Array.isArray(l?.items) ? { items: l.items.length } : {},
          ...l?.timing !== void 0 ? { timing: layerTiming(l)?.effect ?? String(l.timing) } : {},
          ...l?.from !== void 0 ? { from: l.from } : {},
          ...l?.until !== void 0 ? { until: l.until } : {}
        }))
      } : {},
      ...s.transition && typeof s.transition.effect === "string" ? { transition: s.transition.effect } : {}
    }))
  };
}
async function catalogTemplates() {
  return (await import("./templates-DNCEAI3L.js")).SCENE_TEMPLATES;
}
async function findTemplate(id) {
  const templates = await catalogTemplates();
  return templates.find((t) => t.id === id) ?? `There is no template "${id}"; the templates are ${templates.map((t) => t.id).join(", ")} (find_templates describes them).`;
}
async function applySceneTool(scene, toolName, input = {}, options = {}) {
  const result = await runSceneTool(scene, toolName, input, options);
  if (!result.ok) return result;
  const assets = sceneAssets(result.scene);
  if (!assets.size) return result;
  const before = sceneAssets(scene);
  const added = [...assets.keys()].filter((ref) => !before.has(ref));
  if (added.length && !options.resolveAsset)
    return fail(`This host has no asset library, so a layer cannot show ${added.map((r) => `{ "asset": "${r}" }`).join(", ")}; use an { "image" }, { "svg" } or { "slot" } subject instead. Nothing was changed.`);
  const { issues } = await resolveSceneAssets(result.scene, options.resolveAsset);
  const fresh = issues.filter((i) => !result.issues.some((r) => r.shot === i.shot && r.message === i.message));
  if (!fresh.length) return result;
  const all = [...result.issues, ...fresh];
  return { ...result, issues: all, output: { ...result.output, ..."issues" in result.output ? { issues: all } : {} } };
}
function findLayer(scene, shot, which, none) {
  const idx = shot - 1;
  const count = scene.shots.length;
  if (idx >= count) return { error: `There is no shot ${shot}; the scene has ${shotsWord(count)} (1 to ${count}).` };
  const layers = Array.isArray(scene.shots[idx].layers) ? scene.shots[idx].layers : [];
  const keys = layers.map((l, j) => layerKey(l ?? {}, idx, j));
  if (!layers.length) return { error: `Shot ${shot} has no layers to ${none}.` };
  const at = typeof which === "number" ? which - 1 : keys.indexOf(which);
  if (at < 0 || at >= layers.length)
    return {
      error: typeof which === "number" ? `There is no layer ${which} in shot ${shot}; it has ${layers.length} (1 to ${layers.length}): ${keys.map((k) => `"${k}"`).join(", ")}.` : `Shot ${shot} has no layer "${which}"; its layers are ${keys.map((k) => `"${k}"`).join(", ")} (or 1 to ${layers.length} by place).`
    };
  return { idx, layers, at, key: keys[at] };
}
async function runSceneTool(scene, toolName, input, options) {
  const definition = FLAIR_AGENT_TOOLS.find((t) => t.name === toolName);
  if (!definition) {
    return fail(`There is no tool "${toolName}"; the tools are ${TOOL_NAMES.join(", ")}.`);
  }
  const problems = checkSchema(definition.input_schema, input ?? {});
  if (problems.length) return fail(`Invalid arguments for ${toolName}: ${problems.join(" ")}`);
  const shotCount = scene.shots.length;
  const shotRange = `the scene has ${shotsWord(shotCount)} (1 to ${shotCount})`;
  switch (toolName) {
    case "get_scene": {
      const issues = await sceneIssues(scene);
      if (input.view === "outline") {
        const outline = outlineScene(scene);
        return { ok: true, scene, outline, issues, output: { ok: true, outline, issues } };
      }
      return { ok: true, scene, issues, output: { ok: true, scene, issues } };
    }
    case "write_scene": {
      const next = input.scene;
      if (!Array.isArray(next.shots) || next.shots.some((s) => !s || typeof s !== "object" || Array.isArray(s))) {
        return fail("The scene needs a shots array of shot objects; nothing was written.");
      }
      if (next.shots.length === 0) return fail("The scene needs at least one shot; nothing was written.");
      return edited(next, `Wrote the scene "${next.name}" with ${shotsWord(next.shots.length)}.`);
    }
    case "update_shot": {
      const idx = input.shot - 1;
      if (idx >= shotCount) return fail(`There is no shot ${input.shot}; ${shotRange}.`);
      if (input.set === void 0 && input.remove === void 0) {
        return fail('Give fields to change in "set", field names to delete in "remove", or both.');
      }
      const updated = { ...scene.shots[idx], ...input.set || {} };
      for (const k of input.remove ?? []) delete updated[k];
      const shots = [...scene.shots];
      shots[idx] = updated;
      const changed = [...Object.keys(input.set ?? {}), ...(input.remove ?? []).map((k) => `-${k}`)];
      return edited({ ...scene, shots }, `Updated shot ${input.shot} (${changed.join(", ")}).`);
    }
    case "insert_shots": {
      const after = input.after;
      if (after > shotCount) return fail(`Cannot insert after shot ${after}; ${shotRange}, so "after" is 0 to ${shotCount}.`);
      if (input.shots.length === 0) return fail("Give at least one shot to insert.");
      const shots = [...scene.shots.slice(0, after), ...input.shots, ...scene.shots.slice(after)];
      const first = after + 1;
      const last = after + input.shots.length;
      return edited(
        { ...scene, shots },
        `Inserted ${shotsWord(input.shots.length)} as ${first === last ? `shot ${first}` : `shots ${first}-${last}`}; later shots moved down.`
      );
    }
    case "delete_shots": {
      const numbers = input.shots;
      if (numbers.length === 0) return fail("Give the shot numbers to delete.");
      const missing = numbers.filter((n) => n > shotCount);
      if (missing.length) return fail(`There is no shot ${missing.join(", ")}; ${shotRange}. Nothing was deleted.`);
      const toDelete = new Set(numbers.map((n) => n - 1));
      const shots = scene.shots.filter((_, i) => !toDelete.has(i));
      if (shots.length === 0) return fail("Cannot delete every shot; a scene needs at least one. Nothing was deleted.");
      return edited({ ...scene, shots }, `Deleted ${shotsWord(toDelete.size)}; the scene has ${shotsWord(shots.length)} now.`);
    }
    case "find_layer_effects": {
      const { EFFECT_META } = await import("@pixerate/flair/catalog/lazy");
      const words = String(input.text ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const accepts = input.accepts ?? [];
      const limit = Math.min(50, input.limit ?? 10);
      const offset = input.offset ?? 0;
      const matches = EFFECT_META.filter((m) => m.kind !== "camera" && m.kind !== "text-treatment").filter((m) => !input.kind || m.kind === input.kind).filter((m) => input.transition === void 0 || (input.transition ? m.video === "transition" : m.video !== "transition" && m.kind !== "timing")).filter((m) => input.transparent === void 0 || !!m.transparent === input.transparent).filter((m) => accepts.every((a) => m.inputs.accepts.includes(a) || a === "text" && m.inputs.accepts.includes("mask"))).filter((m) => words.every((w) => [m.id, m.name, m.description, m.category, ...m.tags].join(" ").toLowerCase().includes(w)));
      const player = ["uFrom", "uTo", "uProgress", "uAnimate"];
      const effects = matches.slice(offset, offset + limit).map((m) => {
        const transition = m.video === "transition";
        return {
          id: m.id,
          name: m.name,
          kind: m.kind,
          goesIn: transition ? "transition" : m.kind === "timing" ? "timing" : "layers",
          description: m.description,
          accepts: m.inputs.accepts.filter((a) => ["image", "video", "svg", "text", "mask", "items"].includes(a)),
          ...m.inputs.items && { items: { min: m.inputs.items.min, max: m.inputs.items.max, ...m.inputs.items.cycle === "repeat" ? { drawsAll: true } : { shows: m.inputs.items.cycle === "carousel" ? 1 : m.inputs.items.slots.length } } },
          ...m.transparent ? { transparent: true } : {},
          controls: m.controls.filter((c) => !(transition && player.includes(c.name)) && !m.inputs.images.some((x) => x.name === c.name) && c.name !== m.inputs.items?.list).map((c) => ({ name: c.name, type: c.type, ...c.type === "float" || c.type === "int" ? { min: c.min, max: c.max } : {}, default: c.default })),
          presets: m.presets
        };
      });
      const output = { ok: true, total: matches.length, effects };
      if (matches.length > offset + effects.length) output.more = `${matches.length - offset - effects.length} more match; ask again with offset ${offset + effects.length}, or narrow with text, accepts or kind.`;
      if (!matches.length) output.note = `No layer effect matches${words.length ? ` "${words.join(" ")}"` : ""}${accepts.length ? ` taking ${accepts.join(" and ")}` : ""}; try fewer words, or leave out a filter.`;
      return { ok: true, scene, issues: [], output };
    }
    case "set_layer_items": {
      const found = findLayer(scene, input.shot, input.layer, 'give media to; add a montage with update_shot, like { "set": { "layers": [{ "effect": "bento-montage", "items": [{ "image": url }, \u2026] }] } }');
      if ("error" in found) return fail(found.error);
      const { idx, layers, at, key } = found;
      const { items: _old, ...rest } = layers[at];
      let layer = rest;
      let shown = 0;
      if (input.items === null) {
        if (layers[at].items === void 0) return fail(`Layer "${key}" in shot ${input.shot} has no items to remove; nothing was changed.`);
      } else {
        const id = rest.effect;
        const { getEffectMeta } = await import("@pixerate/flair/catalog/lazy");
        const spec = typeof id === "string" ? getEffectMeta(id)?.inputs.items : void 0;
        if (!spec) {
          const { EFFECT_META } = await import("@pixerate/flair/catalog/lazy");
          const montages = EFFECT_META.filter((m) => m.inputs.items).map((m) => m.id);
          return fail(`Layer "${key}" in shot ${input.shot} ${typeof id === "string" ? `is "${id}", which is not a montage` : "has no catalog effect"}, so it takes no items; montages are ${montages.join(", ")}. Set its "effect" to one with update_shot first. Nothing was changed.`);
        }
        const filled = montageValues(id, spec, input.items);
        if (!filled.ok) return fail(`${filled.issues.join(" ")} Nothing was changed.`);
        shown = filled.shown;
        const { subject: _subject, ...noSubject } = rest;
        layer = { ...noSubject, items: input.items };
      }
      const shots = [...scene.shots];
      shots[idx] = { ...scene.shots[idx], layers: layers.map((l, j) => j === at ? layer : l) };
      const result = await edited({ ...scene, shots }, "");
      if (!result.ok) return result;
      if (input.items === null) return { ...result, output: { ...result.output, summary: `Removed the items from layer "${key}" in shot ${input.shot}; it shows its sample pictures.` } };
      const count = input.items.length;
      return {
        ...result,
        output: {
          ...result.output,
          summary: `Layer "${key}" in shot ${input.shot} now has ${count} item${count === 1 ? "" : "s"} and shows ${shown === count ? "them all" : `the first ${shown}`}${shown < count ? "; a scene does not rotate the rest in, so give later shots their own layers for them" : ""}.`,
          shown,
          of: count
        }
      };
    }
    case "retime_layer": {
      const found = findLayer(scene, input.shot, input.layer, 'retime; add one with update_shot, like { "set": { "layers": [{ "subject": { "video": url }, "timing": "retime-speed" }] } }');
      if ("error" in found) return fail(found.error);
      const { idx, layers, at, key } = found;
      const { timing: _old, ...rest } = layers[at];
      let layer = rest;
      if (input.timing === null) {
        if (layers[at].timing === void 0) return fail(`Layer "${key}" in shot ${input.shot} has no timing to remove; nothing was changed.`);
      } else {
        layer = { ...rest, timing: input.timing };
        const problems2 = timingIssues(layer, `Layer "${key}"`);
        if (problems2.length) return fail(`${problems2.join(" ")} Nothing was changed.`);
      }
      const shots = [...scene.shots];
      shots[idx] = { ...scene.shots[idx], layers: layers.map((l, j) => j === at ? layer : l) };
      const result = await edited({ ...scene, shots }, "");
      if (!result.ok) return result;
      const spec = layerTiming(layer);
      if (!spec) return { ...result, output: { ...result.output, summary: `Removed the timing from layer "${key}" in shot ${input.shot}; its video plays as it is.` } };
      const effect = getTimingEffect(spec.effect);
      const { values } = timingValues(effect, { ...spec.preset !== void 0 ? { preset: spec.preset } : {}, ...spec.values ? { values: spec.values } : {} });
      return {
        ...result,
        output: {
          ...result.output,
          summary: `Layer "${key}" in shot ${input.shot} now plays its video through "${effect.id}" (${effect.name}), looping the retimed clip while the layer shows. How long the retimed clip runs depends on the video, which is only known when it plays or records.`,
          timing: { effect: effect.id, values }
        }
      };
    }
    case "find_camera_moves": {
      const words = String(input.text ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const moves = cameraEffects.filter((m) => !input.role || m.motion.role === input.role).filter((m) => words.every((w) => [m.id, m.name, m.description, ...m.tags].join(" ").toLowerCase().includes(w))).map((m) => ({
        id: m.id,
        name: m.name,
        role: m.motion.role,
        field: m.motion.role === "transition" ? "in" : "during",
        ...m.motion.role === "transition" && { ms: m.motion.duration },
        description: m.description,
        controls: cameraMoveControls(m).map((c) => ({ name: c.name, type: c.type, label: c.label, min: c.min, max: c.max, default: c.default })),
        presets: (m.presets ?? []).map((p) => p.name)
      }));
      const note = moves.length ? void 0 : `No camera move matches; there are ${cameraEffects.length}: ${cameraEffects.map((m) => m.id).join(", ")}.`;
      return { ok: true, scene, issues: [], output: { ok: true, total: moves.length, moves, ...note && { note } } };
    }
    case "find_templates": {
      const words = String(input.text ?? "").toLowerCase().split(/\s+/).filter(Boolean);
      const limit = Math.min(20, input.limit ?? 10);
      const offset = input.offset ?? 0;
      const all = await catalogTemplates();
      const matches = all.filter((t) => words.every((w) => [t.id, t.name, t.description, ...t.tags ?? []].join(" ").toLowerCase().includes(w)));
      const templates = matches.slice(offset, offset + limit).map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        tags: t.tags ?? [],
        shots: t.scene.shots.length,
        slots: t.slots.map((s) => `${s.name} (${s.type})`)
      }));
      const output = { ok: true, total: matches.length, templates };
      if (matches.length > offset + templates.length) output.more = `${matches.length - offset - templates.length} more match; ask again with offset ${offset + templates.length}, or narrow with text.`;
      if (!matches.length) output.note = `No template matches "${words.join(" ")}"; there are ${all.length}: ${all.map((t) => t.id).join(", ")}.`;
      return { ok: true, scene, issues: [], output };
    }
    case "describe_template": {
      const template = await findTemplate(input.template);
      if (typeof template === "string") return fail(template);
      const outline = outlineScene(template.scene).shots.map(({ shot, title, caption, layers, transition }) => ({
        shot,
        ...title !== void 0 && { title },
        ...caption !== void 0 && { caption },
        ...layers && { layers: layers.map((l) => `${l.draws}${l.slot ? ` showing slot ${l.slot}` : ""}`) },
        ...transition && { transition }
      }));
      return {
        ok: true,
        scene,
        issues: [],
        output: { ok: true, id: template.id, name: template.name, description: template.description, slots: describeTemplateSlots(template), summary: template.slots.map(templateSlotSummary), shots: outline }
      };
    }
    case "use_template": {
      const template = await findTemplate(input.template);
      if (typeof template === "string") return fail(template);
      const result = instantiateTemplate(template, input.values ?? {}, input.name !== void 0 ? { name: input.name } : {});
      if (!result.ok) return fail(`${result.errors.join(" ")} Nothing was changed.`);
      const issues = await sceneIssues(result.scene);
      const given = Object.keys(input.values ?? {});
      const defaults = template.slots.map((s) => s.name).filter((n) => !given.includes(n));
      const summary = `Started the scene "${result.scene.name}" from the template "${template.id}" with ${shotsWord(result.scene.shots.length)}${given.length ? `, filling ${given.join(", ")}` : ""}${defaults.length ? `; ${defaults.join(", ")} took their defaults` : ""}.`;
      return {
        ok: true,
        scene: result.scene,
        issues,
        output: {
          ok: true,
          summary,
          shotCount: result.scene.shots.length,
          ...result.openSlots.length && { openSlots: result.openSlots, note: `The host fills ${result.openSlots.map((s) => `"${s}"`).join(", ")} at play time.` },
          issues
        }
      };
    }
    case "preview_scene": {
      const { review } = await simulateScene(scene);
      const issues = await sceneIssues(scene);
      const { markdown: _markdown, ...summary } = review;
      return { ok: true, scene, issues, review, output: { ok: true, issues, review: summary } };
    }
    case "export_scene": {
      if (input.reel !== void 0 && input.format !== "edl") return fail(`"reel" is only for the "edl" format, not "${input.format}"; leave it out.`);
      let result;
      try {
        result = await exportScene(scene, input.format, { ...input.frameRate !== void 0 ? { frameRate: input.frameRate } : {}, ...input.reel !== void 0 ? { reel: input.reel } : {} });
      } catch (err) {
        return fail(`Could not export the scene to ${input.format}: ${err.message || String(err)}. Check it with get_scene, whose issues say what to fix.`);
      }
      const NOTES = 10;
      const FIELDS = 20;
      const template = result.template;
      const output = {
        ok: true,
        format: result.format,
        extension: result.extension,
        characters: result.content.length,
        summary: template ? `Exported a text template: ${template.texts.length} text layer${template.texts.length === 1 ? "" : "s"} and ${template.fields.length} editable field${template.fields.length === 1 ? "" : "s"}, ${(template.durationMs / 1e3).toFixed(1)} s at ${template.frameRate} fps.` : `Exported the scene to ${result.format} (${result.content.length} characters).`,
        ...template ? {
          fields: template.fields.slice(0, FIELDS).map((f) => ({ id: f.id, label: f.label, default: f.default.length > 80 ? `${f.default.slice(0, 79)}\u2026` : f.default, texts: f.texts.length })),
          fieldCount: template.fields.length,
          ...template.fields.length > FIELDS ? { moreFields: `Showing ${FIELDS} of ${template.fields.length} fields.` } : {}
        } : {},
        notes: result.notes.slice(0, NOTES),
        ...result.notes.length > NOTES ? { moreNotes: `Showing ${NOTES} of ${result.notes.length} notes.` } : {}
      };
      return { ok: true, scene, issues: [], export: result, output };
    }
    case "set_rig_widget": {
      const widgets = scene.rig?.widgets ?? {};
      if (!scene.rig || !widgets[input.name]) {
        const names = Object.keys(widgets);
        return fail(`Scene does not have a rig widget named "${input.name}"; ${names.length ? `its widgets are ${names.join(", ")}` : "it has no rig widgets"}.`);
      }
      try {
        const updatedRig = setRigWidget(scene.rig, input.name, input.value);
        return edited(applyRig(updatedRig, scene), `Set rig widget "${input.name}" to ${JSON.stringify(input.value)}.`);
      } catch (err) {
        return fail(err.message || String(err));
      }
    }
    case "batch_scene": {
      const batch = await applySceneBatch(scene, input.steps, options);
      if (!batch.ok) return fail(`${batch.error} No steps were applied.`, batch.failedStep);
      const issues = await sceneIssues(batch.scene);
      return {
        ok: true,
        scene: batch.scene,
        issues,
        output: {
          ok: true,
          summary: `Ran ${batch.steps.length} step${batch.steps.length === 1 ? "" : "s"}.`,
          steps: batch.steps.map((s) => ({ step: s.step, tool: s.tool, ...s.result.output })),
          shotCount: batch.scene.shots.length,
          issues
        }
      };
    }
  }
  return fail(`There is no tool "${toolName}".`);
}
export {
  ALL_BLEND_MODES,
  ALL_TRANSITION_TYPES,
  ASSET_REF,
  AUDIO_BANDS,
  AudioAnalysis,
  BACKGROUND_OPACITY_CONTROL,
  BACK_EASE,
  BEHAVIOR_TYPES,
  BUILTIN_UNIFORMS,
  CAMERA_STEPS,
  CAMERA_STEP_MS,
  COMMON_FRAME_RATES,
  CSS_COLOR_PATTERN,
  DEFAULT_CAMERA_MOVE,
  DEFAULT_PERSPECTIVE,
  DEFAULT_STAGE,
  DEFAULT_TRANSITION_MS,
  EASES,
  EASY_EASE,
  ENTRANCE_EASE,
  EXIT_EASE,
  FLAIR_AGENT_TOOLS,
  HANDWRITING_FONTS,
  HOVER_SECONDS,
  IMAGE_URL_PATTERN,
  ImageLoadError,
  JSON_SCHEMA_DIALECT,
  LAYER_FIELDS,
  LAYER_ROLES,
  LAYER_TIMING_FIELDS,
  LiveAudio,
  MAX_CLICKS,
  MAX_PATH_POINTS,
  MAX_REPLICAS,
  MAX_TILT,
  MAX_TRAIL,
  MAX_TRANSITION_MS,
  MOVE_EASE,
  ManualClock,
  MemorySceneBoard,
  NO_CHECK,
  PATH_FITS,
  PRIMITIVES,
  PRIMITIVE_KINDS,
  PassCompileError,
  PointerTracker,
  REPLICATOR_PATTERNS,
  SCENE_EXPORT_FORMATS,
  SCENE_PLAN_SCHEMA,
  SCENE_PLAN_VERSION,
  SCRAMBLE_MS,
  SCROLL_RANGE,
  SCROLL_SETTLE,
  SCROLL_SMOOTHING,
  SMALL_TEXT_PX,
  SPECTRUM_BINS,
  SPRING_DEFAULTS,
  STEP_MS,
  SUBJECT_KINDS,
  SUBJECT_SLOT_TYPES,
  SVG_BEHAVIORS,
  SVG_EDGE,
  SVG_PICTURE,
  ScrollTracker,
  ShaderCompileError,
  ShaderFrames,
  ShaderPipeline,
  ShaderRenderer,
  SvgPlayer,
  TEMPLATE_SLOT_TYPES,
  TEXT_TEMPLATE_FORMAT,
  TEXT_TEMPLATE_VERSION,
  TRAIL_SECONDS,
  TRANSITION_CAMERA_MOVE,
  TRANSITION_CONTROLS,
  TRANSITION_FIELDS,
  TextureCache,
  ThumbnailPool,
  VERTEX_SOURCE,
  activeLayer,
  analyseAudioBuffer,
  animateCount,
  applyAscCdl,
  applyBehaviors,
  applyLiftGammaGain,
  applyPrimitive,
  applyRig,
  applySceneBatch,
  applySceneTool,
  applyTextureSettings,
  applyVibrance,
  areaOf,
  behaviorBase,
  behaviorProgress,
  behaviorProps,
  between,
  bez1d,
  bez1dDerivative,
  blendRgba,
  blendTransitionPixel,
  boardHeight,
  boundsOf,
  calculateFramingRect,
  calculateShotTimings,
  cameraAngle,
  cameraAt,
  cameraBlur,
  cameraFilter,
  cameraMoveIds,
  cameraSamples,
  cameraTrack,
  cameraTransform,
  centreOf,
  changeCycles,
  changeLength,
  changeProgress,
  changeTime,
  checkControlValue,
  checkLayer,
  checkSceneLayers,
  checkShot,
  checkTemplate,
  checkTransition,
  clicksUniform,
  coerceControlValue,
  compileShader,
  componentCount,
  computeBoxFit,
  controlSchema,
  controlUnit,
  controlValue,
  controlsSchema,
  convertColorSpace,
  createContext,
  createFrameRate,
  createLottieEase,
  createMotionPath,
  cubicBezierEase,
  defaultDataKey,
  describeTemplateSlots,
  describeValue,
  drawFrame,
  easeFunction,
  easeInOutCubic,
  easeProgress,
  evaluateBehavior,
  evaluateKeyframeSegment,
  expandReplicator,
  exportCmx3600Edl,
  exportFcp7Xml,
  exportLottie,
  exportMotn,
  exportScene,
  exportTextTemplate,
  fft,
  formatCompileError,
  formatCount,
  formatTimecode,
  formatUnit,
  fractalWiggle,
  frame,
  framesToSMPTE,
  framesToTimecode,
  frequencyData,
  getColorGradingGLSL,
  getDropFrameCount,
  getGlslBlendFunction,
  getOklabGLSL,
  getPrimitive,
  getTimecodeBase,
  getTransitionGLSL,
  getWhiteBalanceGains,
  hash64,
  hexToRgb,
  holdTime,
  humanise,
  imageUrls,
  instantiateTemplate,
  interpolateOklab,
  interpolateOklch,
  isAngled,
  isAsset,
  isCubicBezier,
  isDeleteCommand,
  isElementCommand,
  isImageUrl,
  isReplicateCommand,
  isSlot,
  isSpringEase,
  isSubjectSlotType,
  isSvgEase,
  isSvgUrl,
  isUpdateCommand,
  jitter,
  keyAt,
  layerBoard,
  layerKey,
  layerOpacityAt,
  layerRole,
  layerTimeMs,
  layerTiming,
  layerWhat,
  layersAt,
  layoutStack,
  legacyEffectIssues,
  lerpAttr,
  lerpData,
  linearRgbToSrgb,
  linearSrgbToOklab,
  linearToSrgb,
  listPrimitives,
  loadImage,
  loadImageSource,
  loopTime,
  lottiePicture,
  mixSeeds,
  morphPaths,
  morphSequence,
  motionBlur,
  motionBlurAngle,
  moveBlur,
  moveCut,
  moveView,
  namedElements,
  noise1d,
  noise3d,
  oklabToLinearSrgb,
  oklabToOklch,
  oklabToSrgb,
  oklchToOklab,
  outlineScene,
  overlapArea,
  pageHidden,
  parseColor,
  parseCompileLog,
  parseControls,
  parseSvg,
  parseTimecode,
  parseViewBox,
  pathPlacement,
  pathProblem,
  pathTexture,
  pingPongTime,
  planLayerOpacity,
  playScene,
  preloadImages,
  premultiplyOutput,
  primitiveTags,
  projectPoint,
  quinticFade,
  realClock,
  recordGif,
  registerThumbnail,
  releaseImages,
  remap,
  removePrimitive,
  replicaIds,
  replicateCommands,
  replicateIssues,
  resetGlCaches,
  resolveAsset,
  resolveCameraMove,
  resolveSceneAssets,
  reviewScene,
  rgbToHex,
  rigTargets,
  rmsLevel,
  sampleMotionPath,
  sampleMotionPathAtTime,
  sampleTransition,
  sceneAssets,
  sceneExportNotes,
  scenePlan,
  sceneSlots,
  sceneStage,
  sceneTimeline,
  screenBox,
  seekVideo,
  setRigWidget,
  sharedAudioContext,
  sharedThumbnailPool,
  shotAt,
  shotHoldMove,
  shotInMove,
  shotMoveMs,
  shotTransitionMs,
  shotView,
  simulateScene,
  sizeSvg,
  smpteToFrames,
  solveBezierU,
  speedRampTime,
  springProgress,
  springSettleMs,
  srgbToLinear,
  srgbToLinearRgb,
  srgbToOklab,
  standaloneHtml,
  standaloneSceneHtml,
  stepData,
  stepProgress,
  stepStart,
  stepVariant,
  strobeTime,
  subjectKind,
  substituteVariables,
  supportsDropFrame,
  svgAnimatedMarkup,
  svgDuration,
  svgFrame,
  svgFrameMarkup,
  svgInlineLayout,
  svgMotionIssues,
  svgOpeningTag,
  svgView,
  svgViewBox,
  takesBackgroundOpacity,
  templateSlotSummary,
  textPath,
  textPathProblem,
  timecodeToFrames,
  timingIssues,
  titleBox,
  touchedIds,
  trailUniform,
  transitionAt,
  transitionIds,
  unitFloat,
  validateScene,
  valueIssues,
  viewAt,
  viewportProgress,
  visibleRect,
  withBackgroundOpacity,
  wrapSource,
  writtenText
};
//# sourceMappingURL=index.js.map