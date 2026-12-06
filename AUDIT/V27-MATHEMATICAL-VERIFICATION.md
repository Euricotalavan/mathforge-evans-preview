# V27 數學修復與獨立複核

問題重現使用 V25 正式教材 `0bf2c6a09f58bc85ad9ca11836f21c29f05fe035`。V26 的原始證據在 [ISSUES.csv](ISSUES.csv)，修後的逐案狀態在 [V27-ISSUE-STATUS.csv](V27-ISSUE-STATUS.csv)。以下各案以解析證明決定結論，回歸測試用來抓住可計算的反例和呈現錯誤。

## V26-001 · Green 表示與對稱

Evans p. 32 設有界 $C^1$ 區域，p. 34 定理 12 對 $u\in C^2(\overline U)$ 寫出式 (30)，pp. 34–35 定理 13 在挖去兩極點後用 Green 第二恆等式。V25 直接把原書的法向導數當成逐點有限的內側跡。**這個解讀可由反例否定。**

令 $L(w)=\log(4/(1-w))$。在單位圓盤中，$1-w$ 在右半平面，$\operatorname{Re}L(w)>\log2$，$|\operatorname{Im}L(w)|<\pi/2$。因此主支合法，$\operatorname{Re}(1/L)>0$，而在 $w\to1$ 時 $1/L\to0$、其單位方向趨於 1。原函數 $F(z)=\int_0^z dw/L(w)$ 由有界導數連續延至閉圓盤。兩相異閉圓盤點的弦差商是開弦上 $1/L$ 的平均，有正實部，故延拓仍單射。像域的邊界是圓周影像。對 $c(\theta)=F(e^{i\theta})$，在 $\theta=0$ 兩側有 $\operatorname{Im}c'>0$、$\operatorname{Re}c'/\operatorname{Im}c'\to0$。以虛部重新參數化，介值及中值定理給出穿越中央點的連續零斜率，證成 $C^1$ 邊界及鉛直切線。

由共形變換的調和性、零邊界和極點的可移調和修正，$G(F(0),F(r))=-\log r/(2\pi)$。實半徑沿內法線，而 $F(1)-F(r)\le (1-r)/\log(4/(1-r))$。除得內法向差商至少為 $\log(4/(1-r))/(2\pi)$，故發散。獨立審查者從對數支、閉圓盤弦積分及圖形重參數再次驗證，數值積分以 $1-r$ 為變數核對下界。

經典證明在 $C^{2,\alpha}$ 域使用 Gilbarg–Trudinger Theorem 6.14。常係數 Laplacian 嚴格橢圓、右邊與零階項是零，帶截斷的基本解給光滑邊界資料延拓，故調和修正屬 $C^{2,\alpha}(\overline U)$。小球法向朝洞內，基本解法向通量為 $+1$，表示式對外法向導數帶負號。對稱的雙洞法也在相同條件下合法。半空間由反射、球由反演直接核對，無界半空間的明式不依賴這個有界域定理。

$C^1$ 部分另作弱證明。外錐確保 Perron 解的連續邊界值。光滑內域耗盡加最大原理證同一連續解是弱 Dirichlet 能量解。徑向平滑極點的 Green 函數 $G_\varepsilon^x$ 滿足 $-\Delta G_\varepsilon^x=\eta_\varepsilon^x$，在極點球外等於 $G$。弱外法向跡由 $\int\nabla G_\varepsilon^x\cdot\nabla W-\int\eta_\varepsilon^xW$ 定義，零跡延拓差由弱方程消去，改換核半徑只產生支撐於內球的差，故泛函與兩種選擇無關。以 $W=u$ 及極限得到 $u(x)=\int_U Gf-\langle\Lambda_x,g\rangle$。對稱可讓兩個平滑 Green 函數互測，並在不相交的核支撐上取徑向平均。這給原域假設下精確的弱跡結論。一般 $C^1$ 域的逐點或幾乎處處表面核定理未在此建立。

