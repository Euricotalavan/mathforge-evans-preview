import React,{useEffect,useId,useRef,useState} from 'react';
import {chain,defaultA,setDomain,shot} from './model';

const f=(v:number)=>String(Number(v.toFixed(6)));
const D=(v:number)=>Math.round(v*1000)/1000;
const clamp=(x:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,x));
function pointerX(e:React.PointerEvent<SVGSVGElement>){
  const s=e.currentTarget,ctm=s.getScreenCTM();if(!ctm)return null;
  const p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(ctm.inverse()).x;
}
export function HarnackScene(){
  const [a,setA]=useState(defaultA),[t,setT]=useState(0),[playing,setPlaying]=useState(false),[reduced,setReduced]=useState(false);
  const pos=useRef(0),raf=useRef<number|null>(null),kind=useRef<'play'|'transition'|null>(null),motionOff=useRef(false);
  const drag=useRef<{id:number;x:number;t:number}|null>(null), id='ha'+useId().replace(/[^\w-]/g,'');
  const s=shot(a,t),m=s.m,worldX=(x:number)=>190+(x-s.camera)*s.scale,worldY=(y:number)=>120-y*s.scale;
  const completed=Math.min(m,Math.floor(s.t+1e-6));
  function write(v:number){pos.current=D(clamp(v,0,m));setT(pos.current);}
  function halt(){if(raf.current!==null)cancelAnimationFrame(raf.current);raf.current=null;kind.current=null;setPlaying(false);}
  useEffect(()=>{
    const pref=window.matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>{motionOff.current=pref.matches;setReduced(pref.matches);if(pref.matches)halt()},
      hide=()=>{if(document.hidden)halt()};
    sync();pref.addEventListener('change',sync);document.addEventListener('visibilitychange',hide);window.addEventListener('blur',halt);
    return ()=>{kind.current=null;if(raf.current!==null)cancelAnimationFrame(raf.current);pref.removeEventListener('change',sync);document.removeEventListener('visibilitychange',hide);window.removeEventListener('blur',halt)};
  },[]);
  function animate(to:number,play=false){
    halt();const from=pos.current,target=clamp(to,0,m);
    if(target===from||motionOff.current||document.hidden){write(target);return;}
    const start=performance.now(),duration=play?Math.max(240,(target-from)*850):Math.min(500,210+Math.abs(target-from)*35);
    kind.current=play?'play':'transition';setPlaying(play);
    const step=(now:number)=>{
      if(!kind.current)return;
      const u=clamp((now-start)/duration,0,1),progress=play?u:u*u*(3-2*u);
      write(from+(target-from)*progress);
      if(u===1){halt();return;}raf.current=requestAnimationFrame(step);
    };
    raf.current=requestAnimationFrame(step);
  }
  const next=()=>animate(Math.floor(pos.current+1e-6)+1),previous=()=>animate(Math.ceil(pos.current-1e-6)-1);
  function play(){
    if(kind.current==='play'){halt();return;}
    if(motionOff.current){if(pos.current>=m)animate(0);else next();return;}
    if(pos.current>=m){halt();write(0);}animate(m,true);
  }
  function changeA(v:number){halt();drag.current=null;setA(setDomain(v));pos.current=0;setT(0);}
  function start(e:React.PointerEvent<SVGSVGElement>){
    if(drag.current||!e.isPrimary||e.button!==0)return;const x=pointerX(e);if(x===null)return;
    halt();drag.current={id:e.pointerId,x,t:pos.current};e.currentTarget.focus({preventScroll:true});
    e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
  }
  function move(e:React.PointerEvent<SVGSVGElement>){
    const d=drag.current,x=pointerX(e);if(d?.id!==e.pointerId||x===null)return;
    write(d.t+(x-d.x)/34);e.preventDefault();
  }
  function end(e:React.PointerEvent<SVGSVGElement>,commit:boolean){
    if(drag.current?.id!==e.pointerId)return;
    if(commit)move(e);drag.current=null;
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function keys(e:React.KeyboardEvent<SVGSVGElement|HTMLInputElement>){
    const handlers:Record<string,()=>void>={ArrowRight:next,ArrowUp:next,ArrowLeft:previous,ArrowDown:previous,Home:()=>animate(0),End:()=>animate(m)};
    if(!(e.key in handlers))return;e.preventDefault();handlers[e.key]();
  }
  const isTransition=Math.abs(s.t-Math.round(s.t))>.001, whole=s.whole, far=s.blend>0;
  const title=whole?'拉遠：一次看完整條鏈':far?'拉遠：從最後一對回到整條鏈':completed===0?'第一幕：先比較兩個鄰點':'接棒：把同一個比較搬到下一站';
  const activeLabel=whole?'已接完 '+m+' 段':far?'最後一對 → 全鏈':isTransition?'移往下一對':'第 '+(s.stepIndex+1)+' 對，共 '+m+' 對';
  const endX=worldX(s.Q),startX=worldX(s.P),Y=worldY(0),br=2*s.r*s.scale,sr=s.r*s.scale;
  return <section className="ha-scene" data-testid="ha-scene" aria-labelledby="ha-lab-heading"
      onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))halt()}}>
    <header><p className="ha-overline">證明分鏡 ／ 把局部比較傳下去</p><h2 id="ha-lab-heading" tabIndex={-1}>同一對球，可以把讀數傳多遠？</h2>
      <p>先看小球為什麼放得下，再按「下一格」。可直接在畫面上向右拖，讓同一對球沿路接棒。</p></header>
    <div className="ha-cinema"><div className="ha-slate"><strong data-testid="ha-frame-title">{title}</strong><span data-testid="ha-frame">{activeLabel}</span></div>
      <svg viewBox="0 0 380 250" data-testid="ha-stage" className="ha-stage" tabIndex={0} role="slider" aria-label="左右拖動 Harnack 證明分鏡"
        aria-valuemin={0} aria-valuemax={m} aria-valuenow={s.t} aria-valuetext={activeLabel} onKeyDown={keys}
        onPointerDown={start} onPointerMove={move} onPointerUp={e=>end(e,true)} onPointerCancel={e=>end(e,false)} onLostPointerCapture={e=>end(e,false)}>
        <defs><clipPath id={id+'-frame'}><rect x="5" y="5" width="370" height="232" rx="5"/></clipPath>
          <linearGradient id={id+'-field'} gradientUnits="userSpaceOnUse" x1={worldX(-1)} y1="0" x2={worldX(1)} y2="0">
            <stop offset="0" stopColor="var(--ha-left)"/><stop offset="1" stopColor="var(--ha-right)"/></linearGradient>
          <pattern id={id+'-hatch'} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-2 2L2 -2M0 6L6 0M4 8L8 4" className="ha-hatch"/></pattern>
        </defs>
        <g clipPath={'url(#'+id+'-frame)'}>
          <rect x={worldX(-1)} y={worldY(1)} width={2*s.scale} height={2*s.scale} fill={'url(#'+id+'-field)'} className="ha-U" data-testid="ha-U"/>
          <rect x={worldX(-a)} y={worldY(a)} width={2*a*s.scale} height={2*a*s.scale} className="ha-V" data-testid="ha-V"/>
          {[-.75,-.5,-.25,0,.25,.5,.75].map(v=><line key={v} x1={worldX(v)} x2={worldX(v)} y1={worldY(1)} y2={worldY(-1)} className="ha-level"/>)}
          <path d={'M'+startX+' '+Y+'H'+endX} className="ha-route"/>
          <path d={'M'+startX+' '+Y+'H'+worldX(whole?s.Q:s.x)} className="ha-route-done"/>
          {s.nodes.map((x,i)=><circle key={i} cx={worldX(x)} cy={Y} r={whole?2.1:2.8} className={x<=s.x||whole?'ha-past':'ha-ahead'}/>)}
          <g opacity={1-.66*s.blend}>
            <circle cx={worldX(s.x)} cy={Y} r={br} className="ha-big" data-testid="ha-big"/>
            <circle cx={worldX(s.y)} cy={Y} r={sr} fill={'url(#'+id+'-hatch)'} className="ha-small" data-testid="ha-small"/>
          </g>
          <rect x={worldX(s.x)-3} y={Y-3} width="6" height="6" className="ha-x"/>
          <circle cx={worldX(s.y)} cy={Y} r="3.3" className="ha-baton" data-testid="ha-baton"/>
          <g opacity={1-s.blend} className="ha-label"><text textAnchor="middle" x={worldX(s.x)} y={Y+16}>x</text>
            <text textAnchor="middle" x={worldX(s.y)} y={Y+16}>y</text></g>
          <g opacity={s.blend} className="ha-label"><text x={worldX(-1)+5} y={worldY(1)+15}>U</text>
            <text x={worldX(-a)+5} y={worldY(a)+14}>V</text>
            <text x={startX-5} y={Y+17} textAnchor="end">P</text><text x={endX+5} y={Y+17}>Q</text></g>
        </g>
      </svg>
      <p className="ha-scale-note">{whole?'全圖：U 的邊長為 2':far?'鏡頭正在拉遠，球的實際半徑沒有改變':'局部鏡頭：大球半徑 2r，小球半徑 r'}</p>
      <div className="ha-subtitle">{whole?
        <>把 {m} 次局部不等式首尾相接。每次最多乘 4，這條從 P 到 Q 的鏈得到 4<sup>{m}</sup>；這不是全域的最佳常數。</>:
        far?'最後一棒交完了。鏡頭往後退，看看 P、Q 在 V 的哪裡。':
        isTransition?'轉場中：兩個球一起滑動。只有停在各個整數格的鄰點，才計入這條鏈的段數。':
        <>從 ■ x 到 ● y 不超過 r，所以斜線小球整顆在大球內。場值非負，小球的總量不會更多。</>}
      </div><p className="ha-handoff" data-testid="ha-handoff"><span>已交 <b data-testid="ha-completed">{completed}</b> / {m} 段</span>{' '}
        {completed===0?'起棒：先拿 P 的讀數做比較。':<>u(c<sub>{completed}</sub>) ≤ 4<sup>{completed}</sup> u(P)。</>}
        {completed>0&&completed<m?' 在整數停格時，上一對的 y 就是下一對的 x。':''}
        {completed<m?' 下一棒再乘 4。':' 已交到 Q。'}</p></div>
    <div className="ha-player"><button type="button" data-testid="ha-play" aria-pressed={playing} onClick={play}>
      {reduced?(whole?'重看第一格':'逐格前進'):playing?'暫停':whole?'重播':'播放接棒'}</button>
      <button type="button" data-testid="ha-prev" onClick={previous} disabled={s.t===0}>上一格</button>
      <button type="button" data-testid="ha-next" onClick={next} disabled={whole}>下一格</button>
      <label htmlFor={id+'-strip'}>分鏡位置<input id={id+'-strip'} data-testid="ha-strip" aria-label="分鏡位置" aria-valuetext={activeLabel}
        type="range" min="0" max={m} step=".01" value={s.t} onKeyDown={keys} onPointerDown={halt} onChange={e=>{halt();write(Number(e.target.value))}}/></label></div>
    <div className="ha-cuts"><button data-testid="ha-first" type="button" onClick={()=>animate(0)}>看第一對</button>
      <button type="button" data-testid="ha-whole" onClick={()=>animate(m)}>拉遠看全鏈</button></div>
    {!whole&&<div className="ha-local"><p><b>這一對的總量</b>　把大球總量當作整條；斜線部分是小球所佔份額。</p>
      <div className="ha-mass-strip" role="img" aria-label={'小球總量佔大球 '+f(s.smallIntegral/s.bigIntegral*100)+'%'}><i style={{width:(s.smallIntegral/s.bigIntegral*100)+'%'}}/></div>
      <p>面積比是 1：4，不是總量比。把兩個積分各除以自己的面積，平均值性質才給出 <strong>u(y) ≤ 4u(x)</strong>。</p></div>}
    <div className="ha-review"><div className="ha-a-control"><label htmlFor={id+'-a'}>挪動 V 的邊界 <b>a = {f(a)}</b></label>
      <input type="range" data-testid="ha-a" id={id+'-a'} aria-label="內部正方形半邊長 a" value={a} min=".3" max=".8" step=".05" onChange={e=>changeA(Number(e.target.value))}/></div>
      <p className="ha-note">P、Q 只放在 x = −a/2、a/2，是 V 的真正內點。改 a 會從第一對重看。</p></div>
    <details className="ha-numbers" open={whole||undefined}><summary>三個倍率，不是同一件事</summary>
      <dl><div><dt>P → Q 的實際比 u(Q)/u(P)</dt><dd data-testid="ha-point-ratio">{f(s.pointRatio)}</dd></div>
        <div><dt>只用這條鏈保證的上界 4<sup>m</sup></dt><dd data-testid="ha-chain-bound">{s.chainBound}</dd></div>
        <div><dt>此函數在整個 V 的真比 sup/inf</dt><dd data-testid="ha-region-ratio">{f(s.regionRatio)}</dd></div></dl>
      <p>最後一個是 (1+a)/(1−a)，由逼近 V 左右邊界得到；並非此場在 P、Q 的比，也不是對所有正調和函數通用的常數。</p></details>
    <details className="ha-model"><summary>核對距離、積分與節點</summary>
      <p>在 U=(−1,1)² 放上正調和函數 u=1+x₁，V=(−a,a)²。取 r=(1−a)/4=<strong data-testid="ha-r">{f(s.r)}</strong>。
        把 P 到 Q 均分 <strong data-testid="ha-m">{m}</strong> 段，步長 <strong data-testid="ha-step-length">{f(s.d)}</strong> ≤ r；由三角不等式，B(y,r) ⊂ B(x,2r)，球閉包都留在 U。</p>
      <p>現在 u(x)={f(s.ux)}、u(y)={f(s.uy)}；依圓盤平均性質，大球積分為 <span data-testid="ha-big-integral">{f(s.bigIntegral)}</span>，小球積分為 <span data-testid="ha-small-integral">{f(s.smallIntegral)}</span>。局部讀數比 <span data-testid="ha-pair-ratio">{f(s.pairRatio)}</span>，不要誤讀成「剛好四倍」。</p>
      <p>左冷右暖只提示濃度沿 x₁ 增加；圈徑、位置及積分均以解析模型計算。播放只是證明鏡頭移動，不是擴散或物理時間。減少動態偏好下，按播放鈕只換一格。</p></details>
    <button type="button" data-testid="ha-reset" className="ha-reset" onClick={()=>changeA(defaultA)}>重置分鏡</button>
  </section>;
}
export default HarnackScene;
