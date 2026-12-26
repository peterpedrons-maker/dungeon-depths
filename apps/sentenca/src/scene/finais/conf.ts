// O FINAL «Cumprir» (docs/cap7/textos.md §5.1), plano a plano. Paz, e o preço dela. A Casa responde com um movimento só: A ESCRITA VOLTA A SER PEDRA.
import * as THREE from 'three';
import type { Final, Palco, Plano, Quadro } from '../engine/finais';
import { C7_FINS } from '../../story/c7textos';
import { drawGlyphPart } from '../../book/font';
import { makeBrazier } from '../brazier';
import { glyphSeq, pxTex, usePalette } from '../fundo';
import { fineDust, lightShaft } from '../fx';
import { makeInscription } from '../inscription';
import { Batch } from '../peso';
import { lapide, matsMuseu, pedestal, prato } from '../rooms/bibMuseuArte';
import { smoothTexture } from '../rooms/cap7estilo';
import { makeCasaFrase } from '../rooms/casafrase';
import { makeContadorConta } from '../rooms/contador';
import { SENTA_Y } from '../scribeRig';
import { blobShadowTexture } from '../textures';
import { Cena, entre, fazChave, fazDado, limita, macio, passa, pisca, V } from './base';
import { AR, fazEla, GIZ_Z, comGiz, gizNaMao, lugarJuiz, lugarParede, MURETA, NA_MURETA, noMuro, poeFrase } from './lugares';
import { comPeso, COTOVELO_FORA, espelho, pulsoDe, VIRA } from '../scribeMao';

export const DEITADO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.2, Math.PI / 2)); // o giz no alto da mureta
const NA_PALMA = [0.02, -0.103, 0.05] as const; // a chave na mão dela, a contar da âncora
const T = C7_FINS.conf;

