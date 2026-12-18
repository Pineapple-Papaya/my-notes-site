---
title: "RL02 GRPO · 从组内比较开始"
course: Datawhale · agentic-rl-lab
chapter: "02"
group: 基础与优化
tags: [rl, rl/chapter]
source: https://datawhalechina.github.io/agentic-rl-lab/experiments/grpo/
updated: 2026-12-17
---
# RL02 GRPO · 从组内比较开始

> [!info] 图文网页版（含交互小实验）
> <a href="agentic-rl/web/02-grpo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>
> 读完你能：默写 GRPO 的五个动作；手算一组回答的 advantage；画出 Datum 的“右移一位”对齐；在 01-demo-sync.py 里找到采样、打分、优势、更新四个位置；看日志判断“这一步到底学没学到东西”。

> [!example] 眼前一亮 · 终端里一半的 step 写着：datums: 0
> 课程作者用 Qwen3.5-4B 在 GSM8K 小学数学题上跑 GRPO。终端里很多行长这样：
>
> `Step 34 | reward: 1.000 | degenerate: 100% | datums: 0 | train_tokens: 0 | loss_mean: n/a`
>
> 翻译过来是：这一步的 4 道题，每道采 8 个回答，**32 个全答对了**。全对，组内就分不出好坏，advantage 全是 0，于是这一步**一个 token 都没学**。
>
> 模型太强、题太简单，强化学习也会“饿肚子”。这一章带你看懂 GRPO 是怎么从“组内比较”里榨出学习信号的，也会看到它什么时候榨不出来。后面 DAPO 的“动态采样”专门解决的就是这个问题。

> [!abstract] 本章重点与深度
> | 深度 | 知识点 | 学到什么程度 |
> | --- | --- | --- |
> | ★★★ 掌握 | GRPO 五个动作 | 能默写：取题 → 每题采 G 个 → 打分 → 组内比较 → 更新 |
> | ★★★ 掌握 | 组相对优势 | 手算 `[1,0,1,0]` 的 advantage；知道论文版还会除以标准差、这会带来什么 |
> | ★★★ 掌握 | Datum 右移对齐 | 能解释 `model_input = prompt + completion[:-1]`、`target = completion`，以及 prompt 位置为什么填 0 |
> | ★★ 理解 | 训练循环代码 | 能在 `01-demo-sync.py` 里找到 sampler、reward、advantage、`forward_backward` + `optim_step` |
> | ★★ 理解 | 看懂日志 | 读懂 `reward`、`frac_degenerate`、`avg_gen_len`、`datums`、`train_tokens`、`clip_fraction` |
> | ★★ 理解 | 自定义 loss 的写法 | 说出 `forward_backward_custom` 的四步分工 |
> | ★ 知道 | 同步与异步脚本 | 知道 `02-demo-async.py` 把一个 batch 的 rollout 并发提交，逻辑不变 |

## 一、GRPO 从哪来：PPO 太重了

GRPO（Group Relative Policy Optimization）出自 2024 年 DeepSeek-AI 的 **DeepSeekMath** 论文（arXiv 2402.03300）。后来 DeepSeek-R1 也用它做强化学习，于是火遍全网。

它要解决的问题只有一句话：**PPO 好用，但太重。**

![[RL02-ppo_grpo.svg]]
*图：PPO 需要一个 value 模型给每个 token 估 baseline；GRPO 用同组回答的平均分代替它。*

PPO 是 actor-critic 方法，除了要训练的模型（actor），还得训练一个 **value 模型**（critic）来估计 baseline，也就是“这个位置正常能拿多少分”。对大模型来说，这个评委往往和被训练的模型一样大，显存和计算都要翻倍。数学题又只有最后的答案能打分，想让评委给每个 token 都估准分，本身就不自然。

GRPO 的办法很朴素：**让同一道题的几个回答互相比**。

