import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,arrow,plate,graph} from '../figures.js';
import {stateAt,rotate,texture,normalState,bookState} from '../characteristic-collision/model.js';

renderDocumentMath();
const ticks=(...xs)=>xs.map(x=>[x,show(x,2)]);
const m=(key,x,digits=4)=>[key+'='+texNumber(x,digits)];
const pair=(key,[x,y])=>[key+'=('+texNumber(x,3)+','+texNumber(y,3)+')'];
const mark=(x,y,c=warm,r=4)=>dot(x,y,r,'fill="'+c+'" stroke="var(--chart)" stroke-width="1"');
const rect=(x,y,w,h,attr)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" '+attr+'/>';
const outline=(a,c)=>stroke(c,a);
const axes=(X,Y,d)=>line(X(-d),Y(0),X(d),Y(0),'class="axis"')+line(X(0),Y(-d),X(0),Y(d),'class="axis"');

function stateLog(samples,cursor,t){
  const T=lin(0,2.4,65,332),read=[['位置 x','x',teal],['高度 z','z',warm],['坡度 p','p',blue],['餘量 F','F',ink]];
  let art=title(28,'同一條線的四項讀值');
  for(const [row,[name,key,color]] of read.entries()){
    const y=66+row*43, values=samples.map(o=>o.state[key]), lo=Math.min(...values),hi=Math.max(...values);
    const pad=Math.max(.12,(hi-lo)*.18),Y=lin(lo-pad,hi+pad,y+10,y-10);
    art+=line(T(0),y,T(2.4),y,'class="grid"')+text(12,y+4,name)+
      path(samples.map(o=>[T(o.s),Y(o.state[key])]),stroke(color,1.65))+mark(T(t),Y(cursor[key]),color,4);
  }
  art+=line(T(t),48,T(t),208,dashed(gray))+text(65,232,'0')+text(287,232,'s = 2.4');
  return svg(360,247,'位置、函數值、坡度與餘量的演化',art);
}
{
  const f=plate('state',renderSegments);
  const models={linear:'p+z-x',quasi:'zp-1',full:'p^2/2+z-x'};
  f.watch(()=>{
    const kind=f.control('kind').value,v=f.number('v'),d=f.number('d'),s=f.number('s'),stage=f.control('proof').value;
    const all=seq(0,2.4,110).map(t=>({s:t,state:stateAt(kind,v,d,t)}));
    const state=stateAt(kind,v,d,s),initial=all[0].state;
    const end=all.at(-1).state;
    const tangentWidth=(end.x-initial.x)*.14;
    const xrange=[initial.x-tangentWidth-.05,end.x+tangentWidth+.05];
    const min=Math.min(initial.z,state.z-tangentWidth*Math.abs(state.p))-.25;
    const max=Math.max(end.z,state.z+tangentWidth*Math.abs(state.p))+.3;
    f.draw(graph({heading:'曲面剖面與當前切線',xDomain:xrange,yDomain:[min,max],
      xticks:ticks(initial.x,end.x),yticks:[initial.z,end.z],curves:[],marks:[[state.x,state.z,warm]],
      extras:(X,Y)=>path(all.map(o=>[X(o.state.x),Y(o.state.z)]),stroke(teal,2.4))+
        line(X(state.x-tangentWidth),Y(state.z-state.p*tangentWidth),X(state.x+tangentWidth),Y(state.z+state.p*tangentWidth),dashed(warm))}),
    stateLog(all,state,s));
    f.values({v:show(v),d:show(d,3),s:show(s,3)});
    const proof={
      along:['沿路的二階部分 ',['\\dot p_i=\\boxed{\\sum_j u_{x_i x_j}\\dot x_j}'],'。'],
      space:['從原方程拿到同樣的二階部分 ',['\\boxed{\\sum_jF_{p_j}u_{x_jx_i}}=-F_zp_i-F_{x_i}'],'。'],
      match:['令 ',['\\dot x_j=F_{p_j}'],' 對齊盒內的係數，得到 ',['\\dot p_i=-F_zp_i-F_{x_i}'],'。'],
    };
    f.math(['F='+models[kind]],'。',m('x',state.x),'，',m('z',state.z),'，',m('p',state.p),'，',
      m('\\dot x',state.flow.x),'。',m('F(0)',Math.round(initial.F*1e12)/1e12),'，',m('F(s)',Math.round(state.F*1e12)/1e12),'。',...proof[stage]);
  });
}

