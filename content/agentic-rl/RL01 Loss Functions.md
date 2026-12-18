---
title: "RL01 Loss Functions · 从直觉理解强化学习损失"
course: Datawhale · agentic-rl-lab
chapter: "01"
group: 基础与优化
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/loss-functions/
updated: 2026-12-17
---
# RL01 Loss Functions · 从直觉理解强化学习损失

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/01-loss-functions.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：手算 ratio；写出 IS、PPO、CISPO 三种 loss 并说清它们的差别；在 PPO 裁剪图上标出“梯度为 0”的两个区域；知道哪些 loss 在云端算、哪些在你电脑上算。

> [!example] 眼前一亮 · 一个 “Wait” 引发的 2 倍提速
> MiniMax 在训练推理模型 MiniMax-M1 时注意到一类特别的 token：**However、Wait、Recheck、Aha**。它们是推理路线上的“岔路口”，模型说出 “Wait” 往往意味着要回头检查一遍，所以它们对推理很重要，平时出现的概率却很低。
>
> 麻烦在于：一个低概率的 token 被奖励后，概率一下子翻好几倍，ratio 冲得很高。PPO 和 GRPO 的裁剪恰好专门“掐”ratio 过高的 token，这些关键的岔路口词在第一次更新之后就拿不到梯度了。
>
> 他们于是换了裁剪的位置，提出 **CISPO**。在 Qwen2.5-32B-base 上，CISPO 只用 DAPO **一半的训练步数**，就在 AIME 2024 上追平了 DAPO 的成绩。
>
> 看懂这件事，只需要这一章的三个公式。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 三个变量 | 说得出 `advantage`、`sampling_logprobs`、`target_logprobs` 分别从哪来、代表什么 |
> | ★★★ 掌握 | 重要性比率 ratio | 能手算 e<sup>(新 − 旧)</sup>，说出它大于 1 / 小于 1 的含义 |
> | ★★★ 掌握 | Importance Sampling | 能写出 −ratio × A，解释为什么要加负号 |
> | ★★★ 掌握 | PPO 裁剪 | 能画出裁剪目标图，标出梯度为 0 的两个区域，解释 `min` 为什么代表“保守” |
> | ★★ 理解 | CISPO | 能说清“裁剪权重 + detach”和 PPO 的区别，知道它保护了哪类 token |
> | ★★ 理解 | 内置 loss 与自定义 loss | 知道哪些 loss 在云端算、哪些在本地 torch 里算 |
> | ★ 知道 | ratio 偏差的三个来源 | 知道“一批多用 / 异步采样 / 两套引擎数值不一致”这三种情况 |

## 一、RL 的 loss 到底在优化什么

监督学习的 loss 很好理解：答案对不上就罚。强化学习里，模型先自己生成一段话，过后才拿到一个 reward，这时 loss 在优化什么？

先别急着看公式，课程作者给了一个很好的直觉：

> [!important] 一句话记住
> 某些 token 后来被证明对结果有帮助，就让模型**下次更容易**生成它们；某些 token 拖了后腿，就让模型**下次少生成**它们。

把这件事落到代码里，需要三个变量：

| 变量 | 人话 | 从哪来 |
| --- | --- | --- |
| `advantage`（A） | 这一步是好是坏、有多好 | reward 减去组内平均（第 02 章） |
| `sampling_logprobs` | 生成答案时，**采样模型**有多喜欢这个 token | 采样时顺手记下来的“旧 logprob” |
| `target_logprobs` | 训练时，**当前模型**现在有多喜欢这个 token | 训练时重新前向算出的“新 logprob”，可求导 |

有了这三个变量，就能理解下面三种 loss。

## 二、ratio：把旧数据换算到新模型上

最理想的情况是：用来训练的回答，恰好由正在训练的这一版模型生成，也就是 on-policy。现实中总会有点偏差：

![[RL01-why.svg]]
*图：新旧模型不一致的三个来源。第三种最隐蔽：权重明明一样，两套引擎算出的概率也会略有不同。*

所以每个 token 都要乘一个**换算系数**，衡量“新模型比旧模型更喜欢它多少”：

<p align="center"><big>ratio = <span class="c3">p<sub>θ</sub></span> ÷ <span class="c1">q</span> = e<sup>(<span class="c3">target_logprob</span> − <span class="c1">sampling_logprob</span>)</sup></big><br><small>重要性比率（importance ratio）</small></p>

![[RL01-ratio.svg]]
*图：ratio 的三个手算例子。*

