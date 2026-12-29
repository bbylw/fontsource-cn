import { describe, expect, it } from "vite-plus/test";
import { getPreviewFamily } from "../lib/fontLoader";
import { highlightCode } from "../lib/highlight";
import { CHINESE_FONT_META } from "./fallbackFonts";
import { BUNDLED, BUNDLED_MAP, getPoster } from "./fonts";

describe("font catalog and syntax highlighter", () => {
  it("keeps BUNDLED_MAP aligned with BUNDLED", () => {
    expect(Object.keys(BUNDLED_MAP).length).toBe(BUNDLED.length);
    for (const font of BUNDLED) {
      expect(BUNDLED_MAP[font.id]).toBe(font);
    }
  });

  it("falls back safely in getPoster for unknown fonts", () => {
    const poster = getPoster({ id: "nonexistent-font-xyz", category: "serif" });
    expect(poster.bg).toBeTruthy();
    expect(poster.fg).toBeTruthy();
    expect(poster.label).toBe("Serif");
  });

  it("returns Variable family CSS names for variable fonts", () => {
    expect(getPreviewFamily({ id: "inter", family: "Inter", variable: true })).toBe(
      '"Inter Variable"',
    );
    expect(getPreviewFamily({ id: "custom-var-font", family: "Custom Sans", variable: true })).toBe(
      '"Custom Sans Variable", "Custom Sans"',
    );
    expect(getPreviewFamily({ id: "custom-static", family: "Custom Serif", variable: false })).toBe(
      '"Custom Serif"',
    );
  });

  it("ensures every CHINESE_FONT_META entry has complete metadata", () => {
    for (const [id, meta] of Object.entries(CHINESE_FONT_META)) {
      expect(meta.zhName.trim().length, `${id} missing zhName`).toBeGreaterThan(0);
      expect(meta.summary.trim().length, `${id} missing summary`).toBeGreaterThan(0);
      expect(meta.tags.length, `${id} missing tags`).toBeGreaterThan(0);
    }
  });

  it("highlights supported languages without throwing", () => {
    expect(() => highlightCode("pnpm add @fontsource-variable/inter", "sh")).not.toThrow();
    expect(() => highlightCode('import "@fontsource-variable/inter";', "js")).not.toThrow();
    expect(() => highlightCode('body { font-family: "Inter Variable"; }', "css")).not.toThrow();
    expect(() => highlightCode('<link rel="stylesheet" href="x.css" />', "html")).not.toThrow();
    expect(() => highlightCode('{"id": "inter", "variable": true}', "json")).not.toThrow();
    expect(() => highlightCode("plain text line", "txt")).not.toThrow();
  });
});