function heatmap(heading,k,angle,start){
  const span=1.54,X=lin(-span,span,51,307),Y=lin(-span,span,257,42);
  const n=30,dx=2*span/n,w=256/n,h=215/n;
  let art=title(34,heading);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=-span+(i+.5)*dx,y=span-(j+.5)*dx,g=texture(...rotate(x,y,-angle),k);
    art+=rect(51+i*w,42+j*h,w+.23,h+.23,'fill="var(--boat)" opacity="'+(.045+.86*g).toFixed(3)+'"');
  }
  art+=axes(X,Y,span);
  const p=rotate(...start,angle);
  if(angle!==0){
    art+=path(seq(0,angle,60).map(h=>{const [x,y]=rotate(...start,h);return [X(x),Y(y)];}),dashed(warm));
    art+=mark(X(start[0]),Y(start[1]),gray,3.2);
  }
  art+=mark(X(p[0]),Y(p[1]),warm,5)+text(312,Y(0)+6,'x')+text(185,51,'y');
  return svg(360,272,heading,art);
}
{
  const f=plate('rotate',renderSegments);
  f.watch(()=>{
    const kind=f.control('kind').value,x=f.number('x'),y=f.number('y'),w=f.number('w'),t=f.number('t'),angle=w*t;
    const pos=rotate(x,y,angle),initial=texture(x,y,kind),now=texture(...rotate(...pos,-angle),kind);
    f.draw(heatmap('初始分布及出發點',kind,0,[x,y]),heatmap('旋轉後的分布與觀察點',kind,angle,[x,y]));
    f.values({x:show(x),y:show(y),w:show(w),t:show(t,3)});
    f.math(pair('\\mathbf x(t)',pos),'，',m('\\omega t',angle),'，',m('g(\\mathbf a)',initial),'，',m('u(\\mathbf x(t),t)',now),'。',w===0||x===0&&y===0?'位置保持不動。':'逆旋轉恰好回到原初值位置。');
  });
}

{
  const f=plate('normal',renderSegments);
  f.watch(()=>{
    const kind=f.control('kind').value,side=Number(f.control('side').value),a=f.number('a'),s=f.number('s');
    const state=normalState(kind,a,side,s),ds=3.15,X=lin(-ds,ds,28,334),Y=lin(-ds,ds,248,45);
    const map=([x,y])=>[X(x),Y(y)];
    const set=seq(-Math.PI,Math.PI,100);
    let art=title(24,'從初始曲線向法向推進')+axes(X,Y,ds);
    for(const a0 of seq(-Math.PI,Math.PI,18)){
      const q=normalState(kind,a0,side,s);
      art+=line(...map(q.base),...map(q.point),dashed(gray));
    }
    art+=path(set.map(d=>map(normalState(kind,d,side,0).base)),stroke(gray,2));
    art+=path(set.map(d=>map(normalState(kind,d,side,s).point)),stroke(teal,2.5));
    art+=mark(...map(state.base),gray)+mark(...map(state.point),warm,5);
    art+=arrow(map(state.point),map(state.point.map((x,i)=>x+.56*state.p[i])),warm);
    art+=text(325,Y(0)+17,'x')+text(X(0)+6,62,'y');
    const rate=state.rate,at=q=>1+q*rate;
    const minimum=Math.min(at(1.55),0),maximum=Math.max(at(1.55),1);
    const space=(maximum-minimum)*.07;
    f.draw(svg(360,265,'初始曲線、法向直線與位移剖面',art),
      graph({heading:'切向間距如何改變？',xDomain:[0,1.55],yDomain:[minimum-space,maximum+space],xticks:ticks(0,.5,1,1.5),
        yticks:[0,1],curves:[[at,teal]],marks:[[s,state.jac,warm]],
        extras:(X,Y)=>line(X(0),Y(0),X(1.55),Y(0),dashed(gray))}));
    f.values({a:show(a),s:show(s)});
    const singular=Math.abs(state.jac)<1e-10;
    f.math(pair('X',state.point),'，',m('z',s),'，',pair('p',state.p),'，',m('|p|',Math.hypot(...state.p)),'。切向伸縮比例 ',[texNumber(state.jac,4)],'。',
      singular?'在選中點失去局部光滑反解。':state.jac<0?'已越過這條法線的退化點，圖線只是延拓。':'這一點的局部 Jacobian 非零，不保證整張圖沒有重疊。');
  });
}

