// O QUARTO FINAL (docs/cap7/textos.md §5.4), plano a plano. Nenhum pensamento, nenhuma fala. A Casa responde com um movimento só: TUDO ROLA, E PÁRA.
import * as THREE from 'three';
import type { Final, Palco, Plano, Quadro } from '../engine/finais';
import { C7_FOLHA, C7_PAREDE } from '../../story/c7textos';
import { AUTOS_CAP5, AUTOS_CAP6, ROOM_AUTOS } from '../../story/autos';
import { drawText, wrap } from '../../book/font';
import { tx } from '../../i18n';
import { masonry, reliefMat, stoneBox } from '../arch';
import { pxTex, usePalette } from '../fundo';
import { smoothTexture } from '../rooms/cap7estilo';
import { makeContadorConta } from '../rooms/contador';
import { acaso, Cena, entre, fazChave, fazDado, fazGiz, limita, macio, passa, V } from './base';
import { BATE, fazCadernoCubo, fazRola } from './cubo';
import { fazQueda, tabuas } from './denovo';
import { AR, FRASE_Y, gizNaMao, LETRA, lugarJuiz, lugarParede, lugarPoco, MURETA, poeFrase } from './lugares';

const final: Final = function* (cx, palco) {
  const J = yield* palco.comum('juiz', () => lugarJuiz(palco));
  const P = yield* palco.comum('parede', () => lugarParede(palco));
  const frase = poeFrase(P, null);
  // ── a parede: a frase com a casa vazia; por baixo, as duas palavras dele ──
  const ordem = P.c.kit.inscribe({ words: C7_PAREDE.ordem, x: 0.1, y: FRASE_Y - 0.62, z: 0.006, nx: 0, nz: 1, size: LETRA, age: 0.05, seed: 4790, chalk: true });
  const vaga = frase.panels[frase.panels.length - 1].mesh.position.clone();
  const dado = fazDado();
  P.c.g.add(dado.g);
  // ── o giz que se parte ──
  const meios = [0.095, 0.075].map((l) => {
    const g = fazGiz(l);
    g.scale.setScalar(1.15);
    P.c.g.add(g);
    return g;
  });
  let falou = 0;
  const vez = (n: number, sim: boolean, f: () => void) => {
    if (falou === n && sim) (falou++, f());
  };
  const larga = V();

  const planos: Plano[] = [
    {
      // 1. a parede lê o que está embaixo. Um segundo de nada
      nome: 'le',
      dur: 4.4,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = dado.g.visible = false;
        meios.forEach((m) => (m.visible = false));
        q.ar(AR.parede);
        q.veu(0, 0);
        falou = 0;
      },
      quadro(q) {
        ordem.panels.forEach((p, i) => p.mat.emissive.setScalar(0.42 + 0.58 * passa(q.t, 0.7 + i * 0.9, 1.3 + i * 0.9)));
        vez(0, q.t > 0.7, () => q.som('le'));
        vez(1, q.t > 1.6, () => q.som('le', 1.1));
        P.c.cam(q, V(0.25 - 0.2 * q.u, 1.5, 2.75 - 0.2 * macio(q.u)), V(0.05, 1.32, 0), 48);
      },
    },
    {
      // 2. o dado mexe-se. Olha para ele uma vez. Salta da mão sozinho, e entra na casa vazia da frase de cima. Fecha os olhos. Sem marca nenhuma
      nome: 'salta',
      dur: 6,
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
        const tam = entre(0.22, 0.27, u) * (1 + (bate > 0 ? 0.12 * Math.exp(-bate * 9) * Math.cos(bate * 30) : 0));
        dado.g.scale.set(tam * (1 + 0.1 * agacha), tam * (1 - 0.16 * agacha), tam);
        // olha para a parede, volta-se para ele, e salta às arrecuas (o rosto sempre para nós)
        const vira = passa(t, 1.0, 1.5);
        dado.g.rotation.set(entre(0.55, 0.28, vira) * (1 - u) - 0.9 * Math.sin(Math.PI * u) * (1 - u), entre(0.62, 0.1, vira) * (1 - u), 0);
        const dorme = t > 4.4;
        dado.olha({
          ex: t < 1.0 ? -4 : 0,
          ey: t < 1.0 ? -1 : dorme ? 1 : 0,
          by: dorme ? 1 : t < 1.5 ? -1 : -2,
          expr: dorme ? 'sono' : t < 1.5 ? 'curioso' : 'alegria',
          closed: t > 4.75 || (t > 1.02 && t < 1.16) || (t > 4.36 && t < 4.5),
        });
        vez(0, t > 0.5, () => q.som('mexe'));
        vez(1, t > 2.5, () => q.som('salta'));
        vez(2, t > 3.45, () => q.som('encaixa'));
        const s = macio(limita((t - 2.4) / 2.6, 0, 1));
        P.c.cam(q, V(entre(-0.08, 0.72, s), entre(1.55, 1.62, s), entre(2.62, 2.1, s)), V(entre(-0.08, 0.55, s), entre(1.36, 1.55, s), entre(1.3, 0, s)), entre(44, 42, s));
      },
    },
    {
      // 3. lá em cima, a mão dela abre-se. O giz cai à nossa frente, bate no chão, e parte-se em dois. A mão não volta
      nome: 'giz',
      dur: 5,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = true;
        P.ela.group.position.set(0.15, MURETA - 0.8, -0.62);
        falou = 0;
        void q;
      },
      quadro(q) {
        const t = q.t;
        const abre = passa(t, 1.1, 1.5);
        P.ela.pose(q, { lean: 0.75, headPitch: 0.62, rest: 1, ledgeY: 0.8, press: 0.15, hold: 1, holdAt: [-0.28, 1.02 + 0.015 * Math.sin(t * 1.7), 0.98], grip: 1 - abre, open: abre });
        const T0 = 1.35;
        const T1 = T0 + 0.8;
        if (t < T0) {
          gizNaMao(P);
          P.giz.rotation.set(0.1, 0, 0.25);
          larga.copy(P.giz.position);
        }
        P.giz.visible = t < T1;
        if (t >= T0 && t < T1) {
          const s = (t - T0) / (T1 - T0);
          P.giz.position.set(larga.x, entre(larga.y, 0.05, s * s), larga.z + 0.25 * s);
          P.giz.rotation.set(0.1 + s * 5, 0, 0.25 + s * 2.2);
        }
        meios.forEach((m, i) => {
          m.visible = t >= T1;
          const s = Math.max(0, t - T1);
          const e = 1 - Math.exp(-s * 2.6);
          const l = i ? 1 : -1;
          const salto = s < 0.42 ? 0.16 * (i ? 0.8 : 1) * 4 * (s / 0.42) * (1 - s / 0.42) : s < 0.62 ? 0.03 * 4 * ((s - 0.42) / 0.2) * (1 - (s - 0.42) / 0.2) : 0;
          m.position.set(larga.x + l * (0.03 + (i ? 0.3 : 0.2) * e), 0.026 + salto, larga.z + 0.25 + (i ? 0.02 : 0.2) * e);
          m.rotation.set(0, l * (0.4 + 1.5 * e), Math.PI / 2 + l * 0.0);
        });
        vez(0, t >= T1, () => q.som('parte'));
        const s = macio(limita((t - T0 - 0.05) / 1.05, 0, 1));
        P.c.cam(q, V(-0.35 + 0.15 * s, entre(1.8, 1.05, s), entre(3.3, 2.55, s)), V(entre(-0.02, -0.12, s), entre(3.3, 0.06, s), entre(-0.2, 0.68, s)), entre(40, 36, s));
      },
    },
    {
      // 4a. as duas marcas apagam-se devagar, ao mesmo tempo. Os três, no banco deles, também
      nome: 'juiz',
      dur: 4.4,
      palco: true,
      entra(q) {
        J.c.mostra();
        J.conf.set(true, true);
        J.boato.set(true, true);
        q.ar(AR.juiz);
      },
      quadro(q) {
        if (q.t > 0.5) (J.conf.set(false), J.boato.set(false));
        const k = 1 - macio(limita((q.t - 1.0) / 2.8, 0, 1));
        J.anda(q, { sopro: 0.3 * k, luz: 0.25 + 0.75 * k, ecos: k });
        J.c.cam(q, V(-0.9, 2.0, 8.4 + 0.6 * q.u), V(-1.4, 4.6, -10.5), 60);
      },
    },
    { nome: 'conta', dur: 2.8, palco: true, entra: (q) => K.entraConta(q), quadro: (q) => K.andaConta(q) },
    // 5. três portas, uma a uma: o título a giz, por cima, desbota
    { nome: 'portas', dur: 6, palco: true, entra: (q) => (K.entra(q), q.som('portas')), quadro: (q) => K.anda(q, q.u, 1) },
    {
      // 6. o caderno abre-se sozinho, no fundo. Vinte e uma gemas acesas. A cruz sai da capa
      nome: 'caderno',
      dur: 5,
      palco: true,
      entra(q) {
        D.c.mostra();
        q.ar({ cor: 0x000000, perto: 3.4, longe: 7, luz: 0xb0a8c0, forca: 0.32, paleta: 0 });
        q.som('caderno');
      },
      quadro: (q) => D.abre(q),
    },
    {
      // 7. as faces dobram-se, juntam-se: um cubo. Racha. A luz sai pelos furos todos
      nome: 'cubo',
      dur: 8,
      palco: true,
      entra(q) {
        falou = 0;
        D.c.mostra();
        q.som('dobra');
      },
      quadro(q) {
        D.dobra(q);
        if (q.t >= 5.2) q.ar({ cor: 0x000000, perto: 3.4, longe: 7, luz: 0xa0a0ac, forca: 0.36, paleta: 64 }); // (a luz de dentro é branca, em cinzas)
        vez(0, q.t > 4.1, () => q.som('racha'));
        vez(1, q.t > 5.1, () => q.som('fundo')); // (o som de fundo da Casa muda de altura)
        q.veu(0xffffff, passa(q.t, 7.55, 8));
      },
    },
    {
      // 8. rola. Grande, lento; a cada batida, uma sala que treme. Mais devagar. Uma última aresta, a ver se cai. Pára, com o UM para cima
      nome: 'rola',
      dur: 12.6,
      palco: true,
      entra() {
        falou = 0;
        R.c.mostra();
      },
      quadro(q) {
        const t = q.t;
        q.veu(0xffffff, 1 - passa(t, 0, 0.35));
        for (let i = 0; i < 5; i++) vez(i, t >= BATE[i], () => q.som('batida', [1, 0.95, 0.9, 0.85, 1][i]));
        vez(5, t >= BATE[4] + 0.6, () => q.som('silencio'));
        // depois de cada uma das três primeiras: 0,62 s de uma sala, que treme com ela
        const onde = BATE.slice(0, 3).findIndex((b) => t >= b + 0.04 && t < b + 0.66);
        const c = [J.c, K.c, P.c][onde] ?? R.c;
        const troca = !c.g.visible;
        if (troca) (c.mostra(), palco.corta());
        const s = onde < 0 ? 0 : t - BATE[onde];
        const tr = 0.16 * Math.exp(-s * 4.5);
        const tx1 = tr * Math.sin(t * 83);
        const ty = tr * Math.sin(t * 97 + 1);
        if (onde === 0) {
          if (troca) q.ar(AR.juiz);
          J.anda(q, { sopro: 0, luz: 0.8, ecos: 0 });
          J.c.cam(q, V(-1.2 + tx1, 1.7 + ty, 8.6), V(-0.4 + tx1 * 2, 4.7 + ty * 3, -10.5), 62, troca, 0);
        } else if (onde === 1) {
          if (troca) K.poeAr(q);
          K.anda(q, 0.5, 0, troca, tx1, ty);
        } else if (onde === 2) {
          if (troca) (q.ar(AR.parede), (P.ela.group.visible = P.giz.visible = false), (dado.g.visible = true));
          P.c.cam(q, V(0.5 + tx1, 1.55 + ty, 3.3), V(0.1 + tx1 * 1.5, 1.55 + ty * 2, 0), 52, troca, 0);
        } else {
          if (troca || t < 0.02) q.ar({ cor: 0x020203, perto: 9, longe: 34, luz: 0x8a8a96, forca: 0.42, paleta: 64 });
          R.anda(q, t, troca || q.t === 0);
        }
      },
      sai: () => R.c.mostra(),
    },
    {
      // 9. a câmera desce para o ponto, e o ponto é um furo, e o furo é o Poço. Branco
      nome: 'ponto',
      dur: 5,
      palco: true,
      entra(q) {
        R.c.mostra();
        q.ar({ cor: 0x020203, perto: 9, longe: 34, luz: 0x8a8a96, forca: 0.42, paleta: 64 });
      },
      quadro(q) {
        const { alto, u } = R.desce(q);
        cx.camera.up.copy(alto);
        q.veu(0xffffff, passa(u, 0.72, 0.98));
      },
      sai: () => void cx.camera.up.set(0, 1, 0),
    },
    {
      // 10. a queda, de costas: a boca redonda, VAZIA
      nome: 'queda',
      dur: 6,
      palco: true,
      entra(q) {
        Q.c.mostra();
        q.ar({ ...AR.preto, perto: 4, longe: 60, forca: 0.12 });
        q.som('queda');
      },
      quadro(q) {
        Q.anda(q);
        if (q.t < 1.2) q.veu(0xffffff, 1 - passa(q.t, 0.1, 1.1));
        else q.veu(0, passa(q.t, 5.2, 5.9));
      },
    },
    {
      // 11. embaixo da luz. Os olhos abrem-se. Pó. Nem um som além da respiração dele
      nome: 'acorda',
      dur: 5.6,
      palco: true,
      entra(q) {
        O.c.mostra();
        folha.visible = chave.visible = true;
        q.ar(O.ar);
        q.veu(0, 1);
        q.som('respira');
      },
      quadro(q) {
        const t = q.t;
        const abre = 0.55 * passa(t, 0.9, 1.5) * (1 - passa(t, 1.7, 1.95)) + passa(t, 2.4, 3.6);
        q.veu(0, 1 - abre);
        O.c.cam(q, V(O.olhos.x, 0.34 + 0.012 * Math.sin(t * 1.5), O.olhos.z), V(O.W.x + 0.25, O.W.y, O.W.z - 0.4), 52, q.t === 0, 0.35);
      },
    },
    {
      // 12. O ÚLTIMO PLANO. Vira a cabeça: no chão, uma chave, e uma folha. O tempo de a ler duas vezes. Depois os olhos sobem, devagar, até a luz redonda. Não escurece: O BRANCO CRESCE
      nome: 'folha',
      dur: 16,
      palco: true,
      entra(q) {
        O.c.mostra();
        folha.visible = chave.visible = true;
        q.ar(O.ar);
        q.veu(0, 0);
      },
      quadro(q) {
        const t = q.t;
        const vira = macio(limita(t / 2.0, 0, 1));
        const sobe = macio(limita((t - 9.4) / 3.6, 0, 1));
        const olho = V(O.olhos.x, entre(entre(0.34, 0.64, vira), 0.5, sobe) + 0.01 * Math.sin(t * 1.4), O.olhos.z - 0.27 * vira * (1 - sobe));
        const luz = V(O.W.x, O.W.y, O.W.z);
        const daqui = V(O.W.x + 0.25, O.W.y, O.W.z - 0.4);
        const papel = V(ali.x - 0.04, 0, ali.z + 0.05);
        // (o olhar gira, em ângulo: do alto ao chão pela porta, e outra vez ao alto)
        const dir = (p: THREE.Vector3) => p.clone().sub(olho).normalize();
        const porta = V(olho.x - 0.1, 1.0, olho.z - 6);
        const a = vira < 0.5 ? dir(daqui).lerp(dir(porta), vira * 2) : dir(porta).lerp(dir(papel), vira * 2 - 1);
        const b = sobe < 0.5 ? a.lerp(dir(porta), sobe * 2) : dir(porta).lerp(dir(luz), sobe * 2 - 1);
        O.c.cam(q, olho, b.normalize().multiplyScalar(4).add(olho), entre(entre(52, 39, vira), 46, sobe), q.t === 0, 0.35);
        const cresce = limita((t - 12.6) / 3.1, 0, 1);
        branco.visible = cresce > 0;
        branco.position.copy(luz).sub(olho).normalize().add(olho);
        branco.lookAt(O.c.noMundo(olho));
        branco.scale.setScalar(entre(0.045, 1.35, Math.pow(cresce, 2.4)));
        q.veu(0xffffff, passa(t, 14.6, 15.8));
      },
    },
  ];
  yield planos;
  yield 4;
  const K = yield* fazPortas(palco);
  yield 6;
  const D = yield* fazCadernoCubo(palco);
  yield 8;
  const R = yield* fazRola(palco);
  yield 10;
  const Q = yield* fazQueda(palco);
  yield 11;
  const O = yield* lugarPoco(palco, { ela: false });
  O.sala.skip?.(); // (a porta do Poço está aberta, ao fundo)

  // ── a folha e a chave, no chão do Poço ──
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.4, 8, 6).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: papelDela(), side: THREE.DoubleSide, color: 0xb0a8b4, transparent: true })); // (desenhada depois da coluna de luz, que senão lhe lavava a letra)
  folha.renderOrder = 6;
  {
    const p = folha.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.012 + 0.02 * Math.pow(Math.abs(p.getX(i)) / 0.23, 3) + 0.012 * Math.pow(Math.max(0, p.getZ(i)) / 0.2, 2));
    folha.geometry.computeVertexNormals();
  }
  const ali = V(O.olhos.x - 0.02, 0, O.olhos.z - 0.62);
  folha.position.copy(ali).add(V(0.02, 0.004, 0));
  folha.rotation.y = 0.07;
  folha.receiveShadow = true;
  const chave = fazChave(true);
  chave.scale.setScalar(0.62);
  chave.position.copy(ali).add(V(-0.38, 0.02, 0.05));
  chave.rotation.y = 1.15;
  O.c.g.add(folha, chave);
  const luzFolha = O.c.kit.light(ali.x + 0.5, 1.9, ali.z + 0.9, 0xe6ecfa, 1.6);
  luzFolha.range = 4;
  palco.acende([luzFolha], O.c.g);

  // o branco que cresce: a luz redonda, a abrir-se até encher tudo
  const branco = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, depthFunc: THREE.AlwaysDepth }));
  branco.renderOrder = 999;
  branco.visible = false;
  O.c.g.add(branco);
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

