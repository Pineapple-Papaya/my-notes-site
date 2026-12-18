---
title: "IF11 把 HIP 算子接进 PyTorch · 手写一个融合的 Swish，前向反向都自己来"
course: Datawhale · hello-rocm
chapter: "11"
group: 03 Infra
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/03-infra/custom-pytorch-operator.md
updated: 2026-12-17
---
# IF11 把 HIP 算子接进 PyTorch · 手写一个融合的 Swish，前向反向都自己来

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/11-custom-op.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说出 Python → Pybind11 → ATen → HIP 的调用链；看懂 C++ 扩展里每个文件管什么；解释张量连续性和网格跨步循环；用 torch.autograd.Function 把自定义算子接进自动求导，并学会自己验证梯度；用“显存进出次数”解释融合算子为什么快。

> [!example] 眼前一亮 · 同一个公式，换个写法快一倍
> Swish 激活函数在 PyTorch 里只要一行：`x * torch.sigmoid(x)`。原文把它改写成一个自己的融合算子，前向加反向，从 14.52 ms 降到 6.88 ms。
>
> ![[IF11-bench.svg]]
> *图：原文的测速结果。*
>
> 快在哪里？计算量一点没少，**少的是进出显存的次数**。这一篇把上一篇手写的 HIP 内核接进 PyTorch，让它能在 Python 里调用，也能参与自动求导。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 融合为什么快 | 用“每个元素进出显存几次”解释提速，并能估算省下的时间 |
> | ★★★ 掌握 | autograd.Function | 写出 forward / backward，知道 ctx.save_for_backward 的作用，会验证梯度 |
> | ★★ 理解 | 调用链与工程结构 | 说出 Python → Pybind11 → ATen → HIP 每层的作用，和几个文件的分工 |
> | ★★ 理解 | 张量连续性 | 知道 transpose 之后为什么不连续，以及怎么处理 |
> | ★★ 理解 | 网格跨步循环 | 说清 i += stride 怎么让固定数量的线程处理任意多的数据 |
> | ★ 知道 | 模板与类型分发 | 知道 AT_DISPATCH_FLOATING_TYPES 会按张量类型选出对应版本 |

> [!note] 前置补给 · 三样预备知识
> - **Swish**：f(x) = x · σ(x)，σ 是 sigmoid。它也叫 SiLU，PyTorch 里就是 `nn.SiLU`，Llama、Qwen 等模型前馈层里的 SwiGLU 用的就是它（笔者补充）；
> - **链式法则**：反向传播时，每个算子把“上游传来的梯度”乘上“自己的导数”，再往下传；
> - **C++ 模板**：`template <typename scalar_t>` 让一个函数写一次，编译器按 float、double 等类型各生成一份。

## 一、Python 怎么叫动 GPU

![[IF11-bridge.svg]]
*图：从 Python 到 GPU 的调用链（依据原文的链路图和代码整理）。*

中间有三位“中间人”：

- **Pybind11**：在 C++ 和 Python 之间转换类型、转发调用，原文比喻成“同声传译”；
- **ATen**：PyTorch 的 C++ 核心，张量的形状、步长、显存地址都归它管，C++ 算子主要和它打交道；
- **C++ 扩展编译链**：PyTorch 自带的构建工具，可以像安装普通 Python 包一样编译 C++ 代码。

## 二、工程结构：四个文件

![[IF11-files.svg]]
*图：工程结构与编译过程。*

**setup.py（按原文节选）**

```python
from setuptools import setup
from torch.utils.cpp_extension import BuildExtension, CUDAExtension

setup(
    name='my_custom_swish',
    ext_modules=[CUDAExtension(
        name='my_custom_swish_backend',
        sources=['fused_swish_wrapper.cpp', 'fused_swish_kernel.hip'],
        # ROCm 上，'nvcc' 这组参数会交给 hipcc
        extra_compile_args={'cxx': ['-O3'], 'nvcc': ['-O3']},
    )],
    cmdclass={'build_ext': BuildExtension},
)
```

