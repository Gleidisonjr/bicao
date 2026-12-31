import { COLORS, MAX_PLAYERS, newGame, publicView, reduce, roleOf, settle, startRound, toLobby } from '../game/engine';
import type { Action, Category, GameState, PublicState, Role, Settings } from '../game/types';
import { b64, open, openFrom, playerId, roomSecrets, seal, sealFor, unb64, type Keys } from './crypto';
import type { NetStatus, Transport } from './mqtt';

/** Servidores MQTT públicos e gratuitos. A primeira letra do código diz qual é o da sala. */
export const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const CODE_SIZE = 5;

export function makeCode(broker: number, rng: () => number = Math.random) {
  const pick = (from: string) => from[Math.floor(rng() * from.length)];
  const first = [...LETTERS].filter((_, i) => i % BROKERS.length === broker).join('');
  return pick(first) + Array.from({ length: CODE_SIZE - 1 }, () => pick(LETTERS)).join('');
}
export const cleanCode = (raw: string) =>
  raw.toUpperCase().split('').filter((c) => LETTERS.includes(c)).join('').slice(0, CODE_SIZE);
export const brokerOf = (code: string) => LETTERS.indexOf(code[0]) % BROKERS.length;

const HEARTBEAT = 4000;
const RESEND = 2000;
const GONE = 15000;

type RoomAction = Exclude<Action, { type: 'accuse' } | { type: 'advance' }>;
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type Move = DistributiveOmit<RoomAction, 'by'>;
type Msg = { seq: number } & (
  | { kind: 'join'; name: string }
  | { kind: 'ping' }
  | { kind: 'leave' }
  | { kind: 'move'; move: Move }
);
type Wire = {
  host: string;
  now: number;
  closed?: boolean;
  state: PublicState;
  acks: Record<string, number>;
  roles: Record<string, string>;
};

export type RoomStatus = 'connecting' | 'joining' | 'in' | 'notfound' | 'full' | 'closed' | 'kicked';
export type RoomView = {
  code: string;
  me: string;
  hostId: string;
  isHost: boolean;
  status: RoomStatus;
  net: NetStatus;
  /** Sem sinal do aparelho que conduz a sala. */
  hostAway: boolean;
  state: PublicState | null;
  role: Role | null;
};
export interface Room {
  view(): RoomView;
  onChange: () => void;
  move(m: Move): void;
  leave(): void;
}

export type HostSnapshot = {
  code: string;
  state: GameState;
  seqs: Record<string, number>;
  pubs: Record<string, string>;
  /** Sala conduzida por uma tela que não joga. */
  tv?: boolean;
};

export class HostRoom implements Room {
  onChange = () => {};
  onSave: (s: HostSnapshot | null) => void = () => {};
  private state: GameState;
  private net: NetStatus = 'connecting';
  private seqs: Record<string, number>;
  private pubs: Record<string, string>;
  private seen: Record<string, number> = {};
  private secrets;
  private timer;
  private lastBeat = 0;
  private done = false;
  readonly me: string;

  constructor(
    readonly code: string,
    private wire: Transport,
    private keys: Keys,
    name: string,
    settings: Settings,
    private categories: () => Category[],
    saved?: HostSnapshot,
    readonly tv = false,
  ) {
    this.me = playerId(keys.publicKey);
    this.secrets = roomSecrets(code);
    this.seqs = saved?.seqs ?? {};
    this.pubs = saved?.pubs ?? {};
    this.state = saved?.state ?? newGame(settings, tv ? [] : [{ id: this.me, name, color: 0, score: 0, online: true }]);
    for (const p of this.state.players) this.seen[p.id] = Date.now();
    wire.onStatus = (s) => {
      this.net = s;
      if (s === 'online') this.broadcast();
      this.onChange();
    };
    wire.onMessage = (_t, data) => this.receive(data);
    wire.subscribe(this.secrets.topic + '/a');
    this.timer = setInterval(() => this.tick(), 1000);
    this.save();
  }

  private ctx = () => ({ now: Date.now(), rng: Math.random });

  private receive(data: Uint8Array) {
    const outer = open(data, this.secrets.key);
    if (!outer || typeof outer.pub !== 'string' || typeof outer.box !== 'string') return;
    let pub: Uint8Array;
    try {
      pub = unb64(outer.pub);
    } catch {
      return;
    }
    const msg = openFrom(outer.box, pub, this.keys) as Msg | null;
    if (!msg || typeof msg.seq !== 'number') return;
    const id = playerId(pub);
    if (id === this.me) return;
    const known = this.state.players.find((p) => p.id === id);
    this.seen[id] = Date.now();
    if (msg.kind === 'ping') {
      if (known && !known.online) this.set({ ...this.state, players: this.mark(id, true) });
      return;
    }
    if (msg.seq <= (this.seqs[id] ?? 0)) return;
    if (msg.kind === 'join') {
      if (!known && this.state.players.length >= MAX_PLAYERS) return this.broadcast();
      this.seqs[id] = msg.seq;
      this.pubs[id] = outer.pub;
      this.set({ ...this.state, players: known ? this.mark(id, true) : this.add(id, String(msg.name ?? '')) });
      return;
    }
    if (!known) return;
    this.seqs[id] = msg.seq;
    if (msg.kind === 'leave') this.drop(id);
    else if (msg.kind === 'move' && this.valid(msg.move)) this.set(reduce(this.state, { ...msg.move, by: id } as Action, this.ctx()));
    else this.broadcast();
  }

