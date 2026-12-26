// O ARREMESSO (o final secreto, docs/cap7/secreto.md, plano 5): a mão dele entra por baixo, abre-se, o dado das gemas assenta nela, os dedos fecham, ele sente-lhe o peso, puxa atrás e lança.
// Tudo ao tamanho do dado que se dobrou (34 cm): a mão está a dois metros da câmera e tem cinco vezes o tamanho, que é a mesma imagem de uma mão a palmo e meio do rosto (a esse palmo, a pele
// cortava-se na lente e o contorno do jogo não separava um dedo do outro).
import * as THREE from 'three';
import type { Quadro } from '../engine/finais';
import { entre, limita, macio, passa, V } from './base';
import type { LugarParede } from './lugares';
import type { fazDadoGemas } from './cubo';
import { ABERTA, LARGA, type MaoJogador } from './maoJogador';
import { SOLTA } from './lancarTempos';

export const LADO_DADO = 0.34;
// o dado na mão: encostado ao calcanhar da palma e um pouco rodado nela, para as pontas dos dedos lhe passarem por cima da aresta da esquerda e o polegar ficar separado, à direita
const MEIA = 0.29; // (palmas) meia aresta: a mão mais pequena com que os dedos ainda dão a volta
const PALMA = LADO_DADO / (2 * MEIA); // (m) a largura da palma
const NA_MAO = V(-0.02, -0.25, 0.165 + MEIA); // o meio do dado, no espaço da mão
const RODADO = -12; // (graus) o dado na palma
const ABRE = [4, -4, -14, -30]; // o leque dos dedos que agarram
const DE_LADO = 28; // (graus) os dedos apontam para a frente e para a esquerda
const TOMBA = -16; // (graus) e a palma vira-se um pouco para a esquerda
export const NO_AR = V(0, 1.14, 2.62); // onde o cubo parou à frente dele
export const NO_AR_GIRO = { x: 0.14, y: -0.42 }; // e virado assim
const POUSA = 1.95;
const GRAU = Math.PI / 180;
const OLHO = V(0, 1.66, 4.66);

// a imagem com que o plano da mão começa, medida a partir do meio do dado: o cubo que se dobra (cubo.ts) acaba nela
export const NA_CHEGADA = { t: 4.4, giro: NO_AR_GIRO, olho: OLHO.clone().sub(NO_AR).add(V(0, -0.03, 0)), olha: V(0, -0.0335, 0), fov: 44 };

// por onde vai o dado enquanto está na mão: [segundo, x, y, z, a inclinação da mão (+ = a ponta dos dedos para cima)]; `lanca`: chega-se ali a ganhar velocidade
const VAI: [number, number, number, number, number, 'macio' | 'lanca'][] = [
  [POUSA, NO_AR.x, NO_AR.y, NO_AR.z, 20, 'macio'],
  [2.25, 0, NO_AR.y - 0.035, NO_AR.z + 0.01, 18, 'macio'],
  [2.7, 0, NO_AR.y, NO_AR.z, 21, 'macio'],
  [3.3, 0.03, NO_AR.y - 0.2, NO_AR.z + 0.06, 12, 'macio'],
  [3.85, 0, NO_AR.y + 0.1, NO_AR.z - 0.02, 27, 'macio'],
  [4.2, 0.02, NO_AR.y + 0.03, NO_AR.z, 21, 'macio'],
  [4.98, 0.32, NO_AR.y + 0.02, NO_AR.z + 0.5, -4, 'macio'],
  [SOLTA, 0.0, NO_AR.y + 0.52, NO_AR.z - 0.5, 34, 'lanca'],
];

