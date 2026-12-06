// CAPÍTULO 2 · SALA 16 · O FIO PESADO (docs/cap2/puzzles.md, ficha s16, 2ª rodada; nível 9; `tools/verify_c2_fio_pesado.mjs`; DESIGN.md §143).
// Fogo + Peso + giz: escrever ESCREVER (os pontos 2, 3 e 6 e uma linha só, 2-6, por cima do braseiro do meio, que fica apagado) no chão do Fio de
// Fogo, com as gangorras da s6 (`pesoGangorra.ts`) e dois braseiros de PAREDE fora da grade, em prateleiras de pedra: F (à esquerda) e G (à
// direita), cada um com duas canaletas LONGAS que descem a parede em zigue-zague e atravessam o chão até uma casa (F: o 3 e o 6; G: o 2 e o 5).
// O fogo desce a parede devagar (6,5 s até o 3), aceso o tempo todo: é o RELÓGIO que se vê. As da grade levam 0,8 s.
// A porta: «ACENDER DOIS» (duas ignições; os soquetes contam e o que falta pisca quando o fogo para com uma só) e ESCREVER grande sobre o arco,
// com a CÓPIA ao lado. A Casa lê 2 s depois de o fogo parar, com as duas ignições feitas: pontos = braseiros acesos DA GRADE; linhas = canaletas e
// calhas da grade por onde o fogo correu + riscos de giz no chão de um braseiro a outro (a regra da Lousa de Giz, s13). F, G e as canaletas de
// parede ficam fora da grade: a Casa não os lê.
// Certo: a cópia fica de ouro, ESCREVER e «ACENDER DOIS» acendem e a porta abre. Errado: a cópia pisca o que foi escrito e vem o escuro (§49); no
// escuro a Casa repõe tudo (os braseiros apagam, as calhas voltam com óleo novo, o dado volta à mão). O giz é do jogador: fica.
// Solução (o verificador prova que é a única): riscar 2-6 com o giz (por cima do 4); virar a 2-1 (o dado na ponta do 2) e a 6-7 (na ponta do 6),
// recolhendo cada vez; a 2-5 fica; acender o 2; acender F; e, enquanto o fogo de F desce a parede, pôr o dado de Peso na ponta do 3 da 3-4 (a que
// PENDE, com a pedra no 4): o 3 acende e não vaza. A lição da s6 do avesso: lá não dava tempo de segurar a que pende depois de acender; aqui dá.
// (A ARTE é do cenógrafo: aqui é o funcional legível, nos materiais do capítulo, sobre o desenho da s6.)
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { floorPlane, ST, stoneBox } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, crackTexture, perMeter, pesoMats, seep, stoneBeam, tideLine, wetPatch, type PesoMats } from '../peso';
import { ceilSoot } from './c2gangorras';
import { makeBrazier, type Brazier } from '../brazier';
import { burntTexture, edgeKey, FireGrid, glyphPattern, grooveTexture, makeFloorChannel, makeLivePanel, type GridEdge, type GridEdgeVis } from '../firegrid';
import { makeGangorra, type Gangorra } from '../pesoGangorra';
import { C8_GAPS, unitGaps } from '../c8';
import { shotGate, stairs, stairsX } from './shell';
import { traces } from './dress';
import { PLANTA_ON, planDoors } from '../plan';
import { CAL_COLOR } from '../cal';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';

// ── A SALA (tools/verify_c2_fio_pesado.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// casas 0..8 linha a linha; a linha 0 é a do FUNDO (a da porta), a coluna 0 a da esquerda de quem olha para lá. `baixa` = a ponta que começa
// baixa (o fogo desce PARA ela); na que pende, a da pedra. `parede` = os braseiros de parede (n = o nó deles na rede; `lado` -1 esquerda, +1
// direita; `y` = o alto da prateleira; `prat` = a prateleira: fundo e largura) e as canaletas deles (`t` = os segundos do fogo; `pts` = o caminho,
// da prateleira, pela parede, até a borda do braseiro). Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z).
// prettier-ignore
const SALA = {"sala":{"X":5.5,"Z1":2,"Z0":-18,"TETO":4.4,"RV":4.5},"passo":2.8,"zc":-10,"alvo":"escrever","n":2,"corre":0.8,"vira":0.5,"oleo":0.9,"fixas":[[1,0],[1,4],[0,3],[4,7],[7,8],[4,8],[5,8]],"gang":[{"e":[2,1],"t":"IGUAL","baixa":1},{"e":[2,5],"t":"IGUAL","baixa":2},{"e":[6,7],"t":"IGUAL","baixa":7},{"e":[3,4],"t":"PENDE","baixa":4}],"calha":{"folga":0.62,"largura":0.46,"eixo":0.34,"ponta":0.12,"morto":0.25},"parede":[{"id":"F","n":9,"lado":-1,"z":-7.6,"y":1.0,"prat":{"d":0.9,"w":1.3},"canais":[{"para":3,"t":6.5,"pts":[[-5.42,0.97,-8.25],[-5.42,0.5,-12.5],[-5.42,0.06,-10.0],[-3.35,0.01,-10.0]]},{"para":6,"t":4.0,"pts":[[-5.42,0.97,-6.95],[-5.42,0.5,-5.0],[-5.42,0.06,-6.6],[-3.37,0.01,-7.05]]}]},{"id":"G","n":10,"lado":1,"z":-11.4,"y":1.0,"prat":{"d":0.9,"w":1.3},"canais":[{"para":2,"t":6.5,"pts":[[5.42,0.97,-12.05],[5.42,0.5,-14.6],[5.42,0.06,-12.8],[3.35,0.01,-12.8]]},{"para":5,"t":6.5,"pts":[[5.42,0.97,-10.75],[5.42,0.5,-8.2],[5.42,0.06,-10.0],[3.35,0.01,-10.0]]}]}],"mirante":{"x":2.2,"z0":-4.6,"z1":-2.6,"y":1.2,"escada":2.4,"lado":2.0,"parapeito":0.8},"porta":{"modelo":[0,3.35,0.95],"copia":[-2.3,3.35,0.8],"frase":[-2.6,2.3,0.3],"soquetes":[[-1.7,2.3],[-1.3,2.3]]},"giz":{"meia":0.6,"lat":0.28,"orto":[0.2,0.35,0.5,0.65,0.8],"diag":[0.15,0.3,0.7,0.85]},"tempo":{"leitura":2.0,"erro":2.6,"escuro":2.5},"arco":{"v":8.5,"g":16},"solucao":{"baixa":[2,2,6,3],"fogo":[2,9]}}; // fim da SALA
const RV = 4.5; // (a arte) o teto que se vê; o dado bate em SALA.sala.TETO
const UPV = new THREE.Vector3(0, 1, 0);
const placedBox = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
};
const GRIP = 1.2; // m/s: abaixo disto, o dado em cima de uma calha para (a pedra áspera; ver `clampDie`, a regra da s6)

