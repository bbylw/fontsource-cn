import { Fragment, type ReactNode } from "react";
import { Link } from "react-router";

const TOKEN_SPLIT = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
const TOKEN_EXACT = /^(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))$/;

function renderToken(token: string, key: number): ReactNode {
  if (token.startsWith("**") && token.endsWith("**")) {
    return (
      <strong key={key} className="font-semibold text-ink">
        {token.slice(2, -2)}
      </strong>
    );
  }
  if (token.startsWith("`") && token.endsWith("`")) {
    return (
      <code key={key} className="doc-code">
        {token.slice(1, -1)}
      </code>
    );
  }
  const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (link) {
    const [, label, href] = link;
    if (href.startsWith("/")) {
      return (
        <Link key={key} to={href} className="doc-link">
          {label}
        </Link>
      );
    }
    return (
      <a key={key} href={href} target="_blank" rel="noreferrer" className="doc-link">
        {label}
      </a>
    );
  }
  return <Fragment key={key}>{token}</Fragment>;
}

export function InlineText({ text }: { text: string }) {
  const parts = text.split(TOKEN_SPLIT);
  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null;
        if (TOKEN_EXACT.test(part)) return renderToken(part, index);
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}
