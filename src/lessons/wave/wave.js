import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,path,dot,text,title,svg,dashed,arrow,plate,graph} from '../figures.js';
import {gaussian,gaussianHeat,profile,zeroProfile,plusProfile,dalembert,packets,dependenceEdit,stringForces,reflectingValue,outsideHeatBounds,compactHeatSample,compactWave} from './model.js';

renderDocumentMath();
const lab = id => plate(id, renderSegments);
const xs = (a,b,n=180) => seq(a,b,n);
const ticks = values => values.map(x=>[x,show(x)]);
const math = (label,val) => [label+'='+texNumber(val,4)];
const l10 = Math.log(10);
const scientific = (v) => {
  if (v === -Infinity) return '0';
  if(v>-.25 && v<5) return texNumber(Math.exp(v),4);
  const n = Math.floor(v/l10);
  const lead = Number(Math.exp(v-n*l10).toFixed(3));
  return lead>=10?'1\\times10^{'+(n+1)+'}':lead+'\\times10^{'+n+'}';
};
const logNumber = v => ['\\log_{10}u_H'+(v===-Infinity?'=-\\infty':'\\approx '+texNumber(v/l10,3))];
const shaft = (x,y,a,b,color) => arrow([x,y],[a,b],color);
const ball = (x,y,c) => dot(x,y,4.8,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.35"');
const rect = (x,y,w,h,color) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>';
const dp = (d,c,width=2) => path(d,stroke(c,width)+' stroke-dasharray="2 4"');
const plot = (opts) => graph({height:219,left:42,rightInset:16, ...opts});
const gaussianProfile = {value:gaussian};

let activePlayer;
function player(f,{speed=1}={}) {
  const time=f.control('t'), play=f.el('play'), reset=f.el('reset');
  const minimum=Number(time.min), max=Number(time.max), increment=Number(time.step);
  let frame=0, running=false, previous, position, lastDraw;
  const set = value => {
    time.value=String(Math.min(max,Math.max(minimum,Math.round(value/increment)*increment)));
    time.dispatchEvent(new Event('input'));
  };
  function stop() {
    if (!running) return;
    running=false;
    cancelAnimationFrame(frame);
    play.textContent='播放';
    if(activePlayer===stop) activePlayer=undefined;
  }
  function step(now) {
    if(previous!==undefined) position+=Math.min(.12,(now-previous)/1000)*speed;
    previous=now;
    if(lastDraw===undefined||now-lastDraw>=38||position>=max){
      lastDraw=now;
      set(position);
    }
    if(position>=max) stop();
    else frame=requestAnimationFrame(step);
  }
  function start() {
    activePlayer?.();
    activePlayer=stop;
    running=true;
    previous=undefined;
    lastDraw=undefined;
    if(Number(time.value)>=max) set(minimum);
    position=Number(time.value);
    play.textContent='暫停';
    frame=requestAnimationFrame(step);
  }
  play.addEventListener('click',()=>running?stop():start());
  reset.addEventListener('click',()=>{stop();set(minimum);start();});
  time.addEventListener('pointerdown',stop);
  time.addEventListener('keydown',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) stop();});
  observer.observe(play.closest('figure'));
  return {stop};
}

{
  const f=lab('compare');
  const range=[-5.7,5.7], xx=xs(...range);
  f.watch(()=>{
    const t=f.number('t'), width=Math.sqrt(1+4*t), heat=x=>gaussianHeat(x,t);
    const wave=x=>dalembert(x,t,gaussianProfile).value;
    const base={xDomain:range, yDomain:[-.075,1.13], xticks:ticks([-5,-2.5,0,2.5,5]), yticks:[0,.5,1], samples:xx};
    f.draw(
      plot({...base,heading:'熱｜小丘逐漸攤開',curves:[[gaussian,ink,true],[heat,teal]],
        extras:(x,y)=>line(x(-width),y(heat(width)),x(width),y(heat(width)),dashed(blue)),
        marks:[[-width,heat(width),blue],[width,heat(width),blue]]}),
      plot({...base,heading:'波｜兩份初形向外移',curves:[[gaussian,ink,true],[wave,teal]],
        extras:(x,y,top,bottom)=>line(x(-t),y(.27),x(-t),bottom,dashed(warm))+line(x(t),y(.27),x(t),bottom,dashed(blue)),
        marks:[[-t,wave(-t),warm],[t,wave(t),blue]]}));
    f.values({t:show(t,2)});
    f.math('熱擴散寬度 ',math('\\sqrt{1+4t}',width),'。左行中心 ',math('x_L',-t),'，右行中心 ',math('x_R',t),'。');
  });
  player(f,{speed:.86});
}

