import json

# Define the dictionary of translations mapping from hash to translated Chinese text.
# Raw strings are used to preserve LaTex backslashes precisely.
translations = {
  "0f524a149e34b564": r"我们在上一节中使用的积分量 $A$ 通常被称为系统的“作用量（action）”。更一般地，作用量被定义为 $$A = \int_{t_0}^{t_1} L(\bq,\dot{\bq})dt,$$ 其中 $L(\bq,\dot\bq)$ 是系统合适的“拉格朗日量（Lagrangian）”。拉格朗日量的单位是能量，但它的定义并非唯一的。任何能够产生符合物理规律的正确运动方程（equations of motion）的函数都可以被视作拉格朗日量。对于我们的机械系统，拉格朗日量的常见形式就是我们上面所给出的形式：$L = T - U$（动能减去势能）。由于涉及 $U(\bq)$ 的项不直接依赖于 $\dot\bq$，它们只贡献了我们所期望的 $\pd{U}{\bq}^T$ 项，而对该拉格朗日量取 $\delta A = 0$ 是一次性生成完整运动方程的一种方法。对于我们的目的，我们不仅关心保守力，还关心控制输入（作为广义力 $\bB \bu$），虚功原理（principle of virtual work）告诉我们，我们将有 $\delta A + \int_{t_0}^{t_1} \bu^T \bB^T \delta \bq(t) dt = 0.$",

  "bc65384d0deb6783": r"变分力学（variational mechanics）的观点是，这个标量 $L(\bq,\dot\bq)$ 才应该是研究的核心对象（而不是与坐标相关的力），并且这一观点已被证明具有极佳的推广性。<a href=\"#ref-Susskind14\" class=\"citation\">[Susskind14]</a> 写道：",

  "21f20bf6bec83e99": r"哈密顿力学（Hamiltonian Mechanics）",

  "558efa53b36009f7": r"在某些情况下，使用<a href=\"https://en.wikipedia.org/wiki/Hamiltonian_mechanics\">动力学的哈密顿表述（Hamiltonian formulation of the dynamics）</a>可能会更好，它使用状态变量 $\bq$ 和 $\bp$（而不是 $\dot{\bq}$），其中 $\bp = \pd{L}{\dot{\bq}}^T = \bM \dot\bq$ 得到的动力学为：\begin{align*}\bM(\bq) \dot{\bq} =&amp; \bp \\ \dot{\bp} =&amp; {\bf c}_H(\bq,\bp) + \tau_g(\bq) + \bB\bu, \qquad \text{where}\quad {\bf c}_H(\bq,\bp) = \frac{1}{2} \left(\pd{ \left[ \dot{\bq}^T \bM(\bq) \dot{\bq}\right]}{\bq}\right)^T.\end{align*} 回想一下，哈密顿量（Hamiltonian）为 $H({\bf p}, \bq) = {\bf p}^T\dot\bq - L(\bq,\dot\bq)$；这些运动方程（equations of motion）就是我们所熟悉的 $\dot\bq = \pd{H}{\bf p}^T, \dot{\bf p} = -\pd{H}{\bq}^T.$",

  "939d9075f5897188": r"用于滑块碰撞的时间步进 LCP 动力学（time-stepping LCP dynamics）",

  "c69884c0975522d9": r"滑块碰撞场景的初始条件。",

  "538aaa1ecd426fe8": r"假设你有宽度为 1 的滑块 A 和宽度为 1 的滑块 B，它们在无摩擦的表面上相互作用。系统中单个滑块的状态为 $\vec{x} = \begin{bmatrix}q_x \\ \dot{q}_x \end{bmatrix}$，它代表相关滑块的水平位置（其中位置点位于滑块的几何中心）和水平速度。我们的初始条件（initial condition）为 $\vec{x}^{(A)}_0 = \begin{bmatrix} -2 \\ 3 \end{bmatrix}$ 和 $\vec{x}^{(B)}_0 = \begin{bmatrix} 0 \\ 0 \end{bmatrix}$。换句话说，在时间步 $0$，滑块 A 正在向位于原点的静止滑块 B 移动。",

  "0d6d70b28eb3c53a": r"""<ol type="a">
          <li>在隐式欧拉积分（implicit Euler integration）下，推导本题开始时描述的双滑块碰撞场景在时间步 1、2 和 3 的位置、速度和接触力。使用时间步长 $h=1.0$ 且滑块质量 $m_1 = m_2 = 1$。<br>

          <i>提示：</i>参见附录中的示例 B.4，其建立了在半隐式积分（semi-implicit integration）下单车与墙壁的 LCP 优化问题（LCP optimization problem）。在隐式欧拉积分中，位置和速度都采用后向有限差分（backward finite differences）进行积分（$x[n+1] = x[n] + h f[n+1]$），而在半隐式积分中，只有位置采用后向有限差分进行积分。<br>

          <i>提示：</i>要手动求解你的 LCP，你应该使用时间步进 LCP 会产生完全非弹性碰撞（perfectly inelastic collisions）这一事实。完全非弹性碰撞的性质对于碰撞期间的有向距离（signed distance）意味着什么？</li>

          <li>由于滑块 B 是静止的，我们可能会期望 $q^{(A)}_{1, x} = -1$。为什么情况并非如此？</li>

          <li>在连续时间物理学（continuous-time physics）中，在动量守恒（conservation of momentum）且为完全非弹性碰撞的情况下，你期望碰撞后的速度是多少？这些速度与你的时间步进速度相比如何？</li>
        </ol>""",

  "f7dac3f66674b5fd": r"优化与数学规划（Optimization and Mathematical Programming）",

  "75cbde1890b29dbc": r"优化软件（Optimization software）",

  "c8ce7389d3287fdd": r"优化（optimization）中的一些算法自己实现起来非常简单；随机梯度下降（stochastic gradient descent）或许就是最经典的例子。甚至更多的算法在概念上也是相当简单的，但对于其中一些算法，实现细节至关重要——在速度和/或鲁棒性（robustness）方面，数值方法的专家级实现与新手级实现之间的差异可能是巨大的。这些软件包通常使用大量的技术来进行问题的数值调节，丢弃平凡有效的约束，并在多次求解之间对优化进行热启动（warm-starting）。并非所有的求解器都支持所有类型的目标函数 and 约束，即使我们有两个商业求解器都声称能够求解例如二次规划（quadratic programs），它们在你的问题的特定结构/条件下的表现也可能会有所不同。在某些情况下，我们也有设计精良的开源替代方案来替代这些商业求解器（通常由优化学术专家编写）——有时它们在特定问题类型中能与商业求解器媲美，甚至超越它们。",

  "a630b6662093551a": r"因此，也有一些软件包试图在数学规划（mathematical program）的公式化表示与该问题在每个具体求解器中的实例化之间提供一个抽象层。这方面的著名例子包括用于 MATLAB 的 <a href=\"http://cvxr.com/cvx/\">CVX</a> 和 <a href=\"https://yalmip.github.io/\">YALMIP</a>，以及用于 Julia 的 <a href=\"https://www.juliaopt.org/JuMP.jl/stable/\">JuMP</a>。<a style=\"font-variant:small-caps; text-decoration:none;\" href=\"http://drake.mit.edu\" target=\"_blank\" rel=\"noopener noreferrer\">Drake</a> 的 MathematicalProgram 类为 C++ 和 Python 提供了这样一个中间层；它最初的创建正是出于支持本书中使用的优化公式的特殊需求。",

  "21d6f0ee3aa8e291": r"我们在 <a style=\"font-variant:small-caps; text-decoration:none;\" href=\"http://drake.mit.edu\" target=\"_blank\" rel=\"noopener noreferrer\">Drake</a> 中提供了许多关于数学规划（mathematical programming）的教程，首先是<a href=\"https://deepnote.com/workspace/Drake-0b3b2c53-a7ad-441b-80f8-bf8350752305/project/Tutorials-2b4fc509-aef2-417d-a40d-6071dfed9199/%2Fmathematical_program.ipynb\">这里</a>的通用介绍。Drake <a href=\"https://drake.mit.edu/doxygen_cxx/group__solvers.html\">支持许多自定义、开源和商业求解器</a>（甚至一些商业求解器对学术用户是免费的）。",

  "4ec62cd1320916ec": r"通用概念（General concepts）",

  "e8c6a2c8e42e87fa": r"通用的公式形式为……",

  "5dfd77e9c9a9adac": r"需要认识到的是，尽管这种表述形式极其通用，但它确实有其局限性。仅举一个例子，当编写优化程序来规划机器人的轨迹时，在这种表述形式中，我们通常必须预先选择特定数量的决策变量（decision variables）来对解进行编码。虽然我们当然可以编写算法来改变变量的数量并再次调用优化器，但在某种程度上，我觉得这种“通用”表述形式未能捕捉到例如在基于采样的优化规划（sample-based optimization planning）中发生的数学规划（mathematical programming）类型——在这种规划中，最终的解可以由任意有限数量 of 参数来描述，且计算能在它们之间灵活转换。",

  "f3762164757448f8": r"凸优化与非凸优化（Convex vs nonconvex optimization）",

  "c92b72bca5195640": r"局部最优解（Local optima）。凸函数（Convex functions），凸约束（convex constraints）。",

  "f6bd77bf94e2f6f8": r"如果一个优化问题是非凸（nonconvex）的，并不一定意味着该优化是困难的。在深度学习中，有许多案例我们可以可靠地解决看似非常高维且非凸的优化问题（optimization problem）。我们对这些现象的理解正在迅速演变，我怀疑我在这里写的任何内容很快就会过时。但目前监督学习（supervised learning）中的主流思想主要围绕着过参数化（over-parameterization）是关键这一观点——许多这些成功案例都发生在决策变量实际多于数据的体系中，并且搜索空间中实际上密布着能够完美拟合数据的解（即所谓的“插值解（interpolating solutions）”），并非所有的全局极小值（global minima）都同样鲁棒，而且优化算法正在执行某种形式的隐式正则化（implicit regularization），以便挑选出一个“好”的插值解。",

  "876a53ed08bd8eef": r"带拉格朗日乘子（Lagrange multipliers）的约束优化（Constrained optimization）",

  "873046a9053a4df6": r"给定等式约束优化问题（equality-constrained optimization problem） $$\minimize_\bz \ell(\bz) \quad \subjto \quad \bphi(\bz) = 0,$$ 其中 $\bphi$ 是一个向量。定义一个与 $\phi$ 大同小异的拉格朗日乘子（Lagrange multipliers）向量 $\lambda$，以及标量拉格朗日函数（Lagrangian function）， $$L(\bz,{\bf \lambda}) = \ell(\bz) + \lambda^T\phi(\bz).$$ $\bz^*$ 成为该约束优化（constrained optimization）最优值的必要条件是，$L$ 关于 $\bz$ 和 $\lambda$ 的梯度（gradients）都为零： $$\pd{L}{\bz} = 0, \quad \pd{L}{\lambda} = 0.$$ 请注意，$\pd{L}{\lambda} = \phi(\bz)$，因此要求其为零等同于要求满足约束条件。",

  "9ac4dc99fe68df67": r"在单位圆上的优化（Optimization on the unit circle）",

  "74189ffffc31076c": r"考虑以下优化（optimization）： $$\min_{x,y} x+y, \quad \subjto \quad x^2 + y^2 = 1.$$ $x+y$ 的等值线（level sets）是斜率为 $-1$ 的直线，并且约束（constraint）要求解位于单位圆上。",

  "2bbd8389d3aaacb7": r"仅通过观察，我们就可以确定最优解（optimal solution）应该是 $x=y=-\frac{\sqrt{2}}{2}$。让我们确保使用拉格朗日乘子也能获得相同的结果。",

  "a0fa6fdaf9b019b6": r"构建公式 $$L = x+y+\lambda(x^2+y^2-1),$$ 我们可以求导数并求解：\n\n        \\begin{align*}\n        \\pd{L}{x} = 1 + 2\\lambda x = 0 \\quad &amp; \\Rightarrow &amp; \\lambda = -\\frac{1}{2x}, \\\\\n        \\pd{L}{y} = 1 + 2\\lambda y = 1 - \\frac{y}{x} = 0 \\quad &amp; \\Rightarrow &amp; y = x,\\\\\n        \\pd{L}{\\lambda} = x^2+y^2-1 = 2x^2 -1 = 0 \\quad &amp; \\Rightarrow &amp; x = \\pm \\frac{1}{\\sqrt{2}}.\n        \\end{align*}\n\n        在满足必要条件的两个解中，负值解显然是目标函数（objective）的极小值点。",

  "4c768bf0a42b02bd": r"凸优化（Convex optimization）",

  "a293ffcea16e6f8f": r"线性规划（Linear Programs）/二次规划（Quadratic Programs）/二阶锥（Second-Order Cones）",

  "e26170d452fbbcca": r"半正定规划（Semidefinite Programming）与线性矩阵不等式（Linear Matrix Inequalities）",

  "963b5ecc103b5bce": r"平方和优化（Sums-of-squares optimization）",

  "4f2a57f1209ad063": r"事实证明，以类似于我们可以使用 SDP（半正定规划）来搜索正二次方程（positive quadratic equations）的相同方式，我们可以将其推广到搜索正多项式方程（positive polynomial equations）。具体来说，对于二次方程，我们有 \[ {\bf P}\succeq 0 \quad \Rightarrow \quad \bx^T {\bf P} \bx \ge 0, \quad \forall \bx. \] 事实证明，我们可以将其推广为 \[ {\bf P}\succeq 0 \quad \Rightarrow \quad {\bf m}^T(\bx) {\bf P} {\bf m}(\bx) \ge 0, \quad \forall \bx, \] 其中 ${\bf m}(\bx)$ 是一个多项式方程向量，通常选择为<em>单项式</em>（monomials，即只有一项的多项式）向量。以此方式参数化的正多项式集合正是可以写成<em>平方和</em>（sum of squares）<a href=\"#ref-Parrilo00\" class=\"citation\">[Parrilo00]</a>的多项式集合。虽然众所周知并不是所有的正多项式都可以写成这种形式，但关于它们之间差距的研究已经非常深入。对于我们的目的，这个差距是非常小的（已经有论文专门研究试图寻找全局正但不是平方和的多项式）；我们应该记住它的存在，但它不会阻碍我们太多的使用场景。",

  "c6d439de40fa3733": r"更好的是，关于如何选择 ${\bf m}(\bx)$ 中的项，目前已有非常多的研究。例如，如果你给我多项式 \[ p(x) = 2 - 4x + 5x^2 \] 并询问它对于所有实数 $x$ 是否均为正，我可以通过给出平方和分解（sums-of-squares factorization） \[ p(x) = 1 + (1-2x)^2 + x^2, \] 或者分解式 \[ p(x) = \begin{bmatrix} 1 \\ x \end{bmatrix}^T \begin{bmatrix} 2 &amp; -2 \\ -2 &amp; 5 \end{bmatrix} \begin{bmatrix} 1 \\ x \end{bmatrix}, \] 来使你确信它是正的，因为这个二次型中的矩阵是 PSD（半正定）的。通常，我可以构建一个单项式向量，其中包含次数最高达 $p$ 的次数一半的所有单项式（我们实际上可以做得很更好，但我不会讨论这些细节）。在实践中，这对我们意味着，有人已经编写了优化前端，它们接受包含多项式正性约束的高级描述，并自动为你生成 SDP 问题，而无需考虑 ${\bf m}(\bx)$ 中应该出现哪些项（参见 <a href=\"#ref-Prajna04\" class=\"citation\">[Prajna04]</a>）。这类优化问题被称为平方和（SOS）优化（Sums-of-Squares (SOS) optimization）。",

  "0f141eb8e902dbb3": r"碰巧的是，对 ${\bf m}(\bx)$ 的特定选择会对所得半正定规划（semidefinite program）的数值特性产生巨大影响（并影响你使用商业求解器求解它的能力）。<a style=\"font-variant:small-caps; text-decoration:none;\" href=\"http://drake.mit.edu\" target=\"_blank\" rel=\"noopener noreferrer\">Drake</a> 实现了一些特别新颖/先进的算法来使这一工作运行良好 <a href=\"#ref-Permenter17\" class=\"citation\">[Permenter17]</a>。",

  "ca5b5fbe471490d0": r"我们将使用平方和约束（sums-of-squares constraints）的优化表示为 \[ p(\bx) \sos \]，作为所有 $\bx$ 下 $p(\bx) \ge 0$ 约束的简写，这可以通过寻找平方和分解（sums-of-squares decomposition）来证明。",

  "3445d94c708dd516": r"这是出乎意料地强大。它允许我们使用凸优化（convex optimization）来解决看似非常非凸的优化问题（non-convex optimization problems）。",

  "bdee339770e47ff8": r"通过 SOS（平方和）进行全局极小化"
}

# Load original data to verify hashes and keys
original_file = '/home/eureka/underactuated/underactuated-web/data/untranslated_chunks/chunk_35.json'
with open(original_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

# Double check that we have translated all items
original_hashes = {item['hash'] for item in data}
translated_hashes = set(translations.keys())

missing = original_hashes - translated_hashes
extra = translated_hashes - original_hashes

if missing:
    print("Warning: Missing translations for hashes:", missing)
if extra:
    print("Warning: Extra translations for hashes:", extra)

output_file = '/home/eureka/underactuated/underactuated-web/data/translated_chunks/chunk_35.json'
# We must output a single JSON object where keys are the hash strings and values are the corresponding Chinese translations.
with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(translations, f, ensure_ascii=False, indent=2)

print("Done! Translation successfully written to:", output_file)
