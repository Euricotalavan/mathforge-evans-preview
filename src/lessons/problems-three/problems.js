import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,blue,gray,ink,lin,seq,show,stroke,line,dot,text,title,path,svg,dashed,graph} from '../figures.js';
import {installStudy} from './study.js';
import {characteristic,characteristicProbe,linearDensity,distanceProbe,cosineMinimum,waveState,waveShockMinima,waveTimeFromDecimal,unboundedShock,unboundedState,collision,interactionTimes} from './model.js';

renderDocumentMath();
const parts={3:'ab',4:'ab',5:'abc',6:'ab',9:'abc',10:'ab'};
installStudy({
  storageKey:'mathforge:evans:chapter-three:study',
  topics:['problems-geometry','problems-characteristics','problems-variational','problems-conservation'],
  questions:Array.from({length:20},(_,i)=>{
    const id='q'+(i+1);
    return parts[i+1]?[...parts[i+1]].map(part=>id+'-'+part):[id];
  }),
  advance:['先自己想想','看方向提示','看關鍵觀察','看證明骨架','看完整詳解','帶走一個思想'],
  progress:document.querySelector('[data-progress]'),
});

const m=(label,v)=>[label+'='+texNumber(v,7)];
const point=(x,y,color=warm)=>dot(x,y,4,'fill="'+color+'"');
const plot=(heading,xDomain,yDomain,curves=[],opts={})=>graph({
  heading,width:440,xDomain,yDomain,curves,
  xticks:seq(...xDomain,4).map(v=>[v,show(v,2)]),
  yticks:[yDomain[0],(yDomain[0]+yDomain[1])/2,yDomain[1]],...opts,
});
const segments=(domain,{edges,state,fronts})=>{
  const cuts=[domain[0],...new Set(edges.filter(x=>domain[0]<x&&x<domain[1])),domain[1]];
  const fromRight=[...fronts].reverse();
  return cuts.slice(1).map((right,i)=>{
    const left=cuts[i];
    const leftFront=fromRight.find(front=>front.x===left);
    const rightFront=fronts.find(front=>front.x===right);
    return [[left,leftFront?.r??state(left)],[right,rightFront?.l??state(right)]];
  });
};
const drawSegments=(pieces,X,Y,color=teal)=>pieces.map(p=>path(p.map(([x,u])=>[X(x),Y(u)]),stroke(color,2.5))).join('');
const waveLabels=['震波尚未入扇','右震波在扇內','兩道震波都在扇內','合併後只剩一道震波'];
const waveEventLabels=['扇頂碰到右震波','扇底碰到左震波','兩道震波合併'];
const waveEventButtons=['右波入扇','左波入扇','兩道震波合併'];
const waveFormula=[
  ['A=-1+t/2,\\quad B=1+t'],
  ['A=-1+t/2,\\quad B=2\\sqrt t'],
  ['A=t-\\sqrt{2t},\\quad B=2\\sqrt t'],
  ['S=1+t/2'],
];

