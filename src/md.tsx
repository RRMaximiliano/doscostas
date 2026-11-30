import type { ReactNode } from "react";

/**
 * Render the small markdown subset the content uses: **bold**, *italic*
 * and ***both***. Asterisk runs toggle state, which copes with the nested
 * forms the source wikitext produces (e.g. "***ah*kia**").
 */
export function Md({ text }: { text: string }) {
  return <>{renderInline(text)}</>;
}

export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let bold = false;
  let italic = false;
  let key = 0;
  for (const part of text.split(/(\*{1,3})/)) {
    if (/^\*{1,3}$/.test(part)) {
      if (part.length === 3) {
        bold = !bold;
        italic = !italic;
      } else if (part.length === 2) bold = !bold;
      else italic = !italic;
      continue;
    }
    if (!part) continue;
    let node: ReactNode = part;
    if (italic) node = <em key={`i${key}`}>{node}</em>;
    if (bold) node = <strong key={`b${key}`}>{node}</strong>;
    out.push(typeof node === "string" ? <span key={`s${key}`}>{node}</span> : node);
    key += 1;
  }
  return out;
}

export function plain(text: string): string {
  return text.replace(/\*+/g, "");
}
