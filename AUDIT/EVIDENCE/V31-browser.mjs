import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';

const env=process.env,root=resolve('.');
const snapshots=new Map([
  ['/v29',env.MATHFORGE_V29_ROOT],['/rejected',env.MATHFORGE_V31_REJECTED_ROOT],
].filter(([,directory])=>directory).map(([prefix,directory])=>[prefix,resolve(directory)]));
const {chromium}=await import(env.MATHFORGE_PLAYWRIGHT?pathToFileURL(env.MATHFORGE_PLAYWRIGHT).href:'playwright');
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8',
  '.css':'text/css;charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname.endsWith('/favicon.ico'))return res.writeHead(204).end();
  const [prefix,home]=[...snapshots].find(([prefix])=>pathname.startsWith(prefix+'/'))??['',root];
  const name=resolve(home,'.'+pathname.slice(prefix.length));
  if(!name.startsWith(home+sep))return res.writeHead(403).end();
  try{const bytes=await readFile(name);res.writeHead(200,{'Content-Type':mime[extname(name)]??'application/octet-stream'}).end(bytes);}
  catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const url=(layout,slug,hash='')=>origin+'/'+layout+'/'+(slug==='index'?'index.html':
  layout==='dist'?slug+'/index.html':slug+'.html')+hash;
