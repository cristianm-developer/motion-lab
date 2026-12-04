import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const library = path.join(root, 'assets/library');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const titleFromSlug = (slug) => slug.split('-').map((part) => part[0]?.toUpperCase() + part.slice(1)).join(' ');
const intro = (file) => {
  if (!fs.existsSync(file)) return '';
  const blocks = fs.readFileSync(file, 'utf8').split(/\r?\n\s*\r?\n/);
  const block = blocks.find((value) => {
    const text = value.trim();
    return text && !/^#|^!\[|^```|^\||^[-*]\s|^>/.test(text);
  });
  return (block ?? '').trim().replace(/\s+/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').slice(0, 600);
};
const listDirs = (folder) => fs.readdirSync(folder, {withFileTypes: true}).filter((entry) => entry.isDirectory() && !entry.name.startsWith('.')).map((entry) => entry.name).sort();

const opusPath = path.join(library, 'opus-motion-library/hyperframes/catalog-index.json');
const opus = readJson(opusPath);
const records = opus.records.map((record) => ({...record, sourceId: 'opus-motion-library', sourceName: 'Opus Motion Library'}));

const patternsRoot = path.join(library, 'motion-patterns/patterns');
for (const slug of listDirs(patternsRoot)) {
  const folder = path.join(patternsRoot, slug);
  const metaFile = path.join(folder, 'meta.json');
  const meta = fs.existsSync(metaFile) ? readJson(metaFile) : {};
  records.push({
    id: meta.slug ?? slug,
    type: 'pattern',
    title: meta.name ?? titleFromSlug(slug),
    description: meta.summary ?? intro(path.join(folder, 'README.md')),
    category: meta.category,
    tech: meta.tech ?? [],
    trigger: meta.trigger,
    reducedMotion: meta.reduced_motion,
    relation: meta.relation,
    sourceId: 'motion-patterns',
    sourceName: 'Motion Patterns',
    file: `assets/library/motion-patterns/patterns/${slug}`,
    metaFile: `assets/library/motion-patterns/patterns/${slug}/meta.json`,
    tags: [slug, ...(meta.category ? [meta.category] : []), ...(meta.tech ?? [])],
  });
}

const freeRoot = path.join(library, 'free-gsap-effects');
const effectSlugs = new Set(['3d-card-flip', 'css-scroll-reveal', 'hover-underline', 'image-clip-reveal', 'parallax-hero', 'scroll-progress', 'scroll-text-highlight', 'spotlight-background', 'tailwind-class-playground', 'typewriter-text']);
const templateSlugs = new Set(['charity-campaign-template', 'link-in-bio-template', 'observatory-template', 'online-cv-template', 'qr-menu-template', 'resume-template', 'sticker-link-in-bio-template', 'waitlist-page-template']);
const skillSlugs = new Set(['skills']);
for (const slug of listDirs(freeRoot)) {
  const folder = path.join(freeRoot, slug);
  const readme = path.join(folder, 'README.md');
  const type = skillSlugs.has(slug) ? 'skill' : templateSlugs.has(slug) ? 'template' : effectSlugs.has(slug) ? 'effect' : 'component';
  records.push({
    id: slug,
    type,
    title: titleFromSlug(slug),
    description: intro(readme) || intro(path.join(folder, 'START-HERE-AI.md')),
    sourceId: 'free-gsap-effects',
    sourceName: 'Free GSAP Effects',
    license: 'MIT',
    file: `assets/library/free-gsap-effects/${slug}`,
    tags: slug.split('-'),
  });
}

const ported = readJson(path.join(library, 'ported-motion-effects/catalog.json'));
for (const item of ported.effects) {
  records.push({
    ...item,
    type: 'ported-effect',
    title: titleFromSlug(item.id),
    description: `Local deterministic video adaptation of ${item.sourceItem}.`,
    sourceId: item.source,
    sourceName: item.source === 'rujilabs-motion-patterns' ? 'Motion Patterns' : 'Free GSAP Effects',
  });
}

const output = path.join(library, 'motion-assets-index.json');
const counts = Object.fromEntries([...new Set(records.map((record) => record.type))].sort().map((type) => [type, records.filter((record) => record.type === type).length]));
fs.writeFileSync(output, `${JSON.stringify({version: 1, counts, total: records.length, records}, null, 2)}\n`);
console.log(`Indexed ${records.length} local motion assets: ${JSON.stringify(counts)}`);
