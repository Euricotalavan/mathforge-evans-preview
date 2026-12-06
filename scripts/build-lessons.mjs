import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import * as nodeModule from 'node:module';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
import {makeCatalog} from './catalog.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const vendor = 'vendor/katex/';
const sphericalStyles = 'src/lessons/wave-spheres/shared.css';
const sphericalModels = 'src/lessons/wave-spheres/model.js';
const waveEnergyStyles = 'src/lessons/wave-energy/shared.css';
const waveEnergyModel = 'src/lessons/wave-energy/model.js';
const waveEnergyUI = 'src/lessons/wave-energy/ui.js';
const problemTopics = ['problems-transport', 'problems-laplace', 'problems-heat', 'problems-wave'];
const problemThreeTopics = ['problems-geometry','problems-characteristics','problems-variational','problems-conservation'];
const studyModule = 'src/lessons/problems/study.js';
const problems = Object.fromEntries(problemTopics.map(topic => [topic, {
  './study.js': studyModule,
  './model.js': 'src/lessons/problems/model.js',
  '../figures.js': 'src/lessons/figures.js',
}]));
const problemThree = Object.fromEntries(problemThreeTopics.map(topic => [topic, {
  './study.js': studyModule,
  './model.js': 'src/lessons/problems-three/model.js',
  '../figures.js': 'src/lessons/figures.js',
}]));
const nonlinearModel = 'src/lessons/complete-integrals/model.js';
const nonlinearStyles = 'src/lessons/complete-integrals/shared.css';
const characteristicsModel = 'src/lessons/characteristic-collision/model.js';
const characteristicsStyles = 'src/lessons/characteristic-collision/shared.css';
const hamiltonModel = 'src/lessons/path-action/model.js';
const hamiltonStyles = 'src/lessons/path-action/shared.css';
const hopfModel = 'src/lessons/hopf-lax/model.js';
const hopfUI = 'src/lessons/hopf-lax/ui.js';
const hopfStyles = [hamiltonStyles, 'src/lessons/hopf-lax/shared.css'];
const hopfOther = {'../hopf-lax/model.js': hopfModel, '../hopf-lax/ui.js': hopfUI, '../figures.js': 'src/lessons/figures.js'};
const semiModel = 'src/lessons/semiconcavity/model.js';
const semiUI = {...hopfOther, '../semiconcavity/model.js': semiModel};
const conservationModel = 'src/lessons/conservation-integral/model.js';
const conservationUI = 'src/lessons/conservation-integral/ui.js';
const conservationCommon = {'../hopf-lax/ui.js': hopfUI, '../figures.js': 'src/lessons/figures.js'};
const conservationOther = {...conservationCommon,
  '../conservation-integral/model.js': conservationModel, '../conservation-integral/ui.js': conservationUI};
