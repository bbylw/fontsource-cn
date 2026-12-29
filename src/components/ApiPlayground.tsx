import { Check, Copy, LoaderCircle, Send } from "lucide-react";
import { useState } from "react";
import { runApiQuery } from "../lib/api";
import { useCopy } from "../lib/clipboard";
import { highlightCode } from "../lib/highlight";

const PRESETS = [
  { label: "查询字体", path: "/v1/fonts?id=cardo" },
  { label: "思源黑体", path: "/v1/fonts?id=noto-sans-sc" },
  { label: "可变轴", path: "/v1/variable/inter" },
  { label: "Registry 快照", path: "/v1/registry/revision" },
  { label: "npm 月下载", path: "/v1/stats/badge/npm-monthly" },
  { label: "jsDelivr 统计", path: "/v1/stats/badge/jsdelivr-monthly" },
];

interface QueryResult {
  status: number;
  ok: boolean;
  elapsedMs: number;
  bodyText: string;
}

export function ApiPlayground() {
  const [path, setPath] = useState(PRESETS[0].path);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const { copied, copy } = useCopy();

  const run = async (target?: string) => {
    const value = target ?? path;
    if (target) setPath(target);
    setLoading(true);
    const res = await runApiQuery(value);
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="my-8 overflow-hidden rounded-[24px] border-[1.5px] border-[var(--tile-paper-border)] bg-surface shadow-[var(--shadow-pop)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-accent-text">
            Try it · API Playground
          </p>
          <p className="mt-1.5 text-[13px] text-muted">
            请求会实时发送到{" "}
            <code className="font-mono text-[12px] text-ink">api.fontsource.org</code>
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.path}
              type="button"
              onClick={() => void run(preset.path)}
              className={`h-8 cursor-pointer rounded-full border px-3.5 text-[12px] font-semibold transition-colors ${
                path === preset.path
                  ? "border-transparent bg-[#c9dd4b] text-[#171310]"
                  : "border-line text-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form
        className="flex flex-col gap-2.5 border-b border-line px-5 py-4 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          void run();
        }}
      >
        <div className="flex h-12 min-w-0 flex-1 items-center rounded-full border-[1.5px] border-line-strong bg-surface-2 pl-4 pr-2 focus-within:border-accent-2">
          <span className="hidden shrink-0 font-mono text-[12.5px] text-faint md:inline">
            https://api.fontsource.org
          </span>
          <input
            value={path}
            onChange={(event) => setPath(event.target.value)}
            aria-label="API 路径"
            spellCheck={false}
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent px-1.5 font-mono text-[13px] text-ink outline-none"
          />
        </div>
        <button type="submit" className="btn btn-primary h-12 px-6" disabled={loading}>
          {loading ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={14} />}
          {loading ? "请求中…" : "发送请求"}
        </button>
      </form>

      {result ? (
        <div className="code-panel">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 text-[12px]">
            <span className="flex items-center gap-2 font-mono">
              <span
                className={`inline-flex h-5 items-center rounded-full px-2.5 font-semibold ${
                  result.ok ? "bg-emerald-400/15 text-emerald-300" : "bg-red-400/15 text-red-300"
                }`}
              >
                {result.status === 0
                  ? "NETWORK ERROR"
                  : `${result.status} ${result.ok ? "OK" : "ERROR"}`}
              </span>
              <span className="text-white/50">{result.elapsedMs} ms</span>
            </span>
            <button
              type="button"
              onClick={() => void copy(result.bodyText)}
              aria-label={copied ? "已复制 JSON" : "复制 JSON"}
              className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#c9dd4b] px-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#171310] transition-colors hover:bg-[#dceb6e]"
            >
              {copied ? <Check size={12} /> : <Copy size={11} />}
              {copied ? "已复制" : "复制 JSON"}
            </button>
          </div>
          <pre className="docs-scrollbar max-h-[340px] overflow-auto px-4 pb-4 pt-3 font-mono text-[12.5px] leading-[1.7] text-[#e6dccb]">
            <code>{highlightCode(result.bodyText, "json")}</code>
          </pre>
        </div>
      ) : (
        <div className="px-5 py-5 text-[13px] text-muted">
          点击「发送请求」查看实时响应——默认查询字体 <code className="doc-code">cardo</code>{" "}
          的元数据。
        </div>
      )}
    </div>
  );
}
