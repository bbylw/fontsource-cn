import { Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";
import { useCopy } from "../lib/clipboard";
import { highlightCode } from "../lib/highlight";

interface CodeBlockProps {
  code: string;
  lang?: string;
  pm?: boolean;
  filename?: string;
  className?: string;
  wrap?: boolean;
}

interface PmTab {
  id: string;
  label: string;
  code: string;
}

const PM_MATCHERS: { id: string; label: string; pattern: RegExp }[] = [
  { id: "npm", label: "npm", pattern: /^npm\s/ },
  { id: "yarn", label: "yarn", pattern: /^yarn\s/ },
  { id: "pnpm", label: "pnpm", pattern: /^pnpm\s/ },
  { id: "bun", label: "bun", pattern: /^bun\s/ },
];

function parsePmTabs(code: string): PmTab[] | null {
  const lines = code
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  const tabs: PmTab[] = [];
  for (const line of lines) {
    const matcher = PM_MATCHERS.find((item) => item.pattern.test(line));
    if (!matcher) return null;
    tabs.push({ id: matcher.id, label: matcher.label, code: line });
  }
  return tabs.length >= 2 ? tabs : null;
}

export function CodeBlock({
  code,
  lang = "sh",
  pm = false,
  filename,
  className = "",
  wrap = false,
}: CodeBlockProps) {
  const tabs = useMemo(() => (pm ? parsePmTabs(code) : null), [code, pm]);
  const [activeIndex, setActiveIndex] = useState(() => {
    if (!tabs) return 0;
    const pnpmIdx = tabs.findIndex((tab) => tab.id === "pnpm");
    return pnpmIdx >= 0 ? pnpmIdx : 0;
  });
  const { copied, copy } = useCopy();

  const safeIndex = tabs ? Math.min(activeIndex, tabs.length - 1) : 0;
  const activeTab = tabs ? tabs[safeIndex] : null;
  const activeCode = activeTab ? activeTab.code : code;
  const activeLang = activeTab ? "sh" : lang;

  return (
    <div className={`min-w-0 ${className}`}>
      {tabs ? (
        <div role="tablist" aria-label="包管理器" className="mb-2.5 flex flex-wrap gap-1.5">
          {tabs.map((tab, index) => {
            const selected = index === safeIndex;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveIndex(index)}
                className={`h-8 rounded-full border px-3.5 font-mono text-[11.5px] font-semibold transition-colors ${
                  selected
                    ? "border-transparent bg-[#171310] text-[#c9dd4b]"
                    : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="code-panel overflow-hidden rounded-[20px] border border-white/10 shadow-[0_24px_50px_-28px_rgba(23,19,16,0.6)]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#ff7a4d]" aria-hidden="true" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#c9dd4b]" aria-hidden="true" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f4c95d]" aria-hidden="true" />
            <span className="ml-2.5 truncate font-mono text-[11px] font-medium text-white/45">
              {filename ?? activeLang}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void copy(activeCode)}
            aria-label={copied ? "已复制代码" : "复制代码"}
            title={copied ? "已复制" : "复制代码"}
            className="flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-[#c9dd4b] px-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#171310] transition-colors hover:bg-[#dceb6e]"
          >
            {copied ? <Check size={12} /> : <Copy size={11} />}
            {copied ? "已复制" : "复制"}
          </button>
        </div>
        <pre
          className={`docs-scrollbar overflow-x-auto px-4 py-4 font-mono text-[13px] leading-[1.8] ${
            wrap ? "whitespace-pre-wrap break-words" : ""
          }`}
        >
          <code>{highlightCode(activeCode, activeLang)}</code>
        </pre>
      </div>
    </div>
  );
}
