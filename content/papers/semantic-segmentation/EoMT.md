---
title: "EoMT：骨干够强，后面都能拆"
description: 一件一件拆掉，分数只掉一点，快了四倍
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2503.19108">Your ViT is Secretly an Image Segmentation Model</a></strong><span>Tommie Kerssies、Niccolò Cavagnero、Alexander Hermans、Narges Norouzi、Giuseppe Averta、Bastian Leibe、Gijs Dubbelman、Daan de Geus</span><small>CVPR 2025，读了正文</small></div>

## 它想解决什么

用 ViT 做分割，后面总要接一大套：适配器、像素解码器、多尺度、Transformer 解码器。作者猜，这些都是在补骨干的短处。骨干够强了，就不用补。

## 怎么做

一件一件拆，每拆一件量一次：


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 300" aria-hidden="true" focusable="false"><text class="sk-strong" x="92" y="26" style="--k:0">拆掉了什么</text><text class="sk-strong" x="330" y="26" style="--k:0">全景分割 PQ（从 50 画起）</text><text class="sk-strong" x="560" y="26" style="--k:0">每秒几张</text><text class="" x="92" y="64" style="--k:0">完整的一套</text><path class="sk-wash b" style="--k:0" d="M192 47L376.6 45L377.6 70L191 71Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M189.5 44.3Q282.4 42.5 374.8 44.7M374.8 44Q375 57.6 375 72.1M374.5 71.5Q282.2 72 189.9 70.4M190.3 71.6Q190.4 57.4 189.4 43.9"/><text class="" x="402.6" y="64" style="--k:1">57.1</text><path class="sk-wash b" style="--k:1" d="M450 47L476.68 45L477.68 70L449 71Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M447.9 43.7Q461.4 43.8 475.8 43.8M475.2 43.2Q475.3 57.6 475.4 71.9M475.4 71.1Q461.2 70.9 446.9 71.1M448.4 70.9Q448.3 57.4 448 43.1"/><text class="" x="498.68" y="64" style="--k:2">29</text><text class="" x="92" y="106" style="--k:2">去掉适配器</text><path class="sk-wash b" style="--k:2" d="M192 89L366.20000000000005 87L367.20000000000005 112L191 113Z"/><path class="sk-ink " pathLength="1" style="--k:2" d="M189.9 86.4Q277.2 87.2 364.5 86.6M364.3 85Q363.7 99.6 364.4 113.7M364.4 113.2Q277 111.7 190 112.9M189.7 113.9Q190 99.4 190.1 86"/><text class="" x="392.20000000000005" y="106" style="--k:3">56.7</text><path class="sk-wash b" style="--k:3" d="M450 89L483.12 87L484.12 112L449 113Z"/><path class="sk-ink " pathLength="1" style="--k:3" d="M447.2 85.9Q464.7 86.8 481.4 86.6M481.1 86Q480.5 99.6 481.4 113.8M481.5 113.2Q464.5 113.4 447.4 113.8M448.6 113Q448.6 99.4 447.9 84.8"/><text class="" x="505.12" y="106" style="--k:4">36</text><text class="" x="92" y="148" style="--k:4">去掉像素解码器</text><path class="sk-wash b" style="--k:4" d="M192 131L371.4 129L372.4 154L191 155Z"/><path class="sk-ink " pathLength="1" style="--k:4" d="M189.2 127.7Q279.8 129 369.8 128.7M369 127Q368.8 141.6 369.2 155.4M369.7 155.5Q279.6 155.4 189.3 154.2M189.8 155.1Q190.3 141.4 189.7 127.8"/><text class="" x="397.4" y="148" style="--k:5">56.9</text><path class="sk-wash b" style="--k:5" d="M450 131L506.12 129L507.12 154L449 155Z"/><path class="sk-ink " pathLength="1" style="--k:5" d="M447.1 128.1Q476.2 126.9 505.6 128.4M503.9 127.7Q504.3 141.6 503.8 155.2M505 155.5Q476 154 447.9 155.5M448.5 154.8Q448.1 141.4 448.5 127.7"/><text class="" x="528.12" y="148" style="--k:6">61</text><text class="" x="92" y="190" style="--k:6">去掉多尺度</text><path class="sk-wash b" style="--k:6" d="M192 173L366.20000000000005 171L367.20000000000005 196L191 197Z"/><path class="sk-ink " pathLength="1" style="--k:6" d="M189.9 170Q277.2 169.6 364.3 169.6M364.1 169.4Q363.8 183.6 364.2 197.8M364.6 197.1Q277 196.7 189.1 197M190.6 196.9Q190.1 183.4 189.5 169.4"/><text class="" x="392.20000000000005" y="190" style="--k:7">56.7</text><path class="sk-wash b" style="--k:7" d="M450 173L508.88 171L509.88 196L449 197Z"/><path class="sk-ink " pathLength="1" style="--k:7" d="M446.8 169.6Q477.5 170.7 507.9 170.7M506.7 169.4Q506.2 183.6 507.3 197.6M506.9 196.5Q477.3 197.1 446.6 197.2M447.6 197Q447.4 183.4 448.7 168.8"/><text class="" x="530.88" y="190" style="--k:8">64</text><text class="" x="92" y="232" style="--k:8">去掉解码器</text><path class="sk-wash b" style="--k:8" d="M192 215L353.20000000000005 213L354.20000000000005 238L191 239Z"/><path class="sk-ink " pathLength="1" style="--k:8" d="M189.4 212Q270.7 214.1 352.8 212.7M350.7 211.4Q351.9 225.6 351.5 240.2M352.1 238.6Q270.5 237.4 188.6 238.2M189.6 239.4Q189.7 225.4 190.7 212.2"/><text class="" x="379.20000000000005" y="232" style="--k:9">56.2</text><path class="sk-wash b" style="--k:9" d="M450 215L506.12 213L507.12 238L449 239Z"/><path class="sk-ink " pathLength="1" style="--k:9" d="M447.2 212.4Q476.2 211.6 505.5 211.3M503.8 211.4Q503.6 225.6 504 239M504.4 239Q476 239.2 447.6 239.4M447.8 239.2Q448.1 225.4 448.8 210.9"/><text class="" x="528.12" y="232" style="--k:10">61</text><text class="sk-note" x="92" y="274" style="--k:10">EoMT</text><path class="sk-wash a" style="--k:10" d="M192 257L348 255L349 280L191 281Z"/><path class="sk-ink " pathLength="1" style="--k:10" d="M189.1 254.1Q268.1 253.8 346.1 254.5M345.6 253.7Q346 267.6 346 281.4M346.2 281.4Q267.9 279.7 188.8 281.1M190.5 281Q189.7 267.4 189.7 253.2"/><text class="" x="374" y="274" style="--k:11">56.0</text><path class="sk-wash a" style="--k:11" d="M450 257L567.76 255L568.76 280L449 281Z"/><path class="sk-ink sk-a sk-bold" pathLength="1" style="--k:11" d="M447 254.2Q507 253.7 566.3 253.9M565.7 252.9Q566 267.6 566.6 281.5M566.6 280.7Q506.8 281.1 447 280.5M447.4 281.3Q447.8 267.4 447.4 253.2"/><text class="" x="589.76" y="274" style="--k:12">128</text></svg></figure>


