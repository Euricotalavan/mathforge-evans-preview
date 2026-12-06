# 習題逐題與逐小題審查

先逐題核對 Evans 題面，詳解以重推、最小反例或直接代回查驗。題號中的英文字母依原書，合列在題面的要求併在該題的推導檢核。習題的教學讀值只在提示能引導選工具時視為完成教學任務。

## 第 2 章第 1 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-transport.html#q1)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　固定終點後取 X(s)=x+(s−t)b，則 Z(s)=u(X(s),s) 滿足 Z′=−cZ、Z(0)=g(x−tb)，得 e^(−ct)g(x−tb)。直接微分時平移的兩項相消，留 −cu，t=0 恢復 g。c=0 與 c<0 無須改公式。

**提示檢核**　#q1 提示先沿一條特徵，不先公布指數。完整解答由 ODE 回到 PDE，但回顧少了符號錯誤診斷。

**改造建議**　先猜 c<0 是放大或衰減，最後用 g≡1 做符號測試。

## 第 2 章第 2 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-transport.html#q2)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　對 v(x)=u(Ox)，D²v=OᵀD²u(Ox)O，跡的循環性及 OOᵀ=I 給 Δv=(Δu)(Ox)。涵蓋 det O=−1 的反射，不額外假設 det O=1。

**提示檢核**　#q2 先問個別方向導數改變時哪個量保持，方向提示到 Hessian 的軌跡清楚，完整解答沒有把保角或任意線性換元混為一談。

**改造建議**　揭示前給同一 u=x²−y² 試交換座標及伸縮 x↦2x，以 Δv=6 的反例逼讀者找出 OOᵀ 出現的位置。

## 第 2 章第 3 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q3)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　n≥3。M′(ρ)=−(σρ^(n−1))⁻¹∫_{Bρ} f。f 在閉球有界，反序的絕對積分由 C∫₀ʳρ dρ 控制。ρ 從 |x| 積到 r 給 (|x|^(2−n)−r^(2−n))/(n(n−2)α(n))，中心點奇異僅落在零測度集合。M(0)=u(0) 及 M(r)=球面 g 平均。

**提示檢核**　#q3 方向先問球面平均隨半徑變化，骨架才問某點被哪些球包含。次序保存了從散度到交換積分的兩次發現。

**改造建議**　反序以前先請讀者在 (|x|,ρ) 畫出支撐三角區，並判斷 ρ⁻ⁿ⁺¹ 何以可積。

## 第 2 章第 4 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q4)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　Δ(u+ε|x|²)=2nε>0，與內部最大值 Hessian 半負定矛盾。閉包緊使最大值存在。設 R=sup_{Ū}|x|，u≤max_{∂U}u+εR² 後令 ε↓0。無需 U 連通或邊界光滑。

**提示檢核**　#q4 題面直接保留 Evans 提供的正擾動，方向提示改問 Hessian 符號。互動若直接告知擾動結果，能做的猜想有限。

**改造建議**　把原有 ε|x|² 保留在題面，但互動先並排兩個符號供猜測，解答後要求遷移到 Δu≥0。

## 第 2 章第 5 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q5)，原書小題 a、b、c、d。

**判定**　完整覆蓋

**數學檢核**　(a) ρ 的球面平均導數非負；球面平均達到中心值以上，再加權成球內平均。(b) 全域最大處的小球被積差非負連續且積分零，最大點集合相對開閉；沿分支到 ∂U。(c) Δφ(u)=φ″(u)|Du|²≥0。(d) 由調和函數內部光滑與 Δu_i=0 得 Δ|Du|²=2|D²u|²≥0。第三與第四式在 U 證次調和，邊界延展服從題集的光滑預設。

**提示檢核**　#q5 同一道方向同時問平均等號與複合求導，關鍵觀察並列最大點與 u_i 調和。完整解答四部分均分開，提示及學習記錄仍共用。

**改造建議**　(a)先猜球面與球內哪個較高，(b)從一塊較冷區域出發，(c)追鏈鎖律多出的一項，(d)問是否能視為向量版 (c)。改以小題的各自提示呈現。

缺陷定位 V26-027。

## 第 2 章第 6 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q6)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　設 F=max|f|、G=max|g|、R=sup|x|。Δ(±u+F|x|²/(2n))=∓f+F≥0，用 Q5(b) 或 Q4 的強擾動得 ±u≤G+FR²/(2n)，C=max(1,R²/(2n)) 只依 U。

**提示檢核**　#q6 方向「替所有可能的源項買下足夠的餘裕」未說要控制哪個量的符號，下一層提供正確的 ±u 共用補償。

