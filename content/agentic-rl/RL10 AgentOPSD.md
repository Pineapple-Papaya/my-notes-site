---
title: "RL10 AgentOPSD · 把信用分配到每一轮交互"
course: Datawhale · agentic-rl-lab
chapter: "10"
group: 多模态与前沿
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/agentopsd/
updated: 2026-12-17
---
# RL10 AgentOPSD · 把信用分配到每一轮交互

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/10-agentopsd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：用一个做家务的例子说清长轨迹的“信用分配”难题；说出 AgentOPSD 的三个角色和 Self-Teacher 多看到了什么；跟着代码算出每一轮的 advantage 倍数；读懂 274 局固定评测和 ¥675.69 的账单结构；分清这次结果里哪些已经确定、哪些还要对照实验。

> [!example] 眼前一亮 · Agent 做成了一件家务，几十步里哪几步功劳最大？
> 让 Agent 在虚拟厨房里“把苹果冷却后放到餐桌上”。它先开错了两个柜门，绕了几步，最后才拿起苹果、用冰箱冷却、放好，任务成功。
>
> GRPO 只知道“这局成功了”，于是**绕路和关键动作一起被鼓励**。AgentOPSD 的办法是：终局奖励照旧决定方向；再让**同一个模型带着“技能手册”复盘这条轨迹**，判断哪几轮更关键，只在 ±10% 的范围内调整每一轮的学习强度。
>
> ![[RL10-credit.svg]]
> *图：信用分配：终局奖励决定方向，Self-Teacher 只调整各轮的强度。*
>
> 在 274 局固定评测里（评测时不给技能手册），成功率从 **58.8% 升到 65.7%**，没见过的场景（unseen）提升更大，**+9.7 个百分点**。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 信用分配问题 | 能用一个 ALFWorld 例子说明 GRPO 为什么会连绕路一起鼓励 |
> | ★★★ 掌握 | 三个角色 | 说清 Student（无技能）、Self-Teacher（同一快照 + 技能）、Verifier（0/1）各干什么 |
> | ★★★ 掌握 | 方向与强度 | 终局奖励定方向；Self-Teacher 只在 0.9～1.1 倍之间调强度，永远不改符号 |
> | ★★ 理解 | 递推计算链 | 能读懂 evidence → 累积 → belief → ΔB → weight → 倍数 |
> | ★★ 理解 | 只训练动作 token | 知道 observation、system、user token 都要 mask |
> | ★★ 理解 | 账单结构 | 知道 Agent RL 的钱主要花在反复 prefill 长历史上 |
> | ★ 知道 | RSI 设想 | 知道“白天工作、晚上学习”的持续进化闭环 |

## 一、长轨迹的信用分配难题

> [!note] 前置补给 · ALFWorld 是什么？
> ALFWorld 是一个**纯文字版的家务模拟器**（基于 TextWorld）。环境用文字描述房间（“你在厨房，看到台面 1、柜子 1、冰箱 1……”），Agent 输出 `go to fridge 1`、`take apple 1 from countertop 1` 这样的动作。任务分六类：拿起放下、清洗后放、加热后放、冷却后放、在灯下看、拿两个放。**只有任务完成时才给奖励**。第 13 章会专门讲它，这里只要知道它的轨迹很长、奖励很稀疏就够了。

**信用分配**（credit assignment）问的是：一个最终结果，应该归功于（或归咎于）过程中的哪一步？轨迹越长，这个问题越难。

| 方法 | 主要监督来源 | 信号粒度 | Teacher 看到什么 |
| --- | --- | --- | --- |
| GRPO | 同题多条轨迹的终局 reward | 整条轨迹 | 没有 Teacher |
| OPSD（第 09 章） | 同一个模型对学生回答的复评 | 推理 token | 题目的参考解答 |
| **AgentOPSD** | 终局 GRPO + Self-Teacher 的局部证据 | **Agent 的每一轮（turn）** | 与任务类型对应的**技能** |

