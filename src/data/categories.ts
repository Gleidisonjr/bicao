import type { Category, L, Lang, QuestionKind, WordForm } from '../game/types';
import { BASE_ART, EXTRA, NEW_CATEGORIES } from './extra';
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
const rows = (raw = '') => (raw.trim() ? raw.trim().split('\n').map((r) => r.split('|').map((x) => x.trim())) : []);
const l = (pt: string, en: string): L => ({ pt, en });

const art = (raw: string) => raw.split(',').map(Number);
const base = Object.fromEntries(Object.entries(BASE_ART).map(([id, raw]) => [id, raw.split(';').map(art)]));

/** Nomes e títulos têm várias palavras sem serem expressões: ficam fora do filtro. */
const NAMES = ['celebrities', 'movies', 'heroes'];
const form = (id: string, word: string): WordForm | undefined =>
  NAMES.includes(id) ? undefined : /\s/.test(word.trim()) ? 'compound' : 'simple';

export const CATEGORIES: Category[] = [...META, ...NEW_CATEGORIES].map(([id, pt, en, icon]) => ({
  id,
  icon,
  name: l(pt, en),
  words: [
    ...rows(WORDS[id]).map(([wp, we, hp, he], i) => ({
      id: `${id}-w${i}`,
      word: { ...l(wp, we), art: base[id][i] },
      hint: l(hp, he),
      form: form(id, wp),
    })),
    ...rows(EXTRA[id]).map(([w, h, a]) => ({ id: `${id}-${w}`, word: { ...l(w, w), art: art(a) }, hint: l(h, h), ptOnly: true, form: form(id, w) })),
  ],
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
/** Em inglês ficam só as palavras traduzidas. */
const ENGLISH = CATEGORIES.map((c) => ({ ...c, words: c.words.filter((w) => !w.ptOnly).map((w) => ({ ...w, form: form(c.id, w.word.en) })) })).filter((c) => c.words.length);
export const library = (words: CustomWord[], lang: Lang) => {
  const list = lang === 'en' ? ENGLISH : CATEGORIES;
  return words.length ? [...list, customCategory(words)] : list;
};
