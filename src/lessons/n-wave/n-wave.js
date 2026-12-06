import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as fns from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {profiles,primitive,proofBands,burgersEvolution} from '../riemann-problem/model.js';

renderDocumentMath();
const {teal,blue,warm,gray,show,plate}=fns;
const {chart,set}=plotTools(fns);
const {play}=wavePlots(fns,plotTools);
const m=(k,v)=>[k+'='+texNumber(Math.abs(v)<1e-11?0:v,6)];
const line=(points,color=teal,ghost=false)=>({points,color,ghost});
const envelope=(d,p,q,t,curvature=1,origin=0)=>{
 const widthL=Math.sqrt(p*curvature*t),widthR=Math.sqrt(q*curvature*t);
 return [[d[0],0],[origin-widthL,0],null,[origin-widthL,-widthL/(curvature*t)],
  [origin+widthR,widthR/(curvature*t)],null,[origin+widthR,0],[d[1],0]];
};
const gPoints=(data,d)=>data.pieces.flatMap(({left,right,slope})=>
 [[Math.max(left,d[0]),slope],[Math.min(right,d[1]),slope],null]);
const num=x=>show(x,4);

{
 const f=plate('memory',renderSegments);
 const slot=(x,w,h)=>[x-w/2,x+w/2,h];
 const presets=[{x1:-1.5,w1:1,h1:-1,x2:.5,w2:1,h2:1.5,x3:2,w3:1,h3:0},
  {x1:-1.75,w1:2,h1:-.5,x2:-.1,w2:.8,h2:.625,x3:1.5,w3:1,h3:1}];
 f.watch(()=>{
  const data=[];
  for(let j=1;j<=3;j++){
   const x=f.number('x'+j),w=f.number('w'+j),h=f.number('h'+j);
   data.push(slot(x,w,h));
   f.values({['x'+j]:num(x),['w'+j]:num(w),['h'+j]:num(h)});
  }
  const result=primitive(data),{p,q,mass,low,points}=result,d=[-5,6],N=[-Math.max(1,Math.sqrt(p*8))-.4,Math.max(1,Math.sqrt(q*8))+.4];
  f.draw(chart({heading:'初值 g · 可疊加的三段',domain:d,series:[line(gPoints(result,d))]}),
   chart({heading:'累積函數 A · 最低點',domain:d,series:[line([[d[0],0],...points,[d[1],mass]])],
    marks:[...points.filter(([,a])=>Math.abs(a-low)<1e-12).map(([x,a])=>[x,a,warm])]}),
   chart({heading:'參數挑出的 N-wave · t = 8',domain:N,series:[line(envelope(N,p,q,8),blue)]}));
  f.math(m('\\min A',low),' · ',m('M',mass),' ｜ ',m('p',p),' · ',m('q',q),' · ',m('q-p',q-p));
 });
 f.el('preset-a').addEventListener('click',()=>set(f,presets[0]));
 f.el('preset-b').addEventListener('click',()=>set(f,presets[1]));
}

{
 const f=plate('rescale',renderSegments);
 f.watch(()=>{
  const p=f.number('p'),q=f.number('q'),d=f.number('d'),b=f.number('b'),t=2**f.number('k');
  const scaled=f.control('frame').value==='scaled';
  const W=(Math.sqrt(p*d)+Math.sqrt(q*d))*Math.sqrt(t);
  const H=Math.max(Math.sqrt(p/(d*t)),Math.sqrt(q/(d*t)));
  const height=Math.max(.5,1.1*Math.sqrt(Math.max(p,q)/d));
  const profile=(heading,center,time,fixed=false)=>{
   const scale=fixed?Math.sqrt(2**Number(f.control('k').max)):1;
   const range=[center-(Math.sqrt(p*d)+1)*scale,center+(Math.sqrt(q*d)+1)*scale];
   return chart({heading,domain:range,ylim:[-height,height],
    series:[line(envelope(range,p,q,time,d,center))]});
  };
  const original=profile('原始尺度 · 固定橫軸寬度，視窗跟隨中心',b*t,t,true);
  const rescaled=profile('自相似座標 · 固定輪廓',0,1);
  f.draw(...(scaled?[rescaled,original]:[original,rescaled]));
  f.values({p:num(p),q:num(q),d:num(d),b:num(b),k:num(t)});
  f.math(m('p/2',p/2),' · ',m('q/2',q/2),' ｜ ',m('\\text{原尺度寬度}',W),' · ',m('\\|N\\|_\\infty',H),
   ' ｜ ',m('\\sigma t',b*t));
 });
}

