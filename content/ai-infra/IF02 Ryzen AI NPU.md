---
title: "IF02 Ryzen AI NPU · GPU 之外的第二块算力"
course: Datawhale · hello-rocm
chapter: "02"
group: 00 环境
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/00-environment/xdna2-npu.md
updated: 2026-12-17
---
# IF02 Ryzen AI NPU · GPU 之外的第二块算力

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/02-npu.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 NPU 和 GPU 在 Ryzen AI 芯片里的分工；知道 NPU 推理为什么不走 ROCm；按六项清单检查 NPU 环境；读懂 Gemma 4 E4B 在 NPU 上的实测曲线，解释 prefill 和 decode 的区别；知道 FastFlowLM 和 Lemonade 该怎么选。

> [!example] 眼前一亮 · 同一颗芯片，有两条完全分开的推理路径
> Ryzen AI Max+ 395 这样的 AI PC 芯片里，除了核显（iGPU），还有一块专门的 **NPU**（神经网络处理器）。有意思的是，它们几乎是两个世界：GPU 走 ROCm，NPU 走另一套驱动和运行时，连环境变量都不能混用。在这块 NPU 上，Gemma 4 E4B 能以每秒约 12 个 token 的速度一边看图一边回答，常驻内存约 9 GiB。
>
> ![[IF02-chip.svg]]
> *图：GPU 和 NPU 两条路径（按 hello-rocm 的 XDNA2 硬件对照整理）。*

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | GPU 和 NPU 的分工 | 说清两条路径各用什么驱动、运行时、推理工具，为什么不能同时常驻两个大模型 |
> | ★★★ 掌握 | prefill 和 decode | 能从实测曲线解释“首 token 等待”和“生成速度”分别随上下文怎么变 |
> | ★★ 理解 | 环境体检 | 记得 XDNA2、固件、驱动、IOMMU、memlock、权限六项 |
> | ★★ 理解 | FastFlowLM 和 Lemonade | 知道一个是原生 NPU 运行时，一个是带 Web UI 的统一服务 |
> | ★ 知道 | 常见报错 | 知道 SVA bind -19、No such device、端口互斥这几类问题的原因 |

> [!note] 前置补给 · NPU、统一内存、prefill / decode
> - **NPU**：专门为神经网络运算设计的处理器，擅长低功耗地做矩阵运算，通常不如 GPU 灵活，但更省电；
> - **统一内存**：CPU、GPU、NPU 共用同一块系统内存（不像独立显卡有自己的显存）。好处是能装下更大的模型，代价是大家抢同一块内存；
> - **prefill（预填充）**：模型先把你输入的全部内容“读一遍”，这一步决定你要等多久才看到第一个字（TTFT，首 token 时间）；
> - **decode（解码）**：之后一个 token 一个 token 地生成，速度用 token/s 衡量。

## 一、NPU 的环境：六项都要对上

NPU 推理只认 **XDNA2**：Strix Halo（如 Max+ 395）、Kraken Point、Strix Point、Gorgon Point 都可以；Ryzen 7000 / 8000 / 200 系列的 XDNA1 不支持加载这里用的 NPU2 权重。

![[IF02-checklist.svg]]
*图：FastFlowLM 环境的六项检查。*

用户态需要 `libxrt-npu2` 和 **FastFlowLM**（命令是 `flm`）。装好以后先跑一次体检：

```bash
unset ROCM_PATH HIP_PATH LD_LIBRARY_PATH   # 每次跑 NPU 前都先清掉 ROCm 的环境变量
flm validate                               # 期望：看到 NPU 设备、固件 1.1.x、memlock unlimited
```

## 二、FastFlowLM 还是 Lemonade

| | FastFlowLM（flm） | Lemonade Server |
| --- | --- | --- |
| 是什么 | AMD XDNA2 NPU 的原生推理运行时 | 统一的 OpenAI 兼容服务 + Web UI |
| 端口 | 8219 | 13305 |
| GPU | 不管 GPU | 用 llama.cpp 后端（实测机上用 `llamacpp:vulkan`） |
| NPU | 直接跑 | 底层还是调用 FLM |
| 模型格式 | NPU2 专用权重（不是 GGUF） | GPU 用 GGUF |

> [!warning] 容易踩坑 · hello-rocm 推荐 NPU 直接走 FastFlowLM
> Lemonade 通过 apt 安装后作为系统服务 `lemond` 运行，开启了 `ProtectHome=yes`，读不到你家目录下 FLM 下载的模型；国内网络下 `lemonade backends install flm:npu` 也常超时。所以教程里 NPU 走原生 `flm serve`（8219），Lemonade 主要用来跑 GPU。另外 NPU 同一时间只能被一个程序占用：Lemonade 已经加载了 FLM 模型，就不要再 `flm serve`。

## 三、实测：Gemma 4 E4B 在 NPU 上有多快

![[IF02-bench.svg]]
*图：数据来自 hello-rocm 的 FastFlowLM NPU 运行结果页（flm bench，2 次迭代）。*

