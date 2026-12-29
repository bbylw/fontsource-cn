# Fontsource CN

基于 [fontsource.org](https://fontsource.org/) 信息架构重构的中文站点：把开源字体打包为 npm 依赖，与站点同源加载。视觉采用「暖色印刷厂」方向——奶油纸底、暖墨、朱红、黄油黄与黄绿点缀。

## 页面

- `/` — 落地页：实时可变字体样张、字体跑马灯、核心数据、五个自托管理由、三步快速开始、可变轴游乐场、精选字体、文档入口。
- `/fonts` — 字体库：实时拉取 `api.fontsource.org` 的 3,300+ 字体目录，支持搜索、分类/语言/可变字体筛选、预览文本与字号、网格/列表视图、滚动加载。
- `/fonts/:id` — 字体详情：实时样张（可编辑文字、字号、可变轴滑杆）、安装命令与 CSS、元数据、子集与外部链接。
- `/docs` — 文档首页：深色 Hero、四张彩色章节卡与热门页面。
- `/docs/*` — 中文文档（三栏布局）：入门 9 篇、框架指南 7 篇、API 与迁移，支持 `Ctrl K` 全文搜索、本页目录滚动高亮、复制/查看 Markdown、npm/yarn/pnpm/bun 切换与代码复制。

## 技术栈

- React 19 + React Router 8 + Vite+（`vp`）
- Tailwind CSS v4（设计令牌：奶油纸底 `#f4efe4`、暖墨 `#171310`、朱红 `#c8351f`、黄油黄 `#f4c95d`、黄绿 `#c9dd4b`、珊瑚 `#ff7a4d`）
- 本地打包 15 个 `@fontsource(-variable)/*` 字体包；字体库其余字体按需从 jsDelivr 加载
- 浅色 / 深色主题（`localStorage: fontsource-theme`）

## 部署

- 线上地址：https://fontsource.ndjp.net
- 推送到 `main` 后由 GitHub Actions（`.github/workflows/deploy.yml`）构建并发布到 GitHub Pages；构建产物中的 `index.html` 会复制为 `404.html`，用于支持 SPA 深链接。

## 命令

```sh
pnpm dev       # 本地开发 http://127.0.0.1:5173
pnpm build     # 生产构建
pnpm preview   # 预览构建产物
pnpm check     # 格式、Lint 与类型检查
pnpm fmt       # 自动格式化
```
