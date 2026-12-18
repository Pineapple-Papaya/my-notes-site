---
title: "RL18 SWE-Gym · 1577 行代码，开启你的第一次 Harness RL 训练"
course: Datawhale · agentic-rl-lab
chapter: "18"
group: 工具与环境
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/swegym/
updated: 2026-12-17
---
# RL18 SWE-Gym · 1577 行代码，开启你的第一次 Harness RL 训练

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/18-swegym.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清什么是 harness，以及 Harness RL 和前面几章的环境有什么不同；画出“容器里的 Codex → 网关 → PyTRIO”这条链路；说出多轮请求怎么拼成训练序列、哪些 token 有权重；用 0/1 测试分算 GRPO 的 advantage，知道哪些题没有信号；读懂 avg@16 和 pass@16 的结果，以及这次训练花了多少钱。

> [!example] 眼前一亮 · 让 4B 模型用 Codex 修真实的 bug
> 前面几章的环境，要么是课程自己写的循环（搜索、Python 解释器、文字游戏），要么干脆不执行工具。这一章更进一步：直接拿 **Codex** 这个现成的编程 Agent 当外壳，把 Qwen3.5-4B 接进去，给它一条真实的 GitHub issue 和一个能跑测试的仓库，让它自己读代码、改代码、跑测试。补丁通过测试就得 1 分，再用这个分数做 GRPO。
>
> ![[RL18-loop.svg]]
> *图：Rondo-RL 的训练闭环（按课程 readme 的描述重画）。*
>
> 整套训练框架 **Rondo-RL** 的核心代码只有 1,577 行，课程作者说大约是 verl、AReaL 的 1%。60 步训练后，在 15 道没见过的测试题上，模型 16 次尝试里修对的比例从 **13.8% 升到 31.7%**。代价也是整门课最高的：PyTRIO 账单 **¥1,822.69**，耗时 20 小时 16 分钟。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | Harness RL 的链路 | 说清 Codex、网关、PyTRIO 各做什么，以及网关怎么用 session ID 区分 64 个尝试 |
> | ★★★ 掌握 | 多轮请求变成训练样本 | 知道前缀按 token ID 拼接，只有模型自己生成的 token 有 logprob 和 advantage |
> | ★★★ 掌握 | 0/1 奖励下的 advantage | 会算 A = r − 同题平均，知道全对、全错的题没有信号 |
> | ★★ 理解 | 读懂结果 | 区分 avg@16 和 pass@16，说出前 30 步和后 30 步分别提升了什么 |
> | ★★ 理解 | 成本结构 | 知道 Prefill 占了绝大部分 token，缓存命中率为什么这么高 |
> | ★ 知道 | 旧 logprob 的两种做法 | 知道“直接复用采样值”和“重算近端 logprob”的区别 |

> [!note] 前置补给 · Harness、SWE 任务、Docker 和 pass@k
> - **Harness（外壳）**：围着模型的那套程序，负责维护对话、把模型想调用的工具真正执行掉、再把结果送回模型。Codex、Claude Code 都是 harness。模型决定“下一步读哪个文件、改哪行代码”，harness 替它动手；
> - **SWE 类任务**：SWE 是软件工程（Software Engineering）的缩写。一道题 = 一条 issue（问题描述）+ 出问题时的代码仓库 + 一组测试。修好的标准是：原来失败的测试通过，原来通过的测试不被弄坏；
> - **Docker 容器**：一个隔离的小系统，里面装好了这个仓库需要的全部依赖。每次尝试开一个新容器，互不干扰，改坏了直接丢掉；
> - **git diff**：两个版本代码之间的差异，也就是“补丁”。模型交卷时交的就是它；
> - **pass@k 和 avg@k**：每道题试 k 次。pass@k 看“至少成功一次”的题占多少，avg@k 看所有尝试里成功的比例。前者衡量“能不能做出来”，后者衡量“稳不稳”。

## 一、和前面几章比，这次的环境有什么不同

