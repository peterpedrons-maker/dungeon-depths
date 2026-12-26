// A QUEDA (o final secreto, docs/cap7/secreto.md, planos 7 a 9): o dado das gemas bate no chão da sala lisa, quica, fica em cima de uma aresta a ver se cai, e pára com o UM para cima. Nada. Depois uma
// trinca sai do UM, e a parede grande abre-se com o MESMO desenho; a luz sai pelas duas; o companheiro cai da casa dele, inteiro; e o dado das gemas parte-se por onde trincou.
// O SEIS não se mostra: enquanto ele quica, o UM vai virado para nós (roda como uma roda, em volta do eixo UM-SEIS); no fim deita-se para trás, e o SEIS vai ao chão.
import * as THREE from 'three';
import type { Palco, Quadro } from '../engine/finais';
import { configStore } from '../../story/config';
import { acaso, type Dado, entre, fazGiz, fazPo, limita, macio, passa, V } from './base';
import type { fazDadoGemas } from './cubo';
import { MURETA, type LugarParede } from './lugares';
import { BATIDAS, PAROU } from './lancarTempos';

const M = 0.17; // (m) meia aresta
const G45 = Math.PI / 4;
const HP = Math.PI / 2;
// onde ele bate, e a que altura vai depois; na última, já está na aresta
const X_BATE = [-1.12, -0.5, -0.08, 0.12];
const ALTO = [0.92, 0.44, 0.2];
const Z = 2.15;
const PSI = 0.42; // (rad) como fica virado, no fim
const TOMBA = 0.46; // (s) o que leva a cair da aresta
export const NO_CHAO = V(0.12, M, Z);

