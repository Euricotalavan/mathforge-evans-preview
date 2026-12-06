# V27 獨立複核與全站同類搜尋

以 V25 正式教材為比較基準。搜尋範圍為 `src/lessons/*/index.html` 的 53 個頁面，另讀取命中頁的數學相關段落、相連定理及對應模型。檢索先掃 C¹／C² 邊界、Green 恆等式、混合導數、光滑通量及定理編號、逐點與 a.e.、投影退化及反解、Jacobian、凸共軛的導數。逐類記錄如下，關鍵詞命中本身不計為缺陷。

## Green 反例及原書

以印刷頁定位。Evans 第二版 §2.2.4 於 p.32 假設有界開集且邊界 C¹，pp.32–33 對基本解使用去小球的 Green 恆等式 (24)–(25)，再引入 Dirichlet 調和修正 (26) 並套用 (27)–(28)。p.34 的定理 12 對解 $u\in C^2(\overline U)$ 給出


u(x)=\int_U G(x,y)f(y)\,dy-\int_{\partial U}g(y)\partial_{\nu_y}G(x,y)\,dS(y)
\tag{30}


其中 $-\Delta u=f$ 且 $u=g$ 於邊界，$\nu_y$ 指向外。定理 13 於 pp.34–35 宣告相異內點的 $G(x,y)=G(y,x)$。原書證明從域挖去兩個小球，各小球的區域外法向朝球心，外壁處兩個 Green 函數皆為零。兩個內球分別留下 $G(y,x)$ 和 $G(x,y)$。在 C¹ 域上，(24)–(25) 所用的基本解在外壁附近光滑，且已有 $u\in C^2(\overline U)$。正則性缺口出現在調和修正之後，以及把相同經典 Green 恆等式用到兩個 Green 函數。這個反例指出逐點經典法向導數的限制。原書的積分等號若採其他適當的跡意義，及 Green 的對稱性本身，均沒有被此反例推翻。

令 $D=\{\vert z\vert <1\}$，$L(w)=\log(4/(1-w))$ 取主支。因為 $\mathrm{Re}(1-w)>0$，$4/(1-w)$ 在右半平面，可以取此解析主支。寫 $L=\log(4/\vert 1-w\vert )-i\arg(1-w)$。在 $D$ 中 $\mathrm{Re}L>\log2$，所以 $F'=1/L$ 具正實部。$F'$ 可連續延伸到 $\overline D$，在 $1$ 的值為零，其他邊界點附近可解析延伸。這個有界導數透過弦積分給 $F$ 的 Lipschitz 連續延拓。對相異 $z_1,z_2\in \overline D$，


\frac{F(z_2)-F(z_1)}{z_2-z_1}
=\int_0^1 F'(z_1+s(z_2-z_1))\,ds.


開弦在 $D$ 內，右式實部嚴格為正。因此 $F$ 在閉盤也單射，且 $U=F(D)$ 的邊界是圓周之像。對 $\gamma(\theta)=F(e^{i\theta})$，當 $\theta\ne0$ 且充分小，


\frac{\gamma'(\theta)}{|\gamma'(\theta)|}
=ie^{i\theta}\frac{\overline{L(e^{i\theta})}}{|L(e^{i\theta})|}
\longrightarrow i,


