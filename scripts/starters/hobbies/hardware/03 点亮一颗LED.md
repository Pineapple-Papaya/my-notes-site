---
title: 点亮一颗 LED
description: 为什么一定要串一个电阻
group: 电路基础
order: 2
---

LED 是硬件里的“Hello World”。它只有两只脚，却有两个坑：接反了不亮，不串电阻会烧。

{{fig:led-wire}}

## 电阻要多大

LED 亮的时候，自己会“用掉”一段电压，红色的大约 2 V。剩下的电压要由电阻来扛：

**电阻 = （电源电压 − LED 电压）÷ 想要的电流**

比如 5 V 电源、红色 LED、想要 15 mA：（5 − 2）÷ 0.015 = 200 Ω。店里常见的是 220 Ω，选大一点的更安全。

{{play:led}}

## 接线顺序

1. 先断开电源。
2. 长脚（＋）接电阻，电阻另一头接 5 V。
3. 短脚（−）接 GND。
4. 检查一遍，再通电。

> [!question]- 不亮怎么办？
> 按顺序查：LED 是不是接反了、面包板那一排是不是真的连着、电源有没有电、最后才怀疑 LED 坏了。

资料：[All About LEDs（Adafruit）](https://learn.adafruit.com/all-about-leds/forward-voltage-and-kvl?view=all)
