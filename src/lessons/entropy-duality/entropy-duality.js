import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as fns from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {bump} from '../conservation-integral/model.js';
import {terminalSample,terminalProfile} from '../entropy-estimate/model.js';

renderDocumentMath();
const {teal,blue,warm,gray,seq,show,plate}=fns;
const {chart,curve,set}=plotTools(fns);
const {timeline,play}=wavePlots(fns,plotTools);
const d=[-3,3],T=3;
const m=(key,v)=>[key+'='+texNumber(v,6)];

{
  const f=plate('source-test',renderSegments);
  f.watch(()=>{
    const t=f.number('t'),x=f.number('x'),speed=f.number('speed'),
      center=f.number('center'),time=f.number('when');
    const args={t,x,T,speed,center,time,bump};
    const value=terminalSample(args);
    const a=.55,b=.38;
    const region=[[center-a,time-b],[center+a,time-b],[center+a,time+b],[center-a,time+b],[center-a,time-b]];
    const rays=seq(d[0],d[1],10).map(y=>({start:[y,0],end:[y+speed*T,T],color:gray,ghost:true}));
    rays.push({start:[x,t],end:[x+speed*(T-t),T],color:warm,directed:true});
    f.draw(timeline({id:'source-test',heading:'時空 · 固定終點時間 T',domain:d,height:T,time:t,
      rays,region,marker:[x,t]}),
      chart({heading:'固定 t · 測試函數 v',domain:d,series:[curve(d,y=>terminalSample({...args,x:y}),teal)],
        marks:[[x,value,warm]]}),
      chart({heading:'時間 s · 沿路所見的 ψ',domain:[t,T],series:[curve([t,T],s=>
        bump((x+speed*(s-t)-center)/a)*bump((s-time)/b),blue)]}));
    f.values({x:show(x),t:show(t),speed:show(speed),center:show(center),when:show(time)});
    f.math(m('T',T),' · ',m('X(T)',x+speed*(T-t)),' ｜ ',['v(x,t)\\approx '+texNumber(value,6)]);
  });
  play(f,set,'t',.75);
}

{
  const f=plate('deform',renderSegments);
  const d=[-3,3],T=2;
  f.watch(()=>{
    const k=f.number('k'),t=f.number('t'),s=terminalProfile(0,t,T,k);
    const rays=seq(-1.1,1.1,8).map(x=>seq(t,T,35).map(time=>[x*Math.exp(k*(time-t)),time]));
    const shape=x=>terminalProfile(x,t,T,k).value;
    const safe=[-5,5];
    f.draw(timeline({id:'deform',heading:'時間向上 · 特徵映射變形',domain:d,height:T,time:t,rays:[],
      edges:rays}),
      chart({heading:'指定末端形狀，反讀較早切片',domain:safe,ylim:[0,1.1],series:[
        curve(safe,shape,teal,false,180),curve(safe,x=>terminalProfile(x,T,T,k).value,blue,true)]}));
    f.values({k:show(k),t:show(t)});
    f.el('status').textContent=k>0?'特徵向未來展開。往回讀時，圖形變窄，斜率變陡。':
      k<0?'特徵向未來聚攏。往回讀時，圖形變寬，斜率變緩。':'所有特徵線都維持原位置。';
    f.math(m('e^{k(T-t)}',Math.exp(k*(T-t))),' ｜ ',
      m('\\|v_x\\|_\\infty',s.slopeBound),' · ',m('\\text{支撐寬度}',s.width));
  });
}
