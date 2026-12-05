import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, lin, seq, show, stroke, line, dot, text, path, title, svg, dashed, graph, plate} from '../figures.js';
import {section, maximumField, maximumValues, chain} from '../heat-ball/model.js';

renderDocumentMath();
const lab = id => plate(id, renderSegments);
const fmt = x => texNumber(x, 5);
const rect = (x, y, width, height, fill) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" fill-opacity=".58"/>`;
const marker = (x, y, color, r = 4.6) => dot(x, y, r, `fill="${color}" stroke="var(--paper)" stroke-width="1.2"`);
const timePlot = {left: 69, right: 485, top: 45, bottom: 241};

function axes(x, t, xs, ts, heading) {
  const {left, right, top, bottom} = timePlot;
  return title(left, heading) +
    xs.map(v => line(x(v), top, x(v), bottom, 'class="grid"') +
      text(x(v), bottom + 21, show(v), 'text-anchor="middle"')).join('') +
    ts.map(v => line(left, t(v), right, t(v), 'class="grid"') +
      text(left - 8, t(v) + 4, show(v), 'text-anchor="end"')).join('') +
    line(left, top, left, bottom, 'class="axis"') +
    line(left, bottom, right, bottom, 'class="axis"') + text(right + 6, bottom + 17, 'x') + text(left - 15, top - 8, 't');
}

{
  const f = lab('boundary');
  f.watch(() => {
    const T = f.number('t'), basic = f.control('mode').value === 'parabolic';
    const x = lin(-.23, 1.3, timePlot.left, timePlot.right), t = lin(0, 1.8, timePlot.bottom, timePlot.top);
    const base = t(0), roof = t(T), left = x(0), right = x(1);
    const outer = axes(x, t, [0, .5, 1], [0, .5, 1, 1.5], '同一柱體的兩種邊界') +
      rect(left, roof, right - left, base - roof, 'var(--fill-green)') +
      path([[left, roof], [left, base], [right, base], [right, roof]], stroke(teal, 3.2)) +
      line(left, roof, right, roof, basic ? dashed(warm) : stroke(teal, 3.2)) +
      marker(left, roof, teal) + marker(right, roof, teal) +
      (basic ? dot(x(.5), roof, 5, 'fill="var(--paper)" ' + stroke(warm, 2))
        : marker(x(.5), roof, teal, 5)) +
      text(x(.5), roof + 22, basic ? '頂面內部在 Uₜ 裡' : '頂面內部也選入', 'text-anchor="middle"') +
      text(x(.5), base - 11, '初始底面', 'text-anchor="middle"') + text(right + 9, (roof + base) / 2, '側邊') +
      text(left + 8, roof - 7, 'T');
    f.draw(svg(525, 274, '初始底面、兩側及終止頂面的拋物柱體', outer));
    f.values({t: show(T)});
    f.math(basic ? '拋物邊界選入底面和兩側。' : '普通拓撲邊界另外選入頂面的內部。');
  });
}

{
  const f = lab('maximum');
  f.watch(() => {
    const kind = f.control('mode').value, t = f.number('t'), a = f.number('a');
    const max = maximumValues(kind, t, a);
    const u = x => maximumField(kind, x, t, a).value;
    const atTop = maximumField(kind, max.location, t, a);
    const height = Math.max(2, max.boundary - 20);
    f.draw(graph({width: 510, height: 238, heading: '初始曲線、當前曲線與邊界最高值',
      xDomain: [0, 1], yDomain: [19.2, 20 + 1.16 * height],
      xticks: [[0,'0'],[.25,'¼'],[.5,'½'],[.75,'¾'],[1,'1']], yticks: [20, 20 + height / 2, 20 + height],
      curves: [[x => maximumField(kind, x, 0, a).value, blue, true], [u, teal]],
      marks: [[0, u(0), warm], [1, u(1), warm], [max.location, max.current, teal]],
      extras: (x, y) => line(x(0), y(max.boundary), x(1), y(max.boundary), stroke(warm, 1.55))}));
    f.values({t: show(t), a: show(a)});
    f.math('初始最高 ', [fmt(max.initial)], '，側邊最高 ', [fmt(max.sides)], '，當前最高 ', [fmt(max.current)],
      '；邊界上界 ', [fmt(max.boundary)], '。在綠點 ', [String.raw`u_t=u_{xx}\approx ${fmt(atTop.ut)}`],
      '，殘差 ', [`u_t-u_{xx}=${atTop.ut-atTop.uxx}`], '。');
  });
}

