---
title: "INSID3：给一张样例，一点不训练"
description: 先擦掉位置的味道，再去找一样的东西
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2603.28480">INSID3: Training-Free In-Context Segmentation with DINOv3</a></strong><span>Claudia Cuttano、Gabriele Trivigno、Christoph Reich、Daniel Cremers、Carlo Masone、Stefan Roth</span><small>CVPR 2026，选读：方法、主表、消融、附录 A 和 F</small></div>

## 它想解决什么

有些东西说不清，比如某种零件上的划痕。那就给一张样例和它的蒙版，让模型在新图里找一样的。

以前要把几个大模型拼起来，比如 DINOv2 负责找，SAM 负责画。作者只用一个冻住的 DINOv3，不训练，也没有解码器。

## 怎么做

作者先发现了一个毛病：DINOv3 的小块特征里，混着“我在图的哪个位置”。左上角的草和另一张图左上角的狗，也会有点像。


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 300" aria-hidden="true" focusable="false"><text class="sk-strong" x="86" y="24" style="--k:0">样例和蒙版</text><text class="sk-strong" x="86" y="178" style="--k:0">一张纯噪声</text><path class="sk-ink " pathLength="1" style="--k:0" d="M25.8 35.6Q86.1 35.5 146.8 36.1M146.4 35.4Q144.3 88.1 145.3 140.2M146.3 140.1Q85.9 138.9 25.6 139.3M25.5 140.4Q26.5 87.9 25.8 35.9"/><path class="sk-wash a" style="--k:1" d="M60 108L62.3 82.7L66.9 62L78.4 73.5L92.2 73.5L103.7 62L108.3 82.7L110.6 108L85.3 117.2L60 108Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M59.9 108.1Q61.6 95.4 62.4 83.2M61.8 82.1Q64.6 72.3 66.5 61.6M66.5 61.9Q72.6 67.8 79.1 74.3M78.5 73.6Q85.3 73.8 91.5 74M92.7 73.1Q98 67.8 103.3 62M103.4 62.3Q106.3 72.3 108.1 82M108.3 82.7Q109 95.4 110.9 108.6M110.7 108.4Q98 112.6 85.8 117.4M85.4 117.1Q72.5 113.1 59.3 107.8"/><path class="sk-ink " pathLength="1" style="--k:2" d="M25.7 189.7Q86.1 188.1 146.8 190.1M146.4 190Q143.9 232.1 145.5 275.3M147 274Q85.9 274 25.8 273.4M26.6 274.6Q26.3 231.9 26.6 189.2"/><path class="sk-ink " pathLength="1" style="--k:3" d="M33.6 197.8Q36 199.4 38.5 201.4"/><path class="sk-ink " pathLength="1" style="--k:4" d="M75.5 227.3Q77 228.5 79.6 230.6"/><path class="sk-ink " pathLength="1" style="--k:5" d="M116 255.4Q118 257.5 119.3 259.6"/><path class="sk-ink " pathLength="1" style="--k:6" d="M53.3 219Q55 220.5 57.7 222"/><path class="sk-ink " pathLength="1" style="--k:7" d="M94.3 248Q95.9 249.6 97.3 250.5"/><path class="sk-ink " pathLength="1" style="--k:8" d="M134.4 211.5Q136.9 212.6 139 214.1"/><path class="sk-ink " pathLength="1" style="--k:9" d="M71.6 239.6Q74 241.5 75.2 242.4"/><path class="sk-ink " pathLength="1" style="--k:10" d="M113.2 203.1Q115 204.4 117.1 205.7"/><path class="sk-ink " pathLength="1" style="--k:11" d="M49.6 232.3Q52 233.5 54.6 234.3"/><path class="sk-ink " pathLength="1" style="--k:12" d="M91.1 261.1Q93 262.5 95.8 264.5"/><path class="sk-ink " pathLength="1" style="--k:13" d="M132 224.5Q134 225.6 136.3 226.4"/><path class="sk-ink " pathLength="1" style="--k:14" d="M68.8 252.8Q71 254.5 73.7 256.5"/><path class="sk-ink " pathLength="1" style="--k:15" d="M109.5 216.3Q112.1 217.4 113.2 219.6"/><path class="sk-ink " pathLength="1" style="--k:16" d="M47.3 244.9Q49 246.5 51.5 248.7"/><path class="sk-ink " pathLength="1" style="--k:17" d="M88.1 207.6Q90 209.5 91.4 210.6"/><path class="sk-ink " pathLength="1" style="--k:18" d="M128.7 237Q130.9 238.6 132.5 240.1"/><path class="sk-ink " pathLength="1" style="--k:19" d="M65.8 199.6Q68 201.5 70.1 203.4"/><path class="sk-ink " pathLength="1" style="--k:20" d="M107.6 229.1Q109 230.5 110.5 232.4"/><path class="sk-ink " pathLength="1" style="--k:21" d="M44.3 257.6Q45.9 259.6 47.5 261.3"/><path class="sk-ink " pathLength="1" style="--k:22" d="M85.3 220.5Q86.9 222.6 89.3 224.6"/><path class="sk-ink " pathLength="1" style="--k:23" d="M126.5 249.9Q128 251.5 130.1 252.9"/><path class="sk-ink " pathLength="1" style="--k:24" d="M63 213.3Q65 214.5 67.3 215.4"/><path class="sk-ink " pathLength="1" style="--k:25" d="M103.9 242.2Q106.1 243.4 108.1 245.7"/><path class="sk-ink " pathLength="1" style="--k:26" d="M40.7 205.2Q43 206.5 44.8 208.8"/><path class="sk-ink " pathLength="1" style="--k:27" d="M82 233.6Q84.1 235.4 86.6 236.7"/><path class="sk-ink " pathLength="1" style="--k:28" d="M123.6 262.6Q125.1 264.4 127.8 265.8"/><path class="sk-ink sk-b" pathLength="1" style="--k:29" d="M150 88Q171 90 196 100M189.5 93.5Q192.8 96.8 196.6 100.1M196.6 99.5Q191.6 101.2 186.5 101.8M150 232Q171 224 196 176M188.5 180.1Q192 178.1 196.2 176.2M195.9 176.5Q195.9 180.5 195.5 185.3"/><path class="sk-wash b" style="--k:30" d="M203 88L348 86L349 186L202 187Z"/><path class="sk-ink " pathLength="1" style="--k:30" d="M199.7 84.1Q275.1 86.1 350.6 84M349.9 83.4Q348 136.1 350.6 189M350.7 188.3Q274.9 188.9 199.6 188.6M199.6 188Q201.8 135.9 200.6 83.1"/><text class="sk-strong" x="275" y="114" style="--k:31">小块特征</text><text class="sk-note" x="275" y="142" style="--k:31">减去只剩位置的</text><text class="sk-soft" x="275" y="168" style="--k:31">那 500 个方向</text><path class="sk-ink sk-a" pathLength="1" style="--k:31" d="M354 136Q372 132 390 136M382.8 131Q386.2 133.5 389.5 135.9M389.7 136.4Q386 138 382.1 140.4"/><path class="sk-ink " pathLength="1" style="--k:32" d="M393.3 49.5Q510.1 50.7 627.1 50.6M626 49.6Q627.6 136.1 626.7 222.3M626.6 222.5Q509.9 219.7 393.5 222.2M393.6 222.4Q392.3 135.9 393.8 49.8"/><path class="sk-wash b" style="--k:33" d="M396 52H624V108Q560 122 510 104T396 112Z"/><path class="sk-ink " pathLength="1" style="--k:33" d="M394 112C403.3 110 430.7 101 450 100C469.3 99 491.7 102.7 510 106C528.3 109.3 540.7 119.7 560 120C579.3 120.3 615 110 626 108"/><path class="sk-wash a" style="--k:34" d="M424 196L428.4 147.6L437.2 108L459.2 130L485.6 130L507.6 108L516.4 147.6L520.8 196L472.4 213.6L424 196Z"/><path class="sk-ink sk-a sk-bold" pathLength="1" style="--k:34" d="M424.3 196.4Q425.8 171.8 428.7 147.2M428.9 147.5Q432.9 127.8 436.6 108.6M437.2 108.6Q448 119.2 458.5 129.9M459 129.7Q472.4 130.5 485.4 130.2M486.1 129.7Q496.6 119 507.1 108.7M507 107.5Q511.3 128 517.2 148.2M516.5 147.6Q518.4 171.8 521.2 196.2M521.3 195.8Q497 206 471.8 213.4M472.6 213.6Q448.4 204.2 423.8 196.3"/><path class="sk-ink " pathLength="1" style="--k:35" d="M569.2 151.4C571.2 150.9 576.9 148.7 580.9 148.5C584.9 148.3 589.5 148.8 593.1 150.1C596.7 151.4 600.2 153.9 602.7 156.5C605.2 159.1 607 162.3 607.9 165.5C608.8 168.7 609.2 172.5 608.2 175.7C607.2 178.9 604.7 182 602 184.5C599.3 187 595.8 189.5 592 190.7C588.3 191.9 583.6 192.1 579.5 191.8C575.4 191.5 570.9 190.6 567.4 188.9C563.9 187.2 560.8 184.4 558.7 181.5C556.6 178.6 555.3 175 554.9 171.7C554.5 168.4 555 164.5 556.5 161.4C558.1 158.3 561.1 155.3 564.2 153.1C567.4 150.9 573.5 149.1 575.4 148.3"/><path class="sk-ink sk-b" pathLength="1" style="--k:36" d="M426.5 160.5Q472 158.1 517.4 157.6"/><text class="sk-strong" x="510" y="34" style="--k:37">新图先聚成几片</text><text class="sk-note" x="472" y="150" style="--k:37">种子</text><text class="" x="472" y="184" style="--k:37">像，加进来</text><text class="" x="582" y="176" style="--k:37">不像</text><text class="sk-soft" x="510" y="254" style="--k:37">整片整片地挑</text></svg></figure>


