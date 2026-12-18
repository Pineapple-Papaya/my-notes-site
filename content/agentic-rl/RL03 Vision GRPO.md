---
title: "RL03 Vision GRPO · 让强化学习看见图片"
course: Datawhale · agentic-rl-lab
chapter: "03"
group: 多模态与前沿
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/vision-grpo/
updated: 2026-12-17
---
# RL03 Vision GRPO · 让强化学习看见图片

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/03-vision-grpo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：说清一张图片怎样变成 PyTRIO 的输入；解释为什么要核对图片 token 数；会把“准确率”拆成“格式率 × 条件准确率”，读懂这次 +16 个百分点到底从哪来。

> [!example] 眼前一亮 · +16 个百分点里，真正“变聪明”的不到 1 个
> Qwen3.5-4B 看图做中学几何选择题，训练 100 步后，固定 100 题的准确率从 **71% 涨到 87%**。看起来很漂亮。
>
> 可是把账拆开一算：**只看“写出了答案”的那些题，正确率从 94.7% 变成 95.6%，只涨了 0.9 个百分点**。剩下的提升从哪来？来自模型**更稳定地把答案写进 `\boxed{}`**。以前有 25 道题“没交卷”，现在只剩 9 道。
>
> ![[RL03-waffle.svg]]
> *图：数据来自课程 readme 的评测结果：Base 75 题格式正确、其中 71 题答对；step 100 有 91 题格式正确、其中 87 题答对。*
>
> 这不是坏消息。它说明你的 reward 在奖励什么，模型就会先学什么。学会**拆开指标看**，比看到一个大涨的数字更重要。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | 多模态 prompt 的构造 | 能画出“文字 chunk + 图片 chunk + 文字 chunk”，说出 `expected_tokens` 是什么 |
> | ★★★ 掌握 | 位置对齐的检查 | 能解释为什么 `response.input_tokens == len(prompt)` 不相等就必须报错 |
> | ★★★ 掌握 | 拆解准确率 | 会算“准确率 = 格式率 × 条件准确率”，并据此判断提升来自哪里 |
> | ★★ 理解 | 训练与评测配置 | 知道 8 题 × 8 回答、LoRA rank 32、学习率 4e-5、评测 temperature 0 |
> | ★★ 理解 | 结果边界 | 知道这只是固定 100 题、单个 seed 的对比；9 道没写出答案的题全部被 1024 token 截断 |
> | ★ 知道 | 文件分工 | `download-dataset.py` / `train.py` / `eval.py` / `analysis.py` 各做什么 |

## 一、这次训练了什么？

前面几章的 prompt 都是纯文字。这一章把整条 RL 链路推进到**多模态**：模型先看一张几何图，再读题目和四个选项，同一道题采样一组回答，最后靠“选项对不对”这个可验证奖励在线更新。

![[RL03-geoqa.svg]]
*图：GeoQA 的字段分工。题目示例取自数据集页面，几何图由笔记重画。*

GeoQA 是中文几何问答数据集，共 5,010 条。每条样本有几何图、题目、四个选项、正确选项编号 `label`，还有数据集自带的解析等字段。注意**解析不会送给模型**：这不是 SFT（照着标准答案抄），而是让模型自己做、做完再判分。

| 项目 | 配置 |
| --- | --- |
| Base 模型 | `Qwen/Qwen3.5-4B` |
| 训练方式 | LoRA，rank 32 |
| 优化方法 | 组相对 advantage + `importance_sampling` |
| 正式训练 | 100 步；每步 8 道题，每题 8 个回答 |
| 最大生成长度 | 1,024 tokens |
| 学习率 | `4e-5` |
| 模板 | `enable_thinking=False`（关掉模板自带的思考模式，但 prompt 仍要求先简短推理） |

## 二、一张图片怎样进入 PyTRIO？

这是 Vision GRPO 和纯文本 GRPO **唯一真正不同**的地方。

![[RL03-chunks.svg]]
*图：多模态 prompt 的构造：文字 chunk + 图片 chunk + 文字 chunk。*

1. 消息里同时放文字和图片占位符，用模型自己的 chat template 渲染；
2. 渲染出的 prompt 里有一个 `<|image_pad|>`，沿它切成三段：**文字 chunk + 图片 chunk + 文字 chunk**；
3. 图片送进去之前做两步处理：
   - 把带透明通道的 RGBA 图贴到**白色背景**上转成 RGB，避免透明区域变黑；
   - 用模型的 image processor 算出这张图会变成多少个视觉 token，写进 `ImageChunk.expected_tokens`。

