/** Joga uma partida inteira em cada servidor público. Passa se ao menos um funcionar. */
import { BROKERS } from '../src/online/room';
import { playOnline } from './sala';

let ok = 0;
for (const [i, url] of BROKERS.entries()) {
  try {
    const t = Date.now();
    await playOnline(url, i);
    ok++;
    console.log(`ok     ${url} (${Date.now() - t} ms)`);
  } catch (e) {
    console.log(`falhou ${url}: ${(e as Error).message}`);
  }
}
process.exit(ok ? 0 : 1);
