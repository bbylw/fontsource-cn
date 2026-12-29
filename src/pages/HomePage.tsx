import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CloudOff,
  Copy,
  Gauge,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { AxisPlayground } from "../components/AxisPlayground";
import { CommandBar } from "../components/CommandBar";
import { Reveal } from "../components/Reveal";
import { Specimen } from "../components/Specimen";
import { DOC_PAGES } from "../data/docs";
import { INITIAL_STATS } from "../data/fallbackFonts";
import { BUNDLED_MAP, type BundledFont } from "../data/fonts";
import { fetchLiveStats } from "../lib/api";
import { useCopy } from "../lib/clipboard";
import { highlightCode } from "../lib/highlight";
import type { LiveStats } from "../types/fontsource";

const RIBBON_WORDS = [
  "Variable Fonts",
  "Self-hosted",
  "Open Source",
  "3,300+ Families",
  "Zero Third-party Requests",
  "WOFF2",
  "npm Ready",
  "Unicode Range",
  "Offline First",
];

const QUICK_STEPS = [
  {
    id: "install",
    label: "安装依赖",
    titleEn: "Install",
    desc: "选择字体包，用你喜欢的包管理器安装。可变包体积更小，字重连续覆盖。",
    code: [
      "npm install @fontsource-variable/open-sans",
      "yarn add @fontsource-variable/open-sans",
      "pnpm add @fontsource-variable/open-sans",
      "bun add @fontsource-variable/open-sans",
    ].join("\n"),
    lang: "sh",
    pm: true,
    filename: "terminal",
  },
  {
    id: "import",
    label: "引入字体",
    titleEn: "Import",
    desc: "在应用入口引入字体 CSS。生成的样式表使用 unicode-range，浏览器只会下载页面用到的字符集。",
    code: 'import "@fontsource-variable/open-sans";',
    lang: "jsx",
    pm: false,
    filename: "src/main.ts",
  },
  {
    id: "apply",
    label: "应用字体",
    titleEn: "Apply",
    desc: "可变字体的家族名通常带有 Variable 后缀。设置 font-weight，即可在完整范围内连续调节。",
    code: [
      "body {",
      '  font-family: "Open Sans Variable", sans-serif;',
      "  font-weight: 500;",
      "}",
    ].join("\n"),
    lang: "css",
    pm: false,
    filename: "src/style.css",
  },
];

const PM_LINES = ["npm", "yarn", "pnpm", "bun"];

const WALL_ORDER = [
  "fraunces",
  "inter",
  "jetbrains-mono",
  "smiley-sans",
  "noto-serif-sc",
  "space-grotesk",
  "playfair-display",
  "recursive",
  "ibm-plex-sans",
];

function useLandingStats(): LiveStats {
  const [stats, setStats] = useState<LiveStats>(INITIAL_STATS);
  useEffect(() => {
    let alive = true;
    void fetchLiveStats().then((next) => {
      if (alive) setStats(next);
    });
    return () => {
      alive = false;
    };
  }, []);
  return stats;
}

