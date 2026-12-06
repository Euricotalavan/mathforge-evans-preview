
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,seq,show,stroke,line,dot,path,dashed,arrow,plate,graph} from '../figures.js';
import {absoluteSolution,cosineSolution,cosineMap,shortComparison,kinetic} from '../hopf-lax/model.js';
import {plotTools} from '../hopf-lax/ui.js';

renderDocumentMath();
const {chart,curve,cursor,set}=plotTools({graph,seq,show,stroke,path,dashed,line,dot,arrow});
const m=(key,value)=>[key+'='+texNumber(value,5)];

{
  const f=plate('short',renderSegments);
  const params=()=>({data:f.control('g').value,t:f.number('t'),x:f.number('x')});
  f.el('origin').addEventListener('click',()=>set(f,{x:0}));
  f.el('best').addEventListener('click',()=>{
    set(f,{dir:'backward'});
  });
  f.watch(()=>{
    const {data,x,t}=params(),direction=f.control('dir').value;
    const step=f.control('h');
    step.max=Math.min(.8,t-.01).toFixed(2);
    const h=f.number('h'),forward=direction==='forward';
    const selected=absoluteSolution(data,x,t).winners[0];
    const v=forward?f.number('v'):(x-selected)/t;
    f.el('trial').hidden=!forward;
    const model=shortComparison(data,direction,x,t,h,v),{z,time,state}=model;
    const end=Math.max(t,time)+.12;
    const best=state.winners[0];
    const valueDomain=[Math.min(x,z)-.34,Math.max(x,z)+.34];
    const travel=chart({heading:'時空圖 · 一小段路往哪走？',domain:[0,end],xticks:[0,Math.min(t,time),end],
      series:[...(!forward?state.winners.map(y=>({points:[[0,y],[t,x]],color:warm,ghost:y!==best})):[]),
        {points:[[t,x],[time,z]],color:blue,ghost:forward}],
      marks:[[t,x,warm],[time,z,blue]]});
    const values=()=>chart({heading:'上一刻的 u · 真正的起步點',
      domain:valueDomain,series:[curve(valueDomain,y=>absoluteSolution(data,y,time).value,teal)],
      marks:[[z,absoluteSolution(data,z,time).value,blue]],decorate:p=>({behind:cursor(z,p,gray)})});
    f.draw(...(forward?[travel]:[travel,values()]));
    f.values({x:show(x),t:show(t),h:show(h),v:show(v,4)});
    f.math(forward?'任選候選速度，差商 ≤ L(v)。':'沿真正的最小化路徑，差商 = L(v)。',
      m('v',v),' · ',m('\\text{有限差商}',model.quotient),' · ',m('L(v)',kinetic(v)),' ｜ ',
      ...(!forward?[
      state.p===null?'此處無古典空間導數，古典 PDE 殘差未定義。':
        m('u_t',state.ut),' ',
      state.p===null?'':m('u_x',state.p),' ',
      model.gap===null?'':m('\\text{Fenchel–Young 差值}',model.gap),' ',
      model.residual===null?'':m('u_t+H(u_x)',model.residual)]:[]));
  });
}

