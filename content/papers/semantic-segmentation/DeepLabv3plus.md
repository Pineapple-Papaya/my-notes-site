---
title: "DeepLabv3+：隔着格子看，再修边"
description: 空洞卷积看得远，小解码器管边界
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/1802.02611">Encoder-Decoder with Atrous Separable Convolution for Semantic Image Segmentation</a></strong><span>Liang-Chieh Chen、Yukun Zhu、George Papandreou、Florian Schroff、Hartwig Adam</span><small>ECCV 2018，读了正文</small></div>

## 它想解决什么

缩小图片能看得更远，但位置就丢了。能不能不缩小，也看得远？

## 怎么做


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 270" aria-hidden="true" focusable="false"><path class="sk-wash a" style="--k:0" d="M38 87a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M38 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M38 113a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M51 87a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M51 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M51 113a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M64 87a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M64 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:0" d="M64 113a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M34 77.8Q56.1 77 78.4 78.1M78.3 76.9Q78.5 100.1 77.7 121.9M78.1 121.4Q55.9 121.5 34.1 121.8M34 122.2Q33.2 99.9 34.6 76.8"/><path class="sk-wash b" style="--k:1" d="M133 72a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M133 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M133 128a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M161 72a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M161 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M161 128a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M189 72a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M189 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash b" style="--k:1" d="M189 128a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M128.4 62.7Q166.1 64.4 204.4 63.5M202.9 62.5Q202.4 100.1 202.4 137.6M203.8 137.4Q165.9 137.8 128.9 137.3M128.9 137.2Q128.7 99.9 128.3 62.4"/><path class="sk-wash a" style="--k:2" d="M257 50a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M257 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M257 150a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M307 50a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M307 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M307 150a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M357 50a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M357 100a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-wash a" style="--k:2" d="M357 150a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/><path class="sk-ink " pathLength="1" style="--k:2" d="M252.9 41Q312.1 42.8 371.1 41.3M370.9 40.1Q372.8 100.1 371.1 159.8M371.6 159.6Q311.9 159.5 252.1 158.6M253.3 159.6Q255 99.9 252.6 41"/><text class="" x="56" y="184" style="--k:3">间隔小</text><text class="" x="166" y="184" style="--k:3">间隔中</text><text class="" x="312" y="184" style="--k:3">间隔大</text><text class="sk-note" x="184" y="214" style="--k:3">都是 3×3，九个数，看到的范围不同</text><path class="sk-ink sk-a" pathLength="1" style="--k:3" d="M382 100Q398 96 414 100M406.5 94.3Q410.5 97.2 413.4 100M413.9 99.6Q409.9 101.8 406.2 104"/><path class="sk-wash b" style="--k:4" d="M421 76L508 74L509 126L420 127Z"/><path class="sk-ink " pathLength="1" style="--k:4" d="M416.9 72.5Q464.1 72.1 511.6 72.2M510 72Q509.2 100.1 510.8 128.1M510.8 127.9Q463.9 126.7 416.8 128.6M417.5 128.8Q418.6 99.9 418.2 71.4"/><text class="" x="464" y="96" style="--k:5">拼起来</text><text class="sk-soft" x="464" y="118" style="--k:5">放大 4 倍</text><path class="sk-ink sk-a" pathLength="1" style="--k:5" d="M514 100Q527 96 544 100M536.1 94.6Q540.3 97.4 543.5 99.9M543.7 100.2Q539.8 101.7 536.4 103.1"/><path class="sk-wash a" style="--k:6" d="M551 64L626 62L627 138L550 139Z"/><path class="sk-ink sk-bold" pathLength="1" style="--k:6" d="M547 59.9Q588.1 60.4 628.3 59.3M628.2 60Q628.5 100.1 627.6 140.5M628.9 139.4Q587.9 141.5 546.5 139.4M547.5 140.6Q549.5 99.9 548.2 60.2"/><text class="sk-strong" x="588" y="94" style="--k:7">修边</text><text class="sk-soft" x="588" y="118" style="--k:7">再放大</text><path class="sk-ink sk-b" pathLength="1" style="--k:7" d="M588 206Q592 172 588 146M583.9 154.5Q586.2 150.1 587.5 146.2M588.5 145.6Q590.8 149.6 593.5 153"/><text class="" x="538" y="230" style="--k:8">浅层特征，边界还清楚</text></svg></figure>


