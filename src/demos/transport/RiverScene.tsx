import React, {useId, useRef, useState} from 'react';
import {characteristic, concentration, sample, type Profile} from './model';

type Props = {profile: Profile; b: number; t: number; onTime: (time: number) => void};
const W=480, H=216, X=(x:number)=>240+27*x;
const stamp=(x:number)=>Number(x.toFixed(2)).toString();
const reading=(c:number)=>c>0 && c<0.005?'小於 0.005':stamp(c);
// Match the physical time dial: the scene and its accessible slider report the same instant.
const clampTime=(x:number)=>Math.max(0,Math.min(3,Math.round(x*100)/100));
const plumeBands=Array.from({length:129},(_,i)=>-8+i/8);
const flowLines=[[-7.8,81,.65],[-5.6,99,.52],[-4.5,144,.8],[-2.7,78,.81],[-1.7,149,.62],
  [1.5,89,.7],[2.9,145,.68],[4.8,75,.48],[6.4,101,.57],[6.75,151,.89],
  [-14.2,90,.72],[-13,145,.6],[-11.8,78,.48],[-10.4,137,.81],[-9.6,87,.7],
  [8.6,140,.67],[9.5,82,.61],[11.1,137,.76],[12.2,92,.54],[13.7,145,.7],[14.6,76,.52]];

