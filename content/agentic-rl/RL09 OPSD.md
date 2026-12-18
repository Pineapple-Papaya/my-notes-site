---
title: "RL09 OPSD · 从自己生成的轨迹中蒸馏"
course: Datawhale · agentic-rl-lab
chapter: "09"
group: 蒸馏与自学习
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/opsd/
updated: 2026-12-17
---
# RL09 OPSD · 从自己生成的轨迹中蒸馏

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/09-opsd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 OPSD 的“同一个模型、两份 prompt”；对比 SFT、GRPO、OPD、OPSD 四种方法；解释 full-vocabulary 和 sampled-token 两种蒸馏的区别；读懂这次实验的结果和花费，知道评测预算为什么常常比训练还大。

> [!example] 眼前一亮 · 不找更大的老师，让模型拿着参考答案给自己判卷
> OPD 需要一个更强的老师模型。OPSD（On-Policy Self-Distillation）问了一个大胆的问题：**老师能不能就是学生自己？**
>
> 做法很像人类的“复盘”：同一个 Qwen3.5-4B，先**闭卷**做题；再换一份带**参考解答**的 prompt，**开卷**给自己刚才写的每一个 token 打分。老师的“能力”不来自更多参数，而来自**更多上下文**。
>
> ![[RL09-prompts.svg]]
> *图：OPSD 的核心：同一个初始模型，Teacher 比 Student 多看一份参考解答。*
>
> 作者从读论文、写代码到跑完 100 步并评测 5 个模型状态，**一共不到两天**；正式训练只花了 41.81 元（“一顿疯狂星期四”）。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 两份 prompt | 能画出 Student prompt 和 Teacher prompt 的区别，说清 privileged information |
> | ★★★ 掌握 | 四种方法对比 | 能按“轨迹来自谁、信号是什么、老师是谁”对比 SFT、GRPO、OPD、OPSD |
> | ★★★ 掌握 | 老师只 forward | 能解释为什么 Teacher 用 `compute_logprobs` 而不是 `sample` |
> | ★★ 理解 | 两种蒸馏目标 | 知道论文主实验用 full-vocabulary JSD，本章用 sampled-token reverse KL |
> | ★★ 理解 | 固定老师 | 说出老师为什么要固定在第 0 步 |
> | ★★ 理解 | 结果与花费 | 能读结果表，知道评测花费（¥83.61）是训练（¥41.81）的两倍 |
> | ★ 知道 | 训练指标 | 知道 loss、reverse KL 下降 ≠ 数学能力提高 |

## 一、OPSD 想解决什么？

论文：*Self-Distilled Reasoner: On-Policy Self-Distillation for Large Language Models*（Siyan Zhao 等，arXiv 2601.18734）。它针对两个老问题：

- **SFT 的问题**：训练时只见过专家写好的标准轨迹；推理时模型可能第三步就走偏，之后的状态训练时从没见过（off-policy 分布不匹配，第 05 章的“走偏图”）。
- **GRPO 的问题**：在自己的轨迹上学，但一条上千 token 的推理最后只有一个 0/1 信号；一组全对或全错时，信号还会整体变成 0。

OPSD 把两者的优点合在一起：

| 方法 | 轨迹来自哪 | 监督信号 | 老师是谁 | 在自己的状态上学？ |
| --- | --- | --- | --- | --- |
| SFT | 固定专家轨迹 | 逐 token 交叉熵 | 不需要在线老师 | 否 |
| GRPO | 当前策略 rollout | 整条回答的 reward | reward 函数 / 验证器 | 是 |
| OPD | 当前学生 rollout | 老师逐 token logprob | 另一个（更大的）模型 | 是 |
| **OPSD** | 当前学生 rollout | **看过答案的老师**逐 token logprob | **同一个初始模型，不同 prompt** | 是 |

> [!important] 一句话记住
> OPSD 同时保住了三件事：**on-policy**（数据来自学生当前会写的内容）、**稠密反馈**（每个 token 都有信号）、**自蒸馏**（不用部署更大的老师）。

## 二、老师为什么会“更懂”？

