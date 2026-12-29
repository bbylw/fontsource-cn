import { API_PAGES } from "./api";
import { GETTING_STARTED_PAGES } from "./getting-started";
import { GUIDE_PAGES } from "./guides";
import type { DocBlock, DocPage, DocSection, DocSectionId } from "./types";

export type { DocBlock, DocPage, DocSection, DocSectionId, GuideCard } from "./types";

export const DOC_SECTIONS: DocSection[] = [
  {
    id: "getting-started",
    labelZh: "入门",
    labelEn: "Getting Started",
    entry: "getting-started/introduction",
  },
  { id: "guides", labelZh: "指南", labelEn: "Guides", entry: "guides" },
  { id: "api", labelZh: "API", labelEn: "API", entry: "api/introduction" },
  { id: "migration", labelZh: "迁移", labelEn: "Migration", entry: "migration/migrate-v6" },
];

export const DOC_PAGES: DocPage[] = [...GETTING_STARTED_PAGES, ...GUIDE_PAGES, ...API_PAGES];

export function getDocByPath(path: string): DocPage | undefined {
  const clean = path.replace(/^\/+|\/+$/g, "").replace(/\.md$/, "");
  if (!clean) return DOC_PAGES[0];
  const exact = DOC_PAGES.find((doc) => doc.path === clean);
  if (exact) return exact;
  const section = DOC_SECTIONS.find((item) => item.id === clean);
  if (section) return DOC_PAGES.find((doc) => doc.path === section.entry);
  return undefined;
}

export function getSectionDocs(section: DocSectionId): DocPage[] {
  return DOC_PAGES.filter((doc) => doc.section === section);
}

export function getSection(section: DocSectionId): DocSection {
  return DOC_SECTIONS.find((item) => item.id === section) ?? DOC_SECTIONS[0];
}

export function getNeighbors(doc: DocPage): { prev?: DocPage; next?: DocPage } {
  const idx = DOC_PAGES.findIndex((item) => item.path === doc.path);
  return {
    prev: idx > 0 ? DOC_PAGES[idx - 1] : undefined,
    next: idx >= 0 && idx < DOC_PAGES.length - 1 ? DOC_PAGES[idx + 1] : undefined,
  };
}

export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface IndexedBlock {
  block: DocBlock;
  headingId?: string;
}

export function indexBlocks(blocks: DocBlock[]): IndexedBlock[] {
  let count = 0;
  return blocks.map((block) => {
    if (block.kind === "h2" || block.kind === "h3" || block.kind === "h4") {
      count += 1;
      return { block, headingId: `h-${count}` };
    }
    return { block };
  });
}

export function getDocHeadings(doc: DocPage): DocHeading[] {
  const headings: DocHeading[] = [];
  for (const { block, headingId } of indexBlocks(doc.blocks)) {
    if ((block.kind === "h2" || block.kind === "h3" || block.kind === "h4") && headingId) {
      headings.push({
        id: headingId,
        text: stripInline(block.text),
        level: block.kind === "h2" ? 2 : block.kind === "h3" ? 3 : 4,
      });
    }
  }
  return headings;
}

export function docToMarkdown(doc: DocPage): string {
  const lines: string[] = [`# ${doc.title} ${doc.titleEn}`, "", doc.description, ""];
  for (const block of doc.blocks) {
    switch (block.kind) {
      case "h2":
        lines.push(`## ${block.text}`, "");
        break;
      case "h3":
        lines.push(`### ${block.text}`, "");
        break;
      case "h4":
        lines.push(`#### ${block.text}`, "");
        break;
      case "p":
        lines.push(block.text, "");
        break;
      case "note":
        lines.push(`> **${block.title ?? "注意"}：** ${block.text}`, "");
        break;
      case "ul":
        lines.push(...block.items.map((item) => `- ${item}`), "");
        break;
      case "code":
        lines.push(`\`\`\`${block.lang}`, block.code, "```", "");
        break;
      case "table":
        lines.push(
          `| ${block.headers.join(" | ")} |`,
          `| ${block.headers.map(() => "---").join(" | ")} |`,
        );
        lines.push(...block.rows.map((row) => `| ${row.join(" | ")} |`), "");
        break;
      case "cards":
        lines.push(
          ...block.items.map((item) => `- [${item.title}](${item.to}) — ${item.desc}`),
          "",
        );
        break;
      case "playground":
        break;
    }
  }
  return lines.join("\n").trimEnd() + "\n";
}