**擦掉位置。** 送一张纯噪声的图进去，图里什么内容都没有，出来的特征就只剩位置了。对它做 SVD，取最大的 500 个方向 $B$，从真正的特征里减掉：

$$\tilde F=F\,(I-BB^\top)$$

**再分三步找。**

1. 把新图的小块**聚类**，得到一片一片的小区域。
2. 用擦过的特征和样例比，挑出最像的那片当种子。
3. 别的片要不要加进来，看两个分数的乘积：和样例像不像，和种子像不像。

聚类用原来的特征，跨图比较用擦过的特征。因为在同一张图里，位置是有用的线索。

## 实验说明了什么

九个数据集的平均 mIoU：

| 方法 | 平均 | COCO | 参数 |
|---|---|---|---|
| SegIC（在 COCO 上训练过） | 44.1 | **76.1** | |
| Matcher | 46.0 | | |
| GF-SAM | 47.6 | | 945M |
| INSID3 | **55.1** | 57.6 | 304M |

SegIC 在自己练过的 COCO 上高很多，换到医学、零件这些没见过的图就垮了。**只看 COCO 会得出相反的结论。**

一步步搭起来（COCO 和 PASCAL-Part）：

| | COCO | 零件 |
|---|---|---|
| 直接设一个相似度门槛 | 44.2 | 35.4 |
| 先聚类，再整片挑 | 50.6 | 31.1 |
| 只看和样例像不像 | 54.6 | 48.5 |
| 全套 | 57.6 | 50.5 |

