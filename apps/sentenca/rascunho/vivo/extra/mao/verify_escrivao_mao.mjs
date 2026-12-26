// AS MÃOS DO ESCRIVÃO SÃO DE GENTE (26/12, pedido do Pedro: «a mão dele, de vez em quando, vira de um jeito meio estranho, que não faz sentido»; DIRECAO_DE_ARTE.md §10.1). Sem navegador:
// monta o `src/scene/scribeRig.ts` de verdade no Node, passa por ele as poses de TODAS as cenas em que ele aparece (tools/escrivao_cenas.mjs) e, quadro a quadro, nas duas mãos, mede:
//   · o PULSO: dobra (±70°), para os lados (±30°), e o giro do antebraço (palma para cima ou para baixo: ±85° do polegar para cima);
//   · o SALTO: quantos graus a palma vira num segundo (contra o antebraço) e num quadro;
//   · o braço, que nunca muda de comprimento.
// Uso: node tools/verify_escrivao_mao.mjs [--cena=Sofá] [--raiz=<outra árvore>] [--lista]
import { pathToFileURL, fileURLToPath } from 'node:url';
import { carrega } from './verify_escrivao_pano.mjs';
import { CENAS } from './escrivao_cenas.mjs';

const G = 180 / Math.PI;
export const LIMITE = { dobra: 70, lado: 30, giro: 85, folga: 1.5, salto: 620 }; // (graus; graus por segundo)

