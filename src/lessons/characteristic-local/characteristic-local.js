import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,arrow,plate,graph} from '../figures.js';
import {characteristic,inverseCharacteristic,scalarError,inflow} from '../characteristic-boundary/model.js';
import {burgers} from '../characteristic-collision/model.js';

renderDocumentMath();
const m=(name,value)=>[name+'='+texNumber(value,4)];
const axes=values=>values.map(n=>[n,show(n)]);
const mark=(x,y,color=warm,r=4.7)=>dot(x,y,r,'fill="'+color+'" stroke="var(--chart)" stroke-width="1.3"');
const fixedGrid=(get,at,parameter)=>{
  const x=lin(-2.05,2.5,38,341), y=lin(-.14,1.19,213,42);
  const map=(a,s)=>{const pt=parameter?{x:a,y:s}:get(a,s);return [x(pt.x),y(pt.y)];};
  const current=parameter?{x:at.a,y:at.s,da:[1,0],ds:[0,1]}:get(at.a,at.s);
  let art=title(26,parameter?'出發標籤 × 行進參數':'映到空間後的兩組刻度')+
    line(38,y(0),341,y(0),'class="axis"')+line(x(0),42,x(0),213,'class="axis"')+
    text(319,229,parameter?'a':'x₁')+text(x(0)+6,53,parameter?'s':'x₂');
  for(const a of seq(-1.2,1.2,8)){
    art+=path(seq(0,1,25).map(s=>map(a,s)),stroke(blue,1.2));
  }
  for(const s of seq(0,1,6)){
    art+=path(seq(-1.2,1.2,24).map(a=>map(a,s)),s===0?stroke(teal,2.5):dashed(gray));
  }
  const O=[x(current.x),y(current.y)];
  const end=(a,s)=>[
    x(current.x+a*current.da[0]+s*current.ds[0]),y(current.y+a*current.da[1]+s*current.ds[1]),
  ];
  const d=.16;
  const A=end(d,0), S=end(0,d), B=end(d,d);
  art+=path([O,A,B,S,O],'style="fill:var(--shore);fill-opacity:.23" '+stroke(warm,1.6));
  if(Math.hypot(A[0]-O[0],A[1]-O[1])>1)art+=arrow(O,A,warm);
  if(Math.hypot(S[0]-O[0],S[1]-O[1])>1)art+=arrow(O,S,teal);
  art+=mark(...O);
  return svg(360,242,parameter?'參數網格與小矩形':'物理網格及局部平行四邊形',art);
};
{
  const f=plate('grid',renderSegments);
  f.watch(()=>{
    const kind=f.control('kind').value, view=f.control('view').value;
    const a=f.number('a'),s=f.number('s'),raw=f.number('bend');
    const bend=kind==='linear'?raw:raw/60;
    const get=(a,s)=>characteristic(kind,a,s,bend);
    const here=get(a,s), inv=inverseCharacteristic(kind,here.x,here.y,bend);
    const at={a,s};
    const art=[];
    if(view!=='physical')art.push(fixedGrid(get,at,true));
    if(view!=='parameter')art.push(fixedGrid(get,at,false));
    f.draw(...art);
    f.values({a:show(a),s:show(s),bend:kind==='linear'?show(bend)+'°':'c = '+show(bend)});
    const common=[m('\\det D X',here.jac),'，',m('\\text{面積比}',Math.abs(here.jac)),'。'];
    if(!inv)f.math(...common,'網格扁成一條線，無法從位置反查參數。這筆非零切向資料在特徵方向上也不相容。');
    else f.math(...common,m('x_1',here.x),'、',m('x_2',here.y),'。反查 ',m('a',inv.a),'、',m('s',inv.s),'，得到 ',m('u',here.z),'。');
  });
}
{
  const f=plate('error',renderSegments);
  f.watch(()=>{
    const a=f.number('a'),s=f.number('s'),c=f.number('c'),q0=f.number('q');
    const calc=t=>characteristic('nonlinear',a,t,c);
    const byDot=t=>{const p=calc(t);return p.p[0]*p.da[0]+p.p[1]*p.da[1];};
    const here=calc(s), product=byDot(s);
    f.draw(graph({heading:'同一個坡度，兩條路算出來',xDomain:[0,1],yDomain:[-.93,.93],xticks:axes([0,.5,1]),yticks:[-.8,0,.8],
      curves:[[t=>calc(t).za,teal],[byDot,warm,true]],marks:[[s,here.za,warm]],extras:()=>text(324,224,'s')}),
    graph({heading:'獨立的純量誤差方程',xDomain:[0,1],yDomain:[-.72,.72],xticks:axes([0,.5,1]),yticks:[-.6,0,.6],
      curves:[[t=>scalarError(q0,c,t),teal]],marks:[[s,scalarError(q0,c,s),warm]],extras:()=>text(324,224,'s')}));
    f.values({a:show(a),s:show(s),c:show(c),q:show(q0)});
    f.math(m('Z_a',here.za),'，',m('P\\cdot X_a',product),'，',m('r_1',here.za-product),'。右圖 ',
      ['r(s)=r(0)e^{-cs}'],'，',m('r(s)',scalarError(q0,c,s)),'。');
  });
}

