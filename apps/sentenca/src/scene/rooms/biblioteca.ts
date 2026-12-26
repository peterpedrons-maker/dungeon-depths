// A BIBLIOTECA · O ARQUIVO DAS SENTENÇAS, térreo (PUZZLES_PROPOSTAS.md §2d, §5 "A Biblioteca" e Ficha 2). Entre O Pano e A Balança.
// Onde os Contáveis guardavam tudo o que foi dito e julgado: tábuas de PEDRA são o que a Casa confirmou; LIVROS e rolos de papel são cópias, boatos.
// O caminho principal é CURTO (atravessar o Átrio até a porta, sempre aberta); todo o resto é opcional. Módulos em volta do Átrio:
//  · O ÁTRIO: três andares de altura, uma luz redonda no alto, passarelas vazias em cima, NOVE MESAS DE LEITURA em grade 3×3 com lamparinas e mais quatro
//    lamparinas de parede. Constelação C-Bib (tools/verify_constelacoes.mjs): a pista é a página na mesa do Escrivão, vista pela grade do escritório DE
//    CABEÇA PARA BAIXO (copiada assim, dá ACENDER: a armadilha); do lado certo é PEGAR: as mesas 0, 2 e 7.
//  · A ALA DAS PEDRAS (oeste, perto da entrada): tábuas talhadas com CONFIRMADO, murais com figura (ESCREVER, LER, ESCRIVÃO, SENTENÇA) e a tábua do
//    índice «CONDENADO CRIME ?» (nem a Casa sabe qual foi o crime).
//  · A ALA DO PAPEL (oeste, perto da porta): os LIVROS QUE MENTEM: três com BOATO na lombada, dois cadernos de condenados (sem marca), um encadernado em
//    pedra com CONFIRMADO (não queima). Queimar os três de boato: atrás do terceiro, uma gema. Queimar um caderno: "uma página se perdeu" (volta ao sair).
//  · O MUSEU DOS NOMES (leste, perto da entrada): objetos em pedestais com o nome talhado (PORTA, CHAVE, LIVRO, MESA, SINO, GIZ, DADO) e um pedestal vazio.
//  · A SALA DE AULA (leste, perto da porta): três lousas de exercício com murais: QUATRO; DOIS; e a trancada «PEQUENO IGUAL ▢» (só depois de o jogador
//    conhecer IGUAL, na Lei Pequena): QUATRO. O MURAL DE ENCAIXE: trocar blocos (E num e depois noutro) até cada desenho ter o seu nome.
//  · O ESCRITÓRIO do Escrivão (trancado; visto por uma grade, ao fundo à direita): a mesa, a página, o toco de giz, a lamparina. Ele está lá, escrevendo,
//    de costas; quando o jogador chega perto da grade, a lamparina apaga e ele não está mais (3ª aparição).
//  · (capítulo 3, DESIGN.md §223) A MESA DE LUZ, na Ala das Pedras: a gema da volta (`volta`). Só com o capítulo 3 E depois de o dado ganhar o Eco
//    (o marco `eco`): antes disso a ala é a de sempre, nada dela existe (nem a mesa, nem as covas, nem o nicho). A regra: ../mesaLuz.js.
//  · (capítulo 4, docs/cap4/puzzles.md §18) O MUSEU DE VOLTA: a folha p22 com o Peso e a gema `museu` com a Troca, em `bibMuseu.ts`. Só com `CAP4`: sem
//    ele, os pedestais são os de sempre.
import * as THREE from 'three';
import { flameGlowTexture, floorTexture, mesaPlateTextures, mesaSpotTexture, soapSideTexture, soapTipTexture } from '../textures';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ARCH_TOP, buildDoor, buildEntrance, CORRIDOR, DH, DW, Kit, LAMP_OFF, lambert, T } from '../kit';
import { makeCloth, makeGemNiche, makeTorch, makeWallBoard, type Torch } from '../firegrid';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import { muralSize, muralTex, type MuralKind } from '../murais';
import { glyphsOf } from '../../story/lexicon';
import { drawGlyph } from '../../book/font';
import { diaryStore } from '../../story/diary';
import { constellation } from './chapter1';
import { emberTexture, type FireExtraApi } from './fire';
import { mkBox, shotGate, Z1 } from './shell';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { windNear } from '../ambience';
import { bakeProps, loadPack, placeProp } from '../props';
import { ceilingWithHoles, holeCeilingMat, skyHole } from '../skyhole';
import { CAP2, CAP3, CAP4, CAP6, ponteThrough } from '../plan';
import { BIB_ELE_Z, bibElevador } from './bibElevador';
import { museuDeVolta, type Peca } from './bibMuseu';
import { COLUNAS, CASAS, COVAS, FUROS, FOGO, PESO, abre, afunda, grade, luz, type NaCama } from '../mesaLuz';
import { cenaDoGiz } from './bibGiz';
import { T as Tr } from '../../i18n';
import { bat } from '../critters';
import { makeInscription } from '../inscription';

