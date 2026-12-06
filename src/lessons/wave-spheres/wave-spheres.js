import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,ink,gray,lin,seq,show,stroke,line,text,title,svg,graph,dashed,arrow,dot,path,plate} from '../figures.js';
import {wavePolynomial} from './model.js';

renderDocumentMath();
const lab=id=>plate(id,renderSegments);
const eq=(name,x)=>[name+'='+texNumber(x,4)];
const ticks=a=>a.map(v=>[v,show(v)]);
const light=(m,max)=>'color-mix(in srgb,var(--chart),var(--boat) '+Math.round(8+74*Math.max(0,Math.min(1,m/max)))+'%)';
const circle=(x,y,r,attrs)=>'<circle cx="'+x+'" cy="'+y+'" r="'+Math.max(0,r)+'" '+attrs+'/>';
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
const dotFill=(x,y,c,size=4.5)=>dot(x,y,size,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.2"');

{
  const f=lab('cone');
  f.watch(()=>{
    const n=Number(f.control('n').value), t=f.number('t'), center=f.number('x');
    const X=lin(-4.8,4.8,38,337),Y=lin(0,2.9,187,46);
    const a=center-t,b=center+t;
    const tri='<polygon points="'+X(a)+','+Y(0)+' '+X(b)+','+Y(0)+' '+X(center)+','+Y(t)+'" fill="var(--fill-green-deep)"/>';
    let plot=title(38,'反向特徵錐 · 時空截面')+line(38,Y(0),337,Y(0),'class="axis"')+tri+
      line(X(a),Y(0),X(center),Y(t),stroke(warm,2))+
      line(X(b),Y(0),X(center),Y(t),dashed(blue))+dotFill(X(center),Y(t),ink)+
      dotFill(X(a),Y(0),warm)+dotFill(X(b),Y(0),blue);
    for(const x of [-4,-2,0,2,4]) plot+=text(X(x),207,show(x),'text-anchor="middle"');
    plot+=text(15,57,'時間')+text(43,174,'初始');
    const cx=X(center),cy=112,r=t*31;
    let shape=title(38,'初始時間的截面')+line(38,cy,337,cy,'class="axis"');
    if(n===1) shape+=line(cx-r,cy,cx+r,cy,stroke(teal,5))+dotFill(cx-r,cy,warm)+dotFill(cx+r,cy,blue);
    else if(n===2) shape+=circle(cx,cy,r,'fill="var(--fill-green)" '+stroke(warm,2));
    else shape+=circle(cx,cy,r,'fill="var(--fill-green)" '+stroke(warm,2))+
      '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+r+'" ry="'+.37*r+'" fill="none" '+dashed(blue)+'/>';
    shape+=dotFill(cx,cy,ink,3)+text(37,213,n===1?'端點與區間':n===2?'圓周與圓盤':'球面與球體（示意投影）');
    f.draw(svg(360,225,'觀察點向下回溯的特徵錐',plot),svg(360,225,'初始截面的幾何',shape));
    f.values({x:show(center),t:show(t)});
    f.math('截面半徑 ',eq('r',t),'；最左與最右位置 ',eq('x-t',a),'、',eq('x+t',b),'。');
  });
}

{
  const f=lab('mean');
  f.watch(()=>{
    const n=Number(f.control('n').value), t=f.number('t'), x=f.number('x'), r=f.number('r'), shape=f.control('shape').value;
    const p=wavePolynomial(n,shape,x,r,t);
    const X=lin(-3.6,3.6,24,336),Y=lin(-1.9,1.9,206,42);
    let display=title(28,'第一、第二座標平面的截面');
    const XX=seq(-3.6,3.6,30),YY=seq(-1.9,1.9,17),scale=p.at(3.6,1.9);
    for(let i=0;i<30;i++)for(let j=0;j<17;j++)display+=rect(X(XX[i]),Y(YY[j+1]),10.45,9.7,light(p.at((XX[i]+XX[i+1])/2,(YY[j]+YY[j+1])/2),scale));
    display+=circle(X(x),Y(0),r*43.2,'fill="none" '+stroke(warm,2))+
      dotFill(X(x),Y(0),ink)+line(X(x),Y(0),X(x+r),Y(0),dashed(blue));
    for(const ang of seq(0,Math.PI*2,12).slice(0,-1)){
      const sx=x+r*Math.cos(ang),sy=r*Math.sin(ang);
      if(r>0)display+=dot(X(sx),Y(sy),3,'fill="'+light(p.at(sx,sy),scale)+'" stroke="'+ink+'" stroke-width=".6"');
    }
    const at=q=>p.center+p.trace*q*q/n;
    const bottom=p.center-Math.max(.08,.12*(at(1.8)-p.center)),top=at(1.8)+.1*(at(1.8)-p.center);
    const radial=graph({heading:'全維度的平均 U 隨半徑變化',xDomain:[0,1.8],yDomain:[bottom,top],
      xticks:ticks([0,.6,1.2,1.8]),yticks:[p.center,at(.9),at(1.8)],curves:[[at,teal]],marks:[[r,p.average,warm]],
      extras:(X,Y,T,B)=>line(X(r),T,X(r),B,dashed(warm))});
    f.draw(svg(360,229,'彩色的函數平面截面與取樣球面',display),radial);
    f.values({x:show(x),r:show(r,3),t:show(t)});
    f.math('中心 ',eq('u(x,t)',p.center),'，球面平均 ',eq('U',p.average),'，兩者之差 ',eq('Ar^2/n',p.trace*r*r/n),'。');
  });
}

{
  const f=lab('flux');
  f.watch(()=>{
    const n=Number(f.control('n').value), r=f.number('r'), p=wavePolynomial(n,f.control('shape').value,0,r,0);
    const rad=r*37;
    let art=title(36,'球面法線與面積的徑向截面')+
      circle(179,124,rad,'fill="var(--fill-green)" '+stroke(teal,2))+dotFill(179,124,ink,3);
    if(r>0)for(const a of seq(0,Math.PI*2,8).slice(0,-1)){
      const pt=k=>[179+k*Math.cos(a),124+k*Math.sin(a)];
      art+=arrow(pt(rad),pt(rad+10+6*r),warm);
    }
    art+=text(34,217,'箭頭朝外，密度不代表樣本數。');
    const left=43, split=left+276*p.radial2/(2*p.trace);
    const bar=title(34,'把時間二階導數拆成兩項')+
      rect(left,80,split-left,30,'var(--fill-green-deep)')+
      rect(split,80,319-split,30,'var(--fill-warm)')+
      line(left,80,319,80,'class="axis"')+line(left,110,319,110,'class="axis"')+
      line(split,80,split,115,stroke(warm,1.8))+
      text(left,151,'綠段　徑向二階導數')+text(left,185,'橘段　球面面積擴張');
    f.draw(svg(360,233,'球半徑與外法向',art),svg(360,233,'徑向曲率與幾何項比例',bar));
    f.values({r:show(r,3)});
    f.math('球面面積 ',eq('S(r)',p.area),'，總通量 ',eq('S(r)U_r',p.area*p.radial),'。',eq('U_{rr}',p.radial2),'，',
      eq('(n-1)U_r/r',p.geometric),'，',eq('U_{tt}',2*p.trace),'。',r===0?'幾何項採原點極限。':'');
  });
}
