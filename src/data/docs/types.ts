export interface GuideCard {
  title: string;
  en: string;
  desc: string;
  to: string;
}

export type DocBlock =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "h4"; text: string }
  | { kind: "code"; lang: string; code: string; pm?: boolean; filename?: string }
  | { kind: "note"; text: string; title?: string }
  | { kind: "ul"; items: string[] }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "cards"; items: GuideCard[] }
  | { kind: "playground" };

export type DocSectionId = "getting-started" | "guides" | "api" | "migration";

export interface DocPage {
  path: string;
  section: DocSectionId;
  navTitle: string;
  title: string;
  titleEn: string;
  description: string;
  blocks: DocBlock[];
}

export interface DocSection {
  id: DocSectionId;
  labelZh: string;
  labelEn: string;
  entry: string;
}
