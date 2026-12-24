---
title: "GRPO：同一道题答几遍，互相比"
description: 不要价值网络，组里的平均就是基线
---

“圈出能遮雨的东西”这种话，没有现成的推理过程可以照着教。只能让模型自己试，画对了就奖励。这就要用到强化学习。


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 280" aria-hidden="true" focusable="false"><path class="sk-wash b" style="--k:0" d="M17 96L140 94L141 174L16 175Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M13.6 91.6Q78.1 92.9 142.1 91.4M142 92Q140.8 134.1 142.5 176.8M142 175.8Q77.9 176 13.2 175.7M13.6 176.1Q12.4 133.9 14.7 90.6"/><text class="sk-strong" x="78" y="122" style="--k:1">圈出能挡雨的</text><text class="sk-soft" x="78" y="150" style="--k:1">同一题答四遍</text><path class="sk-ink " pathLength="1" style="--k:1" d="M206.1 214Q363 213.4 519.7 214.3"/><path class="sk-ink sk-a" pathLength="1" style="--k:2" d="M146 132Q167 124 192 132M185 126.9Q188.6 129.1 192.7 131.6M191.9 132.4Q187.8 133.5 183.3 135.7"/><path class="sk-wash a" style="--k:3" d="M226 75.6L268 73.6L269 214L225 215Z"/><path class="sk-ink " pathLength="1" style="--k:3" d="M224.1 74.9Q247.1 75.1 270.4 74.3M268.9 74Q267.7 144.4 269.6 214.3M269.1 213.6Q246.9 213.8 224.3 213.8M225.3 214Q224.2 144.2 224.5 74.1"/><text class="" x="247" y="66.6" style="--k:4">0.82</text><text class="sk-soft" x="247" y="236" style="--k:4">伞</text><path class="sk-wash b" style="--k:4" d="M302 155.5L344 153.5L345 214L301 215Z"/><path class="sk-ink " pathLength="1" style="--k:4" d="M300.3 153.9Q323.1 153.4 345.4 154.2M345.3 153.4Q344.3 184.3 345.2 214.3M345.6 214.1Q322.9 213.6 299.8 214.5M301.2 214.9Q299.6 184.2 301.1 153.5"/><text class="" x="323" y="146.5" style="--k:5">0.35</text><text class="sk-soft" x="323" y="236" style="--k:5">包</text><path class="sk-wash a" style="--k:5" d="M378 106.2L420 104.2L421 214L377 215Z"/><path class="sk-ink " pathLength="1" style="--k:5" d="M375.9 104.7Q399.1 105 421.7 105.6M420.8 105.1Q422.6 159.7 420.5 214.5M421.1 214.3Q398.9 213.4 376.2 213.6M377.3 214.9Q376.8 159.5 376.7 105.3"/><text class="" x="399" y="97.2" style="--k:6">0.64</text><text class="sk-soft" x="399" y="236" style="--k:6">伞和手</text><path class="sk-wash b" style="--k:6" d="M454 182.7L496 180.7L497 214L453 215Z"/><path class="sk-ink " pathLength="1" style="--k:6" d="M452.1 181.4Q475.1 181.5 498.4 182.4M497.5 181.3Q497.7 197.9 497.5 214.4M497.2 213.7Q474.9 214.8 452.7 214.3M453.3 214.7Q453 197.8 452.4 180.3"/><text class="" x="475" y="173.7" style="--k:7">0.19</text><text class="sk-soft" x="475" y="236" style="--k:7">整张图</text><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:7" d="M206.4 128.7Q368 129.8 529.3 128.7"/><text class="sk-note" x="578" y="135" style="--k:8">平均 0.5</text><text class="" x="576" y="66" style="--k:8">比平均高</text><text class="sk-soft" x="576" y="90" style="--k:8">以后多这样答</text><text class="" x="576" y="176" style="--k:8">比平均低</text><text class="sk-soft" x="576" y="200" style="--k:8">以后少这样答</text><text class="sk-soft" x="320" y="268" style="--k:8">柱子是蒙版的 IoU，不用可导，量得出来就行</text></svg></figure>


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
> $A_i$ 全是 0，这道题白答了，一点没学到。题太难或太简单都会这样。[[papers/semantic-segmentation/LIRSeg|LIRSeg]] 有一招就是专门对付它的。

资料：[DeepSeekMath](https://arxiv.org/abs/2402.03300)、[Seg-Zero](https://arxiv.org/abs/2503.06520)
