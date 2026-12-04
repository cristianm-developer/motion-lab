import {
  CATALOG_SEARCH_LIMIT,
  CATALOG_TAGS_LIMIT,
  EASING_PRESETS,
  EffectEditor,
  createEffectDocument,
  createEffectEditor,
  cubicBezierAt,
  describeEditor,
  documentControls,
  documentIssues,
  effectCommands,
  effectDocumentFromAnimation,
  evaluateEasing,
  evaluateTrack,
  interpolateControlValue,
  isEasing,
  keyframeTimes,
  motionAt,
  normalizeKeyframes,
  parseEffectDocument,
  valuesAt
} from "../chunk-7RO2FDK3.js";
import "../chunk-B5YH2NQZ.js";
import "../chunk-7E3YQUEH.js";
import "../chunk-HKAXOQCR.js";
import "../chunk-ZHUNDWPB.js";
import "../chunk-XYBYWBH4.js";
import {
  BUILTIN_UNIFORMS
} from "../chunk-HZ4D3LEU.js";
import "../chunk-S7NL67J2.js";
import "../chunk-5DA5LVOL.js";
import "../chunk-ZN6OQARH.js";
import "../chunk-DYX65DWT.js";
import "../chunk-ODAY473Q.js";
import "../chunk-UPIDQQWG.js";
import "../chunk-SG2CKUZK.js";
import "../chunk-EZTQDVUE.js";
import "../chunk-NV5OGULT.js";
import "../chunk-MNPDESP4.js";
import "../chunk-H3HKDQRN.js";
import "../chunk-N5X6GF6U.js";
import "../chunk-IAP6NM3T.js";
import "../chunk-LAFN5N5W.js";
import "../chunk-D7OSLUUN.js";
import "../chunk-W3OHJ5N4.js";
import "../chunk-Q24VSPQ5.js";
import "../chunk-H7ZCDIZ7.js";
import "../chunk-ML6HCCCM.js";
import "../chunk-IWK47K62.js";
import "../chunk-QKFGOCEQ.js";
import "../chunk-K3LA3C3A.js";
import "../chunk-44UST67V.js";
import "../chunk-D3LNLVUE.js";
import "../chunk-F75FR7HY.js";
import "../chunk-ZRZ2AI75.js";
import "../chunk-2DY77S7M.js";
import "../chunk-MTG4C3BQ.js";
import "../chunk-DENVCE36.js";
import "../chunk-IWJU66NS.js";
import "../chunk-ULY6WROZ.js";
import "../chunk-ZXPU2ACV.js";
import "../chunk-TOY3DQP5.js";
import "../chunk-QLFWEMKX.js";
import "../chunk-7YDDUTDS.js";
import "../chunk-KZZACWBL.js";
import "../chunk-57KGSSNO.js";
import "../chunk-4C3D2IE2.js";
import "../chunk-2PTLWGJS.js";
import "../chunk-74LTAD2M.js";
import "../chunk-M5NNUCCN.js";
import "../chunk-VOTDGZUK.js";
import "../chunk-U5PNBCD4.js";
import "../chunk-SKYBAU2K.js";
import "../chunk-LANB5F2Y.js";
import "../chunk-JU6XNO7Z.js";
import "../chunk-QHNW44PI.js";
import "../chunk-FA5C3RTM.js";
import "../chunk-Z5D6BL3P.js";
import "../chunk-JTHJ36WK.js";
import "../chunk-FXUCQLUO.js";
import "../chunk-YXO4VBZF.js";
import "../chunk-BV2LWBPI.js";
import "../chunk-G46IP45F.js";
import "../chunk-HV7P47CC.js";
import "../chunk-RLQWXTM7.js";
import "../chunk-TV6MVGQV.js";
import "../chunk-YLSWYOSI.js";
import "../chunk-YFMSKAXM.js";
import "../chunk-3Y4TB7ST.js";
import "../chunk-ALQR4T5I.js";
import "../chunk-5GOFQK67.js";
import "../chunk-GCK5I6SF.js";
import "../chunk-XE2C6LC6.js";
import "../chunk-4RSA7T2J.js";
import "../chunk-SSV57WXK.js";
import "../chunk-7UPA7PCA.js";
import "../chunk-F3VFTQPW.js";
import "../chunk-AGCW56LO.js";
import "../chunk-OSG4CQTA.js";
import "../chunk-7STZQTIX.js";
import "../chunk-OAAWSGX5.js";
import "../chunk-PY5JKN7I.js";
import "../chunk-TNQA5LAC.js";
import "../chunk-DTWRGN4E.js";
import "../chunk-KTKHZHEA.js";
import "../chunk-WIP3MYOO.js";
import "../chunk-ZQFX5E4K.js";
import "../chunk-MSWTVQZW.js";
import "../chunk-Q37QVS52.js";
import "../chunk-W7C6553M.js";
import "../chunk-KLJCEFSR.js";
import "../chunk-DZ75IJFL.js";
import "../chunk-3WNAW7NR.js";
import "../chunk-NSU5RYT4.js";
import "../chunk-QI6S252W.js";
import "../chunk-4KU6EDX5.js";
import "../chunk-PNI2LLQB.js";
import "../chunk-RW5YL6VU.js";
import "../chunk-CRET2CES.js";
import "../chunk-6FI4XAQQ.js";
import "../chunk-SSFSLE7O.js";
import "../chunk-MGGZQLXG.js";
import "../chunk-PMFGR3DS.js";
import "../chunk-2AZ5ZXDF.js";
import "../chunk-KPEJZGMF.js";
import "../chunk-TCYBWW2M.js";
import "../chunk-HDXXRQDP.js";
import "../chunk-PLJJCCMU.js";
import "../chunk-F3664MGB.js";
import "../chunk-SEOXDIPL.js";
import "../chunk-2MX4CQI2.js";
import "../chunk-D22NCRKR.js";
import "../chunk-P5LEDAXB.js";
import "../chunk-SMBZ24CZ.js";
import "../chunk-FG2Y6H5T.js";
import "../chunk-V3CN7JFV.js";
import "../chunk-AYL4VGSL.js";
import "../chunk-Y24WUVXQ.js";
import "../chunk-S3F43CMX.js";
import "../chunk-VBV5IOKE.js";
import "../chunk-LHIJVDX3.js";
import "../chunk-5K2RSDCV.js";
import "../chunk-5GTJYOH5.js";
import "../chunk-XCLRESJA.js";
import "../chunk-IB2ETZYB.js";
import {
  JSON_SCHEMA_DIALECT
} from "../chunk-MXLHLXDK.js";
import "../chunk-L5KJULHX.js";
import "../chunk-GJ7LEF52.js";
import "../chunk-53FUHB72.js";
import "../chunk-CFAGONHM.js";
import "../chunk-5HX5MXMS.js";
import "../chunk-4VE4H5BQ.js";
import "../chunk-5ZITEHTO.js";
import "../chunk-6ZBRIBRV.js";
import "../chunk-2MDUMOWI.js";
import "../chunk-BONRGKQX.js";
import "../chunk-SBBXAOYQ.js";
import "../chunk-27K5MRB7.js";
import {
  svgView
} from "../chunk-V6NS3DQ5.js";
import "../chunk-EG3ZNDJX.js";
import "../chunk-L3RJCXUX.js";
import "../chunk-CRFXIIZB.js";
import "../chunk-KSOQVLHT.js";

