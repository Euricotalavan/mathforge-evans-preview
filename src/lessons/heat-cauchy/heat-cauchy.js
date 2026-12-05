import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, lin, show, stroke, line, dot, text, title, path, svg, dashed, plate, graph} from '../figures.js';
import {observation, logGrowth, timeSlab, barrier, sideLog, signedDifference, wallThreshold, uniquenessExample, flatLog} from './model.js';

renderDocumentMath();
const lab = id => plate(id, renderSegments);
const fmt = (v, places = 4) => texNumber(v, places).replace(/e([+-]?\d+)$/, (_, e) => String.raw`\times10^{${Number(e)}}`);
const tick = values => values.map(x => [x, show(x, 3)]);
const point = (x, y, color, size = 4.7) => dot(x, y, size, `fill="${color}" stroke="var(--paper)" stroke-width="1.4"`);
const rect = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" fill-opacity=".66"/>`;

function expTex(log, sign = 1) {
  if (!sign || log === -Infinity) return '0';
  const base10 = log / Math.LN10, exponent = Math.floor(base10);
  const value = 10 ** (base10 - exponent);
  if (exponent >= -2 && exponent < 3) return fmt(sign * Math.exp(log), 5);
  return String.raw`${fmt(sign * value)}\times10^{${exponent}}`;
}

function cylinder({center, radius, low, high, dotX, dotT, horizontal, vertical, stage}) {
  const x = lin(...horizontal, 49, 323), y = lin(...vertical, 193, 40);
  const left = x(center - radius), right = x(center + radius), top = y(high), bottom = y(low);
  let art = title(49, '暫時圈出的時空柱體') + rect(left, top, right-left, bottom-top, 'var(--fill-open)');
  art += horizontal.map(v => line(x(v), 41, x(v), 193, 'class="grid"')).join('');
  art += line(49, 193, 323, 193, 'class="axis"') + line(49, 42, 49, 193, 'class="axis"');
  art += path([[left, top], [left, bottom], [right, bottom], [right, top]], stroke(teal, 2.45)) +
    line(left, top, right, top, dashed(gray)) +
    text(316, top - 8, '終止頂面', 'text-anchor="end"') +
    text(x(center), bottom - 9, '初始底面', 'text-anchor="middle"') +
    text(left, 213, show(center-radius), 'text-anchor="middle"') + text(right, 213, show(center+radius), 'text-anchor="middle"') +
    text(42, bottom + 4, show(low), 'text-anchor="end"') +
    text(42, top + 4, show(high), 'text-anchor="end"') +
    text(39, 31, 't') + text(332, 211, 'x') +
    point(x(dotX), y(dotT), teal) + text(x(dotX) + 8, y(dotT)-8, '觀察點');
  if (stage) art += point(left, y(dotT), warm) + point(right, y(dotT), warm);
  return svg(360, 231, '有界柱體的拋物邊界與固定觀察點', art);
}

{
  const f = lab('walls');
  const names = {constant: '1', polynomial: '1+R^2', exponential: 'e^R', gaussian: 'e^{R^2/4}', faster: 'e^{R^3/18}'};
  const colors = {constant: gray, polynomial: blue, exponential: teal, gaussian: warm, faster: ink};
  f.watch(() => {
    const radius = f.number('r'), low = f.number('s'), high = f.number('t'), x = f.number('x');
    const kind = f.control('kind').value, value = logGrowth[kind](radius), ymax = logGrowth.faster(24) * 1.06;
    const chart = graph({heading: '候選成長尺度 · 自然對數', xDomain: [0, 24], yDomain: [0, ymax],
      xticks: tick([0,6,12,18,24]), yticks: [0,200,400,600,800], height: 231,
      curves: Object.entries(logGrowth).map(([key, fn]) => [fn, colors[key], key !== kind]),
      marks: [[radius, value, colors[kind]]], extras: (sx, _y, top, bottom) => line(sx(radius), top, sx(radius), bottom, dashed(warm))});
    f.draw(cylinder({center: 0, radius, low, high, dotX: x, dotT: (low+high)/2, horizontal: [-26,26], vertical: [-.1,2.25]}), chart);
    f.values({r:show(radius), s:show(low), t:show(high), x:show(x)});
    f.math('選定尺度 ', [names[kind]], ' 在牆上的自然對數約 ', [fmt(value)], '。');
  });
}

function barrierPlot(a, R, horizon, logMu, time, height = 236, width = 555) {
  const xmax = R * 1.18 + .6;
  const growth = d => sideLog(a, d);
  const first = d => barrier(1, d, 0, horizon, logMu).log;
  const now = d => barrier(1, d, time, horizon, logMu).log;
  const lo = Math.min(first(0), -1), hi = Math.max(now(xmax), growth(xmax), 1);
  const labels = [lo, 0, .5*hi, hi];
  return graph({heading: '在遠處比較兩項的對數', width, height, left: 54,
    xDomain: [0, xmax], yDomain: [lo - .06*(hi-lo), hi + .06*(hi-lo)],
    xticks: tick([0, R*.5, R]), yticks: labels, formatY: v => show(v, 1),
    curves: [[growth, warm], [now, teal], [first, teal, true]],
    marks: [[R, growth(R), warm], [R, now(R), teal]],
    extras: (x, _y, top, bottom) => line(x(R), top, x(R), bottom, dashed(gray))});
}

