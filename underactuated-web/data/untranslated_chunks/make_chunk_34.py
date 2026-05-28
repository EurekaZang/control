import json
import os

untranslated_path = "/home/eureka/underactuated/underactuated-web/data/untranslated_chunks/chunk_34.json"
translated_path = "/home/eureka/underactuated/underactuated-web/data/translated_chunks/chunk_34.json"

with open(untranslated_path, 'r', encoding='utf-8') as f:
    untranslated_items = json.load(f)

translations = {}

# 1
translations["4694f2be4918c812"] = (
    "对于接触的混合模型（hybrid models），使用<a href=\"contact.html#floating_base\">浮动基坐标（floating-base coordinates）</a>"
    "下的动力学描述，并求解在每个模态下强制执行约束的接触力（contact forces）是非常有用的。我们将通过处于接触状态的"
    "接触几何体对列表来定义模态，甚至定义每个接触是处于粘滞接触（sticking contact）（相对切向速度为零）还是滑动接触（sliding contact）。"
    "我们可以<a href=\"https://drake.mit.edu/doxygen_cxx/classdrake_1_1geometry_1_1_query_object.html#a7a66a8b3fc43f34d11a9cd475fb77ee1\">"
    "要求我们的几何引擎（geometry engine）</a>返回刚体上的接触点（contact points）${}^A{\\bf p}^{C_a}$ 和 ${}^B{\\bf p}^{C_b}$，"
    "其中 $C_a$ 是刚体 $A$ 中的接触点（或最接近接触的点），$C_b$ 是刚体 $B$ 中的接触点（或最接近接触的点）。更一般地，我们将 "
    "$C_a$ 和 $C_b$ 称为接触坐标系（contact frames），其原点位于这些点，其 $z$ 轴沿接触法线（contact normal）指向外侧，"
    "且其 $x-y$ 轴被选为与法线正交的标准正交基（orthonormal basis）。"
)

# 2
translations["5890e7f10fd1ba7b"] = (
    "对于每个粘滞接触（sticking contact），我们都有一个形如 $${\\bf h}_{A,B}(\\bq) = {}^W{\\bf p}^{C_a}_{C_a} - "
    "{}^W{\\bf p}^{C_b}_{C_a} = 0.$$ 的双边位置约束（bilateral position constraint）。我们可以将所有这些约束组合成一个单一的"
    "双边约束向量（bilateral constraint vector）${\\bf h}(\\bq) = 0,$，并几乎完全使用上述方法。请注意，在此处应用 Baumgarte "
    "稳定化（Baumgarte stabilization）将仅在法向方向（normal direction）（根据定义为两点之间的向量）上进行稳定，这与在切向方向"
    "（tangential direction）上（仅）具有零速度约束（zero-velocity constraint）是一致的。对于滑动接触（sliding contacts），"
    "我们只有标量约束（scalar constraint）$${\\bf h}_{A,B}(\\bq) = {}^W{\\bf p}^{C_a}_{C_{a;z}} - {}^W{\\bf p}^{C_b}_{C_{a;z}} = 0,$$ "
    "这表示在法向方向上的距离为零，外加一个施加最大耗散（maximum dissipation）的约束 "
    "$${\\bf \\lambda}^{C_a}_{C_{a;x,y}} = -\\mu {\\bf \\lambda}^{C_a}_{C_{a;z}}\\frac{{}^W{\\bf \\text{v}}^{C_a}_{C_{a;x,y}}}{|{}^W{\\bf \\text{v}}^{C_a}_{C_{a;x,y}}|},$$ "
    "该约束在求解 $\\lambda$ 时可以被满足。"
)

# 3
translations["25eb1581c892d94b"] = "接触动力学"

