---
title: "RL00 Getting Started · 环境配置与基础概念"
course: Datawhale · agentic-rl-lab
chapter: "00"
group: 开始之前
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/getting-started/
updated: 2026-12-17
---
# RL00 Getting Started · 环境配置与基础概念

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/00-getting-started.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 **本地 / PyTRIO / SwanLab** 各管什么；独立装好环境、登录两个账号；看懂第一次训练命令的每个参数；用 9 个基础词读懂后面章节的代码。

> [!example] 眼前一亮 · 一台没有显卡的笔记本，也能训练 40 亿参数的模型
> 这门课从头到尾不需要你有 GPU。你要训练的 Qwen3.5-4B 放在 PyTRIO 的云端显卡上，前向、反向、更新权重、采样都在那边做。
>
> 真正决定模型往哪个方向长的东西却在你电脑上：**reward 函数**。它可能只有二三十行 Python，作用是告诉模型“这个回答好不好”。DeepSeek-R1-Zero 的规则奖励只看答案对不对、格式对不对，没有用任何神经网络打分。靠这样的规则加上 GRPO，它在 AIME 2024 上的 pass@1 从 15.6% 升到了 71.0%。
>
> 所以这一章其实就讲两件事：**谁在算，谁在指挥。**

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 三方分工 | 能画出一次训练里数据在 **本地 → PyTRIO → SwanLab** 之间怎么流动 |
> | ★★★ 掌握 | 9 个基础词 | 能用自己的话说清 SFT/RL、policy、rollout、on-policy、reward、advantage、logprob 与 ratio、LoRA |
> | ★★ 理解 | uv 与虚拟环境 | 知道 `uv sync` / `uv run` 各在做什么，遇到 `command not found` 能自己排查 |
> | ★★ 理解 | 第一次训练命令 | 说得出 `--steps` `--batch-size` `--group-size` `--max-tokens` 各管什么，能估算采样量 |
> | ★ 知道 | OPD 与 observation mask | 知道它们是什么、在哪一章展开 |
> | ★ 知道 | SwanLab 四种模式 | 知道 online / local / offline / disabled 的区别，交作业用 online |

## 一、先搞清楚谁在干什么

这门课的代码分成三块，跑在三个地方：

![[RL00-roles.svg]]
*图：三方分工：本地代码是“总调度”，PyTRIO 是“厨房”，SwanLab 是“记录员”。*

| 组件 | 跑在哪 | 负责什么 |
| --- | --- | --- |
| **PyTRIO**（`pytrio`） | 云端 GPU | 前向、反向、优化器更新、采样、保存权重 |
| **SwanLab**（`swanlab`） | 云端 + 本地日志 | 记录曲线、超参数、终端输出 |
| **仓库里的代码** | 你的电脑 | 数据集、tokenizer、reward、训练循环，负责把上面两家串起来 |

> [!tip] 打个比方
> 把训练想成开一家餐厅。**PyTRIO 是后厨**，灶台和大锅都在那里（GPU），菜在那边做。**你是主厨兼店长**：定菜单（数据）、试吃打分（reward）、决定下一锅怎么调（训练循环）。**SwanLab 是墙上的营业记录板**，每天卖了多少、口碑如何，一目了然。

本地依赖里的 torch 是 **CPU 版**（`pyproject.toml` 指定了 CPU 源），也不需要换成 CUDA 版。它只在**自定义 loss** 时才派上用场：

- 内置 loss（`cross_entropy`、`importance_sampling`、`ppo`）全在云端算，本地 torch 不参与；
- 自定义 loss（第 02 章的 `cispo`、DAPO、GSPO 等）走 `forward_backward_custom`：云端把可求导的 logprob 传回来，**你电脑上的 torch** 算 loss 和梯度。

一个训练 step 里，这三方的配合是这样的：

![[RL00-onestep.svg]]
*图：一个 step 的完整流程。紫色在云端，蓝色在你电脑上，绿色是 SwanLab。*

