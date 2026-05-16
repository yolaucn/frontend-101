/**
 * 📦 Mock: EventEmitter（发布订阅模式）
 *
 * 真实库: Node.js EventEmitter、浏览器 addEventListener
 * 核心概念: 用 Map 存储事件 → 监听器数组，emit 时遍历调用
 *
 * 学习目标:
 *  1. 理解发布订阅的数据结构（事件名 → 函数数组）
 *  2. 理解 on / off / emit / once 的实现原理
 *  3. 理解 once 为什么用"包装函数"来实现自动注销
 */

// ── 实现部分 ──

class EventEmitter {
  constructor() {
    this.events = new Map(); // { 'click': [fn1, fn2], 'data': [fn3] }
  }

  // 订阅事件
  on(event, listener) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event).push(listener);
    return this; // 支持链式调用
  }

  // 取消订阅
  off(event, listener) {
    if (!this.events.has(event)) return this;
    const listeners = this.events.get(event).filter(fn => fn !== listener);
    this.events.set(event, listeners);
    return this;
  }

  // 发布事件，把 ...args 传给所有监听器
  emit(event, ...args) {
    if (!this.events.has(event)) return false;
    this.events.get(event).forEach(listener => listener(...args));
    return true;
  }

  // 只监听一次：用包装函数包裹，执行后自动 off 掉自己
  once(event, listener) {
    const wrapper = (...args) => {
      listener(...args);
      this.off(event, wrapper); // 执行完立刻注销
    };
    this.on(event, wrapper);
    return this;
  }
}

// ── Demo ──

const emitter = new EventEmitter();

// 普通订阅
emitter.on('data', (msg) => {
  console.log(`[监听器1] 收到数据: ${msg}`);
});

const listener2 = (msg) => {
  console.log(`[监听器2] 收到数据: ${msg}`);
};
emitter.on('data', listener2);

// once 只触发一次
emitter.once('connect', () => {
  console.log('[once] 连接成功，只打印一次');
});

console.log('=== 第一次 emit data ===');
emitter.emit('data', 'hello');

console.log('\n=== 取消 监听器2，再 emit ===');
emitter.off('data', listener2);
emitter.emit('data', 'world');

console.log('\n=== emit connect 两次（once 只响应第一次）===');
emitter.emit('connect');
emitter.emit('connect');
