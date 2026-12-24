---
title: "GKD：想换个城市还好用，别太早看答案"
description: 普通蒸馏会伤泛化，先学通用的，再学任务
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2603.02554">Generalizable Knowledge Distillation from Vision Foundation Models for Semantic Segmentation</a></strong><span>Chonghua Lv、Dong Zhao、Shuang Wang、Dou Quan、Ning Huyan、Nicu Sebe、Zhun Zhong</span><small>CVPR 2026，选读：方法、主表和消融</small></div>

## 它想解决什么

[[papers/semantic-segmentation/DINOv3|DINOv3]] 这样的大骨干跑不动，自然想蒸馏成小的。[[papers/semantic-segmentation/蒸馏重测|蒸馏重测]]说朴素的办法就很好，但那是**在同一个数据集上考**。换一个没见过的城市呢？

作者在游戏画面（GTAV）上训练，去三个真实街景数据集上考，发现普通蒸馏会帮倒忙：

| 学生是 DINOv2-B | 三个街景的平均 mIoU |
|---|---|
| 不蒸馏 | 58.8 |
| 最朴素的蒸馏 | 58.2 |
| Af-DCD | 57.5 |
| ViTKD | 56.7 |
| GKD | 59.8 |

老师明明泛化很好，**这个本事却没有传下来**。

## 怎么做


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 270" aria-hidden="true" focusable="false"><text class="sk-strong" x="320" y="26" style="--k:0">学生要过三关，前两关都不给分割标签</text><path class="sk-wash b" style="--k:0" d="M17 52L198 50L199 154L16 155Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M13.1 48Q107.1 46.4 200.6 47.6M200.2 47Q201.7 102.1 200.1 156.6M200.1 156.2Q106.9 154.2 13.9 156M14.3 157Q16 101.9 14.8 46.9"/><text class="sk-strong" x="107" y="78" style="--k:1">第一关</text><text class="" x="107" y="106" style="--k:1">ImageNet 的图</text><text class="sk-soft" x="107" y="134" style="--k:1">跟老师学特征</text><path class="sk-wash b" style="--k:1" d="M231 52L412 50L413 154L230 155Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M227.6 47.4Q321.1 49.5 414.1 47.8M414.2 47.5Q416 102.1 413.5 156M414.2 156.4Q320.9 155.8 227.9 156.8M227.9 156.1Q229.2 101.9 227.6 46.9"/><text class="sk-strong" x="321" y="78" style="--k:2">第二关</text><text class="" x="321" y="106" style="--k:2">游戏画面 GTAV</text><text class="sk-soft" x="321" y="134" style="--k:2">还是只学特征</text><path class="sk-ink sk-a" pathLength="1" style="--k:2" d="M203 102Q212.5 98 224 102M217.6 96.2Q220.5 99.2 223.5 102.5M223.9 101.8Q219.8 103.6 216.4 104.8"/><path class="sk-wash a" style="--k:3" d="M445 52L626 50L627 154L444 155Z"/><path class="sk-ink sk-bold" pathLength="1" style="--k:3" d="M441.1 47.6Q535.1 48.3 628.3 48.6M627.5 47.6Q626.4 102.1 627.4 156.4M628.2 156.1Q534.9 157.8 441.7 156.5M442.4 156.5Q443.4 101.9 441.9 47.9"/><text class="sk-strong" x="535" y="78" style="--k:4">第三关</text><text class="" x="535" y="106" style="--k:4">同样的游戏画面</text><text class="sk-note" x="535" y="134" style="--k:4">才给标签，学解码器</text><path class="sk-ink sk-a" pathLength="1" style="--k:4" d="M417 102Q426.5 98 438 102M431.5 96.9Q434.5 99.2 437.7 102.7M438 101.8Q433.8 103.6 429.2 106"/><path class="sk-wash b" style="--k:5" d="M30 185L69.67999999999999 183L70.67999999999999 206L29 207Z"/><path class="sk-ink " pathLength="1" style="--k:5" d="M28.7 182.8Q48.9 183.2 69.6 182.2M68.2 182.9Q68.7 195.1 68 207.1M69.5 207.3Q48.7 206.7 28.1 207.7M28.6 207Q28.7 194.9 29 183.1"/><text class="" x="93.67999999999999" y="202" style="--k:6">46.4</text><text class="sk-soft" x="80" y="234" style="--k:6">一起学</text><path class="sk-wash a" style="--k:6" d="M184 185L251.57999999999998 183L252.57999999999998 206L183 207Z"/><path class="sk-ink " pathLength="1" style="--k:6" d="M182.7 182.8Q216.9 184.1 251 182.4M250.9 182.5Q250.2 195.1 250.1 207.8M250.5 206.5Q216.7 208.1 182.6 206.9M183.5 207.9Q183.3 194.9 183.6 183"/><text class="" x="275.58" y="202" style="--k:7">50.9</text><text class="sk-soft" x="234" y="234" style="--k:7">加第二关</text><path class="sk-wash a" style="--k:7" d="M338 185L419.22 183L420.22 206L337 207Z"/><path class="sk-ink " pathLength="1" style="--k:7" d="M336.1 183.4Q377.7 181.9 419.4 183.7M418.6 182Q418.2 195.1 418.5 208.4M418.9 207.4Q377.5 207.2 336.4 207.2M336.8 207.2Q337.1 194.9 337.4 182.2"/><text class="" x="443.22" y="202" style="--k:8">53.1</text><text class="sk-soft" x="388" y="234" style="--k:8">再加第一关</text><path class="sk-wash a" style="--k:8" d="M492 185L579.4200000000001 183L580.4200000000001 206L491 207Z"/><path class="sk-ink " pathLength="1" style="--k:8" d="M490.1 182.9Q534.8 184.7 579.9 183.1M579 182.5Q578.5 195.1 577.9 208.2M578.4 206.9Q534.6 207.1 490.6 207M490.8 206.8Q490.9 194.9 491.6 182.3"/><text class="" x="603.4200000000001" y="202" style="--k:9">54.1</text><text class="sk-soft" x="542" y="234" style="--k:9">全套</text><text class="sk-soft" x="320" y="262" style="--k:9">三个街景平均 mIoU，条从 40 画起</text></svg></figure>


