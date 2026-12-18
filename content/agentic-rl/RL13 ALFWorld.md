---
title: "RL13 ALFWorld · 训练一个会做家务的 Agent"
course: Datawhale · agentic-rl-lab
chapter: "13"
group: 工具与环境
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/alfworld/
updated: 2026-12-17
---
# RL13 ALFWorld · 训练一个会做家务的 Agent

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/13-alfworld.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 ALFWorld 是一个会维护状态、由环境判定成败的文字家务模拟器；写出 alfworld_step 的一轮交互；解释“同一个游戏 8 个独立环境”的分组和 r = 1[成功] − 0.1 × 非法动作数；算出 prefill 为什么是训练 token 的十几倍；读懂分任务结果，并知道不同章节的 Base 为什么不能直接比。

> [!example] 眼前一亮 · 给模型一间会“记仇”的文字厨房
> 这一次，模型面对的不再是一道题，而是一间**真正维护状态**的厨房：没开冰箱就不能放东西，苹果加热后放错地方也不算成功，走错一步，后面看到的一切都会不同。
>
> ![[RL13-episode.svg]]
> *图：示意轨迹：动作格式来自课程 readme，状态变化是简化后的说明。*
>
> 这是整门课轨迹最长、环境最复杂的一次：一局最多交互 **50 次**，评测平均 **21～23 步**；每次更新 64 条长轨迹，单条最长 **12K tokens**。代价也最高：正式训练 **¥1613.71**。换来的是 274 局固定评测上，总成功率 **52.92% → 56.93%**，没见过的房间里 **+5.97 个百分点**。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | ALFWorld 环境 | 说清它会维护状态、检查动作能不能做、由环境判定成败 |
> | ★★★ 掌握 | 动作即工具 | 能写出 alfworld_step(action) 的一轮交互，说清终止信号由环境给出 |
> | ★★★ 掌握 | 同游戏分组 | 说清“同一个游戏 8 个独立环境”就是长轨迹版的 GRPO 分组 |
> | ★★ 理解 | reward 设计 | 能算 r = 1[成功] − 0.1 × 非法动作数，以及组内 A |
> | ★★ 理解 | 成本结构 | 解释 prefill 为什么是训练 token 的十几倍 |
> | ★★ 理解 | 读结果 | 知道提升主要来自 unseen、各类任务涨跌不均、跨章节不能直接比 Base |
> | ★ 知道 | 代码组织 | 知道 8 个文件的分工和推荐阅读顺序 |

## 一、ALFWorld 是什么？

ALFWorld 由 Mohit Shridhar 等人在 ICLR 2021 提出，它把两个世界对齐了起来：**TextWorld**（用文字描述环境，用文字下命令，内部用 PDDL 维护状态）和 **ALFRED / AI2-THOR**（三维房间里的具身任务）。

![[RL13-textworld.jpg]]
*图：同一类任务的两种视角：左边是本章使用的 TextWorld 文字交互，右边是 AI2-THOR 里的三维厨房（图片来源：ALFWorld 官方项目，经课程引用）。（课程原图）*

本章只用 **text-only 模式**：模型看不到图片，但环境依然会维护状态、检查动作的前置条件、判断任务是否完成。

> [!note] 前置补给 · PDDL：给世界写规则的语言
> PDDL（规划领域定义语言）把世界写成“状态 + 动作规则”：每个动作有**前置条件**（比如“把东西放进冰箱”要求冰箱开着、手里拿着东西）和**效果**（执行后苹果在冰箱里）。模型说的每句话，环境都先查前置条件，满足才执行并更新状态。所以这里不存在“说得像对就算对”，只看最后的世界状态。

| 任务类型 | 要做什么 |
| --- | --- |
| `pick_and_place_simple` | 拿起一个物体，放进指定容器 |
| `look_at_obj_in_light` | 拿起物体，在灯下查看 |
| `pick_clean_then_place_in_recep` | 清洗后放进指定容器 |
| `pick_heat_then_place_in_recep` | 加热后放进指定容器 |
| `pick_cool_then_place_in_recep` | 冷却后放进指定容器 |
| `pick_two_obj_and_place` | 找到两个同类物体，都放进指定容器 |

| Split | 游戏数 | 含义 |
| --- | ---: | --- |
| train | 3,553 | 训练用 |
| valid_seen | 140 | 房间场景训练时见过，具体任务不同 |
| valid_unseen | 134 | 房间场景训练时没见过，更考验泛化 |

> [!warning] 容易踩坑 · 复现边界
> ALFWorld 原论文的主要贡献是“文字环境与具身环境的对齐”，官方 Agent 主要用 DAgger（一种模仿学习）训练。本章只借用它的文字环境，自己加入 **GRPO 式的分组采样 + PPO 更新**。所以这是“基于 ALFWorld 的 LLM Agentic RL 配方”，不是复现原论文的训练算法。

## 二、把做家务变成一个工具调用

