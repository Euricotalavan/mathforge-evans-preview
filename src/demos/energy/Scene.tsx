import React,{useRef,useState} from 'react';
import {amplitude,equilibrium,measurement,referenceEnergy,startingAmplitude,trial} from './model';
import type {Family} from './model';
const X=(x:number)=>48+284*x,Y=(v:number)=>128-136*v,S=(s:number)=>190+258*s,E=(v:number)=>100-72*v;
const T=(x:number,y:number)=>'translate('+x+' '+y+')';
const n=(v:number,places=5)=>v===0?(0).toFixed(places):Math.abs(v)<.5*10**-places?v.toExponential(2):v.toFixed(places);
const xs=Array.from({length:121},(_,i)=>i/120);
const path=(f:(t:number)=>[number,number])=>xs.map((t,i)=>(i?'L':'M')+f(t).join(' ')).join(' ');
const reference=path(x=>[X(x),Y(equilibrium(x))]),graphs={
  fixed:path(t=>[S(t-.5),E(measurement('fixed',t-.5).energy)]),
  shift:path(t=>[S(t-.5),E(measurement('shift',t-.5).energy)])};
type Plot='string'|'energy';
export function EnergyScene(){
  const [mode,choose]=useState<Family>('fixed'),[s,state]=useState(startingAmplitude),r=measurement(mode,s),other=mode==='fixed'?'shift':'fixed';
  const drag=useRef<{id:number;plot:Plot;offset:number}|null>(null);
  function set(value:number){state(amplitude(value));}
  function pos(e:React.PointerEvent<SVGSVGElement>){
    const svg=e.currentTarget,m=svg.getScreenCTM();if(!m)return null;
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());
  }
  function sample(plot:Plot,p:{x:number;y:number}){return plot==='string'?(128-p.y)/136-.25:(p.x-190)/258;}
  function pointerValue(v:number){set(Math.abs(v)<1e-7?0:v);}
  function start(e:React.PointerEvent<SVGSVGElement>,plot:Plot){
    if(!e.isPrimary||e.button!==0||drag.current)return;const p=pos(e);if(!p)return;
    const handle=(e.target as Element).closest('[data-en-handle]');
    if(!handle&&(plot==='string'?Math.abs(p.x-190)>32||p.y<17||p.y>174:p.x<S(-.5)-10||p.x>S(.5)+10))return;
    const v=sample(plot,p);drag.current={id:e.pointerId,plot,offset:handle?s-v:0};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
    if(!handle)pointerValue(v);
  }
  function move(e:React.PointerEvent<SVGSVGElement>){const d=drag.current,p=pos(e);if(d&&p&&d.id===e.pointerId)pointerValue(sample(d.plot,p)+d.offset);}
  function up(e:React.PointerEvent<SVGSVGElement>){if(drag.current?.id===e.pointerId){move(e);drag.current=null;}}
  const events={onPointerMove:move,onPointerUp:up,onPointerCancel:()=>{drag.current=null;},onLostPointerCapture:()=>{drag.current=null;}};
  function key(e:React.KeyboardEvent){let value:number;const k=e.shiftKey?.10:.025;
    switch(e.key){case 'ArrowRight':case 'ArrowUp':value=s+k;break;case 'ArrowLeft':case 'ArrowDown':value=s-k;break;
      case 'PageUp':value=s+.1;break;case 'PageDown':value=s-.1;break;case 'Home':value=-.5;break;case 'End':value=.5;break;
      default:return;}e.preventDefault();set(Math.round(value*1e12)/1e12);
  }
  const a11y={role:'slider',tabIndex:0,'aria-valuemin':-.5,'aria-valuemax':.5,'aria-valuenow':s,onKeyDown:key} as const;
  return <section className="en-lab" aria-labelledby="en-lab-heading">
    <header><small>能量實驗 · 一維解析例</small><h2 id="en-lab-heading" tabIndex={-1}>哪一種改動有資格挑戰原解？</h2>
      <p>兩張圖共用一個振幅。把左圖中點往上拉，再保留同一個高度切換試法：先看兩端，再看能量。</p></header>
    <div className="en-lab-buttons" aria-label="試函數的擾動方式">
      <button type="button" data-testid="en-fixed" aria-pressed={mode==='fixed'} onClick={()=>choose('fixed')}>① 固定兩端，再拉中間</button>
      <button type="button" data-testid="en-shift" aria-pressed={mode==='shift'} onClick={()=>choose('shift')}>② 整條一起抬降</button>
    </div>
    <div className="en-figures"><figure>
      <div className="en-cap"><b>一根弦，兩個釘孔</b><span>橫軸 x · 縱軸函數值</span></div>
      <svg viewBox="0 0 380 220" data-testid="en-string" aria-label="直接上下拖動弦的中點，兩個釘孔固定在高度零" role="group" onPointerDown={e=>start(e,'string')} {...events}>
        {[-.5,0,.5].map(v=><g key={v}><line x1="40" x2="341" y1={Y(v)} y2={Y(v)} className={v===0?'en-zero-line':'en-grid'}/>
          <text x="31" y={Y(v)+3} textAnchor="end">{v}</text></g>)}
        <path d={'M190 '+Y(.75)+'V'+Y(-.25)} className="en-guide"/>
        <path d={reference} className="en-original"/><path d={path(x=>[X(x),Y(trial(mode,x,s))])} className="en-trial"/>
        {([['left',0,r.left],['right',1,r.right]] as const).map(([id,x,v])=><g key={id}>
          <path d={'M'+X(x)+' '+Y(0)+'V'+Y(v)} className="en-extension"/>
          <rect x={X(x)-6} y={Y(0)-6} width="12" height="12" className="en-anchor"/>
          <g transform={T(X(x),Y(v))} data-testid={'en-'+id}><circle r="3.8" className="en-end"/></g></g>)}
        <g transform={T(X(.5),Y(r.mid))} data-testid="en-mid" data-en-handle="mid" className="en-handle" {...a11y} aria-label="弦的中點，調整擾動振幅">
          <circle r="15" className="en-hit"/><circle r="7.2" className="en-marker"/><path d="M0 -4v8m-2 -6 2 -2 2 2m-4 4 2 2 2 -2" className="en-arrow"/>
        </g>
        <text x={X(0)} y="215" textAnchor="middle">0</text><text x={X(.5)} y="215" textAnchor="middle">½</text><text x={X(1)} y="215" textAnchor="middle">1</text>
      </svg><figcaption>虛線是原解；實線是試函數。方孔是指定高度，端點是實心小圓。</figcaption>
    </figure><figure><div className="en-cap"><b>把這次試法放上能量圖</b><span>橫軸 s · 縱軸 I[v]</span></div>
      <svg data-testid="en-energy" viewBox="0 0 380 204" role="group" aria-label="左右拖動目前能量點，與第一張圖的振幅同步" onPointerDown={e=>start(e,'energy')} {...events}>
        {[-1,-.5,0,.5].map(v=><g key={v}><line x1={S(-.5)} x2={S(.5)} y1={E(v)} y2={E(v)} className={v===0?'en-zero-line':'en-grid'}/>
          <text x={S(-.5)-11} y={E(v)+3} textAnchor="end">{v}</text></g>)}
        <line x1={S(0)} x2={S(0)} y1="34" y2="185" className="en-grid"/>
        <line x1={S(-.5)} x2={S(.5)} y1={E(referenceEnergy)} y2={E(referenceEnergy)} className="en-baseline"/>
        <path d={graphs[other]} className="en-ghost"/><path d={graphs[mode]} className="en-active"/>
        <line x1={S(s)} x2={S(s)} y1={E(referenceEnergy)} y2={E(r.energy)} className="en-gap-line"/>
        <circle cx={S(0)} cy={E(referenceEnergy)} r="5.4" className="en-refpoint"/>
        <g data-testid="en-current" data-en-handle="energy" transform={T(S(s),E(r.energy))} className="en-handle" {...a11y} aria-label="能量圖上的振幅，左右鍵調整">
          <circle r="15" className="en-hit"/><path d="M0 -6 6 0 0 6 -6 0Z" className="en-diamond"/></g>
        {[-.5,0,.5].map(v=><text key={v} x={S(v)} y="199" textAnchor="middle">{v}</text>)}
      </svg><figcaption>兩種試法共用固定刻度。實線是目前試法、點線是另一種；菱形是目前能量，空心圓是原解。</figcaption>
    </figure></div>
    <div className="en-adjust"><label>擾動振幅 s <b>{n(s,3)}</b><input data-testid="en-s" type="range" min="-.5" max=".5" step="any" value={s}
      onChange={e=>set(+e.target.value)} onKeyDown={key} aria-label="擾動振幅 s"/></label>
      <div className="en-lab-buttons"><button type="button" data-testid="en-flip" onClick={()=>set(-s)}>改成反方向</button>
        <button type="button" data-testid="en-zero" onClick={()=>set(0)}>拿掉擾動</button></div></div>
    <div className="en-conclusion"><div><small>先檢查端點</small><strong data-testid="en-eligible">{r.admissible?'合資格':'不合資格'}</strong>
      <p>v(0) = <b data-testid="en-left-value">{n(r.left,3)}</b>，v(1) = <b data-testid="en-right-value">{n(r.right,3)}</b>；指定值皆為 0。</p></div>
      <div><small>再比較能量</small><strong data-testid="en-value">{n(r.energy,6)}</strong><p>與原解 I[u] = −1/6 相差 <b data-testid="en-gap">{n(r.gap,6)}</b>。</p></div></div>
    <p className="en-takeaway">{s===0?'現在兩條弦完全重合：兩種試法在 s = 0 都是原解。':mode==='fixed'?'兩端沒有離開釘孔。擾動向上或向下，付出的能量差相同：π²s²/4。':
      s>0?'能量確實更低，但兩端都離開釘孔了。這不是在同一組邊界條件中勝過原解。':'這次能量反而更高；仍然不能參加比較。資格只看邊界條件，不看能量高低。'}</p>
    <footer><span>這裡的能量含外力項，可以是負數。圖上可拖動，也可聚焦後按方向鍵；Shift 加大步幅。</span>
      <button type="button" data-testid="en-reset" onClick={()=>{choose('fixed');set(startingAmplitude);}}>重設實驗</button></footer>
  </section>;
}