作者认为问题在于，任务损失和蒸馏损失一起训练。学生忙着把游戏画面上的分数做高，学到的是老师在这批图上的答案，不是它看东西的方式。所以拆成三步：

1. 在 ImageNet 上跟老师学特征，和分割无关。学生本来就是大模型预训练出来的，这一步可以省。
2. 在 GTAV 的图上继续跟老师学特征，**还是不给分割标签**。
3. 冻住学生的骨干，再给标签，只训练解码器。

另一个改动是怎么学特征。不要求第 $i$ 块对第 $i$ 块，而是让学生先去老师的特征里查一遍：

$$v'_s=\mathrm{softmax}\big(\phi(v_s)\,v_t^\top\big)\,\varphi(v_s),\qquad L=\|v'_s-v_t\|_2^2$$

也就是用老师的每一处当线索，把学生的特征重新组合起来，再和老师对。

## 实验说明了什么

学生换成弱一些的骨干，差别更大（老师是 DINOv2）：

| 学生 | 不蒸馏 | 普通蒸馏 | GKD |
|---|---|---|---|
| DeiT-B | 44.2 | 49.9 | 57.9 |
| DeiT-S | 37.2 | 46.4 | 54.1 |

拆开看 DeiT-S，一样一样加上去：

| 做到哪 | 平均 mIoU |
|---|---|
| 普通蒸馏，和标签一起训练 | 46.4 |
| 先在 GTAV 的图上只学特征 | 50.9 |
| 前面再加 ImageNet 那一步 | 53.1 |
| 加上新的特征损失和遮小块 | 54.0 |
| 最后把骨干冻住 | 54.1 |

**大头来自“先不看标签”**，占了 6.7 分。新损失不到 1 分，冻不冻住几乎没差别。

只有 1/16 的标注时，DeiT-S 从 35.7 到 51.4。

## 再深一层

**为什么一起训练会伤泛化？** 把总损失写成

$$L=L_{task}(\theta)+\lambda L_{KD}(\theta)$$

在训练集上，有两类特征都能把 $L_{task}$ 做低：一类到哪都管用（轮子是圆的），一类只在游戏里管用（天空总是那种蓝）。后一类常常更容易学，梯度更大，叫**捷径**。标签越早进来，骨干越早往捷径上走。

先不给标签，骨干就先在“到哪都管用”的特征上站稳，后面再来标签，它已经不需要走捷径了。这一段是我的解释，论文说的是把学表示和学任务分开。

**这张表自己提出的问题。** 最后冻住骨干，只从 54.0 到 54.1。[[papers/semantic-segmentation/低秩微调|低秩微调]]里 Rein 那张表对得上：全部放开 61.7，全部冻住 61.1，差得也不多，真正有用的是换一种学法。

读消融时，看到“大头不在名字最响的那一块”，就值得停下来想想。

## 没解决的

作者没有单独写不足。读的时候留意两点：第一步要在 ImageNet 上训练 100 轮，时间不短；考题都是街景，换成医学或遥感怎么样，没有数。

> [!question]- 自测：蒸馏重测说朴素的就很好，这篇说朴素的会帮倒忙，谁对？
> 都对，考的不一样。前者在同一个数据集上训练和考试，后者换了数据集考。引用结论时，条件要一起带走。