擦掉位置以后，跨图找对应点的准确率，DINOv3 上涨 3.1 到 6.6，DINOv2 上最多只涨 0.3。毛病是 DINOv3 才有的。

## 再深一层

**这一步投影是什么？** 就是线性代数里的正交投影。$B$ 的列互相垂直、长度为 1，所以 $BB^\top$ 是投到“位置子空间”的投影，$I-BB^\top$ 是投到它的**正交补**。

统计里做回归时，先把干扰变量的影响回归掉，留下残差，是同一件事。用噪声图去估计干扰，好比实验里做一次**空白对照**。

```python
noise = dino(torch.randn(1, 3, H, W))            # P × d，只剩位置
_, _, Vt = torch.linalg.svd(noise, full_matrices=False)
B = Vt[:500].T                                   # d × 500
F_clean = F - (F @ B) @ B.T
```

**500 个方向是不是太多？** ViT-L 的特征是 1024 维，去掉将近一半。如果位置和内容真的共用一些方向，内容也会被一起擦掉。作者在附录里承认这里有取舍：绝对位置对有些任务是有用的（附录 A.4）。

**聚类为什么不用指定几类？** 用的是层次聚类：先每块一类，把最像的两类合并，直到最像的也低于 0.6 为止。类数由图自己决定，简单的图几片，复杂的图几十片。

## 没解决的

- 一次只能找一样东西，要找几样就得给几张样例，分几次跑（附录 F）。
- 同类的几个合成一块，不能一个一个分开（附录 F）。
- 好坏仍取决于骨干本身的特征（附录 F）。
- 一张样例说不清要圈整只狗还是只圈狗头，粗细之间有取舍（4.3 节）。

> [!question]- 自测：为什么聚类时用原来的特征，不用擦过的？
> 同一张图里，挨得近的小块更可能是同一个东西，位置是有用的。跨两张图时，位置对不上，才成了干扰。
