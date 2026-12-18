---
title: "IF 导读 学习地图 · 从“能跑起来”到“懂它为什么快”"
course: Datawhale · hello-rocm
chapter: "导读"
group: 开始之前
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm
updated: 2026-12-17
---
# IF导读 学习地图 · 从“能跑起来”到“懂它为什么快”

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/intro.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 AI Infra 指的是哪几层；画出 CUDA 和 ROCm 的逐层对照，知道为什么上层代码几乎不用改；说出 hello-rocm 六个模块各讲什么、按什么顺序读；知道 ROCm 最近一年的几次关键变化。

> [!example] 眼前一亮 · 同一行 torch.cuda，在 AMD 显卡上也返回 True
> 在装了 ROCm 版 PyTorch 的 AMD 机器上运行 `torch.cuda.is_available()`，结果是 **True**。名字里明明写着 cuda，跑的却是 AMD 的 GPU。
>
> ![[IF导读-stack.svg]]
> *图：左右对照：越往下差别越大，越往上越一样。*
>
> 这不是巧合，而是 AMD 有意为之：ROCm 的编程接口 HIP 刻意和 CUDA 保持一一对应，PyTorch 这一层干脆沿用了 `torch.cuda` 这个名字。所以对使用者来说，**上面两层几乎一样，差别集中在下面三层**。学 AI Infra，学的正是这几层：模型代码之下，到底是谁在让矩阵乘法跑得飞快。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 软件栈的分层 | 能从上到下说出应用、框架、加速库、编程模型、驱动、硬件六层，以及每层的 CUDA / ROCm 代表 |
> | ★★★ 掌握 | 上层为什么不用改 | 说清 HIP 和 CUDA 的对应关系，以及 PyTorch 为什么保留了 torch.cuda |
> | ★★ 理解 | 课程结构 | 知道六个模块的顺序：环境 → 部署 → 微调 → Infra → 参考 → 社区项目 |
> | ★ 知道 | 版本节奏 | 知道 7.10.0、7.14.0、10.0.0 分别带来了什么 |

> [!note] 前置补给 · 几个先要分清的词
> - **AI Infra（AI 基础设施）**：让模型能训练、能部署、跑得快的那些底层软硬件，包括 GPU、驱动、编译器、加速库、推理框架、集群调度等；
> - **CUDA**：NVIDIA 的 GPU 编程平台，包括编程语言扩展、编译器 nvcc、运行时和一整套加速库。你的 RTX 4060 用的就是它；
> - **ROCm**：AMD 的开源 GPU 计算平台，地位相当于 AMD 版的 CUDA；
> - **HIP**：ROCm 里的 C++ 编程接口，语法和 CUDA 几乎一样，很多时候把 `cuda` 前缀换成 `hip` 就能编译；
> - **gfx 代号**：AMD GPU 的“架构型号”，比如 gfx1151、gfx942，相当于 NVIDIA 的 sm_89（RTX 40 系）。安装 ROCm 时要按它选包。

## 一、为什么要学 AMD 这一套

hello-rocm 的作者写得很直接：大多数大模型教程和工具都基于 NVIDIA CUDA，想用 AMD GPU 的人缺少系统的学习资料。而从 **ROCm 7.10.0（2025 年 12 月 11 日）** 起，情况变了：ROCm 可以像 CUDA 一样**直接 pip 装进 Python 虚拟环境**，并且正式支持 **Linux 和 Windows**。门槛降下来以后，AMD 显卡、AI PC（Ryzen AI 系列）成了真实可用的选择。

即使你手上是 NVIDIA 显卡，这门课也值得读：**两套生态的结构几乎一一对应**，对照着学，你会第一次真正看清“PyTorch 下面还有什么”。

## 二、课程地图

![[IF导读-course.svg]]
*图：hello-rocm 仓库 docs/zh 下的六个目录。*

| 模块 | 讲什么 | 本笔记对应篇目 |
| --- | --- | --- |
| 00 环境 | ROCm + PyTorch 安装、gfx 对照表、ROCm 10 新变化、NPU 环境 | 00、01、02 |
| 01 部署 | LM Studio、Ollama、llama.cpp、vLLM、NPU 上的 FastFlowLM / Lemonade | 03、04、05 |
| 02 微调 | LoRA 微调 Qwen3、Qwen3.5、Gemma 4，SwanLab 看曲线 | 06、07 |
| 03 Infra | 为什么选 AMD、AI 加速器原理、手写 HIP 算子、自定义 PyTorch 算子 | 08、09、10、11 |
| 04 参考 | 官方文档、社区资源、hello-rocm Skill | 12 |
| 05 AMD YES | 社区用 AMD 硬件做的项目合集 | 13 |

