import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { CATEGORIES, library } from '../src/data/categories';
import { byForm, currentTurn, defaultSettings, newGame, publicView, reduce, roleOf, settle, startRound, tally, toLobby } from '../src/game/engine';
import { awards, emptyDossier, record } from '../src/store/dossier';
import type { GameState, Settings } from '../src/game/types';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const ctx = { now: 1000, rng: seeded(7) };
const start = (n: number, s: Partial<Settings> = {}): GameState =>
  startRound(
    newGame(
      { ...defaultSettings, categories: CATEGORIES.map((c) => c.id), ...s },
      Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, color: i, score: 0, online: true })),
    ),
    CATEGORIES,
    ctx,
  );
const readyAll = (s: GameState) => s.order.reduce((a, by) => reduce(a, { type: 'ready', by }, ctx), s);

test('conteúdo: 3 mil palavras sem repetição, todas com dica e ilustração existente', () => {
  const words = CATEGORIES.flatMap((c) => c.words);
  assert.ok(words.length >= 3000, String(words.length));
  assert.equal(new Set(words.map((w) => w.word.pt.toLowerCase())).size, words.length);
  assert.equal(new Set(words.map((w) => w.id)).size, words.length);
  const total = (readFileSync('src/data/art.ts', 'utf8').match(/require/g) ?? []).length;
  for (let i = 0; i < total; i++) assert.ok(existsSync(`assets/art/${i}.webp`));
  for (const w of words) {
    for (const t of [w.word.pt, w.word.en, w.hint.pt, w.hint.en]) assert.ok(t, w.word.pt);
    assert.ok(w.word.art?.length && w.word.art.every((k) => k >= 0 && k < total), `sem figura: ${w.word.pt}`);
    assert.ok(!w.hint.pt.toLowerCase().includes(w.word.pt.toLowerCase()), `dica entrega: ${w.word.pt}`);
  }
  for (const c of CATEGORIES) {
    assert.ok(c.words.length >= 25, `${c.id}: ${c.words.length}`);
    for (const q of c.questions) assert.ok(q.kind && q.real.pt && q.real.en && q.fake.pt && q.fake.en && q.real.pt !== q.fake.pt, c.id);
  }
  assert.ok(library([], 'en').every((c) => c.words.every((w) => !w.ptOnly)));
});

test('palavra: papéis, conversa, voto e chute errado dão vitória aos convidados', () => {
  let s = start(5);
  const imp = s.impostors[0];
  assert.equal(roleOf(s, imp)!.word, undefined);
  assert.ok(roleOf(s, imp)!.hint);
  assert.ok(s.order.filter((p) => p !== imp).every((p) => roleOf(s, p)!.word === s.secret!.word));
  s = readyAll(s);
  assert.equal(s.phase, 'discuss');
  assert.equal(s.endsAt, 1000 + 180000);
  s = reduce(s, { type: 'advance' }, ctx);
  for (const by of s.order) s = reduce(s, { type: 'vote', by, target: by === imp ? s.order.find((x) => x !== imp)! : imp }, ctx);
  assert.equal(s.phase, 'guess');
  const wrong = s.options.findIndex((o) => o.pt !== s.secret!.word!.pt);
  s = reduce(s, { type: 'guess', by: imp, index: wrong }, ctx);
  assert.equal(s.outcome!.winner, 'guests');
  assert.equal(s.players.find((p) => p.id === imp)!.score, 0);
  assert.ok(s.players.filter((p) => p.id !== imp).every((p) => p.score === 3));
});

test('chute certo rouba a vitória', () => {
  let s = reduce(readyAll(start(4)), { type: 'advance' }, ctx);
  s = reduce(s, { type: 'accuse', targets: s.impostors }, ctx);
  s = reduce(s, { type: 'guess', by: s.impostors[0], index: s.options.findIndex((o) => o.pt === s.secret!.word!.pt) }, ctx);
  assert.equal(s.outcome!.reason, 'guessed');
});

