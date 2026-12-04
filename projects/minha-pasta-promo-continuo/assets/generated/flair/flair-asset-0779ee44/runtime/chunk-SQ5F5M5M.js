// src/vector/layout.ts
var ALIGN_FACTORS = {
  topLeft: [0, 0],
  topCenter: [0.5, 0],
  topRight: [1, 0],
  centerLeft: [0, 0.5],
  center: [0.5, 0.5],
  centerRight: [1, 0.5],
  bottomLeft: [0, 1],
  bottomCenter: [0.5, 1],
  bottomRight: [1, 1]
};
function computeBoxFit(src, dst, fit = "contain", alignment = "center") {
  const [, , srcW, srcH] = src;
  const [dstX, dstY, dstW, dstH] = dst;
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    return { box: dst, scaleX: 1, scaleY: 1, dx: 0, dy: 0 };
  }
  let scaleX = dstW / srcW;
  let scaleY = dstH / srcH;
  switch (fit) {
    case "fill":
      break;
    case "contain": {
      const s = Math.min(scaleX, scaleY);
      scaleX = s;
      scaleY = s;
      break;
    }
    case "cover": {
      const s = Math.max(scaleX, scaleY);
      scaleX = s;
      scaleY = s;
      break;
    }
    case "none":
      scaleX = 1;
      scaleY = 1;
      break;
    case "scale-down": {
      const s = Math.min(1, Math.min(scaleX, scaleY));
      scaleX = s;
      scaleY = s;
      break;
    }
  }
  const fittedW = srcW * scaleX;
  const fittedH = srcH * scaleY;
  const [alignX, alignY] = ALIGN_FACTORS[alignment] ?? [0.5, 0.5];
  const outX = dstX + (dstW - fittedW) * alignX;
  const outY = dstY + (dstH - fittedH) * alignY;
  const dx = outX - src[0] * scaleX;
  const dy = outY - src[1] * scaleY;
  return {
    box: [outX, outY, fittedW, fittedH],
    scaleX,
    scaleY,
    dx,
    dy
  };
}
function layoutStack(sizes, options = {}) {
  const direction = options.direction ?? "column";
  const gap = options.gap ?? 0;
  const padding = options.padding ?? 0;
  let currentX = (options.startX ?? 0) + padding;
  let currentY = (options.startY ?? 0) + padding;
  const boxes = [];
  for (const item of sizes) {
    boxes.push([currentX, currentY, item.width, item.height]);
    if (direction === "row") {
      currentX += item.width + gap;
    } else {
      currentY += item.height + gap;
    }
  }
  return boxes;
}

// src/vector/converters.ts
function remap(value, inMin, inMax, outMin, outMax, clamp = false) {
  if (inMax === inMin) return outMin;
  const progress = (value - inMin) / (inMax - inMin);
  let res = outMin + progress * (outMax - outMin);
  if (clamp) {
    const low = Math.min(outMin, outMax);
    const high = Math.max(outMin, outMax);
    res = Math.max(low, Math.min(high, res));
  }
  return res;
}
function stepVariant(progress, steps) {
  if (steps.length === 0) return void 0;
  if (progress <= 0) return steps[0];
  if (progress >= 1) return steps[steps.length - 1];
  const idx = Math.floor(progress * steps.length);
  return steps[Math.min(idx, steps.length - 1)];
}
function formatUnit(value, format = "number", options = {}) {
  const decimals = options.decimals ?? (format === "percent" ? 0 : 2);
  switch (format) {
    case "number": {
      const formatted = value.toFixed(decimals);
      return options.template ? options.template.replace("{n}", formatted) : formatted;
    }
    case "percent": {
      const pct = (value * (options.decimals !== void 0 ? 100 : 100)).toFixed(decimals);
      return options.template ? options.template.replace("{n}", pct) : `${pct}%`;
    }
    case "currency": {
      const sym = options.currency ?? "$";
      const amt = value.toFixed(decimals);
      return `${sym}${amt}`;
    }
    case "timecode": {
      const totalSeconds = Math.max(0, Math.floor(value));
      const mins = Math.floor(totalSeconds / 60);
      const secs = totalSeconds % 60;
      return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
  }
}

export {
  computeBoxFit,
  layoutStack,
  remap,
  stepVariant,
  formatUnit
};
//# sourceMappingURL=chunk-SQ5F5M5M.js.map