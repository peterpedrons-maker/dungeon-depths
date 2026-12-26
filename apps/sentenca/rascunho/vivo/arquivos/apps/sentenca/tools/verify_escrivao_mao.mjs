// AS MÃOS DO ESCRIVÃO SÃO DE GENTE (26/12, pedido do Pedro: «a mão dele, de vez em quando, vira de um jeito meio estranho, que não faz sentido»; DIRECAO_DE_ARTE.md §10.1). Sem navegador:
// monta o `src/scene/scribeRig.ts` de verdade no Node, passa por ele as poses de TODAS as cenas em que ele aparece (tools/escrivao_cenas.mjs) e, quadro a quadro, nas duas mãos, mede:
//   · o PULSO: dobra (±70°), para os lados (±30°), e o giro do antebraço (palma para cima ou para baixo: ±85° do polegar para cima);
//   · o SALTO: quantos graus a palma vira num segundo (contra o antebraço) e num quadro;
//   · o braço, que nunca muda de comprimento;
//   · os DEDOS (só no corpo novo): nenhum dobra para trás (nem mais do que uma junta pode), e nenhum entra no que a mão segura, nem na pedra em que pousa (mais de 3 mm).
// Uso: node tools/verify_escrivao_mao.mjs [--cena=Sofá] [--raiz=<outra árvore>] [--lista]
import { pathToFileURL, fileURLToPath } from 'node:url';
import { carrega } from './verify_escrivao_pano.mjs';
import { CENAS, DEDOS } from './escrivao_cenas.mjs';

