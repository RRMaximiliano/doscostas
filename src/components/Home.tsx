import { courses, languageIds, languageMeta } from "../content";
import { Md } from "../md";
import { heroPlate, lessonPlate } from "../plates";
import { href } from "../router";
import { dueCards, useStore } from "../store";
import type { LanguageId } from "../types";
import { Plate } from "./Plate";
import { Sentence } from "./Sentence";

export function Home() {
  const store = useStore();
  const due = dueCards(store).length;
  return (
    <div className="page home">
      <header className="home-head">
        <h1>Learn the languages of Nicaragua's two coasts</h1>
        <p className="lede">
          Miskito from the Caribbean and Nawat from the Pacific, in short lessons built from open sources. Add a lesson to
          your review deck and its words and sentences come back for practice at growing intervals.
        </p>
        {due > 0 && (
          <p className="due-line">
            You have {due} {due === 1 ? "card" : "cards"} to review.{" "}
            <a className="text-link" href={href.review()}>
              Start review
            </a>
          </p>
        )}
      </header>

      <div className="coasts">
        {languageIds.map((lang) => (
          <Coast key={lang} lang={lang} />
        ))}
      </div>

      {languageIds.map((lang) => (
        <section key={lang} className={`lesson-shelf lang-${lang}`} aria-labelledby={`${lang}-lessons`}>
          <div className="shelf-head">
            <h2 id={`${lang}-lessons`}>{courses[lang].name} lessons</h2>
            <p>
              {courses[lang].lessons.length} lessons from{" "}
              <a className="text-link" href={courses[lang].courseSource.url}>
                {courses[lang].courseSource.title}
              </a>
            </p>
          </div>
          <ol className="tiles">
            {courses[lang].lessons.map((l) => (
              <li key={l.id}>
                <a className="tile" href={href.lesson(lang, l.number)}>
                  <Plate framing={lessonPlate(lang, l.number)} variant="tile" caption={false} />
                  <span className="tile-body">
                    <span className="tile-num">
                      {l.number === 0 ? "Start here" : `Lesson ${l.number}`}
                      {store.enrolled.includes(l.id) && <span className="tile-flag">In review</span>}
                    </span>
                    <span className="tile-title" lang={lang === "miskito" ? "miq" : "ppl"}>
                      <Md text={l.title} />
                    </span>
                    {l.titleEn && (
                      <span className="tile-en">
                        <Md text={l.titleEn} />
                      </span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Coast({ lang }: { lang: LanguageId }) {
  const store = useStore();
  const course = courses[lang];
  const meta = languageMeta[lang];
  const next = course.lessons.find((l) => !store.enrolled.includes(l.id)) ?? course.lessons[0];
  const started = course.lessons.some((l) => store.enrolled.includes(l.id));

  return (
    <article className={`coast lang-${lang}`}>
      <Plate framing={heroPlate[lang]} variant="hero" eager />
      <div className="coast-text">
        <h2 className="coast-name">{course.name}</h2>
        <p className="coast-where">{meta.coast} coast</p>
        <p className="coast-sample">
          <Sentence lang={lang} text={meta.sample[0]} />
          <span className="english">{meta.sample[1]}</span>
        </p>
        <p className="coast-status">
          {meta.where} {meta.status}
        </p>
        <a className="button" href={href.lesson(lang, next.number)}>
          {started ? `Continue with lesson ${next.number}` : next.number === 0 ? "Start with the sounds" : `Start lesson ${next.number}`}
        </a>
      </div>
    </article>
  );
}
