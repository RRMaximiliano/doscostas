import { useState, type ReactNode } from "react";
import { glossaries, wordKey, type Gloss } from "../content";
import { href } from "../router";
import type { LanguageId } from "../types";

interface Segment {
  text: string;
  bold: boolean;
  italic: boolean;
}

function segments(text: string): Segment[] {
  const out: Segment[] = [];
  let bold = false;
  let italic = false;
  for (const part of text.split(/(\*{1,3})/)) {
    if (/^\*{1,3}$/.test(part)) {
      if (part.length !== 1) bold = !bold;
      if (part.length !== 2) italic = !italic;
    } else if (part) out.push({ text: part, bold, italic });
  }
  return out;
}

/**
 * A sentence in the target language. Words that the course's own vocabulary
 * lists gloss become buttons; choosing one shows its gloss under the line.
 */
export function Sentence({
  lang,
  text,
  as: Tag = "span",
  lookup = true,
}: {
  lang: LanguageId;
  text: string;
  as?: "span" | "p";
  /** Off on review cards, where a gloss would give the answer away. */
  lookup?: boolean;
}) {
  const [active, setActive] = useState<{ word: string; gloss: Gloss } | null>(null);
  const glossary = glossaries[lang];
  let k = 0;

  const nodes: ReactNode[] = segments(text).flatMap((seg) =>
    seg.text.split(/([\p{L}\p{M}'’-]+)/u).map((piece) => {
      k += 1;
      let node: ReactNode = piece;
      const gloss = lookup && /\p{L}/u.test(piece) ? glossary.get(wordKey(piece)) : undefined;
      if (gloss) {
        const isActive = active?.word === piece;
        node = (
          <button
            type="button"
            className="word"
            aria-expanded={isActive}
            onClick={() => setActive(isActive ? null : { word: piece, gloss })}
          >
            {piece}
          </button>
        );
      }
      if (seg.italic) node = <em>{node}</em>;
      if (seg.bold) node = <strong>{node}</strong>;
      return <span key={k}>{node}</span>;
    }),
  );

  return (
    <>
      <Tag className="target" lang={lang === "miskito" ? "miq" : "ppl"}>
        {nodes}
      </Tag>
      {active && (
        <span className="gloss" role="status">
          <span className="gloss-term" lang={lang === "miskito" ? "miq" : "ppl"}>{active.gloss.term}</span>
          {active.gloss.pos && <span className="gloss-pos">{active.gloss.pos}</span>}
          <span className="gloss-def">{active.gloss.gloss}</span>
          <a className="gloss-ref" href={href.lesson(lang, active.gloss.lesson)}>
            Lesson {active.gloss.lesson}
          </a>
        </span>
      )}
    </>
  );
}