test('tipo de palavra: simples não traz expressões, compostas só traz expressões', () => {
  const names = ['celebrities', 'movies', 'heroes'];
  const simple = byForm(CATEGORIES, 'simple');
  const compound = byForm(CATEGORIES, 'compound');
  for (const c of simple) {
    assert.ok(c.words.length >= 6, `${c.id}: ${c.words.length}`);
    if (!names.includes(c.id)) for (const w of c.words) assert.ok(!w.word.pt.includes(' '), w.word.pt);
  }
  for (const c of compound) if (!names.includes(c.id)) for (const w of c.words) assert.ok(w.word.pt.includes(' '), w.word.pt);
  const cats = CATEGORIES.filter((c) => !names.includes(c.id)).map((c) => c.id);
  for (let i = 0; i < 300; i++) {
    const s = start(6, { categories: cats, vip: true });
    for (const o of [s.secret!.word!, s.secret!.decoy, ...s.options]) assert.ok(!o || !o.pt.includes(' '), o?.pt);
  }
  assert.equal(byForm(library([{ word: 'Kart do Ricardo', hint: '' }], 'pt'), 'simple').at(-1)!.words.length, 1);
});

test('papéis de festa: distribuição, segredos e pontos', () => {
  const on = { guard: true, ally: true, vip: true };
  assert.deepEqual(start(4, on).specials, {});
  for (let i = 0; i < 60; i++) {
    let s = start(7, on);
    const { guard, ally, vip } = s.specials as Record<string, string>;
    const imp = s.impostors[0];
    assert.equal(new Set([guard, ally, vip, imp]).size, 4);
    assert.equal(roleOf(s, vip)!.word, s.secret!.decoy);
    assert.notEqual(s.secret!.decoy!.pt, s.secret!.word!.pt);
    assert.equal(roleOf(s, vip)!.special, undefined);
    assert.deepEqual(roleOf(s, ally)!.bosses, [imp]);
    assert.equal(reduce(s, { type: 'inspect', by: vip, target: imp }, ctx), s);
    s = reduce(s, { type: 'inspect', by: guard, target: imp }, ctx);
    assert.equal(roleOf(s, guard)!.inspected!.impostor, true);
    assert.equal(reduce(s, { type: 'inspect', by: guard, target: vip }, ctx), s);
    const pub = JSON.stringify(publicView(s));
    assert.ok(!pub.includes('inspected') && !pub.includes(JSON.stringify(s.secret!.decoy)));
    assert.deepEqual(publicView(s).specials, {});
    s = reduce(readyAll(s), { type: 'advance' }, ctx);
    s = reduce(s, { type: 'accuse', targets: [guard] }, ctx);
    assert.deepEqual([s.outcome!.deltas[ally], s.outcome!.deltas[vip], s.outcome!.deltas[imp], s.outcome!.deltas[guard]], [2, 2, 3, 0]);
  }
});

test('dossiê: conta uma vez por rodada e premia quem merece', () => {
  let d = emptyDossier;
  let s = start(4);
  for (let i = 0; i < 6; i++) {
    s = reduce(readyAll(s), { type: 'advance' }, ctx);
    const [a, b] = s.order.filter((x) => !s.impostors.includes(x));
    for (const by of s.order) s = reduce(s, { type: 'vote', by, target: by === a ? b : a }, ctx);
    d = record(d, publicView(s), 'x');
    assert.equal(record(d, publicView(s), 'x'), d);
    s = startRound(toLobby(s), CATEGORIES, ctx);
  }
  assert.ok(Object.values(d.people).every((p) => p.rounds === 6));
  assert.equal(Object.values(d.people).reduce((n, p) => n + p.bicao, 0), 6);
  const ids = awards(d).map((x) => x.id);
  assert.ok(ids.includes('liar') && ids.includes('guilty') && ids.includes('feud') && !ids.includes('nose'));
});

test('empate no voto deixa o bicão escapar', () => {
  assert.deepEqual(tally({ a: 'x', b: 'y' }, 1), []);
  assert.deepEqual(tally({ a: 'x', b: 'x', c: 'y' }, 1), ['x']);
  assert.deepEqual(tally({ a: 'x', b: 'x', c: 'y', d: 'z' }, 2), ['x']);
});