**改造建議**　改成先解 a 的條件：何時 Δ(±u+a|x|²) 都非負？讓讀者先找最壞情形再代最大值原理。

## 第 2 章第 7 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q7)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　先用 |x|<ρ<r 的小球，避免原邊界無跡值。正核比值是 ρ^(n−2)(ρ²−|x|²)/|x−y|ⁿ，最小與最大距離代進後分別給 ρ^(n−2)(ρ−|x|)/(ρ+|x|)^(n−1) 及相反上界。以 u(y)>0 權重積分，最後 ρ↑r。

**提示檢核**　#q7 先讓中心核作為比較基準，再以三角不等式估計核比值。使用較小球的理由在詳解可讀，宜在較早一層讓讀者自行察覺。

**改造建議**　提示先詢問 u 是否在原球邊界有已知連續值。若沒有，請讀者提出兩個極限方式，選能讓所有核距離保持正下界的一個。

## 第 2 章第 8 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q8)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　固定 y∈∂B，Δ[(r²−|x|²)|x−y|^(−n)] = 2n|x−y|^(−n−2)[−|x−y|²+2x·(x−y)+r²−|x|²]=0。緊內部可微分至任意階。核質量是徑向調和函數，由球面平均為常數且中心值 1。g 連續配合正核近遠比較給邊界值，未引用待證定理。

**提示檢核**　#q8 的 g=1 方向保留原書提示的設計，但容易讓讀者以為只要說 u≡1 就能引用待證的表示式。詳解的徑向平均提供了獨立路徑。

**改造建議**　提醒「先證總質量函數本身為調和」並明說不得借用待證邊界結論，再讓讀者利用中心對稱。

## 第 2 章第 9 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q9)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　n≥2。g 在零附近連續，近遠拆分給 u(0)=0。對差商 u(heₙ)/h，|y|>1 部分絕對值一致有界，|y|≤1 的極座標核是正倍數 ρ^(n−1)/(ρ²+h²)^(n/2)。在 h≤ρ≤1 下界為 2^(−n/2)/ρ，導致 log(1/h) 發散；若梯度有界，沿垂直線差商必有界。原題沿用半空間 n≥2，教材明說，n=1 時結論失敗。

**提示檢核**　#q9 先給『不直接對核求導』的有價值策略，再拆已知及不確定尾部。近零半徑估計仍留給讀者，與詳解差距清楚。

**改造建議**　互動先請讀者預測較小 h 時 u(h) 和 u(h)/h 各往何處，再揭兩個量的不同走勢，最後要求找出造成對數的 h 到 1 區間。

## 第 2 章第 10 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q10)，原書小題 a、b。

**判定**　完整覆蓋

**數學檢核**　(a) PDF p.83 明印 C²(U⁺ 的閉包)。奇反射的純切向及二階純法向需在平面上消失，前者因 u=0，後者因 Δu=0 的連續跡；法向一階和混合二階兩側本已同號，故 C²。(b) 僅 C² 於內且連續至邊界。平面上一點作中心的小球，把奇延伸的連續球面資料作 Poisson 解。唯一性使該解奇對稱而在赤道為零，再與原上半球解比較，跨界調和。

**提示檢核**　#q10 的首提示問哪種二階導數反號，對(a)準確；(b) 最難發現的『先在完整球求解再靠唯一性黏接』到全題骨架才出現，解答有充分差別。

**改造建議**　把 (b) 的第一層改問「平面上已知零值，但沒法比導數，要如何製造一個可比較的光滑解？」與 (a) 分開揭示。

## 第 2 章第 11 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-laplace.html#q11)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋

**數學檢核**　I(x)=x/r²、J=r⁻²(Id−2eeᵀ)，故 JJᵀ=r⁻⁴Id。ΔI=2(2−n)r⁻⁴x，與權因子乘積法則交叉項精確抵銷，留下 Δ[r^(2−n)u(I(x))]=r^(−n−2)(Δu)(I(x))。n=2 權因子為一，x=0 一律不在定義域。

**提示檢核**　#q11 提示先分徑向與切向，能推導保角，骨架再處理一階項。實驗主要畫徑向點及尺度，難從圖推出 |x|^(2−n) 的功能。

**改造建議**　先以 u=x₁ 測試裸反演，量測徑向及切向兩個小向量，再嘗試 r^m 權重，借失敗追問哪個 m 使 Δ 消失。

缺陷定位 V26-026。

## 第 2 章第 12 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q12)，原書小題 a、b。

**判定**　完整。明列原題 λ=0 的定義域歧義。

**數學檢核**　(a) 兩個算子都乘 λ²；λ≠0 對所有正 t 合法，λ=0 要另外給原點初跡，例如熱核自身在原點發散。(b) 在 λ=1 鄰域微分解族，得到 x·Du+2tu_t，熱算子與參數微分交換。