| 章节 | 谁来执行工具 | 环境是什么 | 奖励 |
| --- | --- | --- | --- |
| 11 Search-R1 | 课程自己写的循环 | 搜索接口 | 答案 EM + 格式 |
| 13 ALFWorld | 课程自己写的循环 | 文字版家务游戏 | 成功 1 分，每个非法动作扣 0.1 |
| 17 ToolRL | 不执行 | 无 | 和标准调用逐层比对 |
| **18 SWE-Gym** | **现成的 Codex，一行不改** | **真实仓库 + Docker** | **补丁跑测试，全过 1 分** |

最关键的变化在第二列。Codex 不是为训练写的，它只会调用一个“兼容 OpenAI 的模型接口”。Rondo 的办法是**不碰 Codex，只在模型接口这一层截获**：自己起一个网关，冒充模型服务，Codex 每次向“模型”发请求，网关都把请求转给 PyTRIO 采样，并顺手记下训练需要的东西。

> [!important] 一句话记住 · 为什么要在真实 harness 里训练？
> 模型最终要在 Codex 这样的工具里干活。如果训练时用的是简化版环境，提示词格式、工具定义、上下文压缩方式都和实际使用时不一样，学到的东西不一定能迁移。直接在真实 harness 里训练，训练和使用的条件就是一致的。代价是你没法改 harness 的内部逻辑，只能从模型接口这一层想办法。

## 二、一道题长什么样

训练题来自 **SWE-Gym**，用的是 SkyRL 整理的 293 道 Python 仓库修复题。MONAI 的镜像比较大，这次跳过了它的 53 道，剩下 10 个仓库的 240 道全部用上。每道题有一份 issue 原文和一个 Docker 镜像，容器里的 `/testbed` 已经检出到出题时的代码版本。

![[RL18-moto.svg]]
*图：课程里讲解用的真实例子 getmoto__moto-7023。*

**测试集。** 从数据包的 validation 部分挑题，这些题来自训练集里没有出现过的仓库。原有 23 道，先用标准补丁走一遍评分，筛掉 8 道“标准补丁都拿不到 1 分”的（镜像环境有问题），留下 15 道，来自 astroid、marshmallow、pydicom、sqlfluff 四个项目。

> [!info] 在真实项目里 · 先用标准答案检查评分流程
> “用标准补丁先跑一遍评分”是个值得记住的习惯：如果连标准答案都拿不到满分，问题出在环境或评分上，不在模型。第 11 章看 `search/error_rate` 也是同一个道理：先确认环境靠得住，再看模型。

## 三、4 道题怎么变成 64 次尝试

Rondo 把 240 道题打乱一次，每个训练步按顺序取接下来的 4 道，60 步刚好走完。每道题开 **16 个独立的 Codex session**，一步就是 4 × 16 = 64 次尝试，最多 32 个同时运行。同一道题的 16 次尝试各有自己的容器和工作目录：就算第一个已经修好了，第二个打开文件时看到的仍是原来的代码。

**网关怎么分清 64 个尝试？** Rondo 启动一个共享网关 `pytrio_shim`，把每个容器里的 Codex 都指向它。巧妙的地方在 API Key：容器里给 Codex 配的 `RONDO_API_KEY` 就是它自己的 **session ID**。于是从读第一个文件到交卷，每一轮模型请求都带着同一个 ID，网关据此把这一轮的输入 token、回复 token 和回复的 logprob 记到对应的 session 名下。工具仍在各自的容器里执行，结果在下一轮请求里带回来。

以 moto 这道题为例，第一轮模型看到 issue、工具定义和 Codex 带来的上下文，输入共 **8,185 个 token**，生成了 **102 个回复 token**，要求执行 `cat moto/lakeformation/models.py`。第二轮它又去读 `exceptions.py`，正好找到仓库里已经定义好的异常。

> [!note] 小注 · 同一个字段名，两种内容
> `response_tokens` 在网关内存里是一串长度为 102 的 **token ID**，旁边的 `logprobs` 也有 102 项，训练要用的就是它们；写到磁盘的 `*.trace.jsonl` 里，`response_tokens` 只是一个数字 `102`，同一行还有回复原文、工具名、参数和采样耗时，是给人回看用的。读日志时别看岔。

## 四、多轮请求怎么变成训练样本

![[RL18-align.svg]]
*图：课程第 06、07 节：token 对齐、拆链和 advantage 的分配。*

