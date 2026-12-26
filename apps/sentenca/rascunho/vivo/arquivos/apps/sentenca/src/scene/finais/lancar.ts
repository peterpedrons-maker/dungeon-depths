// O QUARTO FINAL, «LANÇAR CASA» (docs/cap7/secreto.md), plano a plano. Nenhum pensamento, nenhuma fala, nem do dado. Uma decisão dele, um salto, e o silêncio.
// Os tempos são os de lancarTempos.ts: a música e o som leem de lá.
import * as THREE from 'three';
import type { Final, Plano } from '../engine/finais';
import { C7_FOLHA, C7_PAREDE } from '../../story/c7textos';
import { drawText, wrap } from '../../book/font';
import { tx } from '../../i18n';
import { pxTex, usePalette } from '../fundo';
import { buildRespiro4 } from '../rooms/respiro4';
import { buildC2BalancaGrande } from '../rooms/c2balancagrande';
import { buildC4OsQueFicaram } from '../rooms/c4osqueficaram';
import { acaso, entre, fazChave, fazDado, limita, macio, passa, V } from './base';
import { fazCadernoCubo, fazDadoGemas, fazRola } from './cubo';
import { fazArremesso } from './arremesso';
import { fazMaoJogador } from './maoJogador';
import { fazEcosSoltos, fazNoAr, fazSoltas, salaNoAr, type Lugar } from './noAr';
import { AR_AMANHECE, encosta, fazCasaAberta } from './casaAberta';
import { ACESA, AR, comGiz, FRASE_Y, gizNaMao, lugarJuiz, lugarParede, MURETA, NA_MURETA, noMuro, poeFrase, poeOrdem } from './lugares';
import { DUR, PAREDES } from './lancarTempos';

