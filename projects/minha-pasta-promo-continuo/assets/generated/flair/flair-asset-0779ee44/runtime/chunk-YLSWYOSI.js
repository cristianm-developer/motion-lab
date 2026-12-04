// src/catalog/shaders/region.ts
var regionControls = (centre = "0.5,0.6", size = "0.26,0.5", shape = 1, feather = 4, invertLabel = "Hide everything but the region") => `
uniform vec2 uCentre;      // @control min=0 max=1 default=${centre} label="Region centre"
uniform vec2 uSize;        // @control min=0 max=1 default=${size} label="Region size"
uniform int uShape;        // @control min=0 max=1 default=${shape} label="Region shape (0 box, 1 ellipse)"
uniform float uFeather;    // @control min=0 max=60 default=${feather} label="Edge softness (px)"
uniform bool uInvert;      // @control default=false label="${invertLabel}"`.trim();
var REGION = `
float region(vec2 fragCoord) {
  vec2 hs = max(0.5 * uSize * iResolution.xy, vec2(1.0));
  vec2 p = fragCoord - uCentre * iResolution.xy;
  float d;
  if (uShape == 0) {
    vec2 q = abs(p) - hs;
    d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  } else {
    d = (length(p / hs) - 1.0) * min(hs.x, hs.y);
  }
  float m = 1.0 - smoothstep(-0.5 * uFeather - 0.5, 0.5 * uFeather + 0.5, d);
  return uInvert ? 1.0 - m : m;
}`.trim();
var pairRegionControls = (centre, spacing, size, feather, what) => `
uniform vec2 uCentre;      // @control min=0 max=1 default=${centre} label="${what} centre (between the two)"
uniform float uSpacing;    // @control min=0 max=0.5 default=${spacing} label="${what} spacing (from the centre)"
uniform vec2 uSize;        // @control min=0 max=1 default=${size} label="${what} size (each)"
uniform float uFeather;    // @control min=0 max=120 default=${feather} label="Edge softness (px)"`.trim();
var PAIR_REGION = `
vec2 pairLocal(vec2 fragCoord) {
  vec2 hs = max(0.5 * uSize * iResolution.xy, vec2(1.0));
  vec2 p = fragCoord - uCentre * iResolution.xy;
  p.x = abs(p.x) - uSpacing * iResolution.x;
  return p / hs;
}
float pairRegion(vec2 fragCoord) {
  vec2 hs = max(0.5 * uSize * iResolution.xy, vec2(1.0));
  float d = (length(pairLocal(fragCoord)) - 1.0) * min(hs.x, hs.y);
  return 1.0 - smoothstep(-0.5 * uFeather - 0.5, 0.5 * uFeather + 0.5, d);
}`.trim();

export {
  regionControls,
  REGION,
  pairRegionControls,
  PAIR_REGION
};
//# sourceMappingURL=chunk-YLSWYOSI.js.map