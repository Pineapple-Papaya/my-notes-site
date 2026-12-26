const decks = [
  [
    {
      course: 0,
      unit: "第 1 章",
      q: "智能体执行完工具，下一步做什么？",
      a: "把执行结果放回上下文，再判断任务是否完成。比如查到航班后，还要核对它是否满足出发时间和预算。",
      path: "how-agentic/概念/agent-loop",
      scene: "agent-loop",
    },
    {
      course: 0,
      unit: "第 2 章",
      q: "模型说要查天气，谁来调用函数？",
      a: "运行程序根据工具名查登记表，检查参数，再调用对应的函数，把结果交回模型。",
      path: "how-agentic/概念/工具登记表（tool-registry）",
      scene: "tool-registry",
    },
    {
      course: 0,
      unit: "第 2 章",
      q: "下单超时后重试，怎样避免重复下单？",
      a: "让同一次下单的重试共用一个幂等键。服务端按键识别重复请求，只创建一笔订单，并返回已有结果。",
      path: "how-agentic/概念/幂等（idempotency）",
      scene: "idempotency",
    },
    {
      course: 0,
      unit: "第 2 章",
      q: "参数通过了格式检查，就一定能用吗？",
      a: "不一定。格式检查可以确认城市名是字符串，但无法保证城市存在。调用前还要核对具体的业务条件。",
      path: "how-agentic/概念/参数规则（json-schema）",
      scene: "json-schema",
    },
    {
      course: 0,
      unit: "第 1 章",
      q: "工作流和智能体，谁来决定下一步？",
      a: "固定工作流按人预先写好的路径推进。智能体可以根据目标和刚得到的结果，动态决定接下来调用哪个工具。",
      path: "how-agentic/概念/工作流与智能体",
      scene: "workflow-agent",
    },
    {
      course: 0,
      unit: "第 2 章",
      q: "工具报告写入成功，还要回读吗？",
      a: "对重要修改，可以重新读取实际保存的内容并与目标比对。写入前检查版本，还能减少覆盖别人新修改的风险。",
      path: "how-agentic/概念/版本检查与回读",
      scene: "read-back",
    },
    {
      course: 0,
      unit: "第 3 章",
      q: "步行上限改成 5 公里，怎样保证模型看得到？",
      a: "把确认过的 5 公里记进任务状态，盖掉旧值。每次调用模型前都重新附上，旧对话被压缩或移出，它也还在。",
      path: "how-agentic/概念/任务状态（taskstate）",
      scene: "latest-limit",
    },
    {
      course: 0,
      unit: "第 3 章",
      q: "窗口有 8,000 token，输入能全部占满吗？",
      a: "不能。输入和输出共用这个窗口，要先给回答留地方。比如预留 2,000 给输出，输入最多 6,000，还要给下一次工具返回留余量。",
      path: "how-agentic/概念/输入预算（context-budget）",
      scene: "window-full",
    },
    {
      course: 0,
      unit: "第 3 章",
      q: "旧结果只留下开头预览，要用后面的细节怎么办？",
      a: "原文在压缩时已存进归档，预览里带着归档标识。模型拿标识调用 read_archive，就能取回当时的完整原文。",
      path: "how-agentic/概念/上下文压缩与归档回读",
      scene: "preview-only",
    },
    {
      course: 0,
      unit: "第 3 章",
      q: "每次都变的内容，放开头还是末尾更省？",
      a: "放末尾。前缀缓存从头比对 token，遇到不同就断开，后面都要重算。实验 3-4 每次换一个代号：代号放最前命中 0，放到资料后面命中约 87%。",
      path: "how-agentic/概念/前缀缓存（prefix-caching）",
      scene: "prefix-order",
    },
    {
      course: 0,
      unit: "第 4 章",
      q: "搜到相关片段，为什么还要回读原文？",
      a: "片段按固定长度切，一句话的前提和例外可能正好被切断。先用片段定位，再回到原文读前后几段，核对版本没变，依据才完整。",
      path: "how-agentic/概念/片段切分与原文回读",
      scene: "reread-source",
    },
    {
      course: 0,
      unit: "第 4 章",
      q: "问的是杭州，怎么搜出苏州？",
      a: "关键词检索只比字面。「运河历史」里拼出的「河历」撞上了苏州的「山塘河历史文化街区」，又因为少见，得分比「杭州」还高。所以回答前要核对城市。",
      path: "how-agentic/概念/词项检索（bm25）",
      scene: "wrong-city",
    },
    {
      course: 0,
      unit: "第 4 章",
      q: "要取消步行上限，能删掉最新那条吗？",
      a: "不行。删掉 2 公里那一行，更早的 3 公里就成了最新，旧要求又生效了。应该追加一条「撤回」：读取时先取最新一条，再看它是不是撤回。",
      path: "how-agentic/概念/修订撤回与有效时间",
      scene: "delete-latest",
    },
    {
      course: 0,
      unit: "第 4 章",
      q: "兴趣已经改了，回答为什么没跟着变？",
      a: "写进数据库，不等于进了这次输入。先看输入里是不是新兴趣：还是旧的，就要在调用前重新读取；已经是新的，再查回答有没有沿用旧依据。",
      path: "how-agentic/概念/持久记忆（memory）",
      scene: "old-answer",
    },
    {
      course: 0,
      unit: "第 7 章",
      q: "经验注明了出处，就一定可信吗？",
      a: "不一定。编号存在，只说明有这条记录。有条经验说音量影响功率，出处是真的；按小镇的规则一算，音量调到 3，功率还是 36 W。要每次只改一个条件去试。",
      path: "how-agentic/概念/经验反思与增量整理",
      scene: "true-source",
    },
    {
      course: 0,
      unit: "第 7 章",
      q: "核对程序总写错，多给几次机会？",
      a: "多半没用。只告诉它「错了」，连改 6 次都没改对；把判错的那几份资料附上，8 遍改对了 7 遍。缺的是信息，不是次数。",
      path: "how-agentic/概念/反馈的信息保留",
      scene: "try-again",
    },
    {
      course: 0,
      unit: "第 7 章",
      q: "手册退回旧版，摆好的灯笼要撤吗？",
      a: "不用撤。退回旧版，改的只是下一次读哪份手册；确认过的用途、交付过的布置都是发生过的事，不跟着变。真要撤，得另开一件新任务。",
      path: "how-agentic/概念/适用范围与版本回退",
      scene: "rollback-lanterns",
    },
    {
      course: 0,
      unit: "第 7 章",
      q: "用新手册一次就过，算变好了吗？",
      a: "还不能算。旧手册说不定也能一次过，这一次也可能是碰巧。让新旧两版做同一批没见过的新任务，各跑几遍，成功率和花费一起看。",
      path: "how-agentic/概念/更新收益测评",
      scene: "new-handbook",
    },
    {
      course: 0,
      unit: "第 8 章",
      q: "报错后改对了，算学会了吗？",
      a: "不算。报错的话只留在这次对话里，一关就没了，参数一点没动。不给提示，换几道没见过的新题再考，错得少了，才是真的学进去了。",
      path: "how-agentic/概念/智能体强化学习（agentic-rl）",
      scene: "fixed-or-learned",
    },
    {
      course: 0,
      unit: "第 8 章",
      q: "计算器返回的数，要模型负责吗？",
      a: "不用。那个数是计算器写的，算进损失就成了教模型猜结果。可模型是看着它写答案的，所以换一个数，学到的东西也会跟着变。",
      path: "how-agentic/概念/损失掩码（loss-mask）",
      scene: "whose-number",
    },
    {
      course: 0,
      unit: "第 8 章",
      q: "退货办成了，每一步都有功吗？",
      a: "不一定。多查一遍订单，也跟着沾了光。GiGPO 把几遍里走到同一处境的步骤拿来比，离办成越近，分到的功劳越多，绕路的就少分一些。",
      path: "how-agentic/概念/信用分配与步骤分组（gigpo）",
      scene: "credit-steps",
    },
    {
      course: 0,
      unit: "第 8 章",
      q: "问一次加一分，会练出什么？",
      a: "会练出反复问的模型：明明知道退哪件，也要多问几遍攒分。奖励怎么写，它就往哪边长，所以只在办完以后看后台，办对了才给 1 分。",
      path: "how-agentic/概念/交互环境与终局奖励",
      scene: "ask-for-points",
    },
  ],
  [
    {
      course: 1,
      unit: "RL02",
      q: "GRPO 全组答对时，优势值是多少？",
      a: "如果奖励全是 1，组均值也是 1，每条回答的相对优势都为 0。这组奖励无法告诉模型哪条回答更好。",
      path: "agentic-rl/rl02-grpo",
      scene: "grpo-tie",
    },
    {
      course: 1,
      unit: "RL01",
      q: "同一动作的概率从 0.2 升到 0.3，ratio 是多少？",
      a: "新策略概率除以旧策略概率，0.3 ÷ 0.2 = 1.5。这个动作在同一条件下的概率增加了 50%。",
      path: "agentic-rl/rl01-loss-functions",
      scene: "policy-ratio",
    },
    {
      course: 1,
      unit: "RL07",
      q: "DAPO 为什么会跳过全对或全错的组？",
      a: "只有对错两档奖励时，这些组内的奖励没有差异。动态采样会补采其他题，凑够能提供比较信号的样本。",
      path: "agentic-rl/rl07-dapo",
      scene: "skip-group",
    },
    {
      course: 1,
      unit: "RL08",
      q: "GSPO 把概率比的计算单位换成了什么？",
      a: "换成整条回答。它先对各个 token 的对数概率差求平均，再取指数，得到长度归一化的序列概率比。",
      path: "agentic-rl/rl08-gspo",
      scene: "token-or-sequence",
    },
    {
      course: 1,
      unit: "RL11",
      q: "搜索引擎返回的文字也要算进策略损失吗？",
      a: "在 Search-R1 中，检索结果供模型接着推理。计算策略损失时会屏蔽这些外部返回的文字，只训练模型自己生成的部分。",
      path: "agentic-rl/rl11-search-r1",
      scene: "search-mask",
    },
    {
      course: 1,
      unit: "RL12",
      q: "ReTool 写完一段代码，怎样接着推理？",
      a: "模型暂停生成，沙箱执行代码，系统把结果拼回上下文。模型读到运行结果后，继续计算或给出答案。",
      path: "agentic-rl/rl12-retool",
      scene: "code-sandbox",
    },
  ],
  [
    {
      course: 2,
      unit: "IF06",
      q: "LoRA 为什么能少训练很多参数？",
      a: "它冻结原来的权重，只训练两个较小的低秩矩阵。对一个 1024 × 1024 的权重，秩为 8 时只需训练 16,384 个新增参数。",
      path: "ai-infra/if06-微调总览",
      scene: "lora-size",
    },
    {
      course: 2,
      unit: "IF04",
      q: "70 亿个 FP16 权重，至少占多少显存？",
      a: "每个 FP16 权重占 2 字节，合计约 14 GB（13.0 GiB）。推理时还要为 KV 缓存和中间结果预留空间。",
      path: "ai-infra/if04-模型与显存",
      scene: "vram-weights",
    },
    {
      course: 2,
      unit: "IF07",
      q: "每次读 4 条，累积 4 次再更新，等效批量多大？",
      a: "单卡且每批都满时，一次参数更新相当于用了 4 × 4 = 16 条样本。多卡数据并行时还要乘以并行卡数。",
      path: "ai-infra/if07-lora-实战",
      scene: "grad-accumulate",
    },
    {
      course: 2,
      unit: "IF10",
      q: "一维网格中，线程的全局编号怎么算？",
      a: "块编号 × 每块线程数 + 块内线程编号。以 0 起算，每块 256 个线程时，块 2 中的线程 3 对应编号 515。",
      path: "ai-infra/if10-手写第一个-hip-算子",
      scene: "thread-index",
    },
    {
      course: 2,
      unit: "IF02",
      q: "笔记本上的 NPU 适合做什么？",
      a: "适合持续运行、功耗敏感且算子受支持的推理任务，例如视频会议中的背景虚化。部署前要确认模型和运行时兼容。",
      path: "ai-infra/if02-ryzen-ai-npu",
      scene: "laptop-npu",
    },
    {
      course: 2,
      unit: "IF03",
      q: "部署模型前，为什么先估算显存？",
      a: "权重能放下只是第一步。上下文长度和并发请求数还会影响缓存占用，估算后才能选择模型大小、精度和部署方式。",
      path: "ai-infra/if03-部署方式怎么选",
      scene: "fits-vram",
    },
  ],
  [
    {
      course: 3,
      unit: "实践 8",
      q: "缩放点积注意力为什么要除以 √d？",
      a: "若查询和键的各分量相互独立、均值为 0、方差为 1，点积的方差就是 d。不缩放时维度越高分数越大，Softmax 越接近“只选一个”，梯度也变小。除以 √d 把分数尺度拉回与维度无关；训练后的分量未必满足这个假设，所以这是动机，不是保证。",
      path: "ai-books/nndl-practice/03-08-注意力机制",
      scene: "sqrt-d",
    },
    {
      course: 3,
      unit: "实践 10",
      q: "LoRA 的 B 初始化为 0，训练第一步谁在动？",
      a: "此时 BA = 0，模型输出和原模型完全一样；A 的梯度要乘以 B，也是 0，所以第一步只有 B 在动，B 离开 0 之后 A 才开始收到梯度。A、B 都初始化为 0，就永远学不动。",
      path: "ai-books/nndl-practice/03-10-大语言模型与智能体",
      scene: "lora-zero",
    },
    {
      course: 3,
      unit: "实践 9",
      q: "8 层 GCN 准确率掉到 50%，能说是过度平滑吗？",
      a: "不能直接下结论。本机复现时，8 层模型连两个训练节点都没拟合好，训练损失停在 0.57，更像优化失败；只做传播、不训练的控制实验里，节点表示才会一步步趋同。",
      path: "ai-books/nndl-practice/03-09-图神经网络",
      scene: "deep-gcn",
    },
    {
      course: 3,
      unit: "大模型 6",
      q: "Llama 3.1 70B 跑 128K 上下文，一条序列的 KV 缓存有多大？",
      a: "每个词元要存 K 和 V：2 × 80 层 × 8 个 KV 头 × 128 维 × 2 字节 = 320 KiB；128K 个词元约 40 GiB，超过一张 80 GB 卡的一半。长上下文的瓶颈常常不是参数，而是 KV 缓存。",
      path: "ai-books/llm-agent/04-06-大模型工程",
      scene: "long-kv",
    },
    {
      course: 3,
      unit: "通识 10",
      q: "每步 95% 正确，50 步全对的概率是多少？前提是什么？",
      a: "若每一步在前面都正确的条件下，正确率恒为 95%，全对的概率是 0.95^50 ≈ 7.7%。只知道单步的平均正确率不够：如果各步共享同一个失败原因，结论会完全不同。",
      path: "ai-books/nndl-ge/02-10-ai-智能体",
      scene: "fifty-steps",
    },
    {
      course: 3,
      unit: "实践 10",
      q: "DPO 训练刚开始时，损失为什么应该是 ln 2？",
      a: "策略和参考模型完全相同、关闭暂退时，两个对数概率比都是 0，损失为 −log σ(0) = ln 2 ≈ 0.693。起点不是 ln 2，多半是忘了关暂退，或者参考模型不是同一份权重。",
      path: "ai-books/nndl-practice/03-10-大语言模型与智能体",
      scene: "dpo-start",
    },
  ],
]