function CountUp({ value, className = "" }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = value.match(/^([\d,.]+)(.*)$/);
  const numeric = match ? Number(match[1].replace(/,/g, "")) : Number.NaN;
  const suffix = match ? match[2] : "";
  const decimals = match && match[1].includes(".") ? match[1].split(".")[1].length : 0;
  const animate =
    Number.isFinite(numeric) &&
    typeof IntersectionObserver !== "undefined" &&
    typeof window !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [display, setDisplay] = useState(() => (animate ? "0" : value));
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !animate) return;
    let frame = 0;
    const run = () => {
      if (started.current) return;
      started.current = true;
      const begin = performance.now();
      const duration = 1500;
      const tick = (now: number) => {
        const t = Math.min(1, (now - begin) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = numeric * eased;
        setDisplay(
          decimals > 0 ? current.toFixed(decimals) : Math.round(current).toLocaleString("en-US"),
        );
        if (t < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [animate, numeric, decimals]);

  return (
    <span ref={ref} className={className}>
      {display}
      {animate ? suffix : ""}
    </span>
  );
}

function WallCard({
  font,
  index,
  large = false,
  className = "",
}: {
  font: BundledFont;
  index: number;
  large?: boolean;
  className?: string;
}) {
  const poster = font.poster;
  const isPaper = poster.bg === "#ffffff";
  const style: CSSProperties = isPaper
    ? {
        background: "var(--tile-paper-bg)",
        color: "var(--tile-paper-fg)",
        border: "1.5px solid var(--tile-paper-border)",
      }
    : { background: poster.bg, color: poster.fg };
  const displayName = font.zhName ?? font.family;
  const familyStack = `"${font.cssFamily}", ${font.fallback}`;
  const baseSettings = font.axes.map((axis) => `"${axis.id}" ${axis.default}`).join(", ");

  if (large) {
    return (
      <Link
        to={`/fonts/${font.id}`}
        style={style}
        className={`tile-hover group relative flex flex-col justify-between overflow-hidden rounded-[28px] p-7 ring-1 ring-black/5 hover:shadow-[0_36px_70px_-34px_rgba(23,19,16,0.65)] dark:ring-white/15 sm:col-span-2 sm:row-span-2 sm:p-9 ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage: `radial-gradient(${poster.fg} 1px, transparent 1.3px)`,
            backgroundSize: "20px 20px",
          }}
        />
        <span
          aria-hidden="true"
          className="hollow-light pointer-events-none absolute -bottom-8 -right-3 select-none font-serif text-[210px] font-black italic leading-none"
        >
          Aa
        </span>
        <div className="relative flex items-center justify-between gap-4">
          <span
            className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]"
            style={{ color: poster.accent }}
          >
            {String(index + 1).padStart(2, "0")} — {poster.label}
          </span>
          <span className="orb h-10 w-10 bg-white/15 text-white group-hover:bg-[#c9dd4b] group-hover:text-[#171310]">
            <ArrowUpRight size={18} />
          </span>
        </div>

        <div className="relative mt-10">
          <p
            className="font-serif text-[clamp(54px,5.6vw,86px)] font-semibold italic leading-[0.95] tracking-[-0.03em]"
            style={{
              fontFamily: familyStack,
              fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1',
            }}
          >
            {font.family}
          </p>
          <p className="mt-4 max-w-[420px] text-[18px] leading-relaxed opacity-80">{font.sample}</p>
        </div>

        <div className="relative mt-8 flex flex-wrap items-center gap-2">
          {font.axes.map((axis) => (
            <span
              key={axis.id}
              className="rounded-full bg-white/15 px-3 py-1.5 font-mono text-[11px] font-semibold"
            >
              {axis.id} {axis.min}–{axis.max}
            </span>
          ))}
          <span
            className="rounded-full px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em]"
            style={{ background: poster.accent, color: "#171310" }}
          >
            Variable
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/fonts/${font.id}`}
      style={style}
      className={`tile-hover group relative flex min-h-[212px] flex-col justify-between overflow-hidden rounded-[22px] p-5 ring-1 ring-black/5 hover:shadow-[0_26px_50px_-28px_rgba(23,19,16,0.6)] dark:ring-white/15 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] opacity-65"
          style={{ color: isPaper ? "var(--accent-text)" : poster.accent }}
        >
          {String(index + 1).padStart(2, "0")} — {poster.label}
        </span>
        <span
          className="orb h-8 w-8"
          style={{
            background: isPaper
              ? "var(--ink)"
              : "color-mix(in srgb, currentColor 14%, transparent)",
            color: isPaper ? "var(--bg)" : poster.fg,
          }}
        >
          <ArrowUpRight size={15} />
        </span>
      </div>

      <div className="mt-4">
        <p
          className="leading-[1.05] tracking-tight"
          style={{
            fontFamily: familyStack,
            fontStyle: font.italicOnly ? "italic" : "normal",
            fontWeight: font.italicOnly ? 400 : 600,
            fontSize: displayName.length > 9 ? "24px" : "30px",
            fontVariationSettings: baseSettings || undefined,
          }}
        >
          {displayName}
        </p>
        <p
          className="mt-1.5 text-[13px] leading-snug opacity-70"
          style={{
            fontFamily: familyStack,
            fontStyle: font.italicOnly ? "italic" : "normal",
            fontWeight: 400,
          }}
        >
          {font.sample}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.12em] opacity-60">
        <span>{font.family}</span>
        <span>{font.variable ? "Variable" : "Static"}</span>
      </div>
    </Link>
  );
}

export function HomePage() {
  const stats = useLandingStats();
  const [stepIndex, setStepIndex] = useState(0);
  const [pmIndex, setPmIndex] = useState(0);
  const [resultWeight, setResultWeight] = useState(520);
  const [codeCopied, setCodeCopied] = useState(false);
  const { copy } = useCopy();

  const step = QUICK_STEPS[stepIndex];
  const pmTabs = useMemo(() => {
    if (!step.pm) return [];
    return step.code
      .split("\n")
      .map((line, index) => ({ label: PM_LINES[index] ?? `tab ${index}`, code: line.trim() }))
      .filter((tab) => tab.code);
  }, [step]);
  const activePm = pmTabs[Math.min(pmIndex, Math.max(pmTabs.length - 1, 0))];
  const activeCode = activePm ? activePm.code : step.code;

  const handleCopyCode = async () => {
    const ok = await copy(activeCode);
    if (ok) {
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 1600);
    }
  };

  const wallFonts = WALL_ORDER.map((id) => BUNDLED_MAP[id]).filter((font): font is BundledFont =>
    Boolean(font),
  );

  const statItems = [
    {
      value: stats.totalFonts.toLocaleString("en-US"),
      label: "款字体家族",
      labelEn: "Font families",
    },
    {
      value: stats.variableFonts.toLocaleString("en-US"),
      label: "款可变字体",
      labelEn: "Variable fonts",
    },
    { value: stats.npmMonthly, label: "npm 月度下载", labelEn: "npm downloads / mo" },
    {
      value: stats.jsdelivrMonthly,
      label: "jsDelivr 月度请求",
      labelEn: "jsDelivr requests / mo",
    },
  ];

  return (
    <div>
      {/* ================= Hero ================= */}
      <section className="grain relative overflow-hidden bg-[#171310] text-white">
        <div
          aria-hidden="true"
          className="bg-grid-dark pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_30%,#000_15%,transparent_78%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-48 -top-48 h-[760px] w-[760px] rounded-full bg-[radial-gradient(closest-side,rgba(244,201,93,0.30),transparent)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 bottom-[-12%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(255,122,77,0.26),transparent)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="hollow-light pointer-events-none absolute -right-8 top-20 hidden select-none font-serif text-[320px] font-black italic leading-none lg:block xl:text-[380px]"
        >
          Aa
        </div>

        <div className="wrap relative z-10 grid grid-cols-1 items-center gap-16 pb-20 pt-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-8 lg:pb-24 lg:pt-14">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#f8d98a]">
                <span className="pulse-dot" aria-hidden="true" />
                Open-source fonts as npm packages
              </span>
              <span className="sticker sticker-lime hidden rotate-[-3deg] sm:inline-flex">
                v6 · 自托管
              </span>
            </div>

            <h1 className="mt-7 text-[44px] font-black leading-[1.04] tracking-[-0.03em] sm:text-[60px] lg:text-[62px] xl:text-[78px]">
              开源字体，
              <br />
              装进{" "}
              <span
                className="inline-block pr-1 font-serif text-[1.16em] font-semibold italic leading-[0.78] text-[#c9dd4b]"
                style={{
                  fontFamily: '"Fraunces Variable", serif',
                  fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1',
                }}
              >
                npm
              </span>{" "}
              <span className="relative inline-block">
                依赖。
                <svg
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 h-3.5 w-full text-[#ff7a4d] sm:-bottom-2.5"
                  viewBox="0 0 220 14"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M4 10C46 4 104 2.5 216 7.5"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-8 max-w-[540px] text-[16.5px] leading-[1.85] text-[#d6c8b4] sm:text-[17.5px]">
              Fontsource 将 <strong className="font-semibold text-white">3,300+</strong>{" "}
              款开源字体打包为版本化的 npm
              包。与站点同源加载、按需分片、离线可用——更快、更私密，也更可控。
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/fonts" className="btn btn-light">
                浏览字体库
                <span className="btn-orb">
                  <ArrowRight size={15} />
                </span>
              </Link>
              <Link to="/docs" className="btn btn-outline-light">
                <BookOpen size={16} />
                阅读文档
              </Link>
            </div>

            <div className="mt-8 max-w-[470px]">
              <CommandBar tone="dark" command="npm install @fontsource-variable/inter" />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/45">
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c9dd4b]" />
                3,327 families
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff7a4d]" />
                956 variable
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f4c95d]" />0 third-party requests
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <Specimen />
          </div>
        </div>
      </section>

      {/* ================= Tilted ribbon marquee ================= */}
      <div className="relative overflow-hidden bg-[#171310] pb-12">
        <div className="relative -mx-6 -rotate-[1.6deg] bg-[#c8351f] py-4 text-white shadow-[0_26px_50px_-24px_rgba(0,0,0,0.7)] sm:py-5">
          <div
            className="marquee"
            style={{ "--marquee-duration": "34s" } as CSSProperties}
            aria-label="Variable fonts, self-hosted, open source, 3300+ families"
          >
            <div className="marquee-track items-center">
              {[0, 1].map((copyIndex) => (
                <div
                  key={copyIndex}
                  className="flex shrink-0 items-center"
                  aria-hidden={copyIndex === 1}
                >
                  {RIBBON_WORDS.map((word, index) => (
                    <span
                      key={`${copyIndex}-${word}`}
                      className="mx-5 flex items-center gap-5 whitespace-nowrap"
                    >
                      <span
                        className={
                          index % 3 === 0
                            ? "font-serif text-[27px] font-semibold italic leading-none sm:text-[30px]"
                            : index % 3 === 1
                              ? "text-[21px] font-extrabold uppercase leading-none tracking-tight sm:text-[24px]"
                              : "font-mono text-[16px] font-bold uppercase leading-none tracking-[0.12em] sm:text-[18px]"
                        }
                      >
                        {word}
                      </span>
                      <span className="text-[18px] leading-none text-[#c9dd4b]">✳</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================= Stats ================= */}
      <section
        className="relative overflow-hidden border-b border-line bg-bg"
        aria-label="Fontsource 数据"
      >
        <div className="wrap grid grid-cols-2 gap-y-10 py-14 lg:grid-cols-4 lg:py-16">
          {statItems.map((item, index) => (
            <div
              key={item.labelEn}
              className={`px-1 lg:px-8 ${index > 0 ? "lg:border-l lg:border-line-strong" : ""}`}
            >
              <div className="flex items-start gap-1.5">
                <CountUp
                  value={item.value}
                  className="font-serif text-[46px] font-semibold leading-[0.9] tracking-tight text-ink sm:text-[58px] lg:text-[62px]"
                />
                <span className="mt-0.5 font-serif text-[26px] font-bold leading-none text-[#ff7a4d]">
                  ✳
                </span>
              </div>
              <div className="mt-4 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-accent-text">
                {item.labelEn}
              </div>
              <div className="mt-1 text-[13.5px] text-muted">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= Why self-host ================= */}
      <section className="relative overflow-hidden border-b border-line bg-bg py-24 lg:py-28">
        <div className="wrap">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <Reveal>
              <p className="eyebrow">01 / Why Self-Host</p>
              <h2 className="mt-5 font-serif text-[34px] font-black leading-[1.08] tracking-tight text-ink sm:text-[48px] lg:text-[56px]">
                为什么选择
                <span className="relative inline-block text-accent-text">
                  自托管
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#c9dd4b]"
                  />
                </span>
                ？
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <div className="max-w-[440px] lg:justify-self-end">
                <p className="text-[15.5px] leading-[1.85] text-muted">
                  五个理由，来自 Fontsource
                  文档的第一章。把字体的控制权握在自己手里——这既是性能问题，也是工程问题。
                </p>
                <Link
                  to="/docs/getting-started/introduction"
                  className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-bold text-accent-text hover:underline"
                >
                  阅读文档原文
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-6">
            {/* 01 Performance — purple */}
            <Reveal className="h-full lg:col-span-4">
              <article className="tile-vermilion tile-hover group relative flex h-full flex-col overflow-hidden rounded-[26px] p-7 text-white hover:shadow-[0_34px_64px_-32px_rgba(200,53,31,0.55)] sm:p-8">
                <div
                  aria-hidden="true"
                  className="dot-grid-dark pointer-events-none absolute inset-0 opacity-30"
                />
                <div className="relative flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#c9dd4b]">
                    01 — Performance
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
                    <Gauge size={20} />
                  </span>
                </div>
                <h3 className="relative mt-6 text-[26px] font-bold tracking-tight">
                  性能
                  <span className="ml-2 text-[14px] font-medium text-white/55">Performance</span>
                </h3>
                <p className="relative mt-2.5 max-w-[520px] text-[14.5px] leading-relaxed text-white/75">
                  字体与站点同源加载，省去额外的 DNS
                  查询与连接握手。加速幅度取决于你的站点与加载方式，但每一步都更短。
                </p>
                <div className="relative mt-7 space-y-5 rounded-2xl bg-[#171310]/70 p-5">
                  <div>
                    <div className="flex items-center justify-between gap-3 font-mono text-[11px] font-semibold">
                      <span className="text-white/60">第三方字体服务</span>
                      <span className="text-white/40">DNS → TCP → TLS → 字体</span>
                    </div>
                    <div className="mt-2.5 flex gap-1" aria-hidden="true">
                      <span className="h-2.5 w-[13%] rounded-full bg-white/20" />
                      <span className="h-2.5 w-[13%] rounded-full bg-white/20" />
                      <span className="h-2.5 w-[13%] rounded-full bg-white/20" />
                      <span className="h-2.5 flex-1 rounded-full bg-white/20" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-3 font-mono text-[11px] font-semibold">
                      <span className="text-white">Fontsource 同源加载</span>
                      <span className="text-[#c9dd4b]">仅一次字体请求</span>
                    </div>
                    <div className="mt-2.5 flex gap-1" aria-hidden="true">
                      <span className="bar-grow h-2.5 w-full rounded-full bg-[#c9dd4b]" />
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 02 Version control — ink */}
            <Reveal delay={80} className="h-full lg:col-span-2">
              <article className="tile-ink tile-hover relative flex h-full flex-col overflow-hidden rounded-[26px] p-7 hover:shadow-[0_34px_64px_-32px_rgba(23,19,16,0.8)]">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#c9dd4b]">
                    02 — Version control
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-[#c9dd4b]">
                    <Lock size={19} />
                  </span>
                </div>
                <h3 className="mt-6 text-[24px] font-bold tracking-tight text-white">
                  版本控制
                  <span className="ml-2 text-[13px] font-medium text-white/45">
                    Version control
                  </span>
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-white/65">
                  像管理其他依赖一样管理字体。锁定包版本，就能精确控制站点何时采用字体的更新。
                </p>
                <div className="mt-auto pt-6">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 font-mono text-[11.5px] leading-[1.9]">
                    <div className="text-white/35">"dependencies": {"{"}</div>
                    <div className="pl-3 text-white/85">
                      "@fontsource-variable/inter":{" "}
                      <span className="font-semibold text-[#c9dd4b]">"^6.0.1"</span>
                    </div>
                    <div className="text-white/35">{"}"}</div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 03 Privacy — butter */}
            <Reveal className="h-full lg:col-span-2">
              <article className="tile-butter tile-hover relative flex h-full flex-col overflow-hidden rounded-[26px] p-7 hover:shadow-[0_34px_64px_-32px_rgba(200,53,31,0.35)]">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent-text">
                    03 — Privacy
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#c8351f] text-[#c9dd4b]">
                    <ShieldCheck size={19} />
                  </span>
                </div>
                <h3 className="mt-6 text-[24px] font-bold tracking-tight">
                  隐私
                  <span className="ml-2 text-[13px] font-medium opacity-50">Privacy</span>
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed opacity-75">
                  访客可以直接从你的站点加载字体，无需向任何第三方字体服务商发送请求。
                </p>
                <div className="mt-auto flex items-end gap-3 pt-6">
                  <span className="font-serif text-[92px] font-semibold leading-[0.75] tracking-tight">
                    0
                  </span>
                  <span className="pb-1 text-[13px] font-semibold leading-snug opacity-75">
                    次第三方请求
                    <br />
                    全部留在你自己的域名下
                  </span>
                </div>
              </article>
            </Reveal>

            {/* 04 Offline — paper */}
            <Reveal delay={80} className="h-full lg:col-span-2">
              <article className="tile-paper tile-hover relative flex h-full flex-col overflow-hidden rounded-[26px] p-7">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent-text">
                    04 — Offline
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent-text">
                    <CloudOff size={19} />
                  </span>
                </div>
                <h3 className="mt-6 text-[24px] font-bold tracking-tight">
                  离线可用
                  <span className="ml-2 text-[13px] font-medium text-muted">Offline</span>
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                  当应用缓存了字体文件与样式表之后，自托管字体在离线状态下同样可以正常工作。
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  <span className="rounded-full bg-[#171310] px-3.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#c9dd4b]">
                    PWA Ready
                  </span>
                  <span className="rounded-full border-[1.5px] border-current px-3.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em]">
                    Offline First
                  </span>
                  <span className="rounded-full border-[1.5px] border-current px-3.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] opacity-60">
                    Cache-friendly
                  </span>
                </div>
              </article>
            </Reveal>

            {/* 05 Additional fonts — coral */}
            <Reveal delay={160} className="h-full lg:col-span-2">
              <article className="tile-coral tile-hover relative flex h-full flex-col overflow-hidden rounded-[26px] p-7 hover:shadow-[0_34px_64px_-32px_rgba(255,107,61,0.6)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-6 select-none font-smiley text-[170px] leading-none text-[#1b0f08]/10"
                >
                  字
                </div>
                <div className="relative flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#1b0f08]/70">
                    05 — Additional Fonts
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1b0f08] text-[#ff7a4d]">
                    <Sparkles size={19} />
                  </span>
                </div>
                <h3 className="relative mt-6 text-[24px] font-bold tracking-tight">
                  更多字体
                  <span className="ml-2 text-[13px] font-medium text-[#1b0f08]/55">
                    Additional Fonts
                  </span>
                </h3>
                <p className="relative mt-2.5 text-[14px] leading-relaxed text-[#1b0f08]/80">
                  除了 Google Fonts，Fontsource 还分发来自其他项目的开源字体。
                </p>
                <div className="relative mt-auto flex items-end justify-between gap-3 pt-6">
                  <div className="flex flex-col gap-1.5 leading-none">
                    <span className="font-smiley text-[30px]">得意黑</span>
                    <span
                      className="text-[24px] font-extrabold"
                      style={{ fontFamily: '"Noto Serif SC Variable", serif' }}
                    >
                      思源宋体
                    </span>
                    <span
                      className="text-[21px] font-semibold"
                      style={{ fontFamily: '"Noto Sans SC Variable", sans-serif' }}
                    >
                      思源黑体
                    </span>
                  </div>
                  <span className="rounded-full border-[1.5px] border-[#1b0f08]/70 px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em]">
                    +3,300 more
                  </span>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= Quick start ================= */}
      <section className="relative overflow-hidden border-b border-line bg-surface py-24 lg:py-28">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="eyebrow">02 / Quick Start</p>
              <h2 className="mt-5 text-[32px] font-black leading-[1.06] tracking-tight text-ink sm:text-[48px] lg:text-[54px]">
                三步，把字体
                <span
                  className="font-serif font-semibold italic text-accent-text"
                  style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1' }}
                >
                  带进项目
                </span>
                。
              </h2>
              <p className="mt-4 max-w-[500px] text-[15.5px] leading-relaxed text-muted">
                以 Open Sans 为例——和 Fontsource 官方文档一样的流程。点击步骤，查看对应的代码。
              </p>
            </Reveal>
            <Reveal delay={80}>
              <Link to="/docs/getting-started/install" className="btn btn-secondary h-11">
                完整安装文档
                <span className="btn-orb">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
            <Reveal>
              <div className="space-y-3.5">
                {QUICK_STEPS.map((item, index) => {
                  const active = index === stepIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStepIndex(index)}
                      aria-pressed={active}
                      className={`group flex w-full items-start gap-5 rounded-[22px] border-[1.5px] p-5 text-left transition-all duration-300 sm:p-6 ${
                        active
                          ? "tile-ink -translate-y-0.5 border-transparent shadow-[var(--shadow-pop)] dark:border-[#3b3229]"
                          : "tile-paper hover:-translate-y-0.5"
                      }`}
                    >
                      <span
                        className={`font-serif text-[40px] font-semibold italic leading-none transition-colors ${
                          active ? "text-[#c9dd4b]" : "text-ink/25 group-hover:text-accent-text"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2.5">
                          <span
                            className={`text-[17px] font-bold ${active ? "text-white" : "text-ink"}`}
                          >
                            {item.label}
                          </span>
                          <span
                            className={`font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] ${
                              active ? "text-[#c9dd4b]" : "text-faint"
                            }`}
                          >
                            {item.titleEn}
                          </span>
                        </span>
                        <span
                          className={`mt-1.5 block text-[14px] leading-relaxed ${
                            active ? "text-white/70" : "text-muted"
                          }`}
                        >
                          {item.desc}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={18}
                        className={`mt-1 shrink-0 transition-all ${
                          active
                            ? "text-[#c9dd4b]"
                            : "text-faint group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-text"
                        }`}
                      />
                    </button>
                  );
                })}
                <p className="flex items-center gap-2.5 pt-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-faint">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff7a4d]" />
                  点击任一步骤切换右侧代码
                </p>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="relative">
                <div className="code-panel overflow-hidden rounded-[24px] border border-white/10 shadow-[0_40px_80px_-36px_rgba(23,19,16,0.75)]">
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-full bg-[#ff7a4d]" />
                      <span className="h-3 w-3 rounded-full bg-[#c9dd4b]" />
                      <span className="h-3 w-3 rounded-full bg-[#f4c95d]" />
                      <span className="ml-3 font-mono text-[11px] font-medium text-white/45">
                        {step.filename}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyCode()}
                      aria-label={codeCopied ? "已复制代码" : "复制代码"}
                      className="flex h-8 items-center gap-1.5 rounded-full bg-[#c9dd4b] px-3.5 font-mono text-[11px] font-bold text-[#171310] transition-colors hover:bg-[#dceb6e]"
                    >
                      {codeCopied ? <Check size={13} /> : <Copy size={12} />}
                      {codeCopied ? "已复制" : "复制"}
                    </button>
                  </div>
                  {pmTabs.length > 0 ? (
                    <div
                      role="tablist"
                      aria-label="包管理器"
                      className="flex items-center gap-1 border-b border-white/10 px-4 pt-2"
                    >
                      {pmTabs.map((tab, index) => {
                        const selected = index === Math.min(pmIndex, pmTabs.length - 1);
                        return (
                          <button
                            key={tab.label}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setPmIndex(index)}
                            className={`relative px-3 pb-2.5 pt-1 font-mono text-[12.5px] transition-colors ${
                              selected
                                ? "font-bold text-[#c9dd4b]"
                                : "font-medium text-white/45 hover:text-white"
                            }`}
                          >
                            {tab.label}
                            {selected ? (
                              <span className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-full bg-[#c9dd4b]" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                  <pre className="docs-scrollbar min-h-[118px] overflow-x-auto px-5 py-5 font-mono text-[13.5px] leading-[1.8]">
                    <code>{highlightCode(activeCode, step.lang)}</code>
                  </pre>
                </div>

                {/* Live result */}
                <div className="tile-butter relative mt-5 overflow-hidden rounded-[24px] p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 -top-8 select-none font-serif text-[130px] font-black italic leading-none text-ink/[0.06]"
                  >
                    Aa
                  </div>
                  <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <span className="flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      <span className="pulse-dot" aria-hidden="true" />
                      Live result · Open Sans Variable
                    </span>
                    <span className="rounded-full bg-[#171310] px-2.5 py-1 font-mono text-[11px] font-bold text-[#c9dd4b]">
                      wght {resultWeight}
                    </span>
                  </div>
                  <p
                    className="relative mt-4 text-[25px] leading-tight text-ink sm:text-[29px]"
                    style={{
                      fontFamily: '"Open Sans Variable", sans-serif',
                      fontVariationSettings: `"wght" ${resultWeight}`,
                    }}
                  >
                    The quick brown fox jumps over the lazy dog.
                  </p>
                  <p
                    className="relative mt-1 text-[17px] leading-snug text-ink/75"
                    style={{
                      fontFamily: '"Open Sans Variable", "Noto Sans SC Variable", sans-serif',
                      fontVariationSettings: `"wght" ${resultWeight}`,
                    }}
                  >
                    敏捷的棕色狐狸跳过了懒狗。
                  </p>
                  <label className="relative mt-5 flex items-center gap-3">
                    <span className="whitespace-nowrap font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/60">
                      拖动字重
                    </span>
                    <input
                      type="range"
                      min={300}
                      max={800}
                      step={1}
                      value={resultWeight}
                      onChange={(event) => setResultWeight(Number(event.target.value))}
                      className="fs-range flex-1"
                      aria-label="Open Sans 字重"
                      style={
                        {
                          "--fill": `${((resultWeight - 300) / 500) * 100}%`,
                          "--range-active": "var(--tile-butter-fg)",
                          "--range-track":
                            "color-mix(in srgb, var(--tile-butter-fg) 20%, transparent)",
                          "--range-thumb": "#ffffff",
                        } as CSSProperties
                      }
                    />
                    <span className="tabular w-9 text-right font-mono text-[12px] font-bold text-ink">
                      {resultWeight}
                    </span>
                  </label>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= Variable playground ================= */}
      <AxisPlayground />

      {/* ================= Foundry wall ================= */}
      <section className="relative overflow-hidden border-b border-line bg-bg py-24 lg:py-28">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="eyebrow">04 / Foundry Wall</p>
              <h2 className="mt-5 font-serif text-[32px] font-black leading-[1.08] tracking-tight text-ink sm:text-[48px] lg:text-[52px]">
                精选字体，
                <span
                  className="font-semibold italic text-accent-text"
                  style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1' }}
                >
                  即刻预览
                </span>
                。
              </h2>
              <p className="mt-4 max-w-[520px] text-[15.5px] leading-relaxed text-muted">
                每一张卡片都由真实的字体文件实时渲染。点击任意字体，查看可变轴、安装命令与 CSS
                用法。
              </p>
            </Reveal>
            <Reveal delay={80}>
              <Link to="/fonts" className="btn btn-secondary h-11">
                查看全部 {stats.totalFonts.toLocaleString("en-US")} 款字体
                <span className="btn-orb">
                  <ArrowRight size={15} />
                </span>
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {wallFonts.map((font, index) => (
              <Reveal
                key={font.id}
                delay={(index % 4) * 60}
                className={`h-full ${index === 0 ? "sm:col-span-2 sm:row-span-2" : ""}`}
              >
                <WallCard font={font} index={index} large={index === 0} className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= Docs cover ================= */}
      <section className="relative overflow-hidden border-b border-line bg-surface py-24 lg:py-28">
        <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-16">
          <Reveal>
            <p className="eyebrow">05 / Documentation</p>
            <h2 className="mt-5 font-serif text-[40px] font-black leading-[1.08] tracking-tight text-ink sm:text-[52px]">
              文档，
              <br />
              从入门到
              <span
                className="font-semibold italic text-accent-text"
                style={{ fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1' }}
              >
                生产
              </span>
              。
            </h2>
            <p className="mt-5 max-w-[460px] text-[15.5px] leading-[1.85] text-muted">
              基于 Fontsource 官方文档整理的中文指南：从第一次安装，到可变轴、子集、预加载、CDN
              与框架接入，一步步带你完成自托管。
            </p>
            <ul className="mt-7 space-y-3.5">
              {[
                `${DOC_PAGES.length} 篇结构化中文文档，覆盖入门、指南、API 与迁移`,
                "支持 Ctrl K 全文搜索与「本页目录」快速跳转",
                "每段代码都可一键复制，含 npm / yarn / pnpm / bun 切换",
              ].map((line) => (
                <li key={line} className="flex items-start gap-3 text-[14.5px] text-ink-soft">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#c9dd4b] text-[#171310]">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {line}
                </li>
              ))}
            </ul>
            <Link to="/docs" className="btn btn-primary mt-9">
              打开文档
              <span className="btn-orb">
                <ArrowRight size={15} />
              </span>
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative mx-auto w-full max-w-[580px] px-2 py-4">
              <div
                aria-hidden="true"
                className="tile-butter absolute inset-x-8 -bottom-1 top-8 rotate-[4deg] rounded-[28px]"
              />
              <div className="relative overflow-hidden rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface shadow-[var(--shadow-pop)] transition-transform duration-300 hover:-translate-y-1 hover:-rotate-[0.8deg]">
                <div className="flex items-center gap-2.5 border-b border-line px-5 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff7a4d]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#c9dd4b]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#f4c95d]" />
                  <span className="ml-2 hidden rounded-full bg-surface-2 px-3 py-1 font-mono text-[10.5px] text-muted sm:inline">
                    fontsource.org/docs/getting-started/install
                  </span>
                  <span className="ml-auto font-mono text-[10.5px] font-bold text-faint">
                    Ctrl K
                  </span>
                </div>
                <div className="grid grid-cols-[118px_minmax(0,1fr)] sm:grid-cols-[150px_minmax(0,1fr)]">
                  <div className="space-y-1 border-r border-line bg-surface-2 p-3">
                    <p className="px-2 pb-1 pt-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-faint">
                      Contents
                    </p>
                    {["简介", "安装字体", "可变字体", "独立子集", "字体显示", "CDN"].map(
                      (item, i) => (
                        <div
                          key={item}
                          className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium ${
                            i === 1 ? "bg-accent font-bold text-white" : "text-muted"
                          }`}
                        >
                          {item}
                        </div>
                      ),
                    )}
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-accent-text">
                      入门 › Installing Fonts
                    </p>
                    <p className="mt-1.5 font-serif text-[22px] font-black leading-tight text-ink">
                      安装字体
                      <span className="ml-2 font-serif text-[12px] font-medium italic text-faint">
                        Installing Fonts
                      </span>
                    </p>
                    <div className="mt-3 space-y-2">
                      <span className="block h-2 w-[94%] rounded-full bg-line" />
                      <span className="block h-2 w-[76%] rounded-full bg-line" />
                    </div>
                    <div className="mt-4 rounded-xl bg-[#171310] p-3.5 font-mono text-[10.5px] leading-[1.9]">
                      <div>
                        <span className="text-white/45">$ </span>
                        <span className="text-white">npm install </span>
                        <span className="text-[#c9dd4b]">@fontsource-variable/open-sans</span>
                      </div>
                      <div>
                        <span className="text-[#ff9d6c]">import</span>{" "}
                        <span className="text-[#c9dd4b]">"@fontsource-variable/open-sans"</span>
                        <span className="text-white/55">;</span>
                      </div>
                    </div>
                    <div className="mt-3 rounded-r-lg border-l-[3px] border-accent bg-accent-soft px-3 py-2 text-[11px] leading-relaxed text-ink-soft">
                      <strong className="font-bold text-accent-text">注意：</strong>
                      浏览器只会下载页面实际用到的字符集。
                    </div>
                  </div>
                </div>
              </div>
              <div className="sticker sticker-coral absolute -right-2 -top-3 rotate-[8deg] sm:right-2">
                Ctrl K 全文搜索
              </div>
              <div className="sticker sticker-white absolute -bottom-3 left-2 -rotate-[4deg] sm:left-6">
                {DOC_PAGES.length} 篇中文文档
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="bg-bg py-24 lg:py-28">
        <div className="wrap">
          <div className="grain tile-vermilion relative overflow-hidden rounded-[36px] px-6 py-16 text-white shadow-[0_44px_90px_-44px_rgba(200,53,31,0.6)] sm:px-12 lg:px-16 lg:py-20">
            <div
              aria-hidden="true"
              className="dot-grid-dark pointer-events-none absolute inset-0 opacity-30"
            />
            <div
              aria-hidden="true"
              className="hollow-light pointer-events-none absolute -bottom-12 -right-4 hidden select-none font-serif text-[260px] font-black italic leading-none lg:block"
            >
              npm
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-white/15 blur-3xl"
            />
            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <span className="sticker sticker-lime inline-flex rotate-[-2deg]">npm install</span>
                <h2 className="mt-6 text-[34px] font-black leading-[1.08] tracking-tight sm:text-[44px] lg:text-[48px]">
                  准备好自托管你的
                  <br className="hidden sm:block" />
                  下一款字体了吗？
                </h2>
                <p className="mt-4 max-w-[480px] text-[15.5px] leading-relaxed text-white/75">
                  一条命令，把 3,300+ 款开源字体带到你的项目里。免费、开源、版本可控。
                </p>
              </div>
              <div>
                <CommandBar tone="dark" command="npm install @fontsource-variable/inter" />
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link to="/fonts" className="btn btn-light">
                    浏览字体库
                    <span className="btn-orb">
                      <ArrowRight size={15} />
                    </span>
                  </Link>
                  <Link to="/docs" className="btn btn-outline-light">
                    <BookOpen size={16} />
                    阅读文档
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
