---
title: "RL11 Search-R1 · 学会在思考中搜索"
course: Datawhale · agentic-rl-lab
chapter: "11"
group: 工具与环境
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/search-r1/
updated: 2026-12-17
---
# RL11 Search-R1 · 学会在思考中搜索

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/11-search-r1.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：对比传统 RAG 和 Search-R1，说出模型要学会的四个决策；画出多轮搜索轨迹里哪些 token 进 loss；手算三档 reward 的组内 advantage；解释第一次搜索后轨迹为什么要单独采样；读懂“每个数据集只有 10 题”的评测，并知道先查环境、再解释策略。

> [!example] 眼前一亮 · 训练 200 步的模型搜得更少、更快，却答错了
> 同一道多跳题：Base 搜了 4 次，最后一轮还在搜，没写出答案；训练 50 步后，模型 3 次搜索就顺着证据链答对；训练到 200 步，它只搜 2 次就作答，却在中途**把人换错了**。
>
> ![[RL11-traj.svg]]
> *图：课程保存的一条真实评测轨迹（重绘为中文）。*
>
> 这就是 Agentic RL 的样子：模型不只是在“答题”，而是在学一连串**决策**：要不要搜、搜什么、看到结果后信谁、什么时候停。这一章是整门课第一次让模型在训练中真正**调用工具**。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 推理与搜索交替 | 能对比传统 RAG 和 Search-R1，说出模型要学会的四个决策 |
> | ★★★ 掌握 | 搜索结果不训练 | 能画出多轮轨迹的 token 分类，说清哪些 token 进 loss |
> | ★★★ 掌握 | 组内 advantage | 能手算三档 reward 下的 A = r − 组均值 |
> | ★★ 理解 | 轨迹分叉 | 知道第一次搜索后为什么要改成每条轨迹单独采样 |
> | ★★ 理解 | 环境是实验变量 | 知道先看 search/success_rate、error_rate，再解读 reward |
> | ★★ 理解 | 读评测 | 知道 EM、Macro EM 的含义，以及“一格 = 1 题” |
> | ★ 知道 | 成本与基建 | 知道原论文要约 160 GB 索引和约 180 GB 内存，本章换成在线搜索 |

## 一、从 RAG 到 Search-R1

![[RL11-rag.svg]]
*图：从“先检索再回答”到“边推理边搜索”。*

Search-R1 由 Bowen Jin 等人在 2025 年提出（arXiv 2503.09516）。传统 RAG 在回答前检索一次，对简单事实题很好用；但多跳问题要先找到中间实体，再拿它去搜下一跳。把这些步骤写在 prompt 里，模型只是“照着说明书临时操作”；Search-R1 用强化学习把**推理与搜索交替进行**学进参数里。

> [!important] 一句话记住 · 训练的是谁？
> 训练对象只有大模型的 **LoRA 权重**。搜索引擎和 embedding 模型都是**固定的环境**。模型学的是：什么时候调用工具、怎样写 query、怎样使用返回的证据、什么时候停止搜索并作答。

> [!note] 前置补给 · 什么是“多跳问题”？
> 一跳就是一次查找。“《小王子》的作者出生在哪个国家？”需要两跳：先查作者是谁（Saint-Exupéry），再查他的出生国（France）。中间那个实体叫**桥接实体**，抓错了，后面全错。开头 Step 200 的失败，就是桥接实体从 John Cabot 换成了 Verrazzano。

## 二、课程怎么复现的

原版 Search-R1 基于 veRL，默认要下载 Wikipedia 语料和 E5 索引，再单独启动本地检索服务。作者实际下载解压后**约 160 GB**，训练时检索服务还需要**约 180 GB 内存**。课程把它换成了在线搜索，因为算法只要求一个接口：

```text
search(query) → observations
```

| 搜索后端 | 返回内容 | 默认并发 / 超时 | 成本 |
| --- | --- | --- | --- |
| DeepSeek 官方 Search API（默认） | Top 3 网页短摘要、标题、来源、URL | 16 / 60 秒 | 每千次有效请求 5 元 |
| Wikipedia Action API | Top 3 英文词条正文片段、URL | 3 / 15 秒 | 免费，证据只限 Wikipedia |

| 项目 | 本章实现 |
| --- | --- |
| 模型 | `Qwen/Qwen3.5-4B`，LoRA rank 32 |
| 训练数据 | NQ 79,168 题 + HotpotQA 90,447 题 = 169,615 题 |
| 每步 | 8 道题 × 8 条轨迹 = 64 条 |
| 轨迹上限 | 最多搜索 4 次、6 个 assistant 轮次、8,192 tokens |
| Reward / Advantage / Loss | EM + Format / `reward − 组均值` / `importance_sampling` |

