import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, lin, seq, show, stroke, line, dot, text, path, title, svg, dashed, plate, graph} from '../figures.js';
import {logKernel, kernel, rod, similarity, radialMass, initialProfile, waveNumber, convergence,
  pulseAge, pulse, continuousSource, sourceOffset} from './model.js';

renderDocumentMath();

const lab = id => plate(id, renderSegments);
function fixed(value, digits = 3) {
  if (Math.abs(value) < 1e7) return texNumber(value, digits);
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  return String.raw`${mantissa}\times10^{${Number(exponent)}}`;
}
const short = v => Math.abs(v) > 0 && (Math.abs(v) < .01 || Math.abs(v) >= 1e4) ? v.toExponential(1) : show(v);
const superscript = value => String(value).replace(/[0-9-]/g, ch => ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]);
function axisNumber(value) {
  if (Math.abs(value) < 1000 && (Math.abs(value) >= .01 || value === 0)) return show(value);
  const [coefficient, exponent] = value.toExponential(1).split('e');
  const label = '10' + superscript(Number(exponent));
  return Number(coefficient) === 1 ? label : Number(coefficient) + '×' + label;
}
const mark = (x, y, color, r = 5) => dot(x, y, r, `fill="${color}" stroke="var(--chart)" stroke-width="1.6"`);
const rect = (x, y, width, height, attrs) => `<rect x="${x}" y="${y}" width="${Math.max(width, 0)}" height="${height}" ${attrs}/>`;
const ticks = values => values.map(x => [x, short(x)]);
const log10 = Math.LN10;
const power = n => 10 ** n;
const intervalTicks = [[0, '0'], [.25, '¼'], [.5, '½'], [.75, '¾'], [1, '1']];

function logReading(value) {
  if (value === -Infinity) return String.raw`0`;
  const decimal = value / log10;
  if (Math.abs(decimal) > 1e11) return String.raw`10^{\,\left(${fixed(decimal, 4)}\right)}`;
  let exponent = Math.floor(decimal);
  let mantissa = Number(power(decimal - exponent).toPrecision(5));
  if (mantissa === 10) { mantissa = 1; exponent++; }
  return String.raw`${mantissa}\times10^{${exponent}}`;
}

function shaded(x, y, curve, start, end, color = 'var(--fill-green-deep)') {
  return path([[x(start), y(0)], ...seq(start, end, 100).map(s => [x(s), y(curve(s))]), [x(end), y(0)]],
    `style="fill:${color}"`);
}

