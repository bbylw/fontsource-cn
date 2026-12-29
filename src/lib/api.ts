import { FALLBACK_FONTS, INITIAL_STATS } from "../data/fallbackFonts";
import { BUNDLED_MAP, toListItem } from "../data/fonts";
import type {
  FontDetail,
  FontListItem,
  LiveStats,
  VariableFontMetadata,
} from "../types/fontsource";

const API_BASE = "https://api.fontsource.org";

let allFontsCache: FontListItem[] | null = null;
let allFontsPending: Promise<{ fonts: FontListItem[]; live: boolean }> | null = null;
const detailCache = new Map<string, FontDetail | null>();
const variableCache = new Map<string, VariableFontMetadata | null>();

export async function fetchAllFonts(): Promise<{ fonts: FontListItem[]; live: boolean }> {
  if (allFontsCache) return { fonts: allFontsCache, live: true };
  if (allFontsPending) return allFontsPending;

  allFontsPending = (async () => {
    try {
      const res = await fetch(`${API_BASE}/v1/fonts`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as FontListItem[];
      if (Array.isArray(data) && data.length > 100) {
        allFontsCache = data;
        return { fonts: data, live: true };
      }
    } catch {
      // Offline or API unavailable: fall back to the bundled catalog.
    }
    allFontsPending = null;
    return { fonts: FALLBACK_FONTS, live: false };
  })();

  return allFontsPending;
}

function fallbackDetail(id: string): FontDetail | null {
  const bundled = BUNDLED_MAP[id];
  if (bundled) return { ...toListItem(bundled), version: bundled.version };
  const fallback = FALLBACK_FONTS.find((font) => font.id === id);
  if (fallback) return { ...fallback, version: "latest" };
  return null;
}

export async function fetchFontDetail(id: string): Promise<FontDetail | null> {
  if (detailCache.has(id)) return detailCache.get(id) ?? null;
  try {
    const res = await fetch(`${API_BASE}/v1/fonts/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as FontDetail;
    detailCache.set(id, data);
    return data;
  } catch {
    const fallback = fallbackDetail(id);
    if (fallback) detailCache.set(id, fallback);
    return fallback;
  }
}

export async function fetchVariableMeta(id: string): Promise<VariableFontMetadata | null> {
  if (variableCache.has(id)) return variableCache.get(id) ?? null;
  try {
    const res = await fetch(`${API_BASE}/v1/variable/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as VariableFontMetadata;
    if (data && data.axes && Object.keys(data.axes).length > 0) {
      variableCache.set(id, data);
      return data;
    }
  } catch {
    // Fall through to bundled axis definitions.
  }
  const bundled = BUNDLED_MAP[id];
  if (bundled && bundled.axes.length > 0) {
    const meta: VariableFontMetadata = {
      family: bundled.family,
      axes: Object.fromEntries(
        bundled.axes.map((axis) => [
          axis.id,
          {
            min: String(axis.min),
            max: String(axis.max),
            default: String(axis.default),
            step: String(axis.step),
          },
        ]),
      ),
    };
    variableCache.set(id, meta);
    return meta;
  }
  variableCache.set(id, null);
  return null;
}

function formatBadge(message: string, suffix = "+"): string {
  const match = message.match(/^([\d.]+)\s*([KMBT])/i);
  if (!match) return message.replace("/month", "");
  const value = Number(match[1]);
  const unit = match[2].toUpperCase();
  const rounded = value >= 100 ? Math.floor(value) : Math.floor(value * 10) / 10;
  return `${rounded}${unit}${suffix}`;
}

export async function fetchLiveStats(): Promise<LiveStats> {
  const stats: LiveStats = { ...INITIAL_STATS };
  const [badgeNpm, badgeCdn, catalog] = await Promise.allSettled([
    fetch(`${API_BASE}/v1/stats/badge/npm-monthly`).then((r) => (r.ok ? r.json() : null)),
    fetch(`${API_BASE}/v1/stats/badge/jsdelivr-monthly`).then((r) => (r.ok ? r.json() : null)),
    fetchAllFonts(),
  ]);

  if (badgeNpm.status === "fulfilled" && badgeNpm.value?.message) {
    stats.npmMonthly = formatBadge(String(badgeNpm.value.message));
  }
  if (badgeCdn.status === "fulfilled" && badgeCdn.value?.message) {
    stats.jsdelivrMonthly = formatBadge(String(badgeCdn.value.message));
  }
  if (catalog.status === "fulfilled" && catalog.value.live) {
    stats.totalFonts = catalog.value.fonts.length;
    stats.variableFonts = catalog.value.fonts.filter((font) => font.variable).length;
  }
  return stats;
}

export async function runApiQuery(path: string): Promise<{
  status: number;
  ok: boolean;
  elapsedMs: number;
  bodyText: string;
}> {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const started = performance.now();
  try {
    const res = await fetch(`${API_BASE}${normalized}`);
    const elapsedMs = Math.round(performance.now() - started);
    const text = await res.text();
    let bodyText = text;
    try {
      bodyText = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Keep raw text when the response is not JSON.
    }
    return { status: res.status, ok: res.ok, elapsedMs, bodyText };
  } catch (error) {
    const elapsedMs = Math.round(performance.now() - started);
    return {
      status: 0,
      ok: false,
      elapsedMs,
      bodyText: JSON.stringify(
        { error: error instanceof Error ? error.message : "网络请求失败" },
        null,
        2,
      ),
    };
  }
}
