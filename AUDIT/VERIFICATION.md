# V26 查核方法與可重現紀錄

基準 SHA `0bf2c6a09f58bc85ad9ca11836f21c29f05fe035`，原分支 `chapter-three-problems-v25`。GitHub 比對兩者當時相同。先讀取該提交的 `HANDOFF.md`、`V25-VERIFICATION.md`、`scripts/catalog.mjs`、`scripts/build-lessons.mjs` 及 `n-wave` 的覆蓋審計。後續審查以原書條目、正式教材內容、瀏覽器可觀察結果及獨立推導為證據。V25 自述的驗收結果沒有列入 V26 的執行統計。

## R01–R10 的執行紀錄

| 審查 | 實際完成 | 檢查入口 |
| --- | --- | --- |
| R01 數學 | 五個內容批次先各自讀完教材與習題。高風險處另算符號、構造反例或重做解析解，整合時交叉複查七項 P1。 | [逐篇證據](LESSON-SCORES.csv)、[缺陷](ISSUES.csv)、[第 20 題](EVIDENCE/Q20-DERIVATION.md) |
| R02 覆蓋 | 一個獨立批次先從 Evans 第二版印刷頁拆成數學項目，之後核對教材 anchor 及性質，再與內容組交叉修訂。 | [覆蓋](COVERAGE.md) |
| R03、R04、R07 | 53 篇均留存具位置的敘事、直覺、證明動機、先備和認知負擔觀察，提出可實作的修改。 | [逐篇證據](LESSON-SCORES.csv)、[原型](PROTOTYPES/) |
| R05 互動 | 188 個實際面板，用 Chromium 開啟並運行控制項。保留讀出數據、SVG 改變或互動後文字。根據面板及其出現順序加獨立的教學判斷。 | [全部清冊](INTERACTIONS.md)、[觀測資料](EVIDENCE/BROWSER-OBSERVATIONS.json) |
| R06 習題 | 24 道 Chapter 2 習題和 20 道 Chapter 3 習題、各 22 及 14 個明列小題。逐題核對條件及推導，以物理運動或直接代回查邊界、符號及退化。 | [逐題記錄](QUESTIONS.md) |
| R08 介面 | 本地同一份 V25 預覽四種寬度掃描。鍵盤、滑鼠、觸控模擬作流程檢查，再用實際上線預覽抽測導覽與第 20 題。 | [觀測資料](EVIDENCE/BROWSER-OBSERVATIONS.json) |
| R09 自學 | 三種讀者、九個任務。AI 扮演三種背景，揭露已知教材與非盲測限制。 | [模擬紀錄](SELF-STUDY.md) |
| R10 分數 | 53 篇每篇十項評分及證據，對正式內容數學缺陷設門檻。 | [評分定義](V26-REPORT.md)、[評分明細](LESSON-SCORES.csv) |

共有六個獨立審查批次，五個內容批次依 Laplace／傳輸、熱／波、特徵、Hamilton–Jacobi、守恆律分工，另一批建立原書覆蓋。先收各批原始結論，再比對高風險項目及採同一嚴重度。沒有把代理者間的一致當成作者引證或讀者資料。

## 數學重算重點

| 獨立驗證 | 核對結果 |
| --- | --- |
| Laplace 與 Green | 以去小球後的內法向方向驗算基本解邊界項。盤到 (C^1) 域的保角映射給出 Green 逐點法向導數不足的反例。以鏡像幾何分別核查半空間與球。 |
| 熱方程 | 重做大球截斷的最大原理、增長限制與非唯一性，以及反向唯一性中的對數凸性、端點為零情形。熱球檢查邊界核及起點極限。 |
| 波方程 | 重做均值方程、奇偶維轉換及係數。用 (n=2,\ldots,9) 的常數和平方多項式作 16 次係數探針，分別對照標準化及 (t^3/3) 項。這些是有限探針。 |
| 特徵 | 重做第 5(c) 題以 ((\xi,s)) 參數化、反查及 (x_2=2) 的像。直接以指數流驗第 6 題的兩個 Jacobian。球面族分別對 (a,x) 微分，中心差分獨立確認符號。 |
| Hamilton–Jacobi | 以同一個最小點重做半凹估計。檢查微分存在點、比較原理的正則性和第 13 題的次微分替代證明。零半徑與邊界達到最小值逐一驗證。 |
| 守恆律 | 重做最小點單調性、可測性的選擇、熵唯一性的平滑化及變差控制。核對第 17 題 Rankine–Hugoniot、局部熵及初始跡，第 20 題波追蹤與四個成本分支。另查 N-wave 間斷上的代表值與 (L^1) 分別成立的敘述。 |