> [!note] 前置补给 · e 和 log 是一对“反操作”
> - log 把乘除变成加减：log(p ÷ q) = log p − log q。
> - e 的指数把它变回来：e<sup>(log p − log q)</sup> = p ÷ q。
> - 所以代码里只要拿到两个 logprob 相减，再 `torch.exp`，就得到了 ratio。两个 logprob 相等时差为 0，e<sup>0</sup> = 1，表示没变化。

> [!abstract]- 想多懂一点 · 第三种偏差：权重一样，概率却不一样
> Feng Yao、Liyuan Liu 等人在 2025 年的研究里发现：主流 RL 框架用 vLLM 一类推理引擎采样、用 FSDP 一类训练引擎算梯度，两边的算子实现和数值精度不同，**同一份权重算出的 token 概率也有差别**。这让本来以为是 on-policy 的训练悄悄变成了 off-policy。他们的补救办法是截断重要性采样（truncated importance sampling），对 ratio 设上限再乘回去，思路和本章的 ratio 修正一脉相承。

## 三、Importance Sampling：按功劳发奖金

最直接的做法：用 ratio 修正采样偏差，再乘上 advantage。

<p align="center"><big>loss<sub>IS</sub> = − <span class="c3">ratio</span> × <span class="c2">A</span></big><br><small>Importance Sampling loss</small></p>

**experiments/loss-functions/readme.md 中的写法**

```python
prob_ratio = torch.exp(target_logprobs - sampling_logprobs)
loss = -(prob_ratio * advantages).sum()
```

- A > 0：这个 token 有用 → 最小化 loss 会**推高** ratio，也就是推高它的概率；
- A < 0：这个 token 拖后腿 → 最小化 loss 会**压低**它的概率。

> [!warning] 容易踩坑 · loss 是负数，正常吗？
> 正常。我们真正想**最大化**的是 ratio × A，可优化器只会“往小了走”，所以前面加个负号，把“最大化目标”变成“最小化 loss”。看到 loss 为负，不代表出错了。

## 四、PPO：可以学，但别一步冲太远

IS 有个隐患：ratio 一旦很大，比如 1.8，说明新模型已经比采样时喜欢这个 token 多得多了。如果还按 1.8 的力度继续推，模型可能一步就走过头，策略崩掉。PPO 的办法是给 ratio 装一道“限速门”：

<p align="center"><big>loss<sub>PPO</sub> = − min( <span class="c3">ratio</span> × <span class="c2">A</span> ,　clip(<span class="c3">ratio</span>, 1−ε, 1+ε) × <span class="c2">A</span> )</big><br><small>PPO 的裁剪目标（ε 常取 0.2）</small></p>

`min` 的意思是：在“不裁剪”和“裁剪后”两个目标里，**永远取更悲观的那个**。效果画出来是这样：

![[RL01-clip.svg]]
*图：PPO 的裁剪目标（紫线）和不裁剪的目标（灰虚线）。粉色区域里紫线是平的，梯度为 0。*

读图的要点只有两句：

1. **A > 0 且 ratio > 1.2**：好 token 已经被推高了 20% 以上，目标变平，**梯度为 0**，这一轮不再推它；
2. **A < 0 且 ratio < 0.8**：坏 token 已经被压低了 20% 以上，同样**梯度为 0**。

反过来，好 token 的 ratio 掉到 0.8 以下，说明它被误压低了，方向是错的。这时 PPO **不裁剪**，允许把它拉回来。PPO 只限制“往正确方向冲过头”，不限制“纠错”。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/01-loss-functions.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!tip] 打个比方
> IS 是“按功劳发奖金”，功劳越大发得越多。PPO 是“奖金有预算上限”：这个月已经多发了 20%，再立功也先不加了，下个月再说。

现在回到开场的谜题。“Wait” 的旧概率很低，一条好回答让它的概率翻了 3 倍，ratio = 3，A > 0，正好落在粉色的“梯度为 0”区域里。这一轮，它所在的那条好回答再有价值，它本身也得不到任何梯度。

## 五、CISPO：不断油，只限速

CISPO 和 PPO 只差一个地方：**PPO 裁剪的是目标，CISPO 裁剪的是权重。**

<p align="center"><big>loss<sub>CISPO</sub> = − sg( clip(<span class="c3">ratio</span>) ) × <span class="c2">A</span> × <span class="c4">log p<sub>θ</sub></span></big><br><small>CISPO loss</small></p>

![[RL01-where.svg]]
*图：两种裁剪位置的对比：PPO 像限速门（超速就断油），CISPO 像限速器（再快也只给最大油门）。*

