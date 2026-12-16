---
title: How-Agentic 学习主页
date: 2026-12-14
tags:
  - how-agentic
aliases:
  - How-Agentic
  - 从零开始设计智能体
---

# How-Agentic 学习主页

> [!abstract] 课程
> **How-Agentic：从零开始设计智能体**（Datawhale）——从会回答，到会行动。
> 教程地址：[datawhalechina.github.io/how-agentic/zh](https://datawhalechina.github.io/how-agentic/zh/)
> 开始日期：2026-12-14

> [!info] 学习方式
> 1. 按章节顺序学习，每次学习写一篇 **打卡笔记**（放在 `每日学习/`）。
> 2. 有疑问随时问 Claude，问答整理进当天打卡笔记的「问答」部分。
> 3. 值得单独记住的概念提炼成 **概念卡片**（放在 `概念/`），互相用 `[[ ]]` 链接。
> 4. 学完一章，写一份 **学习证明**（放在 `学习证明/`，记录学了什么内容、经过了哪些过程、得到了什么结果），在下面「章节进度」里打勾。

> [!tip] 代码与环境
> 仓库在 `D:\ai-coding-projects\how-agentic`，练习代码在 `D:\ai-coding-projects\how-agentic-练习`，环境配置见 [[01 运行环境准备]]，个人网站见 [[02 网站发布指南]]，线上地址 <https://pineapple-papaya.github.io/my-notes-site/>。

> [!example]- 目录说明
> | 位置 | 放什么 |
> |---|---|
> | `00 How-Agentic 学习主页` | 总入口：进度、打卡表、概念表、证明表 |
> | `01 运行环境准备` | 仓库位置、各章环境与 API 配置 |
> | `每日学习/` | 打卡笔记：`DayNN 日期 · 主题`，补充讲解用 `DayNN 补充 · 主题` |
> | `概念/` | 概念卡片，一个概念一张 |
> | `学习证明/` | 每章一份学习证明；`运行记录/` 里放原样归档的运行产物 |
> | `附件/` | 原书配图、截图 |
> | `模板/` | 打卡、概念、学习证明模板 |

## 章节进度

**导读**

- [ ] 项目介绍 / 前言 / 配套代码

**上篇：智能体基础**

- [x] 第 1 章 认识智能体 · 2026-12-14 ~ 12-16 · [[第1章 学习证明|学习证明]]
- [ ] 第 2 章 工具与执行
- [ ] 第 3 章 理解上下文
- [ ] 第 4 章 知识与记忆

**下篇：专题设计与实践**

- [ ] 下篇导读
- [ ] 第 5 章 智能体记忆
- [ ] 第 6 章 多智能体协作
- [ ] 第 7 章 自进化智能体
- [ ] 第 8 章 Agentic RL
- [ ] 第 9 章 具身智能体
- [ ] 第 10 章 Agent Infra

## 每日打卡

```base
filters:
  and:
    - file.inFolder("how-agentic/每日学习")
properties:
  file.name:
    displayName: 笔记
  note.day:
    displayName: 天
  note.chapter:
    displayName: 章节
  note.status:
    displayName: 状态
views:
  - type: table
    name: 打卡
    sort:
      - property: day
        direction: ASC
    order:
      - file.name
      - day
      - chapter
      - status
```

## 概念卡片

```base
filters:
  and:
    - file.inFolder("how-agentic/概念")
properties:
  file.name:
    displayName: 笔记
  note.chapter:
    displayName: 章节
  note.depth:
    displayName: 深度
views:
  - type: table
    name: 概念
    sort:
      - property: chapter
        direction: ASC
    order:
      - file.name
      - chapter
      - depth
```

## 学习证明

```base
filters:
  and:
    - file.hasTag("how-agentic/proof")
    - '!file.inFolder("how-agentic/模板")'
properties:
  file.name:
    displayName: 笔记
  note.chapter:
    displayName: 章节
  note.period:
    displayName: 学习时段
  note.status:
    displayName: 状态
views:
  - type: table
    name: 证明
    sort:
      - property: date
        direction: ASC
    order:
      - file.name
      - chapter
      - period
      - status
```

## 深度标记

| 标记 | 含义 |
|---|---|
| ★★★ | 核心概念，能脱稿讲清、能用在自己的设计里 |
| ★★ | 能用自己的话配图讲清 |
| ★ | 认识即可 |
