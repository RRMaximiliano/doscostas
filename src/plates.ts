import platesJson from "../content/plates.json";
import type { LanguageId } from "./types";

export interface Plate {
  id: string;
  src: string;
  width: number;
  height: number;
  coast: "pacific" | "caribbean";
  kind: "engraving" | "engraving-color" | "map";
  caption: string;
  artist: string;
  date: string;
  license: string;
  commons: string;
}

export const plates: Plate[] = platesJson as Plate[];
const byId = new Map(plates.map((p) => [p.id, p]));

export function plate(id: string): Plate {
  const p = byId.get(id);
  if (!p) throw new Error(`unknown plate ${id}`);
  return p;
}

/** How a plate is framed in a tile: whole object, or a zoomed detail of a chart. */
export interface Framing {
  id: string;
  /** CSS object-position: which part of the plate to show. */
  focus?: string;
  /** Zoom into that part (1 = no zoom). */
  zoom?: number;
}

export const heroPlate: Record<LanguageId, Framing> = {
  nawat: { id: "zapatera-pl3", focus: "50% 38%" },
  miskito: { id: "mosquito-shore-loc", focus: "50% 42%", zoom: 1.55 },
};

/** One plate per lesson, so each lesson has its own image. */
export const lessonPlates: Record<LanguageId, Framing[]> = {
  nawat: [
    { id: "zapatera-map", focus: "50% 45%", zoom: 1.35 },
    { id: "bovallius-pl15", focus: "50% 8%", zoom: 1.1 },
    { id: "bovallius-pl16", focus: "50% 22%", zoom: 1.2 },
    { id: "bovallius-pl18", focus: "50% 12%", zoom: 1.1 },
    { id: "bovallius-pl12", focus: "50% 25%", zoom: 1.1 },
    { id: "bovallius-pl11", focus: "50% 35%", zoom: 1.1 },
    { id: "bovallius-pl13", focus: "50% 30%", zoom: 1.15 },
    { id: "bovallius-pl23", focus: "50% 18%", zoom: 1.1 },
  ],
  miskito: [
    { id: "mosquitia", focus: "62% 58%", zoom: 1.8 },
    { id: "mosquito-chart", focus: "30% 30%", zoom: 1.9 },
    { id: "blewfields-harbour", focus: "45% 50%", zoom: 1.5 },
    { id: "mosquito-windward", focus: "40% 25%", zoom: 1.9 },
    { id: "mosquito-observation", focus: "55% 45%", zoom: 1.8 },
    { id: "mosquito-shore-loc", focus: "55% 22%", zoom: 2.4 },
    { id: "mosquito-chart", focus: "70% 70%", zoom: 2 },
    { id: "mosquito-windward", focus: "50% 70%", zoom: 2 },
    { id: "blewfields-harbour", focus: "75% 40%", zoom: 2 },
    { id: "mosquito-shore-loc", focus: "60% 70%", zoom: 2.4 },
    { id: "mosquito-observation", focus: "25% 60%", zoom: 2 },
  ],
};

export function lessonPlate(lang: LanguageId, n: number): Framing {
  const list = lessonPlates[lang];
  return list[n % list.length];
}