{
  const f=lab('string'), W=560,H=229,pixels=68;
  f.watch(()=>{
    const x=f.number('x'), tension=f.number('tension'), density=f.number('density');
    const {a,b,height,left,right,net,linearNet,curvature,acceleration,localAcceleration,speed}=stringForces(f.control('shape').value,x,tension,density);
    const px=v=>W/2+v*pixels, py=v=>126-v*pixels;
    const y0=py(height(x)), x0=px(x);
    const from=[px(a),py(height(a))], to=[px(b),py(height(b))];
    const forceArrow=(origin, force, color) => {
      const scale=11+12/tension;
      return shaft(...origin,origin[0]+force[0]*scale,origin[1]-force[1]*scale,color);
    };
    const netY=46*net[1];
    const curve=(l,r)=>xs(l,r).map(v=>[px(v),py(height(v))]);
    const art=title(55,'同一小段繩上的三支箭頭')+
      line(28,170,W-25,170,'class="axis"')+
      line(px(x),y0+8,px(x),170,dashed(gray))+
      path(curve(-3.15,3.15),stroke(ink,2.5))+path(curve(a,b),stroke(teal,5))+
      ball(...from,warm)+ball(...to,blue)+forceArrow(from,left,warm)+forceArrow(to,right,blue)+
      (Math.abs(netY)>.4?shaft(x0,y0,x0,y0-netY,teal):'')+
      text(Math.max(33,from[0]-33),from[1]-16,'左拉','text-anchor="end"')+
      text(Math.min(W-34,to[0]+33),to[1]-16,'右拉')+
      text(x0,202,'取樣 x = '+show(x),'text-anchor="middle"');
    f.draw(svg(W,H,'繩形、端點切向張力與垂直合力',art));
    f.values({x:show(x),tension:show(tension),density:show(density)});
    f.math('曲率近似 ',math('u_{xx}',curvature),'。垂直合力 ',math('F_y',net[1]),'，小斜率估計 ',
      math('F_y^{\\rm lin}',linearNet),'。取段加速度 ',math('a_y',acceleration),'，局部近似 ',
      math('c^2u_{xx}',localAcceleration),'；',math('c',speed),'。');
  });
}

const gShape=profile(1,0,1.15), hShape=gain=>profile(gain,.5,1.05);
{
  const f=lab('launch'), range=[-4.5,4.5], samples=xs(...range), xticks=ticks([-4,-2,0,2,4]);
  f.watch(()=>{
    const a=f.number('a'), t=f.number('t'), h=hShape(a);
    const g=gShape.value, initialVelocity=h.value;
    const kicked=x=>dalembert(x,t,g,h).value, quiet=x=>dalembert(x,t,g).value;
    const example=dalembert(.5,t,g,h);
    f.draw(plot({heading:'相同初位移的兩根繩',xDomain:range,yDomain:[-1.15,1.48],xticks,yticks:[-1,0,1],samples,
      curves:[[kicked,teal],[quiet,ink,true]],marks:[[.5,example.value,teal]]}),
      plot({heading:'放手瞬間的速度',xDomain:range,yDomain:[-1.63,1.63],xticks,yticks:[-1.5,0,1.5],samples,
        curves:[[()=>0,ink,true],[initialVelocity,warm]],marks:[[.5,initialVelocity(.5),warm]]}));
    f.values({a:show(a),t:show(t)});
    f.math('在 ',['x=0.5'],'，初速 ',math('h(0.5)',a),'，經過這段時間後，兩根繩子的位移差是 ',[texNumber(example.kick,4)],'。');
  });
  player(f,{speed:.64});
}

