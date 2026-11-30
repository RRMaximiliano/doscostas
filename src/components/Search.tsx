import { useEffect, useMemo, useRef, useState } from "react";
import { courses, languageIds } from "../content";
import { Md, plain } from "../md";
import { href } from "../router";
import type { LanguageId } from "../types";

interface Entry {
  lang: LanguageId;
  lesson: number;
  target: string;
  english: string;
  kind: "word" | "sentence";
}

const fold = (s: string) =>
  plain(s)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

const seen = new Set<string>();
const index: Entry[] = languageIds
  .flatMap((lang) =>
    courses[lang].lessons.flatMap((l) => [
      ...l.vocab.map((v) => ({ lang, lesson: l.number, target: v.term, english: v.gloss, kind: "word" as const })),
      ...l.review.map((r) => ({ lang, lesson: l.number, target: r.target, english: r.english, kind: "sentence" as const })),
    ]),
  )
  // The same pair can appear as a word and a sentence, or in several lessons: keep the first.
  .filter((e) => {
    const key = `${e.lang}|${fold(e.target)}|${fold(e.english)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

/** Search every word and sentence in both courses, in either language. */
export function Search() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const f = fold(q.trim());
    if (f.length < 2) return [];
    const hits = index.filter((e) => fold(e.target).includes(f) || fold(e.english).includes(f));
    // Words before sentences; exact starts first.
    hits.sort(
      (a, b) =>
        Number(a.kind === "sentence") - Number(b.kind === "sentence") ||
        Number(!fold(a.target).startsWith(f) && !fold(a.english).startsWith(f)) -
          Number(!fold(b.target).startsWith(f) && !fold(b.english).startsWith(f)),
    );
    return hits.slice(0, 8);
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, []);

  useEffect(() => setActive(0), [q]);

  const go = (e: Entry) => {
    location.hash = href.lesson(e.lang, e.lesson).slice(1);
    setOpen(false);
    setQ("");
    input.current?.blur();
  };

  const showList = open && q.trim().length >= 2;

  return (
    <div className="search" ref={box}>
      <svg className="search-icon" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M13.2 13.2 17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <input
        ref={input}
        type="search"
        placeholder="Search words and sentences"
        aria-label="Search words and sentences"
        role="combobox"
        aria-expanded={showList}
        aria-controls="search-results"
        aria-autocomplete="list"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && results[active]) {
            go(results[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
            input.current?.blur();
          }
        }}
      />
      <kbd className="search-kbd" aria-hidden="true">
        ⌘K
      </kbd>
      {showList && (
        <ul className="search-results" id="search-results" role="listbox">
          {results.length === 0 && <li className="search-empty">No matches in either course.</li>}
          {results.map((r, i) => (
            <li
              key={`${r.lang}${r.lesson}${r.kind}${r.target}`}
              role="option"
              aria-selected={i === active}
              className={`lang-${r.lang}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                go(r);
              }}
            >
              <span className="sr-target" lang={r.lang === "miskito" ? "miq" : "ppl"}>
                <Md text={r.target} />
              </span>
              <span className="sr-english">
                <Md text={r.english} />
              </span>
              <span className="sr-where">
                {courses[r.lang].name}, lesson {r.lesson}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
