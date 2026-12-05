import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, seq, show, stroke, line, path, dashed, plate, graph} from '../figures.js';
import {modeLogAmplitude, spectrum, chordPoint, inverseModel, trueModes} from './model.js';

renderDocumentMath();
const lab = id => plate(id, renderSegments);
const pi = Math.PI;
const ln10 = Math.log(10);
const xRange = [0, pi];
const xTicks = [[0,'0'],[pi/2,'π/2'],[pi,'π']];
const xSamples = seq(...xRange, 384);
const timeTicks = values => values.map(t => [t, show(t)]);
const tex = (label, value) => [label + '=' + value];
const sci = log => {
  if (log === -Infinity) return '0';
  if (log > -6 && log < 8) return texNumber(Math.exp(log), 5);
  const exponent = Math.floor(log / ln10);
  let mantissa = Number(Math.exp(log - exponent * ln10).toFixed(3));
  if (mantissa >= 10) return '1\\times10^{' + (exponent + 1) + '}';
  return mantissa + '\\times10^{' + exponent + '}';
};
const tick = x => x !== 0 && Math.abs(x) < .001 ? x.toExponential(1) : show(x, 3);
const normalized = (level, base) => level === -Infinity ? 0 : Math.exp(level - base);
const wave = (k, x) => x === 0 || x === pi ? 0 : Math.sin(k * x);
const slice = options => graph({height: 209, xDomain: xRange, xticks: xTicks, samples: xSamples, ...options});
const chart = options => graph({height: 209, left: 51, formatY: tick, ...options});
const timeMark = (t, color = gray) => (x, _y, top, bottom) => line(x(t), top, x(t), bottom, dashed(color));

{
  const f = lab('histories');
  f.watch(() => {
    const a = f.number('a'), k = f.number('k'), t = f.number('t'), p = f.number('p');
    const s = f.control('view').value === 'initial' ? 0 : t;
    const logMax = modeLogAmplitude(a,k,t), logNorm = logMax + .5*Math.log(pi/2);
    const current = Math.exp(modeLogAmplitude(a,k,s));
    const u = x => Math.exp(-s)*wave(1,x);
    const wRatio = x => a === 0 ? 0 : -wave(k,x);
    f.draw(
      slice({heading: s === 0 ? '兩個初始函數' : '此刻量到的兩根棒', yDomain: [-1.7,2.6], yticks: [-1,0,1,2],
        curves: [[x => u(x)-current*wRatio(x),teal], [u,ink,true]]}),
      slice({heading:a===0?'差值恆為零':'差值 ÷ 當前最大差異', yDomain: [-1.13,1.13], yticks: [-1,0,1], curves: [[wRatio,warm]]}));
    f.values({a:show(a),k,t:show(t,3),p:'10⁻'+String(p).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])});
    const status = a === 0 ? '兩個函數完全相同。'
      : logMax >= -p*ln10 ? '此精度可分辨兩個解。' : '低於此儀器解析度，數學上的差值仍為正。';
    f.math(tex('\\|w\\|_\\infty',sci(logMax)), '，', tex('\\|w\\|_2',sci(logNorm)), '。', status);
  });
}

{
  const f = lab('energy');
  f.watch(() => {
    const a = f.number('a'), k = f.number('k'), t = f.number('t'), key = f.control('view').value;
    const {logE, logSpeed, logSecond, logGradient, logLaplacian} = spectrum([{a,k}],t);
    const s = x => a === 0 ? 0 : wave(k,x);
    const c = x => a === 0 ? 0 : Math.cos(k*x);
    const square = x => s(x)**2;
    const grad = x => c(x)**2;
    const specs = {
      w:{heading:'有正有負的差值', fn:s, integral:a === 0 || k%2 === 0 ? '0' : sci(modeLogAmplitude(a,k,t)+Math.log(2/k)), label:'\\int_0^\\pi w\\,dx'},
      square:{heading:'差值平方與面積', fn:square, integral:sci(logE), label:'\\int_0^\\pi w^2\\,dx'},
      gradient:{heading:'梯度與梯度平方', fn:grad, integral:sci(logGradient), label:'\\int_0^\\pi |w_x|^2\\,dx'},
      laplace:{heading:'二階導數平方與面積', fn:square, integral:sci(logLaplacian), label:'\\int_0^\\pi (w_{xx})^2\\,dx'},
    };
    const panel = specs[key], signed = key === 'w' || key === 'gradient';
    const curve = q => a === 0 ? 0 : Math.exp(-2*k*k*q);
    const yNow = curve(t);
    const slope = -2*k*k*yNow;
    const end = Math.max(.065,Math.min(1,t+.06),1.6/(k*k));
    f.draw(
      slice({heading:panel.heading, yDomain:[signed?-1.12:-.075,1.13], yticks:signed?[-1,0,1]:[0,.5,1],
        curves:[[panel.fn,teal],...(key==='gradient'?[[c,ink,true]]:[])],
        extras:(x,y)=>path([[x(0),y(0)],...xSamples.map(q=>[x(q),y(panel.fn(q))]),[x(pi),y(0)]],
          'style="fill:var(--fill-green-deep);stroke:none"')}),
      chart({heading:'能量比與當前切線', xDomain:[0,end], yDomain:[-.05,1.15], xticks:timeTicks([0,end/2,end]),
        yticks:[0,.5,1], curves:[[curve,teal]], samples:seq(0,end,260), marks:[[t,yNow,warm]],
        extras:(x,y,top,bottom)=>{
          const l = slope === 0 ? Math.max(0,t-end/4) : Math.max(0,t-end/4,t+(1.13-yNow)/slope);
          const r = slope === 0 ? Math.min(end,t+end/4) : Math.min(end,t+end/4,t+(-.035-yNow)/slope);
          const tangent = q => y(yNow+slope*(q-t));
          return timeMark(t)(x,y,top,bottom)+line(x(l),tangent(l),x(r),tangent(r),stroke(warm,2));
        }}));
    f.values({a:show(a),k,t:show(t,3)});
    f.math(tex(panel.label,panel.integral),'。',tex('e(t)',sci(logE)),'，',
      tex("e'(t)", a===0?'0':'-'+sci(logSpeed)),'，',tex("e''(t)",sci(logSecond)),'。',
      a===0?'初始能量為零，右圖以零線呈現。':'');
  });
}

