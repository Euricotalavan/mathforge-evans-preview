# MathForge｜Evans PDE 互動實驗

MathForge 的 PDE 互動圖原始碼。這個倉庫可以獨立執行，沒有登入、後端、資料庫或 API 金鑰。

- **直接試玩**：[公開試閱](https://mathforge-evans-preview.eurico303.chatgpt.site/) · [給 Agents 的試閱索引](https://mathforge-evans-preview.eurico303.chatgpt.site/index.json)
- **本倉庫另外收錄**「熱能量與時間倒轉」。它可在本機建置後操作，不在上方六組線上試閱內。

## 本機執行

準備 Node.js 22 或更新版本與 npm。在倉庫目錄執行：

```sh
npm ci
npm test
npm run build
```

用瀏覽器開啟 `dist/index.html`。建置後這是一個單檔網頁，離線可用，不需要啟動伺服器。

### 互動教材

執行 `node scripts/build-lessons.mjs`（Node.js 22.13 以上，無需安裝套件），即可離線開啟 `dist/river/index.html`、`dist/laplace/index.html`、`dist/mean-value/index.html`、`dist/rigidity/index.html`、`dist/green-function/index.html` 及 `dist/energy-methods/index.html`。公式使用 `vendor/katex/` 內從 [mathforge-scratch](https://github.com/Euricotalavan/mathforge-scratch/tree/740bf6f82756178d8495ac240a6696f3f1ffc4b1) 帶入的引擎、WOFF2 字型與授權。新篇章以 `\(…\)`、`\[…\]` 寫靜態公式，互動讀數使用 `src/lessons/math.js`。

熱方程教材位於 `dist/heat/index.html`、`dist/heat-ball/index.html`、`dist/heat-maximum/index.html`、`dist/heat-cauchy/index.html`、`dist/heat-regularity/index.html` 與 `dist/heat-energy/index.html`。所有教材的右上角可選淺色、深色或跟隨系統；同源網站內以 localStorage 保留偏好。

Evans 第二版 Chapter 2 正文 §2.1–§2.4 已逐節對照原書（第 17–81 頁）。V13 的第 17–18 篇在 dist 對應 wave-duhamel 與 wave-energy，涵蓋 §2.4.2–§2.4.3 的式 (39)–(47)、定理 4–6 及一維時空積分與三維延遲位勢。回顧頁 chapter-two 有篇章對照表與可點擊的數學依賴圖。

本輪核對 §2.1 的特徵線與源項、§2.2 的定理 1–17、§2.3 的定理 1–11 及熱核引理，以及 §2.4 的定理 1–6 與球面平均引理 1–3。另補 §2.2 的橢圓算子符號、調和函數的跨領域連結，及解析性證明後的 §4.6.2 旁註。

V14 核對 §2.5 第 81–86 頁的全部 24 題，其中 8 題列有共 22 個字母子題。四個習題入口為 problems-transport、problems-laplace、problems-heat、problems-wave。正文與習題的對照表列在 chapter-two。V15 延續 Chapter 3 導入與 §3.1 Complete Integrals, Envelopes（第 89–93 頁）。complete-integrals 收錄式 (1)–(9) 與例 1–3。envelopes 收錄式 (10)–(14)、定理 1、例 4–5 與 Remark。

V16 涵蓋第 94–99 頁 §3.2.1 Derivation of characteristic ODE 與 §3.2.2 Examples。characteristic-collision 收錄 Burgers 碰撞與投影，characteristic-odes 收錄式 (1)–(23)、定理 1、Remark 及原書例 1–3，另附旋轉與 Eikonal 法向實驗。

V17 補齊第 99–110 頁 §3.2.3 Boundary conditions、§3.2.4 Local solution、§3.2.5 Applications。characteristic-boundary 收錄 (24)–(36) 與引理 1，characteristic-local 收錄 (37)–(65)、引理 2、定理 2 與原書例 4–6。§3.2 正文至此完成。下一輪從第 110 頁 §3.3 Introduction to Hamilton–Jacobi Equations 開始。

V18 延續 Evans 第二版 pp. 110–118。第 30 篇 path-action 收錄 §3.3 導入、§3.3.1(a)、定理 1、式 (1)–(7) 與 Newton 例子。第 31 篇 hamilton-ode 收錄 §3.3.1(b)、定理 2、式 (8)–(10)、力學例與 Arnold 附註。第 32 篇 legendre-transform 收錄 §3.3.2 開頭與 (a)、定理 3、式 (11)–(16)。V19 從第 118 頁 §3.3.2(b)「Hopf–Lax formula」第一段開始，接續 §3.2.5 式 (64)，正式公式是後續第 119 頁的定理 4、式 (21)。

V19 核對 Evans 第二版 pp. 118–123、§3.3.2(b) 至結束。hopf-lax 收錄式 (17)–(21)、定理 4、Jensen 與取得最小值的證明。hopf-lax-dynamic 收錄式 (22)–(30)、引理 1–2。hopf-lax-solution 收錄 Rademacher 定理的引用、式 (31)–(32)、定理 5–6，及餘弦初值在特徵折疊後的全域分支比較。此範圍沒有另行標示的例題或 Remark。V20 從第 124 頁 §3.3.3「Weak solutions, uniqueness」及 (a)「Semiconcavity」開始。

V20 完整收錄 Evans 第二版 pp. 124–130 的 §3.3.3。semiconcavity 覆蓋式 (33)–(34)、原書反例和引理 3。hj-weak-solutions 覆蓋式 (35)–(38)、引理 4 與弱解定義，補證 (37)。hj-uniqueness 覆蓋式 (39)–(51)、定理 7–8 及兩個 n 維原書例子，補證 (43)，收錄第 10 章預告與 §3.3 正文索引。§3.3 由 V18–V20 覆蓋式 (1)–(51)、定理 1–8 與引理 1–4。V21 從第 130 頁 §3.4「Introduction to Conservation Laws」開頭開始。

## 從哪裡開始讀程式

`src/main.tsx` 組裝七組實驗；`src/demos/` 存放原始的 React/SVG 實驗元件、模型、CSS 和模型測試。先看模型，再看元件如何將數值畫成圖。

| 實驗組 | 模型與元件目錄（位於 `src/demos/`） |
| --- | --- |
| 河流與調和函數 | `transport/`（`RiverScene.tsx`）、`analytic/`、`harnack/` |
| 平衡與點源 | `equilibrium/` |
| 從邊界到能量 | `green/`、`halfspace/`、`ball/`、`energy/` |
| 沿路加料與熱擴散 | `transport/`（`SourceScene.tsx`）、`heat-kernel/` |
| Heat ball | `heat-ball/` |
| Cutoff 與熱方程 | `heat-cutoff/` |
| 熱能量與時間倒轉 | `heat-energy/`（`model.ts`、`Scene.tsx`、`model.test.ts`） |

實驗是 MathForge 原創的教學示例，主題參考 Lawrence C. Evans, *Partial Differential Equations*, 2nd ed.。這不是教科書的電子版或完整課程；不含教材 PDF、題庫、帳號、私有網站程式或學習資料。

V21 核對 Evans 第二版 pp. 130–138，從 §3.4 導入至 §3.4.1(b) 結束。conservation-integral 覆蓋式 (1)–(4) 與積分解定義，rankine-hugoniot 覆蓋式 (5)–(14) 與原書例 1，shock-entropy 覆蓋式 (15)–(21)、熵條件與震波定義，以及原書例 2–3。本段未另列 Remark，並收錄原書對反向特徵、熱力學類比及速度與跡值可變的說明。V22 從第 138 頁 §3.4.2「Lax–Oleinik formula」開頭接續，首個編號公式為 (22)。

V22 核對 Evans 第二版 pp. 138–142 的 §3.4.2。lax-oleinik 覆蓋式 (22)–(33)、定理 1 三項結論與四步證明。lax-oleinik-integral 覆蓋式 (34)–(35)、定理 2 的積分解證明及靜止震波與方形脈衝補充。V23 從第 142 頁 §3.4.3「Weak solutions, uniqueness」開頭接續，首個編號公式是 (36)。

V23 從 Evans 第二版 §3.4.3 開頭讀到第 147 頁 §3.4.4 之前。entropy-estimate 收錄 (36)–(37)、跳躍估計與熵解定義。同節定理 3 的七步證明分在 entropy-duality 與 entropy-uniqueness，收錄 (38)–(52)。V24 從 §3.4.4〈Riemann’s problem〉及 (53) 開始，再接 §3.4.5〈Long time behavior〉。

全書入口為 preview/index.html。React 首頁及兩種建置中的各篇教材使用同一份目錄。更新章節歸屬、教材順序與搜尋關鍵字時編輯 scripts/catalog.mjs。目錄從教材原始標題、互動和題號建立，使用 node scripts/check-catalog.mjs 驗證兩種建置的目錄與錨點。

V24 核對 Evans 第二版 pp. 147–154 的 §3.4.4–§3.4.5。riemann-problem 收錄 (53)–(56) 及定理 4，decay-sup 收錄 (57)–(62) 及定理 5，n-wave 收錄 (63)–(78)、定理 6 五步、例 3 續及 Chapter 2–3 正文審計。全書目錄可直接進入審計。§3.5 Problems 自第 154 頁由 V25 接續。

V25 完成 Evans 第二版 §3.5 的 20 題與 14 個小題、兩章的逐題覆蓋審計和 §2.6、§3.6 延伸閱讀索引。由全書入口直接進入四篇習題。版本、建置、學習狀態及數學審查詳見 [HANDOFF.md](HANDOFF.md)。
