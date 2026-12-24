---
title: "DINOv3：训练越久，小块反而越糊"
description: 用“谁和谁像”把老样子拉住
---

<div class="pp-head"><strong><a href="https://arxiv.org/abs/2508.10104">DINOv3</a></strong><span>Oriane Siméoni、Huy V. Vo、Maximilian Seitzer、Federico Baldassarre、Maxime Oquab 等（Meta）</span><small>只有 arXiv，没看到发表在哪，选读：第 4 节的 Gram 锚定、分割相关的表、第 6 节的分割部分</small></div>

## 它想解决什么

[[papers/semantic-segmentation/自蒸馏|自蒸馏]]训练出来的骨干，本来很适合分割。可是把模型做大、训练拉长，出了一件怪事：**整张图的分类越来越准，小块的特征却越来越差**。大约 20 万步以后，两条线就分了岔，比 ViT-L 大的模型都这样。

所以以前的人只好在两者之间选一个时间停下来。

## 怎么做

作者先找原因。画出一个小块和其他小块的相似度：早期只有同一个物体亮，后期到处都亮。小块们越来越像那个代表整张图的总特征，丢掉了“我在哪、我是谁”。


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 300" aria-hidden="true" focusable="false"><path class="sk-wash b" style="--k:0" d="M21 60L41 58L42 79L20 80Z"/><path class="sk-wash b" style="--k:0" d="M43 60L63 58L64 79L42 80Z"/><path class="sk-wash b" style="--k:0" d="M21 82L41 80L42 101L20 102Z"/><path class="sk-wash b" style="--k:0" d="M43 82L63 80L64 101L42 102Z"/><path class="sk-wash a" style="--k:0" d="M65 104L85 102L86 123L64 124Z"/><path class="sk-wash a" style="--k:0" d="M87 104L107 102L108 123L86 124Z"/><path class="sk-wash a" style="--k:0" d="M109 104L129 102L130 123L108 124Z"/><path class="sk-wash a" style="--k:0" d="M65 126L85 124L86 145L64 146Z"/><path class="sk-wash a" style="--k:0" d="M87 126L107 124L108 145L86 146Z"/><path class="sk-wash a" style="--k:0" d="M109 126L129 124L130 145L108 146Z"/><path class="sk-wash a" style="--k:0" d="M65 148L85 146L86 167L64 168Z"/><path class="sk-wash a" style="--k:0" d="M87 148L107 146L108 167L86 168Z"/><path class="sk-wash a" style="--k:0" d="M109 148L129 146L130 167L108 168Z"/><path class="sk-wash b" style="--k:0" d="M131 170L151 168L152 189L130 190Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M19.1 57.8Q86.1 58.9 153.4 57.7M152 58Q151.8 124.1 152.1 190M152.5 189.7Q85.9 190.5 19 189.8M20.3 190.6Q21.2 123.9 20.6 57.9"/><path class="sk-ink " pathLength="1" style="--k:1" d="M42.4 57.9Q42.5 124 42.5 190M20.2 80Q86 82.2 152.3 80.4"/><path class="sk-ink " pathLength="1" style="--k:2" d="M64 57.7Q62.7 124 63.4 190.7M20.4 102.1Q86 101.8 151.3 102.3"/><path class="sk-ink " pathLength="1" style="--k:3" d="M86.1 58.5Q86.5 124 85.3 189.3M19.7 123.5Q86 124.6 151.4 124.1"/><path class="sk-ink " pathLength="1" style="--k:4" d="M108.2 57.5Q108.6 124 108.5 190.5M19.6 146.4Q86 144.8 152.3 145.3"/><path class="sk-ink " pathLength="1" style="--k:5" d="M129.5 58.5Q131.1 124 130.3 190.1M19.8 167.6Q86 170.3 152.1 167.8"/><path class="sk-wash a" style="--k:6" d="M255 60L275 58L276 79L254 80Z"/><path class="sk-wash a" style="--k:6" d="M277 60L297 58L298 79L276 80Z"/><path class="sk-wash a" style="--k:6" d="M299 60L319 58L320 79L298 80Z"/><path class="sk-wash a" style="--k:6" d="M321 60L341 58L342 79L320 80Z"/><path class="sk-wash a" style="--k:6" d="M365 60L385 58L386 79L364 80Z"/><path class="sk-wash a" style="--k:6" d="M255 82L275 80L276 101L254 102Z"/><path class="sk-wash a" style="--k:6" d="M277 82L297 80L298 101L276 102Z"/><path class="sk-wash a" style="--k:6" d="M299 82L319 80L320 101L298 102Z"/><path class="sk-wash a" style="--k:6" d="M321 82L341 80L342 101L320 102Z"/><path class="sk-wash a" style="--k:6" d="M343 82L363 80L364 101L342 102Z"/><path class="sk-wash a" style="--k:6" d="M255 104L275 102L276 123L254 124Z"/><path class="sk-wash a" style="--k:6" d="M277 104L297 102L298 123L276 124Z"/><path class="sk-wash a" style="--k:6" d="M299 104L319 102L320 123L298 124Z"/><path class="sk-wash a" style="--k:6" d="M321 104L341 102L342 123L320 124Z"/><path class="sk-wash a" style="--k:6" d="M343 104L363 102L364 123L342 124Z"/><path class="sk-wash a" style="--k:6" d="M365 104L385 102L386 123L364 124Z"/><path class="sk-wash a" style="--k:6" d="M255 126L275 124L276 145L254 146Z"/><path class="sk-wash a" style="--k:6" d="M277 126L297 124L298 145L276 146Z"/><path class="sk-wash a" style="--k:6" d="M299 126L319 124L320 145L298 146Z"/><path class="sk-wash a" style="--k:6" d="M321 126L341 124L342 145L320 146Z"/><path class="sk-wash a" style="--k:6" d="M343 126L363 124L364 145L342 146Z"/><path class="sk-wash a" style="--k:6" d="M365 126L385 124L386 145L364 146Z"/><path class="sk-wash a" style="--k:6" d="M277 148L297 146L298 167L276 168Z"/><path class="sk-wash a" style="--k:6" d="M299 148L319 146L320 167L298 168Z"/><path class="sk-wash a" style="--k:6" d="M321 148L341 146L342 167L320 168Z"/><path class="sk-wash a" style="--k:6" d="M343 148L363 146L364 167L342 168Z"/><path class="sk-wash a" style="--k:6" d="M365 148L385 146L386 167L364 168Z"/><path class="sk-wash a" style="--k:6" d="M255 170L275 168L276 189L254 190Z"/><path class="sk-wash a" style="--k:6" d="M299 170L319 168L320 189L298 190Z"/><path class="sk-wash a" style="--k:6" d="M321 170L341 168L342 189L320 190Z"/><path class="sk-wash a" style="--k:6" d="M343 170L363 168L364 189L342 190Z"/><path class="sk-wash a" style="--k:6" d="M365 170L385 168L386 189L364 190Z"/><path class="sk-ink " pathLength="1" style="--k:6" d="M253.1 58.1Q320.1 56.5 387.3 58.6M386.2 57.7Q386 124.1 386.5 189.9M386.8 189.9Q319.9 189.6 253.6 190.7M253.9 189.8Q255.3 123.9 254.3 57"/><path class="sk-ink " pathLength="1" style="--k:7" d="M276.2 57.4Q275.7 124 276.1 190.6M254.4 79.7Q320 79.3 385.4 80.7"/><path class="sk-ink " pathLength="1" style="--k:8" d="M297.9 57.9Q299.6 124 298.1 190.2M254 102.4Q320 100.4 385.4 102.6"/><path class="sk-ink " pathLength="1" style="--k:9" d="M319.7 58.3Q320.7 124 319.5 189.6M253.7 124.5Q320 123.7 385.7 123.8"/><path class="sk-ink " pathLength="1" style="--k:10" d="M342.6 58.2Q341.4 124 342.6 190.6M254.3 146Q320 146.6 386.2 145.8"/><path class="sk-ink " pathLength="1" style="--k:11" d="M363.6 57.7Q365.1 124 363.9 189.5M254.5 168.4Q320 169.8 385.6 168.7"/><path class="sk-wash b" style="--k:12" d="M489 60L509 58L510 79L488 80Z"/><path class="sk-wash b" style="--k:12" d="M511 60L531 58L532 79L510 80Z"/><path class="sk-wash b" style="--k:12" d="M489 82L509 80L510 101L488 102Z"/><path class="sk-wash b" style="--k:12" d="M511 82L531 80L532 101L510 102Z"/><path class="sk-wash a" style="--k:12" d="M533 104L553 102L554 123L532 124Z"/><path class="sk-wash a" style="--k:12" d="M555 104L575 102L576 123L554 124Z"/><path class="sk-wash a" style="--k:12" d="M577 104L597 102L598 123L576 124Z"/><path class="sk-wash a" style="--k:12" d="M533 126L553 124L554 145L532 146Z"/><path class="sk-wash a" style="--k:12" d="M555 126L575 124L576 145L554 146Z"/><path class="sk-wash a" style="--k:12" d="M577 126L597 124L598 145L576 146Z"/><path class="sk-wash a" style="--k:12" d="M533 148L553 146L554 167L532 168Z"/><path class="sk-wash a" style="--k:12" d="M555 148L575 146L576 167L554 168Z"/><path class="sk-wash a" style="--k:12" d="M577 148L597 146L598 167L576 168Z"/><path class="sk-wash b" style="--k:12" d="M599 170L619 168L620 189L598 190Z"/><path class="sk-ink " pathLength="1" style="--k:12" d="M487.5 57.5Q554.1 56.6 621.2 57.9M619.8 57.8Q619.2 124.1 619.6 190.5M620.7 190.4Q553.9 191.1 486.8 190.1M487.7 190.9Q489.7 123.9 488.3 57.7"/><path class="sk-ink " pathLength="1" style="--k:13" d="M509.7 58Q510.2 124 510.8 190.2M488.1 80.5Q554 79.1 619.8 80.1"/><path class="sk-ink " pathLength="1" style="--k:14" d="M531.6 58.4Q530.5 124 531.7 189.3M488 102.5Q554 103.1 620.4 101.5"/><path class="sk-ink " pathLength="1" style="--k:15" d="M554.4 58.6Q551.9 124 554.5 189.5M487.9 124.2Q554 125.3 620.3 123.9"/><path class="sk-ink " pathLength="1" style="--k:16" d="M575.6 58.1Q577.3 124 576.5 189.3M488.5 146.1Q554 145.9 619.6 145.8"/><path class="sk-ink " pathLength="1" style="--k:17" d="M597.9 58Q597.9 124 598.5 190.4M488.3 168.5Q554 170.3 619.7 168.4"/><text class="sk-strong" x="86" y="26" style="--k:18">训练早期</text><text class="sk-soft" x="86" y="48" style="--k:18">谁和谁像，很清楚</text><text class="sk-strong" x="320" y="26" style="--k:18">一直训练下去</text><text class="sk-soft" x="320" y="48" style="--k:18">看谁都像</text><text class="sk-strong" x="554" y="26" style="--k:18">加上 Gram 锚定</text><text class="sk-soft" x="554" y="48" style="--k:18">又清楚了</text><text class="sk-soft" x="86" y="214" style="--k:18">6 个小块，两两相似度</text><text class="sk-note" x="320" y="214" style="--k:18">整图分类却在变好</text><path class="sk-ink sk-a" pathLength="1" style="--k:18" d="M160 124Q201 116 246 124M238.8 118.5Q242.2 121.6 245.7 124.2M245.9 123.5Q241.9 125.9 237.9 128.4M394 124Q435 116 480 124M472.6 119Q476.2 121.5 480.8 124.7M480.6 124.3Q475.9 125.9 472 128.1"/><path class="sk-ink sk-b" pathLength="1" style="--k:19" d="M86 226Q320 359 554 200M545 199.1Q549.5 199.4 553.8 199.9M554 199.6Q551.1 203.4 548.8 207.1"/><text class="sk-note" x="320" y="254" style="--k:20">拿早期的这张表当老师，只管“谁和谁像”</text></svg></figure>