关键在 prompt。学生只看题目和输出要求；老师多看一份数据集里的参考解答，并被要求“理解推理，但不要直接复制”。参考解答**不是**让老师写一份新答案，而是改变它对“下一个 token”的判断。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/09-opsd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!warning] 容易踩坑 · 老师只 forward，不生成
> 老师调用的是 `compute_logprobs_async()`，不是 `sample_async()`。它把 `老师 prompt + 学生回答` 整段读一遍（teacher forcing），截取回答区间的 logprob。**整条轨迹只由学生生成一次**，这样才是严格的 on-policy。学生回答的 token、学生的旧 logprob、老师的 logprob，三者必须严格等长，代码发现不一致会直接报错，不会悄悄截断。

## 三、目标函数：两种蒸馏方式

论文给了两种做法：

1. **full-vocabulary logit distillation**：每个位置拿到老师和学生对**整个词表**的分布，计算 JSD 或 KL。论文主实验用 JSD（β = 0.5），官方代码后来还加了逐点 KL 裁剪，防止少数“风格 token”主导训练。
2. **sampled-token distillation**：只看学生**实际采样**的那个 token 在两个分布下的 logprob 差，当作逐 token advantage。

本章用第 2 种，公式和 OPD 完全一样：

```python
reverse_kl = np.asarray(student_lps) - np.asarray(teacher_lps)
advantages = -args.kl_penalty_coef * reverse_kl        # = β × (老师 logp − 学生 logp)
```

> [!abstract]- 想多懂一点 · 为什么 sampled-token 更便宜？
> full-vocabulary 要在每个位置拿到整张词表（十几万个 token）的概率；sampled-token 只需要每个位置**一个数**，`compute_logprobs` 正好直接返回它。代价是信号更“窄”：只知道学生写的这个 token 老师认不认可，不知道老师心里最想写的是哪个。

## 四、复现配置和代码要点

| 项目 | 本章实现 |
| --- | --- |
| 模型 | `Qwen/Qwen3.5-4B` |
| 学生 | LoRA rank 64，训练 attention + MLP |
| 老师 | **固定在第 0 步**的 Qwen3.5-4B（不传 `model_path`） |
| 数据 | `siyanzhao/Openthoughts_math_30k_opsd`，29,434 对 problem + solution |
| 训练 | 100 步；每步 32 道题，每题 1 条回答，最多 1,024 tokens |
| 采样 | 温度 1.1、top-p 0.95、top-k 20；学生和老师都关闭 thinking |
| 优化 | β = 1.0，学习率 5e-6，`importance_sampling`，每步刷新 sampler |
| 保存 | 每 25 步保存 state + sampler weights |

几个要点：

- **老师必须固定**：如果老师也跟着学生一起更新，监督目标就在不停移动，训练更容易不稳；
- **`solution` 不是 SFT 标签**：它只用来改变老师的条件分布，学生学习的 token 仍来自学生自己的 rollout；
- **prompt 全部 mask**：右移对齐，prompt 位置填 0，只有学生生成的回答进入 loss；
- **异步并发**：单题内先“学生采样 → 老师打分”，题与题之间用 `asyncio.gather` 并发，`Semaphore(32)` 统一限流。同一批 rollout 都来自同一个学生 checkpoint，全部完成后才更新一次，所以不破坏 on-policy。

> [!info] 在真实项目里 · 本地不需要 GPU
> 这次训练的 SwanLab 元数据显示，本地是一台 Apple M4 的 MacBook Air；采样和训练都在 PyTRIO 远端。100 步的累计 step 时间约 7,540.6 秒（约 2 小时 6 分钟）。对比官方实现：TRL 的 GOLD Trainer + Accelerate + FlashAttention + vLLM 评测，论文实验跑在 8 × A100 上。

## 五、结果

![[RL09-results.svg]]
*图：课程 readme 的 AIME25 评测结果。*

| Checkpoint | Average@12 | Pass@12 | 答对条数 | 至少答对一次的题 |
| --- | ---: | ---: | ---: | ---: |
| Base | 51.67% | 80.00% | 186 / 360 | 24 / 30 |
| Step 25 | 51.11% | 73.33% | 184 / 360 | 22 / 30 |
| Step 50 | 50.28% | 86.67% | 181 / 360 | 26 / 30 |
| Step 75 | 48.61% | 76.67% | 175 / 360 | 23 / 30 |
| **Step 100** | **52.78%** | **86.67%** | **190 / 360** | **26 / 30** |

训练指标在稳步下降：`trainer/loss_mean` 0.0577 → 0.0425，`reverse_kl_mean` 0.0644 → 0.0471，`reverse_kl_std` 0.4378 → 0.3687。说明学生确实在靠近“看过答案的自己”。