原文用 `python setup.py install` 编译安装，输出里能看到 hipcc 分别编译 `.cpp` 和 `.hip`，再由 g++ 链接成 `my_custom_swish_backend` 的 `.so` 文件。

> [!tip] 新版本的安装命令
> 新版 setuptools 已经不推荐 `setup.py install`，可以改用 `pip install --no-build-isolation .`。加 `--no-build-isolation` 是为了让编译时能找到已经装好的 PyTorch（笔者补充）。

## 三、内核：网格跨步循环

上一篇的内核“一个线程算一个元素”，元素越多，要启动的线程就越多。原文换成了工业界常用的**网格跨步循环（Grid-Stride Loop）**：线程数固定，每个线程算完一个，就跳过“全体线程数”这么远，接着算下一个。

![[IF11-stride.svg]]
*图：网格跨步循环（Grid-Stride Loop）。*

**前向内核（按原文节选，注释为笔者所加）**

```cpp
template <typename scalar_t>
__global__ void fused_swish_forward_kernel(const scalar_t* input,
                                           scalar_t* output, int size) {
    int idx = hipBlockIdx_x * hipBlockDim_x + hipThreadIdx_x;
    int stride = hipBlockDim_x * hipGridDim_x;          // 整个 Grid 的线程总数
    for (int i = idx; i < size; i += stride) {          // 网格跨步循环
        float x = static_cast<float>(input[i]);         // 中间计算统一用 float
        float sigmoid_x = 1.0f / (1.0f + expf(-x));
        output[i] = static_cast<scalar_t>(x * sigmoid_x);
    }
}

// 启动函数里：每个 Block 256 个线程，最多 256 个 Block
int blocks = min((size + threads - 1) / threads, 256);
```

原文的设置是 256 个 Block × 256 个线程 = 65,536 个线程。按原文输出的 67.1 M（2²⁶ = 67,108,864）个元素算，每个线程正好处理 1024 个元素。

反向内核结构相同，只是把公式换成导数：

<p align="center"><big>f(x) = x · σ(x)<br>f′(x) = σ(x) + x · σ(x)(1 − σ(x)) = f(x) + σ(x)(1 − f(x))<br>反向内核对每个元素算：梯度 = 上游梯度 × f′(x)</big><br><small>Swish 的导数</small></p>

![[IF11-swish.svg]]
*图：Swish 函数与导数，按公式绘制。*

> [!abstract]- 想多懂一点 · 为什么中间计算要转成 float？想支持半精度怎么办？
> `static_cast<float>` 让中间计算统一用 32 位浮点，输入是低精度类型时也不容易丢精度。原文只为 float 和 double 实例化了模板，`AT_DISPATCH_FLOATING_TYPES` 也只覆盖这两种。想支持 half 和 bfloat16，要改用 `AT_DISPATCH_FLOATING_TYPES_AND2(at::kHalf, at::kBFloat16, ...)`，并补上对应类型的实例化（笔者补充）。

## 四、C++ 包装层：检查、分发、暴露给 Python

包装层是 C++ 通往 Python 的大门，原文在这里做了三件事：

**fused_swish_wrapper.cpp（按原文节选，略有简化）**

```cpp
#define CHECK_HIP(x) TORCH_CHECK(x.device().is_cuda(), #x " must be a HIP/CUDA tensor")
#define CHECK_CONTIGUOUS(x) TORCH_CHECK(x.is_contiguous(), #x " must be contiguous")

torch::Tensor fused_swish_forward(torch::Tensor input) {
    CHECK_HIP(input); CHECK_CONTIGUOUS(input);           // ① 检查
    auto output = torch::empty_like(input);              // 输出：形状、类型、设备都和 input 一样
    AT_DISPATCH_FLOATING_TYPES(input.scalar_type(), "fused_swish_forward", ([&] {
        launch_fused_swish_forward<scalar_t>(            // ② 按类型分发
            input.data_ptr<scalar_t>(), output.data_ptr<scalar_t>(), input.numel());
    }));
    return output;
}

PYBIND11_MODULE(TORCH_EXTENSION_NAME, m) {               // ③ 暴露给 Python
    m.def("forward", &fused_swish_forward, "Fused Swish Forward (HIP)");
    m.def("backward", &fused_swish_backward, "Fused Swish Backward (HIP)");
}
```

