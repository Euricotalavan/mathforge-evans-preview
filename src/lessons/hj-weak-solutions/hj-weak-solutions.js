
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,blue,warm,gray,seq,show,stroke,line,dot,path,dashed,arrow,plate,graph} from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {absoluteSolution,quadraticCandidate,initialCost} from '../hopf-lax/model.js';
import {chord} from '../semiconcavity/model.js';

renderDocumentMath();
const {chart,curve,cursor,set}=plotTools({graph,seq,show,stroke,path,dashed,line,dot,arrow});
const m=(key,value)=>[key+'='+texNumber(value,5)];

{
  const f=plate('curvature',renderSegments);
  f.watch(()=>{
    const theta=f.number('theta'),h=f.number('h'),domain=[-2,2];
    const make=(heading,c)=>{
      const fn=x=>c*x*x/2;
      return chart({heading,domain,series:[curve(domain,fn,teal),
        {points:[[-h,fn(h)],[h,fn(h)]],color:warm}],marks:[[-h,fn(h),warm],[h,fn(h),warm],[0,0,blue],[0,fn(h),warm]]});
    };
    f.draw(make('斜率變數 p · Hamiltonian H',theta),make('速度變數 v · Lagrangian L',1/theta));
    f.values({theta:show(theta),h:show(h)});
    f.math(m("H''",theta),' · ',m("L''",1/theta),' ｜ ',m('\\text{H 弦高差}',theta*h*h/2),
      ' · ',m('\\text{L 弦高差}',h*h/(2*theta)),'。二次例的兩側界都取等號。');
  });
}

{
  const f=plate('routes',renderSegments);
  f.watch(()=>{
    const x=f.number('x'),t=f.number('t'),h=f.number('h'),shift=f.control('kind').value==='shift';
    const data='down',y=absoluteSolution(data,x,t).winners[0],targets=[x-h,x,x+h];
    const origins=targets.map(z=>shift?y+z-x:y);
    const costs=targets.map((z,i)=>quadraticCandidate(data,z,t,origins[i]));
    const optima=targets.map(z=>absoluteSolution(data,z,t).value);
    const delta=values=>values[0]-2*values[1]+values[2];
    const domain=[x-1.2*h,x+1.2*h],check=f.control('result').value==='score';
    const travel=chart({heading:'時刻 s · 三條比較路線',domain:[0,t],series:targets.map((z,i)=>({
      points:[[0,origins[i]],[t,z]],color:i===1?warm:blue,ghost:i!==1})),
      marks:[...origins.map(o=>[0,o,blue]),...targets.map(z=>[t,z,warm])]});
    const values=()=>chart({heading:'終點位置 · 候選成本與最優值',domain,xticks:targets,
      series:[curve(domain,z=>absoluteSolution(data,z,t).value,teal)],
      marks:[...targets.map((z,i)=>[z,costs[i],blue]),...targets.map((z,i)=>[z,optima[i],warm])]});
    f.draw(...(check?[travel,values()]:[travel]));
    f.values({x:show(x),t:show(t),h:show(h)});
    if(!check){
      f.math('先比較起點與位移。哪一類成本在二階差分裡會相消？核對後改用另一種搬法，x、t 與間距維持原值。');
      return;
    }
    f.math(m('y',y),' · ',m('\\text{最優值二階差分}',delta(optima)),
      ' ≤ ',m('\\text{候選值二階差分}',delta(costs)),' ≤ ',m('\\text{引理上界}',shift?0:h*h/t),
      '。',shift?'此圖的移動成本相消。':'此圖的初始成本相消。');
  });
}

{
  const f=plate('regularize',renderSegments);
  f.el('origin').addEventListener('click',()=>set(f,{x:0}));
  f.watch(()=>{
    const data=f.control('kind').value,t=f.number('t'),x=f.number('x'),h=f.number('h');
    const fn=x=>absoluteSolution(data,x,t).value,domain=[-3.3,3.3],zoom=[x-1.2*h,x+1.2*h];
    const {left,right,middle,average,difference,ratio}=chord(fn,x,h);
    f.draw(chart({heading:'初值（虛線）與正時間解',domain,
      series:[curve(domain,y=>initialCost(data,y),gray,true),curve(domain,fn,teal)],
      marks:[[x-h,left,warm],[x,middle,warm],[x+h,right,warm]],decorate:p=>({behind:cursor(x,p,gray)})}),
    chart({heading:'三點放大 · 弦與中點',domain:zoom,xticks:[x-h,x,x+h],
      series:[curve(zoom,fn,teal),{points:[[x-h,left],[x+h,right]],color:warm}],
      marks:[[x,average,warm],[x,middle,blue]]}));
    f.values({t:show(t),x:show(x),h:show(h,3)});
    const local=data==='down'&&x===0?'此處仍有向下尖角。':
      data==='up'&&Math.abs(x)<t?'觀察點在二次區，曲率為 '+show(1/t,4)+'。':
      data==='up'&&Math.abs(x)===t?'交界有一階導數，二階導數未定義。':'觀察點在仿射區，曲率為零。';
    f.math(m('\\Delta_h^2',difference),' · ',m('\\Delta_h^2/h^2',ratio),' ｜ ',m('1/t',1/t),'。',local);
  });
}
