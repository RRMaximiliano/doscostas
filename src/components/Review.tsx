import { useEffect, useState } from "react";
import { courses } from "../content";
import { Md } from "../md";
import { lessonPlate } from "../plates";
import { href } from "../router";
import { dueCards, grade, useStore, type Card, type Grade } from "../store";
import type { LanguageId } from "../types";
import { Plate } from "./Plate";
import { Sentence } from "./Sentence";

const ask: Record<Card["kind"], (lang: string) => string> = {
  recognize: () => "What does this mean?",
  produce: (lang) => `How do you say this in ${lang}?`,
  sentence: (lang) => `Say this in ${lang}`,
};

export function Review({ lang }: { lang?: LanguageId }) {
  const store = useStore();
  const due = dueCards(store, lang);
  const card = due[0];
  const [revealed, setRevealed] = useState(false);

  useEffect(() => setRevealed(false), [card?.id]);

  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, button")) return;
      if (!revealed && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ["1", "2", "3"].includes(e.key)) {
        grade(card.id, (["again", "good", "easy"] as Grade[])[Number(e.key) - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, revealed]);

  const counts = (l?: LanguageId) => dueCards(store, l).length;
  const total = Object.keys(store.cards).length;

  return (
    <div className="page review">
      <header className="review-head">
        <h1>Review</h1>
        <nav className="segmented" aria-label="Choose a deck">
          <a href={href.review()} aria-current={!lang ? "page" : undefined}>
            Both <span className="seg-count">{counts()}</span>
          </a>
          <a href={href.review("nawat")} aria-current={lang === "nawat" ? "page" : undefined}>
            Nawat <span className="seg-count">{counts("nawat")}</span>
          </a>
          <a href={href.review("miskito")} aria-current={lang === "miskito" ? "page" : undefined}>
            Miskito <span className="seg-count">{counts("miskito")}</span>
          </a>
        </nav>
      </header>

      {card ? (
        <div className={`card lang-${card.lang}`}>
          <div className="card-meta">
            <Plate framing={lessonPlate(card.lang, card.lesson)} variant="thumb" caption={false} />
            <span>
              {courses[card.lang].name}, lesson {card.lesson}
            </span>
            <span className="card-left">{due.length} to go</span>
          </div>
          <p className="card-ask">{ask[card.kind](courses[card.lang].name)}</p>
          <div className="card-front">
            {card.kind === "recognize" ? (
              <Sentence lang={card.lang} text={card.front} lookup={false} />
            ) : (
              <span className="card-english">
                <Md text={card.front} />
              </span>
            )}
            {card.hint && card.kind !== "sentence" && <span className="card-hint">{card.hint}</span>}
          </div>
          {revealed ? (
            <>
              <div className="card-back appear">
                {card.kind === "recognize" ? (
                  <span className="card-english">
                    <Md text={card.back} />
                  </span>
                ) : (
                  <Sentence lang={card.lang} text={card.back} />
                )}
              </div>
              <div className="grades" role="group" aria-label="How well did you know it?">
                <button type="button" onClick={() => grade(card.id, "again")}>
                  Didn't know <kbd>1</kbd>
                </button>
                <button type="button" onClick={() => grade(card.id, "good")}>
                  Knew it <kbd>2</kbd>
                </button>
                <button type="button" onClick={() => grade(card.id, "easy")}>
                  Easy <kbd>3</kbd>
                </button>
              </div>
            </>
          ) : (
            <button type="button" className="button show-answer" onClick={() => setRevealed(true)}>
              Show answer <kbd>Space</kbd>
            </button>
          )}
        </div>
      ) : (
        <div className="empty">
          {total === 0 ? (
            <>
              <h2>Your deck is empty</h2>
              <p>Open any lesson and choose “Add cards to review”. Its words and sentences will show up here.</p>
            </>
          ) : (
            <>
              <h2>Nothing to review{lang ? ` in ${courses[lang].name}` : ""}</h2>
              <p>Cards come back as they fall due. Add another lesson to keep going.</p>
            </>
          )}
          <a className="button" href={href.home}>
            Browse lessons
          </a>
        </div>
      )}
    </div>
  );
}