hello-rocm 在 GMKtec EVO-X2 上用 `flm bench` 从 1k 测到 32k 上下文，并和 FastFlowLM 官方在 Kraken Point 上的基准对照：

- **生成速度（decode）全程贴着官方，低 3%～7%**：1k 时 11.75 token/s（官方 12.6），32k 时 6.61（官方 6.8）。上下文越长越慢，因为每生成一个 token 都要回看更长的 KV 缓存；
- **首 token 等待（TTFT）大致随上下文线性增长**：1k 约 2.2 秒，32k 约 56.8 秒；
- **prefill 吞吐在 8k 左右最高**（664 token/s），太短时固定开销占比大，太长时又开始下降；
- 服务模式下短问的生成速度约 12.5 token/s，比 bench@1k 略快，因为短问的 KV 缓存几乎是空的。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="ai-infra/web/02-npu.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!important] 一句话记住 · 比速度时，要说清比的是哪一段
> “这个模型每秒多少 token”至少有两个意思：读输入有多快（prefill），写输出有多快（decode）。长文档问答主要等 prefill，长篇写作主要等 decode。hello-rocm 特意提醒：**不要用短对话的首 token 时间去反推 prefill 速度**，那几十个 token 上测到的主要是固定开销。

## 四、并发：NPU 一次只跑一路

![[IF02-queue.svg]]
*图：短问 "ok" 的并发测试（serve 模式）。*

## 五、常见报错

| 现象 | 原因和处理 |
| --- | --- |
| SVA bind -19 | 内核参数缺 `amd_iommu=on iommu=pt`，改 GRUB 后重启 |
| No such device with index '0' | 当前终端带着 ROCm 的环境变量，先 unset 三个变量 |
| No NPU device found | 检查 `/dev/accel/accel0` 和 render 组 |
| 只换了 1.1 固件，NPU 消失了 | 驱动和固件必须成对升级，用 PPA 里的 `amdxdna-dkms` |
| 503 | NPU 队列满了，降低并发或调大 `--q-len` |
| 和 GPU 大模型一起跑时内存不够 | 统一内存，先停掉 vLLM / Ollama 再启动 FLM |

## 六、对照：你的电脑

你的 RTX 4060 是独立显卡，有自己的 8 GB 显存，不和系统内存共用；如果是 Intel 酷睿 Ultra 处理器，它也带 NPU，但走的是 Intel 的 OpenVINO 生态，和这里的 XDNA2 不通用（笔者补充，非 hello-rocm 原文）。理解了 prefill / decode、统一内存、单路队列这些概念，换到任何端侧设备都用得上。

![[IF02-where.svg]]
*图：NPU 是一条独立的栈：硬件、驱动、运行时都和 ROCm GPU 分开。*

### 考验一下

> [!question] 第 1 题
> Ryzen AI Max+ 395 上，GPU 和 NPU 分别用什么推理工具？
>
> > [!success]- 看答案与解析
> > GPU（gfx1151）走 ROCm：vLLM、Ollama、llama.cpp、LM Studio；NPU（XDNA2）走 FastFlowLM，Lemonade 的 NPU 后端底层也是它。

> [!question] 第 2 题
> 为什么跑 flm 之前要 unset ROCM_PATH 等环境变量？
>
> > [!success]- 看答案与解析
> > NPU 不走 ROCm。带着 ROCm 的环境变量，XRT 可能找错设备，报 No such device with index '0'。

> [!question] 第 3 题
> 从 1k 到 32k，Gemma 4 E4B 的 decode 从 11.75 降到 6.61 token/s，原因是什么？
>
> > [!success]- 看答案与解析
> > 每生成一个 token 都要回看全部上下文的 KV 缓存，上下文越长，每一步要读的数据越多。

> [!question] 第 4 题
> 4 个请求同时发给 NPU，为什么整波时间约是单个的 4.8 倍？
>
> > [!success]- 看答案与解析
> > NPU 一次只跑一路，其余请求排队，基本是串行处理。

> [!question] 第 5 题
> 同一台机器上能不能同时常驻 NPU 上的 Gemma 4 和 GPU 上的 30B 模型？
>
> > [!success]- 看答案与解析
> > 不建议。它们共用统一内存，容易内存不足；hello-rocm 建议同一时间只常驻一路大模型。

> [!success] 学之前 → 现在你能
> - 说清 GPU 和 NPU 在 Ryzen AI 芯片里各走哪条软件栈
> - 按六项清单检查 NPU 环境
> - 从实测曲线解释 prefill、decode、TTFT 随上下文的变化
> - 知道 FastFlowLM 和 Lemonade 的分工和端口
> - 说出几种常见报错的原因

> [!quote] 给你的话
> 这一篇的数字很朴素：每秒十来个 token，一次只服务一个人。但它代表了一个方向：大模型开始安静地跑在笔记本里，不联网、不费电。理解 prefill 和 decode 的区别，以后看任何推理框架的性能报告，你都能一眼看出它在比什么。
>
> 下一篇进入部署：LM Studio、Ollama、llama.cpp、vLLM，四种工具怎么选。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
