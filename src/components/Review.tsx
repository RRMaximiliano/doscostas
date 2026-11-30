import { useEffect, useState } from "react";
import { courses } from "../content";
import { Md } from "../md";
import { href } from "../router";
import { dueCards, grade, useStore, type Card, type Grade } from "../store";
import type { LanguageId } from "../types";
import { Sentence } from "./Sentence";

const ask: Record<Card["kind"], (lang: string) => string> = {
  recognize: () => "What does this mean?",
  produce: (lang) => `Say it in ${lang}`,
  sentence: (lang) => `Say it in ${lang}`,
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
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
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
    <div className="review">
      <header className="review-head">
        <h1>Review</h1>
        <nav className="deck-tabs" aria-label="Choose a deck">
          <a href={href.review()} aria-current={!lang ? "page" : undefined}>
            Both <span className="count">{counts()}</span>
          </a>
          <a href={href.review("nawat")} aria-current={lang === "nawat" ? "page" : undefined}>
            Nawat <span className="count">{counts("nawat")}</span>
          </a>
          <a href={href.review("miskito")} aria-current={lang === "miskito" ? "page" : undefined}>
            Miskito <span className="count">{counts("miskito")}</span>
          </a>
        </nav>
      </header>

      {card ? (
        <div className={`card lang-${card.lang}`}>
          <p className="card-ask">
            {ask[card.kind](courses[card.lang].name)}
            <span className="card-from">
              {courses[card.lang].name}, lesson {card.lesson}
            </span>
          </p>
          <div className="card-front">
            {card.kind === "recognize" ? (
              <Sentence lang={card.lang} text={card.front} lookup={false} />
            ) : (
              <span className="english">
                <Md text={card.front} />
              </span>
            )}
            {card.hint && card.kind !== "sentence" && <span className="card-hint">{card.hint}</span>}
          </div>
          {revealed ? (
            <>
              <div className="card-back">
                {card.kind === "recognize" ? (
                  <span className="english">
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
            <button type="button" className="primary show" onClick={() => setRevealed(true)}>
              Show answer <kbd>Space</kbd>
            </button>
          )}
          <p className="card-left">{due.length} left today</p>
        </div>
      ) : (
        <div className="empty">
          {total === 0 ? (
            <p>
              Your deck is empty. Open a lesson and choose <em>Add cards to review</em> to start.
            </p>
          ) : (
            <p>Nothing is due{lang ? ` in ${courses[lang].name}` : ""}. Come back later, or add another lesson's cards.</p>
          )}
          <a className="primary" href={href.home}>
            Go to lessons
          </a>
        </div>
      )}
    </div>
  );
}
