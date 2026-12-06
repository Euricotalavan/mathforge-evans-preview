import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,ink,lin,seq,show,stroke,line,text,title,svg,graph,dashed,dot,plate} from '../figures.js';
import {operatorStage,doubleFactorial} from '../wave-spheres/model.js';

renderDocumentMath();
const lab=id=>plate(id,renderSegments);
const eq=(name,x)=>[name+'='+texNumber(x,4)];
const dotFill=(x,y,c,size=4.5)=>dot(x,y,size,'fill="'+c+'" stroke="var(--chart)" stroke-width="1.2"');
{
  const f=lab('steps');
  let oldN;
  f.watch(()=>{
    const n=Number(f.control('n').value), limit=(n-3)/2, r=f.number('r'), t=f.number('t');
    const input=f.control('j');
    if(n!==oldN){input.value='0';input.max=String(limit);oldN=n;}
    input.disabled=limit===0;
    const j=f.number('j'), M=operatorStage(n,j,r,t), final=j===limit;
    let ladder=title(28,'每做一次 D，主要冪次減二');
    for(let i=0;i<=limit;i++){
      const item=operatorStage(n,i,0,t),x=46+289*(i+.5)/(limit+1),y=100;
      ladder+=dotFill(x,y,i===j?warm:teal,i===j?6.5:3.5)+text(x,y+31,i===0?'初式':'第 '+i+' 步','text-anchor="middle"')+
        text(x,y+56,'冪次 '+item.p,'text-anchor="middle"');
      if(i<limit)ladder+=line(x+9,y,x+289/(limit+1)-8,y,'class="axis"');
    }
    ladder+=text(31,213,final?'已轉成一維波動方程。':'繼續降低半徑冪次。');
    const rate=operatorStage(n,j,1.4,t).value;
    const fn=q=>operatorStage(n,j,q,t).value/rate;
    f.draw(svg(360,230,'徑向算子逐步作用的冪次',ladder),
      graph({heading:'該步的奇多項式（正規化）',xDomain:[-1.4,1.4],yDomain:[-1.1,1.1],
        xticks:[[-1.4,'−1.4'],[0,'0'],[1.4,'1.4']],yticks:[-1,0,1],curves:[[fn,teal]],marks:[[r,fn(r),warm]]}));
    const p=n-2;
    f.values({j,r:show(r,3),t:show(t,3)});
    const poly=['D^{'+j+'}(r^{'+p+'}U)= '+M.a+'(1+'+n+'t^2)r^{'+M.p+'}+'+M.b+'r^{'+(M.p+2)+'}'];
    f.math(['U_{tt}=U_{rr}+'+(n-1)+'U_r/r'],'；共 ',[String(limit)],' 次，',eq('\\gamma_n',doubleFactorial(n-2)),'。 ',
      poly,'。取樣值 ',[texNumber(M.value,4)],'。',...(final?[eq('\\widetilde U_{tt}',M.dt2),'，',eq('\\widetilde U_{rr}',M.dr2),'，兩者相等。']:[]));
  });
}
{
  const f=lab('reach'), W=552,H=238;
  f.watch(()=>{
    const n=Number(f.control('n').value),t=f.number('t'), source=2.7,R=.65,center=0,
      axis=lin(-6.3,6.3,33,W-27),y=116;
    const distance=source;
    const outer=t<=distance-R;
    const possible=n>1&&n%2===1?(!outer&&t<distance+R):!outer;
    const circle=(x,y,r,style)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+style+'/>';
    // Cap the height of the cross section in a way that preserves both coordinate scales.
    const s=Math.min(39,73/Math.max(t,1)), p=x=>W/2+x*s;
    const rad=t*s;
    let art=title(25,n===1?'一維｜初位移與初速度各讀哪裡？':n%2===0?'偶數維｜整個球內都可能讀到':'奇數維 ≥ 3｜沿球面讀資料')+
      line(axis(-6.3),y,axis(6.3),y,'class="axis"')+
      circle(p(source),y,R*s,'fill="var(--fill-warm)" '+stroke(warm,1.25));
    if(n===1)art+=line(p(-t),y,p(t),y,stroke(teal,6))+dotFill(p(-t),y,blue)+dotFill(p(t),y,blue);
    else {
      if(n%2===0)art+=circle(p(center),y,rad,'fill="var(--fill-green)" fill-opacity=".8" '+dashed(teal));
      else art+=circle(p(center),y,rad,'fill="none" '+stroke(blue,2.1));
      if(n%2===0)art+=circle(p(source),y,R*s,'fill="none" '+dashed(warm));
    }
    art+=dotFill(p(center),y,ink,4)+dotFill(p(source),y,warm,3)+
      text(25,215,n===1?'藍點：位移。綠線：初速。':n%2===0?'綠底：加權積分的球體。':'藍圈：球面及由此讀到的導數。');
    f.draw(svg(W,H,'不同維度的初值依賴範圍與橘色擾動位置',art));
    f.values({t:show(t,2)});
    let read;
    if(n===1) read=possible?'區間已碰到擾動，初速積分可以留下訊號。':'兩端與區間還未穿進支撐。';
    else if(possible)read=n%2===0?'圓盤／球體已讀到擾動。邊界走過後，內部仍會讀到它。':'球面正切進擾動範圍。';
    else read=outer?'可能依賴的區域還未進入支撐。':'球面已越過支撐，此點不再受這塊資料影響。';
    f.math(read,'　',['|y-x|\\le t'],' 是三種模型共同的可能範圍。');
  });
}
