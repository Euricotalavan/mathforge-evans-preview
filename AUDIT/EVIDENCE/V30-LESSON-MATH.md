# 53 篇數學查核點

逐篇在固定 V29 已出版教材辨認主公式／證明及一項決定正負號、適用邊界或可微性的細節，以下是**獨立關鍵點核對**而非全部數值參數、每段證明或原書逐頁驗收。八個習題頁另外逐題重算主步驟，詳 [44 題](V30-QUESTION-MATH.md)。七項 P1 和 Q20 詳[獨立推導](../V30-MATHEMATICAL-REVIEW.md)。這些點的核對不會自動替一整篇打「正確性」滿分。同一公式的圖和正文分開驗。

|篇、位置|重算或使用界線|
|---|---|
|river `#trace,#sources`|固定終點沿 $x+(s-t)b$ 的資料，鏈鎖作用 $\partial_t+b\cdot D$ 消掉路徑導數，只留積分上限；不要求 Heaviside 逐點可微以測傳輸弱式。|
|laplace `#flux,#theorem`|基本解的外法向通量 −1，挖洞區的內壁反為 +1；$\Phi\sim r^{2-n}$ 的體積積分近零是 $\int r\,dr$（2D 對數仍可積），但一般 Hessian 約 $r^{-n}$ 不能直接以可積支配送極限。|
|mean-value `#converse,#mollify`|球平均性與 $\Delta u$ 在小球同一嚴格符號矛盾，故 $\Delta u=0$；徑向平滑恆等須支撐球仍在域內，由逐半徑球平均積出來。|
|rigidity `#analytic`|梯度內估計用一串步幅 $R/k$ 的同心局部球得 $(Ck/R)^k$；以 $k^k\le e^k k!$ 升級實解析估計；二維無界遠尾不能忽略對數基本解。|
|green-function `#representation,#weak-green-trace`|一般 $C^1$ 反例、經典/弱兩種跡與對稱已獨立驗；不把弱配對寫成點態法向形式。|
|energy-methods `#dirichlet`|令 $w=u+v$, $v$ 零跡；$I(w)-I(u)=\int(Du\cdot Dv-fv)+\frac12\int\lvert Dv\rvert^2$，前項為零。能量小於零可發生，不能拿原始能量正負驗合法性。|
|heat `#duhamel`|熱核縮放 $x/\sqrt{t}$、積分一；把 $f(y,s)$ 在 $t-s$ 的卷積時間微分，上限回 $f(x,t)$。有限時帶共同緊支撐（或其他可控制增長）不可偷偷丟。|
|heat-ball `#proof`|令 $\psi=\log r^n\Phi(y,-s)$，$D\psi=y/(2s)$、$\psi_s=-n/(2s)-\lvert y\rvert^2/(4s^2)$；熱球平均微分正是負倍的 $\int\psi (\partial_s-\Delta)u$，側界 $\psi=0$、截頂趨零。|
|heat-maximum `#past,#uniqueness`|熱球只採過去且權重幾乎處處正，內最大等於平均迫使球中亦達最大；這一步不能朝未來使用，也不能越過分離邊界。|
|heat-cauchy `#barrier,#limits`|一個可核超解：$B=(T-t)^{-n/2}\exp(\lvert x\rvert^2/[4(T-t)])$ 在 $t<T$ 解熱方程（反號振幅同調），在足小時間帶固定 $\mu>0$ 時壓過給定成長。先大後小極限角色不可換。|
|heat-regularity `#separation`|乘截止後 $(\partial_t-\Delta)(\chi u)=(\chi_t-\Delta\chi)u-2D\chi\cdot Du$；核奇點在截斷源支撐以外或有時間/空間隔離，才容許觀測小區內任意次微分。|
|heat-energy `#energy,#decrease`|$e'=-2\lVert Dw\rVert_2^2,\ e''=4\lVert \Delta w\rVert_2^2$，第二式側邊須 $w_t=0$ 的跡；$\langle w,\Delta w\rangle^2\le e\lVert \Delta w\rVert^2$ 得 $\log e$ 凸。不對 $e=0$ 直接取 log，從有正值區間的估計逼近首次零。|
|wave `#proof`|一維 $x\pm t$ 的兩行波解由 $(\partial_t-\partial_x)(\partial_t+\partial_x)$；初位移的兩平均及初速度積分的符號都由 $t=0$ 直接校。|
|wave-spheres `#epd`|球面半徑變數導數 $r^{n-1}M_r$ 是球內 $\Delta u$ 的通量比例，微分得 $M_{tt}=M_{rr}+(n-1)M_r/r$。在 $r=0$ 靠偶延拓，不能除零取值。|
|wave-descent `#transform,#projection`|三維 $V=rM$ 給 $V_{tt}-V_{rr}=r(M_{tt}-M_{rr})-2M_r=0$；二維下降取 $z$ 無關，兩半球投影每片 Jacobian $r/\sqrt{r^2-\lvert y\rvert^2}$，乘兩片。|
|wave-dimensions `#lemma,#odd,#even`|設 $A_d=(d-2)+r\partial_r$，直接展 $L_{d-2}A_d=A_dL_d$。測 $\alpha$ 權切無法讓 $n=5$ 同時消兩係數，和正式降維一致；$M=1$ 最後除以前面的奇數連乘。|
|wave-duhamel `#source-cone`|雙時間微分在上限加的是徑向脈衝初速度 $f(x,t)$，脈衝本身初位移零，正是只留一次邊界源；不是把外力當位移初值。|
|wave-energy `#shrinking,#depend-lab`|半徑變速 −1 時側界通量 $u_t\partial_\nu u-\frac12(u_t^2+\lvert Du\rvert^2)\le0$；代兩導數皆 1 時速度半倍失敗。依賴域相交不能反推一定非零。|
|chapter-two `#compare`|比較傳輸有限平移、熱核對每個正 $t$ 處處正、整線波有有限特徵距；全空間擾動不等同 Laplace 的邊界資料。|
|problems-transport|Q1 沿線指數、Q2 Hessian 跡；重算在獨立習題表。|
|problems-laplace|Q3–11 球核、兩種反射與 Kelvin 包括 Q5 四小題、Q10 兩小題。|
|problems-heat|Q12–17 正零縮放、弱跡、erf 及熱球嚴格化；小題區與整題分辨。|
|problems-wave|Q18–24 壓縮初跡、混合導數、雙分量速度和正負菱形積分。|
|complete-integrals `#rank`|若可寫 $\tilde w(x,\psi(a))$ 且聯合 $C^2$, $D_a w$ 和 $D_xD_aw$ 都沿 $\psi$ 的較低維 Jacobian，合列矩陣秩至多該維；只數參數不夠。|
|envelopes `#theorem,#spheres`|合成 $v(x)=u(x,\phi(x))$ 的多出項 $D_a u\,D_x\phi=0$；以 $a^3+ax$ 檢查駐點非必為極值。球帽混合塊正 s，參數 Hessian 負 s。|
|characteristic-collision `#collision`|以 $g=-A\sin a$ 有 $X_a=1-At\cos a$；首零 $T_*=1/A$ 時 $a-\sin a$ 仍嚴格遞增但局部三次，反函數不具 $C^1$；到給定對標籤真的相遇要 $d/(A\sin d)>T_*$.|
|characteristic-odes `#derivation`|沿曲線取 $\dot x=D_pF$ 消去 Hessian 項；$\dot z=p\cdot D_pF,\dot p=-D_xF-D_zF\,p$。故 $\dot F=0$，不依賴「所有狀態的 F 零」，只須初始相容。|
|characteristic-boundary `#flatten,#transverse`|切向導數由給定跡固定，剩一法向未知；以 $D_pF\cdot\nu\ne0$ 作標量 IFT，選根還需相容、不能把幾何橫截當唯一根的充分全域條件。|
|characteristic-local `#inverse,#compatibility`|投影映射的初始 Jacobian 列含 $(n-1)$ 個切向量和 $D_pF$，故非特徵保證局部反解。鏈式相容需核 $\partial_{a_i}Z=P\cdot\partial_{a_i}X$，不是有反解就自動得 PDE。|
|path-action `#euler`|一階變分 $\int(D_xL\cdot\eta+D_vL\cdot\dot\eta)$ 經固定兩端分部積分給 $\dot P=D_xL$，僅必要。一個有失穩的駐點不應判成最小。|
|hamilton-ode `#hamilton`|在 Legendre 反解可微支，$H=p\cdot v-L$ 的 $D_p v,D_xv$ 項因 $p=D_vL$ 抵銷，故 $\dot x=D_pH,\dot p=-D_xH$；不可把只光滑而無反解的 L 直接代。|
|legendre-transform `#duality,#pairs`|閉有限凸 $H=H^{**}$；超線性控制 $p\cdot v-H(p)$ 的遠方，保證最大值而非普適可微；雙井的雙共軛是下凸包。|
|hopf-lax `#variational`|對固定 $y=w(0)$，Jensen 使 $\int L(\dot w)\ge tL((x-y)/t)$，常速達等；再用 g 的 Lipschitz 與成本超線性限制 y。任意路只給上界，不能取 sup。|
|hopf-lax-dynamic `#identity`|任意中繼 $y$ 由凸性給兩段成本不小於直段；反向取全程最優 z 和兩段等速的 $y$，使全程達等。不是每個 y 都讓式子等號。|
|hopf-lax-solution `#upper,#lower,#theorem`|在可微點，任意速度先得 $u_t+v\cdot Du\le L(v)$，取共軛得 $u_t+H(Du)\le0$；回推真最優速度給等式這一側。碰撞正根唯一需限區間。|
|semiconcavity `#counter,#definition`|向上折角的中心差分正量約 $\lvert h\rvert$，不能被 $Ch^2$ 控；若二階上界等於 C，減二次 $C\lvert x\rvert^2/2$ 才是正規化。|
|hj-weak-solutions `#dual-proof`|$D^2H\ge\theta I$ 在恰當全域反演條件下給 $D^2L\le I/\theta$，固定同一中心最小點作二階成本比較；不要與由初值半凹性的平移證法混用。|
|hj-uniqueness `#proof43,#cutoff`|時空非負平滑在 s>2ε 保持 $D^2u^\epsilon\le C(1+1/s)I$，正半定 Hessian 允許取跡上界。移動球通量 $b\cdot\nu+R\ge0$，保證負號。必先以 $\phi_\delta$ 造 $e(\delta)=0$，不能乘發散整合因子要求零時起步。|
|conservation-integral `#integral`|閉半時面分部積分初時端為負，在弱式移項後為正的 $\int g\phi(\cdot,0)$；正時的窄試探無這一項不能證初值。|
|rankine-hugoniot `#interface`|採 (x,t) 且 normal ∝(1,−s)，兩域外法向反向，界面條件 $[F]-s[u]=0$，震波速度是 $F$ 的割線，不是 $F'$ 左值。|
|shock-entropy `#entropy,#interaction`|一致凸下壓縮兩邊速度夾割線；交換左右仍 RH 卻不熵。扇接合處連續，正時跳只向下。|
|lax-oleinik `#ordering,#differentiate`|同時間 $y(x,t)$ 的單調比較須嚴格凸位移成本，多出發點的間隙互不交。固定選定 y 微分上界在接觸點相等；在原 $h(y)$ 不可微處，不先要求其逐個求導。|
|lax-oleinik-integral `#theorem2,#test-functions`|以 $\phi_x$ 測勢方程，把 $\iint (w_t+F(w_x))\phi_x$ 的異常量分部換成守恆積分解，正初值項保留。移動補例誤說一段正足以全線積分非零，V30-004。|
|entropy-estimate `#lemma`|$y(x+z)\ge y(x)$ 給兩速度之差最多 $z/t$，經單調且 $1/\theta$-Lipschitz 的 $G$ 得單側 $Cz/t$；不是雙側估計，向下跳允許。|
|entropy-duality `#terminal,#gradient`|終值 $\psi\ge0$ 正來源造成早期 $v=-\int\psi\le0$；$b_{\epsilon,x}$ 大負只讓 Jacobian 更小；兩個極限靠下一頁的全線 TV 證。|
|entropy-uniqueness `#variation-proof,#limit`|初時薄層恒等於正時截面經一個保序同胚，TV 保留；正時固定 τ 由 DCT 壓誤差再讓 τ 歸零，避免把局部 $C_\tau$ 取全域。|
|riemann-problem `#theorem4`|上下態比較 $F'$ 而非大小顏色；用非 $C^3$ 的 $F=z^2+(z_+)^3$ 仍能作 $C^1$ 扇，取兩跡代表，唯一性定理已補條件。|
|decay-sup `#theorem5`|由 $L''\ge\theta_L$ 得移動費二次差；用 $h=\int g$ 的有界擺幅給速度差 $O(t^{-1/2})$。只知 F 一致凸不給 L 一致凸；四次例分辨兩定理。|
|n-wave `#theorem6,#example3`|同總量不定最低累積；$p=-2\min A,q=2(M-\min A)$ 得左、右寬係數而非不同次方。退化 p=0 例不套正 p,q；右端點用 a.e. 相等。|
|problems-geometry|Q1–3 參數秩、直線雙曲線、平面拋物面、隱式消參數。|
|problems-characteristics|Q4–8，特別初值可達域、退化像、正反 Jacobian 及隱式求解的 A≠0 條件。|
|problems-variational|Q9–16，一次變分的起點符號，閉凸對偶、有限半徑及半凹性界。|
|problems-conservation|Q17–20，無界局部熵、卷積、測試函數總量、Burgers 全分段；Q20 模型顯示 V30-001 與數學推導分開。|
