import { ChevronDown, LayoutGrid, List, LoaderCircle, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useSearchParams } from "react-router";
import { FontCard } from "../components/FontCard";
import { CATALOG_SAMPLES, CATEGORY_LABELS, POPULAR_ORDER, SUBSET_LABELS } from "../data/fonts";
import { CHINESE_FONT_META, FALLBACK_FONTS } from "../data/fallbackFonts";
import { fetchAllFonts } from "../lib/api";
import type { FontListItem } from "../types/fontsource";

type SortMode = "popular" | "alpha" | "updated";

const ZH_SUBSETS = ["chinese-simplified", "chinese-traditional", "chinese-hongkong"];

function SelectField({
  value,
  onChange,
  options,
  ariaLabel,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
        className="h-10 w-full cursor-pointer appearance-none rounded-full border-[1.5px] border-line bg-surface pl-4 pr-9 text-[13px] font-semibold text-ink-soft outline-none transition-colors hover:border-[var(--ink)] focus:border-accent-2"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </div>
  );
}

export function FontsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [fonts, setFonts] = useState<FontListItem[]>(FALLBACK_FONTS);
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);

  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "all";
  const subset = searchParams.get("subset") ?? "all";
  const variableOnly =
    searchParams.get("variable") === "true" || searchParams.get("filter") === "variable";
  const sortParam = searchParams.get("sort");
  const sort: SortMode = sortParam === "alpha" || sortParam === "updated" ? sortParam : "popular";

  const [previewText, setPreviewText] = useState("");
  const [previewSize, setPreviewSize] = useState(32);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const sentinelRef = useRef<HTMLDivElement>(null);

  const updateParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (!value || value === "all" || (key === "sort" && value === "popular")) {
        next.delete(key);
        if (key === "filter") next.delete("variable");
      } else {
        next.set(key, value);
      }
    }
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let alive = true;
    void fetchAllFonts().then(({ fonts: next, live: isLive }) => {
      if (!alive) return;
      setFonts(next);
      setLive(isLive);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const popularRank = useMemo(() => {
    const map = new Map<string, number>();
    POPULAR_ORDER.forEach((id, index) => {
      if (!map.has(id)) map.set(id, index);
    });
    return map;
  }, []);

  const variableCount = useMemo(
    () => fonts.reduce((total, font) => total + (font.variable ? 1 : 0), 0),
    [fonts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = fonts.filter((font) => {
      if (variableOnly && !font.variable) return false;
      if (category !== "all" && font.category !== category) return false;
      if (subset === "zh-all") {
        if (!font.subsets.some((s) => ZH_SUBSETS.includes(s))) return false;
      } else if (subset !== "all" && !font.subsets.includes(subset)) {
        return false;
      }
      if (q) {
        const meta = CHINESE_FONT_META[font.id];
        const haystack = `${font.family} ${font.id} ${font.category} ${font.license} ${
          meta?.zhName ?? ""
        } ${meta?.tags.join(" ") ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sort === "alpha") return a.family.localeCompare(b.family);
      if (sort === "updated") {
        return (
          (b.lastModified || "").localeCompare(a.lastModified || "") ||
          a.family.localeCompare(b.family)
        );
      }
      const ra = popularRank.get(a.id) ?? 9999;
      const rb = popularRank.get(b.id) ?? 9999;
      if (ra !== rb) return ra - rb;
      if (a.variable !== b.variable) return a.variable ? -1 : 1;
      return a.family.localeCompare(b.family);
    });
  }, [fonts, query, category, subset, variableOnly, sort, popularRank]);

  const filterKey = [query, category, subset, variableOnly, sort].join("|");
  const [visibleState, setVisibleState] = useState({ key: filterKey, count: 48 });
  const visible = visibleState.key === filterKey ? visibleState.count : 48;
  const shown = filtered.slice(0, visible);
  const showMore = () => {
    setVisibleState({ key: filterKey, count: Math.min(visible + 48, filtered.length) });
  };

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || visible >= filtered.length) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleState({ key: filterKey, count: Math.min(visible + 48, filtered.length) });
        }
      },
      { rootMargin: "640px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, filtered.length, filterKey]);

  const hasFilters =
    Boolean(query.trim()) || category !== "all" || subset !== "all" || variableOnly;
  const resetFilters = () => {
    setSearchParams({}, { replace: true });
    setPreviewText("");
  };

  const sizeFill = `${((previewSize - 16) / (64 - 16)) * 100}%`;

  return (
    <div className="bg-bg">
      {/* Hero banner */}
      <section className="grain relative overflow-hidden bg-[#171310] text-white">
        <div
          aria-hidden="true"
          className="bg-grid-dark pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_80%_100%_at_30%_0%,#000_20%,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(244,201,93,0.30),transparent)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="hollow-light pointer-events-none absolute -bottom-14 right-4 hidden select-none font-serif text-[230px] font-black italic leading-none lg:block"
        >
          Aa
        </div>
        <div className="wrap relative z-10 pb-20 pt-12 lg:pb-24 lg:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="min-w-0 max-w-[640px]">
              <p className="eyebrow text-[#c9dd4b]">Font Library · 字体库</p>
              <h1 className="mt-5 text-[40px] font-black leading-[1.05] tracking-[-0.03em] sm:text-[54px] lg:text-[60px]">
                找到下一款
                <span
                  className="font-serif font-semibold italic text-[#c9dd4b]"
                  style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1' }}
                >
                  字体
                </span>
                。
              </h1>
              <p className="mt-5 max-w-[520px] text-[15.5px] leading-relaxed text-[#d6c8b4]">
                浏览 Fontsource
                的完整字体目录：实时预览、按分类与子集筛选，复制一条命令就能带进项目。
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <span className="sticker sticker-lime rotate-[-2deg]">
                {loading ? "…" : fonts.length.toLocaleString("en-US")} families
              </span>
              <span className="sticker sticker-white rotate-[2deg]">
                {loading ? "…" : variableCount.toLocaleString("en-US")} variable
              </span>
              <span className="sticker sticker-coral rotate-[-1deg]">100% open source</span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap pb-20 pt-0">
        {/* Toolbar */}
        <div className="relative z-10 -mt-8 overflow-hidden rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface shadow-[var(--shadow-pop)]">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.2fr)_minmax(0,1fr)]">
            <label className="flex h-16 items-center gap-3 border-b border-line px-5 focus-within:bg-surface-2 lg:border-b-0 lg:border-r">
              <Search size={17} className="shrink-0 text-muted" aria-hidden="true" />
              <span className="sr-only">搜索字体</span>
              <input
                value={query}
                onChange={(event) => updateParam({ q: event.target.value || null })}
                placeholder="搜索字体名或中文别名…"
                autoComplete="off"
                spellCheck={false}
                className="h-full w-full min-w-0 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-faint"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => updateParam({ q: null })}
                  aria-label="清空搜索"
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-faint hover:bg-hover-surface hover:text-ink"
                >
                  <X size={14} />
                </button>
              ) : null}
            </label>

            <div className="flex h-16 items-center gap-2 border-b border-line px-5 focus-within:bg-surface-2 lg:border-b-0 lg:border-r">
              <span className="sr-only">预览文本</span>
              <input
                value={previewText}
                onChange={(event) => setPreviewText(event.target.value)}
                placeholder="预览文本 Preview text"
                aria-label="预览文本"
                className="h-full min-w-0 flex-1 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-faint"
              />
              {previewText ? (
                <button
                  type="button"
                  onClick={() => setPreviewText("")}
                  aria-label="清空预览文本"
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-faint hover:bg-hover-surface hover:text-ink"
                >
                  <X size={14} />
                </button>
              ) : null}
              <div className="relative shrink-0">
                <select
                  value=""
                  onChange={(event) => {
                    if (event.target.value) setPreviewText(event.target.value);
                  }}
                  aria-label="选择样例文本"
                  className="h-9 cursor-pointer appearance-none rounded-full border-[1.5px] border-line bg-surface-2 pl-3.5 pr-8 text-[12.5px] font-semibold text-muted outline-none transition-colors hover:border-[var(--ink)] hover:text-ink"
                >
                  <option value="">样例</option>
                  {CATALOG_SAMPLES.map((sample) => (
                    <option key={sample.label} value={sample.value}>
                      {sample.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="flex h-16 items-center gap-4 px-5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-[12px] text-muted">
                  <span>预览字号</span>
                  <span className="tabular font-mono font-bold text-ink">{previewSize} px</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={64}
                  step={1}
                  value={previewSize}
                  onChange={(event) => setPreviewSize(Number(event.target.value))}
                  className="fs-range"
                  aria-label="预览字号"
                  style={{ "--fill": sizeFill } as CSSProperties}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line bg-surface-2/70 px-5 py-4">
            <SelectField
              value={category}
              onChange={(value) => updateParam({ category: value })}
              ariaLabel="字体分类"
              className="w-[172px]"
              options={Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <SelectField
              value={subset}
              onChange={(value) => updateParam({ subset: value })}
              ariaLabel="语言与子集"
              className="w-[192px]"
              options={Object.entries(SUBSET_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <label className="flex h-10 cursor-pointer select-none items-center gap-2 rounded-full border-[1.5px] border-line bg-surface px-4 text-[13px] font-semibold text-ink-soft transition-colors hover:border-[var(--ink)]">
              <input
                type="checkbox"
                checked={variableOnly}
                onChange={(event) =>
                  updateParam({
                    filter: event.target.checked ? "variable" : null,
                    variable: null,
                  })
                }
                className="h-4 w-4 cursor-pointer accent-[var(--accent)]"
              />
              仅可变字体
            </label>
            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto cursor-pointer text-[13px] font-bold text-accent-text hover:underline"
              >
                清除筛选
              </button>
            ) : (
              <span className="ml-auto hidden items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-faint sm:inline-flex">
                <Sparkles size={12} />
                实时预览 · 按需加载
              </span>
            )}
          </div>
        </div>

        {/* Results header */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-baseline gap-2.5 text-[13.5px] text-muted">
            {loading ? (
              <>
                <LoaderCircle size={14} className="animate-spin self-center" />
                正在加载字体目录…
              </>
            ) : (
              <>
                <span className="tabular font-serif text-[34px] font-semibold leading-none text-ink">
                  {filtered.length.toLocaleString("en-US")}
                </span>
                <span>款字体家族</span>
                {!live ? <span className="text-faint">· 离线目录</span> : null}
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <SelectField
              value={sort}
              onChange={(value) => updateParam({ sort: value })}
              ariaLabel="排序方式"
              className="w-[148px]"
              options={[
                { value: "popular", label: "最受欢迎" },
                { value: "alpha", label: "名称 A–Z" },
                { value: "updated", label: "最近更新" },
              ]}
            />
            <div className="flex items-center gap-0.5 rounded-full border-[1.5px] border-line bg-surface p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="网格视图"
                aria-pressed={viewMode === "grid"}
                className={`flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
                  viewMode === "grid" ? "bg-[#171310] text-[#c9dd4b]" : "text-muted hover:text-ink"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="列表视图"
                aria-pressed={viewMode === "list"}
                className={`flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
                  viewMode === "list" ? "bg-[#171310] text-[#c9dd4b]" : "text-muted hover:text-ink"
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {shown.length === 0 ? (
          <div className="mt-8 rounded-[24px] border-[1.5px] border-dashed border-line-strong bg-surface px-6 py-16 text-center">
            <p className="font-serif text-[54px] font-semibold italic leading-none text-accent-text">
              ∅
            </p>
            <p className="mt-4 text-[17px] font-bold text-ink">没有找到匹配的字体</p>
            <p className="mt-2 text-[13.5px] text-muted">
              试试更换关键词或放宽筛选条件，例如搜索「Noto」「Mono」或「霞鹜文楷」。
            </p>
            <button type="button" onClick={resetFilters} className="btn btn-ink mt-6 h-11">
              清除全部筛选
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((font) => (
              <FontCard
                key={font.id}
                font={font}
                previewText={previewText}
                previewSize={previewSize}
                viewMode="grid"
              />
            ))}
          </div>
        ) : (
          <div className="mt-5 overflow-hidden rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface shadow-[var(--shadow-card)]">
            {shown.map((font) => (
              <FontCard
                key={font.id}
                font={font}
                previewText={previewText}
                previewSize={previewSize}
                viewMode="list"
              />
            ))}
          </div>
        )}

        {visible < filtered.length ? (
          <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-2">
            <button type="button" onClick={showMore} className="btn btn-secondary h-12">
              加载更多字体
              <span className="tabular text-[12.5px] font-normal text-muted">
                还有 {(filtered.length - visible).toLocaleString("en-US")} 款
              </span>
            </button>
          </div>
        ) : filtered.length > 0 ? (
          <p className="mt-10 text-center font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-faint">
            — 已显示全部 {filtered.length.toLocaleString("en-US")} 款 —
          </p>
        ) : null}
      </div>
    </div>
  );
}
