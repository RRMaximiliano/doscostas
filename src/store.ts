import { useSyncExternalStore } from "react";
import { courses } from "./content";
import type { LanguageId, Lesson } from "./types";

/**
 * Study progress lives in this browser's localStorage. Every read and write
 * is guarded: in a private window or with storage blocked, the site still
 * works and progress simply lasts for the session.
 */

const KEY = "doscostas:v1";
const DAY = 24 * 60 * 60 * 1000;

export type CardKind = "recognize" | "produce" | "sentence";

export interface CardState {
  due: number; // epoch ms
  interval: number; // days
  ease: number;
  reps: number;
  lapses: number;
}

export interface State {
  enrolled: string[]; // lesson ids
  cards: Record<string, CardState>;
  hideEnglish: boolean;
}

const empty: State = { enrolled: [], cards: {}, hideEnglish: false };

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

let state: State = load();
const listeners = new Set<() => void>();

function save(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: keep in memory */
  }
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export function setHideEnglish(hide: boolean) {
  save({ ...state, hideEnglish: hide });
}

// ------------------------------------------------------------------ cards

export interface Card {
  id: string;
  lang: LanguageId;
  lesson: number;
  kind: CardKind;
  front: string;
  back: string;
  hint?: string;
}

export function lessonCards(lang: LanguageId, lesson: Lesson): Card[] {
  const cards: Card[] = [];
  const base = `${lang}:${lesson.number}`;
  lesson.vocab.forEach((v, i) => {
    const hint = v.pos || undefined;
    cards.push({ id: `${base}:v${i}:r`, lang, lesson: lesson.number, kind: "recognize", front: v.term, back: v.gloss, hint });
    cards.push({ id: `${base}:v${i}:p`, lang, lesson: lesson.number, kind: "produce", front: v.gloss, back: v.term, hint });
  });
  lesson.review.forEach((r, i) => {
    cards.push({ id: `${base}:s${i}`, lang, lesson: lesson.number, kind: "sentence", front: r.english, back: r.target });
  });
  return cards;
}

const allCards: Card[] = (Object.keys(courses) as LanguageId[]).flatMap((lang) =>
  courses[lang].lessons.flatMap((l) => lessonCards(lang, l)),
);
const cardById = new Map(allCards.map((c) => [c.id, c]));

export function enroll(lang: LanguageId, lesson: Lesson) {
  const id = lesson.id;
  if (state.enrolled.includes(id)) return;
  const now = Date.now();
  const cards = { ...state.cards };
  const fresh = lessonCards(lang, lesson);
  fresh.forEach((c, i) => {
    // All due now; staggered into the past by a millisecond each so they come up in lesson order.
    if (!cards[c.id]) cards[c.id] = { due: now - fresh.length + i, interval: 0, ease: 2.5, reps: 0, lapses: 0 };
  });
  save({ ...state, enrolled: [...state.enrolled, id], cards });
}

export function unenroll(lesson: Lesson) {
  const cards = { ...state.cards };
  for (const key of Object.keys(cards)) {
    if (key.startsWith(`${lesson.id.replace("-", ":")}:`)) delete cards[key];
  }
  save({ ...state, enrolled: state.enrolled.filter((e) => e !== lesson.id), cards });
}

export function dueCards(s: State, lang?: LanguageId, now = Date.now()): Card[] {
  return Object.entries(s.cards)
    .filter(([, cs]) => cs.due <= now)
    .sort(([, a], [, b]) => a.due - b.due)
    .map(([id]) => cardById.get(id))
    .filter((c): c is Card => !!c && (!lang || c.lang === lang));
}

export type Grade = "again" | "good" | "easy";

/** A small SM-2 variant: three grades, intervals in days. */
export function grade(id: string, g: Grade, now = Date.now()) {
  const cs = state.cards[id];
  if (!cs) return;
  let { interval, ease, reps, lapses } = cs;
  let due: number;
  if (g === "again") {
    reps = 0;
    lapses += 1;
    ease = Math.max(1.3, ease - 0.2);
    interval = 0;
    due = now + 10 * 60 * 1000; // see it again in ten minutes
  } else {
    if (reps === 0) interval = g === "easy" ? 4 : 1;
    else if (reps === 1) interval = g === "easy" ? 6 : 3;
    else interval = Math.round(interval * ease * (g === "easy" ? 1.3 : 1));
    if (g === "easy") ease += 0.15;
    reps += 1;
    due = now + interval * DAY;
  }
  save({ ...state, cards: { ...state.cards, [id]: { due, interval, ease, reps, lapses } } });
}

export function resetProgress() {
  save({ ...empty, hideEnglish: state.hideEnglish });
}
