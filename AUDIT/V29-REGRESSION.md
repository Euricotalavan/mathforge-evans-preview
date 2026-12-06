# V29 回歸驗收

## 可重跑指令

~~~sh
node scripts/test.mjs
node scripts/build.mjs
node scripts/build-lessons.mjs --preview
node scripts/check-catalog.mjs
node AUDIT/EVIDENCE/v29-browser.mjs
~~~

最後一支需要 Playwright 與 Chrome。若未裝在專案內，設 MATHFORGE_PLAYWRIGHT 為本地 Playwright 模組絕對路徑，MATHFORGE_CHROME 為本地瀏覽器執行檔。可用 V27 的 v27-browser.mjs 重播全站及 V27 互動案例，設 MATHFORGE_AUDIT_OUTPUT 為另一資料夾以免覆寫舊紀錄。

| 項目 | 實際結果 | 證據 |
| --- | --- | --- |
| 完整模型 | 191 通過，0 失敗，0 跳過，含舊版遷移兩項新增測試 | scripts/test.mjs |
| React 及 standalone | 兩者建置成功，均有 53 篇 | scripts/build.mjs、scripts/build-lessons.mjs |
| 章節及站內連結 | 53 篇、610 目錄錨點、80 習題錨點、2246 站內連結，兩類建置的清單一致 | scripts/check-catalog.mjs |
| 響應式、KaTeX 及主題 | 兩類輸出各 53 篇、四種寬度合計 424 組載入。兩類均呈現 188 個面板。沒有錯誤或失敗 | [全站重播](EVIDENCE/V29-FULL-BROWSER.json) |
| 本輪實操作 | 14 類案例通過，含改造面板、解析讀數、新舊進度、搜尋、試讀表、目錄、焦點、觸控及減少動態 | [本輪紀錄](EVIDENCE/V29-BROWSER-OBSERVATIONS.json) |
| V28 保護 | 重播 29 篇中的 42 個探索、另五項習題流程或進度實測，以及短徑向權重與熵解讀數 | [探索回歸](EVIDENCE/V29-V28-DISCOVERY.json) |

## 數學回歸

- Green 經典邊界假設及原書陳述獨立保留，測了原光滑模型。V29 的選讀調整在半空間實例之後，未動表示定理本身。
- 球面包絡混合偏導及參數 Hessian 仍以相反符號區分，保留 V27 滿秩論證與有限差分測試。
- C² 通量唯一性重跑 V27 的非 C³ 案例，並保留 C¹ 測試函數與總變差論證。
- N-wave 在震波處有兩個同價最小點，L¹ 等號使用幾乎處處代表值。保留 V27 的 t=4, x=√8 回歸。
- 特徵退化重新核對 (2,2) 多前像、(3,2) 無前像。正向與反向 Jacobian 分列，驗算其倍率互為倒數和密度乘體積守恆。
- 有限傳播保留次微分證法、不可微凸共軛反例及 R=0 閉球處理。
- 第三章第 17 題重播整個滑桿範圍；第 20 題重播三個事件的前、後及恰在事件，全數候選保留含三重同價。這些解析模型與 V28 相同。[V27 原數學紀錄](V27-MATHEMATICAL-VERIFICATION.md)

畫面抽查的裝置及輔助工具範圍見[可及性紀錄](V29-ACCESSIBILITY.md)。既有 V26–V28 的報告、缺陷、分數與歷史證據以位元相等驗證。
