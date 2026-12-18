---
title: "IF13 AMD YES 项目合集 · 11 个实战项目，挑一个开始动手"
course: Datawhale · hello-rocm
chapter: "13"
group: 05 AMD YES
tags: [infra, infra/chapter]
source: https://github.com/datawhalechina/hello-rocm/blob/master/docs/zh/05-amd-yes/index.md
updated: 2026-12-17
---
# IF13 AMD YES 项目合集 · 11 个实战项目，挑一个开始动手

> [!info] 图文网页版（含交互小实验）
> <a href="ai-infra/web/13-amd-yes.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说出 11 个项目各练什么、难度多大、需要什么硬件；看懂 Agent 的“观察—行动—反馈”循环和约束式设计；解释投机解码的速度为什么取决于内容好不好猜；估算超大 MoE 在 128 GB 统一内存上能不能放下；为自己挑一个合适的项目。

> [!example] 眼前一亮 · 写代码比聊天快一倍
> 同一台 Ryzen AI MAX+ 395，同一个约 126B 参数的 Qwen3.8-Flash 模型，同样的设置：生成代码 **46.3 tok/s**，结构化 JSON **48.8 tok/s**，中文闲聊却只有 **22.9 tok/s**。
>
> ![[IF13-mtp_load.svg]]
> *图：投机解码的速度取决于内容好不好猜。*
>
> 差别不在模型大小，而在**内容好不好猜**。这个部署用了投机解码：一个小“草稿”先猜后面几个 token，大模型一次性核对。代码和 JSON 格式规整，草稿几乎全猜中；中文闲聊变化多，草稿大部分猜错，白跑一趟。这是 AMD YES 合集里的一个项目，这一篇带你逛一逛全部 11 个。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 挑一个项目动手 | 按自己的硬件和兴趣选出合适的项目，知道它和本课哪几篇相关 |
> | ★★ 理解 | Agent 循环 | 说出“观察 → 候选动作 → 模型选择 → 执行 → 反馈”，以及约束式设计为什么更稳 |
> | ★★ 理解 | 投机解码 | 解释草稿接受率怎样决定速度，为什么草稿不是猜得越多越好 |
> | ★ 知道 | 超大 MoE 的内存账 | 知道 128 GB 统一内存放一个约 100 GiB 的模型意味着什么 |
> | ★ 知道 | 其余项目 | 知道视觉、微调、推荐系统、具身智能、从零训练各有一个入口 |

## 一、项目地图

![[IF13-map.svg]]
*图：AMD YES 的 11 个项目。*

原文建议的顺序是：**先做 toy-cli 熟悉大模型调用，再挑感兴趣的案例深入，最后挑战 Happy-LLM 的分布式训练。**

| 项目 | 做什么 | 和本课的联系 |
| --- | --- | --- |
| toy-cli | 极简的命令行代码 Agent，本地 LM Studio 加载 4B 小模型 | 第 03 篇（部署方式） |
| Minesweeper Agent | 让 Gemma 4 E4B 通过工具玩 4×4 扫雷 | 第 04 篇（Gemma 4） |
| 微信跳一跳 | YOLOv10 识别画面，自动控制手机跳跃 | 第 00 篇（ROCm + PyTorch） |
| Chat-甄嬛 | 用《甄嬛传》台词对 Llama-3.1-8B 做 LoRA 微调 | 第 06、07 篇（LoRA） |
| 智能旅行规划助手 | HelloAgents 框架 + MCP 调用高德地图，本地 30B 模型 | Agent 与 MCP |
| OpenClaw | 全本地的消息网关 + AI 助手，数据不出本机 | 第 04 篇（显存） |
| Torch-RecHub | DeepFM、DIN、DSSM、MMOE 等推荐模型，含 ONNX 导出 | 实验跟踪（SwanLab） |
| Every Embodied | 在 MuJoCo 里复刻 ACT、SmolVLA、Pi0、Pi0.5 抓取策略 | 模仿学习、VLA |
| DeepSeek-V4-Flash | 在 Strix Halo 上用原生 HIP 部署超大 MoE | 第 09 篇（带宽） |
| Qwen3.8-Flash-CIRU | 在 Strix Halo 上部署约 126B 的 MoE，带投机解码 | 第 09 篇 |
| Happy-LLM | 从零实现并训练 LLaMA2，再用 DeepSpeed 多卡训练 | 第 06 篇（预训练 → SFT） |

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="ai-infra/web/13-amd-yes.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

