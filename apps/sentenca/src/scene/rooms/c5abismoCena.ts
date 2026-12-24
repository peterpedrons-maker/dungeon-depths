// A DESCIDA DE «O ABISMO» (cap. 5, s13; docs/cap5/puzzles.md §13): o que há na sala além da peça do abismo (../abismo.ts):
//   · ESCORREGAR (`descida`): o fundo da calha leva quem pisa nele; a beirada de pedra se anda, para baixo e para cima (escorregaRegra.js);
//   · O ESCRIVÃO, a 4ª vez, na frente (`cenaDescida`): espera na primeira curva, olha uma vez, senta e vai; some atrás da queda d'água. Uma vez no jogo;
//   · O CONTADOR: na parede, ao lado dele: a cabeça vira ZERO, e ele desce como um risco comprido, que se desfaz (sem nenhum texto: textos.md §3);
//   · O DESVIO (a gema): três palavras pintadas no fundo da calha, esticadas, que só se leem escorregando (`riscos`), e a tranca de quatro casas (`desvio`).
// Nada daqui se vê de outra sala: só existe com o jogador nesta (`mostra`).
import * as THREE from 'three';
import { MURO, noMuro } from '../abismoMuro';
import { AB, BOCAS, LINHA, calhaPerto, type Abismo } from '../abismo';
import { abreTranca, comeca, E, escorrega, vista, type Algarismo, type Escorrega } from '../escorregaRegra';
import { makeGemNiche } from '../firegrid';
import { makeInscription } from '../inscription';
import type { Kit } from '../kit';
import { adoptLayers } from '../models';
import { makeScribeRig, SENTA_Y } from '../scribeRig';
import type { ScribePose } from '../scribe';
import { configStore } from '../../story/config';
import { ui } from '../../story/ui';
import type { Box, Ctx, Painel } from '../types';
import { T } from '../../i18n';
import { faceDaTranca } from './c5abismoArte';
import { segura } from './c5bemenceradoArte';
import { anelDeGiz, CAB_CORTA, linhaDeGiz, makeContadorCorta } from './contador';
import { folhaNumeros } from './c5kit';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const L = LINHA[LINHA.length - 1].s;
const DS = L / (LINHA.length - 1);
const volta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const giroDe = (t: THREE.Vector3) => Math.atan2(-t.x, -t.z);
// o ponto da calha a `s` metros da boca, `lat` para o lado da parede: o fundo, a direção e o giro
export function noS(s: number) {
  const u = Math.max(0, Math.min(LINHA.length - 1.001, s / DS));
  const [a, b] = [LINHA[Math.floor(u)], LINHA[Math.floor(u) + 1]];
  const f = u - Math.floor(u);
  const ya = giroDe(a.t);
  return { p: a.p.clone().lerp(b.p, f), lat: a.lat.clone().lerp(b.lat, f).normalize(), giro: ya + volta(giroDe(b.t) - ya) * f, curva: Math.min(1, Math.abs(volta(giroDe(b.t) - ya)) / DS / 0.45) };
}
const sDe = (x: number, z: number) => {
  const c = calhaPerto(x, z);
  return { ...c, s: c.q.s + (x - c.q.p.x) * c.q.t.x + (z - c.q.p.z) * c.q.t.z };
};
const BEIRA = 1.04; // (dali para a parede, a pedra de andar)

