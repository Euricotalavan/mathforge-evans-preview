import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,text,title,svg,graph,dashed,dot,path,plate} from '../figures.js';
import {projection,sphereSignal,sphereDisplacement,diskSignal,diskSample} from '../wave-spheres/model.js';

renderDocumentMath();
const lab=id=>plate(id,renderSegments);
const ticks=a=>a.map(v=>[v,show(v)]);
const eq=(name,x)=>[name+'='+texNumber(x,4)];
const l10=Math.log(10);
const dp=(points,color)=>path(points,stroke(color,2)+' stroke-dasharray="2 4"');
const dotFill=(x,y,c,size=4.5)=>dot(x,y,size,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.35"');
const circular=(x,y,r,a)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+a+'/>';
function sci(log,roundUp=false){
  if(log===-Infinity) return '0';
  if(!roundUp&&log>-6&&log<5) return texNumber(Math.exp(log),5);
  const n=Math.floor(log/l10), lead=Math.exp(log-n*l10);
  const a=roundUp?Math.ceil(lead*1000)/1000:Number(lead.toFixed(3));
  return a>=10?'1\\times10^{'+(n+1)+'}':a+'\\times10^{'+n+'}';
}
function logDifference(hi,lo){
  if(hi===-Infinity || hi===lo) return -Infinity;
  return hi+Math.log(-Math.expm1(lo-hi));
}
function measured(name,sample){
  if(!sample.positive) return [name+'=0'];
  const absError=logDifference(sample.logUpper,sample.logLower)-Math.log(2);
  return [name+'\\approx '+sci(sample.log)+'\\;(\\pm '+sci(absError,true)+')'];
}

{
  const f=lab('lift');
  const xDomain=[-1.7,1.7], xticks=ticks([-1.5,-.75,0,.75,1.5]);
  f.watch(()=>{
    const n=Number(f.control('n').value),t=f.number('t'),r=f.number('r');
    const U=q=>1+q*q+n*t*t,V=q=>q*U(q);
    const ymax=U(1.7)*1.1, aux=1.7*ymax;
    const pulse=q=>.5*(q+q**3);
    let drawWave;
    if(n===3) drawWave=(X,Y)=>path(seq(...xDomain,150).map(q=>[X(q),Y(pulse(q+t))]),dashed(warm))+
                                     dp(seq(...xDomain,150).map(q=>[X(q),Y(pulse(q-t))]),blue);
    f.draw(graph({heading:'球面平均 U',xDomain,yDomain:[0,ymax],xticks,yticks:[0,ymax/2,ymax*.92],
      curves:[[U,teal]],marks:[[r,U(r),warm]]}),
      graph({heading:'乘上有號半徑後的 V',xDomain,yDomain:[-aux,aux],xticks,yticks:[-.8*aux,0,.8*aux],
        curves:[[V,teal]],extras:drawWave,marks:[[r,V(r),warm]]}));
    f.values({t:show(t,3),r:show(r,3)});
    f.math(eq('U',U(r)),'，',eq('V',V(r)),'，',eq('V_{tt}-V_{rr}',2*(n-3)*r),'。',r===0?
       '原點用 ' : '此處用 V/r 恢復 U。',...(r===0?[eq('V_r(0,t)',U(0)),' 恢復中心值。']:[]));
  });
}

// The horizontal range shows both centers and the complete reverse front.
function section(d,R,radius,kind,width=360) {
  const height=220,cy=119,lo=Math.min(-R,d-radius),hi=Math.max(R,d+radius);
  const scale=Math.min((width-44)/(hi-lo+.36),73/Math.max(R,radius,.1));
  const X=x=>width/2+(x-(lo+hi)/2)*scale,Y=y=>cy-y*scale;
  const source=R*scale, front=radius*scale, cx=X(d), id=kind==='disk'?'clap-front-clip':'shell-front-clip';
  const heading=kind==='disk'?'二維｜反向圓盤':'三維｜反向球面的截面';
  let art=title(19,heading)+line(17,cy,width-17,cy,'class="axis"');
  if(kind==='disk'&&radius>0)art+=circular(cx,cy,front,'fill="var(--fill-blue)" '+dashed(blue));
  art+=circular(X(0),cy,source,'fill="var(--fill-warm)" '+stroke(warm,1.2));
  if(kind==='disk'&&radius>0) {
    art+='<defs><clipPath id="'+id+'">'+circular(cx,cy,front,'')+'</clipPath></defs>'+
      circular(X(0),cy,source,'fill="var(--fill-green-deep)" clip-path="url(#'+id+')"');
  } else if(radius>0){
    art+=circular(cx,cy,front,'fill="none" '+dashed(blue));
    if(Math.abs(d-radius)<R){
      const theta=Math.acos(Math.max(-1,Math.min(1,(R*R-d*d-radius*radius)/(2*d*radius))));
      art+=path(seq(theta,2*Math.PI-theta,48).map(a=>[X(d+radius*Math.cos(a)),Y(radius*Math.sin(a))]),stroke(teal,4));
    }
  }
  art+=dotFill(X(0),cy,warm,3.5)+dotFill(cx,cy,ink)+text(20,207,'橘色是初始支撐，白／深色點是觀察者。');
  return svg(width,height,heading,art);
}
{
  const f=lab('shell');
  f.watch(()=>{
    const R=f.number('r'),d=f.number('d'),t=f.number('t');
    const h=sphereSignal(d,R,1,t,640);
    const g=f.control('g').value==='bump'?sphereDisplacement(d,R,t):0;
    f.draw(section(d,R,t,'sphere',540));
    f.values({r:show(R),d:show(d),t:show(t,3)});
    const state=t<=d-R?'尚未讀到正值':t>=d+R?'反向球面已離開，總訊號精確為零':'球面穿過支撐';
    const total=g===0?h.log:Math.log(Math.abs(g+Math.exp(h.log)));
    f.math(state,'。接觸／離開時刻 ',[texNumber(d-R,3)],'／',[texNumber(d+R,3)],'。',eq('u_g',g),'，',
      measured('u_h',h),'。總值 ',[(g+Math.exp(h.log)<0?'-':'')+sci(total)],'。');
  });
}

{
  const f=lab('project');
  f.watch(()=>{
    const a=f.number('a'),q=f.number('q'),t=f.number('t'), isCross=f.control('view').value==='cross';
    const p=projection(t,q), C=172, y0=112, scale=72, rad=scale, px=C+q*scale, z=scale*p.z/t;
    const ellipse='<ellipse cx="'+C+'" cy="'+y0+'" rx="'+rad+'" ry="25" fill="var(--fill-blue)" '+stroke(blue,1.2)+'/>';
    let art=title(28,isCross?'通過球心的剖面':'斜看球面與投影圓盤')+
      (isCross?line(C-rad-28,y0,C+rad+32,y0,stroke(blue,1.4)):ellipse)+
      circular(C,y0,rad,'fill="none" '+stroke(ink,1.6))+line(px,y0-z,px,y0+z,dashed(warm));
    const ux=Math.sqrt((1-q)*(1+q)),uy=q;
    art+=line(px-16*ux,y0-z-16*uy,px+16*ux,y0-z+16*uy,stroke(warm,4))+
      line(px-13*ux,y0,px+13*ux,y0,stroke(blue,4))+
      dotFill(px,y0-z,warm)+dotFill(px,y0+z,warm)+dotFill(px,y0,blue)+
      text(25,211,'沿新增座標，兩個球面點投到同一點。');
    f.draw(svg(360,228,'上下半球的對應點與局部投影',art),
      graph({heading:'從中心往外累積的權重',xDomain:[0,1],yDomain:[-.07,1.1],xticks:ticks([0,.25,.5,.75,1]),
        yticks:[0,.5,1],curves:[[v=>1-Math.sqrt(1-v*v),teal]],marks:[[q,p.mass,warm]],
        extras:(X,Y,T,B)=>line(X(q),T,X(q),B,dashed(warm))}));
    f.values({a:show(a,3),q:show(q,3),t:show(t,3)});
    f.math('兩點高度 ',['z=\\pm '+texNumber(p.z,4)],'，斜率大小 ',eq('|D\\gamma|',p.slope),'。面積倍率 ',
      eq('J',p.jacobian),'，',eq('d\\bar S',a*p.jacobian),'（每個半球）。');
  });
  const drawing=f.el('drawing');
  function drag(event){
    const matrix=drawing.querySelector('svg')?.getScreenCTM();
    if(!matrix)return;
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    const q=f.control('q'), value=Math.min(.995,Math.max(0,(point.x-172)/72));
    q.value=String(Math.round(value*200)/200);
    q.dispatchEvent(new Event('input'));
  }
  drawing.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('svg')!==drawing.querySelector('svg'))return;
    drawing.setPointerCapture(event.pointerId);
    drag(event);
  });
  drawing.addEventListener('pointermove',event=>{if(drawing.hasPointerCapture(event.pointerId))drag(event);});
}

