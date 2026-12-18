---
title: 参数规则（JSON Schema）
aliases:
  - JSON Schema
  - 参数规则
tags:
  - how-agentic
  - how-agentic/concept
chapter: 第 2 章
depth: ★★
---

# 参数规则（JSON Schema）

**一句话**：用 JSON 写成的「填单规范」，规定工具参数有哪些字段、什么类型、哪些必填、能不能多写。同一份规则既发给模型参考，也用来自动校验请求。

**最常用的四个关键字**

| 关键字 | 意思 |
|---|---|
| `properties` | 有哪些字段，各是什么类型 |
| `required` | 哪些字段必须填（只写在 `properties` 里**不算**必填） |
| `additionalProperties: false` | 不许出现没声明的字段 |
| `minLength`、`maxLength`、`enum` | 长度限制、只允许列出的几个值 |

**例子**

```json
{"type": "object",
 "properties": {"name": {"type": "string", "minLength": 1}},
 "required": ["name"],
 "additionalProperties": false}
```

> [!warning] 格式对 ≠ 能执行
> `{"name": "../.env"}` 完全符合上面的规则，却会跑出资料目录去读密钥。Schema 只管**形式**；路径是否越界、版本是否过期这类**执行条件**，必须在工具函数里再查一遍。

**相关概念**：[[工具登记表（Tool Registry）]]、[[函数调用（Function Calling）]]、[[版本检查与回读]]

来源：[[第2章 · 工具与执行]]
