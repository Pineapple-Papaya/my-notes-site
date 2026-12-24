---
title: GRPO：同一道题答几遍，互相比
description: 不要价值网络，组里的平均就是基线
group: 会推理的分割
order: 1
---

“圈出能遮雨的东西”这种话，没有现成的推理过程可以照着教。只能让模型自己试，画对了就奖励。这就要用到强化学习。

{{fig:seg-grpo}}

## 从一条恒等式开始

模型看到题目 $x$，写出回答 $y$，得分 $r(y)$。想让平均得分变高，要对采样的分布求导：

$$\nabla_\theta\,\mathbb E_{y\sim\pi_\theta}[r(y)]=\mathbb E_{y\sim\pi_\theta}\big[r(y)\,\nabla_\theta\log\pi_\theta(y\mid x)\big]$$

靠的是 $\nabla\pi=\pi\nabla\log\pi$。右边是期望，抽几个样本就能估计，而且 $r$ **不需要可导**。所以 IoU、框对不对、格式对不对，都能当奖励。

## 减一个基线，方差就小了

减去一个和 $y$ 无关的数 $b$，期望不变，因为

$$\mathbb E_y[\,b\,\nabla\log\pi(y)]=b\,\nabla\sum_y\pi(y)=b\,\nabla1=0$$

但是方差会变。要是所有回答的得分都在 0.8 附近，不减基线，每个回答都被推高，信号全淹没在噪声里。减掉平均，才看得出谁比谁好。

## GRPO 的选择

以前要另外训练一个网络去估计 $b$。GRPO 直接让模型把同一题答 $n$ 遍，用**组里的平均**当基线，再除以标准差：

$$A_i=\frac{r_i-\bar r}{\sigma_r+\epsilon}$$

这就是你熟悉的标准分。比平均好的，多说；比平均差的，少说。

再加两道保险：新旧模型的概率比不许离 1 太远，和原模型的 KL 不许太大，免得一步走歪。

```python
r = torch.tensor([reward(y, gt) for y in answers])
adv = (r - r.mean()) / (r.std() + 1e-6)
ratio = (logp_new - logp_old).exp()
loss = -torch.min(ratio * adv, ratio.clamp(0.8, 1.2) * adv).mean() + beta * kl
```

## 用在分割上：Seg-Zero

[Seg-Zero](https://arxiv.org/abs/2503.06520) 是比较早的一篇。会看图的语言模型先想一段，再给出一个框和两个点，交给冻住的 SAM 2 去画。奖励只有几条规则：框的 IoU 过没过 0.5，坐标差几个像素，格式对不对。训练图只有 9000 张，标注里没有任何推理过程。

它的一张小表最值得看，考的是两种题：

| | RefCOCOg（说得很直接） | ReasonSeg（要推理） |
|---|---|---|
| 不训练 | 70.4 | 47.6 |
| 照着答案教 | 70.8 | **44.9** |
| 强化学习 | 73.2 | 51.3 |
| 强化学习，还要先想 | 73.6 | 53.8 |

照着答案教，直接的题涨了一点，**要推理的题反而比不训练还差**。强化学习两边都涨。

想看 GRPO 更细的推导和代码，见 [[RL02 GRPO]]。

> [!question]- 自测：一组里所有回答得分都一样，会发生什么？
> $A_i$ 全是 0，这道题白答了，一点没学到。题太难或太简单都会这样。[[LIRSeg]] 有一招就是专门对付它的。

资料：[DeepSeekMath](https://arxiv.org/abs/2402.03300)、[Seg-Zero](https://arxiv.org/abs/2503.06520)