const report={widths:[320,390,1280],themes:['light','dark','system'],matrix:[],journeys:{},errors:[]};
const observe=page=>{
  page.on('pageerror',error=>report.errors.push([page.url().replace(origin,''),error.message]));
  page.on('console',msg=>{if(msg.type()==='error')report.errors.push([page.url().replace(origin,''),msg.text()]);});
  page.on('response',res=>{if(res.status()>=400)report.errors.push([res.url().replace(origin,''),res.status()]);});
};
async function navigate(page,layout,slug,hash=''){
  const response=await page.goto(url(layout,slug,hash));
  assert.equal(response?.status(),200,layout+'/'+slug);
}
const panel=page=>page.locator('#q20-lab');
const formula=page=>panel(page).locator('[data-formula]');
const field=page=>panel(page).locator('[data-exact-time]');
const focus=page=>panel(page).locator('[data-knob="focus"]');
const eventButtons=['右波入扇','左波入扇','兩道震波合併'];
async function openAnimation(page){
  const summary=page.locator('#q20-timeline > summary');
  if(!await summary.evaluate(e=>e.parentElement.open))await summary.press('Enter');
  await panel(page).locator('svg').first().waitFor();
}
const parseList=value=>value?.split(',\\;').map(s=>Number(s.trim().replace(/\\times 10\^\{(-?\d+)\}/,'e$1')))??[];
async function read(page){
  const saved=await formula(page).evaluate(e=>{
    let exact,near;
    const pieces=[];
    for(const node of e.childNodes){
      if(node.nodeType===Node.TEXT_NODE){
        pieces.push(node.textContent);
        const following=node.nextSibling?.querySelector?.('annotation')?.textContent;
        if(node.textContent.includes('解析同價出發點')||node.textContent.includes('解析：三個同價出發點'))exact=following;
        if(node.textContent.includes('近同價候選')||node.textContent.includes('浮點容差內的候選'))near=following;
      }
    }
    return {prose:pieces.join(''),tex:[...e.querySelectorAll('annotation')].map(x=>x.textContent),exact,near};
  });
  return {...saved,inputs:{time:await field(page).inputValue(),lock:await focus(page).inputValue()},
    analytic:parseList(saved.exact),nearOnly:parseList(saved.near)};
}
async function typeTime(page,t,id){
  await focus(page).selectOption(id);
  await field(page).fill(String(t));
  await field(page).press('Enter');
  return read(page);
}
function equalPoints(actual,expected,tolerance=8e-12){
  assert.equal(actual.length,expected.length);
  actual.forEach((v,i)=>assert.ok(Math.abs(v-expected[i])<tolerance,v+' vs '+expected[i]));
}
const T=6+4*Math.sqrt(2),h=1e-7;
const checks=[
  [1-h,'right',[h,2-h],[0]], [1,'right',[0,2],[],0], [1+h,'right',[0,2*Math.sqrt(1+h)],[]],
  [2-h,'left',[-2+h/2,-h/2],[0]], [2,'left',[-2,0],[],1], [2+h,'left',[-Math.sqrt(2*(2+h)),0],[]],
  [T-h,'right',[0,2*Math.sqrt(T-h)],[]], [T,'joined',[-2-2*Math.sqrt(2),0,4+2*Math.sqrt(2)],[],2],
  [T+h,'joined',[1-(T+h)/2,1+(T+h)/2],[]],
];
const roundedDecimals=[
  ['0.99999999999999999','right',1],['1.00000000000000001','right',1],
  ['1.99999999999999999','left',2],['2.00000000000000001','left',2],
];
const exactDecimals=[['1','right',1],['1.0','right',1],['2','left',2],['2e0','left',2]];
const distinctDecimals=[
  ['0.9999999999999999','right',-1],['1.0000000000000002','right',1],
  ['1.9999999999999998','left',-1],['2.0000000000000004','left',1],
];
async function precision(page){
  const rounded=[],exact=[],distinct=[];
  for(const [raw,id,time] of roundedDecimals){
    const state=await typeTime(page,raw,id);
    assert.equal(state.inputs.time,raw);
    assert.match(state.prose,/入扇時刻的浮點近似.*不判定同價/);
    assert.doesNotMatch(state.prose,/事件當刻|解析同價出發點/);
    assert.ok(state.tex.includes('t\\approx '+time));
    equalPoints(state.analytic,[]);
    equalPoints(state.nearOnly,id==='right'?[0,2]:[-2,0]);
    rounded.push(state);
  }
  for(const [raw,id,time] of exactDecimals){
    const state=await typeTime(page,raw,id);
    assert.match(state.prose,/事件當刻/);
    assert.doesNotMatch(state.prose,/浮點近似/);
    assert.ok(state.tex.includes('t='+time));
    equalPoints(state.analytic,id==='right'?[0,2]:[-2,0]);
    assert.deepEqual(state.nearOnly,[]);
    exact.push(state);
  }
  for(const [raw,id,side] of distinctDecimals){
    const state=await typeTime(page,raw,id);
    assert.doesNotMatch(state.prose,/時刻的浮點近似|事件當刻/);
    assert.equal(state.analytic.length,2);
    const central=id==='right'?state.analytic[0]:state.analytic[1];
    if(side<0)assert.ok(id==='right'?central>0:central<0);
    else assert.equal(central,0);
    distinct.push(state);
  }
  for(const [j,[raw,id]] of [roundedDecimals[0],roundedDecimals[2]].entries()){
    await typeTime(page,raw,id);
    await panel(page).getByRole('button',{name:eventButtons[j],exact:true}).click();
    const state=await read(page);
    assert.match(state.prose,/事件當刻/);
    equalPoints(state.analytic,id==='right'?[0,2]:[-2,0]);
  }
  await typeTime(page,roundedDecimals[2][0],'left');
  await panel(page).locator('input[data-knob="t"]').press('Home');
  const slider=await read(page);
  assert.doesNotMatch(slider.prose,/浮點近似|事件當刻/);
  assert.equal(slider.analytic.length,2);
  return {rounded,exact,distinct,presetsRestoreExact:true,sliderClearsTypedProvenance:true};
}
async function nine(page){
  const outcomes=[];
  for(const [t,id,expected,near,button] of checks){
    let outcome;
    if(button===undefined)outcome=await typeTime(page,t,id);
    else{
      await panel(page).getByRole('button',{name:eventButtons[button],exact:true}).click();
      outcome=await read(page);
      assert.match(outcome.prose,/事件當刻/);
      assert.equal(outcome.inputs.lock,id);
    }
    equalPoints(outcome.analytic,expected,button===2?5.1e-8:8e-12);
    equalPoints(outcome.nearOnly,near);
    assert.match(outcome.prose,expected.length===3?/解析：三個同價出發點/:/解析同價出發點（2 個）/);
    if(near.length)assert.match(outcome.prose,/不是最小點/);
    outcomes.push({t,id,source:button===undefined?'typed':'event-button',...outcome});
  }
  const typed=await typeTime(page,T,'joined');
  assert.equal(typed.analytic.length,0);assert.equal(typed.nearOnly.length,3);
  assert.match(typed.prose,/合併時刻的浮點近似.*不判定同價/);
  assert.doesNotMatch(typed.prose,/事件當刻|解析同價出發點|解析：三個同價出發點/);
  equalPoints((await typeTime(page,40,'joined')).analytic,[-19,21]);
  const missing=await typeTime(page,40,'left');
  assert.match(missing.prose,/所選震波在此剖面不存在/);
  assert.deepEqual(missing.analytic,[]);
  await field(page).fill('0');
  assert.equal(await field(page).evaluate(x=>x.validity.customError),true);
  assert.deepEqual((await read(page)).analytic,[]);
  return {outcomes,typed,postMerger40:2,absentLock:true,invalidTimeRejected:true};
}
async function viewport(page,width,theme){
  const sel=page.getByRole('combobox',{name:'閱讀主題'});
  await sel.selectOption(theme);
  const geometry=await page.evaluate(async ()=>{
    await document.fonts.ready;
    return {window:innerWidth,scroll:document.documentElement.scrollWidth,theme:document.documentElement.dataset.theme,
      math:document.querySelectorAll('.katex').length,errors:document.querySelectorAll('.katex-error').length};
  });
  assert.equal(geometry.window,width);
  assert.ok(geometry.scroll<=width,JSON.stringify(geometry));
  assert.equal(geometry.theme,theme==='light'?'light':'dark');
  assert.ok(geometry.math>0);assert.equal(geometry.errors,0);
  return geometry;
}
async function moving(page){
  const card=page.locator('#lax-moving-test');
  assert.equal(await card.getAttribute('data-discovery'),'lax-moving-test');
  assert.match(await card.locator(':scope > p').innerText(),/整條震波上非負.*在一段非空時間區間上為正/);
  assert.equal(await card.locator('details').evaluate(x=>x.open),false);
  await card.locator('summary').press('Enter');
  assert.equal(await card.locator('details').evaluate(x=>x.open),true);
  const tex=await card.locator('details annotation').allTextContents();
  const text=await card.locator('details').innerText();
  assert.ok(tex.some(s=>s.includes('-I/2')&&s.includes('=I/2')));
  assert.ok(tex.some(s=>s.includes('beta(t-1)-\\beta(t-3)')));
  assert.match(text,/只在一段為正還不夠/);
  assert.match(text,/面積相同、符號相反/);
  assert.match(text,/兩個時空積分反而各自為零/);
  return {opens:true,exactSigns:true,oppositeBumps:true};
}
async function navigation(page,layout){
  await navigate(page,layout,'index');
  await page.locator('.mf-menu').press('Enter');
  const search=page.getByRole('searchbox',{name:'搜尋教材或題號'});
  await search.fill('Chapter 3 Problem 20');
  const result=page.locator('#mf-catalog a[href*="problems-conservation"][href$="#q20"]');
  await result.press('Enter');
  await page.waitForFunction(()=>document.activeElement?.id==='q20');
  await page.locator('#q20 [data-next]').press('Enter');
  assert.equal(await page.locator('#q20 [data-stage="1"][open]').count(),1);
  assert.equal(await page.locator('#q20 [data-stage="5"][hidden]').count(),1);
  await page.locator('#q20 [data-status]').selectOption('thinking');
  await page.goBack();assert.match(page.url(),/\/index\.html$/);
  await page.goForward();await page.waitForFunction(()=>document.activeElement?.id==='q20');
  await page.reload();
  assert.equal(await page.locator('#q20 [data-status]').inputValue(),'thinking');
  assert.equal(await page.locator('#q20 [data-stage="1"]:not([hidden])').count(),1);
  await navigate(page,layout,'problems-heat','#q17-c');
  assert.equal(await page.locator('#q17-c [data-status]').inputValue(),'');
  await page.locator('#q17-c [data-status]').selectOption('review');
  await navigate(page,layout,'problems-laplace');
  const resume=page.locator('[data-resume]');
  assert.match(await resume.getAttribute('href'),/#q17-c$/);
  await resume.press('Enter');
  await page.waitForFunction(()=>document.activeElement?.id==='q17-c');
  assert.equal(await page.locator('#q17-c [data-status]').inputValue(),'review');
  await navigate(page,layout,'problems-geometry');
  assert.match(await page.locator('[data-resume]').getAttribute('href'),/#q20$/);
  return {chapterThree:'thinking',chapterTwo:'review',hintPreserved:true,chapterIsolation:true,history:true,resume:true};
}

let browser;
try{
  browser=await chromium.launch({executablePath:env.MATHFORGE_CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
  report.browser=browser.version();
  if(env.MATHFORGE_V31_REJECTED_ROOT){
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    observe(page);
    await navigate(page,'rejected/preview','problems-conservation','#q20');
    await openAnimation(page);
    const reproduced=[];
    for(const [raw,id] of roundedDecimals){
      const state=await typeTime(page,raw,id);
      assert.equal(state.inputs.time,raw);
      assert.match(state.prose,/事件當刻/);
      assert.ok(state.analytic.includes(0));
      reproduced.push(state);
    }
    report.rejectedCandidateRoundedDecimals=reproduced;
    await page.close();
  }
  if(env.MATHFORGE_V29_ROOT){
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    observe(page);await navigate(page,'v29/preview','problems-conservation','#q20');
    await openAnimation(page);
    const older=await typeTime(page,1-h,'right'),left=await typeTime(page,2-h,'left');
    assert.match(older.prose,/同價出發點/);assert.match(left.prose,/同價出發點/);
    assert.equal(parseList(older.tex.at(-1)).length,3);
    assert.equal(parseList(left.tex.at(-1)).length,3);
    assert.ok(parseList(older.tex.at(-1)).includes(0)&&parseList(left.tex.at(-1)).includes(0));
    await navigate(page,'v29/preview','lax-oleinik-integral','#theorem2');
    const original=page.locator('[data-discovery="lax-moving-test"]');
    assert.match(await original.locator(':scope > p').innerText(),/且在一段震波上為正/);
    await original.locator('summary').click();
    assert.match(await original.locator('details').innerText(),/各自非零、相加為零/);
    report.baseline={q20:[older,left],moving:'positive on one interval was presented as sufficient'};
    await page.close();
  }
  for(const layout of ['preview','dist']){
    for(const width of report.widths){
      const page=await browser.newPage({viewport:{width,height:900},colorScheme:'dark',hasTouch:width<=390});
      page.setDefaultTimeout(8500);
      observe(page);
      for(const theme of report.themes){
        await navigate(page,layout,'problems-conservation','#q20');
        await openAnimation(page);
        await panel(page).getByRole('button',{name:eventButtons[2],exact:true}).click();
        assert.equal((await read(page)).analytic.length,3);
        const q20=await viewport(page,width,theme);
        if(width===390&&theme==='system')report.journeys[layout]={q20:await nine(page),precision:await precision(page)};
        await navigate(page,layout,'lax-oleinik-integral','#lax-moving-test');
        const check=await moving(page);
        const movingPage=await viewport(page,width,theme);
        if(width===390&&theme==='system'){
          await page.locator('#test-proof-lab [data-initial]').click();
          const initial=await page.locator('#test-proof-lab annotation').allTextContents();
          assert.ok(initial.some(s=>s.includes('\\int g\\varphi(\\cdot,0)=')&&!s.endsWith('=0')));
          await page.locator('#test-proof-lab [data-interior]').click();
          const interior=await page.locator('#test-proof-lab annotation').allTextContents();
          assert.equal(interior.length,2);
          assert.ok(interior.every(s=>s.endsWith('=0')));
          Object.assign(report.journeys[layout],{moving:{...check,stationaryInitial:initial,stationaryInterior:interior},
            navigation:await navigation(page,layout)});
          await page.emulateMedia({colorScheme:'light'});
          await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
          await page.emulateMedia({colorScheme:'dark'});
        }
        report.matrix.push({layout,width,theme,q20,movingPage,moving:check});
      }
      await page.close();
    }
  }
  assert.equal(report.matrix.length,18);
  assert.deepEqual(report.errors,[]);
  console.log(JSON.stringify(report,null,2));
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
