import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lib = path.join(root, 'assets/library/opus-motion-library');
const motions = JSON.parse(fs.readFileSync(path.join(lib, 'catalog.json'), 'utf8'));
const transitions = JSON.parse(fs.readFileSync(path.join(lib, 'transitions.json'), 'utf8'));
const styles = JSON.parse(fs.readFileSync(path.join(lib, 'styles.json'), 'utf8'));
const recipes = fs.readdirSync(path.join(lib, 'recipes')).filter((f) => f.endsWith('.json')).map((f) => {
  const data = JSON.parse(fs.readFileSync(path.join(lib, 'recipes', f), 'utf8'));
  return {id: data.id ?? path.basename(f, '.json'), title: data.title ?? data.name ?? path.basename(f, '.json'), description: data.description ?? '', file: `recipes/${f}`};
});
const records = [
  ...motions.map((m) => ({type: 'motion', ...m})),
  ...Object.entries(transitions).map(([id, durationInFrames]) => ({type: 'transition', id, title: id.replaceAll(':', ' / ').replaceAll('-', ' '), durationInFrames, description: 'Remotion scene transition', tags: ['transition', id]})),
  ...(Array.isArray(styles) ? styles : Object.entries(styles).map(([id, value]) => ({id, ...(typeof value === 'object' ? value : {})}))).map((s) => ({type: 'style', ...s})),
  ...recipes.map((r) => ({type: 'recipe', ...r, tags: ['recipe']})),
];
const output = path.join(lib, 'hyperframes/catalog-index.json');
fs.mkdirSync(path.dirname(output), {recursive: true});
fs.writeFileSync(output, `${JSON.stringify({source: 'GovinduSasanka/opus-motion-library', version: JSON.parse(fs.readFileSync(path.join(lib, 'package.json'), 'utf8')).version, generatedAt: 'deterministic-build', counts: Object.fromEntries(['motion', 'transition', 'style', 'recipe'].map((type) => [type, records.filter((r) => r.type === type).length])), records}, null, 2)}\n`);
console.log(`Indexed ${records.length} records: ${motions.length} motions, ${Object.keys(transitions).length} transitions, ${Array.isArray(styles) ? styles.length : Object.keys(styles).length} styles, ${recipes.length} recipes.`);
