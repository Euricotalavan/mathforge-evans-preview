import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, tau, lin, show, stroke, line, dot, text, title, svg, polar, dashed, arrow, plate, graph} from '../figures.js';
import {distance, circlePoint, inverse, diskPotentials, diskWall, mirrorPotentials, intervalSolution, halfKernel, halfTemperature, diskKernel, diskTemperature, angularAverage} from './model.js';

renderDocumentMath();

const lab = id => plate(id, renderSegments);
const fill = color => 'fill="' + color + '"';
const ring = (x, y, r, color) => dot(x, y, r, fill('none') + ' ' + stroke(color, 1.6));
const pin = (p, color, label, dx = 9, dy = -10) =>
  dot(...p, 6, fill(color) + ' stroke="var(--paper)" stroke-width="1.5"') + text(p[0] + dx, p[1] + dy, label, fill(ink));
const deg = a => Math.round((a * 360 / tau + 360) % 360);
const radians = d => d * tau / 360;
const format = x => texNumber(Math.abs(x) < 1e-12 ? 0 : x, 5);
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const angleTicks = [[0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π'], [3 * Math.PI / 2, '3π/2'], [tau, '2π']];
const intervalTicks = [[0, '0'], [.25, '¼'], [.5, '½'], [.75, '¾'], [1, '1']];
const angleLabel = a => show(a) + '°';
const viewDisk = {cx: 180, cy: 148, radius: 101};
const diskXY = ([x, y], {cx, cy, radius} = viewDisk) => [cx + x * radius, cy - y * radius];
const diskCoords = ([x, y], {cx, cy, radius} = viewDisk) => [(x - cx) / radius, (cy - y) / radius];
const fromSliders = (f, r, a) => circlePoint(f.number(r), radians(f.number(a)));
const change = (f, key, value) => { f.control(key).value = value; };
const dragPolar = (f, r, a, [x, y]) => {
  change(f, r, Math.hypot(x, y));
  change(f, a, deg(Math.atan2(y, x)));
};
const systemSvg = (w, h, name, art) =>
  svg(w, h, name, art).replace('<svg class="', '<svg data-system class="gf-system ');

// The wrapper keeps pointer capture while its SVG geometry is redrawn.
function drag(figure, choose, move) {
  const wrapper = figure.el('drawing');
  let active;
  function coordinates(event) {
    const frame = wrapper.querySelector('svg[data-system]');
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(frame.getScreenCTM().inverse());
    return [point.x, point.y];
  }
  wrapper.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.target.closest('svg[data-system]') || active) return;
    const point = coordinates(event);
    const target = choose(point);
    if (!target) return;
    active = {id: event.pointerId, target};
    wrapper.setPointerCapture(event.pointerId);
    move(target, point);
  });
  wrapper.addEventListener('pointermove', event => {
    if (active?.id === event.pointerId) move(active.target, coordinates(event));
  });
  wrapper.addEventListener('lostpointercapture', () => { active = undefined; });
}

const canvas = document.createElement('canvas');
const pixels = 112;
canvas.width = canvas.height = pixels;
const context = canvas.getContext('2d');
const fieldImage = context.createImageData(pixels, pixels);
function field(cx, cy, w, h, value) {
  for (let i = 0; i < pixels; i++) {
    for (let j = 0; j < pixels; j++) {
      const offset = (i * pixels + j) * 4;
      const z = value(2 * (j + .5) / pixels - 1, 1 - 2 * (i + .5) / pixels);
      const t = Number.isNaN(z) ? 0 : clamp(Math.abs(z) * 2.65, 0, 1);
      const shade = z >= 0 ? [185, 93, 46] : [52, 111, 151];
      fieldImage.data[offset] = 240 + (shade[0] - 240) * t;
      fieldImage.data[offset + 1] = 246 + (shade[1] - 246) * t;
      fieldImage.data[offset + 2] = 232 + (shade[2] - 232) * t;
      fieldImage.data[offset + 3] = Number.isNaN(z) ? 0 : 255;
    }
  }
  context.putImageData(fieldImage, 0, 0);
  return `<image x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" href="${canvas.toDataURL()}" preserveAspectRatio="none"/>`;
}

function wallTrace(source, mark) {
  return graph({heading: '沿圓周讀位勢', xDomain: [0, tau], yDomain: [-.15, .49], xticks: angleTicks,
    yticks: [-.1, 0, .2, .4], curves: [[a => diskWall(source, a).free, warm], [a => diskWall(source, a).fix, blue, true],
      [a => diskWall(source, a).green, teal]],
    marks: mark === undefined ? [] : [[mark, diskWall(source, mark).free, warm], [mark, 0, teal]]});
}

