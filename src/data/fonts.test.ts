import { describe, expect, it } from "vite-plus/test";
import { getPreviewFamily } from "../lib/fontLoader";
import { highlightCode } from "../lib/highlight";
import { getDefaultPreviewSample } from "../lib/previewText";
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

  it("picks script-appropriate preview text for CJK, regional, numeral, and shorthand fonts", () => {
    expect(
      getDefaultPreviewSample(
        {
          id: "noto-sans-sc",
          family: "Noto Sans SC",
          category: "sans-serif",
          subsets: ["chinese-simplified", "latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toBe("风起于青萍之末，字随心生。");

    expect(
      getDefaultPreviewSample(
        {
          id: "lxgw-wenkai-tc",
          family: "LXGW WenKai TC",
          category: "handwriting",
          subsets: ["chinese-traditional", "latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toBe("風起於青萍之末，字隨心生。");

    expect(
      getDefaultPreviewSample(
        {
          id: "noto-sans-jp",
          family: "Noto Sans JP",
          category: "sans-serif",
          subsets: ["japanese", "latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toBe("いろはにほへと ちりぬるを");

    expect(
      getDefaultPreviewSample(
        {
          id: "noto-sans-kr",
          family: "Noto Sans KR",
          category: "sans-serif",
          subsets: ["korean", "latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toBe("다람쥐 헌 쳇바퀴에 타고파");

    expect(
      getDefaultPreviewSample(
        {
          id: "noto-sans-arabic",
          family: "Noto Sans Arabic",
          category: "sans-serif",
          subsets: ["arabic"],
          defSubset: "arabic",
        },
        "short",
      ),
    ).toContain("نص");

    expect(
      getDefaultPreviewSample(
        {
          id: "sitara",
          family: "Sitara",
          category: "serif",
          subsets: ["devanagari", "latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toContain("अंतरिक्ष");

    expect(
      getDefaultPreviewSample(
        {
          id: "frb-cistercian",
          family: "FRB Cistercian",
          category: "display",
          subsets: ["latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toBe("1234 5678 90");

    expect(
      getDefaultPreviewSample(
        {
          id: "stenodisplay-classic",
          family: "Stenodisplay Classic",
          category: "display",
          subsets: ["latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toBe("Fontsource 2026");

    expect(
      getDefaultPreviewSample(
        {
          id: "material-icons",
          family: "Material Icons",
          category: "icons",
          subsets: ["latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toBe("home search settings star");

    expect(
      getDefaultPreviewSample(
        {
          id: "jetbrains-mono",
          family: "JetBrains Mono",
          category: "monospace",
          subsets: ["latin"],
          defSubset: "latin",
        },
        "short",
      ),
    ).toContain("const font");
  });
});
