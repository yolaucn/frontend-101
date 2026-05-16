# 04 - 响应式原理（Vue 3-like）

## 核心：Proxy + 依赖收集

Vue 3 的响应式系统分两步：

### 第一步：拦截数据访问（Proxy）
```js
const state = reactive({ count: 0 });
// 内部用 Proxy 包裹，读取 state.count 时触发 get 拦截，设置时触发 set 拦截
```

### 第二步：依赖收集
- **读取**属性时（get）→ 记录"谁在用我"（收集依赖）
- **设置**属性时（set）→ 通知所有依赖"我变了"（触发更新）

```
effect(() => {
  console.log(state.count)  // 读取 → 收集这个 effect 作为依赖
})

state.count = 1  // 设置 → 找到所有依赖，重新执行它们
```

## Vue 2 vs Vue 3

| | Vue 2 | Vue 3 |
|--|-------|-------|
| 拦截方式 | `Object.defineProperty` | `Proxy` |
| 数组监听 | 需要 hack 数组方法 | 原生支持 |
| 新增属性 | 需要 `Vue.set()` | 原生支持 |