const final: Final = function* (_cx, palco) {
  const J = yield* palco.comum('juiz', () => lugarJuiz(palco));
  const P = yield* palco.comum('parede', () => lugarParede(palco));
  poeFrase(P, 'conf');
  yield;

  const dado = fazDado();
  P.c.g.add(dado.g);
  dado.marca(0, 0);

  let falou = 0;
  const vez = (n: number, sim: boolean, f: () => void) => {
    if (falou === n && sim) (falou++, f());
  };
  const largado = V();
  const deitou = new THREE.Quaternion(); // (como ele estava na mão dela)
  const luzDaParede = P.luz.pos.clone();
  const forcaDaParede = P.luz.intensity;

  const planos: Plano[] = [
    {
      // 1. CONFIRMADO acende
      nome: 'juiz',
      dur: 3.4,
      palco: true,
      entra(q) {
        J.c.mostra();
        J.conf.set(false, true);
        J.boato.set(false, true);
        q.ar(AR.juiz);
        q.veu(0, 0);
        falou = 0;
      },
      quadro(q) {
        vez(0, q.t > 0.55, () => (J.conf.set(true), q.som('confirmado')));
        J.anda(q, { sopro: 0.2, luz: 1, ecos: 1 });
        J.c.cam(q, V(-0.6 - 0.5 * q.u, 2.1, 8.6 - q.u * 1.0), V(-1.5 - q.u * 0.6, 5.1, -10.5), 56);
      },
    },
    {
      // 2. o dado ergue-se na mão, a olhar para ele; contente e baixinho
      nome: 'dado',
      dur: 6,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = false;
        P.luz.pos.copy(luzDaParede);
        P.luz.intensity = forcaDaParede;
        dado.g.visible = true;
        dado.pedra(0);
        dado.marca(0, 0);
        q.ar(AR.parede);
        falou = 0;
      },
      quadro(q) {
        const u = macio(limita(q.t / 1.7, 0, 1));
        dado.g.position.set(-0.02, entre(1.1, 1.36, u) + Math.sin(q.t * 1.9) * 0.006, 1.72);
        dado.g.scale.setScalar(0.24);
        dado.g.rotation.set(entre(0.55, 0.24, u), entre(0.5, 0.12, u) + Math.sin(q.t * 0.8) * 0.03, 0);
        pisca(dado, q.t, { ey: q.t < 0.7 ? 1 : 0, by: q.t < 1.9 ? 0 : -1, expr: q.t < 1.9 ? 'neutro' : 'alegria', closed: q.t > 1.82 && q.t < 1.98 ? true : undefined });
        P.c.cam(q, V(0.06 - q.u * 0.05, 1.6, 2.66 - q.u * 0.14), V(-0.02, 1.4, 1.6), 42);
        q.balao(P.c.noMundo(dado.g.position).add(V(0, 0.16, 0)));
        vez(0, q.t > 2.1, () => q.dado(T.dado!));
      },
    },
    {
      // 3. a marca BOATO na face dele; o ponto de cima desce um degrau e fica no meio do risco. Fecha os olhos. A cor vai-se
      nome: 'pousa',
      dur: 6,
      palco: true,
      entra(q) {
        P.c.mostra();
        dado.g.visible = true;
        falou = 0;
        q.som('marca');
      },
      quadro(q) {
        const t = q.t;
        dado.marca(Math.round(passa(t, 0.3, 1.1) * 4) / 4, passa(t, 1.7, 2.25));
        vez(0, t > 2.2, () => q.som('degrau'));
        const sono = t > 2.9;
        dado.olha({ ex: 0, ey: sono ? 1 : 0, by: sono ? 1 : -1, expr: sono ? 'sono' : 'alegria', closed: t > 3.25 || (t > 2.84 && t < 2.98) });
        dado.pedra(macio(limita((t - 3.5) / 1.7, 0, 1)));
        vez(1, t > 3.5, () => q.som('pedra'));
        // e pesa: baixa um pouco, e já não flutua
        const peso = macio(limita((t - 3.5) / 1.2, 0, 1));
        dado.g.position.set(-0.02, 1.34 + Math.sin(t * 1.9) * 0.006 * (1 - peso) - 0.05 * peso, 1.72);
        dado.g.rotation.set(0.42, 0.14, 0);
        dado.g.scale.setScalar(0.24);
        P.c.cam(q, V(0.01, 1.78 - 0.02 * q.u, 2.42 - 0.12 * q.u), V(-0.02, 1.33, 1.7), 40);
      },
    },
    {
      // 4. ela olha para o giz; pousa-o na mureta. A mão fica no ar um instante, e não volta. O capuz sai do quadro
      nome: 'giz',
      dur: 7,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = true;
        P.ela.group.rotation.y = 0;
        noMuro(P);
        P.ela.assenta?.();
        dado.g.visible = false;
        falou = 0;
        void q;
      },
      quadro(q) {
        const t = q.t;
        const pousa = passa(t, 1.5, 2.5);
        const larga = passa(t, 2.6, 2.9);
        const ergue = passa(t, 3.0, 3.6);
        const baixa = passa(t, 4.5, 5.2);
        const vai = Math.max(0, t - 5.0);
        noMuro(P, 0.15 + 0.62 * vai * Math.min(1, vai * 1.4), 0.34 * passa(t, 4.4, 5.4)); // (afasta-se da pedra ao virar-se)
        P.ela.group.rotation.y = 1.45 * passa(t, 4.7, 5.5);
        P.ela.pose(q, {
          walk: 0.62 * passa(t, 5, 5.5),
          lean: entre(entre(0.54, 0.62, pousa), 0.52, Math.max(baixa, ergue * 0.6)) * (1 - passa(t, 4.6, 5.2)),
          headPitch: entre(entre(0.42, 0.55, pousa), 0.2, ergue),
          headYaw: entre(-0.3, 0, ergue),
          rest: 1 - passa(t, 4.3, 4.9),
          ...NA_MURETA,
          hold: 1 - baixa,
          holdAt: [entre(entre(-0.34, -0.4, pousa), -0.32, ergue), entre(entre(1.2, 0.9, pousa), 1.16, ergue), entre(entre(0.52, 0.34, pousa), 0.46, ergue)],
          grip: 1 - larga,
          open: larga,
          maos: { D: t < 3 ? comGiz(1 - larga) : undefined },
        });
        if (t < 2.62) {
          gizNaMao(P);
          largado.copy(P.giz.position);
          deitou.copy(P.giz.quaternion);
        } else {
          const u = passa(t, 2.62, 2.76);
          P.giz.position.set(largado.x, entre(largado.y, MURETA + 0.024, u), entre(largado.z, GIZ_Z, u));
          P.giz.quaternion.slerpQuaternions(deitou, DEITADO, u);
        }
        vez(0, t > 2.68, () => q.som('giz'));
        P.c.cam(q, V(0.7, 1.75 + 0.2 * macio(q.u), 3.4 - 0.45 * macio(q.u)), V(0.08, MURETA + 0.36, -0.35), 34);
      },
    },
    {
      // 5. só a parede e a sombra dele. Entra uma segunda sombra e pára AO LADO. Ninguém lhe toca no ombro
      nome: 'sombras',
      dur: 7,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = true;
        P.giz.visible = true;
        dado.g.visible = false;
        P.luz.pos.set(0.15, 1.95, 10.5);
        P.luz.intensity = 150;
        P.pe.position.set(-0.62, 0, 3.2);
        q.ar({ ...AR.parede, forca: 0.16 });
        falou = 0;
        q.som('passos');
      },
      quadro(q) {
        const u = passa(q.t, 0.6, 4.1);
        const x = entre(3.9, 0.5, u);
        P.ela.group.position.set(x, 0, 3.35);
        P.ela.group.rotation.y = entre(-Math.PI / 2, -Math.PI, passa(q.t, 3.4, 4.4));
        P.ela.pose(q, { walk: q.t < 0.6 ? 0.9 : 1.05 * (1 - passa(q.t, 3.2, 4.1)), headPitch: 0.05, headYaw: 0.12 * passa(q.t, 5, 5.6) });
        P.corpo.update(q.dt, { yaw: 0, pitch: -0.12, bob: 0, amp: 0, dado: false });
        P.c.cam(q, V(-0.1, 1.45, 2.62 - 0.2 * q.u), V(-0.06, 1.4, 0), 62);
      },
      sai() {
        P.luz.pos.copy(luzDaParede);
        P.luz.intensity = forcaDaParede;
      },
    },
    {
      // 6. a galeria da volta: a escrita desce, junta-se, vira bloco, junta, parede. A Casa está inteira
      nome: 'volta',
      dur: 7.5,
      palco: true,
      entra(q) {
        G.c.mostra();
        q.ar({ cor: 0x050405, perto: 12, longe: 70, luz: 0x9a8c84, forca: 1.15, paleta: 61 });
        falou = 0;
        q.som('volta');
      },
      quadro(q) {
        G.anda(q);
        vez(0, q.t > 5, () => q.pensa(T.pensa!));
      },
    },
    { nome: 'museu', dur: 9, palco: true, entra: (q) => M.entra(q), quadro: (q) => M.anda(q) },
    { nome: 'braseiro', dur: 16, palco: true, entra: (q) => F.entra(q), quadro: (q) => F.anda(q) },
  ];
  yield planos;
  yield 5;
  const G = yield* fazVolta(palco);
  yield 6;
  const M = yield* fazMuseu(palco);
  yield 7;
  const F = yield* fazFogo(palco);
};
export default final;

