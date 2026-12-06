
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,seq,show,stroke,line,dot,path,dashed,arrow,plate,graph} from '../figures.js';
import {initialCost,quadraticCandidate,absoluteSolution,downBranches,splitCost} from '../hopf-lax/model.js';
import {plotTools} from '../hopf-lax/ui.js';

renderDocumentMath();
const {chart,curve,cursor,handle,set,dragPosition}=plotTools({graph,seq,show,stroke,path,dashed,line,dot,arrow});
const m=(key,value)=>[key+'='+texNumber(value,4)];
const list=values=>values.map(x=>show(x,5)).join('、');

{
  const f=plate('stages',renderSegments);
  function params() {
    const t=f.number('t');
    return {data:f.control('g').value,y:f.number('y'),x:f.number('x'),z:f.number('z'),s:t*f.number('split'),t};
  }
  f.el('align').addEventListener('click',()=>{
    const {y,x,s,t}=params();
    set(f,{z:y+s/t*(x-y)});
  });
  f.el('best').addEventListener('click',()=>{
    const {data,x,s,t}=params(),y=absoluteSolution(data,x,t).winners[0];
    set(f,{y,z:y+s/t*(x-y)});
  });
  dragPosition(f,fraction=>-6.3+12.6*fraction);
  f.watch(()=>{
    const {data,y,x,z,s,t}=params();
    const out=splitCost(data,y,z,x,s,t),optimum=out.whole.winners.map(v=>v+s/t*(x-v));
    const domain=[-4.5,4.5], start=absoluteSolution(data,z,s).winners[0];
    const calc=mid=>splitCost(data,y,mid,x,s,t);
    f.draw(chart({heading:'時刻 s · 從中繼點轉彎',domain:[0,t],ylim:[-5.25,5.25],xticks:[0,s,t],
      series:[{points:[[0,y],[t,x]],color:gray,ghost:true},
        {points:[[0,start],[s,z]],color:blue,ghost:true},
        {points:[[0,y],[s,z],[t,x]],color:teal}],
      marks:[[0,y,teal],[t,x,teal]],decorate:({X,Y})=>({front:handle([X(s),Y(z)],'z',warm)})}),
    chart({heading:'選中繼位置 z · 費用',domain,
      series:[curve(domain,v=>calc(v).fixed,gray,true),curve(domain,v=>calc(v).two,teal)],
      marks:[[z,out.two,blue],...optimum.map(z=>[z,out.whole.value,warm])],
      decorate:p=>({behind:cursor(z,p,gray)})}));
    f.values({x:show(x),y:show(y,3),t:show(t),split:show(s/t),z:show(z,3)});
    f.math('兩段速度 ',list([out.first,out.second]),' · 兩段 Action ',list([out.action1,out.action2]),' ｜ ',
      m('\\text{固定起點直線}',out.direct),' · ',m('\\text{繞路差}',Math.max(0,out.action1+out.action2-out.direct)),
      ' ｜ ',m('u(z,s)',out.intermediate),' · ',m('\\text{兩階段總費用}',out.two),
      ' · ',m('u(x,t)',out.whole.value),'。');
  });
}

const traceDerivative=(data,t,domain)=>{
  if(data==='down'||t===0){
    const s=data==='down'?1:-1;
    return {series:[{points:[[domain[0],s],[0,s],null,[0,-s],[domain[1],-s]],color:teal}],
      open:[[0,s,teal,true],[0,-s,teal,true]]};
  }
  const points=[domain[0],-t,t,domain[1]].filter(x=>x>=domain[0]&&x<=domain[1]);
  return {series:[{points:points.map(x=>[x,absoluteSolution(data,x,t).p]),color:teal}],open:[]};
};

{
  const f=plate('corners',renderSegments);
  f.el('origin').addEventListener('click',()=>set(f,{x:0}));
  f.watch(()=>{
    const data=f.control('g').value,x=f.number('x'),t=f.number('t');
    const result=absoluteSolution(data,x,t),domain=[-3.3,3.3];
    const gradient=traceDerivative(data,t,domain);
    const pictures=[chart({heading:'初值與現在的最小成本',domain,
      series:[curve(domain,y=>initialCost(data,y),gray,true),curve(domain,y=>absoluteSolution(data,y,t).value,teal)],
      marks:[[x,result.value,warm]],decorate:p=>({behind:cursor(x,p,gray)})}),
    chart({heading:'空間斜率 · 尖角處留空',domain,ylim:[-1.1,1.1],yticks:[-1,0,1],series:gradient.series,
      marks:[...gradient.open,...(result.p===null?[]:[[x,result.p,warm]])],decorate:p=>({behind:cursor(x,p,gray)})})];
    if(t>0){
      const width=Math.max(1.6,t*1.3);
      const focus=[x-width,x+width];
      pictures.push(chart({heading:'候選成本 · 所有最優出發點',domain:focus,
        series:[curve(focus,y=>quadraticCandidate(data,x,t,y),teal)],
        marks:result.winners.map(y=>[y,result.value,warm])}));
    }
    f.draw(...pictures);
    f.values({x:show(x),t:show(t)});
    const caseLabel=t===0?'初始時間，直接讀 g(x)。':data==='down'?'採用 −|x| − t/2。':
      Math.abs(x)<=t?'二次區域，採用 x²/(2t)。':'外側區域，採用 |x| − t/2。';
    f.math(m('u(x,t)',result.value),' · 最優出發點 ',list(result.winners),' · ',
      result.p===null?'空間導數未定義。':m('u_x',result.p),'。'+caseLabel);
  });
}

{
  const f=plate('switch',renderSegments);
  f.el('tie').addEventListener('click',()=>set(f,{x:0}));
  f.watch(()=>{
    const x=f.number('x'),t=f.number('t'),result=absoluteSolution('down',x,t);
    const branches=downBranches(x,t),c=y=>quadraticCandidate('down',x,t,y);
    const domain=[-2-t-.35,2+t+.35];
    f.draw(chart({heading:'左半線與右半線各自比價',domain,
      series:[curve([domain[0],0],c,blue),curve([0,domain[1]],c,teal)],
      marks:branches.map(y=>[y,c(y),result.winners.includes(y)?warm:blue])}),
    chart({heading:'哪段成本被留下？',domain:[-2.1,2.1],series:[
      curve([-2.1,0],z=>z-t/2,blue),curve([0,2.1],z=>-z-t/2,teal),
      curve([-2.1,2.1],z=>Math.min(z-t/2,-z-t/2),gray,true),
    ],marks:[[x,result.value,warm]],decorate:p=>({behind:cursor(x,p,gray)})}));
    f.values({x:show(x),t:show(t)});
    f.math('左右半線最低點 ',list(branches),' · 對應成本 ',list(branches.map(c)),
      ' ｜ 全域最優出發點 ',list(result.winners),' · ',m('u(x,t)',result.value),'。',
      x===0?'兩點同價，左導數 +1，右導數 −1。':['u_x='+texNumber(result.p,1)]);
  });
}
