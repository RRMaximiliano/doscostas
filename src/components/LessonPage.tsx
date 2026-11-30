import { useState } from "react";
import { courses } from "../content";
import { Md } from "../md";
import { href } from "../router";
import { enroll, lessonCards, setHideEnglish, unenroll, useStore } from "../store";
import type { LanguageId, Lesson } from "../types";
import { BlockView, ReadingView } from "./Blocks";
import { Sentence } from "./Sentence";

export function LessonPage({ lang, lesson }: { lang: LanguageId; lesson: Lesson }) {
  const store = useStore();
  const course = courses[lang];
  const idx = course.lessons.indexOf(lesson);
  const prev = course.lessons[idx - 1];
  const next = course.lessons[idx + 1];
  const enrolled = store.enrolled.includes(lesson.id);
  const cardCount = lessonCards(lang, lesson).length;
  const hide = store.hideEnglish;
  const lastNumber = course.lessons[course.lessons.length - 1].number;

  return (
    <article className={`lesson lang-${lang}`}>
      <header className="lesson-head">
        <p className="lesson-where">
          <a href={href.home}>{course.name}</a>
          <span aria-hidden="true"> / </span>
          {lesson.number === 0 ? "Before lesson 1" : `Lesson ${lesson.number} of ${lastNumber}`}
        </p>
        <h1 className="lesson-title" lang={lang === "miskito" ? "miq" : "ppl"}>
          <Md text={lesson.title} />
        </h1>
        {lesson.titleEn && (
          <p className="lesson-title-en">
            <Md text={lesson.titleEn} />
          </p>
        )}
        <div className="lesson-tools">
          <label className="toggle">
            <input type="checkbox" checked={hide} onChange={(e) => setHideEnglish(e.target.checked)} />
            <span>Hide English</span>
          </label>
          {cardCount > 0 &&
            (enrolled ? (
              <span className="enrolled">
                In your review deck ({cardCount} cards).{" "}
                <button type="button" className="link-button" onClick={() => unenroll(lesson)}>
                  Remove
                </button>
              </span>
            ) : (
              <button type="button" className="primary" onClick={() => enroll(lang, lesson)}>
                Add {cardCount} cards to review
              </button>
            ))}
        </div>
      </header>

      <div className="lesson-grid">
        <nav className="lesson-index" aria-label="In this lesson">
          <ol>
            {lesson.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={jump(s.id)}>
                  <Md text={s.heading} />
                </a>
              </li>
            ))}
            {lesson.readings.length > 0 && (
              <li>
                <a href="#reading" onClick={jump("reading")}>Reading</a>
              </li>
            )}
            {lesson.vocab.length > 0 && (
              <li>
                <a href="#vocabulary" onClick={jump("vocabulary")}>Vocabulary</a>
              </li>
            )}
            {lesson.review.length > 0 && (
              <li>
                <a href="#say-it" onClick={jump("say-it")}>Say it in {course.name}</a>
              </li>
            )}
          </ol>
        </nav>

        <div className="lesson-body">
          {lesson.sections.map((s) => (
            <section key={s.id} id={s.id} className="lesson-section">
              <h2>
                <Md text={s.heading} />
              </h2>
              {s.blocks.map((b, i) => (
                <BlockView key={i} block={b} lang={lang} hideEnglish={hide} />
              ))}
            </section>
          ))}

          {lesson.readings.map((r, i) => (
            <section key={i} id="reading" className="lesson-section">
              <h2>Reading</h2>
              <ReadingView reading={r} lang={lang} hideEnglish={hide} />
            </section>
          ))}

          {lesson.vocab.length > 0 && (
            <section id="vocabulary" className="lesson-section">
              <h2>Vocabulary</h2>
              <dl className="vocab">
                {lesson.vocab.map((v, i) => (
                  <div key={i} className="vocab-row">
                    <dt lang={lang === "miskito" ? "miq" : "ppl"}>
                      <Md text={v.term} />
                    </dt>
                    <dd>
                      {v.pos && <span className="pos">{v.pos}</span>} <Md text={v.gloss} />
                      {v.note && (
                        <span className="vocab-note">
                          {" "}
                          (<Md text={v.note} />)
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {lesson.review.length > 0 && (
            <section id="say-it" className="lesson-section">
              <h2>Say it in {course.name}</h2>
              <p className="prose">Say each sentence aloud before you check the answer.</p>
              <ol className="say-it">
                {lesson.review.map((r, i) => (
                  <SayIt key={i} lang={lang} english={r.english} target={r.target} />
                ))}
              </ol>
            </section>
          )}

          <footer className="lesson-source">
            <p>
              Source: <a href={lesson.source.url}>{lesson.source.page}</a>, {lesson.source.work}, revision{" "}
              {lesson.source.revid} ({lesson.source.timestamp.slice(0, 10)}). Licensed {lesson.source.license}.
            </p>
          </footer>

          <nav className="lesson-pager" aria-label="Lessons">
            {prev ? (
              <a href={href.lesson(lang, prev.number)} className="pager-prev">
                <span className="pager-label">Previous</span>
                <span className="pager-title" lang={lang === "miskito" ? "miq" : "ppl"}>
                  <Md text={prev.title} />
                </span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a href={href.lesson(lang, next.number)} className="pager-next">
                <span className="pager-label">Next</span>
                <span className="pager-title" lang={lang === "miskito" ? "miq" : "ppl"}>
                  <Md text={next.title} />
                </span>
              </a>
            )}
          </nav>
        </div>
      </div>
    </article>
  );
}

function SayIt({ lang, english, target }: { lang: LanguageId; english: string; target: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <span className="english-prompt">
        <Md text={english} />
      </span>
      {open ? (
        <span className="answer">
          <Sentence lang={lang} text={target} />
        </span>
      ) : (
        <button type="button" className="reveal" onClick={() => setOpen(true)}>
          Show answer
        </button>
      )}
    </li>
  );
}

/** In-page links without touching the hash router. */
function jump(id: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
}