# 4
translations["d2853cb670c1d137"] = (
    "建立和脱开接触的多体系统（multibody systems）的动力学与约束系统（constrained systems）的动力学密切相关，但往往要复杂得多。"
    "在最简单的形式中，你可以将无穿透（non-penetration）视为一个<i>不等式</i>约束（inequality constraint）：碰撞体（collision bodies）"
    "之间的有向距离（signed distance）必须是非负的。但是，正如我们在关于行走的章节中所看到的，当这些约束激活时的过渡对应于碰撞，"
    "对于具有动量的系统，它们需要特别注意。我们还将看到摩擦接触（frictional contact）会带来其自身的挑战。"
)

# 5
translations["be65fd8efcdbb6dd"] = (
    "在“刚体”系统（rigid body systems）中，主要有三种用于接触建模的方法：1）用高刚度柔性接触（compliant contact）"
    "来近似刚性接触（rigid contact）；2）具有碰撞事件检测（collision event detection）、脉冲重置映射（impulsive reset maps）"
    "以及碰撞事件之间连续（受约束）动力学（continuous (constrained) dynamics）的混合模型（hybrid models）；3）在时间步进方案"
    "（time-stepping scheme）中用时间平均力（冲量）来近似刚性接触。每种建模方法在不同的应用中都有其优缺点。"
)

# 6
translations["a5f638af500f461c"] = (
    "在我们开始之前，有一些我们将在全文中使用的符号。让 $\\phi(\\bq)$ 表示两个刚体（rigid bodies）之间的相对有向距离（signed distance）。"
    "对于刚性接触（rigid contact），我们希望强制执行单边约束（unilateral constraint）：\\begin{equation} \\phi(\\bq) \\geq 0. \\end{equation} "
    "我们将使用 ${\\bf n} = \\pd{\\phi}{\\bq}$ 来表示“接触法线（contact normal）”，以及用 ${\\bf t}_1$ 和 ${\\bf t}_2$ "
    "作为接触处切线（tangents）的基（笛卡尔空间（Cartesian space）中的标准正交向量（orthonormal vectors），并投影到关节空间"
    "（joint space）中），它们全部表示为关节坐标（joint coordinates）中的行向量（row vectors）。"
)

# 7
translations["068f43d26b163384"] = (
    "二维接触坐标（contact coordinates）。（a）接触体之间的有向距离（signed distance）$\\phi(\\bq)$。"
    "（b）法向（${\\bf n}$）和切向（${\\bf t}$）接触向量——请注意，当 $\\bq$ 是其中一个物体的 $x,y$ 位置时，"
    "这些向量可以在二维中绘制，但更一般地，这些向量存在于位形空间（configuration space）中。（c）有时，使用 $d_1$ 和 $d_2$ "
    "来表示切向坐标（tangential coordinates）对我们会有所帮助；这在三维情况下会更有意义。"
)

# 8
translations["62b597f460df34d8"] = "三维接触坐标（contact coordinates）。"

# 9
translations["6552ff9854e9b68d"] = (
    "我们还将发现，将接触法线（contact normal）和切向向量（tangent vectors）组合成一个单一的矩阵 $\\bJ$ "
    "是很有用的，我们称之为 <i>接触雅可比矩阵（contact Jacobian）</i>：$$\\bJ(\\bq) = \\begin{bmatrix} {\\bf n}\\\\ {\\bf t}_1\\\\"
    " {\\bf t}_2 \\end{bmatrix}。$$ 如图所示，$\\bJ\\bv$ 给出了在接触坐标（contact coordinates）中最近点之间的"
    "相对速度（relative velocity）；它还可以扩展另外三行以输出完整的空间速度（spatial velocity）（例如在对"
    "扭转摩擦（torsional friction）进行建模时）。由接触产生的广义力（generalized force）由 $\\bJ^T \\lambda$ "
    "给出，其中 $\\lambda = [f_n, f_{t1}, f_{t2}]^T:$ \\begin{equation} \\bM(\\bq) \\dot{\\bv} + \\bC(\\bq,\\bv)\\bv = "
    "\\btau_g(\\bq) + \\bB \\bu + \\bJ^T(\\bq)\\lambda. \\end{equation}"
)

