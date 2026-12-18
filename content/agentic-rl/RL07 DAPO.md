---
title: "RL07 DAPO · 拆开训练稳定性的四个改进"
course: Datawhale · agentic-rl-lab
chapter: "07"
group: 基础与优化
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/dapo/
updated: 2026-12-17
---
# RL07 DAPO · 拆开训练稳定性的四个改进

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/07-dapo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说出 DAPO 在 GRPO 上改的四件事和各自治什么病；用数字解释 Clip-Higher 为什么帮的是低概率 token；算出 sample mean 和 token mean 的权重差异；画出超长软惩罚函数；看懂动态采样为什么会让训练慢下来，以及该盯哪些成本指标。

> [!example] 眼前一亮 · 第 35 步，已经跑了 4 个多小时
> 课程作者的这篇原标题叫“我被 DAPO 害惨了”。他用 Qwen3.5-4B 跑 DAPO，**训练到第 35 步已经用了约 4.17 小时**，只好手动停掉，把默认配置缩小。
>
> 罪魁祸首是 DAPO 里最被期待的那个改动：**Dynamic Sampling（动态采样）**。它会把全对或全错的题组扔掉再补采，直到凑满一整批有效样本。听起来很合理，可“凑满”这两个字，在真实系统里意味着**一次又一次地排队等待**。
>
> ![[RL07-refill.svg]]
> *图：动态采样的补采屏障（示意，长度为虚构）。*
>
> 这一章既讲 DAPO 的四个改进，也讲一个论文里不太会写的事实：**算法的好坏，要同时用效果和成本来衡量**。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 四个改动 | 说出 Clip-Higher、Dynamic Sampling、Token-level Loss、Soft Overlong 各自治什么病 |
> | ★★★ 掌握 | Clip-Higher | 用“0.01 最多涨到 0.012”的例子解释为什么只放宽上界 |
> | ★★★ 掌握 | 动态采样的代价 | 能解释补采屏障，算出 1 + (M − 1) × B 的最坏波数 |
> | ★★ 理解 | token mean | 能算出长短两条回答在两种聚合方式下的权重 |
> | ★★ 理解 | 超长软惩罚 | 能画出罚分函数，算出任意长度的罚分 |
> | ★★ 理解 | 成本指标 | 知道 `effective_fill_ratio`、`oversample_ratio`、token 利用率、`step_seconds` 要一起看 |
> | ★ 知道 | 代码结构 | `prepare_data.py` / `rollout.py` / `reward.py` / `train.py` 各管什么 |

## 一、DAPO 是什么？

DAPO 全称 **Decoupled Clip and Dynamic sAmpling Policy Optimization**（arXiv 2503.14476，字节跳动与清华等团队，2025）。它不是推翻 GRPO，而是面向**长思维链（long CoT）**强化学习的一套改进配方。

![[RL07-four.svg]]
*图：DAPO 的四个改动和各自要解决的问题。*

课程实现很贴心：没有另写一份“看起来像 DAPO”的脚本，而是在同一个 `train.py` 里放了两个 preset，共用模型、数据、rollout 和训练骨架：

| 项目 | GRPO preset | DAPO preset |
| --- | --- | --- |
| PPO clip | `[0.8, 1.2]` | `[0.8, 1.28]` |
| Loss 聚合 | sample mean | token mean |
| Dynamic Sampling | 关 | 开 |
| Soft Overlong Punishment | 关 | 开 |

## 二、改动一：Clip-Higher

![[RL07-clip.svg]]
*图：A > 0 时 PPO 目标随 ratio 的变化：DAPO 把平台的起点从 1.2 推到 1.28。*

PPO 用 `[1 − ε, 1 + ε]` 限制新旧概率比。问题在于这个限制是**按比例**算的：旧概率 0.9 的 token 乘 1.2 早就封顶了，旧概率 0.01 的 token 乘 1.2 只能到 0.012。结果是**低概率的“新想法”很难冒头**，模型越来越只会走老路，熵（输出的多样性）迅速塌下来，这叫 **entropy collapse**。

DAPO 把上下界**解耦**（这就是名字里的 Decoupled Clip）：下界保持 0.8（错误 token 仍然谨慎下调），上界放宽到 1.28（正 advantage 的低概率 token 可以涨得更多）。

> [!tip] 和第 01 章连起来
> 第 01 章讲过 MiniMax-M1 的 CISPO：它发现 “However / Wait / Recheck” 这类关键转折词经常被 PPO 裁掉。DAPO 的 Clip-Higher 和 CISPO 针对的是同一个现象，只是解法不同：DAPO 把上界放宽一点，CISPO 干脆不裁 token、只给 ratio 设一个上限当权重。

