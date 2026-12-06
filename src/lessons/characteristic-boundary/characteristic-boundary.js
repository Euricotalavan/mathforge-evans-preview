import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,arrow,plate,graph} from '../figures.js';
import {roadData,eikonalRoots,transportFrame} from './model.js';

renderDocumentMath();
const m=(label,value)=>[label+'='+texNumber(value,4)];
const mark=(x,y,color=warm,r=4.8)=>dot(x,y,r,'fill="'+color+'" stroke="var(--chart)" stroke-width="1.4"');
const axes=values=>values.map(x=>[x,show(x)]);
const options={xDomain:[-1.6,1.6],yDomain:[-3.05,3.05],xticks:axes([-1,0,1]),yticks:[-2,0,2]};

{
  const f=plate('road',renderSegments);
  f.watch(()=>{
    const a=f.number('a'), q=f.number('q'), [z,slope]=roadData(a,'wave');
    const base=x=>roadData(x,'wave')[0];
    f.draw(graph({...options,heading:'沿著道路 · 看得見的坡度',curves:[[base,teal]],
      marks:[[a,z,warm]],extras:(X,Y)=>line(X(a-.45),Y(z-.45*slope),X(a+.45),Y(z+.45*slope),dashed(warm))+
        text(328,224,'x')}),
    graph({...options,heading:'跨出道路 · 你可以選擇坡度',curves:[[y=>z-y*.85,gray,true],[y=>z+y*.85,gray,true],[y=>z+q*y,teal]],
      marks:[[0,z,warm]],extras:()=>text(328,224,'y')}));
    f.values({a:show(a),q:show(q)});
    f.math(m('g(a)',z),'，沿路 ',m('g\'(a)',slope),'，法向 ',m('q',q),'。改變法向時，路上的高度與沿路坡度都固定。');
  });
}
{
  const f=plate('roots',renderSegments);
  const slider=f.control('a');
  f.el('tangent').addEventListener('click',()=>{slider.value='1';slider.dispatchEvent(new Event('input'));});
  f.watch(()=>{
    const a=f.number('a'), roots=eikonalRoots(a);
    const selected=Math.min(Number(f.control('branch').value),roots.length-1);
    const C=[180,128], scale=61, point=(x,y)=>[C[0]+scale*x,C[1]-scale*y];
    let art=title(28,'坡度空間 · 單位圓與資料')+line(...point(-1.6,0),...point(1.6,0),'class="axis"')+
      line(...point(0,-1.38),...point(0,1.38),'class="axis"')+
      dot(...C,scale,'fill="none" '+stroke(teal,2))+
      line(...point(a,-1.38),...point(a,1.38),dashed(warm))+
      text(...point(1.66,-.1),'p₁')+text(...point(.08,1.35),'p₂');
    roots.forEach((q,i)=>{art+=mark(...point(a,q),i===selected?warm:blue);});
    let plane=title(28,'物理空間 · 從地面往上看')+line(32,128,329,128,stroke(teal,2))+
      line(180,45,180,210,dashed(gray))+text(293,151,'道路 x')+text(188,55,'法向 y')+mark(...C);
    roots.forEach((q,i)=>{
      const color=i===selected?warm:blue;
      const p=point(a*1.12,q*1.12);
      plane+=arrow(C,p,color)+text(p[0]+(a<0?-13:8),p[1]+(q>0?-8:14),roots.length===1?'切向':i===0?'＋':'−');
    });
    f.draw(svg(360,235,'Eikonal 梯度單位圓',art),svg(360,235,'道路與特徵方向',plane));
    f.values({a:show(a)});
    const q=roots[selected];
    if(q===undefined)f.math(['p_2^2=1-a^2<0'],'，資料沒有實數梯度。');
    else f.math(['u(x,y)=a x+p_2 y'],'，所選切平面的坡度 ',m('p_2',q),'，',m('F_{p_2}',q),
      roots.length===1?'。兩根合併，特徵方向貼著道路。':'。兩根都能橫截道路，各自可用隱函數定理。');
  });
}
{
  const f=plate('cross',renderSegments);
  f.el('parallel').addEventListener('click',()=>{
    const flow=f.control('flow');flow.value=f.control('road').value;flow.dispatchEvent(new Event('input'));
  });
  f.watch(()=>{
    const road=f.number('road'), flow=f.number('flow'), s=f.number('len'), shape=f.control('shape').value;
    const map=transportFrame(road,flow,shape,.28);
    const P=([x,y])=>[178+x*53,135-y*53];
    const corners=[[-1.22,0],[1.22,0],[1.22,s],[-1.22,s],[-1.22,0]].map(p=>P(map.point(...p)));
    const O=P([0,0]), N=P(map.normal.map(v=>v*.87));
    let art=title(25,'讓整段道路發出特徵線')+
      path(corners,'style="fill:var(--boat);fill-opacity:.12" '+dashed(teal));
    for(const a of seq(-1.22,1.22,8)){
      art+=line(...P(map.point(a,0)),...P(map.point(a,s)),stroke(blue,1.35));
    }
    art+=line(...P(map.point(-1.52,0)),...P(map.point(1.52,0)),stroke(teal,3));
    art+=line(...O,...N,dashed(gray))+text(N[0]+6,N[1]-4,'法向')+
      arrow(O,P(map.b.map(v=>v*.75)),warm)+mark(...P(map.point(.28,s)));
    f.draw(svg(360,255,'道路、特徵及掃過的區域',art),graph({heading:'沿道路的原始資料',
      xDomain:[-1.6,1.6],yDomain:[-.7,.7],xticks:axes([-1,0,1]),yticks:[-.5,0,.5],
      curves:[[a=>roadData(a,shape)[0],teal]],marks:[[.28,map.z,warm]]}));
    f.values({road:show(road)+'°',flow:show(flow)+'°',length:show(s)});
    const area=2.44*s*Math.abs(map.across);
    f.math(m('b\\cdot\\nu',map.across),'，',m('\\text{面積}',area),'。',map.across!==0?
      '橫截成立，可把道路資料送進附近的區域。':map.compatible?
      '這筆平坦零資料容許無數種法向延伸。':'選點處的資料沿路有坡度，和 PDE 不相容。');
  });
}
