import { Check, Copy, Pencil, RotateCcw, ShieldCheck, Terminal } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { BUNDLED, type AxisDef, type BundledFont } from "../data/fonts";
import { useCopy } from "../lib/clipboard";

const SPECIMEN_FONTS = BUNDLED.filter((font) => font.specimen);
const SAMPLE_SIZES = [24, 30, 38];

function defaultValues(font: BundledFont): Record<string, number> {
  return Object.fromEntries(font.axes.map((axis) => [axis.id, axis.default]));
}

function formatValue(value: number, step: number): string {
  if (Number.isInteger(value)) return String(value);
  const digits = step >= 0.1 ? 1 : 2;
  return String(Number(value.toFixed(digits)));
}

function variationString(font: BundledFont, values: Record<string, number>): string {
  return font.axes
    .map((axis) => `"${axis.id}" ${formatValue(values[axis.id] ?? axis.default, axis.step)}`)
    .join(", ");
}

function cssRule(font: BundledFont, values: Record<string, number>): string {
  const family = `"${font.cssFamily}", ${font.fallback}`;
  if (!font.variable || font.axes.length === 0) {
    return `font-family: ${family};`;
  }
  return `font-family: ${family};\n  font-variation-settings: ${variationString(font, values)};`;
}

function packageName(font: BundledFont): string {
  return font.variable ? `@fontsource-variable/${font.id}` : `@fontsource/${font.id}`;
}

function installCommand(font: BundledFont): string {
  return `pnpm add ${packageName(font)}`;
}

function heroSliders(font: BundledFont): AxisDef[] {
  const weight = font.axes.find((axis) => axis.id === "wght");
  const extra = font.axes.find((axis) => axis.id !== "wght");
  return [weight, extra].filter((axis): axis is AxisDef => Boolean(axis));
}

