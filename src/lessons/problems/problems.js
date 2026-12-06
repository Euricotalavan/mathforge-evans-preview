import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,arrow,graph} from '../figures.js';
import {rightAngleProbe,stepHeat,wallTemperature,diamond,telegraphTrails,energyPacket,energySplit} from './model.js';

renderDocumentMath();

const storageKey='mathforge:evans:chapter-two:study';
let study={status:{},steps:{},last:null};
function syncStudy(){
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved)study={status:saved.status??{},steps:saved.steps??{},last:saved.last??null};
  } catch {}
}
function saveStudy(){
  try {localStorage.setItem(storageKey,JSON.stringify(study));} catch {}
}
syncStudy();
const advance=['看方向提示','看關鍵觀察','看證明骨架','看完整解答','看解題後回顧'];
const questions=[...document.querySelectorAll('[data-question]')];
const resume=document.querySelector('[data-resume]');
const savedLast=study.last;
if(savedLast&&/^problems-(transport|laplace|heat|wave)$/.test(savedLast.topic)&&/^q([1-9]|1[0-9]|2[0-4])$/.test(savedLast.id)){
  const here=new URL(location.href);
  const prev=here.pathname.endsWith('.html')&&!here.pathname.endsWith('/index.html')
    ? './'+savedLast.topic+'.html' : '../'+savedLast.topic+'/index.html';
  resume.href=prev+'#'+savedLast.id;
  resume.textContent='回到上次閱讀 · 第 '+savedLast.id.slice(1)+' 題';
  resume.hidden=false;
}
function updateSteps(article,amount,openLatest=false){
  const stages=[...article.querySelectorAll('[data-stage]')];
  for(const [i,stage] of stages.entries()){
    stage.hidden=i>=amount;
    if(stage.hidden)stage.open=false;
  }
  if(openLatest&&amount>0)stages[amount-1].open=true;
  const next=article.querySelector('[data-next]');
  next.hidden=amount===stages.length;
  if(!next.hidden)next.textContent=advance[amount];
  return stages[amount-1];
}
for(const q of questions){
  const n=q.dataset.question, status=q.querySelector('[data-status]');
  status.value=study.status[n]??'';
  updateSteps(q,Number(study.steps[n])||0,true);
  status.addEventListener('change',()=>{
    syncStudy();
    study.status[n]=status.value;saveStudy();
  });
  q.querySelector('[data-next]').addEventListener('click',()=>{
    syncStudy();
    const reached=Math.min(5,(Number(study.steps[n])||0)+1);
    study.steps[n]=reached;
    const stage=updateSteps(q,reached,true);
    if(stage)stage.querySelector('summary').focus({preventScroll:true});
    saveStudy();
  });
}
document.querySelector('[data-hide]').addEventListener('click',()=>{
  syncStudy();
  for(const n of Object.keys(study.steps))study.steps[n]=Math.min(3,study.steps[n]);
  for(const q of questions)updateSteps(q,Number(study.steps[q.dataset.question])||0);
  const spoiler=document.querySelector('[data-lab="diamond"] [data-knob="show"]');
  if(spoiler&&spoiler.value!=='hide'){
    spoiler.value='hide';
    spoiler.dispatchEvent(new Event('input'));
  }
  saveStudy();
  document.querySelector('[data-announcement]').textContent='完整解答與回顧已收起。';
});
const topic=(location.pathname.match(/problems-(transport|laplace|heat|wave)/)??[])[0];
let pageTimer;
function rememberQuestion(){
  const y=Math.min(270,innerHeight*.38);
  const current=questions.findLast(q=>q.getBoundingClientRect().top<=y);
  if(!current||!topic)return;
  syncStudy();
  if(study.last?.id!==current.id){
    study.last={topic,id:current.id};
    saveStudy();
  }
}
addEventListener('scroll',()=>{
  clearTimeout(pageTimer);
  pageTimer=setTimeout(rememberQuestion,170);
},{passive:true});
addEventListener('pagehide',rememberQuestion);

const tk=(...numbers)=>numbers.map(v=>[v,show(v)]);
const m=(formula,value,digits=4)=>[formula+'='+texNumber(value,digits)];
const rect=(x,y,w,h,attrs)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" '+attrs+'/>';
const polygon=(points,attrs)=>'<polygon points="'+points.map(p=>p.join(',')).join(' ')+'" '+attrs+'/>';
const circle=(x,y,r,attrs)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+attrs+'/>';
const marker=(x,y,c,size=4)=>dot(x,y,size,'fill="'+c+'" stroke="var(--chart)" stroke-width="1"');
const bump=x=>Math.abs(x)<1?(1-x*x)**3:0;
const plot=(heading,xDomain,yDomain,curves,others={})=>graph({
  heading,xDomain,yDomain,curves,width:450,xticks:tk(...xDomain),yticks:[yDomain[0],(yDomain[0]+yDomain[1])/2,yDomain[1]],...others,
});

