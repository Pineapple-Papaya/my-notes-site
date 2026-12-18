---
title: "RL06 Medical OPD · 专业能力与通用能力的平衡"
course: Datawhale · agentic-rl-lab
chapter: "06"
group: 蒸馏与自学习
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/medical-opd/
updated: 2026-12-17
---
# RL06 Medical OPD · 专业能力与通用能力的平衡

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/06-medical-opd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清“灾难性遗忘”在实验里长什么样；画出 SAR-OPD 和 IDT-OPD 两套方案；会用二维图和帕累托前沿挑 checkpoint；分清 sampler_weights 和 training_state；知道这类实验结论的边界在哪。

> [!example] 眼前一亮 · 学会了看病，却忘了怎么编程
> 作者先用医疗推理数据对 Qwen3.5-4B 做 SFT。医疗题准确率从 72.17% 涨到 79.00%，可通用能力测试（C-Eval 里的计算机、数学、物理、逻辑、语文、经济等非医疗科目）从 **81.67% 掉到 69.33%**，一口气少了 12 个百分点。
>
> 这就是**灾难性遗忘**（catastrophic forgetting）：学新东西，把旧本事挤掉了。
>
> 接下来，作者用 OPD 设计了两套方案，最好的一个 checkpoint **医疗 84.33%、通用 84.67%，两项都超过了原始模型**。
>
> ![[RL06-trade.svg]]
> *图：所有 checkpoint 的“医疗 × 通用”二维图。右上角绿色区域表示两项都超过 Base。*

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 遗忘与能力交换 | 能从二维图上读出 SFT 的“医疗换通用”，说出只看领域 benchmark 的风险 |
> | ★★★ 掌握 | SAR-OPD | 能画出三个阶段：SFT 出老师 → 医疗 OPD → Base 当锚点恢复通用 |
> | ★★★ 掌握 | IDT-OPD | 能说清“一个学生、两位老师、按步交替”，以及共享了哪些东西 |
> | ★★ 理解 | 挑 checkpoint | 理解帕累托前沿：没有“最好的”，只有“在某种偏好下最好的” |
> | ★★ 理解 | 两种保存路径 | `sampler_weights` 用来评测 / 当老师；`training_state` 用来接着训 |
> | ★★ 理解 | 防泄漏 | OPD 只用题目做 prompt，不读答案；测试题不进任何训练 |
> | ★ 知道 | 实验边界 | 单条轨迹、学习率不同、选择题 ≠ 临床能力 |

## 一、问题：能不能“只加不减”？

作者想回答的问题是：

> 能不能让一个**医疗老师**教学生医疗能力，同时让**原始 Base 模型**充当通用能力的“锚点”，最后得到一个医疗和通用都比 Base 更好的模型？

固定的评测口径（之后所有阶段都用它比较）：

| 能力 | 评测集 | 题数 | 每题最大输出 | 指标 |
| --- | --- | ---: | ---: | --- |
| 医疗 | MedQA-zh（4 选项） | 600 | 1,024 tokens | 准确率 |
| 通用 | C-Eval non-med（8 个非医疗科目） | 300 | 8,192 tokens | 准确率 |

> [!note] 小注
> 1,024 和 8,192 是**每道题最多能输出多少 token**，不是题数。比较 checkpoint 时，数据、system prompt、温度和输出预算都必须保持一致，否则准确率没法直接比。

数据有三类：`medical-o1-reasoning-SFT` 中文版（SFT 用全部字段；**OPD 只用 `question`**）、MedQA-zh（只评测）、C-Eval 8 个非医疗科目（按 80/20 切成 OPD 训练池和测试池，**训练时忽略 `answer_idx`**）。所以两套 OPD 都是 **prompt-only 蒸馏**：监督信号来自老师的分布，不来自数据集答案。

## 二、先做一个医疗老师

两套方案共用同一个 Medical Teacher：用 `02-medical-sft.py` 在医疗推理数据上做 3 个 epoch 的 SFT。数据被整理成 `<think>推理过程</think>` + 回答，**只有 assistant 部分有权重**：

```python
tokens  = prompt_tokens + assistant_tokens
weights = [0.0] * len(prompt_tokens) + [1.0] * len(assistant_tokens)   # 和第 04 章一样的 weights 思路
```

| Checkpoint | MedQA-zh | C-Eval non-med |
| --- | ---: | ---: |
| 4B Base | 72.17% | 81.67% |
| Medical SFT epoch 1 | 77.67% | 71.67% |
| Medical SFT epoch 2 | 79.17% | 69.33% |
| Medical SFT epoch 3（选作老师） | 79.00% | 69.33% |

它**不会被直接部署**，而是冻结起来，专门给学生提供医疗方面的逐 token 监督。

> [!warning] 容易踩坑 · 两种保存路径不能混用
> | 路径 | 用途 |
> | --- | --- |
> | `trio://…/sampler_weights/…` | 推理、评测、**当冻结的老师** |
> | `trio://…/training_states/…` | **恢复 TrainingClient 接着训**（含优化器状态） |
>
> 创建老师要传 `sampler_weights`；SAR-OPD 第三阶段恢复学生要传 `training_state`。传错了，脚本要么报错，要么训的不是你以为的那个模型。