因 $\operatorname{Im}L$ 有界、$\operatorname{Re}L\to+\infty$。故 $\operatorname{Im}\gamma$ 在小弧嚴格遞增，邊界可用 y 作座標，寫成 $x=h(y)$。去掉 $F(1)$ 時可求導且 $h'=(\operatorname{Re}\gamma')/(\operatorname{Im}\gamma')\to0$。在該點的每側使用中值定理，差商也趨 0，得到 $h\in C^1$ 及鉛直切線。實軸被送到實軸，且沿 $r\uparrow1$ 有 $F(r)<F(1)$，這條路徑正沿內法線。

盤內極點 0 的 Green 函數為 $-\log\vert z\vert /(2\pi)$。搬運到 $U$ 後，在極點以外調和，在邊界連續取零。由 $F(z)-F(0)=F'(0)z+O(z^2)$，其減去平面基本解後只差極點附近的有界調和函數，可去奇點。最大值原理固定此正規化的 Green 函數。令 $\delta=1-r$，則


0<F(1)-F(r)=\int_r^1\frac{da}{\log(4/(1-a))}
\le \frac{\delta}{\log(4/\delta)}.


由 $-\log r\ge\delta$，內法向差商至少為 $\log(4/\delta)/(2\pi)$，因此發散至 $+\infty$；外向差商慣例相應為負。這個估計不涉及整個邊界上的積分收斂性。

經典教材版本可以採有界 $C^{2,\alpha}$ 域、$0<\alpha<1$。Gilbarg–Trudinger，*Elliptic Partial Differential Equations of Second Order*，§6.3 定理 6.14（2001 版 p.107），對有界 $C^{2,\alpha}$ 域、嚴格橢圓且 $c\le0$、$C^\alpha$ 係數和右側、具有 $C^{2,\alpha}(\overline U)$ 延伸的邊界資料，給唯一 $C^{2,\alpha}(\overline U)$ Dirichlet 解。取算子 $\Delta$、$c=0$、右側 0。固定內點 $x$ 時，$\Phi(y-x)$ 以光滑截斷在極點附近換成零，邊界值不變，因此具所需延伸。調和修正 $\phi^x$ 取得閉域正則性，兩次 Green 恆等式、逐點法向導數和兩個內球極限合法。球的反演與半空間的反射式由顯式函數微分，前者具光滑有界邊界，後者以顯式核及遠端條件處理，均不需要套用對一般有界域的 Schauder 存在結果。[Gilbarg–Trudinger 書目](https://link.springer.com/book/10.1007/978-3-642-61798-0)

## 同類搜尋與人工核對

| 類別 | 核對位置 | 結果 |
| --- | --- | --- |
| 邊界正則性 | `green-function#representation`、`#symmetry`、`energy-methods#connections`、`heat-energy#energy`、`mean-value#unique`、`wave-spheres#epd` | Green 兩個經典證明共用修正正則性。能量篇的算式已把參與分部積分的解假設到閉域 $C^2$，C¹ 邊界足以用散度定理。最大值法只需連續的邊界值。球平均與波球面所用邊界是光滑球。 |
| 混合偏導與參數 Hessian | `envelopes#spheres`、`#theorem`、`#subfamilies`、`complete-integrals#rank`、`problems-geometry#q1`、`#q3` | $D_q(q/d)=I/d+qq^\top/d^3$，$D_xq=I$ 與 $D_aq=-I$ 使兩矩陣相反。(2) 看的是混合塊，隱函數定理看的是參數 Hessian，兩塊各有足夠秩。Eikonal 隱式題的 $x-a=-uDu$ 與 $D_xw$ 相符，沒有同一反號。例 5 的 $-2tI$ 確實是參數 Hessian。較少參數的詮釋原已登錄 V26-063。 |
| 定理引用和通量假設 | `conservation-integral#integral`、`entropy-duality#theorem`、`entropy-uniqueness#comparison`、`riemann-problem#theorem4`、`decay-sup#theorem5`、`n-wave#theorem6` | C² 的 Riemann 證明有 V26-003 的引用落差。一般守恆律弱式中 $u$ 有界只需 $F$ 在其值域連續。漸近與衰減章保留自身較強的 $L''$ 正下界及 $G''$ 需求。以 $F(u)=u^2/2+u^4/4$ 作的一致凸性區分正確。 |
| 代表值與 a.e. | `lax-oleinik#theorem`、`#differentiate`、`lax-oleinik-integral#pulse`、`riemann-problem#shock-proof`、`decay-sup#theorem5`、`n-wave#example3` | Lax–Oleinik 正文明示 a.e. 與同價時取最小者。方形脈衝頁給右震波左跡，Riemann 處允許任選左右跡，一致衰減則對明示的代數代表值逐點成立。固定 $t=4$ 時 $x=\sqrt8$，左跡 $\sqrt8/4$，右跡 0；取最小出發點的 $u$ 與式 (63) 的 $N$ 只差該點。這與兩者的 $L^1$ 距離為零相容。 |
| 投影退化和圖示的像 | `characteristic-local#fold`、`hopf-lax-solution#collision`、`problems-characteristics#q5-c`／`#q5-lab` | Q5(c) 令 $y=X_2=a+s$，得到 $x_1=y^2/2+(1-y/2)a$。退化參數為 $a+s=2$，像只有 $(2,2)$，其他 $y=2$ 點無像。當 $y\ne2$ 有唯一代數反查；同一條路徑與初值在退化線同側才可連續追蹤，等價於 $(2-y)(2-a)>0$，即 $x_1<2-y+y^2/2$。另外核對到下述折疊區間用語。 |
| 正反向 Jacobian | `problems-characteristics#q6`／`#q6-lab`、`characteristic-local#flow`、`#fold`、`heat-ball#proof`、`wave-descent#transform` | Q6 由逆映射鏈鎖律知 $D_xX(0,x,t)D_aX(t,a,0)=I$，故兩倍率互為倒數。線性流直接微分給兩指數，沿流 PDE 或換元守恆都給 $uK_t=g$。其他命中多為參數到位置的局部投影或明示變數變換，無同一符號慣例的重用。 |
| 未驗證的凸共軛微分 | `legendre-transform#duality`、`hopf-lax#variational`、`lax-oleinik#inverse`、`hamilton-ode#momentum`、`problems-variational#q13`／`#q15` | 一般 Legendre 公式在有導數時才寫 $DL$，正文 Hopf–Lax 明許 $L$ 不可微。Lax–Oleinik 用 $F''>0$ 給光滑逆與唯一極大，第 15 題另有 $D^2H\ge\theta I$。Hamilton ODE 的動量由題設光滑 $L$ 定義。Q13 是相同的微分落差，須改為次微分。 |

## 新候選及證據

- `hopf-lax-solution#collision`，原文說 $x=0,At>1$ 時「正半線」上的 $C'$ 只穿過零一次。作為全正半軸的判斷並不成立。取 $At=10$，$tC'(y)=y-10\sin y$ 在 $2\pi,5\pi/2,3\pi$ 的符號依序為 $+,-,+$，故在 $(2\pi,3\pi)$ 已有至少兩個正根。前段的折回論證已證明每個全域最小化點都可限制在 $[-\pi,\pi]$。在折回後的 $(0,\pi)$，$y/\sin y$ 由 1 嚴格增至 $+\infty$，故有唯一正的候選最小點，對稱的負點同價。建議 P2，將句子限縮到 $(0,\pi)$。按現有滑桿 $At\le6<2\pi$，新增的反例屬正文一般數值敘述的範圍，圖形輸入上限內沒有這個現象。

## 另外兩條局部驗證

1. **球面微分。** 在 $x=a=0,\ n=1,\ s=1$，用 $w(x;a)=f(x-a)$ 且 $f(q)=\sqrt{1-q^2}$，直接得 $w_{xa}(0;0)=-f''(0)=1$，$w_{aa}(0;0)=f''(0)=-1$。對應的中心有限差分分別是 $(1-\sqrt{1-4h^2})/(2h^2)$ 與 $2(\sqrt{1-h^2}-1)/h^2$，極限符號相反。數值測試遇消去可有理化。
2. **不可微共軛。** 可取偶函數 $H$，使 $H(0)=H'(0)=0$，$H''(p)=0$ 於 $\vert p\vert \le1$，於 $\vert p\vert >1$ 令 $H''(p)=\exp[-1/(\vert p\vert -1)^2]$。平貼函數的所有導數在接點匹配，故光滑。其凸性來自 $H''\ge0$，在區間外 $H>0$，且 $H''\to1$ 使 $H$ 超線性。對 $v>0$，最大化 $pv-H(p)$ 的唯一根 $H'(p_v)=v$ 位於 $p_v>1$，且 $p_v\downarrow1$。由比較 $p=1$ 且 $H\ge0$，$1\le L(v)/v\le p_v$，所以 $L'_+(0)=1$；偶性給 $L'_-(0)=-1$。這是直接由差商得到 $\partial L(0)=[-1,1]$ 的第二條證法。在 $g=0$ 的 Hopf–Lax，$v=0$ 是極小點，普通導數確實不能用。對一般 $g$ 僅知 a.e. 可微，例 $g(y)=\vert y\vert $ 在 $x=0$、二次移動成本時讓唯一極小點停在不可微的 $y=0$，說明為何全域 Lipschitz 並不能替代本證明所需的極小點可微性。

## V27 正式修補的交叉複看

- [Green 經典與弱形式](../../preview/green-function.html#representation)。本輪新增弱形式可由平滑極點的零跡 Green 函數核查。兩個極點核尺度的差支撐在較大的小球內，測試延伸函數先乘一個在該球鄰域為一的緊支撐截斷，差值泛函就因各自的弱方程而消失。所以弱法向跡與選擇極點核無關。對稱性則讓兩個支撐互斥的平滑極點 Green 函數互相測試，兩個積分再由調和平均值性質直接恢復 $G(y,x)$ 和 $G(x,y)$。
- [熵解伴隨證明](../../preview/entropy-duality.html#gradient) 和 [總變差與取極限](../../preview/entropy-uniqueness.html#limit)。速度場的分差平均只用 $F'$，微分只用連續的 $F''$。正時間固定後有一致 Jacobian 上界。早時間中，帶位移界的嚴格遞增映射將整條實線映到整條實線，速度流的換元使總變差保持。$C^1$ 測試函數在負時間作截斷後可全空間卷積，初始項的零抵消保留到 $C^1$ 極限。最後固定正的切分時間令平滑尺度趨零，再把切分時間壓到零。對 $F(u)=u^2+\vert u\vert^3$，直接重算 $F'(u)=2u+3u\vert u\vert$，並解二次式得教材的 $G$；狀態 $1,-1/2$ 的割線斜率確為 $13/12$，位於 $-7/4$ 和 $5$ 之間。
