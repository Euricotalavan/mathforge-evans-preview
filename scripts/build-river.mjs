import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [page, css, runtime, transport, source] = await Promise.all([
  read('../src/lessons/river/index.html'),
  read('../src/lessons/river/river.css'),
  read('../src/lessons/river/river.js'),
  read('../src/demos/transport/model.ts'),
  read('../src/demos/transport/source.ts'),
]);

// Inline the two small model modules so the chapter also opens from disk.
const moduleUrl = code => 'data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(code)).toString('base64');
const script = runtime.replace("'./transport.js'", () => `'${moduleUrl(transport)}'`)
  .replace("'./source.js'", () => `'${moduleUrl(source)}'`).replace(/<\/script/gi, '<\\/script');
const hash = createHash('sha256').update(script).digest('base64');
const policy = `default-src 'none'; script-src 'sha256-${hash}' data:; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'`;
const output = page.replace('<link rel="stylesheet" href="./river.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="./river.js"></script>', () => `<meta http-equiv="Content-Security-Policy" content="${policy}"><script type="module">${script}</script>`);
const dir = new URL('../dist/river/', import.meta.url);
await mkdir(dir, {recursive: true});
await writeFile(new URL('index.html', dir), output);
console.log('Built dist/river/index.html (self-contained)');
