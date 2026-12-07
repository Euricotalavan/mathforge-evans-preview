import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const e=process.env, root=resolve(e.MATHFORGE_SNAP_ROOT||'.'), out=resolve(e.MATHFORGE_V30_OUT||'.');
const {chromium}=await import(e.MATHFORGE_PLAYWRIGHT?pathToFileURL(e.MATHFORGE_PLAYWRIGHT).href:'playwright');
const pack=e.MATHFORGE_CHROME_PACKAGE?(await import(pathToFileURL(e.MATHFORGE_CHROME_PACKAGE).href)).default:null;
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(p.endsWith('/favicon.ico'))return res.writeHead(204).end();
  if(!p.startsWith(root+'/'))return res.writeHead(403).end();
  try{const body=await readFile(p);res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'}).end(body);}
  catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const log={runUTC:new Date().toISOString(),cases:{},errors:[],snapshots:{}};
const b=await chromium.launch({executablePath:e.MATHFORGE_CHROME||await pack?.executablePath(),headless:true,
  args:[...(pack?.args||[]).filter(x=>!['--single-process','--no-zygote','--disable-web-security'].includes(x)),'--no-sandbox','--disable-dev-shm-usage']});
log.browser=b.version();
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'no-preference'});
p.setDefaultTimeout(5500);
p.on('pageerror',err=>log.errors.push([p.url().replace(base,'local'),err.message]));
p.on('response',r=>{if(r.status()>=400)log.errors.push([r.url().replace(base,'local'),r.status()]);});
const loc=s=>p.locator(s), read=s=>loc(s).innerText(), enter=s=>loc(s).press('Enter');
const open=(s,v='v29',ext='.html',type='preview')=>{const [f,h]=s.split('#');return p.goto(base+'/'+v+'/'+type+'/'+f+ext+(h?'#'+h:''));};
const focus=async id=>p.waitForFunction(id=>document.activeElement?.id===id,id,{timeout:3500});
const stage=async(s,n)=>loc(s+' [data-stage="'+n+'"]').evaluate(x=>({open:x.open,hidden:x.hidden}));
const check=async (id,f)=>{try{const found=await f();log.cases[id]={status:'PASS',found};}catch(err){log.cases[id]={status:'FAIL',message:err.message};}};
const active=()=>p.evaluate(()=>({tag:document.activeElement?.tagName,id:document.activeElement?.id,outline:getComputedStyle(document.activeElement).outlineStyle}));
try{
  await check('catalog-targets-and-inputs',async()=>{
    await open('index');await enter('.mf-menu');
    const field=p.getByRole('searchbox',{name:'搜尋教材或題號'});
    const result={};
    for(const query of ['17(c)','17c','第17題(c)','第17(c)題','Chapter 2 Problem 17(c)','Chapter 2 Problem 5','Chapter 3 Problem 5(c)','Harnack']){
      await field.fill(query);
      result[query]=await loc('#mf-catalog nav[aria-label="全書目錄"] a').evaluateAll(xs=>xs.map(x=>x.getAttribute('href')));
    }
    assert.ok(result['17(c)'].includes('./problems-heat.html#q17-c'));
    assert.ok(result['Chapter 2 Problem 17(c)'].includes('./problems-heat.html#q17-c'));
    assert.ok(result['Chapter 3 Problem 5(c)'].includes('./problems-characteristics.html#q5-c'));
    await p.keyboard.press('Escape');
    assert.equal(await loc('.mf-menu').evaluate(x=>document.activeElement===x),true);
    return result;
  });
  await check('all-22-chapter-two-subparts',async()=>{
    const pages=['problems-laplace','problems-heat','problems-wave'];
    const nodes=[];
    for(const slug of pages){
      await open(slug);
      for(const id of await loc('section[data-part]').evaluateAll(es=>es.map(x=>x.id))){
        await open(slug+'#'+id);await focus(id);
        const l='#'+id;
        assert.deepEqual(await stage(l,5),{open:false,hidden:true});
        await enter(l+' [data-next]');
        assert.deepEqual(await stage(l,1),{open:true,hidden:false});
        assert.deepEqual(await stage(l,5),{open:false,hidden:true});
        const parent=loc(l).locator('xpath=..');
        const siblings=(await parent.locator(':scope > [data-part]').evaluateAll(xs=>xs.map(x=>x.id))).filter(x=>x!==id);
        const earlier=await Promise.all(siblings.map(x=>stage('#'+x,5)));
        await loc(l+' [data-reveal]').tap();
        assert.deepEqual(await stage(l,5),{open:true,hidden:false},id);
        for(let i=0;i<siblings.length;i++)assert.deepEqual(await stage('#'+siblings[i],5),earlier[i],id+' changed sibling '+siblings[i]);
        await loc(l+' [data-status]').selectOption('done');
        nodes.push({slug,id,focused:id,firstHint:true,independentReveal:true,status:'done'});
      }
    }
    assert.equal(nodes.length,22);
    await open('problems-wave#q24-b');await p.reload();
    assert.equal(await loc('#q24-b [data-status]').inputValue(),'done');
    return nodes;
  });
  await check('both-chapters-and-old-state',async()=>{
    const k2='mathforge:evans:chapter-two:study',k3='mathforge:evans:chapter-three:study';
    await open('index');
    await p.evaluate(([x,y])=>{localStorage.setItem(x,JSON.stringify({status:{5:'done',17:'review'},steps:{5:4},last:null}));localStorage.setItem(y,JSON.stringify({status:{'q5-c':'review'},steps:{},last:null}));},[k2,k3]);
    await open('problems-laplace#q5-c');
    assert.match(await read('#q5 [data-part-summary]'),/0／4.*舊版整題曾標為完成/);
    for(const id of ['q5-a','q5-b','q5-c','q5-d'])assert.equal(await loc('#'+id+' [data-status]').inputValue(),'');
    await loc('#q5-c [data-status]').selectOption('done');
    assert.match(await read('#q5 [data-part-summary]'),/1／4/);
    for(const id of ['q5-a','q5-b','q5-d'])await loc('#'+id+' [data-status]').selectOption('done');
    assert.match(await read('#q5 [data-part-summary]'),/4／4/);
    const st=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),k2);
    assert.deepEqual(st.legacyParts[5],{status:'done',steps:4});
    await open('problems-characteristics#q5-c');
    assert.equal(await loc('#q5-c [data-status]').inputValue(),'review');
    await open('problems-heat#q17-c');
    await loc('#q17-c [data-status]').selectOption('thinking');
    await open('problems-laplace');
    const resume=await loc('[data-resume]').getAttribute('href');
    assert.match(resume,/#q17-c$/);
    await enter('[data-resume]');await focus('q17-c');
    assert.equal(await loc('#q17-c [data-status]').inputValue(),'thinking');
    await p.reload();
    assert.equal(await loc('#q17-c [data-status]').inputValue(),'thinking');
    return {legacy:st.legacyParts[5],chapterThreeNotOverwritten:true,resume};
  });
  await check('keyboard-history-and-focus',async()=>{
    await open('index');await enter('.mf-menu');
    await p.getByRole('searchbox',{name:'搜尋教材或題號'}).fill('Chapter 2 Problem 17(c)');
    await enter('#mf-catalog a[href$="#q17-c"]');await focus('q17-c');
    const first=await active();
    await p.goBack();assert.ok(p.url().endsWith('/index.html'));
    await p.goForward();await focus('q17-c');
    const restored=await active();
    const top=await loc('#q17-c').evaluate(e=>e.getBoundingClientRect().top);
    await open('problems-characteristics#q5-c','rebuilt-v29','/index.html','dist');await focus('q5-c');
    return {first,restored,top,dist:await active()};
  });
  await check('motion-and-formula-box',async()=>{
    await open('wave#compare-lab');const button='#compare-lab [data-play]', slider='#compare-t';
    await enter(button);
    await p.waitForFunction(s=>/暫停/.test(document.querySelector(s)?.textContent),button);
    await enter(button);
    assert.match(await read(button),/播放/);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(s=>document.querySelector(s)?.disabled,button,{timeout:5000});
    assert.equal(await loc(button).isDisabled(),true);
    const t=await loc(slider).inputValue();
    await loc(slider).press('ArrowRight');assert.notEqual(await loc(slider).inputValue(),t);
    await p.setViewportSize({width:320,height:720});
    await open('green-function#representation');
    const scroll=loc('.mf-scroll-hint:visible + .math-block').first();
    await scroll.press('ArrowRight');
    await p.waitForFunction(()=>[...document.querySelectorAll('.math-block')].some(x=>x.scrollLeft>0));
    await p.setViewportSize({width:390,height:844});
    await p.emulateMedia({reducedMotion:'no-preference'});
    return {paused:true,reduceDisablesAutomatic:true,keyboardStep:true,formulaLocalArrowScroll:true};
  });
  await check('touch-and-theme-system',async()=>{
    await open('wave-energy#depend-lab');
    const stage=loc('#depend-lab summary').first();
    if(await stage.count())await stage.tap();
    await loc('#depend-y').fill('4');
    assert.match(await read('#depend-lab'),/不進入/);
    await loc('#depend-y').fill('0');
    assert.match(await read('#depend-lab'),/可能影響/);
    await p.getByRole('combobox',{name:'閱讀主題'}).selectOption('system');
    await p.emulateMedia({colorScheme:'dark'});
    await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
    await p.emulateMedia({colorScheme:'light'});
    await p.waitForFunction(()=>document.documentElement.dataset.theme==='light');
    return {emulatedTouch:true,systemReacts:true,disjoint:'不進入',intersect:'可能影響'};
  });
  await check('unstated-local-formula-keyboard-probes',async()=>{
    const notes=[];
    for(const [slug,width] of [['entropy-estimate',320],['entropy-uniqueness',320],['conservation-integral',320],['rankine-hugoniot',1280]]){
      await p.setViewportSize({width,height:810});
      await open(slug);
      await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
      const targets=await p.evaluate(()=>[...document.querySelectorAll('main .math-block')].flatMap((el,i)=>{
        const excess=el.scrollWidth-el.clientWidth;
        if(el.getClientRects().length&&excess>3&&el.tabIndex<0){
          el.dataset.v30TestUntabbed=String(i);
          return [{i,excess,overflow:getComputedStyle(el).overflowX,section:el.closest('[id]')?.id,math:el.querySelector('annotation')?.textContent?.slice(0,110),hint:el.previousElementSibling?.classList.contains('mf-scroll-hint')}];
        }
        return [];
      }));
      for(const t of targets){
        await p.evaluate(i=>{
          const el=document.querySelector('[data-v30-test-untabbed="'+i+'"]');
          const probe=document.createElement('button');
          probe.id='v30-before-region';probe.type='button';probe.textContent='Tab 從這裡測試這個區域';
          el.before(probe);probe.focus();el.scrollLeft=0;
        },t.i);
        await p.keyboard.press('Tab');await p.keyboard.press('ArrowRight');
        await p.waitForTimeout(220);
        const key=await p.evaluate(i=>{
          const el=document.querySelector('[data-v30-test-untabbed="'+i+'"]'), a=document.activeElement;
          const got={focusRegion:a===el,focusTag:a?.tagName,focusTarget:a?.id,keyMoved:el.scrollLeft>0};
          document.getElementById('v30-before-region').remove();
          return got;
        },t.i);
        notes.push({slug,width,...t,...key});
      }
    }
    await p.setViewportSize({width:390,height:844});
    return notes;
  });
  await check('q5-c-and-q6-math-readout',async()=>{
    await open('problems-characteristics#q5-c');
    await loc('#q5-lab').evaluate(el=>el.closest('details').open=true);
    await loc('#q5-lab [data-knob=case]').selectOption('c');
    const text='#q5-lab [data-preimage-result]';
    assert.match(await read(text),/無限多個前像/);
    await loc('#q5-lab [data-knob=probe-x]').fill('3');
    assert.match(await read(text),/0 個前像/);
    await loc('#q6-lab').evaluate(el=>el.closest('details').open=true);
    const q6=await read('#q6-lab figcaption');
    assert.match(q6,/1\.3498/);assert.match(q6,/0\.7408/);
    return {q5:'(2,2): infinite; (3,2): zero',q6:q6.slice(0,240)};
  });
  await check('q20-three-events-and-near-tie',async()=>{
    await open('problems-conservation#q20');await enter('#q20-timeline summary');
    const panel='#q20-lab',focus=loc(panel+' select[data-knob=focus]'),exact=loc(panel+' [data-exact-time]');
    const samples={};
    for(const [time,choice] of [['0.9999999','right'],['1','right'],['1.0000001','right'],['1.9999999','left'],['2','left'],['2.0000001','left'],['11.65685424949238','joined'],['12','joined']]){
      await focus.selectOption(choice);await exact.fill(time);await exact.press('Enter');
      samples[time]=await loc(panel+' figcaption annotation').allTextContents();
    }
    assert.ok(samples['0.9999999'].some(x=>x.includes('1.9999999')));
    assert.ok(samples['11.65685424949238'].some(x=>x.includes('6.8284271')));
    return {samples,knownDisplayFailure:'V30-001: near tie printed unqualified'};
  });
  await check('q20-noncolor-and-aria',async()=>{
    await open('problems-conservation#q20');
    await enter('[data-discovery=q20-first] summary');
    const svg=loc('[data-discovery=q20-first] svg');
    assert.equal(await svg.getAttribute('role'),'img');
    const dashes=await svg.locator('path[stroke-dasharray]').count();
    const caption=await loc('[data-discovery=q20-first] figcaption').innerText();
    assert.ok(dashes>0);assert.match(caption,/實線.*虛線/);
    return {dashes,caption,aria:await svg.ariaSnapshot()};
  });
  await check('reader-form-dry-run-only',async()=>{
    await p.goto(base+'/v29/AUDIT/V30-READER-FORM.html');
    await loc('[name=reader]').fill('SYNTHETIC-DRY-RUN');
    await loc('[name=version]').selectOption('V29');
    await loc('[name=task]').selectOption('A4');
    await loc('[name=reason]').fill('=1+2');
    await loc('[name=math]').selectOption('1');
    await enter('button[type=submit]');
    assert.equal(await loc('tbody tr').count(),1);
    const saved=p.waitForEvent('download');
    await enter('#export');
    const download=await saved, file=await readFile(await download.path(),'utf8');
    assert.match(file,/SYNTHETIC-DRY-RUN/);assert.ok(file.includes("'=1+2"));
    return {filename:download.suggestedFilename(),synthetic:true,noHumanData:true};
  });
  const cases={'A1':'laplace#flux-lab','A2':'heat-ball#weight-lab','A3':'rankine-hugoniot#secant-lab',
    'B1':'problems-wave#q23','B2':'problems-conservation#q20','B3':'semiconcavity#counter-lab','C1':'green-function#representation',
    'C2':'problems-variational#q13','C3':'entropy-duality#terminal','A4':'wave-dimensions','B4':'wave-energy#depend-lab','C4':'problems-heat#q17-c',
    'F1':'river#sources','F4':'n-wave'};
  for(const [task,path] of Object.entries(cases)){
    log.snapshots[task]={};
    for(const ver of ['v25','v28','v29']){
      const res=await open(path,ver);
      log.snapshots[task][ver]=await p.evaluate(code=>{
        const target=location.hash?document.getElementById(location.hash.slice(1)):document.querySelector('main');
        const vis=x=>Boolean(x.getClientRects().length);
        const main=target||document.querySelector('main');
        const host=target?.closest('[data-question]')||main;
        return {code,hit:Boolean(target),firstHeading:main.querySelector('h1,h2,h3')?.textContent?.trim()||'',
          visibleExcerpt:main.innerText.trim().slice(0,430),controls:[...main.querySelectorAll('input,select,button')].filter(vis).length,
          activities:[...host.querySelectorAll('[data-discovery]')].map(x=>x.dataset.discovery),
          preVisibleHints:[...host.querySelectorAll('[data-stage]')].filter(x=>!x.hidden&&x.open).map(x=>x.dataset.stage)};
       },res.status());
    }
  }
}finally{
  await writeFile(out+'/V30-journeys.json',JSON.stringify(log,null,2)+'\n');
  console.log(JSON.stringify({browser:log.browser,cases:Object.fromEntries(Object.entries(log.cases).map(([k,v])=>[k,v.status==='PASS'?'PASS':v.message])),errors:log.errors,comparisonPaths:Object.keys(log.snapshots).length}));
  await b.close();
  await new Promise(r=>server.close(r));
}