**提示檢核**　方向先問兩種導數共用的係數，關鍵觀察才提出對尺度微分。骨架指出只需 λ=1 的鄰域，與完整解答分工清楚。

**改造建議**　揭示 λ=0 的解答前先請讀者試在一維用基本解找反例，分清對稱群與含零的變換族。

## 第 2 章第 13 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q13)，原書小題 a、b。

**判定**　完整。

**數學檢核**　(a) z_x=t⁻¹/²、z_t=−z/(2t)，得到 v″+zv′/2=0 並由積分因子解出任意 c,d。(b) u_x=c t⁻¹/²e^(−x²/(4t))，質量 1 要 c=(4π)⁻¹/²，d=1/2 選定 0/1 階梯。以 x=√t z 代換與有界收斂獨立得到 u_x⇀δ₀。

**提示檢核**　方向只給中介變數，關鍵觀察才拆一階與無窮端；完整答有 Dirac 初跡。主圖以數值誤差函數畫階梯與核，註記區分。

**改造建議**　熱核曲線先隱藏，留階梯左、右平台讓讀者猜曲線下的總面積在縮放時如何變。

## 第 2 章第 14 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q14)，原書小題 原書未分列字母小題。

**判定**　完整。卷積的適用條件與原題慣例分開。

**數學檢核**　v=e^(ct)u 後得到 v_t−Δv=e^(ct)f，因此源項權重是 e^(−c(t−s))；初值項為 e^(−ct)S_tg。對 g(y)=e^(|y|⁴)，Gaussian 權重不足，例子具體驗明光滑並不能保證公式積分。

**提示檢核**　方向先退到 ODE，關鍵觀察才給 v=e^(ct)u，骨架指出源齡 t−s，完整答定義 S_t 且補收斂限制。

**改造建議**　在骨架前請讀者為 c<0 及固定熱脈衝 s>0 選 e^(−ct) 或 e^(−c(t−s))，用只在最後加入熱的思想查答案。

## 第 2 章第 15 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q15)，原書小題 原書未分列字母小題。

**判定**　完整。角落與古典解在開半線成立均有證明。

**數學檢核**　以奇源 −g′(s)sgn y 卷積得 −∫g′ erf；固定 x>0 近端的 Gaussian 尾保證微分。分部積分給 −∂ₛerfc=K_x(t−s)。K_x≥0、質量 erfc(x/(2√t))≤1；x↓0 遠離 τ=0 質量趨零，起點以 sup|g| 控制。

**提示檢核**　第一提示問先減去什麼，第二層才顯示 −g′ 及奇反射，最後核質量證明獨立。題面已明給原書思路，無法測讀者能否選擇反射。

**改造建議**　題面將原書提示做為可選展開。先讓讀者在 x=0 驗算直接奇反射 u 的極限為何衝突。

缺陷定位 V26-028。

## 第 2 章第 16 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q16)，原書小題 原書未分列字母小題。

**判定**　完整。

**數學檢核**　L(u−εt)=−ε。若取得內部或末時刻最大，空間 Δ≤0；頂面由左差商得到 ∂ₜ≥0，與 L<0 矛盾。比較完畢以 εT→0。

**提示檢核**　第一提示以末時刻導數作障礙，骨架保留符號檢驗，重用第 4 題比較擾動。原書所給 εt 提示已在題面。

**改造建議**　初階可選擇在看見 εt 前先提出自己的嚴格擾動，再用算子和左導數驗證。

## 第 2 章第 17 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-heat.html#q17)，原書小題 a、b、c、d。

**判定**　各小題有解。原書 (b) 缺邊界正則性假設，教材補有界性與連續；(a) 觸邊界積分須定義。

**數學檢核**　(a) 截去頂帽後重推 r^(n+1)Q′=−4n∬ψLv≥0，常數核質量為 4，單側非負平滑保留不等式。(b) Lv−ε 的嚴格號配上小熱球排除內部最大值，再令 ε→0，需能比較全域與邊界最大。(c) Lφ(u)=−φ″|Du|²≤0。(d) 分別對 u_xi,u_t 使用 L(w²)=−2|Dw|²，合成 −2|D²u|²−2|Du_t|²。

**提示檢核**　方向、關鍵觀察集中在 (a) 的對數權重。骨架把 (c)、(d) 縮為『末兩小題直接微分』，沒有讓讀者先辨認組合和平方之間的共通工具。

**改造建議**　分開抽屜。先讓 (c) 算 L(u²) 尋找平方項，再讓 (d) 選用哪個函數替換 u；(b) 先在題面釐清最大值存在所需條件。