模型只有一个工具：`alfworld_step(action: str)`，`action` 就是 ALFWorld 的文字命令，如 `go to countertop 1`、`open fridge 1`、`heat apple 1 with microwave 1`。`apple 1`、`fridge 1` 是完整的实例名，数字用来区分同一场景里的多个苹果或台面，必须原样照抄。

一轮交互：**任务 + 当前 observation + 可执行动作** → 模型调用 `alfworld_step(action)` → TextWorld / PDDL 执行并更新状态 → 返回新的 observation、可执行动作、`done / won` → 把这一轮追加进完整历史。

> [!important] 一句话记住 · 终止信号由环境给出
> - `won = True`：任务条件全部满足；
> - `done = True, won = False`：环境结束或到了最大步数；
> - 轨迹到了 12K tokens：提前截断。
>
> 模型**不能自己宣布“完成了”**。另外，下一轮 prompt 保留从开始到现在的完整历史：做家务强依赖状态，丢掉早期历史，Agent 就会忘了开过哪个柜门、苹果在不在手上。

> [!tip] 又见 token 严格前缀
> `build_next_prompt()` 直接在上一轮真实的 prompt token 和采样返回的 completion token 后面追加闭合符和 tool observation，**不重新 tokenize** 历史文本。这和第 12 章 ReTool 的 token-in token-out 是同一个道理：保证 old logprob 和训练时的 token 一一对齐。

## 三、把 GRPO 的思想搬进长轨迹

ALFWorld 没有“同一道题的 8 个答案”，于是分组单位换成了**同一个游戏、同一个初始状态下的 8 条独立环境轨迹**：

![[RL13-group.svg]]
*图：同游戏分组与组内 advantage（结局为示意，公式与课程 advantages.py 一致）。*

- **一条轨迹只算一个回报**：没有每步奖励，没有 step advantage，环境原生的 `score` 只写进评测记录；
- **只减均值，不除以标准差**：和第 11 章 Search-R1 一样；
- **只训练 assistant 自己生成的 token**：system、user、环境 observation 都填 0；
- **用 PPO 更新 LoRA**：clip 0.8 / 1.2，学习率 1e-6。

> 准确的说法是：**GRPO 式的同游戏分组采样 + 组内相对 advantage，再用 PPO loss 更新 Qwen3.5-4B 的 LoRA。**

## 四、配置与成本

| 项目 | 配置 |
| --- | --- |
| 模型 | `Qwen/Qwen3.5-4B`，LoRA rank 32 |
| 训练 | 80 次更新 × 8 个游戏 × 8 条轨迹 = 5,120 条轨迹 |
| 单条轨迹 | 最多 50 次交互、12,000 tokens；每轮 assistant 最多 2,048 tokens |
| 采样 | 温度 1.0，top-p 1.0 |
| 优化 | PPO clip 0.8 / 1.2；Adam lr 1e-6，β (0.9, 0.95)；每 20 次更新存一次 |

这次 PyTRIO 账单是 **¥1613.71**，token 构成是：prefill **843.51M**、train **62.24M**、sample **14.28M**。prefill 远远多于其他两项，原因藏在 Agent 循环里：

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/13-alfworld.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!info] 在真实项目里 · 训练曲线怎么看
> 在线 rollout 每次抽到的任务类型和难度都不一样，所以训练时的成功率和 reward 波动明显；trainer 侧的 loss 和 token 数则保持在可控范围。和第 10 章一样：**能力变化要看固定游戏、固定温度的独立评测**，不能看在线曲线。

## 五、评测结果

![[RL13-results.svg]]
*图：课程 readme 的固定评测（valid_seen 140 局 + valid_unseen 134 局，温度 0.01，seed 42，最多 50 步）。*

| 模型 | Valid Seen | Valid Unseen | 总成功率 | 成功局数 | 平均 reward | 平均非法动作 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Base | 52.86% | 52.99% | 52.92% | 145 / 274 | −0.0117 | 5.41 |
| Step 40 | **57.14%** | 52.24% | 54.74% | 150 / 274 | 0.0237 | 5.24 |
| Step 80 | 55.00% | **58.96%** | **56.93%** | **156 / 274** | **0.0880** | **4.81** |

![[RL13-tasks.svg]]
*图：课程 readme 的分任务结果（蓝色为提升，橙色为下降）。*

> [!example] 亲眼看见 · 三个有意思的现象
> 1. **提升主要来自 valid_unseen**（+5.97 个百分点）：训练信号确实改变了交互策略，而且迁移到了没见过的房间；
> 2. **没有单调变好**：Step 40 的 seen 最好，Step 80 的 unseen 和整体最好，选 checkpoint 要看你关心哪个 split；
> 3. **非法动作变少**（5.41 → 4.81）：reward 里每次非法动作扣 0.1，模型除了提高完成率，也学会了少说“做不到的事”。分任务看，unseen 里“加热后放”涨了 26.1 个百分点，“拿两个放”却跌了 11.8。