**按前缀拼接。** 第二轮请求里已经包含了第一轮的全部内容。如果第二轮 prompt 的开头和“第一轮 prompt + 第一轮回复”的 **token ID 逐个相同**，这一段只保留一份，后面接上工具返回的内容和第二轮的新回复。这样第一轮的那个动作只算一次。必须比 token ID 而不是文字：同一段文字重新分词，有可能切成另一组 token。

**错开一位对齐。** 拼好的序列整理成一个 `Datum`（交给 PyTRIO 的训练样本），`tokens[:-1]` 做输入、`tokens[1:]` 做目标。每一列的 logprob 和 advantage 都跟这一列要预测的**目标 token** 对齐：目标是工具返回的内容时，两者都填 0；目标是模型自己生成的回复时，填采样时的 logprob 和这次尝试的 advantage。这和第 11、12 章的 mask 是同一个思路。

**前缀对不上就拆链。** Codex 会把太长的对话压缩成摘要，下一轮的开头就变了。Rondo 发现相邻两轮的前缀对不上，就让压缩后的 prompt 开一条新链：之前采样的回复留在旧链里，摘要作为新链的输入，读完摘要后新生成的回复才有权重。子 agent 借同一个 session ID 插进来的请求也按同样的规则处理。这次 Codex 配置里关掉了多 agent（`multi_agent = false`）。

## 五、补丁拿了 1 分，怎么分给前面每一轮

评分时，Rondo 另开一个同镜像的**干净容器**，只接收模型留下的 diff，打上补丁后跑任务自带的测试。moto 这道题有 1 项 `FAIL_TO_PASS`（原来失败、修完要通过）和 8 项 `PASS_TO_PASS`（原来通过、修完还得通过）。每项都必须出现在输出里，状态为 `PASSED` 或 `XFAIL` 才得 1 分，有一项缺失或失败就是 0 分。

<p align="center"><big>A<sub>i</sub> = r<sub>i</sub> − mean(r<sub>1</sub>, …, r<sub>16</sub>)　← 只减同题 16 次的平均，不除以标准差</big><br><small>Rondo 的 advantage</small></p>

一次 session 里，模型生成的所有回复 token 共享这个 A，哪怕中间拆成了两条链。它是对**整份补丁**的反馈，没法据此判断“第 5 次读文件”单独值几分。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/18-swegym.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

训练记录里，240 道训练题中有 **157 道**在 16 次尝试里既有修对的、也有没修对的，它们提供了更新信号；剩下的题 16 次全对或全错，A 全是 0，整组跳过。还有两种特殊情况：session 撞到 **50 次模型调用上限**时，工作目录里已有的补丁照常评分；整个 harness 跑满 **40 分钟**超时，直接记 0 分。

> [!note] 小注 · 信用分配：同一个问题的另外两种答案
> “一份补丁的分数平摊给几十轮操作”是 Agentic RL 的老难题。第 [[RL10 AgentOPSD|10 章 AgentOPSD]] 让模型带着技能手册复盘轨迹，微调每一轮的学习强度；第 [[RL14 TEMPO|14 章 TEMPO]] 用会推理的 critic 估计每一小段的价值。Rondo 选了最简单的做法：整条轨迹共享一个 A，靠大量尝试把好动作“平均”出来。

## 六、训练时还要算什么

PyTRIO 的 `sample_async` 在采样时就把每个回复 token 的 logprob 一起返回了，Rondo 直接把它写进 `Datum` 当作旧策略的 logprob，为此**不需要额外的前向计算**。之后调用 `forward_backward_async`，让当前策略重新给这些目标 token 打分，用新旧 logprob 之差算概率比，结合 advantage 计算 `importance_sampling` loss 并反向传播；再用 `optim_step_async` 以 Adam 更新 LoRA。下一步开始时，更新后的权重交给采样器，Codex 又可以领新的 issue 了。

> [!abstract]- 想多懂一点 · 另一种做法：重算“近端”logprob
> 有些训练框架会多做一步：训练端固定住更新前的策略，把同样的前缀再算一遍，得到它给同一个 token 的 logprob（近端策略）。这样同时有采样值和近端值，代价是**多一次不求梯度的前向计算**。按课程的说法，verl 的 Bypass 模式和 AReaL 的同步 PPO 可以直接复用采样值；verl 的 Decoupled 模式和开启近端重算的 AReaL 解耦 PPO 用的是后一种做法。

