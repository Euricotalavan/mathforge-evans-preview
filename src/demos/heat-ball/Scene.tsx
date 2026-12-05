import React,{useMemo,useRef,useState} from 'react';
import {averages,clamp,depth,initialRatio,relativeWeight,section} from './model';
const X=(y:number)=>190+370*y,Y=(age:number)=>43+970*age,Q=(v:number)=>145-89*v,G=(v:number)=>48+279*v/.125;
const path=(ps:number[][])=>ps.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' '),tr=(x:number,y:number)=>'translate('+x+' '+y+')';
const units=(v:number)=>v===0?'0':Math.abs(v)<.001?v.toExponential(6):v.toPrecision(7);
function keys(e:React.KeyboardEvent,v:number,lo:number,hi:number,cb:(n:number)=>void,step=.025){let z:number;const d=e.shiftKey?step*4:step;
  switch(e.key){case 'Home':z=lo;break;case 'End':z=hi;break;case 'ArrowUp':case 'ArrowRight':z=v+d;break;case 'ArrowDown':case 'ArrowLeft':z=v-d;break;
    case 'PageUp':z=v+step*4;break;case 'PageDown':z=v-step*4;break;default:return;}e.preventDefault();cb(clamp(Math.round(z*1e12)/1e12,lo,hi));}
function lens(r:number){const T=depth(r),series=(lo:number,hi:number,N:number)=>Array.from({length:N+1},(_,j)=>{const q=lo+(hi-lo)*j/N,age=T*Math.exp(-q*q);return {age,b:Math.sqrt(2*age)*q};});
  const pts=series(0,7,100),hot=series(1,7,72);
  const outline=path([[X(0),Y(0)],...pts.map(p=>[X(p.b),Y(p.age)]).reverse(),...pts.map(p=>[X(-p.b),Y(p.age)])])+'Z';
  const side=(sign:number)=>path([[X(0),Y(0)],...hot.map(p=>[X(sign*p.b),Y(p.age)]).reverse(),...hot.map(p=>[X(sign*Math.sqrt(2*p.age)),Y(p.age)])])+'Z';
  return {outline,left:side(-1),right:side(1)};}
