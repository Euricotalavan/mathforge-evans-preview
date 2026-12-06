import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {pathToFileURL} from 'node:url';

const root=process.cwd(), mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost'),file=resolve(root,'.'+url.pathname);
  if(url.pathname==='/favicon.ico')return res.writeHead(204).end();
  if(!file.startsWith(root+sep))return res.writeHead(403).end();
  try{const bytes=await readFile(file);res.writeHead(200,{'content-type':mime[extname(file)]??'application/octet-stream'}).end(bytes);}
  catch{res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port, pm=process.env.MATHFORGE_PLAYWRIGHT;
const {chromium}=await import(pm?pathToFileURL(resolve(pm)).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.MATHFORGE_CHROME});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const log={browser:browser.version(),checks:{},panels:{},errors:[],failures:[]};
page.on('pageerror',e=>log.errors.push({url:page.url(),message:e.message}));
page.on('console',m=>{if(m.type()==='error')log.errors.push({url:page.url(),message:m.text()});});
const check=async(name,run)=>{try{log.checks[name]=await run()??'pass';}catch(e){log.failures.push({name,error:e.message});}};
const open=(slug,hash='',layout='preview')=>page.goto(base+'/'+layout+'/'+(layout==='preview'?slug+'.html':slug+'/index.html')+hash);
const loc=s=>page.locator(s);
const has=async(s,re)=>assert.match(await loc(s).innerText(),re);
const panels=id=>loc(id+' [data-drawing] svg').count();
const focus=id=>page.waitForFunction(id=>document.activeElement?.id===id,id,{timeout:5000});
const near=(a,b)=>assert.ok(Math.abs(a-b)<5e-5,String(a)+' != '+b);
page.setDefaultTimeout(6500);
try{
  await check('shared-cutoff',async()=>{
    await open('laplace');
    await loc('#singular-cut').fill('3');
    for(const k of ['surgery','limit'])assert.equal(await loc('#'+k+'-cut').inputValue(),'3');
    await loc('#surgery-cut').fill('1');
    assert.equal(await loc('#singular-cut').inputValue(),'1');
    assert.equal(await loc('#limit-cut').inputValue(),'1');
    await has('#surgery-lab',/外單位法向量/);
    return [.001,.1];
  });
  await check('mean-value',async()=>{
    await open('mean-value');
    await loc('#shape-kind').selectOption('bowl');
    await loc('#shape-r').fill('0.8');
    await has('#shape-lab',/0\.64/);
    await loc('#shape-kind').selectOption('saddle');
    await has('#shape-lab',/互消/);
  });
  await check('rigidity-scale-and-remainder',async()=>{
    await open('rigidity');
    await loc('#estimate-r').fill('2');
    await has('#estimate-lab [data-scale]',/L¹ = 10\.6667/);
    await loc('#estimate-mode').selectOption('mass');
    await has('#estimate-lab [data-scale]',/0\.125.*L¹ = 1\.3333/);
    await loc('#estimate-mode').selectOption('scaled');
    await has('#estimate-lab [data-scale]',/L¹ = 5\.3333/);
    await loc('#estimate-lab summary').press('Enter');
    await loc('#estimate-dim').selectOption({label:'3'});
    await loc('#estimate-k').fill('4');
    await loc('#remainder-n').fill('3');
    const numbers=await loc('#remainder-lab annotation').allTextContents();
    near(Number(numbers.join(' ').match(/0\.0833\d*/)?.[0]),1/12);
    near(Number(numbers.join(' ').match(/0\.25\d*/)?.[0]),1/4);
    await loc('#remainder-lab summary').press('Enter');
    await loc('#remainder-r').fill('0.6');
    return {masses:[32/3,4/3,16/3],error:1/12,bound:1/4};
  });
  await check('Poisson-optional-proof',async()=>{
    await open('green-function','#half-poisson');
    const note=loc('#half-poisson details').filter({hasText:'複分析與 Fourier'});
    assert.equal(await note.evaluate(e=>e.open),false);
    await has('#half-poisson',/權重總和為/);
    await note.locator('summary').press('Enter');
    await has('#half-poisson',/留數/);
    assert.match(await loc('#half-poisson a[href$="#mollify"]').last().getAttribute('href'),/mean-value\.html#mollify$/);
  });
  await check('heat-and-wave-scales',async()=>{
    await open('heat-regularity');
    assert.equal(await panels('#scale-lab'),1);
    await loc('#scale-r').fill('0');
    await loc('#scale-mode').selectOption('derivatives');
    assert.deepEqual(await loc('#scale-lab annotation').allTextContents(),['1',',\\quad 2',',\\quad 2']);
    await loc('#scale-mode').selectOption('advanced');
    await loc('#scale-k').fill('3');await loc('#scale-l').fill('2');
    await has('#scale-lab',/積分體積/);
    await open('wave-energy','#depend-lab');
    await loc('#depend-y').fill('4');await has('#depend-lab',/不進入/);
    await loc('#depend-y').fill('0');await has('#depend-lab',/可能影響/);
    await loc('#depend-t').fill('2');await loc('#depend-x').fill('0.5');
    await has('#depend-lab',/可能影響/);
  });
  await check('envelopes-and-phase',async()=>{
    await open('envelopes','#branches-lab');
    assert.equal(await panels('#branches-lab'),1);
    assert.equal(await loc('#branches-lab [data-stationary]').isVisible(),false);
    await loc('#branches-lab summary').press('Enter');
    await loc('#branches-kind').selectOption('fold');
    await loc('#branches-x').fill('0');await loc('#branches-y').fill('0');
    await loc('#branches-stage').selectOption('stationary');
    assert.equal(await loc('#branches-kind').inputValue(),'fold');
    assert.equal(await loc('#branches-pick option').count(),4);
    await loc('#branches-pick').selectOption('1');await loc('#branches-view').selectOption('slice');
    await open('hamilton-ode','#phase-lab');
    assert.equal(await panels('#phase-lab'),1);
    const energy=async()=>Number((await loc('#phase-lab annotation').allTextContents()).find(s=>s.startsWith('H=')).slice(2));
    const initial=await energy();
    await loc('#phase-t').fill('1.3');near(await energy(),initial);
    await loc('#phase-view').selectOption('timeline');assert.equal(await panels('#phase-lab'),3);
    return {stationaryRoots:4,energy:initial};
  });
  await check('short-path-and-two-moves',async()=>{
    await open('hopf-lax-solution','#short-lab');
    assert.equal(await panels('#short-lab'),1);
    await loc('#short-v').fill('1.15');await has('#short-lab',/任選候選速度/);
    const before=await loc('#short-h').inputValue();
    await loc('#short-lab [data-best]').press('Enter');
    assert.equal(await loc('#short-dir').inputValue(),'backward');
    assert.equal(await loc('#short-h').inputValue(),before);
    assert.equal(await loc('#short-v').isVisible(),false);
    await has('#short-lab',/真正的最小化路徑/);
    await open('hj-weak-solutions','#routes-lab');
    await loc('#routes-x').fill('1');assert.equal(await panels('#routes-lab'),1);
    await loc('#routes-result').selectOption('score');await has('#routes-lab',/移動成本相消/);
    await loc('#routes-kind').selectOption('fixed');
    assert.equal(await loc('#routes-x').inputValue(),'1');await has('#routes-lab',/初始成本相消/);
  });
  await check('Gronwall-two-views',async()=>{
    await open('hj-uniqueness','#cutoff-lab');
    assert.equal(await panels('#cutoff-lab'),1);
    assert.equal(await loc('#cutoff-delta').isVisible(),false);
    await has('#cutoff-lab',/不可積/);
    await loc('#cutoff-view').selectOption('repair');
    const delta=Number(await loc('#cutoff-delta').inputValue());
    await loc('#cutoff-lab [data-half]').tap();
    assert.ok(Number(await loc('#cutoff-delta').inputValue())<delta);
    assert.equal(await panels('#cutoff-lab'),2);
  });
  await check('legacy-and-new-study',async()=>{
    const key='mathforge:evans:chapter-two:study', key3='mathforge:evans:chapter-three:study';
    await open('index');
    await page.evaluate(([key,key3])=>{
      localStorage.setItem(key,JSON.stringify({status:{5:'done',17:'review'},steps:{5:4,17:2},last:null}));
      localStorage.setItem(key3,JSON.stringify({status:{'q5-c':'review'},steps:{},last:null}));
    },[key,key3]);
    await open('problems-laplace','#q5-c');
    const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    await focus('q5-c');
    const initial=await read();
    assert.deepEqual(initial.legacyParts['5'],{status:'done',steps:4});
    assert.equal(initial.steps['q5-c'],undefined);
    await has('#q5 [data-part-summary]',/0／4.*舊版整題曾標為完成/);
    await loc('#q5-c [data-next]').press('Enter');
    assert.equal(await loc('#q5-a [data-stage]:visible').count(),0);
    for(const id of ['a','b','c','d']){
      await loc('#q5-'+id+' [data-status]').selectOption('done');
      if(id==='a')await has('#q5 [data-part-summary]',/1／4/);
    }
    await has('#q5 [data-part-summary]',/4／4/);
    await page.reload();
    assert.equal(await loc('#q5-d [data-status]').inputValue(),'done');
    assert.equal((await read()).steps['q5-c'],1);
    await open('problems-heat','#q17-c');
    await loc('#q17-c [data-reveal]').tap();
    assert.equal(await loc('#q17-c [data-stage="5"]').isVisible(),true);
    assert.equal(await loc('#q17-a [data-stage="5"]').isVisible(),false);
    assert.equal((await read()).legacyParts[17].steps,2);
    await loc('#q17-d [data-status]').selectOption('thinking');
    await open('problems-laplace');
    assert.match(await loc('[data-resume]').getAttribute('href'),/#q17-d$/);
    await loc('[data-resume]').press('Enter');await focus('q17-d');
    await open('problems-characteristics','#q5-c');
    assert.equal(await loc('#q5-c [data-status]').inputValue(),'review');
    return {legacy:'done',from:'0/4',partial:'1/4',completed:'4/4',afterReload:true,resume:'q17-d'};
  });
  await check('cross-page-keyboard-and-history',async()=>{
    await open('index');
    await loc('.mf-menu').press('Enter');
    await loc('#mf-catalog input').fill('Chapter 2 Problem 5(d)');
    await loc('#mf-catalog a[href$="problems-laplace.html#q5-d"]').press('Enter');
    await focus('q5-d');
    await page.getByRole('heading',{name:'第 5 題（d）'}).waitFor();
    assert.equal(await loc('#q5-d [data-stage="5"][open]').count(),0);
    await page.goBack();assert.match(page.url(),/index\.html$/);
    await page.goForward();await focus('q5-d');
    const top=await loc('#q5-d').evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(top>=45);
    await open('problems-characteristics','#q5-c','dist');await focus('q5-c');
    assert.equal(await loc('#q5 [data-stage="5"][open]').count(),0);
    return {target:'q5-d',top,history:true,react:'q5-c'};
  });
  await check('motion-and-scroll',async()=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    await open('wave');
    const play=loc('#compare-lab [data-play]'),time=loc('#compare-t');
    assert.equal(await play.isDisabled(),true);
    const before=await time.inputValue();
    await time.press('ArrowRight');assert.notEqual(await time.inputValue(),before);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await play.press('Enter');
    await page.waitForFunction(()=>document.querySelector('#compare-lab [data-play]').textContent.includes('暫停'));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>document.querySelector('#compare-lab [data-play]').disabled);
    assert.match(await play.innerText(),/播放/);
    await page.setViewportSize({width:320,height:700});
    await open('green-function','#representation');
    await loc('.mf-scroll-hint:visible + .math-block').first().press('ArrowRight');
    await page.waitForFunction(()=>[...document.querySelectorAll('.math-block')].some(e=>e.scrollLeft>0),null,{timeout:4500});
    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'no-preference'});
  });
  await check('source-crossreferences',async()=>{
    await open('river','#sources');
    assert.match(await loc('#sources a[href$="problems-characteristics.html#q4"]').getAttribute('href'),/#q4$/);
    await open('laplace','#limit');
    await has('#limit',/Gilbarg–Trudinger/);
  });
  await check('reader-record-export',async()=>{
    await page.goto(base+'/AUDIT/V30-READER-FORM.html');
    await loc('[name=reader]').fill('TEST-01');
    await loc('[name=version]').selectOption('V29');
    await loc('[name=task]').selectOption('A4');
    await loc('[name=reason]').fill('=1+2');
    await loc('[name=math]').selectOption('1');
    await loc('button[type=submit]').press('Enter');
    assert.equal(await loc('tbody tr').count(),1);
    const download=page.waitForEvent('download');
    await loc('#export').press('Enter');
    const file=await download;
    assert.equal(file.suggestedFilename(),'mathforge-v30-reader.csv');
    const csv=await readFile(await file.path(),'utf8');
    assert.match(csv,/TEST-01/);
    assert.ok(csv.includes("'=1+2"));
  });
  await check('panel-census',async()=>{
    const source=(await readFile(resolve(root,'preview/catalog.js'),'utf8')).match(/const catalog = (.*);/)[1];
    const slugs=JSON.parse(source).flatMap(c=>c.groups.flatMap(g=>g.entries.map(e=>e.slug)));
    for(const slug of slugs){
      await open(slug);
      log.panels[slug]=await loc('figure.experiment').evaluateAll(nodes=>nodes.map((el,i)=>{
        const fields=[...el.querySelectorAll('input,select,button')];
        return {id:el.id||el.closest('article[data-question][id]')?.id||'figure-'+(i+1),fields:fields.length,visible:fields.filter(e=>e.getClientRects().length).length,
          plots:el.querySelectorAll('svg').length,play:Boolean(el.querySelector('[data-play]')),
          reset:[...el.querySelectorAll('button')].some(b=>/重設|回到|重來/.test(b.textContent))};
      }));
    }
    const count=Object.values(log.panels).flat().length;
    assert.equal(count,188);
    return count;
  });
}finally{
  await writeFile(resolve(root,'AUDIT/EVIDENCE/V29-BROWSER-OBSERVATIONS.json'),JSON.stringify(log,null,2)+'\n');
  await browser.close();
  await new Promise(ok=>server.close(ok));
}
console.log(JSON.stringify({checks:Object.keys(log.checks),errors:log.errors,failures:log.failures}));
assert.deepEqual(log.errors,[]);
assert.deepEqual(log.failures,[]);
