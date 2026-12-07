# R05：42 個探索活動的逐項閱讀

在固定 V29 原始頁面讀題與揭示後的解答；在 390 px 的**真實 Chromium（模擬觸控裝置）**逐一核對可揭示性。42/42 初始答案收合，全部可核對／略過；28 個沒有選答或填答，8 個只有選答，4 個只有自由文字，2 個兩者兼有。針對自由作答唯一有程式反應的情形是非空／空字串或附選項的選值；數學理由由讀者自行比對，不能把提交計為理解或實作出答案。代碼見 `src/lessons/discovery.js:11–20`，開關操作見 [瀏覽資料](V30-browser.json)。本表的核對是編輯閱讀和重算，不是 42 道真人實驗；「可延伸」不等同頁面已設客觀遷移題。共同的主要澄清：先呈現不確定的問題，比另增必做步驟更有價值。

|站點，活動代碼|獨立核對，證據及可改進處|
|---|---|
|river `transport-weak`|移到 $x=y+tb$ 後同一個測試導數成全導數；Jacobian 1，緊支撐可積至初始面。串接弱解理由有效，可略過；沒有獨立小變式測傳遞。|
|rigidity `rigidity-scale`|固定球內 $L$，體積 $r^{-2}$ 再乘導數 $r^{-k}$，半徑加倍給 1/8、1/16。明說換大球要重算 $L$，避免把上界與實值混淆。|
|energy-methods `dirichlet-minimize`|兩個多項式積分 1/6 與 1/3，極小 $a=q/2$；能由小例走到一階變分。後一格換一個端點不動的擾動可辨認理解，不必加控制。|
|heat-ball `heat-ball-which-weight`|同切片增半徑與固定半徑增年齡的方向相反；距頂點比較只在兩點皆屬熱球才合法。可用圖證，但揭示仍主要文字。|
|heat-ball `heat-ball-find-weight`|空間積分留出 $C(s)$，側界上 $r^n\Phi=1$ 定出它；這步由要求倒推 $\log$，V25 讀法較像拿現成候選驗算。不能聲稱讀者由圖獨立發明權重。|
|heat-maximum `heat-maximum-next`|熱球只能往過去、球須整顆在域內；兩連通分支／分離分支用同一終點看失敗原因。這是原理發現而非單純改參數。|
|heat-cauchy `heat-limit-order`|先固定 $\mu>0$ 才可用遠牆成長率壓住解；若近牆處原解為正，先令 $\mu$ 消失沒支配。選錯給具體反問，保留正式取極限。|
|wave `string-tension`|兩端切向拉力投影同向往上，共同小幅偏移一階抵消；小斜率假設有效，不將線性近似當任意幅度的力。|
|wave-dimensions `wave-obstacle`|真實殘差 $M_{tt}-M_{rr}=2(n-1)$ 用 $1+r^2+nt^2$ 得；先看一維公式失敗，再需要權重，是本書最強的工具動機之一。|
|wave-dimensions `wave-weight`|真係數 $n-1-2\alpha$、$-\alpha(\alpha-1)$，用維度和權重探針具體改變；按鈕回饋與參數讀值各自正確，但不會核對所選選項是否與當下旋鈕一致。|
|wave-dimensions `wave-lower`|先用 $A_5(1)=3$、$A_5(r^2)=5r^2$ 確認二維落差；不能用兩個多項式證一般交錯公式，頁面另外有引理。|
|wave-dimensions `wave-descent`|額外座標二階導數為零，兩半球都給投影的 $r/\sqrt{r^2-\lvert y\rvert^2}$。讀者可跳至一般形式，不須操作。|
|wave-dimensions `wave-transfer`|七維 $\alpha=3$ 剩 $-6rM$，五維規範化除以 3；實際遷移改維度，而不只複誦。|
|wave-energy `wave-cone-speed`|拿 $\lambda=1/2,u_t=\partial_\nu u=1$ 對照，通量 1、能量損失 1/2，直接排除太慢而導出因果錐斜率。|
|problems-laplace `kelvin-power`|$\Delta(x_1r^m)=m(m+n)x_1r^{m-2}$，由測例找權重；不把單一線性測例當一般鏈鎖證明，正文另給。|
|envelopes `envelope-contact`|固定 $x=1$，微擾差 $2(1-a)h-h^2$，只有 $a=1$ 一階靜止。直線相交圖預設不顯拋物線和切點數字；展開 $a^3+ax$ 是好反例，駐點不必極值。|
|envelopes `envelope-branch`|先看到多根，再分清 $w_\theta=0$（候選）和 $w_{\theta\theta}\ne0$（可追一條支）；面板可逐層開。移到折點如何判斷 IFT 失效可做新任務，而非要求再看圖。|
|characteristic-odes `characteristic-three`|三例各算一個可錯預測：切向速度半徑不變；倒數以斜率 −1 歸零於 1/2；負法向坡度回走才進入正區。避免一面板一堆互不相干判準。|
|path-action `action-speeds`|同位移同工時，速度 1,1 與 0,2 的能為 1,2；新版誠實示範時間分配，不聲稱能檢驗地形位置成本。此改用不同任務，不應用本面板驗地形。|
|hopf-lax `hopf-why-inf`|由 Fenchel 上界方向先問為何取 inf，最佳路才可能取等；保留古典特徵延拓條件，可用別的 $H$ 遷移。|
|hopf-lax-solution `hopf-short-choice`|向前任選、向後須取真最優，換視圖後保留共同 $x,t,h$。新工具從要得到反向不等式來，不是換畫面而已。|
|hj-weak-solutions `hj-two-cancellations`|同起點只消初值成本，同時平移起終點只消移動成本；一次只看一種比較，為同一個二階界提供兩個入口。|
|hj-uniqueness `hj-singular`|$e=t$ 滿足 $e'\le e/t$、$e(0)=0$ 而非零；需要固定正截面再控制邊界通量。反例可能太容易，但把困難移到工具之前且沒有刪正式證明。|
|conservation-integral `traffic-direction`|車速都正，界面割線 $(.16-.09)/(.2-.9)=-.1$；很好的反直覺情境，還拆開平滑段特徵速度。錯答回饋只給符號線索。|
|shock-entropy `weak-solutions-two`|跳躍 RH、連續扇各守恆，學習者先猜「兩個都可」再引入 entropy；理論點不是把弱解當同義熵解。|
|lax-oleinik `lax-fixed`|選定同一個 $y$ 向 $x+h$ 比較，上界於基點接觸，兩個可微函數斜率相同；不可略過正文的可微性論證。|
|lax-oleinik-integral `lax-moving-test`|用移動震波能產生非零抵消，但頁面所給的「一段為正」不保證非零，兩等面積反號時間 bump 否定強敘述，V30-004。|
|lax-oleinik-integral `lax-initial`|初時屬 $\lvert t-T\rvert<b$ 只在 $T=b/2$ 預設發生；是否非零還看空間積分。比前一活動量詞嚴謹。|
|entropy-duality `adjoint-measure`|從「抽出一塊可觀測的 $w$」到乘上任意測試，消去方向自然；不依賴讀者事前背下伴隨算子。|
|entropy-duality `adjoint-endpoint`|同一條正來源條帶的兩終值選擇有不同符號及末段可截斷性。固定正來源才保證向前累積非負；自由推理仍僅自行核對。|
|entropy-duality `adjoint-rough`|震波速度不可先假設光滑；重建 $b_\epsilon$ 再相減確認誤差項有兩個因子。此步非答案顏色判斷。|
|entropy-duality `adjoint-product`|$\epsilon\cdot(1/\epsilon)=1$，要求固定正時間再控制；這是工具動機，交接給下一篇的具體答案卻漏在前篇頁尾（V30-002）。|
|entropy-uniqueness `adjoint-squeeze`|高 1 的山從寬 2 壓窄，斜率由 1 到 2、總變差仍 2；如果從上篇進來已看到了答案。新讀者直接進本頁視覺好，路線與頁面單獨審查要分開。|
|entropy-uniqueness `adjoint-order`|正時間先固 $\tau$ 再令 $\epsilon\to0$，近初時 $CD\tau$；回饋區分兩用途，正式證明獨立可達。|
|riemann-problem `riemann-predict`|2\|0 與 0\|2 先畫射線，選擇題回饋具體；一般排序轉向 $F'$。補非二次通量換數值的遷移會更強；目前只有文字延伸。|
|n-wave `n-wave-memory`|兩初值總量皆 1，最低原函數 −1、−2；重算左右寬係數與答案吻合。選項「尺度」歧義和面板的另組 A/B 需分清，V30-003。|
|n-wave `n-wave-error`|中央 $\sqrt t$ 寬配 $1/t$，過渡帶固定寬配 $1/\sqrt t$，做積分得同階。面板不冒稱一般 Taylor 常數，這是有效的證明地圖。|
|Q20 `q20-first`|先給初值可從三條路徑得右先遇；錯選提示要再比較另一時間。核對有非色彩實虛線，正式全圖另折疊。|
|Q20 `q20-speeds`|有 $t=4$ 的兩位置而未公布 ODE；先由左右跡算兩個瞬時速度再乘積分因子。文字答案不做數學判斷（V30-006）。|
|Q20 `q20-merge`|用兩入扇位置解 $T$；消失的中間狀態使出波只受兩遠端影響。過關後連往完整動畫，可自行略過。|
|Q20 `q20-cost`|要求重積四段並作區間投影，而不是重看 RH；核對開啟時關閉詳解與完整動畫。畫上的近同價標記不準（V30-001）不否定解析三重相等。|
|Q20 `q20-transfer`|將高 2 換 $a>1$，不是同一答案一鍵求；兩新斜率導出 $2/a$。尚未自動評估推理，可搭對照式而非僅提交。|

### 我會保留與重修的順序

**保留作結構模板：** 高維波動的「小反例 → 可見係數 → 降維站 → 遷移」；熵對偶的「先想可測物 → 選端點 → 看壞掉的乘積 → 再看兩段估計」但移除跨篇洩漏；Q20 的波追蹤與成本雙軌，但修正誤標與自由文字承諾。**保留精簡標竿：** 河流的同一條特徵線從直觀走到效用，並非每篇都應加一排關卡。**先重修：** 移動震波測例的符號前提、N-wave「尺度」以及 N-wave A/B 的另例標籤。不要用 42/42 可揭示作為全書學習改善的證據。
