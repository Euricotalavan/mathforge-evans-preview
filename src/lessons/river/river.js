import {characteristic, concentration} from './transport.js';
import {clamp, rate, readSource} from './source.js';
import {renderDocumentMath, renderSegments, texNumber} from '../math.js';

const ink = {boat: 'var(--boat)', shore: 'var(--shore)', track: 'var(--track)'};
const grid = (a, b, count) => Array.from({length: count + 1}, (_, i) => a + (b - a) * i / count);
const scale = (min, max, lo, hi) => value => lo + (hi - lo) * (value - min) / (max - min);
const number = (value, decimals = 2) => String(Number(value.toFixed(decimals))).replace('-', '−');
const reading = value => value > 0 && value < 0.0005 ? '< 0.001' : value.toFixed(3);
const line = (x1, y1, x2, y2, attrs = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`;
const label = (x, y, text, attrs = '') => `<text x="${x}" y="${y}" ${attrs || 'class="label"'}>${text}</text>`;
const symbol = (x, y, color, square = false, size = 5) => square
  ? `<rect x="${x - size}" y="${y - size}" width="${2 * size}" height="${2 * size}" fill="${color}" stroke="var(--chart)" stroke-width="1.5"/>`
  : `<circle cx="${x}" cy="${y}" r="${size}" fill="${color}" stroke="var(--chart)" stroke-width="1.5"/>`;
const path = points => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join('');
const svg = (height, description, content) => `<svg viewBox="0 0 580 ${height}" role="img" aria-label="${description}">${content}</svg>`;
const cutout = (id, left, top, width, height) => `<defs><clipPath id="${id}"><rect x="${left}" y="${top}" width="${width}" height="${height}"/></clipPath></defs>`;

function scene(id) {
  const root = document.getElementById(id);
  return {
    root,
    drawing: root.querySelector('[data-drawing]'),
    formula(name, ...segments) {
      renderSegments(root.querySelector('[data-' + name + ']'), ...segments);
    },
    text(values) {
      for (const [name, value] of Object.entries(values)) {
        root.querySelector(`[data-${name}]`).textContent = value;
      }
    },
  };
}

function xAxis(x, values, y, name) {
  return line(34, y, 549, y, 'class="axis"') + values.map(value =>
    line(x(value), y, x(value), y + 5, 'class="axis"') +
    label(x(value), y + 23, number(value), 'class="tick" text-anchor="middle"')
  ).join('') + label(575, y + 23, name, 'class="label" text-anchor="end"');
}

function yGrid(y, values, name) {
  return values.map(value =>
    line(34, y(value), 549, y(value), 'class="grid"') +
    label(31, y(value) + 5, number(value), 'class="tick" text-anchor="end"')
  ).join('') + line(34, y(values[0]), 34, y(values.at(-1)), 'class="axis"') + label(34, y(values.at(-1)) - 13, name);
}

function vessel(x, y, b = 1) {
  const direction = b < 0 ? -1 : 1;
  return `<g transform="translate(${x},${y}) scale(${direction},1)">
    <path d="M-17 6 Q-6 13 14 8M-12 12Q-2 16 8 13" fill="none" stroke="var(--paper)" stroke-width="2" stroke-linecap="round"/>
    <path d="M-15 -5 Q3 -12 18 0 Q6 11 -15 5Z" fill="var(--paper)" stroke="${ink.boat}" stroke-width="2"/>
    <path d="M-8 -4l1 8m7 -9l1 8m-6 9l10 -21" stroke="${ink.boat}" stroke-width="1.7" stroke-linecap="round"/>
  </g>`;
}

function observers() {
  const view = scene('observers-lab');
  const time = view.root.querySelector('#river-time');
  const speed = view.root.querySelector('#river-speed');
  const play = view.root.querySelector('[data-play]');
  const x = scale(-7, 7, 34, 549);
  const y = scale(0, 1, 283, 157);
  const dock = 1.2;
  const departure = -0.65;
  const frameLimit = Number(time.max);
  const gridX = grid(-7, 7, 112);
  let request = 0;
  let previous = 0;
  let clock = 0;

  function draw() {
    const t = time.valueAsNumber;
    const b = speed.valueAsNumber;
    const boat = characteristic(departure, b, t);
    const u = position => concentration('smooth', position, b, t);
    const dockValue = u(dock);
    const boatValue = concentration('smooth', departure, 0, 0);
    const curve = path(gridX.map(position => [x(position), y(u(position))]));
    const dockX = x(dock);
    const boatX = x(boat);
    const stops = gridX.map((position, i) => `<stop offset="${i / (gridX.length - 1)}" stop-color="var(--dye)" stop-opacity="${u(position)}"/>`).join('');
    const flow = b === 0 ? '靜水' : b > 0 ? '水往右流 →' : '← 水往左流';
    view.drawing.innerHTML = svg(315, '上方是河面和兩位觀察者，下方曲線顯示相同位置的濃度。', `
      <defs>
        <linearGradient id="observer-dye">${stops}</linearGradient>
        <clipPath id="river-bank"><path d="M34 38Q109 41 158 35T279 38T407 37T549 34V110Q503 114 461 111T334 110T211 114T94 111L34 114Z"/></clipPath>
      </defs>
      ${label(34, 23, '河面')}${label(549, 23, flow, 'class="label" text-anchor="end"')}
      <g clip-path="url(#river-bank)">
        <rect x="34" y="30" width="515" height="87" fill="var(--water)"/>
        <path d="M42 52q14 -4 31 0m39 3q11 -4 24 0m72 -5q16 -3 28 0m62 54q14 -4 28 0m87 -48q15 -3 27 0m47 45q16 -4 31 0M46 99q12 -3 23 0m69 2q20 -4 36 0m83 -47q12 -3 23 0m87 2q10 -2 20 0" fill="none" stroke="var(--wave)" stroke-width="2" stroke-linecap="round"/>
        <rect x="34" y="63" width="515" height="36" fill="url(#observer-dye)"/>
      </g>
      <path d="M${dockX - 6} 32v38h12V32Z" fill="var(--fill-warm)" stroke="${ink.shore}" stroke-width="1.8"/>
      <path d="M${dockX - 5} 40h10m-10 8h10m-10 8h10m-10 8h10" stroke="${ink.shore}" stroke-width="1"/>
      ${vessel(boatX, 96, b)}
      ${yGrid(y, [0, 0.5, 1], '濃度 u')}
      ${xAxis(x, [-6, -4, -2, 0, 2, 4, 6], 283, 'x')}
      <path d="${curve}L549,283H34Z" fill="${ink.boat}" opacity=".12"/>
      <path d="${curve}" class="plot-line" stroke="${ink.boat}" stroke-width="3"/>
      ${line(dockX, 72, dockX, y(dockValue), `stroke="${ink.shore}" stroke-dasharray="4 4" opacity=".68"`)}
      ${line(boatX, 94, boatX, y(boatValue), `stroke="${ink.boat}" stroke-dasharray="3 4" opacity=".66"`)}
      ${symbol(dockX, 72, ink.shore, true)}${symbol(boatX, 94, ink.boat)}
      ${symbol(dockX, y(dockValue), ink.shore, true, 6)}${symbol(boatX, y(boatValue), ink.boat, false, 5)}
    `);
    view.text({time: number(t), speed: number(b), shore: reading(dockValue), boat: reading(boatValue)});
    view.formula('shore-x', '固定在 ', ['x=' + texNumber(dock, 2)]);
    view.formula('boat-x', ['x_0+bt=' + texNumber(boat, 2)]);
    view.formula('observer-formula', ['u(x,t)=e^{-(x-bt)^2}'], '。這一刻 ',
      ['bt=' + texNumber(b * t, 2)], '，小船的出發位置 ', ['x_0=' + texNumber(departure, 2)], '。');
  }

  function stop() {
    cancelAnimationFrame(request);
    request = 0;
    play.textContent = time.valueAsNumber >= frameLimit ? '重播' : '播放';
  }

  function advance(now) {
    if (previous) clock = Math.min(frameLimit, clock + 0.85 * Math.min(now - previous, 70) / 1000);
    previous = now;
    const old = time.value;
    time.value = clock.toFixed(2);
    if (time.value !== old) draw();
    if (clock >= frameLimit) stop();
    else request = requestAnimationFrame(advance);
  }

  play.addEventListener('click', () => {
    if (request) { stop(); return; }
    if (time.valueAsNumber >= frameLimit) time.value = '0';
    draw();
    clock = time.valueAsNumber;
    previous = 0;
    play.textContent = '暫停';
    request = requestAnimationFrame(advance);
  });
  time.addEventListener('input', () => { stop(); draw(); });
  speed.addEventListener('input', draw);
  draw();
}

function trace() {
  const view = scene('trace-lab');
  const position = view.root.querySelector('#trace-position');
  const time = view.root.querySelector('#trace-time');
  const chart = view.drawing;
  const b = 1.2;
  const x = scale(-8, 8, 34, 549);
  const y = scale(0, 2.5, 232, 36);
  const square = 'fill="var(--chart)" stroke="var(--shore)" stroke-width="2.5"';
  let pointer = null;

  function draw() {
    const t = time.valueAsNumber;
    const finish = position.valueAsNumber;
    const foot = characteristic(finish, -b, t);
    const value = concentration('smooth', finish, b, t);
    const shade = `<rect x="${x(-4)}" y="36" width="${x(4) - x(-4)}" height="196" fill="var(--water)" opacity=".46"/>`;
    const lines = grid(-11, 8, 19).map(a =>
      line(x(a), y(0), x(characteristic(a, b, 2.5)), y(2.5), 'stroke="var(--track)" opacity=".66"')).join('');
    const initialLine = line(x(foot), y(0), x(finish), y(t), `stroke="${ink.boat}" stroke-width="3.6"`);
    const marks = t === 0
      ? `<circle cx="${x(foot)}" cy="${y(0)}" r="7" ${square}/>${symbol(x(finish), y(t), ink.boat, false, 4)}`
      : symbol(x(foot), y(0), ink.shore, true, 7) + symbol(x(finish), y(t), ink.boat, false, 7);
    chart.innerHTML = cutout('trace-window', 34, 36, 515, 196) + shade + yGrid(y, [0, 1, 2, 2.5], '時間 t') +
      xAxis(x, [-8, -6, -4, -2, 0, 2, 4, 6, 8], 232, 'x') +
      `<g clip-path="url(#trace-window)">${lines}</g>` + initialLine + marks +
      label(549, 24, '透過特徵線往回找', 'class="label boat-ink label-accent" text-anchor="end"') +
      label(34, 289, 't = 0 的初始平面');
    view.text({time: number(t), position: number(finish), initial: reading(value), current: reading(value)});
    view.formula('foot', ['(' + texNumber(foot, 2) + ',0)']);
    view.formula('end', ['(' + texNumber(finish, 2) + ',' + texNumber(t, 2) + ')']);
    view.formula('trace-formula', '點選淺綠區，或用兩把尺選點。流速 ', ['b=1.2'], '，出發位置 ',
      ['x-tb=' + texNumber(foot, 2)], '。');
  }

  function coordinates(event) {
    const screen = chart.getScreenCTM();
    return screen ? new DOMPoint(event.clientX, event.clientY).matrixTransform(screen.inverse()) : null;
  }

  function choose(point) {
    position.value = clamp((point.x - 34) * 16 / 515 - 8, -4, 4).toString();
    time.value = clamp((232 - point.y) * 2.5 / 196, 0, 2.5).toString();
    draw();
  }

  chart.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const point = coordinates(event);
    if (!point || point.x < x(-4) || point.x > x(4) || point.y < y(2.5) || point.y > y(0)) return;
    pointer = event.pointerId;
    chart.setPointerCapture(pointer);
    choose(point);
  });
  chart.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer) return;
    const point = coordinates(event);
    if (point) choose(point);
  });
  chart.addEventListener('lostpointercapture', () => { pointer = null; });
  position.addEventListener('input', draw);
  time.addEventListener('input', draw);
  draw();
}

function jump() {
  const view = scene('jump-lab');
  const time = view.root.querySelector('#jump-time');
  const x = scale(-2, 5, 34, 549);
  const y = scale(0, 1, 158, 52);

  function draw() {
    const t = time.valueAsNumber;
    const left = characteristic(-1, 1, t);
    const right = characteristic(1, 1, t);
    const floors = `M34,158H${x(left)} M${x(right)},158H549`;
    const edges = [left, right].map(edge => line(x(edge), 52, x(edge), 158, `stroke="${ink.boat}" stroke-dasharray="3 5" opacity=".7"`) +
      `<circle cx="${x(edge)}" cy="158" r="5" fill="var(--chart)" stroke="${ink.boat}" stroke-width="2"/>` +
      symbol(x(edge), 52, ink.boat, false, 6)).join('');
    view.drawing.innerHTML = svg(191, '初始階梯的虛線與目前階梯的實線。空心和實心端點標出跳躍。',
      yGrid(y, [0, 1], '濃度 u') + xAxis(x, [-2, -1, 0, 1, 2, 3, 4, 5], 158, 'x') + `
      <rect x="${x(left)}" y="52" width="${x(right) - x(left)}" height="106" fill="${ink.boat}" opacity=".12"/>
      <path d="M${x(-1)},158V52H${x(1)}V158" class="plot-line" stroke="${ink.shore}" stroke-width="2" stroke-dasharray="5 5"/>
      <path d="${floors} M${x(left)},52H${x(right)}" class="plot-line" stroke="${ink.boat}" stroke-width="3"/>
      ${edges}${label(549, 25, '橘虛線：初始形狀', 'class="label shore-ink" text-anchor="end"')}
    `);
    view.text({time: number(t)});
    view.formula('jump-formula', ['b=1'], '。此刻 ',
      [texNumber(left, 2) + '\\le x\\le ' + texNumber(right, 2)],
      ' 的濃度是 1，其他地方是 0。實心點是界面上採用的值。');
  }
  time.addEventListener('input', draw);
  draw();
}

function sources() {
  const view = scene('source-lab');
  const time = view.root.querySelector('#source-time');
  const strength = view.root.querySelector('#source-strength');
  const departure = -1;
  const station = scale(-1, 4, 34, 549);
  const x = scale(0, 5, 34, 549);
  const y = scale(0, 2, 251, 116);
  const pipes = [{start: 0, weight: 1, color: ink.shore}, {start: 2, weight: 0.6, color: ink.boat}];

  function draw() {
    const t = time.valueAsNumber;
    const a = strength.valueAsNumber;
    const boat = characteristic(departure, 1, t);
    const initial = concentration('smooth', departure, 0, 0);
    const parts = pipes.map(({start, weight}) => a * weight * readSource({x: boat - start, t}, true).added);
    const added = parts[0] + parts[1];
    const activeRate = a * (rate(boat) + 0.6 * rate(boat - 2));
    const pipeArt = pipes.map(({start, color}, i) => `
      <rect x="${station(start)}" y="30" width="103" height="36" fill="${color}" opacity="${0.10 + a * 0.13}"/>
      ${label(station(start + 0.5), 23, `染料源 ${i + 1}`, `class="label label-accent ${i ? 'boat-ink' : 'shore-ink'}" text-anchor="middle"`)}
    `).join('');
    const areas = pipes.map(({start, weight, color}) => {
      const enter = start - departure;
      const leave = enter + 1;
      const end = clamp(t, enter, leave);
      const traceRate = s => [x(s), y(a * weight * rate(s - enter))];
      const outline = path(grid(enter, leave, 28).map(traceRate));
      const filled = path(grid(enter, end, 28).map(traceRate));
      return `<path d="${filled}L${x(end)},251H${x(enter)}Z" fill="${color}" opacity=".31"/>
        <path d="${outline}" stroke="${color}" stroke-width="2.7" class="plot-line"/>`;
    }).join('');
    view.drawing.innerHTML = svg(282, '上方小船通過兩段染料源。下方的速率曲線下，著色面積就是已增加的濃度。', `
      <rect x="34" y="30" width="515" height="36" rx="4" fill="var(--water)"/>
      ${pipeArt}${label(549, 23, '河面', 'class="label" text-anchor="end"')}
      ${vessel(station(boat), 50)}
      ${yGrid(y, [0, 1, 2], '新增速率')}${xAxis(x, [0, 1, 2, 3, 4, 5], 251, 's')}
      ${areas}${line(x(t), 67, x(t), 251, 'class="axis" stroke-dasharray="4 5"')}
      ${symbol(x(t), y(activeRate), ink.boat, false, 5)}
    `);
    view.text({time: number(t), strength: number(a), initial: reading(initial), added: reading(added), total: reading(initial + added)});
    view.formula('source-formula', '船在 ', ['x=' + texNumber(boat, 2)],
      '。第一處已加 ', [texNumber(parts[0])], '，第二處已加 ', [texNumber(parts[1])],
      '。此刻新增速率 ', [texNumber(activeRate)], '。');
  }
  time.addEventListener('input', draw);
  strength.addEventListener('input', draw);
  draw();
}

function collision() {
  const view = scene('collision-lab');
  const time = view.root.querySelector('#collision-time');
  const critical = view.root.querySelector('[data-critical]');
  const tMax = 1.7;
  const x = scale(-2.6, 5.7, 34, 549);
  const y = scale(0, tMax, 258, 39);
  const g = a => 2 - Math.tanh(a);
  const follow = (a, t) => characteristic(a, g(a), t);
  const a = 0.75;
  const meeting = a / Math.tanh(a);

  function draw() {
    const t = time.valueAsNumber;
    const pastCritical = t > 1;
    const solidEnd = Math.min(t, 1);
    const paths = grid(-2.5, 2.5, 20).map(start => ({start, color: ink.track, width: 1, opacity: 0.72}));
    const selected = [{start: -a, color: ink.boat, width: 3.1, opacity: 1}, {start: a, color: ink.shore, width: 3.1, opacity: 1}];
    const lines = [...paths, ...selected].map(({start, color, width, opacity}) => {
      const style = `stroke="${color}" stroke-width="${width}" opacity="${opacity}"`;
      const solid = line(x(start), y(0), x(follow(start, solidEnd)), y(solidEnd), style);
      const dashed = pastCritical ? line(x(follow(start, 1)), y(1), x(follow(start, t)), y(t), `${style} stroke-dasharray="5 5"`) : '';
      return solid + dashed;
    }).join('');
    const crossing = t >= meeting ? `<circle cx="${x(2 * meeting)}" cy="${y(meeting)}" r="8" fill="none" stroke="var(--ink)" stroke-width="2"/>` : '';
    const status = t < 1 ? '交叉前：每個時空點只對應一個出發位置。'
      : t === 1 ? '臨界時間：a = 0 的解失去有限斜率。'
        : t < meeting ? '虛線是形式延拓。原點附近已折回，著色的兩條線還在接近。'
          : '黑圈標出兩條線的交點。虛線給同一點不同濃度，無法一起定義單值解。';
    view.drawing.innerHTML = svg(292, '實線表示臨界時間之前的特徵線，虛線是臨界時間以後的形式延拓。',
      cutout('collision-window', 34, 39, 515, 219) +
      `<rect x="34" y="39" width="515" height="${y(1) - 39}" fill="var(--shore)" opacity=".07"/>` +
      yGrid(y, [0, 0.5, 1, 1.5], '時間 t') + xAxis(x, [-2, -1, 0, 1, 2, 3, 4, 5], 258, 'x') +
      line(34, y(1), 549, y(1), `stroke="${ink.shore}" opacity=".57" stroke-dasharray="4 4"`) +
      label(549, y(1) - 10, '臨界時間', 'class="label shore-ink" text-anchor="end"') +
      `<g clip-path="url(#collision-window)">${lines}${crossing}</g>` +
      symbol(x(follow(-a, t)), y(t), ink.boat, false, 6) + symbol(x(follow(a, t)), y(t), ink.shore, true, 6));
    view.text({time: number(t)});
    view.formula('back', ['x=' + texNumber(follow(-a, t), 2)]);
    view.formula('front', ['x=' + texNumber(follow(a, t), 2)]);
    view.formula('back-speed', '初始濃度、速度皆為 ', [texNumber(g(-a))]);
    view.formula('front-speed', '初始濃度、速度皆為 ', [texNumber(g(a))]);
    if (t === 1) view.formula('collision-status', '臨界時間。', ['a=0'], ' 的解失去有限斜率。');
    else view.formula('collision-status', status);
  }
  time.addEventListener('input', draw);
  critical.addEventListener('click', () => { time.value = '1'; draw(); });
  draw();
}

renderDocumentMath();
observers();
trace();
jump();
sources();
collision();
