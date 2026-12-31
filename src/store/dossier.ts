import type { PublicState } from '../game/types';

export type Person = {
  name: string;
  color: number;
  rounds: number;
  /** Vezes de bicão, e quantas se deu bem. */
  bicao: number;
  won: number;
  votes: number;
  right: number;
  /** Votos que levou sendo inocente. */
  blamed: number;
};
export type Dossier = { people: Record<string, Person>; pairs: Record<string, number>; seen: string[] };
export const emptyDossier: Dossier = { people: {}, pairs: {}, seen: [] };

const key = (name: string) => name.trim().toLowerCase();

/** Soma uma rodada terminada. A assinatura evita contar duas vezes a mesma. */
export function record(d: Dossier, s: PublicState, game: string): Dossier {
  const sig = `${game}/${s.round}`;
  if (s.phase !== 'result' || !s.outcome || d.seen.includes(sig)) return d;
  const people = { ...d.people };
  const pairs = { ...d.pairs };
  const who = Object.fromEntries(s.players.map((p) => [p.id, p]));
  for (const id of s.order) {
    const p = who[id];
    if (!p) continue;
    const old = people[key(p.name)] ?? { rounds: 0, bicao: 0, won: 0, votes: 0, right: 0, blamed: 0 };
    const imp = s.impostors.includes(id);
    const target = s.votes[id];
    people[key(p.name)] = {
      name: p.name,
      color: p.color,
      rounds: old.rounds + 1,
      bicao: old.bicao + (imp ? 1 : 0),
      won: old.won + (imp && s.outcome.winner === 'impostors' ? 1 : 0),
      // Bicão e Cúmplice votam para despistar: não conta como faro.
      votes: old.votes + (target && !imp && s.specials.ally !== id ? 1 : 0),
      right: old.right + (target && !imp && s.specials.ally !== id && s.impostors.includes(target) ? 1 : 0),
      blamed: old.blamed + (imp ? 0 : Object.values(s.votes).filter((v) => v === id).length),
    };
    if (target && who[target]) {
      const pair = `${key(p.name)}>${key(who[target].name)}`;
      pairs[pair] = (pairs[pair] ?? 0) + 1;
    }
  }
  return { people, pairs, seen: [...d.seen, sig].slice(-30) };
}

export type Award = { id: 'liar' | 'nose' | 'guilty' | 'feud' | 'lost'; person: Person; other?: Person; n: number };

export function awards(d: Dossier): Award[] {
  const all = Object.values(d.people);
  const best = (list: Person[], score: (p: Person) => number) =>
    list.reduce<Person | null>((a, p) => (!a || score(p) > score(a) ? p : a), null);
  const out: Award[] = [];
  const pct = (a: number, b: number) => Math.round((a / b) * 100);

  const liar = best(all.filter((p) => p.won > 0), (p) => p.won / p.bicao + p.won / 100);
  if (liar) out.push({ id: 'liar', person: liar, n: pct(liar.won, liar.bicao) });
  const voters = all.filter((p) => p.votes >= 3);
  const nose = best(voters.filter((p) => p.right > 0), (p) => p.right / p.votes);
  if (nose) out.push({ id: 'nose', person: nose, n: pct(nose.right, nose.votes) });
  const guilty = best(all.filter((p) => p.blamed > 1), (p) => p.blamed);
  if (guilty) out.push({ id: 'guilty', person: guilty, n: guilty.blamed });
  const feud = Object.entries(d.pairs).sort((a, b) => b[1] - a[1])[0];
  if (feud && feud[1] > 1) {
    const [a, b] = feud[0].split('>');
    if (d.people[a] && d.people[b]) out.push({ id: 'feud', person: d.people[a], other: d.people[b], n: feud[1] });
  }
  const lost = best(voters.filter((p) => p !== nose), (p) => 1 - p.right / p.votes);
  if (lost && lost.right / lost.votes < 0.5) out.push({ id: 'lost', person: lost, n: pct(lost.votes - lost.right, lost.votes) });
  return out;
}
