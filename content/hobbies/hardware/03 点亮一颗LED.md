---
title: "点亮一颗 LED"
description: 为什么一定要串一个电阻
---

LED 是硬件里的“Hello World”。它只有两只脚，却有两个坑：接反了不亮，不串电阻会烧。


<figure class="tp-fig"><svg class="sk " viewBox="0 0 640 230" aria-hidden="true" focusable="false"><path class="sk-ink " pathLength="1" style="--k:0" d="M29.6 79.5Q75.1 77.7 120.9 80.5M119.8 79.8Q120.9 115.1 119.4 150.6M120.5 149.8Q74.9 150.2 29.7 149.7M30.4 150.9Q29.9 114.9 29.8 79.7"/><text class="" x="75" y="112" style="--k:1">5 V</text><text class="sk-soft" x="75" y="136" style="--k:1">电源</text><path class="sk-ink " pathLength="1" style="--k:1" d="M120.5 94.7Q165 96 209.6 94.3"/><path class="sk-wash a" style="--k:2" d="M212 81L312 79L313 110L211 111Z"/><path class="sk-ink " pathLength="1" style="--k:2" d="M209.5 95Q215.8 86.4 222.1 77.2M221.6 78.5Q230.7 95.2 240.3 112.8M239.4 112.2Q249.4 95.2 257.3 77.9M258 78.1Q266.2 95.4 275.8 112.2M275.7 112.5Q284.5 94.7 294.5 77.8M293.7 78.4Q299 86.5 304 95.3"/><text class="sk-note" x="258" y="58" style="--k:3">电阻：挡住多余的电流</text><path class="sk-ink " pathLength="1" style="--k:3" d="M303.5 95.5Q367 96 430.5 95.5"/><path class="sk-wash b" style="--k:4" d="M436 95a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z"/><path class="sk-ink " pathLength="1" style="--k:4" d="M432.6 69.5Q432.5 95 432.2 120.3M432.3 119.6Q457.4 108.4 482.2 94.2M482.5 94.6Q456.4 83.6 431.8 70M483.9 70.3Q485.2 95 484.2 119.8"/><path class="sk-ink sk-b" pathLength="1" style="--k:5" d="M470 62Q482 51 494 36M486.1 38.9Q489.9 37.8 493.5 35.4M493.5 36.3Q493.2 40.4 492.7 45.5M490 72Q505 63 516 50M507.7 52.3Q511.7 51.2 516.4 50.7M516 50Q514.8 54.3 513.4 58.1"/><text class="" x="462" y="152" style="--k:6">LED，只能单向通电</text><path class="sk-ink " pathLength="1" style="--k:6" d="M486.2 94.4Q533 94.2 580.6 95.5M579.7 95.1Q578.2 142.5 579.4 189.7M579.9 190.2Q327.5 190 75.1 189.2M75 189.9Q75.8 170 75 150.5"/><text class="sk-soft" x="396" y="120" style="--k:7">＋长脚</text><text class="sk-soft" x="540" y="118" style="--k:7">－短脚</text><path class="sk-ink sk-a" pathLength="1" style="--k:7" d="M150 108Q179 106 196 108M188 103.1Q192.2 105.6 195.6 108.4M196.6 107.9Q192 110.1 188.6 112.2"/></svg></figure>


## 电阻要多大

LED 亮的时候，自己会“用掉”一段电压，红色的大约 2 V。剩下的电压要由电阻来扛：

**电阻 = （电源电压 − LED 电压）÷ 想要的电流**

比如 5 V 电源、红色 LED、想要 15 mA：（5 − 2）÷ 0.015 = 200 Ω。店里常见的是 220 Ω，选大一点的更安全。


<div class="np np-led" data-play="led"><p>这里有一个能动手的小实验，打开网页脚本后就会出现。</p></div>


## 接线顺序

1. 先断开电源。
2. 长脚（＋）接电阻，电阻另一头接 5 V。
3. 短脚（−）接 GND。
4. 检查一遍，再通电。

> [!question]- 不亮怎么办？
> 按顺序查：LED 是不是接反了、面包板那一排是不是真的连着、电源有没有电、最后才怀疑 LED 坏了。

资料：[All About LEDs（Adafruit）](https://learn.adafruit.com/all-about-leds/forward-voltage-and-kvl?view=all)