// ══ A GALERIA DA VOLTA ══ a peça da Casa que se desfaz (rooms/casafrase.ts), ao contrário: o avanço dela recua até a pedra estar toda no lugar
function* fazVolta(palco: Palco) {
  usePalette(61);
  const c = new Cena(palco, palco.cenas);
  let P = 1.5;
  const olho = V(0.3, 1.6, 2.2);
  const casa = makeCasaFrase(c.kit, palco.mudo(), { mover: true, P: () => P, cam: () => olho });
  c.pronta();
  return {
    c,
    anda(q: Quadro) {
      P = entre(1.5, -1.3, macio(limita((q.t - 0.1) / 6, 0, 1)));
      olho.set(0.3 - 0.25 * q.u, 1.6, 2.4 - 2.6 * macio(q.u));
      casa.update(Math.max(1e-4, q.dt), q.t + 7);
      c.cam(q, olho, V(-0.05, 2.3, -24), 62);
    },
  };
}

// ══ O MUSEU ══ o pedestal que tem o nome CHAVE e não tem a coisa. As medidas e a balança são as de rooms/bibMuseu.ts: sem a coisa, o nome pesa e desce, e o prato fica no ar, torto;
// com ela, os dois ficam a par
function* fazMuseu(palco: Palco) {
  usePalette(6);
  const c = new Cena(palco, palco.cenas);
  const k = c.kit;
  const M = matsMuseu(k);
  yield;
  const B = new Batch();
  const NIVEL = 0.92;
  pedestal(B, M, 0, 0, 1, 1);
  const pr = prato(k, M, 0.64, 0.04);
  k.group.add(pr.g);
  const L = { w: 0.42, h: 0.32 };
  const la = lapide(k, M, L, 1, 1);
  k.group.add(la.g);
  makeInscription(la.g, { words: ['chave'], x: 0, y: 0, z: 0.3, nx: 0, nz: 1, size: 0.24, age: 0.12, seed: 332, frame: true }, []);
  yield;
  // a ala: chão, parede do fundo e mais pedestais na sombra, cada um com a sua coisa que não se distingue
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 12).rotateX(-Math.PI / 2), k.floorMat([4, 4]));
  chao.receiveShadow = true;
  k.add(chao);
  k.box(14, 5, 0.4, k.stone, 0, 2.5, -4.2, false);
  for (const [i, x] of [-3.1, 3.1].entries()) {
    pedestal(B, M, x, -2.2, 1, 3 + i);
    k.box(0.5, 0.34 + i * 0.2, 0.3, k.slab, x, 0.98 + i * 0.1, -2.2, false);
  }
  B.flush(k);
  k.contact(0, 0, 1.05);
  const luz = k.light(0.5, 2.7, 1.5, 0xffd8a8, 34);
  luz.range = 7;
  luz.shadow = true;
  const chave = fazChave();
  k.group.add(chave);
  const ela = fazEla(c, { chave: false });
  ela.group.position.set(-0.12, 0, -0.98);
  c.pronta();
  const h = V();
  const solta = V();
  let bateu = false;
  return {
    c,
    entra(q: Quadro) {
      c.mostra();
      bateu = false;
      q.ar({ cor: 0x08070a, perto: 4, longe: 14, luz: 0x9088a0, forca: 0.34, paleta: 6 });
    },
    anda(q: Quadro) {
      const t = q.t;
      const vem = passa(t, 0.6, 2.3);
      const desce = passa(t, 2.4, 3.3);
      const abre = passa(t, 3.4, 3.8);
      const vai = passa(t, 4.1, 5.6);
      // o prato: no ar e torto; com a chave, assenta e endireita, com um balanço que se gasta
      const s = t - 3.9;
      const a = s < 0 ? 1 : s > 2.2 ? 0 : Math.exp(-s * 2.1) * Math.cos(s * 5.2);
      const y = NIVEL + 0.08 * a;
      pr.g.position.y = y;
      pr.g.rotation.z = 0.13 * a;
      la.g.position.y = 0.42 - 0.13 * a;
      la.estica(la.g.position.y, 0.76);
      if (!bateu && s > 2.2) (bateu = true), q.som('clique');
      ela.pose(q, {
        lean: 0.35 + 0.15 * desce - 0.25 * vai,
        headPitch: 0.5,
        hold: Math.max(0, vem - vai),
        holdAt: [entre(-0.42, -0.06, vem), entre(entre(1.05, 1.36, vem), 1.21, desce) + 0.12 * vai, entre(0.4, 0.98, vem) - 0.3 * vai],
        grip: 1 - abre,
        open: abre,
        // (a haste da chave atravessada nos dedos, debaixo da palma)
        maos: { D: { forma: abre < 0.5 ? 'dado' : 'larga', vira: comPeso(VIRA.porCima, Math.max(0.01, passa(t, 0.4, 0.9) * (1 - vai))), leva: abre < 0.5 ? { haste: [[-0.12, NA_PALMA[1], NA_PALMA[2]], [0.16, NA_PALMA[1], NA_PALMA[2]]], raio: 0.018 } : undefined } },
      });
      ela.hand.updateWorldMatrix(true, false);
      c.g.worldToLocal(ela.hand.getWorldPosition(h));
      if (t < 3.6) {
        c.g.worldToLocal(ela.hand.localToWorld(chave.position.fromArray(NA_PALMA)));
        chave.rotation.set(0, 0.12, 0);
        chave.quaternion.premultiply(ela.hand.quaternion);
        solta.copy(chave.position);
      } else {
        const u = passa(t, 3.6, 3.85);
        chave.position.set(solta.x, entre(solta.y, y + 0.026 + Math.sin(0.13 * a) * solta.x, u), solta.z);
        chave.rotation.set(0, 0.12, 0.13 * a * u);
      }
      c.cam(q, V(0.55 - 0.3 * macio(q.u), 1.78 - 0.08 * q.u, 2.2 - 0.25 * macio(q.u)), V(0, 0.8, 0.05), 40);
    },
  };
}

