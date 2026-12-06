import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, gray, ink, tau, seq, show, stroke, line, dot, text, title, path, svg, polar, dashed, plate, graph} from '../figures.js';
import {modeAmplitude, modeValue, estimateGeometry, universeBound, sourceDensity, potential, flat, exactDiagonal, diagonalSeries, remainderFraction, diskComparison, channelPoint, channelChain} from './model.js';

const lab = id => plate(id, renderSegments);
const tex = v => texNumber(v, 4);
const at = (x, y, color, r = 4.5) => dot(x,y,r,`fill="${color}" stroke="var(--chart)" stroke-width="1.5"`);
const xTicks = [[-1,'−1'],[0,'0'],[1,'1']];
const angularTicks = [[0,'0'],[Math.PI,'π'],[tau,'2π']];
const radiusTicks = [[0,'0'],[1,'1'],[2,'2'],[3,'3']];
const canvas = document.createElement('canvas');
canvas.width = canvas.height = 168;
const ctx = canvas.getContext('2d');
const raster = ctx.createImageData(canvas.width, canvas.height);
const discCache = new Map();

function paintedDisk(id, key, value, x, y, r, limits) {
  if (discCache.get(id)?.key !== key) {
    const mid = [245, 235, 195], cool = [46, 94, 159], hot = [174, 60, 23];
    for (let j = 0; j < canvas.height; j++) {
      for (let i = 0; i < canvas.width; i++) {
        const a = 2 * (i + .5) / canvas.width - 1, b = 1 - 2 * (j + .5) / canvas.height;
        const w = Math.max(-1, Math.min(1, 2 * (value(a,b) - limits[0]) / (limits[1] - limits[0]) - 1));
        const color = w < 0 ? cool : hot;
        const p = 4 * (j * canvas.width + i);
        for (let k = 0; k < 3; k++) raster.data[p + k] = mid[k] + (color[k] - mid[k]) * Math.abs(w);
        raster.data[p + 3] = 255;
      }
    }
    ctx.putImageData(raster, 0, 0);
    discCache.set(id, {key, url: canvas.toDataURL()});
  }
  return `<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
    <image x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" href="${discCache.get(id).url}" clip-path="url(#${id})"/>
    ${dot(x,y,r,'fill="none" ' + stroke(gray,2))}`;
}

function modes() {
  const p = lab('modes');
  p.watch(() => {
    const m = p.number('m'), r = p.number('r'), amplitude = modeAmplitude(m,r);
    const disk = paintedDisk('mode-disc',m,(x,y)=>modeValue(m,Math.hypot(x,y),Math.atan2(y,x)),180,128,83,[-1,1]);
    p.draw(svg(360,235,'圓盤溫度場，虛線顯示本次取樣的內圈',title(18,'從牆面到內圈') + disk +
      dot(180,128,83*r,'fill="none" ' + dashed(ink)) + at(180,128,ink,2.5) +
      text(180,228,'冷色較低，暖色較高','text-anchor="middle"')),
      graph({xDomain:[0,tau],yDomain:[-1.1,1.1],xticks:angularTicks,yticks:[-1,0,1],
        heading:'牆面虛線 · 取樣圓實線',curves:[[t=>modeValue(m,1,t),gray,true],[t=>modeValue(m,r,t),teal]]}));
    p.values({m,r:show(r)});
    p.math('牆面振幅為 ', ['1'], '，內圈振幅為 ', ['r^m=' + tex(amplitude)],
      '。半徑到邊界還有 ', ['1-r=' + tex(1-r)], '。');
  });
}

