/**
 * 📦 Mock: Vue 3 响应式系统（reactivity）
 *
 * 真实库: @vue/reactivity (Vue 3 核心)
 * 核心概念: Proxy 拦截数据访问，track 收集依赖，trigger 触发更新
 *
 * 学习目标:
 *  1. 理解 reactive() 用 Proxy 包裹对象，拦截 get/set
 *  2. 理解 effect() 运行时，读取属性会自动"订阅"这个 effect
 *  3. 理解 computed() 是带缓存的 effect
 *  4. 理解为什么 Vue 3 比 Vue 2 能监听新增属性和数组变化
 */

// ── 依赖收集系统 ──

let activeEffect = null; // 当前正在运行的 effect 函数

// targetMap: WeakMap<对象, Map<属性名, Set<effect函数>>>
// 存储结构：{ state: { count: Set[effect1, effect2], name: Set[effect3] } }
const targetMap = new WeakMap();

function track(target, key) {
  if (!activeEffect) return; // 没有正在运行的 effect，不需要收集
  if (!targetMap.has(target)) targetMap.set(target, new Map());
  const depsMap = targetMap.get(target);
  if (!depsMap.has(key)) depsMap.set(key, new Set());
  depsMap.get(key).add(activeEffect); // 把当前 effect 记录为这个属性的依赖
}

function trigger(target, key) {
  const depsMap = targetMap.get(target);
  if (!depsMap) return;
  const effects = depsMap.get(key);
  if (effects) effects.forEach(fn => fn()); // 通知所有依赖这个属性的 effect 重新运行
}

// ── reactive：把对象包裹成响应式 ──

function reactive(raw) {
  return new Proxy(raw, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver);
      track(target, key); // 读取时收集依赖
      // 如果值是对象，递归包裹（处理嵌套对象）
      return typeof value === 'object' && value !== null ? reactive(value) : value;
    },
    set(target, key, value, receiver) {
      const result = Reflect.set(target, key, value, receiver);
      trigger(target, key); // 设置时触发更新
      return result;
    },
  });
}

// ── effect：自动追踪响应式数据 ──

function effect(fn) {
  const effectFn = () => {
    activeEffect = effectFn; // 运行前标记自己为当前活跃 effect
    fn();
    activeEffect = null;     // 运行后清除标记
  };
  effectFn(); // 立即执行一次，触发 track
  return effectFn;
}

// ── computed：带缓存的计算属性 ──

function computed(getter) {
  let value;
  let dirty = true; // true = 需要重新计算

  const effectFn = effect(() => {
    dirty = true; // 依赖变化时，标记为脏（需要重算）
    // 注意：这里不立即计算，等到读取时再算（懒计算）
  });

  // 返回一个带 .value 的对象，模拟 Vue computed ref
  return {
    get value() {
      if (dirty) {
        activeEffect = effectFn;
        value = getter();   // 懒计算
        activeEffect = null;
        dirty = false;       // 计算完，标记为干净
      }
      return value;
    },
  };
}

// ── Demo ──

console.log('=== 基础响应式 ===\n');

const state = reactive({ count: 0, name: 'Vue' });

effect(() => {
  console.log(`[effect1] count = ${state.count}`);
});

effect(() => {
  console.log(`[effect2] name = ${state.name}, count = ${state.count}`);
});

console.log('\n--- 修改 count（effect1 和 effect2 都重新运行）---');
state.count = 1;

console.log('\n--- 修改 name（只有 effect2 重新运行）---');
state.name = 'Vue 3';

console.log('\n=== computed 计算属性 ===\n');

const store = reactive({ price: 100, quantity: 3 });

const total = computed(() => {
  console.log('[computed] 重新计算 total');
  return store.price * store.quantity;
});

console.log('第一次读取 total:', total.value); // 触发计算
console.log('第二次读取 total:', total.value); // 使用缓存，不重新计算

console.log('\n--- 修改 price，computed 标记为脏 ---');
store.price = 200;
console.log('读取 total（重新计算）:', total.value); // 重新计算
console.log('再次读取 total（缓存）:', total.value); // 使用缓存

console.log('\n=== 嵌套对象 ===\n');

const nested = reactive({ user: { age: 18 } });

effect(() => {
  console.log(`[嵌套] user.age = ${nested.user.age}`);
});

console.log('--- 修改嵌套属性 ---');
nested.user.age = 25; // Vue 3 用 Proxy 可以直接监听，Vue 2 不行
