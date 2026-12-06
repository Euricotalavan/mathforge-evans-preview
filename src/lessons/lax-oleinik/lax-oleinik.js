import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as figures from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {pulse} from '../conservation-integral/model.js';
import {oleinikPlots} from './ui.js';
import {initialData,fluxLaw,dualState,routePair,pulseChoice} from './model.js';

renderDocumentMath();
const {teal,blue,warm,gray,show,plate,stroke,line}=figures;
const plots=plotTools(figures);
const waves=wavePlots(figures,plotTools);
const {chart,at,series,curve,pulseCharts,pairingPlot,draggablePair}=oleinikPlots(figures,plots,waves);
const m=(key,value)=>[key+'='+texNumber(value,6)];

{
  const f=plate('primitive',renderSegments);
  const d=[-1.55,2.55];
  f.watch(event=>{
    let a=f.number('a'),b=f.number('b'),x=f.number('x');
    if(b-a<.09999999){
      if(event?.target===f.control('a')){ a=b-.1; f.control('a').value=String(a); }
      else { b=a+.1; f.control('b').value=String(b); }
    }
    const left=f.number('left'),inner=f.number('inner'),right=f.number('right');
    const state={a,b,left,inner,right};
    const result=initialData(x,state);
    const gPoints=[[d[0],left],[a,left],null,[a,inner],[b,inner],null,[b,right],[d[1],right]];
    const hPoints=[d[0],a,b,d[1]].map(k=>[k,initialData(k,state).height]);
    const cuts=[d[0],a,b,d[1]];
    const areas=({X,Y})=>[left,inner,right].map((value,i)=>{
      const lo=Math.max(Math.min(x,0),cuts[i]),hi=Math.min(Math.max(x,0),cuts[i+1]);
      if(hi<=lo||value===0)return '';
      const color=Math.sign(x)*value>0?teal:warm;
      return '<rect x="'+X(lo)+'" y="'+Math.min(Y(0),Y(value))+'" width="'+(X(hi)-X(lo))+
        '" height="'+Math.abs(Y(value)-Y(0))+'" fill="'+color+'" fill-opacity=".21"/>';
    }).join('');
    f.draw(chart({heading:'初始狀態 g · 從 0 積到 x',domain:d,series:[series(gPoints,blue)],ylim:[-1.15,1.65],
      marks:result.slope===null?[]:[[x,result.value,warm]],
      decorate:p=>({behind:areas(p)+at(x,p).behind})}),
    chart({heading:'累積函數 h · 分段斜率',domain:d,series:[series(hPoints,teal)],
      marks:[[0,0,gray],[x,result.height,warm]],decorate:p=>at(x,p)}));
    f.values({a:show(a),b:show(b),x:show(x),left:show(left),inner:show(inner),right:show(right)});
    f.el('status').textContent=result.slope===null?'這裡兩側斜率不同，古典導數不存在。':
      x<0?'積分由 0 向左，面積要反號。':'移動探針，斜率會讀出所在區域的初始狀態。';
    f.math(m('x',x),' · ',m('h(x)',result.height),' ｜ ',
      ...(result.slope===null?[["h'(x)\\ \\text{未定義}"]]:[m("h'(x)",result.slope)]));
  });
  f.el('preset').addEventListener('click',()=>plots.set(f,{a:0,b:1,left:0,inner:1,right:0,x:.5}));
}

{
  const f=plate('pipeline',renderSegments);
  f.watch(()=>{
    const x=f.number('x'),t=f.number('t'),front=pulse(t);
    const state=pulseChoice(x,t,front.position);
    const panels=pulseCharts({x,front,state,heightAt:z=>pulseChoice(z,t,front.position).height});
    const mode=f.control('stage').value;
    f.draw(...(mode==='all'?panels:[panels[Number(mode)]]));
    f.values({x:show(x),t:show(t)});
    f.el('status').textContent=['初始階梯變成分段線性的累積量。','斜率表示原始狀態，尖角集中在斜率改變的位置。',
      '最佳值保持連續，暖色點標示觀察位置。','導數在震波處跳躍，空心點畫出左右跡值。'][Number(mode)]??
      '比較四張圖，觀察跳躍、尖角與斜率的關係。';
    f.math(m('x',x),' · ',m('t',t),' ｜ ',m('w(x,t)',state.height),' · ',m('u(x,t)',state.value));
  });
}