// ── O SEGREDO DA FOLHA p26 (docs/cap2/puzzles.md §3.5; narrador, 05/12) ─────────────────────────────────────────────────────────────────────
// Perto da entrada, no canto da vela dela e dos riscos de contagem na parede esquerda (o `traces` de «quem passou»), onde o cenógrafo deixou o
// chão livre (DESIGN.md §143.7). Uma LAJE QUE PARECE CHÃO (o mesmo desenho do piso, com uma junta fina) é uma placa; só no ESCURO de um erro
// a CAL a contorna (a regra d'O Escuro e do MENOS do Fogo que Corre, cap. 1: errar de propósito é a ferramenta). O dado de Peso nela: ela afunda,
// e o nicho FECHADO da parede ao lado (à vista o tempo todo, como o da p21) abre. Gente não afunda placa (puzzles.md 1.4). Fica fora do puzzle:
// a 4 m da grade, sem frase, sem fogo; a Casa não a lê. Aberto, fica aberto; com a folha no caderno, começa aberto. Longe da borda do Escrivão
// (que é da s15): a folha de força 1 não fica junto dele (puzzles.md 3.7; HISTORIA.md E3).
// `x`, `z` = o meio da laje; `half` = meia largura; `junta` = a fresta em volta; `desce` = quanto afunda; o nicho na parede esquerda (x = -X), em
// `nz`, com o peitoril a `ny`, a boca `nw` × `nh` e `nd` de fundo; `espera` = segundos afundada até o nicho abrir.
const P26 = { x: -4.3, z: -0.3, half: 0.42, junta: 0.015, desce: 0.06, nz: -0.3, ny: 1.05, nw: 0.46, nh: 0.4, nd: 0.3, espera: 0.5 };
// a cal do contorno: um traço de mão, falhado e torto, em volta da laje (a cor e o brilho vêm do material, CAL_COLOR, como a cal escrita)
let calRingT: THREE.CanvasTexture | null = null;
function calRingTexture() {
  if (calRingT) return calRingT;
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const g = c.getContext('2d')!;
  let s = 2611;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#ffffff';
  for (let side = 0; side < 4; side++)
    for (let t = 3; t < 45; t++) {
      if (r() < 0.07) continue; // (a cal falha)
      const w = Math.round(Math.sin(t * 0.37 + side * 1.9) * 0.9 + (r() - 0.5) * 0.6);
      const [x, y] = side === 0 ? [t, 4 + w] : side === 1 ? [43 + w, t] : side === 2 ? [t, 43 + w] : [4 + w, t];
      g.fillRect(x, y, 2, 2);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  calRingT = t;
  return t;
}

// ── A ARTE (cenógrafo, DESIGN.md §143.7): a casa do óleo ──────────────────────────────────────────────────────────────────────────────────
// A sala onde a Casa escrevia com fogo no chão do Fio, e o óleo dos braseiros de parede descia por canaletas talhadas num cordão de pedra
// lavrada encostado na parede. O fogo correu ali muitas vezes: a parede em cima das canaletas e das cestas está preta de fuligem, e SECA (a linha
// da umidade do capítulo some onde o fogo passa). O que todas as canaletas de parede dividem vai junto (um desenho por material): os sulcos, a
// fuligem e o cordão de pedra (no lote da sala).
interface WallArt {
  grooves: THREE.BufferGeometry[]; // os sulcos com chevrons (o mesmo desenho de antes, agora numa malha só)
  soot: THREE.BufferGeometry[]; // a fuligem em faixa por cima de cada trecho de parede
  B: Batch;
  M: PesoMats;
}
// um sulco com chevrons de `a` a `b`, comprimento `L`, largura `W`, virado para `n` (o chevron aponta de a para b, o sentido do óleo; a textura
// repete a cada 32 cm como antes)
function grooveGeo(a: THREE.Vector3, d: THREE.Vector3, n: THREE.Vector3, L: number, W: number, lift = 0.006) {
  const y = new THREE.Vector3().crossVectors(n, d).normalize();
  const n2 = new THREE.Vector3().crossVectors(d, y).normalize();
  const g = new THREE.PlaneGeometry(L, W).translate(L / 2, 0, 0);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * (L / 0.32));
  g.applyMatrix4(new THREE.Matrix4().makeBasis(d, y, n2).setPosition(a.clone().addScaledVector(n2, lift)));
  return g;
}
// a FULIGEM EM FAIXA (a fumaça do óleo que queimou sobe e enegrece a parede em cima da canaleta): escura embaixo, rala e recortada em cima,
// pontilhada; repete na horizontal a cada 1,6 m (nada esticado)
let sootBandT: THREE.CanvasTexture | null = null;
function sootBandTexture() {
  if (sootBandT) return sootBandT;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 32;
  const g = c.getContext('2d')!;
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let s = 977;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let x = 0; x < 64; x++) {
    const u = (x / 64) * Math.PI * 2;
    const top = 17 + 6 * Math.sin(u * 2 + 0.7) + 3 * Math.sin(u * 5 + 2.1) + 1.5 * Math.sin(u * 9 + 4.4); // (a franja: lambidas da fumaça)
    for (let yy = 0; yy < 32; yy++) {
      const h = 31 - yy; // (0 embaixo)
      if (h > top) continue;
      const k = Math.pow(1 - h / top, 1.25) * (0.88 + r() * 0.24);
      if ((BY[(yy & 3) * 4 + (x & 3)] + 0.5) / 16 >= k) continue;
      g.fillStyle = k > 0.62 ? 'rgba(6,4,5,0.88)' : 'rgba(12,9,10,0.62)';
      g.fillRect(x, yy, 1, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  sootBandT = t;
  return t;
}
// o ÓLEO que escorreu da cesta pela frente da prateleira: fios escuros que descem da capa e afinam, com um ponto de brilho frio (o óleo na
// parede é preto-castanho; nada de laranja, que é brasa)
let oilDripT: THREE.CanvasTexture | null = null;
function oilDripTexture() {
  if (oilDripT) return oilDripT;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d')!;
  let s = 4519;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const [x0, w0, len] of [[5, 3, 30], [12, 2, 18], [19, 3, 26], [26, 2, 12]] as const) {
    let x = x0;
    for (let y = 0; y < len; y++) {
      if (r() < 0.12) x += r() < 0.5 ? -1 : 1;
      const w = Math.max(1, Math.round(w0 * (1 - (y / len) * 0.7)));
      g.fillStyle = y < 3 ? '#0a0706' : '#130d0a';
      g.fillRect(x, y, w, 1);
      if (y > 2 && y % 7 === 3) {
        g.fillStyle = '#4a545c';
        g.fillRect(x, y, 1, 1);
      }
    }
    g.fillStyle = '#0a0706';
    g.fillRect(x, len - 1, w0, 2); // (a gota na ponta)
  }
  g.fillStyle = '#0a0706';
  g.fillRect(0, 0, 32, 2); // (a borda da capa, onde transbordou)
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  oilDripT = t;
  return t;
}

// UMA CANALETA DE PAREDE: o sulco (com os chevrons para onde o óleo desce) em cada trecho do caminho, na parede (de frente para a sala) ou no
// chão (para cima); a queima corre pelo caminho inteiro na velocidade da canaleta, com a frente de fogo e a luz andando (é o relógio).
// (a arte) Na parede, o sulco corre num CORDÃO de pedra lavrada que sai 8 cm da parede (antes o sulco boiava 8 cm na frente dela), com a capa em
// cima do primeiro trecho e o peitoril embaixo do último (nenhuma borda passa na frente de outro sulco: no «<» os dois trechos correm juntos);
// em cima de cada trecho, a fuligem; no pé da parede, a bica de pedra onde o sulco desce ao chão. A frente de fogo leva um brilho no ar.
function wallChannel(kit: Kit, art: WallArt, pts: number[][], lado: number, X: number): GridEdgeVis {
  const P = pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const segL = P.slice(1).map((q, i) => q.distanceTo(P[i]));
  const total = segL.reduce((a, b) => a + b, 0);
  const onWall = (a: THREE.Vector3, b: THREE.Vector3) => Math.abs(a.x) > X - 0.2 && Math.abs(b.x) > X - 0.2;
  const burns: THREE.Mesh[] = [];
  const bms: THREE.MeshBasicMaterial[] = [];
  const W = 0.22;
  const nWall = P.slice(1).filter((q, i) => onWall(P[i], q)).length;
  const UP = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i];
    const b = P[i + 1];
    const d = b.clone().sub(a).normalize();
    const wall = onWall(a, b);
    const n = wall ? new THREE.Vector3(-lado, 0, 0) : new THREE.Vector3(0, 1, 0);
    const y = new THREE.Vector3().crossVectors(n, d).normalize();
    const n2 = new THREE.Vector3().crossVectors(d, y).normalize();
    const basis = new THREE.Matrix4().makeBasis(d, y, n2);
    const L = segL[i] + (i + 2 < P.length ? W / 2 : 0); // (a emenda: cada trecho passa um pouco do canto)
    art.grooves.push(grooveGeo(a, d, n, L, W)); // (um sulco rente à pedra: a malha de todos fica fora da colisão)
    const g = { quaternion: new THREE.Quaternion().setFromRotationMatrix(basis) };
    if (wall) {
      // o cordão: a pedra entre a parede (8 cm atrás do sulco) e o sulco, 6 cm mais larga de cada lado; entra 2 cm na parede
      const cord = stoneBox(L + 0.24, W + 0.12, 0.1, art.M.dressed, L / 2, 0, -0.054);
      cord.geometry.translate(L / 2, 0, -0.054);
      cord.position.copy(a);
      cord.quaternion.copy(g.quaternion);
      art.B.add(cord);
      // a capa do primeiro trecho (em cima) e o peitoril do último (embaixo): uma borda que sai 3 cm na frente do sulco
      const lip = (side: number) => {
        const m = stoneBox(L + 0.12, 0.06, 0.04, art.M.dressed, L / 2, side * (W / 2 + 0.06), 0.012);
        m.geometry.translate(L / 2, side * (W / 2 + 0.06), 0.012);
        m.position.copy(a);
        m.quaternion.copy(g.quaternion);
        art.B.add(m);
      };
      const upSide = y.dot(UP) > 0 ? 1 : -1; // (o lado de y que fica em cima)
      if (i === 0) lip(upSide);
      if (i === nWall - 1) lip(-upSide);
      // a fuligem em cima do trecho, na face da parede (o cordão a tapa embaixo)
      const up = UP.clone().addScaledVector(d, -d.dot(UP)).normalize();
      const fx = lado * (X - 0.012);
      const o0 = W / 2 + 0.02;
      const h = 0.78;
      const q = [a.clone().addScaledVector(up, o0), b.clone().addScaledVector(up, o0), b.clone().addScaledVector(up, o0 + h), a.clone().addScaledVector(up, o0 + h)];
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap((v) => [fx, v.y, v.z]), 3));
      sg.setAttribute('normal', new THREE.Float32BufferAttribute(q.flatMap(() => [-lado, 0, 0]), 3));
      sg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, segL[i] / 1.6, 0, segL[i] / 1.6, 1, 0, 1], 2));
      sg.setIndex([0, 1, 2, 0, 2, 3]);
      art.soot.push(sg.toNonIndexed());
    } else if (i > 0) {
      // a bica: o sulco desce da parede ao chão por uma laje de pedra lavrada rente ao pé da parede (5 cm: o pé passa por cima; o dado também)
      const bica = stoneBox(0.4, 0.05, W + 0.14, art.M.dressed, lado * (X - 0.2), 0.025, a.z);
      bica.userData.noCollide = true; // (5 cm de altura, rente à parede: não segura nem o pé nem o dado; as quatro juntam-se no `kit.bake`)
      bica.userData.merge = true;
      kit.group.add(bica);
    }
    const bt = burntTexture().clone();
    bt.needsUpdate = true;
    bt.repeat.set(L / 0.32, 1);
    const bm = new THREE.MeshBasicMaterial({ map: bt, fog: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -5 });
    const burn = new THREE.Mesh(new THREE.PlaneGeometry(1, W * 0.62).translate(0.5, 0, 0), bm);
    burn.quaternion.copy(g.quaternion);
    burn.position.copy(a).addScaledVector(n2, 0.012);
    burn.scale.x = 0.0001;
    burn.visible = false;
    burn.userData.noCollide = true;
    kit.group.add(burn);
    burns.push(burn);
    bms.push(bm);
  }
  const front = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  front.scale.set(0.36, 0.32, 1);
  front.center.set(0.5, 0.15);
  front.visible = false;
  kit.group.add(front);
  // (a arte) o brilho no ar em volta da frente de fogo: de dentro da grade, a 5 m, a chama pequena do sulco virava um ponto; com o halo ela é o
  // relógio que o olho acha de relance, sem acender nada em volta (somado, sem névoa, sem gravar profundidade)
  const halo = kit.flameGlow(P[0].x, P[0].y, P[0].z, 0.95, 0xff8a3a);
  halo.visible = false;
  const lamp = kit.light(P[0].x, P[0].y + 0.4, P[0].z, 0xff7a2e, 0);
  const at = new THREE.Vector3();
  return {
    set(k, burnt) {
      // (o trecho onde está a frente de fogo e o ponto dela)
      let left = total * Math.max(0, Math.min(1, k));
      let seg = 0;
      for (let i = 0; i < burns.length; i++) {
        const f = Math.max(0, Math.min(segL[i], left));
        burns[i].visible = f > 0.001;
        burns[i].scale.x = Math.max(0.0001, f);
        bms[i].color.setScalar(burnt ? 0.7 : 1);
        if (f > 0 || i === 0) {
          seg = i;
          at.copy(P[i]).lerp(P[i + 1], segL[i] ? f / segL[i] : 0);
        }
        left -= f;
      }
      front.visible = k > 0.001 && k < 1;
      const wall = onWall(P[seg], P[seg + 1]);
      front.position.set(at.x - (wall ? lado * 0.08 : 0), at.y + 0.02, at.z);
      front.material.map = kit.frame(performance.now() / 110);
      halo.visible = front.visible;
      halo.position.set(front.position.x - lado * 0.06, front.position.y + 0.1, front.position.z);
      halo.material.opacity = 0.34 + 0.06 * Math.sin(performance.now() / 85);
      lamp.pos.set(at.x - lado * 0.4, at.y + 0.4, at.z);
      lamp.intensity = front.visible ? 18 : 0;
    },
  };
}

