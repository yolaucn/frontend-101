/**
 * 📦 Mock: Zustand（简洁的状态管理）
 *
 * 真实库: zustand@5.x
 * 核心概念: 和 Redux 核心相同（订阅-发布 + 状态快照），但 API 更简洁
 *
 * 学习目标:
 *  1. 理解 Zustand 和 Redux 的核心原理完全相同
 *  2. 理解 Zustand 为什么样板代码少：set 函数直接合并，不需要 action types
 *  3. 理解 selector 是如何做性能优化的（只在关注的数据变化时才触发）
 *  4. 对比 Redux：同样的功能，Zustand 代码量约少 70%
 */

// ── create 实现（Zustand 的核心函数）──

function create(initializer) {
  let state;
  let listeners = new Set(); // 用 Set 存订阅者，天然去重

  // set 函数：合并新状态并通知所有订阅者
  const set = (partial) => {
    const nextState = typeof partial === 'function'
      ? partial(state)          // 支持函数形式：set(s => ({ count: s.count + 1 }))
      : partial;                // 支持对象形式：set({ count: 1 })

    // 浅合并（不是替换整个 state）
    state = { ...state, ...nextState };
    listeners.forEach(fn => fn(state)); // 通知订阅者
  };

  const get = () => state;

  // 初始化 state（调用用户传入的 initializer 函数）
  state = initializer(set, get);

  // 订阅：支持 selector，只有 selector 的结果变化时才触发
  function subscribe(listener, selector = s => s) {
    let prevSelected = selector(state);

    const wrappedListener = (newState) => {
      const nextSelected = selector(newState);
      // 浅比较：只在 selector 结果变化时才通知
      if (nextSelected !== prevSelected) {
        prevSelected = nextSelected;
        listener(nextSelected, state);
      }
    };

    listeners.add(wrappedListener);
    return () => listeners.delete(wrappedListener); // 返回取消订阅函数
  }

  // 获取状态，支持 selector
  function getState(selector = s => s) {
    return selector(state);
  }

  return { getState, set, subscribe };
}

// ── Demo 1：计数器（对比 Redux，代码量减少 70%）──

console.log('=== Zustand 计数器 ===\n');

const counterStore = create((set) => ({
  count: 0,
  increment: (n = 1) => set(s => ({ count: s.count + n })),
  decrement: (n = 1) => set(s => ({ count: s.count - n })),
  reset:     ()      => set({ count: 0 }),
}));

// 订阅整个 state
const unsub1 = counterStore.subscribe((state) => {
  console.log('  → 全量订阅，count:', state.count);
});

// selector 订阅：只关心 count，count 不变时不触发
const unsub2 = counterStore.subscribe(
  (count) => console.log('  → selector 订阅，count:', count),
  (s) => s.count // selector
);

counterStore.getState().increment();
counterStore.getState().increment(5);
counterStore.getState().decrement();

console.log('\n取消订阅后：');
unsub1();
unsub2();
counterStore.getState().reset();
console.log('最终 count:', counterStore.getState(s => s.count));

// ── Demo 2：Todo List ──

console.log('\n=== Zustand Todo Store ===\n');

const todoStore = create((set, get) => ({
  todos: [],
  filter: 'all', // 'all' | 'active' | 'done'

  addTodo: (text) => set(s => ({
    todos: [...s.todos, { id: Date.now(), text, done: false }]
  })),

  toggleTodo: (id) => set(s => ({
    todos: s.todos.map(t => t.id === id ? { ...t, done: !t.done } : t)
  })),

  setFilter: (filter) => set({ filter }),

  // 计算属性（在 get 里用 selector）
  getFiltered: () => {
    const { todos, filter } = get();
    if (filter === 'active') return todos.filter(t => !t.done);
    if (filter === 'done')   return todos.filter(t => t.done);
    return todos;
  },
}));

todoStore.subscribe(
  (todos) => console.log('  → todos 变化:', JSON.stringify(todos)),
  (s) => s.todos
);

todoStore.getState().addTodo('学习 Zustand');
todoStore.getState().addTodo('做项目');

const todos = todoStore.getState().todos;
todoStore.getState().toggleTodo(todos[0].id);

console.log('\n当前所有:', todoStore.getState().getFiltered());
todoStore.getState().setFilter('done');
console.log('已完成:', todoStore.getState().getFiltered());
