// Assembles index.html from src/*.js. index.html is opened by double-click, and a
// browser will not load ES modules over file://, so the sources are inlined into one
// classic script inside the same IIFE the page always had. Edit src/, then rebuild.
const fs = require('fs');
const path = require('path');
const root = __dirname;
const files = ['core.js', 'sim.js', 'ui.js', 'main.js'];
const body = files.map(f => fs.readFileSync(path.join(root, 'src', f), 'utf8').replace(/\s+$/, '')).join('\n\n');
const block = [
  '<script>',
  '(() => {',
  "'use strict';",
  '/* Built from src/*.js by `node build.js` — edit the sources, then rebuild. */',
  body,
  '})();',
  '</script>'
].join('\n');
const indexPath = path.join(root, 'index.html');
const html = fs.readFileSync(indexPath, 'utf8');
if (!/<script>[\s\S]*?<\/script>/.test(html)) throw new Error('index.html has no <script> block');
fs.writeFileSync(indexPath, html.replace(/<script>[\s\S]*?<\/script>/, () => block));
console.log('built index.html from ' + files.join(', '));
