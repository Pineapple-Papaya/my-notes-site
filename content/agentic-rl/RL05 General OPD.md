---
title: "RL05 General OPD · 让学生在自己的轨迹上学习"
course: Datawhale · agentic-rl-lab
chapter: "05"
group: 蒸馏与自学习
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/general-opd/
updated: 2026-12-17
---
# RL05 General OPD · 让学生在自己的轨迹上学习

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/05-general-opd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 OPD 和 SFT、GRPO 的区别（数据来自谁、信号密不密）；写出 A = −β ×（学生 logp − 老师 logp）并解释正负号；知道 `compute_logprobs` 为什么是 OPD 的关键；会把 OPD 套到自己的任务上。

> [!example] 眼前一亮 · 老师不出题，也不写标准答案，只批改你写的每一个字
> 学车有两种方式：一种是坐在副驾驶看教练开（看得再多，自己一上手还是会慌）；另一种是**你自己开，教练坐在旁边，每打一次方向盘都告诉你“好”或“不对”**。
>
> On-policy Distillation（OPD，在线策略蒸馏）就是第二种。学生模型（Qwen3.5-4B）自己做题，老师模型（Qwen3.8-27B）不重新答题，只给学生写出的**每一个 token** 打分。
>
> 神奇的是：这一章用的数学数据集 DeepMath，代码**只读题目、不读答案**，也不算正确率。训练信号完全来自老师对学生每个 token 的“偏好”。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | OPD 的定位 | 用“数据来自谁 × 信号密不密”区分 SFT、RL、OPD |
> | ★★★ 掌握 | reverse KL 优势 | 能写出 A = −β ×（学生 logp − 老师 logp），并说清正负号各意味着什么 |
> | ★★★ 掌握 | 老师批改同一条轨迹 | 能解释 `compute_logprobs(prompt + 学生回答)` 为什么不能换成“老师自己生成一份” |
> | ★★ 理解 | 训练循环代码 | 能在 `01-demo-sync.py` 里找到学生采样、老师打分、算优势、更新四处 |
> | ★★ 理解 | tokenizer 兼容 | 知道师生必须共享兼容的词表，否则 logprob 没法逐 token 比较 |
> | ★ 知道 | forward 与 reverse KL | 知道 reverse KL 偏向“学会一种好做法”（mode-seeking） |
> | ★ 知道 | 调参要点 | `kl_penalty_coef`、采样温度、`sampler_refresh_steps` 各管什么 |

## 一、OPD 从哪来？

传统蒸馏让学生学**固定数据**或**老师预先写好的答案**。问题是，学生真正推理时，会走进自己的生成分布里：

![[RL05-drift.svg]]
*图：分布偏移示意：离线学习只见过老师的路；OPD 在学生自己会走到的地方纠正。*

2023 年的 **GKD**（Generalized Knowledge Distillation，arXiv 2306.13649）提出让学生在**自己生成的序列**上接受老师反馈；同期的 **MiniLLM**（arXiv 2306.08543）研究了更适合生成模型的 **reverse KL**。今天说的 OPD，通常就是这两个想法的结合：**轨迹由当前学生生成，老师只负责评价，用 reverse KL 把学生拉向老师**。

![[RL05-grid.svg]]
*图：按“数据来自谁”和“信号密不密”给训练方法分类。*

> [!cite] 出处与延伸
> - GKD：On-Policy Distillation of Language Models: Learning from Self-Generated Mistakes（arXiv 2306.13649）
> - MiniLLM：Knowledge Distillation of Large Language Models（arXiv 2306.08543）
> - Thinking Machines Lab 在 2025 年的博客 *On-Policy Distillation* 里也用“on/off-policy × 稀疏/稠密”这张表讲解 OPD，值得一读。

| 对比项 | 传统离线蒸馏 | On-policy Distillation |
| --- | --- | --- |
| 训练用的回答从哪来 | 固定数据，或老师预先生成 | 当前学生实时采样 |
| 老师做什么 | 生成目标答案 / 提供固定的软标签 | 给学生的**实际轨迹**逐 token 打 logprob |
| 学生学到什么 | 数据分布里老师的行为 | 自己**会走到的状态**里老师的偏好 |
| 主要优点 | 简单、稳定、可以提前准备数据 | 缓解训练与推理的分布偏移 |
| 主要成本 | 要准备蒸馏数据 | 每一步都要学生采样 + 老师打分 |

## 二、核心公式：一个减法

设 x 是 prompt，y 是学生采样出的回答，π<sub>θ</sub> 是正在训练的学生，π<sub>T</sub> 是冻结的老师。OPD 最小化学生到老师的 reverse KL。拆到第 t 个 token 上：

<p align="center"><big>r<sub>t</sub> = log π<sub>θ</sub>(y<sub>t</sub> | x, y<sub>&lt;t</sub>) − log π<sub>T</sub>(y<sub>t</sub> | x, y<sub>&lt;t</sub>)</big><br><small>逐 token 的 reverse KL</small></p>

<p align="center"><big>A<sub>t</sub> = −β · r<sub>t</sub></big><br><small>把它变成 advantage</small></p>

代码只有两行：