function estimates() {
  const p = lab('estimate');
  const [cx,cy] = [176,135];
  const drawing = p.el('drawing');
  let pointer = null;
  function draw() {
    const k=p.number('k'), n=Number(p.control('dim').value), r=p.number('r'), R=48*r;
    const angle=p.number('angle'), stage=p.control('step').value, mode=p.control('mode').value;
    const alpha=[1,2,Math.PI,4*Math.PI/3,Math.PI**2/2,8*Math.PI**2/15];
    const unitMass=2*alpha[n-1]/(n+1);
    const mass=unitMass*(mode==='mass'?1:r**(n+(mode==='fixed'?1:0)));
    const power=r**(-n-k);
    const bound=(2**(n+1)*n*k)**k/alpha[n]*mass*power;
    p.el('scale').textContent='r = '+show(r)+'，r^(−n−k) = '+tex(power)+'，L¹ = '+tex(mass)+'，完整上界 = '+tex(bound);
    const params = estimateGeometry(k), {inner, shifted, surfaceFactor2D, constant2D} = params;
    const [px,py] = polar(cx,cy,R*inner,angle*Math.PI/180);
    const focused = stage === 'surface' ? teal : warm;
    const main = dot(cx,cy,R,'fill="var(--fill-green)" ' + stroke(gray,2)) +
      dot(px,py,R*shifted,'fill="var(--shore)" fill-opacity=".24" ' + dashed(warm)) +
      dot(cx,cy,R*inner,'fill="none" ' + stroke(teal,stage==='surface'?4:2.2)) +
      line(cx,cy,px,py,dashed(gray)) + at(cx,cy,ink,4) + at(px,py,focused,6);
    const labels = title(316,'球的共同比例截面') + text(316,76,'外球半徑 '+show(r)) +
      text(316,109,'綠圈是內球球面') + text(316,142,'橘色球以取樣點為中心') +
      text(316,187,'可拖曳或調角度');
    p.draw(svg(580,253,'外球、內球與沿內球球面移動的取樣球',main + labels));
    p.values({r:show(r),k,angle:angle+'°'});
    const s = k === 1 ? 'r/2' : 'r/k', t = k === 1 ? 'r/2' : '(k-1)r/k';
    if (stage === 'inclusion') p.math(['s=' + s], '，取樣球半徑 ', ['t=' + t],
      '。兩段相加為 ', ['s+t=r'], '，所以取樣球留在外球內。');
    if (stage === 'surface') p.math('先在綠圈取球面上界。', ['n/s'],
      ' 是面積與體積的比，二維時為 ', ['' + surfaceFactor2D + '/r'], '。');
    if (stage === 'bound') p.math(k===1 ? '把零階估計代入。' : '把取樣球上的低一階估計代入。',
      ' 二維的 Evans 常數為 ', ['C_{' + k + '}\\approx ' + tex(constant2D)], '。圖不代表實際的熱擴散。');
  }
  function move(event) {
    const box = drawing.querySelector('svg').getBoundingClientRect();
    const x = 580 * (event.clientX - box.left) / box.width;
    const y = 253 * (event.clientY - box.top) / box.height;
    if (Math.hypot(x-cx,y-cy) < 2) return;
    p.control('angle').value = (Math.round(Math.atan2(cy-y,x-cx)*180/Math.PI) + 360) % 360;
    draw();
  }
  drawing.addEventListener('pointerdown', event => {
    const box = drawing.querySelector('svg').getBoundingClientRect();
    if (580 * (event.clientX-box.left) / box.width > 285 || event.button !== 0) return;
    pointer = event.pointerId;
    drawing.setPointerCapture(pointer);
    move(event);
  });
  drawing.addEventListener('pointermove', event => { if (pointer === event.pointerId) move(event); });
  drawing.addEventListener('lostpointercapture', () => { pointer = null; });
  p.watch(draw);
}

function universe() {
  const p = lab('universe');
  p.watch(() => {
    const x = p.number('r'), R = 25 + 9*x;
    const bound = universeBound(x);
    p.values({r:'10^' + show(x)});
    p.draw(svg(360,235,'圓的尺寸依半徑的對數放大，圖中沒有溫度場',title(18,'放大取樣球') +
      dot(180,126,R,'fill="var(--fill-green)" ' + stroke(teal,2)) + at(180,126,ink,3) +
      text(180,230,'示意半徑使用對數尺度','text-anchor="middle"')),
      graph({xDomain:[0,8],yDomain:[-7,2],xticks:[[0,'0'],[4,'4'],[8,'8']],yticks:[-6,-3,0],
        heading:'梯度上界的對數',curves:[[t=>Math.log10(universeBound(t)),teal]],
        marks:[[x,Math.log10(bound),warm]]}));
    p.math('固定 ', ['n=2,\\ \\|u\\|_\\infty\\le1'], '。在 ', ['r=10^{' + show(x).replace('−','-') + '}'],
      ' 時，理論上界為 ', ['16\\sqrt2/r\\approx' + tex(bound)], '。');
  });
}

const radialCurve = seq(0,3,150).map(r => potential(r));
const plotPotential = r => radialCurve[Math.max(0, Math.min(150, Math.round(r * 50)))];
function potentials() {
  const p = lab('potential');
  p.watch(() => {
    const c = p.number('c');
    p.draw(graph({xDomain:[0,3],yDomain:[-1,2],xticks:radiusTicks,yticks:[-1,0,1,2],
      heading:'原位勢虛線 · 加常數實線',curves:[[plotPotential,gray,true],[r=>plotPotential(r)+c,teal]],
      marks:[[0,plotPotential(0)+c,warm]]}),
      graph({xDomain:[0,3],yDomain:[-.1,3.2],xticks:radiusTicks,yticks:[0,1,2,3],
        heading:'源項與負 Laplacian 疊合',curves:[[sourceDensity,teal]]}));
    p.values({c:show(c)});
    p.math(['(v+C)(0)\\approx' + tex(plotPotential(0)+c)], '，而 ',
      ['-\\Delta(v+C)=f'], '，其中 ', ['f(0)=8/e\\approx' + tex(sourceDensity(0))], '。');
  });
}

