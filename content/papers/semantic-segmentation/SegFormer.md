---
title: "SegFormer：重活给编码器，解码器越简单越好"
description: 分层的 Transformer，加几层 MLP
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2105.15203">SegFormer: Simple and Efficient Design for Semantic Segmentation with Transformers</a></strong><span>Enze Xie、Wenhai Wang、Zhiding Yu、Anima Anandkumar、Jose M. Alvarez、Ping Luo</span><small>NeurIPS 2021，读了正文</small></div>

## 它想解决什么

第一批用 Transformer 做分割的模型又大又慢，而且测试图片换个大小，分数就掉。

## 怎么做


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 280" aria-hidden="true" focusable="false"><path class="sk-wash a" style="--k:0" d="M15 8L138 6L139 130L14 131Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M11.6 4.4Q76.1 3.8 141.6 4.4M140.1 4.1Q138.6 68.1 140 133.3M140.6 131.4Q75.9 133.1 11.2 132.6M12.5 131.8Q11.8 67.9 11.5 3.8"/><text class="" x="76" y="154" style="--k:1">1/4</text><text class="sk-soft" x="76" y="180" style="--k:1">看细节</text><path class="sk-ink sk-a" pathLength="1" style="--k:1" d="M76 190Q80 199 76 212M81.4 204.4Q78.6 208.3 75.8 212.1M76.2 212Q74.4 207.8 71.9 203.8"/><path class="sk-wash b" style="--k:2" d="M165 44L252 42L253 130L164 131Z"/><path class="sk-ink " pathLength="1" style="--k:2" d="M161.4 40.1Q208.1 39.6 254.7 40.6M254.3 39.4Q253.5 86.1 253.6 132.9M254.6 132.1Q207.9 132.1 161.9 132.3M161.9 132.4Q160.5 85.9 162.5 39.5"/><text class="" x="208" y="154" style="--k:3">1/8</text><path class="sk-ink sk-a" pathLength="1" style="--k:3" d="M208 164Q212 212 208 212M213.9 205.4Q210.8 208.5 208.2 212.3M207.5 212.4Q206.3 207.8 204.9 204"/><path class="sk-wash a" style="--k:4" d="M279 74L336 72L337 130L278 131Z"/><path class="sk-ink " pathLength="1" style="--k:4" d="M275.2 70.5Q307.1 69.8 339.2 69.9M338.3 69.9Q336.5 101.1 338.1 131.8M338 131.6Q306.9 131.1 274.6 131.6M276.1 132.1Q276.1 100.9 275.3 69.7"/><text class="" x="307" y="154" style="--k:5">1/16</text><path class="sk-ink sk-a" pathLength="1" style="--k:5" d="M307 164Q311 212 307 212M313 205.4Q309.6 208.3 307.5 212.2M306.7 211.6Q305.4 207.8 304.4 204.4"/><path class="sk-wash b" style="--k:6" d="M363 100L394 98L395 130L362 131Z"/><path class="sk-ink " pathLength="1" style="--k:6" d="M359.3 95.5Q378.1 95.5 396.9 95.8M395.9 95.3Q395.8 114.1 395.6 132.3M396.8 132.6Q377.9 131.3 358.9 132.4M360.6 132.6Q359.5 113.9 359.5 94.9"/><text class="" x="378" y="154" style="--k:7">1/32</text><text class="sk-soft" x="378" y="180" style="--k:7">看全局</text><path class="sk-ink sk-a" pathLength="1" style="--k:7" d="M378 190Q382 199 378 212M383.7 204.6Q380.8 208.4 378.7 211.7M377.7 212.5Q376.3 207.8 374.9 202.9"/><path class="sk-wash b" style="--k:8" d="M15 220L395 218L396 257L14 258Z"/><path class="sk-ink " pathLength="1" style="--k:8" d="M11.8 215.8Q205.1 214 398.3 216.1M397.8 215.1Q397.8 238.1 397.3 260.6M398.6 260.2Q204.9 260.1 11.5 260.7M12.2 259.9Q12.9 237.9 11.6 215.6"/><text class="" x="205" y="244" style="--k:9">变成一样宽，一样大，叠在一起</text><path class="sk-ink sk-a" pathLength="1" style="--k:9" d="M402 238Q420 234 438 238M430.5 232.9Q434.2 235.6 438.2 237.6M437.9 238.5Q433.9 239.9 429.3 241.3"/><path class="sk-wash a" style="--k:10" d="M445 216L624 214L625 262L444 263Z"/><path class="sk-ink sk-bold" pathLength="1" style="--k:10" d="M441.4 211.6Q534.1 214.3 627.4 212.1M625.9 210.9Q625.8 238.1 625.7 264.5M627.1 264.4Q533.9 261.9 441 263.4M442.1 264.2Q441.5 237.9 441.4 212.1"/><text class="sk-strong" x="534" y="244" style="--k:11">两层 MLP，出结果</text><text class="sk-note" x="518" y="56" style="--k:11">编码器：干重活</text><text class="sk-soft" x="518" y="84" style="--k:11">Transformer，四个阶段</text><text class="sk-note" x="518" y="176" style="--k:11">解码器：几乎不用力</text></svg></figure>


