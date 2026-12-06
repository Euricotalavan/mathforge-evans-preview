
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as figures from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {burgers,jump,fanProbe,pulseShock,pulse} from '../conservation-integral/model.js';

renderDocumentMath();
const {teal,blue,gray,seq,show,plate}=figures;
const {set}=plotTools(figures);
const {series,step,jumpMarks,profile,timeline,jumpRays,play}=wavePlots(figures,plotTools);
const m=(key,n)=>[key+'='+texNumber(n,6)];
const domain=[-1.2,3.4],height=2.2;
const fanEdges = [[[0,0],[0,height]],[[0,0],[height,height]]];
const fanRegion=[[0,0],[0,height],[height,height],[0,0]];
const fanRays = [
  ...seq(domain[0],-.1,7).map(y=>({start:[y,0],end:[y,height],color:blue})),
  ...seq(.15,domain[1],7).map(y=>({start:[y,0],end:[y+height,height],color:blue})),
  ...seq(.1,.9,8).map(v=>({start:[0,0],end:[v*height,height],color:teal,directed:true})),
];
const fanProfile=t=>[[domain[0],0],[0,0],[t,1],[domain[1],1]];

{
  const f=plate('alternatives',renderSegments);
  f.watch(()=>{
    const t=f.number('t'),mode=f.control('view').value;
    const at=t/2,expansion=jump(burgers,0,1);
    const graphs=[];
    if(mode!=='fan'){
      graphs.push(profile({heading:'空間 x · 膨脹跳躍',domain,points:step(domain,at,0,1),
        jumps:jumpMarks(at,0,1),extra:[series(step(domain,0,0,1),gray,true)]}));
      graphs.push(timeline({id:'expansion',heading:'時空 · 特徵線離開跳躍',domain,height,time:t,
        rays:jumpRays(domain,height,expansion),shock:[[0,0],[height/2,height]]}));
    }
    if(mode!=='jump'){
      graphs.push(profile({heading:'空間 x · 稀疏波',domain,points:fanProfile(t),
        extra:[series(step(domain,0,0,1),gray,true)]}));
      graphs.push(timeline({id:'alternatives',heading:'時空 · 扇形補滿空隙',domain,height,time:t,
        rays:fanRays,edges:fanEdges,region:fanRegion}));
    }
    f.draw(...graphs);
    f.values({t:show(t)});
    f.math(m('t',t),' ｜ ',['\\llbracket F\\rrbracket-\\tfrac12\\llbracket u\\rrbracket=0'],
      '（膨脹跳躍）｜ ',['\\llbracket u\\rrbracket=\\llbracket F\\rrbracket=0'],'（稀疏扇邊緣）');
  });
}

{
  const f=plate('entropy',renderSegments);
  f.watch(()=>{
    const l=f.number('left'),r=f.number('right');
    const j=jump(burgers,l,r);
    f.draw(timeline({id:'entropy',heading:'時空 · 箭頭朝向未來',domain:[-2.5,2.5],height,time:1,
      rays:jumpRays([-2.5,2.5],height,j),shock:j.hasJump?[[0,0],[height*j.speed,height]]:undefined}));
    f.values({left:show(l),right:show(r)});
    f.el('status').textContent=!j.hasJump?'沒有跳躍。':j.compressive?
      '左右兩側的箭頭都朝向界面，通過熵條件。':'兩側的箭頭都離開界面，膨脹跳躍不通過熵條件。';
    f.math(m("F'(u_l)",j.a),' · ',m("F'(u_r)",j.b),...(j.hasJump?[' ｜ ',m('\\sigma',j.speed)]:[]));
  });
  f.el('swap').addEventListener('click',()=>set(f,{left:f.number('right'),right:f.number('left')}));
}

{
  const f=plate('fan',renderSegments);
  f.watch(()=>{
    const t=f.number('t'),x=f.number('x');
    const {value,derivatives}=fanProbe(x,t);
    f.draw(profile({heading:'空間 x · 探針讀到的狀態',domain,points:fanProfile(t),
      marks:[[x,value,blue]],at:x}),
    timeline({id:'fan',heading:'時空 · 稀疏扇內的速度',domain,height,time:t,rays:fanRays,
      edges:fanEdges,region:fanRegion,marker:[x,t]}));
    f.values({t:show(t),x:show(x)});
    f.el('status').textContent=!derivatives?'探針在扇形邊緣。u 連續，古典導數在這裡沒有定義。':
      x>0&&x<t?'探針在扇形裡，特徵速度等於 x/t。':'探針在常數區。';
    f.math(m('u',value),' ｜ ', ...(derivatives?
      [m('u_t',derivatives.t),' · ',m('u_x',derivatives.x),' · ',['u_t+u u_x=0']]:
      [['u_t+u u_x\\ \\text{未定義}']]));
  });
  f.el('edge').addEventListener('click',()=>set(f,{x:f.number('t')}));
}

{
  const f=plate('interaction',renderSegments);
  const domain=[-.8,4.5],height=7;
  const shock=seq(0,height,112).map(t=>[pulseShock(t),t]);
  const rays=[
    ...seq(-.8,-.1,5).map(y=>({start:[y,0],end:[y,height],color:blue})),
    ...seq(.08,.98,9).map(y=>{
      const hit=2*(1-y);
      return {start:[y,0],end:[y+hit,hit],color:teal};
    }),
    ...seq(.09,1,11).map(v=>{
      const end=Math.min(height,2/(v*v));
      return {start:[0,0],end:[v*end,end],color:teal};
    }),
    ...seq(1.14,4.45,12).map(y=>{
      const hit=y<=2?2*(y-1):y*y/2;
      return {start:[y,0],end:[y,Math.min(hit,height)],color:blue};
    }),
  ];
  f.watch(()=>{
    const t=f.number('t'), p=pulse(t);
    const profilePoints=t===0?[[domain[0],0],[0,0],null,[0,1],[1,1],null,[1,0],[domain[1],0]]:
      [[domain[0],0],[0,0],[p.fanEnd,p.left],[p.position,p.left],null,[p.position,0],[domain[1],0]];
    f.draw(profile({heading:'空間 x · 守恆律的解析剖面',domain,points:profilePoints,
      jumps:jumpMarks(p.position,p.left,0),
      extra:[series([[domain[0],0],[0,0],null,[0,1],[1,1],null,[1,0],[domain[1],0]],gray,true)]}),
    timeline({id:'interaction',heading:'時空 · 稀疏扇追上震波',domain,height,rays,time:t,shock,
      region:[[0,0],...seq(0,height,112).map(s=>[Math.min(s,pulseShock(s)),s]),[0,height],[0,0]],
      marker:[p.position,t]}));
    f.values({t:show(t)});
    f.el('status').textContent=t<2?'稀疏扇與震波之間還有高度為 1 的平臺。':
      t===2?'扇形右緣在 (2,2) 接觸震波。': '平臺消失，震波左側的高度與震波速度一起下降。';
    f.math(m('s(t)',p.position),' · ',m('\\sigma',p.speed),' ｜ ',m('u_l',p.left),' · ',m('u_r',0),
      ' ｜ ',m('\\int_{\\mathbb R}u\\,dx',p.mass));
  });
  const stop=play(f,set,'t',1.05);
  f.el('meeting').addEventListener('click',()=>{stop();set(f,{t:2});});
}
