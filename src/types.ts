export type LanguageId = "miskito" | "nawat";

export type Block =
  | { type: "model"; pairs: [string, string][] }
  | { type: "exercise"; instructions: string[]; items: { prompt: string; answer: string }[] }
  | { type: "comment"; text: string }
  | { type: "note"; text: string }
  | { type: "text"; text: string }
  | { type: "table"; caption: string | null; header: string[] | null; rows: string[][]; targetCols?: number[] };

export interface Section {
  id: string;
  heading: string;
  blocks: Block[];
}

export interface VocabItem {
  term: string;
  pos: string;
  gloss: string;
  note: string | null;
  section: string | null;
}

export interface ReviewPrompt {
  english: string;
  target: string;
}

export interface Reading {
  type: "reading";
  title: string;
  target: string[];
  english: string[];
  questions: { question: string; answer: string }[];
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  titleEn: string;
  sections: Section[];
  vocab: VocabItem[];
  review: ReviewPrompt[];
  readings: Reading[];
  source: {
    work: string;
    page: string;
    url: string;
    revid: number;
    timestamp: string;
    license: string;
  };
}

export interface Course {
  language: LanguageId;
  name: string;
  autonym: string;
  courseSource: { title: string; url: string; license: string; note: string };
  lessons: Lesson[];
}