## 三、方案一：SAR-OPD（分阶段锚点恢复）

![[RL06-sar.svg]]
*图：SAR-OPD 的三个阶段，以及每个阶段结束时的评测结果。*

**第二阶段**没有从 SFT 权重接着训，而是从 Qwen3.5-4B 新建一个 **fresh LoRA 学生**，让医疗老师逐 token 批改它在医疗题上的回答。配置：300 步、4 题 × 4 回答、最多 2,048 tokens、学习率 4e-5、loss 用 **PPO**、每步刷新 sampler。结果医疗 80.00%、通用 73.00%：比 SFT 的遗忘轻，但通用还没回到 Base。

**第三阶段**把第二阶段的 training state 恢复成新的 TrainingClient，换**原始 Qwen3.5-4B 当老师**，题目换成 C-Eval 非医疗题（不读答案）。学生照常自己作答，Base 老师逐 token 打分，把学生在通用问题上的分布拉回 Base 附近。这就是“锚点”（anchor）的含义。

```python
training_client = await service_client.create_training_client_from_state_async(path=args.student_state_path)
teacher_client  = await service_client.create_sampling_client_async(base_model="Qwen/Qwen3.5-4B")
```

![[RL06-curves.svg]]
*图：两套方案的评测曲线（数据来自课程 readme）。*

| 第三阶段 | MedQA-zh | C-Eval non-med |
| --- | ---: | ---: |
| step 0（= Medical OPD step 300） | 80.00% | 73.00% |
| step 50 | 84.17% | 76.67% |
| step 100 | 82.50% | 79.33% |
| step 150 | 83.00% | 80.33% |
| step 200 | 82.17% | 83.67% |
| step 250 | 83.33% | 82.67% |
| **step 300** | **84.33%** | **84.67%** |

> [!example] 亲眼看见 · 意外的发现
> 第三阶段**完全没用医疗题**，老师也是原始 Base，可医疗准确率不但没掉回去，反而从 80.00% 涨到 84.33%。在这次实验里，“恢复通用分布”和“保持医疗能力”不是零和的。
>
> 作者也很谨慎：这只是一条训练轨迹的结果，学习率、prompt、生成预算、checkpoint 的随机波动都可能影响数值，需要多随机种子和消融实验才能下结论。

## 四、方案二：IDT-OPD（交替双教师）

SAR-OPD 效果好，但流程长：训 SFT 老师 → 训医疗 OPD → 保存并恢复 state → 再做 Base-anchor OPD。能不能**一条训练循环搞定**？

![[RL06-idt.svg]]
*图：IDT-OPD 的交替调度。M = 医疗步（Medical Teacher 打分），C = 通用步（Base Teacher 打分）。*

```python
def build_task_schedule(args):
    return ("medical",) * args.medical_steps_per_cycle + ("ceval",) * args.ceval_steps_per_cycle

task = schedule[step % len(schedule)]        # 按全局步选任务
teacher_client = medical_teacher if task == "medical" else base_teacher
```

两种步**共用同一个 LoRA 学生、同一个 TrainingClient、同一份 Adam 状态**；但各自维护 `task_steps`，按自己的进度取 batch，不会因为交替而跳过一半数据。配置：600 个全局步（医疗 300 + 通用 300）、学习率 1e-5、PPO。

| Checkpoint | 实际进度 | MedQA-zh | C-Eval non-med |
| --- | --- | ---: | ---: |
| IDT step 100 | 医疗 50 + 通用 50 | **79.17%** | 81.67% |
| IDT step 200 | 医疗 100 + 通用 100 | 76.50% | **86.00%** |
| IDT step 300 | 医疗 150 + 通用 150 | 76.33% | 84.33% |
| IDT step 400 | 医疗 200 + 通用 200 | 75.17% | 81.33% |
| IDT step 500 | 医疗 250 + 通用 250 | 75.33% | 83.67% |
| IDT step 600 | 医疗 300 + 通用 300 | 75.00% | 82.00% |

> [!important] 一句话记住
> **最后一步不等于最好的一步。**IDT 训到 600 步并没有越来越好：第 100 步偏医疗，第 200 步偏通用，之后两项都在回落。多老师训练里，两位老师会互相拉扯，**定期保存 checkpoint、用独立评测挑选、及时早停**，比把训练跑到底更重要。

## 五、怎么挑 checkpoint？帕累托前沿

当有两个目标时，如果 A 在两项上都不比 B 差、且至少一项更好，就说 A **支配** B。没有被任何点支配的那些点，连起来就是**帕累托前沿**。在这次实验里，SAR-OPD 最终（84.33, 84.67）和 IDT 第 200 步（76.50, 86.00）都在前沿上：前者医疗高得多，后者通用略高。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/06-medical-opd.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

