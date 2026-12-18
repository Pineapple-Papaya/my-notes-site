---
title: "RL08 GSPO · 把优化单位提升到序列"
course: Datawhale · agentic-rl-lab
chapter: "08"
group: 基础与优化
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/gspo/
updated: 2026-12-17
---
# RL08 GSPO · 把优化单位提升到序列

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/08-gspo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：写出 GSPO 的序列级 ratio 并手算一个例子；说清它和 GRPO 唯一的区别在哪；解释为什么它的裁剪范围小到 3e-4；用 Average@k、Pass@k、Format 三个指标读评测表；判断一个“提升 6 个点”到底是不是噪声。

> [!example] 眼前一亮 · 同一个模型评测两次，分数差了 10 个点
> 课程原文的标题是“从零跑通 GSPO，AIME25 提高 6 个点”。具体是：训练第 20 步的 Pass@12 是 73.33%，比 Base 的 66.67% 高 6.66 个百分点。
>
> 可是表里还有一行：**同一个 Base 模型、同样的配置，另一次评测的 Pass@12 是 56.67%**。两次 Base 自己就差了 10 个点。
>
> ![[RL08-results.svg]]
> *图：课程 readme 的 AIME25 评测（30 题 × 每题 12 次采样）。橙色带是两次 Base 评测 Pass@12 之间的范围。*
>
> 作者自己的结论非常诚实：**GSPO 明显改变了模型的输出行为**（格式遵循率从 47.5% 升到 99.4%，回答长度缩短约 48%），**但目前的数据还不能证明数学准确率有稳定提升**。这一章既学 GSPO，也学会怎样读一张评测表。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 序列级 ratio | 能写出 s = exp(平均 log-ratio)，并手算一个小例子 |
> | ★★★ 掌握 | 与 GRPO 的区别 | 说清：rollout、reward、advantage 都一样，只改了 ratio 和裁剪的单位 |
> | ★★★ 掌握 | 读评测表 | 分清 Average@12、Pass@12、Format，知道哪个受噪声影响最大 |
> | ★★ 理解 | 裁剪范围 | 解释为什么 GSPO 的 ε 是 3e-4 / 4e-4，且不能和 GRPO 的 0.2 直接比 |
> | ★★ 理解 | 分母细节 | 知道退化组被过滤后，它们的 0 仍然留在分母里 |
> | ★ 知道 | 复现边界 | 知道论文用的是 Qwen3-30B-A3B 和 AIME 2024，本章是 4B LoRA 和 AIME25 |

## 一、GSPO 只改了一件事

GSPO（Group Sequence Policy Optimization，arXiv 2507.18071）由 Qwen 团队在 2025 年提出。它沿用 GRPO 的分组采样、整条回答的 reward 和组内相对 advantage，**只把重要性比率和裁剪从 token 级提升到序列级**：

> GRPO：一条回答有 T 个 ratio、做 T 次裁剪判断；GSPO：一条回答只有 1 个 ratio、做 1 次判断。

| 环节 | GRPO | GSPO |
| --- | --- | --- |
| 分组采样 | 同一题采 G 条回答 | 相同 |
| Reward | 每条完整回答一个分数 | 相同 |
| Advantage | 组内标准化，每条回答一个 Â | 相同 |
| 重要性比率 | **每个 token 一个** w<sub>i,t</sub> | **每条回答一个** s<sub>i</sub> |
| 裁剪 | 逐 token 判断保留 / 裁剪 | 整条回答判断一次 |

![[RL08-ratio.svg]]
*图：token 级 ratio 与序列级 ratio（示意数字）。*

<p align="center"><big>s<sub>i</sub> = exp( (1 / |y<sub>i</sub>|) · Σ<sub>t</sub> log [ π<sub>θ</sub>(y<sub>i,t</sub>) ÷ π<sub>old</sub>(y<sub>i,t</sub>) ] )</big><br><small>序列级重要性比率</small></p>

<p align="center"><big>J = (1 / G) · Σ<sub>i</sub> min( s<sub>i</sub> · Â<sub>i</sub> ,  clip(s<sub>i</sub>, 1 − ε<sub>low</sub>, 1 + ε<sub>high</sub>) · Â<sub>i</sub> )</big><br><small>GSPO 目标</small></p>

> [!note] 前置补给 · 几何平均：先取对数平均，再取指数
> s 其实是每个 token ratio 的**几何平均**：先把每个 ratio 取 log 再求平均，最后取指数。和算术平均相比，它对乘法关系更自然：如果一半 token 的 ratio 是 2、一半是 0.5，算术平均是 1.25，几何平均正好是 1，表示整体“没变”。除以长度 |y| 是**长度归一化**，让长短不同的回答得到可比的 ratio。

