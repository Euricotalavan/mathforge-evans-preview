
import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, seq, show, stroke, line, dot, text, title, path, svg, dashed, arrow, plate, graph} from '../figures.js';
import {oscillator, momentumSection} from '../path-action/model.js';

renderDocumentMath();
const value = (name, x) => [name + '=' + texNumber(x, 4)];
const ticks = values => values.map(x => [x,show(x)]);
const dotAt = (x,y,color,r=5) => dot(x,y,r,'fill="'+color+'" stroke="var(--chart)" stroke-width="1.2"');

{
  const f = plate('momentum', renderSegments);
  f.el('zero').addEventListener('click', () => {
    f.control('v').value = '0';
    f.control('v').dispatchEvent(new Event('input'));
  });
  f.watch(() => {
    const kind = f.control('kind').value, m = f.number('m'), v = f.number('v');
    f.control('m').disabled = kind !== 'quadratic';
    const {L,slope,roots,interval} = momentumSection(kind,m,v);
    const p = slope(v), y = L(v);
    const tangent = x => y + p * (x - v);
    const domain = [-1.6,1.6], velocity = ticks([-1.5,0,1.5]);
    const lower = Math.min(-.4,...domain.map(tangent)) - .12;
    const upper = Math.max(1,...domain.map(tangent),...seq(...domain,48).map(L)) + .18;
    const bound = Math.max(1,Math.abs(slope(1.6))) * 1.12;
    f.draw(graph({heading:'速度截面 L(v) · 選定切線',xDomain:domain,yDomain:[lower,upper],
      xticks:velocity,yticks:[0,1,2,3].filter(x=>x<upper),curves:[[L,teal],[tangent,warm,true]],marks:[[v,y,warm]]}),
    graph({heading:'速度 v · 對應動量 p',xDomain:domain,yDomain:[-bound,bound],
      xticks:velocity,yticks:[-bound/1.12,0,bound/1.12],curves:[[slope,blue]],
      marks:roots.map(x=>[x,p,Math.abs(v-x)<1e-8?warm:teal]),
      extras:(X,Y)=>line(X(-1.6),Y(p),X(1.6),Y(p),dashed(warm))+
        (interval?line(X(interval[0]),Y(0),X(interval[1]),Y(0),stroke(warm,7)):'')}));
    f.values({m:show(m),v:show(v,3)});
    const inverses = interval ? '動量為零時，整個平台都是反解。' : '同一動量對到的速度為 '+roots.map(x=>show(x,5)).join('、')+'。';
    f.math(value('v',v),' · ',value('p',p),'。',inverses);
  });
}

