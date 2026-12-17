import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { root, data } from './catalog.mjs';

const read = (path, format = 'utf8') => readFileSync(resolve(root, path), format);
const bundle = await build({
  absWorkingDir: root,
  entryPoints: ['web/app.js'],
  bundle: true,
  write: false,
  minify: true,
  target: 'es2022',
  charset: 'utf8',
  legalComments: 'none',
});
const font = 'node_modules/@fontsource-variable/dm-sans/';
const face = read(font + 'files/dm-sans-latin-standard-normal.woff2', 'base64');
const license = read(font + 'LICENSE') + '\n' + read('node_modules/lucide/LICENSE');
const header =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="An interactive encyclopedia for people who build things."><title>Tweakbook — See it. Tweak it. Prompt it.</title><style>' +
  '@font-face{font-family:DM;src:url(data:font/woff2;base64,' +
  face +
  ') format("woff2");font-weight:100 1000;font-display:swap}' +
  read('web/style.css') +
  read('web/labs.css') +
  '</style></head>';
const main =
  '<body><div id="app"></div><noscript>Enable JavaScript to browse the catalog.</noscript>' +
  '<script type="application/json" id="catalog">' +
  JSON.stringify(data).replaceAll('<', '\\u003c') +
  '</script>' +
  '<script>' +
  bundle.outputFiles[0].text +
  '</script>';
const footer = '<!--\n' + license + '\n--></body></html>';
writeFileSync(resolve(root, 'index.html'), header + main + footer);
if (process.argv[2]) {
  const images = data.sheets
    .map(
      (s) =>
        '<script type="application/octet-stream" id="sheet-' +
        s.id +
        '">' +
        read(s.file, 'base64') +
        '</script>',
    )
    .join('');
  writeFileSync(resolve(process.argv[2]), header + main + images + footer);
}