function series() {
  const p = lab('series');
  const left = graph({xDomain:[-1.2,1.2],yDomain:[-.1,3.6],xticks:xTicks,yticks:[0,1,2,3],
    heading:'指數、平坦函數、零級數',curves:[[Math.exp,teal],[flat,warm],[()=>0,gray,true]]});
  p.watch(() => {
    const k = p.number('k'), t = p.number('t'), result = diagonalSeries(t,k);
    p.draw(left,graph({xDomain:[-1.2,1.2],yDomain:[-.3,2.5],xticks:xTicks,yticks:[0,1,2],
      heading:'原函數綠線 · Taylor 橘線',curves:[[exactDiagonal,teal],[s=>diagonalSeries(s,k).polynomial,warm,true]],
      marks:[[t,exactDiagonal(t),teal],[t,result.polynomial,warm]]}));
    p.values({k,t:show(t)});
    p.math('探針上 ', ['u(t,t)\\approx' + tex(exactDiagonal(t))], '，',
      ['P_k(t,t)\\approx' + tex(result.polynomial)], '，數值誤差 ',
      ['|u-P_k|\\approx' + tex(result.error)], '。');
  });
}

function remainders() {
  const p=lab('remainder');
  p.watch(()=>{
    const n=p.number('n'),r=p.number('r'),f=x=>1/(1-x),partial=x=>(1-x**n)/(1-x);
    const actual=r**n/(1+r), bound=r**n/(1-r);
    p.draw(graph({width:570,height:205,xDomain:[-r,r],yDomain:[0,1.1*f(r)],
      xticks:[[-r,show(-r)],[0,'0'],[r,show(r)]],yticks:[0,1,f(r)],
      heading:'實線原函數，虛線 Taylor 多項式',curves:[[f,teal],[partial,warm,true]]}));
    p.values({n,r:show(r)});
    p.math('左端 x=−r 的實際誤差 ',[tex(actual)],'。整段的幾何級數上界 ',
      [tex(bound)],'。這只核對該調和例；下方 Evans 的一般界另由導數估計得到。');
  });
}

function ratios() {
  const p = lab('ratio');
  p.watch(() => {
    const a = p.number('a'), rho = p.number('rho'), positive = p.control('mode').value==='positive';
    const result = diskComparison(a,rho,positive);
    const caption = positive ? '低值在左，高值在右' : '正負號在直徑兩側改變';
    p.control('a').disabled = !positive;
    p.control('a').parentElement.classList.toggle('rg-inactive',!positive);
    const [x,y,r] = [290,142,94];
    p.draw(svg(580,283,'整個單位圓盤上的函數值，虛線框出觀察區域',
      paintedDisk('ratio-disc',positive?a:'signed',(s)=>positive?1+a*s:s,x,y,r,positive?[0,2]:[-1,1]) +
      dot(x,y,r*rho,'fill="none" ' + dashed(ink)) +
      at(x-r*rho,y,blue,5.5)+at(x+r*rho,y,warm,5.5) +
      text(66,262,'虛線內是觀察區')+text(520,262,caption,'text-anchor="end"')));
    p.values({a:show(a),rho:show(rho),max:show(result.max,4),min:show(result.min,4),
      ratio:positive?show(result.ratio,3):'不適用'});
    p.math('區域離牆 ', ['1-\\rho=' + tex(result.gap)], positive ?
      '。橘點與藍點標出閉觀察圓盤的極值。' : '。下確界為負、上確界為正，沒有可用的正倍數上界。');
  });
}

function chains() {
  const p = lab('chain');
  p.watch(() => {
    const a = p.number('a'), b = p.number('b'), gap = p.number('gap');
    const {r,steps,points} = channelChain(a/100,b/100,gap);
    const centers = seq(0,1,150).map(channelPoint);
    const cover = path(centers,stroke('var(--fill-open)',2*(gap+16))) +
      path(centers,stroke('var(--fill-green-deep)',32));
    const first = steps ? dot(...points[0],2*r,'fill="var(--fill-open)" fill-opacity=".6" '+dashed(teal)) +
      dot(...points[1],r,'fill="var(--shore)" fill-opacity=".4" '+dashed(warm)) : '';
    const link = steps ? path(points,stroke(teal,2)) + points.map(v=>dot(...v,2.3,`fill="${teal}"`)).join('') : '';
    const end = points[steps];
    p.draw(svg(580,316,'彎曲通道、可移動的觀察點、同一條通道上的球鏈和首對取樣球',
      title(18,'第一步的球與往後的鏈節')+cover+first+link+
      at(...points[0],warm,6)+at(...end,ink,5)+
      text(points[0][0],points[0][1]-14,steps?'A':'A、B','text-anchor="middle"')+
      (steps?text(end[0],end[1]+21,'B','text-anchor="middle"'):'')+
      text(18,309,'淡色是外域，深色是觀察通道')));
    p.values({a:a+'%',b:b+'%',gap:show(gap)});
    p.math('固定比較半徑 ', ['r=' + tex(r)], '（圖上尺度）共有 ',
      [String(steps)], ' 步。二維時每步最多放大 ', ['4'], ' 倍，這條鏈的上界為 ',
      ['4^{' + steps + '}'], '。');
  });
}

renderDocumentMath();
modes();
estimates();
universe();
potentials();
series();
remainders();
ratios();
chains();
