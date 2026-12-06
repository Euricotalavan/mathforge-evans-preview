import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import * as figures from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {wavePlots} from '../conservation-integral/ui.js';
import {pulse,pulseShock,bump,bumpDerivative,bumpIntegral} from '../conservation-integral/model.js';
import {oleinikPlots} from '../lax-oleinik/ui.js';
import {stationaryCost,stationaryChoice,stationaryHeight,pulseChoice,pulseCost,initialTestTerm} from '../lax-oleinik/model.js';

renderDocumentMath();
const {teal,blue,warm,gray,seq,show,plate}=figures;
const plots=plotTools(figures);
const waves=wavePlots(figures,plotTools);
const {chart,curve,series,domain,at,pulseCharts}=oleinikPlots(figures,plots,waves);
const {step,jumpMarks,timeline,play}=waves;
const m=(key,value)=>[key+'='+texNumber(value,6)];

{
  const f=plate('minimizers',renderSegments);
  const d=[-2.6,2.6], yDomain=[-4.8,4.8];
  f.watch(()=>{
    const x=f.number('x'),t=f.number('t'),s=stationaryChoice(x,t);
    const cost=y=>stationaryCost(x,y,t);
    const marks=[[s.left,cost(s.left),s.y===s.left?warm:blue,s.y!==s.left],
      [s.right,cost(s.right),s.minimizers.includes(s.right)?warm:blue,s.y!==s.right]];
    f.draw(chart({heading:'出發位置 y · 兩個候選谷底',domain:yDomain,marks,
      series:[curve(yDomain,cost,teal)]}),
    chart({heading:'終點 x · 最佳出發位置 y',domain:d,
      series:[series([[d[0],d[0]-t],[0,-t],null,[0,t],[d[1],d[1]+t]],teal)],
      marks:[[0,-t,warm],[0,t,warm,true],[x,s.y,blue]],decorate:p=>at(x,p)}),
    chart({heading:'終點 x · 連續的最佳值 w',domain:d,
      series:[series([[d[0],stationaryHeight(d[0],t)],[0,stationaryHeight(0,t)],
        [d[1],stationaryHeight(d[1],t)]],teal)],
      marks:[[x,s.height,warm]],decorate:p=>at(x,p)}),
    chart({heading:'終點 x · 有跳躍的狀態 u',domain:d,ylim:[-1.1,1.1],
      series:[series(step(d,0,1,-1),teal)],
      marks:[[0,1,warm],[0,-1,warm,true],[x,s.value,blue]],decorate:p=>at(x,p)}));
    f.values({x:show(x),t:show(t)});
    f.el('status').textContent=x===0?'兩個不同出發點的成本相同，公式取較小的出發點。':
      x<0?'左側候選點獲勝。':'右側候選點獲勝。';
    f.math(m('y_{\\min}',s.y),' · ',m('w(x,t)',s.height),' · ',m('u(x,t)',s.value),
      ...(x===0?[' ｜ ',m('y_{\\max}',s.right),' · ',['u_l=1,\\ u_r=-1,\\ \\sigma=0']]:[]));
  });
  f.el('tie').addEventListener('click',()=>plots.set(f,{x:0}));
}

{
  const f=plate('pulse-cost',renderSegments);
  const tMax=7;
  const yDomain=[-1.05,4.72];
  const shock=seq(0,tMax,140).map(s=>[pulseShock(s),s]);
  f.watch(()=>{
    const t=f.number('t'),front=pulse(t),follow=f.control('probe').value==='shock';
    const x=follow?front.position:f.number('x');
    f.control('x').disabled=follow;
    const s=pulseChoice(x,t,front.position);
    const cost=y=>pulseCost(x,y,t);
    const graphs=pulseCharts({x,front,state:s,heightAt:y=>pulseChoice(y,t,front.position).height});
    const names=['y_1','y_2','y_3'];
    const colors=[teal,blue,gray];
    f.draw(...graphs,chart({heading:'出發位置 y · 三個限制分支',domain:yDomain,
      series:[[yDomain[0],0],[0,1],[1,yDomain[1]]].map((d,i)=>curve(d,cost,colors[i])),
      marks:s.branches.map(({y,cost},i)=>[y,cost,s.minimizers.includes(y)?warm:colors[i],y!==s.y])}),
    timeline({id:'oleinik-pulse',heading:'時空 · 最佳路徑與震波',domain,height:tMax,time:t,shock,rays:
      s.minimizers.map((y,i)=>({start:[y,0],end:[x,t],color:i===0?teal:blue,directed:true})),
      marker:[front.position,t]}));
    f.values({x:show(x,3),t:show(t)});
    f.el('status').textContent=s.minimizers.length>1?'震波上有兩個不同出發點同價，取較小者給左跡。':
      front.fanEnd===front.position?'稀疏扇已接上震波。':'在扇形右側與震波之間仍可看見平臺。';
    f.math(...s.branches.flatMap(({y,cost},i)=>[i===0?'':' ｜ ',m(names[i],y),' · ',m('C_'+(i+1),cost)]),
      ' ｜ ',m('y(x,t)',s.y),' · ',m('w',s.height),' · ',m('u',s.value),' ｜ ',
      m('s(t)',front.position),' · ',m('s^\\prime(t)',front.speed),' · ',m('\\int u\\,dx',front.mass));
  });
  const stop=play(f,plots.set,'t',.95);
  f.el('meeting').addEventListener('click',()=>{stop();plots.set(f,{t:2,probe:'shock'});});
}

