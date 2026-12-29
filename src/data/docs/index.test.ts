import { describe, expect, it } from "vite-plus/test";
import {
  DOC_PAGES,
  DOC_SECTIONS,
  docToMarkdown,
  getDocByPath,
  getDocHeadings,
  searchDocs,
} from "./index";

describe("docs registry and helpers", () => {
  it("resolves every section entry path", () => {
    for (const section of DOC_SECTIONS) {
      const doc = getDocByPath(section.entry);
      expect(doc).toBeDefined();
      expect(doc?.section).toBe(section.id);
    }
  });

  it("has valid internal /docs/ markdown links across all pages", () => {
    const validPaths = new Set(DOC_PAGES.map((p) => p.path));
    const validSections = new Set<string>(DOC_SECTIONS.map((s) => s.id));
    const internalLinkRegex = /\]\(\/docs\/([^)#?\s]+)/g;

    for (const doc of DOC_PAGES) {
      const md = docToMarkdown(doc);
      for (const match of md.matchAll(internalLinkRegex)) {
        const target = match[1].replace(/\/+$/, "");
        expect(
          validPaths.has(target) || validSections.has(target),
          `Broken link in ${doc.path}: /docs/${target}`,
        ).toBe(true);
      }
    }
  });

  it("generates unique heading IDs and strips inline markdown markers", () => {
    for (const doc of DOC_PAGES) {
      const headings = getDocHeadings(doc);
      const ids = new Set(headings.map((h) => h.id));
      expect(ids.size).toBe(headings.length);
      for (const h of headings) {
        expect(h.text).not.toContain("`");
        expect(h.text).not.toContain("**");
      }
    }
  });

  it("exports clean markdown with H1 title and code fences", () => {
    const installDoc = getDocByPath("getting-started/install");
    expect(installDoc).toBeDefined();
    const md = docToMarkdown(installDoc!);
    expect(md.startsWith("# 安装字体 Installing Fonts")).toBe(true);
    expect(md).toContain("```sh");
  });

  it("finds Chinese and English terms via searchDocs", () => {
    expect(searchDocs("安装").length).toBeGreaterThan(0);
    expect(searchDocs("variable").length).toBeGreaterThan(0);
    expect(searchDocs("Vite").length).toBeGreaterThan(0);
    expect(searchDocs("Registry").length).toBeGreaterThan(0);
    expect(searchDocs("manifest").length).toBeGreaterThan(0);
  });

  it("includes upstream api/font-id and api/registry guides", () => {
    const fontIdDoc = getDocByPath("api/font-id");
    const registryDoc = getDocByPath("api/registry");
    expect(fontIdDoc?.titleEn).toBe("Finding Font Files");
    expect(registryDoc?.titleEn).toBe("Working with the Registry");
  });
});
