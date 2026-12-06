import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as fns from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {pulse,fan} from '../conservation-integral/model.js';
import {pulseChoice,stationaryChoice} from '../lax-oleinik/model.js';
import {demoProfile,secantBound} from './model.js';

renderDocumentMath();
const {teal,blue,warm,gray,plate,show}=fns;
const {chart,curve,cursor,set}=plotTools(fns);
const d=[-2.4,4],line=(points,color=teal,ghost=false)=>({points,color,ghost});
const m=(key,v)=>[key+'='+texNumber(Math.abs(v)<1e-12?0:v,6)];
const at=(x,y)=>p=>({behind:cursor(x,p,gray)+cursor(y,p,gray)});
const valueAt=(mode,x,t,p)=>{
  if(mode==='fan')return fan(x,t);
  if(mode==='pulse')return pulseChoice(x,t,p.position).value;
  if(mode==='up')return Number(x>=t/2);
  return stationaryChoice(x,t).value;
};
const model=(mode,t)=>{
  const p=pulse(t);
  return {value:x=>valueAt(mode,x,t,p),
    points:demoProfile(mode,t,d,p),
    seam:mode==='up'?t/2:mode==='pulse'?p.position:0};
};

{
  const f=plate('ruler',renderSegments);
  f.watch(()=>{
    const mode=f.control('mode').value,t=f.number('t'),center=f.number('x'),z=f.number('z');
    const {value,points}=model(mode,t),x=center-z/2,end=center+z/2;
    const s=secantBound(value,x,z,t,1);
    f.draw(chart({heading:'兩點取樣與割線',domain:d,series:[line(points),line([[x,s.left],[end,s.right]],warm)],
      marks:[[x,s.left,warm],[end,s.right,warm]],decorate:at(x,end)}),
    chart({heading:'割線斜率與單側上界',domain:[0,1],series:[
      curve([0,1],()=>s.slope,warm),curve([0,1],()=>s.ceiling,blue,true)]}));
    f.values({x:show(center),t:show(t),z:show(z,3)});
    f.el('status').textContent=s.margin<-1e-9?'割線大於上界。':'割線沒有超過上界。';
    f.math(m('u(x)',s.left),' · ',m('u(x+z)',s.right),' ｜ ',
      m('\\Delta u',s.right-s.left),' · ',m('\\Delta u/z',s.slope),' · ',m('1/t',s.ceiling));
  });
  f.el('cross').addEventListener('click',()=>{
    const mode=f.control('mode').value,t=f.number('t');
    set(f,{x:mode==='fan'?t/2:model(mode,t).seam,z:.04});
  });
}

{
  const f=plate('order',renderSegments);
  f.watch(()=>{
    const mode=f.control('mode').value,t=f.number('t'),x=f.number('x'),z=f.number('z'),end=x+z;
    const {value,points}=model(mode,t);
    const y=k=>k-t*value(k);
    const delta=y(end)-y(x);
    const yTrace=points.map(p=>p&&[p[0],p[0]-t*p[1]]);
    f.draw(chart({heading:'終點與最優出發點 y',domain:d,series:[line(yTrace)],
      marks:[[x,y(x),warm],[end,y(end),warm]],decorate:at(x,end)}),
    chart({heading:'終點 x · 狀態 u',domain:d,series:[line(points)],
      marks:[[x,value(x),warm],[end,value(end),warm]],decorate:at(x,end)}));
    f.values({x:show(x),t:show(t),z:show(z)});
    f.math(m('z',z),' · ',m('\\Delta y',delta),' · ',m('\\Delta u',value(end)-value(x)),
      ' ｜ ',m('z/t-\\Delta u',delta/t));
  });
}

{
  const f=plate('subtract',renderSegments);
  f.watch(()=>{
    const mode=f.control('mode').value,t=f.number('t'),c=f.number('c');
    const {points}=model(mode,t);
    const modified=points.map(p=>p&&[p[0],p[1]-c*p[0]/t]);
    f.draw(chart({heading:'原本的狀態 u',domain:d,series:[line(points),curve(d,x=>c*x/t,gray,true)]}),
      chart({heading:'扣掉斜線後的 q',domain:d,series:[line(modified)]}));
    f.values({t:show(t),c:show(c)});
    f.el('status').textContent=mode==='up'?'扣掉任何斜線，向上跳躍仍在。':
      mode!=='down'&&c<1?'扇內仍有一段上升。':
      '圖中的 q 單調不增。';
    f.math(m('C/t',c/t),' ｜ ',['q(x)=u(x,t)-Cx/t']);
  });
}