function xTime(xNow,tNow) {
  const w=550,h=225,L=43,R=w-20,T=38,B=h-32;
  const x=lin(-6.9,6.9,L,R), t=lin(0,2.52,B,T);
  const left=xNow-tNow, right=xNow+tNow;
  let art=title(L,'回到 t = 0 的兩條路')+line(L,B,R,B,'class="axis"')+line(L,B,L,T,'class="axis"');
  for(const a of [-6,-4,-2,0,2,4,6]) art+=text(x(a),B+19,show(a),'text-anchor="middle"');
  for(const b of [1,2]) art+=line(L,t(b),R,t(b),'class="grid"')+text(L-8,t(b)+4,show(b),'text-anchor="end"');
  for(let start=-5;start<=5;start++) for(const sign of [-1,1]){
    const dest=Math.min(2.52,sign===1?6.9-start:6.9+start);
    art+=line(x(start),B,x(start+sign*dest),t(dest),'class="grid"');
  }
  art+='<polygon points="'+x(left)+','+B+' '+x(right)+','+B+' '+x(xNow)+','+t(tNow)+'" fill="var(--fill-green-deep)" opacity=".62"/>';
  art+=line(x(left),B,x(xNow),t(tNow),stroke(warm,2))+
    line(x(right),B,x(xNow),t(tNow),stroke(blue,2)+' stroke-dasharray="5 3"')+
    ball(x(left),B,warm)+ball(x(right),B,blue)+ball(x(xNow),t(tNow),ink)+
    text(x(xNow)+10,t(tNow)+2,'現在')+text(L-12,35,'t')+text(R+7,B+5,'x');
  return svg(w,h,'拖動觀察點。橘實線回到左端，藍虛線回到右端',art);
}
{
  const f=lab('past'), range=[-6.9,6.9], samples=xs(...range,290), xticks=ticks([-6,-3,0,3,6]);
  const g=gShape, h=hShape(.65);
  f.watch(()=>{
    const x=f.number('x'), t=f.number('t'), gain=f.number('gain'), kind=f.control('edit').value;
    const displacement=f.control('displacement').checked, velocity=f.control('velocity').checked;
    const edit=dependenceEdit(kind,gain,x,t);
    const baseG=displacement?g.value:zeroProfile.value, baseH=velocity?h.value:zeroProfile.value;
    const newG=displacement?plusProfile(g,edit.g).value:zeroProfile.value;
    const newH=velocity?plusProfile(h,edit.h):zeroProfile;
    const state=dalembert(x,t,newG,newH);
    const change=dalembert(x,t,displacement?edit.g.value:zeroProfile.value,velocity?edit.h:zeroProfile);
    const {left,right}=state;
    const overlays=(X,Y,top,bottom)=>line(X(left),top,X(left),bottom,dashed(warm))+line(X(right),top,X(right),bottom,dashed(blue));
    const gDomain=[-1.15,2.18], hDomain=[-1.15,1.83];
    const fill=(X,Y,top,bottom)=>path([[X(left),Y(0)],...xs(left,right,120).map(q=>[X(q),Y(newH.value(q))]),[X(right),Y(0)]],
      'style="fill:var(--fill-green-deep);stroke:none"')+overlays(X,Y,top,bottom);
    f.draw(xTime(x,t),
      plot({heading:'初位移｜只讀兩端',xDomain:range, yDomain:gDomain, xticks, yticks:[-1,0,1,2],samples,
        curves:[[baseG,warm,true],[newG,teal]],marks:[[left,state.gLeft,warm],[right,state.gRight,blue]],extras:overlays}),
      plot({heading:'初速度｜讀整段帶號面積',xDomain:range,yDomain:hDomain, xticks, yticks:[-1,0,1],samples,
        curves:[[baseH,warm,true],[newH.value,teal]],extras:fill}));
    f.values({x:show(x),t:show(t),gain:show(gain)});
    f.math('左端 ',math('x-t',left),'、右端 ',math('x+t',right),'。兩端位移依序為 ',
      [texNumber(state.gLeft,4)],'、',[texNumber(state.gRight,4)],'，位移貢獻 ',[texNumber(state.displacement,4)],
      '。速度積分是 ',[texNumber(state.integral,4)],'，速度貢獻 ',[texNumber(state.kick,4)],
      '。合計 ',math('u(x,t)',state.value),'；',math('\\Delta u_{\\rm edit}',change.value),'。');
  });
  const graphRoot=f.el('drawing');
  function aim(event){
    const diagram=graphRoot.querySelector('svg');
    const matrix=diagram?.getScreenCTM();
    if(!matrix) return;
    const pos=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    const set=(key,value)=>{
      const input=f.control(key), step=Number(input.step);
      input.value=String(Math.min(Number(input.max),Math.max(Number(input.min),Math.round(value/step)*step)));
    };
    set('x',lin(43,530,-6.9,6.9)(pos.x));
    set('t',lin(193,38,0,2.52)(pos.y));
    f.control('t').dispatchEvent(new Event('input'));
  }
  graphRoot.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('svg')!==graphRoot.querySelector('svg')) return;
    graphRoot.setPointerCapture(event.pointerId);
    aim(event);
  });
  graphRoot.addEventListener('pointermove',event=>{if(graphRoot.hasPointerCapture(event.pointerId)) aim(event);});
}