// ══ TRÊS PORTAS E UM MURO ══ um corredor sem fim no escuro: por cima de cada porta, o nome dela a giz (os títulos dos autos, story/autos.ts). A pedra é a do capítulo de cada uma
function* fazPortas(palco: Palco) {
  usePalette(64);
  const c = new Cena(palco, palco.cenas);
  const g = c.g;
  const VAO = 6.4;
  yield;
  const tipos = [
    { m: reliefMat(masonry({ rows: [18, 26], blocks: [30, 54], seed: 3801, theme: 'ruin' })), w: ROOM_AUTOS['A Ponte de Madeira'] },
    { m: new THREE.MeshLambertMaterial({ map: smoothTexture(781, 120), color: 0x8a84a8 }), w: AUTOS_CAP5['Com Licença'] },
    { m: new THREE.MeshLambertMaterial({ map: smoothTexture(783, 165), color: 0xc8c8cc }), w: AUTOS_CAP6['Vinte Passos'] },
  ];
  yield;
  const pau = new THREE.MeshLambertMaterial({ map: tabuas() });
  pau.color.setRGB(1.0, 1.08, 1.3); // (em cinzas, como o resto: o lugar já não tem cor)
  const ferro = new THREE.MeshLambertMaterial({ color: 0x2c2a30 });
  const nomes = tipos.map(({ m, w }, i) => {
    const x = i * VAO;
    const b = (w0: number, h: number, d: number, dx: number, y: number, z: number, mat: THREE.Material = m) => {
      const me = stoneBox(w0, h, d, mat, x + dx, y, z);
      me.castShadow = me.receiveShadow = true;
      c.kit.add(me);
    };
    for (const s of [-1, 1]) b((VAO - 1.9) / 2, 5, 0.6, s * (0.95 + (VAO - 1.9) / 4), 2.5, -0.3);
    b(1.9, 5 - 2.75, 0.6, 0, 2.75 + (5 - 2.75) / 2, -0.3);
    b(VAO, 0.4, 5, 0, -0.2, 2.2);
    for (const s of [-1, 1]) b(0.22, 2.75, 0.14, s * 1.06, 1.375, 0.06); // (a moldura)
    b(2.5, 0.26, 0.2, 0, 2.88, 0.07);
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.75, 0.12), pau);
    f.position.set(x, 1.375, -0.28);
    f.receiveShadow = true;
    g.add(f);
    for (const y of [0.55, 1.4, 2.25]) {
      const fe = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.05), ferro);
      fe.position.set(x, y, -0.2);
      g.add(fe);
    }
    const arg = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 14), ferro);
    arg.position.set(x + 0.55, 1.1, -0.17);
    g.add(arg);
    return c.kit.inscribe({ words: [w], x, y: 3.5, z: 0.012, nx: 0, nz: 1, size: 0.62, age: 0.1, seed: 3810 + i, chalk: true, longe: 3 });
  });
  yield;
  // entre uma porta e outra, um contraforte (a emenda das três pedras); e o corredor segue para os dois lados
  for (let i = 0; i <= 3; i++) {
    const me = stoneBox(0.7, 5, 0.5, tipos[Math.min(2, i)].m, (i - 0.5) * VAO, 2.5, 0.1);
    me.castShadow = me.receiveShadow = true;
    c.kit.add(me);
  }
  for (const [x, m] of [[-5.2, tipos[0].m], [2.5 * VAO + 2, tipos[2].m]] as const) {
    c.kit.add(stoneBox(4, 5, 0.6, m, x, 2.5, -0.3));
    c.kit.add(stoneBox(4, 0.4, 5, m, x, -0.2, 2.2));
  }
  // o muro do alto, com o Contador: fica ao lado, no escuro
  const MX = -14;
  const muro = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 0.4).translate(MX, 3, -0.2), new THREE.MeshLambertMaterial({ map: smoothTexture(733, 165), color: 0x8a8a92 }));
  muro.receiveShadow = true;
  g.add(muro);
  yield;
  const conta = makeContadorConta({ origin: V(MX, 0.7, 0.01), u: V(1, 0, 0), n: V(0, 0, 1), esc: 1, tooth: (a, w) => acaso(Math.floor(a * 9), Math.floor(w * 9)) });
  g.add(conta.mesh);
  const luz = c.kit.light(0, 3.4, 2.6, 0xe6e6ea, 34);
  luz.range = 7.5;
  luz.shadow = true;
  c.pronta();
  const ar = { cor: 0x030304, perto: 6, longe: 18, luz: 0x9a9aa4, forca: 0.42, paleta: 64 };
  const giz = conta.mesh.material as THREE.MeshLambertMaterial;
  const cor0 = giz.color.clone();
  const em0 = giz.emissive.clone();
  let caiu = false;
  return {
    c,
    poeAr: (q: Quadro) => q.ar(ar),
    entra(q: Quadro) {
      c.mostra();
      q.ar(ar);
    },
    // anda ao longo das três; cada nome desbota quando a luz passa por ele
    anda(q: Quadro, u: number, giz2: number, corta = q.t === 0, tx1 = 0, ty = 0) {
      const p = entre(-0.35, 2.35, u);
      const x = p * VAO;
      luz.pos.set(x + 0.4, 3.3, 2.7);
      nomes.forEach((n, i) => n.setReveal(0, giz2 <= 0 ? 0 : 1 - passa(p - i, -0.12, 0.42)));
      c.cam(q, V(x + tx1, 1.75 + ty, 5.0), V(x + 0.5 + tx1, 2.3 + ty * 2, 0), 50, corta, 0.6);
    },
    // o Contador, no muro do alto: a cabeça cai, o giz perde a cor, e fica só pedra
    entraConta(q: Quadro) {
      c.mostra();
      q.ar(ar);
      caiu = false;
      conta.gesto('baixa', 0, 'ja');
      conta.numero([2], 0);
      giz.color.copy(cor0);
      giz.emissive.copy(em0);
    },
    andaConta(q: Quadro) {
      const t = q.t;
      luz.pos.set(MX + 0.8, 3.2, 2.8);
      if (!caiu && t > 0.5) (caiu = true), conta.desaba(t), q.som('po');
      const k = macio(limita((t - 0.8) / 1.5, 0, 1));
      giz.color.copy(cor0).lerp(pedraC, k);
      giz.emissive.copy(em0).multiplyScalar(1 - k);
      conta.paint(t);
      c.cam(q, V(MX + 0.5 - 0.3 * q.u, 1.5, 4.0 + 0.3 * q.u), V(MX + 0.05, 1.95, 0), 44);
    },
  };
}
const pedraC = new THREE.Color(0x55555c);
