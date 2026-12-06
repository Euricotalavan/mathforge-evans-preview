# V30 真人試讀方案

本輪交付測試材料，尚未招募或測試真人。原九題及其 AI 模擬記錄完整保存。正式試讀可用 [紀錄表](V30-READER-FORM.html)，建議下載後在瀏覽器開啟，完成後匯出 CSV。[原九項任務及既有尺度](SELF-STUDY.md)

## 執行規則

- 以匿名代碼記錄，先記先備及自選裝置。將操作卡關與數學卡關分開。在閱讀材料前先讀任務一次。
- 先給零提示嘗試，讀者要求時才給該題允許的一層。記每一層和介面協助。計時只用於安排流程與辨認停頓。
- 每題的數學得分沿用 0、1、2。2 為答對且有足夠的理由，1 為答案或理由部分完成，0 為無法開始或主要推論錯誤。提示數另列。遷移題同樣另評 0、1、2。完成、興趣一至五級、是否想繼續，各用獨立欄位。
- 如果做跨版比較，輪換 V25、V28、V29 的閱讀順序。同一受試者在多版重做可以產生熟悉效應，記下各版順序及是否已看過答案。若人數允許，用不同受試者先讀不同版本，觀察共同卡點。小樣本結果用來找困難。

| 讀者 | 保留原任務 | 可使用的提示 |
| --- | --- | --- |
| A 初學 | A1 Laplace 小球通量，解釋面積如何補償 \(r^{1-n}\)。A2 熱球權重，說明普通球不適合並猜權重。A3 震波割線，用小盒質量平衡推出速度。 | A1 幾何和通量圖。A2 幾何及加權圖，停在證明前。A3 可變換左右態，停在正式證明前。 |
| B 複習 | B1 第二章第 23 題，核對錐內正負源的面積。B2 第 20 題，猜首次相遇與三重同價來源。B3 半凹反例，辨認同初值兩個 a.e. 解之選擇。 | B1 第一層。B2 方向提示、預設事件。B3 可操作反例模型。 |
| C 嚴謹證明 | C1 Green 表示，找出邊界跡與符號。C2 第 13 題，從題設推出起點距離界。C3 熵唯一性，反推終值測試並說明兩段時間。 | C1 可讀整段證明。C2 詳解供事後對照。C3 終值圖，先不讀估計。 |

新版每類另加一項，使用同一 0–2 尺度。

| 任務 | 可用提示與查核答案 | 遷移 |
| --- | --- | --- |
| A4 高維波動 | 可開徑向權重一層。說出三維能消兩項，五維仍留下值項。 | 換七維後計算殘差的係數與 \(r\) 次方。 |
| B4 波動依賴域 | 可改擾動位置與時間。用一次分離、一次相交說明結論的差別。 | 用一處抵消或波前未到的例子解釋「可能」與「必然」。 |
| C4 小題及證明跳轉 | 在 Chapter 2 搜尋 17(c)，只開本小題一次提示，寫出二階鏈鎖律；跳到 (d)，重載檢查狀態。 | 用同一恆等式判斷 \(u_t^2\) 是否為次解，記錄跨篇續讀及鍵盤焦點是否清楚。 |

## 創作者的 25 分鐘路線

每站五分鐘。用約三分鐘比較三版的相同題目，再用兩分鐘寫下理由、疲倦位置和多餘控制。V29 欄使用發布分支的預覽。

| 站點 | 同題任務 | 三版入口 |
| --- | --- | --- |
| 1 河流 | 船在兩個染料源之間，來源為零時濃度還會增嗎？說明式 (5) 如何記帳。 | [V25](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/river.html#sources) · [V28](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/99c6476cbb2ed72fa46bab87e8185283acbf96d3/preview/river.html#sources) · [V29](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/focused-interactions-v29/preview/river.html#sources) |
| 2 高維波動 | 在看到消去公式前，猜五維只乘半徑冪次是否足夠。 | [V25](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-dimensions.html) · [V28](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/99c6476cbb2ed72fa46bab87e8185283acbf96d3/preview/wave-dimensions.html) · [V29](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/focused-interactions-v29/preview/wave-dimensions.html) |
| 3 熵解對偶 | 給正來源，先選測試函數的端點，再預測較早的符號。 | [V25](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-duality.html) · [V28](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/99c6476cbb2ed72fa46bab87e8185283acbf96d3/preview/entropy-duality.html) · [V29](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/focused-interactions-v29/preview/entropy-duality.html) |
| 4 N-wave | 同總量、最低累積不同時，猜左側寬度是否相同。 | [V25](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/n-wave.html) · [V28](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/99c6476cbb2ed72fa46bab87e8185283acbf96d3/preview/n-wave.html) · [V29](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/focused-interactions-v29/preview/n-wave.html) |
| 5 第 20 題 | 先畫兩道波及扇的邊界，選出第一次相遇。 | [V25](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q20) · [V28](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/99c6476cbb2ed72fa46bab87e8185283acbf96d3/preview/problems-conservation.html#q20) · [V29](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/focused-interactions-v29/preview/problems-conservation.html#q20) |

每站固定回答五問。哪版最易懂？哪版最引起好奇？有沒有在答案出現前想到下一步？在哪個畫面開始疲倦？哪個控制或圖形可以省掉？

V30 將數學、教學、互動易用性各自驗收。若讀者反覆在同一處卡住，保留題目、當下畫面、提示順序及原話，再對照版本差異。即使完成較快，仍以理由及遷移結果判斷。