{
  const f = lab('past');
  const x = lin(-.13, 2.26, timePlot.left, timePlot.right), t = lin(0, 1.8, timePlot.bottom, timePlot.top);
  const drawBall = (cx, ct, r, focus) => {
    const slices = seq(0, 1, 70).map(frac => section(1, r, frac));
    const upper = slices.map(s => [x(cx + s.radius), t(ct - s.age)]);
    const lower = [...slices].reverse().map(s => [x(cx - s.radius), t(ct - s.age)]);
    return path(upper.concat(lower), `style="fill:var(--fill-green-deep);fill-opacity:${focus ? .88 : .56}" ${stroke(teal, focus ? 2.1 : 1)}`) +
      marker(x(cx), t(ct), teal, focus ? 4.5 : 2.7);
  };
  f.watch(() => {
    const mode = f.control('mode').value, ratio = f.number('x'), goal = f.number('y'), time = f.number('t');
    const split = mode === 'split', size = mode === 'wide' ? 2.1 : 1;
    const X = ratio * size, Y = split ? 1.22 + goal * .85 : goal * size, earlier = .27 * time;
    const pct = f.number('step') / 100;
    let art = axes(x, t, [0, .5, 1, 1.5, 2], [0, .5, 1, 1.5], '最高值傳遞用的時空路徑') +
      rect(x(0), t(1.75), x(size)-x(0), t(0)-t(1.75), 'var(--fill-open)') +
      line(x(0), t(0), x(0), t(1.75), stroke(gray, 1.2)) + line(x(size), t(0), x(size), t(1.75), stroke(gray, 1.2));
    if (split) art += rect(x(1.22), t(1.75), x(2.07)-x(1.22), t(0)-t(1.75), 'var(--fill-open)') +
      line(x(1.22), t(0), x(1.22), t(1.75), stroke(gray, 1.2)) + line(x(2.07), t(0), x(2.07), t(1.75), stroke(gray, 1.2));
    const plan = chain(X, split ? X : Y, time, earlier, 0, size);
    const step = Math.min(plan.steps - 1, Math.floor(pct * plan.steps));
    const [cx, ct] = plan.at(step);
    const trail = split ? [X, earlier] : [Y, earlier];
    art += line(x(X), t(time), x(trail[0]), t(trail[1]), dashed(ink));
    if (split) art += line(x(X), t(earlier), x(Y), t(earlier), dashed(gray)) +
      text(x(1.1), t(earlier)+23, '兩個分支之間有空隙', 'text-anchor="middle"');
    for (const i of [step - 1, step + 1].filter(i => i >= 0 && i < plan.steps)) art += drawBall(...plan.at(i), plan.radius, false);
    art += drawBall(cx, ct, plan.radius, true);
    const [nextX, nextT] = plan.at(step + 1);
    art += marker(x(nextX), t(nextT), blue, 2.8) +
      marker(x(X), t(time), warm, 5.2) + text(x(X)+10, t(time)-9, '取得最高值') +
      marker(x(Y), t(earlier), blue, 5) + text(x(Y)+9, t(earlier)-9, '過去目標');
    f.draw(svg(525, 277, '取得最高值的點、較早目標與向過去相接的熱球', art));
    f.values({x:show(X), y:show(Y), t:show(time), step: show(pct*100, 0)+'%'});
    f.math('目前畫出第 ', [String(step + 1)], ' 顆熱球，共 ', [String(plan.steps)], ' 步；',
      [String.raw`r\approx ${fmt(plan.radius)}`], '。', split
        ? '步驟只在橘點的分支內。藍點位於另一個分支。'
        : '下一個頂點在目前熱球內，可接著往較早時刻推論。');
  });
}
