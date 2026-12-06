# V28 工程與數學回歸

正式比較基準為 V27 5f310b2b18bd34fb873e334db3be0bc5c9124ae0。以下在 Node.js 24.22.3 與 Chromium 158.0.8127.108 執行。

| 檢查 | 實際結果 |
| --- | --- |
| 全部模型 | 189 項通過、0 失敗、0 跳過。涵蓋 Green 正則性、球面偏導、非 C³ 通量、N-wave 代表值、特徵前像與正反流、平坦共軛。既有球面平均和波公式測試用解析多項式、投影及正規化檢查奇偶維初值。 |
| 建置與連結 | React 和獨立 HTML 均成功。53 篇、588 個目錄錨點、58 個目錄習題錨點、2,224 個教材內部連結通過。兩種建置目錄一致，逐篇比對 V27 的目錄識別碼皆保留。 |
| 全站瀏覽器重跑 | 53 篇 × 2 版型 × 4 寬度共 424 個樣本。各版型辨認出 188 個既有實驗，無整頁溢出、KaTeX、載入或控制台錯誤。寬度為 320、390、768、1280 px。獨立 HTML、React 的全書及本篇目錄、搜尋、三主題、習題提示與不同章節的進度均重測。 |
| 新揭露操作 | 42 個探索活動逐一用鍵盤展開與收合。瀏覽器核對五組 $n,\alpha$ 的係數、反饋、跳過、直接開正式證明、三個單圖預設切換，也操作第 5、6、11、13 題的兩層提示。 |
| V27 的互動 | Green、特徵折點、正反流、Q17 全 246 個刻度、Q20 三次事件前當刻後與較晚時間均重跑。驗證三個同價出發點、觸控、播放暫停及 React 抽查。 |
| 新加入的精確讀值 | 第 20 題第一關揭示後只見首遇圖，完整時間軸維持關閉。成本關能收起已開啟的正式詳解。折點振幅 2 時，顯示 $\tau=1$ 與真實時間 $0.5$。N-wave 的實測讀值從 $t=1$ 到 $t=4$ 加倍。 |

數學上的新增猜想先由解析式檢核。徑向變換以乘積法則得到兩項，降維比較分開常值和二次資料。針對 Q20 剩餘時間段沿用 V27 的模型和證明，用 RH 重新驗算 $t=4$ 的速度與高度 $a$ 的首次相遇。熱球積分常數、Dirichlet 二次係數、Kelvin 冪次與移動震波非零積分另可由教材的短計算重現。[閱讀任務及答案](V28-LEARNING-TASKS.md) · [V27 數學驗證](V27-MATHEMATICAL-VERIFICATION.md)

## 重跑指令

    node scripts/test.mjs
    node scripts/build.mjs
    node scripts/build-lessons.mjs --preview
    node scripts/check-catalog.mjs
    node AUDIT/EVIDENCE/v28-discovery.mjs

從專案根目錄執行。可用環境變數 MATHFORGE_PLAYWRIGHT 指向已有的 Playwright 模組入口，以 MATHFORGE_CHROME 指定 Chromium 執行檔。重跑 [V27 全站瀏覽器腳本](EVIDENCE/v27-browser.mjs) 時，將 MATHFORGE_AUDIT_OUTPUT 指向新輸出資料夾以保留原始記錄。

[新探索腳本](EVIDENCE/v28-discovery.mjs) · [新探索觀測 JSON](EVIDENCE/V28-DISCOVERY-BROWSER.json) · [兩種建置的全站觀測 JSON](EVIDENCE/V28-FULL-BROWSER.json)

驗收使用本機 Chromium，手機與平板為視窗／觸控模擬。跨瀏覽器與真人學習成效尚未測試。
