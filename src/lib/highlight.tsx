import { Fragment, type ReactNode } from "react";

type Lang = "sh" | "js" | "css" | "html" | "json" | "txt";

function normalizeLang(lang?: string): Lang {
  const value = (lang ?? "").toLowerCase();
  if (["sh", "bash", "shell", "zsh", "console"].includes(value)) return "sh";
  if (["js", "javascript", "mjs", "jsx"].includes(value)) return "js";
  if (["ts", "typescript", "tsx"].includes(value)) return "js";
  if (value === "css" || value === "scss") return "css";
  if (["html", "svelte", "vue", "xml"].includes(value)) return "html";
  if (value === "json") return "json";
  return "txt";
}

const JS_KEYWORDS = new Set([
  "import",
  "from",
  "export",
  "default",
  "function",
  "const",
  "let",
  "var",
  "return",
  "if",
  "else",
  "for",
  "while",
  "new",
  "type",
  "interface",
  "extends",
  "as",
  "async",
  "await",
  "true",
  "false",
  "null",
  "undefined",
  "Readonly",
  "typeof",
  "in",
  "of",
]);

function tok(cls: string, text: string, key: string | number): ReactNode {
  return (
    <span key={key} className={cls}>
      {text}
    </span>
  );
}

function highlightShellLine(line: string, key: string): ReactNode {
  let code = line;
  let comment = "";
  const commentIndex = line.search(/\s#/);
  if (commentIndex >= 0) {
    code = line.slice(0, commentIndex);
    comment = line.slice(commentIndex);
  }

  const parts = code.match(/(\s+|\S+)/g) ?? [];
  const nodes: ReactNode[] = [];
  let firstWord = true;
  parts.forEach((part, index) => {
    const k = `${key}-${index}`;
    if (/^\s+$/.test(part)) {
      nodes.push(part);
      return;
    }
    if (part.startsWith("#")) {
      nodes.push(tok("tok-com", part, k));
      return;
    }
    if (firstWord) {
      firstWord = false;
      nodes.push(tok("tok-cmd", part, k));
      return;
    }
    const bare = part.replace(/^['"]|['"]$/g, "");
    if (["install", "add", "i", "create", "dlx", "exec", "run", "init", "curl"].includes(part)) {
      nodes.push(tok("tok-cmd", part, k));
      return;
    }
    if (part.startsWith("-")) {
      nodes.push(tok("tok-flag", part, k));
      return;
    }
    if (part.startsWith("@")) {
      nodes.push(tok("tok-pkg", part, k));
      return;
    }
    if (/^https?:\/\//.test(bare)) {
      nodes.push(tok("tok-str", part, k));
      return;
    }
    if (/^['"].*['"];?$/.test(part)) {
      nodes.push(tok("tok-str", part, k));
      return;
    }
    nodes.push(part);
  });
  if (comment) nodes.push(tok("tok-com", comment, `${key}-comment`));
  return <>{nodes}</>;
}

const JS_TOKEN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b([A-Za-z_$][\w$]*)\b|(\b\d+(?:\.\d+)?\b)|(<\/?[A-Z][\w.]*)/g;

function highlightJsLine(line: string, key: string): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//")) return tok("tok-com", line, key);
  if (trimmed.startsWith("/*") || trimmed.startsWith("*")) return tok("tok-com", line, key);

  const nodes: ReactNode[] = [];
  let last = 0;
  let index = 0;
  JS_TOKEN.lastIndex = 0;
  let match: RegExpExecArray | null = JS_TOKEN.exec(line);
  while (match) {
    if (match.index > last) nodes.push(line.slice(last, match.index));
    const [full, comment, str, word, num, tag] = match;
    const k = `${key}-${index++}`;
    if (comment) {
      nodes.push(tok("tok-com", full, k));
    } else if (str) {
      const inner = full.slice(1, -1);
      const isModule = inner.startsWith("@fontsource") || inner.startsWith(".");
      nodes.push(tok(isModule ? "tok-pkg" : "tok-str", full, k));
    } else if (word) {
      if (JS_KEYWORDS.has(word)) {
        nodes.push(tok("tok-kw", full, k));
      } else {
        const rest = line.slice(match.index + full.length);
        if (/^\s*\(/.test(rest)) nodes.push(tok("tok-fn", full, k));
        else nodes.push(full);
      }
    } else if (num) {
      nodes.push(tok("tok-num", full, k));
    } else if (tag) {
      nodes.push(tok("tok-tag", full, k));
    }
    last = match.index + full.length;
    match = JS_TOKEN.exec(line);
  }
  if (last < line.length) nodes.push(line.slice(last));
  return <>{nodes}</>;
}

const CSS_VALUE_TOKEN =
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(!important)|(#[0-9a-fA-F]{3,8}\b)|\b(\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh|vmin|vmax|s|ms|deg|fr)?)\b|([a-zA-Z-]+)(?=\()/g;

function highlightCssValue(value: string, key: string): ReactNode {
  const nodes: ReactNode[] = [];
  let last = 0;
  let index = 0;
  CSS_VALUE_TOKEN.lastIndex = 0;
  let match: RegExpExecArray | null = CSS_VALUE_TOKEN.exec(value);
  while (match) {
    if (match.index > last) nodes.push(value.slice(last, match.index));
    const [full, str, important, hex, num, fn] = match;
    const k = `${key}-${index++}`;
    if (str) nodes.push(tok("tok-str", full, k));
    else if (important) nodes.push(tok("tok-kw", full, k));
    else if (hex) nodes.push(tok("tok-num", full, k));
    else if (num) nodes.push(tok("tok-num", full, k));
    else if (fn) nodes.push(tok("tok-fn", full, k));
    last = match.index + full.length;
    match = CSS_VALUE_TOKEN.exec(value);
  }
  if (last < value.length) nodes.push(value.slice(last));
  return <>{nodes}</>;
}

function highlightCssLine(line: string, key: string): ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith("/*") || trimmed.startsWith("*")) return tok("tok-com", line, key);

  if (trimmed.startsWith("@")) {
    const nodes: ReactNode[] = [];
    let last = 0;
    const re = /(@[\w-]+)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g;
    let m: RegExpExecArray | null;
    let idx = 0;
    while ((m = re.exec(line))) {
      if (m.index > last) nodes.push(line.slice(last, m.index));
      const k = `${key}-${idx++}`;
      nodes.push(tok(m[1] ? "tok-kw" : "tok-str", m[0], k));
      last = m.index + m[0].length;
    }
    if (last < line.length) nodes.push(line.slice(last));
    return <>{nodes}</>;
  }

  if (trimmed.includes("{") || trimmed.includes("}")) {
    const nodes: ReactNode[] = [];
    const braceIndex = line.indexOf("{");
    const closeIndex = line.indexOf("}");
    if (braceIndex >= 0) {
      const selector = line.slice(0, braceIndex);
      nodes.push(selector ? tok("tok-tag", selector, `${key}-sel`) : "");
      nodes.push(tok("tok-punc", line.slice(braceIndex), `${key}-brace`));
    } else if (closeIndex >= 0) {
      const before = line.slice(0, closeIndex);
      if (before) nodes.push(before);
      nodes.push(tok("tok-punc", line.slice(closeIndex), `${key}-close`));
    }
    return <>{nodes}</>;
  }

  const decl = line.match(/^(\s*)([a-zA-Z-]+)(\s*:\s*)(.*)$/);
  if (decl) {
    const [, indent, prop, colon, value] = decl;
    return (
      <>
        {indent}
        {tok("tok-prop", prop, `${key}-prop`)}
        {tok("tok-punc", colon, `${key}-colon`)}
        {highlightCssValue(value, `${key}-val`)}
      </>
    );
  }
  return line;
}

function highlightHtmlAttrs(attrs: string, key: string): ReactNode {
  const nodes: ReactNode[] = [];
  const re = /([a-zA-Z_:][\w:.-]*)(=)("[^"]*"|'[^']*')?/g;
  let last = 0;
  let idx = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrs))) {
    if (m.index > last) nodes.push(attrs.slice(last, m.index));
    const k = `${key}-${idx++}`;
    nodes.push(tok("tok-prop", m[1], `${k}-name`));
    nodes.push(tok("tok-punc", m[2], `${k}-eq`));
    if (m[3]) nodes.push(tok("tok-str", m[3], `${k}-val`));
    last = m.index + m[0].length;
  }
  if (last < attrs.length) nodes.push(attrs.slice(last));
  return <>{nodes}</>;
}

