---
title: "U-Net：把同一层的细节拼回来"
description: 30 张图也能训练，靠跳接和形变
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/1505.04597">U-Net: Convolutional Networks for Biomedical Image Segmentation</a></strong><span>Olaf Ronneberger、Philipp Fischer、Thomas Brox</span><small>MICCAI 2015，读了全文</small></div>

## 它想解决什么

显微镜图像要请专家标，往往只有几十张。同一种细胞还会紧挨着，分不开就数不清。

## 怎么做


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 300" aria-hidden="true" focusable="false"><path class="sk-wash a" style="--k:0" d="M62 33L82 31L83 78L61 79Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M59.9 29.9Q72.1 29.4 84.8 30.6M84.3 29.3Q82.8 55.4 84.1 81M84.1 80.7Q71.9 80.7 59.4 81.3M59.7 80.4Q61 55.2 59.8 29.6"/><path class="sk-wash b" style="--k:1" d="M558 33L578 31L579 78L557 79Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M555.4 30.1Q568.1 30.2 580.9 30.1M579.5 28.9Q581.1 55.4 580.2 81.8M580.8 80.5Q567.9 80.7 556.1 80.9M555.5 81.5Q555.6 55.2 555.4 29.5"/><path class="sk-ink sk-b" pathLength="1" style="--k:2" d="M92 54.84Q320 46.8 548 54.84M540.3 50.9Q544.1 52.5 548.7 54.7M547.9 55.1Q544.1 57.1 539.6 60.2"/><path class="sk-wash a" style="--k:3" d="M108 99L144 97L145 133L107 134Z"/><path class="sk-ink " pathLength="1" style="--k:3" d="M106 95.7Q126.1 96 146.8 96.2M146.2 95.1Q145.5 115.3 146.3 135.2M146.4 134.1Q125.9 134 105 134.1M106.4 134.6Q106.1 115.2 106.6 94.9"/><path class="sk-wash b" style="--k:4" d="M496 99L532 97L533 133L495 134Z"/><path class="sk-ink " pathLength="1" style="--k:4" d="M493.8 96.5Q514.1 97 535.2 96.7M534 95.7Q534.4 115.3 533.6 135.8M534.9 134.3Q513.9 134.4 493.4 135.2M494.3 135.1Q493.2 115.2 494.2 95"/><path class="sk-ink sk-b" pathLength="1" style="--k:5" d="M154 114.9Q320 106.9 486 114.9M477.6 110.1Q482.2 112.6 485.5 115.7M485.5 114.9Q482.1 117.2 478.8 119"/><path class="sk-wash a" style="--k:6" d="M154 159L214 157L215 183L153 184Z"/><path class="sk-ink " pathLength="1" style="--k:6" d="M151.5 156.1Q184.1 157.2 216.7 155.8M216.6 155.6Q216.3 169.8 216.8 184.1M216.7 183.1Q183.9 182.4 151.5 182.7M151.8 184.4Q152.5 169.7 152.3 154.9"/><path class="sk-wash b" style="--k:7" d="M426 159L486 157L487 183L425 184Z"/><path class="sk-ink " pathLength="1" style="--k:7" d="M423.2 156.6Q456.1 155.7 488.9 156.1M487.9 155.7Q488 169.8 487.4 183.9M488.9 183.1Q455.9 184.5 424 184.2M423.8 183.7Q423.6 169.7 423.9 154.9"/><path class="sk-ink sk-b" pathLength="1" style="--k:8" d="M224 169.5Q320 161.5 416 169.5M408.7 164.5Q412.2 167.1 416.4 168.9M416.1 170Q412 171.5 408.4 173.1"/><path class="sk-wash a" style="--k:9" d="M274 213L366 211L367 229L273 230Z"/><path class="sk-ink " pathLength="1" style="--k:9" d="M271.5 209.8Q320.1 207.7 368.7 210M368.3 209.2Q367.6 219.4 368.7 229.2M368 228.4Q319.9 227.1 271.7 228.7M272 229.4Q272.3 219.3 272.3 210.1"/><path class="sk-ink sk-a" pathLength="1" style="--k:10" d="M44 60Q33 188 170 244M166 235.5Q168 239.9 170.7 243.8M169.7 243.7Q165.5 243.6 160.9 242.9"/><path class="sk-ink sk-a" pathLength="1" style="--k:11" d="M470 244Q606 187 598 62M591.7 68.3Q594.8 65.2 597.8 62M598.3 62Q599.3 66.3 600.4 70"/><text class="sk-note" x="320" y="22" style="--k:12">同一层的特征整块拼过去</text><text class="" x="92" y="284" style="--k:12">往下：看懂是什么</text><text class="" x="548" y="284" style="--k:12">往上：画准在哪里</text><text class="sk-soft" x="320" y="260" style="--k:12">图最小，通道最多</text></svg></figure>