## 二、Minesweeper Agent：Agent 是怎么“动手”的

聊天机器人只会回话，Agent 要和环境打交道：看状态、选动作、调工具、拿反馈，再来一轮。原文用一个 4×4 的扫雷棋盘把这个循环拆开来看：

![[IF13-agentloop.svg]]
*图：Minesweeper Agent 的循环（依据原文的内容大纲整理）。*

> [!tip] 和 RL 课连起来
> 这个“观察 → 动作 → 反馈”的循环，正是强化学习里 Agent 与环境的交互方式。[[RL13 ALFWorld|RL 课第 13 篇的 ALFWorld]] 也是同样的结构，只是环境换成了家务任务，模型还要靠奖励来学习。

原文对比了两种做法：**约束式**由 Python 先算出合法动作，模型只负责挑；**自主式**让模型自己生成动作。小模型自己生成时容易出格，所以原文配了一整套稳定性设计。toy-cli 也给了类似的经验：模型越小，越要“降温”。

| 参数 | 4B / 8B 小模型 | 20B / 30B 中模型 | 120B MoE 大模型 |
| --- | --- | --- | --- |
| Temperature | 0.1（或 0） | 0.6 | 1.0 |
| Top_p | 0.7 | 0.85 | 1.0 |
| 上下文上限 | 8k–16k | 32k | 128k 以上 |

上表取自 toy-cli 的参数建议。原文的解释是：小模型在温度 1.0 下容易乱码或陷入死循环，4B/8B 模型的有效注意力在 16k 以后会明显下降。

## 三、微信跳一跳：视觉模型的完整闭环

![[IF13-jump.svg]]
*图：微信跳一跳的检测与控制闭环。*

整个项目从自己截图、标注数据开始，到训练 YOLOv10n，再到用 ADB 控制手机，是一个很完整的“数据 → 训练 → 部署”小闭环。按压时间和距离成正比，系数 k 需要自己调。

## 四、在 128 GB 统一内存上跑超大模型

两个最“硬核”的项目都跑在 Ryzen AI MAX+ 395（gfx1151，128 GB 统一内存）上：

![[IF13-halo.svg]]
*图：两个超大 MoE 在 Strix Halo 上的内存占用。*

| 实测项 | DeepSeek-V4-Flash | Qwen3.8-Flash-CIRU |
| --- | --- | --- |
| 运行方式 | lucebox 的 dflash_server，原生 HIP | CIRU 版 llama-server（带 PLE sidecar） |
| decode | 24.7–25.1 tok/s，上下文上限从 8K 开到 256K 几乎不变 | 22.9–48.8 tok/s，看内容好不好猜 |
| prefill | sparse 模式约 170–230 tok/s | 512–8K 约 380–400 tok/s |
| 下载 | 约 100 GiB | 约 127 GiB |

> [!abstract]- 想多懂一点 · 投机解码是怎么回事？
> 生成文字时，大模型每一步只吐一个 token，而每一步都要把全部权重从显存里读一遍（第 09 篇）。投机解码让一个很小的“草稿”先连猜后面几个 token，大模型再用一次前向把这些猜测一起核对：猜对几个，就等于一步生成了几个。Qwen3.8 的部署用的草稿是 MTP（多 token 预测）头，约 3.9 GiB。

草稿猜得越多，猜对时赚得越多；可一旦前面猜错，后面猜的全部作废，核对的开销却已经花了。原文把草稿深度从 1 扫到 6：

![[IF13-mtp_depth.svg]]
*图：MTP 深度扫描，数据来自原文。*

代码和 JSON 好猜，深度 4 时最快；中文闲聊难猜，深度 1 反而最好，深度 5 以后接受率掉到约 23%，速度明显下降。原文最后折中选了 4。

> [!warning] 容易踩坑 · 原文特别提醒的几个坑
> - 两个模型各要常驻约 100 GiB，**不能同时开**；
> - 不要设置 `HSA_OVERRIDE_GFX_VERSION`：覆盖成 11.0.0 会走错 Tensile 内核，sparse 模式容易直接中断。编译目标要写对 gfx1151，这又回到了第 00 篇的 gfx 代号；
> - DeepSeek-V4-Flash 的 sparse prefill 和 expert top-4 都是近似计算，要绝对精确就得换回 exact 模式，prefill 会掉回约 24 tok/s。

## 五、其余几个项目