<p align="center"><big>A<sub>i</sub> = r<sub>i</sub> − mean(r<sub>1</sub>, r<sub>2</sub>, …, r<sub>G</sub>)</big><br><small>组相对优势（demo 版）</small></p>

论文里通常还会再除以组内标准差做标准化：

<p align="center"><big>A<sub>i</sub> = ( r<sub>i</sub> − mean(r) ) ÷ std(r)</big><br><small>组相对优势（论文版）</small></p>

课程的 demo 为了逻辑清楚，只用了 `reward - mean_reward`。对 GSM8K 这种 0/1 reward，这已经足够跑出 GRPO 的核心效果。

> [!tip] 交互小实验
> 这里在网页版有一个可以动手操作的小实验：<a href="agentic-rl/web/02-grpo.htm" target="_blank" rel="noopener" data-router-ignore data-no-popover="true">打开网页版</a>

> [!abstract]- 想多懂一点 · 除以标准差是好事还是坏事？
> 从上面的小实验能看出：**一组里只答对一个时，除以标准差会把这个回答的 A 放大到 2 以上**。好处是难题上偶尔的成功会被重点学习；坏处是“题目难度”悄悄影响了每道题的权重。2025 年的 Dr. GRPO 论文专门讨论了这类偏差（它还指出按回答长度归一化会带来长度偏差），主张去掉这些归一化。第 07 章 DAPO 和第 08 章 GSPO 也会碰到“怎么归一化”的问题。

## 二、五个动作，一张图

![[RL02-steps.svg]]
*图：GRPO 的五个动作和代码里的函数名。*

课程 demo 的任务是 GSM8K 小学数学题，完整流程是：

1. 从 GSM8K train split 取一批题；
2. 把每道题渲染成 chat prompt；
3. 用当前 LoRA 权重保存出一个 sampler；
4. 对同一道题采样 `group_size` 个回答；
5. 从回答里抽取最后一个 `\boxed{...}`；
6. 和标准答案比较：答对 reward = 1，答错 = 0；
7. 在同一题的组内计算 advantage；
8. 构造 PyTRIO 的 `Datum`；
9. 用 `importance_sampling` / `ppo` / `cispo` 之一更新模型；
10. 记录 SwanLab，最后保存 LoRA 权重。

下面按顺序拆开看。

## 三、第一步：prompt 和 reward

![[RL02-prompt.svg]]
*图：prompt 由 few-shot 示范、题目和固定后缀拼成；reward 只看最后一个 `\boxed{}`。*

prompt 的最后会固定加一句后缀，要求模型把最终答案写进 `\boxed{}`。为了让模型更稳定地守格式，前面还塞了一个 few-shot 示范（数 strawberry 里有几个 r）。

reward 故意写得很朴素：

**experiments/grpo/01-demo-sync.py · 打分函数**

```python
def extract_boxed(text: str) -> str | None:
    matches = re.findall(r"\\boxed\{([^}]+)\}", text)
    if not matches:
        return None
    return matches[-1].strip()          # 只认最后一个 boxed


def grade_answer(response: str, ground_truth: str) -> float:
    answer = extract_boxed(response)
    if answer is None:
        return 0.0                      # 不守格式，直接 0 分
    return 1.0 if normalize_answer(answer) == normalize_answer(ground_truth) else 0.0
```

> [!info] 在真实项目里 · RLVR：能写判分函数，就能做强化学习
> 这种“用规则判对错”的做法叫 **RLVR**（Reinforcement Learning with Verifiable Rewards，可验证奖励的强化学习）。数学题、代码题（跑单元测试）、格式校验、工具调用是否成功，只要能写出判分函数，就不需要先训练一个 reward model。DeepSeek-R1-Zero 用的就是这种规则奖励。

## 四、第二步：用当前策略采一组回答

GRPO 不是每道题只生成一个答案，而是**对同一个 prompt 采样多个 completion**。advantage 是组内相对值，只有一个回答就没法比较。