const AX = 6; // o Átrio: x ∈ [-6, 6]
const Z0 = -26;
const H = 13; // três andares
const WX = 11.5; // as alas vão até |x| = 11,5
const WH = 4.2; // pé-direito das alas
// as alas: [z0, z1] (a passagem do Átrio fica no meio, com 2 m de largura)
const WINGS = { pedras: [-11, -3], papel: [-21, -13], museu: [-11, -3], aula: [-21, -13] } as const;
const SKY: [number, number][] = [[3.4, -1.8]]; // o furo de luz (DESIGN.md §73, passo 4)
const TABLES_X = [-3.2, 0, 3.2];
const TABLES_Z = [-19, -13.5, -8]; // linha 0 = a do fundo (perto da porta e do escritório)
const tableAt = (i: number): [number, number] => [TABLES_X[i % 3], TABLES_Z[Math.floor(i / 3)]];
// O CAPÍTULO 2 NA BIBLIOTECA (só com `CAP2`; DESIGN.md §134.1): a sala 9 (A Volta à Biblioteca, o poço do elevador) fica colada na parede leste,
// além do canto vazio entre a Ala do Museu e a parede da frente. Dois vãos nessa parede: a PORTA NOVA no térreo (do patamar da s9; DOOR_BIB da
// planta, z local -0,05), que no capítulo 1 está fechada, e o VÃO ALTO na passarela de cima da direita (do alto da s9; z local -1,95), que passa
// a ser de andar: o chão dela fica rente ao alto da s9 (8,8 m acima do térreo) e ela vai até o fundo, por cima do escritório do Escrivão, onde
// ficam a cena do giz e a porta alta do Arquivo (s10). Os corredores entre a s9 e os dois vãos são do motor (`SPECIAL2` na planta).
const NOVA_Z = -0.05; // a porta nova, no térreo
const VAO_Z = -1.95; // o vão alto
const PASS_Y = 8.8; // o chão da passarela de cima (o alto da s9: +7,3 no mundo)
const PASS_X0 = AX - 1.4; // a passarela da direita: de x 4,6 até a parede
const RAIL_X = AX - 1.35; // o guarda-corpo dela
const ARQ_Z = -23.05; // a porta alta do Arquivo (s10), na parede leste, no fim da passarela da direita (DOOR_BIB2 da planta): o lugar fica livre

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// uma linha de glifos desenhada num canvas (para páginas e lombadas)
function glyphLine(g: CanvasRenderingContext2D, words: string[], x: number, y: number, size: number, color: string) {
  let cx = x;
  for (const w of words) {
    for (const gl of glyphsOf(w)) {
      drawGlyph(g, gl, cx, y, size, color);
      cx += size * 1.15;
    }
    cx += size * 0.5;
  }
}
export function buildBiblioteca(ctx: Ctx): Room {
  const kit = new Kit('crypt');
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const interactables: Interactable[] = [];
  const L = Z1 - Z0;
  const zm = (Z0 + Z1) / 2;
  // ══ o ÁTRIO ══
  kit.plane(AX * 2, L, lambert(floorTexture([(AX * 2) / T, L / T], 'crypt')), 0, 0, zm, -Math.PI / 2);
  // A PLANTA NOVA (DESIGN.md §73, passo 3): a Escadaria sai na passarela baixa da esquerda (pelo fundo) e dela uma ponte sai (pela frente) para as
  // salas do claustro. A passarela desce para a altura da saída da Escadaria e ganha um vão em arco em cada ponta. O caminho é da Escadaria
  // (motor: corredor de ligação com um trecho aberto); a Biblioteca só abre os vãos.
  const PONTE = !!ponteThrough('A Biblioteca');
  const WALK_Y = PONTE ? 3.875 : 4.6; // (o meio da laje: o topo fica a 4,0 m, a saída da Escadaria)
  const WALK_HOLE = { x: -(AX - 0.75), y: WALK_Y + 0.125, w: 1.3, h: 2.4 };
  const entrance = buildEntrance(kit, { x0: -AX, x1: AX, z: Z1, h: H, holes: PONTE ? [WALK_HOLE] : [] });
  const door = buildDoor(kit, { x0: -AX, x1: AX, z0: Z0, h: H, lamps: 1, connected: true, holes: PONTE ? [WALK_HOLE] : [] });
  door.setOpen(1);
  door.lampMats[0].color.setHex(0xff7a2e);
  boxes.push(mkBox(-1.25, 0, Z0, -0.95, 2.65, Z0 + 0.3), mkBox(0.95, 0, Z0, 1.25, 2.65, Z0 + 0.3));
  // o teto, com UM furo redondo de luz (DESIGN.md §73, passo 4: com o da Cisterna e o dos Banhos, a face 3 no mapa, a diagonal longa, e a
  // Biblioteca no meio): na frente, à direita de quem entra, a mais de 6 m das mesas (as mesas são as casas da constelação C-Bib: nenhuma
  // pode ganhar luz só dela) e sem tocar as passarelas (a luz desce rente ao parapeito)
  const HOLES = SKY;
  kit.group.add(ceilingWithHoles(-AX, AX, Z0, Z1, H, HOLES, holeCeilingMat(kit, 0.6)));
  for (const [hx, hz] of HOLES) skyHole(kit, hx, hz, H, { light: 34 });
  // as paredes do Átrio, com as passagens (2 m) para as alas. São de pedra COM ESPESSURA (30 cm, para o lado das alas): antes eram folhas de uma
  // face só, viradas para o Átrio, e de dentro de uma ala a parede sumia (via-se o Átrio através dela, com o batente da passagem boiando)
  const atrioWallM = kit.brick([1, 1], 0.95, 33);
  const WT = 0.3;
  const wall = (side: number, z0: number, z1: number, y0 = 0, h = H) => kit.box(WT, h, z1 - z0, atrioWallM, side * (AX + WT / 2), y0 + h / 2, (z0 + z1) / 2);
  for (const side of [-1, 1]) {
    const gaps = side < 0 ? [WINGS.pedras, WINGS.papel] : [WINGS.museu, WINGS.aula];
    const mids = gaps.map(([a, b]) => (a + b) / 2);
    const cuts = [Z0, ...mids.flatMap((m) => [m - 1, m + 1]).sort((a, b) => a - b), Z1];
    // (com o capítulo 2, o último trecho da parede leste, entre a Ala do Museu e a frente, é a parede da porta nova e do vão alto: mais abaixo;
    // e o primeiro, do fundo até a passagem da Sala de Aula, é a parede da porta alta do Arquivo, DESIGN.md §136: também mais abaixo)
    const novaSeg = (k: number) => CAP2 && side > 0 && k === cuts.length - 2;
    const arqSeg = (k: number) => (CAP2 && side > 0 && k === 0) || (CAP4 && side < 0 && k === 0); // (§271: no lado oeste, a porta do elevador da cidade)
    for (let k = 0; k < cuts.length - 1; k++) {
      if (novaSeg(k) || arqSeg(k)) continue;
      if (k % 2 === 0) wall(side, cuts[k], cuts[k + 1]);
      else wall(side, cuts[k], cuts[k + 1], 2.8, H - 2.8);
    }
    // (o dado bate nas paredes do Átrio, nas ombreiras e nas vergas das passagens, e o jogador nas ombreiras: DESIGN.md §124)
    const wx0 = side < 0 ? -AX - WT : AX;
    for (let k = 0; k < cuts.length - 1; k++) if (!arqSeg(k)) boxes.push(mkBox(wx0, k % 2 === 0 ? 0 : 2.8, cuts[k], wx0 + WT, H, cuts[k + 1]));
    for (const m of mids) {
      for (const z of [m - 1.1, m + 1.1]) {
        kit.box(0.4, 2.9, 0.3, kit.slab, side * (AX - 0.15), 1.45, z, false);
        kit.solid(new THREE.Box3(new THREE.Vector3(side < 0 ? -AX - 0.05 : AX - 0.35, 0, z - 0.15), new THREE.Vector3(side < 0 ? -AX + 0.35 : AX + 0.05, 2.9, z + 0.15)));
      }
      kit.box(0.4, 0.3, 2.5, kit.slab, side * (AX - 0.15), 2.95, m, false);
      boxes.push(mkBox(side < 0 ? -AX - 0.05 : AX - 0.35, 2.8, m - 1.25, side < 0 ? -AX + 0.35 : AX + 0.05, 3.1, m + 1.25));
    }
    // o Átrio (para o jogador): as paredes, menos as passagens
    for (let k = 0; k < cuts.length - 1; k += 2) if (!novaSeg(k) && !arqSeg(k)) rects.push(side < 0 ? [-AX - 0.4, cuts[k], -AX, cuts[k + 1]] : [AX, cuts[k], AX + 0.4, cuts[k + 1]]);
    // as passarelas dos andares de cima (vazias, sem acesso: as escadas desabaram). Com o capítulo 2, a de cima da direita é de andar (chega-se
    // nela pelo vão alto, do alto da s9): desce 12,5 cm, para o chão ficar rente ao alto da s9
    for (const y0 of [WALK_Y, 8.8]) {
      const y = CAP2 && side > 0 && y0 === 8.8 ? PASS_Y - 0.125 : y0;
      kit.box(1.4, 0.25, L, kit.slab, side * (AX - 0.7), y, zm, false);
      for (let z = Z0 + 1; z < Z1; z += 1.2) kit.box(0.06, 0.8, 0.06, lambert(null, 0x3a3430), side * (AX - 1.35), y + 0.5, z, false);
      kit.box(0.08, 0.06, L, lambert(null, 0x3a3430), side * (AX - 1.35), y + 0.9, zm, false);
    }
  }
  // ══ (capítulo 2) A PORTA NOVA E O VÃO ALTO, na parede leste (DESIGN.md §134.1) ══
  // A parede do último trecho (do fim da passagem do Museu à frente) é a de uma porta de sala: o mesmo tijolo do Átrio, com 30 cm; a porta é a de
  // sempre (o aro, a pedra-chave, a gema apagada e a laje com o glifo da porta), FECHADA no capítulo 1: é a promessa que o jogador vê ao passar e
  // a porta por onde ele volta do patamar da s9 (quem a abre é o motor, com o corredor de ligação; `__bibNova` só a abre no teste). O vão alto é
  // um furo em arco na mesma parede, com o chão rente à passarela, um aro de pedra lavrada do lado da passarela e a soleira.
  const ele = CAP4 ? bibElevador(kit, ctx, { AX, Z0, Z1: (WINGS.papel[0] + WINGS.papel[1]) / 2 - 1, H, WT, T, wallMat: atrioWallM, boxes }) : null; // (§271)
  if (CAP4) boxes.push(mkBox(-AX - WT, 0, BIB_ELE_Z + DW + 0.3, -AX, H, (WINGS.papel[0] + WINGS.papel[1]) / 2 - 1)); // (o dado bate na parede entre a porta do elevador e a Ala do Papel)
  let nova: ReturnType<typeof buildDoor> | null = null;
  let novaOpen = 0;
  const NOVA_Z0 = (WINGS.museu[0] + WINGS.museu[1]) / 2 + 1; // (-6: o fim da passagem da Ala do Museu)
  if (CAP2) {
    nova = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: true, wallMat: atrioWallM, uvScale: T, thick: WT, frame: { q: 3, x: AX, z: NOVA_Z, a: NOVA_Z0 - NOVA_Z, b: Z1 - NOVA_Z }, holes: [{ x: VAO_Z - NOVA_Z, y: PASS_Y, w: 2 * DW, h: ARCH_TOP }] });
    // o aro de um vão alto (a mesma forma do aro das portas: as ombreiras e o arco, 30 cm para dentro, sobre a passarela), a pedra-chave e a
    // soleira: o do vão para a s9 e o da porta alta do Arquivo (§136)
    const R2 = DW + 0.3;
    const aro = (zc: number) => {
      const g = new THREE.Group();
      g.position.set(AX, PASS_Y, zc);
      g.rotation.y = (3 * Math.PI) / 2;
      kit.group.add(g);
      const ring = new THREE.Shape();
      ring.moveTo(-R2, 0);
      ring.lineTo(-R2, DH);
      ring.absarc(0, DH, R2, Math.PI, 0, true);
      ring.lineTo(R2, 0);
      ring.lineTo(DW, 0);
      ring.lineTo(DW, DH);
      ring.absarc(0, DH, DW, 0, Math.PI, false);
      ring.lineTo(-DW, 0);
      ring.closePath();
      const rm = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }), kit.slab);
      g.add(rm);
      kit.surfaces.push(rm);
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.38, 0.34), kit.stone);
      key.position.set(0, ARCH_TOP + 0.15, 0.19);
      g.add(key);
      kit.surfaces.push(key);
      // a soleira (pedra lavrada, no chão do vão, na espessura da parede)
      kit.box(WT + 0.02, 0.04, 2 * DW, kit.slab, AX + WT / 2, PASS_Y + 0.02, zc, false);
      // (o dado bate no aro do vão: as ombreiras e o arco em três caixas)
      for (const s of [-1, 1]) boxes.push(mkBox(AX - 0.3, PASS_Y, zc + (s < 0 ? -R2 : DW), AX, PASS_Y + DH, zc + (s < 0 ? -DW : R2)));
      boxes.push(mkBox(AX - 0.3, PASS_Y + DH, zc - R2, AX, PASS_Y + ARCH_TOP + 0.34, zc + R2));
    };
    aro(VAO_Z);
    // A PORTA ALTA DO ARQUIVO (s10, §136): o trecho do fundo da parede leste (z -26 a -18) com um vão em arco na altura da passarela, o mesmo do
    // vão alto. A parede é uma peça só, com a espessura dela, e o vão furado (a forma deitada na parede: o x dela é -z, e a espessura vai para
    // fora, em +x)
    {
      const [za, zb] = [Z0, (WINGS.aula[0] + WINGS.aula[1]) / 2 - 1];
      const sh = new THREE.Shape();
      sh.moveTo(-zb, 0);
      sh.lineTo(-za, 0);
      sh.lineTo(-za, H);
      sh.lineTo(-zb, H);
      sh.closePath();
      const hole = new THREE.Path();
      const u = -ARQ_Z;
      hole.moveTo(u - DW, PASS_Y);
      hole.lineTo(u + DW, PASS_Y);
      hole.lineTo(u + DW, PASS_Y + DH);
      hole.absarc(u, PASS_Y + DH, DW, 0, Math.PI, false);
      hole.lineTo(u - DW, PASS_Y);
      sh.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: WT, bevelEnabled: false, curveSegments: 12 });
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / T, uv.getY(i) / T);
      const wm = new THREE.Mesh(geo, atrioWallM);
      wm.rotation.y = Math.PI / 2;
      wm.position.set(AX, 0, 0);
      kit.add(wm);
      // (o dado: a parede dos dois lados do vão, embaixo dele e em cima do arco)
      boxes.push(mkBox(AX, 0, za, AX + WT, H, ARQ_Z - DW), mkBox(AX, 0, ARQ_Z + DW, AX + WT, H, zb));
      boxes.push(mkBox(AX, 0, ARQ_Z - DW, AX + WT, PASS_Y, ARQ_Z + DW), mkBox(AX, PASS_Y + ARCH_TOP, ARQ_Z - DW, AX + WT, H, ARQ_Z + DW));
      // (o jogador: no térreo, a parede inteira; lá em cima, a parede menos o vão)
      rects.push([AX, za, AX + 0.4, zb, 3.5], [AX, za, AX + 0.4, ARQ_Z - DW, undefined, 3.5], [AX, ARQ_Z + DW, AX + 0.4, zb, undefined, 3.5]);
      rects.push([AX - 0.3, ARQ_Z - R2, AX, ARQ_Z - DW, PASS_Y + 3.5, PASS_Y], [AX - 0.3, ARQ_Z + DW, AX, ARQ_Z + R2, PASS_Y + 3.5, PASS_Y]);
    }
    aro(ARQ_Z);
    // (a arte, DESIGN.md §136.1) A PLACA DO ARQUIVO sem palavra: em cima do arco, uma prateleirinha de pedra lavrada com três tábuas em pé (as
    // tábuas que enchem o Arquivo lá dentro). É o que diferencia esta porta do vão alto da s9, igual a ela, a 21 m dali na mesma passarela
    {
      const sy = PASS_Y + ARCH_TOP + 0.62;
      kit.box(0.16, 0.08, 1.5, kit.slab, AX - 0.08, sy - 0.04, ARQ_Z, false);
      boxes.push(mkBox(AX - 0.16, sy - 0.08, ARQ_Z - 0.75, AX, sy, ARQ_Z + 0.75));
      for (const [dz, h, tilt] of [[-0.42, 0.44, 0], [0.02, 0.5, 0], [0.43, 0.4, 0.12]] as const) {
        const t = kit.box(0.06, h, 0.32, kit.slab, AX - 0.07, sy + h / 2, ARQ_Z + dz, false);
        t.rotation.x = tilt;
        boxes.push(mkBox(AX - 0.1, sy, ARQ_Z + dz - 0.18, AX - 0.04, sy + h, ARQ_Z + dz + 0.18));
      }
    }
    // a passarela de cima da direita é de andar: o dado pousa nela e bate no guarda-corpo
    boxes.push(mkBox(PASS_X0, PASS_Y - 0.25, Z0, AX, PASS_Y, Z1), mkBox(RAIL_X - 0.05, PASS_Y, Z0, RAIL_X + 0.05, PASS_Y + 0.95, Z1));
    // (para o jogador lá em cima: o guarda-corpo, a parede do fundo, as paredes de cima das passagens das alas da direita; quem está no térreo
    // passa embaixo de tudo isso)
    rects.push([RAIL_X - 0.08, Z0, RAIL_X + 0.08, Z1, PASS_Y + 1.1, PASS_Y], [PASS_X0 - 0.2, Z0 - 0.4, AX + 0.4, Z0, undefined, 3.5]);
    for (const [a, b] of [WINGS.museu, WINGS.aula]) rects.push([AX, (a + b) / 2 - 1, AX + 0.4, (a + b) / 2 + 1, undefined, 3.5]);
  }
  // o vão da parede leste nos retângulos (com a porta nova fechada ou aberta)
  const novaRects = (): Rect[] => {
    if (!CAP2) return [];
    const R2 = DW + 0.3;
    const r: Rect[] = [
      // no térreo: a parede dos dois lados da porta e as ombreiras do aro (que saem 30 cm), até 3,5 m
      [AX, NOVA_Z0, AX + 0.4, NOVA_Z - DW, 3.5],
      [AX, NOVA_Z + DW, AX + 0.4, Z1, 3.5],
      [AX - 0.3, NOVA_Z - R2, AX, NOVA_Z - DW, 3.5],
      [AX - 0.3, NOVA_Z + DW, AX, NOVA_Z + R2, 3.5],
      // lá em cima: a parede, menos o vão alto, e as ombreiras do aro dele, na passarela
      [AX, NOVA_Z0, AX + 0.4, VAO_Z - DW, undefined, 3.5],
      [AX, VAO_Z + DW, AX + 0.4, Z1, undefined, 3.5],
      [AX - 0.3, VAO_Z - R2, AX, VAO_Z - DW, PASS_Y + 3.5, PASS_Y],
      [AX - 0.3, VAO_Z + DW, AX, VAO_Z + R2, PASS_Y + 3.5, PASS_Y],
    ];
    if (novaOpen < 0.98) r.push([AX, NOVA_Z - DW, AX + 0.4, NOVA_Z + DW, 3.5]); // a laje fechada
    else r.push([AX, NOVA_Z - DW - 0.15, AX + CORRIDOR, NOVA_Z - DW, 3.5], [AX, NOVA_Z + DW, AX + CORRIDOR, NOVA_Z + DW + 0.15, 3.5]); // (o corredor de ligação continua até a s9, §135)
    return r;
  };
  // a porta nova abre quando o jogador vem do patamar da s9 (do lado de lá: no corredor dela), e fica aberta (§135); `__bibNova` abre no teste
  let novaWant = 0;
  const setNova = (v: number) => {
    novaOpen = v;
    nova?.setOpen(v);
    nova?.lampMats[0].color.setHex(v > 0.5 ? 0xff7a2e : LAMP_OFF);
  };
  // (docs/cap6/gema4.md) quem volta da outra metade do mundo com o Atravessar chega pela cabine, e não pelo lado da Balança Acesa: a porta já está aberta
  if (CAP6 && ctx.flag('atravessar')) setNova((novaWant = 1));
  if (import.meta.env.DEV && CAP2) (globalThis as Record<string, unknown>).__bibNova = (v: number) => ((novaWant = v), setNova(v));
  // a escada desabada (entulho num canto do fundo)
  // (§271: com o elevador da cidade, a porta dele fica nesse canto: o entulho foi empurrado para o lado)
  const ENTULHO: [number, number, number][] = CAP4 ? [[-5.25, -22.3, 0.4], [-4.55, -21.9, 0.3], [-5.4, -21.55, 0.25], [-4.2, -22.5, 0.2]] : [[-4.8, -24.5, 0.5], [-4.2, -23.8, 0.35], [-5.2, -23.5, 0.3], [-3.8, -24.8, 0.25]];
  for (const [x, z, s] of ENTULHO) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), kit.stone);
    m.position.set(x, s * 0.7, z);
    m.rotation.set(x, z, s * 4);
    kit.group.add(m);
    kit.solid(m, { pad: -0.04 }); // (o entulho é sólido: §124)
  }
  // um lance quebrado pendurado (com a passarela em uso, ele fica pendurado embaixo dela)
  if (PONTE) {
    const fl = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 3), kit.slab);
    fl.position.set(-5.0, 3.25, -23);
    fl.rotation.set(0.12, 0, -0.35);
    kit.add(fl, false);
  } else kit.box(1.6, 0.25, 3, kit.slab, -5.2, 4.2, -23, false);
  // ── as nove mesas de leitura, cada uma com uma lamparina; e quatro lamparinas de parede ──
  const torches: Torch[] = [];
  const cells: (number | null)[] = [];
  for (let i = 0; i < 9; i++) {
    const [x, z] = tableAt(i);
    kit.box(1.8, 0.08, 1.0, lambert(null, 0x5a3a26), x, 0.78, z);
    for (const [dx, dz] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) kit.box(0.08, 0.76, 0.08, lambert(null, 0x3a2618), x + dx, 0.38, z + dz, false);
    kit.box(0.5, 0.06, 0.36, lambert(null, 0xd8c8a0), x - 0.3, 0.84, z + 0.1, false); // um livro aberto
    boxes.push(mkBox(x - 0.9, 0, z - 0.5, x + 0.9, 0.82, z + 0.5));
    rects.push([x - 0.9, z - 0.5, x + 0.9, z + 0.5]);
    kit.contact(x, z, 2.2, 1.4);
    torches.push(makeTorch(kit, ctx, x + 0.55, 0.62, z - 0.2, 0, 1, 40, true));
    cells.push(i);
  }
  torches.push(makeTorch(kit, ctx, -AX + 0.1, 2.0, -1.5, 1, 0), makeTorch(kit, ctx, AX - 0.1, 2.0, -1.5, -1, 0), makeTorch(kit, ctx, -AX + 0.1, 2.0, CAP4 ? -20.7 : -23.5, 1, 0), makeTorch(kit, ctx, AX - 0.1, 2.0, -16.5, -1, 0));
  cells.push(null, null, null, null);
  const api = { kit, ctx, boxes } as unknown as FireExtraApi;
  const C = constellation(api, torches, cells, [0, 2, 7], [0, -16.2], [-1.8, 1.25, Z0 + 0.02, 0, 1], 'p14');
  interactables.push(C.niche.interactable);

  // ══ as ALAS (câmaras baixas ao lado do Átrio) ══
  // `torch`: onde fica a tocha da ala [x, z, nx] (sem: no meio da parede de fora). As alas do Papel e da Aula têm a tocha na parede do lado do
  // Átrio, longe dos livros e das lousas (antes ela ficava colada nas escritas; DESIGN.md §67)
  const wing = (side: number, z0: number, z1: number, seed: number, torch?: [number, number, number]) => {
    const x0 = side < 0 ? -WX : AX;
    const x1 = side < 0 ? -AX : WX;
    const w = x1 - x0;
    const l = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    kit.plane(w, l, lambert(floorTexture([w / T, l / T], 'crypt')), cx, 0, cz, -Math.PI / 2);
    kit.plane(w, l, kit.brick([w / T, l / T], 0.6, seed), cx, WH, cz, Math.PI / 2);
    kit.plane(l, WH, kit.brick([l / T, WH / T], 0.95, seed + 1), side * WX, WH / 2, cz, 0, side < 0 ? Math.PI / 2 : -Math.PI / 2);
    kit.plane(w, WH, kit.brick([w / T, WH / T], 0.95, seed + 2), cx, WH / 2, z0, 0, 0);
    kit.plane(w, WH, kit.brick([w / T, WH / T], 0.95, seed + 3), cx, WH / 2, z1, 0, Math.PI);
    // (com a altura delas: sem o 5º número, tapavam também o vão da passarela alta, e dela não se voltava à Balança Acesa)
    rects.push(side < 0 ? [-WX - 2, z0, -WX, z1, WH] : [WX, z0, WX + 2, z1, WH], [x0, z0 - 2, x1, z0, WH], [x0, z1, x1, z1 + 2, WH]);
    kit.aoSides(x0, x1, z0, z1, WH);
    if (torch) kit.torch(torch[0], 2.4, torch[1], torch[2], 0, seed, 0xffa860, 24);
    else kit.torch(side * (WX - 0.1), 2.4, cz, -side, 0, seed, 0xffa860, 24);
    return { x0, x1, z0, z1, cx, cz };
  };
  const inWing = (x: number, z: number) => {
    if (Math.abs(x) <= AX) return null;
    const sideW = x < 0 ? [WINGS.pedras, WINGS.papel] : [WINGS.museu, WINGS.aula];
    return sideW.find(([a, b]) => z >= a && z <= b) ?? null;
  };

  // ── A ALA DAS PEDRAS ──
  {
    const W = wing(-1, WINGS.pedras[0], WINGS.pedras[1], 71);
    // tábuas de pedra nas paredes: frases da lei, sempre com CONFIRMADO
    kit.inscribe({ words: ['condenado', 'ler', 'sentenca', 'conf'], x: W.cx, y: 2.3, z: W.z0 + 0.025, nx: 0, nz: 1, size: 0.3, age: 0.12, seed: 301, plaque: true });
    kit.inscribe({ words: ['escrivao', 'escrever', 'sentenca', 'conf'], x: W.cx, y: 1.5, z: W.z0 + 0.025, nx: 0, nz: 1, size: 0.3, age: 0.12, seed: 303, plaque: true });
    // a tábua do índice: «CONDENADO CRIME ?» (nem a Casa sabe qual foi o crime)
    kit.inscribe({ words: ['condenado', 'crime', 'perg'], x: W.cx, y: 2.0, z: W.z1 - 0.025, nx: 0, nz: -1, size: 0.34, age: 0.15, seed: 305, plaque: true });
    // murais com figura: ESCREVER, LER, ESCRIVÃO, SENTENÇA (a figura em cima, a palavra embaixo)
    // (§229: refeitos no traço do mural do Contador, `murais.ts`, cada um numa laje de 1,1 m com a faixa de dente de serra; as mesmas quatro
    // figuras, nos mesmos lugares)
    const murals: [MuralKind, number][] = [
      // (dois de cada lado da tocha da ala, a 1,6 m ou mais dela: antes a tocha ficava em cima do mural do Escrivão)
      ['escrever', -10.0],
      ['ler', -8.6],
      ['escrivao', -5.4],
      ['sentenca', -4.0],
    ];
    for (const [word, z] of murals) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(...muralSize(word)), new THREE.MeshLambertMaterial({ map: muralTex(word), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
      m.position.set(-WX + 0.02, 2.5, z);
      m.rotation.y = Math.PI / 2;
      kit.group.add(m);
      kit.inscribe({ words: [word], x: -WX + 0.025, y: 1.6, z, nx: 1, nz: 0, size: 0.32, age: 0.12, seed: 311 + Math.round(z * 3), frame: true });
    }
    // estantes de tábuas (blocos de pedra com riscos), uma de cada lado da passagem (no meio da ala, elas tapavam as placas das paredes do fundo)
    for (const z of [-9.6, -4.4]) {
      const ex = -7.5;
      kit.box(0.5, 2.2, 1.8, kit.stone, ex, 1.1, z);
      boxes.push(mkBox(ex - 0.25, 0, z - 0.9, ex + 0.25, 2.2, z + 0.9));
      rects.push([ex - 0.25, z - 0.9, ex + 0.25, z + 0.9]);
      for (let y = 0.5; y < 2.1; y += 0.45) kit.box(0.54, 0.05, 1.84, kit.slab, ex, y, z, false);
      kit.contact(ex, z, 0.9, 2.2);
    }
  }

  // ── (capítulo 3, DESIGN.md §223) A MESA DE LUZ: a gema da volta (`volta`), só com o capítulo 3 e depois do Eco ──
  // Uma cama de brasas de ferro de pé, 3 fileiras × 5 casas (cada casa cabe um dado); as três casas do meio de cada fileira são a grade 3 × 3 dos
  // glifos, e cinco delas têm FURO, no desenho de MAIS. No chão, debaixo dela, uma laje com três COVAS no desenho de MENOS. A cama arde enquanto o
  // dado de Fogo (ou o eco dele) está numa casa (a vigília do capítulo 3: sem ninguém, a brasa morre em ~1,6 s); acesa, a luz desce por todo furo
  // aberto e faz uma mancha no chão. O dado tapa o furo em que está (o corpo); o Peso afunda a plaquinha da casa e o furo passa para baixo do lábio
  // de pedra (o eco do Peso pesa e fecha; o eco do Fogo não tem corpo e não tapa). A luz só nas covas: o nicho da parede norte da ala abre.
  // Quem olha de quem chega do Átrio (para o oeste): a fileira de cima do glifo é a do fundo (−x) e a esquerda é o norte (+z).
  const MESA = CAP3;
  const ML = { x: -9.2, z: -7.0, cel: 0.5, top: 0.95 };
  const casaXZ = (casa: number): [number, number] => {
    const r = Math.floor(casa / COLUNAS);
    const c = casa % COLUNAS;
    return [ML.x + (r - 1) * ML.cel, ML.z + (2 - c) * ML.cel];
  };
  let mesaTampa: THREE.Mesh | null = null;
  const mesaG = new THREE.Group();
  mesaG.name = 'mesaLuz';
  mesaG.visible = false;
  const mesaBoxes: { b: Box; min: THREE.Vector3; max: THREE.Vector3 }[] = [];
  const mesaRects: Rect[] = [];
  const mesaSocks: { x: number; y: number; z: number; r: number; autoAim: boolean }[] = [];
  const plates: THREE.Mesh[] = [];
  const holes = new Map<number, THREE.Mesh>(); // (a casa → o disco escuro do furo, em cima da plaquinha)
  const spots = new Map<number, THREE.Mesh>(); // (a casa da grade → a mancha de luz no chão)
  let mesaFlame: THREE.Sprite | null = null;
  let mesaGlow: THREE.Sprite | null = null;
  let mesaLight: ReturnType<typeof kit.light> | null = null;
  let voltaNiche: ReturnType<typeof makeGemNiche> | null = null;
  // (a arte, cenógrafo, §223: a cama é de ferro batido com as plaquinhas rebitadas; as frestas entre elas guardam a brasa, que só aparece acesa)
  const plateTex = MESA ? mesaPlateTextures() : null;
  const plateM = new THREE.MeshLambertMaterial({ color: 0xffffff, map: plateTex?.map ?? null, emissive: 0xffffff, emissiveMap: plateTex?.glow ?? null, emissiveIntensity: 0 });
  const seamM = new THREE.MeshLambertMaterial({ color: 0x1c1614, emissive: 0xff4a14, emissiveIntensity: 0 }); // (a brasa nas frestas)
  // a mancha: o disco nítido do furo e um halo curto (o miolo tem o raio de sempre, 0,11 m); o feixe que desce do furo até ela
  const spotM = new THREE.MeshBasicMaterial({ color: 0xffc070, map: MESA ? mesaSpotTexture() : null, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const shaftM = new THREE.MeshBasicMaterial({ color: 0xffa850, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  let sparks: THREE.Points | null = null;
  const sparkP: { x: number; z: number; y: number; v: number }[] = [];
  if (MESA) {
    const ironM = lambert(null, 0x24232a);
    const footM = lambert(null, 0x5a5650); // (os calços de pedra dos pés)
    const piece = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      o.position.set(x, y, z);
      mesaG.add(o);
      return o;
    };
    // o que não se mexe vai junto, um desenho por material
    const still = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const fixo = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
      geo.translate(x, y, z);
      still.set(m, [...(still.get(m) ?? []), geo]);
    };
    const bx = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => fixo(new THREE.BoxGeometry(w, h, d), m, x, y, z);
    const hx = 1.5 * ML.cel + 0.06;
    const hz = 2.5 * ML.cel + 0.06;
    // a cama: o aro de ferro (as duas longarinas e as duas cabeceiras, encaixadas nelas) e as barras da grelha debaixo das frestas, em quatro pés
    // com calço de pedra. Tudo dentro da caixa de colisão de sempre (do alto da cama a 12 cm abaixo dele)
    for (const s of [-1, 1]) {
      bx(0.06, 0.13, 2 * hz, ironM, ML.x + s * (hx - 0.03), ML.top - 0.055, ML.z);
      bx(2 * hx - 0.1, 0.12, 0.054, ironM, ML.x, ML.top - 0.055, ML.z + s * (hz - 0.031));
    }
    for (const s of [-1, 1]) bx(0.05, 0.02, 2 * hz - 0.14, seamM, ML.x + s * ML.cel / 2, ML.top - 0.04, ML.z); // (as frestas entre as fileiras)
    for (const s of [-1.5, -0.5, 0.5, 1.5]) bx(2 * hx - 0.14, 0.02, 0.05, seamM, ML.x, ML.top - 0.035, ML.z + s * ML.cel); // (e entre as casas)
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const lx = ML.x + sx * (hx - 0.05);
      const lz = ML.z + sz * (hz - 0.05);
      bx(0.08, ML.top - 0.16, 0.08, ironM, lx, 0.06 + (ML.top - 0.16) / 2, lz);
      const lb = { min: new THREE.Vector3(lx - 0.04, 0, lz - 0.04), max: new THREE.Vector3(lx + 0.04, ML.top - 0.1, lz + 0.04) }; // (o dado bate nos pés)
      mesaBoxes.push({ b: lb, min: lb.min.clone(), max: lb.max.clone() });
      // o calço (pedra, rente à quina de fora da cama)
      const fx = ML.x + sx * (hx - 0.06);
      const fz = ML.z + sz * (hz - 0.06);
      bx(0.12, 0.1, 0.12, footM, fx, 0.06, fz);
      const fb = { min: new THREE.Vector3(fx - 0.06, 0, fz - 0.06), max: new THREE.Vector3(fx + 0.06, 0.11, fz + 0.06) };
      mesaBoxes.push({ b: fb, min: fb.min.clone(), max: fb.max.clone() });
    }
    const b = { min: new THREE.Vector3(ML.x - hx, ML.top - 0.12, ML.z - hz), max: new THREE.Vector3(ML.x + hx, ML.top, ML.z + hz) };
    mesaBoxes.push({ b, min: b.min.clone(), max: b.max.clone() });
    mesaRects.push([ML.x - hx, ML.z - hz, ML.x + hx, ML.z + hz]);
    // as plaquinhas (uma por casa) e os furos da cruz
    const holeM = new THREE.MeshBasicMaterial({ color: 0x050405 });
    const shaftH = ML.top - 0.06 - 0.03; // (o feixe: do fundo da grelha até a mancha)
    for (let casa = 0; casa < CASAS; casa++) {
      const [x, z] = casaXZ(casa);
      const pl = piece(ML.cel - 0.05, 0.04, ML.cel - 0.05, plateM, x, ML.top + 0.0, z);
      plates.push(pl);
      mesaSocks.push({ x, y: ML.top + 0.02, z, r: ML.cel / 2 - 0.02, autoAim: false });
      const g = grade(casa);
      if (g >= 0 && FUROS.includes(g)) {
        const h = new THREE.Mesh(new THREE.CircleGeometry(0.075, 10), holeM);
        h.rotation.x = -Math.PI / 2;
        h.position.set(x, ML.top + 0.021, z);
        mesaG.add(h);
        holes.set(casa, h);
        // a mancha no chão, embaixo do furo (o miolo nítido tem os 0,11 m de raio de sempre; o plano de 0,32 m leva o halo)
        const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), spotM);
        sp.rotation.x = -Math.PI / 2;
        sp.position.set(x, 0.03, z); // (por cima da cova)
        sp.renderOrder = 2;
        // o feixe: um cone fino de luz do furo até a mancha (filho dela: aparece e some junto com ela; o eixo local z da mancha é o alto do mundo)
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, shaftH, 10, 1, true).rotateX(Math.PI / 2), shaftM);
        sh.position.set(0, 0, shaftH / 2);
        sh.renderOrder = 3;
        sp.add(sh);
        mesaG.add(sp);
        spots.set(g, sp);
      }
    }
    // a laje do chão (pedra lavrada, mais larga que a cama: a mesa se assenta nela), com as três covas (o desenho de MENOS) embaixo dos furos do
    // meio: cada cova é uma bacia rasa, o fundo escuro e a borda talhada mais clara
    bx(2 * hx + 0.3, 0.022, 2 * hz + 0.3, lambert(null, 0x5e5a54), ML.x, 0.003 + 0.011, ML.z);
    const covaM = new THREE.MeshLambertMaterial({ color: 0x24221f });
    const rimM = new THREE.MeshLambertMaterial({ color: 0x8a847a });
    for (let casa = 0; casa < CASAS; casa++) {
      const g = grade(casa);
      if (!COVAS.includes(g)) continue;
      const [x, z] = casaXZ(casa);
      fixo(new THREE.CircleGeometry(0.12, 14).rotateX(-Math.PI / 2), covaM, x, 0.0275, z);
      fixo(new THREE.RingGeometry(0.12, 0.15, 14).rotateX(-Math.PI / 2), rimM, x, 0.027, z);
    }
    still.forEach((geos, m) => {
      const merged = mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)));
      if (merged) {
        const mm = new THREE.Mesh(merged, m);
        mm.name = 'mesaLuz-fixo';
        mesaG.add(mm);
      }
    });
    // as fagulhas que sobem da cama acesa (poucas, um desenho só)
    {
      const N = 10;
      const pos = new Float32Array(N * 3);
      let s = 4417;
      const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
      for (let k = 0; k < N; k++) sparkP.push({ x: ML.x + (rnd() - 0.5) * 1.4, z: ML.z + (rnd() - 0.5) * 2.4, y: rnd(), v: 0.35 + rnd() * 0.35 });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      sparks = new THREE.Points(geo, new THREE.PointsMaterial({ map: emberTexture(), color: 0xffd090, size: 0.08, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sparks.frustumCulled = false;
      sparks.visible = false;
      sparks.userData.noCollide = true; // (fagulhas: luz)
      mesaG.add(sparks);
    }
    // a chama (em cima de quem arde) e a luz da brasa
    mesaFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    mesaFlame.scale.set(0.34, 0.34, 1);
    mesaFlame.visible = false;
    mesaG.add(mesaFlame);
    mesaGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameGlowTexture(), color: 0xffa040, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    mesaGlow.scale.set(1.6, 1.6, 1);
    mesaGlow.position.set(ML.x, ML.top + 0.3, ML.z);
    mesaG.add(mesaGlow);
    mesaLight = kit.light(ML.x, ML.top + 0.6, ML.z, 0xff9a48, 0);
    mesaLight.range = 4;
    // o nicho da gema, na parede norte da ala (a do índice), longe das tábuas: só aparece com a mesa
    const nKids = kit.group.children.length;
    const nRects = kit.rects.length;
    const nBoxes = kit.boxes.length;
    voltaNiche = makeGemNiche(kit, ctx, -10.4, 1.25, WINGS.pedras[1], 0, -1, undefined, 'volta');
    for (const c of kit.group.children.slice(nKids)) mesaG.add(c);
    mesaRects.push(...(kit.rects.splice(nRects) as Rect[]));
    for (const nb of kit.boxes.splice(nBoxes)) mesaBoxes.push({ b: nb, min: nb.min.clone(), max: nb.max.clone() });
    interactables.push(voltaNiche.interactable);
    for (const mb of mesaBoxes) boxes.push(mb.b);
    kit.group.add(mesaG);
    // A TAMPA DA MIRA (§223): o Posicionar (G) só põe o dado numa SUPERFÍCIE da sala (`surfaces`); o tampo da mesa é uma, invisível, rente às
    // plaquinhas, e o dado assenta na casa mais perto (os encaixes). Sem a mesa (antes do Eco), ela fica longe: a mira nunca para numa mesa que não
    // existe. (Fica na lista de sempre e só muda de lugar: a lista de superfícies perto do jogador é montada pelo motor quando a sala entra.)
    mesaTampa = new THREE.Mesh(new THREE.PlaneGeometry(2 * hx, 2 * hz), new THREE.MeshBasicMaterial({ visible: false }));
    mesaTampa.rotation.x = -Math.PI / 2;
    mesaTampa.position.set(ML.x, -1000, ML.z);
    mesaTampa.userData.noCollide = true;
    mesaTampa.userData.noPlan = true;
    kit.group.add(mesaTampa);
    kit.surfaces.push(mesaTampa);
  }
  const LONGE = new THREE.Vector3(1e5, 1e5, 1e5);
  let mesaOn: boolean | null = null;
  const ligaMesa = (on: boolean) => {
    if (on === mesaOn) return;
    mesaOn = on;
    mesaG.visible = on;
    if (mesaTampa) {
      mesaTampa.position.y = on ? ML.top + 0.022 : -1000;
      mesaTampa.updateMatrixWorld();
    }
    for (const mb of mesaBoxes) {
      mb.b.min.copy(on ? mb.min : LONGE);
      mb.b.max.copy(on ? mb.max : LONGE);
    }
  };
  const mesaVisivel = () => MESA && ctx.flag('eco');
  ligaMesa(mesaVisivel());
  // quem está na cama: o dado parado (qualquer face) ou o eco, e em que casa
  const casaDe = (p: THREE.Vector3): number => {
    if (Math.abs(p.y - (ML.top + ctx.die.R)) > 0.3) return -1;
    const r = Math.round((p.x - ML.x) / ML.cel + 1);
    const c = Math.round(2 - (p.z - ML.z) / ML.cel);
    if (r < 0 || r > 2 || c < 0 || c >= COLUNAS) return -1;
    return r * COLUNAS + c;
  };
  let mesaK = 0; // (a brasa: 1 = acesa .. 0 = apagada; morre em ~1,6 s sem ninguém)
  let mesaArde = false;
  let voltaAberta = false;
  let pesoAntes = '';
  const mesaUpdate = (dt: number, t: number) => {
    if (!MESA) return;
    ligaMesa(mesaVisivel());
    if (!mesaOn) return;
    voltaNiche?.update(dt, t);
    const dc = ctx.die.state === 'rest' ? casaDe(ctx.die.pos) : -1;
    const ec = ctx.eco.here ? casaDe(ctx.eco.pos) : -1;
    const dado: NaCama | null = dc >= 0 ? { casa: dc, face: ctx.die.face } : null;
    const eco: NaCama | null = ec >= 0 ? { casa: ec, face: ctx.eco.face } : null;
    const arde = (dado?.face === FOGO) || (eco?.face === FOGO);
    if (arde && !mesaArde && mesaK < 0.02) ctx.sfx('spread');
    if (!arde && mesaArde) ctx.sfx('burnout', 'mesaLuz', new THREE.Vector3(ML.x, ML.top, ML.z));
    mesaArde = arde;
    mesaK = arde ? Math.min(1, mesaK + dt / 0.3) : Math.max(0, mesaK - dt / 1.6);
    // as plaquinhas que o Peso afunda (o furo some debaixo do lábio)
    const pesos = Array.from({ length: CASAS }, (_, c) => afunda(c, dado, eco)).map((v) => (v ? 1 : 0)).join('');
    if (pesos !== pesoAntes) {
      if (pesoAntes && pesos.includes('1') && pesos > pesoAntes) ctx.sfx('plate');
      pesoAntes = pesos;
    }
    for (let c = 0; c < CASAS; c++) {
      const down = pesos[c] === '1';
      plates[c].position.y = ML.top - (down ? 0.035 : 0);
      const h = holes.get(c);
      if (h) h.visible = !down;
    }
    plateM.emissiveIntensity = 0.5 * mesaK * (0.85 + 0.15 * Math.sin(t * 9.3));
    seamM.emissiveIntensity = 1.3 * mesaK * (0.8 + 0.2 * Math.sin(t * 6.1 + 1.3));
    // as fagulhas: sobem da cama enquanto ela arde, e somem com a brasa
    if (sparks) {
      sparks.visible = mesaK > 0.02;
      if (sparks.visible) {
        const pa = sparks.geometry.attributes.position as THREE.BufferAttribute;
        sparkP.forEach((q, k) => {
          q.y += dt * q.v;
          if (q.y > 1) q.y -= 1;
          pa.setXYZ(k, q.x + Math.sin(t * 2 + k) * 0.04, ML.top + 0.06 + q.y * 0.9, q.z);
        });
        pa.needsUpdate = true;
        (sparks.material as THREE.PointsMaterial).opacity = mesaK;
      }
    }
    // a luz desce pelos furos abertos: o mesmo cálculo da regra (com a brasa morrendo, a última luz que havia)
    const lit = luz(dado, eco);
    for (const [g, sp] of spots) sp.visible = mesaK > 0.02 && (lit.includes(g) || (!arde && lastLit.includes(g)));
    if (arde) lastLit = lit;
    spotM.opacity = 0.9 * mesaK;
    shaftM.opacity = 0.14 * mesaK;
    // a chama, em cima de quem arde (o dado ou o eco do Fogo)
    const src = dado?.face === FOGO ? dado : eco?.face === FOGO ? eco : lastSrc;
    if (arde) lastSrc = src;
    if (mesaFlame && mesaGlow && mesaLight) {
      mesaFlame.visible = mesaK > 0.02 && !!src;
      if (src) {
        const [fx, fz] = casaXZ(src.casa);
        mesaFlame.position.set(fx, ML.top + 0.55 + 0.1 * mesaK, fz);
        mesaFlame.scale.set(0.34 * Math.max(0.3, mesaK), 0.34 * Math.max(0.3, mesaK), 1);
      }
      mesaFlame.material.map = kit.frame(t * 8);
      mesaGlow.material.opacity = 0.25 * mesaK;
      mesaLight.intensity = 10 * mesaK * (0.9 + 0.1 * Math.sin(t * 7.3));
    }
    // A GEMA: a luz só nas covas, com a brasa inteira
    if (!voltaAberta && mesaK > 0.95 && abre(dado, eco)) {
      voltaAberta = true;
      voltaNiche?.open();
    }
    if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__mesaLuz = { on: mesaOn, dado, eco, luz: lit, k: +mesaK.toFixed(2), aberta: voltaAberta, pega: !!voltaNiche?.taken };
  };
  let lastLit: number[] = [];
  let lastSrc: NaCama | null = null;
  void PESO;

  // ── A ALA DO PAPEL: os livros que mentem ──
  let paperGem = false;
  const paperNiche = makeGemNiche(kit, ctx, -WX + 0.02, 1.25, -15.0, 1, 0, () => (paperGem = true), 'papel'); // (uma das 21 gemas: DESIGN.md §69)
  interactables.push(paperNiche.interactable);
  interface Book {
    kind: 'boato' | 'caderno' | 'pedra';
    cloth?: ReturnType<typeof makeCloth>;
    z: number;
  }
  const books: Book[] = [];
  {
    const W = wing(-1, WINGS.papel[0], WINGS.papel[1], 81, [-AX - 0.4, -19.6, -1]);
    // (as paredes dos lados têm estantes de livros de verdade: ver "os móveis", mais abaixo)
    void W;
    // a estante dos SEIS livros (parede do fundo da ala): três de boato, dois cadernos, um de pedra
    const order: Book['kind'][] = ['boato', 'caderno', 'boato', 'pedra', 'caderno', 'boato'];
    order.forEach((kind, k) => {
      const z = -19.2 + k * 0.85;
      if (kind === 'pedra') {
        kit.box(0.2, 0.9, 0.55, kit.slab, -WX + 0.12, 1.5, z);
        boxes.push(mkBox(-WX, 1.05, z - 0.275, -WX + 0.22, 1.95, z + 0.275)); // (o livro de pedra: o dado de Fogo bate nele, §124)
        kit.inscribe({ words: ['conf'], x: -WX + 0.225, y: 1.5, z, nx: 1, nz: 0, size: 0.22, age: 0.12, seed: 321 });
        books.push({ kind, z });
        return;
      }
      const cloth = makeCloth(kit, ctx, { x: -WX + 0.06, y: 1.5, z, nx: 1, nz: 0, words: kind === 'boato' ? ['livro'] : [], size: 0.22, color: kind === 'boato' ? '#6a2a2a' : '#c8b890', mark: kind === 'boato', key: `livro${k}`, secs: 1.6, wind: 0.15 }); // (§151: a ala é fechada: um ar bem fraco)
      books.push({ kind, cloth, z });
    });
    kit.box(0.3, 0.06, 5.4, kit.slab, -WX + 0.15, 0.98, -17, false); // a prateleira
    kit.solid(new THREE.Box3(new THREE.Vector3(-WX, 0.95, -19.7), new THREE.Vector3(-WX + 0.3, 1.01, -14.3))); // (§124: o dado e o jogador batem na prateleira)
  }
  let lostPage = false;

  // ── O MUSEU DOS NOMES ──
  let museu: ReturnType<typeof museuDeVolta> | null = null; // (só com o capítulo 4: as balanças, a folha p22 e a gema `museu`)
  {
    const W = wing(1, WINGS.museu[0], WINGS.museu[1], 91);
    // (Pedro, 18/12: «não dá para entender o que é»; antes eram caixas e um cone) AS PEÇAS NO TAMANHO DE MUSEU, feitas com o que o jogo já
    // mostra pelo caminho, para a palavra ligar à coisa que o jogador vê em outro lugar: o GIZ é o bastão de pedra-sabão da mão dele (as
    // mesmas texturas, com o pó branco na ponta), sobre uma lousinha; o DADO, de pedra com os pontos fundos, como o da Lousa; o SINO, o sino de
    // mão (o perfil dos sinos do capítulo 3), com o badalo; a CHAVE, de ferro grande, numa almofada; a PORTA, de tábuas com ferragens e
    // aldrava, no batente de pedra; o LIVRO, grosso, com lombada, miolo e fita; a MESA, com tampo, saia e pernas torneadas.
    const wood = lambert(null, 0x6a4a2e);
    const woodDk = lambert(null, 0x4a3220);
    const iron = lambert(null, 0x55555e);
    const frame = lambert(null, 0x6a645c); // (o batente da porta, pedra mais escura que a do dado)
    const bronze = new THREE.MeshLambertMaterial({ color: 0xb0803e, side: THREE.DoubleSide });
    const stone = lambert(null, 0xb8b2ac);
    const pipM = new THREE.MeshBasicMaterial({ color: 0x0a0808, fog: true });
    const lipM = new THREE.MeshBasicMaterial({ color: 0x7c766c, fog: true });
    const put = (m: THREE.Object3D, x: number, y: number, z: number) => {
      m.position.set(x, y, z);
      kit.group.add(m);
      return m;
    };
    const bell = (r: number, h: number) =>
      [[0.001, 0], [0.5, -0.02], [0.56, -0.12], [0.6, -0.42], [0.66, -0.66], [0.8, -0.84], [0.96, -0.95], [1.0, -1.0], [0.9, -0.99]].map(([u, v]) => new THREE.Vector2(u * r, v * h));
    const objs: [string, (x: number, y: number, z: number, f: number) => void][] = [
      ['porta', (x, y, z) => {
        kit.box(0.62, 0.04, 0.16, frame, x, y + 0.02, z, false); // a soleira
        for (const dx of [-0.27, 0.27]) kit.box(0.08, 0.8, 0.12, frame, x + dx, y + 0.44, z, false); // o batente
        kit.box(0.7, 0.1, 0.14, frame, x, y + 0.89, z, false); // a verga
        kit.box(0.1, 0.07, 0.15, lambert(null, 0x6e6860), x, y + 0.9, z, false); // a pedra do meio
        for (let i = 0; i < 3; i++) kit.box(0.148, 0.76, 0.05, i === 1 ? wood : woodDk, x - 0.152 + i * 0.152, y + 0.42, z, false); // as tábuas
        for (const yy of [0.2, 0.64]) kit.box(0.44, 0.04, 0.07, iron, x, y + yy, z, false); // as ferragens
        for (const sz of [-1, 1]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 6, 14), iron); // a aldrava, dos dois lados
          put(ring, x + 0.12, y + 0.4, z + sz * 0.045);
          kit.box(0.03, 0.03, 0.02, iron, x + 0.12, y + 0.45, z + sz * 0.035, false);
        }
      }],
      ['chave', (x, y, z) => {
        kit.box(0.5, 0.07, 0.3, lambert(null, 0x6e2230), x, y + 0.035, z, false); // a almofada
        const k = new THREE.Group();
        const bow = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 16), iron); // o anel
        bow.rotation.x = Math.PI / 2;
        bow.position.x = -0.15;
        k.add(bow);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.3, 8), iron); // a haste
        shaft.rotation.z = Math.PI / 2;
        shaft.position.x = 0.07;
        k.add(shaft);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 8), iron);
        collar.rotation.z = Math.PI / 2;
        collar.position.x = -0.055;
        k.add(collar);
        for (const [dx, w] of [[0.17, 0.035], [0.205, 0.028]] as [number, number][]) {
          const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.022, 0.085), iron); // os dentes
          t.position.set(dx, 0, 0.05);
          k.add(t);
        }
        k.rotation.y = 0.35;
        put(k, x + 0.02, y + 0.095, z);
      }],
      ['livro', (x, y, z) => {
        const b = new THREE.Group();
        const cover = lambert(null, 0x6a2a2a);
        const pages = lambert(null, 0xe0d0b0);
        const box = (w: number, h: number, d: number, m: THREE.Material, px: number, py: number, pz: number) => {
          const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
          o.position.set(px, py, pz);
          b.add(o);
        };
        box(0.38, 0.025, 0.28, cover, 0, 0.0125, 0); // a capa de baixo
        box(0.36, 0.08, 0.26, pages, 0.01, 0.065, 0); // o miolo
        box(0.38, 0.025, 0.28, cover, 0, 0.1175, 0); // a capa de cima
        box(0.03, 0.13, 0.28, lambert(null, 0x4e1c1c), -0.19, 0.065, 0); // a lombada
        for (const dz of [-0.09, 0.09]) box(0.035, 0.135, 0.022, lambert(null, 0x8a6a3a), -0.19, 0.065, dz); // os nervos da lombada
        box(0.02, 0.003, 0.1, lambert(null, 0xb0303a), 0.08, 0.131, 0.1); // a fita
        b.rotation.y = -0.3;
        put(b, x, y, z);
      }],
      ['mesa', (x, y, z) => {
        kit.box(0.56, 0.035, 0.38, wood, x, y + 0.4, z, false); // o tampo
        for (const dz of [0.15, -0.15]) kit.box(0.48, 0.07, 0.02, woodDk, x, y + 0.35, z + dz, false); // a saia
        for (const dx of [-0.22, 0.22]) kit.box(0.02, 0.07, 0.28, woodDk, x + dx, y + 0.35, z, false);
        for (const [dx, dz] of [[-0.22, -0.15], [0.22, -0.15], [-0.22, 0.15], [0.22, 0.15]]) {
          put(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.015, 0.36, 7), woodDk), x + dx, y + 0.18, z + dz); // as pernas torneadas
          put(new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 5), woodDk), x + dx, y + 0.26, z + dz);
        }
      }],
      ['sino', (x, y, z) => {
        put(new THREE.Mesh(new THREE.LatheGeometry(bell(0.15, 0.24), 14), bronze), x, y + 0.24, z);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.012, 5, 16), bronze); // a boca
        lip.rotation.x = Math.PI / 2;
        put(lip, x, y + 0.004, z);
        put(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), iron), x, y + 0.04, z); // o badalo
        put(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.15, 8), wood), x, y + 0.31, z); // o cabo
        put(new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), wood), x, y + 0.4, z);
      }],
      ['giz', (x, y, z) => {
        kit.box(0.44, 0.03, 0.3, lambert(null, 0x24282c), x, y + 0.017, z, false); // a lousinha
        kit.box(0.48, 0.02, 0.34, wood, x, y + 0.01, z, false); // a moldura dela
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.012), new THREE.MeshBasicMaterial({ color: 0xdcd8cc, fog: true })); // um risco
        line.rotation.set(-Math.PI / 2, 0, 0.4);
        put(line, x - 0.07, y + 0.0335, z + 0.05);
        const mats = [soapSideTexture(true), soapSideTexture(true), soapSideTexture(false), soapSideTexture(false), soapTipTexture(true), soapTipTexture(false)].map(
          (map) => new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.3 }),
        );
        const stick = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.38), mats); // o bastão de pedra-sabão, deitado na diagonal, a ponta de
        stick.rotation.set(0.18, 0.7, 0); // escrever (com o pó branco) erguida para quem olha
        put(stick, x + 0.03, y + 0.1, z - 0.01);
      }],
      ['dado', (x, y, z) => {
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), stone);
        const pip = (n: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, cells: number[]) => {
          for (const c of cells) {
            const at = n.clone().multiplyScalar(0.151).addScaledVector(u, ((c % 3) - 1) * 0.085).addScaledVector(v, (1 - Math.floor(c / 3)) * 0.085);
            for (const [r, m, kk] of [[0.03, lipM, 0], [0.022, pipM, 0.002]] as [number, THREE.Material, number][]) {
              const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 12), m);
              disc.position.copy(at).addScaledVector(n, kk);
              disc.lookAt(at.clone().add(n));
              d.add(disc);
            }
          }
        };
        const X = new THREE.Vector3(1, 0, 0);
        const Y = new THREE.Vector3(0, 1, 0);
        const Z = new THREE.Vector3(0, 0, 1);
        pip(Y, X, Z.clone().negate(), [0, 4, 8]); // TRÊS em cima
        pip(Y.clone().negate(), X, Z, [0, 2, 3, 5, 6, 8]); // (SEIS embaixo)
        pip(Z, X, Y, [4]); // UM de um lado
        pip(Z.clone().negate(), X, Y, [0, 2, 4, 6, 8]); // CINCO do outro
        pip(X, Z.clone().negate(), Y, [0, 8]); // DOIS
        pip(X.clone().negate(), Z, Y, [0, 2, 6, 8]); // QUATRO
        d.rotation.set(0, 0.4, 0);
        put(d, x, y + 0.15, z);
      }],
      ['', () => {}], // o pedestal vazio: fica vazio o jogo todo (a outra CHAVE é a dela; HISTORIA.md, o Museu)
    ];
    const pecas: Peca[] = [];
    objs.forEach(([name, place], k) => {
      const row = k < 4 ? 0 : 1;
      const x = 7.4 + (k % 4) * 1.2;
      const z = row === 0 ? W.z0 + 1.2 : W.z1 - 1.2;
      if (CAP4) {
        // (os mesmos pedestais, nos mesmos lugares, com as mesmas peças e nomes: o desenho e as caixas são do bibMuseu.ts)
        rects.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]);
        const s = row === 0 ? 1 : -1;
        pecas.push({ nome: name, x, z, s, poe: (px, py, pz) => place(px, py, pz, s) });
        return;
      }
      kit.box(0.6, 0.9, 0.6, kit.slab, x, 0.45, z);
      boxes.push(mkBox(x - 0.3, 0, z - 0.3, x + 0.3, 0.9, z + 0.3));
      rects.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]);
      const n0 = kit.group.children.length;
      place(x, 0.9, z, row === 0 ? 1 : -1);
      // (a peça exposta segura o dado: a caixa dela, em cima do pedestal; §124)
      const pb = new THREE.Box3();
      for (const c of kit.group.children.slice(n0)) pb.union(new THREE.Box3().setFromObject(c));
      if (!pb.isEmpty()) kit.solid(pb, { rect: false });
      if (name) kit.lightPool(x, z, 0.5, 0.905, 0xffc070); // (o pedestal com a peça ganha uma poça de luz quente; depois da caixa: a poça não é sólida)
      const label = name || 'sino';
      if (name) kit.inscribe({ words: [label], x, y: 0.5, z: z + (row === 0 ? 0.305 : -0.305), nx: 0, nz: row === 0 ? 1 : -1, size: 0.26, age: 0.12, seed: 331 + k, frame: true });
      else kit.inscribe({ words: ['chave'], x, y: 0.5, z: z - 0.305, nx: 0, nz: -1, size: 0.26, age: 0.5, seed: 339, frame: true }); // só o nome, sem o objeto
    });
    if (CAP4) {
      museu = museuDeVolta(kit, ctx, { pecas, boxes, WX, Z0: W.z0, cx: W.cx });
      interactables.push(...museu.interactables);
    }
  }

  // ── O ACHADO DE VOCÊ (pedido do Pedro, DESIGN.md §113) ──
  // A última peça do Museu não está num pedestal: é uma laje no chão com duas pegadas talhadas, de frente para o Átrio, e o nome talhado no
  // chão na frente dela, como os rótulos dos pedestais. A peça exposta é quem pisa ali. Na 1ª vez que o jogador pisa nas pegadas, o dado da mão
  // diz VOCÊ (um balão). Ensina VOCÊ antes da linha 1 da acusação, no altar do Tribunal.
  const YOU = { x: 10.3, z: -7 };
  let youSaid = false;
  {
    // (§229, a passada de legibilidade: as pegadas eram duas manchas escuras de 20 cm numa laje fina. Agora têm o tamanho de museu (36 cm), a
    // forma de pé (o calcanhar, o arco de dentro, a planta larga, os cinco dedos soltos), o talho com a beira de baixo pegando luz, a pedra
    // polida e mais clara em volta, de tanto pisarem, e uma poça de luz quente como a dos pedestais. O lugar e o gatilho não mudam.)
    const feet = canvasTex(96, 96, (g) => {
      g.clearRect(0, 0, 96, 96);
      // a pedra gasta em volta das pegadas (pontilhada, mais densa no meio)
      for (let y = 0; y < 96; y++)
        for (let x = 0; x < 96; x++) {
          const d = Math.hypot((x - 48) / 40, (y - 50) / 44);
          if (d < 1 && ((x * 7 + y * 13) % 11) / 11 > d * d * 1.15) {
            g.fillStyle = 'rgba(216, 204, 184, 0.16)';
            g.fillRect(x, y, 1, 1);
          }
        }
      // uma pegada de pé descalço, os dedos para cima (o Átrio, depois de girada a laje); `flip` = -1 o pé esquerdo
      const foot = (cx: number, flip: number, dy: number) => {
        const shape = (ox: number, oy: number) => {
          g.beginPath();
          g.ellipse(cx + ox, 74 + dy + oy, 7, 9, 0, 0, Math.PI * 2); // o calcanhar
          g.fill();
          g.beginPath();
          g.ellipse(cx + flip * 2.2 + ox, 58 + dy + oy, 5.4, 10, flip * -0.1, 0, Math.PI * 2); // o meio do pé (estreito: o arco fica do lado de dentro)
          g.fill();
          g.beginPath();
          g.ellipse(cx + flip * 0.8 + ox, 43 + dy + oy, 9.4, 8.6, flip * 0.12, 0, Math.PI * 2); // a planta
          g.fill();
          // os dedos: o dedão do lado de dentro, grande; os outros diminuem para fora
          [[-6.6, 30, 4.3, 5.2], [0.2, 27.6, 3, 3.6], [5.2, 29.4, 2.7, 3.2], [9.2, 32.6, 2.4, 2.8], [12, 37, 2.1, 2.4]].forEach(([dx, y, rx, ry]) => {
            g.beginPath();
            g.ellipse(cx + dx * flip + ox, y + dy + oy, rx, ry, 0, 0, Math.PI * 2);
            g.fill();
          });
        };
        g.fillStyle = 'rgba(236, 226, 204, 0.55)'; // a beira de baixo do talho, que pega a luz
        shape(0.8, 1.6);
        g.fillStyle = 'rgba(16, 12, 11, 0.9)'; // o fundo do talho
        shape(0, 0);
      };
      foot(32, -1, 1);
      foot(64, 1, -1);
    });
    feet.generateMipmaps = false;
    kit.box(1.04, 0.04, 1.04, kit.slab, YOU.x, 0.02, YOU.z, false);
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96), new THREE.MeshLambertMaterial({ map: feet, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    fm.rotation.set(-Math.PI / 2, 0, Math.PI / 2); // (os dedos para -x: quem pisa olha o Átrio)
    fm.position.set(YOU.x, 0.042, YOU.z);
    kit.group.add(fm);
    kit.lightPool(YOU.x, YOU.z, 0.62, 0.045, 0xffc070).opacity = 0.2; // (a luz de peça de museu, como nos pedestais)
    // o nome, talhado no chão na frente da laje, de pé para quem chega do Átrio (o alto da palavra aponta para a laje)
    const g = new THREE.Group();
    g.position.set(YOU.x - 0.75, 0.012, YOU.z);
    g.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ');
    kit.group.add(g);
    const ins = makeInscription(g, { words: ['voce'], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.3, age: 0.12, seed: 347, frame: true }, []);
    ins.center.set(YOU.x - 0.75, 0.02, YOU.z);
    ins.normal.set(0, 1, 0);
    kit.inscriptions.push(ins);
  }

  // ── A SALA DE AULA: três lousas e o mural de encaixe ──
  const aula: { board: ReturnType<typeof makeWallBoard>; want: string; done: boolean; locked: () => boolean; mural: THREE.MeshLambertMaterial }[] = [];
  let aulaGem = false;
  // o nicho da Aula: na parede do lado do Átrio, de frente para a lousa (c) que o abre (antes ele ficava no MESMO lugar da lousa, por cima dela)
  const aulaNiche = makeGemNiche(kit, ctx, AX + 0.32, 1.25, -14.4, 1, 0, () => (aulaGem = true), 'p15'); // (era uma gema; agora uma folha dela: DESIGN.md §69)
  interactables.push(aulaNiche.interactable);
  {
    const W = wing(1, WINGS.aula[0], WINGS.aula[1], 101, [AX + 0.4, -19.6, 1]);
    // bancos
    for (const z of [-18.5, -15.5]) {
      kit.box(3.2, 0.45, 0.5, kit.slab, 8.6, 0.225, z);
      boxes.push(mkBox(7, 0, z - 0.25, 10.2, 0.45, z + 0.25));
      rects.push([7, z - 0.25, 10.2, z + 0.25, 0.45]);
    }
    // (§229: os três desenhos refeitos no traço do mural do Contador, `murais.ts`, `aula0`..`aula2`: as mesmas contagens e a mesma ordem)
    const exercises: [string[], string, () => boolean][] = [
      [['acender', null as unknown as string, 'brasa'], 'n4', () => false],
      [[null as unknown as string, 'antes', 'n1'], 'n2', () => false],
      [['pequeno', 'igual', null as unknown as string], 'n4', () => !diaryStore.get().seen.igual],
    ];
    exercises.forEach(([words, want, locked], k) => {
      const z = -19.6 + k * 2.6;
      const mat = new THREE.MeshLambertMaterial({ map: muralTex((['aula0', 'aula1', 'aula2'] as const)[k]), transparent: true, alphaTest: 0.05, emissive: 0xffffff, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), mat); // (§229: de 1,2 × 0,8 para 1,5 × 1,0 m, com a mesma beirada de baixo: lá no alto, o desenho pequeno não se lia)
      mm.position.set(WX - 0.02, 3.0, z);
      mm.rotation.y = -Math.PI / 2;
      kit.group.add(mm);
      kit.inscribe({ words: words.map((w) => w ?? null) as string[], x: WX - 0.025, y: 2.25, z, nx: -1, nz: 0, size: 0.22, age: 0.15, seed: 351 + k });
      const board = makeWallBoard(kit, ctx, { x: WX - 0.02, y: 1.3, z, nx: -1, nz: 0, step: 0.24, key: `aula${k}`, cold: k === 2, painel: true }); // (§184, ?painel=1: a (a) e a (b); a (c), fria, nunca)
      aula.push({ board, want, done: false, locked, mural: mat });
    });
    void W;
  }
  // o mural de encaixe: quatro desenhos (porta, livro, chave, sino) e quatro blocos com glifos para trocar de lugar (E num, E noutro)
  const SLOT_WORDS = ['porta', 'livro', 'chave', 'sino'];
  const blocks = ['sino', 'porta', 'livro', 'chave']; // embaralhados
  let pick = -1;
  let encaixeDone = false;
  const blockIns: ReturnType<typeof kit.inscribe>[] = [];
  const blockMeshes: THREE.Mesh[] = [];
  const BZ = WINGS.aula[1] - 0.02;
  kit.solid(new THREE.Box3(new THREE.Vector3(6.9, 1.45, BZ - 0.3), new THREE.Vector3(10.95, 1.85, BZ + 0.02))); // (os blocos trocáveis, puxados ou não: §124)
  {
    SLOT_WORDS.forEach((w, k) => {
      const x = 7.2 + k * 1.15;
      // (§229: os quatro desenhos refeitos no traço do mural do Contador, `murais.ts`: a porta, o livro, a chave e o sino, como as peças do Museu)
      const tex = muralTex(w as MuralKind);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.05 })); // (§229: de 0,7 para 0,9 m)
      m.position.set(x, 2.65, BZ);
      m.rotation.y = Math.PI;
      kit.group.add(m);
      // o bloco embaixo do desenho (pedra com o glifo; trocável)
      const bm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.4, 0.14), kit.slab);
      bm.position.set(x, 1.65, BZ - 0.07);
      kit.group.add(bm);
      blockMeshes.push(bm);
      const ins = kit.inscribe({ words: [blocks[k]], x, y: 1.65, z: BZ - 0.145, nx: 0, nz: -1, size: 0.26, age: 0.1, seed: 361 + k });
      blockIns.push(ins);
      interactables.push({
        pos: new THREE.Vector3(x, 1.65, BZ - 0.3),
        r: 1.5,
        label: Tr('Mover o bloco', 'Move the block', 'Mover el bloque'),
        enabled: () => !encaixeDone,
        use: () => {
          if (pick < 0) {
            pick = k;
            bm.position.z = BZ - 0.22;
            ctx.sfx('plate');
            return;
          }
          if (pick !== k) {
            [blocks[pick], blocks[k]] = [blocks[k], blocks[pick]];
            ctx.sfx('plate');
          }
          blockMeshes[pick].position.z = BZ - 0.07;
          pick = -1;
          refreshBlocks(); // redesenha os glifos dos blocos
          if (blocks.every((b, j) => b === SLOT_WORDS[j])) {
            encaixeDone = true;
            ctx.sfx('piece');
            aulaNicheOpen();
          }
        },
      });
    });
  }
  // (os glifos dos blocos são refeitos a cada troca: cada inscrição fica num grupo próprio)
  const blockGroups: THREE.Group[] = [];
  const refreshBlocks = () => {
    for (const g of blockGroups) g.removeFromParent();
    blockGroups.length = 0;
    blockIns.forEach((bi) => bi.panels.forEach((p) => (p.mesh.visible = false)));
    blocks.forEach((w, k) => {
      const g = new THREE.Group();
      kit.group.add(g);
      blockGroups.push(g);
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 48;
      const cg = c.getContext('2d')!;
      glyphLine(cg, [w], 32 - (glyphsOf(w).length - 1) * 14, 24, 24, '#2a2420');
      const t = new THREE.CanvasTexture(c);
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.375), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.2 }));
      m.position.set(7.2 + k * 1.15, 1.65, BZ - 0.146);
      m.rotation.y = Math.PI;
      g.add(m);
      // a escrita do bloco passa a ser a NOVA (o caderno, a etiqueta da mira e a tira leem a palavra que está ali agora; DESIGN.md §101)
      const bi = blockIns[k];
      const p0 = bi?.panels[0];
      if (p0) {
        p0.mesh = m as unknown as typeof p0.mesh;
        p0.id = w;
        bi.words = [w];
      }
    });
  };
  let aulaOpens = 0;
  const aulaNicheOpen = () => {
    aulaOpens++;
    if (aulaOpens === 1) aulaNiche.open();
  };

  // ══ O ESCRITÓRIO DO ESCRIVÃO (fundo, à direita; visto pela grade) ══
  const OX0 = 2.2;
  const OX1 = AX;
  const OZ0 = Z0;
  const OZ1 = -22.4;
  {
    // as paredes do escritório (um cubículo no canto do Átrio) e a grade
    kit.box(0.3, 3.6, OZ1 - OZ0, kit.stone, OX0, 1.8, (OZ0 + OZ1) / 2);
    kit.box(OX1 - OX0, 1.0, 0.3, kit.stone, (OX0 + OX1) / 2, 3.1, OZ1);
    kit.box(OX1 - OX0 + 0.3, 0.2, OZ1 - OZ0, kit.slab, (OX0 + OX1) / 2, 3.7, (OZ0 + OZ1) / 2, false);
    const iron = lambert(null, 0x24222a);
    for (let x = OX0 + 0.25; x < OX1; x += 0.22) kit.box(0.04, 2.6, 0.04, iron, x, 1.3, OZ1, false);
    kit.box(OX1 - OX0, 0.06, 0.06, iron, (OX0 + OX1) / 2, 1.4, OZ1, false);
    boxes.push(mkBox(OX0 - 0.15, 0, OZ0, OX0 + 0.15, 3.6, OZ1), mkBox(OX0, 0, OZ1 - 0.15, OX1, 3.6, OZ1 + 0.15));
    rects.push([OX0 - 0.15, OZ0, OX0 + 0.15, OZ1], CAP2 ? [OX0, OZ1 - 0.15, OX1, OZ1 + 0.15, 3.6] : [OX0, OZ1 - 0.15, OX1, OZ1 + 0.15]); // (a parede da grade passa embaixo da passarela de cima)
  }
  // a mesa, virada para a cadeira do outro lado (o jogador vê a página de cabeça para baixo)
  const DX = 4.1;
  const DZ = -23.5;
  kit.box(1.4, 0.08, 0.8, lambert(null, 0x4a2e1e), DX, 0.8, DZ, false);
  for (const [dx, dz] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) kit.box(0.07, 0.78, 0.07, lambert(null, 0x3a2418), DX + dx, 0.39, DZ + dz, false);
  kit.box(0.5, 0.06, 0.5, lambert(null, 0x3a2418), DX, 0.5, DZ - 0.75, false); // a cadeira (do outro lado)
  kit.box(0.5, 0.7, 0.06, lambert(null, 0x3a2418), DX, 0.88, DZ - 1.0, false);
  // (atrás da grade, mas sólidos mesmo assim: a mesa, a cadeira, a estante dele e o candelabro; §124)
  kit.solid(new THREE.Box3(new THREE.Vector3(DX - 0.7, 0, DZ - 1.05), new THREE.Vector3(DX + 0.7, 1.25, DZ + 0.4)));
  kit.solid(new THREE.Box3(new THREE.Vector3(DX + 0.15, 0, Z0), new THREE.Vector3(DX + 1.05, 1.45, Z0 + 0.5)));
  kit.solid(new THREE.Box3(new THREE.Vector3(2.4, 0, -25.8), new THREE.Vector3(3.2, 1.75, -25.2)));
  // a página: escrita do lado dele (PEGAR em cima; BRASEIRO DOIS embaixo) e girada 180° para o jogador
  const pageTex = canvasTex(96, 72, (g) => {
    g.fillStyle = '#e0d4b4';
    g.fillRect(0, 0, 96, 72);
    g.save();
    g.translate(96, 72);
    g.rotate(Math.PI);
    glyphLine(g, ['pegar'], 48, 22, 26, '#2a2018');
    glyphLine(g, ['brasa', 'n2'], 26, 54, 16, '#4a3a2a');
    g.restore();
  });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), new THREE.MeshLambertMaterial({ map: pageTex }));
  page.rotation.x = -Math.PI / 2;
  page.position.set(DX, 0.845, DZ + 0.05);
  kit.group.add(page);
  const deskChalk = kit.box(0.08, 0.025, 0.025, lambert(null, 0xe8e4d8), DX + 0.4, 0.85, DZ + 0.1, false); // o toco de giz
  if (CAP2) deskChalk.userData.merge = false; // (com o capítulo 2 ele some da mesa depois da cena do giz: fica fora do lote)
  const lampLight = kit.light(DX - 0.5, 1.4, DZ, 0xffb060, 14);
  const lampFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  lampFlame.scale.set(0.16, 0.16, 1);
  lampFlame.position.set(DX - 0.55, 1.05, DZ);
  kit.group.add(lampFlame);
  kit.box(0.1, 0.18, 0.1, lambert(null, 0x8a6a3a), DX - 0.55, 0.92, DZ, false);
  // (o animado, com a roupa com peso, DESIGN.md §114)
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.position.set(DX + 0.6, 0, Z0 + 0.9);
  scribe.group.rotation.y = Math.PI; // de costas para o jogador: escreve numa estante junto à parede do fundo
  kit.box(0.9, 1.2, 0.4, lambert(null, 0x3a2418), DX + 0.6, 0.6, Z0 + 0.3, false); // a estante onde ele escreve
  scribe.group.scale.setScalar(0.92);
  kit.group.add(scribe.group);
  let scribeGone = false;
  let scribeThink = 0; // (o pensamento de quando ele some: conta meio segundo)
  // ══ (capítulo 2) A CENA DO GIZ, no 2º andar (DESIGN.md §135, `bibGiz.ts`) ══
  const giz = CAP2
    ? cenaDoGiz(kit, ctx, {
        AX, Z0, Z1, PASS_Y, PASS_X0, VAO_Z, ARQ_Z, boxes, rects,
        onShow: () => {
          // (o Escrivão do escritório, o do capítulo 1, não pode estar em dois lugares)
          scribeGone = true;
          scribe.group.visible = false;
          lampFlame.visible = false;
          lampLight.intensity = 0;
        },
      })
    : null;
  if (giz) interactables.push(giz.interactable);
  if (import.meta.env.DEV && giz) (globalThis as Record<string, unknown>).__giz = giz.state;

  // ══ OS MÓVEIS (DESIGN.md §71): estantes com livros, atris, livros nas mesas; velas e candelabro só no escritório, atrás da grade e APAGADOS ══
  // Nada disso é de puzzle, e nada imita o que é: nenhuma chama nova no Átrio, na Aula ou na Ala do Papel (lá, acender é o puzzle: as lamparinas
  // da constelação, as lousas, os livros que queimam); toda mesa recebe um objeto (nenhuma se destaca: as mesas são as casas da constelação);
  // as estantes ficam longe das lamparinas de parede, dos livros que mentem, do nicho e das passagens.
  {
    const placed: THREE.Object3D[] = [];
    const put = (n: string, x: number, y: number, z: number, ry = 0, h?: number) => {
      const o = placeProp(kit.group, 'bib', n, x, y, z, ry, h);
      placed.push(o);
      return o;
    };
    const SH = 1.9; // as estantes: 1,9 m de altura (e quase isso de largura), com o fundo achatado para 45 cm (o modelo tem 70)
    const SD = 0.45;
    let sk = 0;
    // uma estante encostada numa parede: (x, z) = o meio da face encostada; (nx, nz) = para onde ela olha
    const shelf = (x: number, z: number, nx: number, nz: number) => {
      const o = put(`Estante_Livros_${(sk++ % 4) + 1}`, x + nx * (SD / 2), 0, z + nz * (SD / 2), Math.atan2(nx, nz), SH);
      o.scale.z = SD / 0.7;
      const hw = 0.95;
      const [x0, x1, z0, z1] = nz !== 0 ? [x - hw, x + hw, Math.min(z, z + nz * SD), Math.max(z, z + nz * SD)] : [Math.min(x, x + nx * SD), Math.max(x, x + nx * SD), z - hw, z + hw];
      boxes.push(mkBox(x0, 0, z0, x1, SH, z1));
      rects.push(CAP2 ? [x0, z0, x1, z1, SH] : [x0, z0, x1, z1]); // (com a passarela de cima andável, a estante tem altura: não barra quem anda lá em cima)
      kit.contact((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) * 1.2, (z1 - z0) * 1.6);
    };
    // a Ala do Papel: duas estantes em cada parede dos lados (a do fundo é a dos seis livros e do nicho)
    for (const x of [-10.15, -7.4]) {
      shelf(x, WINGS.papel[0], 0, 1);
      shelf(x, WINGS.papel[1], 0, -1);
    }
    // o Átrio: dois pares de estantes em cada parede, entre as passagens, com um atril no meio (embaixo da tocha alta da esquerda)
    for (const side of [-1, 1]) {
      for (const z of [-13.3, -9.7]) shelf(side * AX, z, -side, 0);
      put('BookStand', side * (AX - 0.75), 0, -11.5, Math.atan2(-side, 0));
      boxes.push(mkBox(side * (AX - 0.75) - 0.26, 0, -11.76, side * (AX - 0.75) + 0.26, 1.3, -11.24));
      rects.push(CAP2 ? [side * (AX - 0.75) - 0.26, -11.76, side * (AX - 0.75) + 0.26, -11.24, 1.3] : [side * (AX - 0.75) - 0.26, -11.76, side * (AX - 0.75) + 0.26, -11.24]);
    }
    // as mesas de leitura: um objeto em cada uma, na ponta longe da lamparina (nenhuma se destaca)
    const onTable = ['Book_Stack_1', 'Scroll_2', 'Book_7'];
    for (let i = 0; i < 9; i++) {
      const [x, z] = tableAt(i);
      put(onTable[(i * 2 + Math.floor(i / 3)) % 3], x - 0.66, 0.82, z - 0.26, ((i * 37) % 11) * 0.25 - 1.2);
      boxes.push(mkBox(x - 0.84, 0.82, z - 0.44, x - 0.48, 1.04, z - 0.08)); // (o livro ou o rolo na mesa: o dado bate nele, §124)
    }
    // o escritório do Escrivão (atrás da grade): uma estante na parede da direita, o candelabro num canto, livros e velas APAGADAS
    shelf(AX, -24.6, -1, 0);
    put('Candelabro', 2.8, 0, -25.5, 0.4, 1.75);
    put('Book_Stack_1', DX + 0.55, 0.84, DZ - 0.27, 0.5);
    put('Vela_Pires', DX + 0.62, 0.84, DZ + 0.22, 0, 0.2);
    put('Vela_Alta', DX + 0.25, 1.2, Z0 + 0.3, 0, 0.42);
    put('Vela_Curta', DX + 0.95, 1.2, Z0 + 0.25, 0, 0.24);
    bakeProps(kit.group, placed, ['bib']);
    // a madeira das estantes é muito escura: no canto do Átrio elas viravam manchas pretas. Um pouco mais de cor e um brilho próprio fraco
    // (como o pano do Escrivão), para a silhueta e as lombadas se lerem no escuro
    void loadPack('bib').then((pk) =>
      pk.get('Estante_Livros_1')?.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined;
        if (!m || !m.isMeshLambertMaterial || m.userData.lit) return;
        m.userData.lit = true;
        m.color.setScalar(1.35);
        m.emissive.setHex(0xffffff);
        m.emissiveMap = m.map;
        m.emissiveIntensity = 0.16;
        m.needsUpdate = true;
      }),
    );
  }
  // luz geral do Átrio (velas nas mesas não acendem sozinhas)
  for (const [x, z] of [[-AX + 0.1, -11], [AX - 0.1, -6.5], [-AX + 0.1, -18.6], [AX - 0.1, -22]] as [number, number][]) kit.torch(x, 3.2, z, x < 0 ? 1 : -1, 0, x + z, 0xb8c4f0, 20);
  // (o rodapé para nas passagens das alas: antes ele atravessava o chão delas, uma soleira de 20 cm que ninguém via; §124)
  kit.skirting(-AX, AX, Z0, Z1, 1.3, { L: [...[WINGS.pedras, WINGS.papel].map(([a, b]) => (a + b) / 2), ...(CAP4 ? [BIB_ELE_Z] : [])], R: [...[WINGS.museu, WINGS.aula].map(([a, b]) => (a + b) / 2), ...(CAP2 ? [NOVA_Z] : [])], B: [0], F: [0] });
  if (CAP2) kit.aoSides(-AX, AX, Z0, Z1, H, 0, { R: [NOVA_Z], ...(CAP4 ? { L: [BIB_ELE_Z] } : {}) }); // (a faixa de sombra do pé da parede leste para na porta nova)
  else kit.aoSides(-AX, AX, Z0, Z1, H);
  kit.wear([[0, 1.5], [0.4, -10], [0, -24]], 1.4);
  // (cenógrafo) um morcego cruza o alto do Átrio, acima das passarelas (DESIGN.md §100)
  kit.fxUpd.push(bat(kit, new THREE.Vector3(-AX + 1, H - 1.3, Z0 + 2), new THREE.Vector3(AX - 1, H - 1.8, -2), 85));
  kit.bake();
  refreshBlocks();
  const gate = shotGate(ctx.die);
  const tmp = new THREE.Vector3();
  void tmp;

  // o chão: o térreo, e (com o capítulo 2) a passarela de cima da direita e o chão do vão alto, para quem está lá em cima
  const onPass = (x: number, z: number, feet: number) => CAP2 && feet > PASS_Y - 0.6 && z >= Z0 && z <= Z1 && ((x >= PASS_X0 - 0.05 && x <= AX) || (x > AX && x <= AX + WT + 0.05 && (Math.abs(z - VAO_Z) <= DW || Math.abs(z - ARQ_Z) <= DW)));
  if (ele) interactables.push(ele.interactable);
  const floorOf = (x = 0, z = 0, feet = 0) => (onPass(x, z, feet) ? PASS_Y : 0);
  const mus = museu as ReturnType<typeof museuDeVolta> | null;
  return {
    skyHoles: SKY,
    name: 'A Biblioteca',
    subtitle: Tr('Mais livros do que paredes.', 'More books than walls.', 'Más libros que paredes.'), // (revisão de continuidade, DESIGN.md §220: era «O Arquivo das Sentenças.», que dizia o que o lugar é na voz de quem não lê; o título dos autos, SENTENÇA, continua dizendo)
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables,
    doorZ: Z0,
    entranceZ: Z1,
    // no mapa: o Átrio e as quatro alas
    mapRects: [[-AX, Z0, AX, Z1], [-WX, WINGS.pedras[0], -AX, WINGS.pedras[1]], [-WX, WINGS.papel[0], -AX, WINGS.papel[1]], [AX, WINGS.museu[0], WX, WINGS.museu[1]], [AX, WINGS.aula[0], WX, WINGS.aula[1]], ...(ele?.mapa ?? [])],
    ...(ele ? { cabines: [ele.cabine] } : {}),
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#0a0a12', near: 7, far: 34 },
    ambient: { color: 0x7a7cb0, intensity: 1.85 },
    boxes: [...boxes, ...kit.boxes],
    bonus: () => C.bonus() || paperGem || aulaGem,
    // (§223) com o capítulo 3 a Biblioteca ecoa (o atalho da s10 traz o jogador de volta com o Eco); só a mesa de luz lê o eco
    eco: CAP3,
    get sockets() {
      const m = mesaVisivel() ? mesaSocks : [];
      return mus ? [...m, ...mus.socks()] : m;
    },
    // (docs/cap4/puzzles.md §18) o Museu com a Troca: as casas são só dele, e só depois de o dado ganhar a face; a recusa do nicho só devolve o Museu
    get troca() {
      return mus?.troca;
    },
    ...(mus ? { casas: mus.casas, trocar: mus.trocar, recomecar: mus.recomecar, estado: mus.estado } : {}),
    rects() {
      return [...rects, ...C.rect(), ...kit.rects, ...entrance.rects(), ...door.rects(true), ...novaRects(), ...(ele?.rects() ?? []), ...(mesaVisivel() ? (ligaMesa(true), mesaRects) : []), ...(mus?.rects() ?? [])];
    },
    clampDie(p, vel, e, R) {
      const w = inWing(p.x, p.z);
      const top = w ? WH : H;
      if (p.y > top - R) {
        p.y = top - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (w) {
        const sx = Math.sign(p.x) * WX;
        if (Math.abs(p.x) > WX - R) {
          p.x = sx - Math.sign(p.x) * R;
          vel.x = -vel.x * e;
        }
        if (p.z < w[0] + R) {
          p.z = w[0] + R;
          if (vel.z < 0) vel.z = -vel.z * e;
        } else if (p.z > w[1] - R) {
          p.z = w[1] - R;
          if (vel.z > 0) vel.z = -vel.z * e;
        }
      } else if (Math.abs(p.x) > AX - R) {
        // a parede do Átrio (menos nas passagens, abaixo da verga)
        const mids = (p.x < 0 ? [WINGS.pedras, WINGS.papel] : [WINGS.museu, WINGS.aula]).map(([a, b]) => (a + b) / 2);
        const inGap = p.y < 2.8 && mids.some((m) => Math.abs(p.z - m) < 1 - R);
        if (!inGap && !ele?.vao(p, R)) {
          p.x = Math.sign(p.x) * (AX - R);
          vel.x = -vel.x * e;
        }
      }
      if (!w && p.z < Z0 + R + 0.03) {
        p.z = Z0 + R + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY: floorOf,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o som do lugar (§60): um ar leve desce pelo furo do Átrio (§73, passo 4: era um por furo, nos dois de antes)
    ambience: { wind: windNear(SKY.map(([x, z]) => ({ x, z, r: 4.5, k: 0.18 }))), quiet: true }, // (área livre: menos música, §79)
    dieFloor: (x, z) => floorOf(x, z, ctx.die.state === 'hand' ? ctx.feetY() : ctx.die.pos.y - ctx.die.R + 0.1),
    // (§223) o dado parado numa casa da mesa de luz fica (é a brasa, ou tapa o furo); fora dela, volta sozinho como sempre
    holdsDie: () => (mesaVisivel() && ctx.die.state === 'rest' && casaDe(ctx.die.pos) >= 0) || (mus?.segura() ?? false),
    ...(CAP2
      ? {
          // (DESIGN.md §135) as passagens para a s9: o corredor da porta nova (térreo) e o vão alto (passarela de cima); (§136) e a porta alta do
          // Arquivo, no fim da passarela (o corredor é do Arquivo). O fim da demonstração passou para a porta do Arquivo Alto
          links: [
            { id: 'bib-terreo', at: { x: AX + CORRIDOR, z: NOVA_Z, dx: 1, dz: 0 }, y: 0 },
            { id: 'bib-alto', at: { x: AX + WT, z: VAO_Z, dx: 1, dz: 0 }, y: PASS_Y },
            { id: 'bib-arquivo', at: { x: AX + WT, z: ARQ_Z, dx: 1, dz: 0 }, y: PASS_Y },
          ],
        }
      : {}),
    update(dt, t) {
      kit.tick(dt, t);
      ele?.update(dt);
      if (giz) {
        giz.update(dt, t);
        deskChalk.visible = !ctx.flag('escrivao');
        // a porta nova: o jogador vem do patamar da s9, pelo corredor (do lado de lá da porta)
        const q = ctx.player.pos;
        if (novaWant < 1 && q.x > AX + 0.6 && Math.abs(q.z - NOVA_Z) < 1.3 && ctx.feetY() < 2) {
          novaWant = 1;
          ctx.sfx('door');
        }
        if (novaOpen < novaWant) setNova(Math.min(novaWant, novaOpen + dt / 1.6));
      }
      gate.tick();
      C.update(dt, t);
      mesaUpdate(dt, t);
      mus?.update(dt, t);
      paperNiche.update(dt, t);
      aulaNiche.update(dt, t);
      // ── os livros que mentem ──
      for (const b of books) b.cloth?.update(dt, t);
      const caderno = books.find((b) => b.kind === 'caderno' && b.cloth && b.cloth.k > 0.5);
      if (caderno && !lostPage) {
        lostPage = true;
        ctx.caption(Tr('Um caderno de alguém', "Someone's notebook", 'El cuaderno de alguien'), Tr('Uma folha se perdeu.', 'A page was lost.', 'Se perdió una hoja.'), '#d8b880');
      }
      if (!paperGem && books.filter((b) => b.kind === 'boato').every((b) => b.cloth && b.cloth.k >= 1)) paperNiche.open();
      const lp = ctx.player.pos;
      if (!youSaid && Math.abs(lp.x - YOU.x) < 0.4 && Math.abs(lp.z - YOU.z) < 0.4) {
        youSaid = true;
        ctx.dieTalk([{ glyphs: ['voce'] }], { delay: 0.4 });
      }
      if (lostPage && !(lp.x < -AX && lp.z > WINGS.papel[0] && lp.z < WINGS.papel[1])) {
        // saiu da ala: os cadernos voltam (a página volta com eles)
        for (const b of books) if (b.kind === 'caderno') b.cloth?.restore();
        lostPage = false;
      }
      // ── as lousas da sala de aula ──
      aula.forEach((a, k) => {
        const lockedNow = a.locked();
        a.board.setDim(lockedNow ? 0 : 1);
        a.board.update(dt, t);
        a.mural.emissiveIntensity += ((a.done ? 0.35 : 0) - a.mural.emissiveIntensity) * Math.min(1, dt * 3);
        if (a.done || lockedNow) return;
        const i = a.board.hit();
        if (i >= 0 && !a.board.grid.lit[i] && gate.take()) {
          a.board.grid.ignite(i);
          ctx.sfx('ignite', `aula${k}`);
        }
        if (a.board.grid.points().length && a.board.grid.writes(a.want)) {
          a.done = true;
          ctx.sfx('piece');
          if (k === 2) aulaNicheOpen();
        } else if (a.board.grid.points().length >= 5) {
          a.board.grid.clear();
          ctx.sfx('burnout');
        }
      });
      // ── o Escrivão no escritório: escreve, de costas; o jogador chega perto da grade e ele some (a lamparina apaga) ──
      if (!scribeGone) {
        scribe.animate(dt, t, { walk: 0, lean: 0.3, headPitch: 0.45, write: 1, writeAt: [-0.2, 1.36, 0.5] });
        lampFlame.material.map = kit.frame(t * 8);
        // (o tema dele, docs/som_escrivao.md: do térreo, diante da grade e olhando para ela)
        if (lp.z > OZ1 && lp.z < OZ1 + 9 && lp.x > OX0 - 0.4 && lp.x < OX1 && ctx.feetY() < 2 && ctx.aim().d.z < -0.3) ctx.temaEscrivao?.('sala');
        if (lp.x > OX0 - 0.6 && lp.z < OZ1 + 1.3 && lp.z > OZ1) {
          scribeGone = true;
          scribe.group.visible = false;
          lampFlame.visible = false;
          lampLight.intensity = 0;
          ctx.sfx('burnout');
          scribeThink = 0.5; // (narrador, 19/12) meio segundo depois, com o escuro já assentado; só aqui, nunca no sumiço da cena do giz
        }
      }
      if (scribeThink > 0 && (scribeThink -= dt) <= 0) ctx.say([{ who: 'thought', text: Tr('Sabia que eu vinha.', 'He knew I was coming.', 'Él sabía que yo venía.') }], { block: false });
    },
    skip() {},
    isSolved: () => true,
    reset() {
      C.reset();
      if (MESA) {
        voltaNiche?.reset();
        voltaAberta = false;
        ctx.eco.clear();
      }
      mus?.reset();
      for (const b of books) b.cloth?.restore();
      aula.forEach((a) => {
        a.done = false;
        a.board.grid.clear();
      });
    },
    dispose() {},
  };
}