// ══ ESCORREGAR ══
// (`portao`, o capítulo 6: o chão da boca do portão PEQUENO, quando ela está aberta; null = não é dela)
export function descida(ab: Abismo, portao?: (x: number, z: number, pes: number) => number | null) {
  let e: Escorrega | null = null;
  let sobe = -1; // (≥ 0: subindo na beirada)
  let solto = 0; // (s) recém-saído: a calha não o pega de novo
  const ult = V(1e9, 0, 0);
  const pos = V(0, 0, 0); // (onde a calha o deixou no último quadro)
  const chao = (x: number, z: number, pes: number): number | null => {
    if (Math.abs(x - BOCAS.s13.c.x) < 0.95 && z > -1.0 && Math.abs(pes - AB.PARAPEITO) < 0.8) return AB.PARAPEITO;
    // (a porta do fundo e o corredor dela)
    if (x > 11.2 && x < 18 && Math.abs(z - BOCAS.s14.c.z) < 0.85 && pes < 1) return 0;
    const p6 = portao?.(x, z, pes);
    if (p6 != null) return p6;
    return ab.chao(x, z, pes);
  };
  const pega = (x: number, z: number, pes: number) => {
    const c = sDe(x, z);
    if (c.fora || Math.abs(c.lat) > 0.9 || c.s < E.S0 || c.s > L - E.FIM - 0.05) return null;
    return pes < c.y - 0.5 || pes > c.y + 1.2 ? null : c; // (na altura da calha: por baixo dela anda-se)
  };
  return {
    chao,
    indo: () => (e ? { s: e.s, v: e.v } : null),
    leva(dt: number, q: { f: number; s: number; giro: number }, x: number, z: number, pes: number) {
      solto = Math.max(0, solto - dt);
      if (e && Math.hypot(x - pos.x, z - pos.z) > 0.8) e = null; // (alguém o tirou dali: um jogo carregado, a volta de um segredo)
      if (!e) {
        const c = solto > 0 ? null : pega(x, z, pes);
        if (!c) return null;
        e = comeca(c.s);
        e.lat = c.lat;
        // (a vista se vira para onde a calha desce; quem entrou olhando para trás continua olhando para trás)
        const d = volta(noS(c.s).giro - q.giro);
        if (Math.abs(d) < 1.9) e.falta = d;
        sobe = -1;
      }
      const reduz = !!configStore.get().reduceMotion;
      const s0 = e.s;
      let fim = false;
      if (sobe >= 0) {
        // (o passo para a beirada: 0,45 s)
        sobe += dt;
        e.lat += (1.32 - e.lat) * Math.min(1, dt * 9);
        fim = sobe > 0.45;
      } else {
        const r = escorrega(e, dt, q, L, noS(e.s).curva, reduz);
        if (r === 'sobe') sobe = 0;
        fim = r === 'chega';
      }
      const o = noS(e.s);
      const giro = vista(e, dt, volta(o.giro - noS(s0).giro), reduz);
      const p = o.p.clone().addScaledVector(o.lat, e.lat);
      const y = ab.chao(p.x, p.z, o.p.y + 0.4) ?? o.p.y;
      if (fim) {
        e = null;
        solto = 0.5;
        ult.set(p.x, 0, p.z);
      }
      pos.copy(p);
      return { x: p.x, y, z: p.z, giro };
    },
    // a borda de tudo o que se pisa, e a beirada: quem anda nela não cai na calha por descuido (só virando-se para ela)
    prende(p: THREE.Vector3, pes: number) {
      if (pes > 3 && p.x < -11.78 && p.z > -18.6 && p.z < -15.4) p.x = -11.78; // (a tranca e o nicho saem da parede: passa-se rente, sem entrar neles nem prender o pé)
      const andou = Math.hypot(p.x - ult.x, p.z - ult.z);
      if (andou > 1.5) return void ult.copy(p); // (um teletransporte)
      if (andou > 1e-5) {
        const [a, c] = [sDe(ult.x, ult.z), sDe(p.x, p.z)];
        const naZona = c.s > E.S0 - 0.3 && c.s < L - E.FIM;
        if (naZona && !c.fora && a.lat >= BEIRA - 0.02 && c.lat < BEIRA && c.lat > 0 && pes > c.y + 0.4 && (a.lat - c.lat) / andou < 0.72) {
          p.x += c.q.lat.x * (BEIRA - c.lat);
          p.z += c.q.lat.z * (BEIRA - c.lat);
        }
        // (de baixo, pelo fundo, não se sobe: escorrega-se de volta antes de começar)
        if (Math.abs(c.lat) < BEIRA - 0.05 && !c.fora && a.s >= L - E.FIM - 0.02 && c.s < L - E.FIM && c.s > L - 6) {
          p.x = ult.x;
          p.z = ult.z;
        }
      }
      if (chao(p.x, p.z, pes) !== null) return void ult.copy(p);
      if (chao(p.x, ult.z, pes) !== null) p.z = ult.z;
      else if (chao(ult.x, p.z, pes) !== null) p.x = ult.x;
      else {
        p.x = ult.x;
        p.z = ult.z;
      }
      ult.copy(p);
    },
  };
}

