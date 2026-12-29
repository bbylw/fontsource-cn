import { ArrowUp, Heart } from "lucide-react";
import { Link } from "react-router";
import { Logo } from "./Logo";

const COLUMNS: {
  title: string;
  links: { label: string; to?: string; href?: string }[];
}[] = [
  {
    title: "字体",
    links: [
      { label: "全部字体", to: "/fonts" },
      { label: "可变字体", to: "/fonts?filter=variable" },
      { label: "中文字体", to: "/fonts?subset=zh-all" },
      { label: "等宽字体", to: "/fonts?category=monospace" },
    ],
  },
  {
    title: "文档",
    links: [
      { label: "文档首页", to: "/docs" },
      { label: "简介", to: "/docs/getting-started/introduction" },
      { label: "安装字体", to: "/docs/getting-started/install" },
      { label: "可变字体", to: "/docs/getting-started/variable" },
      { label: "查找字体文件", to: "/docs/api/font-id" },
      { label: "Registry API", to: "/docs/api/registry" },
    ],
  },
  {
    title: "框架指南",
    links: [
      { label: "Vite", to: "/docs/guides/vite" },
      { label: "Next.js", to: "/docs/guides/nextjs" },
      { label: "React Router", to: "/docs/guides/react-router" },
      { label: "Vue", to: "/docs/guides/vue" },
      { label: "SvelteKit", to: "/docs/guides/svelte" },
      { label: "Webpack", to: "/docs/guides/webpack" },
    ],
  },
  {
    title: "资源",
    links: [
      { label: "GitHub", href: "https://github.com/fontsource/fontsource" },
      { label: "npm", href: "https://www.npmjs.com/org/fontsource" },
      { label: "API 简介", to: "/docs/api/introduction" },
      { label: "OpenAPI 文档", href: "https://api.fontsource.org/openapi.json" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="surface-dark grain relative overflow-hidden bg-[#171310] text-white">
      <div
        aria-hidden="true"
        className="dot-grid-dark pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(244,201,93,0.22),transparent)] blur-2xl"
      />

      <div className="wrap relative z-10 pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))]">
          <div className="max-w-xs">
            <Link to="/" aria-label="Fontsource 首页" className="inline-flex text-white">
              <Logo className="h-[30px] w-auto" />
            </Link>
            <p className="mt-5 text-[14px] leading-relaxed text-white/60">
              把开源字体打包为 npm 依赖。同源加载、按需分片、版本可控——让字体成为你自己的基础设施。
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#f8d98a]">
              <span className="pulse-dot" aria-hidden="true" />
              3,300+ FAMILIES · 950+ VARIABLE
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#c9dd4b]">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link
                        to={link.to}
                        className="text-[13.5px] text-white/65 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[13.5px] text-white/65 transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 mt-14 select-none overflow-hidden" aria-hidden="true">
        <div className="wrap">
          <p className="bg-[linear-gradient(180deg,rgba(255,255,255,0.26)_0%,rgba(255,255,255,0.02)_92%)] bg-clip-text text-[clamp(64px,15.6vw,228px)] font-bold leading-[0.8] tracking-[-0.055em] text-transparent">
            Fontsource
            <span className="ml-[0.06em] inline-block align-top text-[0.22em] leading-none text-[#ff7a4d] [background:none] [-webkit-text-fill-color:#ff7a4d]">
              ✳
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="wrap flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <a
            href="https://fontsource.org/newsletter"
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col gap-0.5 transition-opacity active:opacity-75"
          >
            <span className="text-[14px] font-bold text-white transition-colors group-hover:text-[#c9dd4b]">
              Fontsource 简报{" "}
              <span className="ml-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#c9dd4b]">
                Newsletter
              </span>
            </span>
            <span className="text-[13px] text-white/55">
              每隔一周的周四，为你精选开源字体、排印工具与最新动态。
            </span>
          </a>

          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            <a
              href="https://fontsource.org/support"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 font-semibold text-white transition-colors hover:border-[#ff7a4d] hover:text-[#ff7a4d] active:opacity-80"
            >
              <Heart size={14} aria-hidden="true" />
              支持 Fontsource
            </a>
            <a
              href="https://fontsource.org/privacy"
              target="_blank"
              rel="noreferrer"
              className="px-2 font-medium text-white/60 transition-colors hover:text-white active:opacity-75"
            >
              隐私政策
            </a>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="wrap flex flex-col items-start gap-3 py-5 text-[12px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Fontsource · 基于开源项目 fontsource/fontsource 构建</p>
          <div className="flex items-center gap-5">
            <p>所有字体均遵循各自的开源许可（OFL-1.1、Apache-2.0 等）</p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-white/70 transition-colors hover:border-[#c9dd4b] hover:text-[#c9dd4b]"
            >
              回到顶部
              <ArrowUp size={12} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