{
  const f = lab('decrease');
  const A = t => Math.exp(-t);
  const B = t => Math.max(1-t,0)**4;
  f.watch(() => {
    const t=f.number('t');
    f.draw(chart({heading:'兩條都單調下降、也都凸', width:576, height:235,
      xDomain:[0,2], yDomain:[-.05,1.09], xticks:timeTicks([0,.5,1,1.5,2]), yticks:[0,.5,1],
      curves:[[A,teal],[B,warm,true]], marks:[[t,A(t),teal],[t,B(t),warm]], extras:timeMark(t)}));
    f.values({t:show(t)});
    f.math(tex('A(t)',texNumber(A(t),4)),'，',tex('B(t)',texNumber(B(t),4)),'。', t>=1?'橘線已到零，綠線仍為正。':'');
  });
}

{
  const f = lab('spectrum');
  f.watch(() => {
    const t=f.number('t'), a=f.number('a'), b=f.number('b'), k=f.number('k');
    const single=f.control('kind').value==='one';
    f.control('b').disabled=single;
    f.control('k').disabled=single;
    const modes=[{a,k:1},{a:single?0:b,k}];
    const here=spectrum(modes,t), start=spectrum(modes,0).logE, end=spectrum(modes,1.3).logE;
    const zero=here.parts.length===0;
    const E=s => Math.exp(spectrum(modes,s).logE), logE=s => spectrum(modes,s).logE;
    const max=zero?1:Math.exp(start)*1.1;
    const upper=zero?1:Math.max(0,start)+.45;
    const lower=zero?-1:Math.min((upper-1),end-.4);
    const ticks=timeTicks([0,.65,1.3]);
    f.draw(chart({heading:'普通尺度 e(t)', xDomain:[0,1.3], yDomain:[-.035*max,max], xticks:ticks,
      yticks:[0,.45*max,.9*max], curves:[[E,teal]], marks:[[t,E(t),warm]], extras:timeMark(t)}),
      chart({heading:zero?'能量為零，無對數曲線':'對數尺度 log e(t)', xDomain:[0,1.3], yDomain:[lower,upper],xticks:ticks,
        yticks:[lower+(upper-lower)*.12,(lower+upper)/2,upper-(upper-lower)*.07],
        curves:zero?[]:[[logE,teal]], marks:zero?[]:[[t,here.logE,warm]], extras:timeMark(t)}));
    const [low,high]=[1,k].map(j=>normalized(here.parts.find(m=>m.k===j)?.log??-Infinity,here.logE));
    f.el('lowbar').style.flexBasis=100*low+'%';
    f.el('highbar').style.flexBasis=100*high+'%';
    f.values({a:show(a),b:show(single?0:b),k,t:show(t,3)});
    f.el('share').textContent=zero?'目前沒有非零模式。':'低頻 '+show(100*low,1)+'%　高頻 '+show(100*high,1)+'%';
    const modeReads=here.parts.map(mode=>tex('b_{'+mode.k+'}',sci(mode.log)));
    f.math(...modeReads.flatMap(part=>[part,'。']), tex("ee''",sci(here.logE+here.logSecond)),'，',
      tex("(e')^2",sci(2*here.logSpeed)),'，',tex("ee''-(e')^2",sci(here.logGap)),
      zero?'。零能量無法取對數。':'。',
      ...(zero?[]:[tex("-e'/e",texNumber(here.rate,4)), '，',tex("F''",sci(here.logCurvature)),
        here.logGap===-Infinity?'，此時取等號。':'，差距嚴格為正。']));
  });
}

