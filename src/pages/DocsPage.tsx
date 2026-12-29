import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  List,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { ApiPlayground } from "../components/ApiPlayground";
import { CodeBlock } from "../components/CodeBlock";
import { DocsSearch } from "../components/DocsSearch";
import {
  DOC_SECTIONS,
  docToMarkdown,
  getDocByPath,
  getDocHeadings,
  getNeighbors,
  getSection,
  getSectionDocs,
  indexBlocks,
  type DocBlock,
  type DocPage,
} from "../data/docs";
import { useCopy } from "../lib/clipboard";
import { InlineText } from "../lib/inline";

function SidebarNav({ doc, onNavigate }: { doc: DocPage; onNavigate?: () => void }) {
  const sectionDocs = getSectionDocs(doc.section);
  return (
    <nav aria-label="文档导航">
      <p className="mb-2 px-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-faint">
        章节 Sections
      </p>
      <ul className="space-y-1">
        {DOC_SECTIONS.map((section, index) => {
          const active = section.id === doc.section;
          return (
            <li key={section.id}>
              <Link
                to={`/docs/${section.entry}`}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between gap-2 rounded-full px-3.5 py-2 text-[13.5px] transition-colors ${
                  active
                    ? "bg-accent font-bold text-white"
                    : "font-semibold text-ink-soft hover:bg-hover-surface hover:text-ink"
                }`}
              >
                <span className="flex min-w-0 items-baseline gap-2">
                  <span
                    className={`font-mono text-[10px] font-bold ${
                      active ? "text-[#c9dd4b]" : "text-faint"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate">{section.labelZh}</span>
                  <span className="truncate text-[11.5px] font-medium opacity-60">
                    {section.labelEn}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
        <li>
          <a
            href="https://github.com/fontsource/fontsource/releases"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-2 rounded-full px-3.5 py-2 text-[13.5px] font-semibold text-ink-soft transition-colors hover:bg-hover-surface hover:text-ink"
          >
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="font-mono text-[10px] font-bold text-faint">↗</span>
              <span className="truncate">更新日志</span>
              <span className="truncate text-[11.5px] font-medium opacity-60">Changelog</span>
            </span>
            <ExternalLink size={13} className="shrink-0 text-faint" />
          </a>
        </li>
      </ul>

      <p className="mb-2 mt-7 px-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-faint">
        目录 Contents
      </p>
      <ul className="space-y-0.5">
        {sectionDocs.map((item) => {
          const active = item.path === doc.path;
          return (
            <li key={item.path}>
              <Link
                to={`/docs/${item.path}`}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`block rounded-full py-2 pl-4 pr-3 text-[13.5px] transition-colors ${
                  active
                    ? "bg-accent-soft font-bold text-accent-text"
                    : "text-ink-soft hover:bg-hover-surface hover:text-ink"
                }`}
              >
                {item.navTitle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function BlockView({ block, headingId }: { block: DocBlock; headingId?: string }) {
  switch (block.kind) {
    case "h2":
      return (
        <h2
          id={headingId}
          className="mt-12 scroll-mt-32 border-t border-line pt-9 font-serif text-[28px] font-black leading-snug tracking-tight text-ink sm:text-[32px]"
        >
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3
          id={headingId}
          className="mt-8 scroll-mt-32 text-[19px] font-bold leading-snug text-ink"
        >
          <InlineText text={block.text} />
        </h3>
      );
    case "h4":
      return (
        <h4 id={headingId} className="mt-6 scroll-mt-32 text-[15.5px] font-bold text-ink">
          <InlineText text={block.text} />
        </h4>
      );
    case "p":
      return (
        <p className="mt-4 text-[15.5px] leading-[1.9] text-ink-soft">
          <InlineText text={block.text} />
        </p>
      );
    case "note":
      return (
        <aside className="my-7 rounded-r-[18px] rounded-l-md border-l-4 border-accent-2 bg-accent-soft px-5 py-4 text-[14.5px] leading-[1.85] text-ink-soft">
          <strong className="font-bold text-accent-text">{block.title ?? "注意"}：</strong>
          <InlineText text={block.text} />
        </aside>
      );
    case "ul":
      return (
        <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[15px] leading-[1.85] text-ink-soft marker:text-accent-2">
          {block.items.map((item, index) => (
            <li key={index}>
              <InlineText text={item} />
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <div className="my-5">
          <CodeBlock code={block.code} lang={block.lang} pm={block.pm} filename={block.filename} />
        </div>
      );
    case "table":
      return (
        <div className="my-6 overflow-x-auto rounded-[18px] border border-line">
          <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
            <thead className="bg-surface-2">
              <tr>
                {block.headers.map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="bg-surface">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-3 text-ink-soft">
                      <InlineText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "cards":
      return (
        <div className="my-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {block.items.map((item, index) => (
            <Link
              key={item.to}
              to={item.to}
              className="group relative flex flex-col overflow-hidden rounded-[22px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-pop)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif text-[24px] font-semibold italic leading-none text-accent-text">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="orb h-8 w-8 border border-line bg-surface text-muted group-hover:border-transparent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight size={15} />
                </span>
              </div>
              <h3 className="mt-4 text-[16.5px] font-bold text-ink transition-colors group-hover:text-accent-text">
                {item.title}
                <span className="ml-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-faint">
                  {item.en}
                </span>
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{item.desc}</p>
            </Link>
          ))}
        </div>
      );
    case "playground":
      return <ApiPlayground />;
  }
}

function MarkdownModal({ doc, onClose }: { doc: DocPage; onClose: () => void }) {
  const markdown = useMemo(() => docToMarkdown(doc), [doc]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#171310]/70 px-4 py-10 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="查看 Markdown 源码"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[760px] rounded-[24px] border border-line bg-surface p-5 shadow-[0_44px_100px_-30px_rgba(23,19,16,0.75)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="font-serif text-[19px] font-bold text-ink">
              {doc.title} · <span className="italic">Markdown 源码</span>
            </p>
            <p className="mt-1 text-[12.5px] text-muted">
              与文档页面保持同步，可直接粘贴给 AI 助手或收入笔记。
            </p>
          </div>
          <button type="button" onClick={onClose} className="icon-btn h-8 w-8" aria-label="关闭">
            <X size={16} />
          </button>
        </div>
        <CodeBlock code={markdown} lang="txt" filename={`${doc.path}.md`} wrap />
      </div>
    </div>
  );
}

export function DocsPage() {
  const params = useParams();
  const location = useLocation();
  const splat = params["*"] ?? "";
  const doc = getDocByPath(splat);

  const [searchOpen, setSearchOpen] = useState(false);
  const [mdOpenPath, setMdOpenPath] = useState<string | null>(null);
  const [mobileNavPath, setMobileNavPath] = useState<string | null>(null);
  const [activeHeading, setActiveHeading] = useState<string | null>(null);
  const { copied, copy } = useCopy();

  const headings = useMemo(() => (doc ? getDocHeadings(doc) : []), [doc]);
  const neighbors = useMemo(() => (doc ? getNeighbors(doc) : {}), [doc]);
  const section = doc ? getSection(doc.section) : null;
  const mdOpen = Boolean(doc && mdOpenPath === doc.path);
  const mobileNavOpen = Boolean(doc && mobileNavPath === doc.path);
  const currentHeading = activeHeading ?? headings[0]?.id ?? "";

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

  useEffect(() => {
    if (!doc) return;
    const hash = location.hash.slice(1);
    if (hash) {
      const timer = window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0 });
    return undefined;
  }, [doc, location.hash]);

  useEffect(() => {
    if (!doc || headings.length === 0) return;
    let frame = 0;
    const compute = () => {
      let current = headings[0].id;
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top <= 160) current = heading.id;
      }
      setActiveHeading(current);
    };
    frame = window.requestAnimationFrame(compute);
    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(compute);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [doc, headings]);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeMd = useCallback(() => setMdOpenPath(null), []);

  if (!doc) {
    return (
      <div className="bg-bg">
        <div className="wrap py-24">
          <div className="mx-auto max-w-xl rounded-[28px] border-[1.5px] border-dashed border-line-strong bg-surface px-6 py-16 text-center">
            <p className="font-serif text-[52px] font-semibold italic leading-none text-accent-text">
              404
            </p>
            <p className="mt-4 text-[19px] font-bold text-ink">没有找到这篇文档</p>
            <p className="mt-2 text-[14px] text-muted">
              链接可能已失效，或者页面已经移动到新的章节。
            </p>
            <Link to="/docs" className="btn btn-primary mt-7">
              <BookOpen size={15} />
              回到文档首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-bg">
      {/* Docs sub-header */}
      <div
        data-docs-header
        className="sticky top-[68px] z-40 border-b border-white/10 bg-[#171310] text-white"
      >
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 shrink items-center gap-2.5 whitespace-nowrap text-[14px] font-bold">
            <Link
              to="/docs"
              className="flex shrink-0 items-center gap-2 text-white transition-colors hover:text-[#c9dd4b]"
            >
              <BookOpen size={17} className="text-[#c9dd4b]" />
              文档
            </Link>
            <span className="hidden font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/35 sm:inline">
              {section?.labelEn}
            </span>
            <ChevronRight size={13} className="hidden shrink-0 text-white/25 sm:block" />
            <span className="hidden truncate font-medium text-white/60 md:inline">{doc.title}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setMobileNavPath((current) => (current === doc.path ? null : doc.path))
              }
              aria-expanded={mobileNavOpen}
              className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-white/[0.06] px-3.5 text-[13px] font-semibold text-white transition-colors hover:border-white/50 lg:hidden"
            >
              <List size={15} />
              目录
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="搜索文档"
              className="flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] text-left text-[13px] text-white/55 transition-colors hover:border-white/45 hover:text-white sm:w-[250px] sm:justify-start sm:px-3.5 lg:w-[260px]"
            >
              <Search size={15} className="shrink-0 text-[#c9dd4b]" />
              <span className="hidden min-w-0 flex-1 truncate sm:inline">搜索文档</span>
              <span className="kbd kbd-on-dark hidden sm:inline-flex">Ctrl K</span>
            </button>
          </div>
        </div>

        {mobileNavOpen ? (
          <div className="docs-scrollbar absolute inset-x-0 top-full max-h-[70vh] overflow-y-auto border-b border-line bg-surface px-4 py-5 text-ink shadow-[0_24px_48px_-24px_rgba(23,19,16,0.55)] lg:hidden">
            <SidebarNav doc={doc} onNavigate={() => setMobileNavPath(null)} />
          </div>
        ) : null}
      </div>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[268px_minmax(0,1fr)] xl:grid-cols-[268px_minmax(0,1fr)_256px]">
        {/* Left sidebar */}
        <aside className="hidden border-r border-line lg:block">
          <div className="docs-scrollbar sticky top-[124px] max-h-[calc(100vh-124px)] overflow-y-auto px-5 py-8">
            <SidebarNav doc={doc} />
          </div>
        </aside>

        {/* Article */}
        <article className="min-w-0 border-line bg-surface px-5 py-10 sm:px-10 lg:border-x lg:px-12 lg:py-12 xl:px-14">
          <div className="mx-auto max-w-[820px]">
            <nav
              className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-faint"
              aria-label="面包屑"
            >
              <Link to="/docs" className="transition-colors hover:text-accent-text">
                Docs
              </Link>
              <ChevronRight size={12} />
              <span>
                {section?.labelZh} {section?.labelEn}
              </span>
              <ChevronRight size={12} />
              <span className="text-ink-soft">{doc.titleEn}</span>
            </nav>

            <h1 className="mt-4 text-[36px] font-black leading-[1.12] tracking-tight text-ink sm:text-[44px]">
              {doc.title}
              <span
                className="ml-3 align-baseline font-serif text-[20px] font-medium italic tracking-normal text-faint sm:text-[24px]"
                style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1' }}
              >
                {doc.titleEn}
              </span>
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void copy(docToMarkdown(doc))}
                className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[12.5px] font-semibold text-ink-soft transition-colors hover:border-[var(--ink)] hover:text-ink"
              >
                {copied ? (
                  <Check size={14} className="text-accent-text" />
                ) : (
                  <Copy size={13} className="text-accent-text" />
                )}
                {copied ? "已复制 Markdown" : "复制 Markdown"}
              </button>
              <button
                type="button"
                onClick={() => setMdOpenPath(doc.path)}
                className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[12.5px] font-semibold text-ink-soft transition-colors hover:border-[var(--ink)] hover:text-ink"
              >
                <FileText size={13} className="text-accent-text" />
                查看 Markdown
              </button>
              <span className="ml-auto hidden font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-faint sm:inline">
                {headings.length} 个小节
              </span>
            </div>

            <p className="mt-7 border-l-4 border-[#c9dd4b] pl-4 text-[17px] font-medium leading-[1.85] text-ink-soft">
              <InlineText text={doc.description} />
            </p>

            <div>
              {indexBlocks(doc.blocks).map(({ block, headingId }, index) => (
                <BlockView key={index} block={block} headingId={headingId} />
              ))}
            </div>

            <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {neighbors.prev ? (
                <Link
                  to={`/docs/${neighbors.prev.path}`}
                  className="group flex flex-col rounded-[22px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-pop)]"
                >
                  <span className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">
                    <ArrowLeft size={13} />
                    上一页 Previous
                  </span>
                  <span className="mt-2.5 text-[17px] font-bold text-ink transition-colors group-hover:text-accent-text">
                    {neighbors.prev.title}
                  </span>
                  <span className="mt-0.5 font-serif text-[13px] italic text-faint">
                    {neighbors.prev.titleEn}
                  </span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {neighbors.next ? (
                <Link
                  to={`/docs/${neighbors.next.path}`}
                  className="tile-vermilion group relative flex flex-col overflow-hidden rounded-[22px] p-5 text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-26px_rgba(200,53,31,0.6)] sm:items-end sm:text-right"
                >
                  <div
                    aria-hidden="true"
                    className="dot-grid-dark pointer-events-none absolute inset-0 opacity-30"
                  />
                  <span className="relative flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#c9dd4b]">
                    下一页 Next
                    <ArrowRight size={13} />
                  </span>
                  <span className="relative mt-2.5 text-[17px] font-bold">
                    {neighbors.next.title}
                  </span>
                  <span className="relative mt-0.5 font-serif text-[13px] italic text-white/65">
                    {neighbors.next.titleEn}
                  </span>
                </Link>
              ) : null}
            </div>
          </div>
        </article>

        {/* Right sidebar */}
        <aside className="hidden xl:block">
          <div className="sticky top-[124px] max-h-[calc(100vh-124px)] overflow-y-auto px-6 py-12">
            {headings.length > 0 ? (
              <>
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink">
                  本页目录 <span className="font-semibold text-faint">On this page</span>
                </p>
                <ul className="mt-4 space-y-1 border-l border-line">
                  {headings.map((heading) => {
                    const active = currentHeading === heading.id;
                    return (
                      <li key={heading.id} style={{ paddingLeft: `${(heading.level - 2) * 12}px` }}>
                        <a
                          href={`#${heading.id}`}
                          className={`-ml-px block border-l-2 py-1 pl-3 text-[13px] leading-snug transition-colors ${
                            active
                              ? "border-accent font-bold text-accent-text"
                              : heading.level === 2
                                ? "border-transparent font-medium text-muted hover:text-ink"
                                : "border-transparent text-muted hover:text-ink"
                          }`}
                        >
                          {heading.text}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}

            <div className="mt-7 border-t border-line pt-5">
              <a
                href="https://github.com/fontsource/fontsource"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 text-[13px] font-medium text-muted transition-colors hover:text-accent-text"
              >
                在 GitHub 上编辑此页
                <ExternalLink size={13} />
              </a>
            </div>

            <div className="tile-butter relative mt-8 overflow-hidden rounded-[22px] p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 -top-5 select-none font-serif text-[92px] font-black italic leading-none text-ink/[0.07]"
              >
                Aa
              </div>
              <p className="relative font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-accent-text">
                Font Library
              </p>
              <p className="relative mt-2 text-[14.5px] font-bold leading-snug">
                探索 3,300+ 开源字体
              </p>
              <p className="relative mt-1.5 text-[12.5px] leading-relaxed opacity-70">
                实时预览、调节可变轴，并一键复制安装命令。
              </p>
              <Link
                to="/fonts"
                className="relative mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#171310] px-3.5 py-2 text-[12.5px] font-bold text-white transition-colors hover:bg-[#c8351f]"
              >
                浏览字体库
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {searchOpen ? <DocsSearch onClose={closeSearch} /> : null}
      {mdOpen ? <MarkdownModal doc={doc} onClose={closeMd} /> : null}
    </div>
  );
}