# 10
translations["9c821f6ce4b36303"] = "柔性接触模型"

# 11
translations["63714d7fe38fe977"] = (
    "大多数柔性接触模型（compliant contact models）在概念上都很简单：我们将使用能够产生抵抗穿透（penetration）力"
    "的刚性弹簧（stiff spring）（以及阻尼器（damper）<a href=\"#ref-Hunt75\" class=\"citation\">[Hunt75]</a>）"
    "来实现接触力（contact forces）（并粗略地对碰撞（collision）和/或摩擦（friction）的耗散（dissipation）进行建模）。"
    "例如，对于法向力（normal force）$f_n$，我们可以使用一个简单的（分段）线性弹簧定律（linear spring law）："
)

# 12
translations["375f65b10ab66ec8"] = (
    "库仑摩擦（Coulomb friction）由两个参数描述——$\\mu_{static}$ 和 $\\mu_{dynamic}$——它们分别是静摩擦和动摩擦系数"
    "（coefficients of static and dynamic friction）。当接触切向速度（contact tangential velocity）（由 ${\\bf t}\\bv$ 给出）"
    "为零时，摩擦力将产生抵抗运动所需的任何大小的力，最高可达阈值 $\\mu_{static} f_n.$。但是一旦超过该阈值，"
    "就会发生打滑（slip）（非零的接触切向速度）；在打滑期间，摩擦力将在与运动相反的方向上产生一个恒定的阻力（drag force）"
    "$|f_t| = \\mu_{dynamic} f_n$。这种行为不是当前状态的简单函数，但我们可以用一个连续函数来近似它，如下图所示。"
)

# 13
translations["412435279fd1890d"] = (
    "（左）库仑摩擦模型（Coulomb friction model）。（右）摩擦力的连续分段线性近似（piecewise-linear approximation）（蓝色）"
    "和库仑摩擦的 Stribeck 近似（Stribeck approximation）（绿色）；$x$ 轴是接触切向速度（contact tangential velocity），"
    "$y$ 轴是摩擦系数（friction coefficient）。"
)

# 14
translations["c85db7c24b63e0f1"] = (
    "通过这两条定律，我们可以得到作为当前状态相对简单函数的接触力（contact forces）。然而，魔鬼隐藏在细节中。"
    "这种方法的某些特性可能会使其在数值上不稳定（numerically unstable）。如果你曾经在机器人模拟器（robotics simulator）"
    "中工作，并看着你的机器人迈出一步却突然从地面爆炸并飞入空中，你就知道我的意思了。"
)

# 15
translations["809b2ea7e3ce24eb"] = (
    "为了紧密近似大多数机器人与世界之间产生的（几乎）刚性接触（rigid contact），接触“弹簧”的刚度（stiffness）必须非常高。"
    "例如，我可能希望我的 180kg 仿人机器人（humanoid robot）模型在稳态站立期间穿透地面的深度不超过 1mm。在我们的模型中加入"
    "刚性弹簧的挑战在于，这会导致<a href=\"https://en.wikipedia.org/wiki/Stiff_equation\">刚性微分方程（stiff differential equations）"
    "</a>（<em>stiff</em>（刚性）一词在弹簧和常微分方程中都是常用术语，这并非巧合）。因此，用于模拟的柔性接触（compliant contact）"
    "的最佳实现利用了专门的数值积分（numerical integration）方案（例如 <a href=\"#ref-Castro20\" class=\"citation\">[Castro20]</a>"
    "），而且柔性接触模型在诸如轨迹/反馈优化（trajectory/feedback optimization）中通常很难使用。"
)

# 16
translations["b0d1bbcfb248d364"] = (
    "请注意，在机器人技术中，我们还会讨论另一种摩擦（friction）。在关节中，我们还会额外对关节阻尼（joint damping）进行建模，"
    "通常作为与阻碍运动的速度成正比的线性力。从现象学上讲，这是由于关节中的润滑剂产生的粘性（流体）阻力（viscous (fluid) drag force）。"
    "上述静摩擦和动摩擦（static and dynamic friction）有时被统称为“干”摩擦（\"dry\" friction）。"
)