| 对比项 | SAR-OPD | IDT-OPD |
| --- | --- | --- |
| 训练结构 | 分阶段顺序训练 | 两位老师按步交替 |
| 学生初始化 | 第二阶段 fresh；第三阶段从 state 恢复 | fresh，一条循环到底 |
| 最佳医疗 | **84.33%** | 79.17% |
| 最佳通用 | 84.67% | **86.00%** |
| 优点 | 本次综合最好，恢复过程清楚 | 结构统一，容易扩展到更多老师和任务比例 |
| 难点 | 流程长，要正确保存和恢复 state | 对调度、学习率、早停、checkpoint 选择很敏感 |

> [!info] 在真实项目里
> 想给模型加一项专业能力，**一定要同时盯住通用能力**。只看领域 benchmark 很容易忽略“能力交换”。IDT 的结构也提示了一种更通用的做法：代码老师、数学老师、工具调用老师……每位老师代表一种能力，用调度比例决定学生多跟谁学。前提是所有老师的 tokenizer 和学生兼容。

## 六、这次实验的边界

- 每套方案只有**一条训练轨迹**，没有多随机种子的均值和方差，小幅差异不能都当成稳定提升；
- 两套方案的**学习率不同**（4e-5 / 5e-6 / 1e-5），差异不能全部归因于“顺序 vs 交替”；
- 还没系统消融 `group_size`、`kl_penalty_coef`、PPO vs importance sampling、sampler 刷新间隔、调度比例；
- MedQA-zh 和 C-Eval 都是**选择题**，不能代表真实临床问答的安全性，**不能把准确率解释成可以用于医疗诊断**；
- SAR-OPD、IDT-OPD 是作者为描述方案起的名字，不是已有论文里的标准算法名。

作者全部实验花了约 500 元；按他的估计，复现大概 200 元以内，只做 DeepMath OPD 约 50 元，跑几十步理解原理只要几块钱。**任何一步训练和评测都会消耗 PyTRIO 额度，开跑前先确认预算。**

![[RL06-knobs.svg]]
*图：本章的创新都在 ② A 的来源：同一个公式，换老师、换题目、换顺序。*

### 考验一下

> [!question] 第 1 题
> Medical SFT 后医疗 +6.83 个百分点、通用 −12.34 个百分点。如果你只看医疗 benchmark，会得出什么错误结论？
>
> > [!success]- 看答案与解析
> > 会以为“SFT 很成功”，而忽略了**能力交换**：模型的通用能力被大幅破坏。领域训练必须同时评测通用能力。

> [!question] 第 2 题
> SAR-OPD 第三阶段用的老师是谁？用的题目是什么？读不读答案？
>
> > [!success]- 看答案与解析
> > 老师是**原始 Qwen3.5-4B（Base）**；题目是 C-Eval 非医疗科目的题干和选项；**不读答案**（忽略 `answer_idx`）。目的是把学生在通用问题上的分布拉回 Base 附近。

> [!question] 第 3 题
> 第三阶段要恢复学生，应该传 `sampler_weights` 还是 `training_state`？为什么？
>
> > [!success]- 看答案与解析
> > 传 **`training_state`**。它包含 LoRA 权重和优化器状态，能恢复成可以继续训练的 TrainingClient；`sampler_weights` 只能用来推理、评测或当老师。

> [!question] 第 4 题
> IDT-OPD 的 step 200 实际上医疗和通用各训练了多少步？
>
> > [!success]- 看答案与解析
> > 各 **100 步**。1:1 调度下，全局 200 步 = 医疗 100 + 通用 100。

> [!question] 第 5 题
> 有人说“IDT 训到 600 步，应该用最后一个 checkpoint”。你怎么回应？
>
> > [!success]- 看答案与解析
> > 不对。评测显示第 100 步偏医疗、第 200 步通用最高，之后两项都回落。多老师训练会互相拉扯，应该**定期保存、用独立评测挑选、及时早停**，最后一步不等于最好的一步。

> [!question] 第 6 题
> SAR 最终（84.33, 84.67）和 IDT 第 200 步（76.50, 86.00），谁“更好”？
>
> > [!success]- 看答案与解析
> > 取决于偏好。两者都在**帕累托前沿**上，互不支配：前者医疗高很多，后者通用略高。只有当你几乎只看重通用能力（医疗权重约低于 0.15）时，IDT 第 200 步的加权分才更高。

> [!success] 学之前 → 现在你能
> - 在二维图上识别“能力交换”，说出只看领域 benchmark 的风险
> - 画出 SAR-OPD 三阶段和 IDT-OPD 交替调度，说清各自共享了什么、换了什么
> - 用帕累托前沿和加权分来挑 checkpoint，知道“最后一步 ≠ 最好”
> - 分清 `sampler_weights` 与 `training_state`
> - 说出这次实验结论的边界：单轨迹、学习率不同、选择题 ≠ 临床能力

> [!quote] 给你的话
> 这一章的难度上了一个台阶：两套方案、几十个 checkpoint、一堆数字。能读到这里，说明你已经开始用研究者的方式思考了：**不只问“涨没涨”，还问“用什么换来的”“换个偏好结论还成立吗”“这个结论能推广多远”**。
>
> 记住那张二维图。以后读任何“领域增强”的论文，你都可以在脑子里把它画出来。下一站 DAPO，我们回到 RL 的主线，看看怎样让训练更稳。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
