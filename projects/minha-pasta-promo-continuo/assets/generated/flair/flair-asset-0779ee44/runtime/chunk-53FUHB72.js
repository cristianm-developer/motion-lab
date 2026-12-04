// src/shader/background.ts
var BACKGROUND = /^\s*uniform\s+vec3\s+uBackground\s*;\s*\/\/\s*@control\b[^\n]*\bcolor\b/m;
var MAIN_IMAGE = /\bmainImage\b/g;
var BACKGROUND_OPACITY_CONTROL = "uBackgroundAlpha";
var KEY = `
vec4 flair_backgroundOpacity(vec4 c, vec3 bg, float opacity) {
  if (opacity >= 1.0) return c;
  vec3 d = clamp(c.rgb, 0.0, 1.0) - bg;
  vec3 room = mix(bg, 1.0 - bg, step(0.0, d));
  vec3 k = abs(d) / max(room, vec3(1e-4));
  float a = clamp(max(k.r, max(k.g, k.b)), 0.0, 1.0);
  vec3 fg = a > 0.0 ? bg + d / a : bg;
  float alpha = a + opacity * (1.0 - a);
  vec3 col = alpha > 0.0 ? (fg * a + bg * opacity * (1.0 - a)) / alpha : bg;
  return vec4(col, alpha * c.a);
}
uniform float uBackgroundAlpha; // @control min=0 max=1 default=1 label="Background opacity"
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  flair_opaqueImage(fragColor, fragCoord);
  fragColor = flair_backgroundOpacity(fragColor, uBackground, uBackgroundAlpha);
}`;
function takesBackgroundOpacity(source) {
  return BACKGROUND.test(source) && !source.includes(BACKGROUND_OPACITY_CONTROL) && /\bvoid\s+mainImage\s*\(/.test(source);
}
function withBackgroundOpacity(source) {
  if (!takesBackgroundOpacity(source)) return source;
  return `${source.replace(MAIN_IMAGE, "flair_opaqueImage").trimEnd()}
${KEY}
`;
}

export {
  BACKGROUND_OPACITY_CONTROL,
  takesBackgroundOpacity,
  withBackgroundOpacity
};
//# sourceMappingURL=chunk-53FUHB72.js.map