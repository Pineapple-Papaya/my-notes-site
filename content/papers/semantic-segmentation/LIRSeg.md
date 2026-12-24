---
title: "LIRSeg：想，但不说出来"
description: 用四个学出来的词，代替一长串推理
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2609.30783">Skip the Talk, Re-Focus on Vision: Latent Reasoning for Reasoning Segmentation in Multimodal Large Language Models</a></strong><span>Tianhang Guo、Yulin He、Wei Chen、Wenjuan Zhou、Yuhang Li、Xinbiao Gan</span><small>只有 arXiv，没看到发表在哪，读了全文</small></div>

## 它想解决什么

[[papers/semantic-segmentation/SAM 3|SAM 3]] 听得懂“黄色校车”，听不懂“这张图里哪样东西能挡雨”。后一种要先推理。[[papers/semantic-segmentation/GRPO|GRPO]] 里讲的 Seg-Zero 让语言模型先写一段推理，再指出位置。

作者发现，写出来的推理会**帮倒忙**：句子里提到的别的东西（“旁边还有一只马桶”）会把注意力引过去，等到要指位置时，反而不看图了。

## 怎么做


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 280" aria-hidden="true" focusable="false"><text class="sk-strong" x="96" y="40" style="--k:0">写出来</text><path class="sk-wash b" style="--k:0" d="M163 22L458 20L459 108L162 109Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M159.6 18.1Q310.1 18.3 460.2 18.5M459.8 17Q459.6 64.1 460.5 110.6M460.3 110.3Q309.9 112.2 159 109.4M160.4 109.9Q159.9 63.9 160.6 17.8"/><path class="sk-ink " pathLength="1" style="--k:1" d="M173.5 36.1Q181 36 188 35.2"/><path class="sk-ink " pathLength="1" style="--k:2" d="M204.8 35.5Q214.5 35.7 224.3 36.1"/><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:3" d="M236.5 35.5Q243.5 35.9 250.5 36.2"/><path class="sk-ink " pathLength="1" style="--k:4" d="M266.5 36.5Q277 35.8 287.7 36.7"/><path class="sk-ink " pathLength="1" style="--k:5" d="M298.2 35.5Q306 36.1 313.9 35.5"/><path class="sk-ink " pathLength="1" style="--k:6" d="M329.1 36.4Q339.5 36.3 349.7 36.6"/><path class="sk-ink " pathLength="1" style="--k:7" d="M360.2 35.5Q368.5 36.3 377.3 36"/><path class="sk-ink " pathLength="1" style="--k:8" d="M390.5 36.3Q402 35.8 412.5 36.5"/><path class="sk-ink " pathLength="1" style="--k:9" d="M421.4 36.5Q431 36.3 439.6 36.8"/><path class="sk-ink " pathLength="1" style="--k:10" d="M174.5 56.2Q182.5 55.7 190.4 56"/><path class="sk-ink " pathLength="1" style="--k:11" d="M205.1 56.1Q216 55.8 226.7 56.5"/><path class="sk-ink " pathLength="1" style="--k:12" d="M235.6 56.2Q245 56.2 253.6 56.7"/><path class="sk-ink " pathLength="1" style="--k:13" d="M266.7 56.2Q274 56.1 281.6 56.8"/><path class="sk-ink " pathLength="1" style="--k:14" d="M298.3 56.6Q307.5 56.2 316.8 55.2"/><path class="sk-ink " pathLength="1" style="--k:15" d="M328.7 55.6Q336.5 55.7 343.2 56.4"/><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:16" d="M360.2 56Q370 56.3 380.4 56.2"/><path class="sk-ink " pathLength="1" style="--k:17" d="M391.5 56.4Q399 56.3 407.6 56.7"/><path class="sk-ink " pathLength="1" style="--k:18" d="M422 55.7Q432.5 55.9 443.2 56.5"/><path class="sk-ink " pathLength="1" style="--k:19" d="M174.5 75.5Q184 76.5 193.5 76"/><path class="sk-ink " pathLength="1" style="--k:20" d="M205 76.2Q213 75.7 220.3 76.2"/><path class="sk-ink " pathLength="1" style="--k:21" d="M235.4 76.1Q246.5 76.5 256.5 75.9"/><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:22" d="M267.2 75.7Q275.5 76.3 284.3 76.7"/><path class="sk-ink " pathLength="1" style="--k:23" d="M298.2 76.5Q309 75.9 320.4 76.3"/><path class="sk-ink " pathLength="1" style="--k:24" d="M329.1 76Q338 76.2 346.5 76.7"/><path class="sk-ink " pathLength="1" style="--k:25" d="M359.9 75.7Q367 75.8 374 75.9"/><path class="sk-ink " pathLength="1" style="--k:26" d="M391.3 75.9Q400.5 76.2 410.6 75.7"/><path class="sk-ink " pathLength="1" style="--k:27" d="M421.6 76.2Q429.5 75.8 437 76.3"/><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:28" d="M173.6 95.8Q181 95.8 188.2 96.8"/><path class="sk-ink " pathLength="1" style="--k:29" d="M204.5 96.4Q214.5 96.3 223.5 95.4"/><path class="sk-ink " pathLength="1" style="--k:30" d="M235.5 95.5Q243.5 96.2 250.8 96.5"/><path class="sk-ink " pathLength="1" style="--k:31" d="M267.4 95.7Q277 96.3 287.1 95.7"/><path class="sk-ink " pathLength="1" style="--k:32" d="M297.6 96.6Q306 96.4 314.5 95.4"/><path class="sk-ink " pathLength="1" style="--k:33" d="M328.5 95.4Q339.5 95.5 350.2 95.7"/><path class="sk-ink " pathLength="1" style="--k:34" d="M360.5 96.3Q368.5 95.9 376.9 95.3"/><path class="sk-ink sk-b sk-bold" pathLength="1" style="--k:35" d="M390.4 95.9Q402 95.5 413 96"/><path class="sk-ink " pathLength="1" style="--k:36" d="M422.2 95.6Q431 95.6 440.3 96"/><text class="sk-soft" x="96" y="70" style="--k:37">约 65 个词</text><path class="sk-ink " pathLength="1" style="--k:37" d="M464 64Q484 60 504 64M497.1 59.3Q500.3 61.4 504.2 63.7M504 64.2Q499.9 65.9 496.5 67.7"/><text class="" x="568" y="56" style="--k:38">注意力被</text><text class="sk-note" x="568" y="82" style="--k:38">带跑了</text><path class="sk-ink " pathLength="1" style="--k:38" d="M13.7 131.5Q320 133.3 626.3 131.8"/><text class="sk-strong" x="96" y="184" style="--k:39">不写出来</text><text class="sk-soft" x="96" y="214" style="--k:39">4 个草稿格</text><path class="sk-wash a" style="--k:39" d="M175 172L208 170L209 210L174 211Z"/><path class="sk-ink sk-a" pathLength="1" style="--k:39" d="M171.4 167.5Q191.1 167.9 211.2 167.6M210.5 167.9Q210.9 190.1 209.9 212.4M210.8 212.4Q190.9 211.4 170.7 212.5M172.6 212.8Q172.3 189.9 172.6 166.7"/><path class="sk-wash a" style="--k:40" d="M223 172L256 170L257 210L222 211Z"/><path class="sk-ink sk-a" pathLength="1" style="--k:40" d="M219.5 167.6Q239.1 168.3 258.4 168.3M258.4 167.4Q257.3 190.1 258.2 211.9M258 212.3Q238.9 211.3 220.1 211.9M220.1 211.8Q219.7 189.9 220.6 167.4"/><path class="sk-wash a" style="--k:41" d="M271 172L304 170L305 210L270 211Z"/><path class="sk-ink sk-a" pathLength="1" style="--k:41" d="M267.4 168.5Q287.1 167.8 306.7 167.3M305.4 167.3Q305.1 190.1 305.6 212.7M307.1 211.7Q286.9 211.5 266.6 212.6M268 212.1Q267 189.9 268 167"/><path class="sk-wash a" style="--k:42" d="M319 172L352 170L353 210L318 211Z"/><path class="sk-ink sk-a" pathLength="1" style="--k:42" d="M315 168Q335.1 168.2 355 168.5M354.2 167.7Q354.4 190.1 354 212.1M354.8 211.9Q334.9 211.8 315 212.5M316 212Q316.9 189.9 316.6 168"/><path class="sk-ink sk-a" pathLength="1" style="--k:43" d="M364 190Q380 186 396 190M389 184.2Q392.2 187.5 396.1 190.5M396.4 190.4Q391.9 191.9 387.7 193.3"/><path class="sk-ink " pathLength="1" style="--k:44" d="M399.5 159.5Q446.1 159.7 492 160.5M492.4 159.1Q492.1 190.1 491.7 220.2M493.1 219.6Q445.9 219.4 398.9 220.7M399.8 219.9Q400.4 189.9 400.5 159.9"/><text class="" x="446" y="186" style="--k:45">“伞”</text><text class="sk-soft" x="446" y="210" style="--k:45">和一个框</text><path class="sk-ink sk-a" pathLength="1" style="--k:45" d="M496 190Q510 186 524 190M517.1 184.7Q520.4 187.3 523.9 190.4M524.5 190Q519.9 192 515.2 194.3"/><path class="sk-wash a" style="--k:46" d="M530 196Q576 128 622 196Z"/><path class="sk-ink " pathLength="1" style="--k:46" d="M530 196Q576 108 622 196M530.6 196.4Q576 194.9 621.9 196.4M575.4 195.6Q576.7 211 576.1 225.8M576 226Q585 246 590 226"/><text class="sk-note" x="300" y="256" style="--k:47">推理的结果装在隐藏状态里，没变成字</text></svg></figure>


