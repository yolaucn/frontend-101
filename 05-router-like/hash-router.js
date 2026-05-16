/**
 * 📦 Mock: 前端 Hash 路由
 *
 * 真实库: React Router, Vue Router（hash 模式）
 * 核心概念: 监听 URL hash 变化，匹配路由表，渲染对应"组件"
 *
 * 学习目标:
 *  1. 理解 hash 变化不会触发页面刷新，但会触发事件
 *  2. 理解路由表就是一个 path → handler 的映射
 *  3. 理解路由参数（/user/:id）是如何从 URL 中提取的
 *  4. 理解浏览器前进/后退为什么能用（history 栈）
 *
 * 注意: 这里运行在 Node.js 中，模拟 window 对象行为
 */

// ── 模拟浏览器 window（Node.js 中没有 window）──

const window = {
  location: { hash: '#/' },
  _listeners: {},
  addEventListener(event, fn) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(fn);
  },
  _emit(event, data) {
    (this._listeners[event] || []).forEach(fn => fn(data));
  },
};

// ── Hash Router 实现 ──

class HashRouter {
  constructor() {
    this.routes  = [];     // [{ path: '/home', handler: fn, regex, keys }]
    this.history = ['#/']; // 模拟浏览器历史栈

    // 监听 hash 变化（浏览器中 URL#后面变化时触发）
    window.addEventListener('hashchange', () => this._resolve());
  }

  // 注册路由，支持动态参数 /user/:id
  on(path, handler) {
    const keys = [];
    // 把 /user/:id 转换成正则：/user/([^/]+)
    const regex = new RegExp(
      '^' + path.replace(/:([^/]+)/g, (_, key) => { keys.push(key); return '([^/]+)'; }) + '$'
    );
    this.routes.push({ path, handler, regex, keys });
    return this;
  }

  // 跳转到新路由
  push(hash) {
    window.location.hash = hash;
    this.history.push(hash);
    window._emit('hashchange'); // 触发事件
  }

  // 后退
  back() {
    this.history.pop();
    const prev = this.history[this.history.length - 1] || '#/';
    window.location.hash = prev;
    window._emit('hashchange');
  }

  // 解析当前 hash，匹配路由表
  _resolve() {
    const hash = window.location.hash || '#/';
    const path = hash.replace(/^#/, '') || '/'; // '#/user/42' → '/user/42'

    for (const route of this.routes) {
      const match = path.match(route.regex);
      if (match) {
        // 提取路由参数：/user/42 匹配 /user/:id → { id: '42' }
        const params = {};
        route.keys.forEach((key, i) => { params[key] = match[i + 1]; });
        route.handler({ path, params });
        return;
      }
    }

    console.log(`[Router] 404 - 没有匹配到路由: ${path}`);
  }
}

// ── Demo ──

const router = new HashRouter();

router
  .on('/', ({ path }) => {
    console.log(`[页面] 首页 (${path})`);
  })
  .on('/user/:id', ({ path, params }) => {
    console.log(`[页面] 用户详情 - id: ${params.id} (${path})`);
  })
  .on('/user/:id/post/:postId', ({ path, params }) => {
    console.log(`[页面] 用户 ${params.id} 的文章 ${params.postId}`);
  })
  .on('/about', ({ path }) => {
    console.log(`[页面] 关于页面 (${path})`);
  });

console.log('=== 路由跳转 ===\n');

router.push('#/');
router.push('#/user/42');
router.push('#/user/42/post/100');
router.push('#/about');
router.push('#/not-exist');

console.log('\n=== 浏览器后退 ===\n');
console.log('当前历史栈:', router.history);
router.back();
router.back();
console.log('后退两次后，历史栈:', router.history);