> [!important] 一句话记住
> 每个 step 都先存一次权重、拿新的 sampler 再采样。保证“采样用的就是当前这版模型”，这就是 **on-policy**。

## 二、装环境：uv 三步走

**uv** 是一个很快的 Python 包和环境管理器。你可以把它理解成 `pip + venv` 的升级版：照着项目清单，把一模一样的环境复刻到你电脑上。

![[RL00-uv.svg]]
*图：`uv sync` 按 `uv.lock` 复刻环境，`uv run` 在环境里执行命令。*

1. **装 uv**（装过就跳过）。Windows 在 PowerShell 里执行官方安装脚本；也可以 `pip install uv`。
2. **clone 仓库并同步依赖**：`git clone` 之后在仓库目录里执行 `uv sync`。它按 `uv.lock` 建好 `.venv`，版本和仓库完全一致；本地 Python 低于 3.13 时，uv 还会自动下载合适的版本。
3. **之后所有命令都加 `uv run` 前缀**，或者先激活虚拟环境（PowerShell：`.venv\Scripts\Activate.ps1`）。

```powershell
uv run python -c "from importlib.metadata import version; print(version('pytrio'), version('swanlab'))"
```

能打印出版本号（`0.2.9 0.10.4` 或更高）就说明装好了。

> [!warning] 容易踩坑 · 三个最常见的坑
> - **`trio` / `swanlab` 报 command not found**：这两个命令装在 `.venv` 里，系统终端找不到。加 `uv run` 前缀就好。
> - **PowerShell 提示“禁止运行脚本”**：执行一次 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`；或者干脆不激活，全部用 `uv run`。
> - **ALFWorld、TEMPO、AgentOPSD、ReTool、Tournament-GRPO 在 Windows 原生跑不了**：它们依赖的 `textworld` 只有 macOS/Linux 版，ReTool 的沙箱和 Tournament-GRPO 的文件锁又用到了 POSIX API。到了这几章需要 WSL2，其余章节可以原生运行。

> [!abstract]- 想多懂一点 · 网络不顺时的两个镜像
> - `uv sync` 慢：加 `--default-index https://mirrors.cernet.edu.cn/pypi/web/simple`。
> - GSM8K 等 HuggingFace 数据集下载超时：PowerShell 里设 `$env:HF_ENDPOINT = "https://hf-mirror.com"`，只对当前窗口生效；想一直生效就 `setx HF_ENDPOINT https://hf-mirror.com`，然后重开终端。部分章节的数据走 ModelScope，不用翻墙。

## 三、两个账号：PyTRIO 与 SwanLab

### PyTRIO：远程“后训练”服务

PyTRIO 的工作方式是：本地脚本把数据和 loss 发过去，云端算梯度、更新权重、返回采样结果。思路和 Thinking Machines 的 Tinker 很像，[[RL导读 学习地图|导读页]]里有两者的对照。

1. 在 pytrio.com 用邮箱注册，到控制台复制 API Key。
2. 终端执行 `uv run trio login`，按提示粘贴 key。**粘贴时屏幕上什么都不显示，这是正常的**，粘完直接回车。注意命令是 `trio`，不是 `pytrio`。
3. 验证连通：打印支持的模型清单。这一步几乎不花额度。

```powershell
uv run python -c "import pytrio as trio; print(*trio.ServiceClient().get_supported_models(), sep='\n')"
```

> [!warning] 容易踩坑 · 关于钥匙
> API Key 相当于你账户的钥匙：**只在你自己的终端里输入**，不要贴进聊天、笔记或代码。有些章节从各自目录的 `.env` 读 key，`.env` 已被 gitignore，千万别把它提交进仓库。训练和采样会消耗账户额度，跑之前先看一眼控制台余额。

### SwanLab：实验记录员

SwanLab 负责记录 reward 和 loss 曲线、超参数和终端输出。它是国内服务，不用翻墙。注册后执行 `uv run swanlab login` 粘贴 key，再用 `uv run swanlab verify` 检查。

