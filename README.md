# Frontend 101 — 手写框架学原理

> 用框架容易，理解框架难。这里每个文件 < 150 行，直接运行，零依赖，看完就懂。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Language: JavaScript](https://img.shields.io/badge/language-JavaScript-f7df1e)
![No Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)

## 这是什么

一个**面向理解**的前端原理课程。

每天在用 `useState`、`app.use()`、`reactive()`、`createStore()`，但你真的知道它们在做什么吗？

这个仓库把 React、Vue 3、Express、Redux、前端路由的**核心机制**各用一个文件实现出来——剥掉所有边界处理和性能优化，只留最关键的那 50～150 行。**代码即文档，跑一遍胜过看十篇文章。**

## 特点

- **零依赖**：每个文件都能直接 `node xxx.js` 运行，不需要 npm install
- **极简实现**：每个文件 < 150 行，不是玩具，是"刚好够理解原理"的最小实现
- **有注释有输出**：运行后直接看到结果，注释解释每一步在做什么
- **循序渐进**：6 个章节按依赖关系排序，后面的概念建立在前面之上

## 学习路线

| 章节 | 主题 | 对应真实库 | 核心概念 |
|------|------|-----------|---------|
| 01 | JS 核心原理 | Node.js 内置 | 闭包、事件循环、异步状态机 |
| 02 | 中间件模式 | Express | 函数链、洋葱模型、next() |
| 03 | 虚拟 DOM + Hooks | React | VDOM、Diff 算法、Hooks 下标原理 |
| 04 | 响应式原理 | Vue 3 | Proxy、依赖收集、effect |
| 05 | 前端路由 | React Router / Vue Router | hash、history API、路由表匹配 |
| 06 | 状态管理 | Redux / Zustand | 单向数据流、reducer、订阅发布 |

## 快速开始

无需任何安装，克隆后直接运行：

```bash
git clone https://github.com/yolaucn/frontend-101.git
cd frontend-101

# 从第一章开始
node 01-javascript-core/event-emitter.js
node 01-javascript-core/promise.js
node 01-javascript-core/deep-clone.js

node 02-express-like/mock-express.js

node 03-react-like/virtual-dom.js
node 03-react-like/hooks.js

node 04-vue-like/reactivity.js

node 05-router-like/hash-router.js

node 06-state-like/mock-redux.js
node 06-state-like/mock-zustand.js
```

> 环境要求：Node.js 14+，无其他依赖。

## 目录结构

```
frontend-101/
├── 01-javascript-core/
│   ├── event-emitter.js   # 手写 EventEmitter（发布订阅）
│   ├── promise.js         # 手写 Promise（异步状态机）
│   ├── deep-clone.js      # 手写深拷贝（递归 + 循环引用处理）
│   └── README.md
├── 02-express-like/
│   ├── mock-express.js    # 手写中间件链（洋葱模型）
│   └── README.md
├── 03-react-like/
│   ├── virtual-dom.js     # 手写虚拟 DOM + Diff 算法
│   ├── hooks.js           # 手写 useState / useEffect
│   └── README.md
├── 04-vue-like/
│   ├── reactivity.js      # 手写 Proxy 响应式 + 依赖收集
│   └── README.md
├── 05-router-like/
│   ├── hash-router.js     # 手写 Hash 路由
│   └── README.md
└── 06-state-like/
    ├── mock-redux.js      # 手写 Redux（reducer + dispatch + subscribe）
    ├── mock-zustand.js    # 手写 Zustand（更简洁的状态管理）
    └── README.md
```

## 适合谁

- 会用 React / Vue，但说不清楚原理的前端开发者
- 准备面试，想真正理解"虚拟 DOM"、"响应式"、"Hooks"等高频问题的同学
- 想提升代码设计能力，学习框架作者思维方式的工程师

## 贡献

欢迎 PR 和 Issue！如果你想新增章节或改进现有实现，请确保：

1. 单文件，无外部依赖
2. 能直接 `node` 运行并输出可验证的结果
3. 保持"最小实现"原则——只留核心逻辑

## License

[MIT](LICENSE)
