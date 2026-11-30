import { useEffect, useState } from "react";
import { courses } from "../content";
import { Md } from "../md";
import { lessonPlate } from "../plates";
import { href } from "../router";
import { enroll, lessonCards, setHideEnglish, unenroll, useStore } from "../store";
import type { LanguageId, Lesson } from "../types";
import { BlockView, ReadingView } from "./Blocks";
import { Plate } from "./Plate";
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
  const tl = lang === "miskito" ? "miq" : "ppl";

  const toc = [
    ...lesson.sections.map((s) => ({ id: s.id, label: s.heading })),
    ...(lesson.readings.length ? [{ id: "reading", label: "Reading" }] : []),
    ...(lesson.vocab.length ? [{ id: "vocabulary", label: "Vocabulary" }] : []),
    ...(lesson.review.length ? [{ id: "say-it", label: `Say it in ${course.name}` }] : []),
  ];
  const activeId = useActiveSection(toc.map((t) => t.id));

  return (
    <article className={`page lesson lang-${lang}`}>
      <header className="lesson-head">
        <div className="lesson-head-text">
          <p className="crumbs">
            <a href={href.home}>{course.name}</a>
            <span aria-hidden="true">/</span>
            <span>{lesson.number === 0 ? "Before lesson 1" : `Lesson ${lesson.number}`}</span>
          </p>
          <h1 className="lesson-title" lang={tl}>
            <Md text={lesson.title} />
          </h1>
          {lesson.titleEn && (
            <p className="lesson-title-en">
              <Md text={lesson.titleEn} />
            </p>
          )}
          <div className="lesson-actions">
            {cardCount > 0 &&
              (enrolled ? (
                <p className="enrolled">
                  <span className="check" aria-hidden="true" />
                  {cardCount} cards in your review deck.
                  <button type="button" className="text-button" onClick={() => unenroll(lesson)}>
                    Remove
                  </button>
                </p>
              ) : (
                <button type="button" className="button" onClick={() => enroll(lang, lesson)}>
                  Add {cardCount} cards to review
                </button>
              ))}
            <label className="switch">
              <input type="checkbox" checked={hide} onChange={(e) => setHideEnglish(e.target.checked)} />
              <span className="switch-track" aria-hidden="true" />
              Hide English
            </label>
          </div>
        </div>
        <Plate framing={lessonPlate(lang, lesson.number)} variant="lesson" eager />
      </header>

      <div className="lesson-layout">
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
                    <dt lang={tl}>
                      <Md text={v.term} />
                    </dt>
                    <dd>
                      <Md text={v.gloss} />
                      {v.pos && <span className="pos">{v.pos}</span>}
                      {v.note && (
                        <span className="vocab-note">
                          <Md text={v.note} />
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
              <p className="prose">Say each sentence aloud, then check.</p>
              <ol className="drill">
                {lesson.review.map((r, i) => (
                  <SayIt key={i} lang={lang} english={r.english} target={r.target} />
                ))}
              </ol>
            </section>
          )}

          <p className="source">
            From <a href={lesson.source.url}>{lesson.source.page}</a>, {lesson.source.work}, revision {lesson.source.revid} of{" "}
            {lesson.source.timestamp.slice(0, 10)}. {lesson.source.license}.
          </p>

          <nav className="pager" aria-label="Previous and next lesson">
            {prev ? (
              <a href={href.lesson(lang, prev.number)} className="pager-link">
                <span className="pager-label">Previous</span>
                <span className="pager-title" lang={tl}>
                  <Md text={prev.title} />
                </span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a href={href.lesson(lang, next.number)} className="pager-link pager-next">
                <span className="pager-label">Next</span>
                <span className="pager-title" lang={tl}>
                  <Md text={next.title} />
                </span>
              </a>
            )}
          </nav>
        </div>

        <nav className="toc" aria-label="On this page">
          <p className="toc-label">On this page</p>
          <ul>
            {toc.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`} onClick={jump(t.id)} aria-current={activeId === t.id ? "location" : undefined}>
                  <Md text={t.label} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  );
}

function SayIt({ lang, english, target }: { lang: LanguageId; english: string; target: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <span className="drill-prompt">
        <Md text={english} />
      </span>
      {open ? (
        <span className="drill-answer">
          <Sentence lang={lang} text={target} />
        </span>
      ) : (
        <button type="button" className="reveal" onClick={() => setOpen(true)}>
          Check
        </button>
      )}
    </li>
  );
}

/** Highlight the section nearest the top of the viewport. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(",");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-10% 0px -70% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/** In-page links without touching the hash router. */
function jump(id: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
}