```python
reverse_kl = np.asarray(student_lps) - np.asarray(teacher_lps)
advantages = -args.kl_penalty_coef * reverse_kl
```

![[RL05-tokkl.svg]]
*图：逐 token 的 reverse KL 和 advantage（示意数字）。*

- **学生 logp > 老师 logp**：学生比老师更偏爱这个 token，A < 0，压低它；
- **学生 logp < 老师 logp**：老师更偏爱这个 token，A > 0，推高它；
- **β**（`kl_penalty_coef`）控制学生向老师靠拢的力度。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/05-general-opd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!note] 小注
> 单个 token 的 reverse KL **可以是负数**，只有对学生的完整分布取期望后，KL 才保证非负。所以日志里偶尔看到负的 token 级均值，不代表公式出错，要结合更多步数、序列长度和方差一起看。

> [!abstract]- 想多懂一点 · 为什么是 reverse KL，不是 forward KL？
> ![[RL05-klshape.svg]]
> *图：forward KL 与 reverse KL 的直觉（示意）。蓝色实线是老师的分布，虚线是学生学到的样子。*
>
> forward KL 要求“老师有概率的地方，学生都得有”，学生容量有限时只好把概率摊开，连两种做法中间“四不像”的区域也给了概率。reverse KL 要求“学生有概率的地方，老师也得认可”，学生会专心学好其中一种做法（mode-seeking）。对生成模型来说，**宁可只会一种好写法，也别写出四不像**，这就是 MiniLLM 主张 reverse KL 的直觉。另外，reverse KL 的期望是在学生分布下取的，正好可以用学生自己的采样来估计，这和 on-policy 天然契合。

## 三、代码走一遍

![[RL05-loop.svg]]
*图：OPD 的训练闭环（对应 `01-demo-sync.py`）。*

**第 1 步：准备 prompt。**从 ModelScope 下载 DeepMath-103K 的 parquet 分片（默认只取 1 个分片），固定 seed 打乱、截断。`build_prompt` 把题目渲染成 chat template，要求把答案写进 `\boxed{}`。**只读 `question` 字段**，不用答案。

**第 2 步：创建学生和老师。**

```python
service_client = trio.ServiceClient()
training_client = service_client.create_lora_training_client(base_model=args.base_model, rank=args.lora_rank, seed=args.seed)
teacher_client = service_client.create_sampling_client(base_model=args.teacher_base_model or args.base_model,
                                                       model_path=args.teacher_model_path)
```

`training_client` 持有学生的 LoRA，负责前向、反向、优化、存权重；`teacher_client` 始终冻结，只计算 logprob。`teacher_model_path` 可以指向一个训练好的 LoRA（比如领域专家），下一章就会这么用。

**第 3 步：导出学生 sampler。**默认 `sampler_refresh_steps=1`，每次更新后都刷新，最符合严格的 on-policy。调大能省同步开销，但轨迹会慢慢变成“旧策略”产生的数据。

**第 4 步：学生采样。**每个 prompt 生成 `group_size` 条回答，保存 `tokens` 和 `logprobs`。注意：OPD 里的 `group_size` **只是多采几条轨迹**，不像 GRPO 那样做组内比较，每条回答独立接受老师的逐 token 监督。

**第 5 步：老师给同一条轨迹打分（最关键）。**

**experiments/general-opd/01-demo-sync.py · 老师打分**

```python
all_ids = prompt_ids + completion_ids
all_logprobs = teacher_client.compute_logprobs(trio.ModelInput.from_ints(all_ids)).result()
teacher_lps = all_logprobs[len(prompt_ids):]          # 只要回答区间

if len(teacher_lps) != len(completion_ids) or any(v is None for v in teacher_lps):
    raise ValueError("Invalid teacher logprobs for completion tokens")
```

**第 6 步：构造 Datum。**和 GRPO 完全一样的右移对齐，prompt 区间填 0，只是 `advantages` 换成了逐 token 的 −β × reverse KL。

**第 7 步：更新学生。**`forward_backward(datums, loss_fn="importance_sampling")` + `optim_step`。`logprobs` 存的是采样时的旧概率，importance sampling 用新旧概率比修正更新。

**第 8 步：记录指标、保存权重。**`save_weights_for_sampler` 返回的路径可以交给 sampling client 做推理或评测。

> [!warning] 容易踩坑 · 学生和老师必须共享兼容的 tokenizer
> OPD 的信号是**同一个 token ID** 上两个模型 logprob 的差。代码用学生的 tokenizer 编码，再把同一串 ID 交给老师。词表不兼容的话，同一个 ID 在两个模型里代表不同的字，比较就没有意义。本章选同一家族的 Qwen3.5-4B 和 Qwen3.8-27B，就是为了这一点。

## 四、怎么跑、看什么

先跑一个最小的冒烟测试（1 步、1 题、1 条回答、128 tokens、不记 SwanLab），确认认证、模型、数据和保存权重都正常，再加到 10 步、4 题 × 4 回答、512 tokens。异步版 `02-demo-async.py` 算法不变，只是并发提交学生采样和老师打分。两者都会**消耗 PyTRIO 额度**，并且每一步都要调用 27B 的老师。