function highlightHtmlLine(line: string, key: string): ReactNode {
  if (line.trimStart().startsWith("<!--")) return tok("tok-com", line, key);
  const nodes: ReactNode[] = [];
  const re = /(<\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?>)/g;
  let last = 0;
  let idx = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) nodes.push(line.slice(last, m.index));
    const k = `${key}-${idx++}`;
    nodes.push(tok("tok-punc", m[1], `${k}-open`));
    nodes.push(tok("tok-tag", m[2], `${k}-tag`));
    if (m[3])
      nodes.push(<Fragment key={`${k}-attrs`}>{highlightHtmlAttrs(m[3], `${k}-attrs`)}</Fragment>);
    nodes.push(tok("tok-punc", m[4], `${k}-close`));
    last = m.index + m[0].length;
  }
  if (last < line.length) nodes.push(line.slice(last));
  return <>{nodes}</>;
}

function highlightJsonLine(line: string, key: string): ReactNode {
  const nodes: ReactNode[] = [];
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;
  let last = 0;
  let idx = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) nodes.push(line.slice(last, m.index));
    const k = `${key}-${idx++}`;
    if (m[1]) {
      nodes.push(tok(m[2] ? "tok-prop" : "tok-str", m[1], `${k}-str`));
      if (m[2]) nodes.push(tok("tok-punc", m[2], `${k}-colon`));
    } else if (m[3]) {
      nodes.push(tok("tok-kw", m[3], `${k}-kw`));
    } else if (m[4]) {
      nodes.push(tok("tok-num", m[4], `${k}-num`));
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) nodes.push(line.slice(last));
  return <>{nodes}</>;
}

export function highlightCode(code: string, lang?: string): ReactNode {
  const normalized = normalizeLang(lang);
  if (normalized === "txt") return code;
  const lines = code.split("\n");
  return (
    <>
      {lines.map((line, index) => {
        const key = `l${index}`;
        let content: ReactNode;
        if (normalized === "sh") content = highlightShellLine(line, key);
        else if (normalized === "js") content = highlightJsLine(line, key);
        else if (normalized === "css") content = highlightCssLine(line, key);
        else if (normalized === "html") content = highlightHtmlLine(line, key);
        else content = highlightJsonLine(line, key);
        return (
          <span key={key}>
            {content}
            {index < lines.length - 1 ? "\n" : ""}
          </span>
        );
      })}
    </>
  );
}
