---
title: "FCN：让认图的网络认每个像素"
description: 把全连接层换成卷积，再把浅层接回来
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/1411.4038">Fully Convolutional Networks for Semantic Segmentation</a></strong><span>Jonathan Long、Evan Shelhamer、Trevor Darrell</span><small>CVPR 2015，读了正文和附录 A</small></div>

## 它想解决什么

2014 年的网络很会回答“这张图是什么”，但只给一个答案。要给每个像素一个答案，那时的办法是切成很多小块，一块一块送进去，慢，而且看不到全局。

## 怎么做


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 290" aria-hidden="true" focusable="false"><path class="sk-ink " pathLength="1" style="--k:0" d="M13.4 34.1Q74.1 32.4 134.7 33.9M133.7 33Q133.4 94.1 133.3 155.1M134.4 153.8Q73.9 156.2 13.1 153.8M13.4 154.7Q15.5 93.9 13.6 32.7"/><text class="" x="74" y="24" style="--k:1">原图</text><text class="sk-soft" x="74" y="176" style="--k:1">1</text><path class="sk-wash a" style="--k:1" d="M152 55L232 53L233 134L151 135Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M149.1 52.4Q192.1 50.9 234.8 52.5M233.8 51.5Q234.9 94.1 233.8 136.4M234.3 135.6Q191.9 137.8 150 135.9M150.5 136.1Q148.7 93.9 149.2 50.8"/><path class="sk-ink " pathLength="1" style="--k:2" d="M164.5 52.5Q164.8 94 164.6 136.3M149.5 66.1Q192 65.2 233.2 66.8"/><path class="sk-ink " pathLength="1" style="--k:3" d="M177.9 51.5Q177.9 94 178.1 135.4M150.3 79.7Q192 78.7 234.8 80.4"/><path class="sk-ink " pathLength="1" style="--k:4" d="M191.8 52.1Q192.2 94 191.6 136.5M150.3 94.4Q192 94 233.3 93.8"/><path class="sk-ink " pathLength="1" style="--k:5" d="M205.8 52.3Q207.4 94 206.2 136.5M149.7 107.8Q192 108.9 233.5 108"/><path class="sk-ink " pathLength="1" style="--k:6" d="M219.9 51.7Q221.9 94 219.4 136.8M149.9 121.4Q192 122.7 234.4 122.4"/><text class="" x="192" y="42" style="--k:7">pool3</text><text class="sk-soft" x="192" y="158" style="--k:7">1/8</text><path class="sk-wash b" style="--k:7" d="M264 67L320 65L321 122L263 123Z"/><path class="sk-ink " pathLength="1" style="--k:7" d="M261.4 64.5Q292.1 62.5 323.5 63.5M321.5 63.1Q320.6 94.1 322.2 125.2M322.8 124.5Q291.9 123.7 261.3 124.5M262.3 124.9Q261.7 93.9 261.8 64.1"/><path class="sk-ink " pathLength="1" style="--k:8" d="M277.4 63.6Q276.4 94 277.3 123.6M261.8 79.4Q292 78 322.7 79"/><path class="sk-ink " pathLength="1" style="--k:9" d="M292.6 63.7Q293.1 94 292.8 124.3M261.8 93.9Q292 93.9 322.4 93.6"/><path class="sk-ink " pathLength="1" style="--k:10" d="M307.4 64.1Q305.7 94 307.2 123.3M261.6 108.9Q292 109.6 322.3 109.1"/><text class="" x="292" y="54" style="--k:11">pool4</text><text class="sk-soft" x="292" y="146" style="--k:11">1/16</text><path class="sk-wash a" style="--k:11" d="M358 77L394 75L395 112L357 113Z"/><path class="sk-ink " pathLength="1" style="--k:11" d="M355.6 74.1Q376.1 73.7 396.5 74.1M396.5 73.2Q396.4 94.1 396.6 114.1M396.7 113.7Q375.9 114.8 354.8 114.4M355.9 114Q357 93.9 356 73.5"/><path class="sk-ink " pathLength="1" style="--k:12" d="M375.9 74.2Q375.1 94 376.2 114.5M355.7 93.5Q376 94.3 395.7 93.8"/><text class="" x="376" y="64" style="--k:13">conv7</text><text class="sk-soft" x="376" y="136" style="--k:13">1/32</text><path class="sk-wash a" style="--k:13" d="M48 110L50.2 85.8L54.6 66L65.6 77L78.8 77L89.8 66L94.2 85.8L96.4 110L72.2 118.8L48 110Z"/><path class="sk-ink " pathLength="1" style="--k:13" d="M47.5 110.2Q48.8 97.9 50.7 86M49.8 86Q52.1 75.8 54.1 65.3M54.8 65.9Q59.8 71.8 65.1 76.7M65.3 76.4Q72.2 77.1 78.6 77.3M78.3 77.3Q84.1 71.3 89.3 66M90.2 66.6Q92.4 75.8 94.3 85.5M94.2 85.5Q95.9 97.8 95.7 110.3M95.9 109.4Q84.3 114.3 72 118.8M72.3 118.5Q60.1 114.5 48.8 109.3"/><path class="sk-ink " pathLength="1" style="--k:14" d="M136 94Q142 92 148 94M141.2 88.2Q144.5 91.1 147.8 93.5M147.4 93.9Q143.9 95.9 140.2 96.9M238 94Q247.5 92 259 94M250.9 88.6Q255.4 91.3 259.7 93.3M259.3 94Q254.9 95.8 250.8 97.4M326 94Q340.5 92 353 94M345.5 89Q349.3 91.5 353.4 94.3M353.3 94.3Q349.1 96.2 345.5 97.9"/><text class="sk-note" x="518" y="78" style="--k:15">21 个类的粗分数图</text><text class="sk-soft" x="518" y="104" style="--k:15">每格一个判断</text><path class="sk-ink sk-a" pathLength="1" style="--k:15" d="M400.2 93.9Q411.9 91.7 423.6 90.6"/><path class="sk-ink sk-a" pathLength="1" style="--k:16" d="M376 142Q380 186 376 190M381.1 183.2Q378.7 186.4 376.7 189.6M375.9 189.8Q374.1 185.9 372.3 181.8"/><path class="sk-wash b" style="--k:17" d="M341 198L412 196L413 252L340 253Z"/><path class="sk-ink " pathLength="1" style="--k:17" d="M337.4 194.6Q376.1 195.2 414.2 194.6M414.2 193.3Q414.8 224.1 413.3 254.6M414.5 254.4Q375.9 254.9 337.3 253.5M338.3 255Q336.5 223.9 337.9 192.6"/><text class="sk-strong" x="376" y="218" style="--k:18">32s</text><text class="sk-soft" x="376" y="242" style="--k:18">59.4</text><path class="sk-ink sk-a" pathLength="1" style="--k:18" d="M292 152Q296 181 292 190M297.8 182.8Q294.9 186.5 291.4 189.8M292.1 190.5Q290.1 185.9 288.5 181.7"/><path class="sk-wash a" style="--k:19" d="M257 198L328 196L329 252L256 253Z"/><path class="sk-ink " pathLength="1" style="--k:19" d="M252.9 194.2Q292.1 192.8 330.8 193.9M330.6 192.9Q331.3 224.1 330.6 254.2M330.2 253.7Q291.9 253.1 253 253.5M254.2 255Q254.3 223.9 253.6 194.1"/><text class="sk-strong" x="292" y="218" style="--k:20">16s</text><text class="sk-soft" x="292" y="242" style="--k:20">62.4</text><path class="sk-ink sk-b" pathLength="1" style="--k:20" d="M336 224Q335.5 222 333 224M342.1 224Q337.5 224.3 332.8 224.7M332.8 223.6Q335.5 220.2 338.5 216.4"/><path class="sk-ink sk-a" pathLength="1" style="--k:21" d="M192 164Q196 175 192 190M197.9 183.3Q194.8 186.5 191.9 189.6M191.6 189.5Q190.4 185.8 188.8 181.8"/><path class="sk-wash b" style="--k:22" d="M157 198L228 196L229 252L156 253Z"/><path class="sk-ink " pathLength="1" style="--k:22" d="M153.5 194Q192.1 193 231.5 193.7M230.1 192.9Q228.8 224.1 230 254M230.6 254.2Q191.9 255.2 153.1 254.2M154.5 254.2Q154.2 223.9 154.3 193.4"/><text class="sk-strong" x="192" y="218" style="--k:23">8s</text><text class="sk-soft" x="192" y="242" style="--k:23">62.7</text><path class="sk-ink sk-b" pathLength="1" style="--k:23" d="M250 224Q242.5 222 233 224M241.7 227.3Q237.1 225.8 233.2 224.7M232.7 224.1Q236.6 221.4 239.4 218.9"/><text class="sk-soft" x="536" y="214" style="--k:24">只放大最深一层</text><text class="sk-note" x="536" y="242" style="--k:24">往左一格一格接回浅层</text><text class="sk-soft" x="320" y="282" style="--k:24">VOC 2011 验证集子集，mIoU</text></svg></figure>


