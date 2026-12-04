// src/motion/params.ts
function distance(a, b) {
  const [s, t] = [a.toLowerCase(), b.toLowerCase()];
  const d = Array.from({ length: s.length + 1 }, (_, i) => Array.from({ length: t.length + 1 }, (_2, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= s.length; i++)
    for (let j = 1; j <= t.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && s[i - 1] === t[j - 2] && s[i - 2] === t[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[s.length][t.length];
}
function closest(word, options, limit = 3) {
  const w = word.toLowerCase();
  const scored = options.map((o) => {
    const tail = o.toLowerCase().split(/[.@-]/).pop();
    const d = Math.min(distance(w, o), distance(w, tail));
    const contains = o.toLowerCase().includes(w) || w.length > 2 && w.includes(tail);
    return { o, d: contains ? Math.min(d, 1) : d };
  }).filter(({ o, d }) => d <= Math.max(2, Math.floor(Math.min(w.length, o.length) / 3))).sort((x, y) => x.d - y.d);
  return scored.slice(0, limit).map((s) => s.o);
}
function didYouMean(word, options) {
  const near = closest(word, options);
  if (!near.length) return "";
  return ` Did you mean ${near.map((o) => `"${o}"`).join(" or ")}?`;
}
var sentence = (text) => /[.?!]$/.test(text) ? text : `${text}.`;
var HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
function paramProblem(param, value) {
  const name = `\`${param.name}\``;
  switch (param.type) {
    case "float":
    case "int": {
      const range = param.min !== void 0 && param.max !== void 0 ? ` from ${param.min} to ${param.max}` : param.min !== void 0 ? `, ${param.min} or more` : "";
      const what = param.type === "int" ? "a whole number" : "a number";
      if (typeof value !== "number" || !Number.isFinite(value) || param.type === "int" && !Number.isInteger(value))
        return `${name} is ${what}${range}; it was given ${JSON.stringify(value)}`;
      if (param.min !== void 0 && value < param.min || param.max !== void 0 && value > param.max)
        return `${name} is ${what}${range}; ${value} is out of range`;
      return void 0;
    }
    case "bool":
      return typeof value === "boolean" ? void 0 : `${name} is true or false; it was given ${JSON.stringify(value)}`;
    case "color":
      return typeof value === "string" && HEX.test(value.trim()) ? void 0 : `${name} is a colour written #rrggbb; it was given ${JSON.stringify(value)}`;
    case "text":
      return typeof value === "string" ? void 0 : `${name} is text; it was given ${JSON.stringify(value)}`;
    case "enum":
      return typeof value === "string" && param.options.includes(value) ? void 0 : `${name} is one of ${param.options.map((o) => `"${o}"`).join(", ")}; it was given ${JSON.stringify(value)}.${typeof value === "string" ? didYouMean(value, param.options) : ""}`;
  }
}
function resolveParams(descriptor, params) {
  if (params !== void 0 && (params === null || typeof params !== "object" || Array.isArray(params)))
    return { ok: false, problems: ["`params` is an object of parameter values by name"] };
  const given = params ?? {};
  const names = descriptor.params.map((p) => p.name);
  const problems = [];
  for (const key of Object.keys(given)) {
    if (given[key] === void 0 || names.includes(key)) continue;
    problems.push(
      names.length ? `${descriptor.id} has no parameter "${key}"; it takes ${names.map((n) => `"${n}"`).join(", ")}.${didYouMean(key, names)}` : `${descriptor.id} takes no parameters; leave out "${key}"`
    );
  }
  const values = {};
  for (const param of descriptor.params) {
    const value = given[param.name];
    if (value === void 0) {
      values[param.name] = param.default;
      continue;
    }
    const problem = paramProblem(param, value);
    if (problem) problems.push(problem);
    else values[param.name] = param.type === "color" ? value.trim().toLowerCase() : value;
  }
  return problems.length ? { ok: false, problems } : { ok: true, values };
}

export {
  didYouMean,
  sentence,
  resolveParams
};
//# sourceMappingURL=chunk-27K5MRB7.js.map