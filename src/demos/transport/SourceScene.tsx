import React,{useRef,useState} from 'react';
import {clamp,initialEnd,place,rate,readSource,walk} from './source';
import type {End} from './source';
const X=(z:number)=>45+60*(z+3),Y=(s:number)=>190-74*s,T=(s:number)=>45+150*s,Q=(q:number)=>137-88*q;
const tr=(x:number,y:number)=>'translate('+x+' '+y+')';
const n=(v:number,k=3)=>v===0?(0).toFixed(k):Math.abs(v)<.5*10**-k?v.toExponential(2):v.toFixed(k);
function curve(a:number,start:number,stop:number,on:boolean){
  const ss=Array.from({length:101},(_,i)=>start+(stop-start)*i/100);
  for(const s of [-a,.5-a,1-a])if(s>start&&s<stop)ss.push(s);
  return ss.sort((x,y)=>x-y).map((s,i)=>(i?'L':'M')+T(s)+' '+Q(rate(a+s,on))).join(' ');
}
type E=React.PointerEvent<SVGSVGElement>;
function coords(e:E){
  const svg=e.currentTarget,mt=svg.getScreenCTM();if(!mt)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  return p.matrixTransform(mt.inverse());
}
function slider(e:React.KeyboardEvent,cur:number,min:number,max:number,cb:(v:number)=>void){
  let v:number;const step=e.shiftKey?.25:.05;
  switch(e.key){case 'Home':v=min;break;case 'End':v=max;break;case 'ArrowUp':case 'ArrowRight':v=cur+step;break;
    case 'ArrowDown':case 'ArrowLeft':v=cur-step;break;case 'PageUp':v=cur+.25;break;case 'PageDown':v=cur-.25;break;default:return;}
  e.preventDefault();cb(clamp(Math.round(v*1e12)/1e12,min,max));
}
export function SourceScene(){
  const [end,setEnd]=useState<End>(initialEnd),[on,enable]=useState(true),drag=useRef<{id:number;dx:number;dt:number}|null>(null);
  const r=readSource(end,on),{x,t,a}=r,next=walk(end,.25),prev=walk(end,-.25);
  function down(e:E){if(!e.isPrimary||e.button!==0||drag.current)return;const p=coords(e);if(!p)return;
    const handle=!!(e.target as Element).closest('[data-src-drag]');
    if(!handle&&(p.x<X(-1)-2||p.x>X(2)+2||p.y<Y(2)-2||p.y>Y(0)+2))return;
    const z=(p.x-45)/60-3,s=(190-p.y)/74;drag.current={id:e.pointerId,dx:handle?x-z:0,dt:handle?t-s:0};
    e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();if(!handle)setEnd(place(z,s));
  }
  function move(e:E){const d=drag.current,p=coords(e);if(!p||!d||d.id!==e.pointerId)return;
    setEnd(place((p.x-45)/60-3+d.dx,(190-p.y)/74+d.dt));}
  function up(e:E){if(drag.current?.id===e.pointerId){move(e);drag.current=null;}}
  function pointKey(e:React.KeyboardEvent){const dirs:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    if(!dirs[e.key])return;e.preventDefault();const [d,k]=dirs[e.key],step=e.shiftKey?.25:.05;setEnd(place(x+d*step,t+k*step));}
  return <section className="src-lab" aria-labelledby="src-lab-heading">
    <header><small>有源輸送 · 跟著同一團水</small><h2 id="src-lab-heading" tabIndex={-1}>離開加料站，水裡還留著多少染料？</h2>
      <p>水以固定速度 1 向右流。預設終點在加料站外。這團水現在帶著的染料，有多少是在路上拿到的？</p></header>
    <div className="src-pair"><figure><div className="src-cap"><b>① 從終點往回追</b><span>橫軸位置 z · 縱軸時間 s</span></div>
      <svg data-testid="src-map" viewBox="0 0 380 238" role="group" aria-label="位置與時間圖：拖黑圈改變觀測終點" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}>
        <rect x={X(0)} y={Y(2)} width="60" height="148" className="src-station"/>
        {on&&Array.from({length:30},(_,i)=><rect key={i} x={X(i/30)} y={Y(2)} width="2.08" height="148" fill="var(--accent)" opacity={.45*rate((i+.5)/30)}/>)}
        {[-3,-2,-1,0,1,2].map(z=><g key={z}><line x1={X(z)} x2={X(z)} y1={Y(0)} y2={Y(2)} className="src-grid"/>
          <text x={X(z)} y="210" textAnchor="middle">{z}</text></g>)}
        {[0,.5,1,1.5,2].map(s=><g key={s}><line x1={X(-3)} x2={X(2)} y1={Y(s)} y2={Y(s)} className="src-grid"/>
          <text x="33" y={Y(s)+3} textAnchor="end">{s}</text></g>)}
        <text x={X(.5)} y="31" textAnchor="middle" className="src-anno">{on?'固定加料站':'加料站已關'}</text><path d={'M'+X(-3)+' '+Y(0)+'H'+X(2)} className="src-axis"/>
        <line x1={X(a)} x2={X(x)} y1={Y(0)} y2={Y(t)} className="src-route"/>
        {on&&r.leave>r.enter&&<line x1={X(a+r.enter)} x2={X(a+r.leave)} y1={Y(r.enter)} y2={Y(r.leave)} className="src-wet"/>}
        <g transform={tr(X(a),Y(0))} data-testid="src-foot"><rect x="-4" y="-4" width="8" height="8" className="src-square"/></g>
        <g transform={tr(X(x),Y(t))} data-testid="src-end" data-src-drag="end" tabIndex={0} role="group" aria-label={'觀測終點，位置 '+n(x,2)+'、時間 '+n(t,2)+'；方向鍵調整'} onKeyDown={pointKey}>
          <circle r="14" className="src-hit"/><circle r="7" className="src-end"/><circle r="2.4" className="src-center"/></g>
        <text x="190" y="231" textAnchor="middle">底部方塊＝出發位置 a　·　圓圈＝觀測終點</text>
      </svg><figcaption>沿斜線讀取同一團水的位置 z = a + s。底色是加料率，不是水中濃度；路線加粗處才是途中經過加料站的那一段。</figcaption></figure>
    <figure><div className="src-cap"><b>② 把走過的路攤成時間</b><span>橫軸時間 s · 縱軸加料率 f</span></div>
      <svg data-testid="src-rate-plot" viewBox="0 0 380 190" role="img" aria-label="沿這條路徑的即時加料率；到目前時刻之前的陰影面積是累積量">
        {[0,.5,1].map(q=><g key={q}><line x1={T(0)} x2={T(2)} y1={Q(q)} y2={Q(q)} className="src-grid"/>
          <text x="32" y={Q(q)+3} textAnchor="end">{q}</text></g>)}
        {[0,.5,1,1.5,2].map(s=><g key={s}><line x1={T(s)} x2={T(s)} y1={Q(0)} y2={Q(1)} className="src-grid"/>
          <text x={T(s)} y="157" textAnchor="middle">{s}</text></g>)}
        <path data-testid="src-area" d={'M'+T(0)+' '+Q(0)+' '+curve(a,0,t,on).replace(/^M/,'L')+' L'+T(t)+' '+Q(0)+'Z'} className="src-area"/>
        <path d={curve(a,t,2,on)} className="src-future"/><path d={curve(a,0,t,on)} className="src-rate"/>
        <line x1={T(t)} x2={T(t)} y1={Q(1)+2} y2={Q(0)} className="src-now"/><circle data-testid="src-rate-dot" cx={T(t)} cy={Q(r.currentRate)} r="4" className="src-end"/>
        <text x="190" y="181" textAnchor="middle">實線：已走過　·　點線：沿原路繼續走</text>
      </svg><figcaption>圓點的高度是「現在每單位時間加多少」；陰影面積才是「一路總共加多少」。兩圖的時間範圍固定為 0–2。</figcaption></figure></div>
    <div className="src-controls"><label>終點位置 x <b>{n(x)}</b><input data-testid="src-x" type="range" aria-label="終點位置 x" min="-1" max="2" step="any" value={x}
      onChange={e=>setEnd(place(+e.target.value,t))} onKeyDown={e=>slider(e,x,-1,2,v=>setEnd(place(v,t)))}/></label>
      <label>觀測時間 t <b>{n(t)}</b><input data-testid="src-t" type="range" aria-label="觀測時間 t" min="0" max="2" step="any" value={t}
        onChange={e=>setEnd(place(x,+e.target.value))} onKeyDown={e=>slider(e,t,0,2,v=>setEnd(place(x,v)))}/></label></div>
    <div className="src-buttons"><button type="button" aria-pressed={on} aria-label="比較兩趟實驗：整趟開啟加料站" data-testid="src-toggle" onClick={()=>enable(!on)}>{on?'比較：整趟都不加料':'比較：整趟都開加料站'}</button>
      <button type="button" data-testid="src-prev" disabled={Math.abs(prev.t-t)<1e-12} onClick={()=>setEnd(prev)}>沿同一條線退一步</button>
      <button type="button" data-testid="src-next" disabled={Math.abs(next.t-t)<1e-12} onClick={()=>setEnd(next)}>沿同一條線進一步</button></div>
    <p className="src-case">目前看的是「{on?'加料站整趟都開':'加料站整趟都關'}」這次實驗。切換是在比較兩趟，不是現在關站就把先前的染料拿走。</p>
    <div className="src-sum"><span>出發時已有 <b data-testid="src-initial">{n(r.initial,6)}</b></span><i>＋</i>
      <span>路上累積 <b data-testid="src-added">{n(r.added,6)}</b></span><i>＝</i><span>終點濃度 <b data-testid="src-total">{n(r.total,6)}</b></span></div>
    <details><summary>這些數字怎麼算？</summary><p>初值 g(a) = exp(−a²)，出發位置 a = x − t。站內 0 &lt; z &lt; 1 的加料率為 16z²(1−z)²，站外為 0。把 f(a+s) 從 s = 0 積到 t，再加回 g(a)。圖的折線是函數取樣；讀數使用精確多項式積分，不是數圖上的像素。</p></details>
    <footer><span>可在圖上拖圓圈或按方向鍵。左右改位置、上下改時間；按「沿同一條線」則保留出發位置。</span><button type="button" data-testid="src-reset" onClick={()=>{setEnd(initialEnd);enable(true);}}>重設實驗</button></footer>
  </section>;
}