const labs={
  2({n,draw,math}){
    const a=n('a'),b=n('b'),c=n('c'),angle=n('angle')*Math.PI/180;
    const domain=[-3.8,3.8],yr=[-3.4,3.4];
    const planar=plot('精確包絡 x₁x₂ = 1',domain,yr,[],{
      extras:(X,Y)=>{
        let art='';
        for(const range of [[-3.8,-1/3.4],[1/3.4,3.8]])art+=path(seq(...range,70).map(x=>[X(x),Y(1/x)]),stroke(teal,2));
        const lineAt=y=>[X(2*a-a*a*y),Y(y)];
        if(a===0)art+=line(X(0),Y(yr[0]),X(0),Y(yr[1]),dashed(warm));
        else{
          const low=Math.max(yr[0],(2*a-domain[1])/(a*a));
          const high=Math.min(yr[1],(2*a-domain[0])/(a*a));
          if(low<high)art+=line(...lineAt(low),...lineAt(high),dashed(warm));
          if(Math.abs(1/a)<=yr[1])art+=point(X(a),Y(1/a));
        }
        return art;
      },
    });
    const project=(x,y,z)=>[220+49*(Math.cos(angle)*x-Math.sin(angle)*y),
      130+19*(Math.sin(angle)*x+Math.cos(angle)*y)-12*z];
    const surface=(x,y)=>-x*x-y*y, plane=(x,y)=>2*b*x+2*c*y+b*b+c*c;
    const grid=(f,color)=>seq(-1.55,1.55,12).map(a=>
      path(seq(-1.55,1.55,28).map(u=>project(a,u,f(a,u))),stroke(color,1))+
      path(seq(-1.55,1.55,28).map(u=>project(u,a,f(u,a))),stroke(color,1))).join('');
    const contact=project(-b,-c,-b*b-c*c);
    draw(planar,svg(440,245,'拋物面與切平面，可轉動投影角度',
      title(35,'拋物面與橘色切平面')+grid(plane,warm)+grid(surface,teal)+point(...contact)));
    math(a===0?'a = 0 時沒有有限接點。':m('x_{2,\\mathrm{touch}}',1/a),' ｜ ',m('x_{1,\\mathrm{touch}}',-b),' · ',m('x_{2,\\mathrm{touch}}',-c));
  },
  5({n,pick,draw,math}){
    const kind=pick('case'),a=n('a'),s=n('s'),sample=characteristic(kind,a,s);
    const folding=kind==='c';
    const probePanel=document.querySelector('#q5-lab [data-characteristic-probe]');
    probePanel.hidden=!folding;
    const probeX=n('probe-x'),probeY=n('probe-y');
    const tags=seq(-1,3,10), times=seq(-1.4,2,40);
    const chart=folding?[-3,10]:[-9,23],yr=kind==='a'?[0,8]:kind==='b'?[0,58]:[-2.5,5.2];
    const project=(X,Y,a,s)=>{const p=characteristic(kind,a,s);return [X(p.x),Y(p.y)];};
    draw(plot('資料線與特徵線的 (x₁, x₂) 投影',chart,yr,[],{extras:(X,Y)=>{
      const art=tags.map(a=>{
        const hit=2-a;
        const samples=folding&&hit>times[0]&&hit<times.at(-1)?[...times,hit].sort((a,b)=>a-b):times;
        return path(samples.map(s=>project(X,Y,a,s)),stroke(blue,1));
      }).join('');
      const initial=path(tags.map(a=>project(X,Y,a,0)),stroke(teal,2.4));
      const samplePoint=point(X(sample.x),Y(sample.y));
      if(!folding)return art+initial+samplePoint;
      const x=X(2),y=Y(2);
      const missing=line(X(chart[0]),y,x-8,y,dashed(gray))+
        line(x+8,y,X(chart[1]),y,dashed(gray));
      const singular='<polygon data-singular-image points="'+
        [[x,y-6],[x+6,y],[x,y+6],[x-6,y]].map(pair=>pair.join(',')).join(' ')+'" fill="'+ink+'"/>';
      const probe=dot(X(probeX),Y(probeY),8,'data-probe-point fill="none" '+stroke(warm,2));
      return art+initial+missing+samplePoint+singular+probe;
    }}));
    math(m('X_1',sample.x),' · ',m('X_2',sample.y),' · ',m('J',sample.jacobian),
      kind==='b'?'。畫的是 x₂ 初始標籤固定為 1 的投影，全三維另有 x₃=s。':
      folding?'。這是橘實點這組特徵參數的投影。':'。資料線只覆蓋 x₂>0。');
    if(folding){
      const probe=characteristicProbe(probeX,probeY);
      const result=probePanel.querySelector('[data-preimage-result]');
      if(probe.preimages===Infinity)renderSegments(result,'無限多個前像。任意初始標籤都會到達此點。');
      else if(probe.preimages===0)renderSegments(result,'0 個前像。沒有特徵投影會到達此點。');
      else{
        const domain={
          regular:'起點與所選點在退化線同側，可沿不退化的特徵由資料得到解。',
          crosses:'路徑穿過退化像，只給出代數延伸。',
          'singular-start':'起點本身是特徵資料點，只給出代數延伸。',
        };
        renderSegments(result,'1 個代數前像。',m('a',probe.a),' · ',m('s',probe.s),'。'+domain[probe.domain]);
      }
    }
  },
  6({n,draw,math}){
    const a=n('a'),b=n('b'),t=n('t'),p=linearDensity(a,b,t);
    const width=1.3*Math.max(1,p.x,p.y);
    draw(plot('正向流搬運初始單位面積',[-width,width],[-width,width],[],{extras:(X,Y)=>{
      let art='';
      for(const k of seq(-1,1,8)){
        art+=line(X(-p.x),Y(k*p.y),X(p.x),Y(k*p.y),stroke(gray));
        art+=line(X(k*p.x),Y(-p.y),X(k*p.x),Y(p.y),stroke(gray));
      }
      art+=path([[0,0],[p.x,0],[p.x,p.y],[0,p.y],[0,0]].map(([x,y])=>[X(x),Y(y)]),stroke(blue,2.7));
      art+=path([[0,0],[1,0],[1,1],[0,1],[0,0]].map(([x,y])=>[X(x),Y(y)]),dashed(warm));
      return art;
    }}));
    math('散度 ',m('\\operatorname{div}b',p.divergence),
      ' ｜ 正向倍率 ',m('K_t',p.area),' ｜ 反向倍率 ',m('J(0,X(t,a,0),t)',p.backward),
      ' ｜ 初始密度 ',m('g(a)',p.initialDensity),' ｜ 當前密度 ',m('u',p.density),
      ' ｜ 守恆乘積 ',m('uK_t',p.area*p.density));
  },
  9({n,draw,math}){
    const t=n('t'),k=n('k'),fixed=n('y'),preferred=-1,free=(1+k*t*preferred)/(1+k*t);
    const route=(start,s)=>start+(1-start)*s/t;
    draw(plot('橘線固定起點，綠線允許移動', [0,t],[-2.2,2.2],[
      [s=>route(fixed,s),warm,true],[s=>route(free,s),teal],
    ],{marks:[[0,free,teal],[0,fixed,warm],[t,1,ink]]}),
      plot('起點的總成本',[-2.5,2.5],[0,35],[[y=>(1-y)**2/(2*t)+k*(y-preferred)**2/2,blue]],
      {marks:[[free,(1-free)**2/(2*t)+k*(free-preferred)**2/2,teal]]}));
    math(m('y_*',free),' · ',m('P(0)',(1-free)/t),' · ',m('g^\\prime(y_*)',k*(free-preferred)));
  },
  10({n,draw,math}){
    const a=n('a'),c=n('c'),v=n('v'),w=n('w'),b=.4;
    const p=(v-b)/a,q=w/c;
    const ellipse=(name,a,c,b,mark,color)=>{
      const domain=Math.max(3.4,Math.abs(b)+Math.sqrt(3.1/a),Math.sqrt(3.1/c),1.13*Math.abs(mark[0]),1.13*Math.abs(mark[1]));
      return plot(name,[-domain,domain],[-domain,domain],[],{
        marks:[[...mark,color]],extras:(X,Y)=>[.3,.8,1.55].map(e=>
          path(seq(0,2*Math.PI,90).map(t=>[X(b+Math.sqrt(2*e/a)*Math.cos(t)),Y(Math.sqrt(2*e/c)*Math.sin(t))]),stroke(color,1.4))).join(''),
      });
    };
    draw(ellipse('H 的二次部分 · 等高線',a,c,0,[p,q],warm),
     ellipse('L 的等高線與中心 b',1/a,1/c,b,[v,w],teal));
    math(m('p_*^{(1)}',p),' · ',m('p_*^{(2)}',q),' · ',m('L(v)',((v-b)*p+w*q)/2));
  },
  11({n,draw,math}){
    const v=n('v'), support=Math.abs(v)<=1;
    draw(plot('H(p) 與候選支撐線',[-2,2],[-4,4],[[Math.abs,teal],[p=>p*v,warm,true]],{marks:[[0,0,ink]]}),
      plot('L(v) 在有限值區間',[-2,2],[-.2,1],[],{extras:(X,Y)=>line(X(-1),Y(0),X(1),Y(0),stroke(blue,2.5)),
      marks:support?[[v,0,warm]]:[]}));
    math(m('v',v),support?'。直線處處在 V 形下方，L(v)=0。':'。直線穿過 V 形，L(v)=+∞。');
  },
  13({n,draw,math}){
    const x=n('x'),a=n('a'),t=n('t'),r=t*Math.abs(a),y=x-t*a,d=Math.max(1,r*1.2);
    const domain=[x-d,x+d],cost=z=>(x-z)**2/(2*t)+a*z;
    const hi=Math.max(cost(domain[0]),cost(domain[1])),lo=cost(y)-.15;
    draw(plot('閉區間與最佳出發點',domain,[lo,Math.max(hi,lo+.3)],[[cost,teal]],{
     marks:[[y,cost(y),warm]],extras:(X,Y,top,bottom)=>
       line(X(x-r),top,X(x-r),bottom,dashed(blue))+line(X(x+r),top,X(x+r),bottom,dashed(blue)),
    }));
    math(m('Rt',r),' · ',m('y_*',y),' · ',m('|x-y_*|',Math.abs(x-y)),'。',r===0?'閉球退化為一點。':'最佳點就在閉球邊界。');
  },
  14({n,pick,draw,math}){
    const x=n('x'),y=n('y'),t=n('t'),p=distanceProbe(pick('set'),x,y);
    const X=lin(-2.8,2.8,44,414),Y=lin(-2.3,2.3,227,41);
    let art=title(44,'集合、最近點與距離等高線')+
      line(X(-2.8),Y(0),X(2.8),Y(0),'class="axis"')+line(X(0),Y(-2.3),X(0),Y(2.3),'class="axis"');
    for(const [a,b,r] of p.components){
      if(r===0)art+=point(X(a),Y(b),teal);
      for(const level of [r,r+.3,r+.65]){
        if(level===0)continue;
        const boundary=seq(0,2*Math.PI,100).map(s=>[a+level*Math.cos(s),b+level*Math.sin(s)]);
        const exposed=q=>p.components.every(o=>Math.hypot(q[0]-o[0],q[1]-o[1])>=o[2]+level-r-1e-9);
        art+=boundary.slice(1).map((q,i)=>exposed(q)&&exposed(boundary[i])?
          line(X(boundary[i][0]),Y(boundary[i][1]),X(q[0]),Y(q[1]),level===r?stroke(teal,2):dashed(gray)):'').join('');
      }
    }
    for(const q of p.nearest)art+=line(X(x),Y(y),X(q.x),Y(q.y),stroke(warm,2))+point(X(q.x),Y(q.y),teal);
    draw(svg(440,252,'距離場等高線與最近點',art+point(X(x),Y(y))));
    math(m('d(x,E)',p.distance),' · ',m('t',t),' · ',m('u(x,t)',p.distance**2/(4*t)));
  },
  16({n,draw,math}){
    const x=n('x'),d=n('d'),t=n('t'),p=cosineMinimum(x,t,d),domain=[-Math.PI,Math.PI];
    draw(plot('初值差 g₂ − g₁',domain,[-.82,.82],[[x=>d*Math.cos(x),gray,true]],{marks:[[x,d*Math.cos(x),warm]]}),
      plot('演化差 u₂ − u₁',domain,[-.82,.82],[[x=>cosineMinimum(x,t,d).value,teal]],{marks:[[x,p.value,warm]]}));
    math(m('y_1',x),' · ',m('y_2',p.y),' · ',m('\\|g_2-g_1\\|_\\infty',d),' · ',m('\\|u_2-u_1\\|_\\infty',d));
  },
  17({n,draw,math}){
    const t=n('t'),s=unboundedShock(t),domain=[-7.5,7.5],maxTime=5;
    // The right endpoint has the lowest state in this spatial window, decreasing with time.
    const lower=Math.floor(unboundedState(domain[1],maxTime))-.5;
    const pieces=[[[domain[0],0],[s,0]],
      [[s,-t],...seq(s,domain[1],110).slice(1).map(x=>[x,unboundedState(x,t)])]];
    draw(plot('向下跳躍的精確剖面',domain,[lower,1],[],{
      extras:(X,Y)=>drawSegments(pieces,X,Y),marks:[[s,0,warm],[s,-t,blue]],
    }),
      plot('震波 x = −t²/4 的時空投影',[-6.5,0],[0,maxTime],[],{
        extras:(X,Y)=>path(seq(0,maxTime,120).map(time=>[X(unboundedShock(time)),Y(time)]),stroke(blue,2.5)),
        marks:[[s,t,warm]],
      }));
    math(m('x_s',s),' · ',m('u_-',0),' · ',m('u_+',-t),' · ',m('s^\\prime',-t/2));
  },
  20({n,pick,draw,math,timeInput}){
    const t=timeInput?.time??n('t'),model=waveState(t),chosen=pick('focus');
    const eventIndex=timeInput?.exactEvent??(t===collision?-1:interactionTimes.indexOf(t));
    const roundedEvent=timeInput?.roundedEvent??(t===collision?2:-1);
    const approximate=roundedEvent>=0;
    const minima=waveShockMinima(t,chosen,{exactMerger:eventIndex===2,roundedEvent:approximate});
    const front=minima?.front;
    const end=Math.max(15,t*1.08),xDomain=[-3,Math.max(8,1+end/2+2)];
    const history=plot('時空圖 · 三次交互作用',xDomain,[0,end],[],{extras:(X,Y)=>{
      const trace=(lo,hi,state,color)=>path(seq(lo,hi,100).map(t=>[X(state(t)),Y(t)]),stroke(color,2.3));
      const left=t=>t<=2?-1+t/2:t-Math.sqrt(2*t);
      const right=t=>t<=1?1+t:2*Math.sqrt(t);
      const ray=(speed,start,end)=>line(X(speed*start),Y(start),X(speed*end),Y(end),dashed(gray));
      const fan=seq(0,2,10).map(speed=>{
        const meetRight=speed>0?4/(speed*speed):Infinity;
        const meetLeft=speed<1?2/(1-speed)**2:Infinity;
        return ray(speed,0,Math.min(meetLeft,meetRight,collision));
      }).join('');
      return fan+trace(0,collision,left,chosen==='left'?warm:blue)+
        trace(0,collision,right,chosen==='right'?warm:blue)+trace(collision,end,t=>1+t/2,chosen==='joined'?warm:blue)+
        interactionTimes.map((e,i)=>point(X([2,0,1+collision/2][i]),Y(e),ink)).join('')+
        line(X(xDomain[0]),Y(t),X(xDomain[1]),Y(t),dashed(teal))+
        (front?point(X(front.x),Y(t)):'');
    }});
    const area=[Math.min(-2,model.edges[0]-1),model.edges.at(-1)+2.0];
    const slices=segments(area,model);
    draw(history,plot('當前時間的分段剖面',area,[0,2.25],[],{
      extras:(X,Y)=>drawSegments(slices,X,Y),
      marks:front?[[front.x,front.l,warm],[front.x,front.r,blue]]:[],
    }));
    const phase=approximate?(roundedEvent===2?'合併':'入扇')+'時刻的浮點近似':
      eventIndex<0?waveLabels[model.stage-1]:'事件當刻 · '+waveEventLabels[eventIndex];
    const starts=(rows,digits=12)=>[rows.map(({y})=>texNumber(y,digits)).join(',\\;')];
    math(phase+' · ',approximate?['t\\approx '+texNumber(t,12)]:m('t',t),' ｜ ',waveFormula[model.stage-1],
      ...(front?[' ｜ ',m('u_-',front.l),' · ',m('u_+',front.r),' · ',m('\\dot s',(front.l+front.r)/2)]:
        ['。所選震波在此剖面不存在。']),
      ...(minima?.minimizers?[
        minima.minimizers.length===3?' ｜ 解析：三個同價出發點 ':' ｜ 解析同價出發點（2 個） ',
        starts(minima.minimizers,minima.minimizers.length===3?7:12),
      ]:[]),
      ...(minima?.nearOnly.length?[
        minima.minimizers?' ｜ 另有近同價候選（浮點容差內，不是最小點） ':' ｜ 浮點容差內的候選（不判定同價） ',
        starts(minima.nearOnly),
      ]:[]),
      ...(approximate?['。'+(front?'':'不判定同價。')+'輸入與事件落在同一浮點刻度，請按「'+waveEventButtons[roundedEvent]+'」核對精確事件。']:[]));
  },
};