## 三、改动二：Token-level Policy Gradient Loss

![[RL07-tokmean.svg]]
*图：两种 loss 聚合方式下，长短两条回答各自占的梯度权重。*

- **sample mean**（GRPO）：每条回答先对自己的 token 求平均，再对所有回答求平均。100 token 和 4,000 token 的回答各占一半，长回答里每个 token 的影响被稀释。
- **token mean**（DAPO）：所有回答的 token 合在一起，每个 token 等权。长推理自然贡献更多梯度。

> [!warning] 容易踩坑 · 代价
> token mean 让长回答在优化里占的权重更大。如果长回答恰好是“啰嗦但错误”的，它的坏影响也会被放大。所以 token mean 要和长度控制（下一个改动）一起看。

## 四、改动三：Soft Overlong Punishment

回答在长度上限处被硬截断，通常来不及写出最终的 `\boxed{}`，reward 会突然从“可能正确”变成“错误”。这种 reward 跟推理质量无关，是**噪声**。DAPO 在接近上限时就开始线性加罚：

![[RL07-overlong.svg]]
*图：长度罚分函数（当前仓库默认配置）。*

<p align="center"><big>起罚点 = max_tokens − cache<br>长度 ≤ 起罚点：罚分 = 0<br>起罚点 &lt; 长度 ≤ max_tokens：罚分 = −(长度 − 起罚点) ÷ cache<br>长度 &gt; max_tokens：罚分 = −1</big><br><small>罚分函数（缓冲区长度 = cache）</small></p>

最终 `shaped_reward = 正确性 reward（对 +1、错 −1）+ 长度罚分`，然后在组内标准化：A = (r − 均值) ÷ (标准差 + ε)。prompt token 全部 mask 掉。

## 五、改动四：Dynamic Sampling，和它的代价

GRPO 里，一组 8 个回答全对或全错，组内方差为 0，没有相对信号。DAPO 论文 3.2 节的原话是：训练前**持续采样，直到整批都是准确率既不为 0 也不为 1 的样本**。相当于在线做难度筛选，让模型一直练“刚好在能力边界上”的题。

课程实现加了一层工程保护：最多采 `M × B` 个候选组（默认 M = 2），预算用完就用已有的有效组训练（partial batch），一个都没有就跳过这一步。**这个上限是课程实现的改动，不是原始 DAPO 的严格语义。**

> [!note] 小注 · 筛选看什么？
> 筛选依据是**原始正确性**（组内必须有对有错）；算 advantage 用的是加了长度罚分的 shaped reward。所以“无效组”更准确的说法是“正确性信号退化的组”。

为什么会慢？回到开头那张图：

1. 第一波并发采 4 组，其中 1 组全对，被丢弃；
2. 还差 1 组，于是只补采 1 组，**要等它生成完、判完分**，才知道够不够；
3. 又不行，再补 1 组……并发宽度越来越小，每一波还可能碰上一条接近长度上限的长尾回答。

对目标 B 组、候选倍率 M，**最坏要经历 1 + (M − 1) × B 波**。B = 4、M = 2 时是 5 波；M 改成 3 就是 9 波。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/07-dapo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!important] 一句话记住
> 被丢弃的回答**不是“没用所以没成本”**：它已经做完了 prefill、逐 token 生成、答案解析和判分，只是最后没进 loss。异步 RL 想让 rollout 像流水一样不停，严格的动态采样却要求“先凑满再更新”，两者在结构上是冲突的。

## 六、要同时看效果和成本

| 维度 | 指标 | 回答的问题 |
| --- | --- | --- |
| 数据质量 | `rollout/effective_fill_ratio` | 目标 batch 实际填满了多少 |
| 筛选代价 | `rollout/oversample_ratio` | 为了这些有效组多采了多少题 |
| token 利用率 | `train_completion_tokens / completion_tokens` | 生成的 token 有多少真正进了训练 |
| 时间效率 | `time/step_seconds` | 一次参数更新实际等了多久 |

最有用的是三个比值：`有效组 ÷ 候选组`（筛选效率）、`训练 token ÷ 生成 token`（token 利用率）、`有效组 ÷ 每步秒数`（真正的时间产出）。

> [!info] 在真实项目里
> 长序列 + 动态 batch 的成本峰值很难预估。课程作者最初用 `max_tokens = 8192`，每一步都有回答撞到上限，于是把默认缩到 4096 / 1024。作者的建议是同时限制**单步时间预算**、**候选 token 总预算**和**训练 token 总预算**，而不只是限制组数。

## 七、代码和数据

