import { ArrowRight, ArrowUpRight, BookOpen, CornerDownLeft, FileText, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { DocsSearch } from "../components/DocsSearch";
import { DOC_PAGES, DOC_SECTIONS, getSectionDocs, type DocSectionId } from "../data/docs";

const SECTION_STYLES: Record<
  DocSectionId,
  {
    tile: string;
    accentText: string;
    badge: string;
    divider: string;
    linkHover: string;
  }
> = {
  "getting-started": {
    tile: "tile-vermilion text-white",
    accentText: "text-[#c9dd4b]",
    badge: "bg-white/15 text-white",
    divider: "border-white/15",
    linkHover: "hover:text-[#c9dd4b]",
  },
  guides: {
    tile: "tile-ink text-white",
    accentText: "text-[#c9dd4b]",
    badge: "bg-white/10 text-white",
    divider: "border-white/10",
    linkHover: "hover:text-[#c9dd4b]",
  },
  api: {
    tile: "tile-butter",
    accentText: "text-accent-text",
    badge: "bg-[#171310] text-[#c9dd4b]",
    divider: "border-current/15",
    linkHover: "hover:text-accent-text",
  },
  migration: {
    tile: "tile-coral",
    accentText: "text-[#1b0f08]",
    badge: "bg-[#1b0f08] text-[#ff7a4d]",
    divider: "border-current/20",
    linkHover: "hover:underline",
  },
};

const SECTION_DESCS: Record<DocSectionId, string> = {
  "getting-started": "从第一次安装到子集、预加载与 CDN，打好自托管的基础。",
  guides: "Vite、Next.js、React Router、Vue、SvelteKit 与 Webpack 的接入示例。",
  api: "只读的 Fontsource API，用 JSON 获取字体元数据与统计数据。",
  migration: "从 v5 升级到 v6，了解包结构、导入路径与行为的变化。",
};

const HOT_PATHS = [
  "getting-started/install",
  "getting-started/variable",
  "getting-started/subsets",
  "getting-started/preload",
  "guides/nextjs",
  "api/introduction",
];

const HOT_DOCS = HOT_PATHS.map((path) => DOC_PAGES.find((doc) => doc.path === path)).filter(
  (doc): doc is (typeof DOC_PAGES)[number] => Boolean(doc),
);

export function DocsHomePage() {
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="bg-bg">
      {/* Hero */}
      <section className="grain relative overflow-hidden bg-[#171310] text-white">
        <div
          aria-hidden="true"
          className="bg-grid-dark pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_85%_90%_at_40%_10%,#000_15%,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-40 h-[560px] w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(244,201,93,0.30),transparent)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-[-20%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(255,122,77,0.24),transparent)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="hollow-light pointer-events-none absolute -bottom-10 right-0 hidden select-none font-serif text-[250px] font-black italic leading-none lg:block"
        >
          Docs
        </div>

        <div className="wrap relative z-10 pb-20 pt-12 lg:pb-24 lg:pt-16">
          <div className="max-w-[720px]">
            <p className="eyebrow text-[#c9dd4b]">Documentation · 文档中心</p>
            <h1 className="mt-5 text-[42px] font-black leading-[1.04] tracking-[-0.03em] sm:text-[56px] lg:text-[64px]">
              Fontsource{" "}
              <span
                className="font-serif font-semibold italic text-[#c9dd4b]"
                style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1' }}
              >
                文档
              </span>
            </h1>
            <p className="mt-5 max-w-[560px] text-[16px] leading-[1.85] text-[#d6c8b4]">
              从第一次安装到生产部署：可变轴、独立子集、预加载、CDN 与框架接入。基于 Fontsource
              官方文档整理的中文指南。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-12 w-full max-w-[420px] items-center gap-3 rounded-full border-[1.5px] border-white/15 bg-white/[0.06] px-5 text-left text-[14px] text-white/55 transition-colors hover:border-white/40 hover:text-white"
              >
                <Search size={17} className="shrink-0 text-[#c9dd4b]" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">搜索文档：安装、可变字体、预加载…</span>
                <span className="kbd kbd-on-dark hidden sm:inline-flex">Ctrl K</span>
              </button>
              <Link to="/docs/getting-started/introduction" className="btn btn-light">
                从简介开始
                <span className="btn-orb">
                  <ArrowRight size={15} />
                </span>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-2.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/45">
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c9dd4b]" />
                {DOC_PAGES.length} 篇中文文档
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff7a4d]" />
                {DOC_SECTIONS.length} 个章节
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f4c95d]" />
                支持复制 Markdown
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section cards */}
      <section className="wrap relative z-10 -mt-10 pb-4 lg:-mt-12">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {DOC_SECTIONS.map((section, index) => {
            const docs = getSectionDocs(section.id);
            const style = SECTION_STYLES[section.id];
            const first = docs[0];
            const visible = docs.slice(0, 4);
            return (
              <article
                key={section.id}
                className={`tile-hover relative flex flex-col overflow-hidden rounded-[28px] p-7 shadow-[0_30px_60px_-32px_rgba(23,19,16,0.55)] sm:p-8 ${style.tile}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`font-mono text-[11px] font-bold uppercase tracking-[0.18em] ${style.accentText}`}
                  >
                    {String(index + 1).padStart(2, "0")} / {section.labelEn}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] ${style.badge}`}
                  >
                    {docs.length} 篇
                  </span>
                </div>

                <h2 className="mt-5 flex flex-wrap items-baseline gap-x-3">
                  <span className="font-serif text-[36px] font-black leading-none tracking-tight">
                    {section.labelZh}
                  </span>
                  <span className="font-serif text-[17px] font-medium italic opacity-60">
                    {section.labelEn}
                  </span>
                </h2>

                <p className="mt-3 max-w-[420px] text-[14px] leading-relaxed opacity-75">
                  {SECTION_DESCS[section.id]}
                </p>

                <ul className={`mt-5 flex-1 divide-y ${style.divider}`}>
                  {visible.map((doc) => (
                    <li key={doc.path}>
                      <Link
                        to={`/docs/${doc.path}`}
                        className={`group flex items-center justify-between gap-3 py-2.5 text-[14px] font-medium transition-colors ${style.linkHover}`}
                      >
                        <span className="flex min-w-0 items-baseline gap-2">
                          <span className="truncate">{doc.navTitle}</span>
                          <span className="hidden truncate text-[11.5px] font-normal opacity-50 sm:inline">
                            {doc.titleEn}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={15}
                          className="shrink-0 opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>

                {docs.length > visible.length ? (
                  <p className="mt-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] opacity-55">
                    + 还有 {docs.length - visible.length} 篇
                  </p>
                ) : null}

                {first ? (
                  <Link
                    to={`/docs/${first.path}`}
                    className={`mt-6 inline-flex w-fit items-center gap-2 rounded-full border-[1.5px] border-current px-4 py-2 text-[13px] font-bold transition-colors ${style.linkHover}`}
                  >
                    从「{first.navTitle}」开始
                    <ArrowRight size={14} />
                  </Link>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      {/* Hot pages */}
      <section className="wrap py-16 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Popular · 热门页面</p>
            <h2 className="mt-4 font-serif text-[32px] font-black leading-tight tracking-tight text-ink sm:text-[40px]">
              大家最常读的
              <span className="font-semibold italic text-accent-text">几篇</span>。
            </h2>
          </div>
          <Link
            to="/docs/getting-started/ai-and-llms"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-accent-text hover:underline"
          >
            <FileText size={14} />
            给 AI 助手准备文档 Markdown
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HOT_DOCS.map((doc) => (
            <Link
              key={doc.path}
              to={`/docs/${doc.path}`}
              className="group relative flex flex-col overflow-hidden rounded-[22px] border-[1.5px] border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--ink)] hover:shadow-[0_24px_48px_-26px_rgba(23,19,16,0.45)]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-accent-text">
                  {doc.titleEn}
                </span>
                <span className="orb h-8 w-8 border border-line bg-surface text-muted group-hover:border-transparent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight size={15} />
                </span>
              </div>
              <h3 className="mt-3 text-[19px] font-bold text-ink transition-colors group-hover:text-accent-text">
                {doc.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-muted">
                {doc.description.replace(/\*\*|`/g, "")}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-[24px] border-[1.5px] border-dashed border-line-strong px-6 py-5">
          <p className="flex items-center gap-2.5 text-[14px] text-muted">
            <BookOpen size={16} className="shrink-0 text-accent-text" />
            找不到想要的内容？试试全文搜索，或直接浏览字体库。
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="btn btn-ink h-10 px-4 text-[13px]"
            >
              <Search size={14} />
              搜索文档
              <CornerDownLeft size={13} className="opacity-70" />
            </button>
            <Link to="/fonts" className="btn btn-secondary h-10 px-4 text-[13px]">
              浏览字体库
              <span className="btn-orb h-6 w-6">
                <ArrowRight size={13} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {searchOpen ? <DocsSearch onClose={closeSearch} /> : null}
    </div>
  );
}
