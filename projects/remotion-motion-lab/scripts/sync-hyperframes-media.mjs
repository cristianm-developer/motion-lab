import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = dirname(fileURLToPath(import.meta.url));
const source = join(projectDir, '..', 'renders', 'motion-lab.mp4');
const destination = join(projectDir, '..', 'hyperframes', 'assets', 'motion-lab.mp4');

if (!existsSync(source)) {
  throw new Error('Remotion render not found. Run `corepack pnpm render` first.');
}

mkdirSync(dirname(destination), { recursive: true });
copyFileSync(source, destination);
console.log(`Synced Remotion render to ${destination}`);
