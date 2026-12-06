
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as figures from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from './ui.js';
import {traffic,jump,clip,bump,bumpDerivative,weakProbe} from './model.js';

renderDocumentMath();
const {teal,blue,warm,gray,seq,show,stroke,line,dot,arrow,plate,svg,title,text}=figures;
const {chart,curve,set}=plotTools(figures);
const {timeline,play,step,series}=wavePlots(figures,plotTools);
const m=(key,n)=>[key+'='+texNumber(n,6)];

{
  const f=plate('traffic',renderSegments);
  const road=[-1.65,1.65];
  f.watch(()=>{
    const l=f.number('left'),r=f.number('right'),t=f.number('t'),x=f.number('x');
    const j=jump(traffic,l,r);
    const vL=traffic.vehicle(l),vR=traffic.vehicle(r);
    const inFan=l>r && t>0;
    const position=t*j.speed;
    const state = inFan ? clip((1-x/t)/2,r,l) : x<position ? l : r;
    const probeOnJump=!inFan && l!==r && Math.abs(x-position)<1e-10;
    const trafficProfile=inFan ? [[road[0],l],[t*j.a,l],[t*j.b,r],[road[1],r]] :
      step(road,position,l,r);
    const localRoad = (density, speed, y, color, label) => {
      const count=Math.round(15*density);
      let art=line(36,y,328,y,stroke(gray,1))+
        arrow([210,y-18],[210+speed*88,y-18],color)+text(36,y-20,label);
      for(let i=0;i<count;i++){
        const pos=39+((i/count+t*speed/2.8)%1)*280;
        art += '<rect x="'+pos+'" y="'+(y-5)+'" width="11" height="10" rx="2" fill="'+color+'"/>';
      }
      return art;
    };
    f.draw(svg(360,235,'左側與右側的局部車速示意',
      title(36,'車輛向右 · 兩個局部路段')+
      localRoad(l,vL,83,teal,'左側車輛')+
      localRoad(r,vR,150,blue,'右側車輛')+
      text(36,204,'密度越高，局部車距越小')),
    chart({heading:'道路 x · 密度切片與觀測站',domain:road,ylim:[0,1],yticks:[0,.5,1],
      series:[series(trafficProfile,teal)],marks:probeOnJump?[]:[[x,state,warm]],
      decorate:({X,topPixel,bottomPixel})=>({behind:line(X(x),topPixel,X(x),bottomPixel,stroke(warm,1.4))})}),
    chart({heading:'密度 ρ · 每單位時間的通量',domain:[0,1],ylim:[0,.27],yticks:[0,.125,.25],
      series:[curve([0,1],traffic.flux,teal)],marks:[[l,traffic.flux(l),teal],[r,traffic.flux(r),blue]]}),
    timeline({id:'traffic',heading:'時空 · 密度變化的移動',domain:road,height:1.5,time:t,rays:[],
      shock:l<r?[[0,0],[j.speed*1.5,1.5]]:undefined,
      edges:l>r?[[[0,0],[j.a*1.5,1.5]],[[0,0],[j.b*1.5,1.5]]]:[],
      marker:[x,t]}));
    f.values({left:show(l),right:show(r),t:show(t),x:show(x)});
    f.el('status').textContent=l===r?'全段密度相同。':l<r?
      (j.speed<0?'塞車尾端向左移動。':j.speed>0?'密度界面向右移動。':'密度界面停在原處。'):
      '密度在扇形中連續展開。σ 是同一對狀態強行接成跳躍時的割線速度。';
    f.math(m('V_l',vL),' · ',m('V_r',vR),' ｜ ',m("F'_l",j.a),' · ',m("F'_r",j.b),
      ...(l===r?[]:[' ｜ ',m('\\sigma',j.speed)]),' ｜ ',
      ...(probeOnJump?[m('F_l',traffic.flux(l)),' · ',m('F_r',traffic.flux(r))]:[m('F(\\rho_{\\rm obs})',traffic.flux(state))]));
  });
  const stop=play(f,set,'t',.55);
  f.el('preset').addEventListener('click',()=>{ stop(); set(f,{left:.2,right:.9,t:.7,x:0}); });
}

{
  const f=plate('weak-probe',renderSegments);
  const a=.65,b=.45,domain=[-2,2.8];
  f.watch(()=>{
    const offset=f.number('x'), center=f.number('t'), speed=Number(f.control('speed').value);
    const t=Math.max(0,center);
    const values=weakProbe({offset,center,speed,spaceRadius:a,timeRadius:b});
    const beta=x=>bump((x-offset-speed*t)/a), betaX=x=>bumpDerivative((x-offset-speed*t)/a)/a;
    const alpha=bump((t-center)/b), alphaT=bumpDerivative((t-center)/b)/b;
    const lo=Math.max(0,center-b), hi=center+b;
    const region=[[speed*lo+offset-a,lo],[speed*hi+offset-a,hi],
      [speed*hi+offset+a,hi],[speed*lo+offset+a,lo],[speed*lo+offset-a,lo]];
    f.draw(timeline({id:'test',heading:'時空 · 測試函數的支撐帶',domain,height:2.1,time:t,rays:[],
      shock:[[0,0],[speed*2.1,2.1]],region,marker:[speed*t+offset,t]}),
    chart({heading:'空間剖面 · u 與 F(u)',domain,ylim:[0,1.08],yticks:[0,.5,1],
      series:[series(step(domain,speed*t,1,0),teal),series(step(domain,speed*t,.5,0),warm,true)]}),
    chart({heading:'同一時刻 · φ、φₜ、φₓ',domain,include:[.5,-.5],
      series:[curve(domain,x=>beta(x)*alpha,teal,false,130),
        curve(domain,x=>beta(x)*alphaT-speed*betaX(x)*alpha,blue,true,130),
        curve(domain,x=>betaX(x)*alpha,warm,false,130)]}));
    f.values({x:show(offset),t:show(center)});
    f.el('status').textContent=values.interfaceWeight===0?'測試函數在界面上為零。':
      values.residual===0?'測試函數碰到界面，三項仍精確抵消。':'測試函數碰到界面，積分恆等式留下誤差。';
    f.math(m('I_t',values.time),' · ',m('I_x',values.flux),' · ',m('I_0',values.initial),
      ' ｜ ',m('I_t+I_x+I_0',values.residual),' · ',['|E_{\\rm num}|\\le '+texNumber(values.error,7)]);
  });
  for(const [key,x,t] of [['left',-1,.9],['right',1,.9],['cross',0,.9],['initial',-.25,.12]]) {
    f.el(key).addEventListener('click',()=>set(f,{x,t}));
  }
}