function bookProjection(kind,a,s,end){
  const sample=q=>bookState(kind,a,q);
  const active=sample(s);
  const c=kind==='1'?1.65:kind==='2'?2.95:10.2;
  const X=kind==='1'?lin(0,c,58,330):kind==='3'?lin(0,c,59,330):lin(-1.4,c,46,335);
  const Y=kind==='3'?lin(-3.8,3.8,228,44):lin(0,kind==='1'?c:1.65,219,42);
  const d=kind==='1'?seq(.2,1.55,7):seq(-1.15,1.2,9);
  const track=(a,limit)=>seq(0,limit,42).map(q=>{const p=bookState(kind,a,q);return [X(p.x),Y(p.y)];});
  let art=title(24,'從邊界出發的投影');
  const xb=kind==='3'?0:kind==='1'?0:-1.4;
  const yb=kind==='3'?-3.8:0;
  const ymax=kind==='3'?3.8:kind==='1'?c:1.65;
  art+=line(X(xb),Y(0),X(c),Y(0),'class="axis"')+line(X(0),Y(yb),X(0),Y(ymax),'class="axis"');
  if(kind==='3')for(const sign of [-1,1])art+=line(X(0),Y(0),X(c),Y(sign*c/4),dashed(blue));
  art+='<defs><clipPath id="book-window"><rect x="'+X(xb)+'" y="'+Y(ymax)+'" width="'+(X(c)-X(xb))+'" height="'+(Y(yb)-Y(ymax))+'"/></clipPath></defs><g clip-path="url(#book-window)">';
  for(const a0 of d)art+=path(track(a0,end),dashed(gray));
  art+=path(track(a,end),stroke(teal,2.3));
  if(active.x<=c)art+=mark(X(active.x),Y(active.y),warm,4.8);
  art+='</g>'+text(335,Y(0)+14,'x₁')+text(X(0)+6,53,'x₂');
  return svg(360,250,'原書例題的邊界與特徵線',art);
}
{
  const f=plate('book',renderSegments);
  const knob=f.control('a');
  f.watch(()=>{
    const kind=f.control('kind').value;
    knob.min=kind==='1'?'.2':'-1.25';
    knob.max=kind==='1'?'1.55':'1.25';
    const a=f.number('a'),s=f.number('s'),z=bookState(kind,a,s);
    const pole=kind==='2'&&a>0?1/a:Infinity;
    const limit=Math.min(1.6,pole===Infinity?1.6:pole*.997);
    const states=seq(0,limit,200).map(t=>[t,bookState(kind,a,t).z]);
    const vals=states.map(p=>p[1]),gap=kind==='2'?0:Math.max(...vals)*.1;
    const hi=kind==='2'?12:Math.max(1.05,Math.max(...vals)+gap);
    const low=kind==='2'?-1.45:-.12;
    f.draw(bookProjection(kind,a,s,1.6),
      graph({heading:'所選路線上的高度',xDomain:[0,1.6],yDomain:[low,hi],xticks:ticks(0,.8,1.6),yticks:[0,hi*.45,hi*.88],
        curves:[],marks:z.z!==null&&z.z<=hi?[[s,z.z,warm]]:[],
        extras:(X,Y,T,B)=>{
          const visible=states.filter(([,value])=>value!==null&&value<=hi);
          return path(visible.map(([t,y])=>[X(t),Y(y)]),stroke(teal,2.4))+
            (pole<=1.6?line(X(pole),T,X(pole),B,dashed(warm)):'');
        }}));
    f.values({a:show(a),s:show(z.s,3)});
    f.math(pair('\\mathbf x',[z.x,z.y]),'。',...(z.z===null?['已到達或越過極點，此處不接出高度。']:
      [m('z',z.z),'，',pair('p',z.p),'，',['F=0'],'。']),
      ...(Number.isFinite(pole)?['極點時間 ',m('s_*',pole),'。高度超出縱軸時保留精確讀值。']:[]),
      ...(kind==='3'&&a===0?['零標籤留在邊界，不能從它走進半空間。']:[]));
  });
}
