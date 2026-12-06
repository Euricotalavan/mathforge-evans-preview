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

Evans §2.1、§2.2 與 §2.3 正文已完成。第 13 篇〈為什麼聲音需要時間才能抵達？〉位於 `dist/wave/index.html`，涵蓋波動方程導入與 §2.4.1(a)（第 63–67 頁）。第 14–16 篇分別位於 `dist/wave-spheres/index.html`、`dist/wave-descent/index.html`、`dist/wave-dimensions/index.html`，完成 §2.4.1(b)–(e)（第 67–77 頁）。下篇從第 77 頁 §2.4.2 Nonhomogeneous Problem 開始。章末習題另計。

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