> [!tip] 打个比方
> 把一次大模型推理想成“外卖送餐”：应用层是下单的 App，框架层是调度系统，加速库是熟练的骑手，编程模型是骑手看得懂的地图语言，驱动是交通规则，硬件是电动车。换一家电动车品牌，App 和调度系统不用改，但骑手要会骑新车、地图要换成新车能读的格式。CUDA 换成 ROCm，就是这件事。

## 三、ROCm 最近一年的变化

![[IF导读-timeline.svg]]
*图：ROCm 版本节奏（7.12.0、7.13.0 是预览版）。*

- **7.10.0**：最重要的一步。以前装 ROCm 要动系统、装内核模块；现在可以 `uv pip install` 到虚拟环境里，删掉 `.venv` 就算卸载；
- **7.14.0**：ROCm 改用 **TheRock** 做模块化构建和发布：核心 SDK 变小，其他组件按需安装；
- **10.0.0**：十年节点的大版本，在 TheRock 之上推出 **ROCm.AI**：AMD Skills（给 AI 编程助手用的官方经验包）、Hyperloom（自动优化引擎）、ROCm CLI（一条命令装环境、验证、起服务）。

> [!warning] 容易踩坑 · 关于版本号和日期
> 这些版本和日期都来自 hello-rocm 仓库（本笔记依据 2026-12-08 的版本）。ROCm 更新很快，真正安装时请以 [ROCm 官方文档](https://rocm.docs.amd.com/en/latest/) 和兼容性矩阵为准。

## 四、没有 AMD 显卡，怎么学

你现在用的是 RTX 4060。本笔记的处理方式是：

1. **概念照学**：软件栈、gfx 代号、部署工具怎么选、LoRA 原理、GPU 并行模型，两边是通的；
2. **命令对照着看**：每篇都会标出 NVIDIA 上的对应物，比如 `amd-smi` 对应 `nvidia-smi`，`hipcc` 对应 `nvcc`；
3. **能在 4060 上跑的就跑**：Ollama、LM Studio、llama.cpp、vLLM、LoRA 微调都支持 CUDA，学到的流程可以直接搬过来。

![[IF导读-where.svg]]
*图：本笔记每一篇的结尾，都会用这张图标出“这一篇在哪一层”。*

### 考验一下

> [!question] 第 1 题
> ROCm 版 PyTorch 里检查 GPU，为什么还是写 torch.cuda.is_available()？
>
> > [!success]- 看答案与解析
> > ROCm 的编程接口 HIP 刻意兼容 CUDA 的 API，PyTorch 的 ROCm 版沿用了 torch.cuda 这套名字。返回 True 说明 AMD GPU 可用。

> [!question] 第 2 题
> CUDA 和 ROCm 两套软件栈，哪几层差别最大？
>
> > [!success]- 看答案与解析
> > 下面三层：编程模型与编译器（CUDA/nvcc 对 HIP/hipcc）、驱动与运行时、硬件架构。应用和框架层几乎一样。

> [!question] 第 3 题
> gfx1151 和 sm_89 分别是什么？
>
> > [!success]- 看答案与解析
> > 都是 GPU 架构代号。gfx1151 是 AMD Ryzen AI Max 系列核显的架构，sm_89 是 NVIDIA RTX 40 系（Ada）的计算能力 8.9。

> [!question] 第 4 题
> ROCm 7.10.0 最大的变化是什么？
>
> > [!success]- 看答案与解析
> > 可以像 CUDA 一样直接 pip 安装到 Python 虚拟环境里，并正式支持 Linux 和 Windows。

> [!success] 学之前 → 现在你能
> - 说出 AI 软件栈的六层，以及每层的 CUDA / ROCm 代表
> - 解释 ROCm 上为什么照样写 torch.cuda
> - 说出 hello-rocm 六个模块的顺序和内容
> - 说出 7.10.0、7.14.0、10.0.0 各自的关键变化

> [!quote] 给你的话
> 学完 RL，再来看 AI Infra，你会发现视角完全换了：前面关心“模型该学什么”，这里关心“模型怎么跑得动、跑得快”。两边合起来，才是一个完整的大模型工程师。
>
> 下一篇从最实在的一步开始：把 ROCm 和 PyTorch 装进一个虚拟环境，看到那行 True。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
