---
title: "IF10 手写第一个 HIP 算子 · 从 c = a + b 看懂 GPU 编程"
course: Datawhale · hello-rocm
chapter: "10"
group: 03 Infra
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/03-infra/handwrite-rocm-operator.md
updated: 2026-12-17
---
# IF10 手写第一个 HIP 算子 · 从 c = a + b 看懂 GPU 编程

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/10-handwrite.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 Grid、Block、Thread 三级线程模型，算出任一线程的全局编号；读懂一个完整的 HIP 程序（申请显存、搬运、启动内核、搬回、释放）；避开“CPU 不等 GPU”的异步陷阱；说出寄存器、LDS、显存、主机内存的快慢；知道 rocBLAS 的列主序和 MIOpen 的算子融合。

> [!example] 眼前一亮 · 算得快，搬得慢
> 原文用 C++ 手写了一个最简单的 GPU 程序：两个各有 1000 万个数的数组相加。GPU 只用 **1.54 毫秒**就算完了，可是把两个数组送进显存花了 **7.77 毫秒**，是计算的 5 倍。
>
> ![[IF10-hook.svg]]
> *图：原文 vector_add.cpp 的实测输出，带宽为笔者折算。*
>
> 这一篇我们亲手看懂这个程序。你会发现，写 GPU 代码有一半功夫花在“算”上，另一半花在“少搬数据”上。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 线程寻址 | 会算全局编号 blockIdx × blockDim + threadIdx，知道为什么要写 if (id < n) |
> | ★★★ 掌握 | 一个完整的 HIP 程序 | 说出申请显存 → 送进显存 → 启动内核 → 搬回 → 释放这几步 |
> | ★★★ 掌握 | 异步执行 | 知道启动内核后 CPU 不会等待，计时和读结果前要先同步 |
> | ★★ 理解 | 内存金字塔 | 说出寄存器、LDS、显存、主机内存的快慢和作用范围 |
> | ★★ 理解 | rocBLAS 列主序 | 知道 BLAS 按列存矩阵，取第 i 行第 j 列要用 i + j × m |
> | ★ 知道 | MIOpen 算子融合 | 知道融合为什么快：中间结果不进出显存 |

> [!note] 前置补给 · 看懂 C++ 代码需要的几样东西
> - **指针**：`float* d_a` 存的是一个地址，指向一串连续的 float，`d_a[i]` 就是其中第 i 个；
> - **命名习惯**：`h_` 开头的变量在 CPU 内存里（host），`d_` 开头的在显存里（device）；
> - **`__global__`**：表示这个函数在 GPU 上运行、由 CPU 发起，这种函数叫**内核（kernel）**，“算子”在这里基本就是指它；
> - **`hipcc`**：HIP 的编译器，用法和 g++ 差不多：`hipcc vector_add.cpp -o vector_add -O3`。

## 一、HIP：会 CUDA 就会一大半

HIP 是 AMD 推出的 GPU 编程语言，基于 C++，语法和 NVIDIA 的 CUDA 几乎一样，很多时候只是把前缀 `cuda` 换成 `hip`：

| 做什么 | CUDA | HIP |
| --- | --- | --- |
| 申请显存 | cudaMalloc | hipMalloc |
| 搬运数据 | cudaMemcpy | hipMemcpy |
| 启动内核 | kernel<<<grid, block>>>(...) | hipLaunchKernelGGL(kernel, grid, block, 0, 0, ...) |
| 等 GPU 做完 | cudaDeviceSynchronize | hipDeviceSynchronize |
| 我在第几个 Block | blockIdx.x | hipBlockIdx_x |
| 编译器 | nvcc | hipcc |

> [!note] 小注
> HIP 也接受 `blockIdx.x` 这种 CUDA 写法和 `<<< >>>` 启动语法；ROCm 还提供 hipify 工具，可以把 CUDA 代码自动改写成 HIP（笔者补充）。下面的代码沿用原文的 `hipBlockIdx_x` 写法。

## 二、三级线程模型：成千上万个线程怎么编队

![[IF10-grid.svg]]
*图：Grid、Block、Thread 三级线程模型。*

成千上万个线程运行的是**同一段代码**，那每个线程怎么知道自己该处理哪个数？靠 HIP 内置的三个变量算出一个“全局编号”：

<p align="center"><big>全局编号 = hipBlockIdx_x × hipBlockDim_x + hipThreadIdx_x<br>（我在第几个 Block）×（每个 Block 多少线程）+（我在 Block 里排第几）</big><br><small>一维的全局编号</small></p>

![[IF10-index.svg]]
*图：一维与二维的线程寻址。*

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="ai-infra/web/10-handwrite.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!warning] 容易踩坑 · 线程数几乎总会多出来
> Block 数是向上取整算出来的，最后一个 Block 往往有一部分线程没有数据可处理。内核里的 `if (id < n)` 就是为它们准备的：越界的线程什么也不做。少了这一行，它们会读写不属于这个数组的内存。