论文的理由是：reward 本来就是按整条回答给的，用序列级 ratio，**reward、重要性采样和优化目标就在同一个粒度上**；而且长序列里几千个逐 token ratio 带来的高方差噪声也被平均掉了。

## 二、为什么裁剪范围这么小？

论文给的范围是 ε<sub>low</sub> = 3e-4、ε<sub>high</sub> = 4e-4，比 GRPO 常用的 0.2 小了几百倍。原因是**约束的量不同**：

![[RL08-shrink.svg]]
*图：示意图：单个 token 的 ratio 分布很宽，长度归一化后的序列 ratio 集中在 1 附近。*

> [!tip] 打个比方
> 考察一个班的学习状态，GRPO 是逐个学生打分，每个人的分数波动都很大；GSPO 是看**全班平均**，几十个人一平均，波动就小得多。所以给“全班平均”定的及格线，自然要比给单个学生的窄得多。两种 ε 不能直接比大小。

## 三、课程怎么实现的

GSPO 不是 PyTRIO 的内置 loss，课程在 `loss.py` 里用 `forward_backward_custom` 自己写（第 02 章讲过这条路）：

![[RL08-loss.svg]]
*图：课程 `loss.py` 中 GSPO loss 的计算步骤。*

`build_datum()` 照常做右移对齐；本地的 `GSPOMeta` 保存采样时的 logprob、序列 advantage 和回答长度。远端返回当前策略在 target token 上可求导的 logprob 后，`make_gspo_loss_fn()` 依次算：逐 token 相减 → 平均 → 取指数得到一个序列 ratio → 裁剪一次 → 乘 advantage。

> [!important] 一句话记住
> 注意分母。全对 / 全错的组 advantage 为 0，代码不把它们发到远端（省计算），但它们**原本为 0 的目标仍留在分母里**，最后除以原始的 64 条回答。这样过滤只省钱，不会悄悄放大剩下样本的 loss。这种细节，正是“自己写一遍”才能看清的地方。

训练配置：Qwen3.5-4B、LoRA rank 32、DAPO-Math 清洗后 17,126 题、100 步、每步 8 组 × 8 条回答（64 条）、prompt / 回答上限 2,048 / 4,096、温度 1.0、Adam lr 4e-5、β (0.9, 0.95)、每 20 步存一次。reward 是 0/1（`math_verify` 判等价），**没有长度惩罚，也没有动态采样**。

> [!info] 在真实项目里 · 花费与耗时
> 100 步平均每步约 85 秒，共约 2 小时 22 分钟；PyTRIO 记录这次 session 花了 **¥155.80**。100 步里平均有 13.11% 的序列被裁剪，最后一步是 6.25%。

## 四、读懂评测表

评测：AIME25 的 30 道题，每题采样 12 次（共 360 条），温度 1.0，最多 8,192 tokens。

- **Average@12**：360 条回答里答对的比例（“平均水平”）；
- **Pass@12**：30 道题里，**至少有一次**答对的题目比例（“上限潜力”）；
- **Format**：成功提取到 `\boxed{}` 的比例。

| Checkpoint | Average@12 | Pass@12 | Format | 平均回答 token |
| --- | ---: | ---: | ---: | ---: |
| Base（第 1 次） | 41.11% | 56.67% | 46.67% | 6489.8 |
| Base（第 2 次） | 40.56% | 66.67% | 47.50% | 6442.5 |
| Step 20 | 41.11% | 73.33% | 62.22% | 5775.4 |
| Step 40 | 37.78% | 60.00% | 87.22% | 4785.8 |
| Step 60 | 35.00% | 63.33% | 92.50% | 4438.7 |
| Step 80 | 34.72% | 73.33% | 97.78% | 3886.9 |
| Step 100 | 33.89% | 66.67% | 99.44% | 3358.1 |

为什么 Pass@12 这么抖？因为它只有 **30 道题**，一道题从“12 次全错”变成“蒙对 1 次”，就是 3.3 个百分点。亲手试试：

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/08-gspo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!example] 亲眼看见 · 这张表最扎实的三个结论
> 1. Step 20 的 Average@12（41.11%）落在两次 Base 的波动范围内，答对数和 Base 第 1 次一样，都是 148/360；
> 2. 两次 Base 的 Pass@12 相差 10 个点，所以 +6.66 个点需要更多重复评测和随机种子才能确认；
> 3. **Format 从 47.5% 一路升到 99.4%，回答长度从 6442 降到 3358**，这两个变化单调而稳定，是 GSPO 训练确实带来的行为改变。Step 20 之后 Average@12 反而逐步下降。

