# 怎樣讓測試函數替我們量出差值？

適用頁面 [entropy-duality](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-duality.html#theorem) 與 [entropy-uniqueness](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-uniqueness.html)。本段是教學重建。

## V25 的局部寫法

V25 進入差方程後直接安排終值問題，接著在 [source-test-lab](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/entropy-duality.html#source-test-lab) 觀看特徵線上的源積分。它很好地解釋「已寫下的測試函數怎麼算」，讀者卻還沒有自己選擇要消去哪一項。在變形實驗中，圖形高度相同、寬度改變，容易讓人把最大斜率和總變差想成同一件事。

## 新的起點

牆上有一個未知的差 $w$。給你一盞小燈 $\xi$，你想量的是 $\iint w\xi$。但弱方程收進來的是 $\iint w(\psi_t+b\psi_x)$。假設可以命令儀器做一個運算，你希望等號右邊恰好變成什麼？

1. 給 $\psi_t+b\psi_x=\xi$。把 $\xi$ 放在未來的窄時段，先給常速度 $b=1$。
2. 先選 $\psi(0)=0$ 或 $\psi(T)=0$。描出兩條時間解，哪一條容易在本次弱式中保留支撐並消掉最晚的邊界項？
3. 先按「預測沿線符號」。若本段右側是正的，在走到未來的零以前，$\psi$ 會是負的。然後開原有動畫，核對 $-\int_t^T \xi(X(s),s)\,ds$。

## 操作後檢查

- 把源框挪出反向對應的特徵管，讀值歸零。讓讀者從幾何解釋這件事。
- 給同樣的單峰，水平壓縮成一半。最大斜率通常倍增，但總變差仍等於高差的兩倍。先各自猜數字，再顯兩個讀數。
- 問為什麼不能對原來跳躍的 $b$ 任意寫古典特徵線。讓讀者先提出光滑近似，再推回殘差 $\iint w(b-b_\varepsilon)\psi_{\varepsilon,x}$。

## 接回正式證明

有界的 $b_\varepsilon$ 給共同支撐。固定 $\tau>0$ 後，一側散度界控制特徵流的前向伸張，並提供 $\psi_{\varepsilon,x}$ 的上界。總變差對保序的一維位置重參數保持不變，因此早期的 $t\le\tau$ 段有另一個可積控制。先固定 $\tau$，在 $t\ge\tau$ 讓 $\varepsilon\to0$，再讓 $\tau\downarrow0$。兩步控制分別用無窮範數與總變差，不要求有全時段一致的無窮斜率。請讀者回到第一行，檢查為何 $\xi$ 可以任取以及如何得 $w=0$ 幾乎處處。
