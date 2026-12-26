// as seis poses, de perto: cada uma com o que a mão toca
import { modulo, malhas, pele, desenha, folha } from './banca.mjs';
const M = await modulo(); const T = M.THREE; const V = (...a) => new T.Vector3(...a);
const quais = process.argv[2]?.split(',') ?? null; const sai = process.argv[3] ?? 'p1.png';
export const mat = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1));
const cubo = (m, h) => { const P = []; const c = (i, j, k) => V(i * h, j * h, k * h).applyMatrix4(m).toArray(); const f = (a, b, d, e, t) => { P.push([[a, b, d], t], [[a, d, e], t]); };
  const t = (n) => { const l = 60 + 60 * Math.max(0, V(...n).transformDirection(m).dot(V(0.15, 0.6, 0.9).normalize())); return [l, l * 0.85, l * 0.5]; };
  for (const s of [-1, 1]) { f(c(s, -1, -1), c(s, 1, -1), c(s, 1, 1), c(s, -1, 1), t([s, 0, 0])); f(c(-1, s, -1), c(1, s, -1), c(1, s, 1), c(-1, s, 1), t([0, s, 0])); f(c(-1, -1, s), c(1, -1, s), c(1, 1, s), c(-1, 1, s), t([0, 0, s])); } return P; };
const barra = (a, b, r, cor) => { const P = []; const d = b.clone().sub(a).normalize(), u = V(0, 1, 0).cross(d).normalize(), w = d.clone().cross(u); const N = 8; for (let i = 0; i < N; i++) { const q = (k, o) => { const t = (k / N) * 6.2832; return o.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r).toArray(); }; const l = 0.6 + 0.4 * Math.abs(Math.sin((i / N) * 6.28)); const c = cor.map((v) => v * l); P.push([[q(i, a), q(i + 1, a), q(i + 1, b)], c], [[q(i, a), q(i + 1, b), q(i, b)], c]); } return P; };
export const POSES = {
  repouso: { pose: {}, cam: [[-0.55, 0.05, 0.6], [-0.7, 0.0, 0.05]], l: 'R' },
  pousada: { caixas: [[-0.5, 0, 0.2, 0.9, 0.86, 0.9, 90]], lado: 'E', pose: { lean: 0.5, rest: 1, restAt: [0.24, 0.905, 0.42], espalma: true, press: 0.2 }, gesto: { forma: 'pousada', toca: [{ normal: V(0, 1, 0), ponto: V(0, 0.86, 0) }] }, cam: [[0.25, 0.4, 0.7], [0.7, 0.12, 0.25]], l: 'L' },
  dado: { pose: { hold: 1, holdAt: [-0.3, 1.32, 0.5], punho: { dedos: [0.05, -0.2, 1], palma: [0, -1, -0.2], peso: 1 } }, dado: 0.055, cam: [[-0.5, 0.15, 0.65], [0.55, 0.05, 0.5]], l: 'R' },
  oferece: { pose: { hold: 1, palma: 1, holdAt: [-0.2, 1.22, 0.6] }, dadoCima: 0.055, gesto: { forma: 'palma' }, cam: [[-0.25, 0.5, 0.65], [0.7, 0.2, 0.3]], l: 'R' },
  giz: { pose: { hold: 1, holdAt: [-0.22, 1.34, 0.42], punho: { dedos: [0.35, 0.25, 0.9], palma: [0.75, -0.62, -0.1], peso: 1 } }, giz: 1, gesto: { forma: 'giz' }, cam: [[0.5, 0.15, 0.35], [0.3, 0.35, 0.7]], l: 'R' },
  aponta: { pose: { hold: 1, holdAt: [-0.3, 1.4, 0.5], punho: { dedos: [-0.1, 0.05, 1], palma: [0.5, -0.85, 0], peso: 1 } }, gesto: { forma: 'aponta' }, cam: [[-0.6, 0.15, 0.4], [0.55, 0.1, 0.55]], l: 'R' },
};
const q = [], rot = [];
for (const [n, P] of Object.entries(POSES)) {
  if (quais && !quais.includes(n)) continue;
  const sc = M.makeScribeRig({}); await sc.ready; const x = malhas(sc); const osso = (k) => x.skeleton.bones.find((b) => b.name === k) ?? x.skeleton.bones.find((b) => b.name === (/_R_/.test(k) ? 'mixamorigRightHandIndex1' : 'mixamorigLeftHandIndex1'));
  let extra = []; const pose = { ...P.pose };
  const lado = P.lado ?? 'D';
  for (let i = 0; i < 90; i++) {
    sc.group.updateMatrixWorld(true);
    const h = osso(P.l === 'R' ? 'mixamorigRightHand' : 'mixamorigLeftHand'), w = V().setFromMatrixPosition(h.matrixWorld);
    const g = P.gesto ? { ...P.gesto } : { forma: 'solta' };
    if (P.dado || P.dadoCima) { const m1 = V().setFromMatrixPosition(osso('mao_R_10').matrixWorld); const c = w.clone().lerp(m1, P.dado ? 0.72 : 0.95); const hh = P.dado ?? P.dadoCima; const mm = P.dado ? mat(c.x, c.y - 0.0285 - hh, c.z, 0, 0.12, 0) : mat(c.x, c.y + 0.0245 + hh, c.z, 0, 0.3, 0); g.toca = [{ caixa: mm, meio: hh }]; if (P.dado) g.forma = 'dado'; if (P.dadoCima) g.forma = 'palma'; extra = cubo(mm, hh); }
    if (P.giz && !sc.giz) { const a = sc.hand.getWorldPosition(V()).add(V(-0.02, 0.05, 0.07)); const d = V(0, 1, 0).applyEuler(new T.Euler(0.5, 0, 0.45)); extra = barra(a.clone().addScaledVector(d, -0.05), a.clone().addScaledVector(d, 0.05), 0.009, [235, 232, 220]); }
    if (P.giz && sc.giz) { const g0 = sc.giz.localToWorld(V(0, 0, 0)), g1 = sc.giz.localToWorld(V(0, 1, 0)).sub(g0); const a = g0.clone().addScaledVector(g1, -0.075), b = g0.clone().addScaledVector(g1, 0.032); extra = barra(a, b, 0.009, [235, 232, 220]); }
    pose.maos = { [lado]: g }; if (!sc.giz) { if (P.dado || P.giz) { pose.grip = 1; } } sc.animate(1 / 60, i / 60, pose);
  }
  const X = pele(sc, x); const o = V().setFromMatrixPosition(osso(P.l === 'R' ? 'mao_R_10' : 'mao_L_10').matrixWorld);
  for (const c of P.cam) q.push(desenha(X, x.geometry, P.caixas ?? [], [o.x + c[0] * 0.8, o.y + c[1] * 0.8, o.z + c[2] * 0.8], o.toArray(), 24, 300, 300, extra));
  rot.push(n, '');
}
if (process.env.SOLTAS) { q.forEach((x, i) => folha([x], 1, process.env.SOLTAS + '_' + rot[i - (i % 2)] + (i % 2) + '.png')); process.exit(0); }
folha(q, 4, '/tmp/claude-0/s/744101831698/scratchpad/mao/' + sai, rot); process.exit(0);
