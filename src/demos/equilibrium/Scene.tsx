import React,{useMemo,useRef,useState} from 'react';
import {bound,curvature,field,height,initialS1,initialS2,origin,rod} from './model';
import type {Point,Source} from './model';
const n=(v:number,k=3)=>v===0?(0).toFixed(k):Math.abs(v)<.5*10**-k?v.toExponential(2):v.toFixed(k);
const tr=(x:number,y:number)=>'translate('+x+' '+y+')';
const path=(pairs:number[][])=>pairs.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
const seq=(N:number)=>Array.from({length:N+1},(_,i)=>i/N);
type Mode='rod'|'curvature'|'sources';
type K=React.KeyboardEvent;
function arrow(e:K,step:number,action:(dx:number,dy:number)=>void){
  const dir:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]};
  if(dir[e.key]){e.preventDefault();const k=e.shiftKey?step*4:step;action(k*dir[e.key][0],k*dir[e.key][1]);}
}
function range(id:string,label:string,v:number,lo:number,hi:number,set:(v:number)=>void,step=.025){
  return <label className="eqm-range">{label}<b>{n(v,3)}</b><input type="range" aria-label={label} data-testid={'eqm-'+id} step="any" min={lo} max={hi} value={v}
    onChange={e=>set(+e.target.value)} onKeyDown={e=>{if(e.key==='Home'||e.key==='End'){e.preventDefault();set(e.key==='Home'?lo:hi);}
      else arrow(e,step,(dx,dy)=>set(bound(Math.round((v+dx+dy)*1e12)/1e12,lo,hi)));}}/></label>;
}
type PEvent=React.PointerEvent<SVGSVGElement>;
function screen(e:PEvent){const el=e.currentTarget,m=el.getScreenCTM();if(!m)return null;const p=el.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());}
function useDrag(pick:(p:Point,id:string|null)=>((p:Point)=>void)|null){
  const d=useRef<{id:number;update:(p:Point)=>void}|null>(null);
  function move(e:PEvent){if(d.current?.id===e.pointerId){const p=screen(e);if(p)d.current.update(p);}}
  return {onPointerDown:(e:PEvent)=>{if(d.current||!e.isPrimary||e.button!==0)return;const p=screen(e);if(!p)return;
    const id=(e.target as Element).closest('[data-move]')?.getAttribute('data-move')??null;
    const update=pick(p,id);if(!update)return;d.current={id:e.pointerId,update};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();update(p);},
    onPointerMove:move,onPointerUp:(e:PEvent)=>{if(d.current?.id===e.pointerId){move(e);d.current=null;}},
    onPointerCancel:()=>{d.current=null;},onLostPointerCapture:()=>{d.current=null;}};
}
function icon(type:'pin'|'diamond'|'square'){return <><circle r="13" className="eqm-hit"/>{type==='pin'?<><circle r="6" className="eqm-pin"/><circle r="2" className="eqm-core"/></>:
  type==='diamond'?<path d="M0 -6 6 0 0 6 -6 0Z" className="eqm-pin"/>:<rect x="-4.9" y="-4.9" width="9.8" height="9.8" className="eqm-pin"/>}</>;}
