export type FontCategory =
  | "sans-serif"
  | "serif"
  | "display"
  | "handwriting"
  | "monospace"
  | "icons"
  | "other";

export type FontSourceType = "google" | "other";

export interface FontListItem {
  id: string;
  family: string;
  subsets: string[];
  weights: number[];
  styles: string[];
  defSubset: string;
  variable: boolean;
  lastModified: string;
  category: FontCategory;
  license: string;
  type: FontSourceType;
}

export interface FontVariantUrls {
  woff2?: string;
  woff?: string;
  ttf?: string;
}

export interface FontDetail extends FontListItem {
  version: string;
  source?: string;
  npmVersion?: string;
  unicodeRange?: Record<string, string>;
  variants?: Record<string, Record<string, Record<string, { url: FontVariantUrls }>>>;
}

export interface VariableAxisInfo {
  min: string;
  max: string;
  default: string;
  step: string;
}

export interface VariableFontMetadata {
  family: string;
  axes: Record<string, VariableAxisInfo>;
}

export type PackageManager = "pnpm" | "vp" | "npm" | "yarn" | "bun";

export interface FontSetItem {
  id: string;
  family: string;
  variable: boolean;
  useVariable: boolean;
  category: FontCategory;
  version?: string;
}

export interface LiveStats {
  totalFonts: number;
  variableFonts: number;
  cjkFonts: number;
  npmMonthly: string;
  jsdelivrMonthly: string;
  githubStars: number;
}

export type FontSortOption = "featured" | "alpha" | "updated" | "weights";

export interface FontFilters {
  query: string;
  subset: string;
  category: string;
  variableOnly: boolean;
  sourceType: "all" | FontSourceType;
  sort: FontSortOption;
}

export interface BundledFontInfo {
  cssFamily: string;
  isItalicOnly?: boolean;
  defaultWeight?: number;
  axes?: Record<string, VariableAxisInfo>;
}
