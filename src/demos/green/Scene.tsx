import React,{useRef,useState} from 'react';
import {arcMass,deg,diskGreen,initX,initY,placed,representation,wall} from './model';
import type {Point} from './model';

const PI=Math.PI,cx=176,cy=142,R=91;
const xy=(p:Point)=>[cx+R*p.x,cy-R*p.y];
const tr=(p:Point)=>'translate('+xy(p).join(' ')+')';
const radial=(a:number,r:number):Point=>({x:r*Math.cos(a),y:r*Math.sin(a)});
const loc=(a:number,r:number)=>xy(radial(a,r)).join(' ');
const arc=(a:number,b:number,r:number)=>'M '+loc(a,r)+' A '+r*R+' '+r*R+' 0 0 0 '+loc(b,r);
const num=(v:number,places=3)=>Math.abs(v)<.5*10**-places?(0).toFixed(places):v.toFixed(places);
const gNum=(v:number|null)=>v===null?'奇異':num(v,6);
const fmtPoint=(p:Point)=>'('+num(p.x,2)+', '+num(p.y,2)+')';
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
type Target='x'|'y'|'theta';
type Drag={id:number;who:Target;dx:number;dy:number};
const samples=Array.from({length:72},(_,i)=>i*PI/36);

export function GreenScene(){
  const [sym,mode]=useState(false),[x,setX]=useState<Point>(initX),[y,setY]=useState<Point>(initY);
  const [theta,angle]=useState(0),[heated,heat]=useState(true),[swapped,swap]=useState(false),[picked,pick]=useState<'x'|'y'>('x');
  const drag=useRef<Drag|null>(null),t=theta*PI/180,reading=wall(x,t),part=representation(x,heated?4:0),mass=arcMass(x,t);
  const source=swapped?x:y,receiver=swapped?y:x,G=diskGreen(receiver,source),reverse=diskGreen(source,receiver);
  function reset(){setX(initX);setY(initY);angle(0);heat(true);swap(false);pick('x');drag.current=null;}
  function point(e:React.PointerEvent<SVGSVGElement>):Point|null{
    const svg=e.currentTarget,m=svg.getScreenCTM();if(!m)return null;
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());
    return {x:(q.x-cx)/R,y:(cy-q.y)/R};
  }
  function apply(who:Target,q:Point){if(who==='theta'){if(Math.hypot(q.x,q.y)>.001)angle(deg(Math.atan2(q.y,q.x)*180/PI));return;}
    const p=placed(q.x,q.y);
    (who==='x'?setX:setY)(p);
  }
  function down(e:React.PointerEvent<SVGSVGElement>){
    if(!e.isPrimary||e.button!==0||drag.current)return;const q=point(e);if(!q)return;
    const r=Math.hypot(q.x,q.y),node=e.target as Element;
    const tagged=node.closest('[data-which]')?.getAttribute('data-which') as Target|undefined;
    let who:Target;if(!sym)who=tagged==='x'?'x':tagged==='theta'||r>=.91?'theta':'x';
    else{if(r>1.14)return;who=(dist(x,y)<.035&&Math.min(dist(q,x),dist(q,y))<.16)?picked:
        tagged==='x'||tagged==='y'?tagged:Math.min(dist(q,x),dist(q,y))<.13?(dist(q,x)<=dist(q,y)?'x':'y'):picked;pick(who);}
    const p=who==='x'?x:y,near=who!=='theta'&&dist(q,p)<.16;
    if(!sym&&r>1.48&&!tagged)return;
    drag.current={id:e.pointerId,who,dx:near?p.x-q.x:0,dy:near?p.y-q.y:0};
    e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();if(!near)apply(who,q);
  }
  function move(e:React.PointerEvent<SVGSVGElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;
    const q=point(e);if(q)apply(d.who,{x:q.x+d.dx,y:q.y+d.dy});}
  function up(e:React.PointerEvent<SVGSVGElement>){if(drag.current?.id!==e.pointerId)return;move(e);drag.current=null;}
  function keys(e:React.KeyboardEvent<SVGGElement>,who:Target){const d=e.shiftKey?.1:.025;
    const dirs:Record<string,[number,number]>={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    if(!dirs[e.key])return;e.preventDefault();const [a,b]=dirs[e.key];
    if(who==='theta')angle(deg(theta+(a+b)*(e.shiftKey?15:1)));
    else{const p=who==='x'?x:y;apply(who,{x:p.x+a*d,y:p.y+b*d});}
  }
  const eventProps={onPointerDown:down,onPointerMove:move,onPointerUp:up,onPointerCancel:()=>{drag.current=null;},onLostPointerCapture:()=>{drag.current=null;}};
  function marker(name:'x'|'y',p:Point,role:'source'|'receiver',test:string){
    const upper=p.y<.62;
    return <g key={name} className={'gr-pin gr-'+role} transform={tr(p)} data-testid={test} data-which={name} data-role={role}
      tabIndex={0} role="group" aria-label={(role==='source'?'點源 ':'觀測點 ')+name+'，'+fmtPoint(p)+'；方向鍵移動'}
      onFocus={()=>pick(name)} onKeyDown={e=>keys(e,name)}>
      <circle r="13" className="gr-hit"/><circle r="8" className="gr-spot"/>
      {role==='source'?<path d="M-4 0h8M0 -4v8" className="gr-mark"/>:<circle r="2.7" className="gr-core"/>}
      <text y={upper?(name==='x'?-15:23):(name==='x'?23:-15)} textAnchor="middle" className="gr-name">{name} · {role==='source'?'點源':'觀測'}</text>
    </g>;
  }
  function bg(){return <><circle cx={cx} cy={cy} r={R} className="gr-disk"/>
    <path d={'M '+(cx-R)+' '+cy+'h'+2*R+' M '+cx+' '+(cy-R)+'v'+2*R} className="gr-axes"/>
    <circle cx={cx} cy={cy} r="1.8" className="gr-dot"/></>;}
  return <section className="gr-lab" aria-labelledby="gr-lab-heading">
    <header><small>單位圓盤實驗</small><h2 id="gr-lab-heading" tabIndex={-1}>牆與熱源，各出了多少力？</h2></header>
    <div className="gr-buttons" aria-label="實驗鏡頭"><button type="button" data-testid="gr-mode-boundary" aria-pressed={!sym} onClick={()=>mode(false)}>① 讀牆面</button>
      <button type="button" data-testid="gr-mode-sym" aria-pressed={sym} onClick={()=>mode(true)}>② 對調點源</button></div>
    {!sym?<><div className="gr-spread"><figure><svg data-testid="gr-map" viewBox="0 0 380 292" role="group" aria-label="圓盤與牆面權重；拖動內部觀測點或沿牆選角度" {...eventProps}>
      {bg()}{samples.map(a=>{const {P}=wall(x,a),g=Math.cos(a+PI/72),start=xy(radial(a,1.025)),end=xy(radial(a,1.025+.235*P/1.5));
        return <g key={a}><path d={arc(a,a+PI/36,1)} className={g>=0?'gr-hot':'gr-cold'} strokeOpacity={.22+.78*Math.abs(g)}/>
          <line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} className="gr-tooth"/></g>;})}
      <path d={arc(t-PI/6,t+PI/6,.91)} className="gr-selected"/>
      <path d={'M '+xy(x).join(' ')+' L '+loc(t,1)} className="gr-ray"/>
      <g data-which="theta" transform={tr(radial(t,1.33))} data-testid="gr-theta-grip" className="gr-pin" tabIndex={0} role="group"
        aria-label={'已選牆面角度 '+theta+' 度，左右方向鍵調整'} onKeyDown={e=>keys(e,'theta')}>
        <circle r="15" className="gr-hit"/><path d="M0 -5 5 0 0 5 -5 0Z" className="gr-grip"/></g>
      {marker('x',x,'receiver','gr-probe')}
      <text x="176" y="278" textAnchor="middle" className="gr-axis-label">固定比例 · 圓盤半徑 1</text>
    </svg><figcaption>牆色表示溫度（暖正、藍負）；向外的短線越長，同樣一小段牆的影響越大。內圈粗線標出選取的 60°。</figcaption></figure>
    <div className="gr-read"><small>選中的牆段</small><label>牆面角度 <strong>{theta}°</strong><input data-testid="gr-theta" type="range" min="0" max="359" value={theta} onChange={e=>angle(+e.target.value)}/></label>
      <dl><div><dt>這一點的牆溫 g</dt><dd data-testid="gr-g">{num(reading.g)}</dd></div>
        <div><dt>這一點的權重密度 P <small>／弧度</small></dt><dd data-testid="gr-density">{num(reading.P,5)}</dd></div>
        <div><dt>整段佔全圈權重</dt><dd data-testid="gr-arc-mass">{num(mass,5)}</dd></div></dl>
      <p>全圈權重為 1。單點的密度不是比例；最後一行才是把這段弧上的權重加起來，還沒有乘牆溫。</p>
    </div></div>
    <div className="gr-buttons"><span>把 x 移到</span>{([['center','中心',0],['right','近右牆',.8],['left','近左牆',-.8]] as const).map(([id,label,a])=>
      <button type="button" key={id} data-testid={'gr-'+id} onClick={()=>setX({x:a,y:0})}>{label}</button>)}</div>
    <div className="gr-sum"><span>全圈牆溫加權 <b data-testid="gr-boundary-term">{num(part.boundary)}</b></span><i>＋</i>
      <span>室內源的貢獻 <b data-testid="gr-source-term">{num(part.source)}</b></span><i>＝</i>
      <span>觀測點的解 <b data-testid="gr-total">{num(part.total)}</b></span></div>
    <div className="gr-buttons"><button type="button" data-testid="gr-source-toggle" aria-pressed={heated} onClick={()=>heat(!heated)}>{heated?'關掉':'開啟'}室內熱源</button><span>目前 F = {heated?4:0}；不改牆溫。</span></div>
    </>:<><p>同一間房，這次讓牆保持零溫。交換「哪裡發熱、在哪裡量」，看看讀數會不會變。觀測頁的 x 在兩個鏡頭中是同一點。</p>
    <div className="gr-spread"><figure><svg data-testid="gr-pair-map" viewBox="0 0 380 292" role="group" aria-label="拖動兩個內點，交換點源與觀測位置" {...eventProps}>
      {bg()}{[.025,.05,.09,.15,.25,.4].map(level=>{const v=Math.exp(-2*PI*level),den=1-(source.x**2+source.y**2)*v*v;
        const c=xy({x:source.x*(1-v*v)/den,y:source.y*(1-v*v)/den}),rr=(1-source.x**2-source.y**2)*v/den;
        return <circle key={level} cx={c[0]} cy={c[1]} r={rr*R} className="gr-contour"/>;})}
      <line x1={xy(x)[0]} y1={xy(x)[1]} x2={xy(y)[0]} y2={xy(y)[1]} className="gr-ray"/>
      {marker('y',y,swapped?'receiver':'source','gr-point-y')}{marker('x',x,swapped?'source':'receiver','gr-point-x')}
      <text x="176" y="278" textAnchor="middle" className="gr-axis-label">相同座標與單位 · 圓周的 G 為 0</text>
    </svg><figcaption>十字是點源；圓心點是觀測器。曲線是單位點源的等值線，不是上一幕牆上的權重。</figcaption></figure>
    <div className="gr-read"><small>相同單位的兩次量測</small><dl><div><dt>現在：{swapped?'x 發熱 → y 量測':'y 發熱 → x 量測'}</dt><dd data-testid="gr-G">{gNum(G)}</dd></div>
      <div><dt>反過來量一次</dt><dd data-testid="gr-G-reverse">{gNum(reverse)}</dd></div></dl>
      <button data-testid="gr-swap" type="button" onClick={()=>swap(!swapped)}>互換點源與觀測</button>
      <p>{G===null?'兩點重合：點源處是對數奇異點，不能填入一個有限讀數。':'兩個位置不動，發熱與量測的工作互換。相同的是兩點之間的讀數，不是整張溫度圖。'}</p>
    </div></div><div className="gr-buttons"><span>要移動哪一點？</span>{(['x','y'] as const).map(k=><button type="button" key={k} aria-pressed={picked===k} data-testid={'gr-pick-'+k} onClick={()=>pick(k)}>{k}</button>)}
      <button data-testid="gr-coincide" type="button" onClick={()=>setY({...x})}>讓兩點重合</button><button data-testid="gr-separate" type="button" onClick={()=>setY(Math.hypot(x.x,x.y)>.05?{x:-x.x,y:-x.y}:initY)}>把兩點分開</button></div></>}
    <footer><span>拖動圓內的點，或聚焦後按方向鍵；Shift 加大步幅。可探索半徑 ≤ 0.8。</span><button type="button" data-testid="gr-reset" onClick={reset}>重設實驗</button></footer>
  </section>;
}