| 模式 | 数据去向 | 什么时候用 |
| --- | --- | --- |
| `online` | 本地 + 云端 | **默认**；组队学习交作业要训练记录链接，就用它 |
| `local` | 仅本地，用 `swanlab watch` 看 | 不想注册账号 |
| `offline` | 仅本地，之后 `swanlab sync` 补传 | 机器暂时没网 |
| `disabled` | 不记录 | 纯跑训练，不看曲线 |

> [!note] 小注
> GRPO 那三个脚本只支持 `online` 和 `disabled`，其他章节多数四种都有，以各脚本的 `--help` 为准。

## 四、读懂代码的最小词汇表

后面每一章的代码，几乎都由下面这 9 个词拼起来。先看它们怎么串成一条链：

![[RL00-vocab.svg]]
*图：最小词汇表：上面一排是 GRPO 的主线，下面三个虚线框是后续章节的变体。*

### 1. SFT 与 RL

- **SFT（监督微调）**：给模型标准答案，让它照着模仿，用 `cross_entropy` 学。
- **RL（强化学习）**：让模型**自己作答**，用 reward 打分，把好的回答强化、差的压下去。

SFT 可以看成 RL 的特例：回答不是模型自己采的，而是人写好的，并且每个回答的“好坏分”都固定为 1。课程里 GRPO 往后都是 RL 或蒸馏，SFT 只在 Spec-o3、Medical OPD 等章节当“热启动”出现。

### 2. policy、rollout、on-policy

- **policy（策略）** = 当前正在训练的那份权重，也就是“模型现在的脾气”。
- **rollout** = 从一个 prompt 出发，模型生成的一整条回答。
- **on-policy** = 训练数据由**当前**权重采样而来，所以 demo 每一步都要先存权重、再采样、再更新。用旧权重采的数据叫 **off-policy**，新旧之间的偏差靠下面的“重要性比率”来补偿。

### 3. reward

reward 就是给一条回答打的分。GSM8K 数学题用 0/1：`\boxed{}` 里的答案对就是 1，不对就是 0。Search-R1 还会加上格式分和搜索行为分，ALFWorld 看家务任务有没有完成。

> [!important] 一句话记住
> reward 的设计往往比算法本身更影响结果。每一章的 readme 都会专门解释自己的 reward，读的时候重点看这一段。

### 4. advantage 与“组”

GRPO 对同一道题采 `group_size` 个回答，然后让它们**组内比较**：

<p align="center"><big><span class="c2">A</span> = reward − 组内平均 reward</big><br><small>优势 = 这条回答比同组平均好多少</small></p>

![[RL00-group.svg]]
*图：组内比较的一个例子：8 个回答里 3 个答对。*

比平均好的被鼓励，比平均差的被压低。不需要再训练一个“评委模型”（critic），这是 GRPO 相对 PPO 最大的简化。如果整组 reward 完全一样，全对或全错，advantage 就全是 0，这组等于白采，日志里叫 **degenerate group**。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/00-getting-started.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

### 5. logprob 与重要性比率

- **logprob**：模型生成某个 token 的概率取对数。概率在 0 到 1 之间，所以 logprob 永远 ≤ 0，越接近 0 说明越“有把握”。
- **重要性比率 ratio**：同一个 token 在新旧 policy 下的概率之比。

<p align="center"><big>ratio = p<sub>新</sub> ÷ p<sub>旧</sub> = e<sup>(新 logprob − 旧 logprob)</sup></big></p>

ratio = 1.5 的意思是：这次更新之后，模型生成这个 token 的可能性变成了原来的 1.5 倍。RL 的 loss 基本都在“ratio × advantage”上做文章：`ppo` 给 ratio 加上裁剪（clip），`cispo` 换了裁剪的位置。这些在 [[RL01 Loss Functions|01 Loss Functions]] 里细讲，建议先读它再读 GRPO。

### 6. LoRA 与权重