{
  const f = lab('chord');
  const modes=[{a:.55,k:1},{a:1,k:4}];
  const data=t=>spectrum(modes,t).logE;
  f.watch(()=>{
    const l=f.number('l'), r=f.number('r'), frac=f.number('f'), p=f.number('p');
    const real=f.control('kind').value==='real';
    f.control('p').disabled=real;
    const leftLog=real?data(l):0, rightLog=real?data(r):-p*ln10;
    const m=chordPoint(l,r,frac,leftLog,rightLog);
    const yLow=Math.min(-2.2,rightLog/ln10,real?data(1.04)/ln10:0);
    const yHigh=.45, pad=.09*(yHigh-yLow);
    const sample=q=>data(q)/ln10;
    const half=m.logBound/ln10;
    const marks=[[l,leftLog/ln10,warm],[r,rightLog/ln10,warm],[m.time,half,blue]];
    if(real) marks.push([m.time,sample(m.time),teal]);
    f.draw(chart({heading:'弦線與插值上界（log₁₀）', width:576, height:267, rightInset:24, left:51,
      xDomain:[0,1.04], yDomain:[yLow-pad,yHigh], xticks:timeTicks([0,.25,.5,.75,1]),
      yticks:[yLow,yLow/2,0], curves:real?[[sample,teal]]:[], marks,
      extras:(x,y,_top,bottom)=>line(x(l),y(leftLog/ln10),x(r),y(rightLog/ln10),stroke(warm,2.3))+
        line(x(m.time),y(half),x(m.time),bottom,dashed(blue))}));
    f.values({l:show(l),r:show(r),f:show(frac),p:real?'依模型':'−'+p});
    f.math(tex('t_\\theta',texNumber(m.time,4)),'，右端 ',tex('e(t)',sci(rightLog)),'。',
      real?'實際中間能量 ':'若符合對數凸性，中間能量受限於 ',
      ...(real?[tex('e(t_\\theta)',sci(data(m.time))), '，上界 ']:[]),
      [sci(m.logBound)],'。');
  });
  const drawing=f.el('drawing');
  function move(event) {
    const svg=drawing.querySelector('svg');
    const screen=svg?.getScreenCTM();
    if (!screen) return;
    const pt=new DOMPoint(event.clientX,event.clientY).matrixTransform(screen.inverse());
    const fraction=(pt.x-51)/(576-24-51);
    const control=f.control('r');
    control.value=String(Math.round(fraction*104)/100);
    control.dispatchEvent(new Event('input'));
  }
  drawing.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.target.closest('svg')) return;
    drawing.setPointerCapture(event.pointerId);
    move(event);
  });
  drawing.addEventListener('pointermove',event=>{
    if(drawing.hasPointerCapture(event.pointerId)) move(event);
  });
}

{
  const f = lab('inverse');
  f.watch(()=>{
    const t=f.number('t'), p=f.number('p'), k=f.number('k'), n=f.number('n');
    const noise=10**(-p);
    const result=inverseModel(t,noise,k,n);
    const exactEnd=x=>result.end.reduce((sum,m)=>sum+Math.exp(m.log)*wave(m.k,x),0);
    const end=x=>exactEnd(x)+noise*wave(k,x);
    const scale=Math.max(0,result.logBackNoise); // Use a common linear plot scale; keep all readouts in log space.
    const referenceScale=Math.exp(-scale);
    const noiseScale=normalized(result.logBackNoise,scale);
    const initial=x=>referenceScale*trueModes.reduce((sum,m)=>sum+m.a*wave(m.k,x),0);
    const rebuilt=x=>referenceScale*result.kept.reduce((sum,m)=>sum+m.a*wave(m.k,x),0)+noiseScale*wave(k,x);
    const endPeak=Math.max(.015,...xSamples.map(x=>Math.abs(end(x))));
    f.draw(slice({heading:'終值｜精確資料與有雜訊資料', yDomain:[-1.12*endPeak,1.12*endPeak], left:51,
      yticks:[-.8*endPeak,0,.8*endPeak], formatY:tick, curves:[[end,teal],[exactEnd,ink,true]]}),
      slice({heading:scale>0?'初值｜按共同倍率縮放':'初值｜真值與截斷重建', yDomain:[-2.6,2.6],
        yticks:[-2,-1,0,1,2], curves:[[rebuilt,warm],[initial,ink,true]]}));
    f.values({t:show(t,3),p:'10⁻'+String(p).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]),k,n});
    const omitted=result.omitted.map(mode=>mode.k).join('、');
    f.math('若保留第 '+k+' 模式，雜訊放大 ', [sci(result.logAmplification)], ' 倍。',
      k<=n?' 保留的雜訊振幅 ':' 雜訊已截去，重建中的雜訊振幅 ', [sci(result.logBackNoise)],
      '。初值 ',['L^2'],' 誤差 ',[sci(result.logError)],'。',
      omitted?' 遺漏的真實波數有 '+omitted+'。':' 真實模式皆保留。', 
      ...(scale>0?[' 右圖兩條線同除以 ',[sci(scale)],'。']:[]));
  });
}
