import React,{useId,useMemo,useRef,useState} from 'react';
import {clamp,collarD,dMax,earlyAge,fmt,sample,select,tMax,tMin} from './model';
import type {Mode} from './model';
const X=(d:number)=>48+350*d,Y=(t:number)=>t===0?192:160-58*Math.log10(t/tMin);
const T=(t:number)=>48+140*Math.log10(t/tMin),M=(z:number)=>153-111*(z+42)/47;
const life=(u:number)=>tMin*10**(2*u),path=(ps:number[][])=>ps.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' '),tr=(x:number,y:number)=>'translate('+x+' '+y+')';
const edge=Array.from({length:81},(_,i)=>{const t=life(i/80);return [X(Math.sqrt(2*t)),Y(t)];});
const times=[tMin,.002,.01,.05];const names:Record<Mode,string>={free:'比對：無隔離',early:'早先時層',collar:'遠側空間環'};
function traces(d:number){
  const cross=d*d/2,breaks=cross>tMin&&cross<tMax?[tMin,cross,tMax]:[tMin,tMax];
  return breaks.slice(0,-1).map((lo,j)=>{const hi=breaks[j+1],sgn=sample(d,Math.sqrt(lo*hi)).sign;
    const pts=Array.from({length:125},(_,i)=>{const t=i===0?lo:i===124?hi:lo*(hi/lo)**(i/124);
      const s=sample(d,t),log=s.logabs;return [T(t),t===cross||log===null?M(-54):M(Math.max(-54,log))];});
    return {sgn,d:path(pts)};});
}
function keys(e:React.KeyboardEvent,v:number,lo:number,hi:number,step:number,cb:(v:number)=>void){let z:number;const k=e.shiftKey?step*5:step;
  switch(e.key){case 'Home':z=lo;break;case 'End':z=hi;break;case 'ArrowRight':case 'ArrowUp':z=v+k;break;case 'ArrowLeft':case 'ArrowDown':z=v-k;break;
    case 'PageUp':z=v+5*step;break;case 'PageDown':z=v-5*step;break;default:return;}e.preventDefault();cb(clamp(Math.round(z*1e12)/1e12,lo,hi));}
