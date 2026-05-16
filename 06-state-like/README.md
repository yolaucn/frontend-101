# 06 - 状态管理（Redux / Zustand-like）

## 为什么需要状态管理

组件树很深时，数据从顶层传到底层要经过很多中间层（props drilling）。
状态管理把数据放到"全局 store"，任何组件都能直接读取和修改。

## Redux 核心思想：单向数据流

```
UI 触发 dispatch(action)
    ↓
reducer(currentState, action) → newState
    ↓
store 更新，通知所有订阅者
    ↓
UI 重新渲染
```

三个原则：
1. **单一数据源**：整个应用只有一个 store
2. **State 只读**：只能通过 dispatch action 修改
3. **纯函数 reducer**：相同输入永远得到相同输出，没有副作用

## Redux vs Zustand

| | Redux | Zustand |
|--|-------|---------|
| 样板代码 | 多（action types、reducer）| 极少 |
| 核心原理 | 完全一样 | 完全一样 |
| 适合场景 | 大型应用、需要时间旅行调试 | 中小型应用 |

Zustand 本质是对 Redux 思想的简化封装，核心都是 **订阅-发布 + 状态快照**。