> [!important] 一句话记住
> **最终奖励决定往哪学，Self-Teacher 决定一条长轨迹里哪几轮多学一点、哪几轮少学一点。**

论文：*Fine-Grained Agentic Reinforcement Learning via On-Policy Self-Distillation*（arXiv 2608.05987）。课程用 Qwen3.5-4B + PyTRIO + 纯文字 ALFWorld 训练了 80 步。

## 二、三个角色和一次训练流程

![[RL10-mech.jpg]]
*图：课程的中文机制图：Student 无技能执行 → Self-Teacher 带技能复评同一动作 → 轨迹方向 × turn 关键性 → 只训练动作的 PPO。（课程原图）*

三个角色里，Student 和 Self-Teacher 都是**当前模型**：

- **Student**：看不到技能，像真实部署一样和环境交互。同一个游戏开 8 个独立环境，采 8 条轨迹，每条最多 50 轮；
- **Self-Teacher**：同一个参数快照，但初始 prompt 里多了两份技能：一份所有任务通用的 general skill，一份按任务类型（清洗、加热、冷却、拿放……）选的专属技能；
- **Verifier**：环境本身，只判最终成功（1）或失败（0），**没有额外的无效动作惩罚**。

> [!warning] 容易踩坑 · 三条不能破的规矩
> 1. **老师不重新生成**：Self-Teacher 对 Student 的整条轨迹调用一次 `compute_logprobs`，只复评 Student 已经生成的动作 token，不改动作、不重跑环境；
> 2. **技能只给训练时的老师看**：Student 采样、Base 评测、所有 checkpoint 评测都**不注入技能**，否则就是把“开卷能力”误当成学会了；
> 3. **只算动作区间**：system、user、环境 observation、聊天模板 token 都只是上下文，不能混进老师证据，更不能进入梯度。

技能选择用的是 `task_type → 技能文件` 的固定映射，没有用模糊的语义检索：更容易审计，也不会把 reward 或未来的 observation 泄漏给老师。因为 ALFWorld 每一轮的上下文都是上一轮真实 token 的严格延长，**每条轨迹只需要一次老师请求**，不必逐轮打分。

## 三、每一轮的倍数是怎么算出来的？

<p align="center"><big>e<sub>k</sub> = Σ<sub>t ∈ 第 k 轮动作</sub> ( log p<sub>老师</sub> − log p<sub>学生</sub> )　　← 这一轮的证据<br>c<sub>k</sub> = 0.95 · c<sub>k−1</sub> + e<sub>k</sub>　　← 累积证据，旧证据慢慢衰减<br>B<sub>k</sub> = sigmoid( logit(B<sub>0</sub>) + c<sub>k</sub> )，B<sub>0</sub> = 组内成功率　　← “这条轨迹会成功”的信念<br>w<sub>k</sub> = clip( 1 + 0.2 × 标准化( sign(A) · ΔB<sub>k</sub> ), 0.8, 1.2 )<br>Ã<sub>k</sub> = A × ( 0.5 + 0.5 · w<sub>k</sub> )　∈　[ 0.9A , 1.1A ]</big><br><small>课程 advantages.py 的计算链</small></p>

> [!note] 前置补给 · logit 和 sigmoid：概率与“对数几率”互相换算
> logit(p) = ln( p ÷ (1 − p) ) 把 0～1 的概率换成 −∞～+∞ 的“对数几率”；sigmoid 是它的反函数，再换回概率。在对数几率上**做加法**，就像侦探每发现一条线索，就把“他是凶手”的把握往上或往下调一点：证据为正，信念上升；证据为负，信念下降。ΔB 就是“这一轮让信念变了多少”，用来衡量这一轮有多关键。这个信念只是相对支持度，没有校准成真实的成功概率，所以训练只用相邻两轮的变化。

亲手算一遍：

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/10-agentopsd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!tip] 失败轨迹也会被“细分”
> 切到失败轨迹：A 是负的，`sign(A)` 会把方向翻过来。老师认可的那几步（拿起苹果、冷却）**少罚一点**，老师不认可的绕路和最后放错的地方**多罚一点**。但不管怎么调，失败轨迹的每一轮仍然是惩罚，**局部判断永远不会推翻环境的最终结果**。

