---
title: "IF12 参考资料与 hello-rocm Skill · 以后遇到问题，知道去哪里找答案"
course: Datawhale · hello-rocm
chapter: "12"
group: 04 参考
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/04-references/index.md
updated: 2026-12-17
---
# IF12 参考资料与 hello-rocm Skill · 以后遇到问题，知道去哪里找答案

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/12-references.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：把 hello-rocm Skill 加载进自己的 AI 编程工具；按问题类型找到对应的官方入口；从产品名查到架构和 gfx 代号；说出 ROCm 从 7.10 到 10.0.0 的版本脉络；认出资料里已经过时的安装命令。

> [!example] 眼前一亮 · 让你的 AI 助手也“学过”这门课
> 你现在用的 Claude Code 支持 Skills。hello-rocm 仓库里自带一个 Skill，把整门课的学习路径、资料索引、GPU 架构表和排障清单打包好了。复制到 `.claude/skills` 里，新开一个会话，AI 助手就能按这门课的资料回答 ROCm 问题。
>
> ![[IF12-skillmap.svg]]
> *图：hello-rocm Skill 索引的内容。*

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 遇到问题先查哪里 | 能按问题类型找到对应的官方入口：兼容性矩阵、硬件规格、安装文档、排障 |
> | ★★ 理解 | gfx 速查 | 从产品名找到架构和 gfx 代号，知道 gfx9、gfx11、gfx12 开头分别是哪一类 |
> | ★★ 理解 | hello-rocm Skill | 知道它索引了什么，会把它加载进自己的 AI 编程工具 |
> | ★ 知道 | 版本脉络 | 知道 7.10 → 7.14 → 10.0.0 这几步各改了什么 |
> | ★ 知道 | 资料的“保质期” | 能认出过时的安装命令 |

## 一、hello-rocm Skill

原文给了一句“一键提示”，复制给支持 Skills 的 AI 编程工具，它会自己判断怎么加载：

**一键提示（原文）**

```text
请使用当前仓库的 src/hello-rocm-skill 作为 hello-rocm Skill；如果你的工具支持 Skills、Rules 或 Agent 配置，请把它安装或加载到合适位置（例如 .claude/skills、.cursor/skills 或 .agents/skills），然后根据该 Skill 帮我学习、部署和排查 AMD ROCm。
```

也可以手动复制。以 Claude Code 为例，在 hello-rocm 仓库的根目录执行：

**手动安装到 Claude Code（原文）**

```bash
mkdir -p .claude/skills
cp -r src/hello-rocm-skill .claude/skills/hello-rocm
```

装好后新开一个会话，试试：“请加载 hello-rocm skill，帮我判断我的 AMD GPU 应该从哪个 ROCm 教程开始。”

> [!note] 小注
> 这两种方式都需要先把 hello-rocm 仓库下载到本地。Cursor 对应的目录是 `.cursor/skills`，其他工具可以用 `.agents/skills`。第 01 篇讲过它和 AMD Skills 的分工：学这门课、排查问题问 hello-rocm Skill，要 AMD 官方的最佳实践问 AMD Skills。

## 二、遇到问题，先查哪里

原文的参考资料页收录了上百个链接。下面这个小工具收了其中最常用的入口，输入关键词就能筛选：

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="ai-infra/web/12-references.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!important] 一句话记住
> “能不能用”查兼容性矩阵，“是什么规格”查 GPU 硬件规格，“怎么装”查框架的官方安装页，“怎么写”查 HIP 编程指南和库文档，“为什么报错”先问 hello-rocm Skill 的排障清单，再去 GitHub Discussions 提问。

## 三、从产品名找到 gfx 代号

安装 PyTorch、编译 llama.cpp 时都要用到 gfx 代号（第 00 篇）。原文建议的查法是：**先用产品名定位架构，再用 gfx 代号选安装源**。

![[IF12-family.svg]]
*图：架构、产品与 gfx 代号速查（依据原文的速查表整理）。*

> [!note] 小注 · 代号对上了，再查一次兼容性矩阵
> 同一个 gfx 代号下的产品，ROCm 支持程度也可能不同。原文提醒，完整的支持列表以 ROCm 10.0.0 的兼容性矩阵为准。

## 四、一年里的 ROCm

原文的“相关新闻”记录了 ROCm 这一年的变化。把它们排成一条线，第 00、01 篇讲的很多事情就串起来了：