缺陷定位 V26-029, V26-030。

## 第 2 章第 18 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q18)，原書小題 原書未分列字母小題。

**判定**　完整。應把微分連續到初始面的假設說得更直接。

**數學檢核**　陳述採正時間光滑，L(u_t)=∂ₜLu=0；若 u 的所用二階導數連續達初始面，u_tt(0)=Δu(0)=0，且 u_t(0)=h。也可直接用 d’Alembert／球面公式證明 Stokes 規則。

**提示檢核**　方向立刻提供時間微分，關鍵觀察留給初值 v_t。回顧明說它把初速解化為初位移解。

**改造建議**　先畫出只給初速的位移曲線，請讀者猜哪個操作在 t=0 使 h 從次一階初值進入位移。

缺陷定位 V26-062。

## 第 2 章第 19 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q19)，原書小題 a、b、c、d。

**判定**　完整。

**數學檢核**　(a) 整個平面的截線連通，u_x 不依 y，積分得 F+G。(b) 替換後 L=−4∂ξ∂η。(c) ξ>η 的固定單座標截線亦連通，拆 F(x+t)+G(x−t)，初值方程 F′=(g′+h)/2、G′=(g′−h)/2 給 d’Alembert。(d) 純右行 iff F′=0 iff h=−g′；純左行 iff G′=0 iff h=g′；常數可同時。

**提示檢核**　第一提示切合 (a)，第二提示列導數，骨架給兩初值關係，完整解答另外證 t>0 半平面的截線仍連通。

**改造建議**　在 (b) 以前請讀者從 (∂t−∂x)(∂t+∂x) 猜出兩個會保留的座標，再比較與原書指定替換。

## 第 2 章第 20 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q20)，原書小題 原書未分列字母小題。

**判定**　完整。非平凡振幅及延遲在 0 連續的隱含條件有明示。

**數學檢核**　常數 φ 迫使 (r^(n−1)α′)′=0，非零點稠密。相位某點選 φ、φ′、φ″ 三元組獨立，使 α(1−β′²)=0，稠密性與 β′ 連續給全域 |β′|=1；β≥0、β(0)=0 給 β=r。交叉係數導出 α=A r^p，p=−(n−1)/2，再用 p(p+n−2)=−(n−1)(n−3)/4 得唯 n=1、3。

**提示檢核**　三段提示先引讀者改任意波形、再試常數，是工具選擇。骨架已列分離三項，沒有先指定 β 的形式。

**改造建議**　拿 1、z、z²/2 三次試驗取代未解釋的 jet 說法，並請讀者比較 n=5 仍有 Huygens、不能無失真搬運任意徑向形狀。

## 第 2 章第 21 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q21)，原書小題 a、b。

**判定**　完整。速度確為實數且相異所需係數有列。

**數學檢核**　(a) curl curl E=D div E−ΔE，兩次時間微分符號為 −curl curl，div=0 得兩個波動式。(b) div 的擴散係數 λ+2μ，curl 的係數 μ；相異須 λ+μ≠0，正波速須 μ>0 與 λ+2μ>0。

**提示檢核**　第一提示問合適的向量運算，關鍵觀察改講 Maxwell 的兩次旋度，骨架回到彈性兩個不變分量。平面波可佐證方向與 div/curl。

**改造建議**　拆 (a) 與 (b) 兩組提示。給同一個波向量讓讀者先分類兩種偏振，再由哪些項被消去導出係數。

## 第 2 章第 22 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q22)，原書小題 原書未分列字母小題。

**判定**　完整。

**數學檢核**　設 m=u+v、j=u−v，得到 m_t+j_x=0、j_t+m_x=−2dj；交叉代換給兩者滿足 L=∂tt+2d∂t−∂xx，再由線性回到 u,v。

**提示檢核**　首提示用真正的物理差分和總量，骨架才命名 m、j；軌跡抽樣與密度 PDE 有清楚分離。

**改造建議**　讀者先各預測 d=0、d 大時總密度和淨流誰受直接打擊，再區分樣本目視結果與方程不變量。

## 第 2 章第 23 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q23)，原書小題 原書未分列字母小題。

**判定**　完整。非光滑源以分布解處理。

**數學檢核**　特徵變數 ξ=s+y、η=s−y，源方形 [1,3]²，符號由 η=2 分隔，Jacobian 1/2。錐給兩個上界，解為 C(t+x)H(t−x)/4；4∂ξη 正好追回源。t<1 零而 t>3 只留 x∈(t−3,t−1)，中心 t−2、高 1/2 的右行三角。

