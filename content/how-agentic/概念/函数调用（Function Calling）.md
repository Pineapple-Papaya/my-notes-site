---
title: 函数调用（Function Calling）
aliases:
  - Function Calling
  - 工具调用
  - tool_calls
tags:
  - how-agentic
  - how-agentic/concept
chapter: 第 1 章
depth: ★★★
---

# 函数调用（Function Calling）

**一句话**：程序先把**工具说明**发给模型，模型返回「要调用哪个工具、传什么参数」，**程序**真正执行后，把结果交回模型。

```mermaid
sequenceDiagram
    participant P as 程序
    participant M as 模型
    P->>M: messages + tools（JSON Schema 说明书）
    M-->>P: tool_calls: [{id, name, arguments(JSON 文本)}]
    Note over P: json.loads 解析参数 → 校验 → 执行函数
    P->>M: {role: "tool", tool_call_id: id, content: 结果}
```

**关键字段**（OpenAI 兼容 Chat Completions 接口）

| 字段 | 含义 |
|---|---|
| `tools` | 工具说明：`name`、`description`、`parameters`（JSON Schema） |
| `tool_choice="auto"` | 让模型自己决定调用工具还是直接回答 |
| `tool_calls` | 模型的工具请求列表，每条有 `id`、函数名、`arguments` |
| `role: "tool"` + `tool_call_id` | 工具结果写回，并用编号对应原请求 |
| `finish_reason` | `stop` = 正常回答，`tool_calls` = 请求工具；其他（如被截断）不能当作完成 |

**要点**

- 说明书 ≠ 能力：模型只**提出**请求，**执行**永远在程序这边。
- Schema 已经约束了参数，程序执行前**仍要再校验**（白名单、类型、路径越界）。
- 工具出错时，把**错误说明作为结果交回模型**，让它自己调整，而不是让程序崩掉。

**第 2 章补充**：工具说明、参数规则和函数改为登记在 [[工具登记表（Tool Registry）]] 里统一管理；参数规则用 [[参数规则（JSON Schema）]] 自动校验。Function Calling 负责让模型说出「调哪个工具」，[[模型上下文协议（MCP）]] 负责把请求转给另一个程序执行，两者是同一条调用链上的不同环节。

**相关概念**：[[Agent Loop]]、[[Agent Harness]]、[[工具登记表（Tool Registry）]]、[[模型上下文协议（MCP）]]

来源：[[第1章 · 认识智能体]]、[[第2章 · 工具与执行]]
