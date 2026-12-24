---
title: "RankSEG：先排队，再看邻居"
description: 挨着的像素不独立，切的时候要算进去
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2609.38930">On the Relaxation of Conditional Independence Assumption for Image Segmentation</a></strong><span>Zixun Wang、Ben Dai</span><small>只有 arXiv，没看到发表在哪，读了方法、主表、第 6 节和附录 D</small></div>

## 它想解决什么

[[papers/semantic-segmentation/算分和切法|算分和切法]]里讲过：考 Dice 时，最好的办法是按概率排队，取前 $\tau$ 个。这条结论靠一个假设：给定图片以后，各个像素互相独立。

可是图像里，挨着的像素明显绑在一起。整块肝脏要么都认对，要么一起认错。放开这个假设，最好的切法会变成什么样？

## 怎么做

**第一步，看公式怎么变。** 对每个像素 $j$，不再只看概率 $p_j$，而是看

$$S_{j,\tau}=p_j\cdot\mathbb E\left[\frac{1}{\tau+\Gamma_j}\right]$$

$\Gamma_j$ 是**已知 $j$ 真的是目标时，整个目标有多大**。取 $S_{j,\tau}$ 最大的前 $\tau$ 个，再选最好的 $\tau$。

如果独立，$\Gamma_j$ 对谁都差不多，排序就退回到按 $p_j$ 排。不独立时，它会区别对待：


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 280" aria-hidden="true" focusable="false"><path class="sk-wash a" style="--k:0" d="M65 70L87 68L88 91L64 92Z"/><path class="sk-wash a" style="--k:0" d="M89 70L111 68L112 91L88 92Z"/><path class="sk-wash a" style="--k:0" d="M113 70L135 68L136 91L112 92Z"/><path class="sk-wash a" style="--k:0" d="M137 70L159 68L160 91L136 92Z"/><path class="sk-wash a" style="--k:0" d="M161 70L183 68L184 91L160 92Z"/><path class="sk-wash a" style="--k:0" d="M65 94L87 92L88 115L64 116Z"/><path class="sk-wash a" style="--k:0" d="M89 94L111 92L112 115L88 116Z"/><path class="sk-wash a" style="--k:0" d="M113 94L135 92L136 115L112 116Z"/><path class="sk-wash a" style="--k:0" d="M137 94L159 92L160 115L136 116Z"/><path class="sk-wash a" style="--k:0" d="M161 94L183 92L184 115L160 116Z"/><path class="sk-wash a" style="--k:0" d="M65 118L87 116L88 139L64 140Z"/><path class="sk-wash a" style="--k:0" d="M89 118L111 116L112 139L88 140Z"/><path class="sk-wash a" style="--k:0" d="M113 118L135 116L136 139L112 140Z"/><path class="sk-wash a" style="--k:0" d="M137 118L159 116L160 139L136 140Z"/><path class="sk-wash a" style="--k:0" d="M161 118L183 116L184 139L160 140Z"/><path class="sk-wash a" style="--k:0" d="M65 142L87 140L88 163L64 164Z"/><path class="sk-wash a" style="--k:0" d="M89 142L111 140L112 163L88 164Z"/><path class="sk-wash a" style="--k:0" d="M113 142L135 140L136 163L112 164Z"/><path class="sk-wash a" style="--k:0" d="M137 142L159 140L160 163L136 164Z"/><path class="sk-wash a" style="--k:0" d="M161 142L183 140L184 163L160 164Z"/><path class="sk-wash a" style="--k:0" d="M65 166L87 164L88 187L64 188Z"/><path class="sk-wash a" style="--k:0" d="M89 166L111 164L112 187L88 188Z"/><path class="sk-wash a" style="--k:0" d="M113 166L135 164L136 187L112 188Z"/><path class="sk-wash a" style="--k:0" d="M137 166L159 164L160 187L136 188Z"/><path class="sk-wash a" style="--k:0" d="M161 166L183 164L184 187L160 188Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M39.2 43.9Q124.1 45.3 208.4 44.4M207.7 43Q208 128.1 208.5 211.9M208.5 212.6Q123.9 211.2 40.1 212.5M40.6 212.3Q42.3 127.9 39.4 44.2"/><path class="sk-ink " pathLength="1" style="--k:1" d="M63.7 44.2Q64.5 128 64 212M39.5 68Q124 68 207.5 67.5"/><path class="sk-ink " pathLength="1" style="--k:2" d="M87.8 43.5Q89.1 128 88.5 212.5M40.5 91.6Q124 94.3 207.8 92.4"/><path class="sk-ink " pathLength="1" style="--k:3" d="M112.4 44.1Q112.1 128 112.2 212.4M40 116Q124 117.1 208.7 116.4"/><path class="sk-ink " pathLength="1" style="--k:4" d="M135.5 44.5Q134.2 128 136 211.6M39.6 140.6Q124 141 207.3 139.6"/><path class="sk-ink " pathLength="1" style="--k:5" d="M159.9 43.4Q157.9 128 160.3 211.3M40.2 163.5Q124 166.2 208.2 163.3"/><path class="sk-ink " pathLength="1" style="--k:6" d="M183.5 44.5Q183.9 128 184.1 212.2M40.3 187.7Q124 186.8 208.2 187.7"/><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:7" d="M110.9 116Q124.1 115.6 137.5 115.7M136.5 115Q136.2 128.1 135.7 140.3M136.9 139.6Q123.9 140.1 110.7 139.7M111.5 140.2Q111.6 127.9 112.7 115"/><text class="sk-strong" x="124" y="134" style="--k:8">j</text><path class="sk-wash a" style="--k:8" d="M505 118L527 116L528 139L504 140Z"/><path class="sk-ink " pathLength="1" style="--k:8" d="M430.9 43.7Q516.1 41.8 600.6 43.6M600 43.6Q601.8 128.1 599.8 213.4M600.1 211.9Q515.9 209.7 431.7 211.9M431.7 212.6Q433.3 127.9 431.5 43.2"/><path class="sk-ink " pathLength="1" style="--k:9" d="M456.5 43.5Q455.6 128 455.5 212.5M431.9 68Q516 69.5 600.4 68.5"/><path class="sk-ink " pathLength="1" style="--k:10" d="M479.7 43.4Q479.2 128 480.6 212.3M432.4 92Q516 94.1 599.8 92.7"/><path class="sk-ink " pathLength="1" style="--k:11" d="M504.3 43.6Q502.7 128 504.5 212.1M432.2 115.4Q516 117.7 599.8 116.8"/><path class="sk-ink " pathLength="1" style="--k:12" d="M528.5 44.6Q529.8 128 528.4 211.5M431.9 140Q516 138.5 599.2 140.1"/><path class="sk-ink " pathLength="1" style="--k:13" d="M551.8 43.7Q549.6 128 552.3 211.6M432.5 164.1Q516 165.6 599.4 164.8"/><path class="sk-ink " pathLength="1" style="--k:14" d="M576.3 44.3Q574.7 128 576.8 211.3M432.1 187.5Q516 189.5 600.3 187.5"/><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:15" d="M503.2 115.5Q516.1 116 528.2 115.8M527.6 115.8Q527.4 128.1 527.5 140.9M528.3 139.9Q515.9 140.2 503.3 140.8M504 140.8Q503.7 127.9 504.5 114.9"/><text class="sk-strong" x="516" y="134" style="--k:16">j</text><text class="sk-strong" x="124" y="28" style="--k:16">周围一片都亮</text><text class="sk-strong" x="516" y="28" style="--k:16">孤零零一点</text><text class="" x="320" y="84" style="--k:16">两边 j 的概率一样</text><text class="sk-soft" x="320" y="118" style="--k:16">已知 j 是目标，</text><text class="sk-soft" x="320" y="142" style="--k:16">整个目标有多大？</text><text class="" x="124" y="242" style="--k:16">多半一大片：往后排一点</text><text class="" x="516" y="242" style="--k:16">多半只有一点：往前排一点</text><text class="sk-note" x="320" y="272" style="--k:16">目标越大，多画对一个像素，Dice 涨得越少</text></svg></figure>


