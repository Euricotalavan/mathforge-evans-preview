import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, lin, seq, show, stroke, line, dot, text, title, svg, dashed, plate, graph} from '../figures.js';
import {kernel, initialProfile} from '../heat/model.js';
import {mode, cutoff, gaps, derivativeScale, innerRadius, innerDepth, bottomFade} from './model.js';

renderDocumentMath();
const lab = id => plate(id, renderSegments);
const fmt = (v, d = 4) => texNumber(v, d).replace(/e([+-]?\d+)$/, (_, e) => String.raw`\times10^{${Number(e)}}`);
const tick = a => a.map(v => [v, small(v)]);
const small = v => Math.abs(v) < .01 && v !== 0 ? v.toExponential(1) : show(v, 2);
const num = (v, d = 3) => Math.abs(v) < .001 && v !== 0 ? v.toExponential(1) : show(v,d);
const marker = (x, y, color, size = 4.5) => dot(x, y, size, `fill="${color}" stroke="var(--paper)" stroke-width="1.7"`);
const rect = (x,y,w,h,attrs) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;

{
  const f = lab('rough');
  const boxWidth=.8, range=[-Math.PI,Math.PI], xt = [[-Math.PI,'−π'],[-Math.PI/2,'−π/2'],[0,'0'],[Math.PI/2,'π/2'],[Math.PI,'π']];
  const samples=seq(...range,420);
  const rawBox=x=>initialProfile('box',x,boxWidth,0);
  f.watch(() => {
    const kind=f.control('kind').value, t=10**f.number('t'), k=f.number('k'), wave=kind==='wave';
    f.control('k').disabled=!wave;
    function at(x,key){
      if(wave) return mode(x,t,1)[key]+.55*mode(x,t,k)[key];
      if(key==='value') return initialProfile('box',x,boxWidth,t);
      const left=kernel(1,x+boxWidth,t), right=kernel(1,x-boxWidth,t);
      if(key==='dx') return left-right;
      return (-(x+boxWidth)*left+(x-boxWidth)*right)/(2*t);
    }
    const init=wave?x=>Math.cos(x)+.55*Math.cos(k*x):rawBox;
    const derivative = (key,heading,color) => {
      const fn=x=>at(x,key);
      const peak=Math.max(.001,...samples.map(x=>Math.abs(fn(x))))*1.12;
      return graph({heading, height:213,xDomain:range,yDomain:[-peak,peak],xticks:xt,
        yticks:[-.8*peak,0,.8*peak], formatY:small,left:53,curves:[[fn,color]],samples});
    };
    f.draw(
      graph({heading:'初值與正時間的解',height:213,xDomain:range,yDomain:wave?[-1.68,1.68]:[-.08,1.14],
        xticks:xt, yticks:wave?[-1,0,1]:[0,.5,1],curves:[[init,blue,true],[x=>at(x,'value'),teal]],samples}),
      derivative('dx','一階空間導數',warm),derivative('dxx','二階空間導數',teal));
    f.values({t:num(t),k});
    if(wave) {
      const answer = .55*Math.exp(-k*k*t);
      f.math('低頻振幅 ', [fmt(Math.exp(-t),6)], '；高頻振幅 ', [String.raw`0.55e^{-k^2t}\approx ${fmt(answer,6)}`], '。');
    } else {
      f.math('此刻中心值約 ', [fmt(at(0,'value'),6)], '。原始脈衝有跳躍，正時間的導數由兩個平移熱核算出。');
    }
  });
}

function cutoffMap({center,width,time,probe,figWidth=360}) {
  const left=52, right=figWidth-29, top=43, bottom=208;
  const x=lin(-1.68,1.68,left,right), y=lin(-1.06,.07,bottom,top);
  const outline=(a,b,upper,lower,style)=>rect(x(a),y(upper),x(b)-x(a),y(lower)-y(upper),style);
  const support=(a,b,low,high)=>{
    const total=outline(a,b,high,low,'fill="var(--fill-warm)" opacity=".45"');
    return time<=low?total:total+outline(a,b,Math.min(high,time),low,'fill="var(--fill-warm)" stroke="var(--shore)" stroke-width=".7"');
  };
  const edge=innerRadius+width;
  let art=title(left,probe===undefined?'截斷區域與源項帶':'觀察點和源項支撐') +
    outline(center-1,center+1,0,-1,'fill="var(--chart)" stroke="var(--track)" stroke-width="1.4"')+
    outline(center-innerRadius,center+innerRadius,0,-innerDepth,'fill="var(--fill-green)"');
  art+=support(center-edge,center+edge,-bottomFade,-innerDepth)+
    support(center-edge,center-innerRadius,-innerDepth,0)+support(center+innerRadius,center+edge,-innerDepth,0);
  art+=outline(center-.5,center+.5,0,-.25,'fill="var(--fill-green-deep)" stroke="var(--boat)" stroke-width="1.2"')+
    line(left,y(time),right,y(time),dashed(gray))+
    [-1,0,1].map(v=>text(x(v),228,show(v),'text-anchor="middle"')).join('')+
    [-1,-.5,0].map(v=>text(left-7,y(v)+4,show(v),'text-anchor="end"')).join('')+
    text(right+5,225,'y')+text(left-9,36,'s');
  if(probe===undefined) {
    const source=center+innerRadius+width/2;
    art+=marker(x(source),y(time),warm);
  } else {
    const side=probe>=center?center+innerRadius:center-innerRadius;
    art+=line(x(probe),y(time),x(side),y(time),dashed(ink))+
      line(x(probe),y(time),x(probe),y(-innerDepth),dashed(ink))+
      marker(x(probe),y(time),ink,5.05)+text(x(probe)+9,y(time)-7,'(x,t)');
  }
  return svg(figWidth,242,probe===undefined?'柱體截斷和過渡支撐':'核奇異位置和分離的截斷過渡支撐',art);
}

