
import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, seq, show, stroke, line, dot, text, title, path, svg, dashed, plate, graph} from '../figures.js';
import {routePresets, routeCost, variationPath, variationAction, variationSlope, stationaryOscillator} from './model.js';

renderDocumentMath();
const value = (name, x) => [name + '=' + texNumber(x, 4)];
const ticks = values => values.map(x => [x, show(x)]);
const time = ticks([0, .5, 1]);

{
  const f = plate('route', renderSegments);
  const preset = f.control('preset');
  const drawing = f.el('drawing');
  const keys = ['x1', 'y1', 'x2', 'y2'];
  const point = ([x, y]) => [47 + 275 * x, 126 - 85 * y];
  const fixed = [[0, 0], [1, 0]];
  let controls = routePresets.steady.map(p => [...p]);
  let activePoint = null;

  function draw() {
    const points = [fixed[0], ...controls, fixed[1]];
    const {length, squareIntegral, action, speeds, dt} = routeCost(points, 3);
    const course = title(30, '從起點到終點 · 拖曳控制點') +
      line(...point(fixed[0]), ...point(fixed[1]), dashed(gray)) +
      path(points.map(point), stroke(teal, 3)) +
      fixed.map(p => dot(...point(p), 5, 'fill="' + teal + '"')).join('') +
      text(47, 211, '起點', 'text-anchor="middle"') + text(322, 211, '終點', 'text-anchor="middle"') +
      controls.map((p, i) => {
        const [x, y] = point(p);
        return dot(x, y, 13, 'class="hj-handle" fill="transparent" data-route-point="' + i + '"') +
          dot(x, y, 7, 'fill="' + warm + '" pointer-events="none"') +
          text(x + (i === 0 ? -13 : 13), y - 12, String(i + 1), 'text-anchor="middle" pointer-events="none"');
      }).join('');
    const speedPlot = graph({heading:'途中時刻 s · 速度大小', xDomain:[0, 3], yDomain:[0, 2],
      xticks:ticks([0, 1, 2, 3]), yticks:[0, .5, 1, 1.5, 2], curves:[],
      extras:(X,Y) => {
        const steps = speeds.flatMap((speed, i) => [[X(i * dt),Y(speed)],[X((i + 1) * dt),Y(speed)]]);
        return path(steps, stroke(blue, 2.8));
      }});
    f.draw(svg(360,235,'城市間路線和兩個控制點',course),speedPlot);
    f.values(Object.fromEntries(keys.map((key, i) => [key, show(controls.flat()[i])])));
    f.math('路長 ',value('\\ell',length),' · 速度平方積分 ',value('\\int_0^3|\\dot w|^2\\,ds',squareIntegral),' · 作用量 ',value('I',action),'。');
  }

  function syncSliders() {
    controls.flat().forEach((coordinate, index) => { f.control(keys[index]).value = String(coordinate); });
  }

  preset.addEventListener('input', () => {
    if (preset.value !== 'custom') controls = routePresets[preset.value].map(p => [...p]);
    syncSliders();
    draw();
  });
  keys.forEach((key, i) => f.control(key).addEventListener('input', () => {
    controls[Math.floor(i / 2)][i % 2] = f.number(key);
    preset.value = 'custom';
    draw();
  }));

  drawing.addEventListener('pointerdown', event => {
    const point = event.target.closest('[data-route-point]');
    if (!point || activePoint !== null || event.button !== 0) return;
    activePoint = {index:Number(point.dataset.routePoint), pointer:event.pointerId};
    drawing.setPointerCapture(event.pointerId);
  });
  drawing.addEventListener('pointermove', event => {
    if (activePoint?.pointer !== event.pointerId) return;
    const svg = drawing.querySelector('svg');
    const local = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const clamp = (value,lo,hi) => Math.max(lo,Math.min(hi,Math.round(value * 100) / 100));
    controls[activePoint.index] = [clamp((local.x - 47) / 275,0,1),clamp((126 - local.y) / 85,-.8,.8)];
    preset.value = 'custom';
    syncSliders();
    draw();
  });
  drawing.addEventListener('lostpointercapture', event => {
    if (activePoint?.pointer === event.pointerId) activePoint = null;
  });
  draw();
}

{
  const f = plate('variation', renderSegments);
  f.el('zero').addEventListener('click', () => {
    f.control('eps').value = '0';
    f.control('eps').dispatchEvent(new Event('input'));
  });
  f.watch(() => {
    const a = f.number('amp'), epsilon = f.number('eps'), j = Number(f.control('mode').value);
    const cost = e => variationAction(a,e,j);
    const slope = variationSlope(a,j);
    const bottom = Math.min(0,cost(0) - .72 * Math.abs(slope));
    const top = Math.max(cost(-.72),cost(.72),cost(0) + .72 * Math.abs(slope)) * 1.09;
    f.draw(graph({heading:'原路徑 · 擾動方向 · 擾動後',xDomain:[0,1],yDomain:[-1.42,1.42],
      xticks:time,yticks:[-1,0,1],curves:[
        [s=>variationPath(s,a,0,j),gray,true], [s=>.42 * Math.sin(j * Math.PI * s),blue,true],
        [s=>variationPath(s,a,epsilon,j),teal],
      ]}),
    graph({heading:'擾動量 ε · 作用量',xDomain:[-.72,.72],yDomain:[bottom,top],xticks:ticks([-.7,0,.7]),
      yticks:[0,1,2,3,4,5,6].filter(y=>y>=bottom&&y<=top),curves:[[e=>cost(0)+e*slope,gray,true],[cost,teal]],
      marks:[[0,cost(0),blue],[epsilon,cost(epsilon),warm]]}));
    f.values({amp:show(a),eps:show(epsilon)});
    f.math(value('I[x_\\varepsilon]',cost(epsilon)),' · ',value('\\Phi\'(0)',slope),'。');
  });
}

{
  const f = plate('critical', renderSegments);
  f.el('threshold').addEventListener('click', () => {
    f.control('ratio').value = '1';
    f.control('ratio').dispatchEvent(new Event('input'));
  });
  f.watch(() => {
    const ratio = f.number('ratio'), epsilon = f.number('eps');
    const {duration, critical, coefficient, action} = stationaryOscillator(1,1,ratio,epsilon);
    f.draw(graph({heading:'時間比例 s/T · 擾動路徑',xDomain:[0,1],yDomain:[-1.1,1.1],xticks:time,yticks:[-1,0,1],
      curves:[[()=>0,gray,true],[s=>epsilon*Math.sin(Math.PI*s),teal]]}),
    graph({heading:'擾動量 ε · 作用量',xDomain:[-1,1],yDomain:[-1.55,1.55],xticks:ticks([-1,0,1]),yticks:[-1,0,1],
      curves:[[()=>0,gray,true],[e=>coefficient*e**2,teal]],marks:[[0,0,blue],[epsilon,action,warm]]}));
    f.values({ratio:show(ratio),eps:show(epsilon)});
    const note = ratio < 1 ? '小幅偏離使 Action 上升。' : ratio > 1 ? '任意小的非零偏離都可降低 Action。' : '這一族擾動的 Action 都等於零。';
    f.math(value('T',duration),' · ',value('T_c',critical),' · ',value('I[w_\\varepsilon]',action),'。',note);
  });
}
