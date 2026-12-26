import * as T from '/home/user/dungeon-depths/apps/sentenca/node_modules/three/build/three.module.js';
import { carrega } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs';
import { liga, corre, poeThree } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_mao.mjs';
import { CENAS } from '/home/user/dungeon-depths/apps/sentenca/tools/escrivao_cenas.mjs';
poeThree(T); const M = await carrega(process.env.RAIZ || '/home/user/dungeon-depths/apps/sentenca'); await liga(M, T);
for (const [n, c] of Object.entries(CENAS)) { const r = await corre(M, n, c); r.forEach((o, k) => o.saltos?.length && (!process.env.SO || n.includes(process.env.SO)) && console.log(n, k ? 'D' : 'E', (() => { const g = []; for (const [t, v] of o.saltos) { const u = g.at(-1); if (u && t - u[1] < 0.06) (u[1] = t), (u[2] = Math.max(u[2], v)); else g.push([t, t, v]); } return g.map(([a, b, v]) => `${a.toFixed(2)}-${b.toFixed(2)}:${v.toFixed(0)}`).join('  '); })())); }
process.exit(0);