// ══ O DESENHO DA TRINCA ══ um só, para o dado e para a parede: cinco braços que saem do meio até à beira do quadrado (−0,5..0,5), e os ramos deles. `h`: a hora a que cada braço começa a abrir
type P2 = [number, number];
interface Braco { p: P2[]; h: number }
const ANG = [0.35, 1.5, 2.75, 3.75, 5.2];
const HORA = [0, 1, 0.15, 1.1, 1.25]; // (0..1: a primeira trinca; 1..2: a segunda)
const naBeira = (a: number): P2 => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const k = 0.5 / Math.max(Math.abs(c), Math.abs(s));
  return [c * k, s * k];
};
const BRACOS: Braco[] = ANG.map((a, i) => {
  const fim = naBeira(a);
  const n = 9;
  const [nx, ny] = [-Math.sin(a), Math.cos(a)];
  return {
    h: HORA[i],
    p: Array.from({ length: n + 1 }, (_, k) => {
      const u = k / n;
      const d = k && k < n ? (acaso(i * 17 + k, 3) - 0.5) * 0.11 * Math.min(1, u * 3) : 0;
      return [fim[0] * u + nx * d, fim[1] * u + ny * d] as P2;
    }),
  };
});
const RAMOS: Braco[] = BRACOS.flatMap((b, i) =>
  [3, 6].map((k, j) => {
    const [x, y] = b.p[k];
    let a = ANG[i] + (((i + j) % 2 ? 1 : -1) * (0.7 + 0.4 * acaso(i, j + 8)));
    const p: P2[] = [[x, y]];
    for (let q = 0; q < 4 - j; q++) {
      a += (acaso(i * 5 + q, j + 21) - 0.5) * 0.9;
      const [u, v] = p[p.length - 1];
      p.push([limita(u + Math.cos(a) * 0.055, -0.5, 0.5), limita(v + Math.sin(a) * 0.055, -0.5, 0.5)]);
    }
    return { p, h: b.h + k * 0.08 };
  }),
);
// a trinca numa superfície: `leva` põe um ponto do desenho no lugar; o escuro da fenda, e a luz que há de vir por ela. `ate(k)`: 0..2, até que hora já abriu
function fazTrinca(leva: (u: number, v: number) => THREE.Vector3, larg: number, nz: THREE.Vector3) {
  const pos: [number[], number[]] = [[], []];
  const segs: { h: number; i: number }[] = [];
  const quad = (a: THREE.Vector3, b: THREE.Vector3, wa: number, wb: number) => {
    const l = V().subVectors(b, a).cross(nz).normalize();
    [1, 0.5].forEach((f, k) => {
      const [p, q] = [wa * f, wb * f];
      const sobe = nz.clone().multiplyScalar(k * larg * 0.06);
      for (const [c, w] of [[a, p], [a, -p], [b, q], [b, q], [a, -p], [b, -q]] as [THREE.Vector3, number][]) pos[k].push(c.x + l.x * w + sobe.x, c.y + l.y * w + sobe.y, c.z + l.z * w + sobe.z);
    });
  };
  const todos = [...BRACOS.map((b) => ({ ...b, w: 1 })), ...RAMOS.map((b) => ({ ...b, w: 0.6 }))];
  for (const b of todos)
    for (let k = 0; k + 1 < b.p.length; k++) {
      const [w0, w1] = [k, k + 1].map((q) => larg * b.w * entre(1, 0.35, q / (b.p.length - 1)) * (0.75 + 0.5 * acaso(q, b.p.length)));
      segs.push({ h: b.h + k * 0.08, i: segs.length });
      quad(leva(...b.p[k]), leva(...b.p[k + 1]), w0 / 2, w1 / 2);
    }
  segs.sort((a, b) => a.h - b.h);
  const g = new THREE.Group();
  const mats = [0x08080a, 0xffffff].map((c, k) => {
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos[k], 3));
    geo.setIndex(segs.flatMap(({ i }) => [0, 1, 2, 3, 4, 5].map((q) => i * 6 + q)));
    const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -2 - k, polygonOffsetUnits: -6 - 4 * k });
    const me = new THREE.Mesh(geo, m);
    me.frustumCulled = false;
    g.add(me);
    return m;
  });
  const luz = new THREE.Color(1.5, 1.42, 1.2);
  return {
    g,
    ate(k: number, clara: number) {
      let n = 0;
      while (n < segs.length && segs[n].h < k) n++;
      g.visible = n > 0;
      for (const c of g.children) (c as THREE.Mesh).geometry.setDrawRange(0, n * 6);
      mats[1].color.setHex(0x08080a).lerp(luz, clara);
    },
  };
}

