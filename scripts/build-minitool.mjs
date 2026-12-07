// Builds the minitool package: classic scripts only, no inline script, no fetch, no GLB/zip, ES2017 / Chrome 61.
// The same output is also the web build (the poster, the data files and the engine are all plain static files).
import { readFile, writeFile, mkdir, rm, copyFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
// Output directory: an explicit argument, otherwise the git-ignored <repo>/dist.
const out = (process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../dist/', import.meta.url))) + '/';
const NL = String.fromCharCode(10);

// three r187 tracks GPU resources with FinalizationRegistry / WeakRef; Chrome 61 has neither. The stubs keep the
// bookkeeping correct for a scene with a fixed, small set of geometries, where nothing is ever garbage collected.
const SHIMS = [
  'if(typeof FinalizationRegistry==="undefined"){window.FinalizationRegistry=function(){this.register=function(){};this.unregister=function(){};};}',
  'if(typeof WeakRef==="undefined"){window.WeakRef=function(v){this.deref=function(){return v;};};}',
].join('');

const ENTRY = [
  "import { startScene } from './scene.js';",
  'startScene().then(() => {',
  "  window.__sceneBoot.stage('frame');",
  '  requestAnimationFrame(() => requestAnimationFrame(() => window.__sceneBoot.ready()));',
  '}).catch(window.__sceneBoot.fail);',
].join(NL);

const common = { absWorkingDir: root, bundle: true, format: 'iife', target: ['es2017', 'chrome61'], minify: true, legalComments: 'none', charset: 'utf8' };

execFileSync('node', ['scripts/pack-hero.mjs'], { cwd: root, stdio: 'inherit' });
execFileSync('python3', ['scripts/pack-flora.py'], { cwd: root, stdio: 'inherit' });

await rm(out, { recursive: true, force: true });
await mkdir(out + 'assets', { recursive: true });

await build({ ...common, stdin: { contents: ENTRY, resolveDir: root, sourcefile: 'entry.js' }, outfile: out + 'app.js',
  alias: { papercraft: root, three: root + 'vendor/three-lite.js' }, banner: { js: SHIMS } });
await build({ ...common, entryPoints: ['boot-source.js'], outfile: out + 'boot.js' });
await build({ ...common, entryPoints: ['extras-source.js'], outfile: out + 'extras.js' });

for (const name of ['hero-geom.js', 'flora-data.js', 'hero-basecolor.webp', 'flora-atlas.webp']) {
  await copyFile(root + 'assets/packed/' + name, out + 'assets/' + name);
}
for (const name of ['poster-portrait.webp', 'poster-landscape.webp']) {
  const from = root + 'assets/packed/' + name;
  if (existsSync(from)) await copyFile(from, out + name);
  else console.warn('missing ' + name + ': run tools/make-posters.mjs against this build first');
}

const css = await readFile(root + 'style.css', 'utf8');
const page = (await readFile(root + 'index.template.html', 'utf8')).replace('<!-- INLINE_STYLE -->', () => '<style>' + css + '</style>');
await writeFile(out + 'index.html', page);

// Report: raw and gzipped bytes per file, and the package total.
const { readdir } = await import('node:fs/promises');
const walk = async (dir, prefix = '') => {
  const rows = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix + entry.name;
    if (entry.isDirectory()) rows.push(...await walk(dir + entry.name + '/', rel + '/'));
    else rows.push(rel);
  }
  return rows;
};
let raw = 0, gz = 0;
for (const rel of (await walk(out)).sort()) {
  const bytes = await readFile(out + rel), g = gzipSync(bytes, { level: 9 }).length;
  raw += bytes.length; gz += g;
  console.log(String(rel).padEnd(28) + String(bytes.length).padStart(9) + ' ' + String(g).padStart(8));
}
console.log('total'.padEnd(28) + String(raw).padStart(9) + ' ' + String(gz).padStart(8));