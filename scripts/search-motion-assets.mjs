import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = path.join(root, 'assets/library/motion-assets-index.json');
const args = process.argv.slice(2);
const option = args.indexOf('--type');
const type = option >= 0 ? args[option + 1] : null;
const query = args.filter((arg, i) => arg !== '--type' && i !== option + 1 && arg !== '--json').join(' ').trim().toLowerCase();
if (!fs.existsSync(indexPath)) throw new Error('Índice inexistente. Ejecuta: npm run index:motion-assets');
const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const tokens = query.split(/\s+/).filter(Boolean);
const results = index.records.filter((record) => (!type || record.type === type) && tokens.every((token) => JSON.stringify(record).toLowerCase().includes(token))).slice(0, 50);
if (args.includes('--json')) console.log(JSON.stringify(results, null, 2));
else {
  console.log(`${results.length} resultados${type ? ` (${type})` : ''} para "${query}"; índice completo: ${index.total}`);
  for (const record of results) {
    const description = (record.description ?? record.useFor ?? '').replace(/\s+/g, ' ');
    console.log(`${record.type.padEnd(15)} ${record.id.padEnd(30)} ${record.title ?? ''}\n${(record.sourceName ?? record.sourceId ?? '').padStart(15)}  ${record.file ?? record.port ?? ''}\n${' '.repeat(15)}  ${description.slice(0, 220)}`);
  }
}
