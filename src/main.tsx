import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './theme.css';
import './shell.css';
import {RiverScene} from './demos/transport/RiverScene';
import './demos/transport/RiverScene.css';
import {sample, type Profile} from './demos/transport/model';
import {SourceScene} from './demos/transport/SourceScene';
import './demos/transport/SourceScene.css';
import {AnalyticScene} from './demos/analytic/Scene';
import './demos/analytic/Scene.css';
import {HarnackScene} from './demos/harnack/Scene';
import './demos/harnack/Scene.css';
import {EquilibriumScene} from './demos/equilibrium/Scene';
import './demos/equilibrium/Scene.css';
import {GreenScene} from './demos/green/Scene';
import './demos/green/Scene.css';
import {HalfspaceScene} from './demos/halfspace/Scene';
import './demos/halfspace/Scene.css';
import {BallScene} from './demos/ball/Scene';
import './demos/ball/Scene.css';
import {EnergyScene} from './demos/energy/Scene';
import './demos/energy/Scene.css';
import {HeatKernelScene} from './demos/heat-kernel/Scene';
import './demos/heat-kernel/Scene.css';
import {HeatBallScene} from './demos/heat-ball/Scene';
import './demos/heat-ball/Scene.css';
import {HeatCutoffScene} from './demos/heat-cutoff/Scene';
import './demos/heat-cutoff/Scene.css';
import {HeatEnergyScene} from './demos/heat-energy/Scene';
import './demos/heat-energy/Scene.css';

