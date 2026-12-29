import { Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import { BUNDLED_MAP, type AxisDef, type BundledFont } from "../data/fonts";
import { useCopy } from "../lib/clipboard";

const PLAYGROUND_ORDER = ["fraunces", "recursive", "inter", "noto-serif-sc"];

const PLAYGROUND_SAMPLES: Record<string, string> = {
  fraunces: "Sphinx of black quartz",
  recursive: "Recursive in motion",
  inter: "Clarity in every curve",
  "noto-serif-sc": "字由心生，风骨自成",
};

const PLAYGROUND_FONTS = PLAYGROUND_ORDER.map((id) => BUNDLED_MAP[id]).filter(
  (font): font is BundledFont => Boolean(font),
);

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

function randomValues(font: BundledFont): Record<string, number> {
  const next: Record<string, number> = {};
  for (const axis of font.axes) {
    const low = axis.id === "wght" ? Math.max(axis.min, 300) : axis.min;
    const raw = low + Math.random() * (axis.max - low);
    const stepped = Math.round(raw / axis.step) * axis.step;
    next[axis.id] = Math.min(axis.max, Math.max(axis.min, Number(stepped.toFixed(2))));
  }
  return next;
}

export function AxisPlayground() {
  const [fontId, setFontId] = useState(PLAYGROUND_FONTS[0].id);
  const [valuesByFont, setValuesByFont] = useState<Record<string, Record<string, number>>>(() =>
    Object.fromEntries(PLAYGROUND_FONTS.map((font) => [font.id, defaultValues(font)])),
  );
  const [resetKey, setResetKey] = useState(0);
  const { copied, copy } = useCopy();

  const font = useMemo(
    () => PLAYGROUND_FONTS.find((item) => item.id === fontId) ?? PLAYGROUND_FONTS[0],
    [fontId],
  );
  const poster = font.poster;
  const isPaper = poster.bg === "#ffffff";
  const stageBg = isPaper ? "var(--tile-paper-bg)" : poster.bg;
  const stageFg = isPaper ? "var(--tile-paper-fg)" : poster.fg;
  const stageAccent = isPaper ? "var(--accent-text)" : poster.accent;
  const values = valuesByFont[font.id] ?? defaultValues(font);
  const variation = variationString(font, values);
  const familyStack = `"${font.cssFamily}", ${font.fallback}`;
  const isCjk = font.id === "noto-serif-sc";
  const rampWord = isCjk ? "字体" : "Variable";
  const rule = `.preview {\n  font-family: "${font.cssFamily}", ${font.fallback};\n  font-variation-settings: ${variation};\n}`;

  const setValues = (next: Record<string, number>) => {
    setValuesByFont((prev) => ({ ...prev, [font.id]: next }));
  };

  const setValue = (axis: AxisDef, value: number) => {
    setValues({ ...values, [axis.id]: value });
  };

  const weightAxis = font.axes.find((axis) => axis.id === "wght");

  return (
    <section className="grain relative overflow-hidden bg-[#171310] text-white">
      <div
        aria-hidden="true"
        className="dot-grid-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_80%_70%_at_70%_35%,#000_10%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/4 h-[520px] w-[760px] rounded-full bg-[radial-gradient(closest-side,rgba(244,201,93,0.26),transparent)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="hollow-light pointer-events-none absolute -left-6 bottom-10 hidden select-none text-[190px] font-black uppercase leading-none tracking-tighter lg:block"
      >
        Variable
      </div>

      <div className="wrap relative z-10 py-24 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-[#c9dd4b]">03 / Variable Fonts</p>
            <h2 className="mt-5 text-[32px] font-black leading-[1.05] tracking-tight sm:text-[48px] lg:text-[56px]">
              一款字体，
              <span
                className="font-serif font-semibold italic text-[#c9dd4b]"
                style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1' }}
              >
                无数种
              </span>
              性格。
            </h2>
            <p className="mt-4 max-w-[560px] text-[15.5px] leading-relaxed text-[#d6c8b4]">
              拖动坐标轴，实时感受可变字体的连续变化——无需加载多个字体文件，一个 WOFF2
              就能覆盖整个设计空间。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setValues(randomValues(font))}
              className="btn btn-lime h-11 text-[13.5px]"
            >
              <Sparkles size={15} />
              随机组合
            </button>
            <button
              type="button"
              onClick={() => {
                setValues(defaultValues(font));
                setResetKey((k) => k + 1);
              }}
              className="btn btn-ghost-light h-11 text-[13.5px]"
            >
              <RotateCcw size={14} />
              重置
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[350px_minmax(0,1fr)] lg:gap-12">
          {/* Controls */}
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-2" role="group" aria-label="选择可变字体">
              {PLAYGROUND_FONTS.map((item) => {
                const active = item.id === font.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFontId(item.id)}
                    aria-pressed={active}
                    className={`flex items-center justify-between gap-3 rounded-[18px] border-[1.5px] px-4 py-3 text-left transition-all duration-200 ${
                      active
                        ? "border-transparent bg-white text-[#171310] shadow-[var(--shadow-pop)]"
                        : "border-white/12 bg-white/[0.03] text-white/70 hover:border-white/35 hover:text-white"
                    }`}
                  >
                    <span
                      className="text-[23px] leading-none"
                      style={{
                        fontFamily: `"${item.cssFamily}", ${item.fallback}`,
                        fontStyle: item.id === "fraunces" ? "italic" : "normal",
                        fontWeight: 500,
                        fontVariationSettings: item.axes
                          .map((axis) => `"${axis.id}" ${axis.default}`)
                          .join(", "),
                      }}
                    >
                      {item.zhName ?? item.family}
                    </span>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
                        active ? "text-[#c8351f]" : "text-white/35"
                      }`}
                    >
                      {item.axes.length} axes
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#b5a896]">
                  坐标轴 Axes
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#c9dd4b]">
                  {font.zhName ?? font.family}
                </span>
              </div>
              <div className="mt-4 space-y-4">
                {font.axes.map((axis) => {
                  const value = values[axis.id] ?? axis.default;
                  const pct = ((value - axis.min) / (axis.max - axis.min)) * 100;
                  return (
                    <label key={axis.id} className="block">
                      <span className="mb-1 flex items-center justify-between gap-2 text-[12.5px]">
                        <span className="font-medium text-white/85">
                          {axis.label}
                          <span className="ml-1.5 font-mono text-[10.5px] uppercase tracking-wide text-white/40">
                            {axis.id}
                          </span>
                        </span>
                        <span className="tabular rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#c9dd4b]">
                          {formatValue(value, axis.step)}
                        </span>
                      </span>
                      <input
                        type="range"
                        className="fs-range fs-range-dark"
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
            </div>

            <div className="rounded-[20px] border border-white/10 bg-[#0f0d0b] p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8d8172]">
                  CSS Output
                </span>
                <button
                  type="button"
                  onClick={() => void copy(rule)}
                  aria-label={copied ? "已复制 CSS" : "复制 CSS"}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c9dd4b] text-[#171310] transition-colors hover:bg-[#dceb6e]"
                >
                  {copied ? <Check size={13} /> : <Copy size={12} />}
                </button>
              </div>
              <pre className="docs-scrollbar overflow-x-auto whitespace-pre-wrap break-words font-mono text-[11.5px] leading-[1.8] text-[#b8ab98]">
                <span className="text-[#ff9d6c]">font-family</span>
                {`: "${font.cssFamily}", ${font.fallback};\n`}
                <span className="text-[#ff9d6c]">font-variation-settings</span>
                {`: `}
                <span className="text-[#c9dd4b]">{variation}</span>;
              </pre>
            </div>
          </div>

          {/* Preview stage */}
          <div className="flex min-w-0 flex-col">
            <div
              className="relative flex min-h-[480px] flex-1 flex-col justify-between overflow-hidden rounded-[28px] p-6 shadow-[0_50px_100px_-44px_rgba(0,0,0,0.9)] sm:p-9"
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
                  backgroundSize: "22px 22px",
                }}
              />
              <div className="relative flex items-center justify-between gap-3">
                <span
                  className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: stageAccent }}
                >
                  {poster.label}
                </span>
                <span className="hidden font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] opacity-60 sm:inline">
                  点击文字可编辑 · 拖动滑杆
                </span>
              </div>

              <div
                key={`${font.id}-${resetKey}`}
                data-axis-stage
                contentEditable
                suppressContentEditableWarning
                spellCheck={false}
                role="textbox"
                aria-label="可编辑的可变字体预览文字"
                data-placeholder="输入任意文字…"
                className="specimen-editable fade-swap relative my-8 w-full text-center leading-[1.02]"
                style={{
                  fontFamily: familyStack,
                  fontVariationSettings: variation,
                  fontSize: "clamp(42px, 6vw, 102px)",
                  letterSpacing: font.id === "inter" ? "-0.035em" : undefined,
                  color: stageFg,
                }}
              >
                {PLAYGROUND_SAMPLES[font.id] ?? font.sample}
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-3 select-none font-serif text-[200px] font-black italic leading-none opacity-[0.1]"
                style={{ color: stageFg }}
              >
                {isCjk ? "字" : "Aa"}
              </span>

              {weightAxis ? (
                <div className="relative overflow-hidden rounded-2xl bg-black/20 px-4 py-3 backdrop-blur-sm">
                  <div className="flex items-baseline justify-between gap-1 overflow-hidden whitespace-nowrap">
                    {Array.from({ length: 9 }).map((_, index) => {
                      const weight = Math.round(
                        weightAxis.min + ((weightAxis.max - weightAxis.min) * index) / 8,
                      );
                      const rampValues = { ...values, wght: weight };
                      return (
                        <span
                          key={index}
                          className="leading-none"
                          style={{
                            fontFamily: familyStack,
                            fontVariationSettings: variationString(font, rampValues),
                            fontSize: "clamp(13px, 1.65vw, 21px)",
                            opacity: 0.3 + (index / 8) * 0.7,
                          }}
                        >
                          {rampWord}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            <p className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-white/35">
              <span>
                {font.zhName ?? font.family} · {font.axes.length}{" "}
                {font.axes.length > 1 ? "axes" : "axis"} · wght {weightAxis?.min ?? 400}–
                {weightAxis?.max ?? 400}
              </span>
              <span>由 @fontsource-variable/{font.id} 实时渲染</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