```python
sampling_client = training_client.save_weights_and_get_sampling_client()   # 这一刻的权重 = 旧策略
result = sampling_client.sample(prompt=..., num_samples=group_size, ...)
```

这里有两个细节：

- **采样用 `sampling_client`，不用 `training_client`**。每个 step 都先把当前 LoRA 权重存成一个 sampler，它就是这一步的 old policy。后面 loss 用到的旧 logprobs 必须来自它当时的采样结果，不能等模型更新后再重算一遍充数。
- 每条回答保存三样东西：`tokens`（生成的 token）、`logprobs`（旧策略对这些 token 的对数概率）、`reward`（本地打的分）。这三样就是训练的全部原材料。

## 五、第三步：组内比较，算 advantage

假设某道题采了 4 个回答，reward 是 `[1, 0, 1, 0]`。组内平均 0.5，advantage 就是 `[+0.5, −0.5, +0.5, −0.5]`。

不是“答对就加分”这么粗，而是“**在同一道题的这组回答里，你比平均水平好还是差**”。

如果一组 reward 全一样，比如 `[0,0,0,0]` 或 `[1,1,1,1]`，advantage 全是 0，没有训练信号，代码直接跳过并计数：

```python
if all(sample.advantage == 0.0 for sample in rollout_samples):
    n_degenerate += 1
    continue
```

`frac_degenerate` 就是这类题的占比。模型太弱经常全错，太强又常常全对，这两种情况对 GRPO 都不友好。开场那张终端截图，就是“太强”的情况。

## 六、第四步：把 rollout 变成 Datum（最容易写错）

PyTRIO 的内置 loss 需要三类输入：`target_tokens`、`logprobs`、`advantages`，并且都要和 `model_input` **严格等长**。

![[RL02-datum.svg]]
*图：Datum 的右移对齐。ℓ 是采样时记下的旧 logprob；同一条回答的所有 token 共用一个 A。*

关键是**右移对齐**。语言模型永远是“用前面的 token 预测下一个 token”，所以：

```text
model_input = prompt + completion[:-1]
target      =          completion
```

prompt 只是上下文，不是我们要强化的对象，所以它对应的位置用 0 占位：

**experiments/grpo/01-demo-sync.py · build_grpo_datum**

```python
observation_len = len(prompt_tokens) - 1
input_tokens = prompt_tokens + sample.tokens[:-1]
target_tokens = [0] * observation_len + sample.tokens
padded_logprobs = [0.0] * observation_len + sample.logprobs
padded_advantages = [0.0] * observation_len + [sample.advantage] * len(sample.tokens)
```

> [!important] 一句话记住
> advantage 为 0 的位置不产生梯度，所以 **“填 0” 就是最朴素的 mask**。第 00 章说的 observation mask、后面多轮 Agent 的 mask，用的都是这个办法。

## 七、第五步：提交 forward/backward，再更新

内置 loss 的训练部分其实很短：

```python
fwd_bwd_future = training_client.forward_backward(datums, loss_fn=config.loss_fn)   # importance_sampling 或 ppo
optim_future = training_client.optim_step(adam_params)
fwd_bwd_result = fwd_bwd_future.result()
optim_future.result()
```

本地只是把训练任务提交给 PyTRIO，真正的前向、反向和 LoRA 更新都在云端。同一批 Datum 可以直接切换三种 loss：吃的数据一样，区别只在于 loss 怎样处理 `logprobs` 和 `advantages`（上一章的内容）。

`cispo` 不是内置 loss，要走自定义的路：

![[RL02-custom.svg]]
*图：自定义 loss 的四步分工：本地只定义“logprob 怎么变成 loss”。*

```python
custom_datums = [build_custom_forward_datum(d) for d in datums]   # 只保留 target_tokens
fwd_bwd_future = training_client.forward_backward_custom(
    custom_datums,
    make_cispo_loss_fn(sampling_logprobs_list=..., advantages_list=..., ...),  # 旧 logprob 和 A 用闭包传进去
)
```

