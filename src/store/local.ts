import { useSyncExternalStore } from 'react';
import { library } from '@/data/categories';
import { newGame, reduce, startRound, toLobby } from '@/game/engine';
import type { Action, GameState } from '@/game/types';
import { getPrefs } from './prefs';

let game: GameState | null = null;
const subs = new Set<() => void>();
const ctx = () => ({ now: Date.now(), rng: Math.random });
const set = (g: GameState | null) => {
  game = g;
  subs.forEach((f) => f());
};

export const localGame = {
  begin() {
    const p = getPrefs();
    const before = game;
    const players = p.players.map((x) => ({
      ...x,
      score: before?.players.find((y) => y.id === x.id)?.score ?? 0,
      online: true,
    }));
    set(
      startRound(
        { ...newGame({ ...p.local, typedClues: false }, players), used: before?.used ?? [], round: before?.round ?? 0 },
        library(p.words, p.lang ?? 'pt'),
        ctx(),
      ),
    );
  },
  again() {
    if (game) set(startRound(toLobby(game), library(getPrefs().words, getPrefs().lang ?? 'pt'), ctx()));
  },
  act(a: Action) {
    if (game) set(reduce(game, a, ctx()));
  },
  resetScores() {
    if (game) set({ ...game, players: game.players.map((p) => ({ ...p, score: 0 })) });
  },
  get: () => game,
};
export const useLocalGame = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => void subs.delete(f);
    },
    () => game,
    () => game,
  );
