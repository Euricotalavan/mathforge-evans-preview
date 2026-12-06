
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,blue,warm,gray,seq,show,stroke,line,dot,path,dashed,arrow,plate,graph,svg,title,text} from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {valley,chord,profiles} from './model.js';

renderDocumentMath();
const {chart,curve,cursor,set}=plotTools({graph,seq,show,stroke,path,dashed,line,dot,arrow});
const m=(key,value)=>[key+'='+texNumber(value,5)];

{
  const f=plate('counter',renderSegments);
  f.el('origin').addEventListener('click',()=>set(f,{x:0}));
  f.el('seam').addEventListener('click',()=>set(f,{x:Math.max(0,f.number('t')-f.number('delay'))}));
  const projection=(x,s,z)=>[176+48*x+15*s,174-43*s-23*z];
  const domain=[-2.65,2.65];
  function surface(heading,fn,t,x){
    let art=title(35,heading);
    for(const s of seq(0,2.5,10)){
      const points=seq(...domain,45).map(y=>projection(y,s,fn(y,s)));
      art+=path(points,stroke(teal,.8));
    }
    for(const y of seq(...domain,12)){
      const points=seq(0,2.5,24).map(s=>projection(y,s,fn(y,s)));
      art+=path(points,stroke(gray,.75));
    }
    art+=path(seq(...domain,80).map(y=>projection(y,t,fn(y,t))),stroke(blue,2.8));
    art+=dot(...projection(x,t,fn(x,t)),4.5,'fill="'+warm+'"');
    art+=text(40,202,'空間 x')+text(306,83,'時間 t');
    return svg(360,220,heading,art);
  }
  f.watch(()=>{
    const x=f.number('x'),t=f.number('t'),a=f.number('delay'),A=Math.max(0,t-a),u=valley(x,t,a);
    const value=(x,t)=>valley(x,t,a).value;
    const seamLines=p=>A>0?[-A,0,A].map(y=>cursor(y,p,gray)).join(''):'';
    const d=(index,color)=>({color,points:A<=0?[[domain[0],0],[domain[1],0]]:[
      [domain[0],0],[-A,0],null,[-A,-1],[0,-1],null,
      [0,index===0?1:-1],[A,index===0?1:-1],null,[A,0],[domain[1],0],
    ]});
    const open=A<=0?[]:[
      ...[-A,A].flatMap(y=>[[y,0,teal,true],[y,0,blue,true],[y,-1,blue,true]]),
      [-A,-1,teal,true],[A,1,teal,true],[0,-1,teal,true],[0,1,teal,true],
    ];
    f.draw(surface('第一個答案 · 平面 u₁',()=>0,t,x),surface('第二個答案 · 谷 u₂',value,t,x),
      chart({heading:'固定時間剖面與零初值',domain,series:[curve(domain,()=>0,gray,true),
        {points:[[domain[0],0],[-A,0],[0,-A],[A,0],[domain[1],0]],color:teal}],
        marks:[[x,u.value,warm]],decorate:p=>({behind:seamLines(p)})}),
      chart({heading:'空間導數（綠）與時間導數（藍）',domain,ylim:[-1.1,1.1],yticks:[-1,0,1],
        series:t===0?[d(0,teal)]:[d(0,teal),d(1,blue)],marks:[...open,...(u.ux===null?[]:[[x,u.ux,warm],[x,u.ut,blue]])],
        decorate:p=>({behind:seamLines(p)})}));
    f.values({x:show(x),t:show(t),delay:show(a)});
    f.math(m('u_1',0),' · ',m('u_2',u.value),' ｜ ',
      u.ux===null?'此處的時空古典 PDE 殘差未定義。':m('(u_2)_x',u.ux),' ',
      u.ut===null?'':m('(u_2)_t',u.ut),' ',
      u.residual===null?'':m('(u_2)_t+|(u_2)_x|^2',u.residual));
  });
}

for(const id of ['difference','correct']){
  const f=plate(id,renderSegments), corrected=id==='correct';
  if(corrected)f.el('threshold').addEventListener('click',()=>set(f,{c:1}));
  else {
    f.el('small').addEventListener('click',()=>set(f,{h:Math.max(.001,Math.round(f.number('h')*500)/1000)}));
    f.el('origin').addEventListener('click',()=>set(f,{x:0}));
  }
  f.watch(()=>{
    const x=f.number('x'),h=f.number('h'),c=corrected?f.number('c'):0;
    const fn=profiles[f.control('kind').value], adjusted=y=>fn(y)-c*y*y/2;
    const {middle,left,right,average,difference,ratio}=chord(adjusted,x,h);
    const domain=[Math.min(-2.2,x-1.25*h),Math.max(2.2,x+1.25*h)];
    const zoom=[x-1.2*h,x+1.2*h];
    const bow={points:[[x-h,left],[x+h,right]],color:warm};
    const marks=[[x-h,left,warm],[x+h,right,warm],[x,average,warm],[x,middle,blue]];
    f.draw(chart({heading:corrected?'原函數（綠）與二次項（藍）':'完整剖面與取樣弦',domain,
      series:corrected?[curve(domain,fn,teal),curve(domain,y=>c*y*y/2,blue,true)]:[curve(domain,fn,teal),bow],
      marks:corrected?[]:marks}),
    chart({heading:corrected?'修正後的函數 · 檢查中點':'放大 · 弦的中點與函數值',domain:zoom,
      xticks:[x-h,x,x+h],series:[curve(zoom,adjusted,teal),bow],marks}));
    f.values({x:show(x),h:show(h,3),...(corrected?{c:show(c)}:{})});
    const message=!corrected?'':difference<=1e-12?'本組點通過凹性檢查。':'本組點的中點低於弦。';
    f.math(m('\\text{兩端平均}',average),' · ',m('\\text{中點}',middle),' ｜ ',
      m('\\Delta_h^2',difference),' · ',m('\\Delta_h^2/h^2',ratio),'。',message);
  });
}
