---
title: "PLC 的一圈"
description: 扫描周期和“起保停”
---

PLC 是工厂里的控制器。它不停地转圈，每一圈做同样四件事，叫一个**扫描周期**。


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 250" aria-hidden="true" focusable="false"><path class="sk-wash a" style="--k:0" d="M64 45L254 43L255 104L63 105Z"/><path class="sk-ink " pathLength="1" style="--k:0" d="M59.8 39.5Q156.1 37.6 252.9 40.5M251.6 39.2Q252.3 72.1 252.2 104.7M252.4 104.2Q155.9 105.1 59.5 104.1M60 104.7Q60.8 71.9 59.5 40.2"/><text class="sk-strong" x="156" y="68" style="--k:1">1. 读输入</text><text class="sk-soft" x="156" y="92" style="--k:1">看一遍所有按钮和传感器</text><path class="sk-wash b" style="--k:1" d="M394 45L584 43L585 104L393 105Z"/><path class="sk-ink " pathLength="1" style="--k:1" d="M389 39.6Q486.1 39.1 582.5 40.6M581.6 39.2Q580.4 72.1 582.5 104.7M582.8 104.6Q485.9 105.7 389.4 104.1M390.5 104.9Q391.3 71.9 389.2 38.7"/><text class="sk-strong" x="486" y="68" style="--k:2">2. 跑程序</text><text class="sk-soft" x="486" y="92" style="--k:2">从上到下算一遍梯形图</text><path class="sk-wash a" style="--k:2" d="M394 155L584 153L585 214L393 215Z"/><path class="sk-ink " pathLength="1" style="--k:2" d="M389.4 149.5Q486.1 150.2 583.4 150.5M582.5 149.5Q580.9 182.1 581.6 214.3M582.7 213.7Q485.9 216.3 389.2 214.8M390 214.3Q391.1 181.9 389.2 149.7"/><text class="sk-strong" x="486" y="178" style="--k:3">3. 写输出</text><text class="sk-soft" x="486" y="202" style="--k:3">一次性更新灯和电机</text><path class="sk-wash b" style="--k:3" d="M64 155L254 153L255 214L63 215Z"/><path class="sk-ink " pathLength="1" style="--k:3" d="M59.4 149.8Q156.1 149.8 253.1 150.2M252.2 150Q250.5 182.1 252.3 215.2M253 214.2Q155.9 213 59.5 214.5M60.4 214Q59.6 181.9 59.3 149.8"/><text class="sk-strong" x="156" y="178" style="--k:4">4. 做杂事</text><text class="sk-soft" x="156" y="202" style="--k:4">通信、自检</text><path class="sk-ink sk-a" pathLength="1" style="--k:4" d="M256 72Q319 60 386 72M378.7 67.5Q382.3 69.5 386.5 72.8M386.2 72.4Q381.9 73.9 377.9 75.7M486 108Q490 129 486 146M491.7 138.9Q488.5 142.3 485.7 145.7M486.5 145.6Q484.2 141.9 482.7 137.4M386 182Q319 194 256 182M263.9 187.4Q259.7 184.6 256.3 181.2M255.4 181.5Q260.1 180.1 264.1 178M156 146Q152 129 156 108M151.3 115.7Q153.4 111.7 156 107.4M155.5 107.6Q157.9 112.1 159.3 116.4"/><text class="" x="320" y="132" style="--k:5">一圈约 1–20 毫秒</text><text class="sk-note" x="320" y="240" style="--k:5">一圈接一圈，永远不停</text></svg></figure>


关键在第 1 步和第 3 步：一圈里**输入只看一次，输出只改一次**。中途按钮变了，也要等下一圈才知道。

## 起保停：最常用的一段梯形图

按一下启动，电机一直转；按一下停止，电机停。启动按钮松开以后，靠电机自己的触点把电路“保持”住，这叫**自锁**。


<div class="np np-plc" data-play="plc"><p>这里有一个能动手的小实验，打开网页脚本后就会出现。</p></div>


- **SB1 启动**：常开触点，按下才通。
- **SB2 停止**：常闭触点，按下就断。
- **KM 触点**：和启动按钮并联，电机一转它就接通，松手也不掉。

> [!question]- 想一想：两个按钮同时按住，电机转不转？
> 不转。停止按钮串在整条线路上，它一断，后面全断。安全的动作优先。

## 编程语言

现行国际标准 IEC 61131-3（2025 年版）里有四种：梯形图（LD）、功能块图（FBD）、结构化文本（ST）、顺序功能图（SFC）。以前的指令表（IL）已经去掉了。入门先学梯形图，它长得就像电路图。

资料：[Inside a PLC（Rapid）](https://www.rapidonline.com/news/inside-a-plc)、[IEC 61131-3（Wikipedia）](https://en.wikipedia.org/wiki/IEC_61131-3)
