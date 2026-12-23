// uso: node contar.mjs <antes|depois> [salas]: desenhos da SALA dentro do quadro, por vista (sem as vizinhas, que acordam e dormem e mudam o total)
import { abre } from './base.mjs';
import { VISTAS } from './vistas.mjs';
import { writeFileSync } from 'node:fs';
const [, , fase, so = 'c,m,p'] = process.argv;
const { browser, w, ev, poe } = await abre(so === 'p' ? 'pedramaisvelha' : 'vestibulo');
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name));
const S = { c: 'Cinzas', m: 'Todos Contra Mim', p: 'A Pedra Mais Velha' }; const out = {};
for (const k of so.split(',')) {
  const i = nomes.findIndex((n) => n && n.includes(S[k]));
  await ev((i) => window.__mdd.goto(i), i); await w(2500);
  for (const [n, [x, y, z, tx, ty, tz]] of Object.entries(VISTAS[k])) {
    await poe(i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z))); await w(500);
    out[k + n] = await ev((i) => {
      const t = window.__mdd.three(), cam = t.camera, r = t.rooms[i].group; cam.updateMatrixWorld(true);
      const M = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements;
      const P = [[3, 0, 1], [3, 0, -1], [3, 1, 1], [3, 1, -1], [3, 2, 1], [3, 2, -1]].map(([a, b, s]) => { const p = [0, 1, 2, 3].map((c) => M[c * 4 + a] + s * M[c * 4 + b]); const l = Math.hypot(p[0], p[1], p[2]); return p.map((v) => v / l); });
      const dentro = (o) => { if (o.frustumCulled === false) return true; let c, rad; if (o.isSprite) { const e = o.matrixWorld.elements; c = [e[12], e[13], e[14]]; rad = 0.7071 * Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6])); } else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere.clone().applyMatrix4(o.matrixWorld); c = s.center.toArray(); rad = s.radius; } return P.every((p) => p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] >= -rad); };
      let nn = 0, tri = 0, tot = 0;
      const anda = (o) => { if (!o.visible) return; if (o.isMesh || o.isPoints || o.isSprite || o.isLine) { const ms = Array.isArray(o.material) ? o.material : [o.material]; const v = ms.filter((m) => m.visible).length; if (v) { tot += v; if (dentro(o)) { nn += Array.isArray(o.material) ? Math.max(1, o.geometry.groups.length) : 1; const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } } } o.children.forEach(anda); };
      anda(r); return { n: nn, tri: Math.round(tri), tot };
    }, i);
    console.log(fase, k + n, JSON.stringify(out[k + n]));
  }
}
writeFileSync(`conta_${fase}_${so.replace(/,/g, '')}.json`, JSON.stringify(out)); await browser.close();