## 三、第一个内核：1000 万个数相加

![[IF10-flow.svg]]
*图：一个完整 HIP 程序的流程，数字来自原文输出。*

内核本身只有几行。每个线程算出自己的编号，再算一个元素：

**内核与启动（按 hello-rocm 原文节选，注释为笔者所加）**

```cpp
__global__ void vectorAdd(const float* a, const float* b, float* c, int n) {
    int id = hipBlockDim_x * hipBlockIdx_x + hipThreadIdx_x;  // 我是谁
    if (id < n) {                                              // 越界保护
        c[id] = a[id] + b[id];                                 // 一个线程算一个元素
    }
}

// main 里：每个 Block 256 个线程，Block 数向上取整
int threadsPerBlock = 256;
int blocksPerGrid = (n + threadsPerBlock - 1) / threadsPerBlock;
// 参数依次是：内核、Grid 大小、Block 大小、动态 LDS 字节数、stream、内核的参数
hipLaunchKernelGGL(vectorAdd, dim3(blocksPerGrid), dim3(threadsPerBlock),
                   0, 0, d_a, d_b, d_c, n);
```

> [!example] 亲眼看见 · 原文的实际输出（Radeon 8060S）
> ```text
> 验证: c[0] = 3 (预期: 3.0)
> [耗时] H2D 搬运 (PCIe): 7.77195 ms
> [耗时] Kernel 计算 (VRAM): 1.5428 ms
> ```

> [!tip] HIP_CHECK 是什么
> 每个 HIP 函数都会返回一个错误码。原文用一个宏 `HIP_CHECK(...)` 包住调用：一旦出错，就打印出错信息和行号并退出。这样问题会在出错的那一行暴露，而不是在后面莫名其妙地崩溃。

### 异步：最常见的新手陷阱

![[IF10-async.svg]]
*图：内核启动是异步的。*

`hipLaunchKernelGGL` 只是把任务交给 GPU，CPU 会**立刻执行下一行**。所以想准确计时或拿结果，必须先同步：`hipDeviceSynchronize()` 等 GPU 上的全部任务做完，原文计时用的 `hipEventSynchronize(stop)` 则等到 stop 这个时间戳。

> [!abstract]- 想多懂一点 · 那这个程序为什么没写 hipDeviceSynchronize 也能拿到正确结果？
> 因为最后搬回结果用的是普通的 `hipMemcpy`。它和内核在同一个默认队列（stream）里排队，会等内核做完才开始拷贝，并且拷完才返回。如果改用异步拷贝 `hipMemcpyAsync`、多个 stream，或者让 CPU 直接读统一内存，就得自己同步了（笔者补充）。

## 四、用第 09 篇的方法算一笔账

> [!info] 在真实项目里 · 把耗时换成带宽
> - **搬运**：两个数组共 1000 万 × 4 字节 × 2 = 80 MB，用了 7.77 ms，约 **10 GB/s**；
> - **计算**：内核读 a、b 共 80 MB，写 c 40 MB，共 120 MB，用了 1.54 ms，约 **78 GB/s**。每个元素只做 1 次加法，却要搬 12 字节，这个内核完全卡在带宽上。
>
> 两个数字都比第 09 篇的测速低（内存到显存约 80 GB/s，显存内部约 200 GB/s）。可以对上一部分原因：第 09 篇的测速用了锁页内存（pin_memory）并且先预热，而这里用的是普通的 std::vector，每样只跑了一次。第一次启动内核通常还带有加载代码的开销（笔者推测，未实测）。

> [!important] 一句话记住
> 数据在哪，决定了算得多快。少在 CPU 和 GPU 之间来回搬：在 PyTorch 训练循环里频繁调用 `.cpu()` 或 `.item()`，每次都会让 GPU 停下来等数据传回 CPU（原文的提醒）。

## 五、内存金字塔

![[IF10-pyramid.svg]]
*图：GPU 内存金字塔。*

原文把优化的“金科玉律”总结成一句话：**从显存读一次数据放进 LDS，让线程在 LDS 和寄存器里反复计算成百上千次，最后再写回显存。**矩阵乘（GEMM）能跑出很高的算力，靠的就是这个。可是把它写好要成百上千行分块（tiling）代码，所以实际开发主要依赖官方库。

## 六、rocBLAS：调用现成的矩阵乘

rocBLAS 是 ROCm 的线性代数库，对应 NVIDIA 的 cuBLAS。原文用它算了两个 1024 × 1024 矩阵的乘法（SGEMM）。用它之前，先要知道一个坑：**BLAS 按列存矩阵**。

![[IF10-colmajor.svg]]
*图：行主序与列主序。*

**调用 rocBLAS（按原文节选）**