// ══ OS PEDAÇOS ══ o cubo partido pelos cinco braços: cunhas com a tampa e os lados do dado, e por dentro só luz. O chão delas (o SEIS) não existe
function fazPedacos(mats: THREE.Material[]) {
  const dentro = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.24, 1.08), fog: false, side: THREE.DoubleSide });
  const g = new THREE.Group();
  const volta = (p: P2) => (Math.atan2(p[1], p[0]) + Math.PI * 2) % (Math.PI * 2);
  const CANTOS: P2[] = [[0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]];
  const pecas = BRACOS.map((b, i) => {
    const s = BRACOS[(i + 1) % BRACOS.length];
    const [a0, a1] = [volta(b.p[b.p.length - 1]), volta(s.p[s.p.length - 1])];
    const vao = (a1 - a0 + Math.PI * 2) % (Math.PI * 2);
    const cantos = CANTOS.map((p) => ({ p, d: (volta(p) - a0 + Math.PI * 2) % (Math.PI * 2) })).filter((c) => c.d < vao).sort((x, y) => x.d - y.d).map((c) => c.p);
    // (o desenho está em (u; v) vistos de cima, v para longe de nós: z = −v)
    const poli: P2[] = [...b.p, ...cantos, ...s.p.slice(1).reverse()];
    const geos: Record<string, { p: number[]; uv: number[] }> = {};
    const poe = (m: string, v: [THREE.Vector3, number, number][]) => {
      const q = (geos[m] ??= { p: [], uv: [] });
      for (const [p, x, y] of v) q.p.push(p.x, p.y, p.z), q.uv.push(x, y);
    };
    const cima = (p: P2) => V(p[0], 0.5, -p[1]);
    const baixo = (p: P2) => V(p[0], -0.5, -p[1]);
    for (const t of THREE.ShapeUtils.triangulateShape(poli.map((p) => new THREE.Vector2(...p)), [])) poe('2', t.map((k) => [cima(poli[k]), poli[k][0] + 0.5, poli[k][1] + 0.5]));
    const beira = (a: P2, c: P2): string | null => {
      for (const [k, s2, m] of [[0, 1, '0'], [0, -1, '1'], [1, 1, '5'], [1, -1, '4']] as [0 | 1, number, string][]) if (Math.abs(a[k] - 0.5 * s2) < 1e-6 && Math.abs(c[k] - 0.5 * s2) < 1e-6) return m;
      return null;
    };
    // o lado da face que cada ponto ocupa (a caixa do Three: cada lado visto de fora, da esquerda para a direita)
    const u = (m: string, p: P2) => (m === '0' ? p[1] + 0.5 : m === '1' ? 0.5 - p[1] : m === '4' ? p[0] + 0.5 : 0.5 - p[0]);
    for (let k = 0; k < poli.length; k++) {
      const [a, c] = [poli[k], poli[(k + 1) % poli.length]];
      const m = beira(a, c) ?? 'd';
      const [ua, uc] = m === 'd' ? [0, 0] : [u(m, a), u(m, c)];
      poe(m, [[baixo(a), ua, 0], [baixo(c), uc, 0], [cima(c), uc, 1], [baixo(a), ua, 0], [cima(c), uc, 1], [cima(a), ua, 1]]);
    }
    const o = new THREE.Group();
    // (roda pela beira de baixo de fora: é por aí que cada uma tomba)
    const ma = a0 + vao / 2;
    const [bx, by] = naBeira(ma);
    const pe = V(bx, -0.5, -by);
    for (const [k, q] of Object.entries(geos)) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2));
      geo.computeVertexNormals();
      geo.translate(-pe.x, -pe.y, -pe.z);
      const me = new THREE.Mesh(geo, k === 'd' ? dentro : mats[+k]);
      me.castShadow = true;
      o.add(me);
    }
    o.position.copy(pe);
    g.add(o);
    const fora = V(Math.cos(ma), 0, -Math.sin(ma));
    return { o, pe, fora, eixo: V(0, 1, 0).cross(fora).normalize(), i };
  });
  return {
    g,
    // `s`: segundos desde que se partiu
    abre(s: number) {
      const k = 1 - Math.exp(-s * 5);
      for (const { o, pe, fora, eixo, i } of pecas) {
        const cai = limita(s / (0.5 + 0.12 * i), 0, 1);
        o.position.copy(pe).addScaledVector(fora, (0.1 + 0.07 * acaso(i, 5)) * k + 0.1 * cai);
        o.quaternion.setFromAxisAngle(eixo, (0.16 + 0.28 * acaso(i, 7)) * Math.pow(cai, 1.6) + 0.05 * k);
      }
    },
  };
}