// Cyan is shared across all the courses. The other two hues identify the subject.
const hues = [
  ["#78ffd0", "#48ddef", "#bdfff0"],
  ["#c4a0ff", "#60dffa", "#9286ff"],
  ["#86baff", "#56fff7", "#7095ff"],
  ["#ffcf86", "#5ee6f2", "#ffb26b"],
]
const courseNames = ["How-Agentic", "Agentic RL", "AI Infra", "AI 书单精读"]
const glyph = (d) =>
  '<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" fill="none" aria-hidden="true"><path d="' +
  d +
  '"/></svg>'
const cardsIcon = glyph(
  "M3 7V5a2 2 0 0 1 2-2h12M7 11a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM11 13h6M11 17h3",
)
const turnIcon = glyph("M3 7v5h5M3 12a9 9 0 1 1 3 6")
const tick = glyph("m5 12 4 4 10-10")
const pad = (n) => String(n).padStart(2, "0")

// Sample the same family of curves for the filaments and the travelling pulses.
// Only the right hand side of a card needs a drawing surface.
function photons(canvas, signal) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  let w = 0,
    h = 0,
    t = 0,
    last = 0,
    frame = 0,
    onScreen = false,
    stopped = true,
    theme = 0,
    hidden = false
  let aim = 0,
    lens = 0
  const host = canvas.closest(".nr-flip")
  const seed = (i) => (((Math.sin(i * 7.178 + 1.3) * 43252.14) % 1) + 1) % 1
  const rays = Array.from({ length: 94 }, (_, i) => ({
    lane: seed(i) * 2 - 1,
    at: seed(i + 117),
    speed: 0.09 + 0.14 * seed(i + 266),
    len: 0.02 + 0.11 * seed(i + 402),
  }))
  function draw() {
    if (!w || !h) return
    const palette = hues[theme]
    const focus = 0.443 + 0.023 * Math.sin(t * 0.69)
    const mid = h * (0.508 + lens * 0.12 + 0.038 * Math.sin(t * 0.92))
    const y = (u, r) => {
      const a = (u - focus) / (1 - focus)
      const f = Math.max(a, 0)
      return (
        mid +
        h *
          (0.042 * Math.sin(5 * a + t * 0.79) * a +
            r * (0.57 * f * f * (1.68 - 0.68 * f) + 0.006 + 0.026 * Math.max(-a, 0) ** 2) +
            0.045 * f * f * Math.sin(r * 4 + t * 0.66))
      )
    }
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = "lighter"
    const aura = (x, v, r, c, alpha) => {
      const g = ctx.createRadialGradient(x, v, 0, x, v, r)
      g.addColorStop(0, c)
      g.addColorStop(1, c + "00")
      ctx.fillStyle = g
      ctx.globalAlpha = alpha
      ctx.fillRect(x - r, v - r, r * 2, r * 2)
    }
    aura(w * 0.94, h * 0.57, h * 0.88, palette[0], 0.088)
    aura(w * focus, mid, h * 0.34, palette[1], 0.14)
    for (let i = 0; i < 65; i++) {
      const u = seed(i + 78)
      ctx.fillStyle = palette[i % 3]
      ctx.globalAlpha = 0.15 + 0.25 * seed(i + 51) + 0.1 * Math.sin(t + i)
      ctx.fillRect(u * w, seed(i + 32) * h, 1.35, 1.35)
    }
    const count = w < 280 ? 46 : 80
    for (let i = 0; i < count; i++) {
      let lane = (i * 2) / (count - 1) - 1
      ctx.lineWidth = 0.62
      ctx.strokeStyle = palette[i % 5 === 0 ? 2 : lane < 0 ? 0 : 1]
      ctx.globalAlpha = 0.15 + 0.17 * seed(i) + 0.07 * Math.sin(i * 0.43 + t)
      ctx.beginPath()
      for (let j = 0; j <= 44; j++) {
        const u = focus - 0.014 + ((1.015 - focus) * j) / 44
        ctx.lineTo(u * w, y(u, lane))
      }
      ctx.stroke()
    }
    ctx.lineWidth = 0.8
    ctx.strokeStyle = palette[1]
    ctx.globalAlpha = 0.62
    ctx.beginPath()
    for (let j = 0; j <= 28; j++) {
      let u = (focus * j) / 28
      ctx.lineTo(u * w, y(u, 0))
    }
    ctx.stroke()
    for (let i = 0; i < rays.length; i++) {
      const p = rays[i],
        u = 1.13 - ((p.at + t * p.speed) % 1.13)
      if (u > 1) continue
      const c = palette[i % 3]
      // Short, tapered trails give a sense of speed without a full-screen blur.
      const start = u + p.len,
        g = ctx.createLinearGradient(u * w, 0, start * w, 0)
      g.addColorStop(0, c)
      g.addColorStop(1, c + "00")
      ctx.globalAlpha = u < focus ? 0.13 : 0.78
      ctx.lineWidth = 1.08
      ctx.strokeStyle = g
      ctx.beginPath()
      for (let j = 0; j <= 6; j++) {
        const v = u + (p.len * j) / 6
        ctx.lineTo(v * w, y(v, p.lane))
      }
      ctx.stroke()
      if (u > focus || i % 6 === 0) {
        const x = u * w,
          v = y(u, p.lane)
        aura(x, v, 4.4, c, 0.32)
        ctx.globalAlpha = 0.88
        ctx.fillStyle = c
        ctx.fillRect(x - 1, v - 0.72, 2.4, 1.44)
      }
    }
    const x = focus * w
    aura(x, mid, 21 + 3 * Math.sin(t * 2), palette[0], 0.4)
    aura(x, mid, 7, "#ddffff", 0.92)
    ctx.lineWidth = 0.85
    for (let i = 0; i < 4; i++) {
      const a = 1.571 * i + t * 0.17
      ctx.beginPath()
      ctx.arc(x, mid, h * 0.215, a + 0.14, a + 1.25)
      ctx.strokeStyle = palette[1]
      ctx.globalAlpha = 0.23
      ctx.stroke()
    }
    for (let j = 0; j < 2; j++) {
      const a = t * 0.46 + j * Math.PI
      ctx.fillStyle = palette[j]
      ctx.globalAlpha = 0.79
      ctx.fillRect(x + h * 0.215 * Math.cos(a) - 1.3, mid + h * 0.215 * Math.sin(a) - 1.3, 2.6, 2.6)
    }
  }
  function loop(now) {
    if (now - last >= 1000 / 36) {
      t += Math.min(0.06, (now - last) / 1000)
      last = now
      lens += (aim - lens) * 0.09
      draw()
    }
    frame = requestAnimationFrame(loop)
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (signal.aborted || hidden || !onScreen || document.hidden) return
    draw()
    if (!stopped) {
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }
  }
  const ro = new ResizeObserver(() => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    const d = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
    ctx.setTransform(d, 0, 0, d, 0, 0)
    sync()
  })
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting
    sync()
  })
  io.observe(canvas)
  document.addEventListener("visibilitychange", sync, { signal })
  host.addEventListener(
    "pointermove",
    (e) => {
      const r = host.getBoundingClientRect()
      aim = ((e.clientY - r.top) / r.height) * 2 - 1
    },
    { signal },
  )
  host.addEventListener(
    "pointerleave",
    () => {
      aim = 0
    },
    { signal },
  )
  signal.addEventListener("abort", () => {
    ro.disconnect()
    io.disconnect()
    cancelAnimationFrame(frame)
  })
  return (color, paused, back) => {
    theme = color
    stopped = paused
    hidden = back
    sync()
  }
}

