import type { Action, Category, GameState, L, Phase, Player, PublicState, Role, Secret, Settings } from './types';

export type Ctx = { now: number; rng: () => number };
export const COLORS = 12;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_TEXT = 80;
const OPTIONS = 6;

export const defaultSettings: Settings = {
  mode: 'word',
  categories: [],
  impostors: 1,
  hint: true,
  showCategory: true,
  partners: true,
  timer: 180,
  rounds: 1,
  secretVote: true,
  typedClues: false,
};

export const maxImpostors = (players: number) => Math.max(1, Math.floor((players - 1) / 2));

export function shuffle<T>(list: readonly T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newGame(settings: Settings, players: Player[] = []): GameState {
  return { phase: 'lobby', settings, players, round: 0, used: [], ...emptyRound() };
}

function emptyRound() {
  return {
    order: [] as string[],
    turn: 0,
    secret: null as Secret | null,
    impostors: [] as string[],
    ready: [] as string[],
    answers: {} as Record<string, string>,
    clues: [] as GameState['clues'],
    strokes: [] as GameState['strokes'],
    votes: {} as Record<string, string>,
    accused: [] as string[],
    options: [] as L[],
    guess: null as number | null,
    outcome: null as GameState['outcome'],
    endsAt: null as number | null,
  };
}

export const usable = (categories: Category[], settings: Settings) =>
  categories.filter(
    (c) => settings.categories.includes(c.id) && (settings.mode === 'question' ? c.questions : c.words).length > 0,
  );

export function canStart(s: GameState, categories: Category[]) {
  return s.players.filter((p) => p.online).length >= MIN_PLAYERS && usable(categories, s.settings).length > 0;
}

export function startRound(s: GameState, categories: Category[], ctx: Ctx): GameState {
  if (!canStart(s, categories)) return s;
  const pool = usable(categories, s.settings);
  const question = s.settings.mode === 'question';
  const all = pool.flatMap((c) => (question ? c.questions : c.words).map((item) => ({ c, id: item.id })));
  let used = s.used;
  let fresh = all.filter((x) => !used.includes(x.id));
  if (!fresh.length) {
    const ids = new Set(all.map((x) => x.id));
    used = used.filter((id) => !ids.has(id));
    fresh = all;
  }
  // Sorteia a categoria antes do item, para uma lista grande não dominar.
  const cats = [...new Set(fresh.map((x) => x.c))];
  const cat = cats[Math.floor(ctx.rng() * cats.length)];
  const inCat = fresh.filter((x) => x.c === cat);
  const pick = inCat[Math.floor(ctx.rng() * inCat.length)];

  const order = shuffle(s.players.filter((p) => p.online).map((p) => p.id), ctx.rng);
  const count = Math.min(s.settings.impostors, maxImpostors(order.length));
  const impostors = shuffle(order, ctx.rng).slice(0, count);

  let secret: Secret;
  let options: L[] = [];
  if (question) {
    const q = cat.questions.find((x) => x.id === pick.id)!;
    secret = { category: cat.name, kind: q.kind, real: q.real, fake: q.fake };
  } else {
    const w = cat.words.find((x) => x.id === pick.id)!;
    secret = { category: cat.name, word: w.word, hint: w.hint };
    const others = shuffle(cat.words.filter((x) => x.id !== w.id), ctx.rng).slice(0, OPTIONS - 1);
    options = shuffle([w, ...others], ctx.rng).map((x) => x.word);
  }
  return {
    ...s,
    ...emptyRound(),
    phase: question ? 'answer' : 'reveal',
    round: s.round + 1,
    used: [...used, pick.id],
    order,
    secret,
    impostors,
    options,
  };
}

export const toLobby = (s: GameState): GameState => ({ ...s, ...emptyRound(), phase: 'lobby' });

const active = (s: GameState) => s.order.filter((id) => s.players.find((p) => p.id === id)?.online);
const allIn = (s: GameState, done: string[]) => active(s).every((id) => done.includes(id));
const totalTurns = (s: GameState) => s.order.length * s.settings.rounds;
export const currentTurn = (s: Pick<GameState, 'order' | 'turn'>) => s.order[s.turn % s.order.length];

function enter(s: GameState, phase: Phase, ctx: Ctx): GameState {
  const next = { ...s, phase, endsAt: null as number | null };
  if (phase === 'discuss' && s.settings.timer) next.endsAt = ctx.now + s.settings.timer * 1000;
  if (phase === 'clues' || phase === 'draw') return skipAbsent({ ...next, turn: 0 }, ctx);
  return next;
}

function skipAbsent(s: GameState, ctx: Ctx): GameState {
  let turn = s.turn;
  const here = active(s);
  if (here.length) while (turn < totalTurns(s) && !here.includes(s.order[turn % s.order.length])) turn++;
  if (turn >= totalTurns(s)) return enter({ ...s, turn }, 'discuss', ctx);
  return { ...s, turn };
}

const afterReveal = (s: GameState): Phase =>
  s.settings.mode === 'draw' ? 'draw' : s.settings.typedClues ? 'clues' : 'discuss';

/** Os N mais votados; empate na linha de corte não acusa ninguém dali. */
export function tally(votes: Record<string, string>, seats: number): string[] {
  const count = new Map<string, number>();
  for (const t of Object.values(votes)) count.set(t, (count.get(t) ?? 0) + 1);
  const ranked = [...count.entries()].sort((a, b) => b[1] - a[1]);
  if (ranked.length <= seats) return ranked.map(([id]) => id);
  const cut = ranked[seats][1];
  return ranked.slice(0, seats).filter(([, n]) => n > cut).map(([id]) => id);
}

function closeVote(s: GameState, accused: string[], ctx: Ctx): GameState {
  const next = { ...s, accused };
  const caught = s.impostors.every((id) => accused.includes(id));
  if (!caught) return finish(next, 'escaped');
  // No modo pergunta não há palavra para adivinhar.
  if (s.settings.mode === 'question' || s.options.length < 2) return finish(next, 'caught');
  return enter(next, 'guess', ctx);
}

function finish(s: GameState, reason: 'caught' | 'escaped' | 'guessed'): GameState {
  const winner = reason === 'caught' ? 'guests' : 'impostors';
  const deltas: Record<string, number> = {};
  for (const id of s.order) {
    const imp = s.impostors.includes(id);
    let d = 0;
    if (imp) d = reason === 'escaped' ? 3 : reason === 'guessed' ? 2 : 0;
    else {
      if (winner === 'guests') d += 2;
      if (s.impostors.includes(s.votes[id])) d += 1;
    }
    deltas[id] = d;
  }
  return {
    ...s,
    phase: 'result',
    endsAt: null,
    outcome: { winner, reason, deltas },
    players: s.players.map((p) => ({ ...p, score: p.score + (deltas[p.id] ?? 0) })),
  };
}

/** Reavalia a fase quando alguém age ou sai. */
export function settle(s: GameState, ctx: Ctx): GameState {
  if (!s.order.length || !active(s).length) return s;
  if (s.phase === 'reveal' && allIn(s, s.ready)) return enter(s, afterReveal(s), ctx);
  if (s.phase === 'answer' && allIn(s, Object.keys(s.answers))) return enter(s, 'discuss', ctx);
  if (s.phase === 'clues' || s.phase === 'draw') return skipAbsent(s, ctx);
  if (s.phase === 'vote' && allIn(s, Object.keys(s.votes))) return closeVote(s, tally(s.votes, s.impostors.length), ctx);
  if (s.phase === 'guess' && !s.impostors.some((id) => active(s).includes(id))) return finish(s, 'caught');
  return s;
}

const clean = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);

