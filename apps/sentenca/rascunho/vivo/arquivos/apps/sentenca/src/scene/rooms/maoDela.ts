// ELA NA MURETA (cap. 7, s3; docs/cap7/textos.md §4.4), e o único toque dela no jogo. É o corpo aprovado inteiro (scribeRig.ts): corre até à casa, dobra a cintura sobre o beiral, o ombro direito
// desce, e a mão chega à pedra porque a mureta está ao alcance do braço. Nada estica: o braço dobra-se no cotovelo, e o que não alcança, não alcança (a fila de baixo: o gesto basta).
import * as THREE from 'three';
import { fazGiz } from '../finais/base';
import { makeScribeRig } from '../scribeRig';
import { comPeso, VIRA } from '../scribeMao';
import type { ScribePose } from '../scribe';
import type { MaoDela } from './paredeCena';

// ── AS MEDIDAS ── (tiradas do corpo: docs/cap7/arte.md). O alto da mureta vem da sala (c7parede.ts); dele saem o chão dela e o sítio dos pés
export const CINTURA = 0.75; // (m) do chão dela ao alto da mureta
export const RECUO = 0.33; // (m) do meio do corpo à face da parede
export const BEIRAL = 0.05; // (m) o que a mureta sai da parede: fino, para o braço descer por fora dele
const LADO = 0.42; // (m) debruçada, o corpo fica à direita do que a mão procura: vê-se a cara, o braço e a mão
const ALCANCE = 1.4; // (m, do chão dele) o mais baixo a que o giz chega na mão dela
const PASSO = { corre: 5.6, anda: 0.7 }; // (m/s)
const PEGA = { a: 0.654, e: 0.049 }; // onde o giz passa, dentro do punho (ao longo do braço e para a palma, na pose de ligação); o pulso está a 0,535
const PULSO = 0.535;
const LUVA = { luz: [3.1, 2.75, 3.7] as const, propria: 1.0, tinta: 0xe2d6ff }; // (puxada para o roxo dela: em cinza, perdia-se na pedra)
const GIZ = new THREE.Vector3(0.8, -0.16, 0.58).normalize(); // do bico (na pedra) para fora
const LONGO = 0.27;
const NO_PUNHO = 0.1; // (m) do bico ao meio do punho: o resto, com a tira vermelha, sai do outro lado da mão

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const passa = THREE.MathUtils.smoothstep;
const lim = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;

export interface LugarDela {
  z: number; // a face da parede lisa
  topo: number; // o alto da mureta
  x: number; // onde ela espera
  x0: number;
  x1: number;
  pisa(p: THREE.Vector3): void; // um pé no chão, a correr
  debruca?(p: THREE.Vector3): void; // (o som) o corpo dobra-se sobre o beiral, e a outra mão pousa
}