## 八、亲眼看见：作者的真实训练记录

![[RL02-terminal.jpg]]
*图：作者运行异步版（importance_sampling）的终端截图（截取左栏第 31–39 步）。注意那些 `degenerate: 100% | datums: 0 | train_tokens: 0` 的行：这一步所有题都全对，什么也没学到。（课程原图）*

![[RL02-swanlab.jpg]]
*图：作者在 SwanLab 里对比三种 loss（各跑约 120 步）：reward 一开始就在 0.75–1 之间，frac_degenerate 经常在 0.5–1 之间跳。（课程原图）*

> [!example] 亲眼看见 · 从这两张图能读出什么
> - **reward 从第 0 步就在 0.75 到 1 之间**：Qwen3.5-4B 做 GSM8K 本来就很强，曲线没有“从 0 爬到 1”的戏剧性。
> - **frac_degenerate 经常是 0.5 甚至 1**：很多题全对，学习信号稀少。这时候比的不是哪个 loss 更好，而是“还有多少有效样本”。
> - 终端里能看到一次 SwanLab 上传失败：`Upload failed due to network or server issues, retrying automatically`，紧接着 `Upload recovered, resuming normally`，**训练没有停**。这正好印证了第 00 章那道题：SwanLab 只是记录员。
> - 三种 loss 的曲线互相缠绕，看不出明显的高下。这很正常：题太简单、步数不多，变量还没拉开差距。

![[RL02-cost.jpg]]
*图：作者调试这份代码当天的 PyTRIO 消费记录。原文说一共花了约 55 元，只跑 10 步可以低到约 5 元。价格以平台当时为准。（课程原图）*

## 九、看懂这些指标

| 指标 | 含义 | 什么时候该警惕 |
| --- | --- | --- |
| `reward` | 这一批题的平均分 | 长期不动，或者突然掉下去 |
| `frac_degenerate` | 整组 reward 一样、没有信号的题占比 | 长期 > 0.5：有效样本太少 |
| `rollout/avg_gen_len` | 平均回答长度 | 暴涨（啰嗦）或暴跌（偷懒） |
| `datums` | 真正进入训练的回答数 | 经常是 0：这些步白跑了 |
| `train_tokens` | advantage 非零的 token 数 | 和 datums 一起看 |
| `loss_mean` | 平均 loss | 本身数值意义不大，看趋势和异常 |
| `cispo/clip_fraction` | CISPO 里被裁剪的 token 比例 | 很高：学习率偏大或新旧策略离太远 |

![[RL02-diagnose.svg]]
*图：只看 reward 不够：这四个指标能告诉你“没学到”的原因在哪。*

> [!info] 在真实项目里 · 怎样做一次干净的对比实验
> 其他参数全部固定，只换 `--loss-fn`，跑三次（例如各 30 步），在 SwanLab 里把三条 reward 曲线叠在一起看。想更严谨，可以再扫 `group_size`（4 / 8）、学习率（1e-5 / 4e-5 / 8e-5）、温度（0.7 / 1.0）。**每次只改一个变量**，否则看到的变化可能来自别的条件。不过要记住：这些都会消耗 PyTRIO 额度，先算账，再开跑。

> [!note] 小注
> 课程的 GRPO 章节没有独立的 `eval.py`，训练 reward 上升只能说明模型在**训练题**上变好了。要证明能力提升，需要固定测试集、评测协议和采样预算，后面几章（DAPO、GSPO 等）会补上评测。

![[RL02-knobs.svg]]
*图：GRPO 同时动了 ② 和 ③：A 改用组内比较，更新规则可以三选一。*

### 考验一下

> [!question] 第 1 题
> 用自己的话说：GRPO 相比 PPO，删掉了什么？用什么替代了它？
>
> > [!success]- 看答案与解析
> > 删掉了 **value 模型**（critic，给每个位置估 baseline 的“评委”）。替代品是**同一道题的一组回答的平均分**，A = reward − 组平均。代价是每道题要多采几个回答。