拆到最后，只剩 ViT 自己。做法是把查询当成额外的“词”，在**最后 4 层**和图片的小块一起送进去，出来直接算蒙版。

麻烦在 [[papers/semantic-segmentation/Mask2Former|Mask2Former]] 的遮罩注意力：它要一层一层算蒙版，很慢。EoMT 让遮罩**慢慢退场**：训练开始时每层都用，再从前往后一层层关掉，结束时全关。测试时就不需要它了。

| 遮罩怎么用 | PQ |
|---|---|
| 从不用 | 53.2 |
| 训练时用，测试时突然关掉 | 27.4 |
| 训练中慢慢退场 | 56.0 |

## 实验说明了什么

- Cityscapes：84.2，每秒 25 张；带全套的是 84.5，每秒 7 张。
- ADE20K：58.4，每秒 92 张；带全套的是 58.9，每秒 21 张。

代价藏在小模型里。和带全套的比，掉了多少 PQ：

| 骨干 | g | L | B | S |
|---|---|---|---|---|
| 掉了 | 0.7 | 1.1 | 3.8 | 5.8 |

预训练也一样：DINOv2 掉 1.1，只用 ImageNet-1K 掉 6.1。

## 没解决的

- 骨干越小、预训练越弱，拆掉以后掉得越多（4.2 节）。小模型最需要快，偏偏它拆不得。
- 实例分割比别的任务多掉一点（4.2 节）。

> [!question]- 自测：为什么突然关掉遮罩，会掉到 27.4？
> 训练时每个查询都习惯了别人替它挡住无关的地方。突然撤掉，它从没学过自己找。慢慢撤，才有时间学会。