于是有了 **Gram 锚定**：保存一个早期的自己当老师，要求现在的**两两相似度**和那时一样。

$$L_{Gram}=\big\|X_SX_S^\top-X_GX_G^\top\big\|_F^2$$

$X_S$ 是现在的小块特征，$X_G$ 是早期老师的，每个都先归一化成长度 1。这一项在 100 万步以后才加进去，老师每 1 万步换一次新。

## 实验说明了什么

骨干全部冻住，只训练一层线性分类，mIoU：

| 骨干 | ADE20K | Cityscapes | VOC |
|---|---|---|---|
| CLIP 一类：SigLIP 2 | 42.7 | 64.8 | 72.7 |
| DINOv2 g/14 | 49.5 | 75.6 | 83.1 |
| AM-RADIOv2.5 | 53.0 | 78.4 | 85.4 |
| DINOv3 7B/16 | 55.9 | 81.1 | 86.6 |

看图和文字训练出来的模型，在分割上明显落后。原因在[[papers/semantic-segmentation/对比学习|对比学习]]里讲过：没人要求小块说得清。

消融里最有用的几行：

- 加不加 Gram 锚定，在 ADE20K 上从 50.3 到最高 55.7。
- 老师取自 10 万步还是 20 万步，差不多；取自 100 万步，反而有害。**那时的小块已经坏了。**
- 让老师看大一倍的图，再缩回来，又多 2 分。老师自己的分辨率高，教出来的也细。

