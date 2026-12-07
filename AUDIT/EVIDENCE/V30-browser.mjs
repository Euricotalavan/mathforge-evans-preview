import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';

const env=process.env;
const root=resolve(env.MATHFORGE_SNAP_ROOT||'.'), out=resolve(env.MATHFORGE_V30_OUT||'.');
const pw=await import(env.MATHFORGE_PLAYWRIGHT?pathToFileURL(resolve(env.MATHFORGE_PLAYWRIGHT)).href:'playwright');
const packed=env.MATHFORGE_CHROME_PACKAGE? (await import(pathToFileURL(resolve(env.MATHFORGE_CHROME_PACKAGE)).href)).default:null;
const executablePath=env.MATHFORGE_CHROME || await packed?.executablePath();
const args=[...new Set([...(packed?.args||[]),'--no-sandbox','--disable-dev-shm-usage'].filter(x=>!['--single-process','--no-zygote','--disable-web-security'].includes(x)))];
const types={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml'};
const serv=createServer(async(req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname;
  if(name.endsWith('/favicon.ico'))return res.writeHead(204).end();
  const p=resolve(root,'.'+name);
  if(!p.startsWith(root+'/')) return res.writeHead(403).end();
  try{const bytes=await readFile(p);res.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'}).end(bytes);}
  catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>serv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+serv.address().port;
const open=(p,slug,hash='',v='v29',target='preview')=>p.goto(base+'/'+v+'/'+target+'/'+(target==='preview'?slug+'.html':slug+'/index.html')+hash,{waitUntil:'load',timeout:23000});
const catalog=(await readFile(root+'/v29/preview/catalog.js','utf8')).split('\n').find(x=>x.trimStart().startsWith('const catalog = '));
const entries=JSON.parse(catalog.trim().slice('const catalog = '.length,-1)).flatMap(c=>c.groups.flatMap(g=>g.entries.map(e=>({...e,chapter:c.chapter,section:g.section}))));
const slugs=entries.map(e=>e.slug);
assert.equal(new Set(slugs).size,53);
const logs={engine:'Chromium bundled serverless executable',package:env.MATHFORGE_CHROME_PACKAGE?'@sparticuz/chromium':null,runUTC:new Date().toISOString(),kind:'exact pinned static snapshots, not remote deployment',counts:{},catalog:entries,sweeps:[],panels:{},discoveries:{},checks:{},failures:[],errors:[],onScreen:{}};
const widths=[[320,720],[390,844],[768,1024],[1280,900]];
let browser;
function handlers(p,tag){
  p.on('pageerror',e=>logs.errors.push({tag,url:p.url().replace(base,'local'),kind:'exception',message:e.message}));
  p.on('console',m=>{if(m.type()==='error')logs.errors.push({tag,url:p.url().replace(base,'local'),kind:'error log',message:m.text().replaceAll(base,'local')});});
  p.on('requestfailed',r=>{if(!r.url().startsWith('data:')&&!r.failure().errorText.includes('ERR_ABORTED'))logs.errors.push({tag,url:r.url().replace(base,'local'),kind:'request failed',message:r.failure().errorText});});
  p.on('response',r=>{if(r.status()>=400)logs.errors.push({tag,url:r.url().replace(base,'local'),kind:'response',message:String(r.status())});});
}
const checked=async(name,fn)=>{try{logs.checks[name]={status:'PASS',result:await fn()};}catch(e){logs.checks[name]={status:'FAIL',error:e.message};logs.failures.push({name,error:e.message});}};
const anon=async p=>p.evaluate(()=>[...document.querySelectorAll(':focus')].at(-1)?.id);
const focus=async(p,id)=>p.waitForFunction(id=>document.activeElement?.id===id,id,{timeout:3000});
await mkdir(out,{recursive:true});
try{
  browser=await pw.chromium.launch({executablePath,args,headless:true});
  logs.version=browser.version();
  await Promise.all(widths.map(async([width,height])=>{
    const ctx=await browser.newContext({viewport:{width,height},colorScheme:'light',reducedMotion:'reduce',hasTouch:width<=768});
    const p=await ctx.newPage(); handlers(p,'sweep-'+width); p.setDefaultTimeout(5000);
    for(const slug of ['index',...slugs]){
      try {
        const response=await open(p,slug);assert.equal(response?.status(),200);
        await p.evaluate(async()=>{await document.fonts.ready; await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));});
        const variants=[];
        for(const [mode,osMode] of [['light','light'],['dark','light'],['system','dark']]){
          await p.emulateMedia({colorScheme:osMode,reducedMotion:'reduce'});
          await p.getByRole('combobox',{name:'閱讀主題'}).selectOption(mode);
          await p.waitForFunction(d=>document.documentElement.dataset.theme===d,mode==='light'?'light':'dark');
          const m=await p.evaluate(()=>{
            const vis=e=>Boolean(e.getClientRects().length);
            const block=[...document.querySelectorAll('main .math-block')].filter(vis);
            const over=block.filter(e=>e.scrollWidth>e.clientWidth+2);
            const significant=over.filter(e=>e.scrollWidth>e.clientWidth+3);
            const nearLimit=over.filter(e=>e.scrollWidth===e.clientWidth+3).length;
            const overNames=over.map(e=>e.id||e.getAttribute('aria-label')||e.closest('[id]')?.id||'unlabelled');
            const roots=[...document.querySelectorAll('.math-block,.katex-display,main ul,main table,main svg')].filter(vis);
            const off=roots.flatMap(e=>{
              const b=e.getBoundingClientRect();
              if(b.left>=-2&&b.right<=innerWidth+2)return [];
              if(e.parentElement.closest('.math-block, [role=region][tabindex], .katex-display'))return [];
              return [(e.id||e.tagName)+'@'+(e.closest('[id]')?.id||'?')];}).slice(0,12);
            const css=getComputedStyle(document.body);
            return {width:innerWidth,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth,math:document.querySelectorAll('.katex').length,errors:document.querySelectorAll('.katex-error').length,local:over.length,significant:significant.length,significantKeyable:significant.filter(e=>e.tabIndex>=0).length,nearLimit,localNames:overNames,localKeyable:over.filter(e=>e.tabIndex>=0).length,externalOverflow:off,theme:document.documentElement.dataset.theme,ink:css.color,paper:css.backgroundColor};
          });
          variants.push({mode,osMode,...m});
        }
        logs.sweeps.push({slug,width,variants});
        if(width===390&&slug!=='index'){
          const results=await p.evaluate(()=>{
            const vis=e=>!!e.getClientRects().length;
            const sel='input,select,button';
            const label=e=>e.getAttribute('aria-label')||e.getAttribute('title')||e.closest('label')?.textContent?.trim().slice(0,100)||e.textContent?.trim().slice(0,100)||'';
            const state=el=>{
              const plot=el.querySelector('[data-drawing],svg,canvas');
              return [plot?.innerHTML||'',el.querySelector('[data-formula]')?.textContent||'',el.querySelector('[role=status]')?.textContent||'',...Array.from(el.querySelectorAll('output')).map(o=>o.value)].join(' ');
            };
            const panels=[...document.querySelectorAll('main .experiment')].map((el,i)=>{
              const fs=[...el.querySelectorAll(sel)];
              return {el,id:el.id||el.closest('article[data-question][id]')?.id||'figure-'+(i+1),ordinal:i+1,insideClosed:!vis(el),fields:fs.length,
                on:fs.filter(vis).length,plots:el.querySelectorAll('svg,canvas').length,controls:fs.map(e=>({kind:e.type||e.tagName,label:label(e)})),caption:el.querySelector('figcaption')?.textContent?.replace(/ +/g,' ').trim().slice(0,380)||''};
            });
            for(const r of panels){
              const {el}=r,closed=[];
              for(let d=el.parentElement;d&&d!==document.body;d=d.parentElement)
                if(d.matches('details:not([open])')){d.open=true;closed.push(d);}
              const before=state(el);
              const e=[...el.querySelectorAll('input[type=range],select,input[type=checkbox]')].find(x=>vis(x)&&!x.disabled&&(!x.matches('select')||x.options.length>1));
              if(e){
                const original=e.value, was=e.checked;
                if(e.type==='checkbox') e.checked=!was;
                else if(e.type==='range') e.value=e.value===e.max?e.min:e.max;
                else e.selectedIndex=(e.selectedIndex+1)%e.options.length;
                const after=e.value;
                for(const type of ['input','change'])e.dispatchEvent(new Event(type,{bubbles:true}));
                r.probe={control:label(e),from:e.type==='checkbox'?was:original,to:e.type==='checkbox'?!was:after,outputChanged:state(el)!==before};
                if(e.type==='checkbox') e.checked=was; else e.value=original;
                for(const type of ['input','change'])e.dispatchEvent(new Event(type,{bubbles:true}));
              }
              for(const d of closed)d.open=false;
              delete r.el;
            }
            const discovery=[...document.querySelectorAll('[data-discovery]')].map(el=>{
              const check=el.querySelector('[data-check]'),select=el.querySelector('[data-choice]'),text=el.querySelector('[data-prediction]'),
              button=el.querySelector('[data-predict]'),feedback=el.querySelector('[data-feedback]');
              const before=check.open;
              if(select)select.selectedIndex=Math.min(1,select.options.length-1);
              if(text)text.value='稽核樣本文字（不是讀者資料）';
              if(button&&!button.hidden)button.click();else check.open=true;
              const evidence={id:el.dataset.discovery,startsClosed:!before,revealAvailable:check.open,withChoice:Boolean(select),withFreeText:Boolean(text),feedback:feedback?.textContent||'',
                 answerLength:[...check.querySelectorAll('p,li')].map(e=>e.textContent).join(' ').length,
                 prompt:[...el.children].filter(x=>x.matches('p,ol,ul')&&!x.matches('[data-feedback]')).map(x=>x.innerText||x.textContent).join(' ').trim().slice(0,320)};
              check.open=before;
              if(select)select.selectedIndex=0;
              if(text)text.value='';
              return evidence;
            });
            return {panels,discovery};
          });
          logs.panels[slug]=results.panels;
          logs.discoveries[slug]=results.discovery;
        }
      }catch(e){logs.failures.push({name:'sweep '+slug+' '+width,error:e.message});}
    }
    await ctx.close();
  }));
}finally{
  console.log(JSON.stringify({browser:logs.version,checks:logs.checks,sweep:logs.sweeps.length,errors:logs.errors.slice(0,5),failures:logs.failures.slice(0,10)}));
  await writeFile(out+'/V30-browser.json',JSON.stringify(logs,null,2)+'\n');
  await browser?.close();
  await new Promise(r=>serv.close(r));
}