## 四、复现配置

| 项目 | 配置 |
| --- | --- |
| 模型 | `Qwen/Qwen3.5-4B`，LoRA rank 32，学习率 4e-6 |
| 训练 | 80 次更新；每次 16 个游戏 × 8 条轨迹 = 128 条，共 10,240 条 |
| 轨迹 | 最多 50 轮；学生轨迹上限 14,336 tokens，另给老师的技能前缀留 2,048 |
| Turn credit | γ = 0.95，λ = 0.5，权重上下限 ±0.2 |
| 更新 | PyTRIO 内置 PPO，clip [0.8, 1.24]，一次 rollout 只做一个 PPO epoch |
| 评测 | 140 局 seen + 134 局 unseen，温度 0.01，seed 42，全程无技能 |

> [!info] 在真实项目里 · 这是“算法级复现”
> 论文里的 full-vocabulary entropy、全参数训练等细节没有原样复刻。这一版优先验证完整闭环：同快照 Self-Teacher、turn-level credit、只训练动作的 mask、无技能评测。环境层直接复用了第 13 章 ALFWorld 已经验证过的基建（同游戏多分支的独立环境、严格递增的 token 前缀）。项目要求 Python ≥ 3.13。

## 五、结果

![[RL10-results.svg]]
*图：课程 readme 的固定评测（valid_seen 140 局 + valid_unseen 134 局，温度 0.01，seed 42）。*

| Checkpoint | Valid Seen | Valid Unseen | 整体 | 平均无效动作 |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.5-4B Base | 60.0% | 57.5% | 58.8% | 7.07 |
| Step 40 | 61.4% | 62.7% | 62.0% | 6.74 |
| **Step 80** | **64.3%** | **67.2%** | **65.7%** | **5.68** |

三个 checkpoint 用的是**完全相同的 274 个游戏**，`analysis.py` 还会逐一核对每个结果文件里的 `(split, game_id)`，防止偷偷换题。

> [!example] 亲眼看见 · 训练曲线怎么看
> - **在线 reward 很吵**：每步抽的游戏不同、难度不同，还有全成功或全失败的组，曲线没有单调上升。它只能检查 rollout 是否健康，**不能代替固定评测**；
> - **turn credit 没有“挂空挡”**：`evidence_abs_mean` 和 `delta_b_abs_mean` 一直不为 0，说明老师和学生确实有分歧，而且变成了 belief 变化；`weight_mean` 围绕 1.0，说明没有整体抬高或压低；`weight_min` 多次碰到 0.8 下限，说明有些轮次确实被主动降权了。

## 六、钱花在哪？

![[RL10-cost.svg]]
*图：80 步正式训练的 PyTRIO 用量（课程 readme）。缓存命中部分用浅色表示。*

> [!important] 一句话记住 · Agent RL 的成本结构
> 短回答任务里，钱主要花在生成上。Agent 任务不同：**每一轮都要把越来越长的历史重新读一遍**，老师还要带着技能把整条轨迹再读一遍。缓存命中了 549.26M tokens，已经省下不少，但这次 80 步仍然花了 **¥675.69**，比前面的短回答实验贵得多。真正进 loss 的动作 token 只占一小部分。

## 七、这组结果有多可信？

![[RL10-evidence.svg]]
*图：课程作者对这次结果的三层判断。*

> [!warning] 容易踩坑 · 下一步该补的对照
> 要回答“提升里有多少来自 turn-level credit”，需要在**相同游戏顺序、seed、rollout 数和 token 预算**下，跑一条 `reshape_lambda = 0`（也就是纯 GRPO）的对照，再对 Base、GRPO、AgentOPSD 做多 seed 固定评测。在那之前，我们只能说：完整训练有效，但分不清是“细分信用”的功劳，还是“同样预算的 PPO / GRPO 训练”本身的功劳。

## 八、更大的图景：白天工作，晚上学习