- **OpenClaw**：新开一个对话就带着约 39K token 的上下文（记忆、人设、技能、工具描述），所以原文建议至少 24 GB 显存。第 04 篇的显存计算器里，上下文那一项就是这笔账。原文亮点里写的是“35B 参数大模型”，教程实际推荐的是总参数 26B、激活 4B 的 gemma-4-26b-a4b，以教程步骤为准；
- **Every Embodied**：用“抬起、搬运、释放、最终落点”组成严格的物理成功条件，并把纯策略、带辅助模块和带手写规则的结果分开报告，避免把脚本的成功算成模型的成功。这和 RL 课里反复强调的“评估要老实”是一回事；
- **Torch-RecHub**：推荐系统的入门路线，实验跟踪支持 SwanLab，就是你在 RL 课装过的那个工具；
- **Happy-LLM**：第 5 章用纯 PyTorch 从零实现 8000 万参数的 LLaMA2 并完成预训练和 SFT，第 6 章换成 Transformers + DeepSpeed 做多卡训练。

## 六、对照：在你的 RTX 4060 上

不少项目本身并不绑定 AMD：toy-cli 只需要一个本地模型服务，Minesweeper Agent 用的 Gemma 4 E4B 在 4 位量化下约 5.4 GB，Torch-RecHub 的框架本身支持 CUDA。换成 CUDA 版的 PyTorch 或 llama.cpp，在 8 GB 的 4060 上就能动手。两个 Strix Halo 项目则离不开 128 GB 统一内存，这正是这类 APU 的独特之处。（判断为笔者补充，未在 4060 上实测。）

![[IF13-where.svg]]
*图：这一篇站在最上面的应用层。*

## 七、全课回顾

![[IF13-journey.svg]]
*图：整门 AI Infra 课的路线。*

### 考验一下

> [!question] 第 1 题
> 原文建议按什么顺序做这些项目？
>
> > [!success]- 看答案与解析
> > 先做 toy-cli 熟悉大模型调用，再挑感兴趣的案例深入，最后挑战 Happy-LLM 的分布式训练。

> [!question] 第 2 题
> 同一个模型，为什么生成代码比中文闲聊快一倍？
>
> > [!success]- 看答案与解析
> > 部署用了投机解码。代码和 JSON 格式规整，草稿的接受率有 90%–100%；中文闲聊只有约 29%，猜错的部分都白算了。

> [!question] 第 3 题
> MTP 草稿的深度是不是越大越好？
>
> > [!success]- 看答案与解析
> > 不是。原文扫描发现深度 4 综合最好；深度 5、6 时中文接受率掉到约 23%，猜错浪费的开销超过了收益。

> [!question] 第 4 题
> Minesweeper Agent 的约束式和自主式有什么区别？
>
> > [!success]- 看答案与解析
> > 约束式由 Python 算出合法的候选动作，模型只负责挑；自主式由模型自己生成动作，再靠动作历史和重试兜底。约束式更稳。

> [!question] 第 5 题
> 为什么 OpenClaw 建议至少 24 GB 显存？
>
> > [!success]- 看答案与解析
> > 新开一个对话就占约 39K token 的上下文，长上下文的 KV cache 加上模型权重，需要较大的显存。

> [!question] 第 6 题
> DeepSeek-V4-Flash 的 decode 速度会随上下文上限变慢吗？
>
> > [!success]- 看答案与解析
> > 原文实测，上下文上限从 8K 开到 256K，decode 一直在 24.7–25.1 tok/s，内存也只多了约 1.5 GiB。

> [!success] 学之前 → 现在你能
> - 说出 11 个项目各练什么，按硬件和兴趣挑出适合自己的
> - 画出 Agent 的“观察—行动—反馈”循环，解释约束式设计
> - 解释投机解码的速度为什么取决于内容好不好猜
> - 算清超大 MoE 在 128 GB 统一内存上的内存账
> - 把整门 AI Infra 课串成一条线

> [!quote] 给你的话
> 恭喜你，走完了 AI Infra 这门课的全部 14 篇！
>
> 从装好 ROCm、查对 gfx 代号，到部署模型、估算显存；从 LoRA 微调，到看懂 GPU 内部、亲手写出融合算子，再到知道去哪里找答案。回头看第一篇时的自己，你已经能把“模型为什么跑得快或慢”拆开来讲清楚了。
>
> 接下来，挑一个让你心动的项目，哪怕只是 30 分钟的 toy-cli，亲手把它跑起来。学到的东西，在用起来的那一刻才真正属于你。期待看到你做出来的东西！

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