// as duas mãos, medidas nos ossos: a dobra (+: para a palma), o lado (+: para o polegar) e o giro (+: palma para cima), em graus
export function regua(sc, T) {
  let m = null;
  sc.group.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'Chave') m ??= o; });
  const liga = m.userData.braco, sk = m.skeleton, V = () => new T.Vector3();
  const osso = (n) => sk.bones.findLast((b) => b.name.endsWith(n));
  const lados = ['L', 'R'].map((l) => {
    const N = l === 'L' ? 'Left' : 'Right', [O, D, E1, E2] = liga[l].map((q) => V().fromArray(q));
    const [arm, fore, hand] = [osso(N + 'Arm'), osso(N + 'ForeArm'), osso(N + 'Hand')];
    // (no corpo de antes de 26/12 o polegar estava do lado errado: `--polegar` mede-o por ele, e não por para onde os dedos fecham)
    const novo = !!sk.bones.find((b) => b.name === 'mao_L_giro'), P = novo || !process.argv.includes('--polegar') ? 1 : -1;
    return { l, O, D, E1: E1.clone().multiplyScalar(P), G: E2.clone().multiplyScalar((l === 'L' ? 1 : -1) * (novo ? -1 : 1)), arm, fore, hand };
  });
  return { m, lados };
}
const QA = {}; // (os giros da pose de ligação, por osso: o mesmo arquivo para todos)
export async function liga(M, T) {
  const g = await M.preloadScribeRig(); g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { if (o.isBone) QA[o.name.replace('mixamorig', '')] = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(o.matrixWorld)); });
}
export function medeMaos(R, T) {
  const V = () => new T.Vector3(), q = new T.Quaternion(), rot = (b) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(b.matrixWorld));
  // (a pose de ligação é a do próprio esqueleto: o osso da mão nova não é o do arquivo)
  const liga0 = (b, n) => { const i = R.m.skeleton.bones.indexOf(b); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(R.m.skeleton.boneInverses[i])).invert() ?? QA[n]; };
  return R.lados.map(({ l, D, E1, G: g0, arm, fore, hand }) => {
    const N = l === 'L' ? 'Left' : 'Right', S = V().setFromMatrixPosition(arm.matrixWorld), E = V().setFromMatrixPosition(fore.matrixWorld), P = V().setFromMatrixPosition(hand.matrixWorld);
    const vira = (b, n, v) => v.clone().applyQuaternion(q.copy(liga0(b, n)).invert()).applyQuaternion(rot(b)).normalize();
    const F = vira(fore, N + 'ForeArm', D), d = vira(hand, N + 'Hand', D), p = vira(hand, N + 'Hand', E1), po = vira(hand, N + 'Hand', g0);
    const t = S.clone().sub(E); const dobrado = t.clone().addScaledVector(F, -t.dot(F)).length() / t.length(); t.addScaledVector(F, -t.dot(F)).normalize();
    const p0 = l === 'R' ? t.clone().cross(F) : F.clone().cross(t);
    const sw = new T.Quaternion().setFromUnitVectors(F, d), inv = sw.clone().invert(), pt = p.clone().applyQuaternion(inv);
    const ang = Math.atan2(F.dot(p0.clone().cross(pt)), p0.dot(pt)) * (l === 'R' ? 1 : -1);
    const T1 = po.clone().applyQuaternion(inv), eixo = F.clone().cross(d), th = Math.atan2(eixo.length(), F.dot(d)); eixo.normalize();
    const f = th * eixo.dot(F.clone().cross(pt).normalize()), s = th * eixo.dot(F.clone().cross(T1).normalize());
    // (a palma vista do antebraço: o que o pulso e o giro fazem, sem o corpo)
    const local = rot(hand);
    return { dobra: f * G, lado: s * G, giro: ang * G, dobrado, local, sup: S.distanceTo(E), ante: E.distanceTo(P), P };
  });
}
export async function corre(M, nome, cena, fps = 60) {
  const sc = M.makeScribeRig({}); if (!(await sc.ready)) throw new Error('o modelo não carregou');
  const T = sc.group.position.constructor; const TT = M.THREE_ ?? T3(M);
  const esc = cena.esc ?? 0.92; sc.group.scale.setScalar(esc);
  const R = regua(sc, TT); const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} };
  const r = ['E', 'D'].map(() => ({ dobra: [0, 0], lado: [0, 0], giro: [0, 0], salto: [0, 0], sup: [9, 0], ante: [9, 0], fora: 0, quando: [] })); let ant = null; let n = 0;
  for (let i = 1; i <= cena.dur * fps; i++) {
    const t = i / fps; cena.f(S, t, 1 / fps); sc.group.position.set(S.x, S.y, S.z); sc.group.rotation.y = S.yaw; sc.animate(1 / fps, t, S.pose); sc.group.updateMatrixWorld(true);
    if (i < 4) continue; n++;
    const m = medeMaos(R, TT);
    m.forEach((q, k) => {
      const o = r[k]; let ruim = false;
      for (const c of ['dobra', 'lado', 'giro']) { if (Math.abs(q[c]) > Math.abs(o[c][0])) o[c] = [q[c], t]; if (Math.abs(q[c]) > LIMITE[c] + LIMITE.folga) ruim = true; }
      for (const c of ['sup', 'ante']) o[c] = [Math.min(o[c][0], q[c] / esc), Math.max(o[c][1], q[c] / esc)];
      if (ant) { const v = (2 * Math.acos(Math.min(1, Math.abs(yq(S.yaw0 ?? S.yaw).invert().multiply(ant[k].local).dot(yq(S.yaw).invert().multiply(q.local))))) * G) * fps; if (v > 420) (o.saltos ??= []).push([t, v, q.giro, q.dobrado]); if (v > o.salto[0]) o.salto = [v, t]; if (v > LIMITE.salto) ruim = true; }
      if (ruim) { o.fora++; const u = o.quando.at(-1); if (u && t - u[1] < 0.2) u[1] = t; else o.quando.push([t, t]); }
    });
    ant = m; S.yaw0 = S.yaw;
  }
  r.forEach((o) => (o.fora /= n)); return r;
}
const yq = (y) => new _T.Quaternion().setFromAxisAngle(new _T.Vector3(0, 1, 0), y);
let _T = null;
const T3 = () => _T;
export const poeThree = (t) => (_T = t);
export const falha = (o) => o.fora > 0 || o.sup[1] - o.sup[0] > 1e-3 || o.ante[1] - o.ante[0] > 1e-3;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=').slice(1).join('=');
  _T = await import('three');
  const M = await carrega(arg('raiz') ?? fileURLToPath(new URL('..', import.meta.url)));
  await liga(M, _T);
  let ruim = 0;
  for (const [nome, cena] of Object.entries(CENAS)) {
    if (arg('cena') && !nome.includes(arg('cena'))) continue;
    const r = await corre(M, nome, cena);
    r.forEach((o, k) => {
      const f = falha(o); ruim += f ? 1 : 0; const g = ([v, t]) => `${v.toFixed(0).padStart(5)}° (${t.toFixed(1)} s)`;
      console.log(`${f ? '✗' : '✓'} ${nome.padEnd(46)} ${k ? 'direita ' : 'esquerda'} dobra ${g(o.dobra)} lado ${g(o.lado)} giro ${g(o.giro)} salto ${o.salto[0].toFixed(0).padStart(5)}°/s (${o.salto[1].toFixed(1)} s)${f ? ` · fora ${(o.fora * 100).toFixed(0)}% do tempo: ${o.quando.slice(0, 5).map((q) => `${q[0].toFixed(1)}–${q[1].toFixed(1)}`).join(', ')} s` : ''}${o.sup[1] - o.sup[0] > 1e-3 || o.ante[1] - o.ante[0] > 1e-3 ? ` · BRAÇO ${o.sup.map((v) => v.toFixed(4))} ${o.ante.map((v) => v.toFixed(4))}` : ''}`);
    });
  }
  console.log(ruim ? `${ruim} mão(s) fora` : 'OK'); process.exit(ruim ? 1 : 0);
}
