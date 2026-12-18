---
title: "IF00 ROCm 环境 · 把 GPU 运行时装进一个虚拟环境"
course: Datawhale · hello-rocm
chapter: "00"
group: 00 环境
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/00-environment/index.md
updated: 2026-12-17
---
# IF00 ROCm 环境 · 把 GPU 运行时装进一个虚拟环境

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/00-environment.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清 ROCm 7.10.0 前后安装方式的区别；按显卡查出 gfx 代号并写出对应的安装命令；说出 Windows 和 Ubuntu 安装各要注意什么；遇到 is_available() 为 False 时知道先查哪里；把每一步对应到你熟悉的 CUDA 流程。

> [!example] 眼前一亮 · 卸载 ROCm，只需要删一个文件夹
> hello-rocm 的环境篇里，“卸载 ROCm”这一节只有一行命令：
>
> ```text
> rmdir /s /q .venv
> ```
>
> 几年前，在 Linux 上装 ROCm 意味着动内核、装驱动、往 /opt/rocm 里塞一整套库，装错了要花半天清理。现在 GPU 运行时跟着 PyTorch 的 wheel 一起装进项目自己的 `.venv`，用完删掉文件夹就干净了。这一篇把这套新流程讲清楚。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 新的安装方式 | 说清“驱动装在系统里，ROCm 运行时和 PyTorch 装进虚拟环境” |
> | ★★★ 掌握 | gfx 代号 | 会查自己显卡的 gfx 代号，知道它写在安装命令的哪里 |
> | ★★ 理解 | 两个平台的差别 | 知道 Windows 要对驱动和系统版本、关安全功能；Ubuntu 要加用户组 |
> | ★★ 理解 | 校验与排错 | 会用 is_available() 和一次矩阵乘法校验，知道三种常见故障 |
> | ★ 知道 | 其他安装路径 | 知道还有 apt 系统级安装、一键脚本、ROCm CLI |

> [!note] 前置补给 · uv、虚拟环境和 wheel
> - **虚拟环境（venv）**：一个独立的 Python 文件夹，装在里面的包不影响系统和其他项目。删掉它，就像什么都没装过；
> - **uv**：用 Rust 写的 Python 包管理器，可以装 Python、建虚拟环境、装包，比 pip 快很多。hello-rocm 全程用它；
> - **wheel**：Python 包的安装文件格式。ROCm 版 PyTorch 的 wheel 里自带了 GPU 运行时需要的库，所以不用再单独装一整套 ROCm；
> - **extras**：包名后面方括号里的可选项，比如 `torch[device-gfx1151]`，告诉安装器“给我 gfx1151 架构的版本”。

## 一、新旧两种装法

![[IF00-before.svg]]
*图：7.10.0 起，ROCm 可以像 CUDA 版 PyTorch 一样装进虚拟环境。*

这次变化的关键在于**分工**：显卡驱动仍然装在系统里（Windows 上是 Adrenalin 驱动），而 ROCm 运行时和 PyTorch 一起装进项目的虚拟环境。这和你在 NVIDIA 上装 `torch==2.x+cu12x` 一模一样：系统里有显卡驱动，CUDA 运行时的库跟着 PyTorch 的 wheel 一起来。

hello-rocm 以 **ROCm 10.0.0** 为统一基线：PyTorch 2.13.0、Python 3.11～3.14 都可以。

## 二、先查清你的 gfx 代号

AMD 的每一代 GPU 有一个 LLVM target 代号，安装时要写进 extras。

![[IF00-gfx.svg]]
*图：节选自 hello-rocm 的 GPU 架构对照表（ROCm 10.0.0）。*

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="ai-infra/web/00-environment.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!tip] 为什么要分架构？
> GPU 程序最终要编译成这块芯片能直接执行的机器码，不同架构的指令集不一样。NVIDIA 的 wheel 通常把几种常见架构的机器码打包在一起；ROCm 这边按架构拆成不同的 extras，包更小，也可以选 `device-all` 一次装全。

## 三、安装流程

![[IF00-steps.svg]]
*图：按 hello-rocm 环境基线整理；版本以 ROCm 10.0.0 为准。*

**Windows 上最容易出错的是前置条件**：hello-rocm 要求 Windows 11 **25H2** 和 Adrenalin **26.8.1** 驱动，版本不符 ROCm 就跑不起来；还要卸载旧的 HIP SDK（10.0.0 起 HIP SDK 已经退役，Windows 和 Linux 共用 ROCm Core SDK），并关闭 Defender 应用防护（WDAG）和智能应用控制（SAC）。需要编译自定义算子时，再装 Visual Studio 2022 的 C++ 桌面开发组件。

