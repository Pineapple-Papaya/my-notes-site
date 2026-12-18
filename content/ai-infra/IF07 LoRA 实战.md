---
title: "IF07 LoRA 实战 · 三份真实训练记录：Qwen3-0.6B、Qwen3.5-4B、Gemma 4 E4B"
course: Datawhale · hello-rocm
chapter: "07"
group: 02 微调
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/tree/master/docs/zh/02-fine-tune
updated: 2026-12-17
---
# IF07 LoRA 实战 · 三份真实训练记录：Qwen3-0.6B、Qwen3.5-4B、Gemma 4 E4B

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/07-lora.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说出三个案例在数据、框架、LoRA 参数上的区别；用训练日志反推步数并核对配置；说清 Qwen3.5 混合注意力是什么、为什么需要专门的加速算子；分清手写 -100 掩码和 TRL 的 completion_only_loss；知道分类任务怎么评估；会读 loss 曲线；记住 ROCm 上微调的几个默认选择。

> [!example] 眼前一亮 · 训练日志里的每个数字，都能和配置对上
> Qwen3-0.6B 的训练结束时打印了一行：`global_step=699，epoch=2.99，train_runtime=879.97`。为什么是 699 步？为什么不是整 3 轮？关键是看每轮末尾剩下的小批次怎样计入总步数。下面用两种版本的算法对照这份日志，不能仅凭步数确定当时安装的版本。
>
> ![[IF07-steps.svg]]
> *图：用训练日志核对配置：数字能对上，说明你真的读懂了参数。*

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 三个案例的配置 | 说出各自的数据、框架、r 与 α、batch 和轮数 |
> | ★★★ 掌握 | 对账 | 用样本数、batch、梯度累积、轮数算出训练步数和时长 |
> | ★★ 理解 | 两种掩码写法 | 分清手写 -100 和 TRL 的 completion_only_loss，知道它们做的是同一件事 |
> | ★★ 理解 | 读 loss 曲线 | 看趋势、认出轮次台阶、发现过拟合 |
> | ★ 知道 | 架构与环境细节 | 知道 Qwen3.5 混合注意力、只加载文本部分、ROCm 上的默认选择 |

## 一、三个案例一览

![[IF07-cases.svg]]
*图：hello-rocm 微调篇的三个案例。*

> [!note] 小注 · 原文标题的小笔误
> Qwen3-0.6B 那篇的一级标题写的是“Qwen3-8B-LoRA”，但下载和训练的都是 `Qwen/Qwen3-0.6B`，以代码为准。

## 二、Qwen3-0.6B：先把流程跑通

配置和上一篇的通用教程几乎一样，只是把 batch 调小了：每卡 4 条、累积 4 步，等效 batch 16。

