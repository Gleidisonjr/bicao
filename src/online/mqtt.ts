/**
 * Cliente MQTT 3.1.1 mínimo sobre WebSocket (QoS 0), sem dependências.
 * Funciona igual no Android, no iOS e no navegador.
 */
const enc = new TextEncoder();
const dec = new TextDecoder();

export type NetStatus = 'connecting' | 'online' | 'offline';
export interface Transport {
  subscribe(topic: string): void;
  publish(topic: string, payload: Uint8Array, retain?: boolean): void;
  onMessage: (topic: string, payload: Uint8Array) => void;
  onStatus: (s: NetStatus) => void;
  close(): void;
}

const str = (s: string) => {
  const b = enc.encode(s);
  return [b.length >> 8, b.length & 255, ...b];
};

export function packet(head: number, body: ArrayLike<number>): Uint8Array {
  const len: number[] = [];
  let n = body.length;
  do {
    const d = n % 128;
    n = Math.floor(n / 128);
    len.push(n ? d | 128 : d);
  } while (n);
  const out = new Uint8Array(1 + len.length + body.length);
  out[0] = head;
  out.set(len, 1);
  out.set(body, 1 + len.length);
  return out;
}

/** Separa os pacotes completos do que ainda está chegando. */
export function split(buf: Uint8Array): { packets: { head: number; body: Uint8Array }[]; rest: Uint8Array } {
  const packets: { head: number; body: Uint8Array }[] = [];
  let at = 0;
  while (at + 1 < buf.length) {
    let len = 0;
    let mul = 1;
    let i = at + 1;
    let complete = false;
    while (i < buf.length && i <= at + 4) {
      const d = buf[i++];
      len += (d & 127) * mul;
      mul *= 128;
      if (!(d & 128)) {
        complete = true;
        break;
      }
    }
    if (!complete || i + len > buf.length) break;
    packets.push({ head: buf[at], body: buf.slice(i, i + len) });
    at = i + len;
  }
  return { packets, rest: buf.slice(at) };
}

const KEEPALIVE = 30;

export class MqttSocket implements Transport {
  onMessage: Transport['onMessage'] = () => {};
  onStatus: Transport['onStatus'] = () => {};
  private ws: WebSocket | null = null;
  private topics = new Set<string>();
  private rest: Uint8Array = new Uint8Array(0);
  private up = false;
  private closed = false;
  private tries = 0;
  private packetId = 1;
  private lastSeen = 0;
  private ping?: ReturnType<typeof setInterval>;
  private retry?: ReturnType<typeof setTimeout>;

  constructor(private url: string) {
    this.open();
  }

  private open() {
    if (this.closed) return;
    this.onStatus('connecting');
    const ws = new WebSocket(this.url, ['mqtt']);
    ws.binaryType = 'arraybuffer';
    this.ws = ws;
    this.rest = new Uint8Array(0);
    this.lastSeen = Date.now();
    clearInterval(this.ping);
    this.ping = setInterval(() => {
      if (Date.now() - this.lastSeen > KEEPALIVE * 1000) return this.drop(ws);
      if (this.up) this.send(packet(0xc0, []));
    }, 10000);
    ws.onopen = () => {
      const id = 'bicao-' + Math.random().toString(36).slice(2, 14);
      this.send(packet(0x10, [...str('MQTT'), 4, 2, 0, KEEPALIVE, ...str(id)]));
    };
    ws.onmessage = (e) => {
      if (this.ws === ws) this.receive(new Uint8Array(e.data as ArrayBuffer));
    };
    ws.onerror = () => this.drop(ws);
    ws.onclose = () => this.drop(ws);
  }

  private drop(ws: WebSocket) {
    if (this.ws !== ws) return;
    this.ws = null;
    this.up = false;
    clearInterval(this.ping);
    try {
      ws.close();
    } catch {}
    if (this.closed) return;
    this.onStatus('offline');
    this.retry = setTimeout(() => this.open(), Math.min(8000, 500 * 2 ** this.tries++));
  }

  private send(p: Uint8Array) {
    if (this.ws?.readyState === 1) this.ws.send(p as unknown as ArrayBuffer);
  }

  private receive(chunk: Uint8Array) {
    this.lastSeen = Date.now();
    const all = new Uint8Array(this.rest.length + chunk.length);
    all.set(this.rest);
    all.set(chunk, this.rest.length);
    const { packets, rest } = split(all);
    this.rest = rest;
    for (const { head, body } of packets) {
      const type = head >> 4;
      if (type === 2) {
        if (body[1] !== 0) return this.ws && this.drop(this.ws);
        this.up = true;
        this.tries = 0;
        this.topics.forEach((t) => this.sendSubscribe(t));
        this.onStatus('online');
      } else if (type === 3) {
        const n = (body[0] << 8) | body[1];
        const from = 2 + n + (head & 6 ? 2 : 0);
        this.onMessage(dec.decode(body.slice(2, 2 + n)), body.slice(from));
      }
    }
  }

  private sendSubscribe(topic: string) {
    const id = (this.packetId = (this.packetId % 65535) + 1);
    this.send(packet(0x82, [id >> 8, id & 255, ...str(topic), 0]));
  }

  subscribe(topic: string) {
    this.topics.add(topic);
    if (this.up) this.sendSubscribe(topic);
  }

  publish(topic: string, payload: Uint8Array, retain = false) {
    if (!this.up) return;
    const t = str(topic);
    const body = new Uint8Array(t.length + payload.length);
    body.set(t);
    body.set(payload, t.length);
    this.send(packet(0x30 | (retain ? 1 : 0), body));
  }

  close() {
    this.closed = true;
    clearInterval(this.ping);
    clearTimeout(this.retry);
    this.send(packet(0xe0, []));
    const ws = this.ws;
    this.ws = null;
    // Dá tempo de o último publish sair.
    setTimeout(() => ws?.close(), 300);
  }
}