type E=React.PointerEvent<SVGSVGElement>;
function screen(e:E){const svg=e.currentTarget,m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());}
export function HeatBallScene(){
  const [r,sr]=useState(1),[t,st]=useState(1),[l,sl]=useState(initialRatio),m=averages(r,t),s=section(r,t,l),sh=useMemo(()=>lens(r),[r]);
  const drag=useRef<{id:number;what:'r'|'l';delta:number}|null>(null);
  function apply(kind:'r'|'l',age:number){if(kind==='r')sr(clamp(Math.sqrt(4*Math.PI*Math.max(0,age)),.6,1.4));else sl(clamp(age/m.T,0,1));}
  function down(e:E){if(!e.isPrimary||e.button!==0||drag.current)return;const p=screen(e);if(!p)return;
    const tag=(e.target as Element).closest('[data-hb-handle]')?.getAttribute('data-hb-handle');
    if(!tag&&(p.x<X(-.4)||p.x>X(.4)+8||p.y<Y(0)-5||p.y>Y(m.T)+5))return;
    const what=tag==='r'?'r':'l',age=(p.y-43)/970,d=tag?(what==='r'?m.T:s.age)-age:0;drag.current={id:e.pointerId,what,delta:d};
    e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();if(!tag)apply(what,age);}
  function move(e:E){const p=screen(e),d=drag.current;if(p&&d&&d.id===e.pointerId)apply(d.what,(p.y-43)/970+d.delta);}
  function end(e:E){if(e.pointerId===drag.current?.id){move(e);drag.current=null;}}
  const profile=s.valid?path(Array.from({length:101},(_,i)=>{const z=i/50-1;return [X(s.b*z),Q(z*z)];})):'';
  return <section className="hb-lab" aria-labelledby="hb-lab-heading"><header><small>熱球 · 往過去量一次</small><h2 id="hb-lab-heading" tabIndex={-1}>為什麼不直接平均球裡的溫度？</h2>
    <p>圓點是此時此地。把下方菱形往過去拉，再看兩種平均：哪個仍對得上圓點的溫度？</p></header>
    <div className="hb-spread"><figure><div className="hb-cap"><b>① 從現在往過去取樣</b><span>水平：位置 y　向下：年齡 τ</span></div>
      <svg data-testid="hb-map" viewBox="0 0 380 246" role="group" aria-label="拖下方菱形改熱球大小，拖右側方塊選擇時間剖面" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}>
        {[0,.05,.1,.15].map(v=><g key={v}><path d={'M42 '+Y(v)+'H338'} className="hb-grid"/><text x="36" y={Y(v)+3} textAnchor="end">{v}</text></g>)}
        {[-.4,-.2,0,.2,.4].map(z=><g key={z}><path d={'M'+X(z)+' 37V203'} className="hb-grid"/><text x={X(z)} y="221" textAnchor="middle">{z}</text></g>)}
        <path d={sh.outline} className="hb-cool"/><path d={sh.left} className="hb-hot"/><path d={sh.right} className="hb-hot"/><path data-testid="hb-outline" d={sh.outline} className="hb-border"/>
        <line x1={X(-s.b)} x2={X(s.b)} y1={Y(s.age)} y2={Y(s.age)} className="hb-chord"/><line x1={X(s.b)} x2="338" y1={Y(s.age)} y2={Y(s.age)} className="hb-guide"/>
        <circle cx="190" cy="43" r="4.3" className="hb-pin"/><text x="190" y="29" textAnchor="middle">此時此地</text>
        <g data-testid="hb-oldest" data-hb-handle="r" transform={tr(190,Y(m.T))} className="hb-handle" tabIndex={0} role="group" aria-label="最深點，往下拖動放大熱球；方向鍵調半徑" onKeyDown={e=>keys(e,r,.6,1.4,sr)}>
          <circle r="13" className="hb-hit"/><path d="M0 -6 6 0 0 6 -6 0Z" className="hb-grip"/></g>
        <g data-testid="hb-slice" data-hb-handle="l" transform={tr(338,Y(s.age))} className="hb-handle" tabIndex={0} role="group" aria-label="時間剖面，沿垂直方向拖，或用方向鍵調整年齡比例" onKeyDown={e=>keys(e,l,0,1,sl)}>
          <circle r="13" className="hb-hit"/><rect x="-5" y="-5" width="10" height="10" className="hb-grip"/></g>
        <text x="190" y="240" textAnchor="middle">固定空間與年齡尺 · 不是普通的圓</text>
      </svg><figcaption>固定年齡 τ，|y| = √(2τ) 時恰與頂點同溫；切片若伸得更遠，左右兩翼便較熱（暖色），靠中心較冷。菱形是最深處，橫線是所選切片。顏色不代表權重。</figcaption></figure>
    <figure><div className="hb-cap"><b>② 同一切片，哪裡比較重？</b><span>水平：同一個位置 y</span></div>
      <svg data-testid="hb-profile" viewBox="0 0 380 200" role="img" aria-label={s.valid?'切片中的相對權重曲線，中心為零，向兩側升高':'切片退化，沒有可正規化的相對權重曲線'}>
        {[0,.5,1].map(v=><g key={v}><path d={'M42 '+Q(v)+'H338'} className="hb-grid"/><text x="35" y={Q(v)+3} textAnchor="end">{v}</text></g>)}
        {[-.4,-.2,0,.2,.4].map(z=><text key={z} x={X(z)} y="165" textAnchor="middle">{z}</text>)}
        {s.valid?<><path data-testid="hb-parabola" d={profile} className="hb-profile"/><circle cx={X(0)} cy={Q(0)} r="3.2" className="hb-grip"/>
          {[-1,1].map(sign=><circle key={sign} cx={X(sign*s.b)} cy={Q(1)} r="3.6" className="hb-pin"/>)}</>:<text x="190" y="94" textAnchor="middle" className="hb-ink">截面縮成一點，不能再按邊緣正規化</text>}
        <text x="190" y="190" textAnchor="middle">邊緣內側設為 1 · 不是跨切片的絕對密度</text>
      </svg><figcaption>固定正年齡後，相對權重是 (y/B)²，B 是半寬。它在中央為 0，到了半徑的一半只有 ¼。曲線的高度不是溫度。</figcaption></figure></div>
    <div className="hb-controls">{([['r','熱球參數 r',r,.6,1.4,sr],['lambda','年齡比例 λ',l,0,1,sl],['t','頂點時刻 t₀',t,-.25,1.25,st]] as const).map(([id,label,v,lo,hi,cb])=><label key={id}>{label}<b>{v.toFixed(3)}</b>
      <input type="range" step="any" data-testid={'hb-'+id} value={v} min={lo} max={hi} onChange={e=>cb(+e.target.value)} onKeyDown={e=>keys(e,v,lo,hi,cb)}/></label>)}</div>
    <p className="hb-key">切片年齡 τ = <b data-testid="hb-age">{units(s.age)}</b> · 半寬 B = <b data-testid="hb-halfwidth">{units(s.b)}</b> · 切片時刻 s = {units(s.time)}。</p>
    <div className="hb-read"><div><small>頂點 u(0,t₀)</small><b data-testid="hb-target">{units(m.target)}</b></div><div><small>整球 · 定理的加權平均</small><b data-testid="hb-weighted">{units(m.weighted)}</b></div><div><small>整球 · 普通平均</small><b data-testid="hb-plain">{units(m.plain)}</b></div></div>
    <svg data-testid="hb-comparison" viewBox="0 0 380 71" role="img" aria-label="與頂點溫度的差距，兩個平均值使用相同固定刻度">
      <path d="M48 34H327" className="hb-axis"/>{[0,.05,.1,.125].map(z=><g key={z}><path d={'M'+G(z)+' 30v8'} className="hb-axis"/><text x={G(z)} y="55" textAnchor="middle">{z}</text></g>)}
      <circle cx={G(0)} cy="34" r="4.6" className="hb-pin"/><path transform={tr(G(m.deficit),34)} d="M0 -5 5 0 0 5 -5 0Z" className="hb-grip"/>
      <text x="190" y="17" textAnchor="middle">比頂點低多少？　○ 加權平均　◆ 普通平均</text>
    </svg><p className="hb-key">普通平均低了 <b data-testid="hb-deficit">{units(m.deficit)}</b>。拖剖面只改觀察位置，不會改整球的平均。</p>
    <details><summary>熱球的界線、真正的權重與數值來源</summary><p>本例 u(y,s)=y²+2s 在全直線、所有時刻都解熱方程。令 T = r²/(4π) 為最大年齡；在 0 &lt; τ &lt; T 時，半寬 B = √(2τ log(T/τ))，球內滿足 |y| &lt; B。頂端、底端與外框不屬於球的內部。</p>
      <p>一維真正的時空權重是 y²/(4rτ²)，總質量 <b data-testid="hb-mass">1</b>。非退化切片中央／邊緣內側相對權重：<span data-testid="hb-center-weight">{s.valid?relativeWeight(0,s.b):'不適用'}</span> ／ <span data-testid="hb-rim-weight">{s.valid?relativeWeight(s.b,s.b):'不適用'}</span>。我們不在尖端除以零。</p>
      <p>儀表是此多項式的解析積分：加權結果是 2t₀，普通平均是 2t₀ − (8/5)T(3/5)<sup>3/2</sup>。不同半徑對同一解比較，不是用這個例子證明一般定理。繪線用 τ = T exp(−q²) 在尖端加密取樣；這個 q 不是位置。</p></details>
    <footer><span>可拖圖上的菱形或方塊，也可聚焦後用方向鍵；Shift 加大步幅。</span><button data-testid="hb-reset" type="button" onClick={()=>{sr(1);st(1);sl(initialRatio);}}>重設實驗</button></footer>
  </section>;
}