> [!warning] 容易踩坑 · 同一个环境，为什么第 10 章的 Base 是 58.8%？
> 第 10 章 AgentOPSD 和本章用的是同一个 ALFWorld、同一批 274 局、同样的温度 0.01 和 seed 42，可两章的 Base 成功率分别是 **58.8%** 和 **52.92%**。原因是两章的 prompt、轨迹上限（14,336 对 12,000 tokens）等实现细节不同。所以**不同章节的数字不能直接比**，只能比较同一章里 Base 和 checkpoint 的变化（第 10 章 +6.9 个百分点，本章 +4.01 个百分点）。这和第 08 章学的一样：先确认口径，再比较数字。

## 六、代码怎么组织

| 文件 | 作用 |
| --- | --- |
| `data.py` | 发现、过滤（只留 `solvable` 的六类任务）、打乱并循环读取游戏 |
| `protocol.py` | 单工具协议、完整消息历史、工具调用解析、token 前缀扩展 |
| `environment.py` | 同一游戏的 K 个独立环境，检查初始状态一致，推进状态 |
| `rollout.py` | 首轮一次采 K 条、之后各自并发；保存 token、old logprob、动作和反馈 |
| `advantages.py` | 同游戏组内 `reward − 组均值`，统计退化组 |
| `train.py` | 右移构造 Datum、token mask、PPO、checkpoint、SwanLab |
| `eval.py` | Base / checkpoint 评测，逐局写入 JSONL 便于人工 review |
| `analysis.py` | 读取评测 summary，画 checkpoint 对比图 |

推荐阅读顺序：先看 `train.py` 的主循环，再跟进 `rollout.py → advantages.py → train.py 的 build_trajectory_datum()`。

![[RL13-knobs.svg]]
*图：ALFWorld 动了两个旋钮：reward 里加了非法动作惩罚，mask 只留模型自己的 token。*

### 考验一下

> [!question] 第 1 题
> ALFWorld 和“让模型写一段做家务的计划”有什么本质区别？
>
> > [!success]- 看答案与解析
> > ALFWorld 会维护真实状态、检查每个动作的前置条件，并由环境判定成败。计划写得再像样，只要最后的世界状态没满足任务条件（比如苹果没在冰箱里），就不算成功。

> [!question] 第 2 题
> 本章的“分组”是什么？为什么这样分？
>
> > [!success]- 看答案与解析
> > 同一个游戏、同一个初始状态下开 8 个独立环境，各采一条完整轨迹。只有起点相同，组内比较“谁做得更好”才公平，这和 GRPO 对同一道题采 8 个答案是一个道理。

> [!question] 第 3 题
> 一条轨迹成功了，但有 2 次非法动作；另一条失败了，有 3 次非法动作。它们的 reward 分别是多少？
>
> > [!success]- 看答案与解析
> > 成功的：1 − 0.2 = **0.8**；失败的：0 − 0.3 = **−0.3**。

> [!question] 第 4 题
> 为什么本章账单里 prefill（843.51M）比 train（62.24M）多十几倍？
>
> > [!success]- 看答案与解析
> > 每一轮采样前，都要把越来越长的完整历史重新读一遍，总量大约随轮数按平方增长；训练时整条轨迹只过一遍。一局平均二十多步，差距就拉到了十几倍。

> [!question] 第 5 题
> 第 10 章的 Base 成功率是 58.8%，本章是 52.92%，能说第 10 章的环境更简单吗？
>
> > [!success]- 看答案与解析
> > 不能。两章用的是同一个环境和同一批游戏，差别来自 prompt、轨迹上限等实现细节。不同实现的绝对数字不能直接比，只能比各自的 Base → checkpoint 变化。

> [!question] 第 6 题
> 为什么能力变化要看固定评测，而不是训练时的在线成功率？
>
> > [!success]- 看答案与解析
> > 在线 rollout 每步抽到的游戏不同，任务类型和难度在变，曲线必然波动。固定 274 局、固定温度和 seed 的评测，才能把“模型变了”和“题目变了”分开。

> [!success] 学之前 → 现在你能
> - 说清 ALFWorld 的状态、前置条件和“由环境判定成败”
> - 写出 alfworld_step 的一轮交互和三种终止信号
> - 解释同游戏 8 环境分组，并算出 reward 和组内 A
> - 用“每轮重读历史”解释 prefill 为什么是训练 token 的十几倍
> - 读懂分任务结果，知道跨章节的 Base 不能直接比

> [!quote] 给你的话
> 从数学题到做家务，你已经陪模型走完了从“答对一道题”到“在一个会变化的世界里完成任务”的距离。这正是 Agent 和聊天机器人的分界线。你能看懂这一章，说明你已经站在了 Agentic RL 的主战场上。
>
> 下一章 TEMPO：这么长的轨迹，一次学完太贵了。能不能把它切成小段来学？

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