![[RL00-lora.svg]]
*图：LoRA 的直觉：只训练一个“补丁”。参数量按 4096×4096 的一层估算，仅作量级示意。*

LoRA 不动原模型，只训练一个低秩适配器，demo 里 rank = 32。训练结束保存的就是这个小“补丁”，地址是 `trio://` 开头的云端路径：

- `save_weights_for_sampler`：存一份给采样和评测用；
- `save_state`：存完整的断点，用来续训。

### 7. OPD：让老师逐 token 批改

![[RL00-opd.svg]]
*图：RL 与 OPD 的区别：一个分数管整条回答，还是每个 token 都有老师的分。*

OPD（On-Policy Distillation）同样让学生自己采样，但信号不来自 reward。**老师模型**对学生回答里的每个 token 算 logprob，再把学生和老师的差距（reverse KL）当作 advantage，相当于老师拿红笔逐字批改。OPSD 更进一步：老师就是第 0 步的自己，只是 prompt 里多给了参考解答。详见 [[RL05 General OPD|05 General OPD]] 和 [[RL09 OPSD|09 OPSD]]。

### 8. 多轮交互与 observation mask

Agentic RL 让模型在回答中途调用工具，比如搜索、代码解释器或 TextWorld 游戏环境。工具返回的内容叫 **observation**，会拼进上下文给模型看，但**不参与 loss**：

![[RL00-mask.svg]]
*图：observation mask：工具返回的内容进入上下文，但不进入 loss。*

> [!tip] 为什么环境说的话不能学？
> reward 奖励的是“模型做了什么”。环境返回的 `1081` 是 Python 算出来的，模型自己并没有做这件事。要是连它也强化，等于教模型**自己编造工具结果**，以后可能干脆不调用工具，直接“脑补”一个输出。

### 9. 把 9 个词装进一个公式

![[RL00-knobs.svg]]
*图：后面 18 章都可以看成在拧这三个旋钮之一。第一次见不用全懂，记住形状就好。*

## 五、第一次训练：命令逐个拆

![[RL00-cmd.svg]]
*图：第一次训练命令拆解。这一步会消耗 PyTRIO 额度，跑之前先看控制台余额。*

```powershell
uv run python experiments/grpo/01-demo-sync.py --steps 10 --batch-size 4 --group-size 8 --max-tokens 512 --swanlab-mode online
```

跑起来以后，终端每步会打印一行 `Step 3 | reward: … | degenerate: …% | …`，SwanLab 里重点看这三条曲线（名字就是脚本里 `swanlab.log` 写的键）：

- **`reward`**：这一步所有回答的平均分，应该慢慢往上走，但会抖；
- **`frac_degenerate`**：整组 reward 一样的题目占比。太高说明题目对当前模型太难或太简单，很多组白采了；
- **`rollout/avg_gen_len`**：平均回答长度。RL 训练中常能看到模型“想得越来越长”。

> [!info] 在真实项目里 · 这一步就是组队学习的 Task01
> Datawhale 组队学习的 Task01 就对应本章：装好环境、注册两个账号、跑通第一次训练，再把 SwanLab 的 online 记录链接交上去。真实项目里也是这个顺序：**先用最小配置跑通整条链路，看懂日志，再加步数、换模型。**

> [!warning] 容易踩坑 · 花钱的那一步
> 这条命令会消耗 PyTRIO 额度。按我们的约定，跑之前先看余额、估算消耗，确认没问题再执行。本仓库的 demo 参数都很小（几道题、几个采样、十来步），目的是算法级复现，不是刷榜。

## 六、命令速查

```powershell
uv sync                         # 装 / 恢复依赖
uv run trio login               # PyTRIO 登录
uv run swanlab login            # SwanLab 登录
uv run swanlab verify           # 检查 SwanLab 凭据
uv run swanlab watch experiments/grpo/swanlog   # 本地看日志，浏览器开 http://127.0.0.1:5092
```

### 考验一下

