import React,{useRef,useState} from 'react';
import {clamp,initial,initialDelta,kernel,place,solution,tent,windowWeights} from './model';
import type {Probe} from './model';
const X=(s:number)=>200+49*s,Y=(h:number)=>126-49*h;
const ct=(s:number,h:number)=>'translate('+X(s)+' '+Y(h)+')';
const n=(v:number,d=4)=>(Math.abs(v)<.5*10**-d?0:v).toFixed(d);
const bottom=121,top=18,scale=(u:number)=>bottom-(bottom-top)*u/2.6;
const ticks=[-3,-2,-1,0,1,2,3],PLOT=3.25;
type What='probe'|'delta';type Drag={id:number;which:What;offset:Probe};
function curve(q:Probe,lo:number,hi:number){
  const grid=Array.from({length:261},(_,i)=>lo+(hi-lo)*i/260);
  if(q.a>lo&&q.a<hi)grid.push(q.a);
  return grid.sort((a,b)=>a-b).map((s,i)=>(i?'L':'M')+X(s)+' '+scale(kernel(s,q))).join(' ');
}
function tentPath(){
  return [-PLOT,-1,0,1,PLOT].map((s,i)=>(i?'L':'M')+X(s)+' '+(bottom-50*tent(s))).join(' ');
}