test('ninguém vota em si, age fora da vez ou por fora da rodada', () => {
  let s = start(4, { typedClues: true });
  s = readyAll(s);
  assert.equal(s.phase, 'clues');
  const other = s.order.find((x) => x !== currentTurn(s))!;
  assert.equal(reduce(s, { type: 'clue', by: other, text: 'oi' }, ctx), s);
  assert.equal(reduce(s, { type: 'clue', by: 'intruso', text: 'oi' }, ctx), s);
  assert.equal(reduce(s, { type: 'clue', by: currentTurn(s), text: '   ' }, ctx), s);
  for (const _ of s.order) s = reduce(s, { type: 'clue', by: currentTurn(s), text: 'oi' }, ctx);
  assert.equal(s.phase, 'discuss');
  s = reduce(s, { type: 'advance' }, ctx);
  assert.equal(reduce(s, { type: 'vote', by: 'p0', target: 'p0' }, ctx), s);
});

test('pergunta: o bicão recebe outra e não é avisado; a verdadeira só aparece depois', () => {
  let s = start(4, { mode: 'question' });
  const imp = s.impostors[0];
  assert.equal(roleOf(s, imp)!.question, s.secret!.fake);
  assert.equal(roleOf(s, imp)!.impostor, false);
  assert.equal(publicView(s).secret, null);
  for (const by of s.order) {
    assert.deepEqual(publicView(s).answers, {});
    s = reduce(s, { type: 'answer', by, text: 'x' }, ctx);
  }
  assert.equal(s.phase, 'discuss');
  assert.equal(publicView(s).secret!.real, s.secret!.real);
  assert.equal(publicView(s).secret!.fake, undefined);
  s = reduce(reduce(s, { type: 'advance' }, ctx), { type: 'accuse', targets: [imp] }, ctx);
  assert.equal(s.outcome!.winner, 'guests');
});

test('desenho: um traço por vez, no número de voltas', () => {
  let s = readyAll(start(3, { mode: 'draw', rounds: 2 }));
  for (let i = 0; i < 6; i++) {
    assert.equal(s.phase, 'draw');
    s = reduce(s, { type: 'stroke', by: currentTurn(s), stroke: { color: '#000', width: 4, pts: [0, 0, 1, 1] } }, ctx);
  }
  assert.equal(s.phase, 'discuss');
  assert.equal(s.strokes.length, 6);
});

test('estado público não vaza segredo em nenhuma fase antes do fim', () => {
  for (const mode of ['word', 'draw'] as const) {
    let s = start(5, { mode, typedClues: true });
    for (let i = 0; i < 40 && s.phase !== 'guess'; i++) {
      const v = publicView(s);
      assert.ok(!JSON.stringify(v).includes(JSON.stringify(s.secret!.word)), s.phase);
      assert.deepEqual(v.impostors, []);
      s = s.phase === 'vote' ? reduce(s, { type: 'accuse', targets: s.impostors }, ctx) : reduce(s, { type: 'advance' }, ctx);
    }
    assert.equal(s.phase, 'guess');
  }
});

test('queda de jogador não trava a partida', () => {
  let s = start(4, { typedClues: true });
  const gone = s.order[0];
  s = { ...s, players: s.players.map((p) => (p.id === gone ? { ...p, online: false } : p)) };
  for (const by of s.order.slice(1)) s = reduce(s, { type: 'ready', by }, ctx);
  assert.equal(s.phase, 'clues');
  assert.notEqual(currentTurn(s), gone);
  s = settle(s, ctx);
  assert.equal(s.phase, 'clues');
});

test('não repete conteúdo até acabar, e limita os bicões', () => {
  let s = start(3, { categories: ['food'], impostors: 5, words: 'all' });
  assert.equal(s.impostors.length, 1);
  const seen = new Set<string>();
  for (let i = 0; i < CATEGORIES.find((c) => c.id === 'food')!.words.length; i++) {
    seen.add(s.secret!.word!.pt);
    s = startRound(toLobby(s), CATEGORIES, ctx);
  }
  assert.equal(seen.size, CATEGORIES.find((c) => c.id === 'food')!.words.length);
  assert.ok(s.secret);
});

test('lista própria com uma palavra só ainda joga', () => {
  const cats = library([{ word: 'Kart', hint: '' }], 'pt');
  let s = startRound(newGame({ ...defaultSettings, categories: ['custom'] }, start(3).players), cats, ctx);
  s = reduce(reduce(readyAll(s), { type: 'advance' }, ctx), { type: 'accuse', targets: s.impostors }, ctx);
  assert.equal(s.outcome!.reason, 'caught');
});