export function fazArremesso(P: LugarParede, mao: MaoJogador, gemas: ReturnType<typeof fazDadoGemas>) {
  const g = new THREE.Group();
  P.c.g.add(g);
  g.add(mao.g);
  mao.g.scale.setScalar(PALMA);
  mao.malha.castShadow = false; // (a esta escala, a sombra dela na parede era a de um gigante)
  const pega = mao.pega(NA_MAO, MEIA, RODADO, ABRE);
  // a luz que sai pelos furos e bate na mão; e a que a recorta, da frente e de cima
  const furos = P.c.kit.light(0, 1.4, 2.6, 0xf4f0ea, 0);
  furos.range = 3;
  const borda = P.c.kit.light(-1.1, 2.5, 1.7, 0xe8ecf4, 0);
  borda.range = 4;
  const giro = new THREE.Quaternion();
  const inclina = new THREE.Quaternion();
  const jeito = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), DE_LADO * GRAU).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), TOMBA * GRAU));
  const naPalma = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), RODADO * GRAU);
  const noAr0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(NO_AR_GIRO.x, NO_AR_GIRO.y, 0));
  const base = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, -1), V(0, 1, 0))); // a palma para cima, os dedos para a frente
  const eixoX = V(1, 0, 0);
  const onde = V();
  const p = V();
  const segue = V();
  const noDado = (t: number) => {
    let i = 0;
    while (i < VAI.length - 2 && t > VAI[i + 1][0]) i++;
    const [a, b] = [VAI[i], VAI[i + 1]];
    const u = limita((t - a[0]) / (b[0] - a[0]), 0, 1);
    const k = b[5] === 'lanca' ? Math.pow(u, 2.1) : macio(u) * 0.55 + passa(u, 0, 1) * 0.45;
    return { p: onde.set(entre(a[1], b[1], k), entre(a[2], b[2], k), entre(a[3], b[3], k)), w: entre(a[4], b[4], k) };
  };
  return {
    luzes: [furos, borda],
    esconde(v: boolean) {
      g.visible = v;
      if (!v) furos.intensity = borda.intensity = 0;
    },
    // onde está o dado neste segundo (para o plano seguinte começar no mesmo sítio)
    // (`q.t` negativo: ainda no plano do cubo, o dado parado no ar à espera; `corta`: é aqui que se passa de um para o outro)
    anda(q: Quadro, corta = q.t === 0) {
      const t = q.t;
      g.visible = true;
      const D = gemas.g;
      const naMao = t >= POUSA && t < SOLTA;
      // ── a mão ──
      let w: number;
      if (t < POUSA) {
        const u = macio(limita((t - 0.35) / (POUSA - 0.35), 0, 1));
        p.copy(NO_AR).add(V(0.42 * (1 - u), -1.05 * (1 - u) - 0.05 * Math.sin(Math.PI * u), 0.55 * (1 - u)));
        w = entre(-10, VAI[0][4], u);
      } else if (t < SOLTA) {
        const n = noDado(t);
        p.copy(n.p);
        w = n.w;
      } else {
        // solta: segue o gesto, abre-se, e desce
        const s = t - SOLTA;
        const vai = 1 - Math.exp(-s * 6);
        const desce = passa(s, 0.35, 1.35);
        p.set(-0.05 * vai + 0.35 * desce, NO_AR.y + 0.52 + 0.24 * vai - 1.5 * desce, NO_AR.z - 0.5 - 0.2 * vai + 0.5 * desce);
        w = 34 + 16 * vai - 40 * desce;
      }
      inclina.setFromAxisAngle(eixoX, w * GRAU).multiply(jeito);
      mao.g.quaternion.copy(inclina).multiply(base);
      mao.g.position.copy(p).sub(V().copy(NA_MAO).multiplyScalar(PALMA).applyQuaternion(mao.g.quaternion));
      // um dedo depois do outro: primeiro o mínimo e o anelar, por fim o polegar
      const fecha = (i: number) => passa(t, POUSA + 0.02 + [0.2, 0.13, 0.06, 0][i], POUSA + 0.55 + [0.2, 0.13, 0.06, 0][i]);
      if (t < SOLTA - 0.07) mao.poe(mao.mistura(ABERTA, pega, [fecha(0), fecha(1), fecha(2), fecha(3), passa(t, POUSA + 0.3, POUSA + 0.85)]));
      else mao.poe(mao.mistura(pega, LARGA, passa(t, SOLTA - 0.07, SOLTA + 0.16)));
      // (o antebraço vem de baixo e da direita; quando puxa atrás, desce com o cotovelo)
      mao.braco(V(0.3, -0.52 - 0.2 * passa(t, 4.3, 5) + 0.1 * passa(t, 5.1, 5.6), 0.9));
      // ── o dado ──
      if (naMao) {
        D.position.copy(p);
        D.quaternion.copy(inclina).multiply(naPalma);
      } else if (t < POUSA) {
        const cai = passa(t, POUSA - 0.35, POUSA);
        D.position.copy(NO_AR);
        D.position.y += (0.03 + 0.02 * Math.sin(t * 1.7)) * (1 - cai);
        inclina.setFromAxisAngle(eixoX, VAI[0][4] * GRAU).multiply(jeito);
        D.quaternion.copy(noAr0).slerp(giro.copy(inclina).multiply(naPalma), passa(t, 0.3, POUSA));
      } else {
        const s = t - SOLTA;
        const e = 1 - Math.exp(-s * 1.5);
        D.position.set(0, NO_AR.y + 0.52 + 2.7 * e, NO_AR.z - 0.5 + 0.55 * e * e);
        // (sobe a virar o UM para nós: a face de baixo nunca se vê)
        giro.setFromAxisAngle(eixoX, VAI[VAI.length - 1][4] * GRAU).multiply(jeito).multiply(naPalma);
        D.quaternion.setFromEuler(new THREE.Euler(entre(0.59, 1.75, passa(s, 0, 0.9)), 0.9 * s, 0)).slerp(giro, 1 - passa(s, 0, 0.45));
      }
      D.scale.setScalar(LADO_DADO);
      mao.toca(t < SOLTA + 0.3 ? D : null);
      gemas.luz.value = 1;
      furos.pos.copy(D.position).add(V(0, 0.42, 0.25));
      furos.intensity = 0.6;
      borda.pos.set(p.x - 0.9, p.y + 1.0, p.z - 0.7);
      borda.intensity = 4;
      // ── os olhos dele: no dado; e quando ele sobe, vão atrás ──
      const s = Math.max(0, t - SOLTA);
      segue.set(0, NO_AR.y - 0.02, NO_AR.z).lerp(D.position, 0.3 + 0.7 * passa(s, 0, 0.5));
      if (t < SOLTA) segue.lerp(NO_AR, 0.35);
      P.c.cam(q, OLHO.clone().add(V(0, 0.02 * Math.sin(t * 1.1), -0.1 * passa(t, 0, 3))), segue, 44 + 6 * passa(t, 4.3, 5.7) - 11 * passa(t, 5.7, 7), corta, 0.5);
    },
  };
}