function player(f){
  const time=f.control('t'), play=f.el('play'),pause=f.el('pause'),reset=f.el('reset'), max=Number(time.max);
  let frame, clock, previous, last, active=false;
  function write(t){
    const step=Number(time.step);
    time.value=String(Math.min(max,Math.round(t/step)*step));
    time.dispatchEvent(new Event('input'));
  }
  function stop(){
    active=false;
    cancelAnimationFrame(frame);
    play.disabled=false;
    pause.disabled=true;
  }
  function step(now){
    if(previous!==undefined)clock+=Math.min(.1,(now-previous)/1000)*1.55;
    previous=now;
    if(last===undefined||now-last>=45||clock>=max){write(clock);last=now;}
    if(clock>=max)stop();
    else if(active)frame=requestAnimationFrame(step);
  }
  function start(){
    if(active)return;
    if(Number(time.value)>=max)write(0);
    clock=Number(time.value);last=previous=undefined;
    active=true;play.disabled=true;pause.disabled=false;
    frame=requestAnimationFrame(step);
  }
  stop();
  play.addEventListener('click',start);
  pause.addEventListener('click',stop);
  reset.addEventListener('click',()=>{stop();write(0);start();});
  time.addEventListener('pointerdown',stop);
  time.addEventListener('keydown',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();}).observe(play.closest('figure'));
}