// src/editor/schema.ts
var number = (description, extra = {}) => ({ type: "number", description, ...extra });
var controlValue = {
  description: "A control's value: a number (float, int), true or false (bool), a list of 2 to 4 numbers (a vector, or a colour's sRGB channels 0\u20131), or a string (an image URL, a CSS colour, or text).",
  anyOf: [
    { type: "number" },
    { type: "boolean" },
    { type: "array", items: { type: "number" }, minItems: 2, maxItems: 4 },
    { type: "string" }
  ]
};
var values = {
  type: "object",
  description: "Control values by control name.",
  additionalProperties: { $ref: "#/$defs/controlValue" }
};
var easing = {
  description: "How a segment eases: a preset name, a CSS cubic bezier, a spring or an elastic curve.",
  anyOf: [
    {
      enum: ["linear", "hold", "ease", "ease-in", "ease-out", "ease-in-out", "ease-in-back", "ease-out-back", "ease-out-elastic", "ease-in-elastic", "ease-in-out-elastic", "elastic", "spring"]
    },
    {
      type: "object",
      properties: { type: { const: "cubic-bezier" }, x1: { type: "number" }, y1: { type: "number" }, x2: { type: "number" }, y2: { type: "number" } },
      required: ["type", "x1", "y1", "x2", "y2"],
      additionalProperties: false
    },
    {
      type: "object",
      properties: {
        type: { const: "spring" },
        stiffness: number("Stiffness (default 170).", { exclusiveMinimum: 0 }),
        damping: number("Damping (default 26).", { exclusiveMinimum: 0 }),
        mass: number("Mass (default 1).", { exclusiveMinimum: 0 }),
        velocity: number("Starting velocity, in the segment's change per second (default 0).")
      },
      required: ["type"],
      additionalProperties: false
    },
    {
      type: "object",
      properties: { type: { const: "elastic" }, amplitude: number("Overshoot (default 1)."), period: number("Period, as a fraction of the segment (default 0.3)."), mode: { enum: ["out", "in", "in-out"] } },
      required: ["type"],
      additionalProperties: false
    }
  ]
};
var keyframe = {
  type: "object",
  properties: {
    time: number("Ms from the start of the timeline.", { minimum: 0 }),
    value: { $ref: "#/$defs/controlValue" },
    easing: { $ref: "#/$defs/easing" }
  },
  required: ["time", "value"],
  additionalProperties: false
};
var track = {
  type: "object",
  description: "A control's keyframes. It overrides the control's value.",
  properties: {
    keyframes: { type: "array", items: { $ref: "#/$defs/keyframe" }, description: "Keyframes; sorted by time when read, one per time." },
    enabled: { type: "boolean", description: "Whether it animates (default true)." }
  },
  required: ["keyframes"],
  additionalProperties: false
};
var preset = {
  type: "object",
  properties: { name: { type: "string" }, values: { $ref: "#/$defs/values" } },
  required: ["name", "values"],
  additionalProperties: false
};
var PLACEHOLDER = { type: "string", pattern: "^\\s*\\{\\{[^}]+\\}\\}\\s*$", description: "A {{control}} placeholder." };
var slot = (schema) => {
  const { description, ...rest } = schema;
  return { ...description && { description }, anyOf: [rest, PLACEHOLDER] };
};
var pair = (items) => ({ type: "array", items: slot(items), minItems: 2, maxItems: 2 });
var stringOrNumber = { anyOf: [{ type: "string" }, { type: "number" }] };
var animation = {
  type: "object",
  description: "A change to an element of the picture, on a step (see SvgAnimation).",
  properties: {
    id: { type: "string", description: "The element's id in the SVG (not needed for view)." },
    step: { type: "integer", minimum: 0, description: "The step it plays on (default 0)." },
    delay: number("Ms after the step starts.", { minimum: 0 }),
    ms: number("How long it takes, in ms (each cycle's length with repeat).", { minimum: 0 }),
    ease: {
      description: 'A name ("linear", "in-out", "out"), a [x1, y1, x2, y2] cubic bezier, or { spring: { mass, stiffness, damping, velocity } }.',
      anyOf: [
        { enum: ["linear", "in-out", "out"] },
        { type: "array", items: { type: "number" }, minItems: 4, maxItems: 4 },
        {
          type: "object",
          properties: {
            spring: {
              type: "object",
              properties: { mass: { type: "number" }, stiffness: { type: "number" }, damping: { type: "number" }, velocity: { type: "number" } },
              additionalProperties: false
            }
          },
          required: ["spring"],
          additionalProperties: false
        }
      ]
    },
    repeat: { type: "integer", minimum: 1, description: "Whole times it plays (default 1)." },
    alternate: { type: "boolean", description: "With repeat: odd cycles run backwards." },
    strobe: number("Frames a second its time is held to (12 for animation on twos).", { exclusiveMinimum: 0 }),
    behavior: {
      type: "object",
      description: "pulse, oscillate, wriggle or overshoot (see SvgBehavior).",
      properties: {
        type: { enum: ["pulse", "oscillate", "wriggle", "overshoot"] },
        count: { type: "number" },
        decay: { type: "number" },
        wave: { enum: ["sine", "triangle", "square", "sawtooth"] },
        frequency: { type: "number" },
        octaves: { type: "number" },
        seed: { type: "number" },
        cycles: { type: "number" },
        damping: { type: "number" }
      },
      required: ["type"],
      additionalProperties: false
    },
    tag: { type: "string", description: "Who added it (a motion primitive's use), so changes added together can be removed together." },
    attrs: { type: "object", description: "Attributes, each from one value to another.", additionalProperties: pair(stringOrNumber) },
    draw: { description: "Draws a line on along its length, from 0 to 1 or between two fractions.", anyOf: [{ type: "boolean" }, pair({ type: "number" })] },
    view: {
      description: "Zooms and pans to a box [x, y, width, height] in viewBox units, or to an element by id.",
      anyOf: [{ type: "array", items: { type: "number" }, minItems: 4, maxItems: 4 }, { type: "string" }]
    },
    along: { type: "string", description: "The id of a path to move along." },
    at: { ...pair({ type: "number" }), description: "How far along the path, from and to (default [0, 1])." },
    orient: { type: "boolean", description: "With along: turns with the path's direction." },
    solo: { type: "integer", minimum: 0, description: "The child shown in a solo group." },
    count: { ...pair({ type: "number" }), description: "Counts the element's text from one number to the other." },
    format: { type: "string", description: "How a count is written: {n} is the number." },
    decimals: { type: "integer", minimum: 0, description: "Decimals in a count (default 0)." },
    write: { type: "string", description: "Text written in letter by letter." },
    scramble: { type: "string", description: "With write: characters unwritten letters cycle through." },
    caret: { type: "string", description: "With write: shown after the written letters." }
  },
  additionalProperties: false
};
animation.properties = Object.fromEntries(Object.entries(animation.properties).map(([k, v]) => [k, k === "id" || k === "tag" ? v : slot(v)]));
var vectorControl = {
  type: "object",
  description: "A control declared outside the picture, for pictures written before controls were declared inline.",
  properties: {
    name: { type: "string" },
    type: { enum: ["float", "int", "bool", "vec2", "vec3", "vec4", "sampler2D", "text", "path"] },
    default: { $ref: "#/$defs/controlValue" },
    label: { type: "string" },
    color: { type: "boolean" },
    min: { type: "number" },
    max: { type: "number" },
    step: { type: "number" }
  },
  required: ["name", "type", "default"],
  additionalProperties: false
};
var EFFECT_DOCUMENT_SCHEMA = {
  $schema: JSON_SCHEMA_DIALECT,
  $id: "https://pixerate.github.io/flair/schemas/effect-document.json",
  title: "Flair effect document",
  description: "An effect (a fragment shader, or an animated SVG with controls), the values picked for its controls, keyframed tracks, presets and a timeline. Which controls exist, and the values each takes, come from the effect itself: check them with effectControlSchema or documentIssues.",
  type: "object",
  properties: {
    version: { const: 1, description: "Format version." },
    name: { type: "string" },
    basedOn: { type: "string", description: "The catalog effect it started from, by id." },
    effect: {
      description: "What is edited: a shader's source, or a vector picture.",
      oneOf: [
        {
          type: "object",
          properties: {
            kind: { const: "shader" },
            source: { type: "string", description: "A Shadertoy-style fragment shader with a mainImage function; its controls are uniforms annotated // @control." }
          },
          required: ["kind", "source"],
          additionalProperties: false
        },
        {
          type: "object",
          properties: {
            kind: { const: "vector" },
            motion: {
              type: "object",
              properties: {
                svg: { type: "string", description: "One self-contained <svg> with a viewBox; controls are declared in it as {{name: type \u2026}}." },
                animate: { type: "array", items: { $ref: "#/$defs/animation" } }
              },
              required: ["svg"],
              additionalProperties: false
            },
            controls: { type: "array", items: { $ref: "#/$defs/vectorControl" } },
            hold: number("Ms the finished picture holds before it loops.", { minimum: 0 })
          },
          required: ["kind", "motion"],
          additionalProperties: false
        }
      ]
    },
    values: { $ref: "#/$defs/values", description: "Picked control values; controls without one use their default." },
    tracks: { type: "object", description: "Keyframed controls, by control name.", additionalProperties: { $ref: "#/$defs/track" } },
    duration: number("Timeline length in ms.", { exclusiveMinimum: 0 }),
    loop: { type: "boolean" },
    presets: { type: "array", items: { $ref: "#/$defs/preset" } }
  },
  required: ["version", "name", "effect", "values", "tracks", "duration", "loop", "presets"],
  additionalProperties: false,
  $defs: { controlValue, values, easing, keyframe, track, preset, animation, vectorControl }
};

