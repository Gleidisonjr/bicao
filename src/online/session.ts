import * as Crypto from 'expo-crypto';
import { useSyncExternalStore } from 'react';
import nacl from 'tweetnacl';
import { library } from '@/data/categories';
import { getPrefs, setPrefs } from '@/store/prefs';
import { b64, keysFrom, newKeys } from './crypto';
import { MqttSocket } from './mqtt';
import { BROKERS, brokerOf, GuestRoom, HostRoom, makeCode, type Room, type RoomView } from './room';

nacl.setPRNG((x, n) => x.set(Crypto.getRandomBytes(n)));

let room: Room | null = null;
let view: RoomView | null = null;
const subs = new Set<() => void>();
const refresh = () => {
  view = room?.view() ?? null;
  subs.forEach((f) => f());
};

function identity() {
  const { key } = getPrefs();
  if (key) return keysFrom(key);
  const fresh = newKeys();
  setPrefs({ key: b64(fresh.secretKey) });
  return fresh;
}

function attach(next: Room) {
  room = next;
  room.onChange = refresh;
  refresh();
}

/** Primeiro servidor que responder; a letra inicial do código guarda a escolha. */
async function pickBroker(): Promise<number> {
  for (let i = 0; i < BROKERS.length; i++) {
    const ok = await new Promise<boolean>((resolve) => {
      const probe = new MqttSocket(BROKERS[i]);
      const end = (v: boolean) => {
        clearTimeout(t);
        probe.onStatus = () => {};
        probe.close();
        resolve(v);
      };
      const t = setTimeout(() => end(false), 6000);
      probe.onStatus = (s) => {
        if (s === 'online') end(true);
        if (s === 'offline') end(false);
      };
    });
    if (ok) return i;
  }
  return -1;
}

const categories = () => library(getPrefs().words, getPrefs().lang ?? 'pt');

export const session = {
  get: () => room,
  host: () => (room instanceof HostRoom ? room : null),
  /** Devolve false quando nenhum servidor responde. */
  async create(tv = false): Promise<boolean> {
    session.leave();
    const broker = await pickBroker();
    if (broker < 0) return false;
    const { name, online } = getPrefs();
    const code = makeCode(broker);
    const h = new HostRoom(code, new MqttSocket(BROKERS[broker]), identity(), name, online, categories, undefined, tv);
    h.onSave = (hosting) => setPrefs({ hosting });
    attach(h);
    return true;
  },
  resume() {
    const saved = getPrefs().hosting;
    if (!saved) return;
    room = null;
    const wire = new MqttSocket(BROKERS[brokerOf(saved.code)]);
    const h = new HostRoom(saved.code, wire, identity(), getPrefs().name, saved.state.settings, categories, saved, saved.tv);
    h.onSave = (hosting) => setPrefs({ hosting });
    attach(h);
  },
  join(code: string, watch = false) {
    session.leave();
    if (!watch) setPrefs({ lastRoom: code });
    attach(new GuestRoom(code, new MqttSocket(BROKERS[brokerOf(code)]), identity(), getPrefs().name, watch));
  },
  leave() {
    if (!room) return;
    room.onChange = () => {};
    room.leave();
    room = null;
    refresh();
  },
};

export const useRoom = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => void subs.delete(f);
    },
    () => view,
    () => view,
  );
