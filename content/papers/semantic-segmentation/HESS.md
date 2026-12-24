---
title: "HESS：不问像不像，问证据够不够"
description: 用证据多少来挑伪标签
---

<div class="pp-head"><strong><a href="https://cvpr.thecvf.com/virtual/2026/poster/37450">From Softmax to Dirichlet: Evidential Learning for Semi-supervised Semantic Segmentation</a></strong><span>Huayu Mai、Rui Sun、Yujia Chen、Wangkai Li、Bingzhou Wang、Aibing Li、Zhangyu He、Yuan Wang</span><small>CVPR 2026，读了正文</small></div>

## 它想解决什么

[[papers/semantic-segmentation/UniMatch V2|UniMatch V2]] 只留把握超过 0.95 的像素。作者量了一下：训练第一轮，softmax 超过 0.95 的伪标签，**真正对的只有 0.81**。门槛设得再高，也挡不住它乱自信。

## 怎么做

把 softmax 换成 [[papers/semantic-segmentation/Dirichlet|Dirichlet]]。网络输出的不再是概率，而是每个类的证据 $e_i$：

$$\alpha_i=1+e_i,\qquad u=\frac{K}{\sum_i(1+e_i)}$$

$u$ 小于门槛的像素才留下来当伪标签。

光这样还有一个漏洞：每个类只管自己的证据，说不出“我知道它不是草也不是天，但分不清是猫还是狗”。于是又加了一层，叫**超证据**：允许把证据投给一组类。


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 270" aria-hidden="true" focusable="false"><text class="sk-strong" x="140" y="28" style="--k:0">网络报出的证据</text><text class="" x="62" y="74" style="--k:0">只投给猫</text><path class="sk-wash a" style="--k:0" d="M122 55L168 53L169 82L121 83Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M119.1 51.6Q143.1 50.9 166.6 52.3M166.3 51.4Q165.8 68.1 166.2 85M166.3 84.5Q142.9 83.4 120 84.2M120.5 84.3Q119.2 67.9 119.7 50.8"/><text class="" x="188" y="74" style="--k:1">4</text><text class="" x="62" y="132" style="--k:1">猫或狗</text><path class="sk-wash b" style="--k:1" d="M122 113L218 111L219 140L121 141Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M119.9 109.9Q168.1 110.9 217.6 110.3M216.2 109.8Q215.5 126.1 215.3 142.9M217 141.7Q167.9 144.3 120 141.6M120.4 142.2Q120.7 125.9 119.4 109.9"/><text class="" x="238" y="132" style="--k:2">8</text><text class="" x="62" y="190" style="--k:2">草或天</text><path class="sk-wash b" style="--k:2" d="M122 171L136 169L137 198L121 199Z"/><path class="sk-ink " pathLength="1" style="--k:2" d="M119.6 168.1Q127.1 167.9 135.1 168M134.2 168Q134.8 184.1 134.4 200.7M133.9 200.5Q126.9 199.7 120.1 200.3M120.6 200Q119.5 183.9 119.7 168.1"/><text class="" x="156" y="190" style="--k:3">1</text><path class="sk-ink sk-a" pathLength="1" style="--k:3" d="M198 66Q308 38 386 82M379.3 75.4Q383 78.6 386.5 82.2M385.6 81.8Q381.7 83.3 377.5 84.2M252 120Q321 105 386 118M378 112.5Q382.2 115.5 386.7 117.6M386.5 117.8Q382.1 120.2 377.8 122.6M252 128Q351 189 446 134M437.4 131.6Q441.6 133.1 446 134.3M446.6 134.2Q443.1 137.4 439.4 140.9"/><path class="sk-ink sk-b" pathLength="1" style="--k:4" d="M172 182Q341 254 506 182M497.7 179.5Q501.7 180.7 506.7 181.7M505.4 182.4Q502.7 185 499.3 189M172 184Q387 293 574 182M565.6 180.6Q569.6 181.2 574.3 182.4M574.3 181.6Q570.9 185.3 567.6 188.2"/><path class="sk-wash a" style="--k:5" d="M383 55L415 53L416 150L382 151Z"/><path class="sk-ink " pathLength="1" style="--k:5" d="M381.7 53.8Q399.6 54.1 418.3 54.8M417.2 53.9Q416.7 102.1 417.6 150.6M417.3 149.8Q399.4 149.7 381.1 150.1M381.6 150.8Q383.7 101.9 382.5 52.9"/><text class="" x="400" y="46" style="--k:6">8</text><text class="sk-strong" x="400" y="172" style="--k:6">猫</text><path class="sk-wash a" style="--k:6" d="M443 103L475 101L476 150L442 151Z"/><path class="sk-ink " pathLength="1" style="--k:6" d="M441.1 101.9Q459.6 102.2 477.2 102.2M477.2 101Q477.3 126.1 476.6 150.8M477.8 149.8Q459.4 150.6 440.9 150.1M442.4 150Q440.9 125.9 441.8 100.9"/><text class="" x="460" y="94" style="--k:7">4</text><text class="sk-strong" x="460" y="172" style="--k:7">狗</text><path class="sk-wash b" style="--k:7" d="M503 145L535 143L536 150L502 151Z"/><path class="sk-ink " pathLength="1" style="--k:7" d="M501.9 143.4Q519.6 144.7 537.6 144.7M537 143Q537 147.1 537 150M537.4 150Q519.4 150.1 500.9 149.6M502.4 150.8Q502.1 146.9 501.6 144.2"/><text class="" x="520" y="136" style="--k:8">0.5</text><text class="sk-strong" x="520" y="172" style="--k:8">草</text><path class="sk-wash b" style="--k:8" d="M563 145L595 143L596 150L562 151Z"/><path class="sk-ink " pathLength="1" style="--k:8" d="M561.7 144.3Q579.6 143.9 597.2 144.3M596.6 143.5Q596.9 147.1 596.5 150.2M597.9 149.6Q579.4 149.3 561 149.4M561.6 150.8Q562 146.9 561.4 144"/><text class="" x="580" y="136" style="--k:9">0.5</text><text class="sk-strong" x="580" y="172" style="--k:9">天</text><text class="sk-strong" x="490" y="28" style="--k:9">平均分给组里的每一个</text><text class="sk-note" x="320" y="258" style="--k:9">“不是草也不是天，但分不清猫和狗”，现在说得出来了</text></svg></figure>


