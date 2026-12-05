import React,{useRef,useState} from 'react';
import {chord,clampTime,endTime,energy,epsilon,fmt,noise} from './model';
import type {Modes,WaveNumber} from './model';
const X=(t:number)=>48+960*t,Y=(l:number)=>32-21*l,N=(a:number)=>168-24*(Math.log10(a)+5);
const tr=(x:number,y:number)=>'translate('+x+' '+y+')';
const path=(n:number,f:(t:number)=>number)=>Array.from({length:n+1},(_,i)=>{const t=endTime*i/n;return (i?'L':'M')+X(t)+' '+f(t);}).join(' ');
const curves={one:path(100,t=>Y(energy(t,'one').log)),two:path(100,t=>Y(energy(t,'two').log))};
const errorCurves={1:path(1,t=>N(noise(t,1).initial)),2:path(1,t=>N(noise(t,2).initial))};
function keys(e:React.KeyboardEvent,t:number,set:(t:number)=>void){let a:number;const d=e.shiftKey?.025:.005;
  switch(e.key){case 'ArrowLeft':case 'ArrowDown':a=t-d;break;case 'ArrowRight':case 'ArrowUp':a=t+d;break;case 'PageUp':a=t+.025;break;case 'PageDown':a=t-.025;break;case 'Home':a=0;break;case 'End':a=endTime;break;default:return;}
  e.preventDefault();set(clampTime(Math.round(a*1e10)/1e10));}
