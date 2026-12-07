# V30 驗證紀錄

狀態：獨立驗收已交付。結論「不建議正式結案」；這裡是可重做的技術證據，不是正式發布通知。

|用途|固定 commit|
|---|---|
|V25 改造前|`0bf2c6a09f58bc85ad9ca11836f21c29f05fe035`|
|V26 評分／原始缺陷／測試協議|`d81745b4bd0189b7543e61386320f37d899161d9`|
|V27 數學修復|`5f310b2b18bd34fb873e334db3be0bc5c9124ae0`|
|V28 發現活動|`99c6476cbb2ed72fa46bab87e8185283acbf96d3`|
|V29 待驗收|`78e1b47b766ff0cfba4fded54cdcc919fe29a2c8`|

- 已驗 Git 物件、遠端 V29 分支指向；教材與預覽均以固定物件唯讀查驗。工作分支 `v30-independent-quality-audit`，無發布、無推送、無合併。`git ls-files --eol` 顯示四個來源／歷史輸出檔有原始 CRLF/mixed；與固定物件逐檔查驗，禁止把 checkout 行尾正規化納入稽核產出。
- Node `v24.22.3`，`npm ci --ignore-scripts --no-audit --no-fund`（依照鎖定套件），`TSX_DISABLE_CACHE=1 npm test`：測試 **191/191 PASS**，0 fail、0 skip；失敗的未授權暫存寫入嘗試不當成功計。測試通過不表示舊缺陷逐項修復或所有顯示正確。
- 獨立 HTML DOM 結構掃描全部 53 篇固定來源：`.experiment` 188、`[data-discovery]` 42、`article[data-question]` 44、`section[data-part]` 36。計數不代表已核對原書或已完成所有互動操作。
- 固定 SHA 正式預覽由雲端 Chrome 實開，頁寬 `1363px`：53 目錄連結；亮／暗／跟隨系統均有實際切換。搜尋 `17(c)`、Enter 進入 `problems-heat.html#q17-c`，焦點是 `q17-c`，KaTeX 188 節點、0 解析錯誤，未揭示的五個操作層待開。此紀錄不當成規定的 `1280px` 證據。
- 在同一固定正式預覽重現第 20 題近同價誤標（V30-001），見數學報告。這是獨立重現，非抄錄既有測試。


## 完整輸出及檢驗範圍

- 從 V29 固定物件 `git archive` 解包到臨時目錄、複本才執行 build；整個已追蹤 `preview/` 與生成結果以 `diff -qr` 逐檔相同。React/dist 預覽不是宣稱已發布；跨頁聚焦另實測重建 dist。以同一複本執行 191 項測試，沒有 skip/fail。[Build 原始紀錄](EVIDENCE/V30-build.log) · [191 項測試紀錄](EVIDENCE/V30-test.log)
- 本機真正 Chromium 158.0.8127.0，四寬三主題 648 版面格、188 面板單操作、42 個猜想可核對；正式上線預覽的代表性操作獨立於本機引擎。22 個小題逐一點擊驗證，另做鍵盤／歷史、模擬觸控、狀態遷移、跨章隔離、動態偏好、Q20 各類事件及合成表單乾跑。前期驗收腳本曾把已開啟的兄弟小題誤作必須關閉、以及沒有等待系統偏好事件，已改成比較前後是否改動及等待實際事件後重跑；不把驗收腳本的斷言錯誤算成產品缺陷。[全掃描](EVIDENCE/V30-browser.json) · [使用路徑和逐項斷言](EVIDENCE/V30-journeys.json)
- 188 面板均有教學判斷：保留 146／微調 41／重大改造 1；優先 74 個由 62 個預設至少五控件與 18+6 歷史重做／合併的聯集，不是把 62 個都視為壞設計。單控件測試不代表所有極限值與控件組合均正確。
- HTML 樹對照精確採 `git show <SHA>:src/lessons/.../index.html`；44 題及 36 小題、42 活動、未減少顯式公式標號。V25 Chapter 2 以 `data-parts` 列小題，V29 改成實體 `data-part`；不能把 V25 舊欄位數算成零。詳解按 summary 的「完整解答／完整詳解」辨識，避免把 Ch2 早期 stage 5 的「解題後回顧」當證明。
- [53 篇來源表](EVIDENCE/V30-source-coverage.csv)；[44 題來源表](EVIDENCE/V30-question-inventory.csv)；[42 活動來源表](EVIDENCE/V30-discovery-inventory.csv)。各正式數學與書目可追；並非本輪已有合法逐頁書本，爬到的不明掃描沒有使用。無實機、讀屏或其他引擎的驗收。

## 再做一次（有 Chromium/Playwright 時）

1. 從受審 V29 目錄以鎖定套件執行 `npm ci --ignore-scripts --no-audit --no-fund`。不把 `npm run build` 放在原教材分支：分別匯出上面固定的 V25、V28、V29 Git 物件到 `$SNAP/v25`、`v28`、`v29`；複製 `v29` 為 `rebuilt-v29`，只在複本連上 node_modules 並跑 `TSX_DISABLE_CACHE=1 npm run build` 及 `TSX_DISABLE_CACHE=1 npm test`。對 `diff -qr "$SNAP/v29/preview" "$SNAP/rebuilt-v29/preview"` 的期望為無輸出。
2. 設 `MATHFORGE_SNAP_ROOT="$SNAP"`、`MATHFORGE_V30_OUT="$OUT"`。有系統 Chromium 時另設 `MATHFORGE_CHROME`；有 Playwright 插件的絕對 `index.mjs` 時可設 `MATHFORGE_PLAYWRIGHT`，否則使用本機 Playwright 模組。這次驗收用 `@sparticuz/chromium@158.0.0` 的 `build/index.js`，以 `MATHFORGE_CHROME_PACKAGE` 提供路徑，沒有動網站或在其頁面安裝插件。
3. `node AUDIT/EVIDENCE/V30-browser.mjs`；再跑 `node AUDIT/EVIDENCE/V30-journeys.mjs`。兩者用 `127.0.0.1` 臨時埠服務固定靜態檔；只寫報告目錄，沒有觸碰發布。比較 JSON 的實測資料和瓶頸，不以時間戳或同一引擎未實測環境作通過保證。
4. 用新 JSON（如要重做）替換相應證據輸出後，`python AUDIT/EVIDENCE/V30-inventory.py`（需 lxml），`python AUDIT/EVIDENCE/V30-scores.py` 重算。舊分數、歷史狀態及判斷原樣列為對照。需先看當輪獨立的教學及數學判斷表，腳本不會自動重評「喜歡、嚴謹、熟悉」。