投给一组类的证据，最后平均分给组里的每个类：

$$e_i=\sum_j\frac{\mathbb 1[i\in R_j]}{|R_j|}\,e^{H}_j$$

$R_j$ 是第 $j$ 组有哪些类，这也是网络自己学出来的。

## 实验说明了什么

挂到两个老框架上，Pascal，标注用得越少涨得越多：

| 标注 | UniMatch | 加上 HESS | V2 | 加上 HESS |
|---|---|---|---|---|
| 1/16 | 75.2 | 77.5 | 79.0 | 80.9 |
| 1/8 | 77.2 | 78.9 | 85.5 | 86.9 |
| 1/4 | 78.8 | 80.0 | 85.9 | 87.1 |
| 1/2 | 79.9 | 81.1 | 86.7 | 87.6 |

拆开看（UniMatch，1/16 和 1/4）：

| | 1/16 | 1/4 |
|---|---|---|
| 原来 | 75.2 | 78.8 |
| 换成普通的证据 | 76.9 | 79.5 |
| 再换成超证据 | 77.5 | 80.0 |

大头来自“换成证据”，超证据再添半分左右。

门槛也要重新挑：$u$ 取 0.10 到 0.40 五档，分数是 74.1、77.1、77.5、77.3、74.5。中间那一段比较平，太严和太松都会掉三分。

## 再深一层

**怎么证明一种把握更可靠？** 作者把伪标签按把握分成一档一档，算每一档真正对了多少，再看两者的相关系数。softmax 是 0.79，普通的证据和超证据都更高，论文报的是 0.86 左右。

这张图就是**校准曲线**。但相关系数只看是不是一条直线，不看直线在哪。一个模型每档都多报 0.2，相关系数照样是 1。更常用的数是期望校准误差：

$$\mathrm{ECE}=\sum_b\frac{n_b}{n}\,\big|\mathrm{acc}_b-\mathrm{conf}_b\big|$$

**只用来排序和筛选**时，相关系数够用；要把把握当概率用，就要看 ECE。

**$R_j$ 是 0 或 1，怎么求导？** 用直通估计。往前算时，真的切成 0 或 1；往回算梯度时，假装没有切。

```python
soft = torch.sigmoid(r)
hard = (soft > 0.5).float()
R = hard + soft - soft.detach()       # 数值是 hard，梯度走 soft
```

这个估计是有偏的，但实践里常常够用。只要你的方法里有“选或不选”，早晚会用到它。

**从哪来的想法？** 给一组类投证据，是 Dempster–Shafer 证据理论的核心：除了给每个可能分质量，也能给它们的集合分质量。这篇是把它搬进了分割。

## 没解决的

作者没有单独写不足。读的时候留意：证据是网络自己报的，没有保证它数得对；两个框架里它都是替换了挑伪标签的那一步，门槛 0.25 也还是固定的。

> [!question]- 自测：一个像素在猫和狗之间拿不准，证据都很多。普通的 u 会怎么说？
> $u$ 只看总数，总数很大，$u$ 就很小，会被当成可靠的留下来。所以证据多不等于答案对，还要看它是不是集中在一个类上。
