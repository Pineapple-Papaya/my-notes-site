---
title: "IF09 解码 AI 加速器 · 一行 x @ y，怎样走到 GPU 上"
course: Datawhale · hello-rocm
chapter: "09"
group: 03 Infra
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/03-infra/decode-ai-accelerator.md
updated: 2026-12-17
---
# IF09 解码 AI 加速器 · 一行 x @ y，怎样走到 GPU 上

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/09-accelerator.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：画出 PyTorch → 数学库 → HIP → HSA → 驱动 → GPU 的调用链；说清编译器把 HIP 代码变成 GPU 指令的几步；解释 CPU 低延迟、GPU 高吞吐的设计差别；说清 wavefront 和分支发散；画出 CU 的结构并用 occupancy 解释寄存器为什么不能乱用；比较各级存储的速度，并用带宽估算大模型生成速度的上限。

> [!example] 眼前一亮 · 用一个除法，就能估出大模型的生成速度
> 第 05 篇里，MiniCPM-o 的语言模型（Qwen3-8B，4 位量化后 4.9 GB）在 Radeon 8060S 上的生成速度约 39 tokens/s。这一章的实测告诉我们，这块 GPU 的显存带宽约 200 GB/s。生成每个 token 都要把全部权重读一遍，所以速度最多约 200 ÷ 4.9 ≈ 41 tokens/s。**估算 41，实测 39。**大模型生成慢，瓶颈往往不在算力，而在搬数据。
>
> ![[IF09-roof.svg]]
> *图：带宽估算与实测对照：数字取自 hello-rocm 第 2 章和部署篇，估算为笔者计算。*

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 带宽决定生成速度 | 会用“带宽 ÷ 权重大小”估算 decode 速度上限，并解释小模型为什么达不到 |
> | ★★★ 掌握 | SIMT 与分支发散 | 说清 wavefront 是什么，if-else 为什么会让一半线程空等 |
> | ★★★ 掌握 | 存储层次 | 说出寄存器、LDS、显存、PCIe 的速度差异，以及“少搬数据”的原则 |
> | ★★ 理解 | 调用链 | 从 PyTorch 一路说到驱动，说出每层的库和 NVIDIA 对应物 |
> | ★★ 理解 | CU 与 occupancy | 画出 CU 的结构，知道寄存器用多了为什么同时开工的 wave 会变少 |
> | ★ 知道 | 编译流程 | 知道 HIP → LLVM IR → ISA → 代码对象，以及运行时编译（JIT） |

> [!note] 前置补给 · 几个单位和词
> - **带宽**：每秒能搬多少数据，比如 200 GB/s；**延迟**：一次访问要等多久，常用“时钟周期”计；
> - **线程（work-item）**：GPU 上最小的执行单位；**workgroup**：一组可以共享 LDS 的线程，相当于 CUDA 的 block；
> - **wavefront**：硬件一起调度的一组线程（32 或 64 个），相当于 NVIDIA 的 warp。

## 一、从 Python 到 GPU：调用链

![[IF09-chain.svg]]
*图：一次矩阵乘的调用链（依据 hello-rocm 第 2 章的调用链路图重画）。*

原文用一个很实用的办法揭开黑盒：`ldd` 查看 PyTorch 依赖的动态库，过滤出 `amd`、`hip`、`hsa` 相关的几项，就能看到四个核心角色——**翻译官** `libamdhip64.so`、**工头** `libhsa-runtime64.so`、**技能包** hipBLAS / hipFFT 等数学库、**编译器前端** `libamd_comgr.so`。

> [!tip] 为什么不自己写矩阵乘？
> 原文说，这些数学库由 AMD 工程师针对硬件深度手工优化，比自己写的 HIP 代码快 10–100 倍。跑 Qwen 这类模型时，大量矩阵乘就是交给它们完成的。第 10 篇会亲手验证这一点。

## 二、编译器：把代码“降维”成 GPU 指令

