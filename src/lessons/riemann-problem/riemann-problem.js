import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as fns from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {dualState} from '../lax-oleinik/model.js';
import {riemann,candidates} from './model.js';

renderDocumentMath();
const {teal,blue,warm,gray,seq,show,plate}=fns;
const {chart,curve,cursor,set}=plotTools(fns);
const {timeline}=wavePlots(fns,plotTools);
const m=(k,v)=>[k+'='+texNumber(Math.abs(v)<1e-12?0:v,6)];
const line=(points,color=teal,ghost=false)=>({points,color,ghost});
const lawOf=(mode,a,b)=>{
  if(mode==='quartic')return {flux:u=>u*u/2+u**4/4,velocity:u=>u+u**3,
    inverse:v=>dualState(v,'quartic').p};
  const scale=mode==='shift'?a:1,shift=mode==='shift'?b:0;
  return {flux:u=>scale*u*u/2+shift*u,velocity:u=>scale*u+shift,inverse:v=>(v-shift)/scale};
};
const jump=(left,right,x,domain)=>[[domain[0],left],[x,left],null,[x,right],[domain[1],right]];

{
 const f=plate('riemann',renderSegments);
 f.watch(()=>{
  const left=f.number('l'),right=f.number('r'),t=f.number('t');
  const law=lawOf(f.control('kind').value,f.number('a'),f.number('b'));
  const {state,kind,speed,a,b}=riemann(left,right,law);
  const w=Math.max(2,1+t*Math.max(Math.abs(a),Math.abs(b)));
  const d=[-w,w],phase=kind==='shock'?t*speed:t*a;
  const points=kind==='shock'?jump(left,right,phase,d):
   [[-w,left],...seq(t*a,t*b,80).map(x=>[x,state(x/t)]),[w,right]];
  const rays=[];
  for(const [sign,v,color] of [[-1,a,teal],[1,b,blue]]) for(const k of seq(.15,w,7)){
   const start=sign*k;
   const hit=kind==='shock'?start/(speed-v):Infinity;
   const end=Math.min(t,hit>0?hit:t);
   rays.push({start:[start,0],end:[start+v*end,end],color,directed:true});
  }
  if(kind==='fan')for(const v of seq(a,b,12))rays.push({start:[0,0],end:[t*v,t],color:warm});
  const uRange=[Math.min(-1.6,left,right),Math.max(1.6,left,right)];
  const tangent=(u,speed,color)=>{
   const ends=[Math.max(uRange[0],u-.3),Math.min(uRange[1],u+.3)];
   return line(ends.map(v=>[v,law.flux(u)+speed*(v-u)]),color,true);
  };
  f.draw(chart({heading:'初值 · 左右常數',domain:d,series:[line(jump(left,right,0,d))]}),
   chart({heading:'通量 · 切線速度與割線',domain:uRange,series:[curve(uRange,law.flux,teal),
     tangent(left,a,warm),...(left===right?[]:[tangent(right,b,blue)]),
     ...(left===right?[]:[line([[left,law.flux(left)],[right,law.flux(right)]],warm)])],
     marks:[[left,law.flux(left),warm],[right,law.flux(right),blue]]}),
   timeline({id:'riemann',heading:'時空 · 特徵線',domain:d,height:t,time:t,rays,
     shock:kind==='shock'?[[0,0],[t*speed,t]]:undefined}),
   chart({heading:'時間 t · 解的剖面',domain:d,series:[line(points)],
     marks:kind==='shock'?[[phase,left,warm],[phase,right,blue,true]]:[]}));
  f.values({l:show(left),r:show(right),t:show(t),a:show(f.number('a')),b:show(f.number('b'))});
  f.el('status').textContent={shock:'特徵線匯入震波。',fan:'特徵線從原點展成扇形。',constant:'左右相同，解保持常數。'}[kind];
  f.math(m("F'(u_l)",a),' · ',m("F'(u_r)",b),' ｜ ',
   ...(kind==='shock'?[m('\\sigma',speed),' · ',m('\\sigma t',phase)]:
     kind==='fan'?[m('x_l',t*a),' · ',m('x_r',t*b)]:[['u_l=u_r']]));
 });
 for(const [button,l,r] of [['shock',1,-.6],['fan',-.6,1],['constant',.5,.5]])
  f.el(button).addEventListener('click',()=>set(f,{l,r}));
}

