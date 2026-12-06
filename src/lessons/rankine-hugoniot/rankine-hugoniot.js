
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as figures from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {burgers,traffic,jump,compressionInitial,compressionShock,smoothInitial,smoothBreak,smoothMap} from '../conservation-integral/model.js';

renderDocumentMath();
const {teal,blue,warm,gray,seq,show,plate}=figures;
const {chart,curve,set}=plotTools(figures);
const {series,step,jumpMarks,profile,timeline,jumpRays,play}=wavePlots(figures,plotTools);
const m=(key,n)=>[key+'='+texNumber(n,6)];

{
  const f=plate('secant',renderSegments);
  f.watch(()=>{
    const isTraffic=f.control('flux').value==='traffic';
    const model=isTraffic?traffic:burgers;
    const l=f.number('left'),r=f.number('right');
    const j=jump(model,l,r);
    const domain=isTraffic?[0,1]:[-1,1.5];
    const xDomain=[-2,2.3];
    const base=model.flux(l);
    const tangentSlope=(u,slope)=>[Math.max(domain[0],u-.16),Math.min(domain[1],u+.16)]
      .map(x=>[x,model.flux(u)+(x-u)*slope]);
    const s=l===r?tangentSlope(l,j.speed):[[l,base],[r,model.flux(r)]];
    f.draw(chart({heading:'通量 F · 切線與割線',domain,series:[
      ...[tangentSlope(l,j.a),tangentSlope(r,j.b)].map((points,index)=>series(
        points,index===0?teal:blue,true)),
      curve(domain,model.flux,gray),series(s,warm)],marks:[[l,base,teal],[r,model.flux(r),blue]]}),
    timeline({id:'secant',heading:j.hasJump?'時空 · 假設以單一跳躍連接':'時空 · 同一常數狀態',
      domain:xDomain,height:1.6,rays:jumpRays(xDomain,1.6,j),
      shock:j.hasJump?[[0,0],[j.speed*1.6,1.6]]:undefined}));
    f.values({left:show(l),right:show(r)});
    f.el('status').textContent=!j.hasJump?'兩側相同，沒有跳躍。割線斜率的連續極限是切線斜率。':
      j.compressive?'兩側特徵線都進到界面。':'兩側特徵線離開界面。';
    f.math(m('F(u_l)',base),' · ',m('F(u_r)',model.flux(r)),' ｜ ',
      m("F'(u_l)",j.a),' · ',m("F'(u_r)",j.b),' ｜ ',m(j.hasJump?'\\sigma':"F'(u)",j.speed));
  });
  f.control('flux').addEventListener('input',()=>{
    const isTraffic=f.control('flux').value==='traffic';
    for(const key of ['left','right']){
      f.control(key).min=isTraffic?'0':'-1';
      f.control(key).max=isTraffic?'1':'1.5';
    }
    set(f,isTraffic?{left:.2,right:.9}:{left:1,right:0});
  });
  f.el('equal').addEventListener('click',()=>set(f,{right:f.number('left')}));
}

{
  const f=plate('formation',renderSegments);
  const domain=[-1.1,3.4],height=2.8;
  f.watch(()=>{
    const smooth=f.control('kind').value==='smooth';
    const time=f.number('t');
    const t=smooth&&Math.abs(time-smoothBreak)<.005?smoothBreak:time;
    const y0=seq(-3.1,4,40);
    if(smooth){
      const rays=y0.map(y=>({start:[y,0],end:[smoothMap(y,height),height],color:teal,ghost:true}));
      const points=seq(-3.2,4,420).map(y=>[smoothMap(y,t),smoothInitial(y)]);
      f.draw(timeline({id:'formation',heading:'時空 · 光滑資料的形式特徵',domain,height,rays,time:t,
        marker:[smoothMap(0,smoothBreak),smoothBreak]}),
      profile({heading:'x · 形式特徵所給的值',domain,points:points.filter(([x])=>x>=domain[0]&&x<=domain[1]),
        extra:[curve(domain,smoothInitial,gray,true)]}));
      f.el('status').textContent=t<smoothBreak?'特徵映射仍嚴格遞增。':t===smoothBreak?
        '特徵映射首次退化，空間斜率發散。':'特徵映射折回，這些線段會在同一位置給出多個值。';
      f.math(m('t',t),' · ',m('T_*',smoothBreak),' · ',m('\\min_y X_y',1-.45*t));
    }else{
      const rays=y0.map(y=>{
        const v=compressionInitial(y);
        const hit=y<0?1-2*y:y>1?2*y-1:1;
        const end=Math.min(hit,height);
        return {start:[y,0],end:[y+v*end,end],color:y<=0?teal:y>=1?blue:gray};
      });
      const s=t<1 ? null : compressionShock(t);
      f.draw(timeline({id:'formation',heading:'時空 · 特徵線在 (1,1) 聚攏',domain,height,rays,time:t,
        shock:[[1,1],[compressionShock(height),height]],marker:[1,1]}),
      profile({heading:'空間 x · 截斷斜坡的演化',domain,
        points:s===null?[[domain[0],1],[t,1],[1,0],[domain[1],0]]:step(domain,s,1,0),
        jumps:s===null?[]:jumpMarks(s,1,0),
        extra:[series([[domain[0],1],[0,1],[1,0],[domain[1],0]],gray,true)]}));
      f.el('status').textContent=t<1?'中間斜坡持續變陡。':t===1?
        '整段斜坡壓到同一點，左右值分別為 1 與 0。':'兩側特徵線在守恆界面終止。';
      f.math(m('t',t),' ｜ ',...(s===null?[m('u_x',-1/(1-t))]:[m('s(t)',s),' · ',m('\\sigma',.5)]));
    }
    f.values({t:show(t)});
  });
  const stop=play(f,set,'t',.65);
  f.el('focus').addEventListener('click',()=>{
    stop();
    set(f,{t:f.control('kind').value==='smooth'?smoothBreak:1});
  });
}