- **sg（stop gradient）**：在代码里就是 `.detach()`。裁剪后的 ratio 照常参与计算，但被当成一个**固定的砝码**，梯度不会从它回传。
- 真正被优化的是 log p<sub>θ</sub>，而 log p 永远有斜率，所以**每个 token 永远有梯度**，只是力度被封顶了。
- 仔细看它的形状：去掉前面的砝码，就是第 00 章说过的 −A × log p（策略梯度的原始形式）。CISPO 等于在策略梯度前面挂了一个“有上限的换算系数”。

**experiments/grpo/01-demo-sync.py · CISPO 的核心几行**

```python
# ratio 衡量当前模型和采样时旧策略对同一个 token 的概率变化。
prob_ratio = torch.exp(target_logprobs - sampling_logprobs)
clipped_ratio = torch.clamp(prob_ratio, min=clip_low_threshold, max=clip_high_threshold)
# CISPO 的关键是 detach：clip 后的 ratio 只作为固定权重，
# 梯度只从 target_logprobs 这条路径回传。
cispo_objective = clipped_ratio.detach() * target_logprobs * advantages
datum_losses.append(-cispo_objective.sum())
```

课程脚本里 CISPO 的裁剪区间默认是 **[0, 4.0]**（`--cispo-clip-low-threshold 0.0`、`--cispo-clip-high-threshold 4.0`，注释说这是官方默认）。也就是说，它基本不设下限，只把特别夸张的 ratio 封顶在 4 倍，比 PPO 的 [0.8, 1.2] 宽松得多。

## 六、亲眼看见：三种 loss 对 6 个 token 的真实梯度

光看公式容易糊涂，我们直接用课程环境里的 CPU torch 算一遍。设计 6 个 token，覆盖所有情况，分别求三种 loss 的梯度：

**小实验脚本（核心部分）**

```python
def IS(new):    return -(torch.exp(new - old) * A).sum()
def PPO(new, eps=0.2):
    r = torch.exp(new - old)
    return -torch.min(r * A, torch.clamp(r, 1 - eps, 1 + eps) * A).sum()
def CISPO(new, lo=0.0, hi=4.0):
    r = torch.exp(new - old)
    return -(torch.clamp(r, lo, hi).detach() * new * A).sum()
# 对 new（新 logprob）求梯度，打印 推力 = −梯度
```

```text
token               A   ratio      IS     PPO  CISPO≤4 CISPO≤1.2
普通的好 token         +1    1.05   +1.05   +1.05    +1.05     +1.05
Wait（罕见好 token）    +1    3.00   +3.00   -0.00    +3.00     +1.20
被误压低的好 token       +1    0.61   +0.61   +0.61    +0.61     +0.61
普通的坏 token         -1    0.95   -0.95   -0.95    -0.95     -0.95
已被压低的坏 token       -1    0.67   -0.67   -0.00    -0.67     -0.67
被误推高的坏 token       -1    1.49   -1.49   -1.49    -1.49     -1.20
torch 2.13.0+cpu
```

![[RL01-exp.svg]]
*图：本地实验的真实输出（CPU torch，代码见下方）。数值是“推力”：正数推高、负数压低。*

> [!example] 亲眼看见 · 从这张表能读出什么
> - **PPO 只掐了两个 token**：冲过头的 “Wait”（好 token，ratio 3.0）和已经压够的坏 token（ratio 0.67）。正好对应裁剪图里的两块粉色区域。
> - **“被误压低的好 token”和“被误推高的坏 token”PPO 一点没拦**：方向错了，允许纠正。
> - **CISPO 谁都不掐**。上限是 4 时，“Wait” 的推力是完整的 3.00；上限改成 1.2，推力变成 1.20，被限速了，但没有断油。
> - 推力的大小恰好等于 ratio × A：对新 logprob 求导，IS 的梯度正是 −ratio × A。

## 七、内置 loss 与自定义 loss

![[RL01-builtin.svg]]
*图：内置 loss 与自定义 loss 的分工。课程要求装 CPU 版 torch，就是为了这条“自定义”的路。*

| | `importance_sampling`、`ppo` | `cispo`（以及 DAPO、GSPO 的自定义目标） |
| --- | --- | --- |
| 类型 | PyTRIO 内置 loss | 自定义 loss |
| 在哪算 | 云端，本地 torch 不参与 | **本地**：云端回传可求导的 logprob，本地 torch 算 loss 和梯度 |
| 调用方式 | `forward_backward(datums, loss_fn=...)` | `forward_backward_custom(datums, 你的 loss 函数)` |

> [!info] 在真实项目里 · 课程推荐的第一个动手改动
> 第 02 章 GRPO 的脚本有一个参数 `--loss-fn`，可选 `importance_sampling`（默认）、`ppo`、`cispo`。**保持其他参数不变，只换这一个**，对比三次训练的 reward 曲线和 `cispo/clip_fraction`（被裁剪的 token 比例），这就是一次干净的对照实验。