function texturaMancha() {
  const c = document.createElement('canvas');
  c.width = 40;
  c.height = 28;
  const g = c.getContext('2d')!;
  let k = 4177;
  const rnd = () => ((k = (k * 16807) % 2147483647) & 0xffff) / 0x10000;
  // (duas passadas de lado, uma por cima da outra)
  for (let i = 0; i < 26; i++) {
    const b = i % 2;
    const y = Math.round((b ? 16 : 7) + (rnd() - 0.5) * 9);
    const x = Math.round(3 + rnd() * 9);
    const l = Math.round(14 + rnd() * 16);
    for (let q = 0; q < l && x + q < 38; q++) {
      if (rnd() < 0.25) continue;
      g.fillStyle = `rgba(255,255,255,${(0.35 + 0.4 * rnd()) * Math.min(1, (l - q) / 6)})`;
      g.fillRect(x + q, y, 1, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  return t;
}

// A LUVA À LUZ: no corpo todo ela é o que há de mais escuro, e aqui é o que se tem de ver. O mesmo desenho e a mesma cor, com mais luz (o mesmo programa de pano: só muda o material dos triângulos dela)
function claraALuva(m: THREE.SkinnedMesh) {
  const g = m.geometry;
  const ix = g.index!;
  const cam = (g.attributes._camada ?? g.attributes._CAMADA) as THREE.BufferAttribute;
  const si = g.attributes.skinIndex;
  const luva = (i: number) => {
    if (cam.getX(i) > -3.5) return false;
    let b: THREE.Object3D | null = m.skeleton.bones[si.getX(i)];
    while (b && !b.name.endsWith('ForeArm')) b = b.parent;
    return !!b;
  };
  const corpo: number[] = [];
  const maos: number[] = [];
  for (let t = 0; t < ix.count; t += 3) {
    const tri = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)];
    (tri.every(luva) ? maos : corpo).push(...tri);
  }
  g.setIndex(new THREE.BufferAttribute(new Uint16Array([...corpo, ...maos]), 1));
  g.clearGroups();
  g.addGroup(0, corpo.length, 0);
  g.addGroup(corpo.length, maos.length, 1);
  const a = m.material as THREE.MeshLambertMaterial;
  const b = new THREE.MeshLambertMaterial({ map: a.map, emissive: LUVA.tinta, emissiveMap: a.emissiveMap, emissiveIntensity: LUVA.propria, side: a.side, fog: a.fog });
  b.color.setRGB(...LUVA.luz);
  if (a.defines) b.defines = { ...a.defines };
  b.onBeforeCompile = a.onBeforeCompile;
  b.customProgramCacheKey = a.customProgramCacheKey;
  m.material = [a, b];
}

export function elaNaMureta(grupo: THREE.Group, L: LugarDela) {
  const PISO = L.topo - CINTURA;
  const r = makeScribeRig({ fog: false });
  r.setKey?.(true);
  r.group.position.set(L.x, PISO, L.z - RECUO);
  grupo.add(r.group);
  const semCaixa = (o: THREE.Object3D) => ((o.userData.noCollide = o.userData.noPlan = true), o);
  // o giz dela: na mão, parado; quando a mão desce, fica pousado na mureta, e espera
  const giz = semCaixa(fazGiz());
  giz.children[0].scale.set(0.72, 1, 0.72); // (3 cm: cabe entre três dedos)
  grupo.add(giz);
  // o giz dele, na mão dela
  const dele = new THREE.Group();
  {
    const peca = (raio: number, a: number, b: number, cor: number, luz: number) => {
      const m = semCaixa(new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, b - a, 8).translate(0, (a + b) / 2, 0), new THREE.MeshLambertMaterial({ color: cor, emissive: luz })));
      m.castShadow = true;
      dele.add(m);
    };
    peca(0.018, 0, LONGO, 0xf2f4ff, 0x8c909c);
    peca(0.021, LONGO * 0.68, LONGO * 0.92, 0xa02840, 0x3a0c18); // (a tira dele)
    dele.visible = false;
    grupo.add(dele);
  }
  // a mancha clara que fica na pedra onde ela esfregou
  const mancha = semCaixa(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), new THREE.MeshBasicMaterial({ map: texturaMancha(), color: 0xd4dae6, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))) as THREE.Mesh;
  mancha.userData.noShadow = true;
  mancha.visible = false;
  mancha.renderOrder = 3;
  grupo.add(mancha);

  // ── os ossos e os pontos da mão dela (para ela parar à flor da pedra, e para a prova) ──
  let pele: THREE.SkinnedMesh | null = null;
  const osso: Record<string, THREE.Bone> = {};
  const daMao: number[] = [];
  void r.ready.then((ok) => {
    if (!ok) return;
    // (a sombra de contato, aos pés dela, saía da pedra do lado de cá)
    for (const o of r.group.children) if ((o as THREE.Mesh).isMesh) o.visible = false;
    r.group.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh && m.name !== 'Chave') pele ??= m;
    });
    if (!pele) return;
    const ossos = pele.skeleton.bones;
    for (const n of ['RightArm', 'RightForeArm', 'RightHand']) osso[n] = ossos.find((b) => b.name.endsWith(n))!;
    const si = pele.geometry.attributes.skinIndex;
    for (let i = 0; i < si.count; i++) {
      let b: THREE.Object3D | null = ossos[si.getX(i)];
      while (b && b !== osso.RightHand) b = b.parent;
      if (b) daMao.push(i);
    }
    claraALuva(pele);
  });

  // ── a pose ──
  const c = V(); // onde o giz passa no punho
  const d = V(); // os dedos
  const e = V(); // a palma
  const pulso = V();
  const lado = V();
  const q = V();
  const q2 = V();
  const quat = new THREE.Quaternion();
  const casa = V(); // o bico do giz dele, na pedra
  let face = L.z;
  let longe = false; // (a casa está abaixo do alcance dela)
  let chama: number | null = null; // ela vai para lá
  let desce = 0; // 0 = de pé, a olhar; 1 = debruçada
  let braco = 0; // 0 = a mão em descanso; 1 = a mão na pedra
  let paira = 0; // 1 = a mão à espera, por cima da casa
  let rola = 0;
  let afasta = 0; // (o que falta à mão para não entrar na pedra)
  const dedos = [0, 0, 0, 0, 0];
  const mao = V(); // para onde o punho vai, a partir da casa
  let q0: null | { t: number; vem: number; fechou: number; limpa: number; abre: number; dur: number; falou: boolean; o: { apaga(u: number): void; fala(): void }; fim: () => void } = null;
  let espera = 0;
  let vai0 = 0; // (o segundo em que o corpo tem de chegar)
  let pisa = 0;
  let dobrada = false;
  let vel = 0;
  let anda = 0;
  const aponta = (p: THREE.Vector3) => {
    casa.copy(p);
    longe = p.y < ALCANCE;
    casa.y = Math.max(p.y, ALCANCE);
    face = p.z - 0.003;
    chama = p.x;
  };
  const volta = () => {
    chama = null;
    espera = 0;
  };
  const cena: MaoDela = {
    vem(p) {
      if (q0) return;
      aponta(p);
      espera = 6;
    },
    volta() {
      if (!q0) volta();
    },
    fecha(p, primeira, o, fim) {
      aponta(p);
      mancha.visible = false;
      espera = 0;
      vai0 = 0.75;
      q0 = primeira ? { t: 0, vem: 0.7, fechou: 1, limpa: 3.6, abre: 5, dur: 6, falou: false, o, fim } : { t: 0, vem: 0.12, fechou: 0.3, limpa: 1.1, abre: 2.5, dur: 3, falou: true, o, fim };
    },
    update() {},
    para() {
      q0 = null;
      volta();
      desce = braco = paira = rola = 0;
      dele.visible = mancha.visible = false;
    },
  };
  const segura = () => !!q0 && !longe && q0.t > q0.vem * 0.8 && q0.t < q0.abre + 0.3;

  // `olho` = os olhos de quem está na sala (local)
  function move(dt: number, t: number, olho: THREE.Vector3) {
    const P = r.group.position;
    mao.set(0, 0, 0);
    let quer = 0.2;
    let gira = 0;
    let ritmo = 9;
    let u = 0;
    let solta = 0;
    if (q0) {
      const Q = q0;
      Q.t += dt;
      const s = Q.t;
      if (!Q.falou && s > Q.fechou + 0.4) {
        Q.falou = true;
        Q.o.fala();
      }
      u = lim((s - Q.limpa) / (Q.abre - Q.limpa), 0, 1);
      Q.o.apaga(u);
      if (u > 0 && !longe) {
        mancha.visible = true;
        mancha.position.set(casa.x - 0.17, casa.y - 0.09, face + 0.002);
        (mancha.material as THREE.MeshBasicMaterial).opacity = 0.34 * u;
      }
      quer = 0.2 + 0.8 * passa(s, Q.vem, Q.fechou);
      if (u > 0 && u < 1) {
        // o lado da mão: os dois pontos, da esquerda para a direita; e o risco, outra vez da esquerda para a direita
        const [a, b] = u < 0.45 ? [u / 0.45, 0] : [(u - 0.45) / 0.55, 1];
        const vem = passa(u, 0, 0.08);
        const largo = longe ? 0.2 : 0.34;
        // (entre uma e outra a mão volta à esquerda, em arco)
        const x = b ? (a < 0.22 ? 1 - passa(a, 0, 0.22) : passa(a, 0.22, 1)) : passa(a, 0.12, 1);
        mao.x = vem * (-largo + x * largo);
        mao.y = b ? -0.17 * passa(a, 0, 0.22) : 0;
        mao.z = b ? 0.05 * Math.sin(Math.PI * lim(a / 0.22, 0, 1)) : 0;
        gira = -1.05 * vem;
      } else if (u >= 1) {
        // abre os dedos um a um, e sobe
        const w = lim((s - Q.abre) / (Q.dur - Q.abre), 0, 1);
        solta = w;
        mao.set(0, -0.17, 0.1 * passa(w, 0.35, 0.8));
        gira = -1.05 * (1 - passa(w, 0, 0.3));
        for (let i = 0; i < 4; i++) dedos[3 - i] = Math.min(dedos[3 - i], 1 - 0.95 * passa(w, 0.05 + i * 0.13, 0.22 + i * 0.13));
        dedos[4] = Math.min(dedos[4], 1 - 0.95 * passa(w, 0.5, 0.65));
        quer = -1;
      }
      ritmo = 30;
      if (s > Q.dur) {
        q0 = null;
        volta();
        Q.fim();
      }
    } else if (chama !== null && (espera -= dt) <= 0) volta();
    if (quer >= 0) for (let i = 0; i < 5; i++) dedos[i] += (quer - dedos[i]) * (1 - Math.exp(-18 * dt));
    rola += (gira - rola) * (1 - Math.exp(-ritmo * dt));

    // ── o corpo, ao longo da mureta: corre até à casa, e volta devagar ──
    // (junto à ponta da mureta não há lugar à direita: põe-se por cima)
    const alvoX = chama === null ? L.x : lim(chama + LADO + 0.45 * mao.x, L.x0 + 0.65, L.x1 - 0.65);
    const falta = alvoX - P.x;
    const passoMax = chama === null ? (braco > 0.05 ? 0 : PASSO.anda) : PASSO.corre;
    const pede = q0 && vai0 > 0 ? Math.max(Math.abs(falta) * 6, (1.5 * Math.abs(falta)) / Math.max(0.12, vai0)) : Math.abs(falta) * 6;
    vai0 -= dt;
    vel = Math.sign(falta) * Math.min(passoMax, pede);
    P.x += Math.abs(vel * dt) > Math.abs(falta) ? falta : vel * dt;
    if (chama !== null && Math.abs(vel) > 1.2) {
      if ((pisa -= Math.abs(vel) * dt) <= 0) (pisa = Math.max(0.62, 0.19 * Math.abs(vel))), L.pisa(P); // (depressa, o passo é mais largo: nunca mais de cinco por segundo)
    } else pisa = 0;

    // ── a dobra e a mão ──
    const perto = chama === null ? 0 : 1 - passa(Math.abs(falta), 0.25, 1.1);
    const sobe = solta > 0.7;
    desce += ((sobe ? 0.75 : perto) - desce) * (1 - Math.exp(-dt * (chama !== null ? 11 : 4.2)));
    if (desce > 0.3 && !dobrada) (dobrada = true), L.debruca?.(P);
    else if (desce < 0.08) dobrada = false;
    braco += ((sobe ? 0.35 : perto > 0.35 ? 1 : 0) - braco) * (1 - Math.exp(-dt * (chama !== null ? (sobe ? 7 : 13) : 5)));
    paira += ((q0 ? 0 : 1) - paira) * (1 - Math.exp(-dt * (q0 ? 22 : 6)));
    const k = lim((1.79 - (casa.y + mao.y)) / 0.17, 0, 2.3);
    d.set(-0.35, -0.9, -0.2).normalize();
    e.set(0, 0, -1).addScaledVector(d, d.z).normalize();
    e.applyQuaternion(quat.setFromAxisAngle(d, rola));
    lado.copy(GIZ).applyQuaternion(quat);
    c.copy(casa).setZ(face + 0.004).addScaledVector(GIZ, NO_PUNHO).add(mao);
    c.y += 0.16 * paira;
    c.z += 0.07 * paira;
    pulso.copy(c).addScaledVector(d, PULSO - PEGA.a).addScaledVector(e, -PEGA.e);
    pulso.z += afasta;
    // (do descanso à pedra a mão passa por cima do beiral e por fora dele)
    const b = passa(braco, 0, 1);
    q.set(P.x - 0.2, PISO + 0.98, P.z + 0.42);
    q2.set(mix(q.x, pulso.x, 0.6), L.topo + 0.22, L.z + 0.34);
    pulso.multiplyScalar(b * b).addScaledVector(q, (1 - b) * (1 - b)).addScaledVector(q2, 2 * b * (1 - b));
    // os olhos dela: nele; debruçada, na mão
    q.set(olho.x - P.x, olho.y - (P.y + mix(1.62, 1.1, desce)), olho.z - P.z);
    const yaw = lim(Math.atan2(q.x, q.z), -0.9, 0.9);
    const baixo = lim(-Math.atan2(q.y, Math.hypot(q.x, q.z)), -0.3, 1.15);
    const giro = 0.35 * yaw * (1 - desce);
    r.group.rotation.y = giro;
    r.group.updateMatrixWorld(true);
    const dir = (v: THREE.Vector3): [number, number, number] => [v.x * Math.cos(giro) - v.z * Math.sin(giro), v.y, v.x * Math.sin(giro) + v.z * Math.cos(giro)];
    pulso.sub(P);
    // (o giz dele atravessa o punho: um ponto dele, a contar da âncora da mão)
    const [dl, el, ll] = [dir(d), dir(e), dir(lado)];
    const noPunho = (s: number): [number, number, number] => [0, 1, 2].map((i) => dl[i] * (PEGA.a - PULSO - 0.086) + el[i] * PEGA.e + ll[i] * s - (i === 1 ? 0.055 : 0)) as [number, number, number];
    const apoio = lim((0.61 * desce - 0.1) / 0.5, 0, 1);
    anda += (Math.abs(vel) - anda) * (1 - Math.exp(-dt * 9)); // (o corpo ganha a corrida em dois ou três passos, e não num quadro)
    const pose: ScribePose = {
      walk: anda > 0.2 ? anda * (1 - desce) : 0,
      lean: 0.35 + 0.61 * desce,
      curva: desce * 0.35 * k,
      tomba: desce * (0.55 + 0.17 * k),
      headYaw: mix(0.65 * yaw, -0.25, desce),
      headPitch: mix(baixo - 0.2, -0.3, desce),
      rest: 1,
      // (a outra mão, deitada no alto da mureta, segura o peso: mais para o lado quanto mais ela se debruça; as medidas são as dos finais, em finais/lugares.ts. A correr, não baloiça ao lado
      // do corpo, onde entraria na pedra: vai por cima dela, a rasar)
      restAt: [0.25 + 0.33 * apoio, CINTURA + 0.009 + 0.034 * apoio * apoio + 0.05 * passa(Math.abs(vel), 0.4, 1.6) + (chama === null ? 0.14 * desce * (1 - desce) : 0), 0.21 + 0.05 * apoio],
      espalma: true,
      ledgeY: CINTURA,
      press: RECUO - 0.17,
      parapeito: [CINTURA, RECUO + BEIRAL],
      hold: 1,
      holdAt: dir(pulso),
      cotovelo: [-0.55, 0.85, 1.2],
      punho: { dedos: dir(d), palma: dir(e), peso: passa(b, 0.25, 0.8) },
      // (os dedos fecham-se em volta do giz dele, um a um, até lhe tocarem; fora da pedra, a mão segura o dela)
      maos: {
        D:
          q0 || (braco > 0.02 && chama !== null)
            ? { forma: 'solta', fecha: dedos, vira: comPeso(VIRA.giz, 1 - passa(b, 0.1, 0.6)), leva: q0 && q0.t < q0.abre + 0.3 ? { haste: [noPunho(-0.2), noPunho(0.2)], raio: 0.019 } : undefined }
            : { forma: 'gizGrosso', vira: comPeso(VIRA.giz, 1 - passa(b, 0.1, 0.6)) },
      },
      direto: true,
    };
    r.animate(Math.max(1e-4, dt), t, pose);

    // ── à flor da pedra ── a mão nunca entra nela; a esfregar, encosta
    if (pele && osso.RightHand && b > 0.3) {
      r.group.updateWorldMatrix(true, true);
      let fundo = 9;
      for (const i of daMao) {
        pele.getVertexPosition(i, q).applyMatrix4(pele.matrixWorld);
        grupo.worldToLocal(q);
        // (a moldura da casa sai mais da parede do que o meio dela)
        const f = Math.abs(q.x - (casa.x - 0.17)) > 0.27 || q.y > casa.y + 0.13 ? 0.035 : 0;
        fundo = Math.min(fundo, q.z - f);
      }
      const erro = face + 0.006 - fundo;
      afasta = lim(afasta + (erro > 0 ? erro : gira !== 0 ? 0.35 * erro : -Math.min(afasta, 0.2 * dt)), -0.05, 0.12);
    } else afasta = 0;

    // ── os dois gizes ──
    dele.visible = segura();
    if (dele.visible && osso.RightHand) {
      // (vai no punho de verdade, não onde ele devia estar)
      grupo.worldToLocal(osso.RightHand.getWorldPosition(q)).addScaledVector(d, PEGA.a - PULSO).addScaledVector(e, PEGA.e);
      dele.position.copy(q).addScaledVector(lado, -NO_PUNHO);
      dele.quaternion.setFromUnitVectors(q2.set(0, 1, 0), lado);
    }
    // (o dela, na pinça)
    r.giz!.updateWorldMatrix(true, false);
    q.copy(grupo.worldToLocal(r.giz!.localToWorld(q2.set(0, -0.03, 0))));
    const pousa = passa(Math.max(desce, chama !== null ? Math.min(1, Math.abs(vel)) : 0), 0.05, 0.3);
    if (pousa <= 0) pousado.set(q.x, L.topo + 0.015, L.z - 0.09);
    giz.position.copy(q).lerp(pousado, pousa);
    giz.quaternion.copy(r.giz!.getWorldQuaternion(quat)).premultiply(grupo.getWorldQuaternion(qg).invert()).slerp(DEITADO, pousa);
  }
  const qg = new THREE.Quaternion();
  const DEITADO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.3, Math.PI / 2));
  const pousado = V(L.x - 0.2, L.topo + 0.015, L.z - 0.09);

  const mede = () => {
    if (!osso.RightHand) return null;
    const [a, b, m] = ['RightArm', 'RightForeArm', 'RightHand'].map((n) => grupo.worldToLocal(osso[n].getWorldPosition(V())));
    return { ombro: a.toArray(), cotovelo: b.toArray(), punho: m.toArray(), braco: a.distanceTo(b), ante: b.distanceTo(m), falta: m.distanceTo(pulso.clone().add(r.group.position)) };
  };
  return {
    rig: r,
    cena,
    move,
    mostra: (v: boolean) => (r.group.visible = giz.visible = v),
    mexe: () => braco > 0.02 || chama !== null, // ela faz alguma coisa (a sombra dela tem de ir atrás)
    temGiz: segura,
    mede,
    estado: () => ({ ...mede(), t: q0?.t ?? -1, x: +r.group.position.x.toFixed(3), desce: +desce.toFixed(2), mao: +braco.toFixed(2), afasta: +afasta.toFixed(3), dedos: dedos.map((x) => +x.toFixed(2)), longe }),
  };
}
