import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as fns from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {pulseScale} from '../riemann-problem/model.js';

renderDocumentMath();
const {teal,blue,warm,gray,show,plate}=fns;
const {chart,curve,cursor,set}=plotTools(fns);
const {play}=wavePlots(fns,plotTools);
const m=(k,v)=>[k+'='+texNumber(v,6)];
const read=u=>show(u,3);
const line=(points,color=teal)=>({points,color});

{
 const f=plate('drift',renderSegments);
 const draw=()=>{
  const t=2*2**f.number('k'),b=f.number('b'),frame=f.control('frame').value;
  const {width,peak,mass,center,edge}=pulseScale(t,b),d=[-2,2],v=[b-2,b+2];
  const origin=frame==='moving'?0:center;
  const lo=Math.min(-2,origin-2),hi=Math.max(3,origin+width+2);
  const uPlot=[[lo,0],[origin,0],[origin+width,peak],null,[origin+width,0],[hi,0]];
  f.draw(chart({heading:'通量 F · 零背景的切線',domain:d,series:[curve(d,u=>u*u/2+b*u,teal),curve(d,u=>b*u,gray,true)]}),
   chart({heading:'共軛 L · 最低成本在 σ',domain:v,series:[curve(v,x=>(x-b)**2/2,blue)],marks:[[b,0,warm]]}),
   chart({heading:frame==='moving'?'移動座標 X = x − σt':'固定座標 x',domain:[lo,hi],
    ylim:[0,1.1],series:[line(uPlot)],marks:[[origin+width,peak,warm,true],[origin+width,0,warm,true]],
    decorate:p=>({behind:cursor(origin,p,gray)})}),
   chart({heading:'尺度 · 高度下降，寬度增加',domain:[0,10],series:[
     curve([0,10],k=>Math.log2(pulseScale(2*2**k).width),teal),
     curve([0,10],k=>Math.log2(pulseScale(2*2**k).peak),blue)],
     decorate:p=>({behind:cursor(f.number('k'),p,warm)})}));
  f.values({k:read(t),b:read(b)});
  f.math(m('t',t),' · ',m('\\sigma',b),' · ',m('\\sigma t',center),' · ',m('x_{\\rm front}',edge),
   ' ｜ ',m('\\|u\\|_\\infty',peak),' · ',m('\\text{寬度}',width),' · ',m('\\|u\\|_1=\\int u',mass));
 };
 f.watch(draw);
 const stop=play(f,set,'k',1.6);
 f.el('origin').addEventListener('click',()=>{stop();set(f,{k:0,b:0});});
}

{
 const f=plate('square-root',renderSegments);
 f.watch(()=>{
  const t=2**f.number('k'),M=f.number('m'),theta=f.number('a'),b=f.number('b');
  const background=-b*t;
  const radius=Math.sqrt(2*M*t/theta),v=radius/t;
  // Use a compact triangular perturbation with its minimum at y=-1.
  const h=y=>M-2*M*Math.max(0,1-Math.abs(y+1));
  const cost=y=>theta*y*y/t+h(y);
  const ends=[-2,-1,0];
  const candidates=[...ends,Math.max(-2,Math.min(-1,M*t/theta)),
   Math.max(-1,Math.min(0,-M*t/theta))];
  const best=candidates.reduce((p,y)=>cost(y)<cost(p)?y:p);
  const w=Math.max(2,radius)*1.23,d=[-w,w];
  f.draw(chart({heading:'出發地成本與總成本',domain:d,series:[curve(d,h,gray,true),
   curve(d,y=>theta*y*y/t,blue),curve(d,cost,teal)],marks:[[best,cost(best),warm],[0,cost(0),blue]]}),
   chart({heading:'背景位移與最遠允許範圍',domain:d,ylim:[0,2],series:[line([[-radius,1],[radius,1]],teal)],
    marks:[[-radius,1,warm],[radius,1,warm],[best,1,blue],[0,1,gray]]}));
  f.values({k:read(t),m:read(M),a:read(theta),b:read(b)});
  f.math(m('D_{\\max}',radius),' · ',m('D_{\\max}/t',v),' · ',m('|u|_{\\rm bound}',2*theta*v),
   ' ｜ ',m('y_0',background),' · ',m('y_*',background+best),' · ',m('y_*-(x-\\sigma t)',best));
 });
}