export function reduce(s: GameState, a: Action, ctx: Ctx): GameState {
  if ('by' in a && !s.order.includes(a.by)) return s;
  switch (a.type) {
    case 'ready':
      if (s.phase !== 'reveal' || s.ready.includes(a.by)) return s;
      return settle({ ...s, ready: [...s.ready, a.by] }, ctx);
    case 'answer': {
      const text = clean(a.text);
      if (s.phase !== 'answer' || !text) return s;
      return settle({ ...s, answers: { ...s.answers, [a.by]: text } }, ctx);
    }
    case 'clue': {
      const text = clean(a.text);
      if (s.phase !== 'clues' || currentTurn(s) !== a.by || !text) return s;
      return settle({ ...s, clues: [...s.clues, { by: a.by, text }], turn: s.turn + 1 }, ctx);
    }
    case 'stroke':
      if (s.phase !== 'draw' || currentTurn(s) !== a.by || a.stroke.pts.length < 2) return s;
      return settle({ ...s, strokes: [...s.strokes, { ...a.stroke, by: a.by }], turn: s.turn + 1 }, ctx);
    case 'pass':
      if ((s.phase !== 'draw' && s.phase !== 'clues') || currentTurn(s) !== a.by) return s;
      return settle({ ...s, turn: s.turn + 1 }, ctx);
    case 'vote':
      if (s.phase !== 'vote' || a.by === a.target || !s.order.includes(a.target)) return s;
      return settle({ ...s, votes: { ...s.votes, [a.by]: a.target } }, ctx);
    case 'accuse': {
      if (s.phase !== 'vote') return s;
      const targets = [...new Set(a.targets)].filter((id) => s.order.includes(id)).slice(0, s.impostors.length);
      return closeVote({ ...s, votes: {} }, targets, ctx);
    }
    case 'guess':
      if (s.phase !== 'guess' || !s.impostors.includes(a.by) || !s.options[a.index]) return s;
      return finish(
        { ...s, guess: a.index },
        s.options[a.index].pt === s.secret?.word?.pt && s.options[a.index].en === s.secret?.word?.en ? 'guessed' : 'caught',
      );
    case 'advance':
      switch (s.phase) {
        case 'reveal':
          return enter(s, afterReveal(s), ctx);
        case 'answer':
          return enter(s, 'discuss', ctx);
        case 'clues':
        case 'draw':
          return skipAbsent({ ...s, turn: s.turn + 1 }, ctx);
        case 'discuss':
          return enter(s, 'vote', ctx);
        case 'vote':
          return closeVote(s, tally(s.votes, s.impostors.length), ctx);
        case 'guess':
          return finish(s, 'caught');
        default:
          return s;
      }
  }
}