**第一步，换掉全连接层。** 全连接层把 7×7 的特征压成一个向量，等于用一个 7×7 的大卷积核扫一次。改写成卷积以后，图多大都能送进去，输出就从一个答案变成一张答案图。

**第二步，放大。** 答案图只有原图的 1/32，用可以学习的上采样放大回来。

**第三步，把浅层接回来。** 深层知道是什么，浅层知道在哪里。先放大 2 倍，加上 pool4 的预测，再放大 2 倍，加上 pool3 的预测。

## 实验说明了什么

| 版本 | mIoU | 读法 |
|---|---|---|
| 只训练最后一层 | 45.4 | 前面的特征也要跟着学 |
| FCN-32s | 59.4 | 一口气放大 32 倍 |
| FCN-16s | 62.4 | 接回 pool4，涨 3.0 |
| FCN-8s | 62.7 | 再接 pool3，只涨 0.3 |

在 VOC 2012 测试集上是 62.2，之前最好的 SDS 是 51.6；一张图从 50 秒降到 175 毫秒。

## 再深一层

**一格能看到多大一块？** 感受野有一条递推式。第 $i$ 层的核宽是 $k_i$，它前面所有层的步长乘起来是 $J_{i-1}$：

$$R_i=R_{i-1}+(k_i-1)\,J_{i-1},\qquad J_i=J_{i-1}\,s_i,\qquad R_0=J_0=1$$