> [!example] 亲眼看见 · 怎么读这组结果
> 提升是正的，但不大，中间也不单调（Step 75 的 Average 低于 Base）。结合上一章学的评测噪声：30 道题、单次训练、没有多随机种子，**还不足以宣称稳定复现了论文收益**。作者的结论也是如此：完整链路跑通了，最终 checkpoint 有小幅正向变化。
>
> 另外，`opd/advantage_mean` 是负数很正常：学生在自己的采样分布下，平均会比老师更偏爱自己采到的 token。

## 六、钱花在哪？

![[RL09-cost.svg]]
*图：课程 readme 记录的花费（PyTRIO 页面显示值）。*

> [!tip] 算预算的经验
> 评测每个模型状态要生成 30 × 12 条回答，每条最多 38,912 tokens，**上限是 1,401 万 token**。实际因为模型会提前结束，每次生成 340 万到 386 万 token。想要“Base + 4 个 checkpoint”的完整曲线，**评测花费（¥83.61）是训练（¥41.81）的两倍**。做实验预算时，一定要把评测算进去。

![[RL09-knobs.svg]]
*图：OPSD 和 OPD 用的是同一个公式，只是把“更大的老师”换成了“多看了答案的自己”。*

### 考验一下

> [!question] 第 1 题
> OPSD 里的“老师”和“学生”是什么关系？老师的优势从哪来？
>
> > [!success]- 看答案与解析
> > 它们来自**同一个初始模型**（Qwen3.5-4B）。学生挂着可训练 LoRA、只看题目；老师固定在第 0 步、额外看到参考解答。老师的优势来自**更多上下文**（privileged information），不是更多参数。

> [!question] 第 2 题
> 为什么老师要用 `compute_logprobs`，不能自己 `sample` 一份答案？
>
> > [!success]- 看答案与解析
> > OPSD 要比较的是**同一个位置、同一个 token** 在两种上下文下的 logprob。老师自己生成的答案 token 不同，无法逐 token 对齐；而且只有学生生成轨迹，训练才是严格的 on-policy。

> [!question] 第 3 题
> 学生采到的某个 token，学生概率 0.5，老师概率 0.05，β = 1。A 是多少？会怎样？
>
> > [!success]- 看答案与解析
> > A = ln 0.05 − ln 0.5 = ln 0.1 ≈ **−2.30**。老师几乎不认可，这个 token 会被**压低**。

> [!question] 第 4 题
> 为什么老师要固定在第 0 步，而不是跟学生一起更新？
>
> > [!success]- 看答案与解析
> > 老师是监督目标。如果它也在变，目标就在不停移动，学生追着一个移动的靶子学，训练更容易不稳定。

> [!question] 第 5 题
> “训练 loss 和 reverse KL 都在下降，所以模型数学变强了”，这个说法对吗？
>
> > [!success]- 看答案与解析
> > 不对。它们下降只说明学生越来越像“看过答案的自己”。数学能力要看独立 benchmark：这次 AIME25 的结果在中间 checkpoint 上还有波动，提升幅度也不大。

> [!question] 第 6 题
> OPSD 相比 GRPO，一个最大的好处是什么？可能的风险是什么？
>
> > [!success]- 看答案与解析
> > 好处：每个 token 都有信号，**即使整道题最后答错、或一组全对全错**，也能学到东西。风险：完全依赖老师能读懂参考解答；模型太弱、题目太难时，“看了答案”也不一定能变成可靠的监督。

> [!success] 学之前 → 现在你能
> - 说清 OPSD = 学生闭卷生成 + 看过答案的自己逐 token 打分 + reverse KL
> - 用四列表格对比 SFT、GRPO、OPD、OPSD
> - 区分 full-vocabulary 和 sampled-token 两种蒸馏
> - 知道老师为什么要固定、为什么只 forward
> - 读懂结果和花费，做实验预算时把评测算进去

> [!quote] 给你的话
> OPSD 是整门课里最“像人”的一个算法：先自己做，再对着答案复盘。你会发现，好的算法设计往往就是把人类的学习方式翻译成公式。
>
> 到这里，蒸馏这条线（General OPD → Medical OPD → OPSD）你也走完了。三个公式几乎一模一样，变的只是“老师是谁”。下一章 AgentOPSD，我们把这个想法带进多轮交互的 Agent 世界。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