export function HalfspaceScene(){
  const [q,setQ]=useState<Probe>(initial),[d,setD]=useState(initialDelta),ref=useRef<Drag|null>(null);
  const {a,h}=q,w=h>0?windowWeights(h,d):null,peak=h>0?kernel(a,q):null,u=solution(q),g=tent(a);
  function sd(v:number){setD(clamp(v,.125,1.5));}
  function set(a1:number,h1:number){setQ(place(a1,h1));}
  function pos(e:React.PointerEvent<SVGSVGElement>){
    const svg=e.currentTarget,m=svg.getScreenCTM();if(!m)return null;
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const v=p.matrixTransform(m.inverse());
    return {a:(v.x-200)/49,h:(126-v.y)/49};
  }
  function apply(which:What,p:Probe){if(which==='delta')sd(p.a-a);else set(p.a,p.h);}
  function down(e:React.PointerEvent<SVGSVGElement>){
    if(!e.isPrimary||e.button!==0||ref.current)return;const p=pos(e);if(!p)return;
    const tagged=(e.target as Element).closest('[data-handle]')?.getAttribute('data-handle');
    const probeDist=Math.hypot(p.a-a,p.h-h),gripDist=Math.hypot(p.a-a-d,p.h);
    const which:What=tagged&&probeDist<.24&&gripDist<.24?(probeDist<=gripDist?'probe':'delta'):tagged==='delta'?'delta':'probe';
    if(!tagged&&(p.h<-.15||Math.abs(p.a)>2.4))return;
    const offset=tagged?{a:(which==='delta'?a+d:a)-p.a,h:(which==='delta'?0:h)-p.h}:{a:0,h:0};
    ref.current={id:e.pointerId,which,offset};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
    if(!tagged)apply(which,p);
  }
  function move(e:React.PointerEvent<SVGSVGElement>){
    const r=ref.current,p=pos(e);if(!r||e.pointerId!==r.id||!p)return;apply(r.which,{a:p.a+r.offset.a,h:p.h+r.offset.h});
  }
  function up(e:React.PointerEvent<SVGSVGElement>){if(ref.current?.id!==e.pointerId)return;move(e);ref.current=null;}
  function key(e:React.KeyboardEvent<SVGGElement>,kind:What){
    const step=e.shiftKey?.25:.125,delta:Record<string,number[]>={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
    if(!delta[e.key])return;e.preventDefault();const [dx,dy]=delta[e.key];
    if(kind==='delta')sd(d+step*(dx+dy));else set(a+step*dx,h+step*dy);
  }
  function sliderKey(e:React.KeyboardEvent<HTMLInputElement>,kind:'a'|'h'|'delta'){
    const cur=kind==='a'?a:kind==='h'?h:d,lo=kind==='a'?-1.5:kind==='h'?0:.125;
    const step=kind==='h'?.125:.025,large=.25;
    let v:number;
    switch(e.key){
      case 'Home':v=lo;break;case 'End':v=1.5;break;
      case 'PageUp':v=cur+large;break;case 'PageDown':v=cur-large;break;
      case 'ArrowUp':case 'ArrowRight':v=cur+(e.shiftKey?large:step);break;
      case 'ArrowDown':case 'ArrowLeft':v=cur-(e.shiftKey?large:step);break;
      default:return;
    }
    e.preventDefault();
    if(kind==='a')set(v,h);else if(kind==='delta')sd(v);else set(a,v);
  }
  const wrap=(v:number|null)=>(v===null?'不適用':n(v,6));
  return <section className="hs-lab" aria-labelledby="hs-lab-heading">
    <header><small>鏡像實驗 · 上半平面</small><h2 id="hs-lab-heading" tabIndex={-1}>靠近一扇窗，就幾乎只看見它嗎？</h2>
      <p>試著把探針往牆邊拖。先不改窗口的寬度：留在窗外的影響會怎樣？</p></header>
    <div className="hs-spread">
    <figure><div className="hs-cap"><strong>① 移動探針</strong><span>位置圖 · 兩軸同尺度</span></div>
      <svg viewBox="0 0 400 260" data-testid="hs-map" role="group" aria-label="拖上半平面內的探針，或拖窗右端改寬度"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{ref.current=null;}} onLostPointerCapture={()=>{ref.current=null;}}>
        <rect x="0" y="0" width="400" height="126" className="hs-upper"/><rect x="0" y="126" width="400" height="134" className="hs-lower"/>
        {[-1,1].map(k=><line key={k} x1="30" x2="370" y1={Y(k)} y2={Y(k)} className="hs-grid"/>)}
        <path d="M25 126h350" className="hs-wall"/>{ticks.map(s=><g key={s}><path d={'M '+X(s)+' 125v4'} className="hs-wall"/><text x={X(s)} y="146" textAnchor="middle" className="hs-tick">{s}</text></g>)}
        <text x="13" y="21" className="hs-note-svg">上半平面 · 求解區</text><text x="13" y="246" className="hs-note-svg">牆外 · 鏡像只用來建構公式</text>
        <path d={'M '+X(a)+' '+Y(h)+' V '+Y(-h)} className="hs-mirror-line"/>
        <line x1={X(a-d)} x2={X(a+d)} y1="126" y2="126" className="hs-window"/>
        <path d={'M '+X(a-d)+' 120v12'} className="hs-window-edge"/>
        <g data-testid="hs-image" transform={ct(a,-h)} className="hs-reflection"><circle r="7"/>{h>0&&<text x="10" y="15" className="hs-marker-text">鏡像</text>}</g>
        <g data-testid="hs-probe" data-handle="probe" transform={ct(a,h)} className="hs-handle" tabIndex={0} role="group"
          aria-label={'探針，水平 '+n(a,2)+' 高 '+n(h,2)+'，方向鍵移動'} onKeyDown={e=>key(e,'probe')}>
          <circle r="13" className="hs-hit"/><circle r="7" className="hs-pupil"/><circle r="2" className="hs-dot"/>
          <text x="10" y="-9" className="hs-marker-text">{h>0?'探針':'邊界點'}</text></g>
        <g data-testid="hs-delta-grip" data-handle="delta" transform={ct(a+d,0)} className="hs-handle" tabIndex={0} role="group"
          aria-label={'窗口右端，左右鍵改半寬；目前 '+n(d,3)} onKeyDown={e=>key(e,'delta')}><circle r="12" className="hs-hit"/>
          <rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" className="hs-knob"/></g>
      </svg><figcaption>圓點是探針；方形把手拉寬整個窗口。虛線鏡像關於牆對稱，不是下半平面的溫度讀數。</figcaption>
    </figure>
    <figure><div className="hs-cap"><strong>② 窗口接到多少？</strong><span>密度圖 · 固定縱軸 0–2.6</span></div>
      <svg viewBox="0 0 400 158" data-testid="hs-curve" role="img" aria-label={h>0?'可見窗口內的核曲線面積，只有陰影內為所選窗口':'邊界不畫密度曲線'}>
        {[0,1,2,2.6].map(v=><g key={v}><line x1={X(-PLOT)} x2={X(PLOT)} y1={scale(v)} y2={scale(v)} className="hs-grid"/><text x={X(-PLOT)-4} y={scale(v)+3} textAnchor="end" className="hs-tick">{v}</text></g>)}
        {h>0?<><path d={'M'+X(a-d)+' '+bottom+' '+curve(q,a-d,a+d).replace(/^M/,'L')+' L '+X(a+d)+' '+bottom+'Z'} className="hs-shade"/>
          <path d={curve(q,-PLOT,PLOT)} className="hs-density"/><circle cx={X(a)} cy={scale(peak!)} r="3.4" className="hs-tip"/></>:
          <text x="200" y="78" textAnchor="middle" className="hs-marker-text">h = 0：讀邊界，不畫核</text>}
        {ticks.map(s=><text key={s} x={X(s)} y="141" textAnchor="middle" className="hs-tick">{s}</text>)}
      </svg><figcaption>曲線是每單位長度的權重，而不是溫度。陰影是選中窗口的面積；兩側尾巴一直延伸到圖外。</figcaption>
      <div className="hs-weights"><div><span>核峰高</span><b data-testid="hs-peak">{wrap(peak)}</b></div>
        <div><span>窗內質量</span><b data-testid="hs-window-mass">{wrap(w?.inside??null)}</b></div><div><span>全部窗外</span><b data-testid="hs-tail-mass">{wrap(w?.outside??null)}</b></div>
      </div>{w&&<div className="hs-share" aria-label="全線質量為一，實色部分是窗內佔比"><i style={{width:(100*w.inside)+'%'}}/></div>}
    </figure></div>
    <div className="hs-controls"><label>水平 a <b>{n(a,3)}</b><input data-testid="hs-a" aria-label="水平位置 a" type="range" min="-1.5" max="1.5" step="any" value={a} onChange={e=>set(+e.target.value,h)} onKeyDown={e=>sliderKey(e,'a')}/></label>
      <label>離牆高度 h <b>{n(h,3)}</b><input data-testid="hs-h" aria-label="離牆高度 h" type="range" min="0" max="1.5" step="any" value={h} onChange={e=>set(a,+e.target.value)} onKeyDown={e=>sliderKey(e,'h')}/></label>
      <label>窗的半寬 δ <b>{n(d,3)}</b><input data-testid="hs-delta" aria-label="窗口半寬 δ" type="range" min=".125" max="1.5" step="any" value={d} onChange={e=>sd(+e.target.value)} onKeyDown={e=>sliderKey(e,'delta')}/></label></div>
    <div className="hs-buttons"><button data-testid="hs-boundary" type="button" onClick={()=>set(a,0)}>抵達牆面</button><button data-testid="hs-interior" type="button" onClick={()=>set(a,1)}>退到高度 1</button></div>
    <div className="hs-tent-panel"><div><strong>牆上的帳篷形溫度</strong><p>只有 −1 到 1 之間不是零。探針在室內時，讀到的是整條牆的加權平均，不只來自這扇窗。</p>
      <div className="hs-temperatures"><span>正下方的牆 g(a) <b data-testid="hs-g">{n(g,6)}</b></span><span>{h>0?'室內讀數':'邊界延拓'} u <b data-testid="hs-u">{n(u,6)}</b></span></div></div>
      <svg viewBox="0 48 400 104" role="img" aria-label="帳篷形邊界溫度，圓點為當前正下方牆溫，菱形為探針讀數，兩者使用同一溫度尺">
        <line x1={X(-PLOT)} x2={X(PLOT)} y1={bottom} y2={bottom} className="hs-wall"/><path d={tentPath()} className="hs-tent"/>
        <line x1={X(a)} x2={X(a)} y1={bottom-50*g} y2={bottom-50*u} className="hs-mirror-line"/>
        <circle cx={X(a)} cy={bottom-50*g} r="5.3" className="hs-pupil"/><path transform={'translate('+X(a)+' '+(bottom-50*u)+')'} d="M0 -3.5 3.5 0 0 3.5 -3.5 0Z" className="hs-knob"/>
        <text x="200" y="146" textAnchor="middle" className="hs-tick">不同於上方的權重尺：這裡量溫度（○ 牆；◆ 探針）</text>
      </svg></div>
    <footer><span>{h===0?'h = 0 時直接使用連續邊值 g(a)，不能把零代入室內核。':'正高度可調 0.125–1.5，另可直接抵達 h = 0。拖動或使用方向鍵；Shift 加大步幅。'}</span>
      <button data-testid="hs-reset" type="button" onClick={()=>{setQ(initial);setD(initialDelta);}}>重設實驗</button></footer>
  </section>;
}
