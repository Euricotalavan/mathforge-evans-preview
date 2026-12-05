const previous = new WeakMap();
const segmentCache = new WeakMap();

export function renderMath(target, tex, displayMode = false) {
  if (previous.get(target) === tex) return;
  globalThis.katex.render(tex, target, {displayMode, throwOnError: true, trust: false});
  previous.set(target, tex);
}

export function renderDocumentMath(root = document) {
  for (const target of root.querySelectorAll('[data-tex]')) {
    renderMath(target, target.dataset.tex, target.classList.contains('math-block'));
  }
}

/** Strings are prose. Single-element arrays contain TeX. */
export function renderSegments(target, ...segments) {
  const signature = JSON.stringify(segments);
  if (segmentCache.get(target) === signature) return;
  const children = segments.map(segment => {
    if (typeof segment === 'string') return document.createTextNode(segment);
    const math = document.createElement('span');
    math.className = 'math-inline';
    renderMath(math, segment[0]);
    return math;
  });
  target.replaceChildren(...children);
  segmentCache.set(target, signature);
}

export function texNumber(value, decimals = 3) {
  const rounded = Number(value.toFixed(decimals));
  return rounded === 0 && value !== 0
    ? value.toExponential(2).replace(/e([+-]?\d+)$/, (_, exponent) => `\\times 10^{${Number(exponent)}}`)
    : String(rounded);
}