export function fazQueda(palco: Palco, P: LugarParede, gemas: ReturnType<typeof fazDadoGemas>, dado: Dado, vaga: THREE.Vector3) {
  const c = P.c;
  const g = new THREE.Group();
  g.visible = false;
  c.g.add(g);
  // ── o giz dela, que chega ao chão ao mesmo tempo ──
  const inteiro = fazGiz(0.15);
  const meios = [fazGiz(0.085), fazGiz(0.065)];
  g.add(inteiro, ...meios);
  const po = fazPo(150, { cor: 0xc8c8d0, px: 1.6 });
  po.mat.opacity = 0;
  g.add(po.p);
  // ── as duas trincas: no dado (a face do UM, no alto) e na parede ──
  const noDado = fazTrinca((u, v) => V(u, 0.5, -v), 0.034, V(0, 1, 0));
  gemas.g.add(noDado.g);
  const T = { x: 0.3, y: 1.28, l: 4.4, a: 2.3 }; // (na parede: o meio, e o tamanho do desenho; para cima, só até à beira da mureta)
  const naParede = fazTrinca((u, v) => V(T.x + u * T.l, T.y + v * (v > 0 ? Math.min(T.a, 2 * (MURETA - 0.02 - T.y)) : T.a), 0.03), 0.13, V(0, 0, 1));
  g.add(naParede.g);
  const pedacos = fazPedacos(gemas.caixa.material as THREE.Material[]);
  gemas.g.add(pedacos.g);
  noDado.g.visible = pedacos.g.visible = false;
  // ── as luzes: a que segue o dado, a que sai das trincas ──
  const foco = c.kit.light(0, 2, 3, 0xf4f0ea, 0);
  foco.range = 5;
  const fenda = c.kit.light(0, 1, 1, 0xfff0d0, 0);
  fenda.range = 7;
  const doDado = c.kit.light(0, 0.5, Z, 0xfff0d0, 0);
  doDado.range = 5;
  palco.acende([foco, fenda, doDado], c.g);

  const D = gemas.g;
  const [qx, qy, qz] = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  const Y = V(0, 1, 0);
  const eX = V(1, 0, 0);
  const u1 = V();
  // o dado das gemas no segundo `t` da queda
  const poeDado = (t: number) => {
    if (D.parent !== c.g) c.g.add(D);
    D.visible = true;
    D.scale.setScalar(2 * M);
    const B = BATIDAS;
    const cai = PAROU - TOMBA;
    let theta = HP;
    let phi: number;
    let x: number;
    let arco = 0;
    let psi = 0;
    if (t < B[0]) {
      const s = B[0] - t;
      arco = 7.4 * s + 2.2 * s * s; // (vem de muito alto)
      phi = 0.5 + 3.4 * s;
      x = X_BATE[0] - 0.55 * s;
    } else if (t < B[3]) {
      const i = t < B[1] ? 0 : t < B[2] ? 1 : 2;
      const u = (t - B[i]) / (B[i + 1] - B[i]);
      arco = 4 * ALTO[i] * u * (1 - u);
      x = entre(X_BATE[i], X_BATE[i + 1], u);
      phi = entre([0.5, -2.75, -4.45][i], [-2.75, -4.45, -Math.PI * 2][i], u);
      if (i === 2) theta = entre(HP, G45 + 0.1, macio(u));
    } else {
      x = X_BATE[3];
      phi = -Math.PI * 2;
      const s = t - B[3];
      // em cima da aresta: balança, cada vez menos, roda um nada, e fica quase parado, antes de se decidir
      if (t < cai) theta = G45 + 0.2 * Math.exp(-s * 1.9) * Math.cos(s * 9) - 0.1 * Math.exp(-s * 8) - 0.03 * passa(t, cai - 0.35, cai);
      else theta = (G45 - 0.03) * (1 - Math.pow(limita((t - cai) / TOMBA, 0, 1), 2.5));
      psi = PSI * (1 - Math.pow(1 - limita(s / (cai - B[3]), 0, 1), 1.6));
      // (o último estalo: um dedo de ressalto, e nada)
    }
    D.quaternion.copy(qy.setFromAxisAngle(Y, psi)).multiply(qx.setFromAxisAngle(eX, theta)).multiply(qz.setFromAxisAngle(Y, phi));
    let alt = 0;
    for (const e of [eX, Y, V(0, 0, 1)]) alt += Math.abs(u1.copy(e).applyQuaternion(D.quaternion).y);
    D.position.set(x, M * alt + arco, Z);
    // (na aresta, o que está parado é a aresta: o meio dele vai para trás)
    if (t >= B[3]) D.position.add(V(0, 0, M - M * (Math.cos(theta) - Math.sin(theta))).applyAxisAngle(Y, psi));
    gemas.luz.value = 1;
    gemas.caixa.visible = true;
    noDado.g.visible = pedacos.g.visible = false;
  };
  const GIZ = V(0.72, 0.02, 3.05); // onde o giz bate
  const poeGiz = (t: number) => {
    const s = t - BATIDAS[0];
    inteiro.visible = s < 0;
    for (const m of meios) m.visible = s >= 0;
    if (s < 0) {
      inteiro.position.copy(GIZ).add(V(0, 5.6 * -s + 4.9 * s * s, 0));
      inteiro.rotation.set(0.5 - 5 * s, 0, 1.1 + 3 * s);
      return;
    }
    meios.forEach((m, i) => {
      const lado = i ? 1 : -1;
      const k = 1 - Math.exp(-s * (2.1 + i));
      const T1 = 0.42 - 0.08 * i;
      const salta = s < T1 ? 0.62 * s * (T1 - s) * 4 : s < T1 * 1.5 ? 0.5 * (s - T1) * (T1 * 1.5 - s) * 4 : 0;
      m.position.set(GIZ.x + lado * (0.3 + 0.13 * i) * k, 0.021 + salta, GIZ.z + (i ? 0.16 : -0.1) * k);
      // (deitado, a rolar até parar)
      m.quaternion.setFromAxisAngle(Y, 0.6 + lado * (2.6 * k + 0.4)).multiply(qx.setFromAxisAngle(eX, HP)).multiply(qz.setFromAxisAngle(Y, 9 * k));
    });
  };
  const poePo = (t: number) => {
    let j = -1;
    BATIDAS.forEach((b, i) => t >= b && (j = i));
    if (j < 0) return void (po.mat.opacity = 0);
    const s = t - BATIDAS[j];
    const f = [1, 0.7, 0.5, 0.35][j];
    po.mat.opacity = 0.75 * (1 - passa(s, 0.35, 1.15));
    for (let k = 0; k < po.n; k++) {
      const a = acaso(k, 1) * 6.283;
      const r = 0.12 + (0.15 + 0.75 * acaso(k, 2)) * (1 - Math.exp(-s * 3.4)) * f;
      const y = (0.05 + 0.36 * acaso(k, 3) ** 2) * (1 - Math.exp(-s * 6)) * Math.exp(-s * 1.6) * f;
      if (k < po.n * f) po.poe(k, X_BATE[j] + Math.cos(a) * r, 0.01 + y, Z + Math.sin(a) * r * 0.9);
      else po.poe(k, 0, -9, 0);
    }
    po.vai();
  };
  const tremor = (t: number) => {
    let k = 0;
    BATIDAS.forEach((b, i) => t >= b && (k = Math.max(k, [1, 0.6, 0.4, 0.25][i] * Math.exp(-(t - b) * 7))));
    return k * (configStore.get().reduceMotion ? 0.2 : 1);
  };
  // onde a câmera acaba: o UM lê-se, e a sombra dele
  const FIM = { p: V(0.62, 1.18, 3.42), o: V(0.1, 0.14, 2.12), fov: 40 };
  const parada = (q: Quadro, corta: boolean) => c.cam(q, FIM.p, FIM.o, FIM.fov, corta, 0);
  const luzes = () => {
    foco.pos.set(D.position.x + 0.9, 1.9, Z + 1.3);
    foco.intensity = 3;
    fenda.intensity = doDado.intensity = 0;
  };
  const entra = () => {
    c.mostra();
    P.ela.group.visible = P.giz.visible = false;
    g.visible = true;
    naParede.g.visible = false;
    D.removeFromParent();
    c.g.add(D);
  };
  const partido = (s: number) => {
    gemas.caixa.visible = noDado.g.visible = s < 0;
    pedacos.g.visible = s >= 0;
    if (s >= 0) pedacos.abre(s);
  };
  // ── as horas do plano da trinca (as do som: uma `trinca` por estalo) ──
  const H = { t1: 0.6, parede1: 1.75, volta: 2.95, t2: 3.1, casa: 4.05, t4: 4.15, solta: 4.32, chao: 4.78, parte: 5.6 };
  const clara = (t: number, de: number) => passa(t, de, de + 0.5);
  return {
    H,
    entra,
    some() {
      g.visible = false;
      gemas.caixa.visible = true;
      noDado.g.visible = pedacos.g.visible = false;
      foco.intensity = fenda.intensity = doDado.intensity = 0;
      D.removeFromParent();
    },
    cai(q: Quadro) {
      const t = q.t;
      poeDado(t);
      poeGiz(t);
      poePo(t);
      luzes();
      const k = macio(limita((t - 1.2) / (PAROU - 1.25), 0, 1));
      const tr = 0.045 * tremor(t);
      if (t >= PAROU) return parada(q, q.t === 0); // (o único momento parado do filme)
      const p = V(1.05, 0.5, 5.0).lerp(FIM.p, k);
      const o = V(-0.25 + 0.2 * passa(t, 0.7, 2.7), entre(0.62, 0.5, passa(t, 0.7, 1.2)), 2.0).lerp(FIM.o, k);
      c.cam(q, p.add(V(tr * Math.sin(t * 57), tr * Math.sin(t * 71), 0)), o, entre(48, FIM.fov, k), t === 0, 0.6 * (1 - k));
    },
    cala(q: Quadro) {
      poeDado(PAROU);
      poeGiz(9);
      poePo(9);
      luzes();
      parada(q, q.t === 0);
    },
    trinca(q: Quadro) {
      const t = q.t;
      poeDado(PAROU);
      poeGiz(9);
      poePo(9);
      luzes();
      const cm = (de: number) => t >= de && t - q.dt < de;
      // no dado: a primeira do UM para fora; depois as outras, e a luz
      noDado.ate(1.02 * passa(t, H.t1, H.t1 + 0.75) + 1.1 * passa(t, H.t2, H.t2 + 0.6), 0.25 * clara(t, H.t1 + 0.5) + 0.75 * clara(t, H.t2 + 0.1));
      naParede.ate(1.02 * passa(t, H.parede1, H.parede1 + 0.8) + 1.1 * passa(t, H.t4, H.t4 + 0.5), 0.3 * clara(t, H.parede1 + 0.4) + 0.7 * clara(t, H.t4));
      const treme = 0.02 * (Math.exp(-Math.abs(t - H.t1) * 9) * +(t >= H.t1) + Math.exp(-Math.abs(t - H.t2) * 9) * +(t >= H.t2)) + 0.035 * (Math.exp(-(t - H.parede1) * 6) * +(t >= H.parede1) + Math.exp(-(t - H.t4) * 6) * +(t >= H.t4));
      const abana = V(treme * Math.sin(t * 61), treme * Math.sin(t * 77), 0).multiplyScalar(configStore.get().reduceMotion ? 0.2 : 1);
      doDado.pos.set(D.position.x, 0.62, D.position.z + 0.12);
      // ── o companheiro ──
      const cai = limita((t - H.solta) / (H.chao - H.solta), 0, 1);
      const CASA = V(vaga.x, vaga.y, 0.045);
      const CHAO = V(vaga.x + 0.02, 0.11, 0.95);
      const sd = t - H.chao;
      if (t > H.solta) {
        dado.g.scale.setScalar(entre(0.36, 0.22, passa(cai, 0, 0.6)));
        dado.g.position.set(entre(CASA.x, CHAO.x, cai), entre(CASA.y, CHAO.y, cai * cai), entre(CASA.z, 0.62, Math.sqrt(cai)));
        dado.g.rotation.set(sd < 0 ? 0.9 * cai : 0, sd < 0 ? 0 : 0.0, sd < 0 ? 0.5 * cai : 0);
        if (sd >= 0) {
          const T1 = 0.34;
          const s2 = sd - T1;
          const pula = sd < T1 ? 0.17 * 4 * (sd / T1) * (1 - sd / T1) : s2 < 0.16 ? 0.03 * 4 * (s2 / 0.16) * (1 - s2 / 0.16) : 0;
          const e = passa(sd, 0, T1 + 0.16);
          dado.g.position.set(CHAO.x, CHAO.y + pula, entre(0.62, CHAO.z, e));
          dado.g.rotation.set(0.9 * (1 - passa(sd, 0, T1)), 0.12 * e, 0.5 * (1 - passa(sd, 0, T1)));
        }
        const abre = sd > 0.52;
        dado.olha({ ex: 0, ey: sd > 0.62 ? -1 : 0, by: abre ? -1 : 1, expr: abre ? 'curioso' : 'sono', closed: !abre || (sd > 0.66 && sd < 0.74) });
      }
      // ── as câmeras, à vez ──
      doDado.intensity = 0;
      fenda.intensity = 0;
      if (t < H.parede1 - 0.12) {
        const u = passa(t, H.t1, H.parede1);
        doDado.intensity = 0.8 * clara(t, H.t1 + 0.4);
        c.cam(q, FIM.p.clone().lerp(D.position, 0.26 * u).add(V(0, 0.12 * u, 0)).add(abana), FIM.o.clone().lerp(D.position, 0.7 * u), FIM.fov, t === 0, 0);
      } else if (t < H.volta) {
        const s = t - H.parede1 + 0.12;
        const corta = cm(H.parede1 - 0.12);
        if (corta) palco.corta();
        foco.intensity = 0;
        fenda.pos.set(T.x, T.y, 1.4);
        fenda.intensity = 4 * clara(t, H.parede1 + 0.4);
        c.cam(q, V(0.5 - 0.1 * s, 1.3, 4.7 - 0.18 * s).add(abana), V(T.x, 1.42, 0), 52, corta, 0.6);
      } else if (t < H.casa) {
        const s = t - H.volta;
        const corta = cm(H.volta);
        if (corta) palco.corta();
        doDado.intensity = 0.8 + 1.4 * clara(t, H.t2 + 0.1);
        c.cam(q, V(-0.32 + 0.05 * s, 0.86, 2.86 - 0.05 * s).add(abana), V(0.12, 0.26, 2.13), 40, corta, 0.6);
      } else if (t < H.parte - 0.08) {
        // rente ao chão, ao pé da parede: a fenda passa pela casa dele, e ele cai
        const s = t - H.casa;
        const corta = cm(H.casa);
        if (corta) palco.corta();
        foco.pos.set(vaga.x - 0.7, 1.1, 2.2);
        foco.intensity = 2;
        fenda.pos.set(T.x + 0.6, T.y, 0.9);
        fenda.intensity = 1.5 + 3 * clara(t, H.t4);
        const d = passa(t, H.solta, H.chao);
        c.cam(q, V(vaga.x - 0.42, entre(0.72, 0.42, d), entre(3.0, 2.5, macio(limita(s / 1.5, 0, 1)))).add(abana), V(vaga.x - 0.12, entre(vaga.y - 0.32, 0.3, d), 0.5), entre(50, 40, d), corta, 0.5);
      } else {
        // o dado das gemas parte-se, e o que há dentro é luz
        const s = t - H.parte;
        const corta = cm(H.parte - 0.08);
        if (corta) palco.corta();
        partido(s);
        doDado.pos.y = 0.45;
        doDado.intensity = 1 + 2 * passa(s, 0, 0.6);
        c.cam(q, V(0.62, 1.0 - 0.1 * s, 3.3 - 0.12 * s).add(abana), V(0.12, 0.2, 2.13), 40, corta, 0.6);
        q.veu(0xfff4dc, (configStore.get().reduceFlash ? 0.35 : 1) * passa(s, 0.6, 0.88));
      }
    },
  };
}
