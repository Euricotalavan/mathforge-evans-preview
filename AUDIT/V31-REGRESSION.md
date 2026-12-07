# V31 工程回歸

基準 V29 `78e1b47b766ff0cfba4fded54cdcc919fe29a2c8`；直接承接 V30 `126dd492ae47eff8ec4ed5663c8613d33c593d48`。以下是本地對固定基準和完成修補的候選版實際重跑，不把工程結果寫成公開發布或課程結案。

| 驗收 | 實際結果 |
|---|---|
| Node.js 24.22.3：`TSX_DISABLE_CACHE=1 npm test` | **197 通過，0 失敗、0 略過**。原 191 項仍執行，新增 6 項 Q20 測試（含兩項原樣十進位）。原來讀數值容差集合的兩個測試只改欄位名，未刪測項。 |
| `node scripts/build.mjs` 及 `node scripts/build-lessons.mjs --preview` | React 和獨立 HTML 皆建置成功，兩者皆實開。 |
| `node scripts/check-catalog.mjs` | 53 篇、610 個目錄錨點、80 個習題目錄錨點、2,246 個教材連結；兩種輸出使用相同目錄。 |
| [來源結構](EVIDENCE/V31-STRUCTURE.json) | V29 與 V31 各 53 篇、44 題、36 小題、188 個互動、42 個探索。Q20 兩條證明所在的完整詳解和波形函數逐字節保留；移動震波外的 Lax–Oleinik 主證明與靜止震波實驗保留。三個未改來源的共同習題頁只是重建共用 JS/CSP，移除該生成部分後 HTML 一致。 |
| [V31 Chromium 158.0.8127.0 直接瀏覽器](EVIDENCE/V31-BROWSER-OBSERVATIONS.json) | 兩種建置、320/390/1280px、淺色/深色/跟隨系統，兩篇 36 個版面讀值，無整頁溢出、KaTeX 錯誤或資源/JS 錯誤。兩種建置皆以事件按鈕和任意時間框走過九例（T1/T2/T3 及各前後 \(10^{-7}\)），查真同價、近同價、同起點去重、手輸合併近似值、長時合併及不存在的鎖定，另在兩種輸出各測四個捨入重合值、四種精確寫法、兩側各有不同刻度的最近鄰，以及按鈕和滑桿清除手輸狀態。Lax 核對由遮蔽打開，見正負號及反例；靜止實驗的初始項兩預設仍有效。 |
| 導航與持久狀態 | 兩種建置以鍵盤在全書目錄搜尋 Chapter 3 Problem 20，跳題取得焦點；能先開第一層提示而不開完整詳解，返回、前進、重載仍在題上且維持狀態。另測 Chapter 2 第 17(c) 題與第三章狀態隔離及續讀。 |
| [V27 歷史瀏覽器回歸重跑](EVIDENCE/V31-LEGACY-BROWSER-OBSERVATIONS.json) | 53 篇 × 2 種輸出 × 4 個寬度，共 424 個版面測點，兩種輸出各辨識 188 面板；8 條舊操作流程全過，含 Green 圖、Q5(c)/Q6、Q17 的 246 個時間刻度、Q20 的觸控/播放與 React。0 錯誤、0 失敗。 |
| [同版前後重現](EVIDENCE/V31-BROWSER-OBSERVATIONS.json) | 由固定 V29 `git archive` 實開舊畫面，左右兩個近事件皆曾把原點列為同價；移動震波舊卡確實用一段為正推個別非零。另由第一次未發布候選的固定快照實開並重現兩側四個手輸值被誤標精確事件；更新版這四例均明標不判定同價，原始輸入未被換字。 |

## 七個既有 P1 的保留

按 [V27 數學驗證](V27-MATHEMATICAL-VERIFICATION.md) 的 V26-001 至 007 對照：Green 邊界反例/弱跡、包絡混合偏導、\(C^2\) 非 \(C^3\) 通量、N-wave 端點與 \(L^1\)、特徵前像、正反向流倍率、Hopf–Lax 有限搜尋。原測試均在上面的全套執行；相應教材正文沒有改動。瀏覽器重跑的圖操作和全頁檢查是額外保護，不以畫面抽查取代舊證明或宣稱 V31 新修七項。

## 再做一次

從含兩個固定 Git 物件的本地 V31 根目錄執行；Chrome/Chromium 和 Playwright 另備。建置和暫存不在原 V29 或 V30 checkout 執行。

```sh
npm ci --ignore-scripts --no-audit --no-fund
TSX_DISABLE_CACHE=1 npm test
node scripts/build.mjs
node scripts/build-lessons.mjs --preview
node scripts/check-catalog.mjs
node AUDIT/EVIDENCE/V31-math.mjs
python3 AUDIT/EVIDENCE/V31-structure.py  # 需要 lxml

tmp=$(mktemp -d)
mkdir -p "$tmp/v29" "$tmp/legacy"
git archive 78e1b47b766ff0cfba4fded54cdcc919fe29a2c8 preview vendor | tar -x -C "$tmp/v29"
export MATHFORGE_V29_ROOT="$tmp/v29"
export MATHFORGE_AUDIT_OUTPUT="$tmp/legacy"
# 另可用 MATHFORGE_CHROME、MATHFORGE_PLAYWRIGHT 指向執行檔和 Playwright 入口。
# 若持有首輪未發布候選的快照，MATHFORGE_V31_REJECTED_ROOT 可選擇重現其四個誤標。
node AUDIT/EVIDENCE/V31-browser.mjs > "$tmp/v31-browser.json"
node AUDIT/EVIDENCE/v27-browser.mjs
```

上面使用真 Chromium 引擎在本機 HTTP 測試；窄螢幕及觸控屬模擬，不是實機手機/平板。未測 WebKit/Safari、Firefox、實際讀屏與真人試讀；仍無合法指定印本逐頁覆蓋結果。固定的公開 SHA、預覽及兩個直達網址在發布收據單獨核驗；提交不能預先將自身 SHA 寫入自己的檔案。
