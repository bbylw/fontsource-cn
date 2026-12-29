import { Check, Copy } from "lucide-react";
import { useCopy } from "../lib/clipboard";

interface CommandBarProps {
  command: string;
  tone?: "light" | "dark";
  className?: string;
}

export function CommandBar({ command, tone = "light", className = "" }: CommandBarProps) {
  const { copied, copy } = useCopy();
  const dark = tone === "dark";

  return (
    <div
      className={`flex h-[54px] items-center gap-3 rounded-full border px-5 ${
        dark
          ? "border-white/15 bg-white/[0.07] text-white backdrop-blur"
          : "border-line-strong bg-surface text-ink shadow-[var(--shadow-card)]"
      } ${className}`}
    >
      <span
        className={`select-none font-mono text-[14px] font-bold ${dark ? "text-[#c9dd4b]" : "text-accent-text"}`}
        aria-hidden="true"
      >
        $
      </span>
      <code className="min-w-0 flex-1 truncate font-mono text-[13px] font-medium tracking-tight sm:text-[13.5px]">
        {command}
      </code>
      <button
        type="button"
        onClick={() => void copy(command)}
        aria-label={copied ? "已复制命令" : "复制命令"}
        title={copied ? "已复制" : "复制命令"}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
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