type P=React.PointerEvent<SVGSVGElement>;
function abscissa(e:P){const svg=e.currentTarget,ctm=svg.getScreenCTM();if(!ctm)return null;
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return clampTime((p.matrixTransform(ctm.inverse()).x-48)/960);}
function ruler(){return [0,.1,.2,.3].map(v=><g key={v}><path className="he-grid" d={'M'+X(v)+' 27V179'}/><text x={X(v)} y="197" textAnchor="middle">{v.toFixed(1)}</text></g>);}
export function HeatEnergyScene(){
  const [t,st]=useState(.15),[mode,sm]=useState<Modes>('two'),[k,sk]=useState<WaveNumber>(1);
  const drag=useRef<number|null>(null),m=energy(t,mode),err=noise(t,k),x=X(t),y=Y(m.log),z=N(err.initial);
  function move(e:P){if(drag.current!==e.pointerId)return;const a=abscissa(e);if(a!==null)st(a);}
  function down(e:P){if(!e.isPrimary||e.button!==0||drag.current!==null)return;drag.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);move(e);e.preventDefault();}
  function end(e:P){if(e.pointerId===drag.current){move(e);drag.current=null;}}
  const handlers={onPointerDown:down,onPointerMove:move,onPointerUp:end,onLostPointerCapture:()=>{drag.current=null;},onPointerCancel:()=>{drag.current=null;}};
  const handle={tabIndex:0,role:'slider','aria-valuemin':0,'aria-valuemax':endTime,'aria-valuenow':t,onKeyDown:(e:React.KeyboardEvent)=>keys(e,t,st)};
  return <section className="he-lab" aria-labelledby="he-lab-heading"><header><small>熱方程 · 能量法</small><h2 id="he-lab-heading" tabIndex={-1}>熱的痕跡變淡了，能說它已經消失嗎？</h2>
    <p>拖著圓點往右，看兩個差別：往後看，兩個解之間的能量越來越小；從終點倒推，相同的一點量測誤差卻可能越放越大。</p></header>
    <div className="he-pair"><figure><div className="he-cap"><strong>① 跟著能量往後走</strong><span>縱軸是 ln E，不是 E</span></div>
      <svg viewBox="0 0 380 218" data-testid="he-map" role="group" aria-label="時間往右，實線是能量的自然對數，虛線連接兩端" {...handlers}>
        {ruler()}{[0,-1,-2,-3,-4,-5,-6,-7].map(v=><g key={v}><path className="he-grid" d={'M48 '+Y(v)+'H336'}/><text x="39" y={Y(v)+3} textAnchor="end">{v}</text></g>)}
        <path className="he-actual" d={curves[mode]}/><path className="he-chord" d={'M48 '+Y(energy(0,mode).log)+'L336 '+Y(energy(endTime,mode).log)}/>
        <line x1={x} x2={x} y1={Y(chord(t,mode))} y2={y} className="he-gap"/><path className="he-guide" d={'M'+x+' 27V179'}/>
        <g data-testid="he-probe" transform={tr(x,y)} {...handle} aria-label="能量時間探針"><circle r="14" className="he-hit"/><circle r="4.8" className="he-dot"/></g>
        <text x="192" y="214" textAnchor="middle">經過時間 t →</text>
      </svg><figcaption>實線是 ln E；虛線連接起點和終點。切成單模態時兩線重合。在整個觀察窗，E 一直大於零，不會因為趨近零就等於零。</figcaption>
      <div className="he-buttons"><button data-testid="he-two" type="button" aria-pressed={mode==='two'} onClick={()=>sm('two')}>混合兩個模態</button>
        <button data-testid="he-one" type="button" aria-pressed={mode==='one'} onClick={()=>sm('one')}>只留第一模態</button></div>
      <dl><div><dt>能量 E</dt><dd data-testid="he-energy">{fmt(m.E)}</dd></div><div><dt>能量斜率 E′</dt><dd data-testid="he-slope">{fmt(m.slope)}</dd></div>
        <div><dt>圖中讀數 ln E</dt><dd data-testid="he-log">{fmt(m.log)}</dd></div><div><dt>對數曲率 (ln E)″</dt><dd data-testid="he-curvature">{fmt(m.curvature)}</dd></div></dl>
      </figure><figure><div className="he-cap"><strong>② 從同樣遠的終點往回看</strong><span>縱軸每一格是十倍</span></div>
      <svg viewBox="0 0 380 218" data-testid="he-noise-map" role="group" aria-label="兩種誤差頻率的初始振幅，共用固定的十倍刻度" {...handlers}>
        {ruler()}{[-5,-4,-3,-2,-1,0,1].map(v=><g key={v}><path className="he-grid" d={'M48 '+N(10**v)+'H336'}/><text x="41" y={N(10**v)+3} textAnchor="end">{['10⁻⁵','10⁻⁴','10⁻³','10⁻²','10⁻¹','1','10'][v+5]}</text></g>)}
        {([1,2] as const).map(n=><path key={n} d={errorCurves[n]} className={n===k?'he-actual':'he-chord'}/>)}
        <path className="he-guide" d={'M'+x+' 27V179'}/><g transform={tr(x,z)} data-testid="he-noise-probe" {...handle} aria-label="回推的時間長度"><circle r="14" className="he-hit"/><circle r="4.8" className="he-dot"/></g>
        <text x="192" y="214" textAnchor="middle">從終點回推的時間長度 t →</text>
      </svg><figcaption>終點的單一正弦波振幅誤差固定為 10⁻⁵。實線是選中頻率需要的初始誤差，虛線是另一個頻率；這裡比的是<strong>振幅</strong>，不是左圖的能量。</figcaption>
      <div className="he-buttons"><button type="button" data-testid="he-k1" aria-pressed={k===1} onClick={()=>sk(1)}>低頻 k = 1</button>
        <button type="button" data-testid="he-k2" aria-pressed={k===2} onClick={()=>sk(2)}>高頻 k = 2</button></div>
      <dl><div><dt>回推放大倍數</dt><dd data-testid="he-gain">{fmt(err.gain)}</dd></div><div><dt>對應初始誤差振幅</dt><dd data-testid="he-noise">{fmt(err.initial)}</dd></div></dl>
      </figure></div>
    <div className="he-tools"><label>兩圖共用的時間長度 <b>{t.toFixed(4)}</b><input data-testid="he-t" type="range" min={0} max={endTime} step="any" value={t} onInput={e=>st(+e.currentTarget.value)} onKeyDown={e=>keys(e,t,st)}/></label>
      <button type="button" data-testid="he-reset" onClick={()=>{st(.15);sm('two');sk(1);}}>重設實驗</button></div>
    <details><summary>這兩個實驗各自證明了什麼？</summary><p>左圖在 0 &lt; x &lt; 1，兩端固定為零。令 w = exp(−π²t)sin(πx) + 0.7exp(−4π²t)sin(2πx)；單模態時去掉第二項。E = ∫w² dx 是兩個解之差的平方積分，不是室內熱量。(ln E)″ 是對數能量的二階導數；這裡的曲率指這個數，不是曲線的幾何曲率。</p>
      <p>右圖從已知的第 k 種頻率反算振幅：終點誤差 {epsilon} 乘上 exp(k²π²t)，就得到起點誤差。即使精確終態能唯一決定解，也不表示量測稍有誤差時能可靠倒推。這兩個解析例子展示機制，不是一般唯一性的證明，也不是從含噪資料重建解的演算法。</p></details>
    <footer>可直接拖任一圖，也可用下方時間尺。聚焦圓點後，方向鍵小步、Shift 加大步幅、Home／End 看兩端。</footer>
  </section>;
}
