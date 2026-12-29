import { Heart, Moon, Search, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useTheme } from "../lib/theme";
import { Logo } from "./Logo";

export function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function NavItem({
  to,
  label,
  active,
  dark,
}: {
  to: string;
  label: string;
  active: boolean;
  dark: boolean;
}) {
  const base =
    "relative flex h-9 items-center rounded-full px-3.5 text-[14px] transition-colors sm:px-4";
  const state = active
    ? dark
      ? "font-bold text-[#c9dd4b]"
      : "bg-accent-soft font-bold text-accent-text"
    : dark
      ? "font-medium text-white/70 hover:bg-white/10 hover:text-white"
      : "font-medium text-ink-soft hover:bg-hover-surface hover:text-ink";
  return (
    <Link to={to} aria-current={active ? "page" : undefined} className={`${base} ${state}`}>
      {label}
      {active ? (
        <span
          aria-hidden="true"
          className={`absolute bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${dark ? "bg-[#c9dd4b]" : "bg-accent-text"}`}
        />
      ) : null}
    </Link>
  );
}

interface HeaderProps {
  onOpenSearch?: () => void;
}

export function Header({ onOpenSearch }: HeaderProps) {
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const hasDarkHero = pathname === "/" || pathname === "/fonts" || pathname === "/docs";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!hasDarkHero) return;
    let frame = 0;
    const update = () => setScrolled(window.scrollY > 40);
    frame = window.requestAnimationFrame(update);
    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [hasDarkHero, pathname]);

  const dark = hasDarkHero && !scrolled;
  const isFonts = pathname.startsWith("/fonts");
  const isDocs = pathname.startsWith("/docs");

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        dark ? "surface-dark bg-[#171310] text-white" : "border-b border-line bg-surface text-ink"
      }`}
    >
      <div className="wrap flex h-[68px] items-center justify-between gap-3">
        <Link
          to="/"
          aria-label="Fontsource 首页"
          className="flex shrink-0 items-center transition-opacity hover:opacity-80"
        >
          <Logo className="hidden h-[30px] w-auto sm:block" />
          <Logo compact className="h-[30px] w-auto sm:hidden" />
        </Link>

        <div className="flex items-center gap-0.5 sm:gap-1.5">
          <nav aria-label="主导航" className="flex items-center gap-0.5 sm:gap-1">
            <NavItem to="/fonts" label="字体" active={isFonts} dark={dark} />
            <NavItem to="/docs" label="文档" active={isDocs} dark={dark} />
            <a
              href="https://fontsource.org/newsletter"
              target="_blank"
              rel="noreferrer"
              className={`hidden h-9 items-center rounded-full px-3.5 text-[14px] font-medium transition-colors active:opacity-75 sm:flex sm:px-4 ${
                dark
                  ? "text-white/70 hover:bg-white/10 hover:text-white"
                  : "text-ink-soft hover:bg-hover-surface hover:text-ink"
              }`}
            >
              简报
            </a>
          </nav>
          <span
            aria-hidden="true"
            className={`mx-1 hidden h-5 w-px sm:block ${dark ? "bg-white/15" : "bg-line"}`}
          />
          {onOpenSearch ? (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="全局搜索（Ctrl+K）"
              title="搜索字体与文档（Ctrl+K）"
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border text-[13px] transition-colors ${
                dark
                  ? "border-white/15 bg-white/[0.06] text-white/75 hover:border-white/40 hover:text-white"
                  : "border-line bg-surface-2 text-muted hover:border-[var(--ink)] hover:text-ink"
              } w-9 justify-center md:w-auto md:px-3.5`}
            >
              <Search size={14} className="shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">搜索</span>
              <span className={`kbd hidden md:inline-flex ${dark ? "kbd-on-dark" : ""}`}>⌘K</span>
            </button>
          ) : null}
          <Link
            to="/fonts"
            className={`btn hidden h-9 px-4 text-[13px] lg:inline-flex ${dark ? "btn-lime" : "btn-primary"}`}
          >
            浏览字体
          </Link>
          <button
            type="button"
            className={`icon-btn ${dark ? "icon-btn-on-dark" : ""}`}
            onClick={toggle}
            aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
            title="切换主题"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <a
            className={`icon-btn ${dark ? "icon-btn-on-dark" : ""}`}
            href="https://github.com/fontsource/fontsource"
            target="_blank"
            rel="noreferrer"
            aria-label="Fontsource GitHub 仓库"
            title="GitHub"
          >
            <GitHubIcon size={18} />
          </a>
          <a
            className={`icon-btn hidden sm:inline-flex ${dark ? "icon-btn-on-dark" : ""}`}
            href="https://fontsource.org/support"
            target="_blank"
            rel="noreferrer"
            aria-label="支持 Fontsource"
            title="支持 Fontsource"
          >
            <Heart size={17} />
          </a>
        </div>
      </div>
    </header>
  );
}
