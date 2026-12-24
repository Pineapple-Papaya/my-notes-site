---
title: RankSEG：先排队，再看邻居
description: 挨着的像素不独立，切的时候要算进去
group: 怎么算分
order: 2
论文: "On the Relaxation of Conditional Independence Assumption for Image Segmentation"
作者: Zixun Wang、Ben Dai
年份: 2026
发表: 只有 arXiv，没看到发表在哪
链接: https://arxiv.org/abs/2609.38930
读到哪: 读了方法、主表、第 6 节和附录 D
一句话: 不重新训练，只改最后怎么切，把邻居的关联算进去，Dice 就能涨
成绩: ADE20K 逐图 mIoU 57.94（UPerNet，逐张图算再平均）；Cityscapes 逐图 mIoU 76.25（UPerNet，逐张图算再平均）
没解决: 概率和切法：只用了离得多远，没用颜色和外观（第 6 节）；概率和切法：排序的那条结论在近似以后只是猜想，收敛条件也难验证（3.3 节、附录 D）
---

## 它想解决什么

[[算分和切法]]里讲过：考 Dice 时，最好的办法是按概率排队，取前 $\tau$ 个。这条结论靠一个假设：给定图片以后，各个像素互相独立。

可是图像里，挨着的像素明显绑在一起。整块肝脏要么都认对，要么一起认错。放开这个假设，最好的切法会变成什么样？

## 怎么做

**第一步，看公式怎么变。** 对每个像素 $j$，不再只看概率 $p_j$，而是看

$$S_{j,\tau}=p_j\cdot\mathbb E\left[\frac{1}{\tau+\Gamma_j}\right]$$

$\Gamma_j$ 是**已知 $j$ 真的是目标时，整个目标有多大**。取 $S_{j,\tau}$ 最大的前 $\tau$ 个，再选最好的 $\tau$。

如果独立，$\Gamma_j$ 对谁都差不多，排序就退回到按 $p_j$ 排。不独立时，它会区别对待：

{{fig:seg-rank}}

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
> 它是每张图先算 IoU，再平均。别的论文是整个数据集加起来再除。所以它的 57.94 不能拿去和 [[Mask2Former]] 的 47.2 比。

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