{
 const f=plate('bands',renderSegments);
 f.watch(()=>{
  const R=f.number('r'),p=f.number('p'),q=f.number('q'),d=f.number('d'),A=f.number('a'),t=2**f.number('k');
  const b=proofBands(t,R,p,q,d,A),range=[b.outside[0]-R-1,b.outside[1]+R+1];
  const seg=(from,to,h,c)=>line([[from,h],[to,h]],c);
  const series=[seg(...b.ideal,1,blue),seg(...b.outside,2,warm)];
  if(b.certified)series.push(seg(...b.inside,3,teal));
  f.draw(chart({heading:'移動座標 · 證明中的三組界線',domain:range,ylim:[0,3.4],series,
   marks:[[b.ideal[0],1,blue],[b.ideal[1],1,blue],[b.outside[0],2,warm],[b.outside[1],2,warm],
    ...(b.certified?[[b.inside[0],3,teal],[b.inside[1],3,teal]]:[])]}));
  f.values({r:num(R),p:num(p),q:num(q),d:num(d),a:num(A),k:num(t)});
  f.el('status').textContent=b.certified?'二次通量模型的中央區間已打開。兩端短區段是過渡帶。':
   '時間尚小，暫不使用中央區間的結論。';
  f.math(m('\\varepsilon',b.eps),' ｜ ',...(b.certified?[m('\\text{左帶寬}',b.inside[0]-b.outside[0]),' · ',
   m('\\text{右帶寬}',b.outside[1]-b.inside[1]),' · ',m('\\text{中央寬}',b.inside[1]-b.inside[0])]:[['1-\\varepsilon\\text{ 或中央寬度未達條件}']]));
 });
}

{
 const f=plate('converge',renderSegments),data=profiles.map(primitive);
 f.watch(()=>{
  const t=2**f.number('k'),scaled=f.control('frame').value==='scaled';
  const es=data.map(a=>burgersEvolution(a,t)),factor=scaled?Math.sqrt(t):1;
  const bounds=[Math.min(...es.map(e=>e.bounds[0]))/factor-.4,Math.max(...es.map(e=>e.bounds[1]))/factor+.4];
  const colors=[teal,blue];
  const pointSets=es.map(e=>[[bounds[0],0],...e.intervals.flatMap(([x,u,z,v])=>[[x/factor,u*factor],[z/factor,v*factor],null]),[bounds[1],0]]);
  const initial=[-4,3];
  f.draw(chart({heading:'不同的初值 · 相同的 p、q',domain:initial,
    series:data.map((a,i)=>line(gPoints(a,initial),colors[i]))}),
   chart({heading:scaled?'自相似座標 · 兩個解和 N-wave':'原始座標 · 兩個解和 N-wave',domain:bounds,
    series:[...pointSets.map((points,i)=>line(points,colors[i])),line(envelope(bounds,2,3,scaled?1:t),warm,true)]}));
  f.values({k:num(t)});
  f.math(m('p',2),' · ',m('q',3),' · ',m('M',.5),' ｜ ',m('E_A',es[0].error),' · ',m('E_B',es[1].error),
   ' ｜ ',m('\\sqrt t E_A',Math.sqrt(t)*es[0].error),' · ',m('\\sqrt t E_B',Math.sqrt(t)*es[1].error));
 });
 play(f,set,'k',1.4);
}