for (const id of ['osc','phase']) {
  const f = plate(id, renderSegments);
  const phase = id === 'phase';
  const time = f.control('t');
  const play = f.el('play');
  const horizon = Number(time.max);
  let frame = null, start = 0, origin = 0;
  let settings, samples;

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    play.textContent = '播放';
    play.setAttribute('aria-pressed','false');
  }

  function draw() {
    const {m,k,x0,v0,xBound,pBound,vBound} = settings;
    const t = f.number('t');
    const stateAt = s => oscillator(m,k,x0,v0,s);
    const point = stateAt(t);
    const largeSpring = 316;
    const X = x => 190 + 112 * x / xBound;
    const ball = X(point.x);
    const forceLength = point.force / (k * xBound) * 57;
    const forceY = 79;
    const spring = [[40,116],...Array.from({length:13},(_,i)=>[46 + i*(ball-65)/12,i%2?106:126]),[ball-12,116]];
    const springPlot = title(28,'沿水平滑軌振動') + line(41,141,largeSpring,141,'class="axis"') +
      line(37,82,37,146,stroke(gray,4)) + line(X(0),89,X(0),160,dashed(gray)) +
      path(spring,stroke(teal,2.4)) + dotAt(ball,116,warm,13) +
      (Math.abs(forceLength) > 3 ? arrow([ball,forceY],[ball+forceLength,forceY],blue) : '') +
      text(X(0),177,'平衡位置','text-anchor="middle"');
    const tAxis = ticks([0,3,6,9,12]);
    const timeline = (heading, key, bound, color) => graph({heading,xDomain:[0,horizon],yDomain:[-bound,bound],
      xticks:tAxis,yticks:[-bound/1.22,0,bound/1.22],samples,
      curves:[[s=>stateAt(s)[key],color]],marks:[[t,point[key],warm]],
      extras:(x,y,top,bottom)=>line(x(t),top,x(t),bottom,dashed(warm))});
    const diagrams = [svg(360,215,'彈簧、粒子與恢復力',springPlot),
      timeline('時間 s · 位置 x','x',xBound,teal),
      timeline(phase?'時間 s · 動量 p':'時間 s · 速度 v',phase?'p':'v',phase?pBound:vBound,blue)];

    if (phase) {
      const energy = oscillator(m,k,x0,v0,0).hamiltonian;
      const rx = Math.sqrt(2 * energy / k);
      const rp = Math.sqrt(2 * energy * m);
      diagrams.push(graph({heading:'相空間 · 等能量軌道',xDomain:[-xBound,xBound],yDomain:[-pBound,pBound],
        xticks:ticks([-xBound/1.22,0,xBound/1.22]),yticks:[-pBound/1.22,0,pBound/1.22],curves:[],
        marks:[[point.x,point.p,warm]],extras:(x,y)=>{
          const guide = Math.min(xBound * Math.sqrt(k),pBound / Math.sqrt(m));
          const scales = [.45,.72,1].map(scale=>[guide*scale/Math.sqrt(k),guide*scale*Math.sqrt(m)]);
          const ellipse = (a,b) => seq(0,2*Math.PI,100).map(theta=>[x(a*Math.cos(theta)),y(b*Math.sin(theta))]);
          return scales.map(([a,b])=>path(ellipse(a,b),dashed(gray))).join('') +
            path(ellipse(rx,rp),stroke(teal,2.6));
        }}));
    }
    if(!phase)f.draw(...diagrams);
    else if(f.control('view').value==='timeline')f.draw(diagrams[1],diagrams[2],diagrams.at(-1));
    else f.draw(diagrams.at(-1));
    f.values({m:show(m),k:show(k),x:show(x0),initial:show(f.number('initial')),t:show(t)});
    f.math(value('x',point.x),' · ',value('v',point.v),' · ',value('p',point.p),' · ',value('F',point.force),
      ' ｜ ',value('K',point.kinetic),' · ',value('U',point.potential),' · ',value('L',point.lagrangian),' · ',value('H',point.hamiltonian),'。');
  }

  function updateSettings() {
    const m = f.number('m'), k = f.number('k'), x0 = f.number('x');
    const v0 = phase ? f.number('initial') / m : f.number('initial');
    const omega = Math.sqrt(k / m);
    const amp = Math.hypot(x0,v0/omega);
    const xBound = 1.22 * Math.max(.5,amp);
    const vBound = 1.22 * Math.max(.5,omega * amp);
    settings = {m,k,x0,v0,xBound,pBound:m*vBound,vBound};
    samples = seq(0,horizon,Math.max(140,Math.ceil(horizon * omega * 12)));
    draw();
  }

  function animate(now) {
    if (!start) start = now;
    const next = Math.min(horizon, origin + (now - start) / 1000);
    const before = time.value;
    time.value = String(next);
    if (before !== time.value) draw();
    if (next >= horizon) stop();
    else frame = requestAnimationFrame(animate);
  }

  play.addEventListener('click', () => {
    if (frame !== null) {
      stop();
      return;
    }
    if (f.number('t') === horizon) time.value = '0';
    start = 0;
    origin = f.number('t');
    play.textContent = '暫停';
    play.setAttribute('aria-pressed','true');
    frame = requestAnimationFrame(animate);
  });
  f.el('zero').addEventListener('click', () => {
    stop();
    time.value = '0';
    draw();
  });
  time.addEventListener('input', () => { stop(); draw(); });
  if(phase)f.control('view').addEventListener('input',draw);
  for (const key of ['m','k','x','initial']) f.control(key).addEventListener('input', () => { stop(); updateSettings(); });
  updateSettings();
}