**平台建议**：Windows 可以体验和做轻量推理，但 rocminfo、amd-smi、多卡、容器部署等工具链在 **Ubuntu 24.04** 上更完整，hello-rocm 建议把 Ubuntu 作为主力开发环境。

**校验安装（Windows / Linux 通用）**

```bash
python -c "import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.get_device_name(0))"
# 期望：2.13.0+rocm10.0.0 True AMD Radeon Graphics
```

```python
import torch
x = torch.randn(3, 3, device='cuda')   # ROCm 上照样写 'cuda'
y = torch.randn(3, 3, device='cuda')
print(x @ y)
```

## 四、装完却用不了

![[IF00-trouble.svg]]
*图：hello-rocm 环境篇“常见问题”表的三种情况。*

## 五、对照：在你的 RTX 4060 上

| 步骤 | AMD · ROCm | NVIDIA · CUDA |
| --- | --- | --- |
| 显卡驱动 | Adrenalin（Windows）/ amdgpu（Linux） | NVIDIA 驱动 |
| 架构代号 | gfx1151、gfx1201…… | sm_89（RTX 40 系） |
| 装 PyTorch | `torch[device-gfxXXXX]==2.13.0+rocm10.0.0` | `torch==…+cu12x`（官网选 CUDA 版本） |
| 看设备 | `rocminfo`、`amd-smi` | `nvidia-smi` |
| 校验 | `torch.cuda.is_available()` | 同左 |

> [!warning] 容易踩坑 · 不要照抄到自己的机器上
> 这些命令针对 AMD 显卡。你的 RTX 4060 请继续用 CUDA 版 PyTorch，按 PyTorch 官网选择 CUDA 版本安装即可。另外，按我们的约定，任何 `pip install` 都先说清楚装什么、装到哪个环境，你确认后再执行。

![[IF00-where.svg]]
*图：这一篇打通的是最下面的驱动、运行时，和最上面要用的 PyTorch。*

### 考验一下

> [!question] 第 1 题
> ROCm 7.10.0 之后，“装 ROCm”和“装 PyTorch”的关系变成了什么样？
>
> > [!success]- 看答案与解析
> > GPU 运行时跟着 ROCm 版 PyTorch 的 wheel 一起装进虚拟环境；系统里只需要显卡驱动。卸载时删掉 .venv 即可。

> [!question] 第 2 题
> 一台 Ryzen AI Max+ 395 笔记本，安装命令的 extras 该写什么？
>
> > [!success]- 看答案与解析
> > device-gfx1151（它的核显 Radeon 8060S 是 gfx1151 架构）。

> [!question] 第 3 题
> Windows 上 is_available() 返回 False，最先检查什么？
>
> > [!success]- 看答案与解析
> > 驱动版本（hello-rocm 要求 Adrenalin 26.8.1）和 Windows 版本（11 25H2）。

> [!question] 第 4 题
> Linux 上提示 No GPU detected，常见原因是什么？
>
> > [!success]- 看答案与解析
> > 当前用户没有加入 render、video 组，没有 GPU 设备的访问权限。

> [!question] 第 5 题
> 在 ROCm 上做矩阵乘法，device 参数写什么？
>
> > [!success]- 看答案与解析
> > 'cuda'。ROCm 版 PyTorch 沿用了 CUDA 的接口名。

> [!success] 学之前 → 现在你能
> - 说清新的安装方式：驱动在系统，运行时和 PyTorch 在虚拟环境
> - 按显卡查出 gfx 代号，写出对应的安装命令
> - 说出 Windows 和 Ubuntu 各自的注意事项
> - 按现象定位三种常见故障
> - 把每一步对应到 NVIDIA / CUDA 的做法

> [!quote] 给你的话
> 环境这一步最枯燥，却最能体现“基础设施”的意义：它决定了后面所有东西能不能跑。你已经知道 ROCm 和 CUDA 在这一层几乎同构，以后换任何一种硬件，都可以按同样的思路去查：驱动、架构代号、运行时、框架。
>
> 下一篇看 ROCm 10.0.0 带来的新东西：不只是更新了库，而是开始给 AI 编程助手准备“说明书”了。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