{
  const f = lab('barrier');
  f.watch(() => {
    const R = f.number('r'), p = f.number('p'), a = f.number('a');
    const {length, horizon} = timeSlab(a), t = length*f.number('t'), logMu = -p*Math.LN10;
    const atSide = sideLog(a, R), first = barrier(1, R, 0, horizon, logMu).log;
    const now = barrier(1, R, t, horizon, logMu).log;
    const {sign, log} = signedDifference(atSide, now);
    f.draw(barrierPlot(a, R, horizon, logMu, t));
    f.values({r:show(R), p, t:show(t,3), a:show(a)});
    f.math('此刻側面的 ', [String.raw`G-\mu B\approx ${expTex(log, sign)}`], ' 是 ', ['v'], ' 的上界。整段最小對數差 ',
      [String.raw`\log(\mu B_{\min})-\log G\approx ${fmt(first-atSide)}`],
      first >= atSide ? '，所以全時段側面都受控。' : '，所以目前的牆還不夠遠。');
  });
}

{
  const f = lab('limits'), a = .26, {length, horizon, padding} = timeSlab(a);
  f.watch(() => {
    const stage = f.control('stage').value, p = f.number('p'), logMu = -p*Math.LN10;
    const inputR = f.number('r'), t = .58 * length;
    const threshold = wallThreshold(a, horizon, logMu);
    const moving = stage === 'radius' || stage === 'zero';
    const radius = moving ? Math.max(inputR, threshold+.25) : inputR;
    const firstLog = barrier(1, radius, 0, horizon, logMu).log;
    const logCenter = barrier(1, 0, t, horizon, logMu).log;
    const ready = firstLog >= sideLog(a,radius);
    const space = radius*1.22+.2;
    f.draw(cylinder({center: observation, radius, low:0, high:length, dotX:observation, dotT:t,
      horizontal:[observation-space,observation+space],vertical:[-.07*length,1.25*length],stage:true}),
      barrierPlot(a,radius,horizon,logMu,t,231,360));
    f.values({r:show(inputR),p});
    const numbers = ['採用 ', [String.raw`R\approx ${fmt(radius)}`], '；中心修正約 ', [expTex(logCenter)],
      '，側面最小修正約 ', [expTex(firstLog)], '。 '];
    const descriptions = {
      start: ['固定 ', [String.raw`\mu=10^{-${p}}`], '，取 ', [String.raw`H\approx ${fmt(length)},\ \varepsilon\approx ${fmt(padding)}`], '。'],
      side: ['對示範的零初值，所需起始半徑約 ', [fmt(threshold)], ready ? '。目前已達到。' : '。試著再推遠。'],
      bound: ready ? ['有界原理給 ', [String.raw`u(y,t)\le M+\mu B_y(y,t)`], '。'] : ['這面牆的側面估計尚未壓到 M，先提高半徑。'],
      radius: ['任取足夠大的牆，仍有同一中心上界 ', [String.raw`M+\mu B_y(y,t)`], '。'],
      zero: ['先對每個正係數 \u03bc 選足夠遠的牆，再令 ', [String.raw`\mu\downarrow0`], '，得到 ', [String.raw`u(y,t)\le M`], '。圖中曲線仍代表扣除前固定的正係數。'],
    };
    f.math(...numbers,...descriptions[stage]);
  });
}

{
  const f = lab('unique');
  f.watch(() => {
    const mode = f.control('mode').value, t = f.number('t');
    if(mode === 'flat'){
      const x0 = .083, reading = s => flatLog(s)/Math.LN10;
      f.draw(graph({heading: '零初值反例 · 原點的對數讀數',width:535,height:225,
        xDomain:[x0,1],yDomain:[-65,1],xticks:tick([.1,.25,.5,.75,1]),yticks:[-60,-40,-20,0],
        curves:[[reading,warm]],marks:t>=x0?[[t,reading(t),warm]]:[]}));
      f.math(t ? ['原點溫度 ', [String.raw`h(t)\approx ${expTex(flatLog(t))}>0`], '。']
        : ['初值 ', [String.raw`h(0)=0`], '。'], ' 縱軸取常用對數，低於圖框的讀數仍由公式計算。');
    }else{
      const actual = x=>uniquenessExample(x,t).u, initial = x=>uniquenessExample(x,t).sameData;
      const difference = x=>uniquenessExample(x,t,mode==='minus'?-1:1).difference;
      const bound=mode==='same'?[-1.15,2.2]:[-1,1];
      f.draw(graph({heading:mode==='same'?'同一組初值和源項':'相減後的齊次解',width:535,height:225,
        xDomain:[-Math.PI,Math.PI],yDomain:bound,xticks:[[-Math.PI,'−π'],[0,'0'],[Math.PI,'π']],
        yticks:mode==='same'?[-1,0,1,2]:[-1,0,1],
        curves:mode==='same'?[[actual,teal],[actual,blue,true],[initial,warm,true]]:[[difference,teal]]}));
      f.math(mode==='same'?['綠線與藍虛線重合。橘虛線是共同初值 ', [String.raw`g(x)=\cos x`], '，源項 ', ['f=1'], '。']
        : ['共同的初值和源項相消。', [mode==='plus'?String.raw`(u-v)_t-\Delta(u-v)=0`:String.raw`(v-u)_t-\Delta(v-u)=0`], '，成長界可用兩個上界的和。']);
    }
    f.values({t:show(t,2)});
  });
}
