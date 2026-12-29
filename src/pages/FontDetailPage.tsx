import { BookOpen, Check, Copy, Layers, Package, RotateCcw, Sparkles, Type } from "lucide-react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Link, useParams } from "react-router";
import { CodeBlock } from "../components/CodeBlock";
import { CHINESE_FONT_META } from "../data/fallbackFonts";
import { CATEGORY_LABELS, CJK_SUBSETS, getPoster } from "../data/fonts";
import { fetchFontDetail, fetchVariableMeta } from "../lib/api";
import { useCopy } from "../lib/clipboard";
import { getBundledFont, loadPreviewStylesheet } from "../lib/fontLoader";
import type { FontDetail, VariableFontMetadata } from "../types/fontsource";

interface RuntimeAxis {
  id: string;
  label: string;
  en: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

const AXIS_LABELS: Record<string, { label: string; en: string }> = {
  wght: { label: "字重", en: "Weight" },
  wdth: { label: "字宽", en: "Width" },
  opsz: { label: "光学尺寸", en: "Optical size" },
  slnt: { label: "倾斜度", en: "Slant" },
  ital: { label: "斜体", en: "Italic" },
  CASL: { label: "随性度", en: "Casual" },
  MONO: { label: "等宽比例", en: "Mono" },
  CRSV: { label: "手写体", en: "Cursive" },
  SOFT: { label: "柔和度", en: "Softness" },
  WONK: { label: "俏皮度", en: "Wonk" },
  GRAD: { label: "视觉灰度", en: "Grade" },
  YTLC: { label: "小写高度", en: "Lowercase height" },
};

const SCALE_STEPS = [
  { size: 44, role: "Display" },
  { size: 28, role: "Heading" },
  { size: 18, role: "Lead" },
  { size: 14, role: "Body" },
] as const;

const LATIN_GLYPHS = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz");
const NUM_PUNCT_GLYPHS = Array.from("0123456789.,:;!?@#&%$¥€£+-=*/()[]{}<>\"'");
const CJK_GLYPHS = Array.from(
  "永东国风雅颂山水云月光墨字活排印开源设计代码技术美学静动秩序节奏韵律",
);

function formatValue(value: number, step: number): string {
  if (Number.isInteger(value)) return String(value);
  const digits = step >= 0.1 ? 1 : 2;
  return String(Number(value.toFixed(digits)));
}

function defaultSample(font: FontDetail): string {
  if (font.subsets.some((subset) => CJK_SUBSETS.includes(subset)))
    return "风起于青萍之末，字随心生。";
  if (font.category === "monospace") return "const font = 'Sphinx of black quartz';";
  if (font.category === "icons") return "home search settings star";
  return "Sphinx of black quartz, judge my vow.";
}

function randomAxisValues(axes: RuntimeAxis[]): Record<string, number> {
  const next: Record<string, number> = {};
  for (const axis of axes) {
    const low = axis.id === "wght" ? Math.max(axis.min, 300) : axis.min;
    const raw = low + Math.random() * (axis.max - low);
    const stepped = Math.round(raw / axis.step) * axis.step;
    next[axis.id] = Math.min(axis.max, Math.max(axis.min, Number(stepped.toFixed(2))));
  }
  return next;
}

export function FontDetailPage() {
  const { id = "" } = useParams();
  return <FontDetailView key={id} id={id} />;
}

function FontDetailView({ id }: { id: string }) {
  const bundled = getBundledFont(id);
  const zhMeta = CHINESE_FONT_META[id];
  const [detail, setDetail] = useState<FontDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [variableMeta, setVariableMeta] = useState<VariableFontMetadata | null>(null);
  const [previewReady, setPreviewReady] = useState(Boolean(bundled));
  const [previewFailed, setPreviewFailed] = useState(false);

  const [size, setSize] = useState(48);
  const [resetKey, setResetKey] = useState(0);
  const [axisState, setAxisState] = useState<{
    fontId: string;
    values: Record<string, number>;
  } | null>(null);
  const [staticWeight, setStaticWeight] = useState<number | null>(null);
  const [staticItalic, setStaticItalic] = useState(false);

  const [inspectTab, setInspectTab] = useState<"scale" | "glyphs">("scale");
  const [glyphGroup, setGlyphGroup] = useState<"cjk" | "latin" | "num">("latin");
  const [selectedGlyph, setSelectedGlyph] = useState<string>("g");
  const [showAllSubsets, setShowAllSubsets] = useState(false);
  const [installTab, setInstallTab] = useState<"npm" | "tailwind" | "cdn">("npm");

  const heroCopy = useCopy();
  const cssCopy = useCopy();

  useEffect(() => {
    let alive = true;
    void fetchFontDetail(id).then((data) => {
      if (!alive) return;
      setDetail(data);
      if (data) {
        const isCjk = data.subsets.some((s) => CJK_SUBSETS.includes(s));
        setGlyphGroup(isCjk ? "cjk" : "latin");
        setSelectedGlyph(isCjk ? "永" : "g");
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (!detail || !detail.variable) return;
    let alive = true;
    void fetchVariableMeta(detail.id).then((meta) => {
      if (alive) setVariableMeta(meta);
    });
    return () => {
      alive = false;
    };
  }, [detail]);

  useEffect(() => {
    if (!detail || bundled) return;
    let cancelled = false;
    void (async () => {
      let ok = false;
      if (detail.variable) ok = await loadPreviewStylesheet(detail.id, true, true);
      if (!ok) ok = await loadPreviewStylesheet(detail.id, detail.variable, false);
      if (cancelled) return;
      setPreviewReady(ok);
      setPreviewFailed(!ok);
    })();
    return () => {
      cancelled = true;
    };
  }, [detail, bundled]);

  const runtimeAxes = useMemo<RuntimeAxis[]>(() => {
    if (!detail || !detail.variable) return [];
    const bundledFont = getBundledFont(detail.id);
    if (bundledFont && bundledFont.axes.length > 0) {
      return bundledFont.axes.map((axis) => ({
        id: axis.id,
        label: axis.label,
        en: axis.en,
        min: axis.min,
        max: axis.max,
        step: axis.step,
        default: axis.default,
      }));
    }
    if (!variableMeta) return [];
    const axes = Object.entries(variableMeta.axes).map(([axisId, info]) => {
      const min = Number(info.min);
      const max = Number(info.max);
      const stepRaw = Number(info.step);
      const step = Number.isFinite(stepRaw) && stepRaw > 0 ? stepRaw : max - min <= 2 ? 0.01 : 1;
      const rawDef = Number(info.default);
      let def = Number.isFinite(rawDef) ? rawDef : min;
      // Guard against APIs reporting wght default as 100 (ultra-thin) when 400 is available
      if (axisId === "wght" && def < 300 && min <= 400 && max >= 400) {
        def = 400;
      }
      return {
        id: axisId,
        label: AXIS_LABELS[axisId]?.label ?? axisId,
        en: AXIS_LABELS[axisId]?.en ?? axisId,
        min,
        max,
        step,
        default: def,
      };
    });
    return axes.sort((a, b) => (a.id === "wght" ? -1 : b.id === "wght" ? 1 : 0));
  }, [detail, variableMeta]);

  const axisValues = axisState && detail && axisState.fontId === detail.id ? axisState.values : {};
  const setAxisValue = (axisId: string, value: number) => {
    if (!detail) return;
    setAxisState({ fontId: detail.id, values: { ...axisValues, [axisId]: value } });
  };

  const familyCss = detail
    ? bundled
      ? `"${bundled.cssFamily}", ${bundled.fallback}`
      : detail.variable
        ? `"${detail.family} Variable", "${detail.family}", sans-serif`
        : `"${detail.family}", sans-serif`
    : "sans-serif";
  const italicOnly =
    Boolean(bundled?.italicOnly) ||
    Boolean(detail && detail.styles.length === 1 && detail.styles[0] === "italic");
  const isCjk = Boolean(detail && detail.subsets.some((s) => CJK_SUBSETS.includes(s)));

  const resolvedStaticWeight = detail
    ? (staticWeight ?? (detail.weights.includes(400) ? 400 : (detail.weights[0] ?? 400)))
    : 400;
  const resolvedItalic = italicOnly || staticItalic;

  const variation = runtimeAxes
    .map((axis) => `"${axis.id}" ${formatValue(axisValues[axis.id] ?? axis.default, axis.step)}`)
    .join(", ");
  const pkgName = detail
    ? detail.variable
      ? `@fontsource-variable/${detail.id}`
      : `@fontsource/${detail.id}`
    : "";

  const cssLine = detail
    ? runtimeAxes.length > 0
      ? `font-family: ${familyCss}; font-variation-settings: ${variation};`
      : `font-family: ${familyCss}; font-weight: ${resolvedStaticWeight};${resolvedItalic ? " font-style: italic;" : ""}`
    : "";
  const cssFull = detail
    ? runtimeAxes.length > 0
      ? `.specimen {\n  font-family: ${familyCss};\n  font-variation-settings: ${variation};\n}`
      : `.specimen {\n  font-family: ${familyCss};\n  font-weight: ${resolvedStaticWeight};${resolvedItalic ? "\n  font-style: italic;" : ""}\n}`
    : "";

  const installPm = detail
    ? [
        `npm install ${pkgName}`,
        `yarn add ${pkgName}`,
        `pnpm add ${pkgName}`,
        `bun add ${pkgName}`,
      ].join("\n")
    : "";

  const importSnippet = detail
    ? detail.variable
      ? runtimeAxes.length > 1
        ? `import "${pkgName}/full.css";`
        : `import "${pkgName}";`
      : italicOnly
        ? `import "${pkgName}";`
        : `import "${pkgName}/${resolvedStaticWeight}${resolvedItalic ? "-italic" : ""}.css";`
    : "";

  const tailwindSnippet = detail
    ? `/* src/index.css (Tailwind v4) */\n@theme {\n  --font-display: ${familyCss};\n}`
    : "";

  const cdnSnippet = detail
    ? `<link rel="stylesheet" href="https://cdn.jsdelivr.net/fontsource/css/${detail.id}${detail.variable ? ":vf" : ""}@${detail.npmVersion ?? detail.version ?? "latest"}/${runtimeAxes.length > 1 ? "full" : "index"}.min.css" />`
    : "";

  const poster = detail ? getPoster(detail) : null;
  const isPaper = poster?.bg === "#ffffff";
  const heroBg = isPaper ? "var(--tile-paper-bg)" : poster?.bg;
  const heroFg = isPaper ? "var(--tile-paper-fg)" : poster?.fg;
  const heroAccent = isPaper ? "var(--accent-text)" : poster?.accent;

  const glyphs =
    glyphGroup === "cjk" ? CJK_GLYPHS : glyphGroup === "num" ? NUM_PUNCT_GLYPHS : LATIN_GLYPHS;
  const glyphCodePoint = (selectedGlyph.codePointAt(0) ?? 65)
    .toString(16)
    .toUpperCase()
    .padStart(4, "0");

  const resetSpecimen = () => {
    setAxisState(null);
    setSize(48);
    setStaticWeight(null);
    setStaticItalic(false);
    setResetKey((k) => k + 1);
  };

  if (loading && !detail) {
    return (
      <div className="bg-bg">
        <div className="wrap py-10">
          <div className="space-y-4 rounded-[28px] bg-surface-2 p-8">
            <span className="skeleton h-6 w-[120px]" />
            <span className="skeleton h-16 w-[60%]" />
            <span className="skeleton h-5 w-[420px] max-w-full" />
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <span className="skeleton h-[440px] w-full rounded-[28px]" />
            <span className="skeleton h-[440px] w-full rounded-[28px]" />
          </div>
        </div>
      </div>
    );
  }

  if (!detail || !poster) {
    return (
      <div className="bg-bg">
        <div className="wrap py-20">
          <div className="mx-auto max-w-xl rounded-[28px] border-[1.5px] border-dashed border-line-strong bg-surface px-6 py-16 text-center">
            <p className="font-serif text-[52px] font-semibold italic leading-none text-accent-text">
              Aa?
            </p>
            <p className="mt-4 text-[19px] font-bold text-ink">没有找到字体「{id}」</p>
            <p className="mt-2 text-[14px] text-muted">
              它可能不在 Fontsource 目录中，或者网络暂时不可用。
            </p>
            <Link to="/fonts" className="btn btn-primary mt-7">
              返回字体库
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const displayZhName = zhMeta?.zhName ?? bundled?.zhName;
  const displayDesc =
    zhMeta?.summary ??
    bundled?.description ??
    "来自 Fontsource 的开源字体包，支持自托管、按需分片与版本锁定。";
  const shownSubsets = showAllSubsets ? detail.subsets : detail.subsets.slice(0, 18);

  return (
    <div className="bg-bg">
      {/* Poster hero */}
      <section
        className={`grain relative overflow-hidden ${isPaper ? "border-b border-line" : ""}`}
        style={{ background: heroBg, color: heroFg }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(currentColor 1px, transparent 1.3px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div
          aria-hidden="true"
          className="hollow-light pointer-events-none absolute -bottom-12 right-0 hidden select-none font-serif text-[280px] font-black italic leading-none opacity-20 lg:block"
          style={{ WebkitTextStrokeColor: "currentColor" }}
        >
          Aa
        </div>

        <div className="wrap relative z-10 pb-32 pt-8 lg:pb-36 lg:pt-10">
          <nav
            className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] opacity-70"
            aria-label="面包屑"
          >
            <Link to="/fonts" className="transition-opacity hover:opacity-100 hover:underline">
              字体库
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate opacity-80">{detail.family}</span>
          </nav>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
            <div className="min-w-0 max-w-[820px]">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  CATEGORY_LABELS[detail.category] ?? detail.category,
                  detail.variable ? "Variable" : "Static",
                  detail.license,
                  detail.type === "google" ? "Google Fonts" : "社区开源",
                  ...(displayZhName ? [displayZhName] : []),
                ].map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex h-7 items-center rounded-full px-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em]"
                    style={{
                      background: isPaper
                        ? "var(--surface-2)"
                        : "color-mix(in srgb, currentColor 13%, transparent)",
                      color: isPaper ? "var(--ink-soft)" : heroFg,
                      border: isPaper ? "1px solid var(--line)" : undefined,
                    }}
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <h1
                className="mt-5 break-words text-[40px] leading-[1.02] tracking-[-0.03em] sm:text-[64px] lg:text-[84px]"
                style={{
                  fontFamily: familyCss,
                  fontStyle: italicOnly ? "italic" : "normal",
                  fontWeight: italicOnly
                    ? 400
                    : runtimeAxes.length > 0
                      ? 600
                      : resolvedStaticWeight,
                  fontVariationSettings: variation || undefined,
                }}
              >
                {detail.family}
              </h1>
              <p className="mt-5 max-w-[600px] text-[15.5px] leading-[1.8] opacity-80">
                {displayDesc}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void heroCopy.copy(`pnpm add ${pkgName}`)}
                className="btn cursor-pointer"
                style={{
                  background: isPaper ? "var(--ink)" : heroFg,
                  color: isPaper ? "var(--bg)" : heroBg,
                }}
              >
                {heroCopy.copied ? <Check size={15} /> : <Copy size={14} />}
                {heroCopy.copied ? "已复制 pnpm 命令" : "复制安装命令"}
              </button>
              <a
                href={`https://www.npmjs.com/package/${pkgName}`}
                target="_blank"
                rel="noreferrer"
                className="btn"
                style={{
                  borderColor: isPaper
                    ? "var(--line-strong)"
                    : "color-mix(in srgb, currentColor 35%, transparent)",
                  color: heroFg,
                  background: isPaper
                    ? "var(--surface)"
                    : "color-mix(in srgb, currentColor 8%, transparent)",
                }}
              >
                npm
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Specimen overlapping the poster */}
      <div className="wrap relative z-20 -mt-24 pb-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <div className="overflow-hidden rounded-[28px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface shadow-[var(--shadow-float)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                    <Type size={15} />
                  </span>
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink">
                    Specimen <span className="text-faint">· 字体样张</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {runtimeAxes.length > 0 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setAxisState({ fontId: detail.id, values: randomAxisValues(runtimeAxes) })
                      }
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full bg-accent-soft px-2.5 text-[11.5px] font-semibold text-accent-text transition-colors hover:bg-accent hover:text-white"
                    >
                      <Sparkles size={12} />
                      随机
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={resetSpecimen}
                    aria-label="重置样张"
                    title="重置样张与字号"
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-line px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:border-[var(--ink)] hover:text-ink"
                  >
                    <RotateCcw size={11} />
                    重置
                  </button>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden whitespace-nowrap font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted sm:inline">
                      字号
                    </span>
                    <input
                      type="range"
                      min={20}
                      max={96}
                      step={1}
                      value={size}
                      onChange={(event) => setSize(Number(event.target.value))}
                      className="fs-range w-[96px]"
                      aria-label="样张字号"
                      style={{ "--fill": `${((size - 20) / 76) * 100}%` } as CSSProperties}
                    />
                    <span className="tabular w-10 whitespace-nowrap text-right font-mono text-[11.5px] font-bold text-ink">
                      {size}px
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 sm:p-4">
                <div
                  className="relative flex min-h-[300px] items-center overflow-hidden rounded-[22px] px-5 py-10 sm:px-9"
                  style={{
                    background: heroBg,
                    color: heroFg,
                    border: isPaper ? "1.5px solid var(--tile-paper-border)" : undefined,
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: "radial-gradient(currentColor 1px, transparent 1.3px)",
                      backgroundSize: "20px 20px",
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-8 -right-2 select-none font-serif text-[170px] font-black italic leading-none opacity-[0.1]"
                  >
                    Aa
                  </span>
                  {!previewReady && !previewFailed ? (
                    <div className="relative w-full space-y-3" aria-hidden="true">
                      <span className="skeleton h-10 w-[86%]" />
                      <span className="skeleton h-10 w-[62%]" />
                    </div>
                  ) : (
                    <div
                      key={`${detail.id}-${resetKey}`}
                      className="specimen-editable fade-swap relative w-full"
                      contentEditable
                      suppressContentEditableWarning
                      spellCheck={false}
                      role="textbox"
                      aria-label="可编辑的字体预览文字"
                      data-placeholder="输入任意文字…"
                      style={{
                        fontFamily: familyCss,
                        fontSize: `${size}px`,
                        lineHeight: 1.18,
                        fontStyle: resolvedItalic ? "italic" : "normal",
                        fontWeight: runtimeAxes.length > 0 ? undefined : resolvedStaticWeight,
                        fontVariationSettings: variation || undefined,
                        letterSpacing: detail.id === "inter" ? "-0.025em" : undefined,
                        color: heroFg,
                      }}
                    >
                      {defaultSample(detail)}
                    </div>
                  )}
                  {previewFailed ? (
                    <span className="absolute bottom-3 right-4 font-mono text-[10.5px] opacity-60">
                      预览字体加载失败，当前使用回退字体显示
                    </span>
                  ) : null}
                </div>
              </div>

              {runtimeAxes.length > 0 ? (
                <div className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-line px-5 py-5 sm:grid-cols-2 sm:px-7">
                  {runtimeAxes.map((axis) => {
                    const value = axisValues[axis.id] ?? axis.default;
                    const pct = ((value - axis.min) / (axis.max - axis.min)) * 100;
                    return (
                      <label key={axis.id} className="block">
                        <span className="mb-1 flex items-center justify-between gap-2 text-[12.5px]">
                          <span className="font-semibold text-ink-soft">
                            {axis.label}
                            <span className="ml-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wide text-faint">
                              {axis.id}
                            </span>
                          </span>
                          <span className="tabular rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-bold text-accent-text">
                            {formatValue(value, axis.step)}
                          </span>
                        </span>
                        <input
                          type="range"
                          className="fs-range"
                          min={axis.min}
                          max={axis.max}
                          step={axis.step}
                          value={value}
                          aria-label={`${axis.label} ${axis.id}`}
                          onChange={(event) => setAxisValue(axis.id, Number(event.target.value))}
                          style={{ "--fill": `${pct}%` } as CSSProperties}
                        />
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-4 sm:px-7">
                  <span className="mr-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">
                    字重 Weights
                  </span>
                  {detail.weights.map((weight) => {
                    const active = resolvedStaticWeight === weight;
                    return (
                      <button
                        key={weight}
                        type="button"
                        onClick={() => setStaticWeight(weight)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[12px] transition-colors ${
                          active
                            ? "border-transparent bg-[#171310] text-[#c9dd4b]"
                            : "border-line bg-surface-2 text-ink-soft hover:border-[var(--ink)]"
                        }`}
                        style={{ fontWeight: Math.min(weight, 900) }}
                      >
                        {weight}
                      </button>
                    );
                  })}
                  {detail.styles.includes("italic") && !italicOnly ? (
                    <button
                      type="button"
                      onClick={() => setStaticItalic((prev) => !prev)}
                      aria-pressed={staticItalic}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-[12px] italic transition-colors ${
                        staticItalic
                          ? "border-transparent bg-accent text-white"
                          : "border-line bg-surface-2 text-ink-soft hover:border-[var(--ink)]"
                      }`}
                    >
                      Italic
                    </button>
                  ) : italicOnly ? (
                    <span className="rounded-full bg-accent-soft px-3 py-1 text-[11.5px] italic text-accent-text">
                      仅斜体
                    </span>
                  ) : null}
                </div>
              )}

              <div className="flex items-center gap-3 bg-[#171310] px-5 py-3.5 sm:px-7">
                <span className="hidden font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#c9dd4b] sm:inline">
                  CSS
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#b8ab98]">
                  {cssLine}
                </code>
                <button
                  type="button"
                  onClick={() => void cssCopy.copy(cssFull)}
                  aria-label={cssCopy.copied ? "已复制 CSS" : "复制 CSS"}
                  className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#c9dd4b] px-3.5 font-mono text-[11px] font-bold text-[#171310] transition-colors hover:bg-[#dceb6e]"
                >
                  {cssCopy.copied ? <Check size={12} /> : <Copy size={12} />}
                  {cssCopy.copied ? "已复制" : "复制 CSS"}
                </button>
              </div>
            </div>

            {/* 字阶与字形检视 · Scale & Glyphs */}
            <div className="mt-6 rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[17px] font-bold text-ink">
                  字阶与字形检视{" "}
                  <span className="text-[12px] font-medium text-faint">Scale &amp; Glyphs</span>
                </h2>
                <div className="flex gap-1 rounded-full bg-surface-2 p-1">
                  <button
                    type="button"
                    onClick={() => setInspectTab("scale")}
                    className={`cursor-pointer rounded-full px-3.5 py-1 text-[12px] font-semibold transition-colors ${
                      inspectTab === "scale"
                        ? "bg-[#171310] text-[#c9dd4b]"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    字阶瀑布
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectTab("glyphs")}
                    className={`cursor-pointer rounded-full px-3.5 py-1 text-[12px] font-semibold transition-colors ${
                      inspectTab === "glyphs"
                        ? "bg-[#171310] text-[#c9dd4b]"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    字形放大镜
                  </button>
                </div>
              </div>

              {inspectTab === "scale" ? (
                <div className="mt-5 divide-y divide-line-soft border-t border-line-soft">
                  {SCALE_STEPS.map((step) => (
                    <button
                      key={step.size}
                      type="button"
                      onClick={() => setSize(step.size)}
                      className="group flex w-full cursor-pointer items-baseline gap-5 py-4 text-left transition-colors hover:bg-surface-2/60 sm:px-2"
                    >
                      <span className="w-[100px] shrink-0 font-mono text-[11px] font-bold text-faint group-hover:text-accent-text">
                        {step.size}px {step.role}
                      </span>
                      <span
                        className="min-w-0 truncate text-ink"
                        style={{
                          fontFamily: familyCss,
                          fontSize: `${step.size}px`,
                          lineHeight: 1.32,
                          fontStyle: resolvedItalic ? "italic" : "normal",
                          fontWeight: runtimeAxes.length > 0 ? undefined : resolvedStaticWeight,
                          fontVariationSettings: variation || undefined,
                        }}
                      >
                        {defaultSample(detail)}
                      </span>
                    </button>
                  ))}
                  <p className="pt-3 text-[12px] text-faint">
                    点击任意一行即可同步字号至上方样张区。
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {isCjk ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGlyphGroup("cjk");
                          setSelectedGlyph("永");
                        }}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                          glyphGroup === "cjk"
                            ? "bg-accent-soft text-accent-text"
                            : "bg-surface-2 text-muted hover:text-ink"
                        }`}
                      >
                        常用汉字
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setGlyphGroup("latin");
                        setSelectedGlyph("g");
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                        glyphGroup === "latin"
                          ? "bg-accent-soft text-accent-text"
                          : "bg-surface-2 text-muted hover:text-ink"
                      }`}
                    >
                      拉丁字母
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGlyphGroup("num");
                        setSelectedGlyph("8");
                      }}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                        glyphGroup === "num"
                          ? "bg-accent-soft text-accent-text"
                          : "bg-surface-2 text-muted hover:text-ink"
                      }`}
                    >
                      数字标点
                    </button>
                  </div>

                  <div className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)]">
                    <div className="flex flex-col items-center">
                      <div
                        className="relative flex aspect-square w-full max-w-[200px] items-center justify-center overflow-hidden rounded-[20px]"
                        style={{
                          background: heroBg,
                          color: heroFg,
                          border: isPaper ? "1.5px solid var(--tile-paper-border)" : undefined,
                        }}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-20"
                          style={{
                            backgroundImage: "radial-gradient(currentColor 1px, transparent 1.3px)",
                            backgroundSize: "16px 16px",
                          }}
                        />
                        <span
                          className="relative z-10 select-none text-[104px] leading-none"
                          style={{
                            fontFamily: familyCss,
                            fontStyle: resolvedItalic ? "italic" : "normal",
                            fontWeight: runtimeAxes.length > 0 ? undefined : resolvedStaticWeight,
                            fontVariationSettings: variation || undefined,
                          }}
                        >
                          {selectedGlyph}
                        </span>
                      </div>
                      <div className="mt-2.5 flex w-full max-w-[200px] items-center justify-between font-mono text-[11px] font-bold">
                        <span
                          style={{ color: isPaper ? "var(--ink)" : heroAccent }}
                          className="rounded-full bg-surface-2 px-2.5 py-0.5 text-ink"
                        >
                          U+{glyphCodePoint}
                        </span>
                        <span className="text-faint">&amp;#x{glyphCodePoint};</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 md:grid-cols-7 xl:grid-cols-9">
                      {glyphs.map((glyph) => {
                        const active = glyph === selectedGlyph;
                        return (
                          <button
                            key={glyph}
                            type="button"
                            onClick={() => setSelectedGlyph(glyph)}
                            onMouseEnter={() => setSelectedGlyph(glyph)}
                            className={`flex aspect-square cursor-pointer items-center justify-center rounded-xl border text-[20px] transition-colors ${
                              active
                                ? "border-transparent bg-[#171310] text-[#c9dd4b]"
                                : "border-line bg-surface-2/60 text-ink hover:border-[var(--ink)]"
                            }`}
                            style={{
                              fontFamily: familyCss,
                              fontStyle: resolvedItalic ? "italic" : "normal",
                              fontWeight: runtimeAxes.length > 0 ? undefined : resolvedStaticWeight,
                              fontVariationSettings: variation || undefined,
                            }}
                          >
                            {glyph}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2.5 text-[17px] font-bold text-ink">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c9dd4b] text-[#171310]">
                    <Layers size={15} />
                  </span>
                  元数据 <span className="text-[12px] font-medium text-faint">Metadata</span>
                </h2>
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-faint">
                  ID · {detail.id}
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-x-10 gap-y-3.5 text-[13.5px] sm:grid-cols-2">
                {[
                  ["分类", CATEGORY_LABELS[detail.category] ?? detail.category],
                  ["类型", detail.variable ? "可变字体 Variable" : "静态字体 Static"],
                  ["字重", detail.weights.join(" · ")],
                  ["样式", detail.styles.join(" / ")],
                  ["许可", detail.license],
                  ...(detail.version ? [["版本", detail.version]] : []),
                  ...(detail.lastModified ? [["最近更新", detail.lastModified]] : []),
                  ["来源", detail.type === "google" ? "Google Fonts" : "社区开源"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4 border-b border-line-soft pb-3"
                  >
                    <dt className="shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-faint">
                      {label}
                    </dt>
                    <dd className="break-words text-right font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5">
                <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-faint">
                  子集 Subsets
                  <span className="ml-1.5 text-accent-text">{detail.subsets.length}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {shownSubsets.map((subset) => (
                    <span
                      key={subset}
                      className="rounded-full bg-surface-2 px-2.5 py-1 font-mono text-[11px] font-medium text-muted"
                    >
                      {subset}
                    </span>
                  ))}
                  {detail.subsets.length > 18 ? (
                    <button
                      type="button"
                      onClick={() => setShowAllSubsets((prev) => !prev)}
                      className="cursor-pointer rounded-full border border-line bg-surface px-3 py-1 font-mono text-[11px] font-bold text-accent-text transition-colors hover:border-accent"
                    >
                      {showAllSubsets ? "收起" : `展开全部 +${detail.subsets.length - 18}`}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="min-w-0 space-y-5">
            <div className="rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2.5 text-[15px] font-bold text-ink">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                    <Package size={15} />
                  </span>
                  安装 <span className="text-[12px] font-medium text-faint">Install</span>
                </h2>
              </div>

              <div className="mt-4 flex gap-1 rounded-full bg-surface-2 p-1">
                {(
                  [
                    ["npm", "npm 接入"],
                    ["tailwind", "Tailwind v4"],
                    ["cdn", "CDN"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setInstallTab(key)}
                    className={`flex-1 cursor-pointer rounded-full py-1.5 text-[11.5px] font-semibold transition-colors ${
                      installTab === key
                        ? "bg-[#171310] text-[#c9dd4b]"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {installTab === "npm" ? (
                <>
                  <p className="mt-3 break-all rounded-full bg-[#171310] px-4 py-2.5 font-mono text-[12px] font-semibold text-[#c9dd4b]">
                    {pkgName}
                  </p>
                  <div className="mt-4">
                    <CodeBlock
                      code={installPm}
                      lang="sh"
                      pm
                      wrap
                      className="[&_pre]:text-[11.5px]"
                    />
                  </div>
                  <p className="mb-2 mt-5 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">
                    在入口文件中引入
                  </p>
                  <CodeBlock
                    code={importSnippet}
                    lang="jsx"
                    filename="src/main.ts"
                    wrap
                    className="[&_pre]:text-[11.5px]"
                  />
                </>
              ) : null}

              {installTab === "tailwind" ? (
                <div className="mt-4 space-y-3">
                  <CodeBlock
                    code={tailwindSnippet}
                    lang="css"
                    filename="src/index.css"
                    wrap
                    className="[&_pre]:text-[11.5px]"
                  />
                  <CodeBlock
                    code={cssFull}
                    lang="css"
                    filename="usage.css"
                    wrap
                    className="[&_pre]:text-[11.5px]"
                  />
                </div>
              ) : null}

              {installTab === "cdn" ? (
                <div className="mt-4 space-y-3">
                  <CodeBlock
                    code={cdnSnippet}
                    lang="html"
                    filename="index.html"
                    wrap
                    className="[&_pre]:text-[11.5px]"
                  />
                  <CodeBlock
                    code={cssFull}
                    lang="css"
                    filename="style.css"
                    wrap
                    className="[&_pre]:text-[11.5px]"
                  />
                </div>
              ) : null}

              <Link
                to="/docs/getting-started/install"
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-accent-text hover:underline"
              >
                阅读安装文档
              </Link>
            </div>

            <div className="tile-vermilion relative overflow-hidden rounded-[24px] p-6 text-white">
              <div
                aria-hidden="true"
                className="dot-grid-dark pointer-events-none absolute inset-0 opacity-30"
              />
              <span className="relative inline-flex font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#c9dd4b]">
                Fontsource Docs
              </span>
              <p className="relative mt-3 text-[19px] font-bold leading-snug">
                想了解可变轴、子集与预加载？
              </p>
              <p className="relative mt-2 text-[13.5px] leading-relaxed text-white/75">
                文档覆盖从安装到生产部署的完整流程。
              </p>
              <div className="relative mt-5 flex flex-wrap gap-2.5">
                <Link to="/docs" className="btn btn-light h-10 px-4 text-[13px]">
                  <BookOpen size={14} />
                  打开文档
                </Link>
                <Link to="/fonts" className="btn btn-outline-light h-10 px-4 text-[13px]">
                  更多字体
                </Link>
              </div>
            </div>

            <div className="rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface p-5 shadow-[var(--shadow-card)]">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-faint">
                外部链接 Links
              </p>
              <div className="mt-3 flex flex-col gap-2.5 text-[13.5px] font-semibold">
                <a
                  href={`https://www.npmjs.com/package/${pkgName}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-full border border-line px-4 py-2.5 text-ink-soft transition-colors hover:border-[var(--ink)] hover:text-ink"
                >
                  npm 包
                </a>
                <a
                  href={`https://cdn.jsdelivr.net/fontsource/css/${detail.id}${detail.variable ? ":vf" : ""}@latest/index.css`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-full border border-line px-4 py-2.5 text-ink-soft transition-colors hover:border-[var(--ink)] hover:text-ink"
                >
                  CDN CSS
                </a>
                {detail.source ? (
                  <a
                    href={detail.source}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-full border border-line px-4 py-2.5 text-ink-soft transition-colors hover:border-[var(--ink)] hover:text-ink"
                  >
                    源码仓库
                  </a>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
