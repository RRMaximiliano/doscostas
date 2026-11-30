import { useEffect, useState } from "react";
import type { LanguageId } from "./types";

export type Route =
  | { page: "home" }
  | { page: "lesson"; lang: LanguageId; n: number }
  | { page: "review"; lang?: LanguageId }
  | { page: "about" }
  | { page: "missing" };

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { page: "home" };
  const [a, b] = parts;
  if (a === "about") return { page: "about" };
  if (a === "review") {
    return b === "miskito" || b === "nawat" ? { page: "review", lang: b } : { page: "review" };
  }
  if ((a === "miskito" || a === "nawat") && b !== undefined && /^\d+$/.test(b)) {
    return { page: "lesson", lang: a, n: Number(b) };
  }
  return { page: "missing" };
}

export const href = {
  home: "#/",
  lesson: (lang: LanguageId, n: number) => `#/${lang}/${n}`,
  review: (lang?: LanguageId) => (lang ? `#/review/${lang}` : "#/review"),
  about: "#/about",
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parse(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
