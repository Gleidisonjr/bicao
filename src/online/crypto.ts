import nacl from 'tweetnacl';

const enc = new TextEncoder();
const dec = new TextDecoder();
export type Keys = nacl.BoxKeyPair;

export const newKeys = () => nacl.box.keyPair();
export const keysFrom = (secret: string): Keys => nacl.box.keyPair.fromSecretKey(unb64(secret));
export const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const b64 = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join(''));
export const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const playerId = (pub: Uint8Array) => hex(nacl.hash(pub).slice(0, 6));

const join = (a: Uint8Array, b: Uint8Array) => {
  const out = new Uint8Array(a.length + b.length);
  out.set(a);
  out.set(b, a.length);
  return out;
};
const parse = (b: Uint8Array | null) => {
  if (!b) return null;
  try {
    return JSON.parse(dec.decode(b));
  } catch {
    return null;
  }
};

/** Do código da sala saem o endereço (tópico) e a chave que cifra tudo. */
export function roomSecrets(code: string) {
  const h = nacl.hash(enc.encode('bicao/1/' + code));
  return { topic: 'bicao/1/' + hex(h.slice(32, 48)), key: h.slice(0, 32) };
}

export function seal(value: unknown, key: Uint8Array) {
  const nonce = nacl.randomBytes(24);
  return join(nonce, nacl.secretbox(enc.encode(JSON.stringify(value)), nonce, key));
}
export function open(data: Uint8Array, key: Uint8Array) {
  if (data.length < 40) return null;
  return parse(nacl.secretbox.open(data.slice(24), data.slice(0, 24), key));
}

/** Só o destinatário lê, e ele sabe quem mandou. */
export function sealFor(value: unknown, to: Uint8Array, mine: Keys) {
  const nonce = nacl.randomBytes(24);
  return b64(join(nonce, nacl.box(enc.encode(JSON.stringify(value)), nonce, to, mine.secretKey)));
}
export function openFrom(data: string, from: Uint8Array, mine: Keys) {
  try {
    const b = unb64(data);
    return parse(nacl.box.open(b.slice(24), b.slice(0, 24), from, mine.secretKey));
  } catch {
    return null;
  }
}