const oleinikModel = 'src/lessons/lax-oleinik/model.js';
const oleinikUI = 'src/lessons/lax-oleinik/ui.js';
const entropyModel = 'src/lessons/entropy-estimate/model.js';
const entropyCommon = {...conservationOther, '../lax-oleinik/model.js': oleinikModel};
const riemannModel = 'src/lessons/riemann-problem/model.js';
const longWaveCommon = {...entropyCommon, '../riemann-problem/model.js': riemannModel};
const chapters = {
  'riemann-problem': {...entropyCommon, './model.js': riemannModel},
  'decay-sup': longWaveCommon,
  'n-wave': longWaveCommon,
  'entropy-estimate': {...entropyCommon, './model.js': entropyModel},
  'entropy-duality': {...entropyCommon, '../entropy-estimate/model.js': entropyModel},
  'entropy-uniqueness': {...entropyCommon, '../entropy-estimate/model.js': entropyModel},
  'lax-oleinik': {...conservationOther, './model.js': oleinikModel, './ui.js': oleinikUI},
  'lax-oleinik-integral': {...conservationOther,
    '../lax-oleinik/model.js': oleinikModel, '../lax-oleinik/ui.js': oleinikUI},
  'conservation-integral': {...conservationCommon, './model.js': conservationModel, './ui.js': conservationUI},
  'rankine-hugoniot': conservationOther,
  'shock-entropy': conservationOther,
  'semiconcavity': {'./model.js': semiModel, '../hopf-lax/ui.js': hopfUI, '../figures.js': 'src/lessons/figures.js'},
  'hj-weak-solutions': semiUI,
  'hj-uniqueness': semiUI,
  'hopf-lax': {'./model.js': hopfModel, './ui.js': hopfUI, '../figures.js': 'src/lessons/figures.js'},
  'hopf-lax-dynamic': hopfOther,
  'hopf-lax-solution': hopfOther,
  'path-action': {'./model.js': hamiltonModel, '../figures.js': 'src/lessons/figures.js'},
  'hamilton-ode': {'../path-action/model.js': hamiltonModel, '../figures.js': 'src/lessons/figures.js'},
  'legendre-transform': {'../path-action/model.js': hamiltonModel, '../figures.js': 'src/lessons/figures.js'},
  river: {'./transport.js': 'src/demos/transport/model.ts', './source.js': 'src/demos/transport/source.ts'},
  laplace: {'./equilibrium.js': 'src/demos/equilibrium/model.ts', './model.js': 'src/lessons/laplace/model.js'},
  'mean-value': {'./model.js': 'src/lessons/mean-value/model.js', '../figures.js': 'src/lessons/figures.js'},
  rigidity: {'./model.js': 'src/lessons/rigidity/model.js', '../figures.js': 'src/lessons/figures.js'},
  'green-function': {'./model.js': 'src/lessons/green-function/model.js', '../figures.js': 'src/lessons/figures.js'},
  'energy-methods': {'./model.js': 'src/lessons/energy-methods/model.js', '../figures.js': 'src/lessons/figures.js'},
  heat: {'./model.js': 'src/lessons/heat/model.js', '../figures.js': 'src/lessons/figures.js'},
  'heat-ball': {'./model.js': 'src/lessons/heat-ball/model.js', '../figures.js': 'src/lessons/figures.js'},
  'heat-maximum': {'../heat-ball/model.js': 'src/lessons/heat-ball/model.js', '../figures.js': 'src/lessons/figures.js'},
  'heat-cauchy': {'./model.js': 'src/lessons/heat-cauchy/model.js', '../figures.js': 'src/lessons/figures.js'},
  'heat-regularity': {'./model.js': 'src/lessons/heat-regularity/model.js', '../heat/model.js': 'src/lessons/heat/model.js', '../figures.js': 'src/lessons/figures.js'},
  'heat-energy': {'./model.js': 'src/lessons/heat-energy/model.js', '../figures.js': 'src/lessons/figures.js'},
  wave: {'./model.js': 'src/lessons/wave/model.js', '../figures.js': 'src/lessons/figures.js'},
  'wave-spheres': {'./model.js': sphericalModels, '../figures.js': 'src/lessons/figures.js'},
  'wave-descent': {'../wave-spheres/model.js': sphericalModels, '../figures.js': 'src/lessons/figures.js'},
  'wave-dimensions': {'../wave-spheres/model.js': sphericalModels, '../figures.js': 'src/lessons/figures.js'},
  'wave-duhamel': {'../wave-energy/model.js': waveEnergyModel, '../wave-energy/ui.js': waveEnergyUI, '../figures.js': 'src/lessons/figures.js'},
  'wave-energy': {'./model.js': waveEnergyModel, './ui.js': waveEnergyUI, '../figures.js': 'src/lessons/figures.js'},
  'chapter-two': {'../wave-energy/model.js': waveEnergyModel, '../wave/model.js': 'src/lessons/wave/model.js', '../figures.js': 'src/lessons/figures.js'},
  ...problems,
  ...problemThree,
  'complete-integrals': {'./model.js': nonlinearModel, '../figures.js': 'src/lessons/figures.js'},
  envelopes: {'../complete-integrals/model.js': nonlinearModel, '../figures.js': 'src/lessons/figures.js'},
  'characteristic-collision': {'./model.js': characteristicsModel, '../figures.js': 'src/lessons/figures.js'},
  'characteristic-odes': {'../characteristic-collision/model.js': characteristicsModel, '../figures.js': 'src/lessons/figures.js'},
  'characteristic-boundary': {'./model.js': 'src/lessons/characteristic-boundary/model.js', '../figures.js': 'src/lessons/figures.js'},
  'characteristic-local': {'../characteristic-boundary/model.js': 'src/lessons/characteristic-boundary/model.js', '../characteristic-collision/model.js': characteristicsModel, '../figures.js': 'src/lessons/figures.js'},
};
const sharedStyles = {
  'riemann-problem': hamiltonStyles,
  'decay-sup': hamiltonStyles,
  'n-wave': [hamiltonStyles,'src/lessons/problems/problems.css'],
  'entropy-estimate': hamiltonStyles,
  'entropy-duality': hamiltonStyles,
  'entropy-uniqueness': hamiltonStyles,
  'lax-oleinik': hamiltonStyles,
  'lax-oleinik-integral': hamiltonStyles,
  'conservation-integral': hamiltonStyles,
  'rankine-hugoniot': hamiltonStyles,
  'shock-entropy': hamiltonStyles,
  'semiconcavity': hamiltonStyles,
  'hj-weak-solutions': hamiltonStyles,
  'hj-uniqueness': hamiltonStyles,
  'hopf-lax': hopfStyles,
  'hopf-lax-dynamic': hopfStyles,
  'hopf-lax-solution': hopfStyles,
  'path-action': hamiltonStyles,
  'hamilton-ode': hamiltonStyles,
  'legendre-transform': hamiltonStyles,
  'wave-spheres': sphericalStyles,
  'wave-descent': sphericalStyles,
  'wave-dimensions': sphericalStyles,
  'wave-duhamel': waveEnergyStyles,
  'wave-energy': waveEnergyStyles,
  'chapter-two': waveEnergyStyles,
  'complete-integrals': nonlinearStyles,
  envelopes: nonlinearStyles,
  'characteristic-collision': characteristicsStyles,
  'characteristic-odes': characteristicsStyles,
  'characteristic-boundary': characteristicsStyles,
  'characteristic-local': characteristicsStyles,
};
const stripTypes = nodeModule.stripTypeScriptTypes ?? (async code => {
  const {transform} = await import('esbuild');
  return (await transform(code, {loader: 'ts'})).code;
});
const digest = code => 'sha256-' + createHash('sha256').update(code).digest('base64');
// The HTML parser normalizes line endings before checking inline script hashes.
const scriptText = code => code.replace(/\r\n?/g, '\n').replace(/<\/script/gi, '<\\/script');
const escapeHtml = value => value.replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[ch]);

