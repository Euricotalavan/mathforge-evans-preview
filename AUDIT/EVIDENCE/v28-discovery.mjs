import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, writeFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {pathToFileURL} from 'node:url';

const root=process.cwd();
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(req.url==='/favicon.ico')return res.writeHead(204).end();
  if(!path.startsWith(root+sep))return res.writeHead(403).end();
  try{res.writeHead(200,{'content-type':mime[extname(path)]??'application/octet-stream'}).end(await readFile(path));}
  catch{res.destroy();}
});
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
const entry=process.env.MATHFORGE_PLAYWRIGHT;
const {chromium}=await import(entry?pathToFileURL(resolve(entry)).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.MATHFORGE_CHROME});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const errors=[];
page.on('pageerror', error=>errors.push(error.message));
page.on('console', message=>{if(message.type()==='error')errors.push(message.text());});
const result={browser:browser.version(),exercises:{},discoveries:{},errors};
const base='http://127.0.0.1:'+server.address().port;
const route=(slug,layout='preview')=>base+'/'+(layout==='preview'?'preview/'+slug+'.html':'dist/'+slug+'/index.html');
const open=(slug,hash='',layout='preview')=>page.goto(route(slug,layout)+hash);
const activity=key=>page.locator('[data-discovery="'+key+'"]');
const checked=card=>card.locator('details[data-check]').evaluate(el=>el.open);
async function verify(card){
  await card.locator('[data-predict]').press('Enter');
  assert.equal(await checked(card),true);
}
try{
  await open('wave-dimensions');
  const w=activity('wave-weight');
  for(const [n,a,derivative,value] of [[1,0,0,0],[3,1,0,0],[5,2,0,-2],[7,3,0,-6],[5,1,2,0]]){
    await w.locator('[data-dimension]').selectOption(String(n));
    const power=w.locator('[data-power]');
    await power.press('Home');
    for(let i=0;i<2*a;i+=1)await power.press('ArrowRight');
    assert.equal(await checked(w),false);
    await verify(w);
    assert.equal(Number(await w.locator('[data-derivative-coefficient]').textContent()),derivative);
    assert.equal(Number(await w.locator('[data-value-coefficient]').textContent()),value);
  }
  await page.getByRole('link',{name:'直接看引理與證明'}).press('Enter');
  assert.match(page.url(),/#lemma2$/);
  assert.ok(await page.locator('#lemma2').isVisible());
  result.weight='five dimension/power pairs and keyboard proof bypass';

  await open('entropy-duality');
  const goal=activity('adjoint-measure');
  assert.equal(await checked(goal),false);
  await goal.locator('summary').press('Enter');
  assert.equal(await checked(goal),true);
  const endpoint=activity('adjoint-endpoint');
  await endpoint.locator('xpath=../summary').press('Enter');
  await endpoint.locator('select').selectOption({label:'初時'});
  await verify(endpoint);
  assert.match(await endpoint.locator('[data-feedback]').innerText(),/留在路徑/);
  await page.getByRole('link',{name:'用原有特徵動畫核對負號'}).press('Enter');
  assert.match(page.url(),/#source-test-lab$/);
  await open('entropy-uniqueness','#limit','dist');
  assert.ok(await page.locator('#limit').isVisible());
  assert.equal(await checked(activity('adjoint-squeeze')),false);
  result.entropy='endpoint feedback, animation link and independent React proof anchor';

  await open('problems-conservation','#q20');
  const first=activity('q20-first');
  assert.equal(await checked(first),false);
  assert.equal(await page.locator('#q20-timeline').evaluate(el=>el.open),false);
  assert.equal(await activity('q20-speeds').isVisible(),false);
  await first.locator('input').fill('左震波 1/2，扇 0 到 2，右震波 1');
  await first.locator('select').selectOption({label:'右震波與右扇界'});
  await verify(first);
  assert.ok(await first.locator('svg').isVisible());
  assert.equal(await page.locator('#q20-timeline').evaluate(el=>el.open),false);
  for(const key of ['q20-speeds','q20-merge','q20-cost','q20-transfer']){
    const card=activity(key);
    await card.locator('xpath=../summary').press('Enter');
    assert.equal(await checked(card),false);
    if(key==='q20-cost'){
      await page.locator('#q20-timeline > summary').press('Enter');
      await page.locator('#q20 [data-reveal]').press('Enter');
      assert.equal(await page.locator('#q20 [data-stage="5"]').evaluate(el=>el.open),true);
    }
    await card.locator('[data-check] > summary').press('Enter');
    assert.equal(await checked(card),true);
    if(key==='q20-cost'){
      await page.waitForFunction(()=>!document.querySelector('#q20-timeline').open);
      assert.equal(await page.locator('#q20 [data-stage="5"]').evaluate(el=>el.open),false);
    }
  }
  result.exercises.q20='first rays stay separate from timeline, independent cost hides wave answer, transfer can skip';

  const catalog=await readFile(resolve(root,'preview/catalog.js'),'utf8');
  const slugs=JSON.parse(catalog.match(/const catalog = (.*);/)[1]).flatMap(chapter=>
    chapter.groups.flatMap(group=>group.entries.map(entry=>entry.slug)));
  for(const slug of slugs){
    const source=await readFile(resolve(root,'src/lessons',slug,'index.html'),'utf8');
    const keys=[...source.matchAll(/data-discovery="([^"]+)"/g)].map(m=>m[1]);
    if(!keys.length)continue;
    await open(slug);
    for(const key of keys){
      const card=activity(key);
      const parent=card.locator('xpath=..');
      if(await parent.evaluate(el=>el.matches('details.discovery-step')&&!el.open)){
        await parent.locator(':scope > summary').press('Enter');
      }
      assert.equal(await checked(card),false,key);
      await card.locator('[data-check] > summary').press('Enter');
      assert.equal(await checked(card),true,key);
      await card.locator('[data-check] > summary').press('Enter');
    }
    result.discoveries[slug]=keys;
  }
  for(const [slug,id,selector,mode] of [
    ['green-function','half-lab','#half-view','transfer'],
    ['heat-ball','weight-lab','#weight-view','comparison'],
    ['legendre-transform','support-lab','#support-view','solution'],
  ]){
    await open(slug);
    const svgs=page.locator('#'+id+' [data-drawing] svg');
    assert.equal(await svgs.count(),1);
    await page.locator(selector).selectOption(mode);
    assert.equal(await svgs.count(),slug==='legendre-transform'?2:3);
    result.discoveries[slug]=[...(result.discoveries[slug]??[]),'one-panel default and additional comparisons'];
  }
  await open('envelopes');
  const readout=page.locator('#lines-lab [data-formula]');
  assert.doesNotMatch(await readout.innerText(),/切點/);
  await page.locator('#lines-show').selectOption('show');
  assert.match(await readout.innerText(),/切點/);
  result.discoveries.envelopes.push('intersection mode hides tangent until reveal');
  await open('characteristic-local');
  await page.locator('#fold-A').fill('2');
  await page.locator('#fold-lab [data-critical]').press('Enter');
  assert.equal(await page.locator('#fold-t').inputValue(),'1');
  assert.match(await page.locator('#fold-lab [data-formula]').innerText(),/0[.]5/);
  result.discoveries['characteristic-local']=['critical normalized time 1 versus physical time 0.5'];
  await open('n-wave');
  const waveWidth=async exponent=>{
    await page.locator('#rescale-k').fill(String(exponent));
    const tex=(await page.locator('#rescale-lab annotation').allTextContents()).find(v=>v.includes('原尺度寬度'));
    return Number(tex.split('=').at(-1));
  };
  assert.ok(Math.abs(await waveWidth(2)-2*await waveWidth(0))<3e-5);
  result.discoveries['n-wave'].push('physical support width doubles from t=1 to t=4');
  for(const [slug,number,clue] of [
    ['problems-characteristics',5,/初始點/],['problems-characteristics',6,/密度 3/],
    ['problems-variational',11,/斜率 0/],['problems-variational',13,/往左推/],
  ]){
    await open(slug,'#q'+number);
    const question=page.locator('#q'+number);
    await question.locator('[data-next]').press('Enter');
    assert.match(await question.locator('[data-stage="1"]').innerText(),clue);
    assert.equal(await question.locator('[data-stage="5"]').isVisible(),false);
    await question.locator('[data-next]').press('Enter');
    assert.ok(await question.locator('[data-stage="2"]').isVisible());
    result.exercises[slug+'-'+number]='local first hint, then a tool; full answer stays hidden';
  }
  assert.deepEqual(errors,[]);
}finally{
  await writeFile(resolve(root,'AUDIT/EVIDENCE/V28-DISCOVERY-BROWSER.json'),JSON.stringify(result,null,2)+'\n');
  await browser.close();
  server.close();
}
console.log(JSON.stringify({lessons:Object.keys(result.discoveries).length, errors}));
