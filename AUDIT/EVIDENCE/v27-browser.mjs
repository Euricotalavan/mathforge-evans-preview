import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {dirname, extname, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

// Run after both builds. Optional arguments allow use outside this checkout.
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.argv[2] ?? resolve(here, '../..'));
const output = resolve(process.env.MATHFORGE_AUDIT_OUTPUT ?? here);
const playwright = process.env.MATHFORGE_PLAYWRIGHT;
const {chromium} = await import(playwright ? pathToFileURL(resolve(playwright)).href : 'playwright');
const mime = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'};
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/favicon.ico') return res.writeHead(204).end();
  const file = resolve(root, '.' + decodeURIComponent(url.pathname));
  if (!file.startsWith(root + sep)) return res.writeHead(403).end();
  try {
    const bytes = await readFile(file);
    res.writeHead(200, {'content-type': mime[extname(file)] ?? 'application/octet-stream'}).end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
await mkdir(output, {recursive: true});
await new Promise((ok, fail) => {server.on('error', fail); server.listen(0, '127.0.0.1', ok);});
const base = 'http://127.0.0.1:' + server.address().port;
const url = (layout, slug, hash = '') => `${base}/${layout}/${
  slug === 'index' ? 'index.html' : layout === 'preview' ? `${slug}.html` : `${slug}/index.html`
}${hash}`;

const widths = [320, 390, 768, 1280];
const report = {baseline: 'd81745b4bd0189b7543e61386320f37d899161d9', widths,
  catalogSha256: {}, pages: {preview: {}, dist: {}}, interactions: {}, errors: [], failures: []};
let browser;
const guard = async (name, callback) => {
  try {
    const result = await callback();
    if (result !== undefined) report.interactions[name] = result;
  }
  catch (error) { report.failures.push({test: name, message: error.message}); }
};
const observe = page => {
  const record = (kind, text) => report.errors.push({kind, path: page.url().replace(base, ''), text});
  page.on('pageerror', error => record('pageerror', error.message));
  page.on('console', message => {if (message.type() === 'error') record('console', message.text());});
  page.on('response', res => {if (res.status() >= 400) record('response', res.status() + ' ' + res.url().replace(base, ''));});
};
const formula = panel => panel.locator('[data-formula] .katex-mathml annotation').allTextContents();
const near = (actual, expected, label, tolerance = 1e-7) => {
  assert(Math.abs(actual - expected) < tolerance, `${label}: got ${actual}, expected ${expected}`);
};
const numberAt = (math, prefix) => {
  const item = math.find(line => line.startsWith(prefix + '='));
  assert(item, `${prefix} missing from ${math.join('|')}`);
  return Number(item.slice(prefix.length + 1));
};
const range = async (panel, knob, value) => {
  const slider = panel.locator(`input[data-knob="${knob}"]`);
  await slider.evaluate((el, next) => {
    el.value = String(next);
    el.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
  assert.equal(Number(await slider.inputValue()), value);
};
const openLab = async (page, id) => {
  const panel = page.locator('#' + id);
  const disclosure = panel.locator('xpath=ancestor::details[1]');
  if (!await disclosure.evaluate(el => el.open)) await disclosure.locator(':scope > summary').click();
  await panel.locator('svg').first().waitFor({state: 'visible'});
  return panel;
};

try {
  browser = await chromium.launch({executablePath: process.env.MATHFORGE_CHROME});
  report.browser = browser.version();
  const context = await browser.newContext({viewport: {width:1280, height:900}, colorScheme: 'dark'});
  context.setDefaultTimeout(8000);
  context.setDefaultNavigationTimeout(15000);
  const nav = await context.newPage();
  observe(nav);
  await nav.goto(url('preview', 'index'));
  const slugs = await nav.locator('[data-catalog-landing] a[href$=".html"]').evaluateAll(links =>
    links.map(a => a.getAttribute('href').slice(2, -5)));
  assert.equal(new Set(slugs).size, 53);
  assert.equal(slugs.length, 53);
  for (const layout of ['preview', 'dist']) {
    report.catalogSha256[layout] = createHash('sha256').update(await readFile(resolve(root, layout, 'catalog.js'))).digest('hex');
  }
  assert.equal(report.catalogSha256.preview, report.catalogSha256.dist);

  const scan = async (layout, slugs) => {
    const page = await context.newPage();
    observe(page);
    try {
      for (const slug of slugs) {
        const response = await page.goto(url(layout, slug));
        assert.equal(response?.status(), 200, `${layout}/${slug}`);
        assert.equal(await page.locator('#mf-catalog [aria-current="page"]').count(), 1, `${layout}/${slug} current item`);
        const readings = [];
        for (const width of widths) {
          await page.setViewportSize({width, height: 900});
          const sample = await page.evaluate(async () => {
            await document.fonts.ready;
            return [window.innerWidth, document.documentElement.scrollWidth,
              document.querySelectorAll('.katex').length, document.querySelectorAll('.katex-error').length,
              [...document.querySelectorAll('.math-block')].filter(el => el.scrollWidth > el.clientWidth + 3).length];
          });
          readings.push(sample);
          if (sample[0] !== width || sample[1] > width || sample[2] === 0 || sample[3]) {
            report.failures.push({test: `layout ${layout}/${slug}/${width}`, readings: sample});
          }
        }
        report.pages[layout][slug] = {readings, panels: await page.locator('figure.experiment').count()};
      }
    } finally {await page.close();}
  };
  const scanJobs = ['preview', 'dist'].flatMap(layout => [0, 1, 2].map(i =>
    guard(`scan ${layout}/${i + 1}`, () => scan(layout, slugs.filter((_, n) => n % 3 === i)))));

  await guard('catalog and chapter-qualified search', async () => {
    await nav.bringToFront();
    const outcomes = {};
    for (const layout of ['preview', 'dist']) {
      await nav.goto(url(layout, 'index'));
      await nav.locator('.mf-menu').click();
      const dialog = nav.locator('#mf-catalog');
      assert(await dialog.evaluate(el => el.open));
      const search = dialog.locator('input');
      await search.fill('第三章第 20 題');
      const matches = await dialog.locator('a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      assert(matches.some(href => /problems-conservation[^#]*#q20$/.test(href)));
      assert(!matches.some(href => /problems-wave[^#]*#q20$/.test(href)));
      await search.fill('Chapter 3 Problem 5(c)');
      await dialog.locator('a[href$="#q5-c"]').click();
      await nav.waitForURL(/problems-characteristics[^#]*#q5-c$/);
      assert.equal(await nav.locator('[data-stage][open]').count(), 0);
      await nav.locator('.mf-menu').click();
      await dialog.getByRole('button', {name: '本篇目錄'}).click();
      await dialog.locator('a[href="#q6-a"]').click();
      assert(nav.url().endsWith('#q6-a'));
      outcomes[layout] = {qualifiedMatches: matches.length, localAnchor: '#q6-a'};
    }
    return outcomes;
  });

  await guard('study status, hints and resume', async () => {
    await nav.goto(url('preview', 'problems-transport', '#q1'));
    await nav.locator('#q1 [data-status]').selectOption('review');
    await nav.locator('#q1 [data-next]').click();
    await nav.reload();
    assert.equal(await nav.locator('#q1 [data-stage]:not([hidden])').count(), 1);
    await nav.goto(url('preview', 'problems-geometry', '#q1'));
    assert.equal(await nav.locator('#q1 [data-status]').inputValue(), '');
    assert.equal(await nav.locator('#q1 [data-stage]:not([hidden])').count(), 0);
    await nav.locator('#q1 [data-status]').selectOption('done');
    for (let step = 1; step <= 6; step++) {
      await nav.locator('#q1 [data-next]').click();
      assert.equal(await nav.locator('#q1 [data-stage]:not([hidden])').count(), step);
      assert.equal(await nav.locator(`#q1 [data-stage="${step}"][open]`).count(), 1);
    }
    await nav.reload();
    assert.equal(await nav.locator('#q1 [data-status]').inputValue(), 'done');
    assert.equal(await nav.locator('#q1 [data-stage]:not([hidden])').count(), 6);
    await nav.goto(url('preview', 'problems-geometry', '#q3-b'));
    await nav.locator('#q3-b [data-status]').selectOption('done');
    await nav.waitForFunction(() => JSON.parse(localStorage.getItem('mathforge:evans:chapter-three:study'))?.last?.id === 'q3-b');
    await nav.goto(url('preview', 'problems-variational'));
    const resume = nav.locator('[data-resume]');
    assert.match(await resume.getAttribute('href'), /problems-geometry\.html#q3-b$/);
    await resume.click();
    await nav.waitForURL('**/problems-geometry.html#q3-b');
    assert.equal(await nav.locator('#q3-b [data-status]').inputValue(), 'done');
    assert.equal(await nav.locator('[data-stage][open]').count(), 0);
    await nav.locator('#q3 [data-reveal]').click();
    assert.equal(await nav.locator('#q3 [data-stage="5"][open]').count(), 1);
    await nav.locator('[data-hide]').click();
    assert.equal(await nav.locator('[data-stage="5"]:not([hidden])').count(), 0);
    await nav.goto(url('preview', 'problems-transport', '#q1'));
    assert.equal(await nav.locator('#q1 [data-status]').inputValue(), 'review');
    return {chapterTwo: 'review', chapterThree: 'done', hintSteps: 6, resume: 'q3-b'};
  });

  await guard('themes and local KaTeX', async () => {
    await nav.goto(url('preview', 'green-function'));
    const themes = [];
    for (const option of ['light', 'dark', 'system']) {
      await nav.locator('[aria-label="閱讀主題"]').selectOption(option);
      themes.push(await nav.evaluate(() => ({active: document.documentElement.dataset.theme,
        paper: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()})));
    }
    assert.deepEqual(themes.map(theme => theme.active), ['light', 'dark', 'dark']);
    assert.notEqual(themes[0].paper, themes[1].paper);
    await nav.emulateMedia({colorScheme: 'light'});
    await nav.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    await nav.locator('#weak-green-trace + details > summary').click();
    assert(await nav.locator('#weak-green-trace + details').evaluate(el => el.open));
    assert.equal(await nav.locator('.katex-error').count(), 0);
    return {themes, systemMediaChange: 'light', weakTrace: 'opened'};
  });

  await guard('Green smooth model controls', async () => {
    await nav.goto(url('preview', 'green-function', '#representation'));
    await nav.locator('#assembly-q').press('Home');
    assert.equal(await nav.locator('#assembly-q').inputValue(), '-16');
    const changed = [];
    const values = ids => Promise.all(ids.map(id => nav.locator('#' + id).inputValue()));
    const disk = (r, a, cx = 180, cy = 148, rad = 101) =>
      [cx + Math.cos(a * Math.PI / 180) * r * rad, cy - Math.sin(a * Math.PI / 180) * r * rad];
    const mirror = (s, h) => [28 + (s + 2) * 76, 260 - (h + 1.7) * 212 / 3.4];
    const drag = async (fig, ids, from, to) => {
      const svg = nav.locator(`#${fig} svg[data-system]`);
      await svg.scrollIntoViewIfNeeded();
      const coords = point => svg.evaluate((el, [x,y]) => {
        const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM());
        return [p.x,p.y];
      }, point);
      const before = await values(ids);
      await nav.mouse.move(...await coords(from));
      await nav.mouse.down();
      await nav.mouse.move(...await coords(to), {steps: 5});
      await nav.mouse.up();
      const after = await values(ids);
      assert.notDeepEqual(before, after, fig);
      changed.push({fig, before, after});
    };
    await nav.locator('#wall-mode').selectOption('both');
    await drag('wall-lab', ['wall-r','wall-angle'], disk(.65,28), disk(.45,114));
    const oldSwap = await values(['swap-rx','swap-ax','swap-ry','swap-ay']);
    await nav.locator('#swap-flip').click();
    assert.deepEqual(await values(['swap-rx','swap-ax','swap-ry','swap-ay']), [...oldSwap.slice(2), ...oldSwap.slice(0,2)]);
    await drag('mirror-lab', ['mirror-s','mirror-h'], mirror(.55,.65), mirror(-.7,.9));
    await drag('invert-lab', ['invert-y'], disk(1,115,176,148,82), disk(1,145,176,148,82));
    await drag('ball-lab', ['ball-r','ball-angle'], disk(.55,50), disk(.44,101));
    await nav.locator('#ball-home').click();
    assert.deepEqual(await values(['ball-r']), ['0']);
    return {drags: changed, swapped: true, assemblyHeat: -16, ballReset: 0};
  });

  await guard('chapter 3 characteristic preimages and flow volumes', async () => {
    await nav.goto(url('preview', 'problems-characteristics'));
    const probes = [];
    const q5 = await openLab(nav, 'q5-lab');
    const cases = q5.locator('[data-knob="case"]');
    const readout = q5.locator('[data-preimage-result]');
    assert(!await readout.isVisible());
    await cases.selectOption('b');
    assert(!await readout.isVisible());
    await cases.selectOption('c');
    assert.equal(await q5.locator('polygon[data-singular-image]').count(), 1);
    assert.equal(await q5.locator('circle[data-probe-point]').count(), 1);
    for (const [x, y, text] of [[2,2,/無限多個前像/], [3,2,/0 個前像/], [1,1,/可沿不退化/],
      [2,1,/路徑穿過退化像/], [1.5,1,/起點本身是特徵資料點/]]) {
      await range(q5, 'probe-x', x);
      await range(q5, 'probe-y', y);
      const result = await readout.innerText();
      assert.match(result, text);
      probes.push({x, y, text: result});
    }
    await q5.locator('[data-knob="probe-x"]').press('ArrowRight');
    near(Number(await q5.locator('[data-knob="probe-x"]').inputValue()), 1.55, 'keyboard probe');
    await range(q5, 'probe-x', 3);
    await range(q5, 'probe-y', 2);
    await q5.screenshot({path: resolve(output, 'v27-q5-no-preimage.png'), animations: 'disabled'});

    const q6 = await openLab(nav, 'q6-lab');
    const flows = [];
    for (const [a,b,t] of [[.5,-.2,1],[-.5,.2,1],[.5,-.5,1],[.5,.5,0]]) {
      await range(q6, 'a', a);
      await range(q6, 'b', b);
      await range(q6, 't', t);
      const math = await formula(q6);
      const forward = numberAt(math, 'K_t'), backward = numberAt(math, 'J(0,X(t,a,0),t)');
      near(forward, Math.exp((a+b)*t), 'forward');
      near(backward, Math.exp(-(a+b)*t), 'backward');
      near(numberAt(math, 'g(a)'), 1, 'initial density');
      near(numberAt(math, 'u'), backward, 'current density');
      near(numberAt(math, 'uK_t'), 1, 'conserved mass');
      flows.push({a,b,t,forward,backward,density:numberAt(math,'u'),mass:numberAt(math,'uK_t')});
    }
    return {probes, flows};
  });

  await guard('chapter 3 Q17 full slider coverage', async () => {
    await nav.goto(url('preview', 'problems-conservation', '#q17'));
    const q17 = await openLab(nav, 'q17-lab');
    const sample = await q17.evaluate(panel => {
      const input = panel.querySelector('[data-knob="t"]');
      const [a,b,step] = [input.min,input.max,input.step].map(Number);
      const count = Math.round((b-a)/step)+1;
      let observedTop = Infinity, observedBottom = -Infinity;
      const expected = {};
      for (let i=0; i<count; i++) {
        const value = a + i*step;
        input.value = value.toFixed(2);
        input.dispatchEvent(new Event('input', {bubbles: true}));
        const svg = panel.querySelector('svg');
        const axis = svg.querySelector('.axis');
        const [y0,y1] = [axis.getAttribute('y1'),axis.getAttribute('y2')].map(Number).sort((a,b)=>a-b);
        const coords = [...svg.querySelectorAll('path.plot-line')].flatMap(path => [...path.getAttribute('d').matchAll(/[ML]([\d.]+),([\d.]+)/g)]);
        const ys = coords.map(match => Number(match[2]));
        if (!ys.length || ys.some(y => y < y0-.01 || y > y1+.01)) throw new Error('profile outside plot at t=' + value);
        observedTop = Math.min(observedTop,...ys);
        observedBottom = Math.max(observedBottom,...ys);
        if (svg.querySelectorAll('circle').length !== 2) throw new Error('shock traces missing at t=' + value);
        const numbers = [...panel.querySelectorAll('[data-formula] .katex-mathml annotation')].map(el => Number(el.textContent.split('=').at(-1)));
        if (numbers.length !== 4 || numbers.some((n,j) => Math.abs(n-[-value*value/4,0,-value,-value/2][j]) > 1e-6)) {
          throw new Error('incorrect shock readout at t=' + value + ': ' + numbers);
        }
        if (i===0 || i===count-1) expected[input.value] = numbers;
      }
      return {count, observedTop, observedBottom, endpoints: expected};
    });
    await q17.locator('[data-knob="t"]').press('Home');
    near(Number(await q17.locator('[data-knob="t"]').inputValue()), .1, 'Q17 keyboard Home');
    await q17.locator('[data-knob="t"]').press('End');
    assert.equal(Number(await q17.locator('[data-knob="t"]').inputValue()), 5);
    await q17.screenshot({path: resolve(output, 'v27-q17-max-time.png'), animations: 'disabled'});
    return sample;
  });

  await guard('chapter 3 Q20 events and mobile touch', async () => {
    const mobile = await browser.newContext({viewport: {width:390,height:844}, deviceScaleFactor: 1, isMobile: true, hasTouch: true});
    mobile.setDefaultTimeout(8000);
    const page = await mobile.newPage();
    observe(page);
    try {
      await page.goto(url('preview', 'problems-conservation', '#q20'));
      await page.locator('.mf-menu').tap();
      assert(await page.locator('#mf-catalog').evaluate(el => el.matches(':modal')));
      await page.locator('#mf-catalog').getByRole('button', {name: '本篇目錄'}).tap();
      await page.locator('#mf-catalog a[href="#q20"]').tap();
      assert.equal(await page.locator('#q20 [data-stage][open]').count(), 0);
      const q20 = page.locator('#q20-lab');
      await q20.locator('xpath=ancestor::details[1]/summary').tap();
      const field = q20.locator('[data-exact-time]');
      const stage = q20.locator('[data-formula]');
      const focus = q20.locator('[data-knob="focus"]');
      const events = [[1,'扇頂碰到右震波','震波尚未入扇','右震波在扇內','right','right'],
        [2,'扇底碰到左震波','右震波在扇內','兩道震波都在扇內','left','left'],
        [6+4*Math.sqrt(2),'兩道震波合併','兩道震波都在扇內','合併後只剩一道震波','right','joined']];
      const read = async () => ({text:(await stage.innerText()).split('·')[0].trim(), math:await formula(q20)});
      const eventResults = [];
      for (const [index,[t, exact, previous, following, previousFocus, followingFocus]] of events.entries()) {
        const sides = {};
        for (const [key, offset, label, front] of [['before',-1e-5,previous,previousFocus],
          ['exact',0,exact,null], ['after',1e-5,following,followingFocus]]) {
          if (offset === 0) await q20.locator('[data-jump]').nth(index).tap();
          else {
            await field.fill(String(t + offset));
            await focus.selectOption(front);
          }
          const text = await stage.innerText();
          assert(text.includes(label), `${key} t=${t}: ${text}`);
          assert.equal(text.includes('事件當刻'), offset === 0);
          const row = await read();
          const left = numberAt(row.math, 'u_-'), right = numberAt(row.math, 'u_+');
          near(numberAt(row.math,'\\dot s'), (left+right)/2, 'Rankine–Hugoniot', 2e-7);
          assert(left > right, 'shock satisfies the entropy inequality');
          if (index === 2 && offset === 0) {
            assert(text.includes('三個同價出發點'));
            assert.equal(left,1);
            assert.equal(right,0);
            assert(row.math.includes('-4.8284271,\\;0,\\;6.8284271'), row.math.join('|'));
            await q20.screenshot({path:resolve(output,'v27-q20-mobile-merger.png'),animations:'disabled'});
          }
          sides[key] = {left, right, speed: numberAt(row.math, '\\dot s'), expectedStage: label};
        }
        eventResults.push({event: exact, t, sides});
      }
      await field.fill('40');
      await focus.selectOption('joined');
      const later = await read();
      assert((await stage.innerText()).includes('合併後只剩一道震波'));
      assert.equal(numberAt(later.math,'\\dot s'), .5);
      const play = q20.locator('[data-play]');
      await q20.locator('[data-knob="t"]').press('Home');
      const initial = Number(await q20.locator('[data-knob="t"]').inputValue());
      await play.tap();
      await page.waitForFunction(t => +document.querySelector('#q20-lab [data-knob="t"]').value > t, initial);
      await play.tap();
      const stopped = await q20.locator('[data-knob="t"]').inputValue();
      await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
      assert.equal(await play.getAttribute('aria-pressed'), 'false');
      assert.equal(await q20.locator('[data-knob="t"]').inputValue(), stopped);
      return {eventResults, later:{t:40,speed:.5}, pause: true};
    } finally {await mobile.close();}
  });

  await guard('React build interactive smoke', async () => {
    await nav.goto(url('dist','problems-characteristics','#q5-lab'));
    const q5 = await openLab(nav,'q5-lab');
    await q5.locator('[data-knob="case"]').selectOption('c');
    assert.match(await q5.locator('[data-preimage-result]').innerText(), /無限多個前像/);
    await nav.goto(url('dist','problems-conservation','#q20-lab'));
    const q20 = await openLab(nav,'q20-lab');
    await q20.locator('[data-jump]').last().click();
    assert((await q20.locator('[data-formula]').innerText()).includes('三個同價出發點'));
    assert.equal(numberAt(await formula(q20),'\\dot s'), .5);
    return {q5: 'singular image at (2,2)', q20: 'merger', speed:.5};
  });

  await Promise.all(scanJobs);
  for (const layout of ['preview','dist']) {
    assert.equal(Object.keys(report.pages[layout]).length, 53, `${layout} page count`);
    assert.equal(Object.values(report.pages[layout]).reduce((n,row)=>n+row.panels,0), 188, `${layout} panel count`);
  }
  assert.equal(report.errors.length, 0, JSON.stringify(report.errors));
  assert.equal(report.failures.length, 0, JSON.stringify(report.failures));
} finally {
  const counts = Object.fromEntries(Object.entries(report.pages).map(([layout,pages]) => [layout,Object.keys(pages).length]));
  console.log(JSON.stringify({browser:report.browser, counts, interactions: Object.keys(report.interactions),
    errors:report.errors, failures:report.failures}));
  await writeFile(resolve(output, 'V27-BROWSER-OBSERVATIONS.json'), JSON.stringify(report) + '\n');
  if (browser) await browser.close();
  await new Promise(ok => server.close(ok));
}