> [!question] 第 1 题
> 训练进行中，你的电脑断网了，会发生什么？如果只是 SwanLab 连不上呢？
>
> > [!success]- 看答案与解析
> > **电脑断网，训练会停。** 训练循环在你电脑上，每一步都要和 PyTRIO 来回通信（发数据、收采样结果），断网就断了“指挥线”。
> > **只是 SwanLab 连不上，训练本身通常不受影响。** SwanLab 只是记录员，日志会先留在本地（readme 提到“模式意外回退”时用 `swanlab ping` 查网络），之后可以补传。

> [!question] 第 2 题
> 为什么这门课用 CPU 版 torch 就够了？什么时候本地 torch 才会真的参与计算？
>
> > [!success]- 看答案与解析
> > 大模型的前向、反向和更新都在 PyTRIO 云端做，内置 loss（`cross_entropy` / `importance_sampling` / `ppo`）也在云端算。只有**自定义 loss**（cispo、DAPO、GSPO 等，走 `forward_backward_custom`）时，云端才把可求导的 logprob 传回来，由本地 torch 计算 loss 和梯度。这部分计算量很小，CPU 足够。

> [!question] 第 3 题
> 一组 8 个回答的 reward 全是 1，它们的 advantage 是多少？这组数据有用吗？
>
> > [!success]- 看答案与解析
> > 组内平均是 1，每个回答的 A = 1 − 1 = 0。advantage 全为 0，loss 对它们没有任何推力，这组算是**白采**了，也就是 degenerate group。太简单的题全对、太难的题全错，都会出现这种情况。第 07 章 DAPO 的“动态采样”就是专门治这个问题的。

> [!question] 第 4 题
> `--steps 10 --batch-size 4 --group-size 8` 一共会采样多少条回答？
>
> > [!success]- 看答案与解析
> > 每步 4 道题 × 每题 8 个回答 = 32 条；10 步共 **320 条**。再乘上每条最多 512 token，就能估出采样量的上限。

> [!question] 第 5 题
> 某个 token 的旧 logprob = −2.0，新 logprob = −1.0。ratio 是多少？说明了什么？
>
> > [!success]- 看答案与解析
> > ratio = e<sup>(−1.0 − (−2.0))</sup> = e<sup>1</sup> ≈ 2.72。更新之后，模型生成这个 token 的概率变成了原来的约 2.7 倍，变化相当大。PPO 这类方法会对这么大的 ratio 加以限制（下一章细讲）。

> [!question] 第 6 题
> 在 ReTool 里，模型写了 `print(23*47)`，Python 返回 `1081`。这个 `1081` 该不该参与 loss？为什么？
>
> > [!success]- 看答案与解析
> > **不该。** 它是环境（Python 解释器）的输出，不是模型的动作。强化它等于教模型自己编造工具结果。代码里会把这些 observation token 的 logprob 和 advantage 置 0，也就是 observation mask。

> [!success] 学之前 → 现在你能
> - 画出“本地调度、PyTRIO 计算、SwanLab 记录”的三方分工图，说出每一步数据怎么流
> - 用 `uv sync` / `uv run` 管理环境，知道 `command not found` 该怎么排查
> - 看懂第一次训练命令，算出它会采多少条回答
> - 用 9 个基础词读懂后面章节的代码：policy、rollout、on-policy、reward、advantage、logprob、ratio、LoRA、observation mask
> - 知道这门课的主线是 `loss = −Σ mask × A × f(ratio)`：后面每一章都在拧其中一个旋钮

> [!quote] 给你的话
> 第一章最难的地方往往不在知识上，而在“环境能不能跑起来”。这一关你已经过了：uv、PyTRIO、SwanLab 都装好、登录好了，很多人在这里就劝退了。
>
> 接下来的内容会一章比一章有意思，因为每一章都在回答同一个问题：**怎样让模型更聪明地从自己的尝试里学习？** 你已经有了读懂答案的全部词汇。慢慢来，先把第 01 章那张 PPO 裁剪图看明白，后面的路就顺了。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
