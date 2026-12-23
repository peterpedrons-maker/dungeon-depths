// as cenas do verificador, na tela: node cena.mjs <cena> <t1,t2,...> [cams: ang:alt:dist,...]
import { abre, boneco, passos, OUT } from './lab.mjs'; import { CENAS } from '/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs'; import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
const [,, nome, ts, cams = '0.4:1.4:2,2:1.4:2,4:1.4:2'] = process.argv; const C = CENAS[nome];
const src = readFileSync('/home/user/dungeon-depths/apps/sentenca/tools/verify_escrivao_pano.mjs', 'utf8'); const i = src.indexOf('const suave ='), j = src.indexOf('// ── a folha dos moldes'); const aux = src.slice(i, j).replace('export const CENAS', 'const CENAS').replaceAll('ESC)', '0.92)').replaceAll('* ESC', '* 0.92');
const P = await abre('x', 'vitrine=escrivao&fase=0', { w: 700, h: 700 });
await boneco(P, `(() => { ${aux}; const c = CENAS['${nome}']; const Q = { x: 0, y: 0, z: 0, yaw: 0, pose: {} }; let a = 0; return (t, dt, S) => { while (a < t - 1e-9) { const h = Math.min(1/720, t - a); a += h; Q.pose = {}; c.f(Q, a, h); } S.pose = Q.pose; S.x = Q.x; S.y = Q.y; S.z = Q.z - 3; S.yaw = Q.yaw; }; })()`, { chave: nome.startsWith('sent'), esc: C.esc ?? 0.92, wind: C.vento ?? 0 });
let t = 0, k = 0; const L = cams.split(',').map((c) => c.split(':').map(Number));
for (const T of ts.split(',').map(Number)) { await passos(P, Math.max(1, Math.round((T - t) * 60)), 1000 / 60); t = T;
  for (const [an, al, d] of L) { await P.ev(([an, al, d]) => { const S = window.__bon; S.cam = [S.x + Math.sin(an) * d, al, S.z + Math.cos(an) * d, S.x, 1.05, S.z, 45]; }, [an, al, d]); await passos(P, 1, 1); await P.page.screenshot({ path: `${OUT}/f/c_${String(k++).padStart(2, '0')}.png` }); } }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${OUT}/f/c_%02d.png`, '-frames:v', '1', '-vf', `scale=560:-1:flags=neighbor,tile=${L.length}x${Math.ceil(k / L.length)}`, `${OUT}/cena.png`]); console.log(k, P.erros); await P.browser.close();
