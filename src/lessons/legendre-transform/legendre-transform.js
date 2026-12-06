
import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, seq, show, dashed, line, path, plate, graph} from '../figures.js';
import {conjugateFamily, wellValue, wellEnvelope, wellConjugate} from '../path-action/model.js';

renderDocumentMath();
const value = (name, x) => [name + '=' + texNumber(x, 4)];
const ticks = values => values.map(x => [x,show(x)]);
const set = (f,key,value) => {
  const input=f.control(key);
  input.value=String(value);
  input.dispatchEvent(new Event('input'));
};

{
  const f = plate('support', renderSegments);
  f.el('touch').addEventListener('click',()=>{set(f,'view','solution');set(f,'gap',-(f.number('p')**2)/2);});
  f.watch(()=>{
    const p=f.number('p'), gap=f.number('gap'), H=p*p/2;
    const domain=[-2.5,2.5], intercept=gap;
    const revealed=f.control('view').value==='solution';
    const best=v=>p*v-H;
    const trial=v=>p*v+intercept;
    const objective=v=>p*v-v*v/2;
    const axis=ticks([-2,0,2]);
    const left=graph({heading:'同一斜率 · 比較直線高度',xDomain:domain,yDomain:[-9.4,4.6],
      xticks:axis,yticks:[-8,-4,0,4],curves:revealed?[[v=>v*v/2,teal],[best,gray,true],[trial,warm]]:[[v=>v*v/2,teal],[trial,warm]],
      marks:revealed?[[p,H,blue]]:[]});
    const right=()=>graph({heading:'逐點比較 pv − L(v)',xDomain:domain,yDomain:[-8.5,2.7],
      xticks:axis,yticks:[-8,-4,0,2],curves:[[objective,blue]],marks:[[p,H,warm]],
      extras:(x,y)=>line(x(-2.5),y(-intercept),x(2.5),y(-intercept),dashed(gray))});
    f.draw(...(revealed?[left,right()]:[left]));
    f.values({p:show(p),gap:show(gap)});
    const distance=intercept+H;
    const status=Math.abs(distance)<1e-8?'現在是支撐線。':distance<0?'直線還能往上抬。':'直線穿過凸函數。';
    f.math(value('b',intercept),'。',status,...(revealed?[' ',value('v^*',p),' · ',value('L^*(p)',H)]:[]));
  });
}

{
  const f=plate('dual',renderSegments);
  const family=()=>conjugateFamily(f.control('kind').value,f.number('m'),f.number('q'));
  f.el('equal').addEventListener('click',()=>set(f,'v',family().argmax(f.number('p'))));
  f.watch(()=>{
    const kind=f.control('kind').value;
    const p=f.number('p'), v=f.number('v'), m=f.number('m'), q=f.number('q');
    f.control('m').disabled=kind!=='mass';
    f.control('q').disabled=kind!=='power';
    const {L,H,slope,argmax}=family();
    const best=argmax(p), h=H(p), ell=L(best);
    const trial=L(v), needed=slope(v);
    const gap=Math.max(0,h+trial-p*v);
    const vWidth=Math.max(1.5,Math.abs(v),Math.abs(best))*1.12;
    const pWidth=Math.max(2.05,Math.abs(p))*1.1;
    const LRange=[-Math.abs(p)*vWidth-h-.15,Math.max(L(vWidth),p*vWidth-h,.1)*1.05];
    const HRange=[-Math.abs(best)*pWidth-ell-.15,Math.max(H(pWidth),Math.abs(best)*pWidth-ell,.1)*1.05];
    const primal=graph({heading:'原函數 L · 橫軸速度 v',xDomain:[-vWidth,vWidth],yDomain:LRange,
      xticks:ticks([-vWidth/1.12,0,vWidth/1.12]),yticks:[0,L(vWidth)],curves:[[L,teal],[v=>p*v-h,warm,true]],
      marks:[[best,ell,warm],[v,trial,Math.abs(best-v)<1e-8?warm:blue]]});
    const dual=graph({heading:'凸共軛 H · 橫軸斜率 p',xDomain:[-pWidth,pWidth],yDomain:HRange,
      xticks:ticks([-2,0,2]),yticks:[0,H(pWidth)],curves:[[H,teal],[p=>p*best-ell,warm,true]],marks:[[p,h,warm]]});
    f.draw(...(f.control('view').value==='dual'?[dual,primal]:[primal,dual]));
    f.values({p:show(p),v:show(v,3),m:show(m),q:show(q)});
    f.math(value('v^*',best),' · ',value('H(p)',h),' · ',value('DL(v)',needed),' · ',value('H(p)+L(v)-pv',gap),'。');
  });
}

{
  const f=plate('well',renderSegments);
  const domain=[-1.62,1.62], pDomain=[-3,3], xTicks=ticks([-1.5,-1,0,1,1.5]);
  const samples=seq(...pDomain,160);
  const cached=new Map(samples.map(p=>[p,wellConjugate(p).maximum]));
  f.el('zero').addEventListener('click',()=>set(f,'p',0));
  f.watch(()=>{
    const p=f.number('p');
    const {roots,winners,maximum}=wellConjugate(p);
    const objective=v=>p*v-wellValue(v);
    const floor = Math.min(...domain.map(objective),-1)-.45;
    const localMaximum = v => 12*v*v-4>1e-8;
    const rootColor = v => winners.includes(v)?warm:localMaximum(v)?blue:gray;
    f.draw(graph({heading:'雙井 L · 雙重凸共軛',xDomain:domain,yDomain:[-8.6,3.4],
      xticks:xTicks,yticks:[-8,-4,0,2],curves:[[wellValue,teal],[wellEnvelope,blue,true],[v=>p*v-maximum,warm,true]],
      marks:winners.map(v=>[v,wellValue(v),warm])}),
    graph({heading:'凸共軛 L* · 橫軸斜率 p',xDomain:pDomain,yDomain:[0,3.8],
      xticks:ticks([-3,0,3]),yticks:[0,1,2,3],samples,curves:[[p=>cached.get(p),teal]],
      marks:[[p,maximum,warm]]}),
    graph({heading:'逐點比較 pv − L(v)',xDomain:domain,yDomain:[floor,Math.max(1,maximum+.5)],
      xticks:xTicks,yticks:[-8,-4,0,2].filter(y=>y>=floor&&y<=Math.max(1,maximum+.5)),curves:[[objective,teal]],
      marks:roots.map(v=>[v,objective(v),rootColor(v)]),
      extras:(x,y)=>line(x(domain[0]),y(maximum),x(domain[1]),y(maximum),dashed(gray))}));
    f.values({p:show(p,3)});
    f.math(value('L^*(p)',maximum),'。全域最大化速度為 ',winners.map(v=>show(v,5)).join('、'),
      '。駐點共 '+roots.length+' 個。');
  });
}
