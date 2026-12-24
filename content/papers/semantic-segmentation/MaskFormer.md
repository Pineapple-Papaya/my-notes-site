---
title: "MaskFormer：先圈块，再起名"
description: 从 25 道选择题，变成 3 道
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2107.06278">Per-Pixel Classification is Not All You Need for Semantic Segmentation</a></strong><span>Bowen Cheng、Alexander G. Schwing、Alexander Kirillov</span><small>NeurIPS 2021，读了正文</small></div>

## 它想解决什么

语义分割一直是“给每个像素做选择题”，实例分割却是“圈出每个物体”。两件事明明很像，为什么要用两套方法？

## 怎么做


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 290" aria-hidden="true" focusable="false"><text class="sk-strong" x="140" y="26" style="--k:0">逐个像素问：你是什么？</text><path class="sk-ink " pathLength="1" style="--k:0" d="M59.6 44.3Q140.1 42.9 221.4 44.5M219.7 43.3Q221.1 124.1 220.1 204.5M220.5 203.9Q139.9 203.4 59.9 203.7M60.1 204Q61.2 123.9 60.1 43.6"/><path class="sk-ink " pathLength="1" style="--k:1" d="M92.5 44.5Q90.7 124 92 204.7M60.2 76.1Q140 74.2 219.9 76.5"/><path class="sk-ink " pathLength="1" style="--k:2" d="M124.5 43.9Q122.2 124 123.3 204.7M60.6 107.5Q140 109 219.6 108.5"/><path class="sk-ink " pathLength="1" style="--k:3" d="M155.8 43.6Q156.3 124 155.9 203.3M60.1 140.1Q140 140 220.4 139.9"/><path class="sk-ink " pathLength="1" style="--k:4" d="M187.5 43.5Q188.9 124 187.4 204.5M60.1 172.3Q140 172.2 220.3 172"/><text class="sk-soft" x="76" y="66" style="--k:5">天</text><text class="sk-soft" x="108" y="66" style="--k:5">天</text><text class="sk-soft" x="140" y="66" style="--k:5">天</text><text class="sk-soft" x="172" y="66" style="--k:5">天</text><text class="sk-soft" x="204" y="66" style="--k:5">天</text><text class="sk-soft" x="76" y="98" style="--k:5">天</text><path class="sk-wash a" style="--k:5" d="M93 78L123 76L124 107L92 108Z"/><text class="" x="108" y="98" style="--k:5">猫</text><path class="sk-wash a" style="--k:5" d="M125 78L155 76L156 107L124 108Z"/><text class="" x="140" y="98" style="--k:5">猫</text><text class="sk-soft" x="172" y="98" style="--k:5">天</text><text class="sk-soft" x="204" y="98" style="--k:5">天</text><text class="sk-soft" x="76" y="130" style="--k:5">天</text><path class="sk-wash a" style="--k:5" d="M93 110L123 108L124 139L92 140Z"/><text class="" x="108" y="130" style="--k:5">猫</text><path class="sk-wash a" style="--k:5" d="M125 110L155 108L156 139L124 140Z"/><text class="" x="140" y="130" style="--k:5">猫</text><path class="sk-wash a" style="--k:5" d="M157 110L187 108L188 139L156 140Z"/><text class="" x="172" y="130" style="--k:5">猫</text><text class="sk-soft" x="204" y="130" style="--k:5">天</text><path class="sk-wash b" style="--k:5" d="M61 142L91 140L92 171L60 172Z"/><text class="" x="76" y="162" style="--k:5">草</text><path class="sk-wash a" style="--k:5" d="M93 142L123 140L124 171L92 172Z"/><text class="" x="108" y="162" style="--k:5">猫</text><path class="sk-wash a" style="--k:5" d="M125 142L155 140L156 171L124 172Z"/><text class="" x="140" y="162" style="--k:5">猫</text><path class="sk-wash a" style="--k:5" d="M157 142L187 140L188 171L156 172Z"/><text class="" x="172" y="162" style="--k:5">猫</text><path class="sk-wash b" style="--k:5" d="M189 142L219 140L220 171L188 172Z"/><text class="" x="204" y="162" style="--k:5">草</text><path class="sk-wash b" style="--k:5" d="M61 174L91 172L92 203L60 204Z"/><text class="" x="76" y="194" style="--k:5">草</text><path class="sk-wash b" style="--k:5" d="M93 174L123 172L124 203L92 204Z"/><text class="" x="108" y="194" style="--k:5">草</text><path class="sk-wash b" style="--k:5" d="M125 174L155 172L156 203L124 204Z"/><text class="" x="140" y="194" style="--k:5">草</text><path class="sk-wash b" style="--k:5" d="M157 174L187 172L188 203L156 204Z"/><text class="" x="172" y="194" style="--k:5">草</text><path class="sk-wash b" style="--k:5" d="M189 174L219 172L220 203L188 204Z"/><text class="" x="204" y="194" style="--k:5">草</text><text class="sk-soft" x="140" y="236" style="--k:5">25 个格子，25 道选择题</text><path class="sk-ink sk-b" pathLength="1" style="--k:5" d="M290.4 39.9Q291.4 145 290.1 249.9"/><text class="sk-strong" x="470" y="26" style="--k:6">先圈出几块，再给每块起名</text><path class="sk-ink " pathLength="1" style="--k:6" d="M335.4 59.7Q378.1 59.2 421.4 60.7M419.6 59.8Q420.4 102.1 419.3 144.5M421 143.8Q377.9 146 335.9 144.8M335.7 145Q336.1 101.9 335.5 59.8"/><path class="sk-wash a" style="--k:7" d="M356 120L358 98L362 80L372 90L384 90L394 80L398 98L400 120L378 128L356 120Z"/><path class="sk-ink " pathLength="1" style="--k:7" d="M356.6 119.5Q357.5 109 358.6 98.4M358.4 97.7Q360.2 89.1 361.3 79.5M361.8 80.5Q367.1 84.9 371.6 89.4M371.8 90.2Q378 90.1 384.7 89.3M383.8 89.9Q389.1 85.1 393.3 80.7M393.5 79.8Q396 89 397.2 98.1M397.6 98.1Q399 109 399.3 120.1M400.5 120.2Q389.1 124.2 377.7 128.4M377.8 127.8Q367.1 123.7 355.9 120.7"/><text class="sk-strong" x="378" y="176" style="--k:8">猫</text><path class="sk-ink " pathLength="1" style="--k:8" d="M434.9 60.4Q478.1 58 521.3 59.4M519.9 59.1Q520.4 102.1 520.5 144M520.1 143.8Q477.9 142.9 436 144.6M436.5 144.6Q436.5 101.9 436.3 60"/><path class="sk-wash b" style="--k:9" d="M438 115L518 113L519 142L437 143Z"/><path class="sk-ink " pathLength="1" style="--k:9" d="M436 114.2Q478 112.6 520.6 111.5"/><text class="sk-strong" x="478" y="176" style="--k:10">草</text><path class="sk-ink " pathLength="1" style="--k:10" d="M535.6 60.3Q578.1 59 620.5 60.6M619.7 59.3Q619.1 102.1 620.6 144.7M620.2 144.6Q577.9 145.1 534.7 143.4M536.3 143.8Q535.5 101.9 536.4 59.2"/><path class="sk-wash b" style="--k:11" d="M538 63L618 61L619 112L537 113Z"/><path class="sk-ink " pathLength="1" style="--k:11" d="M535.9 112Q578 114.3 619.4 113.4"/><text class="sk-strong" x="578" y="176" style="--k:12">天</text><text class="sk-soft" x="470" y="208" style="--k:12">一张蒙版配一个名字，三道题</text><text class="sk-note" x="470" y="250" style="--k:12">多出来的那些蒙版，回答「什么都没有」</text></svg></figure>


