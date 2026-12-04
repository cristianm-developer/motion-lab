import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateFlairAssets } from './generate-assets.mjs';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const port = Number(process.env.FLAIR_EVAL_PORT || 4178);
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2',
};

createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/generate') {
    try {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 24_000) throw new Error('La configuración excede el tamaño permitido.');
      }
      const result = await generateFlairAssets(JSON.parse(body), root);
      res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify({ ...result, relativePath: result.relativePath }));
    } catch (error) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: error instanceof SyntaxError ? 'El formulario produjo una configuración inválida.' : error.message }));
    }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end('Method not allowed');
    return;
  }
  const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  const requested = pathname === '/' ? '/evals/flair/' : pathname;
  const file = resolve(root, `.${requested}`);
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  let target = file;
  try {
    if (statSync(target).isDirectory()) target = resolve(target, 'index.html');
    if (!statSync(target).isFile()) throw new Error('not a file');
  } catch {
    res.writeHead(404).end('Not found');
    return;
  }
  res.writeHead(200, {
    'Content-Type': mime[extname(target)] || 'application/octet-stream',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') { res.end(); return; }
  createReadStream(target).pipe(res);
}).listen(port, '127.0.0.1', () => {
  console.log(`Flair asset generator: http://127.0.0.1:${port}/evals/flair/`);
  console.log('Serves local workspace files and writes animated asset packages under assets/generated/flair; no remote APIs or CDN assets are used.');
});