![[IF09-compile.svg]]
*图：HIP 代码的编译流程，数字来自原文 simple_add.cpp 的 -O0 / -O3 对比。*

## 三、为什么 AI 要用 GPU

![[IF09-cpugpu.svg]]
*图：两种设计哲学。*

AI 的计算有四个特点：数据量大且彼此独立、规则简单（主要是矩阵乘和卷积）、计算密集、对内存带宽敏感。CPU 的大缓存装不下模型，少量强核心并行度不够，复杂的分支预测在规则重复的计算里也用不上。原文的比喻是：**CPU 是精英战术，GPU 是人海战术。**

## 四、SIMT：一起听口令的 32 个线程

![[IF09-simt.svg]]
*图：wavefront 与分支发散。*

什么样的任务适合 GPU？原文给了一个清单：数据量大（上千个元素以上）、数据之间独立、计算规则重复、分支少、内存访问连续。矩阵乘、卷积、向量加法很适合；斐波那契数列（前后依赖）、快速排序（分支多）、图遍历（访问不规则）就不适合。

![[IF09-coalesce.svg]]
*图：内存访问模式。*

## 五、CU：GPU 的干活小组

![[IF09-cu.svg]]
*图：CU 的组成和原文的比喻。*

GPU 能同时“挂着”的线程远多于它的物理计算单元，诀窍是**延迟隐藏**：一个 wave 去显存取数据要等几百个周期，调度器马上切到另一个已经拿到数据的 wave。只要排队的 wave 够多，CU 就不会停下来。

能同时挂多少个 wave，用 **occupancy（占用率）**衡量：实际并发的 wave 数 ÷ 理论最多的 wave 数。它受三样东西限制：每个线程用的寄存器（VGPR）、每个 workgroup 用的 LDS、workgroup 的大小。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="ai-infra/web/09-accelerator.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!info] 在真实项目里 · 原文的 rocprof 实验
> 原文写了一轻一重两个内核，用 `rocprof` 测得：轻的每线程用 8 个 VGPR、没有溢出，约 0.8 ms；重的用 72 个 VGPR，还有 144 字节的 scratch 溢出（寄存器不够，被迫把变量放到慢速内存里），约 34.5 ms。两者计算量也不同，慢了几十倍不能全算在寄存器头上，但寄存器溢出是其中最致命的一项。
>
> 数字上有两处对不上。第一，原文输出写“Active Waves 8 / 32，Occupancy 12.5%”，可按定义 8 ÷ 32 是 25%。第二，原文 `calc_occupancy.py` 的公式按 16384 个 VGPR 计算，72 个 VGPR 时只放得下 7 个 wave，凑不满一个 8-wave 的 workgroup，照代码跑出来是 0 / 32（笔者用 Python 复算），和它贴出的输出也不一致。上面的估算器沿用正文“每个 CU 1024 个 VGPR”的说法，72 个 VGPR 时得到 8 / 32 = 25%。这几个数字都请以真机上的 rocprof 结果为准。原文的建议是：occupancy 到 70% 以上通常就够了，不必追求 100%。

## 六、显存、内存和带宽

![[IF09-memory.svg]]
*图：常见内存与总线的带宽。*

几个要点：

- **HBM 为什么快**：内存芯片直接堆在 GPU 旁边，总线宽 4096 位（DDR4 只有 64 位），信号只走几毫米。MI300X 的 5.3 TB/s，原文比喻为每秒搬 1000 部高清电影；
- **PCIe 是窄路**：PCIe 4.0 x16 约 32 GB/s，单向搬 32 GB 要 1 秒。Strix Halo 这类 APU 用统一内存，实测内存到显存约 80 GB/s，比 PCIe 快，但原文测得搬一次数据（3.21 ms）仍比在 GPU 上算一遍 ReLU（2.43 ms）还慢；
- **离计算越近越快**：寄存器约 1 个周期，LDS 10–20 个周期，显存 100–200 个周期。反复用到的数据先放进 LDS，原文说通常能快 2–10 倍。

