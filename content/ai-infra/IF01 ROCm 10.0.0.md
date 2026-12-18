---
title: "IF01 ROCm 10.0.0 · 平台开始给 AI 编程助手写说明书"
course: Datawhale · hello-rocm
chapter: "01"
group: 00 环境
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/00-environment/rocm-10-0-0-release-notes.md
updated: 2026-12-17
---
# IF01 ROCm 10.0.0 · 平台开始给 AI 编程助手写说明书

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/01-rocm10.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说出 ROCm 10.0.0 相对 7.14.0 的主要变化；说清 TheRock 和 ROCm.AI 分别在哪一层；分清 AMD Skills、Hyperloom、ROCm CLI 各自解决什么问题；知道它们和 hello-rocm Skill 的分工。

> [!example] 眼前一亮 · 版本号从 7 直接跳到 10
> ROCm 7.14.0 发布后一个多月，下一个版本不是 7.15，而是 **10.0.0**（2026 年 8 月 26 日）。hello-rocm 的解读是：这次升级的重点不是“库又升了一档”，而是平台从**给库**推进到**给工作流**。
>
> 它要解决三个很现实的问题：装完环境，开发者仍要自己记 gfx 代号、选镜像、对驱动；AI 编程助手默认按 CUDA 的习惯写代码；推理优化还是“人看 profile、人改内核、人再测”，一轮以周计。
>
> ![[IF01-layers.svg]]
> *图：ROCm 10.0.0 的三层结构（按 hello-rocm 的版本解读整理）。*

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 三个新入口 | 说清 AMD Skills、Hyperloom、ROCm CLI 各做什么、什么时候用 |
> | ★★ 理解 | TheRock 的位置 | 知道 7.14.0 起 ROCm 用 TheRock 模块化构建，10.0.0 建在它上面 |
> | ★★ 理解 | 版本变化 | 知道 pip 索引换了地址、HIP SDK 退役、框架版本整体升级 |
> | ★ 知道 | 和 hello-rocm Skill 的分工 | 知道“学教程问 hello-rocm Skill，官方最佳实践问 AMD Skills” |

> [!note] 前置补给 · Skill 和 profile
> - **Agent Skill**：给 AI 编程助手（Claude Code、Cursor、Codex 等）准备的“任务说明书”，一个文件夹里有 `SKILL.md`、脚本和参考资料。助手发现任务匹配时会自动加载，按里面的做法干活；
> - **profile（性能剖析）**：程序运行时记录每个函数、每个 GPU 内核花了多少时间，用来找出“到底慢在哪”；
> - **内核（kernel）**：在 GPU 上并行执行的一个函数，比如一次矩阵乘法。改内核，就是改 GPU 实际执行的代码。

## 一、一张表看 7.14.0 → 10.0.0

| 维度 | 7.14.0（2026-07-15） | 10.0.0（2026-08-26） |
| --- | --- | --- |
| 定位 | TheRock 成为构建和发布基座 | 在 TheRock 之上推出 ROCm.AI |
| 开发体验 | 文档 + wheel + Docker，自己拼流程 | AMD Skills + Hyperloom + ROCm CLI |
| pip 索引 | repo.amd.com/rocm/whl-multi-arch/ | stable.repo.amd.com/rocm/whl-next/ |
| PyTorch | 2.12.0 | 2.13.0 |
| vLLM / SGLang | 0.23.0 / 0.5.13 | 0.27.0 / 0.5.15 |
| Windows 驱动 | Adrenalin 26.5.1 | Adrenalin 26.8.1 |
| Windows SDK | HIP SDK 和 Linux Core SDK 分开 | HIP SDK 退役，两边共用 Core SDK |
| 新硬件 | gfx1153（Ryzen AI 7 445 等） | Radeon RX 9050（gfx1200） |

> [!warning] 容易踩坑 · 两条路线的版本不要混写
> 官方 vLLM 验证镜像里的 PyTorch 是 **2.12.0**，pip 路线是 **2.13.0**。用 Docker 镜像就按镜像里的版本来，不要在镜像里再 pip 装另一版 PyTorch。

## 二、AMD Skills：让 AI 助手按 AMD 的路子写代码

AMD Skills 是一套按 Agent Skills 标准写好的目录。hello-rocm 的比喻很准确：**文档讲“API 有哪些选项”，Skill 讲“AMD 工程师默认会怎么选”**：用哪张镜像、哪个 gfx、哪组环境变量、启动服务前先检查什么。

官方目录分三块：

| 类别 | 例子 | 做什么 |
| --- | --- | --- |
| 端侧（Ryzen AI PC） | `local-ai-use` | 把生图、语音合成、语音识别转到本地服务 |
| 跨栈 | `rocm-doctor` | 对照已知错误配置诊断 ROCm / PyTorch / llama.cpp |
| 服务器（Instinct） | `serving-llms-on-instinct` | 检测硬件、核对显存、套 vLLM 配方、拉起服务 |
| 服务器（Instinct） | `hyperloom-workload-optimizer` | 装 Hyperloom，对推理做端到端自动优化 |