```cpp
rocblas_handle handle;
rocblas_create_handle(&handle);
// C = alpha * A * B + beta * C，三个矩阵都是 1024 × 1024
rocblas_sgemm(handle, rocblas_operation_none, rocblas_operation_none,
              m, n, k, &alpha,
              d_A, m, d_B, k, &beta, d_C, m);
rocblas_destroy_handle(handle);
```

编译时要链接 rocBLAS：`hipcc sgemm_test.cpp -o sgemm_test -lrocblas`。

> [!abstract]- 想多懂一点 · 行主序的数据，怎么交给列主序的库？
> 一个行主序存放的矩阵，按列主序去读，读到的正好是它的转置。要算行主序的 C = A × B，等价于让库算 Cᵀ = Bᵀ × Aᵀ：调用时把 A 和 B 的位置对调，不需要真的搬动数据，得到的结果按行主序读就是 C。这是使用 BLAS 时常见的技巧（笔者补充）。

## 七、MIOpen：把三个内核融成一个

MIOpen 是 ROCm 的深度学习算子库，对应 cuDNN。PyTorch 的 `nn.Conv2d` 在 AMD GPU 上就是交给它去算的。它的一个重要本领是**算子融合（kernel fusion）**：

![[IF10-fusion.svg]]
*图：MIOpen 的算子融合。*

Conv、BN、ReLU 分开算时，每一步都要把结果写回显存，下一步再读出来。融合以后，中间结果留在寄存器里流水线式地算完，显存只进出两次。下一篇我们就亲手写一个融合算子。

## 八、对照：在你的 RTX 4060 上

同一个程序改成 CUDA，内核一模一样，只要换前缀和启动语法：

```cpp
__global__ void vectorAdd(const float* a, const float* b, float* c, int n) {
    int id = blockDim.x * blockIdx.x + threadIdx.x;
    if (id < n) c[id] = a[id] + b[id];
}
// 启动：vectorAdd<<<blocksPerGrid, threadsPerBlock>>>(d_a, d_b, d_c, n);
// 编译：nvcc vector_add.cu -o vector_add -O3
```

RTX 4060 走 PCIe 4.0 x8，理论带宽约 16 GB/s；显存带宽约 272 GB/s。照同样的算法估一下：搬 80 MB 至少约 5 ms，内核读写 120 MB 最快约 0.44 ms，搬运和计算的差距会超过 10 倍。（4060 的规格为笔者补充，数字是估算，未实测。）

![[IF10-where.svg]]
*图：这一篇在 HIP 编程层和数学库层。*

### 考验一下

> [!question] 第 1 题
> 数组长度 n = 1000，每个 Block 256 个线程，需要几个 Block？会多出几个线程？
>
> > [!success]- 看答案与解析
> > 1000 ÷ 256 向上取整 = 4 个 Block，共 1024 个线程，多出 24 个，由 if (id < n) 挡住。

> [!question] 第 2 题
> hipBlockIdx_x = 3，hipBlockDim_x = 128，hipThreadIdx_x = 5，这个线程的全局编号是多少？
>
> > [!success]- 看答案与解析
> > 3 × 128 + 5 = 389。

> [!question] 第 3 题
> 原文里，送进显存用了 7.77 ms，计算只用了 1.54 ms。为什么搬运反而更慢？
>
> > [!success]- 看答案与解析
> > CPU 到 GPU 的通道比显存内部窄得多；向量加法每个元素只做 1 次加法，计算量很小。这里用的还是普通内存、只跑了一次，速度偏低。

> [!question] 第 4 题
> 矩阵 `[[1, 2], [3, 4]]` 按列主序存，内存里的顺序是什么？
>
> > [!success]- 看答案与解析
> > 1、3、2、4。

> [!question] 第 5 题
> 算子融合省掉的是什么？
>
> > [!success]- 看答案与解析
> > 中间结果在显存里的写出和读回。Conv、BN、ReLU 三步从进出显存 6 次变成 2 次。

> [!success] 学之前 → 现在你能
> - 画出 Grid、Block、Thread 三级线程模型
> - 算出任一线程的全局编号，并解释 if (id < n)
> - 读懂一个完整的 HIP 程序，知道哪一步在 CPU、哪一步在 GPU
> - 知道内核是异步执行的，计时和读结果前要先同步
> - 用带宽给内核“算账”，知道它是不是卡在搬数据上
> - 说出 rocBLAS 列主序的坑和 MIOpen 融合的好处

> [!quote] 给你的话
> 从这一篇起，你不再只是 GPU 的使用者，而是能亲手给它写程序的人了。Grid、Block、Thread 这套编队，是所有 GPU 编程的地基：CUDA、HIP，乃至 Triton 背后都是这一套。
>
> 下一篇把手写内核接进 PyTorch：写一个融合的 Swish 算子，在 Python 里像普通函数一样调用它，还能自动求导。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
