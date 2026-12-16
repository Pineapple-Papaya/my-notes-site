---
title: Agent Loop
aliases:
  - 智能体循环
  - 运行循环
tags:
  - how-agentic
  - how-agentic/concept
chapter: 第 1 章
depth: ★★★
---

# Agent Loop（智能体循环）

**一句话**：调模型 → 有工具请求就执行，并把结果写回 `messages` → 再调模型 → 直到模型不再请求工具。

```mermaid
flowchart LR
    A[组织上下文] --> B[调用模型]
    B --> C{有工具请求?}
    C -- 是 --> D[执行工具] --> E[结果写回 messages] --> A
    C -- 否 --> F([返回回答，本轮结束])
```

**对应概念**：感知（拿到观察）→ 思考（模型判断）→ 行动（程序执行）→ 反馈（结果影响下一步）。

**代码骨架**（第 1 章 `agent_loop`）：

```python
for _ in range(max_calls):
    reply = model(messages); messages.append(reply)
    calls = reply.get("tool_calls") or []
    if not calls: return reply.get("content")
    for call in calls:
        messages.append({"role": "tool", "tool_call_id": call["id"], "content": run_tool(call)})
```

**要点**

- 模型「记得」前面的事，只是因为**每轮都把整份 `messages` 重新发给它**。
- 一定要设**调用上限**，防止无限循环。
- 循环结束 ≠ 任务做对，结果仍需核查。

**相关概念**：[[上下文（Context）]]、[[函数调用（Function Calling）]]、[[Agent Harness]]

来源：[[Day01 2026-12-15 · 认识智能体]]