**提示檢核**　可維持波形隱藏，先猜正負源在何處一起收入反向錐，再將斜邊換成軸平行，真正能發現帶號積分。

**改造建議**　讓讀者把 +1/−1 分隔線改到另一特徵方向，在揭曉前猜殘留波是否改向，作為可選的遷移題。

## 第 2 章第 24 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-wave.html#q24)，原書小題 a、b。

**判定**　完整。

**數學檢核**　A=F′(x+t)、B=G′(x−t)；緊支撐用在導數。(a) k+p=∫(A²+B²)，平移不變。(b) k−p=−2∫AB，波包支撐分開 t>R 即為零。初期 h=0、g 非常數反例檢查何以需要等到兩包分開。

**提示檢核**　第一提示辨析能量由導數或位移平台給，第二層區分和差的交叉項，互動能看到重疊結束後均分。

**改造建議**　先讓讀者反轉一包符號，猜哪一條能量曲線不變、哪一條互換，以現象逼出平方展開。

## 第 3 章第 1 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-geometry.html#q1)，原書小題 原書未分列字母小題。

**判定**　完整，代入及參數秩均重導。

**數學檢核**　u_t=−H(a)、Dₓu=a。參數 (a,b) 映到 (Dₓu,u) 的矩陣為 [I 0; xᵀ 1]；(D_(x,t)u,u) 的較大矩陣包含該滿秩 minor。

**提示檢核**　首層提示把只改高度與改斜率分開，骨架提醒抽取 n+1 列；解答可獨立閱讀。

**改造建議**　讓讀者改動 (a,b) 保持某點高度，預測斜率是否也能維持，再自己找滿秩 minor。

## 第 3 章第 2 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-geometry.html#q2)，原書小題 原書未分列字母小題。

**判定**　完整，原書兩族未標字母，均驗算。

**數學檢核**　直線 Gₐ=2ax₂−2=0，必有 a≠0、x₂=1/a；代回得 x₁=a，兩支 x₁x₂=1，a=0 無有限接觸點。對平面駐點 aᵢ=−xᵢ，代回 x₃=−x₁²−x₂²；兩個圖形在接點的法向量分別與原直線和平面平行。

**提示檢核**　方向提示要求聯立 G 和參數偏導，與前篇相接；實驗直接給切點讀數，難按未揭露答案的路徑使用。

**改造建議**　先以兩條鄰線的交點當可拖曳資料，讓讀者約略描出曲線後才公開方程；平面用兩個切向截線檢查接觸。

## 第 3 章第 3 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-geometry.html#q3)，原書小題 a、b。

**判定**　兩小題均完整，消元合法性重導。

**數學檢核**　(a) G=0 且 2aᵢxᵢ+3u²uᵢ=0。乘 xᵢ 加總得 u²(3x·Du−2u)=0，不除以 xᵢ。u≠0 可消 u²；零集內部兩項均零，邊界點用 C¹ 的連續性。所得 PDE 只是必要條件。(b) |x−a|²+u²=1、x−a=−uDu，得 u²(1+|Du|²)=1。在赤道沒有開集上的 C¹ 圖；上下兩圖分開，常數 u=1 也滿足所得 PDE，卻不屬於固定中心球的局部圖。

**提示檢核**　首層與骨架用「不除以 xᵢ」導航 (a)，詳解給零集連續性和 (b) 反例；(b) 起手缺少對水平/垂直法向的提問。

**改造建議**　讓兩小題各自指出可乘回去重建的式子；(b) 先畫水平法向的赤道，請猜何處能解出 u。

## 第 3 章第 4 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-characteristics.html#q4)，原書小題 a、b。

**判定**　兩小題均完整，與 §2.1.2 (5) 一致。

**數學檢核**　(a) F=Q+b·P−f，得到 Ẋ=b、Ṫ=1、Ż=f(X,T)，且 Ṗ=Dₓf、Q̇=f_t。 (b) 沿 X(s)=x+(s−t)b 積分，u=g(x−tb)+∫₀ᵗ f(x+(s−t)b,s)ds；沿同一方向被積路徑的平移導數抵消，Leibniz 上端為 f(x,t)，t=0 還原 g。

**提示檢核**　提示把河流教材的逆流回起點與一路累加對上，骨架和公式驗證功能不同。

**改造建議**　設 f 只在半段時間開啟，讓讀者在讀到積分前畫出特徵線上的積分區段，用以解讀為何 f 要在 x+(s−t)b 取樣。

## 第 3 章第 5 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-characteristics.html#q5)，原書小題 a、b、c。

**判定**　解析三小題完整。互動 y=2 標示偏離 (c) 的精確奇異像。