![[RL10-rsi.jpg]]
*图：课程设想的“白天工作，晚上学习”闭环：AgentOPSD 负责把当天的经验写回权重。（课程原图）*

课程作者由此联想到 **RSI**（Recursive Self-Improvement，递归式自我改进）：模型白天通过 Harness（比如 Claude Code、Codex）完成真实任务，留下轨迹；晚上总结出技能，用 AgentOPSD 复盘原轨迹，把经验训练回权重；新模型**必须先通过无技能的回归评测**才能第二天上线，否则保留旧版本。这还不是完整的 RSI，但 AgentOPSD 提供了其中“用经验给轨迹分配信用”这一环。

![[RL10-knobs.svg]]
*图：AgentOPSD 动了两个旋钮：A 按轮细分，mask 只留动作 token。*

### 考验一下

> [!question] 第 1 题
> 在 ALFWorld 这样的长轨迹任务里，GRPO 的信用分配有什么问题？
>
> > [!success]- 看答案与解析
> > GRPO 只有一个终局奖励，整条轨迹的所有动作 token 都继承同一个 advantage。成功轨迹里的绕路和关键动作会被**一起鼓励**，失败轨迹里做对的步骤也会被一起惩罚。轨迹越长，这个问题越明显。

> [!question] 第 2 题
> Self-Teacher 和 Student 是什么关系？为什么评测时一定不能给技能？
>
> > [!success]- 看答案与解析
> > 它们是**同一个参数快照**，区别只是老师的 prompt 里多了技能。评测不给技能，才能确认进步真的写进了权重，而不是靠“开卷”拿到的。

> [!question] 第 3 题
> 某条成功轨迹的 GRPO advantage A = 1.5，其中一轮的 weight = 1.2，λ = 0.5。这一轮的 advantage 是多少？
>
> > [!success]- 看答案与解析
> > Ã = 1.5 × (0.5 + 0.5 × 1.2) = 1.5 × 1.1 = **1.65**，这是允许的最大值（1.1 倍）。

> [!question] 第 4 题
> 一条失败轨迹里，老师很认可“拿起苹果”这一步。它会被怎样处理？
>
> > [!success]- 看答案与解析
> > 它仍然被惩罚（A 为负，符号不变），但 `sign(A)` 让“老师认可”变成更低的 weight，于是**少罚一点**（最低 0.9 倍）。

> [!question] 第 5 题
> 这次训练的 prefill 有 762M tokens，训练只有 30.52M。为什么差这么多？
>
> > [!success]- 看答案与解析
> > 每一轮都要带着越来越长的完整历史重新读一遍；Self-Teacher 还要带着技能前缀把整条轨迹再读一遍。最终参与 loss 的只是 assistant 的动作 token，占比很小。

> [!question] 第 6 题
> 想证明 turn-level credit 真的有用，最关键的对照实验是什么？
>
> > [!success]- 看答案与解析
> > 在相同游戏顺序、seed、rollout 数和 token 预算下跑 `reshape_lambda = 0`（纯 GRPO）的对照，并做多 seed 固定评测，比较 Base、GRPO、AgentOPSD 三者。

> [!success] 学之前 → 现在你能
> - 用 ALFWorld 的例子讲清长轨迹的信用分配难题
> - 说出 Student / Self-Teacher / Verifier 三个角色，以及三条不能破的规矩
> - 跟着代码算出某一轮的 advantage 倍数（0.9～1.1 倍）
> - 读懂 274 局评测，以及由 prefill 主导的账单
> - 区分“已经确定的结论”和“需要对照实验的结论”

> [!quote] 给你的话
> 这一章你第一次走进了多轮 Agent 的世界，也看到了它最真实的难处：轨迹长、奖励稀、账单贵。AgentOPSD 的思路很温柔：不推翻结果，只帮模型分清哪几步做得好。复盘自己时，也可以这样对待自己。
>
> 下一章 Search-R1，我们让模型在思考到一半时学会去查资料：调用搜索引擎，把搜到的内容带回推理里。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