{
  const f=plate('test-proof',renderSegments);
  const spaceRadius=.68,timeRadius=.5,d=[-2.2,2.2];
  const messages=[
    '兩項都是常數乘上測試函數的空間導數，對空間積分為零。',
    '時間分部積分出現兩項。初始截面的負號來自時間積分的下限。',
    '對空間分部積分，wₓ 出現在體積項。右邊仍保留 h 的初始截面。',
    '初始項再對空間分部積分，h′ = g a.e. 讓 g 回到式子裡。',
    '三項相加為零。此互動以這組測試函數逐項對照正式證明。',
  ];
  f.watch(()=>{
    const x=f.number('x'),center=f.number('t'),stepIndex=Number(f.control('stage').value);
    const slice=Math.max(0,center-.22);
    const shape=bump((slice-center)/timeRadius);
    const dt=bumpDerivative((slice-center)/timeRadius)/timeRadius;
    const beta=z=>bump((z-x)/spaceRadius);
    const betaX=z=>bumpDerivative((z-x)/spaceRadius)/spaceRadius;
    const term=initialTestTerm(x,center,spaceRadius,timeRadius,bump,bumpIntegral);
    f.draw(chart({heading:'累積量 w · 連續而有尖角',domain:d,
      series:[series([[d[0],stationaryHeight(d[0],slice)],[0,-slice/2],
        [d[1],stationaryHeight(d[1],slice)]],teal)],
      decorate:p=>at(x,p)}),
    chart({heading:'狀態 u · 兩側的跡值',domain:d,
      series:[series(step(d,0,1,-1),teal)],marks:jumpMarks(0,1,-1)}),
    chart({heading:'測試切片 · φ、φₓ、φₜ',domain:d,series:[
      curve(d,z=>beta(z)*shape,teal),curve(d,z=>betaX(z)*shape,warm),
      curve(d,z=>beta(z)*dt,blue,true)],decorate:p=>at(x,p)}),
    chart({heading:'初始時間 · φ(x,0)',domain:d,series:[
      curve(d,z=>beta(z)*bump(-center/timeRadius),warm)],include:[.37],decorate:p=>at(x,p)}));
    f.values({x:show(x),t:show(center)});
    f.el('status').textContent=messages[stepIndex];
    const value=term.initial;
    const numbers=[
      [m('\\iint w_t\\varphi_x',0),' · ',m('\\iint F(u)\\varphi_x',0)],
      [m('-\\iint w\\varphi_{tx}',-value),' · ',m('-\\int h\\varphi_x(\\cdot,0)',value)],
      [m('\\iint w_x\\varphi_t',-value),' · ',m('-\\int h\\varphi_x(\\cdot,0)',value)],
      [m('\\iint u\\varphi_t',-value),' · ',m('\\int g\\varphi(\\cdot,0)',value)],
      [m('\\iint u\\varphi_t',-value),' · ',m('\\iint F(u)\\varphi_x',0),' · ',
       m('\\int g\\varphi(\\cdot,0)',value),' ｜ ',['\\text{總和}=0']],
    ];
    f.math(...numbers[stepIndex],...(stepIndex===0?[]:[' ｜ ',m('E_{\\rm quad}',term.error)]));
  });
  f.el('initial').addEventListener('click',()=>plots.set(f,{x:-.3,t:.15,stage:3}));
  f.el('interior').addEventListener('click',()=>plots.set(f,{x:0,t:1,stage:0}));
}