> [!note] 小注
> 在 ROCm 版 PyTorch 里，GPU 张量的设备类型也叫 `cuda`（第 00 篇里 `torch.cuda.is_available()` 返回 True 也是这个原因），所以检查写的是 `is_cuda()`。

为什么一定要检查“连续”？因为内核只拿到一个起始地址，然后按顺序往后读：

![[IF11-contig.svg]]
*图：张量的连续性。*

## 五、接入自动求导

只写好前向和反向两个函数还不够，`loss.backward()` 并不认识它们。要用 `torch.autograd.Function` 把它们登记进计算图：

![[IF11-autograd.svg]]
*图：把自定义算子接进 autograd。*

**test_swish.py 里的封装（按原文节选）**

```python
class FusedSwishFunction(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x):
        result = my_custom_swish_backend.forward(x)
        ctx.save_for_backward(x)            # 求导要用到原始输入 x
        return result

    @staticmethod
    def backward(ctx, grad_output):
        x, = ctx.saved_tensors
        grad_x = None
        if ctx.needs_input_grad[0]:
            grad_x = my_custom_swish_backend.backward(grad_output.contiguous(), x)
        return grad_x

def fused_swish(x):
    return FusedSwishFunction.apply(x)
```

> [!example] 亲眼看见 · 原文的验证输出
> ```text
> 输入 x: [ 1.5409961 -0.2934289  -2.1787894  0.56843126 -1.0845224 ]
> Swish 输出: [ 1.266752   -0.12532969 -0.22169162 0.3628173  -0.27663696]
> x 的梯度 (x.grad): [1.0177128  0.43097112 0.05644776 0.71746385 0.23094234]
> x=0 处的导数 (理论值 0.5): 0.5
> ```

> [!warning] 容易踩坑 · 这组梯度和公式对不上
> 按上面的导数公式重新计算（笔者计算），x = 0 处的 0.5 是对的，但原文印出的 5 个梯度都不对：
>
> | x | 原文印的梯度 | 按公式应为 |
> | --- | --- | --- |
> | 1.5410 | 1.0177 | 1.0475 |
> | −0.2934 | 0.4310 | 0.3554 |
> | −2.1788 | 0.0564 | −0.0973 |
> | 0.5684 | 0.7175 | 0.7696 |
> | −1.0845 | 0.2309 | 0.0479 |
>
> 前向值也有最多约 0.003 的偏差，而 float32 的误差应该在百万分之一左右。另外，这段输出的标题和所附代码的 print 语句也不一致，很可能不是这份代码的真实运行结果。这正好说明：**自定义算子一定要自己验证梯度。**