**數學檢核**　(a) X=(aeˢ,eˢ)、Z=e²ˢg(a)，可逆域 x₂>0；u=x₂²g(x₁/x₂) 代回及 x₂=1 可驗，其他半平面無此資料決定。(b) X=(aeˢ,be²ˢ,s)、Z=e³ˢg(a,b)，a=x₁e^(−x₃)、b=x₂e^(−2x₃)，全域可逆；三個方向求導使 g 的兩個導數項相消，初始還原 g。(c) 令 y=x₂，x₁=y²/2+(1−y/2)a、u=y−a/2。原參數 Jacobian 1−y/2，原資料線 a=2 退化。y=2 時只到 (2,2)，不同 a 的值不一致；x₁≠2 無前像。解回同側 (a−2)(y−2)>0 的區域，應得 x₁<y²/2+2−y 即 3/2+(y−1)²/2；沿 y=2 附近不延伸。資料在 (2,2) 的切向導數為 1/2，PDE 要求為 1，排除 C¹ 解。

**提示檢核**　先反查起點、再問投影退化的設計適合 (a)(c)；(b) 未提供可獨立嘗試的兩個負指數反查提示。

**改造建議**　各小題先顯示投影坐標，請獨立反查；(c) 要求預測 (2,2) 與 (3,2) 的前像數，互動分開標註。

缺陷定位 V26-005, V26-064。

## 第 3 章第 6 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-characteristics.html#q6)，原書小題 a、b。

**判定**　解析兩小題均完整。互動正反流 Jacobian 共用 J，有記號誤導。

**數學檢核**　(a) A=DₓX，A_s=Db(X)A，A(t)=I。流有局部反映射，A 可逆；Jacobi 公式化為 (tr Db)det A，得到指數因子及正值；b(x)=x² 反例說明流未必全局。(b) 若 X(0,x,t) 反向流，u=g(X(0,x,t))det DₓX(0,x,t)。令 x=φ_t(a)，乘正向 K_t 後等於 g(a)，沿流求導得 u_t+b·Du+u div b=0，正確還原初值。

**提示檢核**　前層先想面積後進入行列式，詳解的正反方向正確；圖例用同一符號抹掉該關鍵區別。

**改造建議**　先要求預測膨脹時密度升降，再並排 K_t、J(0,x,t)=1/K_t；以乘積面積×密度自驗。

缺陷定位 V26-006。

## 第 3 章第 7 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-characteristics.html#q7)，原書小題 原書未分列字母小題。

**判定**　完整，(36) 與鏈式法則核對。

**數學檢核**　用 y=Φ(x) 拉直邊界，p=DΦ(x)ᵀq。G̃_{qₙ}=Fₚ·DΦₙ，DΦₙ 垂直於邊界切空間且非零，為 cν，因此非零條件等價。可用任意朝向法向，僅改非零倍數。

**提示檢核**　把切線和法向路分開有用，第二個提示的「共變量」用語超前，仍須靠詳解首次看到鏈式法則的轉置。

**改造建議**　刪除「共變量」並提供二維例 y₂=x₂−h(x₁)，讓讀者自己對 q₂ 微分，推回一般法向。

## 第 3 章第 8 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-characteristics.html#q8)，原書小題 原書未分列字母小題。

**判定**　完整，局部存在與合法性重導。

**數學檢核**　K(x,t,u)=u−g(x−tF′(u))，K_u=1+tDg·F″。在 t=0 始為 1，有局部 C¹ 分支；在非零分支上 u_t=−Dg·F′/K_u、Du=Dg/K_u，故 u_t+div F(u)=0。若 K_u=0 而仍宣稱 C¹ 圖，微分 K=0 將迫使 Dg=0，與分母式矛盾。

**提示檢核**　方向提示先立 K=0，關鍵觀察找兩類導數共享分母；詳解區分古典分支及全局熵解。

**改造建議**　開始先預測 g(x)=−x、F(u)=u²/2 的分母在哪一刻為零，再連回特徵映射 1+tF″(g)g′。

## 第 3 章第 9 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q9)，原書小題 a、b、c。

**判定**　通過

**數學檢核**　(a) 固定端點的緊支撐變分，在緊集上合法微分積分，基本引理給內點方程並由連續延伸。(b) 任意 η(0) 及 η(t)=0，邊界貢獻 −P(0)·η(0)，得 P(0)=0。(c) g′ 的正貢獻與 −P(0) 比較，得 P(0)=Dg(X(0))。

**提示檢核**　先問只移動起點，哪個端點項仍存在；骨架保留分部積分，詳解逐一算三個小題。

**改造建議**　在圖只先看內部殘差同為零的兩條路，猜哪一條在自由起點仍會降成本，再算端點項。