不写推理了。给模型的词表里加 4 个新词，没有意思，只当成**草稿纸**：模型先吐出这 4 个词，它们的隐藏状态装着推理的结果，后面再说出目标的名字和框，交给 SAM 3 去画。

训练分两步：

1. **先对准图。** 直接用强化学习，新词是随机的，什么也学不到。所以先用蒙版教一遍：最后一个新词的状态 $h$ 和每个小块 $P$ 点积，得到一张热图，要和标准蒙版一致：$s=hP^\top$。
2. **再用 GRPO。** 奖励是四项相加：按说出的名字画出来的蒙版 IoU，框的 IoU，名字够不够短，格式对不对。

## 实验说明了什么

ReasonSeg 测试集，都用 Qwen2.5-VL-7B 加 SAM 3：

| 方法 | 推理用了多少词 | gIoU | cIoU |
|---|---|---|---|
| VisionReasoner | 64.7 | 65.5 | 59.2 |
| DR²Seg | 30.7 | 66.5 | 61.7 |
| LIRSeg | 4 | 70.4 | 63.8 |

- 每题从 0.783 秒降到 0.512 秒。
- 把题按难易分两半，难的多涨 8.9，容易的多涨 3.1。
- 简单直接的题（RefCOCO）上并不占优：78.7，Seg-Zero 是 80.3。

