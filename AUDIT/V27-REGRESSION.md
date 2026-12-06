# V27 工程回歸

基準是 V26 `d81745b4bd0189b7543e61386320f37d899161d9`。比較 V25 `0bf2c6a09f58bc85ad9ca11836f21c29f05fe035` 的正式教材和 V27 修後建置。Node.js `24.22.3`、Chromium `158.0.8127.108`。[數學驗證](V27-MATHEMATICAL-VERIFICATION.md)

| 已執行指令或流程 | 結果 |
| --- | --- |
| `node scripts/test.mjs` | 189 通過、0 失敗、0 略過。含 15 項新增測試。 |
| `node scripts/build.mjs` | React 入口與 53 篇 React 路由建置成功，KaTeX 嚴格渲染檢查隨建置執行。 |
| `node scripts/build-lessons.mjs --preview` | 獨立全書入口及 53 篇 HTML 建置成功。 |
| `node scripts/check-catalog.mjs` | 53 篇、588 個目錄錨點、58 個目錄的習題錨點、2,188 個教材內部連結通過。React 及 HTML 的共用目錄相同。 |
| 53 篇 × 2 個建置 × 4 種寬度 | 320、390、768、1280 px 共 424 個讀取樣本。沒有整頁溢出、KaTeX 解析、頁面或資源載入錯誤。每種建置各有 41 個讀取樣本保留獨立橫向捲動的公式區塊。兩種建置各辨認出 188 個實驗。 |
| 目錄、主題、識別碼及提示 | 兩個建置的全書與本篇目錄、同號題搜尋、三種主題、系統色彩變更均有實際操作。第二章和第三章的習題狀態在重載後仍各自保存，另查六層提示、揭示、收合及跨篇續讀。 |
| Green 光滑模型 | 實際操作牆面、棒、交換、反射及球模型。反例與弱跡段落可讀，KaTeX 正常。 |
| 第 5(c)、6 題 | 測 $(2,2)$、$(3,2)$、正規點、跨裂點及奇異初始值。膨脹、收縮及零散度時，正反倍率互為倒數，質量乘積維持，並用 React 版再抽查第 5(c) 題。 |
| 第 17 題 | 實際切換全部 246 個時間刻度，檢查剖面 SVG 範圍，取樣的縱向座標介於 61.84 與 195.37，落在繪圖區 45–205。最長時間的讀值給震波位置 $-6.25$、左 0、右 $-5$、速度 $-2.5$。 |
| 第 20 題 | 實際以滑桿和精確事件鍵操作三個事件前、當刻與後，共九個觀測點，另測 $t=40$。合併點的三個同價出發點仍在。含 390 px 觸控、播放暫停與 React 版合併抽查。 |

回歸的公式、分支測試與有限差分均用固定案例。數學正確性另外由證明與獨立推導核對。瀏覽器測試在本機 HTTP 下使用 Chromium，平板與手機為視窗及觸控模擬。Safari、Firefox、實體手機與人類讀者本輪未測。

## 重跑

```sh
node scripts/test.mjs
node scripts/build.mjs
node scripts/build-lessons.mjs --preview
node scripts/check-catalog.mjs
node AUDIT/EVIDENCE/v27-browser.mjs
```

瀏覽器腳本可讀取已安裝的 Playwright。使用獨立 Playwright 或 Chrome 時，以 `MATHFORGE_PLAYWRIGHT` 指定模組入口，以 `MATHFORGE_CHROME` 指定瀏覽器執行檔。`MATHFORGE_AUDIT_OUTPUT` 可另指輸出資料夾。兩次建置完成後從專案根目錄執行。

[瀏覽器操作腳本](EVIDENCE/v27-browser.mjs) · [觀測 JSON](EVIDENCE/V27-BROWSER-OBSERVATIONS.json) · [第 5(c) 題無前像](EVIDENCE/v27-q5-no-preimage.png) · [第 17 題最長時間](EVIDENCE/v27-q17-max-time.png) · [第 20 題手機合併事件](EVIDENCE/v27-q20-mobile-merger.png)
