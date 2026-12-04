// src/skills.ts
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
var FLAIR_SKILLS = [
  { name: "flair-use", description: "Finding catalog effects and putting them on a page, in React or Svelte, in a scene or a recording, and checking the result." },
  { name: "flair-author", description: "Writing custom shader and vector effects: declared controls, presets, and checking them with `flair controls`." }
];
var DEFAULT_SKILLS_DIR = ".claude/skills";
function skillsSource() {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (; ; ) {
    const candidate = path.join(dir, "skills");
    if (FLAIR_SKILLS.every((s) => fs.existsSync(path.join(candidate, s.name, "SKILL.md")))) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error("Flair's skills folder is missing from the package; reinstall @pixerate/flair.");
    dir = parent;
  }
}
function filesUnder(dir, prefix = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? filesUnder(path.join(dir, entry.name), rel) : entry.isFile() ? [rel] : [];
  }).sort();
}
function installSkills(options = {}) {
  const names = FLAIR_SKILLS.map((s) => s.name);
  if (options.dir !== void 0 && (typeof options.dir !== "string" || !options.dir.trim()))
    throw new Error(`The skills folder must be a path, like ${DEFAULT_SKILLS_DIR}; it was ${JSON.stringify(options.dir)}.`);
  const wanted = options.skills?.length ? [...new Set(options.skills)] : names;
  const unknown = wanted.filter((s) => !names.includes(s));
  if (unknown.length)
    throw new Error(`There is no skill ${unknown.map((s) => `"${s}"`).join(", ")}; Flair ships ${names.join(" and ")}.`);
  const dir = path.resolve(options.cwd ?? process.cwd(), options.dir ?? DEFAULT_SKILLS_DIR);
  const blocked = [dir, ...wanted.map((s) => path.join(dir, s))].find((p) => fs.existsSync(p) && !fs.statSync(p).isDirectory());
  if (blocked) throw new Error(`${blocked} is a file, not a folder; pick another --dir or move it.`);
  const source = skillsSource();
  const files = [];
  for (const skill of wanted) {
    for (const rel of filesUnder(path.join(source, skill))) {
      const from = path.join(source, skill, rel);
      const to = path.join(dir, skill, rel);
      const content = fs.readFileSync(from);
      const existing = fs.existsSync(to) ? fs.readFileSync(to) : void 0;
      const status = existing === void 0 ? "added" : existing.equals(content) ? "unchanged" : "updated";
      if (status !== "unchanged") {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.writeFileSync(to, content);
      }
      files.push({ file: `${skill}/${rel}`, status });
    }
  }
  return { dir, skills: wanted, files };
}

export {
  FLAIR_SKILLS,
  DEFAULT_SKILLS_DIR,
  skillsSource,
  installSkills
};
//# sourceMappingURL=chunk-ISPYMIJA.js.map