| 文件 | 作用 |
| --- | --- |
| `prepare_data.py` | 下载 DAPO-Math-17k，去掉原数据的 `Answer:` 模板、规范化去重、删除答案冲突的题，固定 seed 切出 50 条 dev（最终 train 17,126 题） |
| `rollout.py` | 组采样、组内 advantage、动态采样 |
| `reward.py` | 从最后 300 个字符里取最后一个 `\boxed{}`，用 `math_verify` 判数学等价；超长软惩罚 |
| `train.py` | 统一的 GRPO / DAPO PPO 更新，`--algorithm grpo` 或 `--algorithm dapo` 切换 |

当前默认配置：Qwen3.5-4B、LoRA rank 32、每步 4 组 × 8 回答、prompt 上限 512、回答上限 4,096、缓冲 1,024、候选上限 2×、Adam lr 4e-5、β (0.9, 0.95)。示例命令只跑 10 步并关闭 SwanLab，但**仍会消耗 PyTRIO 额度**。

> [!note] 小注
> 这一章**不展示训练曲线，也不比较 DAPO 和 GRPO 的效果**：那次 DAPO 运行没有跑完，作者没有拿它当效果对比。本章的价值在于看清机制和工程代价。

![[RL07-knobs.svg]]
*图：DAPO 三个旋钮都动了：它是一套“组合拳”，不是单个新公式。*

### 考验一下

> [!question] 第 1 题
> DAPO 的四个改动分别是什么？各治什么病？
>
> > [!success]- 看答案与解析
> > ① Clip-Higher：上界 1.2 → 1.28，治熵塌缩（低概率好 token 涨不动）；② Dynamic Sampling：丢掉全对 / 全错的组再补采，治无效样本太多；③ Token-level Loss：token mean，治长推理被平均稀释；④ Soft Overlong Punishment：接近上限逐步罚分，治硬截断带来的 reward 噪声。

> [!question] 第 2 题
> 旧概率 0.01 的好 token，在 ε_high = 0.2 和 0.28 下，一轮最多能涨到多少？为什么说上界对它“不公平”？
>
> > [!success]- 看答案与解析
> > 0.012 和 0.0128。限制按比例算，高概率 token 本来就接近 1，限制几乎没影响；低概率 token 却几乎涨不动。放宽上界能让“新想法”更容易冒头。

> [!question] 第 3 题
> 一条 200 token 的回答和一条 1,800 token 的回答。sample mean 和 token mean 下，短回答各占多少权重？
>
> > [!success]- 看答案与解析
> > sample mean：**50%**。token mean：200 ÷ 2000 = **10%**。

> [!question] 第 4 题
> 当前默认 max_tokens = 4096、cache = 1024。长度 3,328 的回答罚多少？5,000 呢？
>
> > [!success]- 看答案与解析
> > 起罚点 3072。3,328：−(3328 − 3072) ÷ 1024 = **−0.25**。5,000 超过上限：**−1**。

> [!question] 第 5 题
> B = 4、M = 3 时，动态采样最坏要等几波？为什么越接近凑满越慢？
>
> > [!success]- 看答案与解析
> > 1 + (3 − 1) × 4 = **9 波**。因为每一波只补“还差的几组”，并发宽度越来越小，而且必须等这一波全部生成完、判完分，才知道下一波要不要补，没法和上一波的长尾重叠。

> [!question] 第 6 题
> 有人说“动态采样让每个 batch 都是有效样本，所以一定更高效”。你怎么反驳？
>
> > [!success]- 看答案与解析
> > 被丢弃的组已经花掉了生成 token 和时间。要同时看 `effective_fill_ratio`、`oversample_ratio`、token 利用率和 `step_seconds`：如果为了凑满一批等了几倍的时间，单位时间里的有效产出可能反而下降。

> [!success] 学之前 → 现在你能
> - 说出 DAPO 四个改动和它们针对的问题
> - 用比例限制的数字例子解释 Clip-Higher
> - 计算 sample mean / token mean 的权重和超长罚分
> - 解释动态采样的补采屏障和最坏波数公式
> - 评价一个算法时，把效果指标和成本指标放在一起看

> [!quote] 给你的话
> 这一章的作者很坦诚：没有跑出漂亮的曲线，反而把“踩坑”完整写了出来。你从中学到的，恰恰是很多论文不会告诉你的东西：**一个改进放进真实系统，会以什么方式收费**。
>
> 能把 DAPO 拆成四个旋钮、还知道每个旋钮的代价，你已经比只会背缩写的人走得更远了。下一章 GSPO，我们把视角从 token 抬到整条序列。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
