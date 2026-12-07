# MathForge Evans 交接

## V31 兩處精準修補

教材以 [V29 78e1b47](https://github.com/Euricotalavan/mathforge-evans-preview/commit/78e1b47b766ff0cfba4fded54cdcc919fe29a2c8) 為基準，承接 [V30 獨立稽核 126dd49](https://github.com/Euricotalavan/mathforge-evans-preview/commit/126dd492ae47eff8ec4ed5663c8613d33c593d48)。僅修 V30-001（Q20 解析同價與浮點近同價，含手輸 1、2 前後的捨入辨識）與 V30-004（移動震波測試的非零條件）。詳見 [修補及九例](AUDIT/V31-REPAIR-REPORT.md)、[缺陷狀態](AUDIT/V31-ISSUE-STATUS.csv)、[回歸與驗收](AUDIT/V31-REGRESSION.md)、[獨立複核回條](AUDIT/V31-INDEPENDENT-REVIEW.md)。

獨立分支：targeted-repairs-v31。不合併 main。取得已確認的遠端分支完整 SHA 後，以本文「版本定位」的全書預覽模板開啟；兩處直達是同一 SHA 的 preview/problems-conservation.html#q20 與 preview/lax-oleinik-integral.html#lax-moving-test。不能用 V29/V30 SHA 冒充 V31 預覽。

V30-002、003、005、006 仍開放，七個前 P1 沿用 V27 既有修補；新版工程通過不等於驗畢原書、做過真人試讀、Chapter 2–3 結案或開始 Chapter 4。

## V30 獨立審查交接

受審固定版本是 V29 `78e1b47b766ff0cfba4fded54cdcc919fe29a2c8`；本地審查分支 `v30-independent-quality-audit`。手上 V30 提交的 SHA 請以 `git rev-parse HEAD` 查，不代替受審版固定 SHA，不將本地稽核分支當作正式預覽。從 [V30 最終報告](AUDIT/V30-FINAL-REPORT.md) 進入全部表、數學和可重做證據。

七個前 P1 的修補可確認，原 65 缺陷不全銷帳。有條件保留工程／高風險數學結果；原書逐頁覆蓋、真人學習成效未驗證。建議不結案、不開始 Chapter 4，優先修少量已確認缺陷，另做 25 分鐘試讀。V30 不改教材版本、不推遠端、不合併 main。


## V29 互動與試讀交接

分支 focused-interactions-v29 由 V28 99c6476cbb2ed72fa46bab87e8185283acbf96d3 建立。用 git rev-parse HEAD 取得當前完整提交，代入全書預覽網址。課程仍涵蓋 Chapter 2–3 的 53 篇教材、44 題、36 個明列小題及 42 個探索活動。

| 接手內容 | 入口 |
| --- | --- |
| 範圍、差異及缺陷 | [V29 報告](AUDIT/V29-REPORT.md)、[前後比較](AUDIT/V29-BEFORE-AFTER.md)、[狀態表](AUDIT/V29-ISSUE-STATUS.csv) |
| 面板及閱讀 | [188 個原面板對照](AUDIT/V29-INTERACTION-INVENTORY.csv)、[可及性](AUDIT/V29-ACCESSIBILITY.md)、[工程回歸](AUDIT/V29-REGRESSION.md) |
| V30 真人與創作者試讀 | [固定任務、評分和 25 分鐘路線](AUDIT/V29-READER-TEST-PROTOCOL.md)、[離線紀錄表](AUDIT/V30-READER-FORM.html) |

共用提示和遷移在 src/lessons/problems/study.js。第二章八個整題節點保留原本數字 ID，22 個小題採用 qN-a 到 qN-d。legacyParts 保留首次進入時的歷史整題狀態與揭露指標，小題完成數獨立計算。Chapter 2 和 Chapter 3 依舊以不同鍵保存。導航焦點、公式內捲動、同時播放限制與減少動態由 src/lessons/catalog.js 和 catalog.css 處理。

後續在 V30 收集真人閱讀、實機觸控與輔助技術證據。先沿既有工作範圍進行獨立複審。

## V28 教學改造交接

discovery-first-v28 由 V27 5f310b2b18bd34fb873e334db3be0bc5c9124ae0 開枝。用 git rev-parse HEAD 取得目前提交，代入下方全書預覽模板。Chapter 2–3 仍有 53 篇教材、44 題、36 個明列小題。正式證明可從本篇目錄直接跳轉。共用猜想元件位於 src/lessons/discovery.js，原生揭示可獨立使用。

[V28 報告](AUDIT/V28-REPORT.md) · [逐項狀態](AUDIT/V28-ISSUE-STATUS.csv) · [改造前後](AUDIT/V28-BEFORE-AFTER.md) · [學習任務](AUDIT/V28-LEARNING-TASKS.md) · [工程回歸](AUDIT/V28-REGRESSION.md)

V29 可從六項延後清單安排小題狀態遷移、進階面板控制和真人閱讀任務。V27 的數學證明與回歸保護範圍仍有效。

## V27 數學修復交接

目前發布分支為 `mathematical-repairs-v27`，父提交為 V26 `d81745b4bd0189b7543e61386320f37d899161d9`，修復前正式教材基準為 V25 `0bf2c6a09f58bc85ad9ca11836f21c29f05fe035`。在該分支的 checkout 以 `git rev-parse HEAD` 取得發布 SHA，代入下方的全書預覽網址模板。仍以 Chapter 2–3 的 53 篇、44 題與 36 個明列小題為工作範圍。

| 後續工作 | 入口 |
| --- | --- |
| 核對七項 P1 的修復及原本反例 | [修復報告](AUDIT/V27-REPAIR-REPORT.md) · [數學證據](AUDIT/V27-MATHEMATICAL-VERIFICATION.md) |
| 查詢延後或新增的缺陷 | [修復狀態](AUDIT/V27-ISSUE-STATUS.csv) · [V26 原始缺陷](AUDIT/ISSUES.csv) |
| 重跑建置、模型及瀏覽器 | [V27 工程回歸](AUDIT/V27-REGRESSION.md) |
| 核對原書及下一輪教材改造 | [覆蓋審計](AUDIT/COVERAGE.md) · [V28 路線](AUDIT/ROADMAP.md) · [改造原型](AUDIT/PROTOTYPES/) |

Green 一般區域的經典邊界證明採 \(C^{2,\alpha}\)，另有 \(C^1\) 弱法向跡。守恆律 Riemann 唯一性採 \(C^1\) 流證明並保留 \(C^2\) 凸通量。第 13 題的有限速度推導以最小點處的可微初始資料為條件。V28 由波方程維度提升、熵解對偶的證明動機及習題的猜想流程開始。

## V26 品質審查交接

本分支 `independent-quality-audit-v26` 以 V25 `0bf2c6a09f58bc85ad9ca11836f21c29f05fe035` 為父提交，收錄獨立審查及改造原型。以 `git rev-parse HEAD` 記錄當前分支精確版本，教材與瀏覽器比較固定用 V25 SHA。以下 V25 架構、教材和建置資訊可繼續使用。

| 下一步 | 入口 |
| --- | --- |
| 先看全書分數、嚴重問題及標竿 | [V26 審查報告](AUDIT/V26-REPORT.md) |
| 修正數學與互動的七項 P1 | [缺陷清單](AUDIT/ISSUES.csv)，以 `V26-001` 至 `V26-007` 定位 |
| 逐篇或逐題改造 | [53 篇評分](AUDIT/LESSON-SCORES.csv) · [44 題及 36 小題紀錄](AUDIT/QUESTIONS.md) · [正文與習題覆蓋](AUDIT/COVERAGE.md) |
| 查操作證據及重跑方法 | [驗證](AUDIT/VERIFICATION.md) · [188 個實驗清冊](AUDIT/INTERACTIONS.md) |
| 立案 V27 起的教材改造 | [路線圖](AUDIT/ROADMAP.md) · [三種原型](AUDIT/PROTOTYPES/) |

本輪綜合評量為 7.72／10，發現七項 P1，尚待後續修復。模型測試與目錄檢查重新執行。瀏覽器證據來自 Chromium，手機和平板主要使用模擬。讀者任務為 AI 模擬，尚無人類學習成效資料。後續先依 V27 路線修補數學，再展開教學改造，Chapter 4 等待創作者另行決定。

## 版本定位

V25 完成 Evans 第二版 Chapter 2–3 第一階段。GitHub 的 `chapter-three-problems-v25` 分支對應本版，從 V24 `fa78c0d38e3ba19f179228d804015937dbfdb671` 接續。檢出本文件所在的提交後，用 `git rev-parse HEAD` 取得完整版本。發布預覽採用 `https://raw.githack.com/Euricotalavan/mathforge-evans-preview/<full-sha>/preview/index.html`。教材按 Evans 第二版節次編排，正文以繁體中文推導，習題依原意重述並提供逐步提示、嚴謹詳解及可操作的圖。原書是查核來源，GitHub 專案保存自編教材和程式。

## 正文與習題覆蓋

- Chapter 2 的 §2.1–2.4 正文（第 17–81 頁）、§2.5 的 24 題（第 81–86 頁）、§2.6 參考文獻（第 86–87 頁）。
- Chapter 3 的 §3.1–3.4 正文（第 89–154 頁）、§3.5 的 20 題及 14 個明列小題（第 154–158 頁）、§3.6 參考文獻（第 158 頁）。
- `n-wave.html#audit-heading` 是正文對照，`#exercise-audit` 逐題列出第 2、3 章習題，`#references` 保留兩章原書引用鍵和學術來源。正文對照區分完整證明與原書的外部定理轉介。

## 教材清單

| 範圍 | 教材 slug，按閱讀順序 |
| --- | --- |
| §2.1 | `river` |
| §2.2 | `laplace`, `mean-value`, `rigidity`, `green-function`, `energy-methods` |
| §2.3 | `heat`, `heat-ball`, `heat-maximum`, `heat-cauchy`, `heat-regularity`, `heat-energy` |
| §2.4 及第二章回顧 | `wave`, `wave-spheres`, `wave-descent`, `wave-dimensions`, `wave-duhamel`, `wave-energy`, `chapter-two` |
| §2.5 | `problems-transport`, `problems-laplace`, `problems-heat`, `problems-wave` |
| §3.1 | `complete-integrals`, `envelopes` |
| §3.2 | `characteristic-collision`, `characteristic-odes`, `characteristic-boundary`, `characteristic-local` |
| §3.3 | `path-action`, `hamilton-ode`, `legendre-transform`, `hopf-lax`, `hopf-lax-dynamic`, `hopf-lax-solution`, `semiconcavity`, `hj-weak-solutions`, `hj-uniqueness` |
| §3.4 | `conservation-integral`, `rankine-hugoniot`, `shock-entropy`, `lax-oleinik`, `lax-oleinik-integral`, `entropy-estimate`, `entropy-duality`, `entropy-uniqueness`, `riemann-problem`, `decay-sup`, `n-wave` |
| §3.5 第 1–3 題 | `problems-geometry` |
| §3.5 第 4–8 題 | `problems-characteristics` |
| §3.5 第 9–16 題 | `problems-variational` |
| §3.5 第 17–20 題 | `problems-conservation` |
| §2.6、§3.6 | `n-wave#references` |

## 網站與共用程式

- 編輯 `src/lessons/<slug>/index.html` 和各篇 JS/CSS。React 首頁的入口在 `src/main.tsx`，React 發行目錄下的教材仍由共用 HTML 產生器建置。
- `scripts/build-lessons.mjs` 是教材註冊表及產生器。將源碼內的 `@lesson:<slug>@#<id>` 改寫成同一建置內的相對路徑。它在建置時逐一驗證 TeX，產生 CSP 雜湊，並在兩種建置加入 KaTeX。
- `scripts/catalog.mjs` 以「章、節、依順序排列的 slug 與關鍵字」維護唯一編目。從標題、實驗、`data-question` 與 `data-part` 取得本篇錨點。目錄資料為 `[{chapter,title,groups:[{section,title,entries:[{slug,title,intro,keywords,targets}]}]}]`。錨點 `targets` 帶 `id`、`title` 和選用欄位 `level`、`question`、`part`、`keywords`、`featured`。`src/lessons/catalog.js` 提供層級搜尋、章限定的同號題搜尋、閱讀位置及換頁。
- `src/lessons/figures.js` 提供 SVG 圖表與座標變換。`src/lessons/math.js` 提供 KaTeX 渲染及互動中的公式輸出。`theme.js` 和共用 CSS 管理淺色、深色、跟隨系統。
- `src/lessons/problems/study.js` 統一逐步提示、續讀和狀態。兩章分別使用 `mathforge:evans:chapter-two:study`、`mathforge:evans:chapter-three:study`。兩者都存 `status`、`steps`、`last`，V14 保留數字鍵和五個展開層級。第三章以 `q5`、`q5-c` 等頁面錨點為鍵。每個小題可獨立保存，所有明列小題完成才計入該整題。進入第三章題號錨點時，已解鎖的區塊以收合狀態出現。
- `src/lessons/problems-three/model.js` 是解析互動模型。第 20 題的 `waveState` 根據震波互動分段。`waveCandidates` 獨立枚舉四個成本，共同提供測試與瀏覽器讀值。
- `preview/` 及 `vendor/katex/` 隨同 Git 提交，`dist/` 是可重建的 React 發行目錄。

## 建置與驗收

Node.js 22 以上，依 `package-lock.json` 安裝依賴。可執行：

```sh
npm ci
node scripts/test.mjs
node scripts/build.mjs
node scripts/build-lessons.mjs --preview
node scripts/check-catalog.mjs
```

模型測試由 `scripts/test.mjs` 找到各篇的 `model.test.js` / `model.test.ts`。目錄驗收會比對兩種輸出、所有站內連結、14 個第三章小題錨點及預設隱藏的解答。瀏覽器驗收需另外提供 Playwright 與 Chromium。可設定 `MATHFORGE_PLAYWRIGHT` 為 Playwright 的 `index.mjs` 全路徑，或在本機安裝 Playwright，再執行 `node scripts/browser-check-v25.mjs`。若要使用系統 Chromium，可設定 `MATHFORGE_CHROME` 為執行檔路徑。

另見 [V25 驗收報告](V25-VERIFICATION.md) 的執行結果與已知問題。

## 數學審查重點

| 題號 | 核查結果 |
| --- | --- |
| 1–4 | 滿秩條件、包絡接點、退化參數、球面的局部圖形及傳輸式 (5) |
| 5–8 | 5(c) 的退化線和不相容資料點、流映射的存在域、正反向體積倍率、彎曲邊界與隱函數非退化條件 |
| 9–12 | 自由端點符號、兩種共軛、有限凸函數的雙重共軛及顯式對偶達界點 |
| 13–16 | 閉球與開球差異、空集與擴展實數初值、定理 (37) 的係數及不共用極小點的 contraction |
| 17–19 | 非有界震波的局部熵條件及初始跡、卷積正性、保留初始項的 cutoff 證明 |
| 20 | 所有時間的分段剖面、三次相遇、RH 與熵條件、四支成本與三重同價 |

## 教學品質與已知限制

題目分六次展開，完整詳解以外另有由猜想到證明的提示。11 個實驗先從可觀察量切入。圖表由解析公式或具明確適用範圍的最佳化計算繪成，正式證明在詳解中。教學評估屬編寫與工程驗收，尚未取得學生試讀或學習成效資料。

較長的公式及覆蓋表在窄螢幕可於區塊內水平捲動。第 20 題的動畫與互動讀值受浮點精度和繪圖時間範圍限制，分段公式適用所有正時間。兩章進度存於同一瀏覽器的本機資料；不同 origin 或瀏覽器各有獨立狀態。參考文獻索引保留原書指向，查閱文獻原文仍須回到所列書目。

## 下一階段

本階段以 Chapter 2–3 為範圍。等待創作者選定品質升級重點。可從 V25 的逐題續讀與完成狀態開始做試讀，記錄哪些提示太早揭露答案、哪些圖能讓讀者獨立推回證明。