**分四个阶段**，像 CNN 一样，从 1/4 到 1/32，粗的细的都有。

**注意力省着算**：每个像素和所有像素比，要 $O(N^2)$。先把被比的那一边缩短 $R$ 倍，就只要 $O(N^2/R)$。四个阶段的 $R$ 是 64、16、4、1，图越大省得越多。

**不要位置编码**：位置编码的长度是固定的，图片换了大小就得拉伸。它在前馈层里塞一个 3×3 卷积，让网络从邻居那里知道自己在哪。

**解码器只有 MLP**：四层特征变成一样宽、一样大，叠起来，两层 MLP 出结果。

## 实验说明了什么

换个测试大小，看谁掉得多（Cityscapes）：

| | 768×768 | 1024×2048 | 掉了 |
|---|---|---|---|
| 位置编码 | 77.3 | 74.0 | 3.3 |
| 塞卷积 | 80.5 | 79.8 | 0.7 |

同一个 MLP 解码器，换编码器（ADE20K，训练 4 万步）：ResNet-50 只有 34.7，MiT-B2 有 45.4。简单的解码器能用，**是因为编码器已经看得够远**。只用最深一层是 43.1，四层都用才到 45.4。

图片加噪声时差别更大：论文说高斯噪声下，相对提升最高到 588%。

## 再深一层

**省算力，算给你看。** 图是 512×512，第一阶段缩小 4 倍，有 $N=128^2=16384$ 个小块。

- 每个和每个比：$N^2\approx2.7$ 亿个分数。
- 被比的那边缩短 64 倍：$N\times256\approx420$ 万个分数。

缩短的办法是一个步长 8 的卷积，$8\times8=64$。所以提问的一边仍然是每个像素，**被查的那边变成了 256 个小区域的摘要**。这和统计里先分箱、再做加权平均是一个意思，见[[papers/semantic-segmentation/注意力|注意力]]。

**没有位置编码，网络怎么知道自己在哪？** 靠补边的 0。一个全是 1 的图，用全 1 的 3×3 核卷一次：

| 位置 | 结果 |
|---|---|
| 中间 | 9 |
| 边上 | 6 |
| 角上 | 4 |

输入处处一样，输出却泄露了离边多远。多叠几层，这个信号会往里传。图变大，它也跟着变，不需要拉伸任何表格。

**解码器真的只有这些：**

```python
def head(feats):                       # 四层，1/4 到 1/32
    h, w = feats[0].shape[-2:]
    xs = [F.interpolate(proj[i](x), (h, w), mode="bilinear") for i, x in enumerate(feats)]
    return classify(fuse(torch.cat(xs, 1)))   # proj、fuse、classify 都是 1×1 卷积
```

**实验里值得学的一招。** 作者没有只说“解码器简单也行”，而是把同一个解码器接到 ResNet 后面，看它掉到 34.7。先说清楚**什么时候不行**，再说行，别人才信你的解释。

## 没解决的

- 最小的 B0 有 370 万参数。能不能放进只有 100k 内存的芯片，作者说还不清楚（第 5 节）。
- 这个简单的解码器接在 CNN 后面不好用（3.2 节）。它能省，前提是编码器强。[[papers/semantic-segmentation/EoMT|EoMT]] 后来把这句话推得更远。

> [!question]- 自测：主表里 B5 写的是 51.8。拿它和别人单尺度的分数比，公平吗？
> 不公平，51.8 是多尺度测试。同一个模型单尺度是 51.0，差了 0.8，比很多论文声称的提高还大。