为什么作者觉得 PyTRIO 适合 Agentic RL？看计费方式：

![[RL11-bill.svg]]
*图：课程解释为什么按 token 计费更适合 Agentic RL（示意图）。*

> [!info] 在真实项目里 · 一杯喜茶的由来
> 课程早期实验的两笔 PyTRIO 会话：评测 ¥0.44、训练 ¥13.30，封面上“一杯喜茶”的说法就来自这组账单。之后换过搜索后端，旧 `deepseek-search` Evidence 接入的 20 步实验当日约消费 ¥14.06（含搜索模型的 token），不能当作官方 Search API 的成本记录。

## 三、一次训练 step，拆开看

**① 数据只有问题和答案。** 没有人工写的 query，也没有示范轨迹。这不是 SFT 模仿某条固定搜索路径，而是让最终 reward 引导模型自己探索。

**② 搜索被声明成工具。** 用 Qwen3.5 自己的 chat template 注入 `search` 工具，模型生成结构化的 `<tool_call>`，代码解析出 query、执行真实搜索，再以 `role="tool"` 把结果写回对话。query 超长或为空，会返回一条“看得见的工具错误”，让模型下一轮自己调整。

**③ 一组轨迹会分叉。** 这是多轮实现里最容易忽略的细节：

![[RL11-fork.svg]]
*图：分组采样在多轮工具调用下的写法（对应课程 rollout.py）。*

**④ 只看最终答案给 reward。** 模型最后必须留下且只留下一个 `Answer: <short answer>`：

| 最终结果 | Reward |
| --- | ---: |
| 格式合法且答案正确 | 1.0 |
| 格式合法但答案错误 | 0.0 |
| 格式不合法，或没有最终答案 | −0.1 |

> [!warning] 容易踩坑 · 为什么不奖励“搜索次数”或“query 写得好”？
> 中间奖励很容易被钻空子（reward hacking）：奖励搜索次数，模型会学会不停地搜；奖励关键词命中，模型会只优化 query 的表面形式。课程保持最简单的结果奖励：最后答对就行，中间怎么搜，让策略自己探索。

> [!note] 前置补给 · EM 和 Macro EM
> **EM（Exact Match，精确匹配）**：从 `Answer:` 里取出答案，转小写、去标点和英文冠词、合并空格，和任意一个参考答案完全一致记 1，否则记 0，没有部分分。**Macro EM**：先分别算 7 个数据集的 EM，再等权平均，防止题多的数据集主导总分。本章每个数据集正好 10 题，所以 Macro EM 也等于 70 题的总正确率。

**⑤ 同一道题内部比较。** A = r − 组内平均，不除以标准差：

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/11-search-r1.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

**⑥ 搜索结果留在上下文，但不参与 loss。** 这是 Search-R1 和单轮 GRPO 最值得讲清的地方：

![[RL11-mask.svg]]
*图：一条多轮搜索轨迹的 token 分类（对应课程 train.py 的 build_datum）。*

```python
full_tokens += delta_observation + turn.completion_tokens
old_logprobs_by_token += [0.0] * len(delta_observation) + turn.logprobs
advantages_by_token += [0.0] * len(delta_observation) + [trajectory.advantage] * len(turn.completion_tokens)
```

`input_tokens`、`target_tokens`、`logprobs`、`advantages` 必须经过同一次右移、严格等长；old logprob 必须是 rollout 当时 sampler 的值，不能在模型更新后重算。

**⑦ 整批更新一次。** 64 条轨迹构造成 Datum，一次 `forward_backward` + 一次 `optim_step`。A = 0 的轨迹也留在 batch 里，好让归一化的分母是完整的 rollout 数（和第 08 章 GSPO 的分母处理一个道理）；整批都没有信号时跳过更新。

## 四、结果

![[RL11-results.svg]]
*图：课程 readme：DeepSeek 官方 Search API，Base 与训练 30 步后的固定 70 题评测。*

| 实验 | Base Macro EM → 训练后 | Base Format → 训练后 |
| --- | --- | --- |
| DeepSeek 官方 Search API，30 步 | 40.00% → 42.86%（+2.86 pp） | 82.86% → 91.43%（+8.57 pp） |
| 旧 DeepSeek Evidence 后端，20 步（历史） | 44.29% → 50.00%（+5.71 pp） | 88.57% → 97.14%（+8.57 pp） |

