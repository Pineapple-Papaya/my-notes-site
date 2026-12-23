---
title: DeepLabv3+：隔着格子看，再修边
description: 空洞卷积看得远，小解码器管边界
group: 打底
order: 3
论文: "Encoder-Decoder with Atrous Separable Convolution for Semantic Image Segmentation"
作者: Liang-Chieh Chen、Yukun Zhu、George Papandreou、Florian Schroff、Hartwig Adam
年份: 2018
发表: ECCV 2018
链接: https://arxiv.org/abs/1802.02611
读到哪: 读了正文
一句话: 几种间隔的卷积一起看，再用浅层特征把边修清楚
成绩: VOC 2012 测试集 87.8（Xception，没用 JFT）；Cityscapes 测试集 82.1（Xception）
没解决: 难认的东西：沙发和椅子分不清，挡住很多的和少见角度的也不行（4.3 节）
---

## 它想解决什么

缩小图片能看得更远，但位置就丢了。能不能不缩小，也看得远？

## 怎么做

{{fig:seg-aspp}}

**空洞卷积**：还是 3×3，九个数，只是把它们隔开。$r$ 是间隔：

$$y[\mathbf i]=\sum_{\mathbf k}x[\mathbf i+r\cdot\mathbf k]\,w[\mathbf k]$$

{{play:seg-atrous}}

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

## 没解决的

作者画出了三种认错的情况（4.3 节）：沙发和椅子分不清，被挡住很多的，和很少见的角度。

> [!question]- 自测：同样多涨 0.5 分，79.35 和 80.57 两行哪种更值？
> 看用在哪里。从 101B 到 298B 涨 0.5；从 298B 到 5247B 涨 1.2，要多花近 18 倍。刷榜会选后者，装在车上只能选前者。
