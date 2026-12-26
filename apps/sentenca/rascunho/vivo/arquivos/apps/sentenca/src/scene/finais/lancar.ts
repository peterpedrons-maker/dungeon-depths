// O QUARTO FINAL, «LANÇAR CASA» (docs/cap7/secreto.md), plano a plano. Nenhum pensamento, nenhuma fala, nem do dado. Uma decisão dele, um salto, e o silêncio.
// Os tempos são os de lancarTempos.ts: a música e o som leem de lá.
import * as THREE from 'three';
import type { Final, Plano } from '../engine/finais';
import { C7_FOLHA, C7_PAREDE } from '../../story/c7textos';
import { configStore } from '../../story/config';
import { drawText, wrap } from '../../book/font';
import { tx } from '../../i18n';
import { paletaComDado, pxTex, usePalette } from '../fundo';
import { buildRespiro4 } from '../rooms/respiro4';
import { buildC2BalancaGrande } from '../rooms/c2balancagrande';
import { buildC4OsQueFicaram } from '../rooms/c4osqueficaram';
import { acaso, type Cena, entre, fazDado, limita, macio, passa, V } from './base';
import { fazCadernoCubo, fazDadoGemas, VESTE_MAO } from './cubo';
import { fazArremesso, NA_CHEGADA } from './arremesso';
import { fraco } from './recuo';
import { solta } from '../engine/preparo';
import { fazMaoJogador } from './maoJogador';
import { fazEcosSoltos, fazNoAr, fazSoltas, salaNoAr, type Lugar } from './noAr';
import { fazLaFora } from './amanhece';
import { AR_AMANHECE, fazCasaAberta } from './casaAberta';
import { ACESA, AR, comGiz, FRASE_Y, gizNaMao, lugarJuiz, lugarParede, MURETA, NA_MURETA, noMuro, poeFrase, poeOrdem } from './lugares';
import { fazQueda } from './queda';
import { BATIDAS, DUR, PAREDES, PAROU } from './lancarTempos';

