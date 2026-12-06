import {renderDocumentMath, renderMath, renderSegments, texNumber} from '../math.js';
import {rod, field} from './equilibrium.js';
import {fundamental, unitFlux, cutoff, boundaryTerms} from './model.js';

const teal = 'var(--boat)';
const ochre = 'var(--shore)';
const tealFill = 'var(--water)';
const ink = 'var(--ink)';
const pale = 'var(--chart)';
const cold = [35, 86, 151];
const neutral = [247, 244, 231];
const warm = [163, 65, 35];
const range = (low, high, count) => Array.from({length: count + 1}, (_, i) => low + (high - low) * i / count);
const scale = (low, high, start, end) => value => start + (end - start) * (value - low) / (high - low);
const num = (value, digits = 2) => String(Number(value.toFixed(digits))).replace('-', '−');
const round = (value, digits = 2) => value.toFixed(digits);
const blend = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = channels => 'rgb(' + channels.join(',') + ')';
const line = (x1, y1, x2, y2, attrs = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`;
const text = (x, y, label, attrs = '') => `<text class="label" x="${x}" y="${y}" ${attrs}>${label}</text>`;
const circle = (x, y, r, attrs = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
const path = points => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join('');
const curve = (points, attrs) => `<path d="${path(points)}" class="plot-line" ${attrs}/>`;
const svg = (h, label, art) => `<svg class="laplace-plate" viewBox="0 0 580 ${h}" role="img" aria-label="${label}">${art}</svg>`;
const stroke = (color, width = 1) => `stroke="${color}" stroke-width="${width}"`;
const dot = (x, y, color, size = 5) => circle(x, y, size, `fill="${color}" stroke="${pale}" stroke-width="1.6"`);
const fmt = value => Math.abs(value) >= .001 ? round(value, 3).replace('-', '−') : num(value, 6);
const get = name => document.getElementById(name);

function lab(id) {
  const root = get(id + '-lab');
  const find = key => root.querySelector('[data-' + key + ']');
  return {
    find,
    input: name => get(id + '-' + name),
    draw(h, label, art) { find('drawing').innerHTML = svg(h, label, art); },
    read(values) {
      for (const [key, value] of Object.entries(values)) find(key).textContent = value;
    },
    caption(...segments) { renderSegments(find('formula'), ...segments); },
  };
}

function watch(draw, ...controls) {
  controls.forEach(control => control.addEventListener('input', draw));
  draw();
}

function rowAxis(x, y, values, label) {
  return line(65, y, 540, y, 'class="axis"') +
    values.map(v => line(x(v), y, x(v), y + 5, 'class="axis"') +
      text(x(v), y + 23, num(v), 'text-anchor="middle"')).join('') +
    (label ? text(569, y + 23, label, 'text-anchor="end"') : '');
}

function gridAxis(y, values, label, bottom = 202, top = 48, digits = 2) {
  return line(65, bottom, 65, top, 'class="axis"') +
    values.map(v => line(65, y(v), 540, y(v), 'class="grid"') +
      text(59, y(v) + 5, num(v, digits), 'text-anchor="end"')).join('') +
    text(65, top - 15, label);
}

function arrow(x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const points = [angle - .5, angle + .5].map(a => [x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a)]);
  return line(x1, y1, x2, y2, stroke(color, 2)) + curve([points[0], [x2, y2], points[1]], stroke(color, 2));
}

function rodLab() {
  const view = lab('rod');
  const left = view.input('left'), right = view.input('right');
  const x = scale(0, 1, 65, 540), y = scale(0, 100, 219, 90);
  const palette = t => rgb(t < 50 ? blend(cold, neutral, t / 50) : blend(neutral, warm, (t - 50) / 50));
  watch(() => {
    const L = left.valueAsNumber, R = right.valueAsNumber;
    const mid = rod(L, R, .5).T;
    const stops = range(0, 1, 24).map(s => `<stop offset="${s}" stop-color="${palette(rod(L, R, s).T)}"/>`).join('');
    view.draw(252, '金屬棒的顏色和下方線段表示同一個溫度，虛線讀取中央。', `
      <defs><linearGradient id="rod-color">${stops}</linearGradient></defs>
      ${text(65, 26, '金屬棒')}
      <rect x="65" y="30" width="475" height="30" rx="7" fill="url(#rod-color)" stroke="var(--track)"/>
      ${gridAxis(y, [0, 25, 50, 75, 100], '溫度 °C', 219, 90)}
      ${rowAxis(x, 219, [0, .5, 1], 'x')}
      ${line(x(.5), 30, x(.5), 219, `stroke="${teal}" stroke-dasharray="4 4" opacity=".65"`)}
      ${line(x(0), y(L), x(1), y(R), stroke(teal, 3))}
      ${dot(x(0), y(L), ochre)}${dot(x(.5), y(mid), teal, 7)}${dot(x(1), y(R), ochre)}
    `);
    view.read({left: L, right: R, center: num(mid) + ' °C', difference: num(R - L) + ' °C'});
    view.caption(['u(x)=(1-x)\\,' + L + '+x\\,' + R], '，所以 ', ['u(\\tfrac12)=' + texNumber(mid)], '。');
  }, left, right);
}

function curvatureLab() {
  const view = lab('curvature');
  const a = view.input('a'), b = view.input('b');
  const bowl = view.find('bowl'), saddle = view.find('saddle');
  const samples = range(-1, 1, 28);
  function draw() {
    const A = a.valueAsNumber, B = b.valueAsNumber;
    const project = (x, y) => [290 + 111 * (x - y),
      158 + 38 * (x + y) - 19 * (A * x * x + B * y * y)];
    const mesh = range(-1, 1, 10).map(s => curve(samples.map(t => project(s, t)), stroke('var(--track)')) +
      curve(samples.map(t => project(t, s)), stroke('var(--track)'))).join('');
    const east = project(1, 0), west = project(0, 1);
    view.draw(325, '二次曲面的等角線框。綠線是 x 方向剖面，橘線是 y 方向剖面。', `
      ${mesh}
      ${curve(samples.map(t => project(t, 0)), stroke(teal, 3.4))}
      ${curve(samples.map(t => project(0, t)), stroke(ochre, 3.4))}
      ${dot(290, 158, ink, 5)}
      ${text(east[0] + 12, east[1] + 8, 'x 方向', 'fill="var(--boat)"')}
      ${text(west[0] - 12, west[1] + 8, 'y 方向', 'text-anchor="end" fill="var(--shore)"')}
    `);
    bowl.setAttribute('aria-pressed', A === 2 && B === 2);
    saddle.setAttribute('aria-pressed', A === 2 && B === -2);
    view.read({a: num(A), b: num(B)});
    const terms = [[A / 2, 'x'], [B / 2, 'y']].filter(([c]) => c !== 0);
    const polynomial = terms.map(([c, variable], index) =>
      (c < 0 ? '-' : index ? '+' : '') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + variable + '^2'
    ).join('') || '0';
    view.caption(['u(x,y)=' + polynomial], '。曲率相加得到 ',
      ['\\Delta u=' + A + '+(' + B + ')=' + texNumber(A + B)], '。');
  }
  function preset(y) {
    a.value = '2';
    b.value = String(y);
    draw();
  }
  bowl.addEventListener('click', () => preset(2));
  saddle.addEventListener('click', () => preset(-2));
  watch(draw, a, b);
}

function radialLab() {
  const view = lab('radial');
  const radius = view.input('radius');
  const dimensions = [...get('radial-lab').querySelectorAll('input[type=radio]')];
  const x = scale(.2, 3, 65, 540);
  const sigma = {2: '2\\pi', 3: '4\\pi', 4: '2\\pi^2', 5: '\\tfrac83\\pi^2'};
  watch(() => {
    const n = Number(dimensions.find(option => option.checked).value);
    const r = radius.valueAsNumber;
    const plot = s => fundamental(n, s);
    const lo = Math.min(0, plot(3)), hi = plot(.2);
    const margin = (hi - lo) * .08;
    const y = scale(lo - margin, hi + margin, 202, 48);
    const ticks = [...new Set([lo, 0, hi / 2, hi])];
    const formula = n === 2 ? '-\\frac{\\log r}{2\\pi}' : '\\frac{r^{' + (2 - n) + '}}{' + (n - 2) + '\\,\\sigma_{' + (n - 1) + '}}';
    view.draw(235, '正規化基本解的徑向曲線。點表示所選距離上的位勢。', `
      ${gridAxis(y, ticks, '基本解 Φ', 202, 48)}
      ${rowAxis(x, 202, [.2, 1, 2, 3], 'r')}
      ${curve(range(.2, 3, 140).map(s => [x(s), y(plot(s))]), stroke(teal, 3))}
      ${line(x(r), 202, x(r), y(plot(r)), 'stroke="var(--shore)" stroke-dasharray="4 4"')}
      ${dot(x(r), y(plot(r)), ochre, 7)}
    `);
    view.read({radius: num(r)});
    view.caption(['\\Phi(' + texNumber(r) + ')\\approx' + texNumber(plot(r), 4)], '，',
      ['\\Phi(r)=' + formula], '，單位球面面積 ', ['\\sigma_{' + (n - 1) + '}=' + sigma[n]], '。');
  }, radius, ...dimensions);
}

function fluxLab() {
  const view = lab('flux');
  const radius = view.input('radius');
  watch(() => {
    const r = radius.valueAsNumber, {area, density, total} = unitFlux(3, r);
    const R = 65 * r, origin = [290, 138];
    const length = 15 + 11 * Math.log2(1 + density);
    const center = origin.join(' ');
    const arrows = range(0, Math.PI * 2, 12).slice(0, -1).map(angle => {
      const p = distance => origin.map((v, i) => v + distance * (i ? Math.sin(angle) : Math.cos(angle)));
      return arrow(...p(R), ...p(R + length), ochre);
    }).join('');
    view.draw(280, '以三維點源為中心的球面截圖，通量箭頭由中心向外。', `
      ${circle(...origin, R, `fill="${tealFill}" stroke="${teal}" stroke-width="2.6"`)}
      ${arrows}
      <path d="M${center}h${R}" stroke="${teal}" stroke-dasharray="4 3"/>
      ${dot(...origin, ink)}
      ${text(472, 248, '三維球的截面', 'text-anchor="middle"')}
    `);
    view.read({radius: num(r), area: fmt(area), density: fmt(density), total: num(total)});
    view.caption(['S=4\\pi r^2'], '、', ['j=1/(4\\pi r^2)'], '，所以 ', ['S\\,j=' + texNumber(total)], '。');
  }, radius);
}

function pointsLab() {
  const view = lab('points');
  const map = view.find('map'), overlay = view.find('overlay');
  const canvas = map.querySelector('canvas'), ctx = canvas.getContext('2d');
  const image = ctx.createImageData(canvas.width, canvas.height);
  const X = scale(-2.4, 2.4, 0, 580), Y = scale(-1.44, 1.44, 348, 0);
  const toX = scale(0, canvas.width, -2.4, 2.4), toY = scale(0, canvas.height, 1.44, -1.44);
  const controls = ['a', 'b'].map(name => ({q: view.input(name + 'q'), x: view.input(name + 'x'), y: view.input(name + 'y')}));
  let dragging = null;
  function state() {
    return controls.map(({q, x, y}) => ({q: q.valueAsNumber, x: x.valueAsNumber, y: y.valueAsNumber}));
  }

  function draw() {
    const [a, b] = state();
    const samePosition = a.x === b.x && a.y === b.y;
    const cancelled = samePosition && a.q + b.q === 0;
    for (let j = 0; j < canvas.height; j++) {
      for (let i = 0; i < canvas.width; i++) {
        const p = {x: toX(i + .5), y: toY(j + .5)};
        const u = cancelled ? 0 : field(a, b, p).sum;
        const singularStrength = samePosition ? a.q + b.q : a.x === p.x && a.y === p.y && a.q !== 0 ? a.q : b.q;
        const tone = u === null ? Math.sign(singularStrength) : Math.tanh(8 * u);
        const color = blend(neutral, tone < 0 ? cold : warm, Math.abs(tone));
        const k = (j * canvas.width + i) * 4;
        image.data[k] = color[0];
        image.data[k + 1] = color[1];
        image.data[k + 2] = color[2];
        image.data[k + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    overlay.innerHTML = line(X(0), 0, X(0), 348, `stroke="${ink}" opacity=".19" stroke-dasharray="3 6"`) +
      line(0, Y(0), 580, Y(0), `stroke="${ink}" opacity=".19" stroke-dasharray="3 6"`) +
      `<path d="M279 174h22m-11 -11v22" stroke="${ink}" stroke-width="2.2"/>` +
      [a, b].map(({x, y}, i) => `<g data-point="${i}">
        ${circle(X(x), Y(y), 19, 'fill="transparent"')}
        ${circle(X(x), Y(y), 10, `fill="${pale}" ${stroke(i ? coldColor : ochre, 3)}`)}
        ${text(X(x) + (i ? 15 : -15), Y(y) - 13, i ? 'B' : 'A', `text-anchor="${i ? 'start' : 'end'}" paint-order="stroke" stroke="${pale}" stroke-width="3"`)}
      </g>`).join('');
    view.read({aq: num(a.q), ax: num(a.x), ay: num(a.y), bq: num(b.q), bx: num(b.x), by: num(b.y)});
    const equation = '\\begin{aligned}'
      + 'U(X)&=\\frac{q_A}{4\\pi|X-p_A|}+\\frac{q_B}{4\\pi|X-p_B|}\\\\'
      + '(q_A,p_A)&=(' + a.q + ',(' + a.x + ',' + a.y + ',0))\\\\'
      + '(q_B,p_B)&=(' + b.q + ',(' + b.x + ',' + b.y + ',0))\\end{aligned}';
    renderMath(view.find('formula'), equation, true);
    const probe = cancelled ? 0 : field(a, b, {x: 0, y: 0}).sum;
    if (cancelled) renderSegments(view.find('probe'), '兩源同地且總強度為零，位勢可延拓為 ', ['U=0'], '。');
    else if (probe === null) renderSegments(view.find('probe'), '原點落在非零點源上，位勢在此有奇異點。');
    else renderSegments(view.find('probe'), '原點的位勢 ', ['U(0)\\approx' + texNumber(probe, 4)], '。可拖曳圖上的 A、B 或使用位置滑桿。');
  }
  const coldColor = rgb(cold);
  overlay.addEventListener('pointerdown', event => {
    const point = event.target.closest('[data-point]');
    if (!point || event.button !== 0 || !event.isPrimary) return;
    dragging = {index: Number(point.dataset.point), pointer: event.pointerId};
    overlay.setPointerCapture(event.pointerId);
  });
  overlay.addEventListener('pointermove', event => {
    if (dragging?.pointer !== event.pointerId) return;
    const box = overlay.getBoundingClientRect();
    const {x, y} = controls[dragging.index];
    const fix = (value, input) => Math.min(Number(input.max), Math.max(Number(input.min), value)).toFixed(1);
    x.value = fix((event.clientX - box.left) / box.width * 4.8 - 2.4, x);
    y.value = fix(1.44 - (event.clientY - box.top) / box.height * 2.88, y);
    draw();
  });
  overlay.addEventListener('lostpointercapture', () => { dragging = null; });
  watch(draw, ...controls.flatMap(Object.values));
}

function singularLab() {
  const view = lab('singular');
  const cut = view.input('cut'), x = scale(0, 7, 65, 540);
  const y = scale(0, 21, 152, 46);
  watch(() => {
    const k = cut.valueAsNumber, {epsilon, integral} = cutoff(k);
    const dashed = stroke('var(--track)', 1) + ' stroke-dasharray="4 4"';
    view.draw(278, '上圖為三維 Hessian 乘去常數後的對數尺度，下面每十倍徑向薄殼的積分增量相同。', `
      ${gridAxis(y, [0, 7, 14, 21], 'log₁₀(r⁻³)', 152, 46)}
      ${line(65, 152, x(7), y(21), dashed)}
      ${line(65, 152, x(k), y(3 * k), stroke(ochre, 3))}
      ${dot(x(k), y(3 * k), ochre)}
      ${text(65, 183, '徑向薄殼的積分')}
      <rect x="65" y="195" width="475" height="36" fill="var(--water)" opacity=".55"/>
      <rect x="65" y="195" width="${x(k) - 65}" height="36" fill="${teal}" opacity=".28"/>
      ${range(0, 7, 7).map(s => line(x(s), 195, x(s), 231, 'class="grid"')).join('')}
      ${line(x(k), y(3 * k), x(k), 231, dashed)}
      ${rowAxis(x, 231, [0, 1, 2, 3, 4, 5, 6, 7], 'k')}
    `);
    view.read({epsilon: epsilon.toExponential(1).replace(/e([+-]?\d+)/, (_, power) => ' × 10' + ['⁰', '⁻¹', '⁻²', '⁻³', '⁻⁴', '⁻⁵', '⁻⁶', '⁻⁷'][-Number(power)])});
    view.caption(['\\varepsilon=10^{-' + k + '}'], '，',
      ['\\int_\\varepsilon^1\\frac{dr}{r}=-\\log\\varepsilon\\approx' + texNumber(integral)], '。每一格增加 ', ['\\log 10'], '。');
  }, cut);
}

function surgeryLab() {
  const view = lab('surgery');
  const cut = view.input('cut');
  watch(() => {
    const e = cutoff(cut.valueAsNumber).epsilon, center = [290, 132];
    const zoom = e < .25 ? .45/e : 1;
    const R=94*e*zoom;
    const arrows = range(0, Math.PI * 2, 8).slice(0, -1).map(angle => {
      const p = distance => center.map((v, i) => v + distance * (i ? Math.sin(angle) : Math.cos(angle)));
      return arrow(...p(R + 23), ...p(R - Math.min(4, .4 * R)), teal);
    }).join('');
    view.draw(265, '淺綠是球外區域，淺藍是挖除的小球。球外區域的外法向量指向洞內。', `
      <rect x="50" y="14" width="480" height="238" rx="4" fill="${tealFill}"/>
      ${circle(...center, R, `fill="var(--fill-blue)" ${stroke(ochre, 3)}`)}
      ${arrows}
      ${dot(...center, ink, 4)}
      ${text(72, 48, '球外')}
      ${text(512, 233, '外法向量朝洞內', 'text-anchor="end"')}
    `);
    view.read({epsilon: e.toExponential(2)});
    view.caption(['|y|=\\varepsilon=' + texNumber(e)], '。球外區域的外單位法向量 ', ['\\nu=-y/\\varepsilon'], '。', zoom>1?'洞太小時放大孔口示意，讀值仍是實際半徑。':'外框與洞使用同一線性尺度。');
  }, cut);
}

function limitLab() {
  const view = lab('limit'), cut = view.input('cut');
  const X = scale(2, 3, 272, 520);
  watch(() => {
    const e = cutoff(cut.valueAsNumber).epsilon;
    const {average, inner, boundary, kernel} = boundaryTerms(e);
    const R = 91 * Math.max(.16,e), [cx, cy] = [135, 124];
    const rings = range(0, 2 * Math.PI, 65).slice(0, -1).map((angle, i, angles) => {
      const samples = range(angle, angle + 2 * Math.PI / angles.length + .005, 3);
      const c = blend([242, 221, 178], warm, (1 + e * Math.cos(angle) + e * e) / 3);
      return curve(samples.map(t => [cx + R * Math.cos(t), cy + R * Math.sin(t)]), stroke(rgb(c), 5));
    }).join('');
    view.draw(242, '左圖為球面取樣截面；右方的球面平均隨半徑縮小靠近中心值 2。', `
      ${circle(cx, cy, R, 'fill="var(--water)" opacity=".65"')}
      ${rings}
      ${dot(cx, cy, teal)}
      ${text(cx, 233, '球面取樣截面', 'text-anchor="middle"')}
      ${line(X(2), 161, X(3), 161, 'class="axis"')}
      ${[2, 2.5, 3].map(v => line(X(v), 157, X(v), 165, 'class="axis"') +
        text(X(v), 185, num(v), 'text-anchor="middle"')).join('')}
      ${line(X(2), 80, X(2), 158, `stroke="${teal}" stroke-dasharray="4 4"`)}
      ${line(X(average), 117, X(average), 158, `stroke="${ochre}" stroke-dasharray="4 4"`)}
      ${text(X(2), 69, '中心值')}
      ${text(Math.min(454, X(average)), 108, '球面平均')}
      ${dot(X(2), 158, teal, 7)}
      ${dot(X(average), 158, ochre, 5)}
    `);
    view.read({epsilon: e.toExponential(2), inner: round(inner, 4), boundary: round(boundary, 4).replace('-', '−'),
      average: round(kernel, 4).replace('-', '−')});
    view.caption('球面平均 ', ['2+\\varepsilon^2=' + texNumber(average, 4)],
      '。三項相加 ', ['I_\\varepsilon+L_\\varepsilon+K_\\varepsilon=-2'], '。');
  }, cut);
}

renderDocumentMath();
rodLab();
curvatureLab();
radialLab();
fluxLab();
pointsLab();
singularLab();
surgeryLab();
limitLab();
const cuts=['singular','surgery','limit'].map(name=>document.getElementById(name+'-cut'));
let settingCut=false;
for(const control of cuts)control.addEventListener('input',()=>{
  if(settingCut)return;
  settingCut=true;
  for(const other of cuts){
    if(other===control)continue;
    other.value=control.value;
    other.dispatchEvent(new Event('input'));
  }
  settingCut=false;
});
