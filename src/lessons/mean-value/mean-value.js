import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {roomValue, roomAverages, meanBalance, poissonCandidate, bump, smoothAbsolute, radialSmoothing} from './model.js';

const teal = '#006958', warm = '#a24c19', blue = '#285f9b', gray = '#7e9689', ink = '#172b28';
const tau = 2 * Math.PI;
const lin = (lo, hi, a, b) => x => a + (b - a) * (x - lo) / (hi - lo);
const seq = (lo, hi, n) => Array.from({length: n + 1}, (_, i) => lo + (hi - lo) * i / n);
const show = (value, digits = 2) => String(Number(value.toFixed(digits))).replace('-', '−');
const tnum = value => texNumber(value, 3);
const stroke = (color, width = 1) => `stroke="${color}" stroke-width="${width}"`;
const line = (x, y, a, b, attrs = '') => `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" ${attrs}/>`;
const dot = (x, y, r, attrs = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
const text = (x, y, str, attrs = '') => `<text class="mv-label" x="${x}" y="${y}" ${attrs}>${str}</text>`;
const title = (x, str) => `<text class="mv-key" x="${x}" y="24">${str}</text>`;
const path = (points, attrs = '') => `<path class="plot-line" d="${points.map(([x,y], i) => (i ? 'L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2)).join(' ')}" ${attrs}/>`;
const svg = (w, h, name, art) => `<svg class="${w > 400 ? 'mv-single' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${name}">${art}</svg>`;
const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
const dashed = (color = gray) => stroke(color, 1.4) + ' stroke-dasharray="5 4"';

function arrow(start, end, color) {
  const [x, y] = end;
  const a = Math.atan2(y - start[1], x - start[0]);
  const back = [-.5, .5].map(d => [x - 6 * Math.cos(a + d), y - 6 * Math.sin(a + d)]);
  return line(...start, ...end, stroke(color, 1.8)) + path([back[0], end, back[1]], stroke(color, 1.8));
}

function plate(id) {
  const root = document.getElementById(id + '-lab');
  const el = key => root.querySelector('[data-' + key + ']');
  const control = key => document.getElementById(id + '-' + key);
  return {
    el, control, number: key => control(key).valueAsNumber,
    draw(...diagrams) { el('drawing').innerHTML = diagrams.join(''); },
    values(values) {
      for (const [key, value] of Object.entries(values)) el(key).textContent = value;
    },
    math(...segments) { renderSegments(el('formula'), ...segments); },
    watch(draw) {
      for (const input of root.querySelectorAll('input, select')) input.addEventListener('input', draw);
      draw();
    },
  };
}

// The graphs in paired plates share a compact geometry and stack on a phone.
function graph({xDomain, yDomain, xticks, yticks, width = 360, height = 235, heading, curves, marks = [], extras}) {
  const left = 48, right = width - 21, top = 45, bottom = height - 30;
  const x = lin(...xDomain, left, right), y = lin(...yDomain, bottom, top);
  let art = title(left, heading) + line(left, top, left, bottom, 'class="axis"') +
    line(left, bottom, right, bottom, 'class="axis"');
  for (const v of yticks) art += line(left, y(v), right, y(v), 'class="grid"') + text(left - 6, y(v) + 4, show(v), 'text-anchor="end"');
  for (const [v, label] of xticks) art += line(x(v), bottom, x(v), bottom + 5, 'class="axis"') +
    text(x(v), bottom + 21, label, 'text-anchor="middle"');
  if (extras) art += extras(x, y, top, bottom);
  for (const [fn, color, ghost] of curves) {
    art += path(seq(...xDomain, 150).map(t => [x(t), y(fn(t))]), ghost ? dashed(color) : stroke(color, 2.6));
  }
  for (const [a, b, color] of marks) art += dot(x(a), y(b), 4.4, `fill="${color}" stroke="#faf9f3" stroke-width="1.4"`);
  return svg(width, height, heading, art);
}

const heat = document.createElement('canvas');
heat.width = heat.height = 136;
const heatContext = heat.getContext('2d');
const pixels = heatContext.createImageData(heat.width, heat.height);
function thermalRaster(value) {
  const cold = [63, 113, 170], middle = [249, 236, 184], hot = [174, 68, 38];
  for (let j = 0; j < heat.height; j++) {
    for (let i = 0; i < heat.width; i++) {
      const x = 2 * (i + .5) / heat.width - 1, y = 1 - 2 * (j + .5) / heat.height;
      const p = (j * heat.width + i) * 4, t = Math.min(1, Math.max(0, value(x, y) / 50));
      const color = t < .5 ? cold : hot, weight = Math.abs(2 * t - 1);
      for (let k = 0; k < 3; k++) pixels.data[p + k] = middle[k] + (color[k] - middle[k]) * weight;
      pixels.data[p + 3] = 255;
    }
  }
  heatContext.putImageData(pixels, 0, 0);
  return heat.toDataURL();
}

function room() {
  const p = plate('room');
  const reveal = p.el('reveal'), answer = document.getElementById('room-answer');
  function draw() {
    const c = p.number('c'), a = p.number('a'), b = p.number('b'), r = p.number('radius'), count = p.number('count');
    const harmonic = p.control('mode').value === 'harmonic';
    p.control('b').disabled = !harmonic;
    p.control('b').parentElement.classList.toggle('mv-inactive', !harmonic);
    const value = (x, y) => roomValue(c, a, b, x, y, harmonic);
    const boundary = angle => value(r * Math.cos(angle), r * Math.sin(angle));
    const angles = seq(0, tau, count).slice(0, -1);
    const averages = roomAverages(c, a, r, harmonic);
    const sample = angles.reduce((sum, theta) => sum + boundary(theta), 0) / count;
    const raster = answer.hidden ? '' : `<image href="${thermalRaster(value)}" x="88" y="32" width="184" height="184" clip-path="url(#mv-disc)"/>`;
    const revealCenter = answer.hidden ? '' : dot(180, 124, 4, `fill="${teal}"`);
    const roomDiagram = svg(360, 235, answer.hidden ? '封閉圓房間和圓周溫度計' : '圓盤熱圖、中心、取樣圓周與溫度計', `
      <defs><clipPath id="mv-disc"><circle cx="180" cy="124" r="92"/></clipPath></defs>
      ${title(18, answer.hidden ? '先從牆上讀數' : '室內溫度分布')}
      ${dot(180, 124, 92, 'fill="#e2eee5" stroke="#7e9689" stroke-width="2"')}
      ${raster}
      ${dot(180, 124, 92 * r, 'fill="none" ' + dashed(teal))}
      ${angles.map(theta => dot(...polar(180, 124, 92 * r, theta), 5.3, `fill="${warm}" stroke="#fff8e5" stroke-width="1.5"`)).join('')}
      ${revealCenter}
    `);
    const yMin = Math.min(0, c - Math.abs(a) - Math.abs(b));
    const profile = graph({xDomain: [0, tau], yDomain: [yMin - 2, 59], xticks: [[0,'0'],[Math.PI,'π'],[tau,'2π']],
      yticks: [0,20,40], heading: '圓周溫度與角度', curves: [[boundary, teal]],
      marks: angles.map(theta => [theta, boundary(theta), warm])});
    p.draw(roomDiagram, profile);
    p.values({c, a, b, r: show(r), count, center: show(averages.center) + ' °C',
      circle: show(averages.circle) + ' °C', disk: show(averages.disk) + ' °C'});
    renderSegments(p.el('sampled'), '圖上 ', [String(count)], ' 支溫度計的有限平均為 ',
      ['\\overline{T}_N=' + tnum(sample)], ' °C。上方三欄採用解析公式。');
    if (harmonic) {
      p.math(['u(r,\\theta)=c+ar\\cos\\theta+br^2\\cos(2\\theta)'],
        answer.hidden ? '。' : '。此模型的兩種精確平均都等於中心值。');
    } else {
      p.math(['u(x,y)=c+a(x^2+y^2)'], '。圓周平均是 ', ['c+aR^2'], '，圓盤平均是 ', ['c+aR^2/2'], '。');
    }
  }
  reveal.addEventListener('click', () => {
    answer.hidden = !answer.hidden;
    reveal.setAttribute('aria-expanded', String(!answer.hidden));
    reveal.textContent = answer.hidden ? '揭曉中心與平均' : '先藏起答案';
    draw();
  });
  p.watch(draw);
}

function balance() {
  const p = plate('balance');
  p.watch(() => {
    const r = p.number('radius'), q = p.number('q'), model = meanBalance(q, r);
    const cx = 180, cy = 130, R = 72 * r;
    const arrows = seq(0, tau, 12).slice(0,-1).map(a => {
      const speed = model.normal(a), color = speed > 1e-10 ? warm : speed < -1e-10 ? blue : gray;
      return arrow(polar(cx, cy, R, a), polar(cx, cy, R + 9 + Math.abs(speed) * .8, a), color);
    }).join('');
    p.draw(svg(360,235,'圓周上的外法向量。顏色表示法向導數正負，箭頭均朝外。', title(18,'外法向取樣') +
      dot(cx,cy,R,`fill="${q > 0 ? '#f2d8bc' : q < 0 ? '#d9e5f4' : '#dcebe0'}" ${stroke(teal,2)}`) +
      arrows + dot(cx,cy,3,`fill="${ink}"`)),
      graph({xDomain:[0,1],yDomain:[13,27],xticks:[[0,'0'],[.5,'0.5'],[1,'1']],
        yticks:[14,20,26],heading:'球面平均 M 隨半徑的變化',
        curves:[[s=>meanBalance(q,s).mean,teal]],marks:[[r,model.mean,warm]]}));
    p.values({r:show(r),q:show(q),mean:show(model.derivative,3),integral:show(model.integral,3),rate:show(model.derivative,3)});
    p.math(['u=20+3x+4(x^2-y^2)+q(x^2+y^2)'], '。此刻 ',
      ['M(r)=' + tnum(model.mean)], '，', ['\\Delta u=' + tnum(4*q)],
      q === 0 ? '。平均值保持 20。' : q > 0 ? '。每個正半徑的斜率都為正。' : '。每個正半徑的斜率都為負。');
  });
}

function shape() {
  const p = plate('shape'), peak = p.el('peak'), saddle = p.el('saddle');
  function draw() {
    const a = p.number('a'), b = p.number('b');
    const project = (x,y) => [290 + 107*(x-y), 139 + 21*(x+y) - 11*(a*x*x+b*y*y)];
    const samples = seq(-1,1,32);
    const trace = (fn,color,w) => path(samples.map(fn),stroke(color,w));
    const mesh = seq(-1,1,10).map(v => trace(s=>project(s,v),gray,1)+trace(s=>project(v,s),gray,1)).join('');
    const x = project(1,0), y = project(0,1);
    p.draw(svg(580,277,'綠線為 x 向剖面，橘線為 y 向剖面',mesh +
      trace(s=>project(s,0),teal,3.5)+trace(s=>project(0,s),warm,3.5) +
      dot(290,139,4,`fill="${ink}"`)+text(x[0]+13,x[1]+4,'x 向')+text(y[0]-13,y[1]+4,'y 向','text-anchor="end"')));
    peak.setAttribute('aria-pressed', String(a===-2 && b===-2));
    saddle.setAttribute('aria-pressed', String(a===2 && b===-2));
    p.values({a:show(a),b:show(b)});
    p.math(['u(x,y)=\\tfrac{A}{2}x^2+\\tfrac{B}{2}y^2'], '，',
      ['\\Delta u=A+B=' + tnum(a+b)], '。');
  }
  function preset(a,b) { p.control('a').value = a; p.control('b').value = b; draw(); }
  peak.addEventListener('click',()=>preset(-2,-2));
  saddle.addEventListener('click',()=>preset(2,-2));
  p.watch(draw);
}

function spread() {
  const p = plate('spread');
  const body = 'M 216 89 C 195 47 171 36 135 36 C 84 36 52 79 52 128 C 52 177 84 215 135 215 C 170 215 201 199 216 165 L 364 165 C 379 199 410 215 445 215 C 496 215 528 177 528 128 C 528 79 496 36 445 36 C 409 36 385 47 364 89 Z';
  const active = '#b6d7c2', idle = '#e4eee6';
  const steps = ['起點','小球','開與閉','連通分支'];
  p.watch(() => {
    const step = p.number('step'), joined = p.control('domain').value === 'connected';
    const centers = joined ? [135,177,219,261,303,345,387,429,445] : [103,135,167];
    const domains = joined
      ? `<path d="${body}" fill="${step === 3 ? active : idle}" ${stroke(gray,2)}/>`
      : dot(135,126,90,`fill="${step === 3 ? active : idle}" ${stroke(gray,2)}`) +
        dot(445,126,90,`fill="#dce7f3" ${stroke(gray,2)}`);
    const proof = step === 1 ? dot(135,126,42,`fill="${active}" ${dashed(teal)}`) :
      step === 2 ? centers.map(x=>dot(x,126,32,`fill="${active}" fill-opacity=".46" ${dashed(teal)}`)).join('') : '';
    p.draw(svg(580,243,'最高值集合的邏輯示意。分開的區域不接收左邊的推論。', title(18,'依序成立的推論') +
      domains + proof + dot(135,126,5,`fill="${teal}"`) +
      text(135,157,'達到全域最大值','text-anchor="middle"') +
      (!joined ? text(445,132,'可以維持另一常數','text-anchor="middle"') : '')));
    const explanations = [
      '先假設綠點已達全域最大值。這裡標的是推理步驟。',
      '球內不能有更低的值，否則球平均就會低於最高值。整顆小球都取到最高值。',
      '最高值集合內每一點都有這樣的小球，所以它相對開。由連續性，最高值點的極限仍取最高值，所以它也相對閉。',
      joined ? '在連通域中，非空的相對開閉集合就是整個區域，於是處處取得同一個值。' :
        '相對開閉集合至少含綠點所在的整個分支。另一間房可以是較小的常數。'];
    p.values({step:steps[step],summary:explanations[step] + ' 圖中沒有時間或熱擴散。'});
  });
}

function unique() {
  const p = plate('unique');
  p.watch(() => {
    const a = p.number('a'), at = x=>poissonCandidate(a,x,0), residual = at(0).residual;
    p.draw(graph({width:570,height:220,heading:'沿直徑 y = 0 · 綠色為解，橘色為候選',
      xDomain:[-1,1],yDomain:[15,30],xticks:[[-1,'−1'],[0,'0'],[1,'1']],yticks:[15,20,25,30],
      curves:[[x=>at(x).u,teal],[x=>at(x).v,warm,true]],marks:[[-1,at(-1).u,warm],[1,at(1).u,warm]]}),
      graph({width:570,height:165,heading:'差函數沿同一直徑',
        xDomain:[-1,1],yDomain:[-4.5,4.5],xticks:[[-1,'−1'],[0,'0'],[1,'1']],yticks:[-4,0,4],
        curves:[[x=>at(x).difference,blue]],marks:[[-1,0,teal],[1,0,teal]]}));
    p.values({a:show(a)});
    p.math(['w=u-v=-a(1-x^2-y^2)'], '，', ['-\\Delta v-f=' + tnum(residual)],
      residual ? '。候選在牆上吻合，在內部有非零殘差。' : '。候選同時符合兩個條件，差函數恆為零。');
  });
}

const realTicks = [[-1,'−1'],[0,'0'],[1,'1']];
function mollify() {
  const p = plate('mollify');
  p.watch(() => {
    const e = p.number('eps');
    const support = (x,y,top,bottom) => `<rect x="${x(-e)}" y="${top}" width="${x(e)-x(-e)}" height="${bottom-top}" fill="#dfebdf"/>` +
      line(x(-e),top,x(-e),bottom,dashed(gray)) + line(x(e),top,x(e),bottom,dashed(gray));
    p.draw(
      graph({xDomain:[-1.25,1.25],yDomain:[0,1.3],xticks:realTicks,yticks:[0,.5,1],
        heading:'虛線是原值，實線是平滑後',curves:[[Math.abs,gray,true],[x=>smoothAbsolute(x,e),teal]],
        marks:[[0,smoothAbsolute(0,e),teal]],extras:support}),
      graph({xDomain:[-1.25,1.25],yDomain:[0,1.07],xticks:realTicks,yticks:[0,.5,1],
        heading:'核的相對權重與支撐',curves:[[x=>bump(x/e)/bump(0),warm]],extras:support}));
    p.values({eps:show(e)});
    p.math(['\\operatorname{supp}\\eta_\\varepsilon=[-' + e + ',' + e + ']'],
      '。中心原來是 ', ['u(0)=0'], '，平滑後 ', ['u_\\varepsilon(0)\\approx' + tnum(smoothAbsolute(0,e))], '。');
  });
}

function fixed() {
  const p = plate('fixed');
  p.watch(() => {
    const e = p.number('eps'), R = 85 * e, cx = 198, cy = 119;
    const rings = [.22,.44,.65,.83,1].map(f => dot(cx,cy,R*f,`fill="none" ${stroke(teal,1.1)} opacity="${.22 + .75*bump(f)/bump(0)}"`)).join('');
    const result = radialSmoothing(e);
    p.draw(svg(360,235,'單位圓盤內固定探針與同心取樣圓。各圈核權重取決於半徑。',title(18,'同心球面的權重') +
      dot(177,119,85,'fill="#f8faf1" stroke="#7e9689" stroke-width="2"') +
      dot(cx,cy,R,'fill="#e4eee4"') + rings + dot(cx,cy,R,'fill="none" ' + dashed(teal)) +
      dot(cx,cy,4,`fill="${ink}"`) + text(177,224,'核整個留在單位圓盤內','text-anchor="middle"')),
      graph({xDomain:[0,.7],yDomain:[-.15,2.15],xticks:[[0,'0'],[.35,'0.35'],[.7,'0.7']],yticks:[0,1,2],
        heading:'各圈平均減去探針原值',curves:[[()=>0,teal],[r=>4*r*r,warm]],marks:[[e,0,teal],[e,4*e*e,warm]],
        extras:(x,y,top,bottom)=>line(x(e),top,x(e),bottom,dashed(gray))}));
    p.values({eps:show(e),harmonic:show(result.harmonic),ordinary:show(result.quadratic,3)});
    p.math('探針固定在 ', ['(1/4,0)'], '。綠線用 ', ['20+3x+4(x^2-y^2)'],
      '，橘線用 ', ['20+3x+4(x^2+y^2)'], '。對照場在半徑 ', ['r'], ' 的圓周上，平均比探針原值多 ', ['4r^2'], '。');
  });
}

renderDocumentMath();
room();
balance();
shape();
spread();
unique();
mollify();
fixed();
