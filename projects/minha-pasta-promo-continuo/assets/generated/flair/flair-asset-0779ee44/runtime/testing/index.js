// src/testing/fake-gl.ts
var FakeGl = class {
  VERTEX_SHADER = 35633;
  FRAGMENT_SHADER = 35632;
  COMPILE_STATUS = 35713;
  LINK_STATUS = 35714;
  TRIANGLES = 4;
  RGBA = 6408;
  UNSIGNED_BYTE = 5121;
  TEXTURE_2D = 3553;
  TEXTURE0 = 33984;
  TEXTURE_MIN_FILTER = 10241;
  TEXTURE_MAG_FILTER = 10240;
  TEXTURE_WRAP_S = 10242;
  TEXTURE_WRAP_T = 10243;
  NEAREST = 9728;
  LINEAR = 9729;
  LINEAR_MIPMAP_LINEAR = 9987;
  REPEAT = 10497;
  CLAMP_TO_EDGE = 33071;
  MIRRORED_REPEAT = 33648;
  UNPACK_FLIP_Y_WEBGL = 37440;
  READ_FRAMEBUFFER = 36008;
  DRAW_FRAMEBUFFER = 36009;
  COLOR_ATTACHMENT0 = 36064;
  COLOR_BUFFER_BIT = 16384;
  FRAMEBUFFER = 36160;
  BLEND = 3042;
  SRC_ALPHA = 770;
  ONE_MINUS_SRC_ALPHA = 771;
  ZERO = 0;
  ONE = 1;
  ACTIVE_TEXTURE = 34016;
  TEXTURE_BINDING_2D = 32873;
  DRAW_FRAMEBUFFER_BINDING = 36006;
  READ_FRAMEBUFFER_BINDING = 36010;
  VIEWPORT = 2978;
  CURRENT_PROGRAM = 35725;
  VERTEX_ARRAY_BINDING = 34229;
  BLEND_SRC_RGB = 32969;
  BLEND_DST_RGB = 32968;
  BLEND_SRC_ALPHA = 32971;
  BLEND_DST_ALPHA = 32970;
  SCISSOR_TEST = 3089;
  DEPTH_TEST = 2929;
  STENCIL_TEST = 2960;
  CULL_FACE = 2884;
  COLOR_WRITEMASK = 3107;
  COLOR_CLEAR_VALUE = 3106;
  UNPACK_PREMULTIPLY_ALPHA_WEBGL = 37441;
  RGBA8 = 32856;
  RGBA16F = 34842;
  RGBA32F = 34836;
  HALF_FLOAT = 5131;
  FLOAT = 5126;
  /** The canvas it belongs to, when `installFakeWebGl` made it (`gl.canvas`). */
  canvas;
  calls = [];
  shaders = [];
  programs = [];
  textures = [];
  attributes;
  lost = false;
  /** Make `createShader` return null, as a lost context can. */
  refuseShaders = false;
  time = 0;
  bound = null;
  flipY = false;
  options;
  constructor(options = {}, attributes) {
    this.options = { failMarker: "COMPILE_ERROR", linkFailMarker: "LINK_ERROR", ...options };
    this.attributes = attributes;
  }
  /** Calls by name, in order. */
  named(name) {
    return this.calls.filter((c) => c.name === name);
  }
  /** The value last set on a uniform, by name. */
  uniform(name) {
    const call = [...this.calls].reverse().find(
      (c) => c.name.startsWith("uniform") && c.args[0]?.name === name
    );
    return call?.args.slice(1);
  }
  record(name, args) {
    this.calls.push({ name, args });
  }
  isContextLost() {
    return this.lost;
  }
  getExtension(name) {
    if ((this.options.extensions ?? ["EXT_color_buffer_float", "OES_texture_float_linear"]).includes(name)) return {};
    if (name !== "WEBGL_lose_context") return null;
    return {
      loseContext: () => {
        this.record("loseContext", []);
        this.lost = true;
      }
    };
  }
  createShader(type) {
    this.record("createShader", [type]);
    if (this.refuseShaders) return null;
    const shader = { type, source: "", compiled: false, deleted: false };
    this.shaders.push(shader);
    return shader;
  }
  shaderSource(shader, source) {
    this.record("shaderSource", [shader, source]);
    shader.source = source;
  }
  compileShader(shader) {
    this.record("compileShader", [shader]);
    shader.compiled = !(shader.type === this.FRAGMENT_SHADER && shader.source.includes(this.options.failMarker));
  }
  getShaderParameter(shader, pname) {
    return pname === this.COMPILE_STATUS ? shader.compiled : null;
  }
  getShaderInfoLog(_shader) {
    return this.options.compileLog ?? "ERROR: 0:2: 'oops' : syntax error\n";
  }
  deleteShader(shader) {
    this.record("deleteShader", [shader]);
    shader.deleted = true;
  }
  createProgram() {
    this.record("createProgram", []);
    const program = { shaders: [], linked: false, deleted: false };
    this.programs.push(program);
    return program;
  }
  attachShader(program, shader) {
    this.record("attachShader", [program, shader]);
    program.shaders.push(shader);
  }
  linkProgram(program) {
    this.record("linkProgram", [program]);
    program.linked = !program.shaders.some((s) => s.source.includes(this.options.linkFailMarker));
  }
  getProgramParameter(program, pname) {
    return pname === this.LINK_STATUS ? program.linked : null;
  }
  getProgramInfoLog(_program) {
    return this.options.linkLog ?? "ERROR: Missing mainImage";
  }
  deleteProgram(program) {
    this.record("deleteProgram", [program]);
    program.deleted = true;
  }
  getUniformLocation(_program, name) {
    return this.options.missingUniforms?.includes(name) ? null : { name };
  }
  useProgram(program) {
    this.record("useProgram", [program]);
    this.program = program;
  }
  viewport(...args) {
    this.record("viewport", args);
    this.viewportBox = new Int32Array(args);
  }
  uniform1f(loc, x) {
    this.record("uniform1f", [loc, x]);
    if (loc.name === "iTime") this.time = x;
  }
  uniform1i(loc, x) {
    this.record("uniform1i", [loc, x]);
  }
  uniform2f(loc, ...v) {
    this.record("uniform2f", [loc, ...v]);
  }
  uniform3f(loc, ...v) {
    this.record("uniform3f", [loc, ...v]);
  }
  uniform4f(loc, ...v) {
    this.record("uniform4f", [loc, ...v]);
  }
  uniform2fv(loc, v) {
    this.record("uniform2fv", [loc, v]);
  }
  uniform3fv(loc, v) {
    this.record("uniform3fv", [loc, v]);
  }
  uniform4fv(loc, v) {
    this.record("uniform4fv", [loc, v]);
  }
  createTexture() {
    const texture = {
      id: this.textures.length,
      image: null,
      flipped: false,
      mipmapped: false,
      deleted: false
    };
    this.textures.push(texture);
    this.record("createTexture", [texture]);
    return texture;
  }
  deleteTexture(texture) {
    this.record("deleteTexture", [texture]);
    texture.deleted = true;
  }
  /** Every draw: the program, the texture on each unit, the texture drawn into (null for the canvas), and whether blending was on. */
  draws = [];
  unit = 0;
  units = {};
  program = null;
  blending = false;
  activeTexture(unit) {
    this.record("activeTexture", [unit]);
    this.unit = unit - this.TEXTURE0;
  }
  // State a host's context has, for checking that a pipeline puts it back.
  enabledCaps = /* @__PURE__ */ new Set();
  viewportBox = new Int32Array([0, 0, 300, 150]);
  vertexArray = null;
  blendFunc = [1, 0, 1, 0];
  writeMask = [true, true, true, true];
  clearValue = new Float32Array([0, 0, 0, 0]);
  premultiply = false;
  texParams = /* @__PURE__ */ new Map();
  getParameter(pname) {
    switch (pname) {
      case this.ACTIVE_TEXTURE:
        return this.TEXTURE0 + this.unit;
      case this.TEXTURE_BINDING_2D:
        return this.units[this.unit] ?? null;
      case this.DRAW_FRAMEBUFFER_BINDING:
        return this.framebuffers.get(this.DRAW_FRAMEBUFFER) ?? null;
      case this.READ_FRAMEBUFFER_BINDING:
        return this.framebuffers.get(this.READ_FRAMEBUFFER) ?? null;
      case this.VIEWPORT:
        return new Int32Array(this.viewportBox);
      case this.CURRENT_PROGRAM:
        return this.program;
      case this.VERTEX_ARRAY_BINDING:
        return this.vertexArray;
      case this.BLEND_SRC_RGB:
        return this.blendFunc[0];
      case this.BLEND_DST_RGB:
        return this.blendFunc[1];
      case this.BLEND_SRC_ALPHA:
        return this.blendFunc[2];
      case this.BLEND_DST_ALPHA:
        return this.blendFunc[3];
      case this.COLOR_WRITEMASK:
        return [...this.writeMask];
      case this.COLOR_CLEAR_VALUE:
        return new Float32Array(this.clearValue);
      case this.UNPACK_FLIP_Y_WEBGL:
        return this.flipY;
      case this.UNPACK_PREMULTIPLY_ALPHA_WEBGL:
        return this.premultiply;
      default:
        return null;
    }
  }
  isEnabled(cap) {
    return cap === this.BLEND ? this.blending : this.enabledCaps.has(cap);
  }
  bindVertexArray(vao) {
    this.record("bindVertexArray", [vao]);
    this.vertexArray = vao;
  }
  colorMask(...mask) {
    this.writeMask = mask;
  }
  isTexture(texture) {
    return this.textures.includes(texture) && !texture.deleted;
  }
  getTexParameter(_target, pname) {
    return (this.bound && this.texParams.get(this.bound)?.get(pname)) ?? 9986;
  }
  /** A snapshot of the state a pipeline in a host's context must put back. */
  hostState() {
    return {
      draw: this.framebuffers.get(this.DRAW_FRAMEBUFFER) ?? null,
      read: this.framebuffers.get(this.READ_FRAMEBUFFER) ?? null,
      viewport: [...this.viewportBox],
      program: this.program,
      unit: this.unit,
      units: Object.fromEntries(Object.entries(this.units).filter(([u, t]) => Number(u) < 16 && t != null)),
      vertexArray: this.vertexArray,
      enabled: [...this.enabledCaps].sort(),
      blending: this.blending,
      blendFunc: [...this.blendFunc],
      writeMask: [...this.writeMask],
      clear: [...this.clearValue],
      flipY: this.flipY,
      premultiply: this.premultiply
    };
  }
  bindTexture(target, texture) {
    this.record("bindTexture", [target, texture]);
    this.bound = texture;
    this.units[this.unit] = texture;
  }
  enable(cap) {
    this.record("enable", [cap]);
    if (cap === this.BLEND) this.blending = true;
    else this.enabledCaps.add(cap);
  }
  disable(cap) {
    this.record("disable", [cap]);
    if (cap === this.BLEND) this.blending = false;
    else this.enabledCaps.delete(cap);
  }
  blendFuncSeparate(...args) {
    this.record("blendFuncSeparate", args);
    this.blendFunc = args;
  }
  clearColor(...args) {
    this.record("clearColor", args);
    this.clearValue = new Float32Array(args);
  }
  clear(mask) {
    this.record("clear", [mask, this.framebuffers.get(this.DRAW_FRAMEBUFFER)?.texture ?? null]);
  }
  pixelStorei(pname, value) {
    this.record("pixelStorei", [pname, value]);
    if (pname === this.UNPACK_FLIP_Y_WEBGL) this.flipY = Boolean(value);
    if (pname === this.UNPACK_PREMULTIPLY_ALPHA_WEBGL) this.premultiply = Boolean(value);
  }
  texImage2D(...args) {
    this.record("texImage2D", args);
    if (!this.bound) return;
    this.bound.image = args.length === 6 ? args[5] : "1x1";
    this.bound.flipped = this.flipY;
  }
  generateMipmap(target) {
    this.record("generateMipmap", [target]);
    if (this.bound) this.bound.mipmapped = true;
  }
  framebuffers = /* @__PURE__ */ new Map();
  createFramebuffer() {
    const fb = { texture: null };
    this.record("createFramebuffer", [fb]);
    return fb;
  }
  deleteFramebuffer(fb) {
    this.record("deleteFramebuffer", [fb]);
  }
  bindFramebuffer(target, fb) {
    this.record("bindFramebuffer", [target, fb]);
    if (target === this.FRAMEBUFFER) {
      this.framebuffers.set(this.READ_FRAMEBUFFER, fb);
      this.framebuffers.set(this.DRAW_FRAMEBUFFER, fb);
    } else this.framebuffers.set(target, fb);
  }
  framebufferTexture2D(target, _attachment, _textarget, texture) {
    this.record("framebufferTexture2D", [target, texture]);
    const fb = this.framebuffers.get(target === this.FRAMEBUFFER ? this.DRAW_FRAMEBUFFER : target);
    if (fb) fb.texture = texture;
  }
  /** Copies the read framebuffer's texture into the draw one's, flipping it when the destination rows run downwards. */
  blitFramebuffer(...args) {
    this.record("blitFramebuffer", args);
    const from = this.framebuffers.get(this.READ_FRAMEBUFFER)?.texture;
    const to = this.framebuffers.get(this.DRAW_FRAMEBUFFER)?.texture;
    if (!from || !to) return;
    to.image = from.image;
    to.flipped = from.flipped !== args[5] > args[7];
  }
  texParameteri(target, pname, value) {
    this.record("texParameteri", [target, pname, value]);
    if (this.bound) {
      const params = this.texParams.get(this.bound) ?? /* @__PURE__ */ new Map();
      params.set(pname, value);
      this.texParams.set(this.bound, params);
    }
  }
  drawArrays(mode, first, count) {
    this.record("drawArrays", [mode, first, count]);
    this.draws.push({ program: this.program, textures: { ...this.units }, target: this.framebuffers.get(this.DRAW_FRAMEBUFFER)?.texture ?? null, blend: this.blending, caps: [...this.enabledCaps], vertexArray: this.vertexArray });
  }
  readPixels(x, y, width, height, _format, type, out) {
    this.record("readPixels", [x, y, width, height, type]);
    const pixel = this.options.pixel ?? ((_x, py) => [py, 0, 0, 255]);
    const scale = out instanceof Float32Array ? 1 / 255 : 1;
    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        out.set(pixel(px, py, this.time).map((v) => v * scale), (py * width + px) * 4);
      }
    }
  }
};
var asGl = (gl) => gl;

