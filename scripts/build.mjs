import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {build} from 'esbuild';

const bundle = await build({
  entryPoints:['src/main.tsx'], outfile:'dist/app.js', write:false,
  bundle:true, format:'iife', platform:'browser', target:'es2022', jsx:'automatic',
  minify:true, legalComments:'inline', define:{'process.env.NODE_ENV':'"production"'},
});
const asset = ext => {
  const file=bundle.outputFiles.find(f=>f.path.endsWith('.'+ext));
  if (!file) throw new Error('Missing '+ext+' bundle');
  return file.text;
};
const [themeSource, controls] = await Promise.all([
  readFile(new URL('../src/lessons/theme.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/lessons/theme-control.css', import.meta.url), 'utf8'),
]);
const theme=themeSource.replace(/<\/script/gi,'<\\/script');
const js=asset('js').replace(/<\/script/gi,'<\\/script'), css=asset('css')+'\n'+controls;
if (/@import\b|url\(\s*['"]?(?!#)[a-z./]/i.test(css)) throw Error('Unexpected nonlocal CSS asset');
const hash=source=>createHash('sha256').update(source).digest('base64');
const {buildLessons} = await import('./build-lessons.mjs');
const catalogHash=await buildLessons();
const csp="default-src 'none'; script-src 'sha256-"+hash(js)+"' 'sha256-"+hash(theme)+"' '"+catalogHash+"'; style-src 'self' 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
await mkdir('dist',{recursive:true});
await writeFile('dist/index.html',`<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><script>${theme}</script><title>MathForge｜偏微分方程實驗室</title><link rel="icon" href="data:,"><style>${css}</style><link rel="stylesheet" href="./catalog.css"><script defer src="./catalog.js" integrity="${catalogHash}"></script></head><body><div data-theme-slot></div><div id="app"></div><noscript>請啟用 JavaScript 以操作實驗。</noscript><script>${js}</script></body></html>
`);
console.log('Built dist/index.html (React with shared catalog)');