// src/editor/agent.ts
import { createCommandToolProvider } from "@pixerate/editor/commands";
import {
  createToolRegistry,
  toToolResult
} from "@pixerate/editor/tools";
function createEffectToolProvider(editor, options = {}) {
  const base = createCommandToolProvider(editor.commands, {
    id: options.id ?? "flair-effect",
    namespace: options.namespace,
    exclude: options.exclude
  });
  const extra = [];
  if (options.capture) {
    const capture = options.capture;
    extra.push({
      name: options.namespace ? `${options.namespace}__view_effect` : "view_effect",
      title: "View effect",
      description: "An image of the effect's preview as it is drawn now, to check what your changes look like.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
      handler: async () => {
        const url = await capture();
        const match = url ? /^data:([^;,]+);base64,(.*)$/.exec(url) : null;
        if (!match) return { content: [{ type: "text", text: "Nothing to show yet: the preview has not drawn a frame." }], isError: true };
        return { content: [{ type: "image", data: match[2], mimeType: match[1] }] };
      }
    });
  }
  const baseTools = () => typeof base.tools === "function" ? base.tools() : base.tools;
  return { id: base.id, namespace: base.namespace, subscribe: base.subscribe, tools: () => [...baseTools(), ...extra] };
}
function createEffectToolRegistry(editor, options = {}) {
  const registry = createToolRegistry({ validateArguments: true, namespaces: "on-collision", ...options.registry });
  registry.register(createEffectToolProvider(editor, options));
  return registry;
}
function toolDefinitions(provider) {
  const tools = typeof provider.tools === "function" ? provider.tools() : provider.tools;
  return tools.map(({ handler: _handler, ...definition }) => definition);
}
async function callTool(provider, name, args = {}) {
  const tools = typeof provider.tools === "function" ? provider.tools() : provider.tools;
  const tool = tools.find((t) => t.name === name);
  if (!tool) return { content: [{ type: "text", text: `There is no tool "${name}".` }], isError: true };
  try {
    return toToolResult(await tool.handler(args, { name, providerId: provider.id }));
  } catch (e) {
    return { content: [{ type: "text", text: e.message }], isError: true };
  }
}
var EFFECT_AGENT_INSTRUCTIONS = `You design web visual effects in an effect editor. Work through its tools: \`list_commands\` shows every command with its parameters; \`run_command\` runs one; \`run_commands\` runs several in order.

Start with \`effect.describe\` to see what is being edited. To start from something close, use \`catalog.search\` (it returns the first matches, each with its tags, and a \`total\`; narrow it with words, \`tags\` and filters, and \`catalog.tags\` lists the tags there are, or those of the effects a search finds) then \`effect.load\` (with a preset if one fits). Every change is one undo step; \`history.undo\` reverts a step. \`values.schema\` gives the JSON Schema of the effect's control values (each control's type, range, unit and default), to check values before \`values.set\`. A path control takes SVG path data ("M 10 80 C 40 10 65 10 95 80"), fitted into the frame as its schema says, or points [x0, y0, x1, y1, \u2026] in frame pixels from the top left, used as given, or words to write on, as {"text": "\u2026", "font"?: "script" | "sans", "align"?} (glass-writing writes them). An image control marked \`textMask\` draws words (a caption, a banner): set it with \`{"text": "YOUR WORDS"}\`, adding \`"font"\` or \`"weight"\` to change the type; bare words are refused, since an image control would read them as a file path. A montage (catalog.search category \`montage\`: screenshots on devices, a frame cycling through them) takes a list of pictures with \`items.set\` ({"items": [{"image": url, "device"?: "phone" | "tablet" | "laptop" | "desktop" | "watch" | "browser"}]}), which fills its slots, count and devices.

Shader effects are GLSL ES 3.00 fragment shaders written Shadertoy-style:
- Define \`void mainImage(out vec4 fragColor, in vec2 fragCoord)\`; the output is opaque unless the host renders with \`alpha: true\` (overlays), when \`fragColor.a\` is coverage.
- Built-in uniforms (do not declare them): ${BUILTIN_UNIFORMS.map((u) => `\`${u.type} ${u.name}${"size" in u ? `[${u.size}]` : ""}\` (${u.doc})`).join("; ")}.
- Declare controls as uniforms with an annotation on the same line, e.g.
  uniform float uSpeed;  // @control min=0 max=4 default=1 label="Speed"
  uniform vec3 uTint;    // @control color default=#77C16A label="Tint"
  uniform bool uGrain;   // @control default=true label="Film grain"
  uniform sampler2D uPhoto; // @control filter=linear wrap=clamp label="Photo"
  uniform sampler2D uPath; // @control path default="M 10 80 C 40 10 65 10 95 80" fit=contain label="Path"
  Types: float, int, bool, vec2, vec3, vec4, sampler2D, and path (a sampler2D marked \`path\`: a path to draw along, fitted into the frame with \`fit\` contain, cover or none and \`margin\`). Every uniform you declare should be a control. To draw along a path, start from a catalog effect that takes one (\`catalog.search\` with accepts ["path"], e.g. glass-tube): its source carries the helpers \`pathNearest\`, \`pathAt\`, \`pathHits\` and \`pathLength\`.
- Write float literals with a decimal point (1.0, not 1); GLSL does not convert int to float implicitly. Use \`texture()\`, not \`texture2D()\`.
- \`effect.setSource\` returns \`compile\`: fix any errors (their line numbers match your source) before going on. When it says the source is not compiled yet, no preview is attached; check again with \`effect.describe\` or \`view_effect\` later.

Vector effects are animated SVG pictures that declare their controls in themselves, like shader uniforms: the first \`{{name: type \u2026}}\` declares a control (types: float, int, bool, color, text; attributes as for \`@control\`, values with spaces in single quotes), and every \`{{name}}\` is replaced by its value, e.g.
  <!-- {{title: text default='Hello' label='Title'}} {{accent: color default=#6366F1}} --><text fill="{{accent}}">{{title}}</text>
Change their controls' values freely (a text control takes any words). Replace the picture with \`effect.setMotion\` ({svg, animate}), with care: keep the viewBox and the element ids that animations refer to, and read the issues it returns.

To animate an element of a vector picture, reach for motion primitives before writing animations by hand: \`primitive.list\` (filter by kind: entrance, emphasis, path, exit), \`primitive.describe\` for one's parameters, then \`primitive.apply\` {primitive, target: the element's id, params?, step?, delay?, ms?, ease?, repeat?, alternate?} (repeat and alternate are for emphasis). Each use is one undo step and returns a \`tag\`; \`primitive.applied\` lists the uses and \`primitive.remove\` {tag} takes one off. Give an element its life in order with \`delay\` (ms): an entrance, then emphasis, then an exit. To set words along a curve, apply \`path.text\` to a <text> with {path: the id of a <path>}. Primitives that scale or turn round the centre (needsBox) measure the element; for text, pass \`box\` [x, y, width, height] in the viewBox's units.

Timing in \`animate\` (by hand or through primitives): \`ease\` is "linear", "out", "in-out", a cubic-bezier [x1, y1, x2, y2], or a spring {spring: {mass?, stiffness?, damping?, velocity?}} that runs for \`ms\` then snaps to its end (springSettleMs gives a length that settles; about 530 ms for the default). \`repeat\` plays a change that many whole times (it takes ms \xD7 repeat), \`alternate\` runs every other cycle backwards, and \`strobe\` holds its time on a grid of that many frames a second (12 for "on twos").

Timing effects (\`kind: "timing"\` in \`catalog.search\`: a speed change, a speed ramp, a reverse, a boomerang, a freeze frame, a stutter, step frames, a frame echo, a long exposure) retime video footage rather than drawing a picture, so \`effect.load\` refuses them too; \`catalog.timing\` says how long the retimed clip is for footage of a given length and which footage frames each moment shows, and they play on a video with \`mountEffect\` or \`recordEffect\`, render a video file in Node with \`exportEffect\` (\`flair render <id> --video clip.mp4 -o out.mp4\`), or retime a scene layer's video (its \`timing\`, set with the scene tool \`retime_layer\`). Text treatments (\`kind: "text-treatment"\` in \`catalog.search\`: a soft sweep, a marker swipe, a glow underline, a shimmer, a scan line, a collaborator's presence, a design frame, a ribbon curl) are the look of edits to a range of someone's text (checking, selecting, typing, landed and the caret, each with its own timing and colours, and \`color\` the agent's colour), drawn over the host's line rectangles rather than as a picture, so \`effect.load\` refuses them too; \`catalog.treatment\` shows what any stage draws over a range at any moment (rectangles, colours, opacities), with or without motion, and they play over a page's text with \`mountTextTreatment\` or in Swift with \`FlairTextTreatmentRenderer\`. Camera moves (\`kind: "camera"\` in \`catalog.search\`: a glide, a whip pan, a punch zoom, a cut, a Ken Burns drift, a crash zoom, a handheld shake) move a scene's camera rather than drawing a picture, so \`effect.load\` refuses them. A scene's shots use them, in a shot camera's \`in\` (into the shot) or \`during\` (while it holds), through the scene tools. The other effects you make here can go in a scene too: a shot arranges catalog effects as layers, and names a catalog transition into it, through the scene tools (\`find_layer_effects\`). To start a whole scene from something close, the scene tools have sequence templates (\`find_templates\`, \`describe_template\`, \`use_template\`): a product reveal, a before and after, a stat countdown, a title card into a feature tour, each with slots for pictures, words, colours and numbers.

Make effects that loop smoothly and read well behind content: keep motion calm unless asked otherwise, keep contrast where text may sit, and expose the few controls a designer would actually want (colours, speed, scale, intensity) with sensible ranges. Use keyframes (\`keyframe.set\`, in ms) for changes over the timeline. When you can, look at the result with \`view_effect\` and refine it.`;

// src/editor/bind.ts
function bindShaderRenderer(editor, renderer) {
  let source;
  renderer.pause();
  const sync = (state) => {
    const effect = state.document.effect;
    if (effect.kind !== "shader") return;
    if (effect.source !== source) {
      source = effect.source;
      editor.reportCompile(renderer.setSource(source));
    }
    renderer.setValues(state.values);
    renderer.seek(state.time / 1e3);
  };
  sync(editor.getState());
  return editor.subscribe(sync);
}
function bindSvgView(editor, container) {
  let view;
  let key;
  const sync = (state) => {
    const motion = motionAt(state.document, state.time);
    if (!motion) {
      view?.element.remove();
      view = void 0;
      key = void 0;
      return;
    }
    const next = JSON.stringify(motion);
    if (next !== key) {
      key = next;
      view?.element.remove();
      view = svgView(motion);
      container.appendChild(view.element);
    }
    view.draw(state.time);
  };
  sync(editor.getState());
  const unsubscribe = editor.subscribe(sync);
  return () => {
    unsubscribe();
    view?.element.remove();
  };
}

// src/editor/parameters.ts
import {
  ParametersController,
  rgba01ToHex
} from "@pixerate/editor/parameters";
function parameterFieldFor(control, options = {}) {
  const base = { id: control.name, label: control.label };
  switch (control.type) {
    case "bool":
      return { ...base, type: "boolean", default: control.default === true };
    case "int":
      return { ...base, type: "int", min: control.min, max: control.max, step: Math.max(1, Math.round(control.step)), default: Number(control.default) };
    case "float":
      return { ...base, type: "number", min: control.min, max: control.max, step: control.step, default: Number(control.default) };
    case "sampler2D":
      return { ...base, type: "image", default: String(control.default), ...options.images && { options: options.images } };
    case "text":
      return { ...base, type: "text", default: String(control.default) };
    case "path":
      return { ...base, type: "text", default: typeof control.default === "string" ? control.default : JSON.stringify(control.default) };
    default: {
      const value = control.default;
      if (control.color) {
        const alpha = control.type === "vec4";
        return { ...base, type: "color", alpha, default: rgba01ToHex(value, alpha) };
      }
      return { ...base, type: "vector", size: value.length, min: control.min, max: control.max, step: control.step, default: [...value] };
    }
  }
}
function parameterSchemaFor(controls, options = {}) {
  return { ...options.title && { title: options.title }, fields: controls.map((c) => parameterFieldFor(c, options)) };
}
function toParameterValue(control, value) {
  if (control.color && Array.isArray(value)) return rgba01ToHex(value, control.type === "vec4");
  return Array.isArray(value) ? [...value] : value;
}
function toParameterValues(controls, values2) {
  const out = {};
  for (const control of controls) if (values2[control.name] !== void 0) out[control.name] = toParameterValue(control, values2[control.name]);
  return out;
}
function toParameterTrack(control, track2) {
  if (!track2) return void 0;
  return {
    ...track2.enabled === false && { enabled: false },
    keyframes: track2.keyframes.map((k) => ({ ...k, value: control ? toParameterValue(control, k.value) : k.value }))
  };
}
function bindEffectParameters(editor, options = {}) {
  let state = editor.getState();
  let controls = state.controls;
  let signature = JSON.stringify(controls);
  let syncing = false;
  const byName = () => new Map(controls.map((c) => [c.name, c]));
  const keyframes = {
    getTrack: (id) => toParameterTrack(byName().get(id), editor.getState().document.tracks[id]),
    setTrack: (id, track2) => {
      editor.setTrack(id, track2);
    },
    subscribe: (listener) => editor.subscribe(() => listener())
  };
  const controller = new ParametersController({
    schema: parameterSchemaFor(controls, options),
    values: toParameterValues(controls, state.values),
    time: state.time,
    keyframes,
    onChange: (values2, changed) => {
      if (syncing) return;
      const result = changed.length === 1 ? editor.setValue(changed[0], values2[changed[0]]) : editor.setValues(Object.fromEntries(changed.map((id) => [id, values2[id]])));
      if (!result.ok) sync(editor.getState());
    }
  });
  const sync = (next) => {
    state = next;
    const nextSignature = JSON.stringify(next.controls);
    syncing = true;
    try {
      if (nextSignature !== signature) {
        signature = nextSignature;
        controls = next.controls;
        controller.setSchema(parameterSchemaFor(controls, options));
      }
      controller.setTime(next.time, toParameterValues(controls, next.values));
    } finally {
      syncing = false;
    }
  };
  const unsubscribe = editor.subscribe(sync);
  return {
    controller,
    dispose: () => {
      unsubscribe();
      controller.destroy();
    }
  };
}
export {
  CATALOG_SEARCH_LIMIT,
  CATALOG_TAGS_LIMIT,
  EASING_PRESETS,
  EFFECT_AGENT_INSTRUCTIONS,
  EFFECT_DOCUMENT_SCHEMA,
  EffectEditor,
  bindEffectParameters,
  bindShaderRenderer,
  bindSvgView,
  callTool,
  createEffectDocument,
  createEffectEditor,
  createEffectToolProvider,
  createEffectToolRegistry,
  cubicBezierAt,
  describeEditor,
  documentControls,
  documentIssues,
  effectCommands,
  effectDocumentFromAnimation,
  evaluateEasing,
  evaluateTrack,
  interpolateControlValue,
  isEasing,
  keyframeTimes,
  motionAt,
  normalizeKeyframes,
  parameterFieldFor,
  parameterSchemaFor,
  parseEffectDocument,
  toParameterValue,
  toParameterValues,
  toolDefinitions,
  valuesAt
};
//# sourceMappingURL=index.js.map