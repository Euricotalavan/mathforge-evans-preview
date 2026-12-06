import { strict as assert } from 'node:assert';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run from the unchanged V25 checkout. Writes evidence only.
const root=process.cwd();
const output=resolve(process.env.MATHFORGE_AUDIT_OUTPUT || '../mathforge-v26/AUDIT/EVIDENCE');
await mkdir(output,{recursive:true});
const pkg=process.env.MATHFORGE_PLAYWRIGHT;
const {chromium}=await import(pkg?pathToFileURL(resolve(pkg)).href:'playwright');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/favicon.ico'){res.writeHead(204).end();return;}
  const filename=resolve(root,'.'+url.pathname);
  if(!filename.startsWith(root+sep)){res.writeHead(403).end();return;}
  try{const bytes=await readFile(filename);res.writeHead(200,{'content-type':mime[extname(filename)]??'application/octet-stream'}).end(bytes);}
  catch{res.writeHead(404).end();}
});
await new Promise((ok,fail)=>{server.on('error',fail);server.listen(0,'127.0.0.1',ok);});
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.MATHFORGE_CHROME});
const evidence={baseline:'0bf2c6a09f58bc85ad9ca11836f21c29f05fe035',browser:browser.version(),pages:{},interfaces:[],errors:[]};
const save=()=>writeFile(resolve(output,'BROWSER-OBSERVATIONS.json'),JSON.stringify(evidence,null,2)+'\n');
const guard=async (name,work)=>{try{evidence.interfaces.push({name,result:await work()});}catch(e){evidence.interfaces.push({name,error:e.message});}};
const observe=page=>{
  page.on('pageerror',e=>evidence.errors.push({url:page.url().replace(base,''),type:'pageerror',message:e.message}));
  page.on('console',e=>{if(e.type()==='error')evidence.errors.push({url:page.url().replace(base,''),type:'console',message:e.text().replaceAll(base,'')});});
  page.on('response',r=>{if(r.status()>=400)evidence.errors.push({url:r.url().replace(base,''),type:'http',message:String(r.status())});});
};
try {
  const context=await browser.newContext({viewport:{width:1280,height:900},colorScheme:'dark'});
  const home=await context.newPage();observe(home);
  await home.goto(base+'/preview/index.html');
  await home.locator('[data-catalog-landing] a').first().waitFor({state:'visible'});
  const slugs=await home.locator('[data-catalog-landing] a[href$=".html"]').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href').slice(2,-5)));
  assert.equal(slugs.length,53);
  for(const [slug,file] of [['home','index.html'],['catalog','catalog.js']]){
    const bytes=await readFile(resolve(root,'preview',file));
    evidence[slug+'SHA256']=createHash('sha256').update(bytes).digest('hex');
  }
  const visit=(page,slug,hash='')=>page.goto(base+'/preview/'+slug+'.html'+hash);
  const interfaces=async()=>{
    await guard('章限定搜尋與鍵盤導覽',async()=>{
      await home.getByRole('button',{name:'目錄',exact:true}).focus();
      await home.keyboard.press('Enter');
      assert.equal(await home.locator('#mf-catalog').evaluate(el=>el.open),true);
      const query=home.locator('#mf-catalog input');await query.fill('第三章第 20 題');
      const links=await home.locator('#mf-catalog a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
      assert.ok(links.includes('./problems-conservation.html#q20')&&!links.includes('./problems-wave.html#q20'));
      await query.fill('Chapter 3 Problem 5(c)');
      await home.locator('#mf-catalog a[href="./problems-characteristics.html#q5-c"]').click();
      await home.waitForURL('**/problems-characteristics.html#q5-c');
      await home.locator('#q5-c').waitFor();
      const focus=await home.evaluate(()=>document.activeElement?.id||document.activeElement?.tagName);
      assert.equal(await home.locator('[data-stage][open]').count(),0);
      await home.locator('.mf-menu').click();
      await home.getByRole('button',{name:'本篇目錄'}).click();
      await home.locator('#mf-catalog a[href="#q6-a"]').focus();
      await home.keyboard.press('Enter');
      return {crossPageFocus:focus,inPageFocus:await home.evaluate(()=>document.activeElement?.id),location:await home.evaluate(()=>location.hash)};
    });
    await guard('班別隔離、逐步揭露、續讀',async()=>{
      await visit(home,'problems-transport','#q1');
      await home.locator('#q1 [data-status]').selectOption('review');
      await visit(home,'problems-geometry','#q1');
      assert.equal(await home.locator('#q1 [data-status]').inputValue(),'');
      await home.locator('#q1 [data-status]').selectOption('done');
      await home.locator('#q1 [data-next]').click();
      assert.equal(await home.locator('#q1 [data-stage]:not([hidden])').count(),1);
      await home.locator('#q1 [data-reveal]').click();
      assert.equal(await home.locator('#q1 [data-stage="5"][open]').count(),1);
      await home.locator('#q3-b [data-status]').selectOption('done');
      await home.locator('#q3-b').evaluate(el=>el.scrollIntoView());
      await visit(home,'problems-variational');
      const resume=await home.locator('[data-resume]').getAttribute('href');
      assert.match(resume,/#q3-b$/);
      await home.locator('[data-resume]').click();
      await home.waitForURL('**/problems-geometry.html#q3-b');
      await home.waitForFunction(()=>document.querySelector('[data-progress]')?.textContent.includes('1／20'));
      assert.equal(await home.locator('#q3-b [data-status]').inputValue(),'done');
      assert.equal(await home.locator('[data-stage][open]').count(),0);
      await home.locator('[data-hide]').click();
      assert.equal(await home.locator('[data-stage="5"]:not([hidden])').count(),0);
      await visit(home,'problems-transport','#q1');
      assert.equal(await home.locator('#q1 [data-status]').inputValue(),'review');
      return {resume,check:'pass'};
    });
    await guard('三主題與色差抽查',async()=>{
      await visit(home,'wave-energy');
      const result=[];
      for(const theme of ['light','dark','system']){
        await home.locator('[aria-label="閱讀主題"]').selectOption(theme);
        result.push(await home.evaluate(()=>{
          const style=getComputedStyle(document.documentElement);
          const keys=['--paper','--ink','--muted','--boat','--shore','--figure-blue','--chart'];
          return {theme:document.documentElement.dataset.theme,colors:Object.fromEntries(keys.map(k=>[k,style.getPropertyValue(k).trim()])),fonts:document.fonts.status};
        }));
      }
      assert.deepEqual(result.map(r=>r.theme),['light','dark','dark']);
      return result;
    });
    await guard('觸控、手機目錄與溢出',async()=>{
      const mobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
      const mp=await mobile.newPage();observe(mp);
      await visit(mp,'problems-conservation','#q20');
      await mp.locator('.mf-menu').tap();
      assert.equal(await mp.locator('#mf-catalog').evaluate(el=>el.matches(':modal')),true);
      await mp.getByRole('button',{name:'本篇目錄'}).tap();
      await mp.locator('#mf-catalog a[href="#q20"]').tap();
      await mp.locator('#q20 [data-reveal]').tap();
      assert.ok(await mp.locator('#q20 [data-stage="5"]').isVisible());
      const scroller=mp.locator('#q20 [aria-label="第 20 題各時間階段"]');
      const table=await scroller.evaluate(el=>({viewport:el.clientWidth,content:el.scrollWidth,overflow:getComputedStyle(el).overflowX}));
      await mp.locator('#q20-lab').locator('..').locator('summary').tap();
      const lab=mp.locator('#q20-lab');
      await lab.locator('[data-jump]').last().tap();
      await lab.screenshot({path:resolve(output,'q20-mobile.png'),animations:'disabled'});
      const readout=await lab.locator('figcaption').innerText();
      await mobile.close();
      return {table,readout:readout.slice(0,300),touchVerified:'tap menu, place jump, reveal, merger preset'};
    });
    await guard('實際 Tab 鍵、方向鍵、暫停',async()=>{
      await visit(home,'path-action');
      const slider=home.locator('#route-x1');
      await slider.focus();
      const before=await slider.inputValue();
      await home.keyboard.press('ArrowRight');
      const after=await slider.inputValue();
      await home.keyboard.press('Tab');
      const next=await home.evaluate(()=>document.activeElement?.id);
      await visit(home,'wave');
      const play=home.locator('#compare-lab [data-play]'), t=home.locator('#compare-t');
      const t0=Number(await t.inputValue());await play.click();
      await home.waitForFunction(t0=>Number(document.querySelector('#compare-t').value)>t0,t0);
      await play.click();
      const paused=await play.textContent();
      const frozen=await t.inputValue();
      for(let i=0;i<4;i++)await home.evaluate(()=>new Promise(requestAnimationFrame));
      return {before,after,next,paused,frozen:await t.inputValue()===frozen};
    });
    await guard('第 5、6 題公式與圖標',async()=>{
      await visit(home,'problems-characteristics');
      await home.locator('#q5-lab').locator('..').locator('summary').click();
      await home.locator('#q5-lab select').selectOption('c');
      const fold=await home.locator('#q5-lab [data-formula]').innerText();
      await home.locator('#q6-lab').locator('..').locator('summary').click();
      const jacobian=await home.locator('#q6-lab annotation').allTextContents();
      await home.locator('#q6-lab').screenshot({path:resolve(output,'q6-flow.png'),animations:'disabled'});
      return {fold,jacobian};
    });
    await guard('第 17 題剖面與繪圖框',async()=>{
      await visit(home,'problems-conservation','#q17');
      await home.locator('#q17-lab').locator('..').locator('summary').click();
      await home.locator('#q17-lab input[type=range]').press('End');
      const data=await home.locator('#q17-lab svg').first().evaluate(svg=>{
        const axis=[...svg.querySelectorAll('line.axis')].find(l=>l.getAttribute('y1')===l.getAttribute('y2'));
        const ys=[...svg.querySelectorAll('path')].flatMap(p=>[...p.getAttribute('d').matchAll(/,[\-\d.]+/g)].map(v=>Number(v[0].slice(1))));
        return {axisY:Number(axis.getAttribute('y1')),largestPathY:Math.max(...ys)};
      });
      await home.locator('#q17-lab').screenshot({path:resolve(output,'q17-plot-range.png'),animations:'disabled'});
      return data;
    });
    await guard('本機載入抽樣',async()=>{
      const measurements=[];
      for(const slug of ['river','heat-ball','entropy-duality','problems-variational']){
        const response=await visit(home,slug);
        const sample=await home.evaluate(async()=>{
          await document.fonts.ready;
          const n=performance.getEntriesByType('navigation')[0];
          const t=performance.now();
          return {domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),fontsAndReadMs:Math.round(t)};
        });
        measurements.push({slug,bodyBytes:(await response.body()).length,...sample});
      }
      return measurements;
    });
  };

  const scan=async (segment)=>{
    const page=await context.newPage();observe(page);
    for(const slug of segment){
      await page.setViewportSize({width:1280,height:900});
      await visit(page,slug);
      const layout=[];
      for(const width of [1280,768,390,320]){
        await page.setViewportSize({width,height:900});
        layout.push(await page.evaluate(async()=>{
          await document.fonts.ready;
          return {width:innerWidth,document:document.documentElement.scrollWidth,
            formulas:document.querySelectorAll('.katex').length,katexErrors:document.querySelectorAll('.katex-error').length,
            scrollMath:[...document.querySelectorAll('.math-block')].filter(n=>n.scrollWidth>n.clientWidth+3).length};
        }));
      }
      await page.setViewportSize({width:1280,height:900});
      const panelCount=await page.locator('figure.experiment').count();
      const entries=[];
      for(let i=0;i<panelCount;i++){
        const panel=page.locator('figure.experiment').nth(i);
        const hidden=await panel.evaluate(el=>!el.getClientRects().length);
        if(hidden){
          const disclosure=panel.locator('xpath=ancestor::details[1]').locator(':scope > summary');
          if(await disclosure.count())await disclosure.click();
        }
        const item=await panel.evaluate(el=>{
          const signature=()=>{
            const visual=[...el.querySelectorAll('svg,canvas,[data-formula],output')];
            return visual.map(node=>node.tagName==='CANVAS'?node.toDataURL():
              node.tagName.toLowerCase()==='svg'?node.outerHTML:node.textContent).join('|');
          };
          const wrap=el.closest('article[data-question]');
          const section=el.closest('section[id]');
          const name=el.id||el.dataset.lab||el.getAttribute('aria-label')||'';
          const normalized=text=>text?.trim().replace(/\s+/g,' ')??'';
          const sectionHead=section?.querySelector('h2,h3');
          const read=()=>normalized(el.querySelector('[data-formula]')?.textContent).slice(0,200);
          const initial=read(), actions=[];
          for(const control of el.querySelectorAll('input[type="range"],select')){
            if(control.disabled){actions.push({control:control.id||control.dataset.knob,disabled:true});continue;}
            const old=control.value;
            const options=control.tagName==='SELECT'?[...control.options].filter(x=>!x.disabled).map(x=>x.value):
              [control.min,control.max].filter(x=>x!=='');
            const lo=signature();
            for(const value of options){
              control.value=value;
              control.dispatchEvent(new Event('input',{bubbles:true}));
              control.dispatchEvent(new Event('change',{bubbles:true}));
            }
            const changed=lo!==signature(), endpoint=read();
            actions.push({control:control.id||control.dataset.knob,values:options,changed,endpoint});
            control.value=old;
            control.dispatchEvent(new Event('input',{bubbles:true}));
            control.dispatchEvent(new Event('change',{bubbles:true}));
          }
          return {id:name,question:wrap?.id,section:section?.id,title:normalized(sectionHead?.textContent),label:el.getAttribute('aria-label'),
            caption:normalized(el.querySelector('figcaption')?.textContent),initial,actions,
            drawing:el.querySelectorAll('svg,canvas').length,
            buttons:[...el.querySelectorAll('button:not(:disabled)')].map(b=>normalized(b.textContent))};
        });
        const play=panel.locator('[data-play]').first();
        if(await play.count()&&await play.isVisible()){
          await play.click();
          for(let frames=0;frames<10;frames++)await page.evaluate(()=>new Promise(requestAnimationFrame));
          const pause=panel.locator('[data-pause]').first();
          if(await pause.count()&&await pause.isVisible())await pause.click();
          else if((await play.getAttribute('aria-pressed'))==='true'||/暫停|pause/i.test(await play.textContent()))await play.click();
          item.playClicked=true;
        }
        entries.push(item);
      }
      evidence.pages[slug]={layout,entries};
    }
    await page.close();
  };
  await Promise.all([interfaces(),...Array.from({length:4},(_,n)=>scan(slugs.filter((_,i)=>i%4===n)))]);
  console.log(JSON.stringify({pages:Object.keys(evidence.pages).length,figures:Object.values(evidence.pages).reduce((n,v)=>n+v.entries.length,0),interfaces:evidence.interfaces,errors:evidence.errors.length}));
} finally {await save();await browser.close();await new Promise(ok=>server.close(ok));}
