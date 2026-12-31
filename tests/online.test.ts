import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { Aedes } from 'aedes';
import { createWebSocketStream, WebSocketServer } from 'ws';
import { newKeys, open, openFrom, playerId, roomSecrets, seal, sealFor } from '../src/online/crypto';
import { packet, split } from '../src/online/mqtt';
import { BROKERS, brokerOf, cleanCode, makeCode } from '../src/online/room';
import { playOnline } from './sala';

let url = '';
const http = createServer();
let broker: Awaited<ReturnType<typeof Aedes.createBroker>>;
before(async () => {
  broker = await Aedes.createBroker();
  const wss = new WebSocketServer({ server: http, handleProtocols: () => 'mqtt' });
  wss.on('connection', (ws, req) => broker.handle(createWebSocketStream(ws), req));
  await new Promise<void>((r) => http.listen(0, r));
  url = `ws://127.0.0.1:${(http.address() as AddressInfo).port}`;
});
after(() => {
  broker.close();
  http.closeAllConnections();
  http.close();
  setTimeout(() => process.exit(process.exitCode ?? 0), 500).unref();
});

test('pacotes MQTT partidos e grandes são remontados', () => {
  const big = new Uint8Array(20000).fill(7);
  const both = new Uint8Array([...packet(0x30, big), ...packet(0xd0, [])]);
  const a = split(both.slice(0, 9000));
  assert.equal(a.packets.length, 0);
  const b = split(new Uint8Array([...a.rest, ...both.slice(9000)]));
  assert.equal(b.packets.length, 2);
  assert.equal(b.packets[0].body.length, 20000);
});

test('códigos: levam ao servidor certo e toleram digitação', () => {
  for (let i = 0; i < 300; i++) assert.equal(brokerOf(makeCode(i % BROKERS.length)), i % BROKERS.length);
  assert.equal(cleanCode(' ab-cde9f '), 'ABCDE');
});

test('cifra: só a sala lê o estado, só o dono lê o papel', () => {
  const a = roomSecrets('ABCDE');
  const b = roomSecrets('ABCDF');
  assert.deepEqual(open(seal({ x: 'é' }, a.key), a.key), { x: 'é' });
  assert.equal(open(seal({ x: 1 }, a.key), b.key), null);
  const [h, p, spy] = [newKeys(), newKeys(), newKeys()];
  const box = sealFor({ word: 'x' }, p.publicKey, h);
  assert.deepEqual(openFrom(box, h.publicKey, p), { word: 'x' });
  assert.equal(openFrom(box, h.publicKey, spy), null);
  assert.equal(playerId(p.publicKey).length, 12);
});

test('partida online completa com quatro aparelhos', async () => playOnline(url));