{
  const f=lab('packets'), range=[-6.6,6.6], xticks=ticks([-6,-3,0,3,6]), samples=xs(...range,342);
  f.watch(()=>{
    const a=f.number('a'), b=f.number('b'), lx=f.number('lx'), rx=f.number('rx'), lw=f.number('lw'), rw=f.number('rw'), t=f.number('t');
    const left=profile(a,lx,lw), right=profile(b,rx,rw);
    const at=x=>packets(x,t,left,right);
    const velocity=x=>at(x).velocity;
    const exactCancel=a===-b&&lw===rw&&Math.abs((lx-t)-(rx+t))<1e-12&&a!==0;
    const vPeak=Math.max(.7,...samples.map(x=>Math.abs(velocity(x))));
    const shape=plot({heading:'位移｜左行、右行與疊加',xDomain:range,yDomain:[-2.52,2.52],xticks,yticks:[-2,0,2],samples,
      curves:[[x=>at(x).value,teal],[x=>at(x).left,warm,true]],
      extras:undefined,marks:[[lx-t,at(lx-t).left,warm],[rx+t,at(rx+t).right,blue]]});
    const rightLine=dp(samples.map(x=>[lin(...range,42,344)(x),lin(-2.52,2.52,189,45)(at(x).right)]),blue,2);
    f.draw(shape.replace('</svg>',rightLine+'</svg>'),
      plot({heading:'同一時刻的繩速',xDomain:range,yDomain:[-1.1*vPeak,1.1*vPeak],xticks,yticks:[-.8*vPeak,0,.8*vPeak],samples,
        curves:[[velocity,teal]]}));
    f.values({a:show(a),b:show(b),lx:show(lx),rx:show(rx),lw:show(lw),rw:show(rw),t:show(t)});
    f.math('左包中心 ',math('x_L',lx-t),'，右包中心 ',math('x_R',rx+t),'。',exactCancel?
      '此刻兩份位移處處相消，速度曲線仍不為零；向後拖一點就會重新看見兩個波包。':'調整振幅的正負，比較重合時的位移與速度。');
  });
  const playback=player(f,{speed:.68});
  f.el('preset').addEventListener('click',()=>{
    playback.stop();
    for (const [key,value] of Object.entries({a:1,b:-1,lw:.85,rw:.85,lx:1.6,rx:-1.6,t:1.6})) f.control(key).value=String(value);
    f.control('t').dispatchEvent(new Event('input'));
  });
}

