import { courses, languageIds, languageMeta } from "../content";
import { Md } from "../md";
import { href } from "../router";
import { dueCards, useStore } from "../store";
import type { LanguageId } from "../types";
import { Sentence } from "./Sentence";

export function Home() {
  return (
    <div className="coasts">
      {languageIds.map((lang) => (
        <Coast key={lang} lang={lang} />
      ))}
    </div>
  );
}

function Coast({ lang }: { lang: LanguageId }) {
  const store = useStore();
  const course = courses[lang];
  const meta = languageMeta[lang];
  const due = dueCards(store, lang).length;
  const firstOpen = course.lessons.find((l) => !store.enrolled.includes(l.id)) ?? course.lessons[0];

  return (
    <section className={`coast lang-${lang}`} aria-labelledby={`${lang}-name`}>
      <div className="coast-hero">
        <p className="coast-name">{meta.coast} coast</p>
        <h2 id={`${lang}-name`} className="coast-lang">
          {course.name}
        </h2>
        <p className="coast-sample">
          <Sentence lang={lang} text={meta.sample[0]} />
          <span className="english">{meta.sample[1]}</span>
        </p>
        <p className="coast-status">{meta.where} {meta.status}</p>
        <div className="coast-actions">
          <a className="primary" href={href.lesson(lang, firstOpen.number)}>
            {store.enrolled.length === 0 || firstOpen === course.lessons[0] ? "Start" : "Continue"} with{" "}
            {firstOpen.number === 0 ? "sounds and spelling" : `lesson ${firstOpen.number}`}
          </a>
          {due > 0 && (
            <a className="secondary" href={href.review(lang)}>
              Review {due} due
            </a>
          )}
        </div>
      </div>

      <ol className="path" aria-label={`${course.name} lessons`}>
        {course.lessons.map((l) => {
          const inDeck = store.enrolled.includes(l.id);
          return (
            <li key={l.id} className={inDeck ? "in-deck" : undefined}>
              <a href={href.lesson(lang, l.number)}>
                <span className="path-num" aria-hidden="true">
                  {l.number}
                </span>
                <span className="path-text">
                  <span className="path-title" lang={lang === "miskito" ? "miq" : "ppl"}>
                    <Md text={l.title} />
                  </span>
                  {l.titleEn && (
                    <span className="path-en">
                      <Md text={l.titleEn} />
                    </span>
                  )}
                </span>
                {inDeck && <span className="path-flag">In review</span>}
              </a>
            </li>
          );
        })}
      </ol>
      <p className="coast-credit">
        Lessons from <a href={course.courseSource.url}>{course.courseSource.title}</a>, {course.courseSource.license}.
      </p>
    </section>
  );
}