{
  const f = lab('wall');
  function draw() {
    const r = f.number('r'), a = f.number('angle'), mode = f.control('mode').value;
    const source = fromSliders(f, 'r', 'angle');
    const {cx, cy, radius} = viewDisk;
    const boundary = diskWall(source, radians(a));
    const diagram = field(cx, cy, 2 * radius, 2 * radius, (x, y) => {
      if (x * x + y * y > 1) return NaN;
      const p = diskPotentials(source, [x, y]);
      return mode === 'both' ? p.green : p[mode];
    }) + ring(cx, cy, radius, ink) + pin(diskXY(source), warm, 'x');
    f.draw(systemSvg(360, 270, '圓盤位勢，可拖動源點', title(22, '點源與零度牆') + diagram), wallTrace(source));
    f.values({r: show(r), angle: angleLabel(a)});
    f.math('牆上離源點最近的位置為 ', [String.raw`\Phi=${format(boundary.free)},\quad\phi^x=${format(boundary.fix)}`], '，', ['G=0']);
  }
  f.watch(draw);
  drag(f, () => 'source', (_, p) => { dragPolar(f, 'r', 'angle', diskCoords(p)); draw(); });
}

{
  const f = lab('assembly');
  f.watch(() => {
    const q = f.number('q'), left = f.number('left'), right = f.number('right'), x = f.number('x');
    const sample = s => intervalSolution(q, left, right, s);
    const {source, boundary, total} = sample(x);
    f.draw(graph({heading: '固定兩端的棒', width: 550, height: 238, xDomain: [0, 1], yDomain: [-5.2, 5.2],
      xticks: intervalTicks, yticks: [-4, -2, 0, 2, 4],
      curves: [[t => sample(t).source, warm], [t => sample(t).boundary, blue], [t => sample(t).total, teal]],
      marks: [[x, source, warm], [x, boundary, blue], [x, total, teal]],
      extras: (sx, _sy, top, bottom) => line(sx(x), top, sx(x), bottom, dashed())}));
    f.values({q: show(q), left: show(left), right: show(right), x: show(x)});
    f.math('在 ', [`x=${format(x)}`], '，',
      [String.raw`u_{\mathrm{src}}=${format(source)}`], '、', [String.raw`u_{\partial}=${format(boundary)}`], '，相加為 ', [`u=${format(total)}`], '。');
  });
}

{
  const f = lab('swap');
  const box = {cx: 280, cy: 155, radius: 113};
  function draw() {
    const x = fromSliders(f, 'rx', 'ax'), y = fromSliders(f, 'ry', 'ay');
    const [a, b] = [diskXY(x, box), diskXY(y, box)];
    const sep = distance(x, y);
    const radius = box.radius * Math.min(.22, sep / 3, (1 - Math.max(Math.hypot(...x), Math.hypot(...y))) / 2);
    let art = title(22, '從同一塊區域挖出兩個小洞') +
      dot(box.cx, box.cy, box.radius, fill('var(--water)') + ' ' + stroke(ink, 1.5));
    if (radius > 1) {
      for (const [p, color] of [[a, warm], [b, blue]]) {
        art += dot(...p, radius, fill('var(--paper)') + ' ' + stroke(color, 1.3));
        for (const theta of [.65, 2.9, 4.6]) art += arrow(polar(...p, radius + 9, theta), polar(...p, Math.max(radius - 5, 1), theta), color);
      }
    }
    art += pin(a, warm, 'x') + pin(b, blue, 'y', -17, 19);
    f.draw(systemSvg(560, 282, '兩個奇異小球與指向各自球心的外法向量', art));
    f.values({rx: show(f.number('rx')), ry: show(f.number('ry')), ax: angleLabel(f.number('ax')), ay: angleLabel(f.number('ay'))});
    if (sep < 1e-10) f.math('兩點重合。請把兩點分開，對稱公式比較的是相異位置。');
    else f.math([`G(x,y)=${format(diskPotentials(x, y).green)}`], '，', [`G(y,x)=${format(diskPotentials(y, x).green)}`]);
  }
  f.watch(draw);
  f.control('flip').addEventListener('click', () => {
    const [r, a] = [f.number('rx'), f.number('ax')];
    change(f, 'rx', f.number('ry'));
    change(f, 'ax', f.number('ay'));
    change(f, 'ry', r);
    change(f, 'ay', a);
    draw();
  });
  drag(f, p => distance(p, diskXY(fromSliders(f, 'rx', 'ax'), box)) <= distance(p, diskXY(fromSliders(f, 'ry', 'ay'), box)) ? 'x' : 'y',
    (key, p) => { dragPolar(f, 'r' + key, 'a' + key, diskCoords(p, box)); draw(); });
}