export function RiverScene({profile,b,t,onTime}: Props) {
  const id=useId().replace(/[^a-z0-9_-]/gi,'');
  const [camera,setCamera]=useState<'shore'|'boat'>('shore');
  const svg=useRef<SVGSVGElement>(null);
  const drag=useRef<{id:number; startX:number; startT:number; rate:number; node:HTMLButtonElement} | null>(null);
  const {shore,boat}=sample(profile,b,t);
  const following=camera==='boat', origin=following?boat.x:0;
  const dockQ=shore.x-origin, boatQ=boat.x-origin, rate=following?-b:b;
  const handleQ=following?dockQ:boatQ, handleY=following?69:125, symbol=following?'ξ':'x';
  function selectCamera(next:'shore'|'boat') {
    if(camera===next)return;
    const d=drag.current;drag.current=null;
    if(d?.node.hasPointerCapture(d.id))d.node.releasePointerCapture(d.id);
    setCamera(next); // A coordinate change only; do not reset, advance or pause the model clock.
  }
  const titleId='river-title-'+id, helpId='river-help-'+id;
  // Physical x per actual screen pixel; preserveAspectRatio is fixed by the
  // SVG's intrinsic dimensions. Capture the offset so a grab never teleports.
  function move(e:React.PointerEvent<HTMLButtonElement>) {
    const d=drag.current, frame=svg.current;
    if (!d || e.pointerId!==d.id || !frame || rate!==d.rate) return;
    const width=frame.getBoundingClientRect().width;
    if (width>0) onTime(clampTime(d.startT+((e.clientX-d.startX)*W/width)/(27*d.rate)));
  }
  function finish(e:React.PointerEvent<HTMLButtonElement>,commit:boolean) {
    if (drag.current?.id!==e.pointerId) return;
    if (commit) move(e);
    drag.current=null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function key(e:React.KeyboardEvent<HTMLButtonElement>) {
    if (!rate) return;
    let next=t;
    const dt=e.shiftKey?.5:.1;
    switch(e.key) {
      case 'ArrowRight': next+=Math.sign(rate)*dt; break;
      case 'ArrowLeft': next-=Math.sign(rate)*dt; break;
      case 'ArrowUp': next+=dt; break;
      case 'ArrowDown': next-=dt; break;
      case 'Home': next=rate<0?3:0; break; // minimum position of the object in THIS camera
      case 'End': next=rate<0?0:3; break;
      default: return;
    }
    e.preventDefault();onTime(clampTime(next));
  }
  return <figure className="river-scene" data-testid="river-scene" data-frame={camera} aria-labelledby={titleId}>
    <figcaption className="river-scene__caption"><strong id={titleId}>染料漂到哪了？</strong>
      <span>{b===0?'靜水 · 兩個原點重合':b>0?'岸上看水流向右 →':'← 岸上看水流向左'}</span></figcaption>
    <div className="river-scene__cameras" role="group" aria-label="選擇河流鏡位">
      <button type="button" aria-pressed={!following} data-testid="river-frame-shore" onClick={()=>selectCamera('shore')}>站在岸上</button>
      <button type="button" aria-pressed={following} data-testid="river-frame-boat" onClick={()=>selectCamera('boat')}>跟船走</button>
    </div>
    <p className="river-scene__viewhint">{following?'你和船一起走。船是 ξ = 0，染料相對你不動；碼頭的相對位置是 −bt。':'你站在岸上。碼頭是 x = 0；船和染料以流速 b 一起漂。'}</p>
    <div className="river-scene__sheet">
      <svg ref={svg} data-testid="river-map" className="river-scene__map" viewBox="0 0 480 216" width={W} height={H} role="img"
        aria-label={'河流俯視圖，'+(following?'船上鏡頭':'岸上鏡頭')+'。碼頭 '+symbol+' = '+stamp(dockQ)+'，濃度 '+reading(shore.c)+'；小船 '+symbol+' = '+stamp(boatQ)+'，濃度 '+reading(boat.c)+'。'}>
        <defs>
          <clipPath id={'window-'+id}><rect x="24" y="32" width="432" height="144"/></clipPath>
          <clipPath id={'water-'+id}><path d="M-205 61Q-163 44 -108 55T-25 56Q4 56 24 59Q72 52 110 57T197 57Q227 55 258 56T340 52Q388 48 456 55Q499 66 562 54T690 59L690 158Q643 167 604 161T521 159Q493 159 456 154Q424 165 378 163T294 161Q237 158 194 162T98 161Q61 155 24 160Q-12 168 -64 160T-151 163L-205 163Z"/></clipPath>
          {profile==='smooth'&&<linearGradient id={'plume-'+id} data-testid="river-gradient" x1={X(-8+origin)} y1="0" x2={X(8+origin)} y2="0" gradientUnits="userSpaceOnUse">
            {plumeBands.map((q,i)=><stop key={i} offset={i/(plumeBands.length-1)} stopColor="var(--river-dye)" stopOpacity={concentration(profile,q+origin,b,t)}/>)}
          </linearGradient>}
          <pattern id={'planks-'+id} width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="var(--river-wood)"/><path d="M0 4.7h5" stroke="var(--river-wood-ink)" strokeWidth=".6"/>
          </pattern>
        </defs>
        <rect width="480" height="216" fill="var(--river-paper)"/>
        <g clipPath={'url(#window-'+id+')'}>
        <g data-testid="river-world" transform={'translate('+(-27*origin)+' 0)'}>
        <g className="river-scene__contour" fill="none" strokeWidth=".8">
          <path d="M24 47 Q79 40 124 47 T222 45 M308 42 Q365 35 394 39 T456 41"/>
          <path d="M24 42 Q68 34 97 37 M347 33 Q393 29 426 32 M24 168 Q65 163 99 169 T193 170 M329 171 Q391 174 451 163"/>
          <path d="M-180 40Q-138 32 -91 40T-14 44M-157 173Q-107 165 -61 172M475 44Q523 52 561 43T669 42M500 172Q558 179 615 170"/>
        </g>
        {/* The stones and ripples below are WORLD landmarks, not moving parcels of dye. */}
        <g data-testid="river-landmark" className="river-scene__stones"><path d="M145 49q4-7 10-3l3 4q-7 2-13-1Zm12-5q3-4 7-1l1 2h-8ZM419 166q4-6 10-2l2 3h-12Z"/></g>
        <g clipPath={'url(#water-'+id+')'}>
          <rect x="-205" y="40" width="895" height="139" fill="var(--river-water)"/>
          <rect x="-205" y="97" width="895" height="27" fill="var(--river-channel)"/>
          {profile==='smooth'?<rect x={X(-8+origin)} y="97" width="432" height="27" fill={'url(#plume-'+id+')'}/>:<rect
            data-testid="river-step-band" data-left={characteristic(-1,b,t)-origin} data-right={characteristic(1,b,t)-origin}
            x={X(characteristic(-1,b,t))} width={X(1)-X(-1)} y="97" height="27" fill="var(--river-dye)"/>}
          {flowLines.map(([x,y,len],i)=><path key={i} d={'M'+X(x)+' '+y+'q4 -2 8 0t'+(len*12)+' 0'}
            fill="none" stroke="var(--river-ripple)" opacity=".75" strokeWidth="1" strokeLinecap="round"/>)}
        </g>
        </g></g>
        {/* A fixed timber sampling pier. Its square reading point and the boat's
            circular reading point share an x scale; transverse offsets are only layout. */}
        <g transform={'translate('+(27*dockQ)+' 0)'}>
        <path d="M235 43 v34 l-3 6 h16 l-3 -6V43" fill={'url(#planks-'+id+')'} stroke="var(--river-wood-ink)" strokeWidth="1.15"/>
        <path d="M237 77v14m6 -14v14" stroke="var(--river-wood-ink)" strokeWidth="1.7"/>
        <path d="M240 84v21" stroke="var(--river-ink)" strokeDasharray="2 2" strokeWidth="1"/>
        </g>
        <rect data-testid="river-dock-probe" data-coordinate={dockQ} data-world-x={shore.x} data-concentration={shore.c}
          x={X(dockQ)-3} y="103.5" width="6" height="6" fill="var(--river-paper)" stroke="var(--river-ink)" strokeWidth="1.7"/>
        <path d={'M'+X(dockQ)+' 39l'+(dockQ>1.65?-11:11)+' -11'} fill="none" stroke="var(--river-wood-ink)" strokeWidth=".9"/>
        <text x={X(dockQ)+(dockQ>1.65?-14:14)} y="25" textAnchor={dockQ>1.65?'end':'start'} className="river-scene__label">岸上濃度 {reading(shore.c)} · {symbol} = {stamp(dockQ)}</text>
        <g transform={'translate('+X(boatQ)+' 125)'}>
          <path d="M-20 6 Q-5 11 19 6 M-16 10 Q-5 13 9 11" fill="none" stroke="var(--river-ripple)" strokeWidth="1.15"/>
          <g transform={b<0?'scale(-1 1)':undefined}>
            <path d="M-18 -3Q-7 -11 9 -7Q16 -5 21 0Q8 8 -6 7L-18 4Z" fill="var(--river-wood)" stroke="var(--river-ink)" strokeWidth="1.7"/>
            <path d="M-12 -2Q2 -7 14 0Q4 4-11 3Z" fill="var(--river-hull)" stroke="var(--river-wood-ink)" strokeWidth=".9"/>
            <path d="M-6 -5l2 9 M5 -4l2 6 M-7 8l12 -19m-1 3 4 -5" fill="none" stroke="var(--river-ink)" strokeWidth="1.65" strokeLinecap="round"/>
          </g>
        </g>
        <circle data-testid="river-boat-probe" data-coordinate={boatQ} data-world-x={boat.x} data-concentration={boat.c}
          cx={X(boatQ)} cy="113" r="2.7" fill="var(--river-paper)" stroke="var(--river-ink)" strokeWidth="1.25"/>
        <text x={X(boatQ)} y="150" textAnchor="middle" className="river-scene__label river-scene__waterlabel">船上濃度 {reading(boat.c)} · {symbol} = {stamp(boatQ)}</text>
        <g>
          <line x1="24" x2="456" y1="180" y2="180" stroke="var(--river-grid)" strokeWidth="1"/>
          {Array.from({length:17},(_,i)=>i-8).map(x=><g key={x}>
            <path d={'M'+X(x)+' 180v'+(x%2===0?5:3)} stroke="var(--river-grid)"/>
            {x%2===0&&<text x={X(x)} y="198" className="river-scene__tick" textAnchor="middle">{x}</text>}
          </g>)}
          <text data-testid="river-axis-label" x="456" y="212" className="river-scene__axis" textAnchor="end">{following?'相對船的位置 ξ = x − bt':'河流位置 x'}</text>
        </g>
      </svg>
      <button key={camera} type="button" role="slider" data-testid={following?'river-dock':'river-boat'} className="river-scene__handle"
        disabled={!rate} aria-label={following?'拖動岸上碼頭':'拖動漂流小船'} aria-describedby={helpId} aria-orientation="horizontal"
        aria-valuemin={Math.min(0,3*rate)} aria-valuemax={Math.max(0,3*rate)} aria-valuenow={handleQ}
        aria-valuetext={(following?'相對船的位置 ':'位置 ')+stamp(handleQ)+'，時間 '+stamp(t)+'，岸上濃度 '+reading(shore.c)+'，船上濃度 '+reading(boat.c)}
        style={{left:(100*X(handleQ)/W)+'%',top:(100*handleY/H)+'%'}}
        onPointerDown={e=>{
          if (!rate || e.button!==0 || !e.isPrimary || drag.current) return;
          e.preventDefault();e.currentTarget.focus({preventScroll:true});
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current={id:e.pointerId,startX:e.clientX,startT:t,rate,node:e.currentTarget};onTime(t);
        }} onPointerMove={move} onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)}
        onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)drag.current=null}} onKeyDown={key}/>
    </div>
    <p className="river-scene__guide" id={helpId}>{b===0?'水不流，船與碼頭的位置不能告訴你過了多久。請改用時間尺。':following?'抓住岸上的碼頭，沿河向左或向右拖可倒帶／前進。鍵盤：左右移碼頭，上下調時間。':'抓住小船沿河拖，看看染料何時離開碼頭。鍵盤：左右移船，上下調時間。'}</p>
    <p className="river-scene__note">只換這張俯視圖的鏡頭，兩支濃度計不會換位，下方兩張圖仍用岸上座標 x。色帶表示一維解析濃度；河岸、石塊與固定水紋僅供定位，不是二維流體模擬。</p>
  </figure>;
}
export default RiverScene;
