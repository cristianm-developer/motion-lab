import { cpSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const labRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const dist = resolve(labRoot, 'assets/library/flair/dist');
const project = resolve(labRoot, 'evals/flair/hyperframes');
const localAsset = resolve(project, 'assets/flair');
const localGsap = resolve(project, 'assets/gsap');
const installedGsap = resolve(project, 'node_modules/gsap');

if (!existsSync(resolve(dist, 'index.js'))) {
  throw new Error('Flair is not built. Run `corepack pnpm exec tsup` in assets/library/flair first.');
}
if (!existsSync(resolve(installedGsap, 'dist/gsap.min.js'))) {
  throw new Error('GSAP is not installed here. Run `corepack pnpm install` in evals/flair/hyperframes first.');
}
mkdirSync(localAsset, { recursive: true });
mkdirSync(localGsap, { recursive: true });
cpSync(dist, localAsset, { recursive: true, force: true });
copyFileSync(resolve(installedGsap, 'dist/gsap.min.js'), resolve(localGsap, 'gsap.min.js'));
for (const name of ['LICENSE.md', 'LICENSE']) {
  if (existsSync(resolve(installedGsap, name))) copyFileSync(resolve(installedGsap, name), resolve(localGsap, name));
}
copyFileSync(resolve(project, 'licenses/GSAP-LICENSE-NOTICE.md'), resolve(localGsap, 'LICENSE-NOTICE.md'));
copyFileSync(resolve(labRoot, 'evals/flair/hyperframes-bridge.js'), resolve(project, 'bridge.js'));
console.log(`Prepared isolated HyperFrames test at ${project}`);
console.log(`Copied Flair build and GSAP into local project assets.`);