正式位置 [Green 表示、反例、弱跡及對稱](../src/lessons/green-function/index.html)，索引 [Chapter 2 回顧](../src/lessons/chapter-two/index.html) 與全站覆蓋表。回歸 [邊界條件及差商](../src/lessons/green-function/v27-regularity.test.js)。正則性來源 [Gilbarg–Trudinger，§2.8、§6.3](https://doi.org/10.1007/978-3-642-61798-0)、Sobolev 跡與 Dirichlet 能量使用標準 $H^1$ 理論。獨立逐項推導見[同類搜尋及複核](EVIDENCE/V27-CROSS-REVIEW.md)。

## V26-002 · 球帽的兩種二階偏導

令 $q=x-a,d=\sqrt{1-|q|^2}$，$w=sd$。由 $D_qd=-q/d$，$D_aw=sq/d$，且 $D_q(q/d)=I/d+qq^\top/d^3$。對 $x$ 合成 $D_xq=I$，對 $a$ 合成 $D_aq=-I$。因此混合塊有係數 $s$，參數 Hessian 有係數 $-s$。Evans p. 93 的首階 $a$ 導數印刷反號，V25 的首階已修正，V25 新出現的混合塊反號另行修復。矩陣在 $d>0$ 正定，故混合塊可逆。再加平移參數 $b$ 的欄，得到完整積分的秩。駐點強迫 $q=0$，包絡為 $z=\pm1$，且在球帽圖形的允許區域內。

獨立核對用 $f(q)=\sqrt{1-q^2}$ 的一維分離差商，中心 $f''(0)=-1$，故 $(\partial_x\partial_a w,\partial_a^2w)=(1,-1)$。數值四點混合差分及中心二階差分分別給 $+1.0000000106$ 與 $-1.0000000134$。補查了偏心位置、兩個球帽分支及第三章第 3(b) 題。正式位置 [envelopes#spheres](../src/lessons/envelopes/index.html)。回歸 [解析秩與差分](../src/lessons/envelopes/v27-derivatives.test.js)。

## V26-003 · C² 凸通量下的熵解唯一性

Evans p. 143 的定理 3 用光滑凸通量，p. 147 的定理 4 只有 $C^2$ 加一致凸性。V25 直接引用前者。以 $F(u)=u^2+|u|^3$ 重現假設落差，其 $F''(u)=2+6|u|$，在零點連續而不可微。

兩個有界熵解以相同初值的弱式相減，消去初始項。用只取正時間資料的核平滑兩個解，再以 $F'$ 的割線積分平均定義 $b_\varepsilon$。凸性與單側差商給 $\partial_x b_\varepsilon\le C/t$，其常數只用有界值域上的 $F''$ 上界。固定正則化尺度，速度場在含 $t=0$ 的條帶為有界 $C^1$。流對初值可微，$J=\exp(\int_t^s\partial_x b_\varepsilon)$，在 $\tau\le t\le s\le T$ 不超過 $(T/\tau)^C$。對 $v^\varepsilon=-\int_t^T\psi(X_\varepsilon(s),s)\,ds$ 在積分內微分，得 $|v^\varepsilon_x|\le T\|\psi_x\|_\infty(T/\tau)^C$。

$v^\varepsilon$ 在終時附近已為零，沿特徵延伸至初時之前，再乘時間截斷形成緊支撐 $C^1$ 函數。光滑卷積在共同緊支撐上連同一階導數一致逼近。先在固定 $\varepsilon$ 代回弱式並通過逼近極限。因 $\psi$ 在某個固定早期薄層為零，流的單調性把較後截面的一致總變差界傳到 $t=0$。另用嚴格正的 Jacobian 和有界位移確定全線微分同胚，以變數代換驗證同一段的總變差恰好保持。先固定 $\tau>0$ 對 $[\tau,T]$ 用支配收斂令 $\varepsilon\downarrow0$，再由 $[0,\tau]$ 上的 $O(\tau)$ 界令 $\tau\downarrow0$，差函數在正時間時空為零分布，所以 a.e. 相等。

獨立複核另外把速度場再用只取正時間的非負核卷積，可保存 $C/t$ 上界。局部 $L^1$ 收斂由卷積及三角不等式得到。再用原書的光滑終值梯度估計及同一 TV 論證，得到相同結論。非 $C^3$ 範例的震波左 1、右 $-1/2$ 時速度為 $13/12$，介於 $-7/4$ 和 5。交換兩態得扇，$G=(F')^{-1}$ 斜率界為 $1/2$。這些是公式驗算。

正式位置 [熵解對偶](../src/lessons/entropy-duality/index.html)、[總變差與極限](../src/lessons/entropy-uniqueness/index.html)、[Riemann 定理及驗算](../src/lessons/riemann-problem/index.html)。回歸 [非 C³ 通量](../src/lessons/riemann-problem/c2-flux.test.js)。

## V26-004 · N-wave、兩個跡與代表值

方形脈衝在 $t\ge2$ 的右前緣為 $s=\sqrt{2t}$。零出發點的成本 $s^2/(2t)=1$，背景點 $y=s$ 的成本同為 1。起始區間內及右側的受約束凸二次成本各自取到這兩點。取最小出發點給 $u(s,t)=s/t$，原書式 (63) 在端點給 $N(s,t)=0$。在 $t=4$ 右前緣 $\sqrt8$，兩個出發點是 $0,\sqrt8$，左跡 $1/\sqrt2$、右跡 0。其餘位置按分段軌跡相同，因此每一個 $t\ge2$ 的切片空間 a.e. 相等，$L^1$ 誤差為零。獨立複核另用分段初始積分顯式算了兩個成本，並檢查 $t=2$ 時有重合的分支候選，兩個不同的出發點仍是 $0,2$。

正式位置 [n-wave#example3](../src/lessons/n-wave/index.html)、[decay-sup](../src/lessons/decay-sup/index.html)。回歸 [端點及 L¹](../src/lessons/problems-three/wave-boundaries.test.js)。

## V26-005 · 特徵參數折點的像

第 5(c) 題令初始參數 $a$，取特徵時間 $s$。$X_2=a+s$、$U=a/2+s$、$X_1=a+as/2+s^2/2$。以 $y=X_2$ 倒查給 $X_1=y^2/2+(1-y/2)a$。以 $(a,y)$ 當參數可直接看出投影行列式 $1-y/2$。在初始對角線 $y=a$ 時 $a=2$ 是唯一失去非特徵性的點，方程在該點要求的切向導數與初值導數不相符。當 $y=2$，$(2,2)$ 有所有 $a$ 的前像，例如 $a=1,1.5$，給 $u=1.5,1.25$，而 $(3,2)$ 沒有任何前像。

對 $y\ne2$ 唯一代數前像須再作有效域判斷。和非特徵初始點同側且途徑都不穿過 $y=2$ 的條件是 $(a-2)(y-2)>0$，也就是 $x_1<y^2/2-y+2$。等號給不相容的 $a=2$，另一側的代數公式只作局部形式延伸。獨立複核用 $y$ 當 ODE 時間，直接積分 $d(U-y)/dy=0$ 及 $d(X_1-y^2/2)/dy=-a/2$，得到同一投影與域。正式位置 [problems-characteristics#q5-c、#q5-lab](../src/lessons/problems-characteristics/index.html)。回歸 [特徵映射](../src/lessons/problems-three/flow.test.js)。

## V26-006 · 正向與反向 Jacobian

正向流 $X(t,a,0)$ 的體積倍率是 $K_t=J(t,a,0)$。在 $x=X(t,a,0)$，由組合為恆等映射的鏈鎖律，$D_xX(0,x,t)D_aX(t,a,0)=I$，逆向行列式為 $K_t^{-1}$。沿流用 Euler 的公式 $K'_t=(\operatorname{div}b)K_t$ 及連續方程 $d_tu=-(\operatorname{div}b)u$，故 $uK_t=g(a)$。獨立複核以換元把當前微小體積上的質量推回初始域，得到相同乘積。

線性場 $b=(\alpha x_1,\beta x_2)$ 的正向倍率 $e^{(\alpha+\beta)t}$，反向倍率 $e^{-(\alpha+\beta)t}$。$\alpha=0.5,\beta=-0.2,t=1$ 給 $1.3498588076$ 與 $0.7408182207$，初始密度 1 時，當前密度為後者。退回到時間 0 的映射需存在，這點保留在一般正則向量場的敘述。正式位置 [problems-characteristics#q6、#q6-lab](../src/lessons/problems-characteristics/index.html)。回歸 [膨脹、收縮及零散度](../src/lessons/problems-three/flow.test.js)。

## V26-007 · Hopf–Lax 的有限搜尋域

取偶函數 $H$，令 $H(0)=H'(0)=0$，$H''=0$ 於 $[-1,1]$，外側令 $H''(p)=\exp(-1/(|p|-1)^2)$。平貼函數的導數在接點相合，$H$ 光滑凸且 $H''\to1$，故超線性。$\arg\min H=[-1,1]$。Fenchel–Young 等號給 $\partial L(0)=[-1,1]$。獨立驗算從 $v>0$ 的最大化點 $p_v\downarrow1$ 出發，夾 $1\le L(v)/v\le p_v$，因此兩個單側導數為 $1,-1$。當 $g=0$ 時最小化速度恰為零，V25 的 $DL(v_*)$ 無定義。

在 $g$ 可微且 Lipschitz 的情況，取任意速度 $w$，以 $y_\lambda=y_*-\lambda t(w-v_*)$ 擾動。最小性及 $L$ 的凸性給 $0\le\lambda t[L(w)-L(v_*)]+g(y_\lambda)-g(y_*)$。除以 $\lambda t$ 取右極限，得 $Dg(y_*)\in\partial L(v_*)$。題 11 的對偶給 $v_*=DH(Dg(y_*))$，故 $|x-y_*|\le t\sup |DH(Dg)|$。原書 §3.5 開場採光滑約定，題面同時提 Lipschitz 資料。僅知 a.e. 可微時，最小點可能在 $g(y)=|y|$ 的尖點，需另作論證。$R=0$ 時只搜尋閉球單點。二次 $H$ 和非零線性 $g$ 讓最小點恰在球面，開球只可取 inf。

正式位置 [problems-variational#q13](../src/lessons/problems-variational/index.html)，相關對偶在同頁第 11 題。回歸 [平坦 H、零半徑及球面](../src/lessons/problems-variational/v27-q13.test.js)。

## 第 17、20 題及全站同類搜尋

- 第 17 題的解上界為 0 且無下界，震波兩側為 $0,-t$，割線速度 $-t/2$。在實驗的 $x\in[-7.5,7.5]$、$0.1\le t\le5$，右分支對 $x,t$ 遞減，最低點在 $(7.5,5)$，約為 $-7.928$，在新圖框 $[-8.5,1]$ 內。回歸用整個滑桿可取值掃描，另在數值根代回 $x=tu+3u^2/4$ 及驗算震波速度。
- 第 20 題維持兩條解析解。檢查 $t=1,2,6+4\sqrt2$ 各自在兩側與精確點的階段、震波兩跡、成本與最小點。合併點 $x=4+2\sqrt2$，三個最小點為 $x-t,0,x$。合併後只有速度 $1/2$ 的震波。圖上以確切的左右跡繪分段端點。完整推導見 [V26 獨立證據](EVIDENCE/Q20-DERIVATION.md)，案例回歸在 [wave-boundaries.test.js](../src/lessons/problems-three/wave-boundaries.test.js)。
- 另找到 V27-001。Hopf–Lax 碰撞例的唯一正駐點僅限於折回區間 $(0,\pi)$。在 $At=10$，$y-At\sin y$ 在 $2\pi,5\pi/2,3\pi$ 依序為正、負、正，區間外可有更多駐點，仍由折回比較排除於全域最小點。已修正 [正式敘述](../src/lessons/hopf-lax-solution/index.html)。
- 七類跨篇搜尋及人工核對另見[逐類紀錄](EVIDENCE/V27-CROSS-REVIEW.md)。一併補正 N-wave 外區界線的充分大時間條件。掃描未發現其他同類 P0／P1。
