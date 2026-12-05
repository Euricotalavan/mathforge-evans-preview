import React,{useId,useRef,useState} from 'react';
import {defaults,fromCartesian,setR,setAngle,setOrder,taylor,type Probe} from './model';
const cx=160,cy=135,R=100,X=(x:number)=>cx+R*x,Y=(y:number)=>cy-R*y;
const NX=(n:number)=>34+11.8*n,EY=(e:number)=>134-103*Math.log1p(100*e)/Math.log(901);
const VAL=(v:number)=>37+14.6*(v+10);
const fmt=(x:number)=>x===0?'0':Math.abs(x)<.00001?x.toExponential(5):String(Number(x.toPrecision(8)));
const short=(x:number)=>String(Number(x.toFixed(3)));
function point(e:React.PointerEvent<SVGSVGElement>){
  const svg=e.currentTarget,ctm=svg.getScreenCTM();if(!ctm)return null;
  const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(ctm.inverse());
}
export function AnalyticScene(){
  const [p,P]=useState<Probe>(()=>({...defaults})),id='an'+useId().replace(/[^\w-]/g,'');
  const drag=useRef<{id:number;chart:boolean;ox:number;oy:number}|null>(null),v=taylor(p);
  const frames=Array.from({length:21},(_,order)=>taylor({...p,order}));
  const plot=(kind:'error'|'bound')=>frames.map((v,i)=>NX(i).toFixed(2)+','+EY(v[kind]).toFixed(3)).join(' ');
  const snap=(x:number,y:number)=>P(prev=>({...prev,...fromCartesian(x,y,prev.angle)}));
  const degree=(n:number)=>P(prev=>({...prev,order:setOrder(n)}));
  function begin(e:React.PointerEvent<SVGSVGElement>,chart:boolean){
    if(drag.current||e.button!==0||!e.isPrimary||!(e.target instanceof Element))return;
    const q=point(e);if(!q)return;let ox=0,oy=0;
    if(chart){
      if(q.x<24||q.x>280||q.y<17||q.y>151)return;degree((q.x-NX(0))/11.8);
    }else{
      const x=(q.x-cx)/R,y=(cy-q.y)/R, handle=e.target.closest('[data-testid="an-probe"]');
      if(!handle&&Math.hypot(x,y)>.98)return;
      if(handle){ox=v.x-x;oy=v.y-y;}else snap(x,y);
    }
    drag.current={id:e.pointerId,chart,ox,oy};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
  }
  function move(e:React.PointerEvent<SVGSVGElement>){
    const d=drag.current;if(d?.id!==e.pointerId)return;const q=point(e);if(!q)return;
    if(d.chart)degree((q.x-NX(0))/11.8);else snap((q.x-cx)/R+d.ox,(cy-q.y)/R+d.oy);e.preventDefault();
  }
  function end(e:React.PointerEvent<SVGSVGElement>,commit:boolean){
    if(drag.current?.id!==e.pointerId)return;if(commit)move(e);drag.current=null;
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function key(e:React.KeyboardEvent<SVGElement>,chart:boolean){
    if(chart){
      const steps:Record<string,number>={ArrowLeft:p.order-1,ArrowRight:p.order+1,ArrowUp:p.order+1,ArrowDown:p.order-1,Home:0,End:20};
      if(!(e.key in steps))return;degree(steps[e.key]);
    }else{
      const d=e.shiftKey?.1:.05,deltas:Record<string,[number,number]>={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,d],ArrowDown:[0,-d],Home:[-v.x,-v.y]};
      if(!(e.key in deltas))return;snap(v.x+deltas[e.key][0],v.y+deltas[e.key][1]);
    }e.preventDefault();
  }
  const reset=()=>{drag.current=null;P({...defaults})};
  return <section className="an-scene" data-testid="an-scene" aria-labelledby="an-lab-heading"><header>
    <p className="an-overline">實驗手記 ／ 一個調和函數的 Taylor 展開</p><h2 id="an-lab-heading" tabIndex={-1}>同一段展開，在圓盤另一頭還準嗎？</h2>
    <p>拖圓盤裡的探針，再沿右圖多取幾項。先別假設每加一項，真誤差就一定變小。</p></header>
    <div className="an-picks" role="group" aria-label="選擇探針情境">
      <button type="button" data-testid="an-inner" onClick={()=>P(prev=>({...prev,r:.5,angle:0}))}>同階 · 實軸中段</button>
      <button type="button" data-testid="an-near" onClick={()=>P(prev=>({...prev,r:.9,angle:0}))}>同階 · 靠近奇點</button>
      <button type="button" data-testid="an-cancel" onClick={()=>P({r:.5,angle:60,order:0})}>找一次實部抵銷</button></div>
    <div className="an-plots"><figure><figcaption>① 在哪裡量？<small>展開中心固定在原點</small></figcaption>
      <svg data-testid="an-map" className="an-map" viewBox="0 0 346 272" role="group" aria-label="選擇複平面上的探針；虛線內可拖動，z=1 是奇點。"
        onPointerDown={e=>begin(e,false)} onPointerMove={move} onPointerUp={e=>end(e,true)} onPointerCancel={e=>end(e,false)} onLostPointerCapture={e=>end(e,false)}>
        <defs><clipPath id={id+'-disk'}><circle cx={cx} cy={cy} r={R}/></clipPath></defs>
        <circle cx={cx} cy={cy} r={R} className="an-disk"/>
        <g clipPath={'url(#'+id+'-disk)'}>{[.6,.75,1,1.5,2,3,5].map(level=><circle key={level} cx={X(1-1/(2*level))} cy={cy} r={R/(2*level)} className="an-level"/>)}</g>
        <path d={'M'+X(-1)+' '+cy+'H'+X(1)+' M'+cx+' '+Y(-1)+'V'+Y(1)} className="an-grid"/>
        <circle cx={cx} cy={cy} r={R*.9} className="an-safe"/>
        {[-1,0,1].map(z=><g key={z}><text x={X(z)} y="253" textAnchor="middle">{z}</text><text textAnchor="end" x="48" y={Y(z)+4}>{z}</text></g>)}
        <text x="276" y="254">Re z</text><text x="39" y="19">Im z</text>
        <path d={'M'+cx+' '+cy+'L'+X(v.x)+' '+Y(v.y)} className="an-ray"/><circle cx={cx} cy={cy} r="2.2" className="an-origin"/>
        <g transform={'translate('+X(1)+' '+cy+')'}><path d="M-4 -4l8 8M-4 4l8 -8" className="an-pole"/><text x="8" y="-6">奇點 1</text></g>
        <g data-testid="an-probe" className="an-probe" transform={'translate('+X(v.x)+' '+Y(v.y)+')'} role="group" tabIndex={0} onKeyDown={e=>key(e,false)}
          aria-label={'探針 z：實部 '+short(v.x)+'、虛部 '+short(v.y)+'。方向鍵微移，Home 回到原點。'}>
          <circle r="15" fill="transparent"/><circle r="6.2" className="an-dot"/><path d="M-3 0h6M0 -3v6" className="an-dot-ink"/>
          <text x="-9" y="-7" textAnchor="end">z</text></g>
      </svg><p className="an-small">圓內細線是原函數的等值線。實線單位圓是這個原點級數的收斂圓；虛圈 r = 0.9 是操作界線，不會把探針放進奇點。</p></figure>
      <figure><figcaption>② 不改探針，只改階數 <small>選圖上一階，對照實際偏差與保證</small></figcaption>
        <svg data-testid="an-error-plot" className="an-errors" viewBox="0 0 296 172" role="slider" tabIndex={0} aria-label="選擇 Taylor 階數比較誤差"
          aria-valuemin={0} aria-valuemax={20} aria-valuenow={p.order} onKeyDown={e=>key(e,true)}
          onPointerDown={e=>begin(e,true)} onPointerMove={move} onPointerUp={e=>end(e,true)} onPointerCancel={e=>end(e,false)} onLostPointerCapture={e=>end(e,false)}>
          <text x="4" y="16">誤差</text>
          {[0,.01,.1,1,9].map(e=><g key={e}><line x1={NX(0)} x2={NX(20)} y1={EY(e)} y2={EY(e)} className="an-grid"/><text x="29" y={EY(e)+3} textAnchor="end">{e}</text></g>)}
          {[0,5,10,15,20].map(j=><text x={NX(j)} y="151" textAnchor="middle" key={j}>{j}</text>)}<text x="274" y="163">N</text>
          <polyline points={plot('bound')} className="an-bound-line"/><polyline points={plot('error')} className="an-error-line"/>
          <line x1={NX(p.order)} x2={NX(p.order)} y1={EY(9)} y2={EY(0)} className="an-track"/>
          <circle data-testid="an-error-marker" cx={NX(p.order)} cy={EY(v.error)} r="2.5" className="an-error-dot"/>
          <circle data-testid="an-bound-marker" cx={NX(p.order)} cy={EY(v.bound)} r="5.2" className="an-bound-ring"/>
        </svg><p className="an-small">實線 ● 是實部的真誤差，虛線 ○ 是保證上界。同值時兩個標記同心；看似重疊也可能只是很接近，請比讀數。只計整數階，連線幫助追蹤。縱軸含 0，以 log(1+100e) 壓縮，刻度仍是原值；極小非零量請看讀數。</p>
      </figure></div>
    <div className="an-sliders">{([
      ['探針半徑 r','an-radius',p.r,0,.9,.01,(n:number)=>P(v=>({...v,r:setR(n)}))],
      ['方向 θ（度）','an-angle',p.angle,0,359,1,(n:number)=>P(v=>({...v,angle:setAngle(n)}))],
      ['Taylor 階數 N','an-order',p.order,0,20,1,degree]
    ] as const).map(([label,key,value,min,max,step,apply])=><label key={key} htmlFor={id+key}><span>{label}<strong>{value}</strong></span>
      <input type="range" id={id+key} data-testid={key} aria-label={label} min={min} max={max} step={step} value={value} onChange={e=>apply(Number(e.target.value))}/></label>)}</div>
    <div className="an-actions"><p>P<sub>{p.order}</sub> 保留 0 到 {p.order} 次，共 {p.order+1} 項。</p>
      <button type="button" data-testid="an-prev" disabled={p.order===0} onClick={()=>degree(p.order-1)}>少一項</button>
      <button type="button" data-testid="an-next" disabled={p.order===20} onClick={()=>degree(p.order+1)}>多一項</button></div>
    <figure className="an-compare"><figcaption>原值和近似值落在同一點嗎？</figcaption>
      <svg viewBox="0 0 359 75" className="an-compare-map" data-testid="an-value-scale" role="img" aria-label={'固定值尺。原值 '+fmt(v.exact)+'；近似值 '+fmt(v.approx)+'。'}>
        <line x1={VAL(-10)} x2={VAL(10)} y1="37" y2="37" className="an-grid"/>
        {[-10,-5,0,5,10].map(a=><g key={a}><line x1={VAL(a)} x2={VAL(a)} y1="33" y2="41" className="an-grid"/><text x={VAL(a)} y="12" textAnchor="middle">{a}</text></g>)}
        <line x1={VAL(v.exact)} x2={VAL(v.approx)} y1="37" y2="37" className="an-value-gap"/>
        <line x1={VAL(v.exact)} x2={VAL(v.exact)} y1="24" y2="37" className="an-v-stem"/>
        <circle cx={VAL(v.exact)} cy="23" r="3.8" className="an-error-dot"/>
        <line x1={VAL(v.approx)} x2={VAL(v.approx)} y1="37" y2="53" className="an-v-stem"/>
        <path transform={'translate('+VAL(v.approx)+' 56)'} d="M0 -4L4.5 4H-4.5Z" className="an-v-tri"/>
      </svg><p className="an-small">上方圓點是原值，下方三角是近似值（固定線性尺）。兩點靠到看不出間距時，誤差不一定是零。</p></figure>
    <dl className="an-meters"><div><dt>原函數 u(z)</dt><dd data-testid="an-exact">{fmt(v.exact)}</dd></div>
      <div><dt>Taylor 近似</dt><dd data-testid="an-approx">{fmt(v.approx)}</dd></div>
      <div><dt>實部真誤差 |u − P<sub>N</sub>|</dt><dd data-testid="an-error">{fmt(v.error)}</dd></div>
      <div><dt>可證上界</dt><dd data-testid="an-bound">{fmt(v.bound)}</dd></div></dl>
    <p className="an-insight">{p.r===0?'在展開中心，每個截斷都給出原值 1。試著把探針拉離中心。':p.r===.5&&p.angle===60&&p.order<=1?
      (p.order===0?'這個點的常數近似恰好正確，雖然複數餘項不為零。按「多一項」看它是否仍然準。':'多加一次項，近似值反而變成 1.25；真誤差從 0 升到 0.25，但保證上界比上一階低。'):
      '固定此點，每多一階，保證上界就乘一次 r。真實部可能恰好抵銷，因此不必每步都變小。'}</p>
    <details className="an-details"><summary>模型、算式與收斂圓</summary>
      <p>原創二維例：z=x+iy，u(z)=Re(1/(1−z))，P<sub>N</sub>(z)=Re(1+z+⋯+z<sup>N</sup>)。保證界是 |z|<sup>N+1</sup>/|1−z|，不是 u 的真誤差。程式直接取精確複數餘項 z<sup>N+1</sup>/(1−z) 的實部絕對值，避免把兩個已四捨五入的讀數相減而假裝誤差為零。讀數最多八位有效數字，較小非零值採科學記號。</p>
      <p>本例展開半徑恰為 1，因為 z=1 是最近的真奇點；圓外並非處處都是奇點。一般調和函數實解析定理保證的是每個內點附近存在可用的 Taylor 鄰域，不是宣告每個例子的最佳半徑都等於本圖。</p></details>
    <button type="button" className="an-reset" data-testid="an-reset" onClick={reset}>重置實驗</button></section>;
}
export default AnalyticScene;