单卡训练，假设有 3,730 条样本，每批 4 条，保留最后不足一批的样本，每轮就有 933 个小批次。每累积 4 个小批次更新一次，最后会剩下 1 个。估算总步数时，[Transformers 4.48.3](https://github.com/huggingface/transformers/blob/v4.48.3/src/transformers/trainer.py#L2212-L2218) 按整数部分计 233 次，[4.57.1](https://github.com/huggingface/transformers/blob/v4.57.1/src/transformers/trainer.py#L5680-L5691) 会把余数再计一次，得 234 次。3 轮的计划步数分别是 699 和 702。原日志的 699 步照实保留。

> [!tip] 交互小实验
> <a href="ai-infra/web/07-lora.htm#w-stepcalc" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">直接打开实验</a>

训练用 `SwanLabCallback` 记录，结束后在 SwanLab 网页上就能看到 loss 曲线。然后用 `PeftModel` 挂上 LoRA，问“你是谁？”，看它会不会用甄嬛的口吻回答。

## 三、Qwen3.5-4B：新架构的两个细节

![[IF07-hybrid.svg]]
*图：Qwen3.5-4B 的层结构（依据 hello-rocm 的模型简介绘制）。*

1. **混合注意力**：Qwen3.5 把 Gated DeltaNet（一种线性注意力）和传统全注意力交错堆叠，每 4 层里前 3 层是线性注意力，第 4 层是全注意力，最长支持 256K 上下文。线性注意力有专门的加速算子 `flash-linear-attention`，没装也能跑，Transformers 会退回 PyTorch 实现，只是更慢。**算子决定速度**，这正是第 10、11 篇要讲的事；
2. **只加载文本部分**：Qwen3.5-4B 自带视觉编码器，但用 `AutoModelForCausalLM` 加载时只得到文本模型 `Qwen3_5ForCausalLM`，不加载视觉塔，显存更省；
3. **关闭思考**：它默认开启思考模式，角色扮演类微调一般用 `enable_thinking=False` 关掉显式思考。原文建议 `transformers>=4.57`。

示例只用了 100 条样本（`huanhuan-100.json`）快速跑通流程，打印出的可训练参数是 10,616,832 个，占全部 4,216,368,128 个的 0.2518%。

## 四、Gemma 4 E4B：换一个任务，换一套工具

![[IF07-twoways.svg]]
*图：手写 -100 掩码与 TRL 的 completion_only_loss。*

这一篇做的是**情绪分类**：用魔搭上的 `AI-ModelScope/emotion`（`dair-ai/emotion` 的镜像）让模型判断一句英文的情绪，标签有 sadness、joy、love、anger、fear、surprise 六类。

![[IF07-eval.svg]]
*图：Gemma 4 情绪分类的评估方式。*

> [!info] 在真实项目里 · ROCm 上微调的几个默认选择
> - **BF16 LoRA，不开 bitsandbytes 4 位量化**：原文说在 AMD / ROCm 上这样稳定性通常更好；硬件不支持 BF16 就改 FP16；
> - **优化器用 `adamw_torch`**：避开 ROCm 下 8 位优化器的兼容问题；
> - **单卡训练**：每卡 batch 1、梯度累积 16，等效 batch 16，LoRA 用 r=16、α=32；
> - **全程走魔搭**：不需要 `HF_TOKEN`；数据集整仓下载后直接读 Parquet，绕开 `MsDataset` 和 `datasets` 的版本不兼容；
> - **显存不够时**：先减小每卡 batch 或 `max_length`，必要时开启梯度检查点。BF16 和 FP16 都占 2 字节，单纯互换通常不会节省权重显存。按批加载时，减少样本总数主要缩短训练时间。
> - 下载 Gemma 前要先在魔搭网页上接受许可。

## 五、读懂训练曲线

![[IF07-curve.svg]]
*图：示意图，用合成数据说明读曲线的方法，不是 hello-rocm 的真实曲线。*

> [!warning] 容易踩坑 · 这张图是示意
> 原文的 loss 曲线是 SwanLab 截图，这里没有搬运，用合成数据演示读图方法。你自己训练时，打开 SwanLab 对照这三个要点看就行。

## 六、对照：在你的 RTX 4060 上

在 NVIDIA 上复现实验，先核对 PyTorch、驱动和依赖版本。Qwen3-0.6B 最适合 8 GB 显存先练手；Qwen3.5-4B 用 BF16 加载，权重本身就约 8.4 GB（约 42 亿 × 2 字节，折合 7.82 GiB），8 GB 卡很难再容纳训练所需的其他张量；Gemma 4 E4B 含嵌入共 8B 参数，BF16 下约 16 GB，同样装不下。所以在 4060 上，先从 0.6B 开始；想练大一点的模型，再考虑 4 位量化（QLoRA）。（本节为笔者按参数量估算，未实测。）

![[IF07-where.svg]]
*图：实战里最常碰到的是框架层的版本问题和运行时的显存。*

### 考验一下

> [!question] 第 1 题
> 样本 3,730 条、每卡 batch 4、梯度累积 4、训练 3 轮。按上面与日志吻合的单卡向下取整算法，计划总步数是多少？
>
> > [!success]- 看答案与解析
> > ⌈3730 ÷ 4⌉ = 933 个小批次；933 ÷ 4 向下取整得 233 次/轮，233 × 3 = 699 步。若余数计一次更新，则是 234 × 3 = 702 步。

> [!question] 第 2 题
> Qwen3.5-4B 没装 flash-linear-attention 会怎样？
>
> > [!success]- 看答案与解析
> > 照样能跑，Transformers 会退回 PyTorch 实现，但训练更慢。

> [!question] 第 3 题
> TRL 的 completion_only_loss=True 起什么作用？
>
> > [!success]- 看答案与解析
> > 只在 completion（回答）部分算 loss，相当于自动给 prompt 部分打上 -100 掩码。

> [!question] 第 4 题
> Gemma 4 情绪分类为什么要统计 INVALID 的个数？
>
> > [!success]- 看答案与解析
> > 生成式模型可能输出 6 个标签以外的内容，INVALID 越多说明模型越不守格式，微调应该让它下降。

> [!question] 第 5 题
> 训练 loss 一直在降，验证 loss 却开始上升，说明什么？该怎么办？
>
> > [!success]- 看答案与解析
> > 过拟合了。选验证 loss 最低的检查点（Gemma 那篇用 eval_loss 选最佳模型），或减少轮数、增加数据。

> [!success] 学之前 → 现在你能
> - 说出三个案例的配置差异
> - 用日志反推训练步数和时长
> - 说清混合注意力和加速算子的关系
> - 分清两种只在回答上算 loss 的写法
> - 读懂 loss 曲线，发现过拟合

> [!quote] 给你的话
> 今天你做了一件工程师每天都在做的事：拿配置和日志对账。699 步、2.99 轮、880 秒，每个数字都能讲出来历。能对上账，你对训练流程的理解就是扎实的。
>
> 微调篇到这里结束。接下来进入 AI Infra 的核心：为什么选 AMD，AI 加速器内部长什么样，以及亲手写 GPU 算子。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
