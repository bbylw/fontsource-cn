import { BUNDLED_MAP } from "../data/fonts";

const loadedKeys = new Set<string>();
const pendingKeys = new Map<string, Promise<boolean>>();

export function getBundledFont(id: string) {
  return BUNDLED_MAP[id] ?? null;
}

export function getBundledFamily(id: string): string | null {
  return BUNDLED_MAP[id]?.cssFamily ?? null;
}

export function getPreviewFamily(font: { id: string; family: string; variable: boolean }): string {
  const bundled = BUNDLED_MAP[font.id];
  if (bundled) return `"${bundled.cssFamily}"`;
  return font.variable ? `"${font.family} Variable", "${font.family}"` : `"${font.family}"`;
}

export function loadPreviewStylesheet(
  id: string,
  variable: boolean,
  fullAxes = false,
): Promise<boolean> {
  if (BUNDLED_MAP[id]) return Promise.resolve(true);
  if (typeof document === "undefined") return Promise.resolve(false);

  const key = `${id}:${variable ? "vf" : "static"}:${fullAxes ? "full" : "index"}`;
  if (loadedKeys.has(key)) return Promise.resolve(true);
  const existing = pendingKeys.get(key);
  if (existing) return existing;

  const idPart = variable ? `${id}:vf` : id;
  const file = fullAxes ? "full.min.css" : "index.min.css";
  const href = `https://cdn.jsdelivr.net/fontsource/css/${idPart}@latest/${file}`;

  const promise = new Promise<boolean>((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.fsPreview = key;

    const finish = (ok: boolean) => {
      pendingKeys.delete(key);
      if (ok) loadedKeys.add(key);
      else link.remove();
      resolve(ok);
    };

    link.addEventListener("load", () => finish(true), { once: true });
    link.addEventListener("error", () => finish(false), { once: true });
    document.head.appendChild(link);
  });

  pendingKeys.set(key, promise);
  return promise;
}
