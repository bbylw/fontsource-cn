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
        text: "响应是一个数组。拿到匹配家族的 `id` 之后，就可以进一步前往[查找字体文件](/docs/api/font-id)了解如何读取包清单，或前往[使用 Registry API](/docs/api/registry)查看原始字体与语言覆盖信息。",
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
    path: "api/font-id",
    section: "api",
    navTitle: "查找字体文件",
    title: "查找字体文件",
    titleEn: "Finding Font Files",
    description:
      "在请求具体文件前，通过包清单（package manifest）确认该字体家族实际提供了哪些字重、样式与子集。",
    blocks: [
      { kind: "h2", text: "为什么不能只看 weights 与 styles" },
      {
        kind: "p",
        text: "一个字体家族可能同时匹配 `weights=700` 与 `styles=italic`，但并不一定包含粗斜体文件。例如 Cardo 拥有常规斜体（400 italic）和粗体正体（700 normal），但没有 700 italic。",
      },
      { kind: "h2", text: "查找字体包" },
      {
        kind: "ul",
        items: [
          "通过 `/v1/fonts` 搜索目标字体家族并取得其 `id`。",
          "在 `/v1/packages` 中查询该 `id`，选择 `static` 或 `variable`（若某键不存在，则说明不提供该类型包）。",
          "请求对应精确版本的 `/v1/packages/:id/:kind/:version` 以获取 `manifest` 清单。",
        ],
      },
      { kind: "h2", text: "检查可用文件" },
      {
        kind: "p",
        text: "`manifest.faces` 中的每一项描述了一个字体面并列出其文件列表。以下示例会打印 Cardo 在 `latin` 子集、字重 `400`、斜体下的文件地址：",
      },
      {
        kind: "code",
        lang: "js",
        code: [
          "const api = 'https://api.fontsource.org';",
          "",
          "async function read(path) {",
          "  const response = await fetch(api + path);",
          "  if (!response.ok) throw new Error(path + ': ' + response.status);",
          "  return response.json();",
          "}",
          "",
          "const packages = await read('/v1/packages');",
          "const version = packages.cardo?.static;",
          "if (!version) throw new Error('No static package for Cardo');",
          "",
          "const { manifest } = await read('/v1/packages/cardo/static/' + version);",
          "for (const face of manifest.faces) {",
          "  if (face.subset !== 'latin' || Number(face.weight) !== 400 || face.style !== 'italic') continue;",
          "  for (const source of face.sources) {",
          "    const file = source.filename.replace(/^cardo-/, '');",
          "    console.log(api + '/fonts/cardo@' + version + '/' + file);",
          "  }",
          "}",
        ].join("\n"),
      },
      { kind: "h2", text: "样式表与字体文件标签" },
      {
        kind: "p",
        text: "若要列出某份样式表引用的全部文件，请按顺序读取 `manifest.entrypoints['index.css']` 中的索引并映射回 `manifest.faces`。请为样式表和字体文件使用相同的版本标签：如 `cardo@latest` 始终指向最新静态版，可复现构建请替换为精确版本号。",
      },
      {
        kind: "note",
        title: "可变包标签",
        text: "请求可变字体时，请在家族 ID 后添加 `:vf` 后缀，例如 `inter:vf@latest`。如需了解未发布的原始源字体，请转到[使用 Registry API](/docs/api/registry)。",
      },
    ],
  },
  {
    path: "api/registry",
    section: "api",
    navTitle: "使用 Registry API",
    title: "使用 Registry API",
    titleEn: "Working with the Registry",
    description:
      "在同一个 Registry 快照修订版本（revision）下读取字体家族元数据、分类体系、许可信息与原始源字体文件。",
    blocks: [
      { kind: "h2", text: "锁定快照修订版本" },
      {
        kind: "p",
        text: "使用 Registry API 可以探索字体家族、开源许可与原始字体源文件（部分家族可能在 npm 包发布前就已出现在 Registry 中）。为了避免连续请求期间快照发生切换，请先读取一次 `/v1/registry/revision`，再将得到的 `revision` 参数传递给后续每个支持它的接口：",
      },
      {
        kind: "code",
        lang: "sh",
        code: [
          "base=https://api.fontsource.org/v1/registry",
          'revision=$(curl -fsS "$base/revision" | jq -r .revision)',
          'curl -fsS "$base/families/cardo?revision=$revision"',
          'curl -fsS "$base/taxonomy?revision=$revision"',
        ].join("\n"),
      },
      {
        kind: "p",
        text: "其中 `project.homepage` 指向字体家族的官网或样张页，`project.repository` 指向其上游源码仓库；`languages`、`subsets` 与 `axes` 描述的是 Registry 中的语言与轴信息，若要在网页端引用已发布文件，请参阅[查找字体文件](/docs/api/font-id)。",
      },
      { kind: "h2", text: "读取原始源字体" },
      {
        kind: "p",
        text: "调用 `/v1/registry/families/:id/sources` 可在不拉取完整家族记录的情况下查看原始文件列表与许可信息。请从同一条记录中选择匹配的 `weight` 与 `style`：",
      },
      {
        kind: "code",
        lang: "sh",
        code: [
          'curl -fsS "$base/families/cardo/sources?revision=$revision" |',
          "  jq '.sources[] | {filename, weight, style, downloadUrl}'",
        ].join("\n"),
      },
      {
        kind: "ul",
        items: [
          "`capabilitiesUrl`：查看对应源文件的 Unicode 覆盖范围与 OpenType 特性（请传入相同的 `revision`）。",
          "`downloadUrl`：读取原始 TTF 或 OTF 文件（再分发前请务必确认该家族的开源许可）。",
        ],
      },
      {
        kind: "note",
        title: "在线试测",
        text: "你可以直接回到 [API 简介](/docs/api/introduction) 中的实测器，点击「Registry 快照」预设实时查看当前 `revision` 哈希。",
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
        text: "把直接引用 `.woff` 文件的地方替换为对应的 `.woff2` 文件。可以前往[查找字体文件](/docs/api/font-id)确认你的字体包包含哪些文件。",
      },
      { kind: "h2", text: "Sass 集成" },
      {
        kind: "p",
        text: "如果你使用了 Fontsource 的 Sass mixins，请将 `@fontsource-utils/scss` 升级到 `0.4.0` 或更高版本。最新 `0.5.0` 版本已支持同一字体面的多色彩源（alternate color sources），并恢复了 Noto Color Emoji 的 SVG 回退。",
      },
      { kind: "h2", text: "字体元数据" },
      {
        kind: "p",
        text: "如果项目读取字体包内的 `metadata.json` 或 `unicode.json`，请改用包清单（package manifest，详见[查找字体文件](/docs/api/font-id)）。它包含你所安装版本的元数据与 Unicode 范围。",
      },
    ],
  },
];