> [!info] 在真实项目里 · 自己验证：gradcheck
> PyTorch 提供 `torch.autograd.gradcheck`，用数值差分检查你写的 backward。[默认差分步长与容差](https://docs.pytorch.org/docs/2.16/generated/torch.autograd.gradcheck.gradcheck.html)适合双精度。注意上面的内核把输入转成了 `float`，还调用了单精度的 `expf`。即使传入 `float64`，很小的输入变化也可能在中间计算中被舍入，导致检查误报。
>
> 先让双精度分支的前向和反向都用 `double` 计算，指数函数也用双精度重载，再运行下面的检查。若直接套用原内核，检查失败时应同时排查计算精度和导数公式。
>
> ```python
> x = torch.randn(8, device='cuda', dtype=torch.float64, requires_grad=True)
> print(torch.autograd.gradcheck(fused_swish, (x,)))           # 通过则打印 True
> print(torch.allclose(fused_swish(x), x * torch.sigmoid(x)))  # 再和原生写法比一比前向
> ```
>
> （笔者补充，未在 AMD 设备上实测。）

## 六、为什么融合更快

![[IF11-traffic.svg]]
*图：前向的显存进出次数（float32，按原文的描述计数）。*

原生写法在前向就要启动两个内核：先算 sigmoid，把巨大的中间结果 temp 写回显存；再把 x 和 temp 读出来做乘法。反向时还要再读写好几趟。融合算子把 x 读进寄存器，算完 sigmoid、乘法，只写回一次。

> [!tip] 交互小实验
> <a href="ai-infra/web/11-custom-op.htm#w-traffic" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">直接打开实验</a>

> [!important] 一句话记住
> 像 Swish、LayerNorm、RMSNorm 这种计算量不大、读写却很多的算子，瓶颈在显存带宽（内存墙）。减少显存访问次数是提速的关键，算子融合就是最直接的办法（原文的结论）。

> [!info] 在真实项目里 · 不想手写？先试 torch.compile
> `torch.compile` 会自动把一串逐元素操作融合成一个 Triton 内核，ROCm 版 PyTorch 也支持。先用它，它覆盖不了的地方再手写。vLLM 这样的推理框架里有大量自定义内核，就是为了榨干这些地方的性能（前半句为笔者补充）。

## 七、对照：在你的 RTX 4060 上

这个工程几乎可以原样搬到 NVIDIA 上：把 `.hip` 改名为 `.cu`，`hipBlockIdx_x` 这类变量换成 `blockIdx.x`，启动改用 `<<< >>>`。setup.py 不用改，`CUDAExtension` 这回真的会调用 nvcc。在 Windows 上编译 CUDA 扩展需要装好 Visual Studio 的 C++ 工具链和 CUDA Toolkit，在 WSL2 里会省事一些（笔者补充）。

在网页版的带宽估算器中选择“RTX 4060”，可以比较两种实现的理想前向耗时。两种耗时下限之差不能保证实际节省的时间，实际加速要在同一设备上测量。

![[IF11-where.svg]]
*图：这一篇把 HIP 内核接进了 PyTorch。*

### 考验一下

> [!question] 第 1 题
> 为什么 x * torch.sigmoid(x) 比融合算子慢？
>
> > [!success]- 看答案与解析
> > 前向要启动两个内核，中间结果 temp 要写回显存再读出来：每个元素进出显存 5 次，融合只要 2 次。反向也一样，原生要读写好几趟。

> [!question] 第 2 题
> 一个张量做过 transpose，直接把 data_ptr 交给内核，会发生什么？怎么办？
>
> > [!success]- 看答案与解析
> > 内核按内存顺序读，读到的顺序和逻辑形状对不上，结果是错的。在 C++ 里用 is_contiguous() 检查，或在 Python 里先调用 .contiguous()。

> [!question] 第 3 题
> 只启动 65,536 个线程，要处理 67,108,864 个元素，每个线程处理几个？
>
> > [!success]- 看答案与解析
> > 67,108,864 ÷ 65,536 = 1024 个：网格跨步循环让每个线程每次跳过 65,536 个位置接着算。

> [!question] 第 4 题
> ctx.save_for_backward(x) 是做什么用的？
>
> > [!success]- 看答案与解析
> > 把前向的输入 x 存起来，反向时取出来算 f′(x)，因为 Swish 的导数要用到 x。

> [!question] 第 5 题
> Swish 在 x = 0 处的导数是多少？在 x = −2 处是正还是负？
>
> > [!success]- 看答案与解析
> > x = 0 处是 0.5；x = −2 时导数为负（x 小于约 −1.28 时导数都是负的）。

> [!success] 学之前 → 现在你能
> - 说出 Python → Pybind11 → ATen → HIP 的调用链
> - 看懂 C++ 扩展里内核、包装层、setup.py 各管什么
> - 解释张量连续性和网格跨步循环
> - 用 torch.autograd.Function 接入自动求导，并用 gradcheck 验证梯度
> - 用“显存进出次数”解释融合为什么快，并估算能省多少时间

> [!quote] 给你的话
> 走到这里，你已经打通了从 Python 一路到 GPU 内核的整条链路：会写内核，会接进 PyTorch，会让它参与求导，还会怀疑并验证别人给的结果。最后这一点，比任何一个技巧都珍贵。
>
> Infra 这一部分到此告一段落。下一篇整理参考资料和 hello-rocm 的 AI 助手 Skill，帮你以后遇到问题时自己找到答案。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