  /** O que chega da rede não é de confiança: confere tipos e tamanhos. */
  private valid(m: Move | undefined): m is Move {
    if (!m || typeof m !== 'object') return false;
    switch (m.type) {
      case 'ready':
      case 'pass':
        return true;
      case 'answer':
      case 'clue':
        return typeof m.text === 'string';
      case 'inspect':
      case 'vote':
        return typeof m.target === 'string';
      case 'guess':
        return Number.isInteger(m.index);
      case 'stroke':
        return (
          !!m.stroke &&
          typeof m.stroke.color === 'string' &&
          /^#[0-9a-f]{6}$/i.test(m.stroke.color) &&
          m.stroke.width > 0 &&
          m.stroke.width <= 40 &&
          Array.isArray(m.stroke.pts) &&
          m.stroke.pts.length <= 800 &&
          m.stroke.pts.every((n) => Number.isFinite(n))
        );
      default:
        return false;
    }
  }

  private mark = (id: string, online: boolean) => this.state.players.map((p) => (p.id === id ? { ...p, online } : p));

  private add(id: string, raw: string) {
    const base = raw.replace(/\s+/g, ' ').trim().slice(0, 14) || 'Convidado';
    const names = this.state.players.map((p) => p.name.toLowerCase());
    let name = base;
    for (let n = 2; names.includes(name.toLowerCase()); n++) name = `${base} ${n}`;
    const taken = this.state.players.map((p) => p.color);
    const color = Array.from({ length: COLORS }, (_, i) => i).find((c) => !taken.includes(c)) ?? 0;
    return [...this.state.players, { id, name, color, score: 0, online: true }];
  }

  private drop(id: string) {
    const players =
      this.state.phase === 'lobby' ? this.state.players.filter((p) => p.id !== id) : this.mark(id, false);
    this.set(settle({ ...this.state, players }, this.ctx()));
  }

  private lastTick = Date.now();
  private tick() {
    const now = Date.now();
    // Aba em segundo plano ou celular bloqueado: quem parou fui eu, não os outros.
    if (now - this.lastTick > 5000) for (const id of Object.keys(this.seen)) this.seen[id] = now;
    this.lastTick = now;
    this.seen[this.me] = now;
    const lost = this.state.players.filter((p) => p.online && now - (this.seen[p.id] ?? 0) > GONE);
    if (lost.length) {
      const ids = lost.map((p) => p.id);
      this.set(
        settle(
          { ...this.state, players: this.state.players.map((p) => (ids.includes(p.id) ? { ...p, online: false } : p)) },
          this.ctx(),
        ),
      );
    }
    if (this.state.phase === 'discuss' && this.state.endsAt && now > this.state.endsAt + 500) this.advance();
    if (now - this.lastBeat >= HEARTBEAT) this.broadcast();
  }

  private set(next: GameState) {
    if (next !== this.state) {
      this.state = next;
      this.save();
      this.onChange();
    }
    this.broadcast();
  }

  private save() {
    if (!this.done) this.onSave({ code: this.code, state: this.state, seqs: this.seqs, pubs: this.pubs, tv: this.tv });
  }

  private broadcast(closed = false) {
    if (this.done) return;
    this.lastBeat = Date.now();
    const roles: Wire['roles'] = {};
    for (const p of this.state.players) {
      const role = this.pubs[p.id] && roleOf(this.state, p.id);
      if (role) roles[p.id] = sealFor(role, unb64(this.pubs[p.id]), this.keys);
    }
    const wire: Wire = {
      host: b64(this.keys.publicKey),
      now: Date.now(),
      closed,
      state: publicView(this.state),
      acks: this.seqs,
      roles,
    };
    this.wire.publish(this.secrets.topic + '/s', seal(wire, this.secrets.key), true);
  }

  view(): RoomView {
    return {
      code: this.code,
      me: this.me,
      hostId: this.me,
      isHost: true,
      status: 'in',
      net: this.net,
      hostAway: false,
      state: publicView(this.state),
      role: roleOf(this.state, this.me),
    };
  }

  move = (m: Move) => this.set(reduce(this.state, { ...m, by: this.me } as Action, this.ctx()));
  advance = () => this.set(reduce(this.state, { type: 'advance' }, this.ctx()));
  start = () => this.set(startRound(this.state, this.categories(), this.ctx()));
  lobby = () => this.set({ ...toLobby(this.state), players: this.state.players.filter((p) => p.online) });
  configure = (settings: Settings) => this.set({ ...this.state, settings });
  kick = (id: string) => {
    if (id === this.me) return;
    delete this.pubs[id];
    this.set({ ...this.state, players: this.state.players.filter((p) => p.id !== id) });
  };