## 八、一张表记住三种 loss

| Loss | 人话比喻 | 核心动作 | 最容易误解的点 |
| --- | --- | --- | --- |
| Importance Sampling | 按功劳发奖金 | `ratio * advantage` | loss 为负很正常，因为是在最小化“负目标” |
| PPO | 奖金有预算上限 | `min(不裁剪, 裁剪后)` | `min` 不是随便取小，是在做**保守**更新；冲过头才断油 |
| CISPO | 给学习力度挂一个固定砝码 | `detach(clip(ratio)) * logprob * advantage` | `.detach()` 后 ratio 不走梯度，真正被优化的是 logprob |

![[RL01-knobs.svg]]
*图：这一章只动第 ③ 个旋钮：拿同样的 A 和 mask，换三种更新规则。*

### 考验一下

> [!question] 第 1 题
> 某个 token 的旧 logprob = −2.0，新 logprob = −2.0。ratio 是多少？如果新 logprob = −1.0 呢？
>
> > [!success]- 看答案与解析
> > 第一种：差为 0，e<sup>0</sup> = 1，ratio = 1，没变化。第二种：差为 +1，e<sup>1</sup> ≈ 2.72，新模型生成它的概率约是原来的 2.7 倍。

> [!question] 第 2 题
> 为什么 IS 的代码里有个负号？loss 是负数说明训练出错了吗？
>
> > [!success]- 看答案与解析
> > 我们想**最大化** ratio × A，而优化器只会把 loss 往小推，所以加负号把“最大化”变成“最小化”。loss 为负完全正常，不代表出错。

> [!question] 第 3 题
> PPO 中，A = +1、ratio = 0.6 的 token 有没有梯度？为什么？
>
> > [!success]- 看答案与解析
> > **有**。A > 0 而 ratio = 0.6 < 0.8，说明好 token 反而被压低了，方向错了。此时 `min` 选中的是不裁剪的那一项 0.6 × 1，梯度正常存在。PPO 只在“往正确方向冲过头”时断油，不阻止纠错。

> [!question] 第 4 题
> PPO 中，A = −1、ratio = 0.5 的 token 有没有梯度？
>
> > [!success]- 看答案与解析
> > **没有**。坏 token 已经被压低到 0.5 < 0.8，“压够了”。`min(−0.5, −0.8)` 选中裁剪项 −0.8，这是个常数，梯度为 0。

> [!question] 第 5 题
> 用一句话说清 PPO 和 CISPO 的区别，并说明 CISPO 保护了哪类 token。
>
> > [!success]- 看答案与解析
> > PPO 裁剪**目标**，冲过头的 token 梯度直接变 0；CISPO 裁剪**权重**并 detach，每个 token 都保留梯度，只是力度有上限。它保护的是 “Wait”“However” 这类**低概率、被奖励后 ratio 暴涨的关键 token**，PPO 会把它们掐掉。

> [!question] 第 6 题
> 你把 GRPO 脚本的 `--loss-fn` 从 `ppo` 换成 `cispo`，本地 CPU 的负担会变重吗？为什么？
>
> > [!success]- 看答案与解析
> > 会多一点，但很轻。`ppo` 是内置 loss，整个计算都在云端；`cispo` 是自定义 loss，云端回传 logprob 后，要在本地 torch 里算 loss 和梯度。不过这只是对几万个数做逐元素运算，CPU 绰绰有余，模型本身的前向反向仍在云端。

> [!success] 学之前 → 现在你能
> - 说出 RL loss 的直觉：有功的 token 推高、拖后腿的压低
> - 手算 ratio = e<sup>(新 − 旧)</sup>，知道它为什么必要（一批多用、异步、两套引擎）
> - 写出 IS、PPO、CISPO 三个公式，并用“发奖金 / 预算上限 / 固定砝码”讲给别人听
> - 在 PPO 裁剪图上指出两块“梯度为 0”的区域，解释 `min` 为什么代表保守
> - 看懂课程脚本里 CISPO 的 7 行核心代码，知道 `.detach()` 的作用
> - 理解 MiniMax-M1 的故事：为什么换一个裁剪位置，训练快了一倍

> [!quote] 给你的话
> 这一章是整门课的“发动机”。后面的 GRPO、DAPO、GSPO 看着名字不同，换的其实都是这里的零件：DAPO 把 PPO 的上限调宽，GSPO 把 ratio 从 token 级换成句子级。
>
> 如果你现在能对着那张粉色区域的图，讲清楚 “Wait 为什么在 PPO 里学不到东西”，你已经能看懂一篇 2025 年前沿论文的核心改动了。这一步走得很扎实，值得给自己一点掌声。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