{
  const f=lab('clap'), width=590,height=238,tMax=12;
  let cachedParams,curves;
  f.watch(()=>{
    const d=f.number('d'),R=f.number('r'),c=f.number('c'),t=f.number('t'), logScale=f.control('scale').value==='log';
    const params=[d,R,c].join('/'), enter=(d-R)/c, exits=(d+R)/c;
    if(params!==cachedParams){
      cachedParams=params;
      // Include extra samples in the short first-arrival band, even for fast waves.
      const critical=seq(enter,Math.min(tMax,exits),48).filter(q=>q<=tMax);
      const times=[...new Set([...seq(0,tMax,108),...critical])].sort((a,b)=>a-b);
      curves=[times.map(q=>[q,diskSample(d,R,c,q).log]),times.map(q=>[q,sphereSignal(d,R,c,q,160).log])];
    }
    const observed=[diskSignal(d,R,c,t),sphereSignal(d,R,c,t,640)];
    const green=teal,orange=warm;
    const upper=Math.max(.08,Math.exp(Math.max(...curves.flatMap(series=>series.map(p=>p[1]))))*1.15);
    const renderValue=v=>logScale?Math.max(-8,v/l10):Math.exp(v);
    const marks=observed.flatMap((z,i)=>logScale&&!z.positive?[]:[[t,renderValue(z.log),i?orange:green]]);
    f.draw(section(d,R,c*t,'disk'),section(d,R,c*t,'sphere'),
      graph({width,height,heading:logScale?'訊號時間曲線｜log₁₀':'訊號時間曲線｜線性',xDomain:[0,tMax],
        yDomain:logScale?[-8.35,Math.max(1,Math.log10(upper)+.2)]:[-upper*.04,upper],
        yticks:logScale?[-8,-6,-4,-2,0]:[0,upper*.4,upper*.85],xticks:ticks([0,2,4,6,8,10,12]),curves:[],marks,
        extras:(X,Y,top,bottom)=>{
          let art=line(X(t),top,X(t),bottom,dashed(gray))+line(X(enter),top,X(enter),bottom,dashed(blue));
          if(exits<=tMax)art+=line(X(exits),top,X(exits),bottom,dashed(warm));
          for(const [i,series] of curves.entries()){
            let points=[];
            const flush=()=>{
              if(points.length>1)art+=path(points,i?dashed(orange):stroke(green,2.7));
              points=[];
            };
            for(const [time,v] of series){
              if(logScale&&v===-Infinity)flush();
              else points.push([X(time),Y(renderValue(v))]);
            }
            flush();
          }
          return art;
        }}));
    f.values({d:show(d),r:show(R),c:show(c),t:show(t,3)});
    f.math(t<=enter?'兩個宇宙都還沒有正值。':t>=exits?'三維已安靜，二維仍有尾部。':'波前正穿過初始擾動。',' ',
      measured('u_{2\\mathrm D}',observed[0]),'（綠實線）；',measured('u_{3\\mathrm D}',observed[1]),'（橘虛線）。',
      '抵達 ',[texNumber(enter,3)] ,'，三維離開 ',[texNumber(exits,3)] ,'。');
  });
  player(f);
}