{
  const f = lab('mirror');
  const x = lin(-2, 2, 28, 332), y = lin(-1.7, 1.7, 260, 48);
  function draw() {
    const s = f.number('s'), h = f.number('h'), probe = f.number('y'), mode = f.control('mode').value;
    const potential = (a, b) => {
      const {free, fix, green} = mirrorPotentials(s, h, a, b);
      return mode === 'free' ? free : mode === 'fix' ? -fix : green;
    };
    const a = [x(s), y(h)], b = [x(s), y(-h)], p = [x(probe), y(0)];
    const scene = title(24, '鏡像點與牆面的讀數') +
      field(180, (y(0) + y(1.7)) / 2, 304, y(0) - y(1.7), (u, v) => potential(2 * u, .85 * (v + 1))) +
      line(x(-2), y(0), x(2), y(0), stroke(ink, 1.6)) + text(294, y(0) + 18, '牆面') +
      line(...a, ...p, dashed(warm)) + line(...b, ...p, dashed(blue)) +
      [-1.6, -.8, 0, .8, 1.6].map(t => dot(x(t), y(0), 2.4, fill(gray))).join('') +
      pin(a, warm, 'x') + pin(b, blue, 'x*') + pin(p, teal, 'y', -12, -11);
    const chart = graph({heading: '沿著平牆讀位勢', xDomain: [-2, 2], yDomain: [-.44, .44],
      xticks: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']], yticks: [-.4, -.2, 0, .2, .4],
      curves: [[u => potential(u, 0), mode === 'free' ? warm : mode === 'fix' ? blue : teal]], marks: [[probe, potential(probe, 0), teal]]});
    f.draw(systemSvg(360, 273, '平牆上的源點及它的鏡像，可拖動源點和牆面讀數', scene), chart);
    f.values({s: show(s), h: show(h), y: show(probe)});
    const result = mirrorPotentials(s, h, probe, 0);
    f.math([`|y-x|=|y-x^*|=${format(result.direct)}`], '。兩個基本解各為 ',
      [format(result.free)], '，相減得 ', ['G=0']);
  }
  f.watch(draw);
  drag(f, p => Math.abs(p[1] - y(0)) < 13 ? 'probe' : p[1] < y(0) ? 'source' : null,
    (key, [x0, y0]) => {
      const s = lin(28, 332, -2, 2)(x0);
      if (key === 'probe') change(f, 'y', s);
      else {
        change(f, 's', s);
        change(f, 'h', lin(260, 48, -1.7, 1.7)(y0));
      }
      draw();
    });
}

{
  const f = lab('half');
  f.watch(() => {
    const x = f.number('x'), h = f.number('h'), a = f.number('a'), center = f.number('center');
    const shape = f.control('shape').value;
    const g = s => halfTemperature(shape, a, s - center);
    const weight = s => halfKernel(h, s - x);
    const maxWeight = weight(x);
    const plot = (heading, yMax, fn, color, yticks) => graph({heading, xDomain: [-8, 8], yDomain: [0, yMax],
      xticks: [[-8, '−8'], [-4, '−4'], [0, '0'], [4, '4'], [8, '8']], yticks,
      height: 185, curves: [[fn, color]], extras: (sx, _sy, top, bottom) => line(sx(x), top, sx(x), bottom, dashed())});
    const kernel = plot('Poisson 權重 P · 全線積分為 1', maxWeight * 1.12, weight, teal, [0, maxWeight]);
    f.draw(...(f.control('view').value === 'kernel' ? [kernel] : [kernel,
      plot('牆面溫度 g · 同一位置橫軸', 34, g, warm, [0, 16, 32]),
      plot('加權後 Pg · 另用縱軸單位', (18 + a) * maxWeight * 1.12, s => g(s) * weight(s), blue, [0, (18 + a) * maxWeight])]));
    f.values({x: show(x), h: show(h), a: show(a), center: show(center)});
    const delta = center < 0 ? `s+${format(-center)}` : `s-${format(center)}`;
    const mode = shape === 'wave' ? String.raw`\cos(${delta})` : String.raw`\frac{1}{1+(${delta})^2}`;
    f.math([`g(s)=18+${format(a)}${mode}`], '；整條牆的加權溫度 ',
      [`u(${format(x)},${format(h)})=${format(halfTemperature(shape, a, x - center, h))}`]);
  });
}