// ══ AS PALAVRAS NO FUNDO DA CALHA ══ esticadas no comprido: do olho de quem escorrega (um metro acima do fundo) elas fecham; da beirada são só riscos
export function riscos(kit: Kit, ab: Abismo, marcas: { palavra: string; s: number; comp: number }[]) {
  const ms = marcas.map(({ palavra, s, comp }, k) => {
    const g = new THREE.Group();
    makeInscription(g, { words: [palavra], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 1, age: 0.12, seed: 5630 + k, chalk: true }, []);
    let molde: THREE.Mesh | null = null;
    g.traverse((o) => (molde ??= o instanceof THREE.Mesh ? o : null));
    const { geometry: ge, material } = molde! as THREE.Mesh;
    const uv0 = ge.attributes.uv;
    const us = Array.from({ length: uv0.count }, (_, i) => uv0.getX(i));
    const vs = Array.from({ length: uv0.count }, (_, i) => uv0.getY(i));
    const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
    const [N, W] = [18, 6];
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const o = noS(s + (comp * i) / N);
      for (let j = 0; j <= W; j++) {
        const lat = (j / W - 0.5) * 0.96;
        const p = o.p.clone().addScaledVector(o.lat, lat);
        pos.push(p.x, (ab.chao(p.x, p.z, o.p.y + 0.2) ?? o.p.y) + 0.035, p.z);
        uv.push(u0 + ((u1 - u0) * j) / W, v0 + ((v1 - v0) * i) / N);
        if (i < N && j < W) {
          const a = i * (W + 1) + j;
          idx.push(a, a + 1, a + W + 1, a + 1, a + W + 2, a + W + 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // (a cor é sempre a mesma: de longe se lê, e de perto a luz do dado da mão não a estoura)
    const mat = new THREE.MeshBasicMaterial({ map: (material as THREE.MeshLambertMaterial).map, color: 0xbcb8d0, transparent: true, alphaTest: 0.25, depthWrite: false, side: THREE.DoubleSide, fog: false });
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -3;
    const m = new THREE.Mesh(geo, mat);
    m.userData.noCollide = m.userData.noPlan = true;
    m.visible = false;
    kit.group.add(m);
    return m;
  });
  return { mostra: (on: boolean) => ms.forEach((m) => (m.visible = on)) };
}

// ══ O DESVIO ══ na parede do oeste, por cima da beirada: a tranca (duas linhas de duas casas) e o nicho
export interface DesvioSala {
  tranca: number[]; // o meio dela (x, y, z), na face que olha para o abismo (+x)
  nicho: number[];
  resposta: number[];
  gema: string;
}
export function desvio(kit: Kit, ctx: Ctx, ab: Abismo, S: DesvioSala, boxes: Box[]) {
  const [x, y, z] = S.tranca;
  const g = new THREE.Group();
  kit.group.add(g);
  const FUNDA = segura(new THREE.MeshLambertMaterial({ color: 0x2a2636, emissive: 0x100e17 }), 0.05);
  const solta = (o: THREE.Object3D) => {
    o.userData.noPlan = true;
    g.add(o);
    return o;
  };
  const face = faceDaTranca(ab, S.tranca, S.nicho[2]); // (a pedra lavrada, com a porta do nicho e a argola: c5abismoArte.ts)
  g.add(face.g);
  boxes.push({ min: V(x - 0.7, y - 0.65, z - 0.62), max: V(x, y + 0.65, z + 0.62) });
  // (quem olha para a parede do oeste tem o norte à direita: a 1ª casa de cada linha é a do sul)
  const NUM = new THREE.MeshLambertMaterial({ map: folhaNumeros(), color: 0x6a665e, emissive: 0xa8a294, alphaTest: 0.5 });
  const linhas: Algarismo[][] = [[null, null], [null, null]];
  const casas = [0, 1, 2, 3].map((i) => {
    const [l, c] = [i >> 1, i & 1];
    const [cy, cz] = [y + (l ? -0.3 : 0.3), z + (c ? -0.28 : 0.28)];
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), FUNDA);
    fundo.position.set(x + 0.006, cy, cz);
    fundo.rotation.y = Math.PI / 2;
    fundo.userData.noCollide = true;
    solta(fundo);
    const ge = new THREE.PlaneGeometry(0.36, 0.36);
    const m = new THREE.Mesh(ge, NUM);
    m.position.set(x + 0.014, cy, cz);
    m.rotation.y = Math.PI / 2;
    m.userData.noCollide = true;
    solta(m);
    const uv = ge.attributes.uv as THREE.BufferAttribute;
    const base = [0, 1, 2, 3].map((k) => uv.getX(k));
    return {
      fundo,
      p: V(x + 0.01, cy, cz),
      poe(n: Algarismo) {
        linhas[l][c] = n;
        m.visible = n !== null;
        if (n !== null) for (let k = 0; k < 4; k++) uv.setX(k, (n + base[k]) / 6);
        uv.needsUpdate = true;
      },
      le: () => linhas[l][c],
    };
  });
  const hit = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }));
  hit.position.set(x + 0.04, y, z);
  hit.rotation.y = Math.PI / 2;
  hit.userData.aimOnly = hit.userData.noCollide = hit.userData.noPlan = true;
  hit.visible = false;
  const nicho = makeGemNiche(kit, ctx, S.nicho[0], S.nicho[1], S.nicho[2], 1, 0, undefined, S.gema);
  const oNicho = nicho.slab.parent!;
  // (do nicho comum só fica a gema: a moldura, o fundo e a laje são os da face lavrada)
  const some = new THREE.MeshBasicMaterial({ visible: false });
  for (const m of oNicho.children as THREE.Mesh[]) if (m.geometry.type !== 'OctahedronGeometry') m.material = some;
  let aberta = nicho.taken;
  let mexeu = 0;
  const alvos = casas.map((c) => ({ p: c.p, n: V(1, 0, 0), obj: c.fundo }));
  const pode = () => ctx.here() && !aberta && ctx.dark() <= 0;
  const painel: Painel = {
    center: (out) => out.set(x, y, z),
    normal: V(1, 0, 0),
    span: 0.72,
    pick: 0.4,
    alvos: () => alvos,
    ativo: pode,
    toque(i) {
      if (!pode()) return;
      const n = casas[i].le();
      casas[i].poe(n === null ? 0 : n === 5 ? null : n + 1);
      mexeu = performance.now();
      ctx.sfx('cap5', 'lousa', casas[i].p); // (a casa da lousa da s12: dois toques de giz, os mesmos para tudo)
    },
    rotulo: T('Tocar a lousa', 'Touch the board', 'Tocar la pizarra'),
    dica: { pc: T('Clique numa casa', 'Click a cell', 'Haz clic en una casilla'), toque: T('Toque numa casa', 'Tap a cell', 'Toca una casilla') },
  };
  hit.userData.painel = painel;
  kit.group.add(hit);
  kit.surfaces.push(hit);
  // o punho, na porta do nicho: é nele que a Casa olha para o que se escreveu
  const punho = V(x + 0.05, y - 0.35, S.nicho[2]);
  const limpa = () => {
    for (const c of casas) c.poe(null);
  };
  limpa();
  // (o punho e a tranca ficam lado a lado: vale o que se olha)
  const olha = () => {
    const { o, d } = ctx.aim();
    const q = V(S.nicho[0] + 0.35, y - 0.2, S.nicho[2]).sub(o);
    const k = q.dot(d);
    return k > 0 && q.addScaledVector(d, -k).length() < 0.6;
  };
  return {
    nicho,
    limpa,
    aberta: () => aberta,
    linhas: () => linhas.map((l) => [...l]),
    casas,
    interage: {
      pos: V(x + 0.1, y - 0.35, S.nicho[2]),
      r: 1.5,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => pode() && performance.now() - mexeu > 250 && olha(),
      use: () => {
        ctx.sfx('cap5', 'punho13', punho); // (a argola bate igual, abra ou não)
        if (!abreTranca(linhas, S.resposta)) return void ctx.recusa();
        aberta = true;
        nicho.open();
        ctx.sfx('cap5', 'nicho13', punho);
      },
    },
    mostra(on: boolean) {
      g.visible = on;
      oNicho.visible = on;
    },
    update(dt: number, t: number) {
      nicho.update(dt, t);
      face.porta.position.y = nicho.slab.position.y;
      face.porta.visible = nicho.slab.visible;
    },
  };
}

