import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
import { liga, corre, poeThree } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_mao.mjs';
import { CENAS } from '/home/user/dungeon-depths/apps/sentenca/tools/escrivao_cenas.mjs';
poeThree(T); const M = await carrega('/home/user/dungeon-depths/apps/sentenca'); await liga(M, T);
for (const n of ['Sofá', 'Varal', 'Poço', 'Sentado|sentado']) { const [nome, c] = Object.entries(CENAS).find(([x]) => new RegExp(n).test(x));
  for (const cot of [null, [-0.75, 0.7, -0.1], [-1.1, 0.9, 0.1], [-0.8, 0.3, 0.3], [-1.2, 1.3, -0.3], [-0.6, 0.5, -0.4]]) { const r = await corre(M, n, { ...c, dur: Math.min(c.dur, n === 'Poço' ? 9 : 99), f: (S, t, d) => { c.f(S, t, d); if (cot) S.pose.cotovelo = cot; } }); console.log(nome.slice(0, 20), JSON.stringify(cot), 'D salto', r[1].salto.map((v) => v.toFixed(1)).join(' @'), 'giro', r[1].giro[0].toFixed(0), 'dobra', r[1].dobra[0].toFixed(0), 'E', r[0].salto.map((v) => v.toFixed(1)).join(' @')); } }
process.exit(0);
