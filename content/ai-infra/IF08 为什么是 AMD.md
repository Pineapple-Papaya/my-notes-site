---
title: "IF08 为什么是 AMD · 从 AI PC 到数据中心，一套 ROCm 打通"
course: Datawhale · hello-rocm
chapter: "08"
group: 03 Infra
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/03-infra/embrace-amd-ai.md
updated: 2026-12-17
---
# IF08 为什么是 AMD · 从 AI PC 到数据中心，一套 ROCm 打通

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/08-amd-ai.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说出 AMD AI 硬件的三档各适合做什么；说清 ROCm 为什么是一整套平台，并逐层对上 CUDA 生态；按需求选 PyTorch 的安装方式；指出一个训练循环里哪些步骤在 GPU 上；分清 vLLM 服务和原生 Transformers 推理各自的用途。

> [!example] 眼前一亮 · 同一份代码，从笔记本跑到数据中心
> hello-rocm Infra 篇的第一章开门见山：过去谈 AI 几乎就等于“英伟达 + CUDA”，现在 AMD 从低功耗的 AI PC、桌面显卡到数据中心加速卡，已经有了完整的产品线，而且**三档硬件用的是同一套 ROCm 软件栈**。你在 Ryzen AI 笔记本上写好的 PyTorch 代码，原样就能搬到 Instinct 上跑。
>
> ![[IF08-tiers.svg]]
> *图：AMD AI 产品线全景。*

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | ROCm 的分层 | 能从框架、深度学习库、编程接口到驱动逐层说出 ROCm 组件和 CUDA 对应物 |
> | ★★★ 掌握 | 训练循环的分工 | 指出数据准备在 CPU，前向、反向、更新在 GPU，.to(device) 是分界线 |
> | ★★ 理解 | 三档硬件 | 说出 AI PC、桌面显卡、数据中心卡各自的典型用法 |
> | ★★ 理解 | 两种推理方式 | 分清 vLLM 服务和原生 Transformers 推理的取舍 |
> | ★ 知道 | 安装路线 | 知道 WHL、Docker、Nightly、Windows SDK 四种装法各适合谁 |

## 一、三档硬件各干什么

- **AI PC（Ryzen AI 300 / 400）**：一颗芯片里有 CPU、核显和 NPU。原文以 Ryzen AI 400 为例，NPU 最高 60 TOPS，超过微软 Copilot+ PC 要求的 40 TOPS。核显能做 7B 级推理和 LoRA 微调，NPU 负责语音识别、实时翻译这类常驻的小任务（第 02 篇讲过它的推理路径）；
- **桌面 / 工作站（Radeon RX 7000 / 9000，Radeon AI PRO）**：大部分开发者的入门选择。RDNA 4 每个计算单元（CU）里有两个 AI 加速器，AI 算力比 RDNA 3 高 4 倍以上；
- **数据中心（Instinct MI300X / MI350X / MI355X）**：大容量 HBM 显存，支持 FP8 和 256K 长上下文，面向 70B 以上的训练和多卡集群。原文写“最高 192 GB HBM”，这是 MI300X 的容量；MI350X / MI355X 已经是 288 GB（笔者补充）。

> [!tip] TOPS 是什么
> TOPS 是“每秒万亿次运算”（Tera Operations Per Second），常用来衡量 NPU 的整数运算能力。不同精度下的 TOPS 不能直接比，看数字时要留意它说的是 INT8 还是 FP16。

## 二、ROCm 不只是驱动

![[IF08-platform.svg]]
*图：ROCm 的分层（依据 hello-rocm 第 1 章的结构图重画），右侧为 NVIDIA 对应物。*

很多人以为“装上 ROCm 就是装了驱动”。其实驱动（amdgpu）只是最底下一层，上面还有 HIP 编程接口、MIOpen 和 RCCL 这些库、PyTorch 等框架的适配，以及贯穿各层的性能分析和监控工具。原文的总结是：**ROCm 就是 AMD 版的 CUDA 生态，而且更开放**（软件栈开源）。

原文还列了 ROCm 7.2 的四个变化：Windows 和 Linux 双平台正式支持；支持范围扩展到 Radeon RX 7000 / 9000 和 Ryzen AI 300 / 400 这些消费级硬件；针对 Llama、GLM、DeepSeek 等模型做了内核级优化；从 Ubuntu 26.04 LTS 起原生集成。

## 三、PyTorch 怎么装

![[IF08-install.svg]]
*图：按需求选安装方式。*

