import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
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

/**
 * No navegador, quem você é numa sala pertence à aba: recarregar mantém,
 * e outra aba entra como outra pessoa (bom para testar sozinho).
 */
const TAB = ['key', 'lastRoom', 'hosting', 'name'] as const;
const web = Platform.OS === 'web';
function write(v: Prefs) {
  const shared: Partial<Prefs> = { ...v };
  if (web) {
    TAB.forEach((k) => delete shared[k]);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(TAB.map((k) => [k, v[k]]))));
    } catch {}
  }
  return AsyncStorage.setItem(KEY, JSON.stringify(shared)).catch(() => {});
}
async function read(): Promise<Partial<Prefs> | null> {
  const shared = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null') as Partial<Prefs> | null;
  if (!web) return shared;
  TAB.forEach((k) => shared && delete shared[k]);
  return { ...shared, ...JSON.parse(sessionStorage.getItem(KEY) ?? '{}') };
}
let value = initial;
let timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();

export async function loadPrefs() {
  try {
    const saved = await read();
    if (saved) {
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
  timer = setTimeout(() => write(value), 150);
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
export const usePrefs = () => useSyncExternalStore(subscribe, getPrefs, getPrefs);