function Rod(){
  const [L,left]=useState(1),[R,right]=useState(0),[x,probe]=useState(.5),v=rod(L,R,x),X=(x:number)=>48+284*x,Y=(t:number)=>145-90*t;
  const pp=[X(x),Y(v.T)];
  const events=useDrag((p,id)=>{const handles=[{tag:'L',x:X(0),y:Y(L)},{tag:'R',x:X(1),y:Y(R)},{tag:'x',x:pp[0],y:pp[1]}];
    const nearest=handles.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    const target=id?nearest.tag:(Math.abs(p.x-X(0))<=15?'L':Math.abs(p.x-X(1))<=15?'R':null);
    if(target==='L'||target==='R'){const start=target==='L'?L:R,offset=id?start-(145-p.y)/90:0;
      return q=>(target==='L'?left:right)(bound((145-q.y)/90+offset,0,1));}
    if(target==='x'||(p.x>=48&&p.x<=332&&p.y>=39&&p.y<=157)){const off=id?x-(p.x-48)/284:0;return q=>probe(bound((q.x-48)/284+off,0,1));}
    return null;});
  return <><h3>棒中間的溫度，是兩端的折衷嗎？</h3><p>沒有熱源，材料均勻，導熱係數取 1。把一端降溫，接著只移動溫度計：哪個數字不會動？</p>
    <div className="eqm-split"><figure><svg data-testid="eqm-rod" viewBox="0 0 380 208" {...events} role="group" aria-label="上下拖動兩端溫度，橫向拖動內部溫度計">
      {[0,.5,1].map(t=><g key={t}><path d={'M48 '+Y(t)+'H332'} className="eqm-grid"/><text x="35" y={Y(t)+3} textAnchor="end">{t}</text></g>)}
      <path d="M48 52v96m284 -96v96" className="eqm-grid"/>
      <path d={'M48 '+Y(L)+' L332 '+Y(R)} className="eqm-emph"/>
      {seq(59).map((a,i)=><rect key={a} x={48+284*i/60} y="171" width={284/60+.12} height="8" fill="var(--eqm-hot)" fillOpacity={rod(L,R,(i+.5)/60).T}/>)}
      <rect x="48" y="171" width="284" height="8" className="eqm-outline"/>
      <path d={'M'+pp.join(' ')+' V180'} className="eqm-guide"/>
      {([['L',0,L,left,'left'],['R',1,R,right,'right']] as const).map(([k,a,t,cb,id])=>
        <g key={k} transform={tr(X(a),Y(t))} className="eqm-handle" data-move={k} data-testid={'eqm-rod-'+id} tabIndex={0} role="group"
          aria-label={(a?'右':'左')+'端溫度，方向鍵調整'} onKeyDown={e=>arrow(e,.025,(dx,dy)=>cb(bound(t+dx+dy,0,1)))}>{icon('square')}</g>)}
      <g transform={tr(...pp as [number,number])} data-testid="eqm-rod-probe" data-move="x" className="eqm-handle" tabIndex={0} role="group" aria-label="棒上的溫度計；左右鍵移動"
        onKeyDown={e=>arrow(e,.025,(dx,dy)=>probe(bound(x+dx+dy,0,1)))}>{icon('pin')}</g>
      <text x="48" y="198" textAnchor="middle">0</text><text x="190" y="198" textAnchor="middle">棒上的位置 x</text><text x="332" y="198" textAnchor="middle">1</text>
    </svg><figcaption>方塊是兩端溫度；圓點是溫度計。下面的細棒以同一溫度範圍 0–1 著色，越深越熱。</figcaption></figure>
    <div><div className="eqm-controls">{range('L','左端溫度',L,0,1,left)}{range('R','右端溫度',R,0,1,right)}{range('x','溫度計位置 x',x,0,1,probe)}</div>
      <dl><div><dt>此處溫度</dt><dd data-testid="eqm-T">{n(v.T,5)}</dd></div><div><dt>向右的熱通量 J</dt><dd data-testid="eqm-flux">{n(v.flux,5)}</dd></div></dl>
      <p className="eqm-note">{v.flux===0?'兩端同溫，沒有淨熱流。':v.flux>0?'熱往右流；右移探針，熱通量仍相同。':'熱往左流，所以向右的通量為負。'} 這是穩態剖面，不是播放加熱過程。</p></div></div></>;
}
type Marker='p'|'s1'|'s2';
function Sources(){
  const [s1,f1]=useState<Source>(initialS1),[s2,f2]=useState<Source>(initialS2),[p,fp]=useState<Point>(origin),[active,select]=useState<Marker>('p');
  const X=(x:number)=>190+60*x,Y=(y:number)=>137-60*y,all={p,s1,s2},v=field(s1,s2,p),chosen=all[active],strength=(q:number)=>bound(q,-2,2);
  function place(k:Marker,pos:Point){const coords={x:bound(pos.x,-1.5,1.5),y:bound(pos.y,-1.5,1.5)};if(k==='p')fp(coords);else (k==='s1'?f1:f2)(prev=>({...prev,...coords}));}
  const ev=useDrag((point,id)=>{const q={x:(point.x-190)/60,y:(137-point.y)/60};
    if(Math.abs(q.x)>2||Math.abs(q.y)>2)return null;
    const dist=(k:Marker)=>Math.hypot(q.x-all[k].x,q.y-all[k].y);
    const keys:Marker[]=[active,...(['p','s1','s2'] as const).filter(k=>k!==active)];
    const nearest=keys.reduce((best,k)=>dist(k)<dist(best)-1e-8?k:best,active);
    const k:Marker=id?nearest:active;
    const old=all[k],dx=id?old.x-q.x:0,dy=id?old.y-q.y:0;select(k);
    return z=>place(k,{x:(z.x-190)/60+dx,y:(137-z.y)/60+dy});});
  const heat=useMemo(()=>{const bins=new Map<number,string[]>(),N=32,sz=240/N;
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=-2+(i+.5)*4/N,y=2-(j+.5)*4/N,s=field(s1,s2,{x,y}).sum;
      if(s===null||s===0)continue;const bucket=Math.sign(s)*Math.ceil(Math.min(1,Math.abs(s)/.25)*12);
      let arr=bins.get(bucket);if(!arr){arr=[];bins.set(bucket,arr);}arr.push('M'+(70+sz*i)+' '+(17+sz*j)+'h'+sz+'v'+sz+'h-'+sz+'Z');}
    return Array.from(bins,([b,a])=><path key={b} fill={b>0?'var(--eqm-hot)':'var(--eqm-cool)'} fillOpacity={Math.abs(b)/12*.68} d={a.join(' ')}/>);},[s1,s2]);
  const display=(term:number|null)=>term===null?'奇異':n(term,6);
  return <><h3>兩個點源的影響，真的可以相加嗎？</h3><p>這張紙切過三維空間的兩個源。保持兩個源不動，把探針從中線移向其中一個，再試著關掉它。</p>
    <div className="eqm-split"><figure><svg data-testid="eqm-source-map" viewBox="0 0 380 276" {...ev} role="group" aria-label="兩個三維點源在平面中的勢；拖動點源或探針">
      <rect x="70" y="17" width="240" height="240" className="eqm-field-base"/>{heat}
      {[-1,0,1].map(k=><g key={k}><line x1="70" x2="310" y1={Y(k)} y2={Y(k)} className="eqm-grid"/>
        <line x1={X(k)} x2={X(k)} y1="17" y2="257" className="eqm-grid"/><text x={X(k)} y="272" textAnchor="middle">{k}</text></g>)}
      <path d={'M '+X(s1.x)+' '+Y(s1.y)+' L '+X(p.x)+' '+Y(p.y)+' L '+X(s2.x)+' '+Y(s2.y)} className="eqm-guide"/>
      {(['s1','s2','p'] as const).map(k=>{const q=all[k],tag=k==='p'?'P':k==='s1'?'S1':'S2',off=k!=='p'&&q&&('q' in q)&&q.q===0;
        return <g key={k} transform={tr(X(q.x),Y(q.y))} data-testid={'eqm-'+tag} data-move={k} className={'eqm-handle'+(off?' eqm-off':'')} tabIndex={0} role="group"
          aria-label={tag+'，'+n(q.x,2)+'、'+n(q.y,2)+'；方向鍵移動'} onFocus={()=>select(k)}
          onKeyDown={e=>arrow(e,.05,(dx,dy)=>place(k,{x:q.x+dx,y:q.y+dy}))}>
          {icon(k==='p'?'pin':k==='s1'?'square':'diamond')}<text className="eqm-marker-name" x={k==='s1'?-9:9} y={k==='p'?-9:13} textAnchor={k==='s1'?'end':'start'}>{tag}{off?' 關':''}</text></g>;})}
    </svg><figcaption>方塊 S1、菱形 S2、圓點 P。暖色是正勢，藍色是負勢。格心樣本的正、負色尺各分 12 級，在 ±0.25 截斷；最深一級也包含接近飽和的值。數字不截斷。</figcaption></figure>
    <div><div className="eqm-controls">{range('q1','點源 S1 的強度',s1.q,-2,2,q=>f1(old=>({...old,q:strength(q)})),.05)}
      {range('q2','點源 S2 的強度',s2.q,-2,2,q=>f2(old=>({...old,q:strength(q)})),.05)}</div>
      <div className="eqm-buttons"><button type="button" data-testid="eqm-off1" onClick={()=>f1(old=>({...old,q:0}))}>關掉 S1</button><button type="button" data-testid="eqm-off2" onClick={()=>f2(old=>({...old,q:0}))}>關掉 S2</button></div>
      <dl><div><dt>S1 的貢獻</dt><dd data-testid="eqm-term1">{display(v.first)}</dd></div><div><dt>S2 的貢獻</dt><dd data-testid="eqm-term2">{display(v.second)}</dd></div>
        <div><dt>探針的總勢</dt><dd data-testid="eqm-total">{display(v.sum)}</dd></div></dl>
      <p className="eqm-note">{v.removable?'兩個非零源與探針恰好重合，逐項在這裡都是奇異的。把等量異號源先合併後，零場有可去延拓；不是把兩個無窮大直接相減。':
          v.sum===null?'探針碰到非零點源；距離為零，不能給出有限的總勢。試試關掉該源或移走探針。':
          '每一項等於 q/(4πr)。這是三維基本解的平面切片，不是二維對數基本解。'}</p></div></div>
    <details className="eqm-details"><summary>精確移點、讓探針碰到點源</summary><div className="eqm-buttons"><span>要移動：</span>{(['p','s1','s2'] as const).map(k=>
      <button type="button" key={k} data-testid={'eqm-move-'+k} aria-pressed={active===k} onClick={()=>select(k)}>{k.toUpperCase()}</button>)}</div>
      <div className="eqm-xy">{range('pos-x','水平位置',chosen.x,-1.5,1.5,x=>place(active,{...chosen,x}),.05)}
        {range('pos-y','垂直位置',chosen.y,-1.5,1.5,y=>place(active,{...chosen,y}),.05)}</div><div className="eqm-buttons">
        <button type="button" data-testid="eqm-on-source1" onClick={()=>{select('p');fp({x:s1.x,y:s1.y});}}>把 P 放到 S1</button>
        <button type="button" data-testid="eqm-on-source2" onClick={()=>{select('p');fp({x:s2.x,y:s2.y});}}>把 P 放到 S2</button></div></details></>;
}
export function EquilibriumScene(){
  const [tab,open]=useState<Mode>('rod'),[seen,mark]=useState<Partial<Record<Mode,boolean>>>({rod:true}),[versions,version]=useState({rod:0,curvature:0,sources:0});
  return <section className="eqm-lab" aria-labelledby="eqm-lab-heading"><header><small>靜態方程 · 三個實驗</small><h2 tabIndex={-1} id="eqm-lab-heading">從一根棒，到兩個點源</h2></header>
    <div className="eqm-buttons">{([['rod','① 金屬棒'],['curvature','② 碗與馬鞍'],['sources','③ 兩個點源']] as const).map(([k,label])=>
      <button type="button" key={k} data-testid={'eqm-mode-'+k} aria-pressed={tab===k} onClick={()=>{open(k);mark(prev=>({...prev,[k]:true}));}}>{label}</button>)}</div>
    {(['rod','curvature','sources'] as const).map(k=><div key={k} hidden={tab!==k}>{seen[k]&&<React.Fragment key={versions[k]}>{k==='rod'?<Rod/>:k==='curvature'?<Curvature/>:<Sources/>}</React.Fragment>}</div>)}
    <footer><span>可在圖上拖動，或聚焦把手後按方向鍵。Shift 加大步幅；沒有自動播放。</span>
      <button type="button" data-testid="eqm-reset" onClick={()=>version(prev=>({...prev,[tab]:prev[tab]+1}))}>重設目前這項實驗</button></footer>
  </section>;
}
const proj=(x:number,y:number,z:number)=>[190+65*(x-y),116+24*(x+y)-24*z];
function Curvature(){
  const [a,raw]=useState(-1),set=(v:number)=>raw(bound(v,-2,2)),c=curvature(a);
  const drag=useDrag((p,id)=>{if(id!=='a'&&(Math.abs(p.x-125)>15||p.y<87||p.y>194))return null;
    const off=id?a-(140-p.y)/24:0;return q=>set((140-q.y)/24+off);});
  const cells=seq(9).flatMap((_,i)=>seq(9).map((_,j)=>[i,j])).sort((p,q)=>p[0]+p[1]-q[0]-q[1]);
  return <><h3>兩個方向的彎曲，能彼此抵銷嗎？</h3><p>實線剖面永遠向上彎。沿虛線剖面拖方塊，把另一個方向壓低，看看什麼時候兩份曲率恰好抵銷。</p>
    <div className="eqm-split"><figure><svg viewBox="0 0 380 224" data-testid="eqm-curv-map" {...drag} role="group" aria-label="二次曲面與兩個正交剖面，可拖動 y 剖面操控點">
      {cells.map(([i,j])=>{const x=-1+i*.2,y=-1+j*.2,z=height(x+.1,y+.1,a);
        const pts=[[x,y],[x+.2,y],[x+.2,y+.2],[x,y+.2]].map(([u,v])=>proj(u,v,height(u,v,a)));
        return <path key={i+','+j} d={path(pts)+'Z'} fill={z>=0?'var(--eqm-hot)':'var(--eqm-cool)'} fillOpacity={.12+.35*Math.min(1,Math.abs(z)/3)} className="eqm-tile"/>;})}
      <path d={path(seq(90).map(t=>{const x=2*t-1;return proj(x,0,height(x,0,a));}))} className="eqm-section-x"/>
      <path d={path(seq(90).map(t=>{const y=2*t-1;return proj(0,y,height(0,y,a));}))} className="eqm-section-y"/>
      <circle cx="190" cy="116" r="2.7" className="eqm-core"/><text x="263" y="116">x</text>
      <g transform={tr(125,140-24*a)} data-move="a" data-testid="eqm-curv-handle" className="eqm-handle" tabIndex={0} role="group" aria-label="y 剖面高度，方向鍵調整"
        onKeyDown={e=>arrow(e,.05,(dx,dy)=>set(a+dx+dy))}>{icon('square')}<text x="-13" y="3" textAnchor="end">y</text></g>
      <text x="190" y="213" textAnchor="middle">固定視角 · x, y ∈ [−1,1]</text>
    </svg><figcaption>實線沿 x、虛線沿 y。彩色小格連接函數取樣點；它們描出一張靜止的曲面，不是波或熱隨時間的變化。</figcaption></figure>
    <div>{range('a','y 方向的係數 c',a,-2,2,set,.05)}<div className="eqm-buttons"><button type="button" data-testid="eqm-bowl" onClick={()=>set(1)}>看碗形</button><button type="button" data-testid="eqm-saddle" onClick={()=>set(-1)}>看平衡的馬鞍</button></div>
      <svg viewBox="0 0 290 108" className="eqm-sections" role="img" aria-label="兩個剖面用相同高度比例，左側為 x²，右側為 a y²">
        {[0,1].map((i)=><g key={i}><path d={'M'+(15+145*i)+' 54h115m-57.5 -43v84'} className="eqm-grid"/>
          <path d={path(seq(60).map(t=>[15+145*i+115*t,54-20*(i?a:1)*(2*t-1)**2]))} className={i?'eqm-section-y':'eqm-section-x'}/>
          <text x={72.5+145*i} y="104" textAnchor="middle">{i?'y 剖面':'x 剖面'}</text></g>)}
      </svg><dl><div><dt>兩個二階導數</dt><dd><span data-testid="eqm-dxx">{n(c.dxx,2)}</span>，<span data-testid="eqm-dyy">{n(c.dyy,2)}</span></dd></div>
        <div><dt>它們的和 Δu</dt><dd data-testid="eqm-lap">{n(c.lap,3)}</dd></div></dl>
      <p className="eqm-note">{a===-1?'和為零，但曲面並不平；兩個方向分別有非零的二階導數。':a<0?'外觀看起來是馬鞍，不代表兩個方向的彎曲恰好抵銷。':'一個方向向上彎，另一個向上彎或不彎；二階導數的和大於零。'}</p></div></div></>;
}
