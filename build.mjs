import { build } from 'esbuild';
import fs from 'fs';

fs.mkdirSync('dist', { recursive: true });

const font = (pkg, w) =>
  fs.readFileSync(`node_modules/@fontsource/${pkg}/files/${pkg}-${w}-normal.woff2`).toString('base64');

let css = '';
for (const [fam, pkg] of [
  ['Alegreya Sans', 'alegreya-sans'],
  ['Sofia Sans Extra Condensed', 'sofia-sans-extra-condensed'],
]) {
  for (const w of pkg.startsWith('sofia') ? [900] : [500, 800]) {
    for (const [sub, range] of [
      ['cyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'],
      ['latin', 'U+0000-00FF,U+2000-206F,U+2190-2193,U+2212'],
    ]) {
      css += `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${font(pkg, `${sub}-${w}`)}) format("woff2");unicode-range:${range}}`;
    }
  }
}

// Redirect ./gfx.js imports to ./ink.js for the hand-inked cel-shaded pipeline
const ink = {
  name: 'ink',
  setup(b) {
    b.onResolve({ filter: /^\.\/gfx\.js$/ }, (a) =>
      a.importer.endsWith('ink.js') ? undefined : { path: `${a.resolveDir}/ink.js` }
    );
  },
};

const r = await build({
  entryPoints: ['src/look.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  write: false,
  target: 'es2020',
  plugins: [ink],
});

const html = fs
  .readFileSync('src/look.html', 'utf8')
  .replace('/*FONTS*/', () => css)
  .replace('/*JS*/', () => r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));

fs.writeFileSync('dist/index.html', html);

const [engines, tune] = await Promise.all([import('./src/engines.js'), import('./src/tune.js')]);
fs.writeFileSync('dist/sound.json', JSON.stringify({ LOOPS: engines.LOOPS, TUNE: tune.TUNE }));

console.log(`dist/index.html ${Math.round(html.length / 1024)} KB`);
console.log(`dist/sound.json ${Math.round(fs.statSync('dist/sound.json').size / 1024)} KB`);