let pauseCurrent;
function playback(f, draw) {
  const slider = f.control('t'), button = f.el('play');
  const min = Number(slider.min), max = Number(slider.max);
  let request = 0, last = 0, clock = 0, shown = 0;

  function pause() {
    if (request) cancelAnimationFrame(request);
    request = 0;
    button.textContent = '播放';
    if (pauseCurrent === pause) pauseCurrent = undefined;
  }

  function step(now) {
    if (last) clock = Math.min(max, clock + Math.min(.08, (now - last) / 1000) * (max - min) / 6);
    last = now;
    if (now - shown > 33 || clock >= max) {
      slider.value = clock;
      draw();
      shown = now;
    }
    if (clock >= max) pause();
    else request = requestAnimationFrame(step);
  }

  function play(reset) {
    pauseCurrent?.();
    if (reset || slider.valueAsNumber >= max) slider.value = min;
    clock = slider.valueAsNumber;
    last = 0;
    shown = 0;
    draw();
    button.textContent = '暫停';
    pauseCurrent = pause;
    request = requestAnimationFrame(step);
  }

  button.addEventListener('click', () => { if (request) pause(); else play(false); });
  f.el('reset').addEventListener('click', () => play(true));
  slider.addEventListener('input', () => {
    if (request) clock = slider.valueAsNumber;
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  f.watch(draw);
}

function draggable(wrapper, selector, width, move) {
  let pointer;
  function read(event) {
    const area = wrapper.querySelector(selector).getBoundingClientRect();
    move(width * (event.clientX - area.left) / area.width);
  }
  wrapper.addEventListener('pointerdown', event => {
    if (event.button || pointer !== undefined || !event.target.closest(selector)) return;
    pointer = event.pointerId;
    wrapper.setPointerCapture(pointer);
    read(event);
  });
  wrapper.addEventListener('pointermove', event => { if (event.pointerId === pointer) read(event); });
  wrapper.addEventListener('lostpointercapture', () => { pointer = undefined; });
}

{
  const f = lab('rod');
  const warmStop = [181, 78, 41], midStop = [243, 220, 163], coldStop = [35, 86, 151];
  function temperatureColor(u) {
    const t = Math.max(0, Math.min(1, u / 1.45));
    const [a, b, w] = t < .52 ? [coldStop, midStop, t / .52] : [midStop, warmStop, (t - .52) / .48];
    return 'rgb(' + a.map((value, k) => Math.round(value + (b[k] - value) * w)).join(',') + ')';
  }
  playback(f, () => {
    const a = f.number('a'), t = f.number('t'), u = x => rod(x, t, a);
    const cx = lin(0, 1, 48, 499), cy = lin(0, 1.55, 236, 110);
    const stops = seq(0, 1, 100).map(x => `<stop offset="${x}" stop-color="${temperatureColor(u(x))}"/>`).join('');
    const chart = title(48, '棒的溫度與最後的平衡狀態') +
      `<defs><linearGradient id="rod-gradient">${stops}</linearGradient></defs>` +
      rect(48, 43, 451, 24, 'rx="5" fill="url(#rod-gradient)" stroke="var(--track)"') +
      text(48, 89, '左端 0') + text(499, 89, '右端 1', 'text-anchor="end"') +
      [0, .5, 1, 1.5].map(v => line(48, cy(v), 499, cy(v), 'class="grid"') + text(42, cy(v) + 4, show(v), 'text-anchor="end"')).join('') +
      intervalTicks.map(([x, label]) => text(cx(x), 258, label, 'text-anchor="middle"')).join('') +
      line(48, cy(0), 499, cy(1), dashed(teal)) + path(seq(0, 1, 150).map(x => [cx(x), cy(u(x))]), stroke(warm, 3)) +
      mark(cx(.5), cy(u(.5)), warm);
    f.draw(svg(520, 270, '色帶與金屬棒溫度剖面，虛線為平衡溫度', chart));
    f.values({t: show(t, 3), a: show(a)});
    f.math([String.raw`u\!\left(\tfrac12,t\right)\approx ${fixed(u(.5), 5)}`],
      '；離平衡還差 ', [fixed(u(.5) - .5, 5)]);
  });
}

{
  const f = lab('scale');
  playback(f, () => {
    const t = f.number('t'), scale = f.number('lambda'), duration = t * scale * scale;
    const width = Math.sqrt(2 * (.15 + t));
    const drawing = (s, time, color, name) => graph({
      heading: name, xDomain: [-5 * s, 5 * s], yDomain: [0, .79],
      xticks: ticks([-4 * s, -2 * s, 0, 2 * s, 4 * s]), yticks: [0, .25, .5, .75],
      curves: [[x => similarity(x, time, s), color]], marks: [[width * s, similarity(width * s, time, s), warm]],
      extras: (x, y, top, bottom) => line(x(width * s), top, x(width * s), bottom, dashed(warm)),
    });
    f.draw(drawing(1, t, teal, '原來的空間刻度'), drawing(scale, duration, blue, '放大後的空間刻度'));
    f.values({t: show(t), lambda: show(scale)});
    f.math('左圖時鐘 ', [`t=${fixed(t)}`], '；右圖時鐘 ', [String.raw`T=\lambda^2t=${fixed(duration)}`],
      '；寬度 ', [fixed(width)], ' 變為 ', [fixed(width * scale)]);
  });
}

{
  const f = lab('kernel');
  const sphereArea = [0, 2, 2 * Math.PI, 4 * Math.PI, 2 * Math.PI ** 2, 8 * Math.PI ** 2 / 3];
  f.watch(() => {
    const t = power(f.number('t')), n = Number(f.control('n').value), r = f.number('r');
    const peak = kernel(n, 0, t), spread = Math.sqrt(2 * t);
    const reach = Math.max(r + .4, 5.6 * spread, 1.3);
    const density = x => kernel(n, x, t);
    const shell = x => sphereArea[n] * x ** (n - 1) * density(x);
    const shellPeak = shell(Math.sqrt(2 * t * (n - 1)));
    const {inside} = radialMass(n, r, t);
    const earlier = x => kernel(n, x, t / 2), refPeak = earlier(0);
    const top = refPeak * 1.11, high = shellPeak * 1.15;
    const xt = ticks([0, reach / 3, reach * 2 / 3, reach]);
    const zone = color => (x, _y, top, bottom) => line(x(r), top, x(r), bottom, dashed(color));
    f.draw(
      graph({heading: '徑向高度 Φ(r,t)', xDomain: [0, reach], yDomain: [0, top], xticks: xt, yticks: [0, refPeak / 2, refPeak],
        formatY: axisNumber, left: 62, curves: [[earlier, gray, true], [density, warm]], marks: [[r, density(r), warm]], extras: zone(warm)}),
      graph({heading: '球殼質量密度', xDomain: [0, reach], yDomain: [0, high], xticks: xt, yticks: [0, shellPeak / 2, shellPeak],
        formatY: short, curves: [[shell, teal]], marks: [[r, shell(r), teal]], extras: (x, y, top, bottom) =>
          shaded(x, y, shell, 0, r) + zone(teal)(x, y, top, bottom)}),
    );
    f.values({t: short(t), r: show(r, 3)});
    f.math('峰值約 ', [fixed(peak, 4)], '，徑向高度約 ', [fixed(density(r), 4)], '；每座標的標準差 ',
      [String.raw`\sqrt{2t}\approx ${fixed(spread)}`], '；球內質量約 ', [fixed(inside, 6)], '，全空間總量 ', ['1']);
  });
}

{
  const f = lab('far');
  function draw() {
    const t = power(f.number('t')), radiusLog = f.number('r'), r = power(radiusLog), precision = f.number('p');
    const linear = f.control('mode').value === 'linear';
    const log = logKernel(1, r, t), logPeak = logKernel(1, 0, t);
    const minLog = -precision * log10, relative = x => -((x / Math.sqrt(t)) ** 2) / 4;
    const range = Math.max(r * 1.15, Math.sqrt(2 * t) * 4);
    const value = x => linear ? Math.exp(relative(x)) : relative(x) / log10;
    const bottom = linear ? 0 : value(range), top = linear ? 1.12 : 0.025 * -bottom;
    const threshold = linear ? Math.exp(minLog - logPeak) : (minLog - logPeak) / log10;
    const track = lin(-2, 10, 48, 498);
    const rail = title(20, '拖動溫度計 · 離點熱源的距離') +
      line(track(-2), 48, track(10), 48, stroke(gray, 2)) +
      [-2, 0, 3, 6, 10].map(v => line(track(v), 44, track(v), 53, stroke(gray, 1.6)) +
        text(track(v), 70, axisNumber(power(v)), 'text-anchor="middle"')).join('') +
      mark(track(radiusLog), 48, warm, 7);
    const strip = svg(520, 79, '遠方溫度計的對數距離軌道，可拖動', rail).replace('class="mv-single"', 'class="mv-single heat-rail"');
    const plot = graph({heading: linear ? '線性 · 相對於中心峰值' : '以 10 為底的對數 · 相對於中心',
      width: 520, height: 211, xDomain: [0, range], yDomain: [bottom, top],
      xticks: [0, range / 3, range * 2 / 3, range].map(x => [x, axisNumber(x)]),
      yticks: linear ? [0, .5, 1] : [bottom, bottom / 2, 0], left: 74, rightInset: 39,
      formatY: axisNumber, curves: [[value, teal]], marks: [[r, value(r), warm]],
      extras: (x, y, topPx, bottomPx) => line(x(r), topPx, x(r), bottomPx, dashed(warm)) +
        (threshold > bottom && threshold < top ? line(x(0), y(threshold), x(range), y(threshold), dashed(blue)) : ''),
    });
    f.draw(strip, plot);
    f.values({t: short(t), r: short(r), p: '−' + precision});
    f.math([String.raw`\log_{10}\Phi\approx ${fixed(log / log10, 4)}`], '，',
      [String.raw`\Phi\approx ${logReading(log)} > 0`], '。');
    const detected = log >= minLog ? '高於或等於偵測下限' : '低於偵測下限';
    const underflow = Math.exp(log) === 0 ? '；直接以浮點數取指數已下溢' : '';
    renderSegments(f.el('result'), '儀器下限 ', [`10^{-${precision}}`], '。這個溫升' + detected + underflow);
  }
  f.watch(draw);
  draggable(f.el('drawing'), '.heat-rail', 520, x => {
    f.control('r').value = lin(48, 498, -2, 10)(x);
    draw();
  });
}

{
  const f = lab('mix');
  function draw() {
    const t = power(f.number('t')), kind = f.control('type').value, parameter = f.number('param'), y0 = f.number('y');
    const g = x => initialProfile(kind, x, parameter);
    const u = x => initialProfile(kind, x, parameter, t);
    const heat = x => kernel(1, x - y0, t);
    const packet = x => heat(x) * g(y0) * .12;
    const domain = [-5, 5], xt = ticks([-4, -2, 0, 2, 4]);
    const peak = heat(y0), samplePeak = packet(y0);
    const pick = (x, _y, top, bottom) => line(x(y0), top, x(y0), bottom, dashed(warm));
    f.draw(
      graph({heading: '初始溫度 g 與現在的溫度 u', xDomain: domain, yDomain: [0, 1.92], xticks: xt,
        yticks: [0, .5, 1, 1.5], samples: seq(-5, 5, 500), curves: [[g, warm, true], [u, teal]], marks: [[y0, g(y0), warm]],
        extras: (x, y, top, bottom) => rect(x(y0 - .06), top, x(y0 + .06) - x(y0 - .06), bottom - top, 'fill="var(--fill-warm)"') + pick(x, y, top, bottom)}),
      graph({heading: '熱核與取樣小段的貢獻', xDomain: domain, yDomain: [0, peak * 1.13], xticks: xt,
        yticks: [0, peak / 2, peak], formatY: short, curves: [[heat, blue, true], [packet, warm]], marks: [[y0, samplePeak, warm]], extras: pick}),
    );
    const namedParameter = {single: '標準差', double: '雙峰各離中心', box: '半寬', wave: '角頻率'};
    f.values({param: namedParameter[kind] + ' ' + (kind === 'wave' ? waveNumber(parameter) : show(parameter)), t: short(t), y: show(y0)});
    f.math('取樣 ', [`y=${fixed(y0)}`], '，', [String.raw`g(y)\Delta y\approx ${fixed(g(y0)*.12,4)}`], '；中心溫度 ',
      [String.raw`u(0,t)\approx ${fixed(u(0),5)}`], kind === 'box' ? '。初值在兩端有跳躍。' : '。');
  }
  f.watch(draw);
}

{
  const f = lab('initial');
  f.watch(() => {
    const t = power(f.number('t')), delta = f.number('d');
    const {value, difference, variation, logOutside} = convergence(t, delta);
    const reach = Math.max(3 * Math.sqrt(2 * t), 1.2 * delta, .4);
    const g = x => Math.exp(-x * x), k = x => kernel(1, x, t), peak = k(0);
    const zone = (x, _y, top, bottom) =>
      rect(x(-delta), top, x(delta) - x(-delta), bottom - top, 'fill="var(--fill-warm)"');
    const xt = ticks([-reach, -delta, 0, delta, reach].filter((x, i, all) => i === 0 || x - all[i - 1] > reach * .12));
    const samples = [...seq(-reach, reach, 150), ...seq(-Math.min(reach, 6 * Math.sqrt(t)), Math.min(reach, 6 * Math.sqrt(t)), 100)].sort((a, b) => a - b);
    f.draw(
      graph({heading: '初值在近區域裡的變化', xDomain: [-reach, reach], yDomain: [0, 1.1], xticks: xt, yticks: [0, .5, 1],
        curves: [[g, warm]], marks: [[0, 1, warm], [0, value, teal]], extras: zone}),
      graph({heading: '熱核將多少權重留在近區域？', xDomain: [-reach, reach], yDomain: [0, peak * 1.12], xticks: xt,
        yticks: [0, peak / 2, peak], formatY: short, samples, curves: [[k, teal]], extras: zone}),
    );
    f.values({t: short(t), d: show(delta, 3)});
    f.math('近區域內初值至多變動 ', [fixed(variation, 6)], '；遠區域質量約 ', [logReading(logOutside)],
      '；', [String.raw`|u(0,t)-g(0)|\approx ${fixed(difference,7)}`]);
  });
}

{
  const f = lab('source');
  const timeX = lin(0, 4, 33, 330);
  playback(f, () => {
    const t = f.number('t'), a = f.number('a'), b = f.number('b'), qa = f.number('qa'), qb = f.number('qb'), q = f.number('q');
    const continuous = f.control('mode').value === 'steady';
    for (const control of f.el('drawing').closest('figure').querySelectorAll('[data-pulse-control], [data-steady-control]')) {
      control.hidden = control.hasAttribute('data-pulse-control') === continuous;
    }
    const first = x => pulse(x, t, a, qa, -1.5), second = x => pulse(x, t, b, qb, 1.5);
    const total = x => continuous ? continuousSource(x, t, q) : first(x) + second(x);
    const time = timeX(t);
    let art = title(17, '過去的源項和此刻的觀察') +
      line(timeX(0), 174, timeX(4), 174, 'class="axis"') +
      [0, 1, 2, 3, 4].map(s => line(timeX(s), 170, timeX(s), 178, 'class="axis"') + text(timeX(s), 197, show(s), 'text-anchor="middle"')).join('') +
      line(time, 45, time, 179, dashed(teal)) + text(time, 39, '現在', 'text-anchor="middle"');
    if (continuous) {
      art += rect(timeX(0), 93, time - timeX(0), 12 + 7 * q, 'fill="var(--fill-green-deep)"') +
        text(33, 83, '已發生的持續放熱') + line(timeX(0), 112 + 7 * q, time, 112 + 7 * q, stroke(teal, 1.5));
    } else {
      for (const [s, level, color, label, strength] of [[a, 82, warm, 'A', qa], [b, 130, blue, 'B', qb]]) {
        if (s <= t) art += line(timeX(s), level, time, level, stroke(color, 2));
        art += mark(timeX(s), level, s <= t ? color : gray, 3.5 + strength * 1.6) +
          text(Math.max(11, timeX(s) - 13), level - 11, label, 'text-anchor="middle"');
      }
    }
    const plotted = continuous ? [[total, teal]] : [[first, warm], [second, blue], [total, teal, true]];
    const yMax = continuous ? 3.5 : 4.3;
    f.draw(svg(360, 217, '放熱時刻與觀察時刻之間的時間軸', art),
      graph({heading: continuous ? '持續放熱的總溫度' : '兩份脈衝與疊加結果', xDomain: [-6, 6], yDomain: [0, yMax],
        xticks: ticks([-6, -3, 0, 3, 6]), yticks: [0, 1, 2, 3], curves: plotted, marks: [[0, total(0), teal]]}));
    f.values({t: show(t, 3), a: show(a), b: show(b), qa: show(qa), qb: show(qb), q: show(q)});
    if (continuous) {
      f.math([String.raw`f(x,s)=${fixed(q)}\Phi(x,${sourceOffset})`], '；',
        [String.raw`u(0,t)\approx ${fixed(total(0),5)}`], '；累積總量 ', [`qt=${fixed(q*t)}`]);
      f.el('age').textContent = '陰影涵蓋從零到現在的所有源項。';
    } else {
      const ageA = pulseAge(t, a), ageB = pulseAge(t, b);
      const totalMass = (ageA === null ? 0 : qa) + (ageB === null ? 0 : qb);
      f.math([String.raw`u(0,t)\approx ${fixed(total(0),5)}`], '；累積總量 ', [fixed(totalMass)]);
      const age = h => h === null ? '尚未放熱' : '已擴散 ' + show(h, 3);
      f.el('age').textContent = '橘色 A ' + age(ageA) + '，藍色 B ' + age(ageB) + '。綠虛線加總兩次貢獻。';
    }
  });
}
