import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useCopy } from "../lib/clipboard";

const PM_LIST = ["pnpm", "npm", "yarn", "bun"] as const;
type PmKey = (typeof PM_LIST)[number];

function formatPmCommand(pkg: string, pm: PmKey): string {
  if (pm === "npm") return `npm install ${pkg}`;
  return `${pm} add ${pkg}`;
}

function extractPkg(command: string): string | null {
  const match = command.trim().match(/^(?:npm\s+install|pnpm\s+add|yarn\s+add|bun\s+add)\s+(\S+)$/);
  return match ? match[1] : null;
}

interface CommandBarProps {
  command: string;
  pkg?: string;
  tone?: "light" | "dark";
  className?: string;
}

export function CommandBar({ command, pkg, tone = "light", className = "" }: CommandBarProps) {
  const { copied, copy } = useCopy();
  const [pmIdx, setPmIdx] = useState(0);
  const dark = tone === "dark";

  const resolvedPkg = pkg ?? extractPkg(command);
  const pm = PM_LIST[pmIdx] ?? "pnpm";
  const displayed = resolvedPkg ? formatPmCommand(resolvedPkg, pm) : command;

  const cyclePm = () => {
    setPmIdx((prev) => (prev + 1) % PM_LIST.length);
  };

  return (
    <div
      className={`flex h-[54px] items-center gap-2.5 rounded-full border pl-4 pr-2.5 ${
        dark
          ? "border-white/15 bg-white/[0.07] text-white backdrop-blur"
          : "border-line-strong bg-surface text-ink shadow-[var(--shadow-card)]"
      } ${className}`}
    >
      {resolvedPkg ? (
        <button
          type="button"
          onClick={cyclePm}
          title="点击切换包管理器（pnpm / npm / yarn / bun）"
          aria-label={`当前包管理器 ${pm}，点击切换`}
          className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] transition-colors ${
            dark
              ? "bg-[#c9dd4b] text-[#171310] hover:bg-[#dceb6e]"
              : "bg-accent-soft text-accent-text hover:bg-accent hover:text-white"
          }`}
        >
          {pm}
        </button>
      ) : (
        <span
          className={`select-none pl-1 font-mono text-[14px] font-bold ${dark ? "text-[#c9dd4b]" : "text-accent-text"}`}
          aria-hidden="true"
        >
          $
        </span>
      )}
      <code className="min-w-0 flex-1 truncate font-mono text-[13px] font-medium tracking-tight sm:text-[13.5px]">
        {displayed}
      </code>
      <button
        type="button"
        onClick={() => void copy(displayed)}
        aria-label={copied ? "已复制命令" : "复制命令"}
        title={copied ? "已复制" : "复制命令"}
        className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
          dark
            ? "bg-white/10 text-white hover:bg-[#c9dd4b] hover:text-[#171310]"
            : "border border-line bg-surface-2 text-muted hover:border-accent hover:text-accent-text"
        }`}
      >
        {copied ? <Check size={14} /> : <Copy size={13} />}
      </button>
    </div>
  );
}
