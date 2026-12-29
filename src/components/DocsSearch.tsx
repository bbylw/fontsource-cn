import { CornerDownLeft, FileText, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { DOC_PAGES, searchDocs, type SearchResult } from "../data/docs";

interface DocsSearchProps {
  onClose: () => void;
}

const QUICK_PATHS = [
  "getting-started/introduction",
  "getting-started/install",
  "getting-started/variable",
  "guides",
  "getting-started/preload",
  "getting-started/cdn",
  "getting-started/faq",
];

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

function resultHref(result: SearchResult): string {
  return `/docs/${result.docPath}${result.anchor ? `#${result.anchor}` : ""}`;
}

export function DocsSearch({ onClose }: DocsSearchProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim()) {
      return QUICK_PATHS.map((path) => DOC_PAGES.find((doc) => doc.path === path))
        .filter((doc): doc is (typeof DOC_PAGES)[number] => Boolean(doc))
        .map((doc) => ({
          docPath: doc.path,
          docTitle: doc.title,
          docTitleEn: doc.titleEn,
          sectionLabel: "",
          text: doc.description.replace(/\*\*|`/g, ""),
          haystack: "",
          score: 0,
          snippet: doc.description.replace(/\*\*|`/g, ""),
        }));
    }
    return searchDocs(query);
  }, [query]);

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

  const go = (result: SearchResult) => {
    void navigate(resultHref(result));
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      go(results[active]);
    }
  };

  const renderMeta = (result: SearchResult): ReactNode => {
    const section = DOC_PAGES.find((doc) => doc.path === result.docPath)?.section;
    if (!section) return result.docTitleEn;
    return `${result.docTitleEn}${result.heading ? ` › ${result.heading}` : ""}`;
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-[#171310]/70 px-4 pt-[10vh] backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="搜索文档"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[640px] overflow-hidden rounded-[24px] border border-line bg-surface shadow-[0_44px_100px_-30px_rgba(23,19,16,0.75)]">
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
            placeholder="搜索文档：安装、可变字体、预加载、Vite…"
            className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
            aria-label="搜索文档"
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

        <div className="docs-scrollbar max-h-[56vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-faint">
              常用页面
            </p>
          ) : null}

          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-semibold text-ink">没有找到与「{query}」相关的文档</p>
              <p className="mt-1.5 text-[13px] text-muted">
                试试「安装」「variable」「preload」或「Vite」等关键词。
              </p>
            </div>
          ) : (
            <ul role="listbox" aria-label="搜索结果">
              {results.map((result, index) => {
                const selected = index === active;
                return (
                  <li
                    key={`${result.docPath}-${result.anchor ?? "top"}`}
                    role="option"
                    aria-selected={selected}
                  >
                    <button
                      type="button"
                      onClick={() => go(result)}
                      onMouseEnter={() => setActive(index)}
                      className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        selected ? "bg-accent-soft" : "hover:bg-surface-2"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${selected ? "border-accent-bright bg-surface text-accent-text" : "border-line bg-surface-2 text-muted"}`}
                      >
                        <FileText size={15} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-[14px] font-semibold text-ink">
                            <Highlight text={result.docTitle} query={query} />
                          </span>
                          <span className="text-[11.5px] text-faint">{renderMeta(result)}</span>
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-relaxed text-muted">
                          <Highlight text={result.snippet} query={query} />
                        </span>
                      </span>
                      {selected ? (
                        <CornerDownLeft
                          size={14}
                          className="mt-1.5 shrink-0 text-accent-text"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  </li>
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