模型给出 100 对答案，每对是一张蒙版 $m_i$ 和一组类别概率 $p_i$。类别里多一个“什么都没有”。训练时用二分图匹配，给每个真实的块找一对最合适的答案，其余的都去学“什么都没有”。

合起来只要一行：每个像素选得分最高的类。

$$\arg\max_{c}\sum_{i=1}^{N}p_i(c)\cdot m_i[h,w]$$

拖一拖猫那块的分类得分，看它什么时候消失：


<div class="np np-seg-masks" data-play="seg-masks"><p>这里有一个能动手的小实验，打开网页脚本后就会出现。</p></div>


蒙版画得再准，类别得分低了，整块都会没有。记住这个现象，读[[papers/semantic-segmentation/开放词汇卡在哪|开放词汇卡在哪]]时会用上。

## 实验说明了什么

和逐像素分类比，类别越多，赢得越多：

| 数据集 | 类别数 | 涨了 |
|---|---|---|
| Cityscapes | 19 | 0.0 |
| ADE20K | 150 | 2.6 |
| COCO-Stuff | 171 | 2.9 |
| ADE20K-Full | 847 | 3.5 |

一张图里通常只有几个类。逐像素分类要在几百个类里挑，它只要给几块东西起名。

作者还写了波动：R50 是 44.5 ± 0.5，Swin-T 是 46.7 ± 0.7。以后看到“提高 0.5”，先想想这个数。

