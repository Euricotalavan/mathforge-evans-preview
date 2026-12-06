import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,arrow,plate,graph} from '../figures.js';
import {lineEnvelope,coneJet,offset,branchJet,branches,branchSlice} from '../complete-integrals/model.js';

renderDocumentMath();
const ticks=(...a)=>a.map(n=>[n,show(n)]);
const m=(key,value,digits=4)=>[key+'='+texNumber(value,digits)];
const v=(key,[a,b])=>[key+'=('+texNumber(a,3)+','+texNumber(b,3)+')'];
const point=(x,y,c,r=4)=>dot(x,y,r,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.25"');
const plotLine=(X,Y,range,slope,intercept,attr)=>{
  const [left,right,bottom,top]=range;
  if(slope===0)return intercept<bottom||intercept>top?'':line(X(left),Y(intercept),X(right),Y(intercept),attr);
  const a=(bottom-intercept)/slope,b=(top-intercept)/slope;
  const from=Math.max(left,Math.min(a,b)),to=Math.min(right,Math.max(a,b));
  return from>to?'':line(X(from),Y(slope*from+intercept),X(to),Y(slope*to+intercept),attr);
};
const turn=2*Math.PI;
const rad=Math.PI/180;

{
  const f=plate('lines',renderSegments), range=[-2.45,2.85,-3.35,7.2];
  f.watch(()=>{
    const n=f.number('n'),a=f.number('a'),h=f.number('d'),showParabola=f.control('show').value==='show';
    const {intersection,tangent}=lineEnvelope(a,h);
    const parabola=x=>Math.min(7.2,x*x);
    f.draw(graph({width:466,height:275,heading:'兩條直線靠近時，交點往哪裡去？',xDomain:range.slice(0,2),yDomain:range.slice(2),
      xticks:ticks(-2,-1,0,1,2),yticks:[-3,0,2,4,6],samples:seq(-2.45,Math.sqrt(7.2),180),
      curves:showParabola?[[parabola,teal]]:[],
      extras:(X,Y)=>{
        const background=seq(-2.5,2.5,n-1).map(b=>plotLine(X,Y,range,2*b,-b*b,stroke(gray,1)+' opacity=".51"')).join('');
        const p=[X(tangent[0]),Y(tangent[1])],d=5;
        return background+plotLine(X,Y,range,2*a,-a*a,stroke(warm,2.7))+
          (h?plotLine(X,Y,range,2*(a+h),-((a+h)**2),dashed(blue)):'')+
          (showParabola?path([[p[0]-d,p[1]],[p[0],p[1]-d],[p[0]+d,p[1]],[p[0],p[1]+d],[p[0]-d,p[1]]],stroke(teal,2)):'')+
          (intersection?point(X(intersection[0]),Y(intersection[1]),blue,4):'');
      }}));
    f.values({n,a:show(a),d:show(h)});
    f.math(intersection?'兩線交於 ':'兩線重合，沒有唯一交點。',...(intersection?[v('(x,y)',intersection),'。']:[]),
      ...(showParabola?['切點 ',v('(a,a^2)',tangent),'。']:[]),...(!h?['再增加參數差，便能追蹤交點的極限。']:[]));
  });
}

{
  const f=plate('cone',renderSegments);
  const P=(x,y,z=0)=>[175+62*x-46*y,161+18*x+20*y-40*z];
  const drawCone=(r,deg,sign,state)=>{
    let art=title(22,sign>0?'上方圓錐的線框':'下方圓錐的線框');
    const ring=(size,z)=>seq(0,turn,64).map(a=>P(size*Math.cos(a),size*Math.sin(a),z));
    art+=path(ring(1.56,0),dashed(gray));
    const angle=deg*rad;
    art+=arrow(P(0,0),P(1.62,0),gray)+arrow(P(0,0),P(0,1.62),gray)+
      text(...P(1.75,0),'x')+text(...P(0,1.74),'y');
    for(const size of [.44,.85,1.32])art+=path(ring(size,sign*size),stroke(teal,1.2));
    for(const a of seq(0,turn,12).slice(1))art+=line(...P(0,0,0),...P(1.32*Math.cos(a),1.32*Math.sin(a),sign*1.32),stroke(teal,.95));
    if(state.gradient){
      const [p,q]=state.gradient;
      art+=path(seq(0,turn,64).map(a=>{
        const x=1.38*Math.cos(a),y=1.38*Math.sin(a);
        return P(x,y,p*x+q*y);
      }),dashed(warm));
      const x=r*Math.cos(angle),y=r*Math.sin(angle);
      art+=line(...P(x,y),...P(x,y,state.value),dashed(ink))+point(...P(x,y),ink)+point(...P(x,y,state.value),warm,5)+
        arrow(P(x,y),P(x+.35*p,y+.35*q),warm);
    }else{
      for(const a of seq(0,turn,9).slice(1))art+=arrow(P(0,0),P(.6*Math.cos(a),.6*Math.sin(a)),gray);
      const x=sign*Math.cos(angle),y=sign*Math.sin(angle);
      art+=arrow(P(0,0),P(.85*x,.85*y),warm)+point(...P(0,0),ink,5);
    }
    art+=text(22,251,state.gradient?'橘虛線是所選平面的圓形邊界':'灰箭頭示意多個方向，橘色是接近極限');
    return svg(360,263,'圓錐、座標地面及所選切平面的線框',art);
  };
  f.watch(()=>{
    const r=f.number('r'),deg=f.number('angle'),n=f.number('n'),s=Number(f.control('sign').value);
    const a=deg*rad,x=r*Math.cos(a),y=r*Math.sin(a), state=coneJet(x,y,s);
    const domain=[-1.65,1.65];
    f.draw(drawCone(r,deg,s,state),
      graph({height:263,heading:'沿接近方向切開圓錐',xDomain:domain,yDomain:[-1.8,1.8],xticks:ticks(-1.5,0,1.5),yticks:[-1.5,0,1.5],
        curves:[[q=>s*Math.abs(q),teal]],marks:[[r,state.value,ink]],
        extras:(X,Y)=>{
          let art=seq(0,turn,n).slice(0,n).map(theta=>{
            const p=Math.cos(theta-a);
            return line(X(domain[0]),Y(p*domain[0]),X(domain[1]),Y(p*domain[1]),dashed(gray)+' opacity=".56"');
          }).join('');
          if(state.gradient)art+=line(X(domain[0]),Y(s*domain[0]),X(domain[1]),Y(s*domain[1]),stroke(warm,2));
          return art;
        }}));
    f.values({r:show(r),angle:deg,n});
    if(state.gradient){
      const theta=(state.angle/rad+360)%360;
      f.math(v('(x,y)',[x,y]),'，',m('v',state.value),'，',m('\\theta/(\\pi/180)',theta,1),'。',v('Dv=D_xw',state.gradient),
        '，',m('w_{\\theta\\theta}',state.hessian),'。同一點的高度與坡度都相同。');
    }else{
      f.math('在原點，各角度都是駐點，且 ',['w_{\\theta\\theta}=0'],'。沿目前方向靠近時的梯度極限 ',v('p',[s*Math.cos(a),s*Math.sin(a)]),'。原點沒有單一梯度。');
    }
  });
  const target=f.el('drawing');
  const move=event=>{
    const pane=target.querySelector('svg');
    const matrix=pane.getScreenCTM();
    if(!matrix)return;
    const local=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    const dx=local.x-175,dy=local.y-161;
    const x=(20*dx+46*dy)/2068,y=(-18*dx+62*dy)/2068;
    const r=Math.min(1.5,Math.hypot(x,y));
    f.control('r').value=String(Math.round(r*100)/100);
    if(r>.007)f.control('angle').value=String(Math.round((Math.atan2(y,x)/rad+360)%360)%360);
    f.control('r').dispatchEvent(new Event('input'));
  };
  target.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('svg')!==target.querySelector('svg'))return;
    target.setPointerCapture(event.pointerId);
    move(event);
  });
  target.addEventListener('pointermove',event=>{if(target.hasPointerCapture(event.pointerId))move(event);});
}