> [!warning] 容易踩坑 · 版本在快速变化
> 这一章写于 ROCm 7.2 时期，示例是 PyTorch 2.9.1 加 Python 3.12 的轮子。第 00 篇用的是 10.0.0 的统一写法（PyTorch 2.13.0）。**原理不变，命令以第 00 篇为准**；如果在系统 Python（不是虚拟环境）里装，还要加 `--break-system-packages`，更推荐的做法是用虚拟环境。

装好后，`torch.cuda.is_available()` 返回 True，`torch.cuda.get_device_name(0)` 显示的是 Radeon 或 Instinct 的型号。导读里讲过原因：Hugging Face 等生态都用 `torch.cuda.*` 判断 GPU，ROCm 后端为了兼容沿用了这个命名空间。真正查 ROCm 版本要看 `torch.version.hip`。

## 四、实战：训练和推理

![[IF08-loop.svg]]
*图：最小训练循环的 CPU / GPU 分工。*

实战 1 是 ResNet18 在 CIFAR10 上的训练脚本（参考了 AMD 官方 ROCm 博客的示例）。值得注意的是：**整段代码里没有一个 AMD 专属的 API**，唯一和 GPU 有关的就是 `torch.device("cuda")` 和 `.to(device)`。

![[IF08-infer.svg]]
*图：服务化推理与原生推理的对比。*

> [!info] 在真实项目里 · 两个容易混的数字
> - vLLM 的 `--gpu-memory-utilization 0.9` 是“最多占用 90% 显存”，不是“只用 90% 的算力”；
> - `--swap-space 16` 是给 KV 缓存准备的 16 GB 内存交换区，显存放不下时先换出去，不是硬盘上的 swap 分区。

## 五、对照：在你的 RTX 4060 上

把这一章的“三档”换成 NVIDIA：GeForce 笔记本和台式卡对应前两档，A100 / H100 这类数据中心卡对应第三档；ROCm 的每一层也都能在 CUDA 生态里找到对应物（见上面的分层图）。ResNet 和 Qwen2.5 的两个实战脚本，在 4060 上装 CUDA 版 PyTorch 就能原样运行；Qwen2.5-7B 用 FP16 约需 15 GB，8 GB 显存要换 4 位量化版本或更小的模型。（本节为笔者补充。）

![[IF08-where.svg]]
*图：这一篇从硬件一路讲到框架，是后面三篇的地图。*

### 考验一下

> [!question] 第 1 题
> ROCm 里和 cuDNN、NCCL、CUDA C++ 对应的分别是什么？
>
> > [!success]- 看答案与解析
> > MIOpen、RCCL、HIP。

> [!question] 第 2 题
> 在 AMD 显卡上，torch.cuda.is_available() 为什么返回 True？怎么查真正的 ROCm 版本？
>
> > [!success]- 看答案与解析
> > ROCm 后端为了兼容沿用了 cuda 命名空间，底层跑的是 HIP；用 torch.version.hip 查看。

> [!question] 第 3 题
> 训练循环里，哪一步把数据从内存搬到显存？
>
> > [!success]- 看答案与解析
> > .to(device)。之后的前向、算损失、反向、更新参数都在 GPU 上。

> [!question] 第 4 题
> 要给团队提供一个 Qwen2.5-7B 的问答接口，用原生 Transformers 还是 vLLM？
>
> > [!success]- 看答案与解析
> > vLLM。它提供 OpenAI 兼容的服务，擅长多请求并发；原生 Transformers 更适合研究和调试。

> [!question] 第 5 题
> 想在一台新发布的显卡上尝鲜，应该装哪种 PyTorch？
>
> > [!success]- 看答案与解析
> > Nightly 轮子：支持新硬件和新功能，但可能偶尔踩坑。

> [!success] 学之前 → 现在你能
> - 说出 AMD 三档 AI 硬件的定位
> - 逐层对照 ROCm 和 CUDA 生态
> - 按需求选 PyTorch 的安装方式
> - 指出训练循环里 CPU 和 GPU 的分工
> - 分清服务化推理和原生推理

> [!quote] 给你的话
> 这一篇是 Infra 部分的地图：硬件有三档，软件是一套 ROCm，上面跑着你熟悉的 PyTorch。有了这张地图，后面再往下钻就不会迷路。
>
> 下一篇开始往下挖：一行 PyTorch 代码，是怎么一路走到 GPU 上执行的？GPU 内部又长什么样？

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
