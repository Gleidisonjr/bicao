/** Partida online completa por um servidor MQTT real, usada nos testes e na checagem de rede. */
import assert from 'node:assert/strict';
import { CATEGORIES } from '../src/data/categories';
import { currentTurn, defaultSettings } from '../src/game/engine';
import { newKeys } from '../src/online/crypto';
import { MqttSocket } from '../src/online/mqtt';
import { GuestRoom, HostRoom, makeCode, type Room } from '../src/online/room';

export const until = async (what: string, ok: () => boolean, ms = 20000) => {
  const end = Date.now() + ms;
  while (!ok()) {
    if (Date.now() > end) throw new Error('tempo esgotado: ' + what);
    await new Promise((r) => setTimeout(r, 25));
  }
};

export async function playOnline(url: string, broker = 0) {
  const code = makeCode(broker);
  const settings = { ...defaultSettings, categories: ['food'], typedClues: true, guard: true, ally: true, vip: true };
  const host = new HostRoom(code, new MqttSocket(url), newKeys(), 'Ana', settings, () => CATEGORIES);
  await until('anfitrião conectar', () => host.view().net === 'online');
  const guests = ['Bia', 'Caio', 'Bia'].map((n) => new GuestRoom(code, new MqttSocket(url), newKeys(), n));
  const all: Room[] = [host, ...guests];
  try {
    await until('todos entrarem', () => guests.every((g) => g.view().status === 'in') && host.view().state!.players.length === 4);
    assert.ok(host.view().state!.players.some((p) => p.name === 'Bia 2'));

    host.start();
    await until('papéis chegarem', () => all.every((r) => r.view().role));
    const imps = all.filter((r) => r.view().role!.impostor);
    assert.equal(imps.length, 1);
    assert.equal(imps[0].view().role!.word, undefined);

    all.forEach((r) => r.move({ type: 'ready' }));
    await until('pistas', () => all.every((r) => r.view().state!.phase === 'clues'));
    for (let i = 0; i < 4; i++) {
      const turn = currentTurn(host.view().state!);
      all.find((r) => r.view().me === turn)!.move({ type: 'clue', text: 'pista ' + i });
      await until('pista ' + i, () => all.every((r) => r.view().state!.clues.length === i + 1));
    }
    await until('conversa', () => all.every((r) => r.view().state!.phase === 'discuss'));
    host.advance();
    await until('votação', () => all.every((r) => r.view().state!.phase === 'vote'));
    const imp = imps[0].view().me;
    const other = all.find((r) => r.view().me !== imp)!.view().me;
    all.forEach((r) => r.move({ type: 'vote', target: r.view().me === imp ? other : imp }));
    await until('chute', () => all.every((r) => r.view().state!.phase === 'guess'));
    imps[0].move({ type: 'guess', index: 0 });
    await until('resultado', () => all.every((r) => !!r.view().state!.outcome));
    assert.ok(guests[0].view().state!.secret!.word);

    host.kick(guests[2].view().me);
    await until('remoção', () => guests[2].view().status === 'kicked');
    host.leave();
    await until('sala fechada', () => guests[0].view().status === 'closed');
  } finally {
    host.dispose();
    guests.forEach((g) => g.leave());
  }
}
