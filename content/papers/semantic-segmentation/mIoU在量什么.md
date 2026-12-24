---
title: "mIoU 在量什么"
description: 自己画一遍，看分数怎么变
---

几乎每篇论文都用 mIoU 比高低。先弄懂它，才知道它看不见什么。


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 250" aria-hidden="true" focusable="false"><path class="sk-wash a" style="--k:0" d="M42 53L192 51L193 172L41 173Z"/><path class="sk-wash b" style="--k:0" d="M112 93L262 91L263 212L111 213Z"/><path class="sk-ink sk-a" pathLength="1" style="--k:0" d="M39.5 49.8Q116.1 48.5 192.9 49.7M192.2 49.6Q190.2 111.1 192.7 173M192.8 172.6Q115.9 174.2 38.8 172.4M39.8 172.8Q40.9 110.9 40.7 48.7"/><path class="sk-ink sk-b" pathLength="1" style="--k:1" d="M109.4 89.5Q186.1 88 262.9 89.2M261.8 89.6Q263.7 151.1 261.8 212.9M262.7 211.7Q185.9 211.8 109.7 212.1M110.1 212.6Q111.9 150.9 110.4 90"/><text class="sk-note" x="90" y="38" style="--k:2">标准答案</text><text class="" x="214" y="236" style="--k:2">模型画的</text><text class="sk-strong" x="150" y="136" style="--k:2">交</text><text class="sk-strong" x="330" y="112" style="--k:2">IoU</text><text class="" x="368" y="112" style="--k:2">=</text><path class="sk-wash a" style="--k:2" d="M438 53L518 51L519 98L437 99Z"/><path class="sk-wash b" style="--k:2" d="M438 53L518 51L519 98L437 99Z"/><path class="sk-ink " pathLength="1" style="--k:2" d="M436 49.7Q477.1 48.5 518.5 50.7M517.9 49.5Q518.2 74.1 518.1 98.7M518.8 98.2Q476.9 96.6 435 97.2M436.3 98.3Q435.6 73.9 436.5 49.1"/><text class="" x="560" y="82" style="--k:3">交</text><path class="sk-ink " pathLength="1" style="--k:3" d="M391.5 114.3Q496 113.7 600.7 113.6"/><path class="sk-wash a" style="--k:4" d="M414 132H500V152H542V204H450V184H414Z"/><path class="sk-ink " pathLength="1" style="--k:4" d="M414.5 132.3Q457 133.6 500.3 132.7M499.9 132.1Q500 142 500 152.5M500.3 152.2Q521 152.5 541.6 152.7M541.9 151.4Q542.3 178 542.6 203.5M542.6 203.8Q496 205.3 450.8 203.7M450.2 204.5Q450.2 194 449.6 183.9M449.8 183.6Q432 183.9 413.4 184.6M413.5 184.4Q413.4 158 413.5 131.6"/><text class="" x="580" y="174" style="--k:5">并</text></svg></figure>


一个类的 IoU，是“画对的部分”除以“你画的和答案合起来的部分”。每个类各算一个，再取平均，就是 mIoU：

$$\mathrm{IoU}_c=\frac{TP_c}{TP_c+FP_c+FN_c},\qquad \mathrm{mIoU}=\frac1C\sum_{c=1}^{C}\mathrm{IoU}_c$$

## 动手画

粗线是标准答案。在格子上按住拖动来涂，再点一下已经涂过的地方就擦掉。


<div class="np np-seg-iou" data-play="seg-iou"><p>这里有一个能动手的小实验，打开网页脚本后就会出现。</p></div>


先点「全当背景」：一只猫都没画出来，像素准确率还有七成。所以大家不看准确率，看 mIoU。

再点「多画一圈」：只多了一圈，猫的 IoU 就掉到一半左右。**东西越小，边上差一点就越要命。**

## 它看不见边界

把标准答案缩小，再放大回来，等于一个“什么都认对，只是画得粗”的模型。


<div class="np np-seg-coarse" data-play="seg-coarse"><p>这里有一个能动手的小实验，打开网页脚本后就会出现。</p></div>


拖到 8 × 8：尾巴没了，边也成了锯齿，整张图的 mIoU 还有九成；只看边界附近，只剩一半。

[[papers/semantic-segmentation/FCN|FCN]] 的附录在真实数据上算过同一件事：缩小 8 倍，上限还有 96.4；缩小 32 倍，还有 86.1。

## 再深一层

**mIoU 和 Dice 是什么关系？** 医学图像爱用 Dice：$D=2TP/(2TP+FP+FN)$。同一次预测里，两者一一对应：

$$D=\frac{2J}{1+J},\qquad J=\frac{D}{2-D}$$

只有一张图时，谁高谁低排名完全一样。可是一求平均就不一定了，因为这个函数是弯的。两张图的 IoU 是 0.2 和 0.8，平均 0.50；另一种方法是 0.45 和 0.5，平均 0.475，IoU 低。换算成 Dice，前者平均 0.61，后者 0.64，反过来了。

**先加总再除，还是先除再平均？** 语义分割的惯例是把整个数据集的 $TP$、$FP$、$FN$ 先加起来，再除。大物体像素多，小物体几乎说不上话。另一种是每张图各算一个 IoU，再平均，每张图一样重。

同一个模型，这两种数能差好几分，不能放在一张表里比。[[papers/semantic-segmentation/RankSEG|RankSEG]]用的是后一种，读的时候要留意。

**它能不能直接当损失？** 不能。$TP$ 数的是整数个像素，几乎处处导数是 0。所以大家用别的损失训练，再用 mIoU 打分，**练的和考的不是一件事**。中间这条缝有多大、怎么补，看[[papers/semantic-segmentation/算分和切法|算分和切法]]。

> [!question]- 自测：一篇论文说“mIoU 只掉了 0.3，所以画得一样好”。你会追问什么？
> 边界和小物体掉了多少。0.3 分可以全都藏在边上。

资料：[FCN 论文附录 A](https://arxiv.org/abs/1411.4038)
