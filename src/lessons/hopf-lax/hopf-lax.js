
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,seq,show,stroke,line,dot,path,dashed,arrow,plate,graph} from '../figures.js';
import {initialCost,quadraticCandidate,absoluteSolution,cosineSolution,kinetic,segmentAction,coerciveModel} from './model.js';
import {plotTools} from './ui.js';

renderDocumentMath();
const {chart,curve,cursor,handle,set,dragPosition}=plotTools({graph,seq,show,stroke,path,dashed,line,dot,arrow});
const m=(key,value)=>[key+'='+texNumber(value,4)];
const list=values=>values.map(x=>show(x,5)).join('、');

{
  const f=plate('departure',renderSegments);
  function state() {
    const data=f.control('g').value,x=f.number('x'),t=f.number('t');
    const optimum=data==='cosine'?cosineSolution(x,t):absoluteSolution(data,x,t);
    return {data,x,t,optimum};
  }
  f.el('best').addEventListener('click',()=>set(f,{y:state().optimum.winners[0]}));
  f.watch(()=>{
    const {data,x,t,optimum}=state(),y=f.number('y');
    const C=z=>quadraticCandidate(data,x,t,z), movement=z=>(x-z)**2/(2*t);
    const width=Math.max(1.6,t*1.2,Math.abs(y-x)+.25);
    const domain=[x-width,x+width], marks=optimum.winners.map(y=>[y,optimum.value,warm]);
    f.draw(chart({heading:'出發費與移動費 · 出發點 y',domain,
      series:[curve(domain,z=>initialCost(data,z),teal),curve(domain,movement,blue)],
      marks:[[y,initialCost(data,y),teal],[y,movement(y),blue]],
      decorate:p=>({behind:cursor(y,p,gray)})}),
    chart({heading:'總成本 · 找最低的點',domain,series:[curve(domain,C,teal)],
      marks:[[y,C(y),blue],...marks],decorate:p=>({behind:cursor(x,p,gray)})}));
    f.values({x:show(x),t:show(t),y:show(y,4)});
    f.math(m('g(y)',initialCost(data,y)),' ＋ ',m('\\text{移動費}',movement(y)),
      ' · ',m('C(y)',C(y)),' ｜ ',m('\\min C',optimum.value),'，最優出發點 ',list(optimum.winners),'。');
  });
}

{
  const f=plate('straight',renderSegments);
  const flat=v=>kinetic(Math.max(0,Math.abs(v)-.75));
  f.el('straight').addEventListener('click',()=>{
    const y=f.number('y'),x=f.number('x');
    set(f,{one:y+(x-y)/3,two:y+2*(x-y)/3});
  });
  dragPosition(f,fraction=>-2.4+4.8*fraction);
  f.watch(()=>{
    const y=f.number('y'),x=f.number('x'),t=f.number('t'),one=f.number('one'),two=f.number('two');
    const L=f.control('kind').value==='flat'?flat:kinetic;
    const times=[0,t/3,t*2/3,t], positions=[y,one,two,x];
    const {speeds,mean,action,direct}=segmentAction(positions,t,L);
    const vMax=Math.max(1,...speeds.map(Math.abs))*1.08;
    const domain=[-vMax,vMax];
    f.draw(chart({heading:'時刻 s · 路徑位置',domain:[0,t],ylim:[-2,2],xticks:times,yticks:[-2,-1,0,1,2],
      series:[{points:[[0,y],[t,x]],color:gray,ghost:true},{points:times.map((time,i)=>[time,positions[i]]),color:teal}],
      marks:[[0,y,teal],[t,x,teal]],decorate:({X,Y})=>({front:handle([X(t/3),Y(one)],'one',warm)+
        handle([X(t*2/3),Y(two)],'two',warm)})}),
    chart({heading:'各段速度 · 凸函數成本 L',domain,series:[curve(domain,L,teal)],
      include:[action/t],marks:[...speeds.map(v=>[v,L(v),blue]),[mean,L(mean),warm]],
      decorate:({X,Y})=>({behind:line(X(-vMax),Y(action/t),X(vMax),Y(action/t),dashed(warm))})}));
    f.values({x:show(x),y:show(y),t:show(t),one:show(one,3),two:show(two,3)});
    f.math('三段速度 ',speeds.map(v=>show(v,3)).join('、'),' ｜ ',m('\\bar v',mean),
      ' · ',m('I[w]',action),' · ',m('tL(\\bar v)',direct),' · ',m('\\text{差值}',Math.max(0,action-direct)),'。');
  });
}

{
  const f=plate('coercive',renderSegments);
  f.watch(()=>{
    const k=f.number('k'), t=f.number('t'),q=f.number('q'),span=f.number('span');
    const {radius,winners,value,movement,initial,cost}=coerciveModel(k,t,q);
    const domain=[-span,span];
    const visible=winners.filter(y=>Math.abs(y)<=span);
    const marks=visible.map(y=>[y,value,warm]);
    f.draw(chart({heading:'線性下降 · 超線性上升',domain,
      series:[curve(domain,initial,blue),curve(domain,movement,teal)]}),
    chart({heading:'總成本與可排除的遠方',domain,
      series:[curve(domain,cost,teal)],marks,
      decorate:({X,topPixel,bottomPixel})=>{
        if(radius>=span)return {};
        const shade=(a,b)=>'<rect x="'+X(a)+'" y="'+topPixel+'" width="'+(X(b)-X(a))+
          '" height="'+(bottomPixel-topPixel)+'" fill="var(--fill-warm)"/>';
        return {behind:shade(-span,-radius)+shade(radius,span)};
      }}));
    f.values({k:show(k),t:show(t),q:show(q),span:show(span)});
    f.math(m('R(t)',radius),'，在半徑之外可排除。',m('\\min C',value),' · 最優出發點 ',list(winners),'。',
      visible.length===0?'最佳點位於目前視窗之外。':'');
  });
}
