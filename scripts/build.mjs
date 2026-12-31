import { readdirSync, rmSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import * as esbuild from 'esbuild';

const watch = process.argv.includes('--watch');
const publicDir = new URL('../public/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

function cleanOldChunks() {
  for (const name of readdirSync(publicDir)) {
    if (/^chunk-[A-Za-z0-9_-]+\.js(\.map)?$/.test(name)) {
      rmSync(join(publicDir, name), { force: true });
    }
  }
}

function reportSizes(files) {
  for (const file of files) {
    const raw = readFileSync(file);
    const gz = gzipSync(raw);
    const short = file.replace(/.*[/\\]public[/\\]/, 'public/');
    console.log(`${short.padEnd(28)} ${(raw.length / 1024).toFixed(1).padStart(7)} KB raw | ${(gz.length / 1024).toFixed(1).padStart(6)} KB gzip`);
  }
}

cleanOldChunks();

const jsOptions = {
  entryPoints: ['src/app.js'],
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: ['es2020'],
  outdir: 'public',
  entryNames: '[name]',
  chunkNames: 'chunk-[hash]',
  legalComments: 'none',
  metafile: true
};

const cssOptions = {
  entryPoints: ['src/styles.css'],
  bundle: true,
  minify: true,
  outfile: 'public/styles.css',
  external: ['*.png', '*.jpg', '*.svg', '*.woff2'],
  legalComments: 'none',
  metafile: true
};

if (watch) {
  const [jsCtx, cssCtx] = await Promise.all([esbuild.context(jsOptions), esbuild.context(cssOptions)]);
  await Promise.all([jsCtx.watch(), cssCtx.watch()]);
  console.log('Watching src/ for changes…');
} else {
  const [jsRes, cssRes] = await Promise.all([esbuild.build(jsOptions), esbuild.build(cssOptions)]);
  const jsFiles = Object.keys(jsRes.metafile.outputs).filter(f => f.endsWith('.js')).sort();
  const cssFiles = Object.keys(cssRes.metafile.outputs).filter(f => f.endsWith('.css')).sort();
  reportSizes([...jsFiles, ...cssFiles]);
  const totalJsRaw = jsFiles.reduce((s, f) => s + statSync(f).size, 0);
  console.log(`Built ${jsFiles.length} JS file(s) (${(totalJsRaw / 1024).toFixed(1)} KB total raw) + CSS.`);
}
