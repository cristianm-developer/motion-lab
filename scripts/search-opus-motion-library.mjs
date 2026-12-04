import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = path.join(root, 'assets/library/opus-motion-library/hyperframes/catalog-index.json');
const args = process.argv.slice(2);
const typeIndex = args.indexOf('--type');
const type = typeIndex >= 0 ? args[typeIndex + 1] : null;
const query = args.filter((arg, i) => arg !== '--type' && i !== typeIndex + 1 && arg !== '--json').join(' ').trim().toLowerCase();
if (!fs.existsSync(indexPath)) throw new Error('Índice inexistente. Ejecuta: node scripts/index-opus-motion-library.mjs');
const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const tokens = query.split(/\s+/).filter(Boolean);
const results = index.records.filter((r) => (!type || r.type === type) && tokens.every((token) => JSON.stringify(r).toLowerCase().includes(token))).slice(0, 50);
if (args.includes('--json')) console.log(JSON.stringify(results, null, 2));
else {
  console.log(`${results.length} resultados${type ? ` (${type})` : ''} para "${query}"`);
  for (const r of results) console.log(`${r.type.padEnd(10)} ${r.id.padEnd(30)} ${r.title ?? ''}\n           ${r.file ?? ''}\n           ${r.description ?? r.useFor ?? ''}`);
}