> [!example] 亲眼看见 · 怎么读这两组结果
> - 两组实验的搜索环境不同，**只能各自在同一环境内比较**，不能混比；
> - Format 在两组里都提高了 8.57 个百分点，最稳定；EM 有小幅提升；
> - 官方 API 这组里，2Wiki 和 Bamboogle 反而各少答对 1 题，NQ、PopQA、TriviaQA 多答对。每个数据集只有 10 题，单个数据集的涨跌基本就是一两道题的事；
> - 平均搜索次数从 1.76 涨到 2.77：训练确实改变了搜索行为。只有一次训练、70 道题，稳定性还需要更多实验确认。

## 五、训练时最该看哪些指标

| 指标 | 它回答什么问题 |
| --- | --- |
| `reward/correct`、`reward/format` | 答对率变了吗？学会按格式结束了吗？ |
| `rollout/search_calls`、`rollout/turns` | 每条轨迹搜几次？变长还是变短？ |
| `rollout/degenerate_group_rate` | 多少道题整组 reward 相同、没有训练信号？ |
| `search/success_rate`、`search/error_rate` | 工具环境靠不靠得住？reward 有没有被外部错误污染？ |
| `search/latency` | 搜索是不是 rollout 的瓶颈？ |

> [!warning] 容易踩坑 · 先查环境，再解释策略
> 数学题的验证器是确定的，但搜索环境会超时、限流（429）、返回空结果，甚至随时间变化。如果 `reward/correct` 下跌、同时 `search/error_rate` 上升，**不能马上说模型退化了**。环境质量本身就是一个实验变量。

![[RL11-knobs.svg]]
*图：Search-R1 的关键在 mask：环境返回的内容留在上下文里，但不进 loss。*

### 考验一下

> [!question] 第 1 题
> 传统 RAG 和 Search-R1 最大的区别是什么？模型在 Search-R1 里要学会哪些决策？
>
> > [!success]- 看答案与解析
> > RAG 在回答前固定检索一次；Search-R1 把搜索变成推理过程中可以反复选择的动作。模型要学会：当前信息够不够、下一条 query 写什么、结果里哪个实体是下一跳、继续搜还是作答。

> [!question] 第 2 题
> 一组 8 条轨迹的 reward 是 [1, 1, 0, 0, 0, 0, −0.1, −0.1]，各类轨迹的 advantage 是多少？
>
> > [!success]- 看答案与解析
> > 组内平均 = (2 − 0.2) ÷ 8 = 0.225。答对：+0.775；答错：−0.225；格式错：−0.325。

> [!question] 第 3 题
> 搜索结果 token 为什么要留在上下文里，又为什么不能参与训练？
>
> > [!success]- 看答案与解析
> > 留着，是因为后面的决策要依赖它（模型得“看到”搜索结果）；不训练，是因为它是环境写的，不是模型的动作。拿它算梯度，等于逼模型去“背”搜索引擎返回的文字。

> [!question] 第 4 题
> 第一轮可以用 `num_samples = 8` 一次采 8 条，为什么后面不行了？
>
> > [!success]- 看答案与解析
> > 第一轮 8 条轨迹的 prompt 完全一样。之后每条轨迹写了不同的 query、拿到了不同的结果，prompt 各不相同，只能每条单独 `num_samples = 1`，再用 `asyncio.gather` 并发。

> [!question] 第 5 题
> 训练中 `reward/correct` 突然下降，你第一步应该检查什么？
>
> > [!success]- 看答案与解析
> > 先查环境指标：`search/success_rate`、`search/error_rate`、429 和超时率。如果是搜索出错让整组轨迹一起失败，问题出在环境，不在策略。

> [!question] 第 6 题
> 为什么不直接奖励“搜索次数多”？
>
> > [!success]- 看答案与解析
> > 会导致 reward hacking：模型学会不停地搜，而不是更好地答题。只用最终答案给奖励，搜索策略交给模型自己探索。

> [!success] 学之前 → 现在你能
> - 说清 Search-R1 和传统 RAG 的区别，以及模型要学的四个决策
> - 画出多轮搜索轨迹的 token 分类，知道搜索结果填 0 不训练
> - 手算三档 reward 的组内 advantage
> - 解释轨迹分叉后为什么要单独采样、再并发
> - 用“先查环境、再解释策略”的顺序读训练曲线

> [!quote] 给你的话
> 从这一章开始，你的模型第一次“走出”了自己的脑袋，去和真实世界打交道。你会发现，Agentic RL 的大部分难点并不在公式里，而在环境、对齐和账单里。能注意到这些，说明你已经在用工程师的眼光看算法了。
>
> 下一章 ReTool，工具从搜索引擎换成 Python 解释器：模型要学会在数学推理中途写代码、跑代码、再根据结果继续推理。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
