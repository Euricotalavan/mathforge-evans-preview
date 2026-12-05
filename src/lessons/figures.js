const teal = 'var(--boat)', warm = 'var(--shore)', blue = 'var(--figure-blue)', gray = 'var(--figure-gray)', ink = 'var(--ink)';
const tau = 2 * Math.PI;
const lin = (lo, hi, a, b) => x => a + (b - a) * (x - lo) / (hi - lo);
const seq = (lo, hi, n) => Array.from({length: n + 1}, (_, i) => lo + (hi - lo) * i / n);
const show = (value, digits = 2) => String(Number(value.toFixed(digits))).replace('-', '−');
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

function plate(id, renderSegments) {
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
function graph({xDomain, yDomain, xticks, yticks, width = 360, height = 235, heading, curves, marks = [], extras,
  formatY = show, samples = seq(...xDomain, 150), left = 48, rightInset = 21}) {
  const right = width - rightInset, top = 45, bottom = height - 30;
  const x = lin(...xDomain, left, right), y = lin(...yDomain, bottom, top);
  let art = title(left, heading) + line(left, top, left, bottom, 'class="axis"') +
    line(left, bottom, right, bottom, 'class="axis"');
  for (const v of yticks) art += line(left, y(v), right, y(v), 'class="grid"') + text(left - 6, y(v) + 4, formatY(v), 'text-anchor="end"');
  for (const [v, label] of xticks) art += line(x(v), bottom, x(v), bottom + 5, 'class="axis"') +
    text(x(v), bottom + 21, label, 'text-anchor="middle"');
  if (extras) art += extras(x, y, top, bottom);
  for (const [fn, color, ghost] of curves) {
    art += path(samples.map(t => [x(t), y(fn(t))]), ghost ? dashed(color) : stroke(color, 2.6));
  }
  for (const [a, b, color] of marks) art += dot(x(a), y(b), 4.4, `fill="${color}" stroke="var(--chart)" stroke-width="1.4"`);
  return svg(width, height, heading, art);
}

export { teal, warm, blue, gray, ink, tau, lin, seq, show, stroke, line, dot, text, title, path, svg, polar, dashed, arrow, plate, graph };
