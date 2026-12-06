import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';

const root=process.cwd();
const playwrightPath=process.env.MATHFORGE_PLAYWRIGHT;
const {chromium}=await import(playwrightPath?pathToFileURL(resolve(playwrightPath)).href:'playwright');
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/favicon.ico'){res.writeHead(204).end();return;}
  const file=resolve(root,'.'+url.pathname);
  if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
  try{
    const data=await readFile(file);
    res.writeHead(200,{'content-type':type[extname(file)]??'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end();}
});
await new Promise((ok,fail)=>{server.on('error',fail);server.listen(0,'127.0.0.1',ok);});
const base='http://127.0.0.1:'+server.address().port;
const visit=(page,id,hash='')=>page.goto(base+'/preview/'+id+'.html'+hash);
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.MATHFORGE_CHROME,headless:true});
  const context=await browser.newContext({colorScheme:'dark',viewport:{width:1280,height:940}});
  const errors=[];
  const observe=page=>{
    page.on('pageerror',e=>errors.push(page.url()+': '+e.message));
    page.on('console',e=>{if(e.type()==='error')errors.push(page.url()+': '+e.text().slice(0,250));});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  };
  const page=await context.newPage();observe(page);
  const isVisible=selector=>page.locator(selector).isVisible();
  await visit(page,'index');
  const slugs=await page.locator('[data-catalog-landing] a[href$=".html"]').evaluateAll(links=>links.map(a=>a.getAttribute('href').slice(2,-5)));
  assert.equal(slugs.length,53);
  const newLessons=['problems-geometry','problems-characteristics','problems-variational','problems-conservation'];
  const old=slugs.filter(s=>!newLessons.includes(s));
  assert.equal(old.length,49);
  const worker=async (index)=>{
    const pg=await context.newPage();observe(pg);
    for(const id of old.filter((_,n)=>n%4===index)){
      await visit(pg,id);
      assert.equal(await pg.locator('#mf-catalog [aria-current=page]').count(),1,id);
      assert.equal(await pg.locator('.katex-error').count(),0,id);
      assert.ok(await pg.locator('.katex').count(),id+' math');
    }
    await pg.close();
  };
  await Promise.all(Array.from({length:4},(_,i)=>worker(i)));
  console.log('PASS: all 49 V24 lessons loaded');

  await visit(page,'problems-transport','#q1');
  await page.locator('#q1 [data-status]').selectOption('review');
  for(let i=0;i<5;i++)await page.locator('#q1 [data-next]').click();
  assert.equal(await page.locator('#q1 [data-stage]:not([hidden])').count(),5);
  await visit(page,'problems-laplace');
  assert.ok(await isVisible('[data-resume]'));
  await visit(page,'problems-transport','#q1');
  assert.equal(await page.locator('#q1 [data-status]').inputValue(),'review');
  assert.equal(await page.locator('#q1 [data-stage]:not([hidden])').count(),5);
  await page.locator('[data-hide]').click();
  assert.equal(await page.locator('#q1 [data-stage]:not([hidden])').count(),3);
  await visit(page,'problems-geometry','#q1');
  assert.equal(await page.locator('#q1 [data-status]').inputValue(),'');
  assert.equal(await page.locator('#q1 [data-stage]:not([hidden])').count(),0);
  await page.locator('#q1 [data-status]').selectOption('done');
  assert.match(await page.locator('[data-progress]').innerText(),/1／20/);
  for(let i=0;i<6;i++){
    await page.locator('#q1 [data-next]').click();
    assert.equal(await page.locator('#q1 [data-stage]:not([hidden])').count(),i+1);
    assert.ok(await isVisible('#q1 [data-stage="'+(i+1)+'"][open]'));
  }
  await page.locator('#q3-a [data-status]').selectOption('done');
  assert.match(await page.locator('[data-progress]').innerText(),/1／20/);
  await page.locator('#q3-b [data-status]').selectOption('done');
  assert.match(await page.locator('[data-progress]').innerText(),/2／20/);
  await page.locator('#q3-b').evaluate(el=>el.scrollIntoView());
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('mathforge:evans:chapter-three:study')).last?.id==='q3-b');
  await visit(page,'problems-characteristics');
  const resume=await page.locator('[data-resume]').getAttribute('href');
  assert.ok(resume.endsWith('problems-geometry.html#q3-b'),'Subpart resume: '+resume);
  await page.locator('[data-resume]').click();
  await page.waitForURL('**/problems-geometry.html#q3-b');
  await page.waitForFunction(()=>document.querySelector('[data-progress]')?.textContent.includes('2／20'));
  assert.ok(page.url().endsWith('#q3-b'));
  assert.equal(await page.locator('#q3-a [data-status]').inputValue(),'done');
  assert.equal(await page.locator('#q3-b [data-status]').inputValue(),'done');
  assert.equal(await page.locator('[data-stage][open]').count(),0);
  await page.locator('#q3 [data-reveal]').click();
  assert.ok(await isVisible('#q3 [data-stage="5"][open]'));
  await page.locator('[data-hide]').click();
  assert.equal(await page.locator('[data-stage="5"]:not([hidden])').count(),0);
  await visit(page,'problems-transport','#q1');
  assert.equal(await page.locator('#q1 [data-status]').inputValue(),'review');
  console.log('PASS: six levels, explicit answer, hide, per-part progress, resume and chapter storage isolation');

  const allLabs=[];
  const animate=async panel=>{
    const slider=panel.locator('[data-knob=t]'),before=Number(await slider.inputValue());
    const button=panel.locator('[data-play]');
    await button.click();
    await page.waitForFunction(({n,before})=>Number(document.querySelector('[data-lab="'+n+'"] [data-knob=t]').value)>before,
      {n:await panel.getAttribute('data-lab'),before});
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'false');
  };
  for(const [i,id] of newLessons.entries()){
    await visit(page,id);
    assert.equal(await page.locator('article.exercise').count(),[3,5,8,4][i]);
    const panels=page.locator('[data-lab]');
    for(const panel of await panels.all()){
      await panel.locator('..').locator('summary').click();
      await panel.locator('[data-drawing] svg').first().waitFor();
      const n=await panel.getAttribute('data-lab');
      allLabs.push(n);
      if(n==='17'||n==='20')await animate(panel);
      for(const select of await panel.locator('select').all())
        for(const value of await select.locator('option').evaluateAll(os=>os.map(o=>o.value)))await select.selectOption(value);
      for(const range of await panel.locator('input[type=range]').all()){
        await range.press('Home');
        assert.equal(await range.inputValue(),await range.getAttribute('min'));
        await range.press('End');
        assert.equal(await range.inputValue(),await range.getAttribute('max'));
      }
      for(const button of await panel.locator('[data-jump]').all())await button.click();
      if(n==='20'){
        await panel.locator('[data-exact-time]').fill('40');
        assert.match(await panel.locator('[data-formula]').innerText(),/合併後/);
      }
      assert.ok(await panel.locator('[data-formula] .katex').count(),n+' rendered readout');
      assert.ok(await panel.locator('svg path').evaluateAll(paths=>paths.every(p=>!/NaN|Infinity/.test(p.getAttribute('d')))),n+' finite geometry');
    }
    for(const reveal of await page.locator('article.exercise [data-reveal]').all())await reveal.click();
    for(const theme of ['light','dark','system']){
      await page.locator('select[aria-label="閱讀主題"]').selectOption(theme);
      for(const width of [320,390,768,1280]){
        await page.setViewportSize({width,height:925});
        const checks=await page.evaluate(async()=>{
          await document.fonts.ready;
          const el=document.documentElement;
          return [el.clientWidth,el.scrollWidth,el.dataset.theme,
            [...document.fonts].some(f=>f.family.startsWith('KaTeX')&&f.status==='loaded'),
            document.querySelectorAll('.katex-error').length];
        });
        assert.deepEqual(checks,[width,width,theme==='light'?'light':'dark',true,0],id+' '+theme+' '+width);
      }
    }
  }
  assert.deepEqual(allLabs,['2','5','6','9','10','11','13','14','16','17','20']);
  console.log('PASS: 11 labs, 2 animations, 4 widths, 3 themes, KaTeX');
  await visit(page,'index');
  await page.getByRole('button',{name:'目錄',exact:true}).click();
  const query=page.locator('#mf-catalog input');
  for(const [term,expected] of [
    ['3.5','problems-geometry.html'],['Chapter 3 Problem 20','problems-conservation.html#q20'],
    ['第三章第 20 題','problems-conservation.html#q20'],['Chapter 2 Problem 20','problems-wave.html#q20'],
    ['第三章第 5(c) 題','problems-characteristics.html#q5-c'],
    ['Legendre transform','problems-variational.html'],['Jacobian','problems-characteristics.html'],
    ['N-wave','n-wave.html'],
  ]){
    await query.fill(term);
    assert.ok(await page.locator('#mf-catalog a[href="./'+expected+'"]').count(),term);
    if(term==='第三章第 20 題')assert.equal(await page.locator('#mf-catalog a[href="./problems-wave.html#q20"]').count(),0);
  }
  await query.fill('第三章第 5(c) 題');
  await page.locator('#mf-catalog a[href="./problems-characteristics.html#q5-c"]').click();
  await page.waitForURL('**/problems-characteristics.html#q5-c');
  await page.locator('#q5-c').waitFor();
  assert.ok(page.url().endsWith('#q5-c'));
  assert.equal(await page.locator('[data-stage][open]').count(),0);
  await page.locator('.mf-menu').click();
  await page.getByRole('button',{name:'本篇目錄'}).click();
  await page.locator('#mf-catalog a[href="#q6-b"]').click();
  assert.ok(page.url().endsWith('#q6-b'));
  await visit(page,'n-wave','#exercise-audit');
  await page.setViewportSize({width:320,height:925});
  assert.equal(await page.locator('#practice-coverage tbody tr').count(),44);
  assert.equal(await page.locator('#reading-sources dt').count(),9);
  assert.equal(await page.locator('#audit tbody tr').count(),30);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.goto(base+'/dist/index.html');
  await page.locator('.mf-menu').click();
  await page.locator('#mf-catalog input').fill('Chapter 3 Problem 20');
  await page.locator('#mf-catalog a[href="./problems-conservation/index.html#q20"]').click();
  await page.waitForURL('**/dist/problems-conservation/index.html#q20');
  await page.locator('#q20').waitFor();
  assert.ok(page.url().endsWith('/dist/problems-conservation/index.html#q20'));
  assert.equal(await page.locator('[data-stage][open]').count(),0);
  console.log('PASS: book and page navigation, chapter-qualified search, audit and React route');
  assert.deepEqual(errors,[]);
  console.log('PASS: no failed assets, JavaScript errors or CSP violations');
} finally{
  await browser?.close();
  await new Promise(ok=>server.close(ok));
}
