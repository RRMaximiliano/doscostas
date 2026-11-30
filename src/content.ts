import miskitoJson from "../content/miskito.json";
import nawatJson from "../content/nawat.json";
import type { Course, LanguageId, Lesson, VocabItem } from "./types";

export const courses: Record<LanguageId, Course> = {
  miskito: miskitoJson as Course,
  nawat: nawatJson as Course,
};

export const languageIds: LanguageId[] = ["nawat", "miskito"];

export function getLesson(lang: LanguageId, n: number): Lesson | undefined {
  return courses[lang].lessons.find((l) => l.number === n);
}

/** Lowercase, drop hyphens and edge punctuation, so "Nu-yak," matches "nuyak". */
export function wordKey(w: string): string {
  return w
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "")
    .replace(/-/g, "");
}

export interface Gloss extends VocabItem {
  lesson: number;
}

/**
 * Word lookup built only from each course's own vocabulary lists, so a gloss
 * is shown only when the source course glosses that exact form.
 */
function buildGlossary(course: Course): Map<string, Gloss> {
  const map = new Map<string, Gloss>();
  for (const lesson of course.lessons) {
    for (const item of lesson.vocab) {
      const forms = item.term
        .split(/\s*(?:~|\/|,)\s*/)
        .map((f) => f.replace(/\(.*?\)/g, ""))
        .filter((f) => f && !/\s/.test(f.trim()));
      for (const form of forms) {
        const key = wordKey(form);
        if (key && !map.has(key)) map.set(key, { ...item, lesson: lesson.number });
      }
    }
  }
  return map;
}

export const glossaries: Record<LanguageId, Map<string, Gloss>> = {
  miskito: buildGlossary(courses.miskito),
  nawat: buildGlossary(courses.nawat),
};

export const languageMeta: Record<
  LanguageId,
  { coast: string; where: string; status: string; sample: [string, string] }
> = {
  nawat: {
    coast: "Pacific",
    where: "Once spoken by the Nicarao around Rivas, Masaya and Ometepe. Still spoken in western El Salvador.",
    status: "Extinct in Nicaragua since the late 1800s. Critically endangered in El Salvador.",
    sample: ["Weli titaketza Nawat?", "Can you speak Nawat?"],
  },
  miskito: {
    coast: "Caribbean",
    where: "Spoken along the Caribbean coast, around Bilwi, and up the Coco River.",
    status: "Nicaragua's most widely spoken Indigenous language, also spoken in Honduras.",
    sample: ["Inglis aisisma ki?", "Do you speak English?"],
  },
};
