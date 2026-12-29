import { FileText, Search, Type, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { DOC_PAGES, searchDocs, stripInline, type SearchResult } from "../data/docs";
import { CHINESE_FONT_META, FALLBACK_FONTS } from "../data/fallbackFonts";
import { BUNDLED_MAP, CATEGORY_LABELS, POPULAR_ORDER } from "../data/fonts";
import { fetchAllFonts } from "../lib/api";
import type { FontListItem } from "../types/fontsource";

export type SearchScope = "all" | "fonts" | "docs";

interface GlobalSearchProps {
  onClose: () => void;
  initialScope?: SearchScope;
}

const QUICK_FONT_IDS = [
  "noto-sans-sc",
  "noto-serif-sc",
  "smiley-sans",
  "lxgw-wenkai-tc",
  "fraunces",
  "inter",
];

const QUICK_DOC_PATHS = [
  "getting-started/install",
  "getting-started/variable",
  "guides/vite",
  "getting-started/preload",
  "api/introduction",
];

type UnifiedItem =
  | {
      kind: "font";
      key: string;
      to: string;
      title: string;
      zhName?: string;
      meta: string;
      variable: boolean;
      snippet: string;
    }
  | {
      kind: "doc";
      key: string;
      to: string;
      title: string;
      meta: string;
      snippet: string;
    };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = query.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return <>{text}</>;
  const pattern = tokens.map(escapeRegExp).join("|");
  const splitRegex = new RegExp(`(${pattern})`, "gi");
  const exactRegex = new RegExp(`^(${pattern})$`, "i");
  const parts = text.split(splitRegex);
  return (
    <>
      {parts.map((part, index) =>
        exactRegex.test(part) ? (
          <mark key={index} className="bg-transparent font-semibold text-accent-text">
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

function docResultToItem(result: SearchResult): UnifiedItem {
  return {
    kind: "doc",
    key: `doc:${result.docPath}-${result.anchor ?? "top"}`,
    to: `/docs/${result.docPath}${result.anchor ? `#${result.anchor}` : ""}`,
    title: result.docTitle,
    meta: `${result.docTitleEn}${result.heading ? ` › ${result.heading}` : ""}`,
    snippet: result.snippet,
  };
}

export function GlobalSearch({ onClose, initialScope = "all" }: GlobalSearchProps) {
  const [scope, setScope] = useState<SearchScope>(initialScope);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [fonts, setFonts] = useState<FontListItem[]>(FALLBACK_FONTS);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    void fetchAllFonts().then(({ fonts: loaded }) => {
      if (alive) setFonts(loaded);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const popularRank = useMemo(() => {
    const map = new Map<string, number>();
    POPULAR_ORDER.forEach((id, index) => {
      if (!map.has(id)) map.set(id, index);
    });
    return map;
  }, []);

  const items = useMemo<UnifiedItem[]>(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      const quickFonts: UnifiedItem[] = QUICK_FONT_IDS.map((id) => fonts.find((f) => f.id === id))
        .filter((f): f is FontListItem => Boolean(f))
        .map((font) => {
          const meta = CHINESE_FONT_META[font.id];
          const bundled = BUNDLED_MAP[font.id];
          return {
            kind: "font",
            key: `font:${font.id}`,
            to: `/fonts/${font.id}`,
            title: font.family,
            zhName: meta?.zhName ?? bundled?.zhName,
            meta: `${CATEGORY_LABELS[font.category] ?? font.category} · ${font.license}`,
            variable: font.variable,
            snippet: meta?.summary ?? bundled?.description ?? `${font.weights.length} 字重`,
          };
        });

      const quickDocs: UnifiedItem[] = QUICK_DOC_PATHS.map((path) =>
        DOC_PAGES.find((doc) => doc.path === path),
      )
        .filter((doc): doc is (typeof DOC_PAGES)[number] => Boolean(doc))
        .map((doc) => ({
          kind: "doc",
          key: `doc:${doc.path}`,
          to: `/docs/${doc.path}`,
          title: doc.title,
          meta: doc.titleEn,
          snippet: stripInline(doc.description),
        }));

      if (scope === "fonts") return quickFonts;
      if (scope === "docs") return quickDocs;
      return [...quickFonts.slice(0, 4), ...quickDocs.slice(0, 4)];
    }

    const q = trimmed.toLowerCase();
    const fontLimit = scope === "fonts" ? 16 : scope === "all" ? 8 : 0;
    const docLimit = scope === "docs" ? 16 : scope === "all" ? 6 : 0;

    const fontHits: UnifiedItem[] =
      fontLimit > 0
        ? fonts
            .filter((font) => {
              const meta = CHINESE_FONT_META[font.id];
              const bundled = BUNDLED_MAP[font.id];
              const haystack = `${font.family} ${font.id} ${font.category} ${font.license} ${
                meta?.zhName ?? ""
              } ${meta?.tags.join(" ") ?? ""} ${bundled?.zhName ?? ""}`.toLowerCase();
              return haystack.includes(q);
            })
            .sort((a, b) => {
              const aExact =
                a.family.toLowerCase().startsWith(q) ||
                a.id.startsWith(q) ||
                (CHINESE_FONT_META[a.id]?.zhName ?? "").toLowerCase().includes(q);
              const bExact =
                b.family.toLowerCase().startsWith(q) ||
                b.id.startsWith(q) ||
                (CHINESE_FONT_META[b.id]?.zhName ?? "").toLowerCase().includes(q);
              if (aExact !== bExact) return aExact ? -1 : 1;
              const aBundled = Boolean(BUNDLED_MAP[a.id]);
              const bBundled = Boolean(BUNDLED_MAP[b.id]);
              if (aBundled !== bBundled) return aBundled ? -1 : 1;
              const ra = popularRank.get(a.id) ?? 9999;
              const rb = popularRank.get(b.id) ?? 9999;
              if (ra !== rb) return ra - rb;
              return a.family.localeCompare(b.family);
            })
            .slice(0, fontLimit)
            .map((font) => {
              const meta = CHINESE_FONT_META[font.id];
              const bundled = BUNDLED_MAP[font.id];
              return {
                kind: "font" as const,
                key: `font:${font.id}`,
                to: `/fonts/${font.id}`,
                title: font.family,
                zhName: meta?.zhName ?? bundled?.zhName,
                meta: `${CATEGORY_LABELS[font.category] ?? font.category} · ${font.license}`,
                variable: font.variable,
                snippet: meta?.summary ?? bundled?.description ?? `${font.weights.length} 款字重`,
              };
            })
        : [];

    const docHits: UnifiedItem[] =
      docLimit > 0 ? searchDocs(trimmed).slice(0, docLimit).map(docResultToItem) : [];

    return [...fontHits, ...docHits];
  }, [fonts, popularRank, query, scope]);

  const safeActive = Math.min(active, Math.max(items.length - 1, 0));

  const go = (item: UnifiedItem) => {
    void navigate(item.to);
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, Math.max(items.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && items[safeActive]) {
      event.preventDefault();
      go(items[safeActive]);
    }
  };

  const renderSectionDivider = (prev: UnifiedItem | undefined, curr: UnifiedItem): ReactNode => {
    if (scope !== "all") return null;
    if (!prev || prev.kind !== curr.kind) {
      return (
        <li
          key={`hdr-${curr.kind}`}
          className="px-3 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-faint"
          aria-hidden="true"
        >
          {curr.kind === "font" ? "字体 Fonts" : "文档 Docs"}
        </li>
      );
    }
    return null;
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-[#171310]/70 px-4 pt-[10vh] backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="全局搜索"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[660px] overflow-hidden rounded-[24px] border border-line bg-surface shadow-[0_44px_100px_-30px_rgba(23,19,16,0.75)]">
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={17} className="shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              scope === "docs"
                ? "搜索文档：安装、可变字体、预加载、Vite…"
                : scope === "fonts"
                  ? "搜索字体：霞鹜文楷、得意黑、Fraunces…"
                  : "搜索 3,300+ 字体或中文文档…"
            }
            className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
            aria-label="搜索字体与文档"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={onClose}
            className="icon-btn h-8 w-8"
            aria-label="关闭搜索"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scope pills */}
        <div className="flex items-center gap-1.5 border-b border-line bg-surface-2/70 px-5 py-2.5">
          {(
            [
              ["all", "全部"],
              ["fonts", "字体"],
              ["docs", "文档"],
            ] as const
          ).map(([key, label]) => {
            const selected = scope === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setScope(key);
                  setActive(0);
                }}
                aria-pressed={selected}
                className={`h-7 cursor-pointer rounded-full px-3 text-[12px] font-semibold transition-colors ${
                  selected
                    ? "bg-[#171310] text-[#c9dd4b]"
                    : "text-muted hover:bg-hover-surface hover:text-ink"
                }`}
              >
                {label}
              </button>
            );
          })}
          <span className="ml-auto hidden font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-faint sm:inline">
            {fonts.length.toLocaleString("en-US")} fonts · {DOC_PAGES.length} docs
          </span>
        </div>

        <div className="docs-scrollbar max-h-[54vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-sm font-semibold text-ink">没有找到与「{query}」匹配的内容</p>
              <p className="mt-1.5 text-[13px] text-muted">
                试试「霞鹜文楷」「得意黑」「安装」或「variable」。
              </p>
            </div>
          ) : (
            <ul role="listbox" aria-label="搜索结果">
              {items.map((item, index) => {
                const selected = index === safeActive;
                return (
                  <div key={item.key}>
                    {renderSectionDivider(items[index - 1], item)}
                    <li role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => go(item)}
                        onMouseEnter={() => setActive(index)}
                        className={`flex w-full cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                          selected ? "bg-accent-soft" : "hover:bg-surface-2"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-accent-bright bg-surface text-accent-text"
                              : "border-line bg-surface-2 text-muted"
                          }`}
                        >
                          {item.kind === "font" ? <Type size={15} /> : <FileText size={15} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="text-[14px] font-semibold text-ink">
                              <Highlight text={item.title} query={query} />
                            </span>
                            {item.kind === "font" && item.zhName ? (
                              <span className="text-[12.5px] font-medium text-accent-text">
                                <Highlight text={item.zhName} query={query} />
                              </span>
                            ) : null}
                            {item.kind === "font" && item.variable ? (
                              <span className="rounded-full bg-[#c9dd4b] px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#171310]">
                                Variable
                              </span>
                            ) : null}
                            <span className="text-[11.5px] text-faint">{item.meta}</span>
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-[12.5px] leading-relaxed text-muted">
                            <Highlight text={item.snippet} query={query} />
                          </span>
                        </span>
                      </button>
                    </li>
                  </div>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-2 px-4 py-2.5 text-[11.5px] text-faint">
          <span className="flex items-center gap-1.5">
            <span className="kbd">↑</span>
            <span className="kbd">↓</span>
            选择
            <span className="kbd ml-1.5">Enter</span>
            打开
          </span>
          <span className="flex items-center gap-1.5">
            <span className="kbd">Esc</span>
            关闭
          </span>
        </div>
      </div>
    </div>
  );
}
