# V30 最終覆蓋複查

## 參考版本和查核層級

Lawrence C. Evans, *Partial Differential Equations*, 第二版，AMS Graduate Studies in Mathematics 19（2010），印本 ISBN 9780821849743。[AMS 第二版出版資料](https://www.ams.org/journals/notices/201004/rtx100400501p.pdf#page=1)；[同 ISBN 館藏書目與章級目次](https://openlibrary.org/books/OL24547551M/Partial_Differential_Equations)；[出版社提供的有限 Google Books 試讀／書目](https://books.google.ca/books?id=Xnu0o_EJrCQC)。書目只確立版本和正文架構；未取得經授權且涵蓋印本 p.17–158 的逐頁原文，不能把 V26 引用或不明來源整本掃描當作本輪原書實讀。這個限制不影響直接重推已寫下的數學，但影響「原書有、教材沒寫」的窮舉。以下印本頁碼採既有掃描索引，不將電子平台標不同章起頁默默換成印本頁。[V26 清單（原樣保存）](COVERAGE.md)。

判定層級：
- **形式留存**：固定 V25/V29 Git 檔、原標題／公式 tag／題號與詳解結構比較。章級不 = 一一原文比對。
- **完整推導抽核**：本輪另行推得者，列明位置；不表示同篇所有例子均已重證。
- **外部結果引用**與**附加教學案例**另列；只出現在互動不作正式證明。
- **原書未充分核**：需取得合法版面才能核對逐頁尤其 Remarks、非編號例及參考文獻；不能標為「完整」。

|原書範圍（印本初頁依 V26 對照）|V29 位置|核對層級／留意缺口|
|---|---|---|
|§2.1 pp.17–19 傳輸| `river#trace,#sources,#transport-weak`|形式留存；特徵平移、Jacobian 1、沿線弱式重算，Ch3 Q4 直接連入。弱式猜想為補充教學。|
|§2.2 pp.19–41 Laplace| `laplace`、`mean-value`、`rigidity`、`green-function`、`energy-methods`|抽核 Green 定理 12–13 的洞口符號、兩種邊界理論、對稱；用到 Schauder、跡定理、Lax–Milgram、Perron 都是明列外部定理。C¹ 弱跡非逐點核；球／半空間兩明式保留。|
|§2.3 pp.42–63 熱| `heat`、`heat-ball`、`heat-maximum`、`heat-cauchy`、`heat-regularity`、`heat-energy`|形式及證明路線保留。抽核縮放、熱球側界權重、遠牆極限相依；Duhamel 增有限時帶共同空間緊支撐，屬補足適用假設，不將每個 t 的孤立條件代替。|
|§2.4 pp.63–81 波動| `wave`、`wave-spheres`、`wave-descent`、`wave-dimensions`、`wave-duhamel`、`wave-energy`、`chapter-two`|形式留存。抽核球平均殘差、三維代入、高維降維測例與局部能量縮區速度，奇偶完整公式仍有正文定位。|
|§2.5 pp.81–86 習題| `problems-transport`、`problems-laplace`、`problems-heat`、`problems-wave`|教材的 24 題及 22 小題均在固定版。V29 從共用答案移到小題，不能只比較前後區塊 ID；題、提示、證明物件另核。|
|§2.6 p.86 文獻| `chapter-two#references`、`n-wave#references`|引用索引存在，不當作外冊已讀。|
|§3.1 pp.90–94 完全積分、包絡| `complete-integrals`、`envelopes#theorem,#spheres,#subfamilies`|形式保留。球帽符號及滿秩抽核通過；區分參數駐點、極值及 IFT。|
|§3.2 pp.94–110 特徵| `characteristic-collision`、`characteristic-odes`、`characteristic-boundary`、`characteristic-local`|抽核 Q5(c) 退化像、形式域與真可達域；流須存在，非任意平滑速度保證全域流。|
|§3.3 pp.110–130 HJ| `path-action` 到 `hj-uniqueness`|形式及 Lemma/Thm 等級留存。抽核有限半徑、Fenchel 等號、半凹性初時間壞因子。位置成本例留概念說明，不在改造後的等速面板偽造證明。|
|§3.4 pp.130–154 守恆律| `conservation-integral` 到 `n-wave`|抽核平滑估計、$C^2$ 通量的唯一性、Riemann、N-wave 端點與 Q20 兩路。新增補例假設有 V30-004，非一般弱定理失效。|
|§3.5 pp.154–158 習題| `problems-geometry`、`problems-characteristics`、`problems-variational`、`problems-conservation`|教材 20 題 14 小題在位；Ch3 Q2 雖兩物件但原索引不將它算標號小題。三個有關舊 P1：Q5(c)、Q6、Q13 及 Q20 均重證核心。|
|§3.6 p.158 文獻| `n-wave#references`、`problems-conservation` 文末|標為引用；未由目錄反推每筆引文都完整。|

原版範圍內形式比對見 [逐篇](EVIDENCE/V30-source-coverage.csv)、[44 題與 36 小題保留](EVIDENCE/V30-question-inventory.csv)。基準外可加導讀、測試函數練習和數值圖，但不能假裝是原書的一個編號定理。沒有因 Chapter 4 引文展開或審查 Chapter 4。正式覆蓋驗收仍需原書合法逐頁複核。

本輪獨立的來源差異表：53 篇中 11 篇 HTML 逐位元相同；V25 已有的顯式公式 tag 出現次數無一在 V29 減少。只看到兩個原有 DOM ID 消失，即 mean-value 的 shape-a、shape-b，原功能改為峰／鞍比較並保留面板入口。44 題皆有可定位的完整解答區塊；33 題的正規化詳解文字無變，差異不能僅由文字變更判定原書性質已遺失。特別讀過 [44 題的數學核對](EVIDENCE/V30-QUESTION-MATH.md)，覆蓋仍保留書目級和逐頁級的區別。