> [!warning] 容易踩坑 · 复现边界
> - 论文用从 Qwen3-30B-A3B-Base 冷启动的 MoE 模型，每个 rollout batch 切 4 个 mini-batch 更新，报告 AIME 2024、LiveCodeBench、CodeForces；
> - 本章用 Qwen3.5-4B LoRA、每个 batch 更新一次、AIME25，**复现的是核心 loss 和训练链路**，没有验证论文里关于 MoE 稳定性的结论；
> - 缺一组同模型、同数据、同预算的 GRPO 对照，所以**不能拿这组结果证明 GSPO 优于 GRPO**。

![[RL08-knobs.svg]]
*图：GSPO 只改了 ③：把 ratio 和裁剪的单位从 token 换成整条序列。*

### 考验一下

> [!question] 第 1 题
> GSPO 和 GRPO 相比，哪些环节完全一样？唯一改了什么？
>
> > [!success]- 看答案与解析
> > 分组采样、reward、组内标准化的 advantage 都一样。唯一改的是 **ratio 和裁剪的单位**：从每个 token 一个 ratio、逐个裁剪，变成每条回答一个序列 ratio、整条裁剪一次。

> [!question] 第 2 题
> 一条回答只有两个 token，ratio 分别是 2 和 0.5。GSPO 的序列 ratio 是多少？算术平均又是多少？
>
> > [!success]- 看答案与解析
> > 序列 ratio = exp((ln 2 + ln 0.5) ÷ 2) = exp(0) = **1**。算术平均 = 1.25。几何平均更符合“一个翻倍、一个减半，整体没变”的直觉。

> [!question] 第 3 题
> 为什么 GSPO 的 ε 只有 3e-4，而 GRPO 常用 0.2？能说 GSPO 的裁剪“更严格”吗？
>
> > [!success]- 看答案与解析
> > 因为约束的量不同：GSPO 约束的是长度归一化后的序列 ratio，几千个 token 的 log-ratio 平均后正负抵消，s 天然紧贴 1。所以两个 ε 不能直接比大小，不能简单说谁更严格。

> [!question] 第 4 题
> Average@12 和 Pass@12 有什么区别？为什么 Pass@12 在 AIME25 上波动特别大？
>
> > [!success]- 看答案与解析
> > Average@12 是全部 360 条回答的正确率；Pass@12 是“至少答对一次”的题目比例。AIME25 只有 30 道题，每道题占 3.3 个百分点，几道难题恰好蒙对或没蒙对，Pass@12 就会大幅波动。

> [!question] 第 5 题
> 这次实验最可靠的结论是什么？“GSPO 让 AIME25 提高了 6 个点”的说法有什么问题？
>
> > [!success]- 看答案与解析
> > 最可靠的是**输出行为的改变**：格式率大幅提高、回答长度持续缩短。“提高 6 个点”指单次 Pass@12，落在 Base 两次评测的波动（10 个点）之内，Average@12 甚至在下降，需要更多重复评测和对照实验才能确认。

> [!question] 第 6 题
> 退化组被过滤、不发到远端计算，为什么还要留在分母里？
>
> > [!success]- 看答案与解析
> > 如果把它们从分母里去掉，剩下样本的平均 loss 会被放大（分母变小），等于悄悄改变了学习率。留在分母里，过滤就只是节省计算，不改变优化目标。

> [!success] 学之前 → 现在你能
> - 写出并手算 GSPO 的序列级 ratio（几何平均）
> - 说清 GSPO 与 GRPO 的唯一区别，以及 ε 为什么不能直接比
> - 读懂 Average@k、Pass@k、Format，知道小测试集上的评测噪声有多大
> - 区分“行为改变”（格式、长度）和“能力提升”（准确率）
> - 说出本章复现与论文实验的差别

> [!quote] 给你的话
> 这一章你练就的，是一双“不被大标题带跑”的眼睛。以后读到“提升 X 个点”，你会下意识地问：测了几次？题目有多少？对照组是什么？这比记住任何一个公式都更能保护你。
>
> 到这里，基础与优化这条线（Loss、GRPO、DAPO、GSPO）你已经全部走完了。接下来要么去看蒸馏线的 OPSD，要么去看 Agent 线的 Search-R1，两条路你都准备好了。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