// ══ O FOGO ══ o patamar à beira da luz (a descida do capítulo 7), o braseiro, ela sentada no chão à direita, o dado de pedra entre os dois
function* fazFogo(palco: Palco) {
  usePalette(73);
  const c = new Cena(palco, palco.cenas);
  const k = c.kit;
  const S = new THREE.MeshLambertMaterial({ map: smoothTexture(731, 150), color: 0x57575e });
  const S2 = new THREE.MeshLambertMaterial({ map: smoothTexture(733, 165), color: 0x4a4a52 });
  const laje = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 7).translate(0.9, -0.25, 0.4), S);
  laje.receiveShadow = true;
  const uv = laje.geometry.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 2.3);
  k.add(laje);
  const muro = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 0.5).translate(0.9, 2.5, -3.05), S2);
  muro.receiveShadow = true;
  k.add(muro);
  // a coluna de luz, ali ao lado, para lá da beira
  lightShaft(k.group, V(-6.4, 14, -2.2), V(-6.4, -9, -2.2), 1.7, 1.7, 0xf2efe6, 0.2);
  fineDust(k.group, V(-6.4, 7, -2.2), V(-6.4, -3, -2.2), 1.4, 1.4, 170, 0xf2efe6);
  const fria = k.light(-5.0, 2.6, -1.4, 0xe8e6f0, 26);
  fria.range = 7;
  const braz = makeBrazier(k, palco.mudo(), 0.1, -1.15, true);
  const fogo = k.emitters[k.emitters.length - 1];
  yield;
  // a cinza espalhada ao pé do braseiro, e as três palavras que o dedo abre nela
  const CW = 192;
  const CH = 72;
  const LARG = 1.28;
  const ALT = (LARG * CH) / CW;
  const CENTRO = V(0.52, 0.006, 0.5);
  const cv = document.createElement('canvas');
  cv.width = CW;
  cv.height = CH;
  const g2 = cv.getContext('2d')!;
  const fundo = document.createElement('canvas');
  fundo.width = CW;
  fundo.height = CH;
  {
    const g = fundo.getContext('2d')!;
    let s = 4177;
    const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (let y = 0; y < CH; y++)
      for (let x = 0; x < CW; x++) {
        const d = Math.hypot((x - CW / 2) / (CW * 0.5), (y - CH / 2) / (CH * 0.5)) + 0.07 * Math.sin(x * 0.21 + y * 0.13) + 0.05 * Math.sin(x * 0.53);
        if (d + r() * 0.16 > 1) continue;
        g.fillStyle = r() < 0.12 ? '#c9c4ba' : r() < 0.25 ? '#efe9dc' : '#ddd7ca';
        g.fillRect(x, y, 1, 1);
      }
  }
  const tex = pxTex(cv, false);
  const cinza = new THREE.Mesh(new THREE.PlaneGeometry(LARG, ALT).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex, color: 0xa6aab4, transparent: true, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  cinza.position.copy(CENTRO);
  cinza.receiveShadow = true;
  k.group.add(cinza);
  const seq = glyphSeq(T.cinza!).filter((q) => q !== null) as NonNullable<ReturnType<typeof glyphSeq>[number]>[];
  const PASSO = Math.min(34, 150 / seq.length);
  const px = (i: number) => CW / 2 + (i - (seq.length - 1) / 2) * PASSO;
  let ultimo = -1;
  const escreve = (v: number) => {
    const q = Math.round(v * 40);
    if (q === ultimo) return;
    ultimo = q;
    g2.clearRect(0, 0, CW, CH);
    g2.drawImage(fundo, 0, 0);
    seq.forEach((s, i) => {
      const f = limita(v - i, 0, 1);
      if (f <= 0) return;
      drawGlyphPart(g2, s, px(i) + 1, CH / 2 + 1, 33, '#ffffff', f, 3); // (a cinza que o dedo empurra para o lado)
      drawGlyphPart(g2, s, px(i), CH / 2, 33, '#1a171c', f, 4);
    });
    tex.needsUpdate = true;
  };
  // o dado de pedra
  const dado = fazDado();
  dado.marca(1, 1);
  dado.olha({ closed: true, ey: 1, by: 1, expr: 'sono' });
  dado.pedra(1);
  dado.g.scale.setScalar(0.3);
  dado.g.position.set(-0.62, 0.152, 0.3);
  dado.g.rotation.y = 0.6; // (o lado que se vê é o UM)
  k.group.add(dado.g);
  const sombra = (x: number, z: number, w: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
    m.position.set(x, 0.008, z);
    m.renderOrder = 3;
    k.group.add(m);
  };
  sombra(-0.62, 0.3, 0.62);
  // ela
  const ESC = 0.92;
  const EX = 1.2;
  const EZ = -0.05;
  const GIRO = -0.92;
  const ela = fazEla(c, { chave: false });
  ela.group.scale.setScalar(ESC);
  ela.group.position.set(EX, 0.16 - SENTA_Y * ESC, EZ);
  ela.group.rotation.y = GIRO;
  sombra(EX, EZ, 1.35);
  // o Contador, pequeno, no muro
  const conta = makeContadorConta({ origin: V(-1.72, 0.02, -2.8), u: V(1, 0, 0), n: V(0, 0, 1), esc: 0.8, tooth: () => 1 });
  k.group.add(conta.mesh);
  c.pronta();
  let falou = 0;
  const alvo = V();
  const local = V();
  return {
    c,
    entra(q: Quadro) {
      c.mostra();
      falou = 0;
      ultimo = -1;
      conta.gesto('olhaD', 0, 'ja');
      conta.numero([], 0);
      q.ar({ cor: 0x040405, perto: 6, longe: 26, luz: 0x8f8f9c, forca: 0.3, paleta: 73 });
      q.som('fogo');
    },
    anda(q: Quadro) {
      const t = q.t;
      braz.update(t + 3);
      fogo.intensity *= 0.62;
      // o dedo na cinza, devagar: do 1º ao último traço
      const DE = 1.0;
      const ATE = 7.4;
      const v = seq.length * limita((t - DE) / (ATE - DE), 0, 1);
      escreve(v);
      if (falou === 0 && t > DE) falou++, q.som('cinza');
      const larga = passa(t, ATE + 0.3, ATE + 1.7);
      const i = Math.min(seq.length - 1, Math.floor(v));
      const f = v - i;
      alvo.set(CENTRO.x + ((px(i) - CW / 2 + (f - 0.5) * 20 * Math.min(1, v)) / CW) * LARG, 0.13, CENTRO.z + Math.sin(f * 19) * 0.045 - 0.03);
      alvo.y += 0.035 * (1 - Math.abs(Math.sin(f * Math.PI)) ** 0.4);
      ela.group.updateWorldMatrix(true, false);
      ela.group.worldToLocal(local.copy(c.noMundo(alvo)));
      const risco = pulsoDe([local.x, local.y, local.z], VIRA.risca, 'dedo'); // (é a ponta do dedo que vai à cinza)
      const J: [number, number, number] = [-0.24, 1.13, 0.42]; // o joelho, com a mão aberta em cima
      ela.pose(q, {
        colo: { coxa: 0.42, abre: 0.62, pes: [0.2, 0.5], largo: [0.42, 0.5, 0.46], barra: 0, recosta: 0 },
        sit: 1,
        banco: [0.05, 0.3],
        lean: 0.8 * (1 - larga),
        headPitch: entre(0.62, 0.12, larga),
        headYaw: entre(-0.25, 0.28, larga),
        rest: 1,
        restAt: [0.2, 1.02, 0.36],
        hold: 1,
        holdAt: [entre(risco[0], J[0], larga), entre(risco[1], J[1], larga) + 0.12 * Math.sin(Math.PI * larga), entre(risco[2], J[2], larga)],
        cotovelo: COTOVELO_FORA,
        maos: { D: larga < 0.45 ? { forma: 'aponta', vira: VIRA.risca } : { forma: 'pousada', vira: VIRA.joelho }, E: { forma: 'pousada', vira: espelho(VIRA.joelho) } },
      });
      // o Contador: a cabeça volta a acender
      if (falou === 1 && t > 11) falou++, conta.numero([2], t, true), q.som('conta');
      conta.paint(t);
      const s = macio(limita((t - 6.6) / 4.6, 0, 1));
      c.cam(q, V(entre(0.2, -0.7, s), entre(0.98, 1.12, s), entre(1.75, 3.15, s) + 0.012 * t * s), V(entre(0.5, 0.12, s), entre(0.16, 0.86, s), entre(0.3, -1.0, s)), entre(46, 46, s));
    },
  };
}