## 再深一层

**为什么约束 $XX^\top$，不直接约束 $X$？**

直接要求 $X_S=X_G$，等于让模型停在早期，后面 100 万步学到的分类能力全白费。而 $XX^\top$ 只管相似度。对任何正交矩阵 $R$：

$$(XR)(XR)^\top=XRR^\top X^\top=XX^\top$$

特征怎么转都不罚。模型还有很大的自由去改特征，只要**谁和谁像**这张表不变。

反过来也成立：两组特征的 Gram 矩阵相同，它们一定只差一个正交变换。所以这个损失恰好只锁住了几何形状，一点没多锁。

**和蒸馏的关系。** [[papers/semantic-segmentation/蒸馏重测|蒸馏重测]]里的特征蒸馏，要先接一层 `proj` 让学生换坐标系。这里不用 `proj`，因为 Gram 矩阵本来就不认坐标系，连两边的通道数不同也能算。你想把大模型教给小模型时，这是一个现成的损失。

```python
def gram_loss(xs, xg):                    # B × P × d，维度可以不同
    xs, xg = F.normalize(xs, dim=-1), F.normalize(xg, dim=-1)
    return ((xs @ xs.mT - xg @ xg.mT) ** 2).mean()
```

代价是 $P^2$：一张图切成 1024 块时，就是一百万个数，所以论文只在大裁剪上算。

**62.6 这个分要小心引用。** 骨干虽然冻住了，后面的解码器却有 9.27 亿参数，比很多论文的整个模型还大。“冻住骨干”和“省算力”是两回事。

## 没解决的

- 最好的成绩仍要靠 ViT-Adapter 加 [[papers/semantic-segmentation/Mask2Former|Mask2Former]] 这一套重解码器，作者说希望以后能去掉（6.3.2 节）。[[papers/semantic-segmentation/EoMT|EoMT]] 走的正是这条路。
- 一块 16 个像素，对分割来说太粗（6.3.2 节）。

> [!question]- 自测：训练到 100 万步的特征坏了，为什么还能靠一个早期的自己救回来？
> 坏掉的是小块之间的关系，不是全部知识。早期的自己恰好保留着好的关系，只把这一样借过来，其他的照旧往前学。
