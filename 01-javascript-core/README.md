# 01 - JavaScript 核心原理

这一章手写三个 JS 最基础的内置机制，理解它们是后续所有章节的前提。

## 文件列表

### event-emitter.js — 发布订阅模式
- 对应：Node.js `EventEmitter`、浏览器 `addEventListener`
- 核心：用 Map 存事件 → 监听器数组，`emit` 时遍历调用
- 学完你就理解了：Vue 的 `$emit`、React 的合成事件、所有"监听器"类 API

### promise.js — 异步状态机
- 对应：原生 `Promise`
- 核心：三个状态（pending/fulfilled/rejected）的流转，`then` 的链式调用
- 学完你就理解了：为什么 `.then()` 可以一直链下去，`async/await` 的本质

### deep-clone.js — 深拷贝
- 对应：`structuredClone()`、lodash `_.cloneDeep()`
- 核心：递归 + 用 Map 解决循环引用
- 学完你就理解了：为什么直接赋值对象是"浅拷贝"，循环引用为什么会爆栈
