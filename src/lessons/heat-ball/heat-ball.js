import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, lin, seq, show, stroke, line, dot, text, path, title, svg, dashed, graph, plate} from '../figures.js';
import {depth, section, logThresholdRatio, profile, snapshot, heatMeans} from './model.js';

renderDocumentMath();
const lab = id => plate(id, renderSegments);
const fmt = (value, digits = 5) => texNumber(value, digits).replace(/e([+-]?\d+)$/, (_, n) => String.raw`\times10^{${Number(n)}}`);
const small = value => Math.abs(value) < .01 && value !== 0 ? value.toExponential(1) : show(value);
const ticks = values => values.map(value => [value, show(value)]);
const dotAt = ([x, y], color) => dot(x, y, 4.6, `fill="${color}" stroke="var(--paper)" stroke-width="1.4"`);
const rect = (x, y, w, h, style) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${style}/>`;
const filled = (points, color, outline, opacity = 1) => path([...points, points[0]],
  `style="fill:${color}; fill-opacity:${opacity}" ${outline || ''}`);

function edge(n, r, fraction, map, start = 0) {
  const rows = seq(start, fraction, 120).map(f => section(n, r, f));
  return rows.map(({radius, age}) => map(radius, age))
    .concat(rows.reverse().map(({radius, age}) => map(-radius, age)));
}

function grid(x, y, xTicks, yTicks, bounds, heading, timeName = 's', spaceName = 'y') {
  const [left, right, top, bottom] = bounds;
  return title(left, heading)
    + xTicks.map(v => line(x(v), top, x(v), bottom, 'class="grid"') +
      text(x(v), bottom + 18, small(v), 'text-anchor="middle"')).join('')
    + yTicks.map(v => line(left, y(v), right, y(v), 'class="grid"') +
      text(left - 7, y(v) + 4, small(v), 'text-anchor="end"')).join('')
    + line(left, bottom, right, bottom, 'class="axis"') + line(left, top, left, bottom, 'class="axis"')
    + text(right + 9, bottom + 13, spaceName) + text(left - 9, top - 8, timeName);
}

{
  const f = lab('snapshot');
  f.watch(() => {
    const kind = f.control('kind').value, x0 = f.number('x'), t = f.number('t'), r = f.number('r');
    const reading = snapshot(kind, x0, t, r);
    const field = x => kind === 'warm' ? profile('quadratic', x, t) : 1 + x;
    const yDomain = kind === 'warm' ? [0, 8.1] : [-1.3, 3.3];
    f.draw(graph({width: 500, height: 235, heading: '固定時間的空間快照', xDomain: [-2.2, 2.2], yDomain,
      xticks: ticks([-2, -1, 0, 1, 2]), yticks: kind === 'warm' ? [0, 2, 4, 6, 8] : [-1, 0, 1, 2, 3],
      curves: [[field, teal]], marks: [[x0, reading.value, teal]],
      extras: (x, y, top, bottom) => rect(x(x0-r), top, x(x0+r)-x(x0-r), bottom-top, 'fill="var(--fill-warm)"') +
        line(x(x0-r), y(reading.mean), x(x0+r), y(reading.mean), dashed(warm)) +
        line(x(x0), top, x(x0), bottom, dashed(gray))}));
    f.values({x: show(x0), t: show(t), r: show(r)});
    f.math('中心 ', [fmt(reading.value)], '，空間平均 ', [fmt(reading.mean)], '；差 ',
      [fmt(reading.gap)], '；', [`u_t=${reading.ut},\\ u_{xx}=${reading.uxx}`],
      '，PDE 殘差 ', [`u_t-u_{xx}=${reading.residual}`], '。');
  });
}

{
  const f = lab('scale');
  f.watch(() => {
    const lambda = f.number('l'), heat = f.control('shape').value === 'heat';
    const xLimit = .38 * Math.max(1, lambda), yLimit = .35 * Math.max(1, lambda, lambda ** 2);
    const x = lin(-xLimit, xLimit, 54, 324), y = lin(-yLimit, yLimit, 206, 44);
    const base = heat ? edge(1, 1.3, 1, (dx, age) => [dx, -age])
      : seq(0, 2 * Math.PI, 120).map(angle => [.27 * Math.cos(angle), .27 * Math.sin(angle)]);
    const make = (timeScale, color, heading) => svg(360, 235, heading,
      grid(x, y, [-xLimit, 0, xLimit], [-yLimit, 0, yLimit], [54, 324, 44, 206], heading) +
      filled(base.map(([a, b]) => [x(lambda * a), y(timeScale * b)]), 'var(--fill-green)', stroke(color, 2)) +
      path(base.map(([a, b]) => [x(a), y(b)]), dashed(gray)) + dotAt([x(0), y(0)], warm));
    f.draw(make(lambda, blue, '普通縮放'), make(lambda ** 2, teal, '拋物縮放'));
    f.values({l: show(lambda)});
    f.math('空間都乘 ', [fmt(lambda)], '；普通圖時間乘 ', [fmt(lambda)], '，拋物圖時間乘 ',
      [String.raw`\lambda^2=${fmt(lambda ** 2)}`]);
  });
}

{
  const f = lab('geometry');
  const bounds = [55, 328, 42, 205];
  function windowBounds(n, r, time) {
    if (f.control('view').value === 'fixed') {
      return {space: 1.6, bottom: .3, top: 2.14, xs: [-1.5, -.75, 0, .75, 1.5], ts: [.5, 1, 1.5, 2]};
    }
    const A = depth(r), R = section(n, r, 1/Math.E).radius;
    return {space: R*1.25, bottom: time-1.12*A, top: time+.18*A, xs: [-R, 0, R], ts: [time-A, time-A/2, time]};
  }
  function draw() {
    const r = f.number('r'), n = Number(f.control('n').value), time = f.number('t'), fraction = f.number('f');
    const {age, radius, volume} = section(n, r, fraction), level = r ** -n;
    const {space, bottom, top, xs, ts} = windowBounds(n, r, time);
    const x = lin(-space, space, bounds[0], bounds[1]), y = lin(bottom, top, bounds[3], bounds[2]);
    const map = (dx, ago) => [x(dx), y(time - ago)];
    const mapArt = grid(x, y, xs, ts, bounds, '達門檻的時空位置') +
      filled(edge(n, r, 1, map), 'var(--fill-green-deep)', stroke(teal, 2), .68) +
      path(edge(n, r * 2 ** (-1 / n), 1, map), dashed(teal)) +
      line(bounds[0], y(time - age), bounds[1], y(time - age), dashed(warm)) +
      line(...map(-radius, age), ...map(radius, age), stroke(warm, 3.5)) +
      dotAt(map(-radius, age), warm) + dotAt(map(radius, age), warm) + dotAt(map(0, 0), ink);
    const mapSvg = svg(360, 237, '熱球及可拖動的水平截面', mapArt).replace('class=""', 'class="hb-drag"');
    let sample;
    if (fraction === 0) {
      sample = svg(360, 235, '奇異頂點沒有通常的截面核值', title(52, '回到觀察點') +
        text(52, 91, '時間差為零，核在頂點奇異。') + text(52, 125, '往下拖動，查看正時間差的截面。'));
    } else {
      const reach = Math.max(.07, 1.3 * radius, 2 * Math.sqrt(age));
      const ratio = z => logThresholdRatio(n, r, z, age) / Math.LN10;
      const max = Math.max(.3, ratio(0) * 1.14), min = Math.min(-.35, ratio(reach) * 1.1);
      sample = graph({heading: '此刻的對數核值比', xDomain: [-reach, reach], yDomain: [min, max],
        xticks: [[-reach, small(-reach)], [0, '0'], [reach, small(reach)]],
        yticks: [min, 0, max], formatY: small,
        curves: [[ratio, blue]], marks: [[-radius, 0, warm], [radius, 0, warm]],
        extras: (sx, sy) => line(sx(-reach), sy(0), sx(reach), sy(0), dashed(warm))});
    }
    f.draw(mapSvg, sample);
    f.values({r: show(r, 3), t: show(time), f: show(fraction, 3)});
    f.math([String.raw`\tau=${fmt(age)},\quad s=${fmt(time-age)}`], '；截面半徑 ', [fmt(radius)],
      '，體積 ', [fmt(volume)], '。', fraction === 0 ? '頂點核值奇異。' : '橘線為門檻，邊界核值 ',
      ...(fraction === 0 ? [] : [[String.raw`r^{-n}\approx ${fmt(level)}`], '。內層虛線使用兩倍門檻。']));
  }
  f.watch(draw);
  let pointer;
  const drawing = f.el('drawing');
  function move(event) {
    const box = drawing.querySelector('.hb-drag').getBoundingClientRect();
    const plotY = (event.clientY - box.top) * 237 / box.height;
    const r = f.number('r'), time = f.number('t');
    const {bottom, top} = windowBounds(Number(f.control('n').value), r, time);
    const sliceTime = lin(bounds[3], bounds[2], bottom, top)(plotY);
    f.control('f').value = (time - sliceTime) / depth(r);
    draw();
  }
  drawing.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.target.closest('.hb-drag') || pointer !== undefined) return;
    pointer = event.pointerId;
    drawing.setPointerCapture(pointer);
    move(event);
  });
  drawing.addEventListener('pointermove', event => { if (event.pointerId === pointer) move(event); });
  drawing.addEventListener('lostpointercapture', () => { pointer = undefined; });
}

{
  const f = lab('weight');
  const modes = {quadratic: 'y^2+2s', constant: '1', linear: 'y', wave: 'e^{-k^2s}\\cos(ky)'};
  f.watch(() => {
    const kind = f.control('kind').value, x0 = f.number('x'), r = 10 ** f.number('r'), k = f.number('k');
    const result = heatMeans(kind, x0, 1, r, k);
    const A = depth(r), xmax = section(1, r, 1 / Math.E).radius;
    const x = lin(-1.09 * xmax, 1.09 * xmax, 49, 322), yy = lin(0, A, 45, 194);
    const map = (dx, age) => [x(dx), yy(age)];
    const drawDensity = (name, id, fn, logarithmic) => {
      const axis = grid(x, yy, [-xmax, 0, xmax], [0, A/2, A],
        [49, 322, 45, 194], name, 'τ ↓', '偏移');
      const contour = edge(1, r, 1, map);
      const clipped = `<clipPath id="${id}"><polygon points="${contour.map(p=>p.join(',')).join(' ')}"/></clipPath>`;
      let fill = '';
      const columns = 31, rows = 26, dx = 2 * xmax / columns, ds = A / rows;
      for (let row = 0; row < rows; row++) {
        const age = (row + .5) * ds;
        for (let j = 0; j < columns; j++) {
          const offset = -xmax + (j + .5) * dx;
          const value = fn(offset, 1 - age, age);
          const scale = logarithmic ? Math.log1p(Math.abs(value)) / (7 * Math.LN10) : Math.abs(value) / 5;
          const color = value < 0 ? blue : warm;
          fill += rect(x(offset-dx/2), yy(age-ds/2), x(dx)-x(0)+.2, yy(ds)-yy(0)+.2,
            `fill="${color}" opacity="${Math.min(.95, scale).toFixed(3)}"`);
        }
      }
      return svg(360, 235, name, axis + clipped + filled(contour, 'var(--fill-open)', stroke(teal, 1.8)) +
        `<g clip-path="url(#${id})">${fill}</g>` + path(contour, stroke(teal, 1.45)) +
        text(49, 228, '冷色負值 · 暖色正值 · 由淡到深', 'text-anchor="start"'));
    };
    const wt = (z, _s, age) => z * z / (4 * r * age * age);
    const u = (z, s) => profile(kind, x0 + z, s, k);
    const weight = drawDensity('權重密度 w', 'weight-disc', wt, true);
    f.draw(...(f.control('view').value === 'weight' ? [weight] : [weight,
      drawDensity('時空讀數 u', 'value-disc', u, false),
      drawDensity('積分貢獻 u × w', 'product-disc', (z, s, age) => u(z, s) * wt(z, s, age), true)]));
    f.values({x: show(x0), r: small(r), k});
    f.control('k').disabled = kind !== 'wave';
    f.math([`u(y,s)=${modes[kind]}`], '；普通平均約 ', [fmt(result.ordinary, 8)], '，加權約 ',
      [fmt(result.weighted, 8)], '。頂點精確值約 ', [fmt(result.exact, 8)], '，權重積分約 ',
      [fmt(result.mass, 8)], '。兩級求積差 ', [fmt(result.difference, 9)], '。');
  });
}

{
  const f = lab('proof');
  const heading = {original: '原熱球 E(r)', fixed: '變數代換後 · 單位熱球', cut: '保留切平面以下的區域', psi: 'ψ 的等值線'};
  f.watch(() => {
    const r = f.number('r'), e = f.number('e'), mode = f.control('mode').value;
    f.control('e').disabled = mode !== 'cut';
    const active = mode === 'fixed' ? 1 : r, A = depth(active), cut = mode === 'cut' ? e : 0;
    const x = lin(-.67, .67, 64, 467), s = lin(-.49, .035, 206, 40), map = (dx, age) => [x(dx), s(-age)];
    const bounds = [64, 467, 40, 206];
    let art = grid(x, s, [-.6, -.3, 0, .3, .6], [-.45, -.3, -.15, 0], bounds, heading[mode]);
    art += filled(edge(1, active, 1, map, cut), 'var(--fill-green-deep)', stroke(teal, 2), .7);
    if (mode === 'cut') {
      const remove = edge(1, active, e, map);
      art += filled(remove, 'var(--fill-warm)', dashed(warm), .65) +
        line(bounds[0], s(-A*e), bounds[1], s(-A*e), dashed(warm)) + text(457, s(-A*e)-6, 's = −ε', 'text-anchor="end"');
    }
    if (mode === 'psi') {
      for (const level of [.5, 1, 1.5]) art += path(edge(1, r * Math.exp(-level), 1, map), dashed(warm));
      art += text(470, 195, '虛線 ψ = 0.5、1、1.5', 'text-anchor="end"');
    }
    if (mode === 'fixed') art += path(edge(1, r, 1, map), dashed(blue)) + text(471, 195, '虛線是代換前', 'text-anchor="end"');
    art += dotAt(map(0, 0), ink);
    f.draw(svg(500, 235, heading[mode], art));
    f.values({r: show(r), e: show(e, 3)});
    const note = {
      original: ['原區域的曲邊滿足 ', ['\\psi=0'], '，頂點是奇異點。'],
      fixed: ['固定積分域後，函數變成 ', ['u(rY,r^2S)'], '，尺度導數作用在函數上。'],
      cut: ['切在 ', [String.raw`\varepsilon\approx ${fmt(A*e)}`], '；橘色尖端從積分域移除。'],
      psi: ['等值線由 ', [String.raw`\psi=\log(r^n\Phi)`], ' 決定；將門檻提高等於使用更小的熱球。'],
    };
    f.math(...note[mode]);
  });
}