> [!note] 前置补给 · 图片为什么会变成“很多个 token”？
> 视觉语言模型会把图片切成一个个小方块（patch），每个方块经过视觉编码器后变成一个向量，和文字 token 排在同一条序列里。所以一张图在模型眼里，就是**一串“看不懂的 token”**，数量取决于图片分辨率。`expected_tokens` 就是本地预先算好的这串 token 的长度。

采样完成后，代码会立刻核对：

```python
response.input_tokens == len(prompt)
```

为什么这么较真？看这张图：

![[RL03-misalign.svg]]
*图：示意图：如果本地估计的图片 token 数和远端不一致，所有训练字段都会错位。*

> [!important] 一句话记住
> 多模态训练最怕的不是报错，而是**悄悄错位**。target、旧 logprob、advantage 都按同一套“位置坐标”排好，图片少算一个 token，整条回答就对不上了。宁可当场停下，也不要带着错位训练。

## 三、训练闭环：和 GRPO 一模一样

图片进来之后，剩下的流程你在上一章已经全部见过：

```text
GeoQA 图文题目 → 当前 LoRA 存出 sampler → 同题并发采 8 个回答
→ 解析最后一个 \boxed{A-D} → 对了 1 分，否则 0 分
→ 组内算 advantage → 构造多模态 Datum → 更新 LoRA
```

举个例子：一道题的 8 个回答里 6 个对、2 个错，组平均 0.75。对的 advantage 是 1 − 0.75 = +0.25，错的是 0 − 0.75 = −0.75。全对或全错的题照例记为 degenerate、跳过。

构造 Datum 时，`model_input` 由“原来的三段 prompt chunk + 回答去掉最后一个 token”拼成；prompt 文字和**图片位置**在 `target_tokens`、`logprobs`、`advantages` 里全部填 0：

| 字段 | 文字 + 图片区间 | 回答区间 |
| --- | --- | --- |
| `model_input` | 完整图文 chunks | `completion[:-1]` |
| `target_tokens` | `0` 占位 | 完整 completion tokens |
| `logprobs` | `0.0` 占位 | 采样时返回的旧 logprob |
| `advantages` | `0.0` 占位 | 这条回答的组相对 advantage |

## 四、怎么跑起来？

所有命令都从仓库根目录运行（项目锁定 `pytrio==0.2.9`）。下面每条训练命令都会**消耗 PyTRIO 额度**，跑之前先确认余额。

**下载数据（会生成 3,503 条训练 + 固定 100 条测试）**

```bash
uv run python experiments/vision-grpo/download-dataset.py
```

**先跑 1 步冒烟测试：检查图片、token 对齐、reward 和异步 API**

```bash
uv run python experiments/vision-grpo/train.py \
  --steps 1 --batch-size 1 --group-size 4 --max-tokens 256 \
  --save-every 0 --no-save-weights --show-samples --swanlab-mode disabled
```

1 题 × 4 个回答很可能恰好全对或全错，这时脚本正常跑完 rollout，但**这一步没有 backward**。想验证完整的更新链路，可以把 `batch-size` 或 `group-size` 调大一点。

正式复现是 100 步、8 题 × 8 回答、`--max-tokens 1024`、`--learning-rate 4e-5`、每 25 步保存一次。每次保存会打印两种路径：

- `sampler_weights`：用来**推理和评测**；
- `training_state`：用来**恢复训练**（包含优化器状态）。

> [!info] 在真实项目里 · 花了多少钱
> 作者一次 20 步的小规模会话，页面显示花销 **¥5.06**（33.79K prefill tokens、0.40M train tokens、0.62M sample tokens）。100 步正式实验**不能简单乘 5**：输出长度、degenerate 比例、batch 配置和服务价格都会影响最终消耗。

## 五、训练时看什么？

![[RL03-swanlab.jpg]]
*图：作者 20 步小规模试跑的 SwanLab 曲线：左边 reward，右边 format_rate。两条线几乎一模一样，而且第 1 步就从 0.27 左右跳到 0.8 以上。（课程原图）*

| 指标 | 含义 |
| --- | --- |
| `reward` | 这一批题的平均分 |
| `format_rate` | 能解析出 `\boxed{A-D}` 的回答比例 |
| `degenerate_fraction` | 整组同分、没有相对信号的题目比例 |
| `train_datums` | 真正进入训练的回答数 |
| `rollout/completion_tokens_mean` | 平均生成长度 |

> [!example] 亲眼看见 · 从曲线能读出什么
> reward 和 format_rate 两条线**几乎重合**。这和开头的发现完全一致：在这个任务上，“写没写出答案”几乎决定了“对没对”，因为模型只要写出答案，九成五都是对的。训练早期 reward 的快速上涨，主要是格式的快速上涨。

## 六、评测：拆开看才看得懂