{
  const f = lab('invert');
  const box = {cx: 176, cy: 148, radius: 82};
  function draw() {
    const r = f.number('r'), angle = f.number('angle'), wallAngle = radians(f.number('y'));
    const source = fromSliders(f, 'r', 'angle'), image = inverse(source), wall = circlePoint(1, wallAngle);
    const origin = [box.cx, box.cy], p = diskXY(source, box), w = diskXY(wall, box);
    let art = title(18, '圓內點、圓外反演點與牆') + ring(...origin, box.radius, ink) + dot(...origin, 3, fill(gray));
    if (image) {
      const ray = Math.hypot(...image);
      const endpoint = diskXY(circlePoint(Math.min(ray, 1.42), radians(angle)), box);
      art += line(...origin, ...endpoint, dashed(gray)) + line(...p, ...w, dashed(warm));
      art += ray <= 1.42
        ? line(...endpoint, ...w, dashed(blue)) + pin(endpoint, blue, 'x*', -17, 19)
        : arrow(p, endpoint, blue) + text(20, 282, '藍箭頭指向畫框外的反演點');
    }
    art += pin(p, warm, 'x', -16, -11) + pin(w, teal, 'y');
    const v = diskWall(source, wallAngle);
    f.draw(systemSvg(360, 298, '球面反演，可拖動源點或圓周讀數點', art), wallTrace(source, wallAngle));
    f.values({r: show(r), angle: angleLabel(angle), y: angleLabel(f.number('y'))});
    if (!image) f.math('源在圓心，沒有有限反演點。修正項是常數 ', [String.raw`\Phi(1)=0`], '，整圈仍有 ', ['G=0']);
    else f.math([String.raw`|x|=${format(r)},\quad |x^*|=${format(1 / r)}`], '，乘積為 1。 ',
      [`|y-x|=${format(v.direct)}`], '，', [`|x||y-x^*|=${format(v.scaled)}`], '。在綠點 ', [`G=${format(v.green)}`]);
  }
  f.watch(draw);
  drag(f, p => distance(p, diskXY(circlePoint(1, radians(f.number('y'))), box)) < 17 ? 'wall' : 'source',
    (key, p) => {
      const [x, y] = diskCoords(p, box);
      if (key === 'wall') change(f, 'y', deg(Math.atan2(y, x)));
      else dragPolar(f, 'r', 'angle', [x, y]);
      draw();
    });
}

{
  const f = lab('ball');
  function draw() {
    const r = f.number('r'), angle = f.number('angle'), c = f.number('c'), a = f.number('a'), b = f.number('b');
    const beta = radians(angle), g = theta => diskTemperature(c, a, b, 1, theta);
    const kernel = theta => diskKernel(r, theta - beta), weighted = theta => g(theta) * kernel(theta);
    const exact = diskTemperature(c, a, b, r, beta), numeric = angularAverage(weighted), mass = angularAverage(kernel);
    const {cx, cy, radius} = viewDisk;
    const maxWeight = kernel(beta);
    let art = title(22, '牆面溫度與觀察點') + ring(cx, cy, radius, gray);
    for (let i = 0; i < 120; i++) {
      const theta = tau * i / 120, theta1 = tau * (i + 1.04) / 120;
      const p = polar(cx, cy, radius, theta), q = polar(cx, cy, radius, theta1);
      const heat = clamp((g(theta) - 5) / 33, 0, 1);
      art += line(...p, ...q, stroke(`hsl(${210 - 187 * heat} 56% 46%)`, 7));
      if (i % 3 === 0) {
        const magnitude = 3 + 22 * kernel(theta) / maxWeight;
        art += line(...polar(cx, cy, radius - 7, theta), ...polar(cx, cy, radius - 7 - magnitude, theta), stroke(teal, 1.5));
      }
    }
    art += pin(diskXY(fromSliders(f, 'r', 'angle')), teal, 'x', -17, 19);
    const plots = [
      ['圓周溫度 g', 42, g, warm], ['Poisson 權重 P', maxWeight * 1.14, kernel, teal],
      ['加權後 Pg', (c + Math.abs(a) + Math.abs(b)) * maxWeight * 1.14, weighted, blue],
    ].map(([heading, top, fn, color]) => graph({heading, xDomain: [0, tau], yDomain: [0, top],
      xticks: angleTicks, yticks: [0, top / 2], height: 128, curves: [[fn, color]]}));
    f.draw(systemSvg(360, 272, '帶有 Poisson 權重的圓形牆，可拖動觀察點', art), '<div class="gf-stack">' + plots.join('') + '</div>');
    f.values({r: show(r), angle: angleLabel(angle), c: show(c), a: show(a), b: show(b)});
    f.math('解析溫度 ', [`u(x)=${format(exact)}`], '；圓周積分約 ', [format(numeric)],
      '；權重積分約 ', [format(mass)], '；距牆 ', [format(1 - r)]);
  }
  f.watch(draw);
  f.control('home').addEventListener('click', () => { change(f, 'r', 0); draw(); });
  drag(f, () => 'probe', (_, p) => { dragPolar(f, 'r', 'angle', diskCoords(p)); draw(); });
}
