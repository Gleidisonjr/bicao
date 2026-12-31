import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { CATEGORIES, type CustomWord } from '@/data/categories';
import { defaultSettings } from '@/game/engine';
import type { Lang, Settings } from '@/game/types';
import type { HostSnapshot } from '@/online/room';

export type LocalPlayer = { id: string; name: string; color: number };
export type Prefs = {
  lang: Lang | null;
  haptics: boolean;
  words: CustomWord[];
  players: LocalPlayer[];
  local: Settings;
  online: Settings;
  name: string;
  /** Identidade nas salas online, criada neste aparelho. */
  key: string | null;
  lastRoom: string | null;
  hosting: HostSnapshot | null;
};

const all = CATEGORIES.map((c) => c.id);
const initial: Prefs = {
  lang: null,
  haptics: true,
  words: [],
  players: [],
  local: { ...defaultSettings, categories: all },
  online: { ...defaultSettings, categories: all, typedClues: true },
  name: '',
  key: null,
  lastRoom: null,
  hosting: null,
};

const KEY = 'bicao:prefs:1';
let value = initial;
let timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();

export async function loadPrefs() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Prefs>;
      value = {
        ...initial,
        ...saved,
        local: { ...initial.local, ...saved.local },
        online: { ...initial.online, ...saved.online },
      };
    }
  } catch {
    // Dados ilegíveis: começa do zero.
  }
  subs.forEach((f) => f());
}

export const getPrefs = () => value;
export function setPrefs(patch: Partial<Prefs>) {
  value = { ...value, ...patch };
  subs.forEach((f) => f());
  clearTimeout(timer);
  timer = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(value)).catch(() => {}), 150);
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
export const usePrefs = () => useSyncExternalStore(subscribe, getPrefs, getPrefs);
