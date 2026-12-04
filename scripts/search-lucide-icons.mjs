import { readFile } from "node:fs/promises";

const query = process.argv.slice(2).join(" ").trim().toLowerCase();
if (!query) {
  console.error("Usage: node scripts/search-lucide-icons.mjs <term...>");
  process.exit(2);
}

const indexPath = new URL("../assets/library/icons/lucide/index.json", import.meta.url);
const index = JSON.parse(await readFile(indexPath, "utf8"));
const terms = query.split(/\s+/).filter(Boolean);
const matches = index.icons
  .map((icon) => {
    const haystack = `${icon.name} ${icon.tags.join(" ")}`.toLowerCase();
    const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
    return { icon, score };
  })
  .filter(({ score }) => score === terms.length)
  .sort((a, b) => a.icon.name.localeCompare(b.icon.name))
  .slice(0, 40);

if (!matches.length) {
  console.log("No matching Lucide icon in the local index.");
  process.exit(0);
}

for (const { icon } of matches) {
  console.log(`${icon.name}\tassets/library/icons/lucide/${icon.file}`);
}
if (index.icons.filter((icon) => terms.every((term) => `${icon.name} ${icon.tags.join(" ")}`.toLowerCase().includes(term))).length > matches.length) {
  console.log("(Showing the first 40 matches.)");
}