# 17
translations["efd9271a9516c891"] = (
    "但是该模型的基准实现还存在另一个严重的数值挑战。当有向距离函数（signed-distance function）$\\phi(\\bq)$ "
    "为非负时，计算它非常简单，但一旦两个物体发生碰撞，鲁棒地计算“穿透深度（penetration depth）”就没那么简单了。"
    "考虑使用 $\\bphi(\\bq)$ 来表示例如两个相互接触的箱子的最大穿透深度的情况。对于柔性接触（compliant contact），"
    "我们必须有一定的穿透才能产生任何接触力（contact force）。但是，随着最大穿透点移动，法向量（normal vector）"
    "${\\bf n} = \\pd{\\bphi}{\\bq}$ 的方向很容易发生不连续的变化，正如我在此处试图说明的那样："
)

# 18
translations["ae9b25b63a539b4f"] = (
    "（左）处于穿透（penetration）状态的两个箱子，其有向距离（signed distance）由最大穿透深度（maximum penetration depth）"
    "定义。（右）不同最大穿透点（points of maximal penetration）处的接触法线（contact normal）。"
)

# 19
translations["bf930a935c1bb24d"] = (
    "如果你仔细思考这个例子，它实际上揭示了甚至连一致地定义接触点（contact points）和法线（normals）都存在更多的缺陷。"
    "将物体 B 上的点定义为渗入物体 A 的最大穿透（maximal penetration）点似乎是合理的，但请注意，正如我所画的那样，"
    "这实际上并不是唯一的！物体 A 上对应的点可能应该是表面上与最大穿透点距离最小的点（其他吸引人的选择可能会导致在穿透开始时"
    "距离不连续）。但整个策略是不对称的；为什么我不能选择深入物体 B 的最大穿透方向的向量呢？我的观点只是这些情况是存在的，"
    "而且即使是我们最好的软件实现，当你深入到细节时，也会变得相当不尽人意。在实践中，要想期望碰撞引擎（collision engine）"
    "在每种情况下都给出一致且平滑的接触点，确实要求过高了。"
)

# 20
translations["ac303294be21f9f3"] = (
    "这种方法的一些优点包括：（1）至少对于简单的几何体，它很容易实现；（2）由于它是一个连续时间模型（continuous-time model），"
    "可以使用误差控制积分器（error-controlled integrators）进行模拟；（3）“刚性”接触（rigid contact）近似的紧密程度可以通过"
    "相对直观的参数来控制。然而，处理穿透（penetration）的数值挑战是非常真实的，它们促使了我们尝试更严格地强制执行"
    "无穿透约束（non-penetration constraints）的另外两种方法。"
)

# 21
translations["cacd473cd8581961"] = "带事件检测的刚性接触"

# 22
translations["93a676b1893f1e67"] = "刚性接触的时间步进近似"

# 23
translations["e03b05ec0bee4ab3"] = (
    "到目前为止，我们已经看到了两种不同的方法来强制执行接触的不等式约束（inequality constraints）$\\phi(\\bq) \\ge 0$ "
    "和摩擦锥（friction cone）。首先，我们介绍了柔性接触（compliant contact），它通过刚性弹簧有效地强制执行无穿透（non-penetration）。"
    "然后，我们讨论了事件检测（event detection），作为在将激活约束（active constraints）视为等式约束（equality constraints）"
    "的不同模型之间进行切换的手段。但是，也许令人惊讶的是，最流行且最具扩展性的方法之一却截然不同：它涉及构建一个"
    "数学规划（mathematical program），可以直接在模拟的每个时间步上求解不等式约束。这些算法在每个时间步上的计算开销可能更大，"
    "但它们允许进行具有潜在更大且更一致时间步长的稳定模拟。"
)

# 24
translations["cc6a2a40cf03ba95"] = "变分力学"