export function roleOf(s: GameState, id: string): Role | null {
  if (!s.secret || !s.order.includes(id)) return null;
  const impostor = s.impostors.includes(id);
  const { secret, settings, round } = s;
  // No modo pergunta ninguém é avisado: descobrir que a sua era outra faz parte do jogo.
  if (settings.mode === 'question')
    return { round, impostor: false, question: impostor ? secret.fake : secret.real, kind: secret.kind };
  if (!impostor) return { round, impostor, word: secret.word, category: secret.category };
  return {
    round,
    impostor,
    hint: settings.hint ? secret.hint : undefined,
    category: settings.showCategory ? secret.category : undefined,
    partners: settings.partners ? s.impostors.filter((x) => x !== id) : undefined,
  };
}

export function publicView(s: GameState): PublicState {
  const { used: _used, secret, impostors, votes, answers, options, ...rest } = s;
  const over = s.phase === 'result';
  const answersOpen = s.phase !== 'answer';
  let shown: Secret | null = null;
  if (over) shown = secret;
  else if (s.settings.mode === 'question' && answersOpen && secret)
    shown = { category: secret.category, kind: secret.kind, real: secret.real };
  return {
    ...rest,
    secret: shown,
    impostors: over || s.phase === 'guess' ? impostors : [],
    votes: over || s.phase === 'guess' ? votes : {},
    voted: Object.keys(votes),
    answered: Object.keys(answers),
    answers: answersOpen ? answers : {},
    options: s.phase === 'guess' || over ? options : [],
  };
}
