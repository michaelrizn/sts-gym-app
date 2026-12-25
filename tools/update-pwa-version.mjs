// Deterministic release manifest. Runs at the end of tools/build.mjs;
// may also be run after changing only static assets.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const hash = createHash('sha256');
async function walk(relative = '') {
  const entries = await readdir(join(root, relative), { withFileTypes: true });
  for (const entry of entries.sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    const path = relative ? relative + '/' + entry.name : entry.name;
    if (entry.name.startsWith('.') || ['tools', 'docs', 'node_modules'].includes(path) || path === 'pwa-version.json') continue;
    if (entry.isDirectory()) await walk(path);
    else if (/\.(html|js|css|json|webmanifest|webp|png|svg|glb|gltf|jpg|jpeg|wasm|bin|woff2?)$/.test(path)) {
      hash.update(path + '\0');
      hash.update(await readFile(join(root, path)));
      hash.update('\0');
    }
  }
}
await walk();
const version = hash.digest('hex').slice(0,16);
await writeFile(join(root, 'pwa-version.json'), JSON.stringify({version}) + '\n');
console.log('PWA release ' + version);
