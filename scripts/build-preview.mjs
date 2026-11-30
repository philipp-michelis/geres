// Baut eine EINZELNE HTML-Datei (alles inline, relative Pfade, ohne Service Worker) zum schnellen
// Ansehen, z. B. in einer Cloud-Umgebung ohne Server. Das ist KEINE Veröffentlichung und hat keinen
// Offline-Betrieb; der Lernstand liegt – falls der Betrachter IndexedDB erlaubt – im Browser, sonst
// weist die App ehrlich darauf hin, dass nicht gespeichert wird.
// Aufruf: npm run build:preview  →  dist-preview/geres-vorschau.html
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = 'dist-preview';
execFileSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir'], {
  stdio: 'inherit',
  env: { ...process.env, GERES_BASE: './', GERES_PREVIEW: '1' },
});

let html = readFileSync(join(out, 'index.html'), 'utf8');
const assets = readdirSync(join(out, 'assets'));
const read = (name) => readFileSync(join(out, 'assets', name), 'utf8');

// Skripte inline (die </script>-Folge im Code wird maskiert)
html = html.replace(/<script type="module" crossorigin src="\.\/assets\/([^"]+)"><\/script>/g, (_m, file) => {
  if (!assets.includes(file)) throw new Error(`Asset fehlt: ${file}`);
  return `<script type="module">${read(file).replace(/<\/script/gi, '<\\/script')}</script>`;
});
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/assets\/([^"]+)">/g, (_m, file) => `<style>${read(file)}</style>`);
// Symbole/Manifest gibt es in der Einzeldatei nicht
html = html.replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g, '');
const svg = readFileSync('public/icons/icon.svg', 'utf8');
html = html.replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`);

if (/src="\.\/assets|href="\.\/assets/.test(html)) throw new Error('Es verweisen noch externe Assets.');
writeFileSync(join(out, 'geres-vorschau.html'), html);
console.log(`geschrieben: ${out}/geres-vorschau.html (${(html.length / 1024).toFixed(0)} KB)`);

// Fragment ohne <html>/<head>/<body> (Artifact-Seiten werden beim Veröffentlichen selbst umhüllt).
const style = html.match(/<style>[\s\S]*?<\/style>/)?.[0];
const script = html.match(/<script type="module">[\s\S]*<\/script>/)?.[0];
if (!style || !script) throw new Error('Stil oder Skript nicht gefunden.');
const fragment = `<title>geres Vorschau</title>\n${style}\n<div id="root"></div>\n${script}\n`;
writeFileSync(join(out, 'geres-vorschau-fragment.html'), fragment);
console.log(`geschrieben: ${out}/geres-vorschau-fragment.html (${(fragment.length / 1024).toFixed(0)} KB)`);
