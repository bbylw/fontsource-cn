import type { DocPage } from "./types";

export const API_PAGES: DocPage[] = [
  {
    path: "api/introduction",
    section: "api",
    navTitle: "API 简介",
    title: "API 简介",
    titleEn: "API Overview",
    description:
      "Fontsource API 是公开且只读的。浏览 [API 参考](https://fontsource.org/docs/api/reference) 查看请求参数、响应字段与示例，或[下载 OpenAPI 文档](https://api.fontsource.org/openapi.json) 来生成客户端。",
    blocks: [
      { kind: "h2", text: "第一个请求" },
      {
        kind: "p",
        text: "使用 List Fonts 查找字体家族。例如，查询 Cardo：",
      },
      {
        kind: "code",
        lang: "sh",
        code: "curl 'https://api.fontsource.org/v1/fonts?id=cardo'",
      },
      {
        kind: "p",
        text: "响应是一个数组。拿到匹配家族的 `id` 之后，就可以进一步查询它的字体文件或下载统计。",
      },
      {
        kind: "p",
        text: "如需原始字体文件、许可信息与语言覆盖范围，请参阅 Fontsource 文档中的 Registry 章节。",
      },
      { kind: "playground" },
      { kind: "h2", text: "HTTP 状态码" },
      {
        kind: "table",
        headers: ["状态码", "说明"],
        rows: [
          ["`200`", "请求成功。"],
          ["`202`", "归档正在构建中。请按照 `Retry-After` 指定的间隔重试。"],
          ["`304`", "资源未发生变化，可以复用缓存的响应。"],
          ["`400`", "请求格式不正确。"],
          ["`404`", "未找到请求的资源。"],
          ["`422`", "请求无法被处理。"],
          ["`429`", "请求被限流。"],
          ["`500`", "服务器内部错误。"],
          ["`502`", "API 无法获取或构建请求的资源。"],
        ],
      },
      {
        kind: "p",
        text: "如果响应包含 `ETag`，可以在下一次请求时通过 `If-None-Match` 请求头检查资源是否发生变化。",
      },
      { kind: "h2", text: "使用限制" },
      {
        kind: "ul",
        items: [
          "我们保留向响应对象添加更多属性的权利，但绝不会更改或删除已有属性。",
          "虽然我们无意限流，但在合理使用范围内，必要时保留限流的权利。当前硬性上限为每 10 秒 2500 次请求，但持续以此速率使用可能导致临时封禁。",
        ],
      },
    ],
  },
  {
    path: "migration/migrate-v6",
    section: "migration",
    navTitle: "升级到 v6",
    title: "升级 Fontsource",
    titleEn: "Upgrading Fontsource",
    description:
      "如果你只是引入 Fontsource 样式表，通常可以保留现有写法。如果你直接引用了具体文件，或者使用了 Sass，请在升级前检查以下事项。",
    blocks: [
      { kind: "h2", text: "字体文件" },
      {
        kind: "p",
        text: "Fontsource 使用 [@valadaptive](https://github.com/valadaptive) 的 [Glypht](https://github.com/valadaptive/glypht) 从源码重新构建 Web 字体。包内使用 [WOFF2](https://caniuse.com/#search=woff2)，所有现代浏览器都支持它。",
      },
      {
        kind: "p",
        text: "把直接引用 `.woff` 文件的地方替换为对应的 `.woff2` 文件。可以查看包清单，确认你的字体包包含哪些文件。",
      },
      { kind: "h2", text: "Sass 集成" },
      {
        kind: "p",
        text: "如果你使用了 Fontsource 的 Sass mixins，请将 `@fontsource-utils/scss` 升级到 `0.4.0` 或更高版本。",
      },
      { kind: "h2", text: "字体元数据" },
      {
        kind: "p",
        text: "如果项目读取字体包内的 `metadata.json` 或 `unicode.json`，请改用包清单（package manifest）。它包含你所安装版本的元数据与 Unicode 范围。",
      },
    ],
  },
];
