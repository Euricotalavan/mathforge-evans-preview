import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as fns from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {mountains,partitionVariation} from '../entropy-estimate/model.js';

renderDocumentMath();
const {teal,blue,warm,gray,show,plate}=fns;
const {chart,curve,cursor}=plotTools(fns);
const {timeline}=wavePlots(fns,plotTools);
const m=(key,v)=>[key+'='+texNumber(v,6)];

{
  const f=plate('variation',renderSegments);
  f.watch(()=>{
    const alpha=f.number('scale'),vertices=mountains[f.control('shape').value];
    const result=partitionVariation(vertices,alpha);
    const d=[-3,3],marks=result.mapped.map(([x,y])=>[x,y,warm]);
    f.draw(chart({heading:'分割點 · 形狀與差值',domain:d,
      series:[{color:teal,points:[[d[0],0],...result.mapped,[d[1],0]]},
        {color:gray,ghost:true,points:[[d[0],0],...vertices,[d[1],0]]}],marks}),
    timeline({id:'variation',heading:'特徵搬運 · 分割前後順序不變',domain:d,height:1,
      rays:result.mapped.map(([x],i)=>({start:[x,0],end:[vertices[i][0],1],color:i%2?blue:teal,directed:true}))}));
    f.values({scale:show(alpha)});
    const differences=vertices.slice(1).map(([,u],i)=>m('\\Delta f_'+(i+1),u-vertices[i][1]));
    f.math(...differences.flatMap(value=>[value,' · ']),' ｜ ',
      m('\\text{總上升}',result.up),' · ',m('\\text{總下降}',result.down),' · ',
      m('\\operatorname{Var}',result.total),' ｜ ',m('\\|f_\\alpha^\\prime\\|_\\infty',result.slope),
      ' · ',m('\\text{寬度}',result.width));
  });
}
{
  const f=plate('split',renderSegments);
  const T=2.5,d=[-2,2],delta=.09;
  f.watch(()=>{
    const tau=f.number('tau'),eps=f.number('eps');
    const alpha=1/(tau+eps);
    f.draw(timeline({id:'split',heading:'時空 · 下方薄層與上方區域',domain:d,height:T,time:tau,
      rays:[],region:[[d[0],0],[d[1],0],[d[1],tau],[d[0],tau],[d[0],0]],
      edges:[[[-.8,.75],[.8,.75],[.8,1.9],[-.8,1.9],[-.8,.75]]]}),
      chart({heading:'示意梯度界 · 越近零越陡',domain:[0,T],series:[curve([0,T],t=>1/(t+eps),blue)],
        marks:[[tau,alpha,warm]],decorate:p=>({behind:cursor(tau,p,gray)})}),
      chart({heading:'薄層界線性縮短 · D 固定',domain:[0,.7],series:[curve([0,.7],t=>2*t,teal)],
        marks:[[tau,2*tau,warm]]}),
      chart({heading:'早期形狀 · 斜率增加仍總變差 2',domain:d,
        series:[{color:teal,points:[[d[0],0],[-1/alpha,0],[0,1],[1/alpha,0],[d[1],0]]},
          {color:gray,ghost:true,points:[[d[0],0],[-delta,0],[0,1],[delta,0],[d[1],0]]}]}));
    f.values({tau:show(tau),eps:show(eps)});
    f.math(m('\\tau',tau),' · ',m('1/(\\tau+\\varepsilon)',alpha),' ｜ ',
      m('D',2),' · ',m('D\\tau',2*tau));
  });
}