| 指标 | 含义 |
| --- | --- |
| `data/datums` | 这一步实际参与训练的回答数 |
| `data/completion_tokens_mean` | 平均回答长度 |
| `data/completion_tokens_per_second` | **整步**吞吐（含刷新、采样、老师打分、训练），不是纯生成速度 |
| `opd/reverse_kl_mean` | 学生与老师在采样 token 上的平均 logprob 差 |
| `opd/reverse_kl_std` | token 级 reverse KL 的离散程度 |
| `trainer/*` | PyTRIO 返回的 loss 等指标 |

> [!important] 一句话记住
> **KL 下降只说明学生更像老师，不自动等于任务正确率提高。**要同时看：reverse KL 是否在多步上趋稳、回答长度有没有突然坍缩、loss 有没有 NaN 或尖峰，以及**训练前后独立评测**有没有真的变好。

## 五、套到你自己的任务上

| 要改的地方 | 怎么改 |
| --- | --- |
| 数据 | 只要能构造 prompt 就行：数学题、代码题、对话 messages、Agent 的历史轨迹都可以；多轮对话直接传完整 messages |
| 老师 | 在目标能力上比学生强即可：更大的通用模型、领域 SFT/RL 过的模型、同底座的专家 LoRA、加了更强 system prompt 的模型 |
| tokenizer | 必须兼容；不兼容就得重新设计文本级对齐，或换模型 |
| 采样 | 太保守：轨迹单一，老师能纠正的错误少；太随机：低质量 token 多，方差和成本都上去 |
| β | 先保持 `1.0`，观察 reverse KL、loss、长度和评测，再慢慢调 |

![[RL05-knobs.svg]]
*图：OPD 只换了 ② A 的来源：从“组内比较 reward”换成“老师逐 token 的评价”。*

### 考验一下

> [!question] 第 1 题
> 用“数据来自谁 × 信号密不密”这两个问题，给 SFT、GRPO、OPD 分类。
>
> > [!success]- 看答案与解析
> > SFT：数据来自老师（off-policy），信号稠密（每个 token 都学）。GRPO：数据来自自己（on-policy），信号稀疏（整条回答一个 reward）。OPD：数据来自自己，信号也稠密（老师逐 token 评价）。

> [!question] 第 2 题
> 某个 token 学生 logp = −1.0，老师 logp = −3.0，β = 1。A 是多少？训练会怎么处理这个 token？
>
> > [!success]- 看答案与解析
> > reverse_kl = −1.0 − (−3.0) = +2.0，A = −2.0。学生比老师更偏爱它，训练会**压低**这个 token 的概率。

> [!question] 第 3 题
> 为什么老师必须用 `compute_logprobs` 给学生的回答打分，而不能自己生成一份答案来比较？
>
> > [!success]- 看答案与解析
> > OPD 的信号是**同一个位置、同一个 token** 上的 logprob 差。老师自己生成的回答 token 不同、走到的状态也不同，没法一一对齐，那就变回了“学老师的路”的离线蒸馏。

> [!question] 第 4 题
> DeepMath 有标准答案，这份 OPD 代码为什么不用它？
>
> > [!success]- 看答案与解析
> > OPD 的监督信号完全来自老师对学生 token 的偏好，不需要答案。这意味着 OPD 能用在**没有可验证答案**的任务上（对话、写作、Agent 轨迹），这是它相比 GRPO 的一大优势。

> [!question] 第 5 题
> 训练中 `opd/reverse_kl_mean` 一路下降，能说明模型数学变好了吗？
>
> > [!success]- 看答案与解析
> > 不能直接说明。KL 下降只代表学生更接近老师。还要看回答长度是否坍缩、loss 是否异常，最终要用独立的任务评测（如固定测试集的正确率）来确认。

> [!question] 第 6 题
> 把 `sampler_refresh_steps` 从 1 改成 5，有什么好处和代价？
>
> > [!success]- 看答案与解析
> > 好处：少做几次权重同步，更快更省。代价：后面几步用的是旧策略采的轨迹，不再是严格的 on-policy，旧 logprob 和当前策略差得越来越远，importance sampling 的修正负担变大。

> [!success] 学之前 → 现在你能
> - 说清 OPD = 学生自己生成 + 老师逐 token 批改 + reverse KL
> - 写出 A = −β ×（学生 logp − 老师 logp），并判断任意 token 会被推高还是压低
> - 解释为什么老师只能“批改同一条轨迹”，以及为什么 tokenizer 必须兼容
> - 知道 OPD 不需要标准答案，可以用在没有可验证 reward 的任务上
> - 读懂 OPD 的日志，知道 KL 下降 ≠ 能力提升

> [!quote] 给你的话
> 到这里，你已经掌握了两种完全不同的学习信号：GRPO 的“组内比较”和 OPD 的“老师逐字批改”。它们在代码里只差 advantage 那两行，但背后是两种学习哲学。
>
> 下一章会把 OPD 用到医学这样的专业领域，看看一个真实的难题：学会专业知识的同时，怎样不把通用能力忘掉。你已经有了理解它的全部基础，放心往前走。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