{
 const f=plate('fan-shape',renderSegments);
 f.watch(()=>{
  const mode=f.control('kind').value,law=lawOf(mode,1,0),t=f.number('t'),xi=f.number('xi');
  const {a,b,state}=riemann(-1,1,law),g=law.inverse(xi),u=state(xi);
  const d=[-3,3],domain=[-3*t,3*t],poly=[-1.35,1.35];
  const rays=seq(a,b,16).map(s=>({start:[0,0],end:[s*t,t],color:teal}));
  f.draw(chart({heading:'通量與特徵速度',domain:poly,series:[curve(poly,law.flux,blue),curve(poly,law.velocity,teal)]}),
   chart({heading:'反函數 G',domain:d,series:[curve(d,law.inverse,teal)],marks:[[xi,g,warm]]}),
   timeline({id:'fan-shape',heading:'扇內射線保持筆直',domain,height:t,time:t,rays,marker:[t*xi,t]}),
   chart({heading:'固定時刻的剖面',domain,series:[curve(domain,x=>state(x/t),teal)],
     marks:[[t*xi,u,warm]],decorate:p=>({behind:cursor(t*xi,p,gray)})}));
  f.values({t:show(t),xi:show(xi)});
  f.math(m('x/t',xi),' · ',m('G(x/t)',g),' · ',m('u',u),' ｜ ',m("|F'(G(\\xi))-\\xi|",Math.abs(law.velocity(g)-xi)));
 });
}

{
 const f=plate('riemann-cost',renderSegments);
 f.watch(()=>{
  const l=f.number('l'),r=f.number('r'),t=f.number('t'),x=f.number('x'),
   law=lawOf(f.control('kind').value,1,0),method=f.control('method').value;
  const exact=riemann(l,r,law),{l:L,r:R,best}=candidates(x,t,l,r,law);
  const range=Math.max(2,Math.abs(L.y),Math.abs(R.y))+1;
  const d=[-range,range],cost=y=>{const v=(x-y)/t,p=law.inverse(v);return t*(v*p-law.flux(p))+(y<0?l:r)*y;};
  const shocked=exact.kind==='shock',front=t*exact.speed,w=Math.max(2,Math.abs(front)+.5,Math.abs(x)+.5,t*Math.max(Math.abs(exact.a),Math.abs(exact.b))+.5);
  const domain=[-w,w],value=method==='opt'?best.p:exact.state(x/t);
  const stateAt=k=>method==='opt'?candidates(k,t,l,r,law).best.p:exact.state(k/t);
  const points=shocked?jump(stateAt((domain[0]+front)/2),stateAt((domain[1]+front)/2),front,domain):
    seq(...domain,100).map(k=>[k,stateAt(k)]);
  const tie=shocked&&Math.abs(x-front)<1e-10;
  f.draw(chart({heading:'兩個半軸的候選成本',domain:d,series:[curve([-range,0],cost,teal),curve([0,range],cost,blue)],
    marks:[[L.y,L.cost,teal],[R.y,R.cost,blue],[best.y,best.cost,warm]]}),
   chart({heading:method==='opt'?'最小化恢復的剖面':'驗證熵解得到的剖面',domain,series:[line(points)],
    marks:tie?[[x,l,warm],[x,r,blue,true]]:[[x,value,warm]]}));
  f.values({l:show(l),r:show(r),x:show(x),t:show(t)});
  f.el('status').textContent=tie?'兩條分支等成本。以震波的左右極限比較。':
   Math.abs(best.y)<1e-11?'原點是最好的出發點。':'兩種方法在此點給出相同狀態。';
  f.math(m('y_l',L.y),' · ',m('y_r',R.y),' · ',m('C_l',L.cost),' · ',m('C_r',R.cost),
   ' ｜ ',...(tie?[m('u_l',l),' · ',m('u_r',r)]:[m('u',value)]));
 });
 f.el('shock').addEventListener('click',()=>set(f,{l:1,r:-1,x:0,t:1}));
 f.el('fan').addEventListener('click',()=>set(f,{l:-1,r:1,x:0,t:1}));
}
