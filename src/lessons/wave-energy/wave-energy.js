import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,text,title,svg,graph,dashed,dot,path,arrow,plate} from '../figures.js';
import {packet,packetSlope,standing,localEnergy,movingBall,boundaryTerms,domainOfDependence} from './model.js';
import {playback} from './ui.js';

renderDocumentMath();
const lab=id=>plate(id,renderSegments);
const eq=(name,x)=>[name+'='+texNumber(x,4)];
const ticks=a=>a.map(v=>[v,show(v)]);
const dotFill=(x,y,c,size=4.5)=>dot(x,y,size,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.2"');
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+h+'" fill="'+fill+'"/>';
const disk=(x,y,r,attrs)=>'<circle cx="'+x+'" cy="'+y+'" r="'+Math.max(0,r)+'" '+attrs+'/>';
const dotted=(points,color)=>path(points,stroke(color,1.9)+' stroke-dasharray="2 4"');

{
  const f=lab('stand'), pi=Math.PI, space=[0,pi], xticks=[[0,'0'],[pi/2,'π/2'],[pi,'π']], time=ticks([0,.5,1,1.5,2]);
  f.watch(()=>{
    const a=f.number('a'),k=f.number('k'),p=f.number('t'),view=f.control('view').value;
    const z=standing(a,k,p), peak=Math.max(.3,a*1.14), xx=seq(...space,234);
    const displacement=graph({heading:'位移、速度與斜率（同一瞬間）',xDomain:space,yDomain:[-peak,peak],
      xticks,yticks:[-.8*peak,0,.8*peak],samples:xx,curves:[[z.u,teal],[x=>z.ut(x)/k,warm,true]],
      extras:(X,Y)=>dotted(xx.map(x=>[X(x),Y(z.ux(x)/k)]),blue)});
    let aside;
    if(view==='density'){
      const q=1.12*Math.max(.2,(a*k)**2/2);
      aside=graph({heading:'沿繩分佈的兩種能量密度',xDomain:space,yDomain:[-.035*q,q],xticks,
        yticks:[0,.4*q,.82*q],samples:xx,
        curves:[[x=>z.ut(x)**2/2,warm,true],[x=>z.ux(x)**2/2,blue]]});
    }else if(view==='heat'){
      aside=graph({heading:a?'各自除以初始值':'初始值為零，無法正規化',xDomain:[0,2],yDomain:[-.04,1.1],xticks:time,
        yticks:[0,.5,1],samples:seq(0,2,190),curves:a?[[()=>1,teal],[q=>standing(a,k,q).heatRatio,warm,true]]:[],
        extras:(X,Y,T,B)=>line(X(p),T,X(p),B,dashed(gray)),
        marks:a?[[p,1,teal],[p,z.heatRatio,warm]]:[]});
    }else{
      const q=Math.max(.4,1.12*z.E);
      aside=graph({heading:'能量隨相位交換 · 總和固定',xDomain:[0,2],yDomain:[-.04*q,q],xticks:time,
        yticks:[0,q*.43,q*.88],curves:[[()=>z.E,teal],[s=>standing(a,k,s).K,warm,true],[s=>standing(a,k,s).P,blue]],
        extras:(X,Y,T,B)=>line(X(p),T,X(p),B,dashed(gray)),
        marks:[[p,z.K,warm],[p,z.P,blue]]});
    }
    f.draw(displacement,aside);
    f.values({a:show(a),k,t:show(p,3)});
    const pct=a?['熱方程的正規化平方 L² 能量 ',[texNumber(z.heatRatio,5)],'，波動能量比例為 1。']:['初始能量是零，比例無定義。'];
    f.math('實際時間 ',eq('t',z.time),'。橘色動能 ',eq('K',z.K),'，藍色位能 ',eq('P',z.P),'，綠色總能量 ',eq('E',z.E),'。 ',
      ...(view==='heat'?pct:[]),...((p===.5||p===1.5)&&a?['位移恆為零，動能仍為正。']:[]));
  });
  const animation=playback(f,.58);
  f.el('flat').addEventListener('click',()=>{animation.stop();animation.write(.5);});
}
{
  const f=lab('flux');
  f.watch(()=>{
    const c=f.number('c'),r=f.number('r'),t=f.number('t'),a=c-r,b=c+r;
    const z=localEnergy(a,b,t), range=[-2.8,6.85],xx=seq(...range,220);
    const bar=(X,Y,T,B)=>rect(X(a),T,X(b)-X(a),B-T,'var(--fill-green)');
    const j=x=>packetSlope(x-t)**2;
    f.draw(graph({heading:'右行波包通過固定觀察區',xDomain:range,yDomain:[-.15,1.2],
      xticks:ticks([-2,0,2,4,6]),yticks:[0,.5,1],samples:xx,curves:[[x=>packet(x-t),teal]],
      extras:(X,Y,T,B)=>bar(X,Y,T,B)+
        (z.inLeft===0?'':arrow([Math.max(17,X(a)-17*z.inLeft),Y(1.06)],[X(a),Y(1.06)],warm))+
        (z.outRight===0?'':arrow([X(b),Y(1.06)],[Math.min(343,X(b)+17*z.outRight),Y(1.06)],blue))}),
      graph({heading:'能量密度，陰影面積等於區內能量',xDomain:range,yDomain:[-.1,3.35],
        xticks:ticks([-2,0,2,4,6]),yticks:[0,1,2,3],samples:xx,curves:[[j,teal]],
        extras:(X,Y,T,B)=>bar(X,Y,T,B)+path([[X(a),Y(0)],...seq(a,b,130).map(x=>[X(x),Y(j(x))]),[X(b),Y(0)]],
           'fill="var(--fill-green-deep)" stroke="none"'),marks:[[a,j(a),warm],[b,j(b),blue]]}));
    f.values({c:show(c),r:show(r),t:show(t,3)});
    f.math('區域內 ',eq('E_{[a,b]}',z.energy),'。左端向外通量 ',eq('-J(a)',-z.inLeft),
      '，右端向外通量 ',eq('J(b)',z.outRight),'。',eq("E'",z.rate),'。');
  });
}
function cone(center,t0,s,width=360){
  const X=lin(-5.5,5.5,32,width-24),Y=lin(0,3.6,190,43),r=t0-s;
  const wedge='<polygon points="'+X(center-t0)+','+Y(0)+' '+X(center+t0)+','+Y(0)+' '+X(center)+','+Y(t0)+'" fill="var(--fill-blue)" '+dashed(blue)+'/>';
  return svg(width,223,'閉反向特徵錐、目前切片與未來觀察點',title(21,'反向特徵錐｜高度是時間')+
      wedge+line(32,Y(0),width-24,Y(0),'class="axis"')+text(34,211,'初始球的截面')+
      line(X(center-r),Y(s),X(center+r),Y(s),stroke(teal,3.6))+dotFill(X(center-r),Y(s),teal,3.5)+
      dotFill(X(center+r),Y(s),teal,3.5)+dotFill(X(center),Y(t0),ink)+
      text(Math.min(X(center)+9,width-48),Y(t0)-7,'頂點'));
}
{
  const f=lab('shrink');
  f.watch(()=>{
    const n=Number(f.control('n').value),x=f.number('x'),t=f.number('t'),p=f.number('s'),s=t*p;
    const z=movingBall(n,x,t,s),r=z.r,d=Math.min(r,.22);
    const size=24*r, inside=24*(r-d);
    let art=title(19,'同一張切片再過一小段時間');
    if(r>0 && n>1)art+=disk(180,111,size,'fill="var(--fill-warm)" '+stroke(warm,1.7))+
       disk(180,111,inside,'fill="var(--fill-green-deep)" '+dashed(teal));
    else if(r>0)art+=rect(180-size,86,2*size,46,'var(--fill-warm)')+
       rect(180-inside,86,2*inside,46,'var(--fill-green-deep)');
    art+=dotFill(180,111,ink,3.5)+
       text(23,208,r===0?'球已收攏到頂點。':'橘殼的厚度以同一空間比例畫出。');
    f.draw(cone(x,t,s),svg(360,224,'移動球截面與被移除的薄球殼',art));
    f.values({x:show(x),t:show(t,3),s:show(s,3)});
    f.math(eq('r',r),'，',eq('V_n',z.volume),'，',eq('S_n',z.area),'，',["r'=-1"],'。',
      eq('e(s)',z.energy),'。淨流入 ',[texNumber(z.flow,4)],'、扣除 ',[texNumber(z.removed,4)],
      '，',eq("e'(s)",z.rate),'。',r===0?'頂點的面積與變化率取左極限。':'');
  });
}
{
  const f=lab('ineq');
  f.watch(()=>{
    const v=f.number('v'),n=f.number('n'),g=f.number('t');
    const {flow,removed,rate}=boundaryTerms(v,n,g), X=lin(-15,7,40,522), Y=[79,132,185], W=548;
    let art=title(26,'流入減扣除，能量的瞬時變化不為正')+line(X(0),52,X(0),215,'class="axis"')+text(X(0)+4,66,'0');
    const bars=[flow,-removed,rate], labels=['流入（帶正負）','移除（記負）','合計'];
    for(let i=0;i<3;i++){
      const u=bars[i],x=X(u), zero=X(0);
      art+=rect(Math.min(x,zero),Y[i],Math.abs(x-zero),15,[warm,blue,teal][i])+
        text(24,Y[i]+37,labels[i]);
    }
    f.draw(svg(W,233,'點態通量與移除項的帶符號比較',art));
    f.values({v:show(v),n:show(n),t:show(g)});
    f.math('流入 ',eq('u_t\\partial_\\nu u',flow),'，扣除 ',[texNumber(removed,4)],'，合計 ',[texNumber(rate,4)],'。',rate===0?'現在恰好取等。':'');
  });
}
{
  const f=lab('depend');
  f.watch(()=>{
    const n=Number(f.control('n').value),x=f.number('x'),t=f.number('t'),y=f.number('y'),r=f.number('r');
    const d=domainOfDependence(x,t,y,r), X=lin(-5.5,5.5,28,332),Y=113, scale=304/11;
    let art=title(23,n===1?'初始時間的兩段區間':'初始球與擾動的平面截面')+
      line(22,Y,338,Y,'class="axis"');
    if(n===1)art+=rect(X(x-t),Y-19,2*t*scale,38,'var(--fill-green-deep)')+rect(X(y-r),Y-9,2*r*scale,18,'var(--fill-warm)');
    else art+=disk(X(x),Y,t*scale,'fill="var(--fill-green-deep)" '+stroke(teal,2))+
      disk(X(y),Y,r*scale,'fill="var(--fill-warm)" fill-opacity=".83" '+dashed(warm));
    art+=dotFill(X(x),Y,teal,3.5)+dotFill(X(y),Y,warm,3.5)+text(24,206,'綠色是依賴球，橘色是初始擾動。');
    f.draw(cone(x,t,0),svg(360,222,'初始擾動與依賴球可相交或分離',art));
    f.values({x:show(x),t:show(t,3),y:show(y),r:show(r)});
    f.math('兩中心距離 ',[texNumber(d.distance,4)] ,'，半徑和 ',[texNumber(t+r,4)],'。',d.reaches?
      '擾動與開球相交，可能影響觀察點。':'擾動不進入依賴開球，錐內擾動值精確為零。');
  });
}
