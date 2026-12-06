# 互動實驗教學評估

以 V25 實際產生的 188 個 figure 為清冊單位。每個面板經 Chromium 開啟；範圍欄位掃描兩端，選單掃描選項，另操作播放與指定手勢樣本。最後欄記可重找的變動控件。控制有反應只支持工程觀察，處置並按數學圖示、讀者的任務及答案何時出現來決定。

「保留」表示有現成明確可重做的任務，「小幅改善」表示可在原模型調順序或標注，「重大改造」表示目前容易誤讀或無法完成原本的教學任務，「合併」表示同一學習動作可共享一個介面。「移除」只用於缺乏獨立價值的面板。未改動 V25 面板。

原始動作、輸出摘要和告警詳見 [瀏覽器記錄](EVIDENCE/BROWSER-OBSERVATIONS.json)。

## river

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [observers-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/river.html#observers-lab) | 保留 | 同一染料由岸上與移動船觀察 | 保留同步時鐘及固定探針 | river-time → 0, 3 有變化，已操作播放 |
| [trace-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/river.html#trace-lab) | 保留 | 把終點沿特徵線回查到初值 | 保留兩座標的起終點對照 | trace-position → -4, 4 有變化 |
| [jump-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/river.html#jump-lab) | 小幅改善 | 看見跳躍可隨流完整平移 | 要求先預測跳點走到哪裡 | jump-time → 0, 3 有變化 |
| [source-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/river.html#source-lab) | 保留 | 拆開原有染料與途中貢獻 | 保留沿線加總口徑 | source-time → 0, 5 有變化 |
| [collision-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/river.html#collision-lab) | 小幅改善 | 相撞顯示狀態依賴速度的障礙 | 在撞前停住讓讀者先預測圖形 | collision-time → 0, 1.7 有變化 |

## laplace

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [rod-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#rod-lab) | 小幅改善 | 改兩端溫度，斜率改而曲率保持零 | 加入同牆溫的彎曲候選作競爭 | rod-left → 0, 100 有變化 |
| [curvature-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#curvature-lab) | 保留 | 鞍形中兩方向彎曲互抵 | 以同總曲率的兩種外觀對照 | curvature-a → -4, 4 有變化 |
| [radial-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#radial-lab) | 小幅改善 | 比較二維對數斜率與高維冪次 | 先遮徑向答案，要求從殼面積猜衰減 | radial-radius → .2, 3 有變化 |
| [flux-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#flux-lab) | 保留 | 縮球但通量守恆 | 保留兩個半徑讀值來引出正規化 | flux-radius → .06, 1.5 有變化 |
| [points-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#points-lab) | 小幅改善 | 兩個點源在截面疊加 | 固定或凍結一點，降低六個旋鈕負擔 | points-aq → -2, 2 有變化 |
| [singular-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#singular-lab) | 合併 | 近奇點時看見截斷而非直接代入 | 與 surgery 用同一個半徑連動 | singular-cut → 0, 7 有變化 |
| [surgery-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#surgery-lab) | 保留 | 挖洞後局部核仍調和 | 保留法向箭頭及所積區域 | surgery-cut → .06, 1 有變化 |
| [limit-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#limit-lab) | 小幅改善 | 分開小球邊界項的存活與消失 | 讓讀者先判哪項剩常數，再顯數值 | limit-cut → .02, 1 有變化 |

## mean-value

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [room-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/mean-value.html#room-lab) | 小幅改善 | 曲線候選與球面平均誤差 | 預設鎖兩項，只比較是否調和 | room-c → 12, 34 有變化 |
| [balance-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/mean-value.html#balance-lab) | 保留 | 半徑改變時觀察球面通量 | 讓零源與非零源保持共同尺度 | balance-radius → .05, 1 有變化 |
| [shape-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/mean-value.html#shape-lab) | 合併 | 峰與鞍的局部彎曲對照 | 引回 Laplace curvature，這裡只看平均 | shape-a → -4, 4 有變化 |
| [spread-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/mean-value.html#spread-lab) | 保留 | 接觸最大值如何擴散 | 保留局部到連通域的步驟 | spread-step → 0, 3 有變化 |
| [unique-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/mean-value.html#unique-lab) | 小幅改善 | 以一個滑桿改差函數 | 用相同邊界資料強制兩候選相碰 | unique-a → -4, 4 有變化 |
| [mollify-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/mean-value.html#mollify-lab) | 小幅改善 | 平滑核支撐和內區尺度 | 標出安全距離以預測可微範圍 | mollify-eps → .05, .7 有變化 |
| [fixed-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/mean-value.html#fixed-lab) | 小幅改善 | 調和函數是徑向平滑的不動點 | 先選核再要求驗算平滑前後 | fixed-eps → .05, .7 有變化 |

## rigidity

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [modes-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#modes-lab) | 小幅改善 | 邊界高頻往內衰減 | 以相同色階和數值誤差呈現 | modes-m → 1, 24 有變化 |
| [estimate-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#estimate-lab) | 重大改造 | 導數階次與尺度同變 | 先固定方向只比較 r 的倍率，再開進階控制 | estimate-k → 1, 12 有變化 |
| [universe-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#universe-lab) | 保留 | 放大觀察球迫使有界斜率降到零 | 保留放大前判哪個量不變 | universe-r → 0, 8 有變化 |
| [potential-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#potential-lab) | 小幅改善 | 比較加入調和背景後的解 | 要求說出遠方衰減排除哪一項 | potential-c → -.8, .8 有變化 |
| [series-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#series-lab) | 小幅改善 | 以圖區分中心附近和收斂半徑 | 讓讀者先指定超出半徑的反例 | series-k → 0, 24 有變化 |
| [remainder-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#remainder-lab) | 合併 | 再操作 Taylor 截斷餘項 | 與 series 改成兩個模式共用同一點 | remainder-n → 1, 50 有變化 |
| [ratio-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#ratio-lab) | 保留 | 同域局部的上下值反差受界 | 用控制點試著超過 Harnack 比率 | ratio-a → 0, .99 有變化 |
| [chain-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rigidity.html#chain-lab) | 小幅改善 | 跨球連接局部估計 | 要求先標一條連通路再自動鋪球 | chain-a → 0, 100 有變化 |

## green-function

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [wall-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#wall-lab) | 保留 | 自由核與修正項在牆上互相抵消 | 保留同點讀兩項的選擇 | wall-r → 0, .94 有變化 |
| [assembly-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#assembly-lab) | 小幅改善 | 拆壁溫及體積熱源 | 先預測哪項會消失，再開總和 | assembly-q → -16, 16 有變化 |
| [swap-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#swap-lab) | 保留 | 互換源與探針以及洞口法向 | 保留雙洞對照並加上兩個主邊界項 | swap-rx → 0, .92 有變化 |
| [mirror-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#mirror-lab) | 保留 | 鏡像正負源配對在壁上為零 | 讓讀者先決定鏡像符號 | mirror-s → -1.6, 1.6 有變化 |
| [half-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#half-lab) | 重大改造 | 三幅 Poisson 核與溫度曲線的尺度彼此不同 | 只保留核歸一化與同軸上邊界傳遞，比較圖收合 | half-x → -3, 3 有變化 |
| [invert-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#invert-lab) | 小幅改善 | 球面反演距離比例 | 以鼠標與鍵盤等價的兩點測距驗證比例 | invert-r → 0, .94 有變化 |
| [ball-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#ball-lab) | 小幅改善 | 球內核質量在離牆近時集中不丟失 | 同軸並揭示節點數和近邊界收斂 | ball-r → 0, .96 有變化 |

## energy-methods

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [uniqueness-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/energy-methods.html#uniqueness-lab) | 小幅改善 | 同邊界差函數的能量 | 先猜零能量能否允許非零常數 | uniqueness-a → -1, 1 有變化 |
| [energy-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/energy-methods.html#energy-lab) | 保留 | 真正解與競爭場能量差 | 要求先拖最小再揭平方公式 | energy-a → -1, 1 有變化 |

## heat

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [rod-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat.html#rod-lab) | 小幅改善 | 固定端點下產生的熱平衡 | 先猜哪個頻率先消失 | rod-t → 0, .65 有變化，已操作播放 |
| [scale-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat.html#scale-lab) | 小幅改善 | 兩個尺度圖呈現 x 按平方根縮放 | 提供同步軸選項辨識變數與縮放 | scale-t → 0, 2 有變化，已操作播放 |
| [kernel-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat.html#kernel-lab) | 保留 | 單點高度和整個球殼質量不同 | 保留峰值與單位總質量的對照 | kernel-t → -2, .5 有變化 |
| [far-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat.html#far-lab) | 保留 | 極遠位置存在小但非零的尾 | 保留 log 視角並標示線性圖零線差異 | far-t → -8, 1 有變化 |
| [mix-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat.html#mix-lab) | 小幅改善 | 局部 g(y)Δy 貢獻加總成卷積 | 先置兩個輸入尖峰，讓讀者預測相加 | mix-type → single, double, box, wave 有變化 |
| [initial-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat.html#initial-lab) | 保留 | 初值逼近拆近區、遠區 | 保留兩塊誤差可分別縮小的操作 | initial-t → -5, 0 有變化 |
| [source-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat.html#source-lab) | 小幅改善 | 改開源時刻與觀察時刻 | 預設一個源，第二個源放比較模式 | source-mode → pulses, steady 有變化，已操作播放 |

## heat-ball

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [snapshot-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-ball.html#snapshot-lab) | 保留 | 在同一場上讓普通快照平均可失敗 | 固定示例，保留中心和平均差 | snapshot-kind → steady, warm 有變化 |
| [scale-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-ball.html#scale-lab) | 保留 | 以變換比較普通球和熱尺度 | 保留兩個圖在同一網格 | scale-l → .5, 2.8 有變化 |
| [geometry-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-ball.html#geometry-lab) | 小幅改善 | 追蹤熱球底端與頂端位置 | 只讓下一步的時空方向出現，截面選項後開 | geometry-r → .65, 2.8 有變化 |
| [weight-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-ball.html#weight-lab) | 重大改造 | 等溫線幾何接上帶權通量 | 拆兩張圖，第一關只猜哪段權重大 | weight-kind → quadratic, constant, linear, wave 有變化 |
| [proof-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-ball.html#proof-lab) | 小幅改善 | 挖掉頂部後比較界面及誤差 | 用先開口估再過極限的操作順序 | proof-mode → original, fixed, cut, psi 有變化 |

## heat-maximum

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [boundary-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-maximum.html#boundary-lab) | 保留 | 上蓋、兩側和底部需要不同資料 | 保留選取邊界模式 | boundary-mode → parabolic, topological 有變化 |
| [maximum-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-maximum.html#maximum-lab) | 小幅改善 | 曲線跟歷史最大值的比較 | 先用一個反例讓讀者猜終點資料的角色 | maximum-mode → initial, side 有變化 |
| [past-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-maximum.html#past-lab) | 重大改造 | 反向熱球串接證明過程 | 減為兩個熱球並讓讀者選可傳遞的路線 | past-mode → narrow, wide, split 有變化 |

## heat-cauchy

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [walls-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-cauchy.html#walls-lab) | 小幅改善 | 截斷時出現人工遠牆 | 預設只變 R，先暴露缺少牆資料 | walls-r → 2, 24 有變化 |
| [barrier-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-cauchy.html#barrier-lab) | 保留 | 障礙壓過指數增長的尺度 | 保留線性與對數說明，加入不夠快反例 | barrier-r → .5, 96 有變化 |
| [limits-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-cauchy.html#limits-lab) | 小幅改善 | 分拆 R 和 ε 的極限方向 | 要求先選破壞證明的交換次序 | limits-stage → start, side, bound, radius, zero 有變化 |
| [unique-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-cauchy.html#unique-lab) | 小幅改善 | 比較上界與零初值 | 明寫此圖展示證明界，別和真實非唯一解混同 | unique-mode → same, plus, minus, flat 有變化 |

## heat-regularity

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [rough-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-regularity.html#rough-lab) | 保留 | 正時間使階梯變光滑、高頻衰減 | 保留兩個反差顯著的初值 | rough-kind → box, wave 有變化 |
| [cutoff-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-regularity.html#cutoff-lab) | 保留 | 圖上分出原解、觀察區及源項 | 先要求在圖上指出哪裡出現截斷導數 | cutoff-c → -.55, .55 有變化 |
| [separation-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-regularity.html#separation-lab) | 小幅改善 | 核奇點與源的距離 | 比較靠近時空最小距離如何控制核 | separation-x → -.5, .5 有變化 |
| [scale-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-regularity.html#scale-lab) | 合併 | 空間半徑和各階導數縮放 | 合併到 separation 後，固定一個維數先算 | scale-r → -2, .6 有變化 |

## heat-energy

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [histories-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-energy.html#histories-lab) | 保留 | 差值極小但可藉重標度讀出 | 保留振幅放大核對並標兩縱軸 | histories-view → current, initial 有變化 |
| [energy-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-energy.html#energy-lab) | 小幅改善 | 梯度平方控制耗散積分 | 對照同總能量不同高頻的衰減率 | energy-view → w, square, gradient, laplace 有變化 |
| [decrease-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-energy.html#decrease-lab) | 保留 | 非增函數可以有限時間歸零 | 保留作為能量法證不完的反例 | decrease-t → 0, 2 有變化 |
| [spectrum-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-energy.html#spectrum-lab) | 小幅改善 | 頻譜與 log 能量的曲率連動 | 先切單頻，再讓讀者自行增加第二頻 | spectrum-kind → pair, one 有變化 |
| [chord-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-energy.html#chord-lab) | 保留 | 以弦連接末值擠出中間值 | 保留近零端點並讓讀者預測界 | chord-kind → real, hypothetical 有變化 |
| [inverse-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-energy.html#inverse-lab) | 保留 | 終值微小高頻可放大成巨大初值誤差 | 保留同一擾動比較兩個時間 | inverse-t → .02, 1.4 有變化 |

## wave

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [compare-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave.html#compare-lab) | 保留 | 同初形的熱與波分道揚鑣 | 保留共同剖面並先用固定觀察點 | compare-t → 0, 4 有變化，已操作播放 |
| [string-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave.html#string-lab) | 重大改造 | 張力箭頭能說明彎曲如何產生加速度 | 加可算的左右斜率差及合力猜想，見原型 | string-shape → cos, ripple 有變化 |
| [launch-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave.html#launch-lab) | 小幅改善 | 初速與初形對應不同的解項 | 先凍結初形，遮其中一個分量 | launch-a → -1.5, 1.5 有變化，已操作播放 |
| [past-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave.html#past-lab) | 保留 | 用錐的端點與區間分別找資料 | 保留兩種初值同一探針 | past-x → -2.8, 2.8 有變化 |
| [packets-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave.html#packets-lab) | 小幅改善 | 相消不意味整個狀態為零 | 預設抵消快照再讓讀者追蹤速度 | packets-a → -1.2, 1.2 有變化，已操作播放 |
| [front-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave.html#front-lab) | 保留 | 支撐外波值為零而熱有尾 | 保留兩條讀值與精度界 | front-x → 1.1, 10 有變化，已操作播放 |
| [mirror-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave.html#mirror-lab) | 小幅改善 | 固定端反射由奇延拓達成 | 讀者先決定延拓符號再切換 | mirror-view → half, odd 有變化，已操作播放 |

## wave-spheres

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [cone-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-spheres.html#cone-lab) | 保留 | 一維依賴和三維球殼的差異 | 保留時空和初值支撐並加精確條件 | cone-n → 1, 2, 3 有變化 |
| [mean-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-spheres.html#mean-lab) | 小幅改善 | 比較全維平均和圖面截面 | 先鎖球心，以兩種資料拆播 | mean-n → 2, 3, 5 有變化 |
| [flux-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-spheres.html#flux-lab) | 保留 | 面積因子如何成為 EPD 的係數 | 保留同半徑在不同維度的比較 | flux-n → 2, 3, 5, 7 有變化 |

## wave-descent

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [lift-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-descent.html#lift-lab) | 小幅改善 | 三維與一維運算對應到乘 r | 要求猜哪個因子會平衡原點 | lift-n → 2, 3, 5 有變化 |
| [shell-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-descent.html#shell-lab) | 保留 | 支撐與反向球殼不交便收不到訊號 | 保留切球條件和計算範圍 | shell-d → 2, 5 有變化 |
| [project-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-descent.html#project-lab) | 保留 | 球面上下兩張投影產生根號權 | 保留赤道附近的面積增幅 | project-view → cross, oblique 有變化 |
| [clap-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-descent.html#clap-lab) | 保留 | 奇偶維的尾巴可直觀看見 | 保留同類初速、兩個宇宙的同步時鐘 | clap-d → 2.2, 5.4 有變化，已操作播放 |

## wave-dimensions

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [steps-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-dimensions.html#steps-lab) | 小幅改善 | 反覆微分的規則在不同維度改變 | 定位公式的 j 索引再展示更高一階 | steps-n → 3, 5, 7, 9 有變化 |
| [reach-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-dimensions.html#reach-lab) | 保留 | 各維比較殼、球和尾巴 | 保留同時刻同支撐尺寸 | reach-n → 1, 2, 3, 5, 4 有變化 |

## wave-duhamel

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [pulses-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-duhamel.html#pulses-lab) | 小幅改善 | 不同時刻的瞬間推動加總 | 先用單一脈衝，再展開額外推動 | pulses-edit → 0, 1, 2 有變化，已操作播放 |
| [source-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-duhamel.html#source-lab) | 保留 | 積分只看到反向錐交會的源 | 先手動圈交集再讀解的貢獻 | source-x → -2.2, 2.2 有變化 |

## wave-energy

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [stand-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-energy.html#stand-lab) | 小幅改善 | 能量在速度與斜率間交換 | 先猜位移過零時的兩個比例 | stand-a → 0, 2 有變化，已操作播放 |
| [flux-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-energy.html#flux-lab) | 保留 | 能量從觀察區端點進出 | 保留左右兩端方向並印能量平衡 | flux-c → -1, 4 有變化 |
| [shrink-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-energy.html#shrink-lab) | 保留 | 移動球邊界同時帶走能量 | 把薄殼面積與速度在圖中明寫 | shrink-n → 1, 2, 3, 5 有變化 |
| [ineq-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-energy.html#ineq-lab) | 小幅改善 | 逐點比較通量及邊界懲罰 | 先讓讀者找剛好等號的參數 | ineq-v → -2.5, 2.5 有變化 |
| [depend-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/wave-energy.html#depend-lab) | 合併 | 依賴域和初值支撐交會 | 和 cone/final 圖保留一個入口，新增能量版推論跟圖 | depend-x → -1.4, 1.4 有變化 |

## chapter-two

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [compare-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/chapter-two.html#compare-lab) | 小幅改善 | 同一擾動放進四種 PDE | 一次顯兩種模型和共同觀測問題 | compare-kind → transport, laplace, heat, wave 有變化 |

## problems-transport

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [reaction](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-transport.html#q1) | 保留 | 移動者的值會成倍變化 | 保留跟著水走後自求積分因子 | b → -2, 2 有變化 |

## problems-laplace

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [perturb](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q4) | 保留 | 檢查嚴格化的小擾動 | 保留空間、時間兩個對照 | kind → space, time 有變化 |
| [distance](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q7) | 小幅改善 | 球內點到球面的近遠距離 | 先讓讀者用三角不等式給界 | r → 0, 0.95 有變化 |
| [boundary](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q9) | 保留 | 貼近邊界時函數趨零但斜率未必有界 | 保留差商的 log 視角 | p → -12, 0 有變化 |
| [kelvin](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q11) | 小幅改善 | 反演半徑乘積與維度權因子 | 先隱藏權因子讓讀者算維數差 | p → -3, 3 有變化 |

## problems-heat

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [gaussian](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q13) | 保留 | 階梯初值導數變成 delta 的平滑 | 保留半高和總積分的讀值 | p → -2, 0.65 有變化 |
| [wall](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q15) | 小幅改善 | 牆源歷史如何延遲進到室內 | 預設一事件，先猜峰值是否錯過加熱時間 | kind → pulse, step 有變化 |

## problems-wave

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [elastic](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q21) | 小幅改善 | 縱波與橫波的兩種方向可比較 | 用同一振幅和固定參考軸處理兩張圖 | m → 0.4, 2 有變化 |
| [telegraph](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q22) | 保留 | 雙速隨機路徑對應 PDE | 保留固定種子並清楚標樣本與理論 | d → 0.05, 3 有變化 |
| [diamond](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q23) | 保留 | 畫出正負源和反向錐交面積 | 保留先遮值及特徵座標切換 | x → -4, 6 有變化 |
| [split](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q24) | 保留 | 分離後交叉能量消失 | 保留直觀與積分的同一時間 | a → -1, 1.6 有變化 |

## complete-integrals

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [mix-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/complete-integrals.html#mix-lab) | 保留 | 同一相加操作在線性和非線性產生不同結果 | 保留跨模型反例 | mix-kind → transport, eikonal 有變化 |
| [family-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/complete-integrals.html#family-lab) | 小幅改善 | 參數變動是否產生獨立斜率 | 依序開 b 與 a，讓讀者先數秩 | family-kind → free, redundant 有變化 |

## envelopes

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [lines-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/envelopes.html#lines-lab) | 保留 | 兩條相鄰直線交點趨向切點 | 保留 h 正負兩側和極限點 | lines-n → 3, 41 有變化 |
| [cone-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/envelopes.html#cone-lab) | 小幅改善 | 由所有角度比較原曲面與包絡 | 先畫一個鄰近交點，再轉過角度 | cone-r → 0, 1.5 有變化 |
| [branches-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/envelopes.html#branches-lab) | 重大改造 | 參數方程挑分支的模型混合多圖與多狀態 | 一次只展示兩條同參數約束，延後其餘視角 | branches-kind → zero, constant, shift, fold 有變化 |

## characteristic-collision

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [roads-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-collision.html#roads-lab) | 小幅改善 | 速度是否依賴高度，決定特徵是否相撞 | 把常速與變速並排在共同時間 | roads-shape → sine, tanh 有變化 |
| [crash-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-collision.html#crash-lab) | 保留 | 相撞時古典剖面失效 | 保留臨界與相遇預設，主動預測先出事的位置 | crash-A → 0.3, 2 有變化，已操作播放 |

## characteristic-odes

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [state-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-odes.html#state-lab) | 小幅改善 | 跟著路徑追蹤 F 是否保留 | 可先隱藏 F 讀值並要讀者猜守恆 | state-v → 0.55, 1.6 有變化 |
| [rotate-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-odes.html#rotate-lab) | 小幅改善 | 投影陰影與同軌跡值的對照 | 標出兩圖共用觀察點和時間 | rotate-kind → spot, ribbon 有變化 |
| [normal-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-odes.html#normal-lab) | 保留 | 法向初值給兩個梯度方向 | 保留分支切換並加「現在選哪支」判準 | normal-kind → circle, line, ellipse, wave 有變化 |
| [book-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-odes.html#book-lab) | 重大改造 | 三個原書例共用標籤但不共用判準 | 提供每例唯一的預測題，先練一個再切 | book-kind → 1, 2, 3 有變化 |

## characteristic-boundary

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [road-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-boundary.html#road-lab) | 保留 | 沿道路已知的一半梯度對比橫向自由度 | 保留多候選同邊界值 | road-a → -1.5, 1.5 有變化 |
| [roots-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-boundary.html#roots-lab) | 保留 | 代數根與橫截性是兩個檢查 | 保留碰到切線的預設 | roots-a → -1.4, 1.4 有變化 |
| [cross-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-boundary.html#cross-lab) | 小幅改善 | 同一直線換邊界後可失去橫截 | 先選預測哪個幾何案例全部失效 | cross-road → -90, 90 有變化 |

## characteristic-local

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [grid-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-local.html#grid-lab) | 保留 | 參數網格摺疊與 Jacobian 有關 | 保留小格投影，把面積符號可視化 | grid-view → both, parameter, physical 有變化 |
| [error-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-local.html#error-lab) | 小幅改善 | Z 的直接變化與 P·X 的檢驗 | 把必須等零的量固定在同一縱軸 | error-a → -1.2, 1.2 有變化 |
| [inflow-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-local.html#inflow-lab) | 小幅改善 | 回查邊界哪裡真的有前像 | 加入選觀測點而非只有參數點 | inflow-kind → attract, across, split 有變化 |
| [fold-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/characteristic-local.html#fold-lab) | 重大改造 | 歸一化時間與物理時間讀值混用 | 滑桿、軸和狀態統一 t 或並列 τ | fold-A → .4, 2 有變化，已操作播放 |

## path-action

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [route-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/path-action.html#route-lab) | 保留 | 同終點同用時，折線花費更多 | 保留拖曳和鍵盤替代，增加猜哪段最昂貴 | route-preset → steady, fast, detour, pause, custom 有變化 |
| [variation-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/path-action.html#variation-lab) | 小幅改善 | 圖上估計擾動的一次變化 | 先顯正負 ε 的兩點再顯局部斜率 | variation-mode → 1, 2 有變化 |
| [critical-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/path-action.html#critical-lab) | 保留 | 駐點可能由最小變成失穩 | 保留閾值與跨越後的能量對照 | critical-ratio → 0.45, 1.6 有變化 |

## hamilton-ode

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [osc-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hamilton-ode.html#osc-lab) | 小幅改善 | 思考恢復力如何反轉速度 | 暫停在轉向前，請讀者猜 p 的號 | osc-m → 0.5, 3 有變化，已操作播放 |
| [momentum-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hamilton-ode.html#momentum-lab) | 保留 | 斜率不嚴格遞增時反解可能多值 | 保留同動量對照不同速度 | momentum-kind → quadratic, quartic, flat, double 有變化 |
| [phase-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hamilton-ode.html#phase-lab) | 合併 | 重複 osc 的軌跡但多相圖 | 保留相圖為 osc 的附加視角 | phase-m → 0.5, 3 有變化，已操作播放 |

## legendre-transform

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [support-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/legendre-transform.html#support-lab) | 保留 | 上下平移直線如何碰到函數 | 保留截距和斜率分工，先定哪側為合法 | support-p → -2, 2 有變化 |
| [dual-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/legendre-transform.html#dual-lab) | 小幅改善 | 共軛配對與試算點同圖 | 固定一端，讓讀者自己找使差值為零的另一端 | dual-kind → unit, mass, power 有變化 |
| [well-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/legendre-transform.html#well-lab) | 保留 | 同價點和雙重共軛填平雙井 | 保留多極小候選，補平坦段判斷 | well-p → -3, 3 有變化 |

## hopf-lax

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [departure-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax.html#departure-lab) | 保留 | 比較不同起點成本與低谷 | 保留手選起點與自動極小點的切換 | departure-g → up, down, cosine, zero 有變化 |
| [straight-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax.html#straight-lab) | 保留 | Jensen 使折線比直線昂貴 | 從路徑中點拖曳後直接比速度平均 | straight-kind → square, flat 有變化 |
| [coercive-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax.html#coercive-lab) | 小幅改善 | 最佳點不能逃到無窮遠 | 讓讀者先估邊界再開陰影 | coercive-k → 0, 2 有變化 |

## hopf-lax-dynamic

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [stages-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax-dynamic.html#stages-lab) | 保留 | 全程和分段成本相同的條件 | 保留中途站拖曳與最低值模式 | stages-g → zero, up, down 有變化 |
| [corners-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax-dynamic.html#corners-lab) | 保留 | Lipschitz 解可以在正時間保留尖角 | 保留導數空心點與時間對照 | corners-g → up, down 有變化 |
| [switch-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax-dynamic.html#switch-lab) | 小幅改善 | 同價點附近最佳起點突然換邊 | 先在成本圖猜何時換邊，再畫全局 | switch-x → -2, 2 有變化 |

## hopf-lax-solution

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [short-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax-solution.html#short-lab) | 重大改造 | 差商方向、時間尺度、速度與最優路徑同畫 | 分兩關，先練任選路徑的不等式，再開等號 | short-g → up, down 有變化 |
| [collision-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hopf-lax-solution.html#collision-lab) | 保留 | 特徵不再單值時的成本選擇 | 保留折疊、競爭起點與函數圖的連動 | collision-a → 0.5, 2 有變化，已操作播放 |

## semiconcavity

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [counter-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/semiconcavity.html#counter-lab) | 保留 | 同初值的 a.e. 解可在晚時出現尖角 | 保留延遲初值及選擇條件 | counter-t → 0, 2.5 有變化 |
| [difference-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/semiconcavity.html#difference-lab) | 小幅改善 | 差分換成弦與中點的比較 | 先選 h 的縮小方向並要求預測比值 | difference-kind → up, down, square 有變化 |
| [correct-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/semiconcavity.html#correct-lab) | 保留 | 減二次項後弦在中點下方 | 保留可調閾值並要求找最小係數 | correct-kind → sine, down, up 有變化 |

## hj-weak-solutions

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [curvature-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hj-weak-solutions.html#curvature-lab) | 保留 | 加強 H 凸性使共軛 L 的上曲率降低 | 保留同一 θ 的雙圖 | curvature-theta → 0.25, 3 有變化 |
| [routes-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hj-weak-solutions.html#routes-lab) | 重大改造 | 兩種候選點搬法與推導同時顯示 | 固定單例，用問題逐步切換哪項抵消 | routes-kind → shift, fixed 有變化 |
| [regularize-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hj-weak-solutions.html#regularize-lab) | 小幅改善 | 從不半凹資料演化到 t>0 的上界 | 把位置、時刻拆成先後兩步 | regularize-kind → up, down 有變化 |

## hj-uniqueness

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [linearize-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hj-uniqueness.html#linearize-lab) | 小幅改善 | 用線段平均重寫非線性差 | 先讓讀者猜比較到的是端點 DH 或平均 | linearize-p → -1.5, 1.5 有變化 |
| [divergence-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hj-uniqueness.html#divergence-lab) | 保留 | 單側散度界允許大負壓縮 | 保留係數滑桿與上界共軸 | divergence-a → 0, 2 有變化 |
| [cone-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hj-uniqueness.html#cone-lab) | 小幅改善 | 空間移動邊界阻止能量流入 | 先讓讀者猜速度不足時哪面失效 | cone-x → -1, 1 有變化，已操作播放 |
| [cutoff-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/hj-uniqueness.html#cutoff-lab) | 重大改造 | 初始時間奇異界使 Gronwall 推不出唯一性 | 反例與真正估計分兩個可闖關的頁籤 | cutoff-delta → 0.01, 0.8 有變化 |

## conservation-integral

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [traffic-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/conservation-integral.html#traffic-lab) | 小幅改善 | 車向前走而高密度界面向後 | 先問固定觀察點看到何時壅塞 | traffic-left → 0, 1 有變化，已操作播放 |
| [weak-probe-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/conservation-integral.html#weak-probe-lab) | 保留 | 跨過跳躍的測試才能收到殘差 | 保留測試支撐四個預設，先不顯速度 | weak-probe-x → -1.15, 1.15 有變化 |

## rankine-hugoniot

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [secant-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rankine-hugoniot.html#secant-lab) | 保留 | 同一割線在通量與時空圖上給震波速度 | 保留兩側切線的對照 | secant-left → -1, 1.5 有變化 |
| [formation-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rankine-hugoniot.html#formation-lab) | 小幅改善 | 碰撞前古典、碰撞後弱解界面 | 把 t=1 前後做明確分段按鈕 | formation-t → 0, 2.8 有變化，已操作播放 |

## shock-entropy

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [alternatives-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/shock-entropy.html#alternatives-lab) | 保留 | 同初值兩個弱解構成可見反例 | 先讓讀者選哪個是上升跳 | alternatives-t → 0.05, 2.2 有變化 |
| [entropy-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/shock-entropy.html#entropy-lab) | 保留 | 相同割線速度但特徵流向相反 | 保留交換兩態的動作 | entropy-right → -1, 1 有變化 |
| [fan-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/shock-entropy.html#fan-lab) | 小幅改善 | 扇邊連續而斜率可跳 | 要求先找哪個導數不連續 | fan-t → 0.1, 2.2 有變化 |
| [interaction-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/shock-entropy.html#interaction-lab) | 保留 | 震波吃掉稀疏扇後速度改變 | 保留首次遇扇的預設與左右跡 | interaction-t → 0, 7 有變化，已操作播放 |

## lax-oleinik

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [primitive-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/lax-oleinik.html#primitive-lab) | 保留 | 原始積分以斜率記錄狀態 | 保留正負區間一起積的探針 | primitive-x → -1.5, 2.5 有變化 |
| [pipeline-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/lax-oleinik.html#pipeline-lab) | 小幅改善 | 最佳起點與回讀狀態的三步關係 | 預設遮住最後一步等待推導 | pipeline-x → -1, 4.5 有變化 |
| [velocity-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/lax-oleinik.html#velocity-lab) | 小幅改善 | G、L 和速度互為關係 | 先用二次通量做一次預測，再切四次 | velocity-v → -2.75, 2.75 有變化 |
| [pairing-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/lax-oleinik.html#pairing-lab) | 保留 | 交叉配對可被凸性便宜地解開 | 保留拖曳，先記錄哪一組總成本較低 | pairing-x1 → -2, 2 有變化 |

## lax-oleinik-integral

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [minimizers-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/lax-oleinik-integral.html#minimizers-lab) | 保留 | 同價時左右跡可能不同 | 保留零點預設，先顯兩個起點再顯跡 | minimizers-x → -2.6, 2.6 有變化 |
| [pulse-cost-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/lax-oleinik-integral.html#pulse-cost-lab) | 保留 | 分段候選成本決定震波及稀疏扇 | 保留與時空剖面的鎖定 | pulse-cost-x → -1, 4.5 有變化，已操作播放 |
| [test-proof-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/lax-oleinik-integral.html#test-proof-lab) | 重大改造 | 測試函數導數和初始項直接畫好 | 先猜支撐是否碰 t=0 再揭對應項 | test-proof-x → -1.4, 1.4 有變化 |

## entropy-estimate

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [ruler-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-estimate.html#ruler-lab) | 保留 | 割線跨下跳仍可能符合單側界 | 保留跨波預設 | ruler-mode → down, up, fan 有變化 |
| [order-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-estimate.html#order-lab) | 小幅改善 | 終點差或最佳起點差決定和式 | 要求先選哪一種距離可增不減 | order-mode → pulse, down, fan 有變化 |
| [subtract-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-estimate.html#subtract-lab) | 保留 | 扣掉線性上界後是否整體不增 | 保留 C 閾值用來自行找界 | subtract-mode → down, up, fan, pulse 有變化 |

## entropy-duality

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [source-test-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-duality.html#source-test-lab) | 保留 | 沿終點特徵倒積分得到對偶測試 | 保留反向動畫，先請讀者決定終值 | source-test-x → -1.9, 1.9 有變化，已操作播放 |
| [deform-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-duality.html#deform-lab) | 重大改造 | 壓縮導致導數放大，但符號與 TV 的分工不顯 | 改成同圖拆無窮範數與 TV，再用出射方向判 | deform-k → -0.65, 0.95 有變化 |

## entropy-uniqueness

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [variation-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-uniqueness.html#variation-lab) | 保留 | 拉回分割驗證 TV 不隨單調座標變 | 保留分割折線連接 | variation-shape → single, multiple 有變化 |
| [split-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-uniqueness.html#split-lab) | 重大改造 | τ 和 ε 的兩個極限被畫在同屏 | 拆成固定 τ 與之後 τ 下降的操作，先做失敗路線 | split-tau → 0.02, 0.7 有變化 |

## riemann-problem

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [riemann-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/riemann-problem.html#riemann-lab) | 小幅改善 | 震波、扇及常數解同個介面 | 預設只可交換左右，二次變形收折 | riemann-l → -1.5, 1.5 有變化 |
| [fan-shape-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/riemann-problem.html#fan-shape-lab) | 保留 | 扇內射線直但剖面可以彎 | 保留二次與非二次對比 | fan-shape-kind → burgers, quartic 有變化 |
| [riemann-cost-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/riemann-problem.html#riemann-cost-lab) | 保留 | 震波成本同價、扇內同出生點 | 保留方法切換及兩種截面 | riemann-cost-kind → burgers, quartic 有變化 |

## decay-sup

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [drift-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/decay-sup.html#drift-lab) | 保留 | 移動座標露出 t 指數而漂移不變 | 保留原座標與移動座標 | drift-k → 0, 10 有變化，已操作播放 |
| [square-root-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/decay-sup.html#square-root-lab) | 小幅改善 | 平方成本逼出 √t 尺度 | 要求讀者先選放大 t 4 倍時可走多遠 | square-root-k → 0, 9 有變化 |

## n-wave

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [memory-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/n-wave.html#memory-lab) | 保留 | 累積最小值與總積分篩出 p、q | 保留兩個初值共享記憶的預設 | memory-x1 → -3.5, 3.5 有變化 |
| [rescale-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/n-wave.html#rescale-lab) | 小幅改善 | 相似座標顯示固定形狀，但原座標的自動尺隱去空間變寬 | 保留原與相似座標，讓原座標可鎖定寬度以比較波前 | rescale-p → 0, 4 有變化 |
| [bands-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/n-wave.html#bands-lab) | 重大改造 | 區間參數多，容易誤認數值 C 是一般定理 | 先鎖一個 Burgers 範例，再讓讀者分三區 | bands-k → 0, 12 有變化 |
| [converge-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/n-wave.html#converge-lab) | 小幅改善 | 不同初值可有相同 N 波 | 先遮最終剖面，讓讀者從 p、q 作預測 | converge-k → 0, 12 有變化，已操作播放 |

## problems-geometry

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [q2-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-geometry.html#q2-lab) | 小幅改善 | 直接檢驗線及平面與包絡相切 | 把切點值遮起來，分兩個族操作 | a → -2, 2 有變化 |

## problems-characteristics

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [q5-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-characteristics.html#q5-lab) | 重大改造 | 特徵格的退化像畫成整條 y=2 | 只標折點 (2,2)，另外把壓扁參數線畫出 | case → a, b, c 有變化 |
| [q6-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-characteristics.html#q6-lab) | 重大改造 | 密度與面積乘積守恆，但前向 Jacobian 運用同符號 | 並列 K 與 1/K，附沿流方向 | a → -1, 1 有變化 |

## problems-variational

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [q9-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q9-lab) | 保留 | 自由起點由邊界項決定 | 保留加/不加初始成本的比較 | t → 0.5, 3 有變化 |
| [q10-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q10-lab) | 小幅改善 | 正定二次共軛交換橢圓主軸代價 | 先指定 v，請自己算對偶點 | a → 0.3, 3 有變化 |
| [q11-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q11-lab) | 保留 | 折角支持多條線，區外共軛無限 | 保留越界事件 | v → -1.8, 1.8 有變化 |
| [q13-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q13-lab) | 保留 | 最小點真的能落在閉球表面 | 保留線性反例及零半徑的預設 | x → -2, 2 有變化 |
| [q14-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q14-lab) | 小幅改善 | 閉集各組分最近點可並列 | 選兩分量例，要求先猜骨架上的最近點數 | set → point, pair, disk, nonconvex 有變化 |
| [q16-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q16-lab) | 小幅改善 | 最小點移動但最優值誤差受控 | 把兩個極小化點和最大差的來源畫在同一張圖 | x → -3.14, 3.14 有變化 |

## problems-conservation

| 互動定位 | 處置 | 教材任務與鑑別 | 下一步 | 瀏覽器取樣 |
| --- | --- | --- | --- | --- |
| [q17-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q17-lab) | 重大改造 | 向下震波與局部非有界可以用兩側跡驗算，最大時間卻越過圖框 | 依值域調整下界並裁切圖層，再改正題名 | t → 0.1, 5 有變化 |
| [q20-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q20-lab) | 保留 | 三次相遇與全域同價候選相互驗算 | 保留事件控制，進階可加分前後的預測如原型 | t → 0.02, 18 有變化 |