function River() {
  const [b, setB] = useState(1), [t, setT] = useState(1);
  const [profile, setProfile] = useState<Profile>('smooth');
  const {shore, boat} = sample(profile,b,t);
  const format = (c: number) => c > 0 && c < .005 ? '小於 0.005' : Number(c.toFixed(2)).toString();
  return <>
    <p><a href="./river/index.html">閱讀傳輸方程〈站在正確的地方，時間就停止了。〉</a></p>
    <p><a href="./laplace/index.html">閱讀 Laplace 方程〈一個被邊界操控的世界〉</a></p>
    <p><a href="./mean-value/index.html">閱讀平均值公式〈知道一圈，就知道中心。〉</a></p>
    <p><a href="./rigidity/index.html">閱讀調和函數估計〈一個函數，究竟能藏多少秘密？〉</a></p>
    <p><a href="./green-function/index.html">閱讀 Green 函數〈如何為一個房間量身打造物理定律？〉</a></p>
    <p><a href="./energy-methods/index.html">閱讀能量法〈房間為什麼選擇最低能量？〉</a></p>
    <p><a href="./heat/index.html">閱讀熱方程〈熱可以瞬間傳遍宇宙嗎？〉</a></p>
    <p><a href="./heat-ball/index.html">閱讀熱球〈如果時間也有形狀呢？〉</a></p>
    <p><a href="./heat-maximum/index.html">閱讀拋物最大值原理〈最高溫為什麼只能往過去追？〉</a></p>
    <p><a href="./heat-cauchy/index.html">閱讀 Cauchy 問題〈熱能從無限遠處偷偷進來嗎？〉</a></p>
    <p><a href="./heat-regularity/index.html">閱讀正則性〈熱擴散如何消除粗糙？〉</a></p>
    <p><a href="./heat-energy/index.html">閱讀能量法與反向唯一性〈時間能倒流嗎？〉</a></p>
    <p><a href="./wave/index.html">閱讀一維波動方程〈為什麼聲音需要時間才能抵達？〉</a></p>
    <p><a href="./wave-spheres/index.html">閱讀球面平均〈如何把無限多個方向壓縮成一條線？〉</a></p>
    <p><a href="./wave-descent/index.html">閱讀降維法〈如果宇宙是二維的，聲音會有什麼不同？〉</a></p>
    <p><a href="./wave-dimensions/index.html">閱讀高維波動方程〈為什麼奇數與偶數維度的宇宙如此不同？〉</a></p>
    <p><a href="./wave-duhamel/index.html">閱讀非齊次波動方程〈如果宇宙中不斷有人拍手？〉</a></p>
    <p><a href="./wave-energy/index.html">閱讀波動能量法〈聲音的能量究竟去了哪裡？〉</a></p>
    <p><a href="./chapter-two/index.html">閱讀第二章回顧〈四個方程，四種傳遞資訊的方式〉</a></p>
    <p><a href="./problems-transport/index.html">開始第二章習題〈你真的掌握了這個世界的規則嗎？〉</a></p>
    <p><a href="./complete-integrals/index.html">閱讀第三章〈當疊加原理失效，我們還能組裝解嗎？〉</a></p>
    <p><a href="./envelopes/index.html">閱讀包絡面〈一群直線如何創造一條曲線？〉</a></p>
    <p><a href="./characteristic-collision/index.html">追蹤〈兩條命運線相撞的那一刻〉</a></p>
    <p><a href="./characteristic-odes/index.html">閱讀〈如何把非線性 PDE 變成一組 ODE？〉</a></p>
    <p><a href="./characteristic-boundary/index.html">閱讀〈一條曲線，真的能決定整個世界嗎？〉</a></p>
    <p><a href="./characteristic-local/index.html">閱讀〈如何從一條曲線建造整個解？〉</a></p>
    <p><a href="./path-action/index.html">閱讀〈大自然如何選擇自己的路？〉</a></p>
    <p><a href="./hamilton-ode/index.html">閱讀〈為什麼物理學家要發明 Hamiltonian？〉</a></p>
    <p><a href="./legendre-transform/index.html">閱讀〈一條曲線如何用無數條直線重新描述？〉</a></p>
    <p><a href="./hopf-lax/index.html">閱讀〈如何從無數條路中選出答案？〉</a></p>
    <p><a href="./hopf-lax-dynamic/index.html">閱讀〈一段旅程為什麼可以拆成兩段？〉</a></p>
    <p><a href="./hopf-lax-solution/index.html">閱讀〈特徵線相撞之後，數學還能繼續嗎？〉</a></p>
    <p><a href="./semiconcavity/index.html">閱讀〈兩個答案都正確，為什麼還要選？〉</a></p>
    <p><a href="./hj-weak-solutions/index.html">閱讀〈為什麼某些尖角可以存在？〉</a></p>
    <p><a href="./hj-uniqueness/index.html">閱讀〈如何證明世界只剩下一個答案？〉</a></p>
    <p><a href="./conservation-integral/index.html">閱讀〈為什麼塞車會向後移動？〉</a></p>
    <p><a href="./rankine-hugoniot/index.html">閱讀〈一條割線如何預測震波的速度？〉</a></p>
    <p><a href="./shock-entropy/index.html">閱讀〈方程式沒有錯，錯的是我們對解的定義〉</a></p>
    <p><a href="./lax-oleinik/index.html">閱讀〈如何預測震波的未來？〉</a></p>
    <p><a href="./lax-oleinik-integral/index.html">閱讀〈不必追蹤碰撞，也能知道答案〉</a></p>
    <p>拖動時間，看看岸上的人和順流而下的人，誰一直看到同樣濃的染料。</p>
    <div className="dials">
      <label>流速 b：{b}<input id="river-speed" type="range" min="-2" max="2" step=".1" value={b} onChange={e=>setB(Number(e.target.value))}/></label>
      <label>時間 t：{t}<input id="river-time" type="range" min="0" max="3" step=".01" value={t} onChange={e=>setT(Number(e.target.value))}/></label>
      <label>染料的起始形狀<select value={profile} onChange={e=>setProfile(e.target.value as Profile)}><option value="smooth">鐘形</option><option value="step">方塊</option></select></label>
    </div>
    <RiverScene profile={profile} b={b} t={t} onTime={setT}/>
    <dl className="meters"><div><dt>碼頭濃度</dt><dd id="shore">{format(shore.c)}</dd></div><div><dt>船上濃度</dt><dd id="boat">{format(boat.c)}</dd></div></dl>
    <p>色帶是一維濃度的解析解；河岸和水紋只是示意。調整流速會重算整趟航行。</p>
  </>;
}
type Lab = {id: string; title: string; Scene: React.ComponentType};
type Group = {id: string; title: string; labs: Lab[]};
const groups: Group[] = [
  {id:'transport',title:'河流與調和函數',labs:[
    {id:'river',title:'河上與岸上',Scene:River},
    {id:'analytic',title:'Taylor 近似',Scene:AnalyticScene},
    {id:'harnack',title:'Harnack 球鏈',Scene:HarnackScene}]},
  {id:'equilibrium',title:'平衡與點源',labs:[{id:'equilibrium',title:'平衡與點源',Scene:EquilibriumScene}]},
  {id:'elliptic',title:'從邊界到能量',labs:[
    {id:'green',title:'Green’s function',Scene:GreenScene},
    {id:'halfspace',title:'半空間的 Poisson kernel',Scene:HalfspaceScene},
    {id:'ball',title:'球上的反演',Scene:BallScene},
    {id:'energy',title:'Laplace 的能量方法',Scene:EnergyScene}]},
  {id:'diffusion',title:'沿路加料與熱擴散',labs:[
    {id:'source',title:'沿途加料',Scene:SourceScene},
    {id:'heat-kernel',title:'Heat kernel',Scene:HeatKernelScene}]},
  {id:'heat-ball',title:'Heat ball',labs:[{id:'heat-ball',title:'Heat ball',Scene:HeatBallScene}]},
  {id:'heat-cutoff',title:'Cutoff 與熱方程',labs:[{id:'heat-cutoff',title:'Cutoff 與熱方程',Scene:HeatCutoffScene}]},
  {id:'heat-energy',title:'熱能量與時間倒轉',labs:[{id:'heat-energy',title:'熱能量與時間倒轉',Scene:HeatEnergyScene}]}
];
const getGroup = () => groups.find(g => '#'+g.id === location.hash) ?? groups[0];