> [!important] 一句话记住
> GPU 很能算，但常常在“等数据”。优化的黄金法则是：少搬数据，搬了就多用几次，让计算和搬运重叠起来。

> [!abstract]- 想多懂一点 · 小模型为什么吃不满带宽？
> 带宽估算给的是**上限**。生成每个 token，除了读权重，还有启动内核、同步、采样这些固定开销。模型越小，读权重的时间越短，固定开销的占比就越大。MiniCPM-V 4.6 的 4 位权重只有约 0.5 GB，按带宽能到 400 tokens/s，实测约 190，就是这个原因。另外，200 GB/s 是原文用 PyTorch 测出的有效带宽；这块 LPDDR5X 内存的理论峰值约 256 GB/s（笔者补充），按它算上限还会更高一些。

## 七、对照：在你的 RTX 4060 上

| 概念 | AMD | NVIDIA（你的 RTX 4060） |
| --- | --- | --- |
| 计算单元 | CU | SM（4060 有 24 个） |
| 一起调度的线程组 | wavefront（32 / 64） | warp（32） |
| 组内共享内存 | LDS | shared memory |
| 显存带宽 | 8060S 实测约 200 GB/s | 约 272 GB/s（官方规格） |
| 性能分析 | rocprof | Nsight Systems / Nsight Compute |

用同样的除法：在 4060 上跑 4.9 GB 的 4 位 8B 模型，生成速度上限约 272 ÷ 4.9 ≈ 55 tokens/s。（4060 的数字为笔者补充，来自 NVIDIA 公开规格，未实测。）

![[IF09-where.svg]]
*图：这一篇从数学库一路挖到硬件。*

### 考验一下

> [!question] 第 1 题
> 一个 4 位量化后 4 GB 的模型，跑在显存带宽 400 GB/s 的显卡上，生成速度上限大约多少？
>
> > [!success]- 看答案与解析
> > 400 ÷ 4 ≈ 100 tokens/s。实际会低一些，因为还有其他固定开销。

> [!question] 第 2 题
> 一个 wavefront 里，一半线程走 if、一半走 else，会发生什么？
>
> > [!success]- 看答案与解析
> > 两个分支要串行执行两遍，每遍都有一半线程空等，这叫分支发散。

> [!question] 第 3 题
> 在 Linux 上怎么看 PyTorch 用了哪些 ROCm 库？
>
> > [!success]- 看答案与解析
> > 用 ldd 查看 libtorch_python.so 的依赖，过滤 amd、hip、hsa，能看到 libamdhip64、libhsa-runtime64 等。

> [!question] 第 4 题
> 一个内核的寄存器用量从 8 涨到 72，可能带来什么问题？
>
> > [!success]- 看答案与解析
> > 能同时挂的 wave 变少（occupancy 下降），延迟难以隐藏；寄存器再不够还会溢出到慢速的 scratch 内存。

> [!question] 第 5 题
> 为什么说“搬数据”经常比“算”还贵？举一个原文的数字。
>
> > [!success]- 看答案与解析
> > 在 Radeon 8060S 上，把数据从内存搬进显存用了 3.21 ms，在 GPU 上算一遍 ReLU 只要 2.43 ms。

> [!success] 学之前 → 现在你能
> - 用带宽估算生成速度的上限
> - 画出 PyTorch 到 GPU 的调用链
> - 解释 SIMT、wavefront 和分支发散
> - 画出 CU 的结构，用 occupancy 分析寄存器问题
> - 说出各级存储的速度差异和“少搬数据”的原则

> [!quote] 给你的话
> 这一篇是整个 Infra 部分最硬的一章，你坚持读到了这里，值得为自己鼓掌。现在你看大模型的速度，已经不只是一个数字，而是能拆成带宽、权重、开销的一笔账。这就是“懂它为什么快”。
>
> 下一篇动手：用 HIP 亲手写一个 GPU 算子，再和 rocBLAS 比一比。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
