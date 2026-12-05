import React,{useEffect,useRef,useState} from 'react';
import {diffusionFront,enclosed,heatEnd,heatExtent,heatStart,kernel} from './model';
const w=heatExtent,X=(x:number)=>44+42*(x+w),Y=(h:number)=>190-218*h;
const p=(s:number,k=3)=>Number(s.toFixed(k)).toFixed(k);
const num=(s:number)=>s>0&&s<.0000005?s.toExponential(3):p(s,6);
const cap=(q:number,a:number,b:number)=>Math.max(a,Math.min(b,q));
const line=(lo:number,hi:number,t:number,n:number)=>Array.from({length:n+1},(_,i)=>{const x=lo+(hi-lo)*i/n;return (i?'L':'M')+p(X(x))+' '+p(Y(kernel(x,t)));}).join(' ');
const refTime=.5;
export function HeatKernelScene(){
 const [t,time]=useState(refTime),[r,radius]=useState(1),[x,probe]=useState(3),[compare,compareTo]=useState(true),[locked,lock]=useState(false),[playing,play]=useState(false),[motion,setMotion]=useState(false);
 const drag=useRef<{id:number;target:string;offset:number}|null>(null),clock=useRef(refTime);
 const sigma=diffusionFront(t),R=locked?sigma:r,{mass,error}=enclosed(t,R),windowMass=enclosed(t,w),v=kernel(x,t),peak=kernel(0,t);
 const change=(n:number)=>{play(false);clock.current=cap(n,heatStart,heatEnd);time(clock.current)};
 function reset(){change(refTime);radius(1);probe(3);lock(false);compareTo(true)}
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>{setMotion(mq.matches);if(mq.matches)play(false)};sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync)},[]);
 useEffect(()=>{if(!playing)return;let prev:number|null=null,raf=0;
  function frame(now:number){if(prev!==null){clock.current=Math.min(heatEnd,clock.current+Math.min(100,now-prev)/2300);time(clock.current);if(clock.current>=heatEnd){play(false);return;}}prev=now;raf=requestAnimationFrame(frame)}
  const hidden=()=>{if(document.hidden)play(false)};document.addEventListener('visibilitychange',hidden);raf=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',hidden)};
 },[playing]);
 const point=(event:React.PointerEvent<SVGSVGElement>)=>{const svg=event.currentTarget,ctm=svg.getScreenCTM();if(!ctm)return null;const pt=svg.createSVGPoint();pt.x=event.clientX;pt.y=event.clientY;return pt.matrixTransform(ctm.inverse())};
 const u=(z:number)=>(z-44)/42-w;
 const put=(target:string,s:number)=>{if(target==='probe')probe(cap(s,-w,w));else if(!locked)radius(cap(target==='left'?-s:s,0,w))};
 const grab=(e:React.PointerEvent<SVGSVGElement>)=>{if(!e.isPrimary||e.button!==0||drag.current)return;const z=point(e);if(!z||!(e.target as Element).closest('[data-hk-grip]'))return;
  const handles=[{target:'probe',x,y:Y(v)},...(!locked?[{target:'left',x:-R,y:200},{target:'right',x:R,y:210}]:[])];
  handles.sort((a,b)=>Math.hypot(X(a.x)-z.x,a.y-z.y)-Math.hypot(X(b.x)-z.x,b.y-z.y));
  const q=handles[0];drag.current={id:e.pointerId,target:q.target,offset:q.x-u(z.x)};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault()};
 const move=(e:React.PointerEvent<SVGSVGElement>)=>{const d=drag.current;if(d?.id!==e.pointerId)return;const z=point(e);if(z!==null)put(d.target,u(z.x)+d.offset)};
 const drop=(e:React.PointerEvent<SVGSVGElement>)=>{if(drag.current?.id===e.pointerId){move(e);drag.current=null}};
 const key=(d:string,q:number)=>(e:React.KeyboardEvent)=>{const sign=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(sign){e.preventDefault();put(d,q+sign*(e.shiftKey ? .5 : .1))}};
 return <section className="hk-lab" aria-labelledby="hk-lab-heading"><header><p>熱核實驗 · 一滴熱，沒有外部加熱</p><h2 tabIndex={-1} id="hk-lab-heading">變矮的熱峰，熱都跑去哪裡？</h2></header>
  <p>先把時間從 0.5 推到 2。盯住峰頂與兩個方形把手：峰變矮時，窗內的熱量一定變多嗎？再把圓形探針拖到遠處，看那裡有沒有精確等於零。</p>
  <div className="hk-layout"><figure><svg data-testid="hk-map" viewBox="0 0 406 244" role="group" aria-label="把玩一維熱核；拖圓形探針或窗兩端方形把手"
    onPointerDown={grab} onPointerMove={move} onPointerUp={drop} onPointerCancel={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}>
   <rect x={44} y={22} width={336} height={168} className="hk-plane"/>
   {[0,.25,.5,.75].map(h=><g key={h}><line x1={44} x2={380} y1={Y(h)} y2={Y(h)} className="hk-grid"/><text x={39} y={Y(h)+4} textAnchor="end">{h}</text></g>)}
   {[-4,-2,0,2,4].map(y=><g key={y}><line x1={X(y)} x2={X(y)} y1={26} y2={190} className="hk-grid"/><text x={X(y)} y={230} textAnchor="middle">{y}</text></g>)}
   <path data-testid="hk-mass-fill" className="hk-mass-fill" d={line(-R,R,t,96)+' L'+p(X(R))+' 190 H'+p(X(-R))+' Z'}/>
   {compare&&<path className="hk-ref" data-testid="hk-reference" d={line(-w,w,refTime,144)}/>}
   <path className="hk-curve" data-testid="hk-curve" d={line(-w,w,t,144)}/>
   <path className="hk-guides" d={`M${X(-R)} 191v15 M${X(R)} 191v15 M${X(x)} 190V${Y(v)}`}/>
   <path className="hk-width" d={`M${X(-sigma)} 34H${X(sigma)} M${X(-sigma)} 30v8 M${X(sigma)} 30v8`}/>
   <text x={X(0)} y={28} className="hk-width-label" textAnchor="middle">一個標準差到兩側</text>
   <g data-testid="hk-probe" transform={`translate(${X(x)} ${Y(v)})`} className="hk-grip" data-hk-grip="probe" tabIndex={0} onKeyDown={key('probe',x)} aria-label="探針，用左右鍵移動" role="group"><circle r={13} className="hk-hit"/><circle r={6}/></g>
   {!locked&&(['left','right'] as const).map(side=><g key={side} data-testid={'hk-'+side} transform={`translate(${X(side==='left'?-R:R)} ${side==='left'?200:210})`} className="hk-grip"
     data-hk-grip={side} tabIndex={0} onKeyDown={key(side,side==='left'?-R:R)} aria-label={(side==='left'?'左':'右')+'端窗，用左右鍵改半徑'} role="group"><circle r={11} className="hk-hit"/><rect x={-4.5} y={-4.5} width={9} height={9} rx={1}/></g>)}
   </svg><figcaption>實線是解析熱核；虛線固定為 t=0.5；陰影是對稱窗內的熱量。畫框外也有熱，數字不把它當作零。</figcaption></figure>
   <div className="hk-control"><label>開始後的時間 <output>{p(t,2)}</output><input aria-label="時間" type="range" min={heatStart} max={heatEnd} step="any" data-testid="hk-t" value={t} onChange={e=>change(+e.target.value)} onKeyDown={e=>{const d=e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:e.key==='ArrowRight'||e.key==='ArrowUp'?1:0;if(d){e.preventDefault();change(t+d*.05)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();change(e.key==='Home'?heatStart:heatEnd)}}}/></label>
   <div className="hk-buttons"><button type="button" data-testid="hk-young" onClick={()=>change(refTime)}>t = 0.5</button><button type="button" data-testid="hk-older" onClick={()=>change(2)}>t = 2</button>
   {!motion&&<button type="button" data-testid="hk-play" onClick={()=>{if(playing){play(false);return}if(t>=heatEnd){clock.current=heatStart;time(heatStart)}play(true)}}>{playing?'暫停':t>=heatEnd?'重播':'播放'}</button>}</div>
   <label>窗的半寬 <output>{p(R,2)}</output><input aria-label="窗半徑" type="range" min="0" max={w} step="any" data-testid="hk-r" disabled={locked} value={R} onChange={e=>radius(+e.target.value)}/></label>
   <label>探針的位置 <output>{p(x,2)}</output><input aria-label="探針位置" type="range" min={-w} max={w} step="any" data-testid="hk-x" value={x} onChange={e=>probe(+e.target.value)}/></label>
   <div className="hk-buttons"><button type="button" data-testid="hk-lock" aria-pressed={locked} onClick={()=>{if(locked)radius(R);lock(!locked)}}>讓窗跟著寬度長大</button>
    <button type="button" data-testid="hk-ref" aria-pressed={compare} onClick={()=>compareTo(!compare)}>對照起初曲線</button><button type="button" data-testid="hk-reset" onClick={reset}>重設</button></div>
   </div>
  </div>
  <dl className="hk-readings"><div><dt>峰頂</dt><dd data-testid="hk-peak">{num(peak)}</dd></div><div><dt>寬度（標準差）</dt><dd data-testid="hk-width">{num(sigma)}</dd></div><div><dt>探針的溫度</dt><dd data-testid="hk-probe-value">{num(v)}</dd></div><div><dt>窗內的熱量</dt><dd data-testid="hk-mass">{num(mass)}</dd></div><div><dt>全直線的熱量</dt><dd data-testid="hk-full">1（精確）</dd></div></dl>
  <p className="hk-notes">圖只畫 −4 到 4；圖外熱量約 {num(1-windowMass.mass)}。曲線用解析式取樣；窗內積分用 512 格中點法，該讀數的絕對誤差 ≤ {(Math.ceil((error+.5e-6)*1e9)/1e9).toFixed(9)}（含顯示捨入）。這幅圖只取正時間；最初的點源不是一張有限高度的溫度圖。</p>
 </section>
}
