import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,arrow,plate,graph} from '../figures.js';
import {gradientMix,transportMix,familyPlane} from './model.js';

renderDocumentMath();
const ticks=(...numbers)=>numbers.map(n=>[n,show(n)]);
const m=(key,value)=>[key+'='+texNumber(value,4)];
const vec=(key,[a,b])=>[key+'=('+texNumber(a,3)+','+texNumber(b,3)+')'];
const ring=(x,y,r,attrs)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+attrs+'/>';
const mark=(x,y,c,r=4)=>dot(x,y,r,'fill="'+c+'" stroke="var(--chart)" stroke-width="1"');
function unitDiagram(heading,v,{basis=false,tangent=false}={}){
  const cx=181,cy=134,r=51;
  const P=(x,y)=>[cx+x*r,cy-y*r];
  let art=title(31,heading)+line(...P(-1.6,0),...P(1.65,0),'class="axis"')+
    line(...P(0,-1.55),...P(0,1.55),'class="axis"')+
    ring(cx,cy,r,'fill="var(--fill-blue)" fill-opacity=".32" '+dashed(blue))+
    text(265,152,'p₁')+text(190,59,'p₂')+text(32,227,'虛線圓表示合法的單位梯度');
  if(basis)art+=arrow([cx,cy],P(1,0),warm)+arrow([cx,cy],P(0,1),blue);
  const q=P(...v);
  if(tangent)art+=arrow(q,P(v[0]-.42*v[1],v[1]+.42*v[0]),warm);
  return svg(360,244,heading,art+arrow([cx,cy],q,teal)+mark(...q,teal));
}
{
  const f=plate('mix',renderSegments), track=[-4,4];
  f.watch(()=>{
    const a=f.number('a'),b=f.number('b'),t=f.number('t'),isTransport=f.control('kind').value==='transport';
    f.control('t').disabled=!isTransport;
    if(isTransport){
      const y=Math.max(1.19,1.08*Math.hypot(a,b));
      const state=transportMix(0,t,a,b);
      f.draw(graph({heading:'同一個傳輸方程的三條曲線',xDomain:track,yDomain:[-y,y],xticks:ticks(-4,-2,0,2,4),yticks:[-1,0,1],
        curves:[[x=>Math.sin(x-t),warm,true],[x=>Math.cos(x-t),blue,true],[x=>transportMix(x,t,a,b).value,teal]]}),
      graph({heading:'原點一帶，兩項變化率相抵',xDomain:track,yDomain:[-y,y],xticks:ticks(-4,-2,0,2,4),yticks:[-1,0,1],
        curves:[[x=>transportMix(x,t,a,b).dx,warm],[x=>transportMix(x,t,a,b).dt,blue,true]],marks:[[0,state.dx,warm],[0,state.dt,blue]]}));
      f.math('原點 ',m('u_x',state.dx),'，',m('u_t',state.dt),'，',['u_t+u_x=0'],'。右圖實線為空間變化率、虛線為時間變化率。');
    }else{
      const state=gradientMix(a,b);
      const d=[-1.35,1.35],lim=Math.max(1.6,1.45*Math.abs(a+b));
      f.draw(graph({heading:'對角線剖面 x = y',xDomain:d,yDomain:[-lim,lim],xticks:ticks(-1,0,1),yticks:[-1,0,1],
        curves:[[x=>(a+b)*x,teal],[x=>x,warm,true]],extras:(X,Y)=>path(seq(...d,20).map(x=>[X(x),Y(x)]),stroke(blue,2)+' stroke-dasharray="1 5"')}),
        unitDiagram('三個梯度與合法坡度的圓',state.gradient,{basis:true}));
      f.math('在左圖剖面上，兩個原平面恰好重合。右圖 ',vec('Du',state.gradient),'，',m('|Du|',state.length),'，',m('|Du|^2-1',state.residual),'。');
    }
    f.values({a:show(a),b:show(b),t:isTransport?show(t):'—'});
  });
}

{
  const f=plate('family',renderSegments), rad=Math.PI/180;
  f.watch(()=>{
    const deg=f.number('a'),b=f.number('b'),redundant=f.control('kind').value==='redundant';
    const param=redundant?deg/120:deg*rad,state=familyPlane(param,b,redundant);
    f.el('first').textContent=redundant?'第一個高度 a':'坡向 θ（度）';
    f.el('second').textContent=redundant?'第二個高度 b':'高度 c';
    const P=(x,y,z)=>[176+54*x-46*y,142+23*x+17*y-16*z];
    const surface=(x,y)=>P(x,y,state.value(x,y));
    let art=title(29,'平面的坡向與截距');
    for(const a of seq(-1,1,8)){
      art+=line(...surface(a,-1),...surface(a,1),stroke(teal,1.15));
      art+=line(...surface(-1,a),...surface(1,a),stroke(teal,1.15));
    }
    art+=arrow(P(0,0,0),P(1.36,0,0),gray)+arrow(P(0,0,0),P(0,1.36,0),gray)+line(...P(0,0,0),...P(0,0,state.height),dashed(warm));
    const g=state.gradient;
    art+=arrow(P(0,0,0),P(.74*g[0],.74*g[1],0),warm);
    art+=mark(...P(0,0,state.height),warm)+mark(...surface(.5,-.25),ink,3);
    const [xx,xy]=P(1.45,0,0),[yx,yy]=P(0,1.45,0);
    art+=text(xx,xy+6,'x')+text(yx,yy+8,'y')+text(29,224,'橘點是截距，黑點是矩陣取樣位置');
    f.draw(svg(360,244,'平面線框、座標軸及高度截距',art),
      unitDiagram(redundant?'改兩個參數，坡向都相同':'坡向在圓上轉動',g,{tangent:!redundant}));
    const mat=state.matrix.map(row=>row.map(v=>texNumber(v,3)).join('&')).join('\\\\');
    f.math(vec('Dw',g),'，',['|Dw|=1'],'，',['|Dw|^2-1=0'],'。',['M=\\begin{pmatrix}'+mat+'\\end{pmatrix}'],'，',m('\\operatorname{rank}M',state.rank),'。',redundant?'同一個高度可由多組參數取得。':'角度改坡向，高度只抬高平面。');
    f.values({a:show(redundant?param:deg,3),b:show(b)});
  });
}