const final: Final = function* (cx, palco) {
  const J = yield* palco.comum('juiz', () => lugarJuiz(palco));
  const P = yield* palco.comum('parede', () => lugarParede(palco));
  const { vaga } = poeFrase(P, null);
  // ── a parede: a frase com a casa vazia; por baixo, as duas palavras dele ──
  const ordem = poeOrdem(P, C7_PAREDE.ordem, -0.1, FRASE_Y - 0.78);
  const dado = fazDado();
  P.c.g.add(dado.g);
  // (dentro da casa da frase, a dormir: como ficou no fim do plano 2)
  const naCasa = () => {
    dado.g.visible = true;
    dado.g.position.set(vaga.x, vaga.y, 0.045);
    dado.g.rotation.set(0, 0, 0);
    dado.g.scale.setScalar(0.36);
    dado.olha({ ex: 0, ey: 1, by: 1, expr: 'sono', closed: true });
  };
  let falou = 0;
  const vez = (n: number, sim: boolean, f: () => void) => {
    if (falou === n && sim) (falou++, f());
  };

  const planos: Plano[] = [
    {
      // 1. a parede lê o que está embaixo. Um segundo de nada
      nome: 'le',
      dur: DUR.le,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = dado.g.visible = false;
        q.ar(AR.parede);
        q.veu(0, 0);
        falou = 0;
      },
      quadro(q) {
        ordem.luz.forEach((m, i) => m.color.copy(ACESA).multiplyScalar(0.78 + 0.22 * passa(q.t, 0.7 + i * 0.9, 1.3 + i * 0.9)));
        vez(0, q.t > 0.7, () => q.som('le'));
        vez(1, q.t > 1.6, () => q.som('le', 1.1));
        P.c.cam(q, V(0.25 - 0.2 * q.u, 1.5, 3.05 - 0.2 * macio(q.u)), V(0.05, 1.32, 0), 48);
      },
    },
    {
      // 2. o dado mexe-se. Olha para ele uma vez. Salta da mão sozinho, e entra na casa vazia da frase de cima. Fecha os olhos. Sem marca nenhuma
      nome: 'salta',
      dur: DUR.salta,
      palco: true,
      entra(q) {
        P.c.mostra();
        dado.g.visible = true;
        dado.pedra(0);
        dado.brilho(1.5);
        falou = 0;
        void q;
      },
      quadro(q) {
        const t = q.t;
        const mao = V(-0.3, 1.3 + 0.012 * Math.sin(t * 2), 1.7);
        const fim = V(vaga.x, vaga.y, 0.045);
        const u = limita((t - 2.5) / 0.95, 0, 1);
        const acorda = passa(t, 0.4, 0.8);
        const agacha = passa(t, 2.15, 2.45) * (1 - passa(t, 2.5, 2.6)); // (toma balanço)
        dado.g.position.lerpVectors(mao, fim, u);
        dado.g.position.y += 0.72 * u * (1 - u) - 0.05 * agacha + 0.05 * Math.max(0, Math.sin((t - 0.4) * 9)) * acorda * (1 - passa(t, 0.8, 1.2));
        const bate = t - 3.45;
        const tam = entre(0.22, 0.36, u) * (1 + (bate > 0 ? 0.12 * Math.exp(-bate * 9) * Math.cos(bate * 30) : 0));
        dado.g.scale.set(tam * (1 + 0.1 * agacha), tam * (1 - 0.16 * agacha), tam);
        // olha para a parede, volta-se para ele, e salta às arrecuas (o rosto sempre para nós)
        const vira = passa(t, 1.0, 1.5);
        dado.g.rotation.set(entre(0.55, 0.28, vira) * (1 - u) - 0.9 * Math.sin(Math.PI * u) * (1 - u), entre(0.62, 0.1, vira) * (1 - u), 0);
        const dorme = t > 4.05;
        dado.olha({
          ex: t < 1.0 ? -4 : 0,
          ey: t < 1.0 ? -1 : dorme ? 1 : 0,
          by: dorme ? 1 : t < 1.5 ? -1 : -2,
          expr: dorme ? 'sono' : t < 1.5 ? 'curioso' : 'alegria',
          closed: t > 4.4 || (t > 1.02 && t < 1.16) || (t > 4.02 && t < 4.14),
        });
        vez(0, t > 0.5, () => q.som('mexe'));
        vez(1, t > 2.5, () => q.som('salta'));
        vez(2, t > 3.45, () => q.som('encaixa'));
        const s = macio(limita((t - 2.4) / 2.6, 0, 1));
        P.c.cam(q, V(entre(-0.08, 0.72, s), entre(1.55, 1.62, s), entre(2.62, 2.1, s)), V(entre(-0.08, 0.55, s), entre(1.36, 1.55, s), entre(1.3, 0, s)), entre(44, 42, s));
      },
    },
    {
      // 3. o caderno abre-se sozinho, no fundo. Vinte e uma gemas acesas. A cruz sai da capa
      nome: 'caderno',
      dur: DUR.caderno,
      palco: true,
      entra(q) {
        D.c.mostra();
        q.ar({ cor: 0x000000, perto: 3.4, longe: 7, luz: 0xb0a8c0, forca: 0.32, paleta: 0 });
        q.som('caderno');
      },
      quadro: (q) => D.abre({ ...q, t: q.t * 1.22 }),
    },
    {
      // 4. as faces dobram-se num cubo, que vem até ele. Inteiro: a luz sai pelos furos
      nome: 'cubo',
      dur: DUR.cubo,
      palco: true,
      entra(q) {
        D.c.mostra();
        q.som('dobra');
      },
      quadro: (q) => D.dobra(q),
    },
    {
      // 5. A MÃO DELE
      nome: 'mao',
      dur: DUR.mao,
      palco: true,
      entra(q) {
        falou = 0;
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = false;
        naCasa();
        P.c.g.add(gemas.g);
        gemas.g.visible = true;
        A.esconde(true);
        q.ar({ ...AR.parede, paleta: usePalette(74), contato: 0 });
      },
      quadro(q) {
        A.anda(q);
        vez(0, q.t > 2.05, () => q.som('mao.fecha'));
        vez(1, q.t > 5.0, () => q.som('mao.lanca'));
      },
      sai: () => A.esconde(false),
    },
    {
      // 6. NO AR
      nome: 'ar',
      dur: DUR.ar,
      palco: true,
      entra: () => (A.esconde(false), (gemas.g.visible = true), N.entra()),
      quadro: (q) => N.anda(q),
      sai: () => (N.sai(), gemas.g.removeFromParent()),
    },
    {
      // 7. bate, quica, e pára com o UM para cima (EM BRUTO: é ainda o cubo grande de antes)
      nome: 'cai',
      dur: DUR.cai,
      palco: true,
      entra(q) {
        gemas.g.removeFromParent();
        R.c.mostra();
        q.veu(0, 0);
        q.ar({ cor: 0x020203, perto: 9, longe: 34, luz: 0x8a8a96, forca: 0.42, paleta: 64 });
      },
      quadro: (q) => R.anda(q, 1 + q.t * 1.7, q.t === 0),
    },
    { nome: 'cala', dur: DUR.cala, palco: true, quadro: (q) => R.anda(q, 13, false) },
    { nome: 'trinca', dur: DUR.trinca, palco: true, quadro: (q) => R.anda(q, 13, false) },
    {
      // 10. A CASA ABRE-SE
      nome: 'abre',
      dur: DUR.abre,
      palco: true,
      entra(q) {
        falou = 0;
        gemas.g.removeFromParent();
        H.c.mostra();
        q.veu(0, 0);
        q.ar(AR_AMANHECE);
      },
      quadro(q) {
        H.abre(q);
        for (let n = 0; n < 3; n++) vez(n, q.t >= PAREDES[n], () => q.som('parede', n + 1));
      },
      sai: () => void cx.camera.up.set(0, 1, 0),
    },
    {
      // 11. o lado de fora (EM BRUTO)
      nome: 'fora',
      dur: DUR.fora,
      palco: true,
      entra(q) {
        H.c.mostra();
        q.ar(AR_AMANHECE);
        q.som('fora');
      },
      quadro(q) {
        H.poe(99);
        H.vento(q.t + 70);
        H.noSitio(0, 0);
        H.c.cam(q, V(-1.5, 1.7, 1 + 0.4 * q.u), V(0.5, 2.6, 12), 60);
      },
    },
    {
      // 12. O ÚLTIMO PLANO (EM BRUTO): a folha e a chave na erva
      nome: 'folha',
      dur: DUR.folha,
      palco: true,
      entra(q) {
        H.c.mostra();
        q.ar(AR_AMANHECE);
        q.veu(0, 0);
      },
      quadro(q) {
        const t = q.t;
        H.poe(99);
        H.vento(t + 80);
        H.noSitio(ali.x, 0);
        const sobe = macio(limita((t - 7) / 3.4, 0, 1));
        H.c.cam(q, V(ali.x, ali.y + entre(0.95, 1.6, sobe), ali.z - 0.75), V(ali.x, ali.y, ali.z).lerp(V(ali.x - 1, 6, 40), sobe), entre(40, 46, sobe));
        q.veu(0xffffff, passa(t, DUR.folha - 1.4, DUR.folha - 0.2));
      },
    },
  ];
  yield planos;
  yield 2;
  const D = yield* fazCadernoCubo(palco);
  yield 4;
  // ── a mão dele e o dado das gemas ──
  usePalette(74);
  const mao = yield* fazMaoJogador();
  const gemas = fazDadoGemas();
  P.c.g.add(gemas.g); // (já aqui, para a placa o preparar antes de ele se ver)
  gemas.g.visible = false;
  yield;
  const A = fazArremesso(P, mao, gemas);
  A.esconde(false);
  // ── no ar: a parede, três salas, a do Juiz, e ela ──
  const lugares: (Lugar | undefined)[] = [];
  const N = fazNoAr(cx, palco, gemas, lugares);
  const noAr = (n: number, l: Lugar) => {
    const e = N.alumia(l);
    palco.acende([e], l.c.g);
    lugares[n] = l;
  };
  palco.acende(A.luzes, P.c.g);
  const larga = V();
  const gira = new THREE.Quaternion();
  noAr(0, {
    c: P.c,
    ar: AR.parede,
    de: V(-0.2, 1.7, 4.5),
    ate: V(0.35, 2.0, 3.7),
    olha: V(0.35, 1.45, 0),
    entra() {
      P.ela.group.visible = P.giz.visible = false;
      naCasa();
    },
  });
  const soltasJ = fazSoltas(J.c, V(0, 5, 7), V(0, 0, -1), { que: ['papel', 'giz'], n: 14, r0: 2.4, r1: 5, longe: [2, 9], semente: 5 });
  noAr(4, {
    c: J.c,
    ar: AR.juiz,
    de: V(0.3, 5.6, 9.5),
    ate: V(0, 6.2, 8),
    olha: V(0, 5.2, -10.5),
    luz: 7,
    entra() {
      J.conf.set(true, true);
      J.boato.set(true, true);
    },
    anda(q, s) {
      if (s > 0.25) (J.conf.set(false), J.boato.set(false));
      const k = 1 - macio(limita((s - 0.4) / 1.7, 0, 1));
      J.anda(q, { sopro: 0.3 * k, luz: 0.35 + 0.65 * k, ecos: k });
      soltasJ(s);
    },
  });
  noAr(5, {
    c: P.c,
    ar: { ...AR.parede, forca: 0.34 },
    // (ela fica ao lado do dado: a imagem roda à volta dele, e ela passa de um canto ao outro sem nunca lhe ficar por trás)
    de: V(-1.35, MURETA + 1.6, 3.3),
    ate: V(-1.12, MURETA + 1.75, 3.6),
    olha: V(-1.1, MURETA + 0.95, -0.3),
    olha2: V(-1.12, MURETA + 1.42, -0.3),
    fov: 58,
    perto: 1.35,
    luz: 3,
    entra() {
      P.ela.group.visible = P.giz.visible = true;
      naCasa();
      noMuro(P);
      P.ela.assenta?.();
    },
    anda(q, s) {
      // o corpo perde o peso: primeiro o pano, depois os pés; a mão abre-se, e o giz fica ali
      const leve = macio(limita((s - 0.5) / 2.6, 0, 1));
      const abre = passa(s, 1.0, 1.5);
      noMuro(P);
      P.ela.group.position.y += 0.62 * leve;
      P.ela.group.position.z -= 0.12 * leve;
      P.ela.group.rotation.z = 0.12 * leve;
      P.ela.pose(q, { lean: entre(0.62, 0.2, leve), headPitch: entre(0.5, -0.12, leve), ...NA_MURETA, rest: 1 - passa(s, 0.5, 1.1), hold: 1, holdAt: [-0.3, 1.04 + 0.1 * leve, 0.62], grip: 1 - abre, open: abre, maos: { D: comGiz(1 - abre) } });
      if (s < 1.1) {
        gizNaMao(P);
        larga.copy(P.giz.position);
        gira.copy(P.giz.quaternion);
      } else {
        const v = s - 1.1;
        P.giz.position.copy(larga).add(V(-0.11 * v, 0.1 * v, 0.1 * v));
        P.giz.quaternion.setFromAxisAngle(V(0.4, 0.2, 1).normalize(), 0.9 * v).multiply(gira);
      }
    },
  });
  yield 5;
  const S = [
    { n: 1, faz: buildRespiro4, de: V(0.6, 3.6, -2.4), ate: V(0.4, 4.2, -3.0), olha: V(2.6, 6.2, -7.6), forca: 1, que: ['papel', 'livro', 'papel'] as const },
    { n: 2, faz: buildC2BalancaGrande, de: V(0, 6, 0), ate: V(0, 6.6, -1), olha: V(0, 5.4, -8), forca: 1.1, que: ['peso', 'peso', 'papel'] as const },
    { n: 3, faz: buildC4OsQueFicaram, de: V(2.8, 7.4, -55), ate: V(2.4, 8, -53.6), olha: V(2.2, 5.6, -46), forca: 1.7, que: ['papel', 'livro'] as const },
  ];
  for (const s of S) {
    const { c, ar } = yield* salaNoAr(palco, s.faz, s.forca);
    const { de, ate, olha } = s;
    const eixo = olha.clone().sub(de).normalize();
    const soltas = fazSoltas(c, de, eixo, { que: [...s.que], n: 16, r0: 1.3, r1: 3.4, longe: [2.4, 8], semente: s.n * 11 });
    // (na cidade, os ecos também largam o chão)
    const ecos = s.n === 3 ? fazEcosSoltos(c, [[-1.0, 6.2, -49.8, 0.4], [5.4, 7.4, -49, -0.7], [3.6, 4.4, -48.4, 2.6], [0.2, 9.4, -47.6, 1.4]]) : null;
    noAr(s.n, { c, ar, de, ate, olha, anda: (q, t) => (soltas(t), ecos?.(q.t, t)) });
    yield;
  }
  if (import.meta.env.DEV) (window as unknown as { __ar?: unknown }).__ar = { lugares, THREE }; // (só na oficina: escolher de onde se vê cada sala)
  yield 6;
  const R = yield* fazRola(palco);
  yield 9;
  const H = yield* fazCasaAberta(cx, palco);
  yield 11;
  // ── a folha e a chave, na erva, ao pé da pedra do CINCO ──
  const ali = V(-1.2, 0, 13.2);
  ali.y = encosta(ali.x, ali.z) + 0.05;
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.4, 8, 6).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshLambertMaterial({ map: papelDela(), side: THREE.DoubleSide, color: 0xd8d0cc }));
  {
    const p = folha.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.012 + 0.02 * Math.pow(Math.abs(p.getX(i)) / 0.23, 3) + 0.012 * Math.pow(Math.max(0, p.getZ(i)) / 0.2, 2));
    folha.geometry.computeVertexNormals();
  }
  folha.position.copy(ali);
  folha.receiveShadow = true;
  const chave = fazChave(true);
  chave.scale.setScalar(0.62);
  chave.position.copy(ali).add(V(0.4, 0.05, 0));
  H.c.g.add(folha, chave);
};
export default final;

// a folha: papel novo, letra firme, nada desbotado. As palavras são C7_FOLHA
function papelDela() {
  const [W, H] = [124, 108];
  const k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const x = k.getContext('2d')!;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) (x.fillStyle = Math.min(i, W - 1 - i, j, H - 1 - j) < 1 ? '#d8b880' : acaso(i * 131 + j, 2) < 0.05 ? '#fbf6ea' : '#f4eee0'), x.fillRect(i, j, 1, 1);
  const linhas = tx(C7_FOLHA).split('\n').flatMap((l, i) => [...(i ? [''] : []), ...wrap(l, 18)]);
  const passo = Math.min(12, Math.floor((H - 16) / linhas.length));
  const y0 = Math.round((H - linhas.length * passo) / 2);
  linhas.forEach((l, i) => l && drawText(x, l, 9, y0 + i * passo, '#1c120c'));
  return pxTex(k, false);
}