用 VGG16 走一遍，每个池化层的核宽和步长都是 2：

| 走到哪 | 步长 | 感受野 |
|---|---|---|
| pool1 | 2 | 6 |
| pool2 | 4 | 16 |
| pool3 | 8 | 44 |
| pool4 | 16 | 100 |
| pool5 | 32 | 212 |
| 7×7 的 fc6 | 32 | 404 |

最后一格看得到 404 个像素宽，却每隔 32 个像素才答一次。**看得远和答得密是两件事**，后面十年的论文都在同时要这两样。

**整张图训练，等于一次训练很多小块。** 损失是各个位置的和 $\ell(x)=\sum_{ij}\ell'(x_{ij})$，所以整张图的梯度就是所有感受野小块的梯度相加。相邻小块重叠很多，中间结果只算一次，这就是它快的原因。

代价藏在统计里：这一批样本来自同一张图，彼此很像，有效的样本数比像素数少得多。记住这一点，后面讲[[papers/semantic-segmentation/RankSEG|RankSEG]]时会再碰到“挨着的像素不独立”。

```python
# FCN-8s 的三步，s3、s4、s7 是三层各自的 21 类分数图
up = lambda x, k: F.interpolate(x, scale_factor=k, mode="bilinear", align_corners=False)
y = up(s7, 2) + s4      # 1/32 → 1/16
y = up(y, 2) + s3       # 1/16 → 1/8
y = up(y, 8)            # 回到原图大小
```

论文里前两次放大是能学的反卷积，用双线性插值的权重开头。

## 没解决的

- 接到 1/8 那一层以后，再往浅处接几乎不涨（4.2 节）。
- mIoU 量不准画得细不细（附录 A）。把标准答案缩小 8 倍再放大，上限还有 96.4：边界画细了，分数也只动一点点。

> [!question]- 自测：为什么新接上的那一层，权重从 0 开始？
> 一开始它加的是 0，网络和 32s 一模一样。再慢慢学，不会把已经学好的东西弄坏。
