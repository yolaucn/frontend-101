/**
 * 📦 Mock: Redux（单向数据流状态管理）
 *
 * 真实库: redux@5.x
 * 核心概念: 单一 store、纯函数 reducer、dispatch action、subscribe 订阅
 *
 * 学习目标:
 *  1. 理解为什么 state 不能直接修改，必须通过 dispatch
 *  2. 理解 reducer 是 (state, action) => newState 的纯函数
 *  3. 理解 subscribe 实现"数据变化 → UI 更新"的连接
 *  4. 理解 middleware（中间件）如何扩展 dispatch（如日志、异步）
 */

// ── createStore 实现 ──

function createStore(reducer, initialState) {
  let state       = initialState;
  let listeners   = []; // 订阅者列表
  let middlewares = []; // 中间件列表

  // 获取当前状态（只读）
  function getState() {
    return state;
  }

  // 派发 action → reducer 计算新 state → 通知所有订阅者
  function dispatch(action) {
    console.log(`[dispatch] ${action.type}`, action.payload !== undefined ? action.payload : '');
    state = reducer(state, action); // reducer 必须是纯函数，返回新对象
    listeners.forEach(fn => fn());  // 通知所有订阅者
    return action;
  }

  // 订阅状态变化，返回取消订阅的函数
  function subscribe(listener) {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter(fn => fn !== listener); // 返回取消订阅函数
    };
  }

  // 触发一次初始化，让 reducer 返回默认 state
  dispatch({ type: '@@INIT' });

  return { getState, dispatch, subscribe };
}

// ── applyMiddleware：中间件系统 ──
// 每个中间件形如：store => next => action => { ... next(action) ... }

function applyMiddleware(store, ...middlewareFns) {
  const { dispatch } = store;
  const middlewareAPI = { getState: store.getState, dispatch };

  // 组合所有中间件，每个拿到上一个的 dispatch 作为 next
  const chain = middlewareFns.map(m => m(middlewareAPI));
  const enhancedDispatch = chain.reduceRight((next, middleware) => middleware(next), dispatch);

  return { ...store, dispatch: enhancedDispatch };
}

// ── Demo：计数器 ──

console.log('=== 基础 Redux：计数器 ===\n');

// 1. 定义 reducer（纯函数，不能修改原 state，必须返回新对象）
function counterReducer(state = { count: 0, history: [] }, action) {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, count: state.count + (action.payload || 1), history: [...state.history, state.count + (action.payload || 1)] };
    case 'DECREMENT':
      return { ...state, count: state.count - (action.payload || 1) };
    case 'RESET':
      return { count: 0, history: [] };
    default:
      return state; // 未知 action 返回原 state（@@INIT 时走这里）
  }
}

// 2. 创建 store
const store = createStore(counterReducer);

// 3. 订阅变化
const unsubscribe = store.subscribe(() => {
  console.log('  → state 更新:', store.getState());
});

// 4. 派发 action
store.dispatch({ type: 'INCREMENT' });
store.dispatch({ type: 'INCREMENT', payload: 5 });
store.dispatch({ type: 'DECREMENT' });

console.log('\n取消订阅后...');
unsubscribe(); // 取消订阅

store.dispatch({ type: 'RESET' }); // 不会触发上面的订阅者了
console.log('最终 state:', store.getState());

// ── Demo：日志中间件 ──

console.log('\n=== 中间件：日志 + 异步 ===\n');

function todoReducer(state = [], action) {
  switch (action.type) {
    case 'ADD_TODO':
      return [...state, { id: Date.now(), text: action.payload, done: false }];
    case 'TOGGLE_TODO':
      return state.map(t => t.id === action.payload ? { ...t, done: !t.done } : t);
    default:
      return state;
  }
}

// 日志中间件：在 dispatch 前后打印日志
const loggerMiddleware = (store) => (next) => (action) => {
  console.log('[logger] 派发前 state:', JSON.stringify(store.getState()));
  const result = next(action); // 调用下一个 middleware 或真正的 dispatch
  console.log('[logger] 派发后 state:', JSON.stringify(store.getState()));
  return result;
};

let todoStore = createStore(todoReducer);
todoStore = applyMiddleware(todoStore, loggerMiddleware);

console.log('--- 添加待办 ---');
todoStore.dispatch({ type: 'ADD_TODO', payload: '学习 Redux' });