for(const panel of document.querySelectorAll('[data-lab]')){
  const knobs=new Map([...panel.querySelectorAll('[data-knob]')].map(input=>[input.dataset.knob,input]));
  const figure=panel.querySelector('[data-drawing]'), readout=panel.querySelector('[data-formula]');
  const wrapper=panel.closest('details');
  const play=panel.querySelector('[data-play]'), inputTime=knobs.get('t'), exactField=panel.querySelector('[data-exact-time]');
  let animation=0, last=0, elapsed=0, timeInput;
  const update=()=>{
    for(const [key,input] of knobs)if(input.type==='range')panel.querySelector('[data-'+key+']').value=show(key==='t'&&timeInput?timeInput.time:input.valueAsNumber,5);
    labs[panel.dataset.lab]({
      n:k=>knobs.get(k).valueAsNumber,pick:k=>knobs.get(k).value,timeInput,
      draw:(...pieces)=>{figure.innerHTML=pieces.join('');},
      math:(...s)=>renderSegments(readout,...s),
    });
  };
  const stop=()=>{
    cancelAnimationFrame(animation);
    animation=0;
    play?.setAttribute('aria-pressed','false');
    if(play)play.textContent='播放時間演化';
  };
  const tick=now=>{
    elapsed+=(now-last)/1000*1.4;
    last=now;
    inputTime.value=String(Math.min(Number(inputTime.max),elapsed));
    update();
    if(elapsed>=Number(inputTime.max)){stop();return;}
    animation=requestAnimationFrame(tick);
  };
  for(const input of knobs.values())input.addEventListener('input',()=>{
    if(input===inputTime){timeInput=undefined;stop();}
    update();
  });
  play?.addEventListener('click',()=>{
    if(animation){stop();return;}
    timeInput=undefined;
    elapsed=inputTime.valueAsNumber;
    if(elapsed>=Number(inputTime.max))elapsed=Number(inputTime.min);
    play.setAttribute('aria-pressed','true');
    play.textContent='暫停';
    last=performance.now();
    animation=requestAnimationFrame(tick);
  });
  for(const button of panel.querySelectorAll('[data-jump]')){
    button.addEventListener('click',()=>{
      stop();
      const t=Number(button.dataset.jump),event=interactionTimes.indexOf(t);
      timeInput={time:t,exactEvent:event,roundedEvent:-1};
      inputTime.value=String(t);
      exactField.value=String(t);
      knobs.get('focus').value=event===2?'joined':event===0?'right':'left';
      update();
    });
  }
  exactField?.addEventListener('input',()=>{
    const selection=waveTimeFromDecimal(exactField.value);
    if(!selection){exactField.setCustomValidity('可視化時間請輸入 10⁻⁸ 到 10⁹');return;}
    exactField.setCustomValidity('');
    stop();
    timeInput=selection;
    inputTime.value=String(selection.time);
    update();
  });
  wrapper.addEventListener('toggle',()=>{
    if(wrapper.open&&!figure.firstChild)update();
    if(!wrapper.open)stop();
  });
}
