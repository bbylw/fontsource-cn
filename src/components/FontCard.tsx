import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { CHINESE_FONT_META } from "../data/fallbackFonts";
import { CATEGORY_LABELS, CJK_SUBSETS } from "../data/fonts";
import { useCopy } from "../lib/clipboard";
import { getBundledFont, getPreviewFamily, loadPreviewStylesheet } from "../lib/fontLoader";
import type { FontListItem } from "../types/fontsource";

interface FontCardProps {
  font: FontListItem;
  previewText?: string;
  previewSize?: number;
  viewMode?: "grid" | "list";
}

function isCjkFont(font: FontListItem): boolean {
  return font.subsets.some((subset) => CJK_SUBSETS.includes(subset));
}

function defaultSample(font: FontListItem): string {
  if (isCjkFont(font)) return "风起于青萍之末，字随心生。";
  if (font.category === "icons") return "home search settings star";
  return "Sphinx of black quartz";
}

export function FontCard({
  font,
  previewText,
  previewSize = 32,
  viewMode = "grid",
}: FontCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bundled = getBundledFont(font.id);
  const zhName = CHINESE_FONT_META[font.id]?.zhName ?? bundled?.zhName;
  const [state, setState] = useState<"loading" | "ready" | "error">(bundled ? "ready" : "loading");
  const { copied, copy } = useCopy();

  useEffect(() => {
    if (bundled) return;
    const node = rootRef.current;
    if (!node) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        void loadPreviewStylesheet(font.id, font.variable).then((ok) => {
          if (!cancelled) setState(ok ? "ready" : "error");
        });
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [bundled, font.id, font.variable]);

  const sample = previewText?.trim() ? previewText.trim() : defaultSample(font);
  const family = getPreviewFamily(font);
  const italicOnly =
    Boolean(bundled?.italicOnly) || (font.styles.length === 1 && font.styles[0] === "italic");
  const weight = font.weights.includes(400) ? 400 : (font.weights[0] ?? 400);
  const tag = font.variable ? "Variable" : "Static";
  const categoryLabel = CATEGORY_LABELS[font.category] ?? font.category;
  const pkgName = font.variable ? `@fontsource-variable/${font.id}` : `@fontsource/${font.id}`;
  const installCmd = `pnpm add ${pkgName}`;

  const previewStyle = {
    fontFamily: `${family}, "Noto Sans SC Variable", sans-serif`,
    fontWeight: weight,
    fontStyle: italicOnly ? "italic" : "normal",
  } as const;

  const handleQuickCopy = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    void copy(installCmd);
  };

  if (viewMode === "list") {
    return (
      <div ref={rootRef} className="min-w-0">
        <Link
          to={`/fonts/${font.id}`}
          className="group flex items-center gap-4 border-b border-line px-5 py-4 transition-colors last:border-b-0 hover:bg-surface-2 sm:gap-5"
        >
          <div className="w-[170px] shrink-0 sm:w-[220px]">
            <div className="flex items-baseline gap-1.5">
              <span className="truncate text-[14px] font-bold text-ink transition-colors group-hover:text-accent-text">
                {font.family}
              </span>
              {zhName ? (
                <span className="shrink-0 truncate text-[11.5px] font-medium text-accent-text">
                  {zhName}
                </span>
              ) : null}
            </div>
            <div className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-faint">
              {categoryLabel} · {tag}
            </div>
          </div>
          <div
            className="min-w-0 flex-1 truncate text-ink transition-colors group-hover:text-accent-text"
            style={{
              ...previewStyle,
              fontSize: `${Math.min(previewSize, 30)}px`,
              lineHeight: 1.4,
            }}
          >
            {state === "loading" ? (
              <span className="skeleton inline-block h-[1em] w-[60%] align-middle" />
            ) : (
              sample
            )}
          </div>
          <button
            type="button"
            onClick={handleQuickCopy}
            title={`复制：${installCmd}`}
            aria-label={copied ? "已复制安装命令" : `复制 ${font.family} 安装命令`}
            className="hidden h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3 font-mono text-[11px] font-semibold text-muted transition-colors hover:border-[var(--ink)] hover:text-ink sm:inline-flex"
          >
            {copied ? <Check size={12} className="text-accent-text" /> : <Copy size={12} />}
            <span>{copied ? "已复制" : "pnpm"}</span>
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="h-full min-w-0">
      <Link
        to={`/fonts/${font.id}`}
        className="group relative flex h-full min-h-[216px] flex-col justify-between overflow-hidden rounded-[22px] border-[1.5px] border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--ink)] hover:shadow-[0_26px_50px_-28px_rgba(23,19,16,0.45)]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate whitespace-nowrap rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted transition-colors group-hover:bg-accent-soft group-hover:text-accent-text">
            {tag} · {categoryLabel}
          </span>
          <button
            type="button"
            onClick={handleQuickCopy}
            title={`复制：${installCmd}`}
            aria-label={copied ? "已复制安装命令" : `复制 ${font.family} 安装命令`}
            className="flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-line bg-surface px-2 font-mono text-[10px] font-semibold text-muted transition-colors hover:border-[var(--ink)] hover:text-ink"
          >
            {copied ? <Check size={11} className="text-accent-text" /> : <Copy size={11} />}
            <span className="hidden sm:inline">{copied ? "已复制" : "pnpm"}</span>
          </button>
        </div>

        <div
          className="my-4 min-w-0 text-ink transition-colors duration-200 group-hover:text-accent-text"
          style={{
            ...previewStyle,
            fontSize: `${previewSize}px`,
            lineHeight: 1.32,
          }}
        >
          {state === "loading" ? (
            <div className="space-y-2.5 py-1" aria-hidden="true">
              <span className="skeleton h-[0.8em] w-[92%]" />
              <span className="skeleton h-[0.8em] w-[68%]" />
            </div>
          ) : (
            <span
              className="block whitespace-pre-wrap break-words"
              style={{ opacity: state === "error" ? 0.88 : 1 }}
            >
              {sample}
            </span>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3.5">
          <span className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate text-[13.5px] font-bold text-ink transition-colors group-hover:text-accent-text">
              {font.family}
            </span>
            {zhName ? (
              <span className="shrink-0 text-[11.5px] font-medium text-muted">{zhName}</span>
            ) : null}
          </span>
          <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-faint">
            {font.license}
          </span>
        </div>
      </Link>
    </div>
  );
}
