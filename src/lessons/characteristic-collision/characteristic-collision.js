import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,plate,graph} from '../figures.js';
import {burgers,meeting,transport} from './model.js';

renderDocumentMath();
const ticks=(...ns)=>ns.map(n=>[n,show(n)]);
const m=(key,value,digits=4)=>[key+'='+texNumber(value,digits)];
const mark=(x,y,c=warm,r=4)=>dot(x,y,r,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.1"');
const tAxis=[0,1.8], aAxis=[-3.6,3.6];
const labelGrid=seq(-3.4,3.4,16);
function spacetime(heading,t,labels,flow,selected){
  return graph({heading,xDomain:[-5.3,5.3],yDomain:tAxis,xticks:ticks(-4,-2,0,2,4),yticks:[0,.6,1.2,1.8],
    curves:[],extras:(X,Y,T,B)=>{
      const traces=labels.map(a=>line(X(flow(a,0).x),Y(0),X(flow(a,1.8).x),Y(1.8),stroke(gray,1.12)+' opacity=".72"')).join('');
      const active=flow(selected,t);
      return traces+line(X(-5.3),Y(t),X(5.3),Y(t),dashed(blue))+
        line(X(flow(selected,0).x),Y(0),X(flow(selected,1.8).x),Y(1.8),stroke(warm,2.1))+mark(X(active.x),Y(t));
    }});
}
function profile(t,A,kind,linear,selected,tau=t*A){
  const draw=a=>linear?transport(a,t,.75,kind):burgers(a,t,A,kind);
  const xExtent=[-5.3,5.3],lim=1.16*A;
  const branch=seq(...aAxis,linear?180:380);
  const isFormal=!linear&&tau>1;
  const heading=linear?'線性傳輸的當前剖面':isFormal?'形式延拓｜同一位置可有多值':tau===1?'臨界剖面｜不是 C¹ 解':'Burgers 的當前剖面';
  const s=draw(selected);
  return graph({heading,xDomain:xExtent,yDomain:[-lim,lim],xticks:ticks(-4,-2,0,2,4),yticks:[-A,0,A],
    curves:[[x=>burgers(x,0,A,kind).u,gray,true]],
    extras:(X,Y)=>path(branch.map(a=>{const v=draw(a);return [X(v.x),Y(v.u)];}),isFormal?dashed(warm):stroke(teal,2.45)),
    marks:[[s.x,s.u,warm]]});
}

{
  const f=plate('roads',renderSegments);
  f.watch(()=>{
    const kind=f.control('shape').value,t=f.number('t'),a=f.number('a'),n=f.number('n');
    const as=seq(...aAxis,n-1), r=burgers(a,t,1,kind);
    f.draw(spacetime('固定速度｜線條平行',t,as,(a,s)=>transport(a,s,.75,kind),a),
      spacetime('速度取決於所攜帶的值',t,as,(a,s)=>burgers(a,s,1,kind),a),
      profile(t,1,kind,true,a),profile(t,1,kind,false,a));
    f.values({t:show(t),a:show(a),n});
    f.math(m('g(a)',r.u),'。固定速度時 ',m('x_{\\mathrm{lin}}',a+.75*t),'；Burgers 時 ',m('X(a,t)',r.x),'。兩條線都攜帶相同的初值。',t>1?'非線性剖面只畫形式延拓。':'');
  });
}
function crashPaths(A,d,now,space){
  const meet=meeting(A,d);
  const scale=Math.max(2.3,d+.8), end=1.83, sc=Math.max(1,A), cx=165,by=205;
  const P=(x,t,u)=>space?[cx+55*x/scale+33*u/sc,by-87*t+28*u/sc]:[cx+71*x/scale,by-87*t];
  const [ox,oy]=P(0,0,0);
  let art=title(23,space?'保留高度，兩條線仍然分開':'丟掉高度，投影在 × 處交會');
  art+=line(...P(-scale,0,0),...P(scale,0,0),'class="axis"')+line(ox,oy,...P(0,end,0),'class="axis"');
  art+=text(...P(scale*1.13,0,0),'x')+text(ox+6,44,'t/T*');
  if(space)art+=line(ox,oy,...P(0,0,A*1.1),dashed(gray))+text(...P(0,-.02,A*1.28),'u');
  for(const [i,a] of [-d,d].entries()){
    const color=i?blue:warm,u=burgers(a,0,A).u;
    const start=P(a,0,u),finish=P(a+end*u/A,end,u),at=P(a+now*u/A,now,u);
    art+=line(...start,...finish,i?dashed(color):stroke(color,2.2))+mark(...at,color,5);
    const target=P(0,meet.tau,u);
    art+=space?line(...target,...P(0,meet.tau,0),dashed(gray))+mark(...target,color,4):'';
  }
  const [x,y]=P(0,meet.tau,0);
  if(!space)art+=line(x-4,y-4,x+4,y+4,stroke(ink,2))+line(x-4,y+4,x+4,y-4,stroke(ink,2));
  art+=text(20,231,space?'橘、藍在交會時刻具有不同高度':'× 是這對標籤在時空中的交點');
  return svg(360,248,space?'完整狀態的不同高度':'特徵線投影的交點',art);
}
{
  const f=plate('crash',renderSegments);
  const time=f.control('t');
  const play=f.el('play');
  let frame=0, previous=0;
  const seek=value=>{
    time.value=String(value);
    time.dispatchEvent(new Event('input'));
  };
  const pause=()=>{
    cancelAnimationFrame(frame);
    frame=0;
    play.textContent='播放';
  };
  const advance=now=>{
    if(now-previous>=32){
      const next=Number(time.value)+(now-previous)*.00036;
      previous=now;
      seek(Math.min(next,Number(time.max)));
      if(next>=Number(time.max)){pause();return;}
    }
    frame=requestAnimationFrame(advance);
  };
  play.addEventListener('click',()=>{
    if(frame){pause();return;}
    if(Number(time.value)>=Number(time.max))seek(Number(time.min));
    previous=performance.now();
    play.textContent='暫停';
    frame=requestAnimationFrame(advance);
  });
  time.addEventListener('pointerdown',pause);
  time.addEventListener('keydown',pause);
  f.el('critical').addEventListener('click',()=>{pause();seek(1);});
  f.el('meet').addEventListener('click',()=>{
    pause();
    seek(meeting(f.number('A'),f.number('d')).tau);
  });
  f.watch(()=>{
    const tau=f.number('t'),A=f.number('A'),t=tau/A,d=f.number('d'),a=f.number('a'),view=f.control('view').value;
    const now=burgers(a,t,A),meet=meeting(A,d);
    let panel;
    if(view==='map'||view==='jac'){
      const map=view==='map';
      const fn=a=>map?burgers(a,t,A).x:burgers(a,t,A).jac;
      panel=graph({heading:map?'a → X(a,t)｜看它還單調嗎？':'映射的 Jacobian ∂X/∂a',xDomain:aAxis,
        yDomain:map?[-5.5,5.5]:[-.86,2.9],xticks:ticks(-3,0,3),yticks:map?[-4,-2,0,2,4]:[-.8,0,1,2],
        curves:map?[[x=>x,gray,true],[fn,teal]]:[[fn,teal]],marks:[[a,fn(a),warm]],extras:(X,Y)=>{
          return map?'':line(X(-3.6),Y(0),X(3.6),Y(0),dashed(gray));
        }});
    }else panel=crashPaths(A,d,tau,view==='state');
    f.draw(profile(t,A,'sine',false,a,tau),panel);
    f.values({amplitude:show(A),t:show(tau,3),d:show(d),a:show(a)});
    const text=tau<1?'全域仍可光滑反解。':tau===1?'首次失去局部光滑反解。':'剖面已非單射，虛線只作形式延拓。';
    f.math(m('t',t),'，',m('T_*',1/A),'，',m('u',now.u),'，',m('X_a',now.jac),'。',text,
      ...(tau===1&&a===0||now.slope===null?[' 此標籤上分母為零。']:
        [tau>1?' 該局部形式分支的斜率 ':' 空間斜率 ',m('u_x',now.slope),'。']),
      ' 兩條選定特徵的交會時間 ',m('t_c',meet.t),'，其高度為 ',[texNumber(meet.height,4)+'\\,,\\ '+texNumber(-meet.height,4)],'。');
  });
}