# 25
translations["a2e08753023e34f2"] = (
    "分析力学（analytic mechanics）（或变分力学（variational mechanics））领域为我们提供了这些方程的许多不同且潜在强大的解释。"
    "虽然我们的虚功原理（principle of virtual work）非常植根于机械功，但这些变分原理（variational principles）"
    "已被证明要通用得多。在本讲义的背景下，变分原理还在力学与优化之间提供了一些深刻的联系。因此，让我们通过更一般的"
    "变分力学视角来考虑上面的一些方程。"
)

# 26
translations["cf659be4f959baf2"] = "虚功"

# 27
translations["fee664f863e6e475"] = (
    "我们大多数人都接受这样一个观点：如果作用在一个物体上的所有力（包括重力）之和为零，那么该物体就处于平衡（equilibrium）状态："
    "$$\\sum_i {\\bf f}_i = 0.$$ 事实证明，直接使用力进行分析存在一些局限性：力要求我们（任意地）定义一个坐标系"
    "（coordinate system），而且为了达到力平衡（force balance），我们可能需要考虑系统中的<i>所有</i>力，包括像维持我们机器人整体"
    "结构的关节（joints）处产生的内力（internal forces）之类的力。"
)

# 28
translations["2728692b273dde6d"] = (
    "因此，事实证明，与其直接考虑力，不如考虑这些力所做的<i>功</i>（work）$w$。功是力乘以距离。它是一个标量，并且对于"
    "坐标系（coordinate system）的选择具有不变性。即使对于处于平衡（equilibrium）状态的系统，我们也可以推导如果对系统位形"
    "（configuration）进行无穷小改变时将产生的<i>虚功</i>（virtual work）。更好的是，因为我们知道内力（internal forces）"
    "不做功，所以我们可以完全忽略它们，而只考虑由于位形变量（configuration variables）的变分（variation）而产生的虚功。"
    "处于平衡状态的多体系统（multibody system）必须具有零虚功：$$\\delta w = \\sum_i {\\bf \\tau}_i^T \\delta \\bq = 0.$$"
    "请注意，这些力是广义力（generalized forces）（它们与 $\\bq$ 具有相同的维度）。我们可以使用运动学雅可比矩阵"
    "（kinematic Jacobian）在笛卡尔力（Cartesian force） and 广义力之间建立映射：${\\bf \\tau}_i = {\\bf J}_i^T(\\bq){\\bf f}_i.$"
    " 特别是，由于重力引起的力，或者由“势能（potential energy）”函数描述的任何力，都可以写为 $${\\bf \\tau}_{g} = "
    "-\\pd{U_{g}(\\bq)}{\\bq}^T.$$"
)

# 29
translations["11c57d2d827894ff"] = (
    "如果所有的广义力（generalized forces）都可以从这样一个势能函数（potential function）中导出，那么我们还可以走得更远。"
    "为了使系统处于平衡（equilibrium）状态，势能函数的变分（variations）必须为零，$\\delta U(\\bq) = 0.$。这只需从 "
    "$\\delta U = \\pd{U}{\\bq} \\delta \\bq$ 和虚功原理（principle of virtual work）中得出。此外，为了使系统处于"
    "<i>稳定</i>平衡（stable equilibrium）状态，$\\bq$ 不仅必须是势能的驻点（stationary point），还必须是势能的"
    "<i>极小值点</i>（minimum）。这是本节中我们在力学与优化之间建立的第一个重要联系。"
)

# 30
translations["6503e3301b058d46"] = "达朗贝尔原理与惯性力"