{
  const f=plate('collision',renderSegments);
  const time=f.control('t'), play=f.el('play');
  let graphCache=null, frame=null, started=0, origin=0;
  const domain=[-3.35,3.35];
  function expensiveTraces(A,t,k) {
    if(graphCache?.A===A && graphCache.t===t) return graphCache;
    const samples=seq(...domain,112).concat([0]).sort((a,b)=>a-b);
    const values=[], slope=[];
    const atCenter=k>1?cosineSolution(0,t,A):null;
    for(const x of [...new Set(samples)]){
      const {value,p}=cosineSolution(x,t,A);
      values.push([x,value]);
      if(p!==null) slope.push([x,p]);
      else{
        const side=atCenter.winners[1]/t;
        slope.push([0,side],null,[0,-side]);
      }
    }
    const open=atCenter?atCenter.winners.map(y=>[0,-y/t,teal,true]):[];
    graphCache={A,t,values,slope,open};
    return graphCache;
  }

  function draw(){
    const A=f.number('a'),t=f.number('t'),x=f.number('x');
    const critical=1/A,k=t===critical?1:A*t;
    const result=cosineSolution(x,t,A,true);
    const traces=expensiveTraces(A,t,k);
    const span=Math.max(3.4,Math.abs(x)+k+.18),window=[-span,span];
    const horizon=Math.max(.2,t), yShow=Math.min(span,4);
    const samplePaths=seq(-yShow,yShow,16).map(y=>({points:[[0,y],[t,cosineMap(y,k)]],color:gray,ghost:true}));
    const rootPaths=result.candidates.map(({y,best})=>({points:[[0,y],[t,x]],color:best?warm:blue,ghost:!best}));
    const cost=t>0?y=>A*Math.cos(y)+(x-y)**2/(2*t):y=>A*Math.cos(y);
    const rootMarks=result.candidates.map(({y,best,cost})=>[y,cost,best?warm:gray]);
    const winnerMarks=result.winners.map(y=>[y,x,warm]);
    f.draw(chart({heading:'特徵線從起點出發',domain:[0,horizon],xticks:[0,horizon/2,horizon],
      series:[...samplePaths,...rootPaths],marks:[[t,x,warm]]}),
    chart({heading:'留下的值 u(x,t)',domain,series:[{points:traces.values,color:teal}],
      marks:[[x,result.value,warm]],decorate:p=>({behind:cursor(x,p,gray)})}),
    chart({heading:'特徵映射 · 起點 y 對終點',domain:window,
      series:[curve(window,y=>cosineMap(y,k),teal)],
      marks:[...result.candidates.filter(p=>!p.best).map(p=>[p.y,x,gray]),...winnerMarks],
      include:[x],decorate:({X,Y})=>({behind:line(X(-span),Y(x),X(span),Y(x),dashed(warm))})}),
    chart({heading:t>0?'所有候選的實際成本':'初始時間 · 直接讀初值',domain:window,
      series:[curve(window,cost,teal)],marks:t>0?rootMarks:[[x,result.value,warm]]}),
    chart({heading:'Jacobian · 何處開始折返？',domain:window,
      series:[curve(window,y=>1-k*Math.cos(y),blue)],
      marks:result.candidates.map(({y,jacobian,best})=>[y,jacobian,best?warm:gray])}),
    chart({heading:'空間斜率 · 尖角處留空',domain,ylim:[-1.1*A,1.1*A],yticks:[-A,0,A],
      series:[{points:traces.slope,color:teal}],marks:[...traces.open,...(result.p===null?[]:[[x,result.p,warm]])],
      decorate:p=>({behind:cursor(x,p,gray)})}));
    const head='<table class="hl-candidates"><caption>抵達選定終點的駐點</caption><thead><tr><th scope="col">起點</th><th scope="col">總成本</th><th scope="col">Jacobian</th><th scope="col">比較結果</th></tr></thead><tbody>';
    f.el('candidates').innerHTML=t>0?head+result.candidates.map(({y,cost,jacobian,best})=>
      '<tr'+(best?' data-best':'')+'><td>'+show(y,5)+'</td><td>'+show(cost,5)+'</td><td>'+
      show(jacobian,5)+'</td><td>'+(best?'保留':'淘汰')+'</td></tr>').join('')+'</tbody></table>':'';
    f.values({a:show(A),t:show(t,4),x:show(x)});
    f.math(m('t_*',critical),' · ',m('At',k),' · ',m('u(x,t)',result.value),' · ',
      result.p!==null?m('u_x',result.p):'尖角處無古典導數。左斜率 '+show(-result.winners[0]/t,5)+'，右斜率 '+show(-result.winners[1]/t,5)+'。',
      ' ｜ ',k<1?'尚未折返。':k===1?'首次退化，映射仍單射。':'特徵線已可能相撞。');
  }

  function stop(){
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;
    play.textContent='播放';
    play.setAttribute('aria-pressed','false');
  }
  function animate(now){
    if(!started)started=now;
    const next=Math.min(Number(time.max),Math.round((origin+(now-started)/1000)*40)/40);
    if(next!==f.number('t')){
      time.value=String(next);
      draw();
    }
    if(next>=Number(time.max))stop();
    else frame=requestAnimationFrame(animate);
  }
  play.addEventListener('click',()=>{
    if(frame!==null){ stop(); return; }
    if(f.number('t')===Number(time.max))time.value='0';
    origin=f.number('t');
    started=0;
    play.textContent='暫停';
    play.setAttribute('aria-pressed','true');
    frame=requestAnimationFrame(animate);
  });
  f.el('critical').addEventListener('click',()=>set(f,{t:1/f.number('a')}));
  f.el('origin').addEventListener('click',()=>set(f,{x:0}));
  f.watch(()=>{stop();draw();});
}