const G = 180 / Math.PI;
export const LIMITE = { dobra: 70, lado: 30, giro: 85, folga: 1.5, salto: 620, janela: 0.05 }; // (graus; graus por segundo)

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
// ── os dedos ── `r` = os raios de cada junta (scribeMao.ts, DEDOS); as posições são as dos ossos, e a ponta sai do último
const POL = { l: [0.044, 0.035, 0.029], r: [0.0188, 0.0156, 0.0143, 0.0115] };
export function medeDedos(sc, R, T, pose, esc) {
  const m = R.m, V = () => new T.Vector3(), osso = (n) => m.skeleton.bones.find((b) => b.name === n), saida = [];
  sc.group.updateWorldMatrix(true, false);
  for (const [k, l] of [[0, 'L'], [1, 'R']]) {
    const res = { tras: 0, dentro: 0, onde: '' }; saida.push(res); if (!osso(`mao_${l}_00`)) continue;
    const g = k ? pose.maos?.D : pose.maos?.E, coisas = [];
    const mundo = (p) => sc.hand.localToWorld(V().fromArray(p)); // (o que ela segura vai preso à mão)
    if (g?.leva && 'meio' in g.leva) { const q = sc.hand.getWorldQuaternion(new T.Quaternion()).multiply(g.leva.q ? new T.Quaternion(g.leva.q.x, g.leva.q.y, g.leva.q.z, g.leva.q.w) : new T.Quaternion()).invert(), c = mundo(g.leva.p), h = g.leva.meio * esc;
      coisas.push(['dado', (p) => { const d = p.clone().sub(c).applyQuaternion(q), x = [Math.abs(d.x) - h, Math.abs(d.y) - h, Math.abs(d.z) - h]; return Math.hypot(...x.map((v) => Math.max(v, 0))) + Math.min(0, Math.max(...x)); }]); }
    if (g?.leva && 'haste' in g.leva) { const [a, b] = g.leva.haste.map(mundo), d = b.clone().sub(a); coisas.push(['haste', (p) => { const u = Math.max(0, Math.min(1, p.clone().sub(a).dot(d) / d.lengthSq())); return p.distanceTo(a.clone().addScaledVector(d, u)) - g.leva.raio * esc; }]); }
    if (k && !/^giz/.test(g?.forma ?? '')) (R.desde ??= {}).f = null;
    if (g?.forma === 'giz' || g?.forma === 'gizGrosso') { const a = sc.giz.localToWorld(V().set(0, -0.05, 0)), b = sc.giz.localToWorld(V().set(0, 0.03, 0)), d = b.clone().sub(a), raio = (g.forma === 'giz' ? 0.009 : 0.0155) * esc; const F = (R.desde ??= {}); if (F.f !== g.forma) (F.f = g.forma), (F.n = 0); /* (enquanto os dedos se fecham, 0,45 s, ele ainda não está lá) */ if (F.n++ > 27 && (g.vira?.peso ?? 1) > 0.95) coisas.push(['giz', (p) => { const u = Math.max(0, Math.min(1, p.clone().sub(a).dot(d) / d.lengthSq())); return p.distanceTo(a.clone().addScaledVector(d, u)) - raio; }]); }
    if (k === 0 && (pose.rest ?? 0) > 0.97 && (!pose.restAt || pose.espalma)) { const y = sc.group.position.y + (pose.ledgeY ?? 0.86) * esc, f = V().set(0, 0, 1).applyQuaternion(sc.group.getWorldQuaternion(new T.Quaternion())), z0 = pose.parapeito ? pose.parapeito[1] * esc : 1e9, z1 = (pose.press ?? -9) * esc; coisas.push(['pedra', (p) => { const a = p.y - y, z = p.clone().sub(sc.group.position).dot(f), b = Math.max(z - z0, z1 - z); return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); }]); }
    for (let i = 0; i < 5; i++) {
      const D = i < 4 ? DEDOS[i] : POL, js = [0, 1, 2].map((j) => osso(i < 4 ? `mao_${l}_${i}${j}` : `mao_${l}_p${j}`)), P = js.map((o) => V().setFromMatrixPosition(o.matrixWorld));
      // (a ponta: na pose de ligação os três nós estão em fila)
      const liga = js.map((o) => V().setFromMatrixPosition(m.skeleton.boneInverses[m.skeleton.bones.indexOf(o)].clone().invert())), dir = liga[2].clone().sub(liga[1]).normalize();
      const local = dir.clone().applyQuaternion(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(m.skeleton.boneInverses[m.skeleton.bones.indexOf(js[2])])));
      P.push(P[2].clone().add(local.applyQuaternion(js[2].getWorldQuaternion(new T.Quaternion())).multiplyScalar(D.l[2] * esc)));
      // (a dobra de cada junta: o ângulo do osso, com o sinal do eixo em que ela fecha)
      // (o eixo em que o dedo fecha, na pose de ligação: do dedo para a palma; o polegar fecha por cima dela)
      const nasce = (n) => V().setFromMatrixPosition(m.skeleton.boneInverses[m.skeleton.bones.indexOf(osso(n))].clone().invert());
      const ao = nasce(`mao_${l}_11`).sub(nasce(`mao_${l}_10`)).normalize(), lado = nasce(`mao_${l}_00`).sub(nasce(`mao_${l}_30`)); lado.addScaledVector(ao, -lado.dot(ao)).normalize();
      const palma = k ? V().crossVectors(lado, ao) : V().crossVectors(ao, lado);
      const fecha = i < 4 ? palma.clone() : V().addScaledVector(ao, -0.3).addScaledVector(palma, 0.42).addScaledVector(lado, -0.85);
      for (const j of [1, 2]) {
        const eixo = V().crossVectors(dir, fecha).normalize().applyQuaternion(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(m.skeleton.boneInverses[m.skeleton.bones.indexOf(js[j])])));
        const q = js[j].quaternion, ang = (2 * Math.atan2(V().set(q.x, q.y, q.z).dot(eixo), q.w)) * G, a = ang > 180 ? ang - 360 : ang < -180 ? ang + 360 : ang;
        if (a < -8 || a > 112) res.tras = Math.max(res.tras, Math.abs(a));
      }
      for (const [nome, f] of coisas) for (let j = 0; j < 3; j++) for (const u of j === 0 ? [0.6, 1] : [0.5, 1]) { const r = (D.r[j] + (D.r[j + 1] - D.r[j]) * u) * esc, d = r - f(P[j].clone().lerp(P[j + 1], u)); if (d > res.dentro) (res.dentro = d), (res.onde = `${['indicador', 'médio', 'anelar', 'mindinho', 'polegar'][i]} ${j} no ${nome}`); }
    }
  }
  return saida;
}
export async function corre(M, nome, cena, fps = 60, sc = null) {
  sc ??= M.makeScribeRig({}); if (!(await sc.ready)) throw new Error('o modelo não carregou');
  const T = sc.group.position.constructor; const TT = M.THREE_ ?? T3(M);
  const esc = cena.esc ?? 0.92; sc.group.scale.setScalar(esc);
  const R = regua(sc, TT); const S = { x: 0, y: 0, z: 0, yaw: 0, pose: {} };
  const r = ['E', 'D'].map(() => ({ dobra: [0, 0], lado: [0, 0], giro: [0, 0], salto: [0, 0], sup: [9, 0], ante: [9, 0], fora: 0, quando: [], tras: [0, 0], dentro: [0, 0, ''] })); let ant = null; let n = 0;
  for (let i = 1; i <= cena.dur * fps; i++) {
    const t = i / fps; if (cena.move) cena.move(S, t, 1 / fps); else { cena.f(S, t, 1 / fps); sc.group.position.set(S.x, S.y, S.z); sc.group.rotation.y = S.yaw; sc.animate(1 / fps, t, S.pose); } sc.group.updateMatrixWorld(true);
    if (i < 4) continue; n++;
    const m = medeMaos(R, TT); const ded = medeDedos(sc, R, TT, S.pose, esc);
    const LIM = { ...LIMITE, ...cena.limite };
    m.forEach((q, k) => {
      const o = r[k]; let ruim = false; const porque = (x) => { ruim = true; (o.porque ??= {})[x] ??= []; o.porque[x].push(+t.toFixed(2)); };
      for (const c of ['dobra', 'lado', 'giro']) { if (Math.abs(q[c]) > Math.abs(o[c][0])) o[c] = [q[c], t]; const passa = Math.abs(q[c]) > LIM[c] + LIM.folga; o[`n${c}`] = passa ? (o[`n${c}`] ?? 0) + 1 : 0; if (o[`n${c}`] > LIM.janela * fps) porque(c); } // (menos de 50 ms, no meio de um gesto rápido, não chega a ser uma pose)
      for (const c of ['sup', 'ante']) o[c] = [Math.min(o[c][0], q[c] / esc), Math.max(o[c][1], q[c] / esc)];
      if (ded[k].tras > o.tras[0]) o.tras = [ded[k].tras, t]; if (ded[k].dentro > o.dentro[0]) o.dentro = [ded[k].dentro, t, ded[k].onde]; if (ded[k].tras > 0) porque('para trás'); if (ded[k].dentro > 0.003) porque(ded[k].onde);
      if (ant) { const v = (2 * Math.acos(Math.min(1, Math.abs(yq(S.yaw0 ?? S.yaw).invert().multiply(ant[k].local).dot(yq(S.yaw).invert().multiply(q.local))))) * G) * fps; if (v > 420) (o.saltos ??= []).push([t, v, q.giro, q.dobrado]); if (v > o.salto[0]) o.salto = [v, t]; if (v > LIM.salto) porque('salto'); }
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
  // A PAREDE LISA (cap. 7): o código de verdade dela na mureta (rooms/maoDela.ts), que escolhe as poses conforme o que o jogador fez: a mão que fecha o giz dele, a primeira vez (com a
  // fala, apaga devagar) e as outras (depressa), em cima, em baixo e nas pontas da fila
  if (!arg('raiz') && (!arg('cena') || 'A Parede Lisa'.includes(arg('cena')))) {
    const P = await carrega(fileURLToPath(new URL('..', import.meta.url)), 'src/scene/rooms/maoDela.ts');
    for (const [nome, x, y, primeira] of [['a primeira vez', 0.4, 1.72, true], ['outra vez, longe', -2.6, 1.72, false], ['a fila de baixo', 1.6, 1.36, false]]) {
      const g = new _T.Group(), ela = P.elaNaMureta(g, { z: 0, topo: 2.1, x: 0.15, x0: -6, x1: 6, pisa() {} }), V3 = ela.rig.group.position.constructor;
      let pose = {}; const anima = ela.rig.animate; ela.rig.animate = (dt, t, p) => { pose = p; anima(dt, t, p); };
      await ela.rig.ready; const olho = new V3(x + 0.6, 1.6, 2);
      CENAS[`A Parede Lisa: ${nome}`] = { de: 'rooms/maoDela.ts', limite: { salto: 1100, janela: 0.1 } /* (ela arranca-lhe o giz: do repouso à pedra em 0,3 s, a correr. É depressa de propósito, e sem viravoltas) */, dur: primeira ? 10 : 7, esc: 1, rig: ela.rig, move: (S, t, dt) => { if (t > 1 && !S.foi) (S.foi = true), ela.cena.fecha(new V3(x, y, 0.004), primeira, { apaga() {}, fala() {} }, () => {}); ela.move(dt, t, olho); S.pose = pose; S.x = ela.rig.group.position.x; S.yaw = ela.rig.group.rotation.y; } };
    }
  }
  for (const [nome, cena] of Object.entries(CENAS)) {
    if (arg('cena') && !nome.includes(arg('cena'))) continue;
    const r = await corre(M, nome, cena, 60, cena.rig);
    r.forEach((o, k) => { if (process.argv.includes('--detalhe') && o.porque) console.log('   ', k ? 'direita' : 'esquerda', Object.entries(o.porque).map(([n, v]) => `${n}: ${v.length} quadros, ${v[0]}–${v.at(-1)} s`).join(' | '));
      const f = falha(o); ruim += f ? 1 : 0; const g = ([v, t]) => `${v.toFixed(0).padStart(5)}° (${t.toFixed(1)} s)`;
      console.log(`${f ? '✗' : '✓'} ${nome.padEnd(46)} ${k ? 'direita ' : 'esquerda'} dobra ${g(o.dobra)} lado ${g(o.lado)} giro ${g(o.giro)} salto ${o.salto[0].toFixed(0).padStart(5)}°/s (${o.salto[1].toFixed(1)} s)${o.tras[0] ? ` · dedo para trás ${o.tras[0].toFixed(0)}° (${o.tras[1].toFixed(1)} s)` : ''}${o.dentro[0] > 0.003 ? ` · ${o.dentro[2]} ${(o.dentro[0] * 1000).toFixed(0)} mm (${o.dentro[1].toFixed(1)} s)` : ''}${f ? ` · fora ${(o.fora * 100).toFixed(0)}% do tempo: ${o.quando.slice(0, 5).map((q) => `${q[0].toFixed(1)}–${q[1].toFixed(1)}`).join(', ')} s` : ''}${o.sup[1] - o.sup[0] > 1e-3 || o.ante[1] - o.ante[0] > 1e-3 ? ` · BRAÇO ${o.sup.map((v) => v.toFixed(4))} ${o.ante.map((v) => v.toFixed(4))}` : ''}`);
    });
  }
  console.log(ruim ? `${ruim} mão(s) fora` : 'OK'); process.exit(ruim ? 1 : 0);
}
