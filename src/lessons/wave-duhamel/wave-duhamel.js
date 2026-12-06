import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,text,title,svg,graph,dashed,dot,path,plate} from '../figures.js';
import {impulse,bump,sourceCone,sliceBounds,spaceWidth,timeWidth} from '../wave-energy/model.js';
import {playback,dragDiagram,setRange,errorText} from '../wave-energy/ui.js';

renderDocumentMath();
const lab=id=>plate(id,renderSegments);
const eq=(name,x)=>[name+'='+texNumber(x,4)];
const ticks=a=>a.map(v=>[v,show(v)]);
const dotFill=(x,y,c,size=4.5)=>dot(x,y,size,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.2"');
const rect=(x,y,w,h,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>';
{
  const f=lab('pulses');
  const events=[{at:.45,center:-1.5,strength:1},{at:1.45,center:.4,strength:-.7},{at:2.8,center:1.35,strength:1.1}];
  const palette=[warm,blue,'var(--we-purple)'], dash=['5 4','2 4','10 4 2 4'], names=['第一次','第二次','第三次'];
  const edits=['s','y','a'], fields=['at','center','strength'];
  function selected(){return Number(f.control('edit').value);}
  function sync(){for(let i=0;i<fields.length;i++)f.control(edits[i]).value=String(events[selected()][fields[i]]);}
  f.control('edit').addEventListener('input',sync);
  f.control('count').addEventListener('input',()=>{
    const count=Number(f.control('count').value);
    for(const opt of f.control('edit').options)opt.disabled=Number(opt.value)>=count;
    if(selected()>=count)f.control('edit').value='0';
    sync();
  });
  for(let i=0;i<edits.length;i++){
    const key=edits[i];
    f.control(key).addEventListener('input',()=>{events[selected()][fields[i]]=f.number(key);});
  }
  f.watch(()=>{
    const current=selected(), t=f.number('t'),c=f.number('c');
    const active=events.slice(0,Number(f.control('count').value));
    const T=lin(0,5,64,334), heights=[73,118,163];
    let art=title(30,'三次外力，三個開始時刻')+
      rect(T(0),46,T(t)-T(0),136,'var(--fill-green)')+
      line(T(t),46,T(t),187,stroke(teal,2))+text(31,213,'綠色右界是觀察時刻');
    for(const [i,event] of active.entries()){
      const row=heights[i], c0=palette[i];
      art+=line(T(0),row,T(5),row,'class="axis"');
      art+=text(18,row+5,String(i+1));
      if(event.at<=t)art+=line(T(event.at),row,T(t),row,stroke(c0,3)+' stroke-dasharray="'+dash[i]+'"');
      art+=dotFill(T(event.at),row,c0,i===current?7:4);
    }
    const xDomain=[-7,7], xx=seq(...xDomain,220);
    const mass=active.reduce((s,e)=>s+Math.abs(e.strength),0);
    const range=Math.max(1.05,mass*.52/c);
    const total=x=>active.reduce((sum,e)=>sum+impulse(x,t,e,c),0);
    f.draw(svg(360,230,'三個脈衝事件及目前已經歷的時間',art),
      graph({heading:'現在的波形｜分量與總和',xDomain,yDomain:[-range,range],xticks:ticks([-6,-3,0,3,6]),
        yticks:[-.8*range,0,.8*range],samples:xx,curves:[[total,teal]],
        extras:(X,Y,T,B)=>line(X(0),T,X(0),B,dashed(gray))+
          active.map((e,i)=>path(xx.map(x=>[X(x),Y(impulse(x,t,e,c))]),
             stroke(palette[i],2)+' stroke-dasharray="'+dash[i]+'"')).join(''),
        marks:[[0,total(0),teal]]}));
    f.values({s:show(events[current].at,3),y:show(events[current].center),a:show(events[current].strength),t:show(t,3),c:show(c)});
    const read=active.flatMap((e,i)=>{
      if(e.at>t)return [names[i]+'尚未發生。'];
      return [names[i]+'的年齡 ',[texNumber(t-e.at,3)] ,'，在原點貢獻 ',[texNumber(impulse(0,t,e,c),4)],'。'];
    });
    f.math(...read,'合計 ',eq('u(0,t)',total(0)),'。');
  });
  playback(f,.85);
}

{
  const f=lab('source');
  const X=lin(-7.1,7.1,37,340),S=lin(0,5,188,42);
  f.watch(()=>{
    const x=f.number('x'),t=f.number('t'),y=f.number('y'),s=f.number('s'),q=f.number('q'), frac=f.number('slice');
    const source={y,s,q}, current=frac*t, a=x-t,b=x+t, x1=x-(t-current), x2=x+(t-current);
    const polygon=X(a)+','+S(0)+' '+X(b)+','+S(0)+' '+X(x)+','+S(t);
    const cloud=rect(X(y-spaceWidth),S(s+timeWidth),X(y+spaceWidth)-X(y-spaceWidth),S(s-timeWidth)-S(s+timeWidth),'var(--fill-warm)');
    const g=title(31,'拖動觀察點，檢查哪一份過去進來')+
      '<defs><clipPath id="duhamel-past"><polygon points="'+polygon+'"/></clipPath></defs>'+
      '<polygon points="'+polygon+'" fill="var(--fill-blue)" '+stroke(blue,1.8)+'/>'+
      cloud;
    let allDensity='', insideDensity='';
    const nx=25, ns=14,dy=2*spaceWidth/nx,dt=2*timeWidth/ns;
    for(let i=0;i<nx;i++)for(let j=0;j<ns;j++){
      const sy=y-spaceWidth+i*dy,st=s-timeWidth+j*dt;
      const b0=q*bump((sy+dy/2-y)/spaceWidth)*bump((st+dt/2-s)/timeWidth);
      if(b0>0){
        const geometry=[X(sy),S(st+dt),X(sy+dy)-X(sy)+.1,S(st)-S(st+dt)+.1];
        allDensity+=rect(...geometry,'color-mix(in srgb,var(--fill-warm) '+(100-36*b0)+'%,var(--shore))');
        insideDensity+=rect(...geometry,'color-mix(in srgb,var(--fill-green) '+(100-42*b0)+'%,var(--boat))');
      }
    }
    const drawing=g+allDensity+'<g clip-path="url(#duhamel-past)">'+insideDensity+'</g>'+line(37,S(current),340,S(current),dashed(gray))+
      line(X(x1),S(current),X(x2),S(current),stroke(teal,3))+
      line(37,S(0),340,S(0),'class="axis"')+dotFill(X(x),S(t),ink)+
      text(22,55,'s')+text(344,201,'x')+text(42,210,'初始時間');
    const state=sourceCone(x,t,source);
    const amount=u=>{
      const [l,r]=sliceBounds(x,t,u,source,48);
      return (l+r)/2;
    };
    const ss=seq(0,t,135), top=Math.max(.08,...ss.map(amount))*1.12;
    f.draw(svg(360,225,'反向錐、源項支撐、觀察點及當前切片',drawing),
      graph({heading:'每個時刻的空間積分貢獻',xDomain:[0,t],yDomain:[-.03*top,top],xticks:ticks([0,t/2,t]),
        yticks:[0,.5*top,.9*top],formatY:n=>show(n,3),samples:ss,curves:[[amount,teal]],
        extras:(X,Y,T,B)=>line(X(current),T,X(current),B,dashed(warm)),marks:[[current,amount(current),warm]]}));
    f.values({x:show(x),t:show(t,3),y:show(y),s:show(s,3),q:show(q),slice:show(current,3)});
    const tiny=state.hi<1e-300;
    const displayed=state.value.toExponential(5);
    const uncertainty=state.error+Math.abs(Number(displayed)-state.value);
    f.math('切片 ',eq('s_*',current),'，空間積分貢獻約 ',[texNumber(amount(current),4)],'。',!state.positive?
      (q===0?'源強度為零，':'支撐未進入錐的內部，'):tiny?'源已進入錐內，積分極小，':'此觀察點有源項貢獻，',
      !state.positive?['u=0']:tiny?['u>0']:['u\\approx '+displayed.replace(/e([+-]?\d+)$/,(_,order)=>'\\times 10^{'+Number(order)+'}')+'\\;(\\pm '+errorText(uncertainty)+')'],'。');
  });
  dragDiagram(f.el('drawing'),pt=>{
    setRange(f.control('x'),lin(37,340,-7.1,7.1)(pt.x));
    setRange(f.control('t'),lin(188,42,0,5)(pt.y));
    f.control('t').dispatchEvent(new Event('input'));
  });
}
