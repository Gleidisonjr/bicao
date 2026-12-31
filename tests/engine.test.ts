import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIES, withCustom } from '../src/data/categories';
import { currentTurn, defaultSettings, newGame, publicView, reduce, roleOf, settle, startRound, tally, toLobby } from '../src/game/engine';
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

test('conteúdo: 12 categorias, 25+ palavras e 10+ pares, completo nos dois idiomas', () => {
  assert.equal(CATEGORIES.length, 12);
  for (const c of CATEGORIES) {
    assert.ok(c.words.length >= 25, c.id);
    assert.ok(c.questions.length >= 10, c.id);
    assert.equal(new Set(c.words.map((w) => w.word.pt)).size, c.words.length, `repetida em ${c.id}`);
    for (const w of c.words) for (const t of [w.word.pt, w.word.en, w.hint.pt, w.hint.en]) assert.ok(t, `${c.id} ${w.word.pt}`);
    for (const q of c.questions) {
      assert.ok(q.kind && q.real.pt && q.real.en && q.fake.pt && q.fake.en, `${c.id} ${q.real?.pt}`);
      assert.notEqual(q.real.pt, q.fake.pt);
    }
    for (const w of c.words) assert.ok(!w.hint.pt.toLowerCase().includes(w.word.pt.toLowerCase()), `dica entrega: ${w.word.pt}`);
    assert.ok(c.questions.some((q) => q.kind === 'score') && c.questions.some((q) => q.kind === 'emoji'));
  }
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
  let s = start(3, { categories: ['food'], impostors: 5 });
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
  const cats = withCustom([{ word: 'Kart', hint: '' }]);
  let s = startRound(newGame({ ...defaultSettings, categories: ['custom'] }, start(3).players), cats, ctx);
  s = reduce(reduce(readyAll(s), { type: 'advance' }, ctx), { type: 'accuse', targets: s.impostors }, ctx);
  assert.equal(s.outcome!.reason, 'caught');
});