![[IF12-timeline.svg]]
*图：ROCm 的版本脉络。*

## 五、常用开发工具

| AMD 工具 | 干什么 | NVIDIA 对应 |
| --- | --- | --- |
| hipcc | HIP 编译器（第 10 篇） | nvcc |
| rocprof | 性能分析（第 09 篇） | Nsight Systems / Nsight Compute |
| rocgdb | GPU 调试器 | cuda-gdb |
| hipify-clang | 把 CUDA 代码转成 HIP | 无 |
| amd-smi | 查看 GPU 状态（7.14.0 起取代 ROCm SMI） | nvidia-smi |

前四个来自原文的工具表；amd-smi 取自原文新闻里 7.14.0 的说明，NVIDIA 一列为笔者补充。

## 六、资料也有“保质期”

> [!warning] 容易踩坑 · 原文页面里有两处旧写法
> - **PyTorch 的安装命令**：工具表里写的是 `pip install torch --index-url https://download.pytorch.org/whl/rocm6.2`，这是 ROCm 6.2 时代的源。同一页的新闻写明，ROCm 10.0.0 的 pip 索引已经改为 `https://stable.repo.amd.com/rocm/whl-next/`，以第 00 篇的安装方式为准；
> - **apt 包名**：工具表里的 `hip-dev`、`rocprofiler` 是旧包名。同一页的新闻写明，7.14.0 起包名统一改成 `amdrocm-*` 前缀，旧名字可能装不上。具体包名以官方安装文档为准。
>
> 看到一份教程，先看它对应哪个 ROCm 版本，再决定照不照做。

## 七、对照：NVIDIA 这边去哪查

| 想知道什么 | AMD / ROCm | NVIDIA / CUDA |
| --- | --- | --- |
| 我的卡支不支持 | ROCm 兼容性矩阵 | CUDA 的 GPU 支持列表 |
| 卡的代号 | gfx 代号（如 gfx1151） | 计算能力（你的 4060 是 8.9，即 sm_89） |
| 怎么写 GPU 代码 | HIP 编程指南 | CUDA C++ Programming Guide |
| 性能分析 | rocprof | Nsight Systems / Nsight Compute |
| 去哪提问 | ROCm GitHub Discussions | NVIDIA Developer Forums |

NVIDIA 一列为笔者补充。

![[IF12-where.svg]]
*图：参考资料覆盖了软件栈的每一层。*

### 考验一下

> [!question] 第 1 题
> 想知道自己的显卡在 ROCm 10.0.0 下支不支持，该查哪份资料？
>
> > [!success]- 看答案与解析
> > ROCm 兼容性矩阵（Compatibility Matrix）。

> [!question] 第 2 题
> Radeon 890M 的 gfx 代号是什么？属于哪个架构？
>
> > [!success]- 看答案与解析
> > gfx1150，RDNA 3.5。

> [!question] 第 3 题
> 有人说“我的核显是 gfx3.5”，该怎么纠正？
>
> > [!success]- 看答案与解析
> > RDNA 3.5 对应的 gfx 代号是 gfx1150、gfx1151、gfx1152 这类，不存在“gfx3.5”。

> [!question] 第 4 题
> 教程里写 pip install torch --index-url https://download.pytorch.org/whl/rocm6.2，能直接照做吗？
>
> > [!success]- 看答案与解析
> > 不能。那是 ROCm 6.2 时代的源；ROCm 10.0.0 的 pip 索引是 stable.repo.amd.com/rocm/whl-next/，按第 00 篇安装。

> [!question] 第 5 题
> hello-rocm Skill 要放到 Claude Code 的哪个目录？
>
> > [!success]- 看答案与解析
> > 项目里的 .claude/skills/ 目录下，比如 .claude/skills/hello-rocm。

> [!success] 学之前 → 现在你能
> - 把 hello-rocm Skill 加载进自己的 AI 编程工具
> - 按问题类型找到对应的官方入口
> - 从产品名查到架构和 gfx 代号
> - 说出 ROCm 从 7.10 到 10.0.0 的主要变化
> - 认出过时的安装命令

> [!quote] 给你的话
> 会找资料，是自学能走多远的关键。这一篇没有新的公式和代码，可它给你的是一张地图：以后不管遇到新显卡、新版本还是新报错，你都知道先去哪里看。
>
> 最后一篇是 AMD YES 项目合集：看看大家用 AMD 显卡做出了哪些有意思的东西，也给你下一步的实践找个方向。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