async function embedFonts(css) {
  const faces = [...css.matchAll(/src:url\((KaTeX_[\w-]+\.woff2)\)[^}]+/g)];
  for (const [src, filename] of faces) {
    const bytes = await readFile(new URL(vendor + filename, root));
    css = css.replace(src, `src:url(data:font/woff2;base64,${bytes.toString('base64')}) format("woff2")`);
  }
  return css;
}

function tagMath(page, katex, chapter) {
  let count = 0;
  const html = page.replace(/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g, (_, block, inline) => {
    const displayMode = block !== undefined;
    const tex = (block ?? inline).trim();
    try { katex.renderToString(tex, {displayMode, strict: 'error', throwOnError: true}); }
    catch (error) { throw new Error(`${chapter}: malformed TeX ${tex}`, {cause: error}); }
    const name = displayMode ? 'div' : 'span';
    const type = displayMode ? 'math-block' : 'math-inline';
    count++;
    return `<${name} class="${type}" data-tex="${escapeHtml(tex)}">${escapeHtml(tex)}</${name}>`;
  });
  return {html, count};
}

async function buildChapter(chapter, context) {
  const dir = `src/lessons/${chapter}/`;
  const {katex, css, license, engine, theme, preview} = context;
  const studyEntry = Object.hasOwn(problems,chapter) ? 'problems' : Object.hasOwn(problemThree,chapter) ? 'problems-three' : null;
  const entryPath = studyEntry ? 'src/lessons/'+studyEntry+'/problems.js' : dir + chapter + '.js';
  const stylePath = studyEntry ? 'src/lessons/problems/problems.css' : sharedStyles[chapter] ?? dir + chapter + '.css';
  const [entry, extraCss] = await Promise.all([
    read(entryPath),
    chapter === 'river' ? '' : Promise.all([stylePath].flat().map(read)).then(styles => styles.join('\n')),
  ]);
  const source = context.pages[chapter].html;
  const imports = {'../math.js': 'src/lessons/math.js', ...chapters[chapter]};
  const urls = await Promise.all(Object.entries(imports).map(async ([specifier, path]) => {
    const code = await read(path);
    const js = path.endsWith('.ts') ? await stripTypes(code) : code;
    return [specifier, `data:text/javascript;base64,${Buffer.from(js).toString('base64')}`];
  }));
  const hasDiscovery = source.includes('data-discovery');
  const lessonEntry = urls.reduce((code, [specifier, url]) => code.replace(`'${specifier}'`, () => `'${url}'`), entry);
  const script = scriptText(hasDiscovery ? `${lessonEntry}\n${context.discoveryScript}` : lessonEntry);
  const enginePolicy = preview ? "'self'" : `'${digest(engine)}'`;
  const policy = `default-src 'none'; script-src ${enginePolicy} '${context.catalogHash}' '${digest(theme)}' '${digest(script)}' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src data:; base-uri 'none'; form-action 'none'`;
  const {html, count} = tagMath(source, katex, chapter);
  const page = html.replace('<!-- lesson assets -->', () => [
    `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
    `<script>${theme}</script>`,
    `<link rel="stylesheet" href="${preview ? '.' : '..'}/catalog.css">`,
    `<script defer src="${preview ? '.' : '..'}/catalog.js" integrity="${context.catalogHash}"></script>`,
    preview ? `<link rel="stylesheet" href="./katex.min.css">` : `<style>${context.katexCss}</style>`,
    `<style>${css}\n${extraCss}${hasDiscovery ? '\n' + context.discoveryCss : ''}</style>`,
    preview ? `<script src="../${vendor}katex.min.js" integrity="${digest(context.katexSource)}"></script>` : `<script>${engine}</script>`,
    `<script type="module">${script}</script>`,
    `<!-- ${license.replace(/--/g, '–')} -->`,
  ].join('\n')).replace(/@lesson:([\w-]+)@/g, (_, dest) => {
    if (!Object.hasOwn(chapters, dest)) throw new Error(`${chapter}: unknown lesson ${dest}`);
    return preview ? `./${dest}.html` : `../${dest}/index.html`;
  });
  const routed = page.replace(/<body(?=[ >])/, `<body data-layout="${preview ? 'preview' : 'react'}" data-lesson="${chapter}"`);
  const target = new URL(preview ? `preview/${chapter}.html` : `dist/${chapter}/index.html`, root);
  await mkdir(new URL('./', target), {recursive: true});
  await writeFile(target, routed);
  console.log(`Built ${preview ? 'preview/' + chapter + '.html' : 'dist/' + chapter + '/index.html'} · ${count} TeX expressions checked`);
}

async function buildLanding(context, catalogHash) {
  const policy = `default-src 'none'; script-src '${digest(context.theme)}' '${catalogHash}'; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'none'`;
  const landing = `<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}"><title>MathForge Evans｜全書目錄</title>
<script>${context.theme}</script><style>${context.css}</style><link rel="stylesheet" href="./catalog.css">
<script defer src="./catalog.js" integrity="${catalogHash}"></script></head>
<body data-layout="preview"><header class="masthead"><span class="brand">MathForge</span><span>Evans 讀本</span></header>
<main><header class="opening"><h1>MathForge Evans</h1><p>依 Evans 第二版章節編排。展開小節，直接進入教材與習題。</p></header>
<nav data-catalog-landing aria-label="全書目錄"></nav></main></body></html>
`;
  await writeFile(new URL('preview/index.html',root),landing);
}

export async function buildLessons({only = Object.keys(chapters), preview = false} = {}) {
  const {catalog,pages} = await makeCatalog(read,Object.keys(chapters));
  const layout = preview ? 'preview/' : 'dist/';
  const catalogJs = (await read('src/lessons/catalog.js')).replace('__MATHFORGE_CATALOG__', () => JSON.stringify(catalog));
  const catalogHash = digest(catalogJs);
  const catalogCss = await read('src/lessons/catalog.css');
  await mkdir(new URL(layout,root),{recursive:true});
  await Promise.all([
    writeFile(new URL(layout+'catalog.js',root),catalogJs),
    writeFile(new URL(layout+'catalog.css',root),catalogCss),
  ]);
  const [katexSource, vendorCss, license, css, controlsCss, themeSource, discoveryScript, discoveryCss] = await Promise.all([
    read(vendor + 'katex.min.js'), read(vendor + 'katex.min.css'),
    read(vendor + 'KATEX-LICENSE.txt'), read('src/lessons/lesson.css'),
    read('src/lessons/theme-control.css'), read('src/lessons/theme.js'),
    read('src/lessons/discovery.js'), read('src/lessons/discovery.css'),
  ]);
  const module = {exports: {}};
  runInNewContext(katexSource, {module, exports: module.exports}, {filename: 'katex.min.js'});
  const katexCss = preview ? '' : await embedFonts(vendorCss);
  if (preview) {
    await mkdir(new URL('preview/', root), {recursive: true});
    const webFonts = vendorCss.replace(/url\((KaTeX_[\w-]+\.woff2)\)[^}]+/g,
      (_, filename) => `url(../${vendor}${filename}) format("woff2")`);
    await writeFile(new URL('preview/katex.min.css', root), webFonts);
  }
  const context = {katex: module.exports, css: css + '\n' + controlsCss, license, engine: scriptText(katexSource),
    theme: scriptText(themeSource), katexCss, katexSource, preview, pages, catalogHash, discoveryScript, discoveryCss};
  if(preview) await buildLanding(context, catalogHash);
  await Promise.all(only.map(chapter => buildChapter(chapter, context)));
  return catalogHash;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await buildLessons({preview: process.argv.includes('--preview')});
}
