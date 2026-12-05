import React,{useEffect,useId,useRef,useState} from 'react';
import {angleFrom,dial,initialBall,inversion,surfaceScales,wallAngle} from './model';
const X=(s:number)=>133+70*s,Y=(s:number)=>117-70*s,edge=3.22,f=(v:number)=>String(+v.toFixed(6));
export function BallScene(){
 const [q,Q]=useState(initialBall.q),[theta,A]=useState(initialBall.degrees),[R,scale]=useState(initialBall.R),[k,K]=useState(1),[run,play]=useState(false),[reduced,reduce]=useState(false);
 const p=inversion(R,q,theta),uid='bl'+useId().replace(/[^a-zA-Z0-9_-]/g,''),drag=useRef<null|{id:number;part:'probe'|'wall';offset:number}>(null),clock=useRef(1);
 const setK=(v:number)=>{clock.current=v;K(v)},stop=()=>play(false),reset=()=>{stop();Q(.5);A(90);scale(1);setK(1);};
 const setQ=(v:number)=>{stop();Q(dial(v));setK(1)},setAngle=(v:number)=>{stop();A(wallAngle(Math.round(v)));};
 useEffect(()=>{const pref=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>{reduce(pref.matches);if(pref.matches)stop()},hide=()=>{if(document.hidden)stop()};sync();pref.addEventListener('change',sync);document.addEventListener('visibilitychange',hide);window.addEventListener('blur',stop);
  return()=>{pref.removeEventListener('change',sync);document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',stop)}},[]);
 useEffect(()=>{if(!run)return;const from=clock.current,t0=performance.now();let raf=0;const tick=(now:number)=>{const v=Math.max(q,from-(now-t0)*(1-q)/1400);setK(v);if(v<=q)stop();else raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[run,q]);
 const animate=()=>{if(q===0)return;if(run){stop();return;}if(reduced){setK(k===q?1:q);return;}if(k<=q)setK(1);play(true);};
 const loc=(e:React.PointerEvent<SVGSVGElement>)=>{const s=e.currentTarget,m=s.getScreenCTM();if(!m)return null;const pt=s.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const z=pt.matrixTransform(m.inverse());return [(z.x-133)/70,(117-z.y)/70]};
 function down(e:React.PointerEvent<SVGSVGElement>){
  if(!e.isPrimary||e.button!==0||drag.current||!(e.target instanceof Element))return;const z=loc(e);if(!z)return;
  let part=e.target.closest('[data-handle]')?.getAttribute('data-handle');const dist=Math.hypot(z[0],z[1]),dp=Math.hypot(z[0]-q,z[1]),dw=Math.hypot(z[0]-p.c,z[1]-p.s);let pick:'probe'|'wall';
  if(part&&dp<.21&&dw<.21)part=dp<dw?'probe':'wall';
  if(part==='wall'||(!part&&Math.abs(dist-1)<.16))pick='wall';else if(part==='probe'||(!part&&Math.abs(z[1])<.18&&z[0]>=0&&z[0]<=.90))pick='probe';else return;
  drag.current={id:e.pointerId,part:pick,offset:part?(pick==='probe'?q-z[0]:theta-angleFrom(z[0],z[1],theta)):0};stop();e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
  if(!part){if(pick==='wall')setAngle(angleFrom(z[0],z[1],theta));else setQ(z[0]);}
 }
 function move(e:React.PointerEvent<SVGSVGElement>){const c=drag.current,z=loc(e);if(!c||e.pointerId!==c.id||!z)return;if(c.part==='wall'){if(Math.hypot(...z)>.02)setAngle(angleFrom(z[0],z[1],theta)+c.offset);}else setQ(z[0]+c.offset);e.preventDefault();}
 function end(e:React.PointerEvent<SVGSVGElement>,commit:boolean){if(drag.current?.id!==e.pointerId)return;if(commit)move(e);drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}
 function keys(e:React.KeyboardEvent<SVGElement>,isWall:boolean){let v=isWall?theta:q,inc=isWall?5:.05;switch(e.key){case 'ArrowRight':case 'ArrowUp':v+=inc;break;case 'ArrowLeft':case 'ArrowDown':v-=inc;break;case 'Home':v=0;break;case 'End':v=isWall?359:.9;break;default:return;}e.preventDefault();if(isWall)setAngle(v);else setQ(v);}
 const dual=q===0?null:1/q,off=dual!==null&&dual>edge,ex=dual===null?0:Math.min(edge,dual),ey=off?p.s*(1-(edge-p.c)/(dual!-p.c)):0;
 const rulerEnd=(n:number)=>22+79*Math.min(4,n),multiplied=p.raw===null?null:k*p.raw;
 const gauge=(n:number,y:number,cls:string)=><g><path className={cls} d={'M22 '+y+'H'+rulerEnd(n)} /><circle className={cls} cx={rulerEnd(n)} cy={y} r="3"/>{n>4&&<text x="345" y={y+4}>→</text>}</g>;
 return <section className="bl-scene" aria-labelledby="bl-lab-heading"><header><small>幾何實驗 ／ 圓的反演</small><h2 id="bl-lab-heading" tabIndex={-1}>一根線要縮成幾倍，才能跟另一根一樣長？</h2><p>沿水平線拖動實心點，再把牆上的菱形移到別處。猜猜看，需要的倍率會跟著菱形改變嗎？</p></header>
 <figure><svg viewBox="0 0 380 220" data-testid="bl-map" role="group" aria-label="球的平面截面，圓內測點和圓外反演點到同一個牆點的兩條線段" onPointerDown={down} onPointerMove={move} onPointerUp={e=>end(e,true)} onPointerCancel={e=>end(e,false)} onLostPointerCapture={e=>end(e,false)}>
  <defs><pattern id={uid} width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" className="bl-grain"/></pattern></defs>
  <rect width="380" height="220" rx="8" className="bl-floor"/><circle cx={X(0)} cy={Y(0)} r="70" className="bl-disk"/><circle cx={X(0)} cy={Y(0)} r="70" fill={'url(#'+uid+')'}/>
  <path d="M38 117h319" className="bl-axis"/>{[-1,0,1,2,3].map(i=><g key={i}><path d={'M'+X(i)+' 114v6'} className="bl-axis"/><text x={X(i)} y="205" textAnchor="middle">{i}</text></g>)}
  {dual!==null&&<path d={'M'+X(p.c)+' '+Y(p.s)+'L'+X(ex)+' '+Y(ey)} className="bl-far"/>}
  <path d={'M'+X(p.c)+' '+Y(p.s)+' L'+X(q)+' '+Y(0)} className="bl-near"/>
  {dual!==null&&!off&&<g transform={'translate('+X(dual)+' 117)'} data-testid="bl-dual"><rect x="-4" y="-4" width="8" height="8" className="bl-dual-dot"/><text x="0" y="21" textAnchor="middle">反演點</text></g>}
  {off&&<g><path d={'M'+(X(edge)-6)+' '+(Y(ey)-3)+'l6 3 -6 3'} className="bl-far"/><text x="352" y="27" textAnchor="end">反演點在圖外 →</text></g>}
  {q===0&&<text x="352" y="27" textAnchor="end">中心沒有反演點</text>}
  <g data-handle="probe" data-testid="bl-probe" role="slider" aria-label="內點到中心的距離，以半徑為單位" aria-valuemin={0} aria-valuemax={.9} aria-valuenow={q} tabIndex={0} transform={'translate('+X(q)+' 117)'} onKeyDown={e=>keys(e,false)}><circle r="15" fill="transparent"/><circle r="5" className="bl-probe-dot"/><text x="0" y="-12" textAnchor="middle">x</text></g>
  <g data-handle="wall" data-testid="bl-wall" role="slider" aria-label="牆點角度" aria-valuemin={0} aria-valuemax={359} aria-valuenow={theta} tabIndex={0} transform={'translate('+X(p.c)+' '+Y(p.s)+')'} onKeyDown={e=>keys(e,true)}><circle r="14" fill="transparent"/><path d="M0 -5l5 5 -5 5 -5 -5Z" className="bl-wall-dot"/><text x={p.c>.85?0:11} y={p.s<-.7?13:-8}>y</text></g>
 </svg><figcaption>圓半徑為 R。橫軸以 R 為一單位；虛線連向反演點，實線連向圓內的 x。箭頭只標方向，不是把遠點截成有限座標。</figcaption></figure>
 <div className="bl-controls"><label>內點相對半徑 q = {q}<input data-testid="bl-q" type="range" min="0" max=".9" step=".01" value={q} onChange={e=>setQ(+e.target.value)}/></label>
 <label>牆點 θ = {theta}°<input data-testid="bl-angle" type="range" min="0" max="359" step="1" value={theta} onChange={e=>setAngle(+e.target.value)}/></label>
 <label>實際半徑 R <select data-testid="bl-R" value={R} onChange={e=>{stop();scale(+e.target.value)}}>{surfaceScales.map(v=><option key={v} value={v}>{v}</option>)}</select></label></div>
 <div className="bl-ruler"><h3>把兩根線攤在同一把尺上</h3><svg viewBox="0 0 380 105" role="img" data-testid="bl-ruler" aria-label="實際長度尺，範圍零到四。上方近線，下方是乘上目前倍率的遠線。">
  {[0,1,2,3,4].map(s=><g key={s}><path d={'M'+rulerEnd(s)+' 8v71'} className="bl-grid"/><text x={rulerEnd(s)} y="99" textAnchor="middle">{s}</text></g>)}{gauge(p.d,28,'bl-near')}{multiplied!==null&&gauge(multiplied,61,'bl-far')}</svg>
 <p>近線 <strong data-testid="bl-near">{f(p.d)}</strong>；反演點的線 <strong data-testid="bl-raw">{p.raw===null?'無有限反演點':f(p.raw)}</strong>。{multiplied!==null?<>目前乘 <b data-testid="bl-factor">{f(k)}</b>，結果 <b data-testid="bl-product">{f(multiplied)}</b>。</>:'中心改用極限公式，不把零乘上無窮大。'} 尺上超過 4 的長度用箭頭標示。</p>
 <div className="bl-actions"><button type="button" data-testid="bl-match" aria-pressed={run} disabled={q===0} onClick={animate}>{reduced?(k===q?'還原長線':'對齊兩線'):run?'暫停':k<=q?'重播縮放':'把長線縮成 q 倍'}</button>
 <button type="button" data-testid="bl-finish" disabled={q===0} onClick={()=>{stop();setK(q)}}>直接對齊</button><button type="button" data-testid="bl-center" onClick={()=>setQ(0)}>測中心</button></div></div>
 <details className="bl-result"><summary>同一個幾何關係，怎麼給出牆的權重？</summary>
 <p>在二維圓內，以每單位牆長計的權重是 (R²−|x|²)/(2πR|y−x|²)，此點為 <strong data-testid="bl-density">{f(p.density)}</strong>。以每弧度計則為 <b data-testid="bl-angular">{f(p.angular)}</b>，兩者差一個 R。改 R 時圖仍以半徑為單位，但尺上的長度和每單位牆長的權重會變。</p>
 <p>原創邊界資料 g(θ)=cos(2θ)，菱形讀到 <b data-testid="bl-g">{f(p.datum)}</b>。把全圈權重與資料積分後，這個水平軸測點的真值為 <b data-testid="bl-u">{f(p.value)}</b>：因為 (x₁²−x₂²)/R² 是具有這一邊值的調和函數。本圖只讓觀測點沿半徑移動，不是假設所有調和函數都徑向對稱。</p>
 <p>反演距離的數值 <span data-testid="bl-inverse">{p.image===null?'不存在':f(p.image)}</span>；兩條真實距離只在把遠線乘 q 後恆等。中心公式取極限；探針不會放到牆上，拖到最右不是到達邊界極限。</p></details>
 <button type="button" data-testid="bl-reset" onClick={reset}>重置實驗</button></section>;
}