export interface SearchEntry {
  docPath: string;
  docTitle: string;
  docTitleEn: string;
  sectionLabel: string;
  heading?: string;
  anchor?: string;
  text: string;
  haystack: string;
}

export function stripInline(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

let cachedIndex: SearchEntry[] | null = null;

export function getSearchIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;
  const entries: SearchEntry[] = [];
  for (const doc of DOC_PAGES) {
    const sectionLabel = getSection(doc.section).labelZh;
    entries.push({
      docPath: doc.path,
      docTitle: doc.title,
      docTitleEn: doc.titleEn,
      sectionLabel,
      text: stripInline(doc.description),
      haystack: `${doc.title} ${doc.titleEn} ${doc.description} ${doc.navTitle}`.toLowerCase(),
    });

    let currentHeading: string | undefined;
    let currentAnchor: string | undefined;
    let buffer: string[] = [];
    const flush = () => {
      const text = stripInline(buffer.join(" ")).trim();
      if (currentHeading && text) {
        entries.push({
          docPath: doc.path,
          docTitle: doc.title,
          docTitleEn: doc.titleEn,
          sectionLabel,
          heading: currentHeading,
          anchor: currentAnchor,
          text,
          haystack: `${doc.title} ${doc.titleEn} ${currentHeading} ${text}`.toLowerCase(),
        });
      }
      buffer = [];
    };
    for (const { block, headingId } of indexBlocks(doc.blocks)) {
      if (block.kind === "h2" || block.kind === "h3" || block.kind === "h4") {
        flush();
        currentHeading = stripInline(block.text);
        currentAnchor = headingId;
      } else if (block.kind === "p") {
        buffer.push(block.text);
      } else if (block.kind === "note") {
        buffer.push(block.text);
      } else if (block.kind === "ul") {
        buffer.push(block.items.join(" "));
      } else if (block.kind === "cards") {
        buffer.push(block.items.map((item) => `${item.title} ${item.desc}`).join(" "));
      }
    }
    flush();
  }
  cachedIndex = entries;
  return entries;
}

export interface SearchResult extends SearchEntry {
  score: number;
  snippet: string;
}

function makeSnippet(text: string, token: string): string {
  const lower = text.toLowerCase();
  const idx = token ? lower.indexOf(token) : -1;
  if (idx < 0) return text.length > 96 ? `${text.slice(0, 96)}…` : text;
  const start = Math.max(0, idx - 36);
  const end = Math.min(text.length, idx + token.length + 64);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

export function searchDocs(query: string): SearchResult[] {
  const q = query.trim().toLowerCase();
  const index = getSearchIndex();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];
  for (const entry of index) {
    if (!tokens.every((token) => entry.haystack.includes(token))) continue;
    let score = 0;
    const titleLower = `${entry.docTitle} ${entry.docTitleEn}`.toLowerCase();
    const headingLower = (entry.heading ?? "").toLowerCase();
    const textLower = entry.text.toLowerCase();
    for (const token of tokens) {
      if (titleLower.includes(token)) score += 8;
      if (headingLower.includes(token)) score += 5;
      if (textLower.includes(token)) score += 2;
      if (entry.docPath.includes(token)) score += 3;
    }
    if (entry.heading) score += 1;
    results.push({ ...entry, score, snippet: makeSnippet(entry.text, tokens[0]) });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, 18);
}