{
  const f=plate('velocity',renderSegments);
  f.watch(()=>{
    const kind=f.control('kind').value,a=f.number('a'),v=f.number('v');
    const law=fluxLaw(kind,a),state=dualState(v,kind,a);
    const d=[-3,3], pMax=Math.max(1.2,Math.abs(dualState(3,kind,a).p)*1.04);
    const pDomain=[-pMax,pMax];
    const tangent=[Math.max(d[0],v-.25),Math.min(d[1],v+.25)].map(x=>[x,state.conjugate+(x-v)*state.p]);
    f.control('a').disabled=kind!=='scaled';
    f.draw(chart({heading:'狀態 p · 通量 F',domain:pDomain,
      series:[curve(pDomain,law.flux,teal)],marks:[[state.p,state.flux,warm]]}),
    chart({heading:'狀態 p · 特徵速度 F′',domain:pDomain,
      series:[curve(pDomain,law.velocity,blue)],marks:[[state.p,v,warm]]}),
    chart({heading:'速度 v · 反函數 G',domain:d,
      series:[curve(d,z=>dualState(z,kind,a).p,teal)],marks:[[v,state.p,warm]]}),
    chart({heading:'速度 v · 共軛與切線 L′',domain:d,
      series:[curve(d,z=>dualState(z,kind,a).conjugate,teal),
        series(tangent,warm)],
      marks:[[v,state.conjugate,warm]],decorate:p=>at(v,p)}));
    f.values({v:show(v),a:show(a)});
    f.el('status').textContent=kind==='quartic'?'嚴格單調的 F′ 讓二分法能持續縮小解所在區間。':
      '二次通量的反函數與共軛可直接算出。';
    f.math(m('v',v),' · ',m("G(v)=L'(v)",state.p),' · ',m('L(v)',state.conjugate),
      ' ｜ ',m("|F'(G_{\\rm num}(v))-v|",Math.abs(state.residual)));
  });
}

{
  const f=plate('pairing',renderSegments);
  f.watch(event=>{
    for(const [lo,hi] of [['x1','x2'],['y0','y1']]){
      const l=f.number(lo),r=f.number(hi);
      if(r-l>.04999999)continue;
      if(event?.target===f.control(lo))f.control(lo).value=String(r-.05);
      else f.control(hi).value=String(l+.05);
    }
    const t=f.number('t'),x1=f.number('x1'),x2=f.number('x2'),y0=f.number('y0'),y1=f.number('y1');
    const pair=routePair(x1,x2,y0,y1,t);
    f.draw(pairingPlot(pair.crossed,'交叉 · 底部出發，上方抵達',true),
      pairingPlot(pair.ordered,'不交叉 · 交換兩段終點',false));
    f.values({x1:show(x1),x2:show(x2),y0:show(y0),y1:show(y1),t:show(t)});
    const detail=routes=>routes.flatMap((r,i)=>[i===0?'':' ｜ ',
      m('\\Delta x_'+(i+1),r.displacement),' · ',m('v_'+(i+1),r.speed),' · ',m('A_'+(i+1),r.action)]);
    f.math('交叉：',...detail(pair.crossed),' ｜ ',m('A_{\\times}',pair.crossedCost),
      ' ｜ 不交叉：',...detail(pair.ordered),' ｜ ',m('A_{\\parallel}',pair.orderedCost),
      ' ｜ ',m('A_{\\times}-A_{\\parallel}',pair.difference));
  });
  draggablePair(f,plots.set);
  f.el('reset').addEventListener('click',()=>plots.set(f,{x1:-.85,x2:1.25,y0:-1.15,y1:.65,t:1}));
}