{
  const f=plate('branches',renderSegments);
  const picker=f.control('pick');
  let records=[],previous=null,changed=false;
  picker.addEventListener('input',()=>{
    previous=records[Number(picker.value)]?.angle??null;
    changed=true;
  });
  f.watch(()=>{
    const kind=f.control('kind').value,x=f.number('x'),y=f.number('y'),e=f.number('e');
    const solving=f.control('stage').value==='stationary';
    f.el('stationary').hidden=!solving;
    const candidates=branches(x,y,kind,e);
    f.control('e').disabled=kind==='zero';
    records=candidates.roots;
    let active=0;
    if(records.length&&previous!==null){
      const distance=a=>Math.abs(Math.atan2(Math.sin(a-previous),Math.cos(a-previous)));
      for(let i=1;i<records.length;i++)if(distance(records[i].angle)<distance(records[active].angle))active=i;
    }
    const dots=records.map((v,i)=>{
      const label=(i+1)+' · '+show(v.angle/rad,2)+'° · '+(v.regular?(v.hessian>0?'局部極小':'局部極大'):'近退化');
      return '<option value="'+i+'">'+label+'</option>';
    });
    picker.innerHTML=dots.join('')||'<option>'+ (candidates.all?'所有角度皆為駐點':'沒有可辨認的根') +'</option>';
    picker.disabled=records.length===0;
    if(records.length)picker.value=String(active);
    const selected=records[active];
    if(selected||changed)previous=selected?.angle??null;
    changed=false;
    const sample=degrees=>offset(kind,e,degrees*rad)[0];
    const jet=degrees=>branchJet(x,y,degrees*rad,kind,e).value;
    const heights=seq(0,360,150);
    const amplitude=Math.max(.76,1.14*Math.max(...heights.map(a=>Math.abs(jet(a)))));
    const highlight=(X,Y,theta,value)=>point(X(theta),Y(value),warm,5);
    const parameterPlot=graph({height:248,heading:'這個位置上，哪幾個角度駐點？',xDomain:[0,360],yDomain:[-amplitude,amplitude],xticks:ticks(0,90,180,270,360),yticks:[-.75*amplitude,0,.75*amplitude],
      samples:heights,curves:[[jet,teal]],marks:records.map((p,i)=>[p.angle/rad,p.value,i===active?warm:ink])});
    const cross=branchSlice(x,y,kind,e,selected);
    let right=parameterPlot;
    if(f.control('view').value==='slice'){
      if(cross){
        const q=cross.width,steps=seq(-q,q,80);
        const tangent=d=>selected.gradient[0]*d;
        const curve=steps.map(d=>cross.at(d).value-selected.value);
        const scale=Math.max(.001,1.13*Math.max(...curve.map(Math.abs),Math.abs(tangent(q))));
        const exes=[[-q,show(-q,4)],[0,'0'],[q,show(q,4)]];
        right=graph({height:248,heading:'局部剖面｜高度相對於切點',xDomain:[-q,q],yDomain:[-scale,scale],xticks:exes,yticks:[0],
          samples:steps,curves:[[d=>cross.at(d).value-selected.value,teal],[tangent,warm,true]],marks:[[0,0,ink]]});
      }else right=svg(360,248,'此點不繪製局部包絡剖面',title(29,'暫無可辨認的局部剖面')+
        text(29,102,'請回到參數高度曲線查看候選點，')+
        text(29,127,'或將觀察點移離近退化的位置。'));
    }
    const geometry=graph({height:248,heading:'從所有高度挑出一條子族',xDomain:[0,360],yDomain:[-.76,.76],xticks:ticks(0,90,180,270,360),yticks:[-.5,0,.5],
      samples:heights,curves:[[()=>-.5,gray,true],[()=>0,gray,true],[()=>.5,gray,true],[sample,blue]],
      extras:(X,Y,T,B)=>solving&&selected?line(X(selected.angle/rad),T,X(selected.angle/rad),B,dashed(warm))+highlight(X,Y,selected.angle/rad,sample(selected.angle/rad)):''});
    f.draw(solving?right:geometry);
    f.values({x:show(x),y:show(y),e:kind==='zero'?'—':show(e)});
    const forms={zero:'0',constant:'e',shift:'e(\\cos\\theta-\\tfrac12\\sin\\theta)',fold:'e\\cos(2\\theta)'};
    const family=['h(\\theta)='+forms[kind]];
    if(!solving){
      f.math(family,'。先辨認藍色子族如何從灰色的高度範圍選出。切到駐點視圖會保留同一個 x、y 與高度函數。');
      return;
    }
    if(!selected){
      f.math(family,'。',candidates.all?'所有參數都是駐點，二階參數導數也為零。此點沒有由隱函數定理選出的分支。':'在目前的數值容差內未分辨出駐點。');
      return;
    }
    f.math(family,'。找到 ',String(records.length),' 個駐點。所選包絡值 ',m('v',selected.value),'，',
      m('w_\\theta',selected.residual),'，',m('w_{\\theta\\theta}',selected.hessian),'。',v('D_x w',selected.gradient),'。',
      selected.regular?'這一支通過局部非退化檢查，包絡梯度等於所選平面梯度。':'二階導數落在近零容差內，先保留這個駐點，不推論光滑分支。',
      ...(cross&&f.control('view').value==='slice'?['剖面沿水平位置移動，綠實線是包絡分支，橘色虛線是切平面。']:[]));
  });
}