export function buildC2FioPesado(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(1610);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { X, Z1, Z0, TETO: RH } = SALA.sala;
  const MI = SALA.mirante;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    B.stone(x1 - x0, h, z1 - z0, M.wall, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, h, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  const PD = planDoors('O Fio Pesado'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('O Fio Pesado: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok
  const P = SALA.passo;
  const cell = (i: number): [number, number] => [((i % 3) - 1) * P, SALA.zc + (Math.floor(i / 3) - 1) * P];
  const NF = SALA.parede[0].n;

  // ══ O CHÃO, O TETO E AS PAREDES ══
  // (o chão tem o vão da laje da p26, perto da entrada: quatro pedaços numa malha só, com o UV do mundo, sem emenda; a laje fica no vão)
  const S26 = P26;
  const [hx0, hx1, hz0, hz1] = [S26.x - S26.half, S26.x + S26.half, S26.z - S26.half, S26.z + S26.half];
  {
    const parts = ([[-X, X, Z0, hz0], [-X, X, hz1, Z1], [-X, hx0, hz0, hz1], [hx1, X, hz0, hz1]] as const).map(([a, b, c, d]) => floorPlane(a, b, c, d, 0, M.floor, 2 * ST).geometry);
    kit.add(new THREE.Mesh(mergeGeometries(parts)!, M.floor));
    parts.forEach((g) => g.dispose());
  }
  // A LAJE QUE PARECE CHÃO: o mesmo piso (o UV do mundo continua o desenho), uma fresta fina em volta, a saia escura embaixo e a cova (uma caixa
  // vista por dentro) onde ela afunda. É superfície: o fantasma do posicionar pousa nela como no chão
  const slabTop = floorPlane(hx0 + S26.junta, hx1 - S26.junta, hz0 + S26.junta, hz1 - S26.junta, 0, M.floor, 2 * ST);
  kit.add(slabTop);
  {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(2 * (S26.half - S26.junta), 0.08, 2 * (S26.half - S26.junta)), lambert(null, 0x2e3230));
    skirt.position.set(S26.x, -0.041, S26.z);
    skirt.userData.noCollide = true; // (embaixo do chão)
    slabTop.add(skirt);
    const pit = new THREE.Mesh(new THREE.BoxGeometry(2 * S26.half, 0.14, 2 * S26.half), new THREE.MeshBasicMaterial({ color: 0x070808, side: THREE.BackSide }));
    pit.position.set(S26.x, -0.07, S26.z);
    pit.userData.noCollide = true;
    kit.group.add(pit);
  }
  // a CAL em volta (só no escuro)
  const calM = new THREE.MeshBasicMaterial({ map: calRingTexture(), color: CAL_COLOR, transparent: true, opacity: 0, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const calRing = new THREE.Mesh(new THREE.PlaneGeometry(2 * S26.half + 0.16, 2 * S26.half + 0.16), calM);
  calRing.rotation.x = -Math.PI / 2;
  calRing.position.set(S26.x, 0.005, S26.z);
  calRing.visible = false;
  calRing.userData.noCollide = true;
  calRing.userData.noShadow = true;
  kit.group.add(calRing);
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-X, X, Z0, Z1, RV, [], ceilM, 0.5));
  wallBox(-X - TW, Z0, -X, Z1, RV);
  wallBox(X, Z0, X + TW, Z1, RV);
  const entrance = buildEntrance(kit, { x0: -X, x1: X, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -X, x1: X, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  for (const zc of [Z1 + TW / 2, Z0 - TW / 2]) B.stone(2 * (X + TW), RV - RH, TW, M.wall, 0, (RH + RV) / 2, zc); // (o pano de parede acima das portas)

  // ══ O MIRANTE (o da s6): sobe-se de frente, desce-se pelos lados; o parapeito dá para a grade ══
  const frontY = (z: number) => (MI.y * (MI.z1 + MI.escada - z)) / MI.escada;
  const sideY = (x: number) => (MI.y * (MI.x + MI.lado - Math.abs(x))) / MI.lado;
  const levelY = (x: number, z: number) => {
    if (Math.abs(x) <= MI.x && z >= MI.z0 && z <= MI.z1) return MI.y;
    if (Math.abs(x) <= MI.x && z > MI.z1 && z < MI.z1 + MI.escada) return frontY(z);
    if (z >= MI.z0 && z <= MI.z1 && Math.abs(x) > MI.x && Math.abs(x) < MI.x + MI.lado) return sideY(x);
    return 0;
  };
  {
    B.stone(2 * MI.x, MI.y, MI.z1 - MI.z0, M.dressed, 0, MI.y / 2, (MI.z0 + MI.z1) / 2);
    boxes.push({ min: V(-MI.x, 0, MI.z0), max: V(MI.x, MI.y, MI.z1) });
    rects.push([-MI.x, MI.z0, MI.x, MI.z1, MI.y]);
    const n0 = kit.group.children.length;
    boxes.push(...stairs(kit, { x0: -MI.x, x1: MI.x, zLow: MI.z1 + MI.escada, zHigh: MI.z1, yHigh: MI.y, n: 8 }));
    for (const sx of [-1, 1]) boxes.push(...stairsX(kit, { z0: MI.z0, z1: MI.z1, xLow: sx * (MI.x + MI.lado), xHigh: sx * MI.x, yHigh: MI.y, n: 8 }));
    for (const o of kit.group.children.slice(n0)) {
      const m = o as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) continue;
      kit.group.remove(m);
      const si = kit.surfaces.indexOf(m);
      if (si >= 0) kit.surfaces.splice(si, 1);
      B.add(m);
    }
    const pz = MI.z0 + 0.11;
    B.stone(2 * MI.x, MI.parapeito, 0.22, M.wall, 0, MI.y + MI.parapeito / 2, pz);
    B.stone(2 * MI.x + 0.08, 0.08, 0.32, M.dressed, 0, MI.y + MI.parapeito + 0.04, pz);
    boxes.push({ min: V(-MI.x, MI.y, MI.z0), max: V(MI.x, MI.y + MI.parapeito, MI.z0 + 0.27) });
    boxes.push({ min: V(-MI.x - 0.04, MI.y + MI.parapeito, pz - 0.16), max: V(MI.x + 0.04, MI.y + MI.parapeito + 0.08, pz + 0.16) });
    rects.push([-MI.x, MI.z0, MI.x, MI.z0 + 0.22, MI.y + MI.parapeito + 0.1]);
    for (let k = 0; k < 8; k++) {
      const za = MI.z1 + (MI.escada * k) / 8;
      const zb = MI.z1 + (MI.escada * (k + 1)) / 8;
      for (const sx of [-1, 1]) rects.push([sx < 0 ? -MI.x - 0.1 : MI.x, za, sx < 0 ? -MI.x : MI.x + 0.1, zb, frontY(za)]);
      const xa = MI.x + (MI.lado * k) / 8;
      const xb = MI.x + (MI.lado * (k + 1)) / 8;
      for (const sx of [-1, 1]) {
        const x0 = sx < 0 ? -xb : xa;
        const x1 = sx < 0 ? -xa : xb;
        rects.push([x0, MI.z0 - 0.1, x1, MI.z0, sideY(xa)], [x0, MI.z1, x1, MI.z1 + 0.1, sideY(xa)]);
      }
    }
  }

  // ══ A LAJE SECA (o chão do Fio): a pedra clara da grade; é NELA que o giz risca e a Casa lê ══
  const g0 = SALA.zc - 1.5 * P - 0.1;
  const g1 = SALA.zc + 1.5 * P + 0.1;
  const gx = 1.5 * P + 0.1;
  const dryM = new THREE.MeshLambertMaterial({ map: M.floorT.map, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  dryM.color.setScalar(1.6);
  const chalkFloor = floorPlane(-gx, gx, g0, g1, 0.002, dryM, 2 * ST);
  kit.add(chalkFloor);
  {
    const kerbM = new THREE.MeshLambertMaterial({ color: 0x6e6a64, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const KW = 0.2;
    for (const [x0, x1, z0, z1] of [[-gx - KW, gx + KW, g0 - KW, g0], [-gx - KW, gx + KW, g1, g1 + KW], [-gx - KW, -gx, g0, g1], [gx, gx + KW, g0, g1]]) {
      const k = floorPlane(x0, x1, z0, z1, 0.003, kerbM, 1);
      k.userData.merge = true;
      kit.add(k);
    }
  }

  // ══ OS NOVE BRASEIROS DA GRADE, OS DOIS DE PAREDE (nas prateleiras) E AS CANALETAS ══
  const braz: Brazier[] = [];
  for (let i = 0; i < 9; i++) {
    const [x, z] = cell(i);
    const b = makeBrazier(kit, ctx, x, z, false);
    braz.push(b);
    boxes.push(...b.boxes);
  }
  const edges: GridEdge[] = SALA.fixas.map(([a, b]) => ({ a, b, vis: makeFloorChannel(kit, ...cell(a), ...cell(b), 0.55) }));
  const art: WallArt = { grooves: [], soot: [], B, M };
  for (const w of SALA.parede) {
    const x0 = w.lado < 0 ? -X : X - w.prat.d;
    const x1 = w.lado < 0 ? -X + w.prat.d : X;
    const z0 = w.z - w.prat.w / 2;
    const z1 = w.z + w.prat.w / 2;
    // a prateleira: pedra lavrada da parede, com a capa um dedo mais larga (o braseiro de parede fica em cima, a 1 m do chão)
    B.stone(x1 - x0, w.y, z1 - z0, M.wall, (x0 + x1) / 2, w.y / 2, (z0 + z1) / 2);
    B.stone(x1 - x0 + 0.06, 0.08, z1 - z0 + 0.08, M.dressed, (x0 + x1) / 2 + (w.lado < 0 ? 0.03 : -0.03), w.y - 0.04, (z0 + z1) / 2);
    // (a capa sobra 6 cm para o lado da sala, nos dois lados: a caixa vai até ela, §124)
    const cx0 = x0 - (w.lado > 0 ? 0.06 : 0);
    const cx1 = x1 + (w.lado < 0 ? 0.06 : 0);
    boxes.push({ min: V(cx0, 0, z0 - 0.04), max: V(cx1, w.y, z1 + 0.04) });
    rects.push([cx0, z0 - 0.04, cx1, z1 + 0.04, w.y]);
    const b = makeBrazier(kit, ctx, (x0 + x1) / 2, w.z, false, 1, w.y);
    braz.push(b);
    boxes.push(...b.boxes);
    for (const c of w.canais) edges.push({ a: w.n, b: c.para, time: c.t, vis: wallChannel(kit, art, c.pts, w.lado, X) });
    // (a arte) A PRATELEIRA DO ÓLEO: o braseiro de parede não é um dos nove do chão. A prateleira ganha o plinto de pedra lavrada (dentro da caixa
    // de sempre), a cinta de ferro com rebites onde a pedra rachou com o calor (a rachadura desce dela), o óleo que transbordou da cesta e
    // escorreu pela frente, os dois sulcos curtos na capa (da cesta aos cantos de trás, onde as canaletas começam: o óleo de F e de G se divide
    // ali, à vista) e, na parede, a fuligem grossa que sobe da cesta até o teto, com a mancha no teto em cima.
    {
      const s = -w.lado; // (para a sala)
      const front = w.lado < 0 ? x1 : x0;
      const cxm = (x0 + x1) / 2;
      const ry = Math.atan2(s, 0);
      B.stone(x1 - x0 + 0.04, 0.14, z1 - z0 + 0.06, M.dressed, cxm + s * 0.02, 0.07, w.z);
      B.add(placedBox(0.03, 0.12, z1 - z0 + 0.06, M.iron, front + s * 0.015, 0.56, w.z));
      for (const sz of [-1, 1]) B.add(placedBox(x1 - x0, 0.12, 0.03, M.iron, cxm, 0.56, w.z + sz * (w.prat.w / 2 + 0.015)));
      for (const t of [-0.45, 0, 0.45]) B.add(placedBox(0.04, 0.05, 0.05, M.ironDark, front + s * 0.035, 0.56, w.z + t));
      const crack = kit.decal(0.3, 0.46, 'p2crack', crackTexture, front + s * 0.012, 0.27, w.z + 0.22 * w.lado, 0, ry);
      crack.userData.merge = true;
      const oil = kit.decal(0.62, 0.62, 'fpOil', oilDripTexture, front + s * 0.013, w.y - 0.39, w.z - 0.2 * w.lado, 0, ry);
      oil.userData.merge = true;
      for (const c of w.canais) {
        const corner = V(c.pts[0][0], w.y, c.pts[0][2]);
        const dir = corner.clone().sub(V(cxm, w.y, w.z)).normalize();
        const a0 = V(cxm, w.y, w.z).addScaledVector(dir, 0.3);
        art.grooves.push(grooveGeo(a0, dir, UPV, a0.distanceTo(corner), 0.14, 0.004));
      }
      const sootW = kit.soot(w.lado * X, 2.2, w.z, s, 0, 1.5, RV - 2.2);
      sootW.userData.merge = true;
      const cs = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), ceilSoot());
      cs.position.set(w.lado * (X - 0.6), RV - 0.004, w.z);
      cs.rotation.set(Math.PI / 2, 0, w.n * 0.9);
      cs.renderOrder = 2;
      cs.userData.merge = true;
      kit.group.add(cs);
    }
  }
  // (a arte) as canaletas de parede: o sulco de todas numa malha, a fuligem de todas noutra; o cordão saiu 11 cm da parede no máximo (o dado,
  // que a parede segura a 22 cm, nunca chega nele), e o jogador fica a 0,3 m dele (§124: os retângulos ao longo dos trechos de parede)
  {
    const gm = new THREE.Mesh(mergeGeometries(art.grooves)!, new THREE.MeshLambertMaterial({ map: grooveTexture(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
    gm.userData.noCollide = true; // (sulcos rentes à pedra)
    kit.group.add(gm);
    art.grooves.forEach((g) => g.dispose());
    const sm = new THREE.Mesh(mergeGeometries(art.soot)!, new THREE.MeshBasicMaterial({ map: sootBandTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    sm.renderOrder = 2;
    sm.userData.noShadow = true;
    kit.group.add(sm);
    art.soot.forEach((g) => g.dispose());
    for (const w of SALA.parede) {
      const zs = w.canais.flatMap((c) => c.pts.filter((p) => Math.abs(p[0]) > X - 0.2).map((p) => p[2]));
      const za = Math.min(...zs) - 0.25;
      const zb = Math.max(...zs) + 0.25;
      rects.push(w.lado < 0 ? [-X, za, -X + 0.14, zb, 1.2] : [X - 0.14, za, X, zb, 1.2]);
      boxes.push(w.lado < 0 ? { min: V(-X, 0, za), max: V(-X + 0.13, 1.2, zb) } : { min: V(X - 0.13, 0, za), max: V(X, 1.2, zb) }); // (o dado nem chega: a parede o segura a 22 cm)
    }
  }

  // ══ AS QUATRO GANGORRAS ══
  const C = SALA.calha;
  const BG = new Batch();
  const gangs: Gangorra[] = SALA.gang.map((s, k) =>
    makeGangorra(kit, ctx, M, { a: cell(s.e[0]), b: cell(s.e[1]), ia: s.e[0], ib: s.e[1], tipo: s.t as 'IGUAL' | 'PENDE', baixa: s.baixa, ...C, vira: SALA.vira, oleo: SALA.oleo, seed: 1620 + k * 2, statics: BG }),
  );
  for (const m of BG.flush(kit, false)) m.userData.noCollide = true; // (dentro dos `rects` de cada calha e embaixo do `top` dela, como na s6)
  edges.push(...gangs.map((gg) => gg.edge));
  const touches = (gg: Gangorra, i: number) => gg.o.ia === i || gg.o.ib === i;
  // quando um braseiro pega: as calhas encostadas nele que não vão levar o fogo (descem PARA ele, ou estão virando) se gastam ali (a regra da s6)
  const onLit = (i: number) => {
    for (const gg of gangs) {
      if (!touches(gg, i)) continue;
      const key = edgeKey(gg.o.ia, gg.o.ib);
      if (grid.burnt.has(key) || grid.cut.has(key) || grid.progress(gg.edge.a, gg.edge.b) > 0) continue;
      if (gg.low() !== null && gg.edge.a === i) continue;
      grid.cut.add(key);
      gg.spend(i);
    }
  };
  const grid: FireGrid = new FireGrid(
    braz.map((b, i) => ({
      set: (on: boolean, q: boolean) => {
        b.light(on, q);
        if (on) note(`pegou ${i}`);
        if (on && i < 9) onLit(i);
      },
      update: (_dt: number, t: number) => b.update(t),
    })),
    edges,
    SALA.corre,
    () => ctx.sfx('spread'),
  );

  // ══ A PAREDE DA PORTA: ESCREVER sobre o arco, a CÓPIA ao lado, «ACENDER DOIS» e os dois soquetes ══
  const WZ = Z0 + 0.03;
  const PW = SALA.porta;
  const modelo = kit.inscribe({ words: [SALA.alvo], x: PW.modelo[0], y: PW.modelo[1], z: WZ, nx: 0, nz: 1, size: PW.modelo[2], age: 0.15, seed: 1631, frame: true });
  const copia = kit.inscribe({ words: [null], x: PW.copia[0], y: PW.copia[1], z: WZ, nx: 0, nz: 1, size: PW.copia[2], age: 0.15, seed: 1633, frame: true });
  const live = makeLivePanel(copia);
  live.draw([]);
  const frase = kit.inscribe({ words: ['acender', 'n2'], x: PW.frase[0], y: PW.frase[1], z: WZ, nx: 0, nz: 1, size: PW.frase[2], age: 0.2, seed: 1635, lead: true });
  const socks: THREE.MeshBasicMaterial[] = [];
  for (const [sx0, sy0] of PW.soquetes) {
    kit.box(0.3, 0.3, 0.14, kit.stone, sx0, sy0, Z0 + 0.07, false);
    boxes.push({ min: V(sx0 - 0.15, sy0 - 0.15, Z0), max: V(sx0 + 0.15, sy0 + 0.15, Z0 + 0.15) });
    const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.08, 6), m);
    dot.position.set(sx0, sy0, Z0 + 0.145);
    kit.group.add(dot);
    socks.push(m);
  }
  {
    const xs = PW.soquetes.map((s) => s[0]);
    rects.push([Math.min(...xs) - 0.15, Z0 - 0.05, Math.max(...xs) + 0.15, Z0 + 0.15, PW.soquetes[0][1] + 0.15]); // (§124)
  }

  // ══ A LUZ (tochas nas paredes dos lados, longe das escritas, das prateleiras e das canaletas de parede) ══
  for (const [sx, z] of [[-1, -2.6], [-1, -15.6], [1, -2.6], [1, -6.8], [1, -16.2]] as const) {
    kit.torch(sx * (X - 0.05), 2.1, z, -sx, 0, z + sx, 0xff9a3c, 30);
    kit.soot(sx * X, 2.6, z, -sx, 0, 0.6, Math.min(0.9, RH - 2.65)).userData.merge = true; // (a fuligem de todas as chamas numa malha)
  }
  // ══ A VERGA (vigas retas de pedra, a do capítulo), acima do teto do dado ══
  const BEAM_Y = RH + 0.02;
  for (const zb of [Z0 + 0.3, -14.2, -10.0, -5.8, -1.6]) {
    stoneBeam(kit, B, M, [-X, zb], [X, zb], BEAM_Y, { h: RV - BEAM_Y, w: 0.4, cracks: zb === -10.0 ? [0.4] : [] });
    for (const sx of [-1, 1]) corbel(B, M, sx * X, BEAM_Y, zb, -sx, 0, 0.5);
  }
  // (a arte) a fuligem velha no teto, em cima de cada um dos nove (a fumaça sobe e assenta ali: quem acendeu antes; a mancha da s6)
  for (let i = 0; i < 9; i++) {
    const [x, z] = cell(i);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), ceilSoot());
    sm.position.set(x, RV - 0.004, z);
    sm.rotation.set(Math.PI / 2, 0, i * 1.3);
    sm.renderOrder = 2;
    sm.userData.merge = true;
    kit.group.add(sm);
  }

  // ══ (a arte) O CONTRAPESO DA PORTA ══
  // A porta da Casa sobe; quem a segura é um contrapeso de pedra na parede do fundo, à direita do arco, entre dois trilhos de ferro, preso a uma
  // corrente que entra na viga por um aro de ferro. Quando a porta abre, ele desce até o batente de pedra no chão (a máquina do Peso à vista, e
  // o «certo» da sala com um corpo). Grande, escuro, sem número nem marca (não é peso de puzzle); a 2,6 m do ESCREVER, longe da cópia, da frase
  // e dos soquetes (que ficam à esquerda).
  const CW = { x: 3.2, w: 0.8, h: 1.0, d: 0.46, y0: 2.3, y1: 0.32 };
  const cwZ = Z0 + 0.06 + CW.d / 2;
  const cwG = new THREE.Group();
  const cwChain = new THREE.Mesh(chainGeometry([V(0, CW.h + 0.2, 0), V(0, CW.h + 0.2 + (RH - CW.y1 - CW.h) + 0.2, 0)], 0.12, 0.024), M.iron);
  let cwLinkV = 0; // (vértices por elo: a corrente acima da viga não se desenha, `setDrawRange`)
  {
    // (o monólito do kit, um tom mais claro: encostado na parede escura do fundo, o escuro dele lia como um buraco na pedra)
    const monoM = M.mono.clone();
    monoM.color.setHex(0xe4ebe6);
    const mono = stoneBox(CW.w, CW.h, CW.d, monoM, ST / 2, ST / 2, ST / 2);
    mono.position.set(0, CW.h / 2, 0);
    cwG.add(mono);
    const ir: THREE.BufferGeometry[] = [];
    const put = (w: number, h: number, d: number, x: number, y: number, z: number) => ir.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed());
    for (const yy of [0.18, CW.h - 0.18]) {
      put(CW.w + 0.06, 0.15, 0.04, 0, yy, CW.d / 2 + 0.02);
      for (const sx of [-1, 1]) put(0.04, 0.15, CW.d + 0.02, sx * (CW.w / 2 + 0.02), yy, 0.01);
    }
    for (const sx of [-1, 1]) put(0.06, CW.h * 0.6, 0.1, sx * (CW.w / 2 + 0.06), CW.h / 2, -CW.d / 2 + 0.07); // (as sapatas que correm nos trilhos)
    put(0.3, 0.06, 0.2, 0, CW.h + 0.03, 0);
    ir.push(new THREE.TorusGeometry(0.09, 0.028, 5, 10).rotateY(Math.PI / 2).translate(0, CW.h + 0.13, 0).toNonIndexed());
    cwG.add(new THREE.Mesh(mergeGeometries(ir)!, M.iron));
    ir.forEach((g) => g.dispose());
    cwG.add(cwChain);
    const nLinks = Math.max(1, Math.round((RH - CW.y1 - CW.h + 0.2) / (0.12 * 0.78)));
    cwLinkV = cwChain.geometry.attributes.position.count / nLinks;
    cwG.traverse((o) => {
      o.castShadow = true;
      o.userData.noCollide = true; // (anda: a caixa do dado acompanha, `cwBox`; o batente e o retângulo seguram o jogador)
    });
    cwG.position.set(CW.x, CW.y0, cwZ);
    kit.group.add(cwG);
    // os trilhos (perfil em T, chumbados na parede, com as braçadeiras) e o aro de ferro na viga
    for (const sx of [-1, 1]) {
      const rx = CW.x + sx * (CW.w / 2 + 0.06);
      B.add(placedBox(0.05, RH, 0.1, M.ironDark, rx, RH / 2, Z0 + 0.05));
      B.add(placedBox(0.12, RH, 0.03, M.iron, rx, RH / 2, Z0 + 0.1));
      for (let yy = 0.7; yy < RH; yy += 1.3) B.add(placedBox(0.24, 0.07, 0.05, M.ironDark, rx, yy, Z0 + 0.025));
    }
    B.add(placedBox(0.34, 0.03, 0.34, M.iron, CW.x, BEAM_Y - 0.015, cwZ));
    // o batente no chão: pedra lavrada com a chapa de ferro batida, onde ele assenta com a porta aberta
    B.stone(CW.w + 0.36, CW.y1 - 0.02, CW.d + 0.22, M.dressed, CW.x, (CW.y1 - 0.02) / 2, Z0 + (CW.d + 0.22) / 2);
    B.add(placedBox(CW.w * 0.8, 0.02, CW.d * 0.7, M.ironDark, CW.x, CW.y1 - 0.01, cwZ));
    kit.contact(CW.x, Z0 + 0.4, 1.6, 1.0);
    const x0 = CW.x - CW.w / 2 - 0.2;
    const x1 = CW.x + CW.w / 2 + 0.2;
    rects.push([x0, Z0, x1, Z0 + CW.d + 0.24]); // (o batente, os trilhos e o vão do contrapeso: ninguém passa por baixo dele)
    boxes.push({ min: V(x0 + 0.02, 0, Z0), max: V(x1 - 0.02, CW.y1, Z0 + CW.d + 0.22) });
  }
  const cwBox: Box = { min: V(CW.x - CW.w / 2 - 0.09, 0, Z0), max: V(CW.x + CW.w / 2 + 0.09, 0, Z0 + CW.d + 0.08) };
  const cwChainBox: Box = { min: V(CW.x - 0.06, 0, cwZ - 0.06), max: V(CW.x + 0.06, RH, cwZ + 0.06) };
  boxes.push(cwBox, cwChainBox);
  const setWeight = (k: number) => {
    const y = CW.y0 + (CW.y1 - CW.y0) * k;
    cwG.position.y = y;
    cwBox.min.y = y;
    cwBox.max.y = y + CW.h + 0.2;
    cwChainBox.min.y = y + CW.h + 0.1;
    // (só os elos abaixo da viga)
    const vis = Math.ceil((BEAM_Y - (y + CW.h + 0.2)) / (0.12 * 0.78)) + 1;
    cwChain.geometry.setDrawRange(0, Math.max(0, vis) * cwLinkV);
  };
  setWeight(0);

  // ══ QUEM PASSOU E A ÁGUA DO CAPÍTULO ══
  kit.barrel(4.8, 1.2);
  traces(kit, 1, -4.85, 1.3, { x: -X, z: 1.0, nx: 1, nz: 0 }, 16);
  // (a arte) a linha da umidade some onde o fogo passa: as paredes das canaletas e das prateleiras ficam secas e pretas de fuligem
  // (os quatro trechos dividem um material: a repetição da textura vai para o UV de cada um, e o `kit.bake` os junta)
  let tideM: THREE.MeshLambertMaterial | null = null;
  for (const [ax, az, bz, nx, h] of [[-X, Z1, -4.6, 1, 0.5], [-X, -13.0, Z0, 1, 0.6], [X, Z1, -7.7, -1, 0.5], [X, -15.1, Z0, -1, 0.6]] as const) {
    const tl = tideLine(kit, ax, az, ax, bz, 0, nx, 0, h);
    const mat = tl.material as THREE.MeshLambertMaterial;
    const uv = tl.geometry.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * mat.map!.repeat.x);
    if (!tideM) {
      mat.map!.repeat.set(1, 1);
      tideM = mat;
    } else {
      mat.map!.dispose();
      mat.dispose();
      tl.material = tideM;
    }
    tl.userData.merge = true;
  }
  // (a arte) o caminho gasto: da entrada à escada do mirante, e da borda da grade à porta (a laje do giz fica limpa: é nela que se escreve)
  {
    const n0 = kit.group.children.length;
    kit.wear([[0, 1.8], [0, -0.1]], 1.3);
    kit.wear([[0, -14.6], [0, -17.6]], 1.2);
    for (const o of kit.group.children.slice(n0)) o.userData.merge = true;
  }
  seep(kit, X, RH - 0.05, -15.0, -1, 0, 2.0, 0.5);
  wetPatch(kit, 4.3, 0, -16.4, 0.8, 1.1, 21, 0.3);

  // ══ O NICHO DA FOLHA p26 (na parede esquerda, ao lado da laje; o mesmo desenho do nicho da p21: pedra lavrada, a boca fechada por uma laje) ══
  const interactables: Interactable[] = [];
  const p26 = (() => {
    const { nz: NZ, ny: y, nw: w, nh: h, nd: d } = S26;
    const xi = -X + d; // (a boca do nicho)
    B.stone(d, 0.14, w + 0.36, M.dressed, -X + d / 2, y - 0.07, NZ); // o peitoril
    B.stone(d + 0.06, 0.06, w + 0.44, M.dressed, -X + (d + 0.06) / 2, y - 0.17, NZ); // (o dente embaixo)
    B.stone(d + 0.04, 0.2, w + 0.36, M.dressed, -X + (d + 0.04) / 2, y + h + 0.1, NZ); // a verga
    for (const s of [-1, 1]) B.stone(d, h, 0.18, M.dressed, -X + d / 2, y + h / 2, NZ + s * (w / 2 + 0.09));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lambert(null, 0x1a1c1c));
    back.position.set(-X + 0.01, y + h / 2, NZ);
    back.rotation.y = Math.PI / 2;
    kit.group.add(back);
    boxes.push({ min: V(-X, y - 0.2, NZ - w / 2 - 0.22), max: V(xi + 0.06, y + h + 0.2, NZ + w / 2 + 0.22) });
    rects.push([-X, NZ - w / 2 - 0.22, xi + 0.06, NZ + w / 2 + 0.22, y + h + 0.2]);
    let taken = (diaryStore.get().pages ?? []).includes('p26');
    // a laje que fecha a boca: ao abrir, entra no peitoril (encolhe de cima para baixo, sem passar por baixo dele)
    const lidG = new THREE.BoxGeometry(0.06, h + 0.02, w + 0.02).translate(0, (h + 0.02) / 2, 0);
    const lid = new THREE.Mesh(lidG, M.dressed);
    lid.position.set(xi - 0.04, y - 0.01, NZ);
    lid.userData.noCollide = true; // (dentro do vão do nicho, que tem a caixa inteira)
    kit.group.add(lid);
    const P26P = HER_PAGES.find((pg) => pg.id === 'p26');
    let leaf: THREE.Mesh | null = null;
    if (P26P && P26P.body.length > 0) {
      // a folha encostada no fundo do vão (pálida, como a da p21: amarelada, na luz da tocha, virava um ponto laranja; §128.1)
      leaf = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.26, 0.19), lambert(null, 0xc9c2ae));
      leaf.position.set(-X + 0.07, y + 0.135, NZ - 0.04);
      leaf.rotation.set(-0.04, -0.08, -0.28);
      leaf.userData.noCollide = true;
      kit.group.add(leaf);
      leaf.visible = !taken;
    }
    let open = taken;
    let down = false;
    let k = 0;
    let waitT = 0;
    let lidK = open ? 1 : 0;
    const setLid = () => {
      lid.scale.y = Math.max(0.001, 1 - lidK);
      lid.visible = lidK < 0.999;
    };
    setLid();
    if (leaf)
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken && lidK > 0.9,
        use: () => {
          taken = true;
          leaf!.visible = false;
          diary.addPage('p26');
          ctx.sfx('gem');
        },
      });
    const inSlab = (x: number, z: number) => Math.abs(x - S26.x) < S26.half && Math.abs(z - S26.z) < S26.half;
    const on = () => {
      const p = ctx.die.pos;
      return (ctx.die.state === 'rest' || ctx.die.state === 'placing') && Math.abs(p.x - S26.x) < S26.half + 0.05 && Math.abs(p.z - S26.z) < S26.half + 0.05 && p.y < 0.07 + ctx.die.R + 0.15;
    };
    return {
      inSlab,
      holds: () => on(),
      floor: () => -S26.desce * k,
      get open() {
        return open;
      },
      dbg: () => ({ open, taken, down, k: +k.toFixed(2), lid: +lidK.toFixed(2), cal: +calM.opacity.toFixed(2), at: [S26.x, S26.z], leaf: leaf ? leaf.position.toArray() : null }),
      update(dt: number) {
        // a laje: só o dado de Peso parado nela a afunda (o de Fogo volta sozinho e não pesa); o dado desce junto
        const here = on() && ctx.die.state === 'rest';
        const heavy = here && ctx.die.face === 2;
        if (heavy !== down) {
          down = heavy;
          ctx.sfx(down ? 'plateDown' : 'plateUp');
        }
        k += ((down ? 1 : 0) - k) * Math.min(1, dt * 9);
        slabTop.position.y = -S26.desce * k;
        if (here) ctx.die.pos.y = -S26.desce * k + ctx.die.R;
        if (!open && down && k > 0.8) {
          if (!ctx.paused()) waitT += dt;
          if (waitT > S26.espera) {
            open = true;
            ctx.sfx('secret');
          }
        } else waitT = 0;
        if (open && lidK < 1) {
          lidK = Math.min(1, lidK + dt / 0.7);
          setLid();
        }
        // a cal: a mesma conta da cal escrita (`cal.ts`): só abaixo de um quarto da luz
        const light = 1 - 0.92 * ctx.dark();
        const v = light < 0.25 ? Math.min(1, (0.25 - light) / 0.12) : 0;
        calM.opacity = v;
        calRing.visible = v > 0.01;
      },
      reset() {
        down = false;
        k = 0;
        waitT = 0;
        slabTop.position.y = 0;
      },
    };
  })();

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O GIZ NO CHÃO (a regra da s13 e da C8: a Casa olha uns pontos em cada vão entre dois braseiros; um risco que passa perto de todos conta) ══
  const GZ = SALA.giz;
  const hu = GZ.meia / P;
  const samples = C8_GAPS.map(([a, b]) => {
    const [ca, ra] = [a % 3, Math.floor(a / 3)];
    const [cb, rb] = [b % 3, Math.floor(b / 3)];
    const diag = ca !== cb && ra !== rb;
    return {
      key: edgeKey(a, b),
      a,
      b,
      pts: (diag ? GZ.diag : GZ.orto).map((s) => {
        const f = hu + (1 - 2 * hu) * s;
        return [(ca + (cb - ca) * f - 1) * P, SALA.zc + (ra + (rb - ra) * f - 1) * P] as [number, number];
      }),
    };
  });
  let gizRev = -1;
  let drawn: typeof samples = [];
  const readChalk = () => {
    if (ctx.chalk.revision === gizRev) return drawn;
    gizRev = ctx.chalk.revision;
    const dots = ctx.chalk.dotsOn(chalkFloor).filter((d) => Math.abs(d.y) < 0.12);
    const L2 = GZ.lat * GZ.lat;
    drawn = samples.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d.x - x) ** 2 + (d.z - z) ** 2 < L2)));
    return drawn;
  };
  const ALVO = glyphPattern(SALA.alvo);
  const ALVO_GAPS = ALVO.l.flatMap((l) => unitGaps(...(l.split('-').map(Number) as [number, number]))).sort().join();

  // ══ O ESTADO ══
  let used = 0; // ignições gastas («ACENDER DOIS»)
  let stopT = 0;
  let failT = -1;
  let solved = false;
  let readT = 0;
  let doorK = 0;
  let releaseDie = false;
  let holdFire = false; // (acabou de acender: o fogo espera o dado voltar à mão, o fim da cena do dado queimando)
  const gate = shotGate(ctx.die);
  // (testes: o que aconteceu e quando, no relógio do jogo; só no modo de desenvolvimento)
  let clock = 0;
  const dieWas: boolean[] = [];
  const log: string[] = [];
  const note = (m: string) => import.meta.env.DEV && log.push(`${clock.toFixed(2)} ${m}`);
  const pontos = () => grid.points().filter((i) => i < 9);
  const fireLines = () => [...grid.burnt].map((k) => k.split('-').map(Number) as [number, number]).filter(([a, b]) => a < 9 && b < 9);
  const allLines = () => {
    const out = fireLines();
    for (const g of readChalk()) if (!out.some(([a, b]) => edgeKey(a, b) === g.key)) out.push([g.a, g.b]);
    return out;
  };
  const resetAll = () => {
    grid.clear();
    for (const gg of gangs) gg.reset();
    used = 0;
    stopT = 0;
    failT = -1;
    readT = 0;
    holdFire = false;
  };
  const syncEdges = () => {
    for (const gg of gangs) {
      const key = edgeKey(gg.o.ia, gg.o.ib);
      if (grid.burnt.has(key) || grid.cut.has(key) || grid.progress(gg.edge.a, gg.edge.b) > 0) continue;
      const lo = gg.low();
      if (lo === null) continue;
      gg.edge.b = lo;
      gg.edge.a = lo === gg.o.ia ? gg.o.ib : gg.o.ia;
    }
  };

  const update = (dt: number, t: number) => {
    gate.tick();
    clock += dt;
    const d = ctx.die;
    if (d.state === 'hand') releaseDie = false;
    const quiet = d.face === 3 && d.thrown;
    gangs.forEach((gg, k) => {
      gg.update(dt, t, quiet);
      const on = gg.dieOn() && d.state === 'rest';
      if (import.meta.env.DEV && on && !dieWas[k]) note(`o dado assentou na ${gg.o.ia}-${gg.o.ib}`); // i18n-ok (registro dos testes)
      dieWas[k] = on;
    });
    syncEdges();
    p26.update(dt);
    // o fogo (parado durante a cena do dado queimando: o relógio começa com o dado já na mão)
    if (holdFire && d.state === 'hand') {
      holdFire = false;
      note('o dado na mão: o fogo corre'); // i18n-ok (registro dos testes)
    }
    grid.update(holdFire || ctx.paused() ? 0 : dt, t);
    if (solved) {
      readT += dt;
    } else if (failT >= 0) {
      if (!ctx.paused() && failT < 90) failT -= dt;
      const blink = Math.floor(failT * 6) % 2 === 0;
      live.draw(blink ? pontos() : [], blink ? allLines() : [], '#ff8a5a', 0.6);
      if (failT < 0) {
        failT = 99; // (o escuro: espera a Casa repor)
        // (o escuro só com o jogador aqui, DESIGN.md §133.2; quem saiu no meio do erro encontra tudo reposto)
        if (ctx.here())
          ctx.blackout(SALA.tempo.escuro, () => {
            resetAll();
            releaseDie = true;
            ctx.sfx('rise');
          });
        else {
          resetAll();
          releaseDie = true;
        }
      }
    } else {
      // acender: duas ignições; a terceira responde com o erro
      braz.forEach((b, i) => {
        if (!b.touched() || !gate.take()) return;
        if (used >= SALA.n) {
          ctx.sfx('error');
          return;
        }
        used++;
        holdFire = true;
        grid.ignite(i);
        note(`acendeu ${i}`);
        ctx.sfx('ignite', `fiop${i}`);
      });
      live.draw(pontos(), allLines(), '#ffb048', 0.3);
      // a leitura: com as duas ignições feitas, 2 s depois de o fogo parar
      if (used >= SALA.n && !grid.running() && !holdFire) {
        if (!ctx.paused()) stopT += dt;
        if (stopT > SALA.tempo.leitura) {
          stopT = 0;
          const linhas = allLines().map(([a, b]) => edgeKey(a, b)).sort().join();
          if (pontos().join() === ALVO.p.join() && linhas === ALVO_GAPS) {
            solved = true;
            ctx.sfx('piece');
            ctx.sfx('door');
            door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
          } else {
            ctx.sfx('error');
            // (narrador, 05/12: fica. É a família da s6 «O fogo escreveu outra coisa.» e da s13 «O peso e o giz escreveram outra coisa.»: diz só
            // que o desenho não é o do modelo; a cópia que pisca mostra o quê. Não diz o tempo, nem a calha, nem o giz que falta)
            ctx.caption(T('A Casa não aceitou', 'The House did not accept it', 'La Casa no lo aceptó'), T('O fogo e o giz escreveram outra coisa.', 'The fire and the chalk wrote something else.', 'El fuego y la tiza escribieron otra cosa.'), '#cfc6e8');
            failT = SALA.tempo.erro;
          }
        }
      } else stopT = 0;
    }
    if (solved) live.draw(ALVO.p, [[2, 4], [4, 6]], '#ffd36b', 1.2);
    // os soquetes: um aceso a cada ignição; com uma só e o fogo parado, o que falta pisca (a Casa espera a segunda)
    const espera = !solved && failT < 0 && used === 1 && !grid.running() && !holdFire;
    socks.forEach((m, j) => m.color.setHex(solved ? 0xffd36b : j < used ? 0xff7a2e : espera && j === used ? (Math.sin(t * 9) > 0 ? 0x8a3a18 : 0x2a1a14) : 0x2a1a14));
    frase.panels.forEach((p) => {
      const on = solved ? 1 : p.id === 'acender' ? (pontos().length ? 0.7 : 0) : p.id === 'n2' ? used / 2 : 0;
      p.fire = (p.fire ?? 0) + (on - (p.fire ?? 0)) * Math.min(1, dt * 6);
    });
    for (const p of modelo.panels) p.fire = solved && readT > 0.6 ? Math.min(1, (readT - 0.6) * 2) : 0;
    doorK += ((solved && readT > 1.0 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    door.setOpen(doorK);
    setWeight(doorK); // (a arte: o contrapeso desce enquanto a porta sobe)
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__fioPesado = {
      state: () => ({
        lit: grid.points(),
        burnt: [...grid.burnt],
        cut: [...grid.cut],
        running: grid.running(),
        used,
        hold: holdFire,
        solved,
        fail: failT,
        door: +doorK.toFixed(2),
        giz: readChalk().map((g) => g.key).sort(),
        gangs: gangs.map((gg) => ({ e: [gg.o.ia, gg.o.ib], tau: +gg.tau.toFixed(2), low: gg.low(), edge: [gg.edge.a, gg.edge.b], die: gg.dieOn() })),
        log: log.slice(-30),
        runs: edges.filter((e) => grid.progress(e.a, e.b) > 0 && grid.progress(e.a, e.b) < 1).map((e) => `${e.a}>${e.b}:${grid.progress(e.a, e.b).toFixed(2)}`),
      }),
      cell: (i: number) => cell(i),
      bowl: (i: number) => braz[i].bowl.toArray(),
      aim: (k: number, side: number) => gangs[k].aimPoint(side).toArray(),
      // (os testes riscam o giz do jeito do motor: os pontos do chão por onde a linha passa)
      chalkFloor,
      SALA,
      p26: () => p26.dbg(),
      group: kit.group,
    };

  return {
    chapter: 2,
    name: 'O Fio Pesado',
    // (narrador, 05/12: o que se vê de quem entra, a fuligem preta em cima das canaletas, das prateleiras e dos nove, e mais nada. O placeholder
    // «O fogo da parede não tem pressa.» entregava o relógio, que é a camada mais funda do puzzle (o enigmista apontou). A fuligem só diz que o
    // fogo já correu muito ali, e as prateleiras de F e G estão à vista de qualquer jeito. Força 0. docs/cap2/textos.md, «O Fio Pesado»)
    subtitle: T('Fuligem até o teto.', 'Soot up to the ceiling.', 'Hollín hasta el techo.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 7, far: 30 },
    ambient: { color: 0x5c7c76, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes],
    sockets: braz.map((b) => b.socket),
    ambience: { size: 0.8, drips: [{ x: 4.3, y: 0, z: -16.4 }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...braz.slice(0, 9).map((b) => b.rect as Rect), ...gangs.flatMap((gg) => gg.rects())],
    clampDie(p, vel, e, R) {
      // a pedra da calha é áspera: o dado devagar em cima dela PARA (a regra da s6)
      for (const gg of gangs) {
        const top = gg.top(p.x, p.z);
        if (top === null || p.y > top + R + 0.04) continue;
        if (Math.hypot(vel.x, vel.z) < GRIP) {
          vel.x = 0;
          vel.z = 0;
        }
        break;
      }
      if (p.y > RH - R) {
        p.y = RH - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -X + R) {
        p.x = -X + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X - R) {
        p.x = X - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R + 0.03) {
        p.z = Z0 + R + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY: (x, z) => levelY(x, z),
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    interactables,
    dieFloor(x, z) {
      let y = levelY(x, z);
      if (p26.inSlab(x, z)) y = Math.min(y, p26.floor()); // (a laje da p26 afundada)
      for (const gg of gangs) {
        const t = gg.top(x, z);
        if (t !== null && t > y) y = t;
      }
      return y;
    },
    // A MIRA DE FOGO NOS BRASEIROS DE PAREDE (enigmista, 05/12). As cestas de F e G ficam a 2,15 m, acima do olho: mirado nelas, o arremesso
    // reto batia no ferro da cesta e voltava (no navegador só entrava com o dado lançado a ~30° para cima, e um quique na prateleira podia cair
    // no braseiro 6 e gastar uma ignição: um erro de mão que parecia de ideia). Com a mira sobre a cesta, o motor calcula o arco até ela (a regra
    // das cordas da s14 e do elevador) e a mira vira o ícone de acender. Os nove do chão ficam como no capítulo 1 (na altura de sempre).
    fireAim(o, d) {
      if (solved || failT >= 0 || used >= SALA.n) return null;
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      const A = SALA.arco; // (a velocidade e a gravidade do Fogo no motor, PHYS[3]: o verificador confere que são as mesmas)
      for (const w of SALA.parede) {
        if (grid.lit[w.n]) continue;
        const c = braz[w.n].bowl;
        const tt = (c.x - o.x) * d.x + (c.y - o.y) * d.y + (c.z - o.z) * d.z;
        if (!(tt > 0.5 && tt < 9)) continue;
        const lat = Math.hypot(o.x + d.x * tt - c.x, o.y + d.y * tt - c.y, o.z + d.z * tt - c.z);
        if (lat > 0.45 + 0.04 * tt || tt > bt) continue;
        // (só quando o arco do motor, `arcTo`, alcança a cesta saindo da mão: de longe ele não chega, e a mira não promete o que o dado não faz;
        // quem está longe chega perto, ou lança alto, sem ajuda, como no capítulo 1)
        const X = 1.05 * Math.hypot(c.x - o.x - d.x * 0.6, c.z - o.z - d.z * 0.6);
        const dy = c.y + 0.12 - (o.y - 0.26);
        const v2 = A.v * A.v;
        if (v2 * v2 - A.g * (A.g * X * X + 2 * dy * v2) < 0) continue;
        bt = tt;
        best = V(c.x, c.y + 0.12, c.z);
      }
      return best;
    },
    fireNear(p, r) {
      if (solved || failT >= 0 || used >= SALA.n) return null;
      for (const w of SALA.parede) {
        if (grid.lit[w.n]) continue;
        const c = braz[w.n].bowl;
        if (c.distanceTo(p) < r) return V(c.x, c.y + 0.12, c.z);
      }
      return null;
    },
    // o dado de Peso numa calha fica (é ele que a segura); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    // (e o de Peso na laje do segredo da p26)
    holdsDie: () => (!releaseDie && ctx.die.face === 2 && gangs.some((gg) => gg.dieOn())) || (ctx.die.face === 2 && p26.holds()),
    bonus: () => p26.open,
    exitReached: () => solved && ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      resetAll();
      p26.reset();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      setWeight(0);
      releaseDie = false;
      door.lampMats.forEach((m) => m.color.setHex(0x120f18));
    },
    skip() {
      // resolvida: as calhas como na resposta (a que pende de volta no sentido dela: o dado foi recolhido), o 2, o 3 e o 6 acesos por F e pela
      // ignição, as canaletas de F queimadas, as calhas que fecharam gastas, ESCREVER na cópia, a porta aberta; sem som
      const sb = SALA.solucao.baixa;
      gangs.forEach((gg, k) => gg.force(SALA.gang[k].t === 'PENDE' ? SALA.gang[k].baixa : sb[k]));
      syncEdges();
      for (const i of [2, 3, 6, NF]) braz[i].light(true, true);
      grid.lit = grid.lit.map((_, i) => [2, 3, 6, NF].includes(i));
      for (const i of [2, 3, 6, NF]) grid.lit[i] = true;
      for (const e of edges) if (e.a === NF) (grid.burnt.add(edgeKey(e.a, e.b)), e.vis?.set(1, true));
      for (const gg of gangs) if ([2, 3, 6].some((i) => touches(gg, i))) grid.cut.add(edgeKey(gg.o.ia, gg.o.ib));
      used = SALA.n;
      solved = true;
      readT = 99;
      doorK = 1;
      door.setOpen(1);
      setWeight(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}