function Experiments({group}: {group: Group}) {
  const [selected, choose] = useState(group.labs[0]);
  const Scene = selected.Scene;
  return <>
    {group.labs.length>1 && <div className="choices" aria-label="選擇實驗">{group.labs.map(lab =>
      <button type="button" key={lab.id} data-lab={lab.id} aria-pressed={selected.id===lab.id}
        aria-controls="active-lab" onClick={()=>choose(lab)}>{lab.title}</button>)}</div>}
    <section id="active-lab" data-active={selected.id} aria-labelledby="lab-heading">
      <h2 id="lab-heading">{selected.title}</h2>
      <Scene key={selected.id}/>
    </section>
  </>;
}
function App() {
  const [group, setGroup] = useState(getGroup);
  useEffect(()=>{
    const onHash=()=>setGroup(getGroup());
    window.addEventListener('hashchange',onHash);
    return ()=>window.removeEventListener('hashchange',onHash);
  },[]);
  return <main>
    <header><h1>MathForge｜偏微分方程實驗室</h1><p>挑一個實驗，改一個數字，看看圖形和讀數怎麼變。這是可以獨立操作的試閱，不是完整課程。</p></header>
    <nav aria-label="選擇實驗組">{groups.map(g=><a key={g.id} href={'#'+g.id} aria-current={g.id===group.id?'true':undefined}>{g.title}</a>)}</nav>
    <Experiments key={group.id} group={group}/>
    <footer>不用登入。這個檔案不需要連線、不會上傳或保存你的操作。</footer>
  </main>;
}
createRoot(document.getElementById('app')!).render(<App/>);
