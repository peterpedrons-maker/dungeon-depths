// grava as poses das cenas, quadro a quadro, até ao instante pedido: node poses.mjs <escrivao_cenas.mjs> saida.json
import { writeFileSync } from 'node:fs';
import { QUADROS } from './quadros.mjs';
const { CENAS } = await import(process.argv[2]); const out = {};
for (const [k, c] of Object.entries(QUADROS)) {
  const cena = Object.entries(CENAS).find(([n]) => n.startsWith(c.cena))?.[1]; if (!cena) { console.log('falta', c.cena); continue; }
  const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} }, L = []; for (let i = 1; i <= c.t * 60; i++) { const t = i / 60; cena.f(S, t, 1 / 60); if (i > c.t * 60 - 150) L.push({ t, x: S.x, y: S.y, z: S.z, yaw: S.yaw, pose: JSON.parse(JSON.stringify(S.pose)) }); }
  out[k] = { esc: cena.esc ?? 0.92, L };
}
writeFileSync(process.argv[3], JSON.stringify(out)); process.exit(0);
