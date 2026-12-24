---
title: Dirichlet：有多少证据，就有多大把握
description: 同样是七成，见过十次和见过一千次不一样
group: 少标注
order: 2
---

[[UniMatch V2]] 用 softmax 的最大值当把握。可是 softmax 只说得出“七成是猫”，说不出“这七成靠不靠得住”。

{{fig:seg-evidence}}

## 从数球开始

袋子里有 $K$ 种颜色的球，比例 $p$ 不知道。先认为各种比例都一样可能，这是均匀先验 $\mathrm{Dir}(1,\dots,1)$。摸出来第 $i$ 种 $e_i$ 次，后验就是

$$p\mid e\ \sim\ \mathrm{Dir}(\alpha),\qquad\alpha_i=1+e_i$$

因为 Dirichlet 是多项分布的共轭先验，更新只要**做加法**。记 $S=\sum_i\alpha_i$，几个量都很好算：

$$\mathbb E[p_i]=\frac{\alpha_i}{S},\qquad \mathrm{Var}[p_i]=\frac{\alpha_i(S-\alpha_i)}{S^2(S+1)},\qquad u=\frac{K}{S}$$

$u$ 是还剩多少“不知道”：一次没摸过，$u=1$；摸得越多，$u$ 越接近 0。

## 动手

{{play:seg-evidence}}

三角形的三个角是“一定是猫”“一定是狗”“一定是草”。颜色越深，模型越相信比例在那里。试两种情况：

- **什么都没见过**：整个三角形一样深。它在说“我不知道”。
- **证据打架**：猫和狗都很多。颜色缩在两个角的正中间。它在说“我很确定，这就是难分”。

这两种情况，softmax 给出的最大值都不高，看起来差不多。Dirichlet 分得开：前一种 $u$ 很大，后一种 $u$ 很小。

统计里的名字是：前一种叫**认知不确定**，多给数据就会变小；后一种叫**偶然不确定**，给再多数据也没用。

## 让网络说出证据

把最后的 softmax 换掉，让输出变成非负的数，当成证据 $e_i$，比如用 softplus。怎么训练？概率 $p$ 现在是随机的，就对它求期望。用 one-hot 标签 $y$：

$$L=\mathbb E_{p\sim\mathrm{Dir}(\alpha)}\Big[-\sum_i y_i\log p_i\Big]=\sum_i y_i\big(\psi(S)-\psi(\alpha_i)\big)$$

$\psi$ 是 digamma 函数，来自 Dirichlet 的一个性质 $\mathbb E[\log p_i]=\psi(\alpha_i)-\psi(S)$。

```python
alpha = F.softplus(logits) + 1
S = alpha.sum(1, keepdim=True)
loss = (y * (torch.digamma(S) - torch.digamma(alpha))).sum(1).mean()
u = K / S                       # 每个像素还剩多少“不知道”
```

一次前向就有不确定度，不用像集成那样训练好几个模型。

> [!warning] 别把它当成真的贝叶斯
> 这里的“证据”是网络吐出来的，不是真的数过几次。它和真实的对错率对不对得上，要另外量，不能默认成立。

> [!question]- 自测：证据是 (9, 0, 0) 和 (99, 0, 0)，平均的 p 和 u 各是多少？
> 前者 $\alpha=(10,1,1)$，$S=12$，猫的平均是 0.83，$u=0.25$。后者 $S=102$，猫的平均是 0.98，$u=0.03$。

资料：[Evidential Deep Learning](https://arxiv.org/abs/1806.01768)