const labs={
  reaction({n,draw,math}){
    const b=n('b'),c=n('c'),t=n('t'),center=b*t, factor=Math.exp(-c*t);
    draw(plot('現在的形狀與漂流者',[-7.5,7.5],[0,Math.max(1.1,1.08*factor)],[[bump,gray,true],[x=>factor*bump(x-center),teal]],
      {marks:[[center,factor,warm]],xticks:tk(-6,-3,0,3,6),yticks:[0,factor]}),
      plot('漂流者沿路看到的濃度',[0,3],[0,1.08*Math.max(1,Math.exp(-3*c))],[[s=>Math.exp(-c*s),teal]],
      {marks:[[t,factor,warm]],xticks:tk(0,1,2,3)}));
    math(m('x(t)',center),'，',m('u(x(t),t)',factor),'。',c===0?'沿線濃度不變。':c>0?'沿線濃度下降。':'沿線濃度上升。');
  },
  perturb({n,pick,draw,math}){
    const e=n('e'),heat=pick('kind')==='time', range=heat?[0,1]:[-1,1];
    const base=heat?()=>.23:x=>.35*x;
    const fn=heat?t=>base(t)-e*t:x=>base(x)+e*x*x;
    draw(plot(heat?'固定位置看時間變化':'固定時間看空間曲率',range,[-1,1.22],[[base,teal],[fn,warm,true]],
      {xticks:heat?tk(0,.5,1):tk(-1,0,1),yticks:[-.5,0,.5,1]}));
    math(heat?m('(\\partial_t-\\Delta)u_\\varepsilon',-e):m('\\Delta u_\\varepsilon',2*e),'。',e===0?'沒有嚴格符號。':'移到內部最大點時，該符號會和導數檢查衝突。');
  },
  distance({n,draw,math}){
    const d=n('r'),cx=225,cy=119,r=82,x=cx+r*d;
    const art=title(32,'Poisson 核從哪邊分到更多？')+
      circle(cx,cy,r,'fill="var(--fill-blue)" '+stroke(blue))+
      line(x,cy,cx-r,cy,dashed(blue))+line(x,cy,cx+r,cy,stroke(warm,2.5))+
      marker(x,cy,ink)+text(cx-r-29,cy-14,'遠端')+text(cx+r+8,cy-14,'近端');
    draw(svg(450,225,'單位圓、觀察者、最短及最長距離',art));
    math(m('d_{\\min}',1-d),'，',m('d_{\\max}',1+d),'。');
  },
  boundary({n,draw,math}){
    const p=n('p'),height=10**p,z=rightAngleProbe(height);
    draw(plot('趨近牆壁時的函數值',[-12,0],[0,1],[[a=>rightAngleProbe(10**a).value,teal]],
      {xticks:tk(-12,-8,-4,0),yticks:[0,.5,1],marks:[[p,z.value,warm]]}),
      plot('同一位置的垂直差商',[-12,0],[0,20],[[a=>rightAngleProbe(10**a).quotient,blue]],
      {xticks:tk(-12,-8,-4,0),yticks:[0,5,10,15,20],marks:[[p,z.quotient,warm]]}));
    math(['h=10^{'+texNumber(p,2)+'}'],'，',m('u(he_n)',z.value,6),'，',m('u(he_n)/h',z.quotient),'。橫軸是高度的十進對數。');
  },
  kelvin({n,pick,draw,math}){
    const p=n('p'), a=n('a')*Math.PI/180,dim=Number(pick('n')),r=10**p, S=lin(-3,3,48,400);
    const cx=225,cy=122,R=63, at=q=>[cx+q*Math.cos(a),cy-q*Math.sin(a)];
    const old=at(R+15*p), after=at(R-15*p);
    draw(svg(450,250,'反演方向與對數半徑尺',title(29,'同方向，跨過單位圓')+
      circle(cx,cy,R,'fill="var(--fill-green)" '+stroke(teal))+
      arrow([cx,cy],at(112),gray)+marker(...old,warm,5)+marker(...after,blue,3)+
      line(S(-3),220,S(3),220,'class="axis"')+marker(S(p),220,warm,5)+marker(S(-p),220,blue,3)+
      text(S(-3),242,'−3')+text(S(0),242,'0')+text(S(3)-16,242,'3')));
    math('橘點 ',m('r',r),'，藍點 ',m('1/r',1/r),'；乘積為 1。',m('\\log_{10}(r^{2-n})',(2-dim)*p),'。圖上半徑經對數壓縮。');
  },
  gaussian({n,draw,math}){
    const t=10**n('p'), peak=1/Math.sqrt(4*Math.PI*t), gauss=x=>peak*Math.exp(-x*x/(4*t));
    const stairs=x=>x<0?0:1;
    draw(plot('原始階梯逐漸平滑',[-5,5],[-.02,1.05],[[stairs,gray,true],[x=>stepHeat(x,t),teal]],
      {xticks:tk(-4,0,4),yticks:[0,.5,1]}),
      plot('對空間微分後的斜率',[-5,5],[0,1.1*peak],[[gauss,warm]],{xticks:tk(-4,0,4),yticks:[0,peak/2,peak],marks:[[0,peak,warm]]}));
    math(m('t',t), '，',m('u_x(0,t)',peak),'。鐘形的全空間積分恆為 1。');
  },
  wall({n,pick,draw,math}){
    const s=n('s'), t=n('t'), a=n('a'), x=n('x'), off=pick('kind')==='step'?Infinity:s+n('w');
    const had=y=>y>=s&&y<off?a:0;
    const at=y=>wallTemperature(y,t,s,off,a), sample=at(x);
    const values=[...new Set([0,s,Math.min(4,off),4])].sort((a,b)=>a-b);
    const points=values.flatMap((v,i)=>i?[[v,had(v-1e-7)],[v,had(v)]]:[[0,had(0)]]);
    draw(plot('這面牆的溫度歷史',[0,4],[-.08,2.2],[],{xticks:tk(0,1,2,3,4),yticks:[0,1,2],
      extras:(X,Y,T,B)=>path(points.map(([v,h])=>[X(v),Y(h)]),stroke(warm,2.5))+line(X(t),T,X(t),B,dashed(blue)),
      marks:[[t,had(t),warm]]}),
      plot('當前室內溫度與觀察位置',[0,3],[-.08,2.2],[[y=>at(y).value,teal]],{
      xticks:tk(0,1,2,3),yticks:[0,1,2],marks:[[x,sample.value,warm]]}));
    math('從加熱取得 ',[texNumber(sample.power,6)] ,'，停止加熱所扣掉的量 ',[texNumber(sample.remove,6)],
      '，室內讀值 ',m('u',sample.value,6),'。');
  },
  elastic({n,draw,math}){
    const m0=n('m'),l=n('l'),t=n('t'),long=Math.sqrt(l+2*m0),short=Math.sqrt(m0);
    function waveArrows(c,isLong){
      const X=lin(0,6,37,420);
      const heading=isLong?'縱波｜位移沿傳播方向':'橫波｜位移垂直於傳播方向';
      let art=title(32,heading)+arrow([35,132],[424,132],gray);
      for(const x of seq(.18,5.8,16)){
        const v=18*Math.sin(2*(x-c*t));
        art+=marker(X(x),132,gray,2.5);
        if(Math.abs(v)>1)art+=arrow([X(x),132],isLong?[X(x)+v,132]:[X(x),132-v],isLong?warm:blue);
      }
      return svg(450,190,heading,art);
    }
    draw(waveArrows(long,true),waveArrows(short,false));
    math(m('c_{\\mathrm L}',long),'，',m('c_{\\mathrm T}',short),'。');
  },
  telegraph({n,draw,math}){
    const d=n('d'),t=n('t'),trails=telegraphTrails(d,n('seed')),X=lin(-5,5,49,427),Y=lin(0,5,195,42);
    let art=title(28,'向前跑一段時間，再隨機轉身')+line(49,Y(0),427,Y(0),'class="axis"')+line(X(0),42,X(0),195,dashed(gray));
    for(const trail of trails){
      const i=trail.findIndex(a=>a[0]>=t),[end,xEnd]=trail[i],[start,xStart]=trail[Math.max(i-1,0)];
      const x=i===0?0:xStart+(xEnd-xStart)*(t-start)/(end-start);
      const color=xEnd>=xStart?teal:blue;
      art+=path([...trail.slice(0,i),[t,x]].map(([s,y])=>[X(y),Y(s)]),stroke(color,1.15)+' opacity=".63"')+marker(X(x),Y(t),color,2.8);
    }
    art+=line(49,Y(t),427,Y(t),dashed(warm))+text(18,206,'初始');
    draw(svg(450,232,'粒子軌跡與當前截面',art));
    math('每單位時間翻向率 ',m('d',d),'；平均等待 ',m('1/d',1/d,3),'。');
  },
  diamond({n,pick,draw,math}){
    const x=n('x'),t=n('t'),model=diamond(x,t),chars=pick('frame')==='chars',showValue=pick('show')==='show';
    const X=chars?lin(-3,13,44,425):lin(-8,8,44,425),Y=chars?lin(-6,10,231,44):lin(0,6,231,44);
    const inverse=(a,b)=>[(a-b)/2,(a+b)/2];
    const place=(a,b)=>{const [u,v]=chars?[a,b]:inverse(a,b);return [X(u),Y(v)];};
    const box=(a,b,l,h,fill,outline)=>polygon([place(a,l),place(b,l),place(b,h),place(a,h)],
      'fill="'+fill+'" '+(outline??''));
    const cone=chars?box(-3,t+x,-6,t-x,'var(--fill-blue)',dashed(blue)):
      polygon([[X(x-t),Y(0)],[X(x+t),Y(0)],[X(x),Y(t)]],'fill="var(--fill-blue)" '+dashed(blue));
    let art=title(28,chars?'把兩條斜邊拉成座標軸':'觀察點的過去，包含哪些正負面積？')+
      '<defs><clipPath id="exercise-cone-window">'+rect(44,44,381,187,'')+'</clipPath></defs>'+
      '<g clip-path="url(#exercise-cone-window)">'+cone+
      box(1,3,1,2,'var(--fill-warm)',stroke(warm))+
      box(1,3,2,3,'var(--fill-green)',stroke(teal));
    if(model.positive>0)art+=box(1,model.right,1,Math.min(2,model.upper),'var(--shore)');
    if(model.negative>0)art+=box(1,model.right,2,model.upper,'var(--boat)');
    art+='</g>'+line(44,231,425,231,'class="axis"')+line(44,44,44,231,'class="axis"')+
      marker(...place(t+x,t-x),ink,4)+text(54,255,'橘：正源　綠：負源')+
      text(256,255,chars?'橫軸 ξ，縱軸 η':'橫軸 y，縱軸 s');
    const diagram=svg(450,272,'正負源區及反向特徵錐交集',art);
    if(showValue)draw(diagram,plot('當前時刻的波形',[-5,7],[-.06,.58],[[y=>diamond(y,t).value,teal]],
      {xticks:tk(-4,0,4,6),yticks:[0,.25,.5],marks:[[x,model.value,warm]]}));
    else draw(diagram);
    math(m('A_+',model.positive),'，',m('A_-',model.negative),'。',...(showValue?[m('u',model.value),'。']:['先用正負面積猜猜，這一刻會留下什麼形狀。']));
  },
  split({n,draw,math}){
    const t=n('t'),a=n('a'),v=energySplit(t,a),p=Math.max(1,Math.abs(a));
    draw(plot('兩個左右移動的導數波包',[-4,4],[-1.2*p,1.25*p],[[x=>energyPacket(x+t),blue],[x=>a*energyPacket(x-t),warm,true]],
      {xticks:tk(-3,0,3),yticks:[-p,0,p]}),
      plot('動能與位能隨時間的變化',[0,2.5],[0,v.total*1.12],
        [[s=>energySplit(s,a).kinetic,warm,true],[s=>energySplit(s,a).potential,blue],[()=>v.total,teal]],
        {xticks:tk(0,1,2),yticks:[0,v.total/2,v.total],marks:[[t,v.kinetic,warm],[t,v.potential,blue]]}));
    math(m('k(t)',v.kinetic),'，',m('p(t)',v.potential),'，',m('k+p',v.total),'。',t>=1?'兩個支撐已無重疊。':'支撐仍有重疊，可調整右行權重觀察交叉項。');
  },
};

for(const panel of document.querySelectorAll('[data-lab]')){
  const controls=[...panel.querySelectorAll('[data-knob]')];
  const knobs=new Map(controls.map(input=>[input.dataset.knob,input]));
  const figure=panel.querySelector('[data-drawing]');
  const readout=panel.querySelector('[data-formula]');
  const draw=(...pieces)=>{figure.innerHTML=pieces.join('');};
  const args={n:key=>knobs.get(key).valueAsNumber,pick:key=>knobs.get(key).value,draw,math:(...s)=>renderSegments(readout,...s)};
  const update=()=>{
    for(const input of controls){
      if(input.type==='range')panel.querySelector('[data-'+input.dataset.knob+']').value=show(input.valueAsNumber,4);
    }
    labs[panel.dataset.lab](args);
  };
  for(const input of controls)input.addEventListener('input',update);
  const wrapper=panel.closest('details');
  wrapper.addEventListener('toggle',()=>{if(wrapper.open&&!figure.firstChild)update();});
}