- 一个像素周围一片都亮，已知它是目标，多半就有一大片目标，$\Gamma_j$ 大，$S$ 就小一点。
- 一个孤零零的亮点，已知它是目标，总面积也没多多少，$\Gamma_j$ 小，$S$ 反而大一点。

**第二步，相关性从哪来？** 模型只给每个像素的概率，不给两两的关系。作者假设离得越近越相关：

$$\Sigma_{ij}=\sqrt{\Sigma_{ii}\Sigma_{jj}}\;\exp\!\left(-\frac{\|s_i-s_j\|^2}{2\theta^2}\right),\qquad\Sigma_{ii}=p_i(1-p_i)$$

这是地理统计里很常用的高斯协方差。它对平移不变，所以对所有 $j$ 求和，就是一次**卷积**，用 FFT 算，从 $O(d^3)$ 降到 $O(d\log d)$。

## 实验说明了什么

模型一个参数都不改，只换最后一步。肾脏肿瘤 KiTS 和肝脏肿瘤 LiTS，骨干是 DeepLabV3+，Dice：

| 切法 | KiTS | LiTS |
|---|---|---|
| 选最大的类 | 61.16 | 47.38 |
| 排队，假设独立 | 63.56 | 49.50 |
| 排队，算上邻居 | 64.07 | 49.88 |

