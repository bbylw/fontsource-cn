# Fontsource

[![Generic badge](https://img.shields.io/badge/fontsource-passing-brightgreen)](https://github.com/fontsource/fontsource) [![Monthly NPM Downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fapi.fontsource.org%2Fv1%2Fstats%2Fbadge%2Fnpm-monthly)](https://fontsource.org/docs/api/stats) [![Total NPM Downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fapi.fontsource.org%2Fv1%2Fstats%2Fbadge%2Fnpm-total)](https://fontsource.org/docs/api/stats) [![Monthly jsDelivr Downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fapi.fontsource.org%2Fv1%2Fstats%2Fbadge%2Fjsdelivr-monthly)](https://fontsource.org/docs/api/stats) [![Total jsDelivr Downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fapi.fontsource.org%2Fv1%2Fstats%2Fbadge%2Fjsdelivr-total)](https://fontsource.org/docs/api/stats) [![License](https://badgen.net/badge/license/MIT/green)](https://github.com/fontsource/fontsource/blob/main/LICENSE)

一个持续更新的 monorepo，汇集了可自托管的开源字体，并将它们打包为独立的 NPM 包！

完整文档与字体搜索目录见[此处](https://fontsource.org/)。

##

- 自托管字体可以**显著提升网站性能**：它省去了使用 Google Fonts 这类 CDN 时，额外的 DNS 解析与 TCP 连接建立所带来的延迟。正如[这里](https://github.com/HTTPArchive/almanac.httparchive.org/pull/607)和[这里](https://github.com/reactiflux/reactiflux.com/pull/21)的基准测试所示，这有助于避免简单网站出现翻倍的视觉加载时间。

- 字体保持**版本锁定**。Google 经常[在不通知的情况下](https://github.com/google/fonts/issues/1307)推送字体更新，这可能会影响你正在运行的生产项目。请像管理其他 NPM 依赖一样管理你的字体。

- 坚持**隐私**。Google 确实会跟踪其字体的使用情况，对于极度关注隐私的人来说，自托管是一种替代方案。

- 你的**字体可以离线加载**。这一特性对渐进式 Web 应用（PWA）以及网络受限或无法联网的场景非常有用。

- **支持 Google Font 生态之外的字体**。本仓库持续收录[其他开源字体](https://github.com/fontsource/font-files)，欢迎贡献！

## API

请查看[此处](https://fontsource.org/docs/api/introduction)的文档。

## 从旧版本迁移

详情请参阅 [CHANGELOG.md](https://github.com/fontsource/fontsource/blob/main/CHANGELOG.md)。

## 添加新字体

对于不会由 Google 生态自动更新的开源字体，我们提供了一个通用打包器来为项目构建 CSS 文件。

你可以通过创建一个 [issue](https://github.com/fontsource/fontsource/issues) 来提出请求！
如果你希望自己提交 PR，请查看关于自行打包字体的文档：[此处](https://github.com/fontsource/font-files/blob/main/CONTRIBUTING.md)。

## 许可协议

请务必阅读你使用的每款字体的许可证。该合集里的大多数字体采用 SIL Open Font License v1.1，部分字体采用 Apache 2 许可证，Ubuntu 字体则采用 Ubuntu Font License v1.0。

你可以在每个包的 `README.md` 中找到它们各自的许可证。

## 其他说明

[分享想法或报告问题](https://github.com/fontsource/fontsource/issues) · [支持 Fontsource](https://fontsource.org/support)
