import { useEffect, useState } from "react";
import { About } from "./components/About";
import { Home } from "./components/Home";
import { LessonPage } from "./components/LessonPage";
import { Review } from "./components/Review";
import { Search } from "./components/Search";
import { courses, getLesson, languageIds } from "./content";
import { Md, plain } from "./md";
import { href, useRoute, type Route } from "./router";
import { dueCards, useStore } from "./store";
import { setTheme, useTheme, type Theme } from "./theme";

function title(route: Route): string {
  if (route.page === "lesson") {
    const l = getLesson(route.lang, route.n);
    return l ? `${plain(l.title)}, ${courses[route.lang].name}` : "Lesson not found";
  }
  return { home: "Dos Costas", review: "Review", about: "About", missing: "Page not found" }[route.page];
}

export function App() {
  const route = useRoute();
  const store = useStore();
  const due = dueCards(store).length;
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    document.title = route.page === "home" ? "Dos Costas" : `${title(route)} | Dos Costas`;
    setNavOpen(false);
  }, [route]);

  let page;
  if (route.page === "home") page = <Home />;
  else if (route.page === "review") page = <Review lang={route.lang} />;
  else if (route.page === "about") page = <About />;
  else if (route.page === "lesson" && getLesson(route.lang, route.n)) {
    page = <LessonPage key={`${route.lang}${route.n}`} lang={route.lang} lesson={getLesson(route.lang, route.n)!} />;
  } else {
    page = (
      <div className="empty">
        <h1>This page doesn't exist</h1>
        <p>The link may be out of date. Every lesson is listed in the sidebar.</p>
        <a className="button" href={href.home}>
          Go to the overview
        </a>
      </div>
    );
  }

  const current = (r: Route) => JSON.stringify(r) === JSON.stringify(route);

  return (
    <div className="shell" data-nav-open={navOpen || undefined}>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Site">
        <a className="brand" href={href.home}>
          Dos Costas
        </a>
        <nav className="nav">
          <ul>
            <li>
              <a href={href.home} aria-current={current({ page: "home" }) ? "page" : undefined}>
                Overview
              </a>
            </li>
            <li>
              <a href={href.review()} aria-current={route.page === "review" ? "page" : undefined}>
                Review
                {due > 0 && <span className="nav-count">{due}</span>}
              </a>
            </li>
          </ul>
          {languageIds.map((lang) => (
            <div key={lang} className={`nav-group lang-${lang}`}>
              <p className="nav-label">{courses[lang].name}</p>
              <ol>
                {courses[lang].lessons.map((l) => {
                  const here = route.page === "lesson" && route.lang === lang && route.n === l.number;
                  return (
                    <li key={l.id}>
                      <a href={href.lesson(lang, l.number)} aria-current={here ? "page" : undefined}>
                        <span className="nav-num">{l.number}</span>
                        <span className="nav-title" lang={lang === "miskito" ? "miq" : "ppl"}>
                          <Md text={l.title} />
                        </span>
                        {store.enrolled.includes(l.id) && <span className="nav-dot" title="In your review deck" />}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <ul>
            <li>
              <a href={href.about} aria-current={route.page === "about" ? "page" : undefined}>
                About these lessons
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      <div className="scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />

      <div className="main-col">
        <header className="topbar">
          <button
            type="button"
            className="icon-button menu-button"
            aria-label={navOpen ? "Close lessons menu" : "Open lessons menu"}
            aria-expanded={navOpen}
            onClick={() => setNavOpen(!navOpen)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <a className="brand brand-small" href={href.home}>
            Dos Costas
          </a>
          <Search />
          <ThemeSwitch />
        </header>
        <main id="main">{page}</main>
      </div>
    </div>
  );
}

function ThemeSwitch() {
  const theme = useTheme();
  const order: Theme[] = ["system", "light", "dark"];
  const next = order[(order.indexOf(theme) + 1) % order.length];
  const label = { system: "Theme: matches your system", light: "Theme: light", dark: "Theme: dark" }[theme];
  return (
    <button type="button" className="icon-button" aria-label={`${label}. Switch to ${next}.`} title={label} onClick={() => setTheme(next)}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        {theme === "dark" ? (
          <path d="M15.5 12.5A6.5 6.5 0 0 1 7.5 4.5a6.5 6.5 0 1 0 8 8Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        ) : theme === "light" ? (
          <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <circle cx="10" cy="10" r="3.5" />
            <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1 1M14.3 14.3l1 1M4.7 15.3l1-1M14.3 5.7l1-1" />
          </g>
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="10" cy="10" r="6.5" />
            <path d="M10 3.5a6.5 6.5 0 0 1 0 13Z" fill="currentColor" stroke="none" />
          </g>
        )}
      </svg>
    </button>
  );
}