function inflowDiagram(kind,a){
  const C=[178,131],R=82, P=(x,y)=>[C[0]+R*x,C[1]-R*y];
  const [x,y]=kind==='attract'?[a,0]:[.67,a];
  const state=inflow(kind,x,y);
  let art=title(26,'沿流線回到邊界')+dot(...C,R,'fill="none" '+stroke(teal,2));
  if(kind==='attract'){
    for(const theta of seq(0,2*Math.PI,9).slice(0,-1)){
      const dx=Math.cos(theta),dy=Math.sin(theta);
      art+=arrow(P(dx,dy),P(dx*.19,dy*.19),blue);
    }
    art+=mark(...C,ink);
  }else{
    if(kind==='split'){
      art+=dot(...C,R*.42,'fill="var(--chart)" '+stroke(teal,2))+line(...P(0,.42),...P(.9,.42),dashed(gray))+
        text(...P(-.82,.46),'B')+text(...P(.06,.53),'D');
    }
    for(const h of [-.82,-.63,-.38,-.18,.11,.32,.55,.77]){
      const outer=Math.sqrt(1-h*h);
      const inner=kind==='split'&&Math.abs(h)<.42?Math.sqrt(.42**2-h*h):null;
      const bands=inner===null?[[-outer,outer]]:[[-outer,-inner],[inner,outer]];
      for(const [lo,hi] of bands)art+=arrow(P(lo,h),P(hi,h),blue);
    }
  }
  if(state.point)art+=line(...P(...state.point),...P(x,y),stroke(warm,2.5))+mark(...P(...state.point),teal);
  art+=mark(...P(x,y));
  return svg(360,232,'流線與回溯到的邊界點',art);
}
{
  const f=plate('inflow',renderSegments);
  f.watch(()=>{
    const kind=f.control('kind').value,a=f.number('a');
    const state=inflow(kind,kind==='attract'?a:.67,kind==='attract'?0:a);
    const profile=(X,Y)=>{
      if(kind==='across')return line(X(-.55),Y(-.55),X(.55),Y(.55),stroke(teal,2.5));
      const pieces=kind==='attract'?[[-.55,0,-1],[0,.55,1]]:[[-.55,-.42,0],[-.42,.42,1],[.42,.55,0]];
      return pieces.map(([lo,hi,v])=>line(X(lo),Y(v),X(hi),Y(v),stroke(teal,2.5))).join('');
    };
    const noValue=state.source==='tangent'||state.value===null;
    f.draw(inflowDiagram(kind,a),graph({heading:'這條觀察路徑讀到的高度',
      xDomain:[-.6,.6],yDomain:[-1.3,1.3],xticks:axes([-.5,0,.5]),yticks:[-1,0,1],curves:[],
      marks:noValue?[]:[[a,state.value,warm]],extras:profile}));
    f.values({a:show(a)});
    if(state.source==='origin')f.math('兩側趨向不同高度，吸引點無法接成連續解。');
    else if(state.source==='tangent')f.math('正在經過切線；兩側的入流值分別為 ',['0,1'],'。');
    else f.math(m('u',state.value),'。沿橘線回到',state.source==='inner'?'內圓入流。':'外圓入流。');
  });
}

{
  const f=plate('fold',renderSegments);
  const slider=f.control('t'),play=f.el('play');
  let frame=0,last=0;
  const pause=()=>{cancelAnimationFrame(frame);frame=0;play.textContent='播放';};
  const seek=value=>{slider.value=String(value);slider.dispatchEvent(new Event('input'));};
  const advance=now=>{
    if(now-last>=29){
      seek(Math.min(1.55,Number(slider.value)+.00039*(now-last)));
      last=now;
      if(Number(slider.value)>=1.55){pause();return;}
    }
    frame=requestAnimationFrame(advance);
  };
  play.addEventListener('click',()=>{
    if(frame){pause();return;}
    if(Number(slider.value)>=1.55)seek(0);
    play.textContent='暫停';
    last=performance.now();
    frame=requestAnimationFrame(advance);
  });
  slider.addEventListener('pointerdown',pause);
  slider.addEventListener('keydown',pause);
  f.el('critical').addEventListener('click',()=>{pause();seek(1);});
  f.watch(()=>{
    const A=f.number('A'),tau=f.number('t'),a=f.number('a'),t=tau/A;
    const current=burgers(a,t,A);
    const state=(a,q)=>burgers(a,q/A,A);
    const X=lin(-2.5,2.5,33,337),Y=lin(0,1.58,211,47);
    let art=title(24,'各個出發點在時空裡走的路')+
      line(33,211,333,211,'class="axis"')+line(X(0),47,X(0),211,'class="axis"');
    for(const label of seq(-2.35,2.35,16)){
      art+=line(X(label),Y(0),X(state(label,1).x),Y(1),stroke(blue,1.15))+
        line(X(state(label,1).x),Y(1),X(state(label,1.55).x),Y(1.55),dashed(blue));
    }
    art+=line(33,Y(1),337,Y(1),dashed(gray))+text(43,Y(1)-5,'首次退化')+
      line(33,Y(tau),337,Y(tau),stroke(warm,1.4))+mark(X(current.x),Y(tau))+text(321,228,'x')+
      text(42,52,'τ = t/t*');
    f.draw(svg(360,235,'Burgers 退化前後的時空網格',art),graph({heading:'從 a 到 X(a,t) 的映射',
      xDomain:[-2.4,2.4],yDomain:[-2.6,2.6],xticks:axes([-2,0,2]),yticks:[-2,0,2],
      curves:[[x=>x,gray,true],[a=>state(a,tau).x,tau>1?warm:teal,tau>1]],marks:[[a,current.x,warm]]}));
    f.values({A:show(A),t:show(tau,4),a:show(a)});
    f.math(m('t',t),'、',m('t_*',1/A),'、',m('t/t_*',tau),'、',m('X_a',current.jac),'。',tau===1?
      '在 a=0 首次失去光滑反解。':tau>1?'有些區段已折返，同一位置可以出現多個出發標籤。':'映射仍嚴格遞增，起點能從位置光滑找回。');
  });
}
