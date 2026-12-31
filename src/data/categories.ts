import type { Category, L, QuestionKind } from '../game/types';
import { QUESTIONS } from './questions';
import { WORDS } from './words';

const META: [string, string, string, string][] = [
  ['classic', 'Clássicos', 'Classics', 'cube-outline'],
  ['celebrities', 'Famosos', 'Celebrities', 'star-face'],
  ['movies', 'Filmes', 'Movies', 'movie-open-outline'],
  ['food', 'Comida', 'Food', 'food-drumstick-outline'],
  ['party', 'Festa', 'Party', 'party-popper'],
  ['sports', 'Esportes', 'Sports', 'soccer'],
  ['places', 'Lugares', 'Places', 'map-marker-outline'],
  ['christmas', 'Natal', 'Christmas', 'pine-tree'],
  ['games', 'Jogos', 'Games', 'gamepad-variant-outline'],
  ['music', 'Música', 'Music', 'music'],
  ['travel', 'Viagem', 'Travel', 'bag-suitcase-outline'],
  ['work', 'Trabalho', 'Work', 'briefcase-outline'],
];
const KIND: Record<string, QuestionKind> = { t: 'text', s: 'score', e: 'emoji' };
const rows = (raw: string) => raw.trim().split('\n').map((r) => r.split('|').map((x) => x.trim()));
const l = (pt: string, en: string): L => ({ pt, en });

export const CATEGORIES: Category[] = META.map(([id, pt, en, icon]) => ({
  id,
  icon,
  name: l(pt, en),
  words: rows(WORDS[id]).map(([wp, we, hp, he], i) => ({ id: `${id}-w${i}`, word: l(wp, we), hint: l(hp, he) })),
  questions: rows(QUESTIONS[id]).map(([k, rp, re, fp, fe], i) => ({
    id: `${id}-q${i}`,
    kind: KIND[k],
    real: l(rp, re),
    fake: l(fp, fe),
  })),
}));

export const CUSTOM_ID = 'custom';
export type CustomWord = { word: string; hint: string };
export function customCategory(words: CustomWord[]): Category {
  return {
    id: CUSTOM_ID,
    icon: 'pencil-outline',
    name: l('Minhas palavras', 'My words'),
    words: words.map((w) => ({
      id: `custom-${w.word}`,
      word: l(w.word, w.word),
      hint: l(w.hint || 'sem dica', w.hint || 'no hint'),
    })),
    questions: [],
  };
}
export const withCustom = (words: CustomWord[]) => (words.length ? [...CATEGORIES, customCategory(words)] : CATEGORIES);