// A compact course deck, or an interleaved deck on the home page.
export function attachReview({ before, course, hero, source, load, store, paused, signal }) {
  if (!before) return
  const mixed = course < 0
  // Decks can differ in length: deal one card from each in turn, skipping any that have run out.
  const rounds = Math.max(...decks.map((d) => d.length))
  const cards = mixed
    ? Array.from({ length: rounds }, (_, i) => decks.map((d) => d[i]).filter(Boolean)).flat()
    : decks[course]
  if (!cards) return
  const cursor = "review-index-" + course
  const panel = document.createElement("section")
  panel.className = "nr"
  panel.setAttribute("aria-label", "翻卡复习")
  panel.innerHTML = `
    <button type="button" class="nr-flip">
      <span class="nr-turn">
        <span class="nr-face nr-front">
          <canvas aria-hidden="true"></canvas>
          <span class="nr-title">${cardsIcon}翻卡复习 <span class="nr-unit"></span></span>
          <span class="nr-q"></span>
          <span class="nr-hint">${turnIcon}<span>点击查看答案</span></span>
        </span>
        <span class="nr-face nr-back">
          <span class="nr-title">${tick}参考答案 <span class="nr-unit"></span></span>
          <span class="nr-a"></span>
          <span class="nr-hint">${turnIcon}返回题目</span>
        </span>
      </span>
    </button>
    <div class="nr-bar">
      <a class="nr-source" data-no-popover="true">看原文${glyph("M6 18 18 6M6 6h12v12")}</a>
      <button type="button" class="nr-mark">${tick}<span></span></button>
      <div class="nr-nav">
        <button type="button" class="nr-prev" aria-label="上一张">${glyph("m14.5 5-7 7 7 7")}</button>
        <span class="nr-number" aria-live="polite"></span>
        <button type="button" class="nr-next" aria-label="下一张">${glyph("m9.5 5 7 7-7 7")}</button>
      </div>
    </div>
    <span class="nr-steps" aria-hidden="true"></span>`
  before.before(panel)
  const $ = (s) => panel.querySelector(s)
  const front = $(".nr-front"),
    back = $(".nr-back"),
    flip = $(".nr-flip"),
    hint = $(".nr-hint"),
    mark = $(".nr-mark")
  let pos = load(cursor, 0),
    reversed = false,
    peek = false,
    hoverTimer
  if (!Number.isInteger(pos) || pos < 0 || pos >= cards.length) pos = 0
  const data = load("review-known", [])
  const known = new Set(Array.isArray(data) ? data : [])
  const paint = photons($("canvas"), signal)
  const on = (el, ev, fn) => el.addEventListener(ev, fn, { signal })
  const folded = "review-folded-" + course
  const motion = () =>
    paint(cards[pos].course, paused(), reversed || panel.classList.contains("nr-folded"))
  if (!mixed) {
    const fold = document.createElement("button")
    fold.type = "button"
    fold.className = "nr-fold"
    panel.prepend(fold)
    const foldState = (closed) => {
      panel.classList.toggle("nr-folded", closed)
      fold.title = closed ? "展开复习卡" : "收起复习卡"
      fold.setAttribute("aria-label", fold.title)
      fold.setAttribute("aria-expanded", String(!closed))
      fold.innerHTML =
        (closed
          ? cardsIcon +
            "翻卡复习 <small>已掌握 " +
            cards.filter((c) => known.has(c.path)).length +
            " / " +
            cards.length +
            "</small>"
          : "") + glyph(closed ? "m6 9 6 6 6-6" : "m6 15 6-6 6 6")
      peek = false
      turn(false)
    }
    foldState(load(folded, false))
    on(fold, "click", () => {
      const closed = !panel.classList.contains("nr-folded")
      foldState(closed)
      store(folded, closed)
    })
  }
  function turn(value) {
    clearTimeout(hoverTimer)
    reversed = value
    flip.setAttribute("aria-pressed", String(value))
    front.setAttribute("aria-hidden", String(value))
    back.setAttribute("aria-hidden", String(!value))
    flip.setAttribute(
      "aria-label",
      value ? cards[pos].a + "，返回题目" : cards[pos].q + "，查看答案",
    )
    motion()
  }
  function status() {
    const done = known.has(cards[pos].path)
    mark.setAttribute("aria-pressed", String(done))
    mark.querySelector("span").textContent = done ? "已掌握" : "标记掌握"
    mark.title = done ? "取消掌握标记" : "标记为已掌握"
    $(".nr-steps").innerHTML = cards
      .map(
        (c, i) =>
          '<i class="' +
          (known.has(c.path) ? "known " : "") +
          (pos === i ? "current" : "") +
          '"></i>',
      )
      .join("")
    $(".nr-number").textContent = pad(pos + 1) + " / " + pad(cards.length)
    $(".nr-number").title = "已掌握 " + cards.filter((c) => known.has(c.path)).length + " 张"
  }
  function show() {
    const c = cards[pos]
    panel.dataset.course = c.course
    panel.dataset.scene = c.scene
    panel
      .querySelectorAll(".nr-unit")
      .forEach((el) => (el.textContent = (mixed ? courseNames[c.course] + "  ·  " : "") + c.unit))
    const question = $(".nr-q")
    question.textContent = c.q
    // Keep short clauses together when a narrow card needs two lines.
    const split = c.q.indexOf("，") + 1
    if (split > 0 && split <= 12 && c.q.length - split <= 10) {
      const tail = document.createElement("span")
      tail.style.display = "inline-block"
      tail.textContent = c.q.slice(split)
      question.replaceChildren(c.q.slice(0, split), tail)
    }
    $(".nr-a").textContent = c.a
    $(".nr-source").href = source(c.path)
    peek = false
    turn(false)
    status()
    panel.dispatchEvent(new CustomEvent("nr:card"))
  }
  function move(by) {
    pos = (pos + cards.length + by) % cards.length
    store(cursor, pos)
    // Never flash the next answer when the old card is face down.
    panel.classList.add("nr-changing")
    show()
    void flip.offsetWidth
    panel.classList.remove("nr-changing")
    if (!paused())
      flip.animate(
        [
          { opacity: 0.6, transform: "scale(.98)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 220, easing: "ease-out" },
      )
  }
  // A mobile browser can suppress the synthetic click immediately after a swipe.
  // Handle a stationary touch on release, leaving mouse and keyboard clicks native.
  for (const by of [-1, 1]) {
    const control = $(by < 0 ? ".nr-prev" : ".nr-next")
    let press = null,
      handled = false
    on(control, "pointerdown", (e) => {
      handled = false
      press = e.isPrimary && e.pointerType === "touch" ? e : null
    })
    on(control, "pointercancel", () => {
      press = null
    })
    on(control, "pointerup", (e) => {
      if (!press || e.pointerId !== press.pointerId) return
      const distance = Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY)
      press = null
      handled = true
      if (distance < 12) move(by)
    })
    on(control, "click", (e) => {
      if (!handled || !e.detail) move(by)
      handled = false
    })
  }
  on(mark, "click", () => {
    const path = cards[pos].path
    if (known.has(path)) known.delete(path)
    else known.add(path)
    store("review-known", [...known])
    status()
  })
  let touch,
    suppressTap = false
  on(flip, "pointerdown", (e) => {
    suppressTap = false
    touch =
      e.pointerType === "touch" && e.isPrimary
        ? { x: e.clientX, y: e.clientY, id: e.pointerId }
        : null
  })
  on(flip, "pointercancel", () => {
    touch = null
  })
  on(flip, "pointerup", (e) => {
    if (!touch || e.pointerId !== touch.id) return
    const dx = e.clientX - touch.x,
      dy = e.clientY - touch.y
    touch = null
    if (Math.abs(dx) > 46 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      suppressTap = true
      move(dx < 0 ? 1 : -1)
    }
  })
  on(flip, "click", (e) => {
    if (suppressTap && e.detail) {
      suppressTap = false
      return
    }
    peek = false
    turn(!reversed)
  })
  // Only the marked hover zone previews the answer. Reading the question should never reveal it.
  on(hint, "pointerenter", (e) => {
    if (e.pointerType !== "mouse" || paused() || reversed) return
    hoverTimer = setTimeout(() => {
      if (!paused()) {
        peek = true
        turn(true)
      }
    }, 350)
  })
  on(hint, "pointerleave", () => clearTimeout(hoverTimer))
  on(flip, "pointerleave", () => {
    if (peek) {
      peek = false
      turn(false)
    }
  })
  on(panel, "keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || panel.classList.contains("nr-folded")) return
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault()
      move(e.key === "ArrowRight" ? 1 : -1)
    } else if (e.key === "Escape") {
      peek = false
      turn(false)
    }
  })
  signal.addEventListener("abort", () => clearTimeout(hoverTimer))
  if (hero) {
    const action = document.createElement("button")
    action.type = "button"
    action.className = "nr-jump"
    action.innerHTML = cardsIcon + "翻卡复习"
    hero.after(action)
    on(action, "click", () => {
      panel.scrollIntoView({ block: "center", behavior: paused() ? "instant" : "smooth" })
      flip.focus({ preventScroll: true })
    })
  }
  show()
  return motion
}