`eval.py` 一次只评一个模型：不传 `--model-path` 评 Base，传入 `sampler_weights` 路径评训练后的 checkpoint。两次都用同一份 100 题、seed 42、**temperature 0.0**（贪心解码，结果可复现）、最多 1,024 tokens。

| 模型 | Accuracy | Format rate | 采样速度 | 总耗时 |
| --- | ---: | ---: | ---: | ---: |
| Base | 71.0% | 75.0% | 2.20 sample/s | 48.65 s |
| GRPO step 100 | 87.0% | 91.0% | 2.35 sample/s | 49.45 s |

![[RL03-eval.svg]]
*图：评测结果（课程 readme）。条件准确率由表中数字计算。*

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/03-vision-grpo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!warning] 容易踩坑 · 训练后还剩 9 道题没写出答案
> 这 9 条回答**全部生成到 1,024 token 上限被截断**，推理没写完。其余 91 条格式正确的回答平均只有 278.8 tokens。继续训练时要同时盯住 reward、format rate 和回答长度：如果模型发现“想得越长越容易对”，它可能越写越长，最后撞上长度上限反而交不了卷。第 07 章 DAPO 的“超长惩罚”就是为这种情况准备的。

## 七、这次实验的边界

- 测试集是从 759 条 test 里**固定抽的 100 条**，只跑了**一个 seed**，不能当完整 benchmark 结果；
- reward 只检查最终选项，**不检查推理过程**对不对；
- 没写出可解析答案也是 0 分，所以结果同时混合了“会不会做”和“守不守格式”两种能力；
- 采样速度和耗时取决于当时的服务环境，只是记录，不用比较。

![[RL03-knobs.svg]]
*图：Vision GRPO 的算法和 GRPO 一模一样，变的是输入：mask 要把图片位置也盖住。*

### 考验一下

> [!question] 第 1 题
> Vision GRPO 和纯文本 GRPO 相比，算法上改了什么？工程上多了什么？
>
> > [!success]- 看答案与解析
> > 算法上**几乎没改**：同样是组相对 advantage + importance_sampling。工程上多了**多模态 prompt 的构造**：文字 chunk + 图片 chunk（图片字节 + `expected_tokens`）+ 文字 chunk，以及图片预处理和 token 数核对。

> [!question] 第 2 题
> 本地估计的图片 token 数比远端少了 1 个，会发生什么？代码是怎么防的？
>
> > [!success]- 看答案与解析
> > 训练字段整体错位：target、旧 logprob、advantage 都对错了位置，模型会在错误的位置上学习，而且不会自己报错。代码在采样后核对 `response.input_tokens == len(prompt)`，不相等就立即报错。

> [!question] 第 3 题
> Base 有 75 题写出了答案、其中 71 题答对；训练后 91 题写出答案、87 题答对。分别算条件准确率，并说明提升主要来自哪里。
>
> > [!success]- 看答案与解析
> > 71/75 ≈ **94.7%**，87/91 ≈ **95.6%**，只涨 0.9 个百分点。总准确率 +16 个百分点主要来自**格式率 75% → 91%**：模型更稳定地把答案写进 `\boxed{}`。

> [!question] 第 4 题
> 训练用的 `answer`（解析）字段为什么不送给模型？如果送了，这还叫强化学习吗？
>
> > [!success]- 看答案与解析
> > 因为这里要的是模型**自己做题、靠结果对错学习**。把解析送进去，模型就能照抄，reward 也就失去意义；如果直接拿解析当目标逐字学习，那是 SFT（监督微调），不是 RL。

> [!question] 第 5 题
> 1 题 × 4 个回答的冒烟测试跑完了，但日志显示没有做 backward。这正常吗？
>
> > [!success]- 看答案与解析
> > 正常。4 个回答很可能全对或全错，advantage 全为 0，这组被当成 degenerate 跳过。想验证完整的更新链路，就调大 `batch-size` 或 `group-size`。

> [!success] 学之前 → 现在你能
> - 画出多模态 prompt 的三段 chunk，说清 `expected_tokens` 的来历
> - 解释“token 数对不上就报错”背后的错位风险
> - 用“准确率 = 格式率 × 条件准确率”拆解结果，一眼看出提升来自格式
> - 区分 `sampler_weights`（评测用）和 `training_state`（续训用）
> - 说出这次实验的边界：100 题子集、单 seed、不检查推理过程、9 题被截断

> [!quote] 给你的话
> 这一章你学到的最值钱的东西，可能不是“图片怎么进模型”，而是**拆指标的习惯**。很多论文里漂亮的大涨，拆开以后都会发现一部分来自格式、长度或者评测方式。能问出“这个提升到底从哪来”，你就已经在用研究者的眼光看实验了。
>
> 下一章换个口味：不用 RL，用一个 4B 模型做分类决策，看看“让模型说出概率”这件事有多微妙。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
