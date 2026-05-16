/**
 * 📦 Mock: 深拷贝（deep clone）
 *
 * 真实库: structuredClone()、lodash _.cloneDeep()
 * 核心概念: 递归复制所有层级的属性，用 Map 解决循环引用
 *
 * 学习目标:
 *  1. 理解浅拷贝 vs 深拷贝的区别
 *  2. 理解递归是如何处理嵌套对象的
 *  3. 理解循环引用（obj.self = obj）为什么会导致无限递归，以及如何用 Map 解决
 */

// ── 实现部分 ──

function deepClone(target, seen = new Map()) {
  // 基本类型（number, string, boolean, null, undefined）直接返回
  if (target === null || typeof target !== 'object') return target;

  // 处理特殊内置类型
  if (target instanceof Date)   return new Date(target);
  if (target instanceof RegExp) return new RegExp(target.source, target.flags);

  // 循环引用检测：如果这个对象已经克隆过，直接返回缓存的克隆结果
  // 比如：obj.self = obj → 第二次遇到 obj 时直接从 Map 里取
  if (seen.has(target)) return seen.get(target);

  // 创建同类型的空容器（Array 或 Object）
  const clone = Array.isArray(target) ? [] : {};

  // 先存入 Map，再递归——顺序很关键，防止递归时又遇到自己
  seen.set(target, clone);

  // 递归克隆每一个属性
  for (const key of Object.keys(target)) {
    clone[key] = deepClone(target[key], seen); // 把同一个 seen Map 传下去
  }

  return clone;
}

// ── Demo ──

console.log('=== 基础深拷贝 ===');
const original = {
  name: '张三',
  age: 25,
  address: { city: '北京', district: '朝阳' },
  hobbies: ['编程', '阅读'],
};

const cloned = deepClone(original);
cloned.address.city = '上海';  // 修改克隆体
cloned.hobbies.push('运动');

console.log('原始对象城市:', original.address.city); // 北京（未被影响）
console.log('克隆对象城市:', cloned.address.city);   // 上海
console.log('原始 hobbies:', original.hobbies);       // ['编程', '阅读']
console.log('克隆 hobbies:', cloned.hobbies);         // ['编程', '阅读', '运动']

console.log('\n=== 循环引用 ===');
const obj = { name: '循环对象', child: {} };
obj.self = obj;            // 让对象引用自己
obj.child.parent = obj;   // 子对象也引用回父对象

const clonedObj = deepClone(obj);
console.log('克隆成功，没有爆栈');
console.log('克隆体.self === 克隆体:', clonedObj.self === clonedObj); // true
console.log('原始.self === 克隆体.self:', original.self === clonedObj.self); // false

console.log('\n=== 特殊类型 ===');
const special = {
  date: new Date('2024-01-01'),
  regex: /hello/gi,
};
const clonedSpecial = deepClone(special);
console.log('Date 克隆:', clonedSpecial.date.toISOString());
console.log('RegExp 克隆:', clonedSpecial.regex);
console.log('是不同对象:', clonedSpecial.date !== special.date); // true
