import { useEffect } from "react";
import { About } from "./components/About";
import { Home } from "./components/Home";
import { LessonPage } from "./components/LessonPage";
import { Review } from "./components/Review";
import { courses, getLesson } from "./content";
import { plain } from "./md";
import { href, useRoute, type Route } from "./router";
import { dueCards, useStore } from "./store";

function title(route: Route): string {
  if (route.page === "lesson") {
    const l = getLesson(route.lang, route.n);
    return l ? `${plain(l.title)} – ${courses[route.lang].name}` : "Lesson not found";
  }
  return { home: "Dos Costas", review: "Review", about: "About", missing: "Page not found" }[route.page];
}

export function App() {
  const route = useRoute();
  const store = useStore();
  const due = dueCards(store).length;

  useEffect(() => {
    document.title = route.page === "home" ? "Dos Costas" : `${title(route)} | Dos Costas`;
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
        <p>That page doesn't exist.</p>
        <a className="primary" href={href.home}>
          Go to lessons
        </a>
      </div>
    );
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-head">
        <a className="wordmark" href={href.home}>
          <span className="wm-pacific">Dos</span> <span className="wm-caribbean">Costas</span>
        </a>
        <nav aria-label="Site">
          <a href={href.home} aria-current={route.page === "home" || route.page === "lesson" ? "page" : undefined}>
            Lessons
          </a>
          <a href={href.review()} aria-current={route.page === "review" ? "page" : undefined}>
            Review{due > 0 && <span className="count">{due}</span>}
          </a>
          <a href={href.about} aria-current={route.page === "about" ? "page" : undefined}>
            About
          </a>
        </nav>
      </header>
      <main id="main">{page}</main>
    </>
  );
}