## 七、结果：更稳了，但没有解出更多的题

![[RL18-results.svg]]
*图：测试集结果。Base 的成绩沿用之前在同一组题上的评测；hy4-flash 通过 OpenRouter 运行，只作参照。*

| 模型 | avg@16（通过的尝试） | pass@16（至少解出一次的题） |
| --- | --- | --- |
| Qwen3.5-4B Base | 13.8%（33/240） | 40.0%（6/15） |
| 训练 30 步 | 25.0%（60/240） | 60.0%（9/15） |
| 训练 60 步 | **31.7%（76/240）** | **60.0%（9/15）** |
| hy4-flash（参照，通过 OpenRouter） | 89.2%（214/240） | 100%（15/15） |

两个阶段的提升不一样：**前 30 步**，能解出的题从 6 道变成 9 道；**后 30 步**，能解出的还是那 9 道，但通过次数又多了 16 次。也就是说，后半程主要是把“偶尔能修对”变成“经常能修对”。

![[RL18-stories.svg]]
*图：课程正文提到的几道题；完整的 15 道逐题对比见课程原文的图。*

![[RL18-train.svg]]
*图：SwanLab 曲线的前后半程平均值（数字来自课程 readme）。*

> [!warning] 容易踩坑 · 读这组结果时要注意的地方
> - 测试集只有 15 道题，每道题的结果对总分影响很大；
> - Base 的成绩沿用的是之前在这组题上的评测，不是和 30 步、60 步同一批跑的；
> - hy4-flash 是通过 OpenRouter 运行的另一个模型，只作参照。它在 `pydicom-901` 上 16/16，Qwen 三次评测 48 次尝试一次也没修对；反过来在 `sqlfluff-2419` 上，训练后的 Qwen 16/16，hy4-flash 只有 5/16；
> - 个别题会往回走：`astroid-1333` 后 30 步从 3/16 掉到 1/16，只看 pass@16 看不出来。

课程作者还在 PyTRIO Playground 上让 Base 和第 60 步的权重回答“strawberry 里有几个 r”：两边都答对了 3 个，训练后的回答更短（页面显示 860 vs 688 个 token）。训完的权重可以通过 PyTRIO 的 OpenAI 兼容接口接回自己的 Codex 里用。

## 八、花费和动手前的准备

![[RL18-cost.svg]]
*图：PyTRIO 账单与租卡估算。*

> [!info] 在真实项目里 · 为什么 Prefill 这么多？
> Codex 每一轮都会把前面的全部对话重新发给模型。一次尝试几十轮，前面的内容就被反复处理几十次，所以 Prefill 占了 2,762.70M token 里的 96.6%。好在已经处理过的前缀可以复用缓存，命中率达到 89.14%。这也是多轮 Agent 训练和单轮数学题训练在成本结构上最大的区别。

课程建议跟着学 GRPO 的同学先把 `examples/swegym_grpo/config.yaml` 里的 `steps` 从 60 改成 **10**：每步还是 4 道新题、每题 16 次，跑完有 40 道题、640 次修复尝试可以看。

> [!warning] 容易踩坑 · 动手之前
> - **环境**：需要一台 x86_64 Linux（glibc）机器，装好 uv、Docker、Node.js 22 和 npm，当前用户能执行 `docker ps`。Codex 和补丁测试在这台机器上跑，采样和权重更新交给 PyTRIO。在 Windows 上能否通过 WSL2 跑通，课程没有说明，**未验证**；
> - **花费**：按 60 步 ¥1,822.69 粗略折算，10 步大约 ¥300。这只是线性估算，实际取决于题目长短和缓存命中率，**未验证**。按照我们的约定，真要跑之前先报预计消耗，你确认后再开始；
> - **配置**：采样温度 1.0、单次回复上限 8,192 token、学习率 4e-5 都写在 YAML 里；每 6 步存一次检查点，地址记在 `runs/<运行时间>/checkpoints.jsonl`；`step-*/` 目录里有每次尝试的补丁、测试输出和逐轮日志。

