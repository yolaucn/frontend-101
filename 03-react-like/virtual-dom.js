/**
 * 📦 Mock: 虚拟 DOM + Diff 算法
 *
 * 真实库: React (核心渲染层)
 * 核心概念: 用 JS 对象描述 DOM 树，状态变化时 Diff 两棵树，只更新差异部分
 *
 * 学习目标:
 *  1. 理解虚拟 DOM 就是普通 JS 对象（tag + props + children）
 *  2. 理解 createElement 如何把虚拟 DOM 变成真实 DOM
 *  3. 理解 Diff 的核心三条规则
 *  4. 理解为什么 Diff 比直接重建 DOM 高效
 *
 * 注意: 这里运行在 Node.js 中，用对象模拟 DOM 节点，浏览器中会操作真实 DOM
 */

// ── 虚拟 DOM 结构 ──
// { tag: 'div', props: { id: 'app' }, children: ['hello', { tag: 'span', ... }] }

function h(tag, props = {}, ...children) {
  return { tag, props, children: children.flat() };
}

// ── 把虚拟 DOM 渲染成真实 DOM（浏览器环境）──
function createElement(vnode) {
  if (typeof vnode === 'string' || typeof vnode === 'number') {
    return { type: 'TEXT', content: String(vnode) }; // 模拟 TextNode
  }

  const el = { type: 'ELEMENT', tag: vnode.tag, props: { ...vnode.props }, children: [] };

  // 递归处理子节点
  vnode.children.forEach(child => {
    el.children.push(createElement(child));
  });

  return el;
}

// ── Diff 算法：对比新旧虚拟 DOM，返回变更操作列表 ──
function diff(oldVNode, newVNode, patches = [], path = 'root') {
  // 规则 1：类型不同，直接替换
  if (typeof oldVNode !== typeof newVNode || oldVNode.tag !== newVNode.tag) {
    patches.push({ type: 'REPLACE', path, newVNode });
    return patches;
  }

  // 规则 2：都是文本，比较内容
  if (typeof oldVNode === 'string' || typeof oldVNode === 'number') {
    if (oldVNode !== newVNode) {
      patches.push({ type: 'TEXT', path, newText: newVNode });
    }
    return patches;
  }

  // 规则 3：相同标签，对比 props
  const propPatches = diffProps(oldVNode.props, newVNode.props);
  if (Object.keys(propPatches).length > 0) {
    patches.push({ type: 'PROPS', path, propPatches });
  }

  // 递归对比 children
  const maxLen = Math.max(oldVNode.children.length, newVNode.children.length);
  for (let i = 0; i < maxLen; i++) {
    const oldChild = oldVNode.children[i];
    const newChild = newVNode.children[i];

    if (oldChild === undefined) {
      patches.push({ type: 'INSERT', path: `${path}.children[${i}]`, newVNode: newChild });
    } else if (newChild === undefined) {
      patches.push({ type: 'REMOVE', path: `${path}.children[${i}]` });
    } else {
      diff(oldChild, newChild, patches, `${path}.children[${i}]`);
    }
  }

  return patches;
}

function diffProps(oldProps, newProps) {
  const patches = {};
  // 找新增或修改的属性
  for (const key of Object.keys(newProps)) {
    if (oldProps[key] !== newProps[key]) patches[key] = newProps[key];
  }
  // 找删除的属性
  for (const key of Object.keys(oldProps)) {
    if (!(key in newProps)) patches[key] = null; // null 表示删除
  }
  return patches;
}

// ── Demo ──

console.log('=== 构建虚拟 DOM ===\n');

const vdom1 = h('div', { id: 'app', class: 'container' },
  h('h1', {}, '标题'),
  h('ul', {},
    h('li', { key: '1' }, '苹果'),
    h('li', { key: '2' }, '香蕉'),
  ),
  '底部文字'
);

console.log('虚拟 DOM 结构:');
console.log(JSON.stringify(vdom1, null, 2));

console.log('\n=== 真实 DOM（模拟）===\n');
const realDom = createElement(vdom1);
console.log(JSON.stringify(realDom, null, 2));

console.log('\n=== Diff：状态变化后的新旧对比 ===\n');

const vdom2 = h('div', { id: 'app', class: 'container active' }, // class 改变
  h('h1', {}, '新标题'),                                           // 文字改变
  h('ul', {},
    h('li', { key: '1' }, '苹果'),
    h('li', { key: '2' }, '葡萄'),                                  // 香蕉 → 葡萄
    h('li', { key: '3' }, '西瓜'),                                  // 新增
  )
  // 删除了"底部文字"
);

const patches = diff(vdom1, vdom2);
console.log('需要更新的操作:');
patches.forEach(p => console.log(JSON.stringify(p)));