安装方式是 `npx skills add amd/skills`，也可以手动拷到 `~/.claude/skills/` 等目录。

> [!important] 一句话记住 · 和 hello-rocm Skill 怎么分工
> 两者可以同时装：问“我该看 hello-rocm 哪一章、gfx 怎么填”，交给 **hello-rocm Skill**（管这个教程怎么学、怎么排障）；问“按 AMD 官方路径在 MI300X 上起 vLLM、用 Hyperloom 提吞吐”，交给 **AMD Skills**（管官方验证过的最佳实践）。

## 三、Hyperloom：自动做性能优化

![[IF01-loop.svg]]
*图：Hyperloom 的优化循环和组件。*

你给它模型、框架、GPU、并行度和序列长度，它自己剖析、提方案、改代码、跑基准、核对正确性。AMD 的说法是：过去按周计的手工优化，可以压到按小时，还能搜到人手来不及试的组合。它吃的是 rocprofiler-sdk 产生的 trace，再往上多做了“改代码”这一步。

> [!tip] 打个比方
> 以前的性能优化像看病：医生看化验单（profile）、开药（改内核）、复查（再测），一轮要好几天。Hyperloom 像一个会自己开化验单、看结果、换药、再复查的系统，医生只需要说“我想让吞吐再高一点”。

## 四、ROCm CLI：一条命令走完

![[IF01-cli.svg]]
*图：ROCm CLI 的常用命令。*

它最实用的两点：**多运行时并存**，升级出了问题可以回滚；**隔离旧环境**，如果机器上已经有手动建的 `.venv` 或 `/opt/rocm`，`rocm examine` 会把它标成“未托管”，`rocm install sdk` 不会覆盖它，而是在旁边另建一套。最低 Linux 要求是 Ubuntu 24.04。

hello-rocm 仍然把 `uv pip` 当作可复现的基线（版本写得清清楚楚）；新机器只想先跑起来，可以先试 ROCm CLI。

## 五、对照 NVIDIA

| ROCm 10.0.0 | NVIDIA 那边大致对应 |
| --- | --- |
| TheRock 模块化 SDK | CUDA Toolkit 的各个组件可以单独装（如 cuda-runtime、cublas） |
| rocprofiler-sdk | Nsight Systems / Nsight Compute |
| ROCm CLI 的 `rocm serve` | 没有完全对应的官方工具，常用 NIM、Ollama 等 |
| AMD Skills / Hyperloom | 没有完全对应的官方工具 |

（右列是笔者的类比，不是 hello-rocm 原文内容，仅供理解。）

![[IF01-where.svg]]
*图：ROCm 10.0.0 的变化一头在最底层的打包发布，一头在最上层的开发体验。*

### 考验一下

> [!question] 第 1 题
> ROCm 10.0.0 和 7.14.0 相比，最大的不同在哪？
>
> > [!success]- 看答案与解析
> > 在 TheRock 之上推出 ROCm.AI：AMD Skills、Hyperloom、ROCm CLI，把平台从“提供库”推进到“提供工作流”。

> [!question] 第 2 题
> 想让 Claude Code 按 AMD 官方的做法在 MI300X 上部署 vLLM，该装什么？
>
> > [!success]- 看答案与解析
> > AMD Skills（例如 serving-llms-on-instinct）。

> [!question] 第 3 题
> Hyperloom 的优化循环有哪几步？
>
> > [!success]- 看答案与解析
> > Profile → Analyze → Plan → Optimize → Validate，然后再来一轮。

> [!question] 第 4 题
> 机器上已经有手动建的 ROCm 环境，用 ROCm CLI 会不会把它覆盖掉？
>
> > [!success]- 看答案与解析
> > 不会。rocm examine 会把它标成未托管，rocm install sdk 在旁边另建托管运行时。

> [!success] 学之前 → 现在你能
> - 说出 10.0.0 相对 7.14.0 的主要变化
> - 分清 TheRock（构建发布）和 ROCm.AI（开发工作流）
> - 说清 AMD Skills、Hyperloom、ROCm CLI 各自的用途
> - 知道 hello-rocm Skill 和 AMD Skills 的分工

> [!quote] 给你的话
> 这一篇有个很有意思的信号：GPU 平台开始专门为 AI 编程助手准备材料了。你平时用 Claude Code 学习，其实已经站在这个趋势里。以后选工具链时，“AI 助手用起来顺不顺手”可能会和“性能高不高”一样重要。
>
> 下一篇看 AI PC 上的另一块算力：NPU。它不走 ROCm，却能安静地跑一个 4B 级别的多模态模型。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