const CHEGA = 4.4; // (s, no plano do cubo) o dado fechado está diante dele: a parede começa a sair do escuro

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
    P.c.g.add(dado.g);
    dado.g.visible = true;
    dado.g.position.set(vaga.x, vaga.y, 0.045);
    dado.g.rotation.set(0, 0, 0);
    dado.g.scale.setScalar(0.36);
    dado.olha({ ex: 0, ey: 1, by: 1, expr: 'sono', closed: true });
  };
  // diante dele: o dado das gemas no ar, e a mão que há de vir
  const NO_AR_DELE = { ...AR.parede, paleta: usePalette(74), contato: 0 };
  let chegou = false;
  const naParede = () => {
    P.c.mostra();
    P.ela.group.visible = P.giz.visible = false;
    naCasa();
    P.c.g.add(gemas.g);
    gemas.g.visible = true;
    gemas.tom(...VESTE_MAO);
    A.esconde(true);
  };
  const AR_QUEDA = { ...AR.parede, forca: 0.26, paleta: usePalette(76), contato: 0.6 };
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
        P.pe.visible = P.ela.group.visible = P.giz.visible = dado.g.visible = false;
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
      entra() {
        P.c.mostra();
        naCasa(); // (o preparo dos planos de lá de fora pode já o ter levado)
        dado.pedra(0);
        dado.brilho(1.5);
        falou = 0;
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
        gemas.g.visible = false;
        q.som('dobra');
        chegou = false;
      },
      quadro(q) {
        if (q.t < CHEGA) return D.dobra(q, NA_CHEGADA);
        // o dado já está diante dele, e a parede sai do escuro atrás: a mesma imagem com que o plano da mão começa
        const corta = !chegou;
        if (corta) {
          chegou = true;
          palco.corta();
          naParede();
        }
        const k = macio(limita((q.t - CHEGA) / (DUR.cubo - CHEGA - 0.05), 0, 1));
        q.ar({ ...NO_AR_DELE, perto: entre(2.35, NO_AR_DELE.perto, k * k), longe: entre(2.6, NO_AR_DELE.longe, k * k) });
        A.anda({ ...q, t: q.t - DUR.cubo }, corta);
      },
    },
    {
      // 5. A MÃO DELE
      nome: 'mao',
      dur: DUR.mao,
      palco: true,
      entra(q) {
        falou = 0;
        naParede();
        q.ar(NO_AR_DELE);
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
      entra: () => (A.esconde(false), mao.toca(null), (gemas.g.visible = true), N.entra()),
      quadro: (q) => N.anda(q),
      sai() {
        N.sai();
        gemas.g.removeFromParent();
        // as três salas já não voltam: a memória delas também não
        for (const c of salas.splice(0)) {
          lugares.forEach((l, n) => n && l?.c === c && (lugares[n] = undefined));
          palco.cenas.splice(palco.cenas.indexOf(c), 1);
          palco.tira(c.g);
          solta(c.g, cx.scene.children);
        }
      },
    },
    {
      // 7. bate, quica, fica em cima de uma aresta, e pára com o UM para cima
      nome: 'cai',
      dur: DUR.cai,
      palco: true,
      entra(q) {
        falou = 0;
        naCasa();
        A.esconde(false);
        Q.entra();
        q.veu(0, 0);
        q.ar(AR_QUEDA);
      },
      quadro(q) {
        Q.cai(q);
        // (as pancadas, com o giz a partir-se na primeira; e o silêncio)
        BATIDAS.forEach((b, i) => vez(i, q.t >= b, () => (q.som('cai', i + 1), i || q.som('parte'))));
        vez(BATIDAS.length, q.t >= PAROU, () => q.som('para'));
      },
      sai: () => Q.some(),
    },
    {
      // 8. nada se mexe
      nome: 'cala',
      dur: DUR.cala,
      palco: true,
      entra(q) {
        naCasa();
        A.esconde(false);
        Q.entra();
        q.ar(AR_QUEDA);
      },
      quadro: (q) => Q.cala(q),
      sai: () => Q.some(),
    },
    {
      // 9. a mesma trinca, no dado e na parede; o companheiro cai inteiro; e o dado das gemas parte-se
      nome: 'trinca',
      dur: DUR.trinca,
      palco: true,
      entra(q) {
        falou = 0;
        naCasa();
        A.esconde(false);
        Q.entra();
        q.ar(AR_QUEDA);
      },
      quadro(q) {
        Q.trinca(q);
        const { t1, parede1, t2, t4, chao, parte } = Q.H;
        [t1, parede1, t2, t4].forEach((h, i) => vez(i, q.t >= h, () => q.som('trinca', i + 1)));
        vez(4, q.t >= chao, () => q.som('cairdado'));
        vez(5, q.t >= parte, () => q.som('racha'));
      },
      sai: () => Q.some(),
    },
    {
      // 10. A CASA ABRE-SE
      nome: 'abre',
      dur: DUR.abre,
      palco: true,
      entra(q) {
        falou = 0;
        gemas.g.removeFromParent();
        H.c.mostra();
        q.ar(AR_AMANHECE);
      },
      quadro(q) {
        H.abre(q);
        q.veu(0xfff4dc, (configStore.get().reduceFlash ? 0.35 : 1) * (1 - passa(q.t, 0, 0.55))); // (o clarão do dado que se partiu)
        for (let n = 0; n < 3; n++) vez(n, q.t >= PAREDES[n], () => q.som('parede', n + 1));
      },
      sai: () => void cx.camera.up.set(0, 1, 0),
    },
    {
      // 11. o lado de fora
      nome: 'fora',
      dur: DUR.fora,
      palco: true,
      entra(q) {
        H.c.mostra();
        q.veu(0, 0);
        q.ar(AR_AMANHECE);
        q.som('fora');
      },
      quadro: (q) => F.fora(q),
      sai: () => F.esconde(),
    },
    {
      // 12. O ÚLTIMO PLANO: o manto dobrado, a chave, a folha; as pegadas; e alguém
      nome: 'folha',
      dur: DUR.folha,
      palco: true,
      entra(q) {
        H.c.mostra();
        q.veu(0, 0);
        q.ar({ ...AR_AMANHECE, forca: 1.15, traco: 0.2, contato: 0.35, vaza: 0.3 }); // (quem está contra o sol lê-se escuro)
      },
      quadro: (q) => F.folha(q),
    },
  ];
  yield planos;
  yield 2;
  const D = yield* fazCadernoCubo(palco);
  yield 3;
  // ── a mão dele e o dado das gemas ──
  usePalette(74);
  const mao = yield* fazMaoJogador();
  const gemas = fazDadoGemas();
  P.c.g.add(gemas.g); // (já aqui, para a placa o preparar antes de ele se ver)
  gemas.g.visible = false;
  yield;
  const A = fazArremesso(P, mao, gemas);
  A.esconde(false);
  palco.acende(A.luzes, P.c.g);
  yield 5;
  // ── no ar: a parede, três salas, a do Juiz, e ela ──
  const lugares: (Lugar | undefined)[] = [];
  const salas: Cena[] = [];
  const N = fazNoAr(cx, palco, gemas, lugares);
  const noAr = (n: number, l: Lugar) => {
    palco.acende([N.alumia(l)], l.c.g);
    lugares[n] = l;
  };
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
    // (a sombra dele na parede: também já não toca no chão)
    anda(q, s) {
      P.pe.visible = true;
      P.pe.position.set(entre(-1.9, -0.2, s / 2.6), 0.25 + 0.42 * s, 2.5);
      P.pe.rotation.set(0.15 * s, 0.4, 0.2 - 0.32 * s);
      P.corpo.update(Math.max(1e-3, q.dt), { yaw: 0, pitch: 0.2, bob: 0.9 + 1.4 * s, amp: 0.8, dado: false });
    },
  });
  P.pe.visible = false;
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
    perto: 1.95,
    luz: 3,
    entra() {
      P.pe.visible = false;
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
        P.giz.position.copy(larga).add(V(-0.5 * v, 0.17 * v, 0.2 * v)); // (fica para trás, sozinho contra o escuro)
        P.giz.quaternion.setFromAxisAngle(V(0.4, 0.2, 1).normalize(), 0.9 * v).multiply(gira);
      }
    },
  });
  // (cada lugar desenha-se uma vez às escondidas, para o corte para ele não custar nada)
  const ensaia = (n: number) => {
    const l = lugares[n]!;
    palco.paleta(paletaComDado(l.ar.paleta));
    const era = { pai: gemas.g.parent, v: gemas.g.visible };
    l.c.g.add(gemas.g); // (com o dado: em cada lugar a luz é outra, e o programa dele também)
    gemas.g.visible = true;
    palco.ensaia(l.c, l.de, l.olha);
    gemas.g.visible = era.v;
    era.pai?.add(gemas.g);
  };
  yield 5;
  for (const n of [74, 75, 76]) (palco.paleta(usePalette(n)), yield);
  ensaia(0);
  yield;
  {
    // (com ela à vista; o plano que está a correr não dá por isso)
    const era = [P.ela.group.visible, P.giz.visible];
    P.ela.group.visible = P.giz.visible = true;
    ensaia(5);
    [P.ela.group.visible, P.giz.visible] = era;
  }
  J.conf.set(true, true);
  J.boato.set(true, true);
  ensaia(4);
  yield;
  // no aparelho fraco são duas salas: a primeira vê-se de dois sítios, e a cena dura o mesmo
  const S = [
    { n: 1, faz: buildRespiro4, de: V(0.6, 3.6, -2.4), ate: V(0.4, 4.2, -3.0), olha: V(2.6, 6.2, -7.6), forca: 1, que: ['papel', 'livro', 'papel'] as const },
    { n: 2, faz: buildC2BalancaGrande, de: V(0, 6, 0), ate: V(0, 6.6, -1), olha: V(0, 5.4, -8), forca: 1.1, que: ['peso', 'peso', 'papel'] as const },
    { n: 3, faz: buildC4OsQueFicaram, de: V(2.8, 7.4, -55), ate: V(2.4, 8, -53.6), olha: V(2.2, 5.6, -46), forca: 1.7, que: ['papel', 'livro'] as const },
  ];
  const duas = fraco();
  for (const s of S) {
    if (duas && s.n === 2) continue;
    const { c, ar } = yield* salaNoAr(palco, s.faz, s.forca);
    salas.push(c);
    const { de, ate, olha } = s;
    const eixo = olha.clone().sub(de).normalize();
    const soltas = fazSoltas(c, de, eixo, { que: [...s.que], n: duas ? 9 : 16, r0: 1.3, r1: 3.4, longe: [2.4, 8], semente: s.n * 11 });
    // (na cidade, os ecos também largam o chão)
    const ecos = s.n === 3 ? fazEcosSoltos(c, [[-1.0, 6.2, -49.8, 0.4], [5.4, 7.4, -49, -0.7], [3.6, 4.4, -48.4, 2.6], [0.2, 9.4, -47.6, 1.4]]) : null;
    noAr(s.n, { c, ar, de, ate, olha, veste: s.n === 3 ? [1.35, 0.72, 0.62] : undefined, anda: (q, t) => (soltas(t), ecos?.(q.t, t)) });
    if (duas && s.n === 1) noAr(2, { c, ar, de: V(-0.6, 4.6, -4.4), ate: V(-0.2, 4.4, -3.6), olha: V(-3.4, 3.0, 0.6), anda: (_q, t) => soltas(t + 3) });
    yield 5;
    ensaia(s.n);
    yield;
  }
  yield 6;
  const Q = fazQueda(palco, P, gemas, dado, vaga);
  Q.some();
  yield 9;
  const H = yield* fazCasaAberta(cx, palco);
  yield 10;
  const F = yield* fazLaFora(H, dado, papelDela(), () => cx.rt.height < 230);
  palco.acende([F.lume], H.c.g);
  yield 12;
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