```bash
git clone https://github.com/KMnO4-zx/Rondo-RL.git
cd Rondo-RL
uv sync --frozen
PYTHONPATH=src uv run python -m rondo.harness          # 下载训练要用的 harness
python examples/swegym_grpo/prepare.py                 # 准备 240 道题，拉取本机缺少的镜像
PYTHONPATH=src uv run python -m rondo.rollout examples/swegym_grpo/config.yaml --sessions 4   # 试跑：4 道题 × 4 次，只修复和评分
PYTHONPATH=src uv run python -m rondo.train examples/swegym_grpo/config.yaml                  # 正式训练
```

![[RL18-knobs.svg]]
*图：SWE-Gym 的难点在 mask：harness 里的多轮请求怎么变成训练序列。*

### 考验一下

> [!question] 第 1 题
> Rondo 没有修改 Codex 的任何代码，它是怎么拿到训练数据的？
>
> > [!success]- 看答案与解析
> > 自己起一个网关冒充模型服务，把每个容器里的 Codex 都指向它。每个 Codex 的 API Key 就是它的 session ID，网关把每轮请求转给 PyTRIO 采样，按 session 记下输入 token、回复 token 和 logprob。

> [!question] 第 2 题
> 一步训练有多少次尝试？同一道题的 16 次尝试会互相影响吗？
>
> > [!success]- 看答案与解析
> > 4 道题 × 16 次 = 64 次。不会，每次尝试有自己的容器和工作目录，看到的都是原始代码。

> [!question] 第 3 题
> 拼接多轮请求时，为什么要比较 token ID，而不是比较文字？
>
> > [!success]- 看答案与解析
> > 同一段文字重新分词，可能切成另一组 token。只有 token ID 逐个相同，才能保证拼出来的序列和采样时模型看到的一致。

> [!question] 第 4 题
> 一道题 16 次尝试里修对了 4 次，修对和没修对的尝试 advantage 各是多少？
>
> > [!success]- 看答案与解析
> > 平均分 4/16 = 0.25。修对的 A = 1 − 0.25 = +0.75，没修对的 A = 0 − 0.25 = −0.25。

> [!question] 第 5 题
> 训练 60 步后 pass@16 和 30 步时一样，是不是说明后 30 步白练了？
>
> > [!success]- 看答案与解析
> > 不是。能解出的题还是那 9 道，但通过次数又多了 16 次，avg@16 从 25.0% 升到 31.7%。后半程主要提高的是稳定性。

> [!question] 第 6 题
> 为什么这次训练的 token 绝大多数花在 Prefill 上？
>
> > [!success]- 看答案与解析
> > Codex 每一轮都把前面的全部对话重新发给模型，前缀被反复处理。好在其中大部分能命中缓存（89.14%）。

> [!success] 学之前 → 现在你能
> - 说清 harness 是什么，以及 Rondo 如何“不改 Codex、只在模型接口截获”
> - 画出容器、网关、PyTRIO 和评分容器之间的数据流
> - 解释多轮请求按 token ID 拼接、目标 token 对齐，以及什么时候拆链
> - 用 0/1 测试分手算 advantage，指出哪些题没有训练信号
> - 区分 avg@16 和 pass@16，说出前后 30 步各提升了什么
> - 说出这次训练的花费，以及 Prefill 为什么占大头

> [!quote] 给你的话
> 到这里，Agentic RL 这门课的 19 章就全部读完了。从第 1 章那条 loss = −Σ mask × A × f(ratio) 出发，你一路看到了它的各种变体：GRPO 的组内比较、DAPO 和 GSPO 对稳定性的改进、蒸馏类方法换掉 A 的来源，再到搜索、代码、游戏、工具，最后是一个真实的编程 Agent 在真实仓库里修 bug。三个旋钮始终没变，变的是“哪些 token 参与”“好坏从哪来”“每步走多远”。
>
> 建议你接着打开 RL 的 **导读** 页，用一张图把 19 章串起来复习一遍；也可以去看看 **AI Infra** 那一门：今天这些训练背后的算力、驱动和推理框架，是另一半同样重要的拼图。慢慢来，你已经走了很长的路了。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