// src/testing/index.ts
function fake2d(canvas) {
  const calls = [];
  return new Proxy({ canvas, calls }, {
    get(target, name) {
      if (name in target) return target[name];
      return (...args) => void calls.push({ name: String(name), args });
    }
  });
}
function installFakeWebGl(options = {}) {
  const contexts = [];
  const byCanvas = /* @__PURE__ */ new WeakMap();
  const undo = [];
  function getContext(kind, attributes) {
    const existing = byCanvas.get(this);
    if (existing) return existing;
    let made = null;
    if (kind === "webgl2" && options.webgl !== false) {
      const gl = new FakeGl(options, attributes);
      Object.assign(gl, { canvas: this });
      contexts.push(gl);
      made = gl;
    } else if (kind === "2d") made = fake2d(this);
    if (made) byCanvas.set(this, made);
    return made;
  }
  const global = globalThis;
  const patch = (proto) => {
    if (!proto) return;
    const before = Object.getOwnPropertyDescriptor(proto, "getContext");
    Object.defineProperty(proto, "getContext", { value: getContext, configurable: true, writable: true });
    undo.push(() => before ? Object.defineProperty(proto, "getContext", before) : delete proto.getContext);
  };
  patch(global.HTMLCanvasElement?.prototype);
  if (typeof global.OffscreenCanvas === "function") patch(global.OffscreenCanvas.prototype);
  else {
    class FakeOffscreenCanvas {
      constructor(width, height) {
        this.width = width;
        this.height = height;
      }
      width;
      height;
      getContext = getContext;
    }
    global.OffscreenCanvas = FakeOffscreenCanvas;
    undo.push(() => delete global.OffscreenCanvas);
  }
  return {
    contexts,
    last() {
      const gl = contexts[contexts.length - 1];
      if (!gl) throw new Error("No WebGL2 context has been made yet.");
      return gl;
    },
    restore() {
      while (undo.length) undo.pop()();
    }
  };
}
export {
  FakeGl,
  asGl,
  installFakeWebGl
};
//# sourceMappingURL=index.js.map