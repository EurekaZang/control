import json
import os

source_path = '/home/eureka/underactuated/underactuated-web/data/untranslated_chunks/chunk_16.json'
dest_path = '/home/eureka/underactuated/underactuated-web/data/translated_chunks/chunk_16.json'

with open(source_path, 'r', encoding='utf-8') as f:
    source_data = json.load(f)

source_keys = set(item['hash'] for item in source_data)

translated = {
  "0eb2c461e3b03209": "请注意，对于这个例子，GCS（凸集图）凸松弛（convex relaxation）并不紧致（目前是这样；我仍然有一些想法），但如果您有 MIP 求解器（MIP solver）可用，那么 <code>convex_relaxation = False</code> 版本可以完美地求解。",
  
  "3d2322469778d852": "最短时间双积分器（minimum-time double integrator）问题过于简单，不值得使用 GCS（凸集图）。毕竟，我们上面推荐的线搜索（line search）可以足够高效地工作。但这很好地展示了如何将轨迹优化（trajectory optimization）表述为 GCS，并且它可以扩展到更复杂的表述中。",
  
  "807893bd701e93c7": "针对分段仿射系统（piecewise-affine systems）的模型预测控制（MPC，简称 PWAMPC）",
  
  "8751bcfa42555c4c": "绕过障碍物的运动规划（motion planning）",
  
  "45fc833d539fc1ed": "让我们考虑一个简单的问题：为绕过障碍物移动的点机器人（point robot）规划一条路径（甚至不需要任何动力学）。这是我们在轨迹优化（trajectory optimization）公式中可能遇到的非凸约束（non-convex constraint）的典型示例。",
  
  "0f00695a356d9178": "在下方的 notebook 中，我实现了几种不同的方法，将其转录（transcribe）为优化问题（optimization problem）。",
  
  "aaf0332e5c8ebf31": "<a href=\"https://colab.research.google.com/github/RussTedrake/underactuated/blob/master/book/trajopt/mi_convex.ipynb\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"notebook-link\">mi_convex notebook</a>\n\n        <todo>结合我哥伦比亚大学 GCS（凸集图）研讨会的幻灯片中的所有细节来完善这部分内容。</todo>",
  
  "0df936f5075ff0d2": "绕过障碍物飞行的四旋翼飞行器（quadrotors）最小 Snap 轨迹（minimum-snap trajectories）",
  
  "8ef4429d6ac0f4ef": "<a href=\"#ref-Mellinger11\" class=\"citation\">[Mellinger11]</a> 利用微分平坦性（differential flatness）表明，只要规划的每个时间步都被限制在单个凸区域（convex region）内，最小 Snap（minimum-snap）就是凸的（convex）。<a href=\"#ref-Mellinger12\" class=\"citation\">[Mellinger12]</a> 使用了一种较旧的 MIP 表述（MIP formulation），允许优化器（optimizer）选择将时间步分配给凸区域。但在所有这两种表述中，轨迹的总持续时间都必须是固定的。在我看来，要求固定的持续时间是一个非常遗憾的限制。",
  
  "204a296a4ebefc52": "<a href=\"#ref-Marcucci23a\" class=\"citation\">[Marcucci23a]</a> 表明，四旋翼飞行器运动规划（quadrotor motion planning）问题可以使用 GCS（凸集图）进行转录（transcribed）。此外，该论文考虑了该问题的一个更丰富的版本，即每个凸集（convex set）中的持续时间不是预先指定的，而是进行联合优化。不幸的是，对加速度（acceleration）、加加速度（jerk）和 snap（snap）的约束是非凸的（nonconvex），因此无法很好地融入到这种转录方式中。",
  
  "c71a153fb95a5529": "最近，<a href=\"#ref-Wrangel24\" class=\"citation\">[Wrangel24]</a> 表明，我们可以通过在（全局）GCS 搜索（global GCS search）中使用约束的凸近似（convex approximations），并在最终的取整步骤（rounding step）中使用这些约束的精确非凸版本，来有效地处理导数约束（derivative constraints）（带时间缩放（time-scaling））的非凸性（non-convexity）。",
  
  "0fa636f81fcb5438": "自己动手尝试一下：\n        <a href=\"https://colab.research.google.com/github/RussTedrake/underactuated/blob/master/book/trajopt/gcs_quadrotor.ipynb\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"notebook-link\">gcs_quadrotor notebook</a>\n        ",
  
  "6a3e52d77175d6dd": "一个四旋翼飞行器（quadrotor）从建筑物左下角导航至右上角房间的三条候选轨迹（candidate trajectories）。蓝色轨迹（凸 GCS 轨迹优化（convex GCS trajectory optimization））虽然速度快，但缺乏平滑性（smoothness），并且由于初始加速度（accelerations）过大而表现出不切实际的横滚（roll）。黄色和红色轨迹（所提方法）增强了高阶连续性（higher-order continuity），限制了加速度，并实现了更平滑的路径，而黄色轨迹还实现了最小化 snap（minimizes snap）。（重印自 [Wrangel24]）",
  
  "21e37582f692359f": "您可以在 <a href=\"data/drones_crazy.html\">Meshcat 动画（meshcat animation）</a>中查看这些轨迹。",
  
  "cf53d03bc273d355": "显式模型预测控制（Explicit model-predictive control）",
  
  "f0b452851956a15c": "感谢关于“显式 MPC（explicit MPC）”的研究工作 <a href=\"#ref-Alessio09\" class=\"citation\">[Alessio09]</a>，我们实际上确实了解不等式约束 LQR（线性二次调节器）（inequality-constrained LQR）问题的最优策略（optimal policy）是什么样子的——最优策略现在是分段线性（piecewise-linear）的（但仍是连续的），每个分段由一个多胞体（polytope）描述，并且最优剩余代价（cost-to-go）在相同的多胞体上是分段二次（piecewise-quadratic）的。不幸的是，分段的数量随着约束的数量和问题的时域（horizon）呈指数级增长，使得除了极小的问题外，计算它都是不切实际的。然而，有许多很有前景的方法来近似显式 MPC（approximate explicit MPC）（参见 <a href=\"#ref-Marcucci17\" class=\"citation\">[Marcucci17]</a>）。",
  
  "37fc1240d56e6797": "直接打靶法（Direct Shooting）与直接转录法（Direct Transcription）",
  
  "cc975b86fdc476cc": "在本编程练习中，我们将详细探讨<a href=\"#computational_considerations\">直接转录法（direct transcription）优于直接打靶法（direct shooting methods）的计算优势</a>。该练习可以完全在<a href=\"https://colab.research.google.com/github/RussTedrake/underactuated/blob/master/book/trajopt/shooting_vs_transcription.ipynb\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"notebook-link\">这个 Python notebook</a>中完成。为了简化分析，我们将把这两种方法应用于有限时域 LQR（线性二次调节器）（finite-horizon LQR）问题。您需要完成四段代码：",
  
  "2765768b800efea7": "<ol type=\"a\">\n\n        <li>使用给出的直接打靶法（direct shooting）实现来分析该方法的数值条件（numerical conditioning）。</li>\n\n        <li>完成给出的直接转录法（direct transcription method）实现。</li>\n\n        <li>验证随着时域（time horizon）增长，直接转录法得到的剩余代价（cost to go）趋近于 LQR（线性二次调节器）剩余代价。</li>\n\n        <li>分析直接转录法的数值条件。</li>\n\n        <li>实现动态规划（dynamic programming）递归（又称 “Riccati 递归（Riccati recursion）”），以高效求解直接转录法底层的线性代数问题。</li>\n\n      </ol>",
  
  "5cfcd3a59526c958": "通过轨迹优化（Trajectory Optimization）实现轨道转移（Orbital Transfer）",
  
  "2d8b521ea5e5dd8f": "对于这个练习，您将完全在<a href=\"https://colab.research.google.com/github/RussTedrake/underactuated/blob/master/book/trajopt/trajopt.ipynb\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"notebook-link\">这个 notebook</a>中工作。您需要通过非线性轨迹优化（nonlinear trajectory optimization），寻找一条能够高效将火箭从地球运送到火星，同时避开小行星群的路径。优化问题（optimization problem）的骨架已经存在，但缺失了几个重要的部分。更多细节在 notebook 中，但您需要：",
  
  "9b59ceea02b6c933": "<ol type=\"a\">\n\n        <li>引入最大推力约束（thrust constraints）。</li>\n\n        <li>引入最大速度约束（velocity constraints）。</li>\n\n        <li>确保火箭不会与任何小行星发生碰撞。</li>\n\n        <li>添加最小化燃料消耗的目标函数（objective function）。</li>\n\n      </ol>",
  
  "de55467e92fd765f": "迭代线性二次调节器（Iterative Linear Quadratic Regulator）：理论",
  
  "c8a9eee072c40d50": "\n        请阅读本篇论文 <a href=\"#ref-Nganga21\" class=\"citation\">[Nganga21]</a> 的第 1 和第 2 节，特别是要密切关注第 2 节。\n        然后用您自己的语言回答以下问题；每个部分回答 1-3 句话即可。",
  
  "d95e2d24c8ca617c": "<ol type=\"a\">\n\n        <li>iLQR 正在求解什么优化问题（optimization problem）？该算法的输出是什么？</li>\n\n        <li>解释后向传递（backward pass）的作用以及它的目的是什么。</li>\n\n        <li>解释前向传递（forward pass）的作用以及它的目的是什么。</li>\n\n        <li>解释两者如何以迭代的方式相互作用。\n          您期望该算法能收敛（converge）吗？为什么？\n        </li>\n\n        <li>解释 DDP 与 iLQR 之间的区别。</li>\n\n        <li>假设系统动力学（system dynamics）不光滑（即不是连续可微的），但仍然可以通过解析形式（closed form）获得。\n          您仍然可以应用该算法吗？后向传递仍然有效吗？\n          前向传递呢？\n        </li>\n\n      </ol>",
  
  "065fd2e58b2697e3": "迭代线性二次调节器（Iterative Linear Quadratic Regulator）：实现",
  
  "d5ec70b7bf90c0ff": "该练习完整地包含在\n        <a href=\"https://colab.research.google.com/github/RussTedrake/underactuated/blob/master/book/trajopt/trajopt.ipynb\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"notebook-link\">这个 notebook</a>中。\n        在本次练习中，您将推导并实现迭代线性二次调节器（iterative Linear Quadratic Regulator，简称 iLQR）。\n        您将通过为自动驾驶车辆（autonomous vehicle）规划轨迹来评估其功能。\n        您将需要：",
  
  "b020ec5d2f3b256e": "<ol type=\"a\">\n\n        <li>为连续动力学（continuous dynamics）定义一个积分器（integrator）。</li>\n\n        <li>在给定初始状态（initial state）和控制轨迹（control trajectory）的情况下计算一条轨迹。</li>\n\n        <li>累加该轨迹的总代价。</li>\n\n        <li>推导二次 Q 函数（Q-function）的系数。</li>\n\n        <li>优化求解最优控制律（optimal control law）。</li>\n\n        <li>逆时间推导值函数（value function）的更新。</li>\n\n        <li>实现 iLQR 的前向传递（forward pass）。</li>\n\n        <li>实现 iLQR 的后向传递（backward pass）。</li>\n\n      </ol>",
  
  "88cc26cfdde0098d": "微分平坦性（Differential Flatness）",
  
  "e7d482b175a6efe1": " \n      考虑一个质量为 $m$、转动惯量（moment of inertia）为 $I$ 的平面刚体（planar rigid body），它在重力以及作用在刚体点 $P$ 处的力 $F_1$ 和 $F_2$（如图所示）的影响下运动。\n      在任意时刻，刚体的状态定义为 $\\mathbf{x} = (x, y, \\theta)$，其中 $x$ 和 $y$ 分别是质心（COM）位置（COM positions），而 $\\theta$ 是刚体的朝向（orientation）。\n      运动方程（equations of motion）由下式给出：\n      \n      \\begin{align*}\n          m\\ddot{x} &amp;= F_1 \\cos \\theta + F_2 \\sin \\theta \\\\\n          m\\ddot{y} &amp;= F_1 \\sin \\theta - F_2 \\cos \\theta - mg \\\\\n          I\\ddot{\\theta} &amp;= rF_1 \n      \\end{align*}\n      ",
  
  "248e39ad80d9abc5": "由机体固定力（body fixed forces）控制的平面刚体（Planar rigid body）。",
  
  "307d10845b158060": "<ol type=\"a\">\n\n        <li>证明该系统在输出 $Z$ 即由 $\\mathbf{z} = (z_1, z_2)$ 给出的振动中心（center of oscillation）上是微分平坦（differentially flat）的。\n          \\begin{equation*}\n          z_1 = x - \\frac{I}{mr} \\sin \\theta \\quad \\quad\n          z_2 = y + \\frac{I}{mr} \\cos \\theta\n          \\end{equation*}\n            \n          换句话说，您必须证明在给定一个足够可微轨迹（differentiable trajectory） $\\mathbf{z}(t)$ 的情况下，您可以唯一确定轨迹 $\\mathbf{x}(t)$（除了 $\\theta$ 存在 $\\pi$ 的模糊性之外）。\n          <br>\n      \n          <i>提示：</i>证明 $\\theta$ 由 $z_1$ 和 $z_2$ 的某些高阶导数（high order derivatives）唯一确定。然后证明 $\\ddot x_1$ 和 $\\ddot x_2$ 由 $z_1$ 和 $z_2$ 的某些高阶导数唯一确定。\n          <br>\n          <i>提示：</i>第 10.8.1 节和示例 10.3 是很好的参考。将 $\\ddot{z}_1$、$\\ddot{z}_2$ 代入 $\\ddot{x}$ 和 $\\ddot{y}$ 的表达式中。\n        </li>\n\n        <li>\n          假设我们可以控制作用在点 $P$ 处的力 $F_1$ 和 $F_2$ 的大小，并且对 $F_1$ 和 $F_2$ 没有约束。\n          我们希望找到一条轨迹（控制和状态），使得刚体通过某些路标点 $(x_k,y_k,\\theta_k)$。\n          <ol type=\"i\">\n            <li>\n              解释我们如何使用微分平坦坐标（differentially flat coordinates）来生成这样一条轨迹。\n            </li>\n            <li>\n              解释在原始坐标（original coordinates） $\\mathbf x$ 和微分平坦坐标 $\\mathbf z$ 中的轨迹规划（trajectory planning）表述之间的区别。\n              它们是凸的（convex）吗？\n              哪一个更容易求解，为什么？\n            </li>\n          </ol>\n          <i>提示：</i>第 10.8.1 节和示例 10.3 是很好的参考。\n        </li> \n      \n        <li>\n          假设力 $F_1$ 和 $F_2$ 的大小被约束为小于 $F_{max}$。\n          这将如何影响微分平坦坐标中的轨迹优化（trajectory optimization）？\n          特别地，得到的优化问题会是凸的吗？\n        </li>\n\n      </ol>",
  
  "53a533afe66ef09a": "策略搜索（Policy Search）",
  
  "c129b15a505a7eb5": "问题表述",
  
  "46c3b82d45a36882": "考虑一个静态全状态反馈策略（static full-state feedback policy） $$\\bu =\n    \\bpi_\\balpha(\\bx),$$ 其中 $\\bpi$ 可能是一个非线性函数（nonlinear function），而 $\\balpha$ 是描述控制器的参数矢量（vector of parameters）。控制可能会将时间作为输入，或者甚至可能拥有其自身的内部状态（internal state），本让我们先从这种简单的形式开始。"
}

translated_keys = set(translated.keys())

missing_keys = source_keys - translated_keys
extra_keys = translated_keys - source_keys

if missing_keys:
    print(f"Error: Missing keys in translation: {missing_keys}")
if extra_keys:
    print(f"Error: Extra keys in translation: {extra_keys}")

if not missing_keys and not extra_keys:
    print("Success: Keys match perfectly!")
    
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    with open(dest_path, 'w', encoding='utf-8') as f:
        json.dump(translated, f, ensure_ascii=False, indent=2)
    print(f"Successfully wrote JSON to {dest_path}")
