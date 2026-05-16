/**
 * 📦 Mock: React Hooks（useState / useEffect）
 *
 * 真实库: React@16.8+
 * 核心概念: 全局数组 + 下标存储 Hook 状态，渲染函数每次重新执行
 *
 * 学习目标:
 *  1. 理解 Hooks 为什么不能在 if/for 里调用（依赖下标顺序）
 *  2. 理解 useState 的 setter 为什么能触发重新渲染
 *  3. 理解 useEffect 的依赖数组是如何比较的
 *  4. 理解整个"渲染 → 交互 → 重新渲染"的循环
 */

// ── 全局 Hook 状态存储 ──

let hooks = [];     // 存所有 Hook 的状态
let cursor = 0;     // 当前执行到第几个 Hook
let currentComponent = null; // 当前正在渲染的组件函数

// ── useState 实现 ──

function useState(initialValue) {
  const index = cursor; // 用闭包锁定这个 Hook 的下标
  cursor++;

  if (hooks[index] === undefined) {
    hooks[index] = initialValue; // 首次渲染，初始化
  }

  const setState = (newValue) => {
    hooks[index] = newValue;
    // 触发重新渲染（真实 React 会 schedule 一个批量更新）
    rerender();
  };

  return [hooks[index], setState];
}

// ── useEffect 实现 ──

function useEffect(callback, deps) {
  const index = cursor;
  cursor++;

  const prevDeps = hooks[index];

  // 首次执行 或 依赖变化时 才运行 callback
  const hasChanged = prevDeps === undefined
    || deps === undefined  // 没有依赖数组 → 每次都运行
    || deps.some((dep, i) => dep !== prevDeps[i]);

  if (hasChanged) {
    // 执行上次的清理函数（如果有）
    if (typeof hooks[`${index}_cleanup`] === 'function') {
      hooks[`${index}_cleanup`]();
    }
    // 运行 effect，保存返回的清理函数
    hooks[`${index}_cleanup`] = callback();
    hooks[index] = deps;
  }
}

// ── 渲染引擎（模拟 React 的调度器）──

function render(component) {
  currentComponent = component;
  cursor = 0; // 每次渲染前重置下标
  console.log('\n--- 渲染开始 ---');
  component();
  console.log('--- 渲染结束 ---');
}

function rerender() {
  if (currentComponent) render(currentComponent);
}

// ── Demo：模拟一个计数器组件 ──

let renderCount = 0;

function Counter() {
  renderCount++;
  console.log(`\n[Counter] 第 ${renderCount} 次渲染`);

  const [count, setCount] = useState(0);
  const [name, setName]   = useState('World');

  useEffect(() => {
    console.log(`[useEffect] count 变化了，当前值: ${count}`);
    return () => console.log(`[useEffect cleanup] count 从 ${count} 离开`);
  }, [count]); // 只在 count 变化时运行

  useEffect(() => {
    console.log(`[useEffect] 每次渲染都运行（无依赖数组）`);
  });

  console.log(`  count = ${count}, name = ${name}`);

  // 把 setter 暴露出去，方便 Demo 调用
  Counter._setCount = setCount;
  Counter._setName  = setName;
}

// ── 运行 Demo ──

console.log('=== 初次渲染 ===');
render(Counter);

console.log('\n=== 修改 count（触发 useEffect）===');
Counter._setCount(1);

console.log('\n=== 再次修改 count ===');
Counter._setCount(2);

console.log('\n=== 修改 name（count 的 useEffect 不会重新运行）===');
Counter._setName('React');

// 这里演示了：
// - hooks 数组下标：hooks[0]=count, hooks[1]=name, hooks[2]=count的deps...
// - 如果在 if 里调用 useState，下标会错位，导致 Bug
