# 03 - 虚拟 DOM + Hooks（React-like）

## 为什么需要虚拟 DOM

直接操作真实 DOM 很慢。虚拟 DOM 是用普通 JS 对象描述 UI 结构：

```js
// 真实 DOM
<div class="box"><span>hello</span></div>

// 虚拟 DOM（就是个普通对象）
{ tag: 'div', props: { class: 'box' }, children: [
  { tag: 'span', props: {}, children: ['hello'] }
]}
```

状态变化时，先对比新旧两棵虚拟 DOM 树（Diff），只把**有变化的部分**更新到真实 DOM。

## Diff 算法核心规则

1. **类型不同** → 直接替换整个节点
2. **都是文本** → 直接更新文本内容
3. **类型相同** → 对比 props，递归对比 children

## Hooks 的本质

`useState` 不是魔法，它靠一个**全局数组 + 下标**存储状态：

```
第一次渲染：hooks = []
  useState(0)  → hooks[0] = 0，返回 [0, setter]
  useState('') → hooks[1] = ''，返回 ['', setter]

re-render：
  useState(0)  → 读 hooks[0]，返回当前值
  useState('') → 读 hooks[1]，返回当前值
```

这也解释了为什么 **Hooks 不能写在 if/for 里**——下标会错位。
