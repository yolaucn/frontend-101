/**
 * 📦 Mock: Express 中间件链
 *
 * 真实库: express@4.x / 5.x
 * 核心概念: 中间件链、next() 闭包、洋葱模型
 *
 * 学习目标:
 *  1. 理解 app.use() 的本质是往数组 push 函数
 *  2. 理解 next() 是闭包驱动的指针移动
 *  3. 理解不调用 next() = 拦截请求（权限验证的实现原理）
 *  4. 理解洋葱模型：next() 之后的代码在响应返回时执行
 */

// ── 实现部分 ──

class App {
  constructor() {
    this.middlewares = []; // 存储所有中间件函数
  }

  // 注册中间件 —— 就是往数组里 push 一个函数
  use(fn) {
    this.middlewares.push(fn);
    return this; // 支持链式调用
  }

  // 触发整条链 —— 模拟收到一个请求
  handle(req, res) {
    let index = 0;

    // next 是一个闭包，靠 index 记住当前走到哪
    const next = () => {
      if (index >= this.middlewares.length) return; // 链条走完了
      const fn = this.middlewares[index];
      index++;                 // 先移动指针
      fn(req, res, next);     // 再执行，把 next 传进去
    };

    next(); // 启动链条
  }
}

// ── Demo 1：基础链式调用 ──

console.log('=== Demo 1：基础中间件链 ===\n');

const app = new App();

app.use((req, res, next) => {
  console.log(`[日志] ${req.method} ${req.url}`);
  next();
});

app.use((req, res, next) => {
  if (req.url === '/secret') {
    res.body = '403 禁止访问';
    console.log('[权限] 拦截请求，不调用 next');
    // 不调用 next() → 链条在这里终止
  } else {
    next(); // 放行
  }
});

app.use((req, res, next) => {
  res.body = `200 你访问了 ${req.url}`;
  console.log('[业务] 处理完成');
});

app.handle({ method: 'GET', url: '/home' }, {});
console.log();
app.handle({ method: 'GET', url: '/secret' }, {});

// ── Demo 2：洋葱模型（next() 前后都能执行代码）──

console.log('\n=== Demo 2：洋葱模型 ===\n');

const app2 = new App();

app2.use((req, res, next) => {
  console.log('[中间件1] 进入');
  next();                          // 先让内层执行
  console.log('[中间件1] 返回');   // 内层执行完后才到这里
});

app2.use((req, res, next) => {
  console.log('[中间件2] 进入');
  next();
  console.log('[中间件2] 返回');
});

app2.use((req, res, next) => {
  console.log('[中间件3] 处理业务（最内层）');
  // 不调用 next，开始往外返回
});

app2.handle({ method: 'GET', url: '/test' }, {});

// 输出顺序：1进 → 2进 → 3处理 → 2返 → 1返
// 这就是"洋葱模型"，常用于计时、日志记录响应时长
