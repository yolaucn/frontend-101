# 05 - 前端路由（Router-like）

## 两种模式

### Hash 路由（`/#/home`）
- 监听 `window.onhashchange` 事件
- `#` 后面的内容变化不会触发页面刷新
- 兼容性好，不需要服务器配置

### History 路由（`/home`）
- 用 `history.pushState()` 改变 URL，不刷新页面
- 监听 `window.onpopstate` 事件（浏览器前进/后退）
- 需要服务器配置：所有路径都返回 `index.html`，否则刷新会 404

## 路由的本质

```
URL 变化 → 匹配路由表 → 渲染对应组件
```

路由表就是一个数组：
```js
const routes = [
  { path: '/home',  component: Home },
  { path: '/about', component: About },
]
```