{
  const f=lab('front'),range=[-10.55,10.55], xticks=ticks([-10,-5,0,5,10]),samples=xs(...range,172);
  let cachedT, cachedX, estimate, samplesHeat;
  f.watch(()=>{
    const x=f.number('x'), t=f.number('t'), c=f.number('c'), p=f.number('p');
    const edge=1+c*t, wait=(x-1)/c, wave=compactWave(x,t,c), test=-p*l10;
    if(cachedT!==t) samplesHeat=new Map(samples.map(q=>[q,compactHeatSample(q,t)]));
    if(cachedT!==t||cachedX!==x) estimate=outsideHeatBounds(x,t);
    cachedT=t;
    cachedX=x;
    const {logValue,logLower,logUpper,error}=estimate;
    const heatStatus=t===0?'熱值精確為零':logLower>=test?'熱值達到偵測門檻':logUpper<test?'熱值嚴格為正，但低於門檻':'熱值接近門檻，落在積分誤差範圍內';
    const waveStatus=x>=edge?'波外緣尚未越過觀察者，波值精確為零':wave===0?'外緣已過，當下位移精確為零':
      Math.log(wave)>=test?'波值達到偵測門檻':'波值為正，但低於門檻';
    const base={xDomain:range,yDomain:[-.06,1.1],xticks,yticks:[0,.5,1],samples};
    const overlay=(waveFront)=>(X,Y,top,bottom)=>
      rect(X(-1),top,X(1)-X(-1),bottom-top,'var(--fill-open)')+
      (waveFront?line(X(-edge),top,X(-edge),bottom,dashed(warm))+line(X(edge),top,X(edge),bottom,dashed(warm)):'')+
      line(X(x),top,X(x),bottom,stroke(blue,1.6));
    f.draw(plot({...base,heading:'熱｜支撐在正時間延伸',curves:[[q=>samplesHeat.get(q),teal]],extras:overlay(false),
      marks:[[x,Math.exp(logValue),blue]]}),
      plot({...base,heading:'波｜外緣向左右前進',curves:[[q=>compactWave(q,t,c),teal]],extras:overlay(true),marks:[[x,wave,blue]]}));
    f.values({x:show(x),t:show(t,3),c:show(c),p:show(p)});
    f.math('外緣到達時刻 ',math('t_*',wait),'。',waveStatus,'，',['u_W='+scientific(wave===0?-Infinity:Math.log(wave))],'。',heatStatus,'，',
      ['u_H'+(t===0?'=':'\\approx ')+scientific(logValue)] ,'，',logNumber(logValue),'。',
      ...(t===0?[]:['探針相對誤差不超過 ',[String(Math.ceil(error*10000)/100)+'\\%'],'。']));
  });
  player(f,{speed:.55});
}
{
  const f=lab('mirror'), g=profile(1,2.2,.73), gOdd=x=>x<0?-g.value(-x):g.value(x);
  f.watch(()=>{
    const t=f.number('t'), odd=f.control('view').value==='odd';
    const range=odd?[-7,7]:[0,7], xticks=ticks(odd?[-6,-3,0,3,6]:[0,2,4,6]);
    const value=x=>odd?dalembert(x,t,gOdd).value:reflectingValue(x,t,g.value);
    f.draw(plot({heading:odd?'隱藏在牆後的奇延拓':'固定端上的反射',width:550,height:238,
      xDomain:range,yDomain:[-.65,.7],xticks,yticks:[-.5,0,.5],samples:xs(...range,350),
      curves:[[x=>.5*gOdd(x+t),warm,true],[x=>.5*gOdd(x-t),blue,true],[value,teal]],marks:[[0,value(0),teal]],
      extras:(X,Y,top,bottom)=>line(X(0),top,X(0),bottom,stroke(ink,2.2))}));
    f.values({t:show(t)});
    f.math('固定端 ',math('u(0,t)',value(0)),'。綠線是總位移，橘虛線向左，藍虛線向右。');
  });
  player(f,{speed:.7});
}