// ══ O ESCRIVÃO E O CONTADOR ══ uma vez no jogo (o marco `abismo5`), só depois da nota. O jogador nunca perde o controle, e ninguém o espera para descer
const ESC = 0.92;
const GIZ = 1.32; // (a escala do Contador: maior que gente, porque se lê da boca do tobogã)
const PES = 0.42; // (os pés dele, no muro: na linha de chão da laje)
// a superfície da parede do leste ao longo do risco: `x` da primeira pedra que se encontra saindo da calha para fora, naquela altura e naquele lugar
function peleDoLeste(ab: Abismo, [s0, s1]: [number, number]) {
  const g = ab.partes.rocha.geometry;
  const p = g.attributes.position;
  const I = g.index!;
  const [za, zb] = [noS(s1).p.z - 0.6, noS(s0).p.z + 0.6];
  const T: number[] = [];
  for (let i = 0; i < I.count; i += 3) {
    const v = [I.getX(i), I.getX(i + 1), I.getX(i + 2)];
    if (v.every((k) => p.getX(k) < 11.4 || p.getY(k) < 9 || p.getY(k) > 15.5) || v.every((k) => p.getZ(k) < za) || v.every((k) => p.getZ(k) > zb)) continue;
    T.push(...v);
  }
  return (y: number, z: number) => {
    // (a laje do muro é outra malha: ali, a face dela)
    if (Math.abs(MURO.z - z) < MURO.larg && y > MURO.y + MURO.pe && y < MURO.y + MURO.alto) return MURO.x;
    let x = 99;
    for (let i = 0; i < T.length; i += 3) {
      const [a, b, c] = [T[i], T[i + 1], T[i + 2]];
      const [ay, az, by, bz, cy, cz] = [p.getY(a), p.getZ(a), p.getY(b), p.getZ(b), p.getY(c), p.getZ(c)];
      const D = (bz - cz) * (ay - cy) + (cy - by) * (az - cz);
      if (Math.abs(D) < 1e-7) continue;
      const u = ((bz - cz) * (y - cy) + (cy - by) * (z - cz)) / D;
      const v = ((cz - az) * (y - cy) + (ay - cy) * (z - cz)) / D;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const q = u * p.getX(a) + v * p.getX(b) + (1 - u - v) * p.getX(c);
      if (q > 11.4 && q < x) x = q;
    }
    return x < 99 ? x : MURO.x;
  };
}
export function cenaDescida(kit: Kit, ctx: Ctx, ab: Abismo, C: { espera: number; some: number; giz: number; risco: [number, number] }) {
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(ESC);
  scribe.setKey?.(true);
  scribe.group.visible = false;
  kit.group.add(scribe.group);
  // O CONTADOR (contador.ts, `makeContadorCorta`: o traço de sempre, com o ponto do giz mais grosso, porque se vê a 6 m): na laje do muro da boca
  // (abismoMuro.ts), com os pés no chão de giz dela
  const parede = noMuro(0, PES, 0.004);
  const giz = makeContadorCorta({ origin: parede, u: V(0, 0, 1), n: V(-1, 0, 0), esc: GIZ, dir: -1 }); // (a direita de quem olha é o sul; quem desce vai para a esquerda)
  giz.mesh.userData.noCollide = giz.mesh.userData.noPlan = giz.mesh.userData.noShadow = true;
  kit.group.add(giz.mesh);
  // a LINHA em que ele se deita: na altura da cabeça, pela parede, atrás do Escrivão; e o anel, na ponta dela
  // (ela sai do próprio corpo dele, meio metro antes da ficha: o anel anda da cabeça para a parede, sem sumir no caminho)
  const S0 = LINHA.reduce((a, b) => (Math.abs(b.p.z - MURO.z) < Math.abs(a.p.z - MURO.z) && b.s < 14 ? b : a)).s;
  const S1 = C.risco[1];
  const N = Math.round((S1 - S0) / 0.12);
  const ALTO = 0.9;
  // (a linha é giz NA pedra: cada ponto dela é achado na superfície, por cima dos blocos, das fendas e das costelas dos arcos)
  const pele = peleDoLeste(ab, [S0, S1]);
  const naParede = (s: number, dh = 0) => {
    const o = noS(s);
    const y = parede.y + CAB_CORTA * GIZ + (o.p.y - noS(S0).p.y) + dh;
    return { p: V(pele(y, o.p.z) - 0.03, y, o.p.z), lat: o.lat, giro: o.giro };
  };
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const F = 4; // (faixas de altura)
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= F; j++) {
      const { p } = naParede(S0 + ((S1 - S0) * i) / N, (j / F - 0.5) * ALTO);
      pos.push(p.x, p.y, p.z);
      uv.push(i / N, 1 - j / F);
    }
    if (i < N)
      for (let j = 0; j < F; j++) {
        const q = i * (F + 1) + j;
        idx.push(q, q + F + 1, q + 1, q + 1, q + F + 1, q + F + 2);
      }
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  fg.setIndex(idx);
  fg.computeVertexNormals();
  fg.setDrawRange(0, 0);
  const fm = linhaDeGiz(S1 - S0, ALTO, GIZ);
  const fita = new THREE.Mesh(fg, fm);
  const roda = anelDeGiz(GIZ);
  const anel = new THREE.Group();
  anel.add(roda);
  roda.userData.noCollide = roda.userData.noPlan = roda.userData.noShadow = true;
  for (const m of [fita, anel]) {
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    m.visible = false;
    kit.group.add(m);
  }

  let f: 'nada' | 'espera' | 'olha' | 'senta' | 'vai' | 'fim' = 'nada';
  let t = 0;
  let rel = 0;
  let s = C.espera;
  let v = 0;
  let alpha = 1;
  let zero = false;
  let pressa = false;
  let foi = false; // (a linha já saiu)
  let desfaz = -1;
  const pose: ScribePose = {};
  const acaba = () => {
    f = 'fim';
    scribe.group.visible = false;
    fita.visible = anel.visible = giz.mesh.visible = false;
    ctx.milestone('abismo5');
  };
  // ([SONOPLASTA] docs/cap5/som.md) pano, pedra e giz surdo; nenhuma voz. O que vem dele cai com a distância
  const soa = (k: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', k, at, vol));
  const longe = (at: THREE.Vector3) => 1 / (1 + (at.distanceTo(ctx.player.pos) / 9) ** 1.6);
  let sentou = false;
  return {
    emCena: () => f !== 'nada' && f !== 'fim' && (f !== 'vai' || alpha > 0),
    fase: () => ({ f, s, desfaz, rel }),
    // (o corpo dele: quem corre atrás não entra nele; ele vai sempre à frente. Quem escorrega antes de ele se sentar, apressa-o)
    frente: (sj: number) => {
      pressa = s < sj + 7;
      if (f === 'espera' || f === 'olha') [f, t] = ['senta', 0.4];
    },
    update(dt: number, time: number) {
      if (f === 'fim') return;
      if (f === 'nada') {
        if (!ctx.flag('nota5')) return;
        if (ctx.flag('abismo5')) return void (f = 'fim');
        if (!ctx.here()) return;
        f = 'espera';
        t = rel = 0;
        scribe.group.visible = true;
        giz.risca(0);
        soa('conta13', V(parede.x, parede.y + 1.4, parede.z));
      }
      const passa = ui.diaryOpen() || ctx.paused() ? 0 : dt * (import.meta.env.DEV ? (((globalThis as Record<string, unknown>).__cenaK as number) ?? 1) : 1); // (nos testes, a cena devagar)
      t += passa;
      rel += passa;
      if (f !== 'vai' || alpha > 0) ctx.calaDado(2);
      const o = noS(s);
      pose.walk = 0;
      pose.headYaw = pose.headPitch = 0;
      // de pé, na curva: de costas para a boca, olhando a descida; uma vez, vira o capuz
      if (f === 'espera' && t > 1.6) [f, t] = ['olha', 0];
      else if (f === 'olha') {
        const p = scribe.group.worldToLocal(kit.group.localToWorld(ctx.player.pos.clone()));
        const k = Math.sin(Math.min(1, t / 2) * Math.PI);
        pose.headYaw = Math.max(-1.35, Math.min(1.35, Math.atan2(p.x, p.z))) * Math.min(1, k * 1.6);
        if (t > 0.5 && !zero) {
          zero = true;
          giz.corta(rel);
          soa('corta13', V(parede.x, parede.y + 2.2, parede.z));
        }
        if (t > 2) [f, t] = ['senta', 0];
      } else if (f === 'senta' && t > 0.8) [f, t] = ['vai', 0];
      if (f === 'senta' && !sentou) {
        sentou = true;
        soa('eleSenta13', o.p, longe(o.p) + 0.3);
      }
      if (f === 'vai') {
        soa('ele13', o.p, (v / 4.3) * alpha * 0.7 * Math.min(1, 0.25 + longe(o.p)));
        v += ((pressa ? 6 : 4.3) - v) * Math.min(1, passa * (pressa ? 5 : 1.3));
        if (!zero) soa('corta13', V(parede.x, parede.y + 2.2, parede.z));
        if (!zero) giz.corta(rel); // (se o olhar não chegou a acontecer, os três pontos são cortados agora)
        zero = true;
        s += v * passa;
        if (!foi && s > C.giz + 0.5) {
          foi = true;
          fita.visible = anel.visible = true;
          giz.deita(rel);
          soa('risco13', V(parede.x, parede.y + 1.6, parede.z));
        }
        const ate = Math.max(0, Math.min(1, (s - 0.5 - 0.7 * Math.min(1, Math.max(0, (s - C.giz - 0.5) / 3)) - S0) / (S1 - S0)));
        fg.setDrawRange(0, Math.floor(ate * N) * 6 * F);
        const q = naParede(S0 + ate * (S1 - S0));
        anel.position.copy(q.p).addScaledVector(q.lat, -0.03);
        anel.rotation.y = q.giro - Math.PI / 2;
        // (visto da boca ele vai ficando de lado: o giz estica o ZERO no sentido da parede, e ele continua redondo para quem olha)
        anel.scale.set(1.15 + 1.9 * Math.min(1, ate * 1.6), 1.15 + 0.5 * Math.min(1, ate * 1.6), 1);
        roda.rotation.z = (-ate * (S1 - S0)) / 0.4; // (rola na ponta da linha)
        if (ate >= 1 && desfaz < 0) desfaz = 0;
        alpha = Math.max(0, Math.min(1, (C.some + 2.5 - s) / 2.5));
        scribe.setAlpha(alpha);
        if (alpha <= 0) scribe.group.visible = false;
      }
      if (desfaz >= 0) {
        desfaz += passa / 2.6;
        fm.alphaTest = 0.3 + 0.75 * Math.min(1, desfaz); // (ponto a ponto, em pó)
        anel.visible = desfaz < 0.35;
      }
      giz.paint(rel);
      if (f === 'vai' && alpha <= 0 && desfaz >= 1) return acaba();
      const sit = f === 'vai' ? 1 : f === 'senta' ? Math.min(1, t / 0.7) : 0;
      pose.sit = sit;
      pose.banco = [0.05, 0.3];
      const y = ab.chao(o.p.x, o.p.z, o.p.y + 0.1) ?? o.p.y;
      scribe.group.position.set(o.p.x, y - (SENTA_Y * ESC - 0.16) * sit, o.p.z);
      scribe.group.rotation.y = o.giro + Math.PI;
      if (alpha > 0) scribe.animate(dt, time, pose);
    },
    // (saiu da sala no meio, ou carregou o jogo depois: ele já foi)
    larga() {
      if (f === 'nada' || f === 'fim') return;
      acaba();
    },
  };
}
