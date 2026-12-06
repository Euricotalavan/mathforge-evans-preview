# 三種讀者的自學任務

**AI 模擬評估。** 讀者輪廓是預設行為規則。主審已讀過教材，不是盲測。這裡刻意關閉詳解，以當下可見的圖、題面或提示檢查某條推理路線是否有可用線索。2 分表示可交付具理由的答案，1 分表示只得到部分或需要超出設定的協助，0 分表示本步卡住。這組分數只比較任務設計。

| 讀者與閱讀條件 | 指定任務 | 模擬答法與卡點 | 結果 |
| --- | --- | --- | --- |
| A 初學者，可畫圖及使用一般微積分 | [Laplace 小球通量](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/laplace.html#flux-lab)，解釋為什麼要用 $r^{1-n}$ 乘面積反推斜率 | 把出入小球的量視為固定。球面面積乘徑向斜率應不變，所以斜率按面積倒數成長。接著能猜到積分在二維會給對數。 | 2 |
| A 操作幾何與加權圖，停在正式證明前 | [熱球權重](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/heat-ball.html#weight-lab)，說明普通球不合適並猜平均需要什麼權重 | 能從 $x\mapsto\lambda x,t\mapsto\lambda^2t$ 辨認普通球縮放不合。不能靠現有圖自行猜 $\lvert y\rvert^2/(4s^2)$；需要先問「哪個邊界會使 log 熱核等位？」。 | 1 |
| A 可變換左右態，停在方程的正式證明前 | [震波割線](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/rankine-hugoniot.html#secant-lab)，以小盒質量平衡推出界面速 | 先畫出穿越界面時增加的長度。每單位時間的質量差為 $s[u]$，等於淨通量差 $[F]$，所以圖上的割線正是速度。這能解釋把左右態交換後割線仍相同。 | 2 |
| B 修過 PDE，習題限看第一層 | [第二章第 23 題](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q23)，先算正負源在特徵錐內的面積 | 用 $\xi=t+x,\eta=t-x$ 將兩條斜邊拉直。互動可遮波形並核對正負區，因此能從分段面積而非硬積分重建答案。 | 2 |
| B 修過 Burgers，可看方向提示及預設事件 | [第三章第 20 題](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q20)，預測首次相遇並在看解答前說出三重同價的來源 | 可從兩條初始直線推出 $t=1$。介面提供三個事件跳轉，且直接印解析軌跡及候選點。依目前順序，無法把點讀值算成自己推到的結果。可加一關只顯 $h$ 的四段斜率。 | 1 |
| B 熟悉一階方程，但需要想起半凹性選擇的理由 | [半凹反例](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/semiconcavity.html#counter-lab)，指出兩個同初值的 a.e. 解為何只能選一個 | 從縫線的導數向上跳看出 $O(h)$ 的正二階差分無法由 $C h^2$ 控制。能用一組兩側差商解釋排除機制。 | 2 |
| C 研究所讀者，知道弱導數與基礎位勢論 | [Green 表示](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/green-function.html#representation)，找出推導依賴的跡與符號 | 可獨立把洞口外法向指向洞內，核得符號。但 $C^1$ 邊界不能從頁面敘述直接推出逐點有限的法向導數，必須補光滑假設／弱跡。 | 1 |
| C 研究所讀者，可使用凸分析，詳解只作比對 | [第三章第 13 題](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q13)，用題設證明最佳起點距離界 | 閉球與零半徑可被正確處理。由於 $DL(v_*)$ 未必存在，現有提示會把讀者帶進錯誤的可微性假設。加入沿線段競爭的次梯度證法才可完成。 | 1 |
| C 能操作分布弱式，可看終值圖而不讀估計細節 | [熵解唯一性](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-duality.html#terminal)，由量測 $\int w\xi$ 反推測試函數，說出為何分兩段時間 | 可選 $\psi(T)=0$，也能由有限速得到共同支撐。無法僅靠現有變形圖決定早期應控制總變差而非最大斜率，需要一次同高壓縮、兩種讀數的對照。 | 1 |

分組 A 5/6、B 5/6、C 3/6。三種任務難度不同，不能把分數當作三種讀者的能力排名。最常見的卡點是從「知道要證什麼」走到「自己找出該引入哪個操作」。