# 31
translations["be4b983c270bcb41"] = (
    "那么运动中的物体呢？达朗贝尔原理（d'Alembert's principle）表明，我们可以通过简单地引入“惯性力（force of inertia）”，"
    "将动力学（dynamics）问题转化为静力学（statics）问题，这就是我们熟悉的简单质点的质量乘以加速度。为了使所有 $\\delta \\bq$ "
    "都满足 $\\delta w = \\sum_i {\\bf \\tau}_i^T \\delta \\bq = 0,$，我们 must have $\\sum_i {\\bf \\tau}_i = 0,$，"
    "因此对于多体系统（multibody systems），我们知道惯性力必须是：$${\\bf \\tau}_{inertia} = -{\\bf M}(\\bq)\\ddot{\\bq} - "
    "{\\bf C}(\\bq,\\dot\\bq)\\dot{\\bq}.$$ 但是这一项是从哪里来的呢？它是大自然“优化”某个标量函数的结果吗？"
)

# 32
translations["584cc0b354887898"] = (
    "一个天然的候选者是动能（kinetic energy）：$T(\\bq, \\dot\\bq) = \\frac{1}{2} \\dot\\bq^T {\\bf M}(\\bq) \\dot\\bq.$。"
    "对动能进行变分（variation）$\\delta T$ 意味着什么？到目前为止，我们只进行了关于 $\\delta \\bq$ 的变分，但动能同时取决于 "
    "$\\bq$ 和 $\\dot\\bq$。我们无法独立地对这些变量进行变分，但它们是如何关联的呢？"
)

# 33
translations["12fd5b5c6fc69c65"] = (
    "解决方案是不是在单个点上，而是沿着一条轨迹（trajectory）进行变分（variation），此时 $\\delta \\bq$ 和 $\\delta \\dot\\bq$ "
    "之间的关系是明确定义的。如果我们考虑 $$A(\\bq(t)) = \\int_{t_0}^{t_1} T(\\bq,\\dot\\bq)dt,$$ 那么关于任何轨迹 $\\bq(t)$，"
    "对 $A$ 的变分（利用<a href=\"https://en.wikipedia.org/wiki/Calculus_of_variations\">变分法（calculus of variations）</a>）"
    "将具有以下形式：$$\\delta A = A(\\bq(t) + \\delta \\bq(t)) - A(\\bq(t) = \\int_{t_0}^{t_1} T(\\bq + \\delta \\bq(t), "
    "\\dot\\bq + \\delta \\dot\\bq(t))dt - \\int_{t_0}^{t_1} T(\\bq(t), \\dot\\bq(t))dt,$$ 其中 $\\delta \\bq(t)$ 被定义为 "
    "$\\bq$ 空间中在 $t_0$ 和 $t_1$ 处为零的任意（小）可微函数。"
)

# 34
translations["98662d845197decb"] = (
    "结果是，我们发现对于同样依赖于速度的物理量的变分（variations）驻点（stationary points），$-\\pd{U(\\bq)}{\\bq}^T$ "
    "的自然推广是 $$\\tau_{inertia} = -\\pd{T}{\\bq}^T + \\frac{d}{dt}\\pd{T}{\\dot{\\bq}}^T.$$ 这恰好是我们熟悉的 "
    "$\\bM(\\bq) \\ddot{\\bq} + \\bC(\\bq,\\dot\\bq)\\dot\\bq$ 的负值。"
)

# 35
translations["7c9832454414b753"] = "平稳作用量原理"

# Check if we covered all hashes
untranslated_hashes = set(item["hash"] for item in untranslated_items)
translated_hashes = set(translations.keys())

missing = untranslated_hashes - translated_hashes
extra = translated_hashes - untranslated_hashes

if missing:
    print(f"Missing translations for hashes: {missing}")
if extra:
    print(f"Extra translations for hashes: {extra}")

assert len(missing) == 0, "Some hashes are missing translations!"
assert len(extra) == 0, "Some extra hashes are defined!"

print("All hashes match exactly. Writing to translated file...")

# Write the translated JSON (with indent=2 for nice pretty printing as seen in chunk_37.json)
os.makedirs(os.path.dirname(translated_path), exist_ok=True)
with open(translated_path, 'w', encoding='utf-8') as f:
    json.dump(translations, f, ensure_ascii=False, indent=2)

print("Done writing successfully!")
