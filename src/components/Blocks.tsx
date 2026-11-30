import { useState } from "react";
import { Md } from "../md";
import type { Block, LanguageId, Reading } from "../types";
import { Sentence } from "./Sentence";

export function BlockView({ block, lang, hideEnglish }: { block: Block; lang: LanguageId; hideEnglish: boolean }) {
  switch (block.type) {
    case "model":
      return (
        <ul className="examples">
          {block.pairs.map(([target, english], i) => (
            <li key={i}>
              <Sentence lang={lang} text={target} />
              <Translation text={english} hidden={hideEnglish} />
            </li>
          ))}
        </ul>
      );
    case "exercise":
      return <Practice block={block} lang={lang} />;
    case "comment":
    case "text":
      return (
        <p className="prose">
          <Md text={block.text} />
        </p>
      );
    case "note":
      return (
        <p className="note">
          <Md text={block.text} />
        </p>
      );
    case "table":
      return (
        <div className="table-wrap">
          <table>
            {block.caption && (
              <caption>
                <Md text={block.caption} />
              </caption>
            )}
            {block.header && (
              <thead>
                <tr>
                  {block.header.map((h, i) => (
                    <th key={i} scope="col">
                      <Md text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} className={block.targetCols?.includes(c) ? "target" : undefined}>
                      <Md text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/** English under a target sentence. When hidden, each line can be revealed on its own. */
function Translation({ text, hidden }: { text: string; hidden: boolean }) {
  const [shown, setShown] = useState(false);
  if (!hidden || shown) {
    return (
      <span className="english appear">
        <Md text={text} />
      </span>
    );
  }
  return (
    <button type="button" className="reveal" onClick={() => setShown(true)}>
      Show English
    </button>
  );
}

const ENGLISH = /\b(the|is|are|what|who|where|my|your|do|does|did|you|he|she|it|they|we|and|to|in|of|not)\b/i;

function looksEnglish(lines: string[]): boolean {
  const hits = lines.filter((l) => ENGLISH.test(l.replace(/\*/g, ""))).length;
  return hits > lines.length / 2;
}

function Practice({
  block,
  lang,
  title = "Practice",
}: {
  block: Extract<Block, { type: "exercise" }>;
  lang: LanguageId;
  title?: string;
}) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const all = open.size === block.items.length;
  // Drills go target → English, English → target, or target → target.
  const promptIsTarget = !looksEnglish(block.items.map((i) => i.prompt));
  const answerIsTarget = !looksEnglish(block.items.map((i) => i.answer));
  const show = (text: string, isTarget: boolean) =>
    isTarget ? (
      <Sentence lang={lang} text={text} />
    ) : (
      <span className="english">
        <Md text={text} />
      </span>
    );
  return (
    <section className="practice" aria-label={title}>
      <div className="practice-head">
        <h3>{title}</h3>
        <button
          type="button"
          className="text-button"
          onClick={() => setOpen(all ? new Set() : new Set(block.items.map((_, i) => i)))}
        >
          {all ? "Hide answers" : "Show all answers"}
        </button>
      </div>
      {block.instructions.map((t, i) => (
        <p key={i} className="practice-instr">
          <Md text={t} />
        </p>
      ))}
      <ol className="drill">
        {block.items.map((item, i) => (
          <li key={i}>
            <span className="drill-prompt">{show(item.prompt, promptIsTarget)}</span>
            {open.has(i) ? (
              <span className="drill-answer appear">{show(item.answer, answerIsTarget)}</span>
            ) : (
              <button type="button" className="reveal" onClick={() => setOpen(new Set(open).add(i))}>
                Show answer
              </button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ReadingView({ reading, lang, hideEnglish }: { reading: Reading; lang: LanguageId; hideEnglish: boolean }) {
  const [showEnglish, setShowEnglish] = useState(!hideEnglish);
  return (
    <div className="reading">
      <h3 className="reading-title" lang={lang === "miskito" ? "miq" : "ppl"}>
        <Md text={reading.title} />
      </h3>
      <div className="reading-body">
        {reading.target.map((p, i) => (
          <Sentence key={i} lang={lang} text={p} as="p" />
        ))}
      </div>
      <button type="button" className="text-button" onClick={() => setShowEnglish(!showEnglish)}>
        {showEnglish ? "Hide translation" : "Show translation"}
      </button>
      {showEnglish && (
        <div className="reading-english appear">
          {reading.english.map((p, i) => (
            <p key={i}>
              <Md text={p} />
            </p>
          ))}
        </div>
      )}
      {reading.questions.length > 0 && (
        <Practice
          lang={lang}
          title="Questions on the text"
          block={{
            type: "exercise",
            instructions: ["Answer in Miskito."],
            items: reading.questions.map((q) => ({ prompt: q.question, answer: q.answer })),
          }}
        />
      )}
    </div>
  );
}
