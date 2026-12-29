import type { DocPage } from "./types";

export const GETTING_STARTED_PAGES: DocPage[] = [
  {
    path: "getting-started/introduction",
    section: "getting-started",
    navTitle: "简介",
    title: "简介",
    titleEn: "Introduction",
    description:
      "Fontsource 是将开源字体逐个打包为 npm 依赖的集合。每个包都自带字体文件与 CSS，方便你在自己的网站上实现**自托管（self-hosting）**。",
    blocks: [
      { kind: "h2", text: "优势" },
      {
        kind: "h3",
        text: "1. 性能 Performance",
      },
      {
        kind: "p",
        text: "**自托管可以显著加快字体加载速度。** 使用 Google Fonts 时，浏览器必须先从 `fonts.googleapis.com` 拉取样式表，才知道要去 `fonts.gstatic.com` 下载哪些字体文件。将 `@font-face` 规则直接打包进自己的 CSS，可以消除[这次额外的样式表往返](https://github.com/HTTPArchive/almanac.httparchive.org/pull/607)，同时避免额外的 DNS 解析与连接建立开销。",
      },
      { kind: "h3", text: "2. 版本锁定 Version Locking" },
      {
        kind: "p",
        text: "**你可以把字体锁定到精确版本。** Google Fonts 的上游更新可能在你未重新部署的情况下直接影响线上站点——例如[一次 Montserrat 更新曾改变其字重](https://github.com/google/fonts/issues/1307)。使用 Fontsource 后，可以像管理其他 npm 依赖一样管理字体版本。",
      },
      { kind: "h3", text: "3. 隐私 Privacy" },
      {
        kind: "p",
        text: "当字体从你自己的域名同源提供时，**没有任何第三方字体服务商会收到访客的 IP 地址或 HTTP 请求头**。",
      },
      { kind: "h3", text: "4. 离线使用 Offline Use" },
      {
        kind: "p",
        text: "**字体支持离线加载。** 如果你在构建渐进式 Web 应用（PWA），可以将字体文件与样式表和应用的其余资源一起缓存供离线使用。",
      },
      { kind: "h3", text: "5. 更多字体 Additional Fonts" },
      {
        kind: "p",
        text: "除了 Google Fonts，Fontsource 还将[来自其他开源项目的字体](https://github.com/fontsource/font-files)打包为 npm 依赖，例如得意黑、霞鹜文楷与思源系列。",
      },
      {
        kind: "note",
        title: "下一步",
        text: "阅读[安装字体](/docs/getting-started/install)，或者直接前往[字体库](/fonts)挑选你的第一款字体。",
      },
    ],
  },
  {
    path: "getting-started/install",
    section: "getting-started",
    navTitle: "安装字体",
    title: "安装字体",
    titleEn: "Installing Fonts",
    description:
      "Fontsource 让你可以随 Web 应用一起打包并自托管字体。如果字体家族提供可变字体，请从它的可变包开始——它覆盖连续的字重范围，通常也比多个静态字体面需要更少的文件。",
    blocks: [
      { kind: "h2", text: "前置条件" },
      {
        kind: "p",
        text: "开始安装前，请确保你正在使用打包器（例如 Vite 或 Webpack）来处理 CSS 引入并打包进最终产物。不同框架的详细说明请参阅[框架指南](/docs/guides)。",
      },
      { kind: "p", text: "如果某个字体家族没有提供可变版本，请改用它的静态包。" },
      { kind: "h2", text: "安装步骤" },
      { kind: "p", text: "按照以下步骤，从 Fontsource 安装一款字体。" },
      { kind: "h3", text: "1. 选择字体包" },
      {
        kind: "p",
        text: "选择你想安装的字体包。每个字体包对应一款字体，可以在[字体库](/fonts)中搜索、预览并复制安装命令。",
      },
      { kind: "h3", text: "2. 安装字体包" },
      {
        kind: "p",
        text: "使用你喜欢的包管理器安装可变包。例如，安装 Open Sans：",
      },
      {
        kind: "code",
        lang: "sh",
        pm: true,
        code: [
          "npm install @fontsource-variable/open-sans",
          "yarn add @fontsource-variable/open-sans",
          "pnpm add @fontsource-variable/open-sans",
          "bun add @fontsource-variable/open-sans",
        ].join("\n"),
      },
      {
        kind: "note",
        text: "你也可以在每个包的目录列表中直接下载字体文件。",
      },
      { kind: "h3", text: "3. 引入字体" },
      {
        kind: "p",
        text: "在应用的入口文件、页面或站点组件中引入字体包。引入方式决定了会包含哪些字体文件。",
      },
      { kind: "h4", text: "推荐的引入方式" },
      {
        kind: "p",
        text: "在应用入口文件中引入一次即可。默认的可变字体面通常覆盖正常样式的完整字重范围。",
      },
      {
        kind: "code",
        lang: "jsx",
        code: 'import "@fontsource-variable/open-sans";',
      },
      {
        kind: "p",
        text: "生成的 CSS 使用了 `unicode-range`，因此浏览器只会下载页面实际用到的字符集。通常无需手动选择子集；只有在少数需要显式引入子集的场景下，才需要参阅[独立子集](/docs/getting-started/subsets)。",
      },
      {
        kind: "p",
        text: "如需使用斜体或额外的可变轴，请参阅[可变字体](/docs/getting-started/variable)。",
      },
      { kind: "h4", text: "静态字体" },
      {
        kind: "p",
        text: "当字体家族没有可变字体，或者项目明确需要固定字体面时，使用静态包。",
      },
      {
        kind: "code",
        lang: "sh",
        pm: true,
        code: [
          "npm install @fontsource/open-sans",
          "yarn add @fontsource/open-sans",
          "pnpm add @fontsource/open-sans",
          "bun add @fontsource/open-sans",
        ].join("\n"),
      },
      {
        kind: "p",
        text: "只引入项目实际使用的字重与样式——每次引入都会增加一个固定字体面。",
      },
      { kind: "p", text: "根引入提供默认字重，对大多数字体家族来说是 **400**：" },
      { kind: "code", lang: "jsx", code: 'import "@fontsource/open-sans";' },
      { kind: "p", text: "特定字重与样式使用各自的入口：" },
      {
        kind: "code",
        lang: "jsx",
        code: [
          'import "@fontsource/open-sans/300.css";',
          'import "@fontsource/open-sans/900-italic.css";',
        ].join("\n"),
      },
      {
        kind: "p",
        text: "如果同一字重同时需要常规与斜体，需要分别引入——常规样式的入口**不包含**它的斜体变体。",
      },
      {
        kind: "code",
        lang: "jsx",
        code: [
          'import "@fontsource/open-sans/900.css"; // 包含 900 字重。',
          'import "@fontsource/open-sans/900-italic.css"; // 包含 900 字重的斜体样式。',
        ].join("\n"),
      },
      {
        kind: "p",
        text: "如果需要很多字重，请优先使用可变包，而不是逐一添加每个静态字体面。",
      },
      {
        kind: "note",
        text: "每个字体包都会在目录列表或包内 README 中说明其支持的字重与样式。",
      },
      { kind: "h3", text: "4. TypeScript 配置" },
      {
        kind: "p",
        text: "如果你使用 TypeScript，可能会因为 TypeScript 的 `noUncheckedSideEffectImports` 标志而遇到 CSS 文件引入报错。添加环境模块声明即可解决。",
      },
      {
        kind: "p",
        text: "创建全局 TypeScript 声明文件（例如 `src/globals.d.ts`），并写入以下内容：",
      },
      {
        kind: "code",
        lang: "ts",
        code: [
          "// ./src/globals.d.ts",
          'declare module "*.css";',
          'declare module "@fontsource/*" {}',
          'declare module "@fontsource-variable/*" {}',
        ].join("\n"),
      },
      {
        kind: "p",
        text: "这会告诉 TypeScript 允许引入 CSS 文件与 Fontsource 包，而无需进行类型检查。",
      },
      {
        kind: "note",
        text: "如果你使用 **Vite** 这类会自动处理 CSS 引入的打包器或框架，通常不需要这样做。",
      },
      { kind: "h3", text: "5. 在 CSS 中使用" },
      {
        kind: "p",
        text: "字体引入之后，就可以在 CSS 样式表、CSS Modules 或 CSS-in-JS 中通过字体家族名引用它。",
      },
      {
        kind: "code",
        lang: "css",
        code: ["body {", '  font-family: "Open Sans", sans-serif;', "}"].join("\n"),
      },
      {
        kind: "p",
        text: "完成！你已经成功在 Web 应用中安装并引入了来自 Fontsource 的字体。",
      },
    ],
  },
  {
    path: "getting-started/variable",
    section: "getting-started",
    navTitle: "可变字体",
    title: "可变字体",
    titleEn: "Variable Fonts",
    description:
      "可变字体允许在单个文件中调整字重、宽度等属性。每个可调属性称为一个**轴（axis）**。当你需要一系列字重时，一款可变字体可能比多个静态字体更小。",
    blocks: [
      { kind: "h2", text: "1. 安装字体包" },
      {
        kind: "p",
        text: "为你的字体家族安装可变包。例如使用 Nunito Sans：",
      },
      {
        kind: "code",
        lang: "sh",
        pm: true,
        code: [
          "npm install @fontsource-variable/nunito-sans",
          "yarn add @fontsource-variable/nunito-sans",
          "pnpm add @fontsource-variable/nunito-sans",
          "bun add @fontsource-variable/nunito-sans",
        ].join("\n"),
      },
      { kind: "h2", text: "2. 引入字体" },
      { kind: "p", text: "安装完成后，可以这样把字体引入项目：" },
      {
        kind: "code",
        lang: "jsx",
        code: [
          "// 每个子集使用一个可变字体面，支持 200–1000 字重。",
          'import "@fontsource-variable/nunito-sans";',
        ].join("\n"),
      },
      {
        kind: "p",
        text: "这会引入默认可变字体面——通常是正常样式，覆盖完整字重范围。CSS 同样使用 `unicode-range`，浏览器可以只下载页面文字所需的字体文件。如果你需要斜体或其他轴组合，请改为引入对应的 CSS 文件：",
      },
      {
        kind: "code",
        lang: "jsx",
        code: [
          "// 支持 200–1000 字重的斜体样式。",
          'import "@fontsource-variable/nunito-sans/wght-italic.css";',
        ].join("\n"),
      },
      { kind: "h2", text: "3. 在 CSS 中使用" },
      {
        kind: "p",
        text: "使用 `font-weight` 设置字重。如果还想调整宽度，把默认引入替换为同时包含宽度（`wdth`）与字重（`wght`）轴的样式表：",
      },
      {
        kind: "code",
        lang: "jsx",
        code: 'import "@fontsource-variable/nunito-sans/wdth.css";',
      },
      {
        kind: "code",
        lang: "css",
        code: [
          "body {",
          '  font-family: "Nunito Sans Variable", sans-serif;',
          "  font-weight: 500;",
          "  font-stretch: 75%;",
          "}",
        ].join("\n"),
      },
      {
        kind: "p",
        text: "Nunito Sans 支持 75% 到 125% 的宽度范围。100% 是字体的正常宽度，因此 75% 会选择紧凑（condensed）设计。具体可用范围取决于字体。",
      },
      { kind: "h2", text: "4. 回退方案" },
      {
        kind: "p",
        text: "使用 `@supports` 为不支持可变字体的浏览器提供回退。下面这个示例会在浏览器不支持字体变化时改用系统字体：",
      },
      {
        kind: "code",
        lang: "css",
        code: [
          "body {",
          "  font-family: sans-serif;",
          "  font-weight: 500;",
          "}",
          "",
          "@supports (font-variation-settings: normal) {",
          "  body {",
          '    font-family: "Nunito Sans Variable", sans-serif;',
          "    font-stretch: 75%;",
          "  }",
          "}",
        ].join("\n"),
      },
      { kind: "h2", text: "理解可变轴" },
      { kind: "h3", text: "标准轴" },
      {
        kind: "p",
        text: "已注册的标准轴包括字重（`wght`）、宽度（`wdth`）、倾斜（`slnt`）、光学尺寸（`opsz`）与斜体（`ital`）。并非每款字体都支持全部五个轴。根据所需的样式与轴，为 Nunito Sans 选择对应的入口：",
      },
      {
        kind: "code",
        lang: "jsx",
        code: [
          'import "@fontsource-variable/nunito-sans/wght.css";',
          'import "@fontsource-variable/nunito-sans/wdth-italic.css";',
          'import "@fontsource-variable/nunito-sans/opsz.css";',
        ].join("\n"),
      },
      {
        kind: "p",
        text: "如果想同时使用所有可用的标准轴，请引入 `standard.css`；需要斜体时再添加斜体样式表：",
      },
      {
        kind: "code",
        lang: "jsx",
        code: [
          'import "@fontsource-variable/nunito-sans/standard.css";',
          'import "@fontsource-variable/nunito-sans/standard-italic.css";',
        ].join("\n"),
      },
      {
        kind: "note",
        text: "每种样式只能选择一种轴组合。为同一种样式引入多个样式表并不会合并它们的轴。",
      },
      { kind: "h3", text: "自定义轴" },
      {
        kind: "p",
        text: "有些字体还带有其设计特有的附加轴。例如 Nunito Sans 拥有小写字母高度轴（`YTLC`）。引入它的样式表，并使用 `font-variation-settings` 设置轴值：",
      },
      {
        kind: "code",
        lang: "jsx",
        code: 'import "@fontsource-variable/nunito-sans/ytlc.css";',
      },
      {
        kind: "code",
        lang: "css",
        code: [
          "body {",
          '  font-family: "Nunito Sans Variable", sans-serif;',
          '  font-variation-settings: "YTLC" 520;',
          "}",
        ].join("\n"),
      },
      {
        kind: "p",
        text: "可以在字体的详情页查看它支持的轴与范围。[Axis Registry](https://fonts.google.com/variablefonts#axis-definitions) 解释了各个轴的具体作用。",
      },
      { kind: "p", text: "如果想包含所有可用轴，请使用 `full` 样式表：" },
      {
        kind: "code",
        lang: "jsx",
        code: [
          'import "@fontsource-variable/nunito-sans/full.css";',
          'import "@fontsource-variable/nunito-sans/full-italic.css";',
        ].join("\n"),
      },
    ],
  },
  {
    path: "getting-started/subsets",
    section: "getting-started",
    navTitle: "独立子集",
    title: "独立子集",
    titleEn: "Individual Subsets",
    description:
      "默认样式表已经通过 `unicode-range` 按需下载子集。只有当你明确希望只包含某一个子集时，才需要单独引入子集样式表。",
    blocks: [
      { kind: "h2", text: "只引入一个子集" },
      {
        kind: "p",
        text: "如果只想包含某一个子集，引入它对应的 CSS 文件即可。例如，只使用 Open Sans 的 `latin` 子集：",
      },
      { kind: "code", lang: "js", code: 'import "@fontsource/open-sans/latin.css";' },
      { kind: "p", text: "如需特定字重或样式，请选择匹配的样式表，例如：" },
      {
        kind: "code",
        lang: "js",
        code: [
          "// 拉丁扩展，细体",
          'import "@fontsource/open-sans/latin-ext-300.css";',
          "",
          "// 希腊语，粗斜体",
          'import "@fontsource/open-sans/greek-700-italic.css";',
        ].join("\n"),
      },
      {
        kind: "note",
        title: "提示",
        text: "大多数情况下请使用默认样式表。Fontsource 通过 `unicode-range` 告诉浏览器每个字体文件覆盖哪些字符，浏览器只会下载页面文字真正需要的文件，而不是逐字符下载。",
      },
      {
        kind: "note",
        text: "独立的子集样式表仅适用于静态字体。",
      },
    ],
  },
  {
    path: "getting-started/display",
    section: "getting-started",
    navTitle: "字体显示",
    title: "字体显示",
    titleEn: "Font Display",
    description:
      "`font-display` 是控制网页字体显示方式的 CSS 属性。Fontsource 默认使用 `swap`：自定义字体加载期间，浏览器先显示回退字体；字体加载完成后，再替换为自定义字体。",
    blocks: [
      {
        kind: "note",
        text: "可以在 [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display) 了解更多关于 `font-display` 属性的说明。",
      },
      {
        kind: "p",
        text: "在字体页面的**开发者设置（Developer setup）**中选择**自定义 CSS（Custom CSS）**，即可生成使用你偏好的 `font-display` 值的 `@font-face` 规则。如果某个包不支持自定义 CSS，标准样式表会使用 `font-display: swap`。",
      },
      { kind: "h2", text: "示例" },
      {
        kind: "p",
        text: "把 Open Sans 的 `font-display` 设置为 `optional`，可以创建如下 `@font-face` 规则：",
      },
      {
        kind: "code",
        lang: "css",
        code: [
          "@font-face {",
          "  font-family: 'Open Sans Variable';",
          "  font-style: normal;",
          "  font-display: optional;",
          "  font-weight: 300 800;",
          "  src: url(@fontsource-variable/open-sans/files/open-sans-latin-wght-normal.woff2) format('woff2-variations');",
          "  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122;",
          "}",
        ].join("\n"),
      },
      {
        kind: "note",
        text: "这种方式仅兼容 **Vite 系**框架，或支持 CSS 打包并重写 `url()` 的类似环境。",
      },
      { kind: "p", text: "然后把这条规则放进全局 CSS 文件，并在组件中应用：" },
      {
        kind: "code",
        lang: "css",
        code: ["body {", "  font-family: 'Open Sans Variable', sans-serif;", "}"].join("\n"),
      },
    ],
  },
  {
    path: "getting-started/preload",
    section: "getting-started",
    navTitle: "预加载字体",
    title: "预加载字体",
    titleEn: "Preloading Fonts",
    description:
      "预加载字体是一种在字体被使用之前就提前加载的技术，可以提升网站性能。但只应预加载关键的字体与子集，否则可能会不必要地拖慢首次加载。",
    blocks: [
      {
        kind: "note",
        text: "可以在 [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/preload) 了解 `preload` 链接类型。",
      },
      { kind: "h2", text: "使用 Vite 的 `?url` 引入" },
      {
        kind: "p",
        text: "在 HTML 文档的 `<head>` 中使用 `preload` 链接类型即可预加载字体。不过受打包器限制，你必须手动引入字体文件的 URL——而 Vite 等打包器会把 URL 重写为带哈希的文件名，这通常并不容易。",
      },
      {
        kind: "p",
        text: "这时可以使用 Vite 的[静态资源指令](https://vite.dev/guide/assets.html#explicit-url-imports) `?url` 来引入字体文件的 URL。下面的代码演示了如何预加载 Open Sans：",
      },
      {
        kind: "code",
        lang: "jsx",
        code: [
          "import '@fontsource-variable/open-sans';",
          "import openSansWoff2 from '@fontsource-variable/open-sans/files/open-sans-latin-wght-normal.woff2?url';",
          "",
          "const App = () => {",
          "  return (",
          '    <html lang="en">',
          "      <head>",
          '        <link rel="preload" as="font" type="font/woff2" href={openSansWoff2} crossorigin="anonymous" />',
          "      </head>",
          "    </html>",
          "  );",
          "};",
        ].join("\n"),
      },
      {
        kind: "note",
        text: "避免预加载项目中的所有字体文件，这可能会增加首次加载时间。只预加载首屏必需的关键字体与子集，例如仅 `latin` 子集。此外，使用不当的预加载可能对 Core Web Vitals 产生负面影响，详见 [Web Vitals](https://web.dev/articles/preload-critical-assets#effects_of_preloading_on_core_web_vitals)。",
      },
    ],
  },
  {
    path: "getting-started/cdn",
    section: "getting-started",
    navTitle: "CDN",
    title: "CDN",
    titleEn: "CDN",
    description:
      "Fontsource 与 [jsDelivr](https://www.jsdelivr.com/) 合作，为其样式表与字体文件提供定制代理，以满足需要稳定资源链接的细分场景。所有文件都遵循 [Semver](https://semver.org/) 进行版本化。",
    blocks: [
      {
        kind: "note",
        text: "如果条件允许，我们仍推荐自托管字体；不过我们也理解某些场景确实适合使用 CDN。",
      },
      { kind: "h2", text: "使用方法" },
      {
        kind: "p",
        text: "在字体页面的**开发者设置（Developer setup）**中选择 **CDN**，即可生成项目所需的 URL 与 CSS。例如 [Roboto Flex](https://fontsource.org/fonts/roboto-flex) 的 CDN 链接。",
      },
      { kind: "h2", text: "URL 格式" },
      {
        kind: "p",
        text: "Fontsource CDN 同时提供生成的 CSS 样式表与直接的字体文件。",
      },
      { kind: "h3", text: "选择版本" },
      {
        kind: "p",
        text: "在生产环境中，请把下方示例里的 `@latest` 替换为[已发布的精确版本](/docs/api/introduction)。精确版本不可变，可以享受长期缓存，让部署可复现，无需在查询字符串里添加缓存破坏参数。需要升级字体时再更新 URL 中的版本即可。",
      },
      {
        kind: "p",
        text: "`@latest` 这类浮动版本会自动解析到匹配的发布版本，但缓存时间更短、更新可能不及时，仅在你确实希望自动升级时使用。浮动样式表中仍然包含精确版本的字体文件 URL，因此同一样式表内的所有文件都来自同一次发布。",
      },
      { kind: "h3", text: "CSS 样式表" },
      {
        kind: "p",
        text: "生成的样式表包含对应的 `@font-face` 声明与字体文件 URL。需要压缩版本时，把 `.css` 换成 `.min.css` 即可。",
      },
      {
        kind: "ul",
        items: [
          "静态字体：`https://cdn.jsdelivr.net/fontsource/css/{id}@{version}/{file}.css`",
          "可变字体：`https://cdn.jsdelivr.net/fontsource/css/{id}:vf@{version}/{file}.css`",
        ],
      },
      { kind: "p", text: "例如，加载 Open Sans 的默认样式表：" },
      {
        kind: "code",
        lang: "html",
        code: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/fontsource/css/open-sans@latest/index.css" />',
      },
      { kind: "p", text: "只加载压缩后的 Latin 子集：" },
      {
        kind: "code",
        lang: "html",
        code: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/fontsource/css/open-sans@latest/latin.min.css" />',
      },
      { kind: "p", text: "可变字体样式表使用相同的 `.min.css` 后缀：" },
      {
        kind: "code",
        lang: "html",
        code: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/fontsource/css/roboto-flex:vf@latest/index.min.css" />',
      },
      { kind: "h3", text: "静态字体 URL" },
      { kind: "p", text: "静态字体 URL 遵循以下格式：" },
      {
        kind: "ul",
        items: [
          "`https://cdn.jsdelivr.net/fontsource/fonts/{id}@{version}/{subset}-{weight}-{style}.{extension}`",
        ],
      },
      { kind: "h3", text: "可变字体 URL" },
      { kind: "p", text: "可变字体 URL 的格式为：" },
      {
        kind: "ul",
        items: [
          "`https://cdn.jsdelivr.net/fontsource/fonts/{id}:vf@{version}/{subset}-{axes}-{style}.woff2`",
        ],
      },
      { kind: "h2", text: "示例 URL" },
      {
        kind: "p",
        text: "在请求某个文件之前，可以使用包清单确认该子集、字重与样式确实存在。",
      },
      {
        kind: "ul",
        items: [
          "Roboto Flex，Latin，可变字重：`https://cdn.jsdelivr.net/fontsource/fonts/roboto-flex:vf@latest/latin-wght-normal.woff2`",
          "Inter，Vietnamese，500 字重：`https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/vietnamese-500-normal.woff2`",
        ],
      },
    ],
  },
  {
    path: "getting-started/faq",
    section: "getting-started",
    navTitle: "常见问题",
    title: "常见问题",
    titleEn: "FAQ",
    description: "本页整理了使用 Fontsource 时最常见的问题与解决方法。",
    blocks: [
      { kind: "h2", text: "TypeScript 报错" },
      {
        kind: "h3",
        text: "找不到模块 `@fontsource/[font-name]` 或其对应的类型声明",
      },
      { kind: "p", text: "如果你遇到如下 TypeScript 报错：" },
      {
        kind: "code",
        lang: "sh",
        code: [
          "Cannot find module '@fontsource/inter' or its corresponding type declarations.",
          "Cannot find module '@fontsource-variable/open-sans' or its corresponding type declarations.",
        ].join("\n"),
      },
      {
        kind: "p",
        text: "这是因为 TypeScript 的 `noUncheckedSideEffectImports` 标志不接受 CSS 文件具有副作用。在项目中添加环境模块声明即可解决。",
      },
      {
        kind: "p",
        text: "创建全局 TypeScript 声明文件（例如 `src/globals.d.ts`）并写入：",
      },
      {
        kind: "code",
        lang: "ts",
        code: [
          "// ./src/globals.d.ts",
          'declare module "*.css";',
          'declare module "@fontsource/*" {}',
          'declare module "@fontsource-variable/*" {}',
        ].join("\n"),
      },
      {
        kind: "p",
        text: "这会告诉 TypeScript 允许引入 CSS 文件与 Fontsource 包，而无需进行类型检查。",
      },
      { kind: "h2", text: "性能问题" },
      { kind: "h3", text: "打包体积过大" },
      { kind: "p", text: "如果打包体积超出预期：" },
      {
        kind: "ul",
        items: [
          "**使用可变字体**：可变字体通常比引入多个静态字重小得多。",
          "**只引入需要的字重**：只引入实际使用的字重与样式。",
        ],
      },
      {
        kind: "code",
        lang: "jsx",
        code: [
          "// 不要引入多个静态字重",
          'import "@fontsource/open-sans/300.css";',
          'import "@fontsource/open-sans/400.css";',
          'import "@fontsource/open-sans/500.css";',
          'import "@fontsource/open-sans/700.css";',
          "",
          "// 改用可变字体",
          'import "@fontsource-variable/open-sans";',
        ].join("\n"),
      },
      {
        kind: "code",
        lang: "jsx",
        code: [
          'import "@fontsource/open-sans/400.css"; // 只引入 400 字重',
          'import "@fontsource/open-sans/700.css"; // 只引入 700 字重',
        ].join("\n"),
      },
      { kind: "h2", text: "可变字体" },
      { kind: "h3", text: "可变字体没有生效" },
      { kind: "p", text: "如果可变字体没有按预期工作：" },
      {
        kind: "ul",
        items: [
          "**检查浏览器支持**：确保目标浏览器支持可变字体。",
          "**核对字体家族名**：可变字体的家族名通常带有 “Variable”：",
        ],
      },
      {
        kind: "code",
        lang: "css",
        code: ["body {", '  font-family: "Open Sans Variable", sans-serif;', "}"].join("\n"),
      },
      {
        kind: "p",
        text: "**使用 CSS 自定义属性**：对于可变字体，可以使用 CSS 自定义属性或 `font-variation-settings`：",
      },
      {
        kind: "code",
        lang: "css",
        code: [
          ".heading {",
          '  font-family: "Open Sans Variable", sans-serif;',
          "  font-weight: 600;",
          "  /* 也可以直接使用 variation settings */",
          '  font-variation-settings: "wght" 600;',
          "}",
        ].join("\n"),
      },
    ],
  },
  {
    path: "getting-started/ai-and-llms",
    section: "getting-started",
    navTitle: "AI 与 LLM",
    title: "AI 与 LLM",
    titleEn: "AI and LLMs",
    description:
      "Fontsource 发布 AI 可读的文档，让编码助手无需爬取 HTML 页面就能引用最新的文档内容。当你使用 Cursor、Windsurf、GitHub Copilot、ChatGPT、Claude 或本地智能体工作流时，这些入口会非常有用。",
    blocks: [
      { kind: "h2", text: "可用文件" },
      { kind: "h3", text: "`/llms.txt`" },
      {
        kind: "p",
        text: "把 [`/llms.txt`](https://fontsource.org/llms.txt) 作为 AI 工具的主要入口。它是 Fontsource 文档的紧凑索引，并链接到相关的文档页面。",
      },
      { kind: "h3", text: "`/llms-full.txt`" },
      {
        kind: "p",
        text: "当工具需要在一份 Markdown 文件中获取完整文档内容时，使用 [`/llms-full.txt`](https://fontsource.org/llms-full.txt)。这个文件更大，因此对于上下文有限的智能体来说，`/llms.txt` 通常是更好的第一选择。",
      },
      { kind: "h3", text: "页面 Markdown" },
      {
        kind: "p",
        text: "每个文档页面都可以通过在 URL 后添加 `.md` 获取 Markdown 版本。例如本页对应 [`/docs/getting-started/ai-and-llms.md`](https://fontsource.org/docs/getting-started/ai-and-llms.md)。当 AI 工具只需要某一个聚焦的主题（例如安装、可变字体或某个框架指南）时，使用页面级 Markdown 即可。",
      },
      { kind: "h2", text: "包含哪些内容" },
      {
        kind: "p",
        text: "AI 可读文档包含人工维护的文档页面、指南与 API 参考页面。自动生成的字体目录页面被有意排除，让导出内容专注于**如何使用 Fontsource**，而不是罗列所有可用的字体包。",
      },
      { kind: "h2", text: "使用示例" },
      { kind: "h3", text: "Cursor" },
      {
        kind: "p",
        text: "在 Cursor 的 docs 功能中添加 `https://fontsource.org/llms.txt`，然后针对已索引的 Fontsource 文档提问。示例提示词：",
      },
      {
        kind: "code",
        lang: "txt",
        code: [
          "Using Fontsource, show me the recommended way to install and import IBM Plex Sans in a Vite app.",
          "Use https://fontsource.org/llms.txt as the documentation source.",
        ].join("\n"),
      },
      { kind: "h3", text: "ChatGPT、Claude 与智能体工作流" },
      {
        kind: "p",
        text: "让助手先阅读 `/llms.txt`，再按需获取具体的 Markdown 页面。示例提示词：",
      },
      {
        kind: "code",
        lang: "txt",
        code: [
          "Read https://fontsource.org/llms.txt, then use the most relevant Fontsource Markdown docs page to explain how variable fonts should be imported.",
        ].join("\n"),
      },
      { kind: "h3", text: "上下文受限的工具" },
      {
        kind: "p",
        text: "对于上下文窗口较小的工具，优先使用聚焦到单个页面的 Markdown URL，而不是 `/llms-full.txt`。例如：",
      },
      {
        kind: "code",
        lang: "txt",
        code: [
          "Use https://fontsource.org/docs/getting-started/install.md to answer this question about installing Fontsource packages.",
        ].join("\n"),
      },
      { kind: "h2", text: "更新频率" },
      {
        kind: "p",
        text: "这些文件在网站构建期间由文档源生成，因此始终与网站上发布的文档保持一致。",
      },
    ],
  },
];