## 實際執行的工程檢查

| 操作 | 觀測結果 |
| --- | --- |
| `node scripts/test.mjs` | 174 項模型測試通過。 |
| `node scripts/check-catalog.mjs` | 53 篇、583 個目錄錨點、58 個習題錨點及 2,146 個教材連結查核通過，兩種建置的目錄相符。 |
| 本地 Chromium 158.0.8127.108，逐頁 Playwright | 53 篇 × 4 個寬度（320、390、768、1280 px）為 212 次頁面讀取。這些樣本沒有整頁寬度溢出、頁面錯誤或必要資源載入失敗。36 次讀取有公式區塊需要自己的橫向捲動。 |
| Chromium 面板控制，含 SVG 與讀出值變化 | 188 個面板均觀測到至少一個控制改變畫面或讀出。623 個輸入中，606 個改變、8 個在抽樣端點讀出相同、9 個在當時狀態停用。另點擊 25 個播放控制。這些計數用於說明操作覆蓋。 |
| 桌面鍵盤及滑鼠 | 用 Enter 搜尋章別同號小題，檢查同頁可定位及跨頁焦點停在 `BODY`。`path-action` 的 Tab 及方向鍵可操作。以 Green 牆面、鏡像、交換、反演及球拖曳補點取樣，方向鍵令範例滑桿從 0.45 到 0.46。[Green 軌跡](EVIDENCE/GREEN-DRAG.json) |
| 390 px 觸控模擬與習題狀態 | 點開手機選單及搜尋，操作提示與完整解答、清除、跨頁續讀與第 20 題事件。驗證相同題號的 Chapter 2 待複習、Chapter 3 已完成獨立保留。 |
| 代表性佈景、公式及動作 | 在 `wave-energy` 驗證淺色、深色、跟隨系統及 KaTeX。驗證波的比較動畫可推進，暫停後畫面維持。受力、特徵折返及逆流 Jacobian 另外針對數值檢查。 |
| 指定 SHA 的上線預覽 | 開啟全書入口，查 53 篇連結。從導覽進第三章第 20 題，確認兩個圖表及初始未揭露答案。切到合併時刻，讀得左 1、右 0、速度 0.5，三個同價出發點約 (-4.8284271,0,6.8284271)。[指定版本](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/index.html) |

## 重現方式

在 V25 的 checkout 中以 Node.js 執行兩個附帶的工程檢查。V26 的 Playwright 腳本以 localhost 服務 V25 `preview`，自動啟動 Chromium。可使用已安裝 Playwright，或以 `MATHFORGE_PLAYWRIGHT` 指向本機模組入口。使用本機 Chrome 時用 `MATHFORGE_CHROME` 指定其完整路徑。`MATHFORGE_AUDIT_OUTPUT` 可指向獨立輸出資料夾。

```sh
node scripts/test.mjs
node scripts/check-catalog.mjs
node ../mathforge-v26/AUDIT/EVIDENCE/browser-sweep.mjs
```

最後一行假定 V25 與 V26 checkout 同層，請保持目前工作目錄在 V25。腳本存下 [BROWSER-OBSERVATIONS.json](EVIDENCE/BROWSER-OBSERVATIONS.json)、[第 20 題手機截圖](EVIDENCE/q20-mobile.png)、[第 6 題正逆流截圖](EVIDENCE/q6-flow.png)和[第 17 題剖面截圖](EVIDENCE/q17-plot-range.png)。[腳本原始碼](EVIDENCE/browser-sweep.mjs)

## 未執行與範圍限制

- V26 使用已提交的 V25 獨立 HTML，沒有重新執行 React 及獨立 HTML 建置。此分支新增審查文件和證據，另更新 `HANDOFF.md`。
- 瀏覽器實測覆蓋 Chromium，測試平板和手機是視窗與指標事件模擬。Firefox、Safari、實機行動瀏覽器、螢幕閱讀器及完整的色覺辨識和 WCAG 稽核留待後續。四個本地樣本的 DOMContentLoaded 為 108–169 ms，字型與讀取完成為 186–360 ms。上線效能分布尚未量測。
- 每個實驗有實際運行痕跡。有限的端點、選項和播放樣本仍留下其他參數組合的測試空間。PNG 記錄特定一刻，可用腳本重跑前後的判斷。
- 原書是數學內容比對用的原始文獻。審查只提交自寫的覆蓋敘述、推導及短引文，保留原書的印刷頁定位。
- 自學評估為九個 AI 模擬任務。人類的學習成效與學生的留存率均尚未測量。