**空洞卷积**：还是 3×3，九个数，只是把它们隔开。$r$ 是间隔：

$$y[\mathbf i]=\sum_{\mathbf k}x[\mathbf i+r\cdot\mathbf k]\,w[\mathbf k]$$


<div class="np np-seg-atrous" data-play="seg-atrous"><p>这里有一个能动手的小实验，打开网页脚本后就会出现。</p></div>


间隔拉大，看得远了，中间却漏掉很多格。所以要几种间隔一起用，再拼起来，这就是 ASPP。

**小解码器**：先放大 4 倍，和浅层特征拼上，过两层 3×3 卷积，再放大 4 倍。浅层特征先压到 48 个通道，免得盖过深层的判断。

## 实验说明了什么

VOC 2012 验证集，骨干是 ResNet-101：

| 设置 | mIoU | 计算量 |
|---|---|---|
| 不要解码器 | 77.21 | 81B |
| 加上解码器 | 78.85 | 101B |
| 再把特征图加密一倍 | 79.35 | 298B |
| 再加多尺度和翻转 | 80.57 | 5247B |

整张图只涨 1.6。可是**只看边界附近最窄的一条带子，涨了 4.8**，Xception 上涨 5.4。平均分把解码器的功劳藏起来了。

## 再深一层

**隔着格子看，会漏掉谁？** 间隔是 $r$ 的 3×3 卷积，等于一个宽 $2r+1$ 的核，只是大部分位置是 0。

叠很多层以后，最后一格能读到的偏移是各层偏移的和：

$$\Delta=\sum_{\ell} r_\ell\,k_\ell,\qquad k_\ell\in\{-1,0,1\}$$

如果每层的间隔都是 2，$\Delta$ 只能是偶数：再叠多少层，奇数位置永远读不到，图上就会出现棋盘一样的花纹。一般地，**所有 $r_\ell$ 的最大公约数是 $g$，能读到的位置最多只有 $1/g^2$**。所以间隔要错开，比如 1、2、5，公约数是 1。

这是一道很小的数论题，却直接决定了网络怎么搭。

**间隔大到出界，会退化。** 特征图只有 33×33 时，间隔 18 的 3×3，八个外围点常常落在图外，只剩中间一个点，等于 1×1 卷积。所以 ASPP 另外加了一路：整张图取平均，再放大回来。

**可分离卷积省多少？** 普通卷积要 $k^2C_{in}C_{out}$ 次乘法。拆成“每个通道自己卷”和“1×1 混合通道”两步，比例是

$$\frac{k^2C_{in}+C_{in}C_{out}}{k^2C_{in}C_{out}}=\frac1{C_{out}}+\frac1{k^2}$$

3×3、256 个通道时是 0.115，差不多省掉九成。

**为什么只看一条窄带？** 做法是把标注的边界向两边扩几个像素，只在这条带子里算 mIoU。带子越窄，画边的本事看得越清楚。你以后改边界，也该交这张图，不要只交总分。

## 没解决的

作者画出了三种认错的情况（4.3 节）：沙发和椅子分不清，被挡住很多的，和很少见的角度。

> [!question]- 自测：同样多涨 0.5 分，79.35 和 80.57 两行哪种更值？
> 看用在哪里。从 101B 到 298B 涨 0.5；从 298B 到 5247B 涨 1.2，要多花近 18 倍。刷榜会选后者，装在车上只能选前者。