  leave() {
    this.broadcast(true);
    this.wire.publish(this.secrets.topic + '/s', new Uint8Array(0), true);
    this.onSave(null);
    this.dispose();
  }

  dispose() {
    this.done = true;
    clearInterval(this.timer);
    this.wire.close();
  }
}

export class GuestRoom implements Room {
  onChange = () => {};
  readonly me: string;
  private status: RoomStatus = 'connecting';
  private net: NetStatus = 'connecting';
  private host: Uint8Array | null = null;
  private state: PublicState | null = null;
  private role: Role | null = null;
  private pending: Msg[] = [];
  private seq = 0;
  private wasIn = false;
  private lastState = 0;
  private lastPing = 0;
  private since = Date.now();
  private secrets;
  private timer;

  constructor(
    readonly code: string,
    private wire: Transport,
    private keys: Keys,
    private name: string,
    /** Só assiste: é a tela da TV. */
    readonly watch = false,
  ) {
    this.me = playerId(keys.publicKey);
    this.secrets = roomSecrets(code);
    wire.onStatus = (s) => {
      this.net = s;
      if (s === 'online' && this.status === 'connecting') {
        this.status = 'joining';
        this.since = Date.now();
      }
      this.onChange();
    };
    wire.onMessage = (_t, data) => this.receive(data);
    wire.subscribe(this.secrets.topic + '/s');
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private receive(data: Uint8Array) {
    const msg = open(data, this.secrets.key) as Wire | null;
    if (!msg?.state || typeof msg.host !== 'string') return;
    // A primeira chave vista é a do anfitrião; outra se passando por ele é ignorada.
    const host = unb64(msg.host);
    if (this.host && b64(this.host) !== msg.host) return;
    this.host = host;
    this.lastState = Date.now();
    if (msg.closed) {
      this.status = 'closed';
      this.stop();
      this.onChange();
      return;
    }
    const ack = msg.acks[this.me] ?? 0;
    this.pending = this.pending.filter((m) => m.seq > ack);
    const skew = Date.now() - msg.now;
    this.state = { ...msg.state, endsAt: msg.state.endsAt && msg.state.endsAt + skew };
    const mine = msg.state.players.some((p) => p.id === this.me);
    if (this.watch) {
      this.status = 'in';
    } else if (mine) {
      this.wasIn = true;
      this.status = 'in';
      // Responde na chegada também: em segundo plano o navegador atrasa os relógios.
      if (Date.now() - this.lastPing >= HEARTBEAT - 500) {
        this.lastPing = Date.now();
        this.send({ kind: 'ping', seq: 0 });
      }
      this.role = msg.roles[this.me] ? (openFrom(msg.roles[this.me], host, this.keys) as Role | null) : null;
    } else if (this.wasIn) {
      this.status = 'kicked';
      this.stop();
    } else if (msg.state.players.length >= MAX_PLAYERS) {
      this.status = 'full';
    } else {
      this.status = 'joining';
      if (!this.pending.some((m) => m.kind === 'join')) this.queue({ kind: 'join', name: this.name });
    }
    this.onChange();
  }

  private queue(m: DistributiveOmit<Msg, 'seq'>) {
    // Relógio como base: depois de recarregar a página, a contagem continua subindo.
    this.seq = Math.max(this.seq + 1, Date.now());
    const msg = { ...m, seq: this.seq } as Msg;
    this.pending.push(msg);
    this.send(msg);
  }

  private send(m: Msg) {
    if (!this.host) return;
    const outer = { pub: b64(this.keys.publicKey), box: sealFor(m, this.host, this.keys) };
    this.wire.publish(this.secrets.topic + '/a', seal(outer, this.secrets.key));
  }

  private lastResend = 0;
  private tick() {
    const now = Date.now();
    if (this.status === 'joining' && now - this.since > 15000) this.status = 'notfound';
    if (this.status === 'connecting' && now - this.since > 20000) this.status = 'notfound';
    if (now - this.lastPing >= HEARTBEAT && this.wasIn) {
      this.lastPing = now;
      this.send({ kind: 'ping', seq: 0 });
    }
    if (now - this.lastResend >= RESEND) {
      this.lastResend = now;
      this.pending.forEach((m) => this.send(m));
    }
    this.onChange();
  }

  view(): RoomView {
    return {
      code: this.code,
      me: this.me,
      hostId: this.host ? playerId(this.host) : '',
      isHost: false,
      status: this.status,
      net: this.net,
      hostAway: (this.wasIn || this.watch) && this.lastState > 0 && Date.now() - this.lastState > GONE,
      state: this.state,
      role: this.role && this.role.round === this.state?.round ? this.role : null,
    };
  }

  move = (m: Move) => this.queue({ kind: 'move', move: m });

  private stop() {
    clearInterval(this.timer);
    this.wire.close();
  }
  leave() {
    if (this.wasIn && this.status === 'in') this.send({ kind: 'leave', seq: Math.max(this.seq + 1, Date.now()) });
    this.stop();
  }
}