用几个词最好？

| 几个词 | 0 | 1 | 2 | 4 | 8 |
|---|---|---|---|---|---|
| gIoU | 67.6 | 69.1 | 69.5 | 71.7 | 68.1 |

一个都不用，也有 67.6，已经超过写推理的 65.8（验证集）。**很大一部分提高来自“别写了”，不是来自“四个词”。**

## 再深一层

论文里有三个小机关，每一个都能搬到别处用。

**一，只学两头。** 新词刚加进来，16 遍回答几乎一样，得分挤在一起，标准分都在 0 附近，全是噪声。它只留最好的 4 个和最差的 4 个，中间的扔掉。代价是估计变得有偏，换来信号更强。

**二，两个梯度打架，就投影掉一个。** 一部分词管“找得准”，梯度是 $g_{exp}$；一部分词管“格式对”，梯度是 $g_{sta}$。两个方向常常相反。保留前一个，后一个只留和它垂直的部分：

$$g_{sta}^{\perp}=g_{sta}-\frac{\langle g_{sta},g_{exp}\rangle}{\|g_{exp}\|^2}\,g_{exp}$$

这就是 Gram–Schmidt 正交化的一步。[[papers/semantic-segmentation/INSID3|INSID3]] 擦掉位置，用的也是同一招。

**三，别让四个词变成一个词。** 惩罚它们之间的平均余弦相似度，超过门槛才罚。去掉这一项掉得最多，71.7 到 68.2。

**信息论那一段要怎么读？** 目标蒙版 $M$、隐藏状态 $Z$、写出来的文字 $T$，文字是由隐藏状态生成的，所以 $M-Z-T$ 是马尔可夫链。由**数据处理不等式**：

$$I(M;T)\le I(M;Z)$$

意思是，写成文字只会丢信息，不会多出来。这个不等式没有问题，但它没有说明为什么 4 个词就够，也没有保证 $Z$ 里真的装了有用的东西。作者自己也写了，它只是动机，不是证明。

> [!tip] 学会分辨两种公式
> 一种是方法真的在算的，删掉就跑不了；一种是用来讲道理的。读论文时在旁边标一下，写论文时也要诚实地分开。

## 没解决的

作者没有单独写不足。读的时候留意：题目只有几百道，验证集一共 200 题，差两三分可能只是几道题；想错了也没法看它是怎么想的。

> [!question]- 自测：验证集只有 200 题，提高 5.9 分算不算可靠？
> 要看每题的得分波动有多大。同一批题上两个模型各答一遍，应该逐题相减，再对这 200 个差做检验，比只比两个平均数有力得多。论文没有给这个数。