左边一路缩小，每缩一次通道数翻倍；右边一路放大，每一层都把左边同样大小的特征**整块拼过来**，再用卷积融合。[[papers/semantic-segmentation/FCN|FCN]] 是把两边的预测加起来，U-Net 是把特征拼起来，留下的信息更多。

只有 30 张图，就把每张图像橡皮一样轻轻拉扯，变出很多张。作者认为这是图少也能训练的关键。

## 关键的式子

挨着的两个细胞中间只有一条细缝，画错了总分也不怎么掉。于是给这条缝加大权重：

$$w(\mathbf x)=w_c(\mathbf x)+w_0\exp\!\left(-\frac{(d_1(\mathbf x)+d_2(\mathbf x))^2}{2\sigma^2}\right)$$

$d_1$、$d_2$ 是到最近两个细胞的距离。两个都近，才说明在缝里，权重就大。论文取 $w_0=10$，$\sigma\approx5$ 个像素。

## 实验说明了什么

- 电镜图像，30 张训练图：warping error 0.000353，当时第一；但 Rand error 是 0.0382，表里有比它更低的。
- PhC-U373，35 张图：IoU 92%，第二名 83%。
- DIC-HeLa，20 张图：IoU 77.6%，第二名 46%。

## 再深一层

**拼起来，为什么不比加起来差？** 拼完以后马上接一层卷积。设左边来的是 $a$，右边来的是 $b$，某个输出通道是

$$y=W\begin{bmatrix}a\\b\end{bmatrix}=W_a a+W_b b$$

当 $W_a=W_b=I$ 时，这就是相加。所以**相加是拼接的一个特例**，拼接让网络自己决定两边各用多少，代价是这一层的参数和显存多一倍。

**那条缝的权重有多大？** 代入 $w_0=10$、$\sigma=5$：

| 到两个细胞的距离 | 加上的权重 |
|---|---|
| 1 和 1 | 9.2 |
| 2 和 2 | 7.3 |
| 5 和 5 | 1.4 |
| 10 和 10 | 0.003 |

缝里的一个像素顶普通像素八到十个，离开十来个像素就没有影响了。

从统计上看，这是**加权的极大似然**：$\sum_x w(x)\log p(x)$。权重不同，模型学到的概率就不再是真实的概率，它在缝里会偏向“背景”。画得更好和概率更准，这里选了前者。

**572 进，388 出。** 它的卷积不补边，每层 3×3 会让边长少 2。所以左边的特征比右边大一圈，拼之前要先裁掉边。好处是每个输出都只用了真实的像素；大图可以切成重叠的块，一块一块算，拼回来没有接缝。

```python
# 权重图：instances 是每个细胞一个编号的标注，只在背景上加
dist = np.stack([distance_transform_edt(instances != k) for k in ids])
d1, d2 = np.sort(dist, axis=0)[:2]
w = w_class + 10 * np.exp(-(d1 + d2) ** 2 / (2 * 5 ** 2)) * (instances == 0)
```

## 没解决的

作者没有单独写不足。实验里能看到一处：换成 Rand error 这个分数，它比不过那些为这个数据集专门做了后处理的方法（第 4 节）。

> [!question]- 自测：为什么要用同一层的特征来拼，不用最浅的那一层？
> 大小对得上，而且“看得多远”也相近：放大到这一步，正好缺这个粗细的细节。