{
  const f=lab('cutoff');
  f.watch(()=>{
    const center=f.number('c'),width=f.number('w'),s=f.number('s');
    const sample=center+innerRadius+width/2, data=cutoff(sample,s,center,width);
    const fn=x=>cutoff(x,s,center,width);
    f.draw(cutoffMap({center,width,time:s}),
      graph({heading:'同一片上的原值與截斷',height:242,xDomain:[-1.62,1.62],yDomain:[0,5.85],
        xticks:tick([-1.5,-.75,0,.75,1.5]),yticks:[0,1,3,5],samples:seq(-1.62,1.62,320),
        curves:[[x=>fn(x).u,blue,true],[x=>fn(x).zeta,warm],[x=>fn(x).product,teal]],
        marks:[[sample,data.product,warm]],
        extras:(x,_y,top,bottom)=>line(x(sample),top,x(sample),bottom,dashed(warm))}));
    f.values({c:show(center,3),w:show(width,3),s:show(s)});
    f.math('橘點 ', [String.raw`\zeta\approx ${fmt(data.zeta)}`], '，',
      [String.raw`\zeta u\approx ${fmt(data.product)}`], '，由乘積法則算出的 ',
      [String.raw`\tilde f\approx ${fmt(data.source)}`], '。');
  });
}

{
  const f=lab('separation');
  f.watch(()=>{
    const x=f.number('x'), t=f.number('t'), width=f.number('w'), separation=gaps(x,t,0);
    f.draw(cutoffMap({center:0,width,time:t,probe:x,figWidth:525}));
    f.values({x:show(x,3),t:show(t),w:show(width,3)});
    f.math('向側面至少隔 ', [fmt(separation.space)], ' 個空間單位；向底部至少隔 ',
      [fmt(separation.time)], ' 個時間單位。每一塊橘帶至少有一種間隔。');
  });
}

function scaleCylinder(r, name) {
  const x=lin(-1.25,1.25,51,323), y=lin(-1.13,.12,192,40);
  const box=(radius,height,attrs)=>rect(x(-radius),y(0),x(radius)-x(-radius),y(-height)-y(0),attrs);
  const bands=box(1,1,'fill="var(--fill-warm)" stroke="var(--shore)" stroke-width="1.35"')+
    box(.75,.75**2,'fill="var(--fill-green)" stroke="var(--track)" stroke-dasharray="4 3"')+
    box(.5,.5**2,'fill="var(--fill-green-deep)" stroke="var(--boat)" stroke-width="1.6"');
  const art=title(51,name)+bands+
    line(51,y(-1),323,y(-1),'class="grid"')+
    line(51,y(-.25),323,y(-.25),'class="grid"')+
    text(46,y(0)+4,'0','text-anchor="end"')+
    text(46,y(-.25)+4,num(-(r*r)/4),'text-anchor="end"')+
    text(46,y(-1)+4,num(-r*r),'text-anchor="end"')+
    [-1,-.5,0,.5,1].map(v=>text(x(v),211,num(v*r),'text-anchor="middle"')).join('')+
    text(332,211,'x')+text(45,36,'t')+marker(x(0),y(0),teal);
  return svg(360,228,name,art);
}

{
  const f=lab('scale');
  f.watch(()=>{
    const r=10**f.number('r'), n=Number(f.control('n').value), k=f.number('k'), ell=f.number('l');
    const scales=derivativeScale(r,n,k,ell);
    const mode=f.control('mode').value;
    f.el('advanced').hidden=mode!=='advanced';
    const raw=scaleCylinder(r,'原尺度：空間半徑 r、時間深度 r²');
    f.draw(...(mode==='geometry'?[raw]:[raw,scaleCylinder(1,'單位柱體')]));
    f.values({r:num(r,4),k,l:ell});
    if(mode==='geometry'){
      f.math('半徑 ',[fmt(r)],'，時間深度 ',[fmt(r*r)],'。先只比較空間和時間的尺度。');
      return;
    }
    if(mode==='derivatives'){
      f.math('取 caloric 函數 u=x₁+x₁²+2t。在縮放座標的原點，三個導數依次是 ',
        [fmt(r)],[',\\quad '+fmt(2*r*r)],[',\\quad '+fmt(2*r*r)],'。一階空間導數乘 r，二階空間和一階時間導數皆乘 r²。');
      return;
    }
    f.values({r:num(r,4),k,l:ell});
    f.math('外柱全寬 ', [fmt(2*r)], '、深度 ', [fmt(r*r)], '。尺度因子相乘 ',
      [String.raw`r^{-${k}}\cdot r^{-${2*ell}}\cdot r^{-${n+2}}`], '，即 ',
      [String.raw`10^{${fmt(scales.total,3)}}`],
      '。前三項分別由空間微分、時間微分與積分體積而來。');
  });
}

