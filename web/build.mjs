import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { root, data } from './catalog.mjs';
import { page } from './pages.js';
import { publish, head } from './publish.mjs';
import { buildIndex } from './semantic/build.mjs';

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
const license =
  read(font + 'LICENSE') + '\n' + read('node_modules/lucide/LICENSE') + '\n' + read('web/semantic/LICENSE');
const model = buildIndex(data);
const css =
  '@font-face{font-family:DM;src:url(data:font/woff2;base64,' +
  face +
  ') format("woff2");font-weight:100 1000;font-display:swap}' +
  read('web/style.css') +
  read('web/labs.css') +
  read('web/live/style.css') +
  read('web/compare.css');
const script =
  'window.tweakbook=' + JSON.stringify(data).replaceAll('<', '\\u003c') + ';\n' + bundle.outputFiles[0].text;
const favicon = read('web/favicon.svg');
if (process.argv[2] === '--site') {
  publish(root, data, { script, css, license, favicon, model });
} else {
  const icon = 'data:image/svg+xml;base64,' + Buffer.from(favicon).toString('base64');
  const main =
    head(page(data), icon) +
    '<style>' +
    css +
    '</style></head><body><div id="app"></div>' +
    '<noscript>Enable JavaScript to browse the catalog.</noscript><script>' +
    'window.searchAsset="' +
    model.toString('base64') +
    '";' +
    script +
    '</script>';
  const footer = '<!--\n' + license + '\n--></body></html>';
  writeFileSync(resolve(root, 'index.html'), main + footer);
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
    writeFileSync(resolve(process.argv[2]), main + images + footer);
  }
}