## 第 3 章第 10 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q10)，原書小題 a、b。

**判定**　通過

**數學檢核**　(a) 用 Cauchy–Schwarz 先對固定 |p| 取最大方向，再對半徑最佳化；v=0 另驗。(b) 配平移動正定橢圓，唯一最大點 A⁻¹(v−b)，包括 v=b 退化中心。

**提示檢核**　首問先分開要選的方向和大小，再提示 Cauchy–Schwarz 與配方；詳解交代等號、極值全域性。

**改造建議**　令讀者先預測從 b 移動時，最優 p 是同向還是受 A 拉偏，加入一組非對角 A 的靜態例。

## 第 3 章第 11 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q11)，原書小題 原書未分列字母小題。

**判定**　通過

**數學檢核**　H 有限凸保證連續與閉凸，Fenchel–Young 等號相當於 p 達到 L(v) 定義的上確界，因此相當於 v∈∂H(p)。利用 H**=H 對換再得 p∈∂L(v)，不需可微；L(v)=∞ 時三者都不成立。

**提示檢核**　從移項開始，支撐直線帶到最佳化，高層才引入雙共軛與證明。

**改造建議**　加一行價值差的公式並指出可因平坦段為零於多點，將支撐點／值差分開。

缺陷定位 V26-065。

## 第 3 章第 12 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q12)，原書小題 原書未分列字母小題。

**判定**　通過

**數學檢核**　L₁+L₂ 連續且超線性，最小值存在。把兩個 Fenchel–Young 不等式代入 p、−p，得弱對偶；在 v* 利用兩個梯度互為相反數構造使兩項同時等號的 p*，對偶最大值達成。

**提示檢核**　方向提示已投放 Fenchel–Young，關鍵提示再用 p、−p，解答詳述達成性；第一層到第二層懸念很短。

**改造建議**　先讓讀者各自替兩個成本寫一條直線下界，目標是不依賴共同未知 v，讓 −p 從消去線性項自然產生。

## 第 3 章第 13 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q13)，原書小題 原書未分列字母小題。

**判定**　證明缺口 P1

**數學檢核**　Evans p. 157 用 B(x,Rt) 與 min 的開球歧義，教材合理改成閉球、R>0 時可用開球 inf，R=0 留單點。但 H 光滑凸超線性不足以推導 DL 存在。取 H″ 在 |p|≤1 為 0、其餘為 exp(−1/(|p|−1)²)，H(0)=H′(0)=0，令 g=0。最優 v=0，但 ∂L(0)=[−1,1]。需用最小性、凸弦和 g 的一階展開推出 Dg(y*)∈∂L(v*)，再以題 11 取得 v*=DH(Dg(y*))。

**提示檢核**　首問要求最優點的成本一階平衡，方向看似自然，後續四層未糾正 DL 可能不存在。解答的開／閉／零半徑細節保存。

**改造建議**　先請讀者寫「任意方向皆不能降成本」而非「兩個導數相等」，再把凸弦往回拉到次梯度。

缺陷定位 V26-007。

## 第 3 章第 14 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q14)，原書小題 原書未分列字母小題。

**判定**　通過

**數學檢核**　平方完成得 L(v)=|v|²/4；E 非空閉時最短距離透過有界極小序列與子序列取得；E 空時公式值 +∞。保留原書若 Hopf–Lax 可用的條件式，沒有套用全域 Lipschitz 初值定理。

**提示檢核**　從 +∞ 排除不可選出發點，才把目標化為距離，近點圖師生可拿來比較位置。

**改造建議**　點選最近點不唯一的對稱位置，讓讀者解釋 u 值唯一和最小化點不唯一可同時成立。

## 第 3 章第 15 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q15)，原書小題 原書未分列字母小題。

**判定**　通過

**數學檢核**　一致凸使 H 超線性，唯一 p(v) 由 DH(p)=v 決定，反函數定理給 Dp=(D²H)⁻¹。由 L(v)=v·p(v)−H(p(v)) 微分，Dp 的兩項抵消；故 D²L≤I/θ。積分核權重 1 得式 (37)，三個終點固定同一 y*，g 抵消，得 1/(θt)。

**提示檢核**　第一層已指出同一候選點，後段依序提示曲率反比與初始成本抵消，詳解可獨立重讀。

**改造建議**　給一張兩種擺法的成本表，要求先決定要讓哪一項消去；完整解加上微分 L 的中間等式。

## 第 3 章第 16 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-variational.html#q16)，原書小題 原書未分列字母小題。

**判定**　通過