> [!question] 第 2 题
> 一组 4 个回答的 reward 是 `[1, 1, 0, 1]`。用 demo 的算法，四个 advantage 各是多少？
>
> > [!success]- 看答案与解析
> > 组平均 = 3/4 = 0.75。A = `[+0.25, +0.25, −0.75, +0.25]`。唯一答错的那个被重重压低，三个答对的各被轻推一下。

> [!question] 第 3 题
> 为什么采样必须用 `save_weights_and_get_sampling_client()` 拿到的 sampler，而不是等更新完再重算 logprob？
>
> > [!success]- 看答案与解析
> > 因为 loss 里的“旧 logprob”必须是**真正生成这些回答的那个策略**给出的概率，ratio = 新 ÷ 旧才有意义。更新后再算，就成了“新 ÷ 新”，ratio 恒为 1，PPO 的裁剪、重要性修正全部失效。

> [!question] 第 4 题
> prompt 有 10 个 token、回答有 5 个 token。`model_input`、`target_tokens` 各有多长？`target_tokens` 前面有几个 0？
>
> > [!success]- 看答案与解析
> > `model_input = prompt + completion[:-1]`，长度 10 + 4 = **14**；`target_tokens = [0] × 9 + completion`，长度 9 + 5 = **14**（两者必须等长），前面有 **9 个 0**（observation_len = 10 − 1）。

> [!question] 第 5 题
> 你跑了 30 步，reward 曲线一动不动。说出三个可能的原因，以及分别该看哪个指标。
>
> > [!success]- 看答案与解析
> > ① 大部分组全对或全错，没有信号：看 `frac_degenerate`；② 真正进入训练的样本太少：看 `datums` / `train_tokens`；③ 模型在改变推理方式（比如变长），reward 还没反映出来：看 `rollout/avg_gen_len`。此外如果用的是 CISPO，`clip_fraction` 很高说明更新被大量限速。

> [!question] 第 6 题
> 一组 8 个回答只答对 1 个。用“除以标准差”的论文版算法，答对的那个回答 A 大约是多少？这会带来什么影响？
>
> > [!success]- 看答案与解析
> > 均值 0.125，标准差 √(0.125 × 0.875) ≈ 0.331，A = 0.875 ÷ 0.331 ≈ **+2.65**（demo 版只有 +0.875）。难题上的偶然成功会被重点学习；但也意味着题目难度在悄悄影响权重，Dr. GRPO 等工作讨论的正是这类偏差。

> [!success] 学之前 → 现在你能
> - 一句话说清 GRPO：同题采一组，组内比较当 baseline，省掉 value 模型
> - 手算组相对优势，知道除以标准差会放大“难题上的偶然成功”
> - 画出 Datum 的右移对齐，解释 prompt 位置为什么填 0（最朴素的 mask）
> - 在 `01-demo-sync.py` 里定位采样、打分、优势、构造 Datum、更新五处代码
> - 看懂终端和 SwanLab：知道 `degenerate: 100% | datums: 0` 意味着这一步什么也没学
> - 会设计一次“只换 loss”的对照实验，也知道 GRPO demo 没有独立评测这条边界

> [!quote] 给你的话
> GRPO 是整门课用得最多的算法。从这里往后，无论是搜索、写代码、做家务还是查星星，底下转动的都是这台“组内比较”的发动机。
>
> 你今天最大的收获，可能不是那个公式，而是学会了**读日志**：知道 `datums: 0` 意味着什么，知道 reward 不涨时该先看哪里。这是做真实项目最需要的本事。下一站，我们去看看怎样把 GRPO 的眼睛打开，让它看图做题。

%% 本笔记由「网页笔记」生成器自动生成。想手改的话，删掉这一行，以后重新生成时就不会覆盖你的修改。 %%