自然图像（UPerNet，逐图 mIoU）：

| 切法 | ADE20K | Cityscapes |
|---|---|---|
| 选最大的类 | 56.94 | 75.66 |
| 假设独立 | 57.67 | 76.17 |
| 算上邻居 | 57.94 | 76.25 |

- **大头来自“换成排队”**，算上邻居再添零点几分。
- 越难的图涨得越多。KiTS 上最差的那一批，Dice 相对提高了 14.37%。
- 老办法 CRF 也用邻居，结果一直比选最大的还低。用上邻居不难，**对着要考的分数用**才有用。

> [!warning] 这里的 mIoU 和别的论文不能比
> 它是每张图先算 IoU，再平均。别的论文是整个数据集加起来再除。所以它的 57.94 不能拿去和 [[papers/semantic-segmentation/Mask2Former|Mask2Former]] 的 47.2 比。

## 再深一层

**$S_{j,\tau}$ 是怎么来的？** 设 $Y_j$ 是真实的 0/1，$\|Y\|_1$ 是目标有多大。选了 $\tau$ 个像素的集合 $A$，那么

$$\mathbb E[D]=\mathbb E\left[\frac{2\sum_{j\in A}Y_j}{\tau+\|Y\|_1}\right]=2\sum_{j\in A}\mathbb E\left[\frac{Y_j}{\tau+\|Y\|_1}\right]$$

期望可以拆进求和里。再用条件期望，只有 $Y_j=1$ 时那一项才不是 0：

$$\mathbb E\left[\frac{Y_j}{\tau+\|Y\|_1}\right]=p_j\;\mathbb E\left[\frac{1}{\tau+\|Y\|_1}\,\Big|\,Y_j=1\right]=S_{j,\tau}$$

固定 $\tau$ 时，总分就是选中的那些 $S_{j,\tau}$ 加起来，当然选最大的 $\tau$ 个。整个证明只用到期望的线性和条件期望，**没有用到独立**。你完全可以自己写出来。

**难的是算。** $\Gamma_j$ 的分布没有现成的式子，作者用了一个近似：

$$\mathbb E\Big[\frac1{\tau+\Gamma_j}\Big]\approx\frac{1}{\tau+\mathbb E[\Gamma_j]},\qquad \mathbb E[\Gamma_j]=\sum_ip_i+\frac{1}{p_j}\sum_i\Sigma_{ij}$$

后一个等式来自协方差的定义 $\mathbb E[Y_iY_j]=p_ip_j+\Sigma_{ij}$，两边除以 $p_j$ 就是。由 Jensen 不等式，$1/x$ 是凸函数，这个近似总是偏小；目标越大，相对波动越小，偏得也越少。

```python
var = p * (1 - p); sd = var.sqrt()                 # H × W
near = fft_conv(sd, gauss(theta))                   # Σ_i sd_i · exp(-距离²/2θ²)
gamma = p.sum() + sd * near / p.clamp_min(1e-6)     # 每个像素一个 E[Γ]
score = lambda tau: p / (tau + gamma)
```

**这篇适合你细读的地方。** 它不用训练大模型，改动只在最后一步；工具是条件期望、协方差、FFT，都是数学系的基本功；而且任何现成的分割模型都能拿来试。

## 没解决的

- 相关性只看离得多远，没用颜色和外观（第 6 节）。隔着一条明显边界的两个像素，也会被当成相关。
- 近似以后“仍然是排队取前几个”，作者说是猜想，没有证明（3.3 节）；迭代什么时候收敛，条件很难在真实数据上验证（附录 D）。
- 一切都建立在概率 $p_j$ 是准的。模型没校准，后面算得再细也会偏。

> [!question]- 自测：θ 取得非常大，会变成什么？
> 所有像素都当成高度相关，不管隔多远。目标的大小波动会变得很大，每个像素的 $\mathbb E[\Gamma_j]$ 都被抬高，邻居和远处的差别也没了。