**數學檢核**　用 g₁≤g₂+M 和反向兩個逐點比較，兩邊各自取 inf 得 |u₁−u₂|≤M；M=∞ 時不等式平凡。推導未假設同一最小化點，例中可達精確等號。

**提示檢核**　先問兩張只相差固定上界的價目表，最低價能差多少；逐層到單調性、加常數相容及雙向比較。

**改造建議**　先請讀者預測初始最大差是否一定縮小，再比較常數偏移的等號例與非恆定差，辨清「不擴張」與「嚴格收縮」。

## 第 3 章第 17 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q17)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋；題名需修正，詳解通過

**數學檢核**　Evans 式左支 u=0 當 4x+t²<0，右支 u=−(2/3)(t+√(t²+3x))。震波 s=−t²/4，右跡 −t，故 [u²/2]/[u]=−t/2=s′。右支隱式 x=tu+3u²/4，且 t+3u/2=−√(t²+3x) 不為零，直接求導得 u_t+uu_x=0。熵跳躍係數 ∫_{0}^{−t} η′(z)(z+t/2) dz≤0，由 η′ 及 z−中心值同向單調；右式在任意有界 x 與時間區間局部有界，支配收斂給初始跡 g=−2√(x/3) 於 x>0、0 於 x<0。u≤0 但 x→+∞ 時無下界。

**提示檢核**　先猜震波兩側跡、再引向隱函數與跳躍證明，骨架分隔光滑、介面與 t=0。完整解有熵判準；題名與答案對無界方向相反。

**改造建議**　題名改為「一個沒有全域下界的熵解」，關鍵提示請讀者比較震波相對特徵速度如何由左右跡得到。

缺陷定位 V26-054, V26-055。

## 第 3 章第 18 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q18)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋；獨立驗證通過

**數學檢核**　u∈L¹_loc 與平滑緊支撐核給卷積 C∞。非負核積分為 1，使 (ηε*u)(x+z)−(ηε*u)(x)=∫ηε(y)[u(x+z−y)−u(x−y)]dy≤Ez。z↓0 得 uε′≤E；若假設以 a.e. 基點給定，對每個固定 z 平移零測集不改積分。

**提示檢核**　思考層可先辨認平均方向；關鍵層交代核的非負性，骨架保留差分計算，完整解補 L¹_loc。與單側熵估計過渡自然，遷移練習仍可具體化。

**改造建議**　加一個含負權重的兩點平均，請讀者指出哪一行的不等號不再被保留。

## 第 3 章第 19 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q19)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋；獨立驗證通過

**數學檢核**　任取有限 T，取空間截斷 χ≡1 於 u、g 的共同支撐，ψ∈C_c^∞([0,T))。F(0)=0 使 ∫F(u)χ′ψ=0，因此 ∫M(t)ψ′(t)dt+M_gψ(0)=0。內部測試給 M 常數，容許 ψ(0)≠0 鎖定初值，連續性把 a.e. 提升到所有 t；初始跡或弱式也使 g 不在空間支撐之外。

**提示檢核**　提示先問常數函數為何不合法，骨架提醒通量消失，詳解使用時間分布和初值，最後遷移到局部守恆。

**改造建議**　在方向提示加入畫支撐矩形和截斷過渡帶的自我檢查，並請讀者解釋有無 F(0)=0 時原文本的這一步。

## 第 3 章第 20 題

[V25 題面及詳解](https://raw.githack.com/Euricotalavan/mathforge-evans-preview/0bf2c6a09f58bc85ad9ca11836f21c29f05fe035/preview/problems-conservation.html#q20)，原書小題 原書未分列字母小題。

**判定**　完整覆蓋；四階段、兩條解法及相遇三個同價點獨立驗證通過

**數學檢核**　由波追蹤得 t=1 時右震波入扇 B=2√t，t=2 時左震波入扇 A=t−√(2t)，兩波在 T=(2+√2)² 相遇，後續 S=1+t/2。三次接合的跡、位置及 RH 相容。由 h 分段斜率 1,0,2,0 的四個限制極小值獨立比較，先獲得 x=2t、1+t 與 2√t 分界，再以 1−(x−t)²/(2t) 與 2 的平台分別得到 A、S。T 點保留 S−T、0、S，成本皆 2；兩者重現下跳與扇形斜率 1/t。詳見 Q20 獨立推導。

**提示檢核**　先猜三個初始界面的波種，方向層給兩條路分工，骨架停在候選成本，詳解交代全時間與同價候選。若直接先看圖，時間表與路徑已揭露探索目標。

**改造建議**　讓讀者在動畫按下一次相遇前先選「哪一條先改速」並寫下兩側跡；比對輸入，然後解鎖兩路完全圖。

缺陷定位 V26-056。
