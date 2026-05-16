/**
 * 📦 Mock: Promise（异步状态机）
 *
 * 真实库: 原生 Promise (ES2015+)
 * 核心概念: 三态状态机、then 链式调用、微任务队列
 *
 * 学习目标:
 *  1. 理解 pending / fulfilled / rejected 三个状态只能单向流转
 *  2. 理解 then() 返回新 Promise，是链式调用的根本原因
 *  3. 理解 resolve/reject 被调用时，如何通知已注册的回调
 *
 * 注意: 这里用 setTimeout 模拟微任务，真实 Promise 用微任务队列
 */

// ── 实现部分 ──

const STATE = { PENDING: 'pending', FULFILLED: 'fulfilled', REJECTED: 'rejected' };

class MyPromise {
  constructor(executor) {
    this.state = STATE.PENDING;
    this.value = undefined;     // fulfilled 时的值
    this.reason = undefined;    // rejected 时的原因
    this.onFulfilledCallbacks = [];  // then 注册的成功回调队列
    this.onRejectedCallbacks = [];   // then 注册的失败回调队列

    const resolve = (value) => {
      if (this.state !== STATE.PENDING) return; // 状态只能改变一次
      this.state = STATE.FULFILLED;
      this.value = value;
      this.onFulfilledCallbacks.forEach(fn => fn(value)); // 通知所有等待的回调
    };

    const reject = (reason) => {
      if (this.state !== STATE.PENDING) return;
      this.state = STATE.REJECTED;
      this.reason = reason;
      this.onRejectedCallbacks.forEach(fn => fn(reason));
    };

    try {
      executor(resolve, reject); // 立即执行传入的函数
    } catch (err) {
      reject(err);
    }
  }

  // then 返回一个新 Promise，实现链式调用
  then(onFulfilled, onRejected) {
    onFulfilled = typeof onFulfilled === 'function' ? onFulfilled : v => v;
    onRejected  = typeof onRejected  === 'function' ? onRejected  : r => { throw r; };

    return new MyPromise((resolve, reject) => {
      const handle = (fn, val) => {
        setTimeout(() => { // 模拟异步（真实是微任务）
          try {
            const result = fn(val);
            // 如果回调返回的也是 Promise，就等它完成
            result instanceof MyPromise ? result.then(resolve, reject) : resolve(result);
          } catch (err) {
            reject(err);
          }
        }, 0);
      };

      if (this.state === STATE.FULFILLED) {
        handle(onFulfilled, this.value);
      } else if (this.state === STATE.REJECTED) {
        handle(onRejected, this.reason);
      } else {
        // 还在 pending，先把回调存起来，等 resolve/reject 被调用时再执行
        this.onFulfilledCallbacks.push(val => handle(onFulfilled, val));
        this.onRejectedCallbacks.push(reason => handle(onRejected, reason));
      }
    });
  }

  catch(onRejected) {
    return this.then(null, onRejected);
  }

  // 静态方法：立即返回一个 fulfilled 的 Promise
  static resolve(value) {
    return new MyPromise(resolve => resolve(value));
  }

  // 静态方法：全部成功才成功，一个失败就失败
  static all(promises) {
    return new MyPromise((resolve, reject) => {
      const results = [];
      let count = 0;
      promises.forEach((p, i) => {
        MyPromise.resolve(p).then(val => {
          results[i] = val;
          count++;
          if (count === promises.length) resolve(results);
        }, reject);
      });
    });
  }
}

// ── Demo ──

console.log('=== 基础链式调用 ===');
new MyPromise((resolve) => {
  setTimeout(() => resolve(1), 100);
})
  .then(v => {
    console.log('第一个 then:', v); // 1
    return v + 1;
  })
  .then(v => {
    console.log('第二个 then:', v); // 2
    return v + 1;
  })
  .then(v => console.log('第三个 then:', v)); // 3

console.log('\n=== 错误捕获 ===');
new MyPromise((_, reject) => {
  setTimeout(() => reject(new Error('出错了')), 200);
})
  .then(v => console.log('不会执行:', v))
  .catch(err => console.log('catch 捕获到:', err.message));

console.log('\n=== Promise.all ===');
MyPromise.all([
  MyPromise.resolve(10),
  MyPromise.resolve(20),
  MyPromise.resolve(30),
]).then(results => console.log('all 结果:', results)); // [10, 20, 30]