type E=React.PointerEvent<SVGSVGElement>;
function pos(e:E){const el=e.currentTarget,m=el.getScreenCTM();if(!m)return null;const p=el.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());}
const getTime=(y:number)=>y>=176?0:clamp(tMin*10**((160-y)/58),tMin,tMax);
export function HeatCutoffScene(){
  const [mode,choose]=useState<Mode>('free'),[p,setP]=useState({d:0,t:tMin}),drag=useRef<{id:number;offX:number;offY:number}|null>(null),id='ct'+useId().replace(/[^a-zA-Z0-9]/g,'');
  const {d,t}=p,m=sample(d,t),curves=useMemo(()=>traces(d),[d]),lowD=mode==='collar'?collarD:0,lowT=mode==='early'?earlyAge:0;
  const change=(z:number,age:number)=>setP(select(mode,z,age)),sw=(k:Mode)=>{choose(k);setP(select(k,d,t));};
  function start(e:E){if(!e.isPrimary||e.button!==0||drag.current)return;const q=pos(e);if(!q)return;
    const src=!!(e.target as Element).closest('[data-ct-grip]');if(!src&&(q.x<40||q.x>336||q.y<37||q.y>201))return;
    drag.current={id:e.pointerId,offX:src?X(d)-q.x:0,offY:src?Y(t)-q.y:0};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();if(!src)change((q.x-48)/350,getTime(q.y));}
  function move(e:E){const q=pos(e),k=drag.current;if(q&&k?.id===e.pointerId)change((q.x+k.offX-48)/350,getTime(q.y+k.offY));}
  function end(e:E){if(drag.current?.id===e.pointerId){move(e);drag.current=null;}}
  function key(e:React.KeyboardEvent){const ds:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    if(!ds[e.key])return;e.preventDefault();const [dx,dy]=ds[e.key],k=e.shiftKey?5:1;change(d+dx*.01*k,t+dy*tMin*k);}
  const canMark=t>0&&m.logabs!==null;
  return <section className="ct-lab" aria-labelledby="ct-lab-heading"><header><small>局部平滑性 · 把奇異點隔開</small><h2 id="ct-lab-heading" tabIndex={-1}>同樣是剛才發生，距離能差多少？</h2>
    <p>先用「無隔離」看核中心附近的二階導數，再切到「遠側空間環」。時間不動，只把兩點拉開，讀數會怎麼變？</p></header>
    <div className="ct-buttons">{(['free','early','collar'] as const).map(k=><button key={k} type="button" data-testid={'ct-'+k} aria-pressed={mode===k} onClick={()=>sw(k)}>{names[k]}</button>)}</div>
    <div className="ct-pair"><figure><div className="ct-cap"><b>① 核究竟在哪裡取樣？</b><span>水平距離 d · 垂直年齡 τ</span></div>
      <svg data-testid="ct-map" viewBox="0 0 380 236" role="group" aria-label="拖動距離與年齡探針；正時間用固定對數刻度，零時刻另列" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}>
        <defs><pattern id={id+'h'} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-2 2 2 -2M0 7 7 0M5 9 9 5" className="ct-hatch"/></pattern></defs>
        <rect x="48" y="44" width="280" height="116" className="ct-positive-bg"/><path d={path([[48,160],...edge,[48,44]])+'Z'} className="ct-negative-bg"/>
        {times.map(age=><g key={age}><path d={'M48 '+Y(age)+'H328'} className="ct-grid"/><text x="40" y={Y(age)+3} textAnchor="end">{age}</text></g>)}
        {[0,.2,.4,.6,.8].map(z=><g key={z}><path d={'M'+X(z)+' 44V160'} className="ct-grid"/><text x={X(z)} y="216" textAnchor="middle">{z}</text></g>)}
        <path d={path(edge)} className="ct-cross"/><path d="M48 192H328" className="ct-axis"/><text x="39" y="195" textAnchor="end">0</text>
        <path d="M41 174l5 -4m-5 8 5 -4" className="ct-axis"/>
        {mode==='early'&&<g><rect x="48" y={Y(earlyAge)} width="280" height={161-Y(earlyAge)} fill={'url(#'+id+'h)'}/><rect x="48" y="187" width="280" height="10" fill={'url(#'+id+'h)'}/><path d={'M48 '+Y(earlyAge)+'H328'} className="ct-limit"/></g>}
        {mode==='collar'&&<g><rect x="48" y="44" width={X(collarD)-48} height="116" fill={'url(#'+id+'h)'}/><rect x="48" y="187" width={X(collarD)-48} height="10" fill={'url(#'+id+'h)'}/><path d={'M'+X(collarD)+' 44V160'} className="ct-limit"/></g>}
        <g transform={tr(48,192)}><path d="M-3 -3 3 3M-3 3 3 -3" className="ct-pole"/></g>
        <g data-testid="ct-probe" data-ct-grip="probe" transform={tr(X(d),Y(t))} tabIndex={0} role="group" aria-label="取樣點；左右改變距離，上下改變年齡" onKeyDown={key}>
          <circle r="14" className="ct-hit"/><circle r="6.5" className="ct-pin"/><circle r="2.2" className="ct-core"/></g>
        <text x="188" y="29" textAnchor="middle">虛線：二階導數變號　·　斜紋：本鏡不取樣</text>
        <text x="188" y="232" textAnchor="middle">零年齡獨立成一列；左端叉號是核的奇異點</text>
      </svg><figcaption>{mode==='early'?'時間隔離：可取 d = 0，但所有取樣都至少早 0.01。':mode==='collar'?'空間隔離：可讓年齡趨近零，但取樣點離內部觀察點至少 0.45。':'無隔離是對照：取樣點能往 d = 0、τ = 0 兩端靠近。'} 圖上的兩種隔離是不同情形，不要求同時成立。</figcaption></figure>
    <figure><div className="ct-cap"><b>② 固定距離，把時間拉近</b><span>水平 log τ · 垂直 log₁₀|∂ₓₓΦ|</span></div>
      <svg data-testid="ct-curve" viewBox="0 0 380 213" role="img" aria-label="同一距離的導數絕對量級曲線；負用虛線、正用實線">
        <defs><clipPath id={id+'c'}><rect x="47" y="41" width="282" height="113"/></clipPath></defs>
        {[-42,-30,-15,0,5].map((z,i)=><g key={z}><path d={'M48 '+M(z)+'H328'} className="ct-grid"/><text x="39" y={M(z)+3} textAnchor="end">{z}</text></g>)}
        {times.map(age=><text key={age} x={T(age)} y="174" textAnchor="middle">{age}</text>)}
        {mode==='early'&&<rect x="48" y="42" width={T(earlyAge)-48} height="111" fill={'url(#'+id+'h)'}/>}
        <g clipPath={'url(#'+id+'c)'}>{curves.map((c,i)=><path key={i} d={c.d} className={c.sgn===1?'ct-plus':'ct-minus'}/>)}</g>
        {canMark&&<g transform={tr(T(t),M(clamp(m.logabs!,-42,5)))} data-testid="ct-curve-probe">{m.logabs!< -42?<path d="M0 0 -4 -7h8Z" className="ct-core"/>:<circle r="4.5" className="ct-pin"/>}</g>}
        <text x="188" y="196" textAnchor="middle">{t===0?'τ = 0 不在對數軸上':m.sign===0?'真零沒有對數高度':m.logabs!==null&&m.logabs< -42?'▼ 低於圖底，精確量級見下方':'實線：正　·　虛線：負　·　往左為更小的正時間'}</text>
      </svg><figcaption>這是熱核的空間二階導數，不是溫度。縱軸固定從 −42 到 5；超出畫面的數字仍完整列出。遠側的導數在時間變小時不必一路單調，但最後趨近零。</figcaption></figure></div>
    <div className="ct-controls"><label>相對距離 d <b>{d.toFixed(4)}</b><input key={'d-'+lowD} data-testid="ct-d" type="range" step="any" min={lowD} max={dMax} value={d}
      onInput={e=>change(e.currentTarget.valueAsNumber,t)} onChange={e=>change(e.currentTarget.valueAsNumber,t)} onKeyDown={e=>keys(e,d,lowD,dMax,.01,v=>change(v,t))}/></label>
      <label>真實年齡 τ <b>{t.toFixed(5)}</b><input key={'age-'+lowT} data-testid="ct-age" type="range" step="any" min={lowT} max={tMax} value={t}
        onInput={e=>change(d,e.currentTarget.valueAsNumber)} onChange={e=>change(d,e.currentTarget.valueAsNumber)} onKeyDown={e=>keys(e,t,lowT,tMax,tMin,v=>change(d,v))}/></label></div>
    <div className="ct-buttons"><button type="button" disabled={mode==='early'} data-testid="ct-tiny" onClick={()=>change(d,tMin)}>看 τ = 0.0005</button>
      <button type="button" disabled={mode==='early'} data-testid="ct-zero" onClick={()=>change(d,0)}>看 τ = 0</button></div>
    <div className="ct-read"><div><small>核 Φ</small><b data-testid="ct-phi">{fmt(m.phi)}</b></div><div><small>空間二階導數 ∂ₓₓΦ</small><b data-testid="ct-dxx">{fmt(m.dxx)}</b></div>
      <div><small>log₁₀|∂ₓₓΦ|</small><b data-testid="ct-logabs">{m.logabs===null?'不適用':fmt(m.logabs)}</b></div></div>
    <p className="ct-case" data-testid="ct-sign">{m.kind==='pole'?'奇異點：未定義，不能代零。':m.kind==='extension'?'遠離空間源且 τ = 0：核及其導數可平滑延拓為零。':
      m.sign===0?'正時間的真零：d² = 2τ，二階導數在此變號。':m.sign===1?'正值：讀數可非常小，仍不是零。':'負值：靠近核中心時，剖面向下彎。'}</p>
    <details><summary>這張圖怎麼連到截斷函數？</summary><p>令 d = |x−y|、τ = t−s。Φ = exp(−d²/(4τ))/√(4πτ)，∂ₓₓΦ = [d²/(4τ²) − 1/(2τ)]Φ。時間隔離控制分母；固定正距離時，指數衰減最後勝過任何反時間冪。</p>
      <p>截斷導數的支撐可落在較早的時層，或空間上避開核心的過渡環。0.01 與 0.45 是這個實驗各自示範的下限，不是從同一組原書半徑推導出的常數。核導數的例子不是一般解平滑性的完整證明。</p></details>
    <footer><span>可直接拖取樣點或用方向鍵；Shift 加大步幅。正時間的最小可畫值是 0.0005。</span><button type="button" data-testid="ct-reset" onClick={()=>{choose('free');setP({d:0,t:tMin});}}>重設實驗</button></footer>
  </section>;
}