export function Specimen() {
  const [fontId, setFontId] = useState("fraunces");
  const [valuesByFont, setValuesByFont] = useState<Record<string, Record<string, number>>>(() =>
    Object.fromEntries(SPECIMEN_FONTS.map((font) => [font.id, defaultValues(font)])),
  );
  const [sizeIndex, setSizeIndex] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const { copied, copy } = useCopy();

  const font = useMemo(
    () => SPECIMEN_FONTS.find((item) => item.id === fontId) ?? SPECIMEN_FONTS[0],
    [fontId],
  );
  const fontIndex = SPECIMEN_FONTS.findIndex((item) => item.id === font.id);
  const poster = font.poster;
  const isPaper = poster.bg === "#ffffff";
  const stageBg = isPaper ? "var(--tile-paper-bg)" : poster.bg;
  const stageFg = isPaper ? "var(--tile-paper-fg)" : poster.fg;
  const stageAccent = isPaper ? "var(--accent-text)" : poster.accent;

  const values = valuesByFont[font.id] ?? defaultValues(font);
  const sliders = heroSliders(font);
  const settings =
    font.variable && font.axes.length > 0 ? variationString(font, values) : undefined;
  const rule = cssRule(font, values);
  const displayName = font.zhName ?? font.family;
  const familyStack = `"${font.cssFamily}", ${font.fallback}`;

  const setValue = (axis: AxisDef, value: number) => {
    setValuesByFont((prev) => ({
      ...prev,
      [font.id]: { ...(prev[font.id] ?? defaultValues(font)), [axis.id]: value },
    }));
  };

  const resetCurrent = () => {
    setValuesByFont((prev) => ({ ...prev, [font.id]: defaultValues(font) }));
    setSizeIndex(1);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="group/deck relative mx-auto w-full max-w-[560px]">
      {/* Back cards peeking out */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="tile-butter absolute -left-1 bottom-28 top-24 w-[72%] -rotate-[6deg] rounded-[30px] shadow-[var(--shadow-float)] transition-transform duration-500 group-hover/deck:-rotate-[9deg] sm:-left-4">
          <span className="absolute left-6 top-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink/55">
            CJK · 汉字
          </span>
          <span className="absolute bottom-2 left-5 font-serif text-[104px] font-black leading-none text-ink/90 sm:text-[140px]">
            字
          </span>
          <span className="absolute bottom-5 right-6 hidden font-mono text-[10px] font-bold text-ink/55 sm:block">
            9,000+ glyphs
          </span>
        </div>
        <div className="tile-coral absolute -right-1 top-16 h-[52%] w-[66%] rotate-[6deg] rounded-[30px] shadow-[var(--shadow-float)] transition-transform duration-500 group-hover/deck:rotate-[9deg] sm:-right-4">
          <span className="absolute right-6 top-5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1b0f08]/65">
            Latin · 拉丁
          </span>
          <span className="absolute bottom-0 right-4 font-serif text-[112px] font-black italic leading-none text-[#1b0f08] sm:text-[150px]">
            Aa
          </span>
        </div>
      </div>

      {/* Front specimen card */}
      <div className="relative z-10 mx-auto w-[90%] sm:w-[88%]">
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-surface shadow-[0_60px_110px_-44px_rgba(0,0,0,0.9)]">
          <div className="flex items-center justify-between gap-2 px-5 pb-2 pt-3.5">
            <div className="flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted">
              <span className="pulse-dot" aria-hidden="true" />
              Live Specimen
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetCurrent}
                title="重置样张与滑杆"
                aria-label="重置样张与滑杆"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <RotateCcw size={13} />
              </button>
              <div
                className="flex items-center gap-0.5 rounded-full bg-surface-2 p-0.5"
                role="group"
                aria-label="预览字号"
              >
                {SAMPLE_SIZES.map((size, index) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSizeIndex(index)}
                    aria-pressed={sizeIndex === index}
                    aria-label={`预览字号 ${size}px`}
                    className={`h-7 w-8 cursor-pointer rounded-full text-[11.5px] font-bold transition-colors ${
                      sizeIndex === index ? "bg-ink text-bg" : "text-muted hover:text-ink"
                    }`}
                  >
                    {["S", "M", "L"][index]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            key={font.id}
            className="fade-swap relative mx-3 min-h-[252px] overflow-hidden rounded-[20px] px-6 py-5 sm:px-7"
            style={{
              background: stageBg,
              color: stageFg,
              border: isPaper ? "1.5px solid var(--tile-paper-border)" : undefined,
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage: `radial-gradient(currentColor 1px, transparent 1.3px)`,
                backgroundSize: "18px 18px",
              }}
            />
            <div className="relative flex items-center justify-between gap-3">
              <span
                className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: stageAccent }}
              >
                {poster.label}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-60">
                {String(fontIndex + 1).padStart(2, "0")} /{" "}
                {String(SPECIMEN_FONTS.length).padStart(2, "0")}
              </span>
            </div>

            <div
              className={`relative mt-2 font-serif font-semibold leading-none tracking-tight ${
                displayName.length > 9 ? "text-[28px] sm:text-[34px]" : "text-[34px] sm:text-[42px]"
              }`}
              style={{
                fontFamily: familyStack,
                fontStyle: font.id === "fraunces" || font.italicOnly ? "italic" : "normal",
                fontWeight: font.italicOnly ? 400 : undefined,
                fontVariationSettings: settings,
                color: stageFg,
              }}
            >
              {displayName}
            </div>

            <div
              key={`${font.id}-${sizeIndex}-${resetKey}`}
              className="specimen-editable fade-swap relative mt-4 max-w-[94%]"
              contentEditable
              suppressContentEditableWarning
              spellCheck={false}
              role="textbox"
              aria-label="可编辑的字体预览文字"
              data-placeholder="输入任意文字…"
              style={{
                fontFamily: familyStack,
                fontSize: `${SAMPLE_SIZES[sizeIndex]}px`,
                lineHeight: 1.24,
                fontStyle: font.italicOnly ? "italic" : "normal",
                fontWeight: font.variable ? undefined : 400,
                fontVariationSettings: settings,
                letterSpacing: font.id === "inter" ? "-0.025em" : undefined,
              }}
            >
              {font.sample}
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-9 -right-2 select-none font-serif text-[150px] font-black italic leading-none opacity-[0.1]"
              style={{ color: stageFg }}
            >
              Aa
            </span>
            <div className="relative mt-5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] opacity-65">
              <Pencil size={11} />
              点击文字可编辑
            </div>
          </div>

          {sliders.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-2.5 px-6 py-4 sm:grid-cols-2">
              {sliders.map((axis) => {
                const value = values[axis.id] ?? axis.default;
                const pct = ((value - axis.min) / (axis.max - axis.min)) * 100;
                return (
                  <label key={axis.id} className="block">
                    <span className="mb-0.5 flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="font-semibold text-ink-soft">
                        {axis.label}
                        <span className="ml-1.5 font-mono text-[10px] uppercase tracking-wide text-faint">
                          {axis.id}
                        </span>
                      </span>
                      <span className="tabular rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] font-bold text-accent-text">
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
                      onChange={(event) => setValue(axis, Number(event.target.value))}
                      style={{ "--fill": `${pct}%` } as CSSProperties}
                    />
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-4 text-[12px] font-medium text-muted">
              静态字体 · 固定字重 400 · 斜体
            </div>
          )}

          <div className="flex items-center gap-2.5 border-t border-line bg-surface-2 px-5 py-3">
            <Terminal size={13} className="shrink-0 text-accent-text" aria-hidden="true" />
            <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted">{rule}</code>
            <button
              type="button"
              onClick={() => void copy(rule)}
              aria-label={copied ? "已复制 CSS" : "复制 CSS"}
              className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-[11px] font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent-text"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? "已复制" : "复制 CSS"}
            </button>
          </div>
        </div>
      </div>

      {/* Stickers */}
      <div className="sticker sticker-lime absolute -top-3 right-0 z-20 hidden rotate-[6deg] sm:inline-flex">
        WOFF2 · 100% Self-hosted
      </div>
      <div className="sticker sticker-white absolute -left-4 top-[46%] z-20 hidden -rotate-[5deg] items-center sm:inline-flex">
        <ShieldCheck size={12} />0 Third-party requests
      </div>

      {/* Font switcher — every chip is a tiny specimen */}
      <div
        className="relative z-10 mt-9 flex flex-wrap items-center justify-center gap-1.5"
        role="group"
        aria-label="选择预览字体"
      >
        {SPECIMEN_FONTS.map((item) => {
          const active = item.id === font.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFontId(item.id)}
              aria-pressed={active}
              className={`cursor-pointer rounded-full border-[1.5px] px-3.5 py-1.5 text-[13.5px] leading-none transition-all duration-200 ${
                active
                  ? "border-white bg-white text-[#171310] shadow-[0_0_0_3px_rgba(201,221,75,0.9)]"
                  : "border-white/20 text-white/70 hover:border-white/60 hover:text-white"
              }`}
              style={{
                fontFamily: familyStackFor(item),
                fontStyle: item.italicOnly ? "italic" : "normal",
                fontWeight: item.italicOnly ? 400 : 500,
                fontVariationSettings: item.variable
                  ? item.axes.map((axis) => `"${axis.id}" ${axis.default}`).join(", ")
                  : undefined,
              }}
            >
              {item.zhName ?? item.family}
            </button>
          );
        })}
      </div>
      <div className="relative z-10 mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center font-mono text-[10.5px] tracking-wide text-white/45">
        <span>{installCommand(font)}</span>
        <span aria-hidden="true">·</span>
        <Link
          to={`/fonts/${font.id}`}
          className="font-semibold text-[#c9dd4b] underline decoration-[#c9dd4b]/40 underline-offset-4 transition-colors hover:decoration-[#c9dd4b]"
        >
          查看详情
        </Link>
      </div>
    </div>
  );
}

function familyStackFor(font: BundledFont): string {
  return `"${font.cssFamily}", ${font.fallback}`;
}
