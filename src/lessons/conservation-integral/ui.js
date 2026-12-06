
export function wavePlots(figures, plotTools) {
  const {graph, seq, show, stroke, path, dashed, line, dot, arrow, text, teal, blue, warm, gray} = figures;
  const {chart, cursor} = plotTools(figures);
  const series = (points, color, ghost = false) => ({points, color, ghost});
  const segment = (start, end, value) => [[start, value], [end, value]];
  const step = (domain, at, left, right) => [
    ...segment(domain[0], at, left), null, ...segment(at, domain[1], right),
  ];
  const jumpMarks = (at, left, right) => [[at, left, warm, true], [at, right, warm, true]];
  const profile = ({heading, domain, points, at, jumps = [], marks = [], extra = []}) =>
    chart({heading, domain, ylim: [-.05, 1.1], yticks: [0, .5, 1],
      series: [...extra, series(points, teal)], marks: [...jumps, ...marks],
      decorate: viewport => ({behind: Number.isFinite(at) ? cursor(at, viewport, gray) : ''})});

  function timeline({id, heading, domain, height, time, rays, edges = [], shock, region, marker, note}) {
    return graph({xDomain: domain, yDomain: [0, height], heading, curves: [],
      xticks: [domain[0], 0, domain[1]].map(x => [x, show(x)]), yticks: [0, height / 2, height],
      extras: (X, Y, top, bottom) => {
        const clipId = 'cl-' + id;
        const xy = ([x, t]) => [X(x), Y(t)];
        const chartArea = '<defs><clipPath id="' + clipId + '"><rect x="' + X(domain[0]) +
          '" y="' + top + '" width="' + (X(domain[1]) - X(domain[0])) +
          '" height="' + (bottom - top) + '"/></clipPath></defs><g clip-path="url(#' + clipId + ')">';
        let art = region ? path(region.map(xy), 'fill="'+blue+'" fill-opacity=".16"') : '';
        for (const {start, end, color, ghost, directed} of rays) {
          const from = xy(start), to = xy(end);
          art += directed ? arrow(from, to, color) :
            line(...from, ...to, ghost ? dashed(color) : stroke(color, 1.4));
        }
        for (const points of edges) art += path(points.map(xy), dashed(blue));
        if (shock) art += path(shock.map(xy), stroke(warm, 3.2));
        if (Number.isFinite(time)) art += line(X(domain[0]), Y(time), X(domain[1]), Y(time), dashed(gray));
        if (marker) art += dot(...xy(marker), 4, 'fill="'+warm+'" stroke="var(--chart)"');
        if (note) art += text(X(note[0])+7, Y(note[1])-5, note[2]);
        return chartArea + art + '</g>';
      },
    });
  }

  function jumpRays(domain, height, jump) {
    const {a, b, speed} = jump;
    const make = (v, side, color) => {
      const initial = seq(side < 0 ? domain[0] : .22, side < 0 ? -.22 : domain[1], 9);
      const rays = initial.map(y => {
        const hit = -y / (v - speed);
        const end = hit > 0 ? Math.min(hit, height) : height;
        return {start:[y, 0], end:[y + v * end, end], color, directed:true};
      });
      if (side * (v - speed) > 0) {
        for (const t of seq(height / 7, height * 5 / 7, 4)) {
          rays.push({start:[speed * t, t], end:[speed * t + v * (height-t), height],
            color, directed:true});
        }
      }
      return rays;
    };
    return [...make(a, -1, teal), ...make(b, 1, blue)];
  }

  function play(f, set, key, rate) {
    const button = f.el('play');
    let frame = 0, started;
    const input = f.control(key);
    const label = button.textContent;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      button.textContent = label;
      button.setAttribute('aria-pressed','false');
    };
    button.addEventListener('click', () => {
      if (frame) return stop();
      let startValue = f.number(key);
      if (startValue >= Number(input.max)) startValue = Number(input.min);
      started = undefined;
      button.textContent = '暫停';
      button.setAttribute('aria-pressed','true');
      function tick(now) {
        started ??= now;
        const t = Math.min(Number(input.max), startValue + rate*(now-started)/1000);
        set(f, {[key]: t});
        if (t === Number(input.max)) stop();
        else frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    input.addEventListener('pointerdown', stop);
    input.addEventListener('keydown', stop);
    return stop;
  }

  return {series, segment, step, jumpMarks, profile, timeline, jumpRays, play};
}
