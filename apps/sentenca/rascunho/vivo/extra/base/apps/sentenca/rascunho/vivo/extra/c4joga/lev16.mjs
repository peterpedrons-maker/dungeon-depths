import { abre } from './lib.mjs';
import { lerSala } from '/home/user/dungeon-depths/apps/sentenca/tools/troca_modelo.mjs';
import { rodasRegra } from '/home/user/dungeon-depths/apps/sentenca/src/scene/rodas.js';
const { SALA } = lerSala('c4ceupequeno', 'c4ceupequeno.ts'); const RG = rodasRegra(SALA);
const P = await abre('ceupequeno'); const { page, ev, R, st, W, T, olha, anda, rota, face, joga, jogo, quadros } = P;
await rota([[1.6, -5], [-1.4, -5], [-1.4, -7.4]]);
let n = 0, ok = 0, viz = 0, nada = 0;
for (const [x, z] of [[1.8, -13], [-2.4, -11.0], [0.4, -16.8], [2.6, -15.6]]) {
  await anda(x, z); const l = []; await face(4); const p = await W();
  for (const id of RG.LIVRES) {
    const to = [4.02, RG.pos[id][1], RG.pos[id][0]]; if (Math.hypot(4 - p.x, to[2] - p.z) > 8) continue;
    const r = await joga(to, 2.5); const m = (await T()).marca?.casa; n++;
    if (m === id) ok++; else { m ? viz++ : nada++; l.push(`${id}→${m ?? 'nada'} (${r.mag ? 'ímã' : '-'} ${r.estado} ${JSON.stringify(r.traj)})`); }
    if ((await st()).dieState === 'rest') { await page.keyboard.press('e'); await P.mao(); }
    if (m) { await page.keyboard.press('e'); await quadros(2); }
  }
  console.log(JSON.stringify(p), 'erros:', l.join(' | ') || 'nenhum');
}
console.log('face 4:', n, 'ok', ok, 'vizinho', viz, 'nada', nada);
await P.browser.close();