## 再深一层

**逐像素分类是它的一个特例。** 让 $N$ 等于类别数 $K$，第 $i$ 对答案固定负责第 $i$ 类，也就是 $p_i(c)=\mathbb 1[c=i]$。代回去：

$$\sum_{i}p_i(c)\,m_i[h,w]=m_c[h,w]$$

又变成了“每类一张分数图，逐像素比大小”。所以它没有丢掉什么，只是**放开了“一类一张”这条限制**。

**概率上怎么读这一行？** 可以当成混合模型：先抽一个查询 $i$，再由它决定类别。

$$P(c\mid h,w)=\sum_i P(c\mid i)\,P(i\mid h,w)$$

$p_i(c)$ 是前一项，$m_i$ 归一化以后是后一项。类别只问一次，由整块区域一起回答，等于把几千个像素的证据合起来投一票，方差自然小。

**配对是怎么定的？** 100 个答案对 8 个真实的块，要找总代价最小的一对一：

$$\hat\sigma=\arg\min_\sigma\sum_j\Big[-p_{\sigma(j)}(c_j)+L_{mask}\big(m_{\sigma(j)},m_j^{gt}\big)\Big]$$

这是线性指派问题，用匈牙利算法解，`scipy` 里一行就有。训练早期配对会来回换，同一个查询今天学猫，明天学草，这是它学得慢的一个原因。

“什么都没有”占了九成多的答案，所以它的损失只乘 0.1，不然模型会学成什么都不说。

```python
cls = class_logits.softmax(-1)[..., :-1]          # 扔掉“什么都没有”这一列
seg = torch.einsum("qc,qhw->chw", cls, mask_logits.sigmoid())
pred = seg.argmax(0)
```

第一行把“什么都没有”扔掉了，可它占走的概率没有还回来。[[papers/semantic-segmentation/开放词汇卡在哪|开放词汇卡在哪]]的 9.9 分就丢在这里。

## 没解决的

只有 19 类的 Cityscapes 上，它和逐像素分类打平（4.3 节）。类别越少，这个办法的好处越小。

后来 [[papers/semantic-segmentation/Mask2Former|Mask2Former]] 又指出，它训练慢，也吃显存。

> [!question]- 自测：100 对答案，一张图只有 8 个类，剩下的在干什么？
> 大多数回答“什么都没有”。这个选项对见过的类很有用，对没见过的类却会帮倒忙。
