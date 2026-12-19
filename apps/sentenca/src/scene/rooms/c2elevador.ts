// CAPÍTULO 2 · SALA 9 · A VOLTA À BIBLIOTECA: O ELEVADOR (docs/cap2/puzzles.md, ficha s9, 3ª rodada; nível 6; `tools/verify_c2_elevador.mjs`;
// DESIGN.md §134). Fogo + Peso. O POÇO DO ELEVADOR, colado na Biblioteca (a leste das alas do Museu e da Aula, no lugar do «8b» da planta):
// entra-se EMBAIXO (-8, a saída das Pontes Levadiças); uma ESCADA sobe 6,5 m pela parede da direita até o PATAMAR (-1,5, o térreo da Biblioteca:
// ali fica, reservado, o lugar da porta nova); a GAIOLA sobe do patamar ao ALTO (+7,3, o 2º andar da Biblioteca), onde fica a porta da sala.
// A corrente na roda (`pesoRoda.ts`: o mais pesado desce; IGUAL, fica onde está; a Casa não pesa gente):
//   a GAIOLA: um GRANDE e um PEQUENO aparafusados embaixo do piso (3);
//   o CESTO: vazio, com um GRANDE pendurado num braço (corda k1) e um PEQUENO noutro (corda k2): 3. IGUAL: a gaiola está lá em cima e fica.
// Com a gaiola em cima, o cesto está no FUNDO do poço do contrapeso, ao pé da entrada (as pedras penduradas à vista da borda, que é aberta: cair
// ali é o escuro e a volta à entrada, como nas Pontes Levadiças). Com a gaiola no patamar, o cesto fica ao lado dela, um pouco acima do piso.
// A PASSAGEM (docs/DIFICULDADE.md §11.2, item 12; DESIGN.md §179): a gaiola sobe pela MANIVELA, sem puzzle no caminho. A manivela de um andar
// (no patamar e no alto, na parede do fundo, ao lado da porta da gaiola), de fora, CHAMA a gaiola a este andar; de dentro dela, parada ali, a
// LEVA ao outro andar com o jogador. Rodar é também «a Casa repõe»: as pedras caídas voltam para as cordas.
// O CAMINHO SEM A MANIVELA (o puzzle de antes, opcional; o segredo, que ainda não tem recompensa): queimar a corda do PEQUENO (k2): o cesto fica
// com 2 e a gaiola desce; subir, entrar, e de dentro o dado de Peso no cesto: 4 contra 3, ela sobe com o jogador. Queimar o GRANDE também a traz,
// mas o dado dá 3 contra 3: IGUAL, não sobe.
// Os dois sentidos depois: dentro da gaiola, recolher o dado a traz de volta ao patamar (ou o dado no piso dela, lá do alto), ou a manivela.
// O ATALHO DO CAPÍTULO 3 (só com ?cap3=1, DESIGN.md §209): o alçapão no fundo do poço do contrapeso, aberto por baixo, e o nicho dos degraus de mão
// para sair do poço (ver ATALHO); sem ?cap3=1 a sala é a publicada.
// A ARTE (cenógrafo, DESIGN.md §134.1): o poço de carga do Arquivo, visto do fundo. As cintas de pedra marcam os andares (o patamar, o alto, a
// coroa); os trilhos-guia da gaiola sobem pela parede do fundo até ela, e um lampião pendurado embaixo dela é a única luz quente lá no alto (o
// objetivo, e a luz nos pesos dela); a borda do poço do contrapeso tem capa clara e cantoneira, e dois lampiões baixos acendem por igual as duas
// pedras do cesto; a água desce lá de cima (o escorrido, a gota de 15 m, a linha da umidade); a vela e a contagem de quem esperou no fundo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, CORRIDOR, doorFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, chainGeometry, corbel, perMeter, pesoMats, seep, tideLine, wetPatch } from '../peso';
import { achadoRelief } from '../achados';
import { arcOver, makeRoda, rodaChain, rodaWheel } from '../pesoRoda';
import { CAP3, PLANTA_ON, planDoors } from '../plan';
import { shotGate } from './shell';
import { traces } from './dress';
import { bat } from '../critters';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra, z +2 na parede da entrada e -13,9 no fundo, y 0 = o chão da entrada (no mundo, -8).
// `poco` = o poço do contrapeso (embaixo do patamar, à esquerda); `abertura` = o vão do patamar por onde o cesto passa; `topo.faixa` = a faixa da
// galeria de cima ao lado da gaiola (a porta dela é o lado da direita); `cesto.acima` = o piso do cesto acima do patamar, com a gaiola no patamar.
// prettier-ignore
const SALA = {"sala":{"X0":-2,"X1":2,"Z0":-13.9,"Z1":2,"TETO":21.5},"escada":{"x0":0.7,"x1":2,"z1":-0.4,"n":32,"piso":0.25},"patamar":{"y":6.5,"z1":-8.4,"esp":0.4,"guarda":0.6},"poco":{"x0":-2,"x1":0.7,"z1":-8.9,"y":-2.9},"topo":{"y":15.3,"z0":-10.3,"z1":-7.2,"esp":0.3,"faixa":{"x0":0.4,"x1":2,"z0":-13.9,"z1":-10.3}},"roda":{"x":-0.6,"y":19.8,"z":-10.8,"r":1.2},"gaiola":{"x0":-1.6,"x1":0.4,"z0":-13,"z1":-11,"alto":2.5,"grade":1.0,"pesos":[2,1]},"cesto":{"w":1.1,"borda":0.5,"peso":0,"acima":0.7},"abertura":{"x0":-2,"x1":0.7,"z0":-10.3,"z1":-8.9},"cordas":[{"id":"k1","tam":"G","peso":2,"x":-1.6,"comp":0.65},{"id":"k2","tam":"P","peso":1,"x":0.4,"comp":0.65}],"pedra":{"P":0.3,"G":0.44},"queima":{"folga":0.1},"curso":8.8,"igual":0.3,"igualRoda":0.45,"porta":{"z":-8.6},"portaNova":{"z":-10.5},"manivela":{"x":1.2,"r":2.5},"dado":2}; // fim da SALA

type R4 = { x0: number; x1: number; z0: number; z1: number };
const inR = (r: R4, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const { X0, X1, Z0, Z1, TETO: RH } = SALA.sala;
const ES = SALA.escada;
const PA = SALA.patamar;
const PO = SALA.poco;
const TO = SALA.topo;
const RD = SALA.roda;
const GA = SALA.gaiola;
const CE = SALA.cesto;
const AB = SALA.abertura;
const CURSO = SALA.curso;
const ALTO = PA.y / ES.n; // (a altura de cada degrau)
const CX = RD.x;
const CZ = RD.z + RD.r; // o meio do cesto (a corrente desce do lado da frente da roda)
const GZ = RD.z - RD.r; // e o da gaiola (do lado de trás)
const CESTO_R: R4 = { x0: CX - CE.w / 2, x1: CX + CE.w / 2, z0: CZ - CE.w / 2, z1: CZ + CE.w / 2 };
const GAI: R4 = { x0: GA.x0, x1: GA.x1, z0: GA.z0, z1: GA.z1 };
const CESTO_TOP = PA.y + CE.acima; // o piso do cesto com a gaiola no patamar (k = 1)
const TW = 0.4;
// O FOGO NA CORDA (enigmista, DESIGN.md §133.2, a mesma regra das Pontes Levadiças): o dado de Fogo queima a corda quando ENCOSTA nela ou no braço
// de ferro de onde ela pende. A zona é um cilindro em volta da corda, de raio R + `queima.folga` (32 cm), do pé da pedra até o alto do braço + R; a
// conta é feita a cada passo da física (`clampDie`), não uma vez por quadro. Antes (24 cm, só a corda), o dado que vinha de cima, da borda do
// poço, batia no braço do cesto e voltava: nenhum arremesso nem posicionar queimava (cenógrafo: 0 em 14, e 0 em 6 posicionando)
const FOLGA = SALA.queima.folga;
const BURN = 0.8; // a corda queimando até soltar (depois da cena do dado)
const CRANK = 1.2; // a manivela: m/s da gaiola voltando para cima
// os pedaços fixos do patamar e da galeria de cima (para o jogador e o dado)
const MURETA_MEIO: R4 = { x0: X0, x1: AB.x1, z0: GA.z1, z1: AB.z0 }; // entre a gaiola e o vão do cesto (0,6 m: por cima dela se põe o dado)
const FRENTE: R4 = { x0: X0, x1: AB.x1, z0: AB.z1, z1: PA.z1 }; // o parapeito da frente do patamar (sobre o fim do corredor de baixo)
const CASA_TRAS: R4 = { x0: X0, x1: GA.x1, z0: Z0, z1: GA.z0 }; // a caixa da máquina atrás da gaiola (no patamar)
const CASA_ESQ: R4 = { x0: X0, x1: GA.x0, z0: GA.z0, z1: GA.z1 }; // e à esquerda dela
const TOPO_MAIN: R4 = { x0: X0, x1: X1, z0: TO.z0, z1: TO.z1 };
const TOPO_FAIXA: R4 = TO.faixa;
const MAN_Z = Z0 + 0.12;
const PEDRAS_X0 = Math.min(CESTO_R.x0, ...SALA.cordas.map((c) => c.x - SALA.pedra[c.tam as 'P' | 'G'] / 2 - 0.04));
const PEDRAS_X1 = Math.max(CESTO_R.x1, ...SALA.cordas.map((c) => c.x + SALA.pedra[c.tam as 'P' | 'G'] / 2 + 0.04));
// (cenógrafo) a arte: os trilhos-guia da gaiola na parede do fundo (o x de cada um e o z da lâmina), o lampião embaixo dela (o z) e os
// lampiões baixos do poço do contrapeso (o z e a altura: nos cantos da frente, fora do caminho do cesto, dos braços e das pedras)
const RAILS_X = [GA.x0 + 0.25, GA.x1 - 0.25];
const RAIL_Z = GA.z0 - 0.17;
const LAMP_Z = GA.z1 - 0.12;
const LAMP_DY = 1.02; // (a chama do lampião da gaiola, abaixo do piso dela: pende um pouco abaixo dos pesos e acende a cara de baixo deles)
const POCO_LAMP = { z: PO.z1 - 0.1, y: -1.55 };
// (cenógrafo, DESIGN.md §209) O ATALHO DO CAPÍTULO 3, só com ?cap3=1 (sem ele, a sala é a publicada, sem mudar nada): no fundo do poço do
// contrapeso, longe do cesto, um ALÇAPÃO de ferro que só se abre por baixo (da torre da escada da s10 «Fique à Vontade»: o marco `alcapao`);
// aberto, o fundo do poço vira lugar de pisar. Para sair do poço: um NICHO cavado na parede da esquerda, com DEGRAUS DE MÃO até um patamarzinho
// no chão da entrada (o cesto, as pedras e as cordas tomam a frente do poço inteira: só por dentro da parede se passa por eles). Os números do
// alçapão são os de c3fiqueavontade.ts (`alcapao`) trazidos para cá: (x, z) de lá = (x, z) daqui + (3; -7,5), y de lá = y daqui + 22
const ATALHO = CAP3 && PLANTA_ON;
const ALC = { x0: -1.85, x1: -0.65, z0: -12.9, z1: -11.7, fundo: PO.y - 2.3 }; // (`fundo` = o patamar do alto da torre, lá embaixo)
const ALC_SUB = { x0: ALC.x0 + 0.3, x1: ALC.x1 - 0.3, z0: ALC.z0 + 0.3, z1: ALC.z1 - 0.3 }; // (a descida pelos degraus de lá: o centro do jogador, sem raspar a boca)
// o nicho: de x0 até a parede (X0), de z0 a z1; o patamarzinho no chão da entrada (y 0) de `borda` a z1; a subida (o centro do jogador, rente ao
// fundo do nicho, `sx1` para dentro) de `s0` a `s1`; `h` = o teto do nicho
const NICHO = { x0: -3.4, sx1: X0 - TW, z0: -11.0, z1: -7.9, borda: -9.6, s0: -10.4, s1: -9.9, h: 2.4 };
const RITMO = 0.09; // (o passo nos degraus de mão do nicho: ~2 m/s para cima, como os da torre)

export function buildC2Elevador(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(790);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const R = ctx.die.R;
  // (§209) o alçapão está aberto (o marco `alcapao`, aberto por baixo, da torre da s10 do capítulo 3)
  const aberto = () => ATALHO && ctx.flag('alcapao');
  // um bloco de pedra parado: a malha, a caixa do dado e (com `top`) o retângulo do jogador (`foot`: só barra quem está desta altura para cima)
  const block = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, rect: false | { foot?: number; top?: number } = {}, mat: THREE.Material = M.wall) => {
    B.stone(x1 - x0, y1 - y0 - 0.01, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1 - 0.01) / 2, (z0 + z1) / 2);
    boxes.push({ min: V3(x0, y0, z0), max: V3(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, rect.top ?? y1, rect.foot]);
  };
  const floor = (x0: number, x1: number, z0: number, z1: number, y: number) => kit.add(floorPlane(x0, x1, z0, z1, y, M.floor, 2 * ST));
  // ── (cenógrafo) OS LAMPIÕES: o chapéu, as varetas e a base de ferro escuro, o vidro quente e a chama (os mesmos do corredor de carga e das Pontes
  // Levadiças). `lampBody` monta o corpo com o alto do chapéu em (x, y, z) dentro de `parent` (a gaiola leva o dela junto); `wallLamp`, o de
  // parede, com o braço chumbado. As chamas oscilam no `update`.
  interface Lamp {
    flame: THREE.Sprite;
    glow: THREE.Sprite;
    e: ReturnType<Kit['light']>;
    base: number;
    ph: number;
  }
  const lamps: Lamp[] = [];
  const cageM = new THREE.MeshBasicMaterial({ color: 0x16181c });
  const glassM = new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  const leanAt = (out: THREE.BufferGeometry[], g: THREE.BufferGeometry, px: number, py: number, pz: number) => {
    const gg = (g.index ? g.toNonIndexed() : g).translate(px, py, pz);
    gg.deleteAttribute('uv');
    out.push(gg);
  };
  const lampBody = (parent: THREE.Object3D, x: number, y: number, z: number, parts: THREE.BufferGeometry[], glowSize = 0.8) => {
    leanAt(parts, new THREE.ConeGeometry(0.11, 0.07, 4).rotateY(Math.PI / 4), x, y - 0.02, z); // o chapéu
    leanAt(parts, new THREE.BoxGeometry(0.17, 0.02, 0.17), x, y - 0.06, z);
    for (const [cx, cz] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) leanAt(parts, new THREE.BoxGeometry(0.018, 0.17, 0.018), x + cx, y - 0.155, z + cz);
    leanAt(parts, new THREE.BoxGeometry(0.17, 0.025, 0.17), x, y - 0.24, z); // a base
    const cage = new THREE.Mesh(mergeGeometries(parts)!, cageM);
    cage.userData.noShadow = true; // (a luz está dentro dela)
    parent.add(cage);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.14), glassM);
    glass.position.set(x, y - 0.155, z);
    glass.userData.noShadow = true;
    glass.userData.noCollide = true; // (o vidro fosco está dentro da gaiola do lampião, que tem a caixa)
    parent.add(glass);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.11, 0.095, 1);
    flame.position.set(x, y - 0.18, z);
    parent.add(flame);
    const glow = kit.flameGlow(x, y - 0.16, z, glowSize);
    parent.add(glow);
    return { flame, glow };
  };
  const wallLamp = (x: number, y: number, z: number, nx: number, nz: number, inten: number, range: number) => {
    const out = 0.36; // (o braço: o lampião pende a 36 cm da parede)
    const lx = x + nx * out;
    const lz = z + nz * out;
    const arm: THREE.BufferGeometry[] = [];
    leanAt(arm, new THREE.BoxGeometry(nx ? out + 0.04 : 0.04, 0.04, nz ? out + 0.04 : 0.04), x + (nx * out) / 2, y + 0.12, z + (nz * out) / 2);
    leanAt(arm, new THREE.BoxGeometry(nx ? 0.03 : 0.14, 0.18, nz ? 0.03 : 0.14), x + nx * 0.015, y + 0.08, z + nz * 0.015); // a chapa chumbada
    leanAt(arm, new THREE.BoxGeometry(0.03, 0.1, 0.03), lx, y + 0.06, lz); // o gancho
    const { flame, glow } = lampBody(kit.group, lx, y, lz, arm);
    const e = kit.light(lx, y - 0.2, lz, 0xffa048, inten);
    e.range = range;
    e.shadow = true;
    lamps.push({ flame, glow, e, base: inten, ph: lamps.length * 1.9 });
    kit.soot(x, y + 0.05, z, nx, nz, 0.45, 0.9);
    const b = new THREE.Box3(V3(Math.min(x, lx) - 0.1, y - 0.26, Math.min(z, lz) - 0.1), V3(Math.max(x, lx) + 0.1, y + 0.15, Math.max(z, lz) + 0.1));
    boxes.push({ min: b.min, max: b.max });
    rects.push([b.min.x, b.min.z, b.max.x, b.max.z, b.max.y, b.min.y - 1.6]);
  };
  const PD = planDoors('A Volta à Biblioteca'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'R' || PD.entry.side !== 'F')) console.warn('A Volta à Biblioteca: a planta não põe a porta na direita e a entrada na frente', PD); // i18n-ok

  // ══ AS PAREDES, O TETO, A ENTRADA (embaixo) E A PORTA (no alto, na parede da direita: para o 2º andar da Biblioteca) ══
  if (!ATALHO) {
    block(X0 - TW, X0, Z0 - TW, Z1 + TW, PO.y, RH, false);
    rects.push([X0 - TW, Z0 - TW, X0, Z1 + TW]);
  } else {
    // (§209) a parede da esquerda com o NICHO dos degraus de mão: a boca embaixo (no poço, de z0 à borda), o vão do patamarzinho em cima (da beira
    // do poço a z1, no chão da entrada); em cima da boca, a verga e o pilar do lampião do poço, até o teto do nicho; a parede inteira acima dele
    block(X0 - TW, X0, Z0 - TW, NICHO.z0, PO.y, RH, false);
    block(X0 - TW, X0, NICHO.z1, Z1 + TW, PO.y, RH, false);
    block(X0 - TW, X0, NICHO.z0, NICHO.z1, NICHO.h, RH, false);
    block(X0 - TW, X0, NICHO.z0, PO.z1, 0, NICHO.h, false);
    rects.push([X0 - TW, Z0 - TW, X0, NICHO.z0], [X0 - TW, NICHO.z1, X0, Z1 + TW], [X0 - TW, NICHO.z0, X0, PO.z1, NICHO.h, -1.3]); // (a verga barra quem está nos degraus: a cabeça)
  }
  // (a parede da direita até o alto; a da porta vem dela. No patamar, o VÃO DA PORTA NOVA da Biblioteca, o térreo dela (DESIGN.md §135): a
  // passagem de 1,9 × 2,65 m na espessura da parede, com a verga de pedra lavrada; o corredor de ligação até a porta nova é do motor, `links`)
  {
    const NZ = SALA.portaNova.z;
    const NW = 0.95;
    const NH = PA.y + 2.65;
    boxes.push({ min: V3(X1, PO.y, Z0 - TW), max: V3(X1 + TW, TO.y, Z1 + TW) }); // (o dado não passa: a parede inteira, como antes)
    const wallPiece = (y0: number, y1: number, z0: number, z1: number) => B.stone(TW, y1 - y0 - 0.01, z1 - z0, M.wall, X1 + TW / 2, (y0 + y1 - 0.01) / 2, (z0 + z1) / 2);
    wallPiece(PO.y, PA.y, Z0 - TW, Z1 + TW);
    wallPiece(NH, TO.y, Z0 - TW, Z1 + TW);
    wallPiece(PA.y, NH, Z0 - TW, NZ - NW);
    wallPiece(PA.y, NH, NZ + NW, Z1 + TW);
    B.stone(TW + 0.02, 0.26, 2 * NW + 0.3, M.dressed, X1 + TW / 2, NH - 0.13, NZ); // a verga
    B.stone(TW + 0.02, 0.04, 2 * NW, M.dressed, X1 + TW / 2, PA.y + 0.02, NZ); // a soleira
    rects.push([X1, Z0 - TW, X1 + TW, NZ - NW, TO.y - 0.3], [X1, NZ + NW, X1 + TW, Z1 + TW, TO.y - 0.3], [X1, NZ - NW, X1 + TW, NZ + NW, PA.y], [X1, NZ - NW, X1 + TW, NZ + NW, TO.y - 0.3, NH]);
  }
  block(X0, X1, Z0 - TW, Z0, PO.y, RH, false);
  rects.push([X0, Z0 - TW, X1, Z0]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: TO.y, h: RH - TO.y, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW, frame: doorFrame('R', SALA.porta.z, X0, X1, Z0, Z1) });
  door.setOpen(1); // (a porta fica aberta: chegar lá em cima é a sala)
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, RH, [], ceilM, 0.5));

  // ══ O CHÃO DE BAIXO, O POÇO DO CONTRAPESO, A ESCADA E O MACIÇO DO PATAMAR ══
  block(X0, X1, PO.z1, Z1, PO.y, 0, false); // (o chão da entrada, com a borda do poço)
  floor(X0, X1, PO.z1, Z1, 0);
  if (!ATALHO) floor(PO.x0, PO.x1, Z0, PO.z1, PO.y); // o fundo do poço
  else {
    // (§209) o fundo do poço, com a boca do alçapão
    floor(PO.x0, ALC.x0, Z0, PO.z1, PO.y);
    floor(ALC.x1, PO.x1, Z0, PO.z1, PO.y);
    floor(ALC.x0, ALC.x1, Z0, ALC.z0, PO.y);
    floor(ALC.x0, ALC.x1, ALC.z1, PO.z1, PO.y);
  }
  // a escada: degraus de ALTO × piso, de parede a parede da faixa da direita (o motor sobe sozinho). Quem está embaixo e mais de 1 m abaixo de um
  // degrau não entra nele (o retângulo); quem está na escada não cai para a esquerda (o parapeito, uma parede que sobe com os degraus)
  for (let i = 0; i < ES.n; i++) {
    const zb = ES.z1 - i * ES.piso;
    const h = (i + 1) * ALTO;
    block(ES.x0, ES.x1, zb - ES.piso, zb, 0, h, false, M.dressed);
    rects.push([ES.x0, zb - ES.piso, ES.x1, zb, h - 0.7]);
    floor(ES.x0, ES.x1, zb - ES.piso, zb, h);
    block(ES.x0 - 0.1, ES.x0, zb - ES.piso, zb, 0, h + 0.9, false, M.dressed); // (o parapeito: a parede da escada, do chão até 0,9 m acima do degrau)
    rects.push([ES.x0 - 0.12, zb - ES.piso, ES.x0, zb, h + 1.0]);
  }
  // o maciço da direita, embaixo do patamar (o topo dele é o caminho do patamar até a gaiola)
  block(ES.x0, X1, Z0, PA.z1, PO.y, PA.y, false);
  rects.push([ES.x0, Z0, X1, PA.z1, PA.y - 0.7]);
  floor(ES.x0, X1, Z0, PA.z1, PA.y);

  // ══ O PATAMAR (-1,5 no mundo): a laje sobre o poço, com o vão do cesto e o da gaiola; o parapeito da frente, a mureta do meio e as caixas
  // da máquina em volta do vão da gaiola (o lado da direita é a porta dela, com a grade que só se abre com a gaiola ali) ══
  const LF = PA.y - PA.esp; // (o fundo da laje)
  const below = { foot: LF }; // (os retângulos do patamar não barram quem passa embaixo)
  block(FRENTE.x0, FRENTE.x1, FRENTE.z0, FRENTE.z1, LF, PA.y + PA.guarda, { ...below }, M.dressed);
  block(MURETA_MEIO.x0, MURETA_MEIO.x1, MURETA_MEIO.z0, MURETA_MEIO.z1, LF, PA.y + PA.guarda, { ...below }, M.dressed);
  block(CASA_TRAS.x0, CASA_TRAS.x1, CASA_TRAS.z0, CASA_TRAS.z1, LF, PA.y + 1.2, { ...below });
  block(CASA_ESQ.x0, CASA_ESQ.x1, CASA_ESQ.z0, CASA_ESQ.z1, LF, PA.y + 1.2, { ...below });
  block(GA.x1, ES.x0, Z0, GA.z1, LF, PA.y, false); // (o pedaço de laje à direita do vão da gaiola: o caminho até a porta dela)
  floor(GA.x1, ES.x0, Z0, GA.z1, PA.y);
  // a guarda do vão do cesto, do lado do caminho (por cima dela se vê e se põe o dado no cesto)
  block(AB.x1, AB.x1 + 0.08, AB.z0, AB.z1, PA.y, PA.y + PA.guarda, { foot: PA.y }, M.ironDark);
  rects.push([AB.x1 - 0.02, AB.z0, AB.x1 + 0.12, AB.z1, PA.y + 1.2, PA.y]);
  // (o lugar da PORTA NOVA da Biblioteca, o térreo: a parede da direita do caminho do patamar, em z `portaNova`, fica livre; DESIGN.md §134. A
  // Biblioteca ainda não abriu a parede dela, e nada aqui a desenha)

  // ══ O ALTO (+7,3 no mundo): a galeria de cima (o caminho da gaiola à porta), com o furo da corrente do cesto ══
  const TF = TO.y - TO.esp;
  {
    // (a laje em pedaços em volta do furo da corrente do cesto: 30 cm)
    const h0 = 0.15;
    const pieces: [number, number, number, number][] = [
      [TOPO_MAIN.x0, CX - h0, TOPO_MAIN.z0, TOPO_MAIN.z1],
      [CX + h0, TOPO_MAIN.x1, TOPO_MAIN.z0, TOPO_MAIN.z1],
      [CX - h0, CX + h0, TOPO_MAIN.z0, CZ - h0],
      [CX - h0, CX + h0, CZ + h0, TOPO_MAIN.z1],
      [TOPO_FAIXA.x0, TOPO_FAIXA.x1, TOPO_FAIXA.z0, TOPO_FAIXA.z1],
    ];
    for (const [x0, x1, z0, z1] of pieces) {
      block(x0, x1, z0, z1, TF, TO.y, false);
      floor(x0, x1, z0, z1, TO.y);
    }
    // os parapeitos: na frente (sobre a escada), atrás (sobre o vão entre a galeria e a gaiola) e o da faixa, atrás da gaiola
    const g = 0.9;
    block(X0, X1, TO.z1 - 0.1, TO.z1, TO.y, TO.y + g, { foot: TO.y }, M.dressed);
    block(X0, GA.x1, TO.z0, TO.z0 + 0.1, TO.y, TO.y + g, { foot: TO.y }, M.dressed);
    block(GA.x1, GA.x1 + 0.1, Z0, GA.z0, TO.y, TO.y + g, { foot: TO.y }, M.dressed);
    block(GA.x1, GA.x1 + 0.1, GA.z1, TO.z0, TO.y, TO.y + g, { foot: TO.y }, M.dressed); // (a quina da faixa, entre a gaiola e a galeria)
    rects.push([X0, TO.z1 - 0.15, X1, TO.z1 + 0.05, TO.y + 1.2, TO.y], [X0, TO.z0 - 0.05, GA.x1, TO.z0 + 0.15, TO.y + 1.2, TO.y], [GA.x1 - 0.05, Z0, GA.x1 + 0.15, GA.z0, TO.y + 1.2, TO.y], [GA.x1 - 0.05, GA.z1, GA.x1 + 0.15, TO.z0, TO.y + 1.2, TO.y]);
  }

  // ══ O RELEVO DE FAZER (o achado da palavra, docs/PENSAMENTOS_CAP1-3.md §4; DESIGN.md §229): no alto, na parede leste da faixa, bem em frente à
  // porta da gaiola (o que se vê de frente quando ela chega e a grade abre). A tábua da série dos achados (`achados.ts`, como o mural da PENA do
  // Mirante: sem marca, sem moldura), com os rótulos talhados embaixo de cada parte: DIZER embaixo do vulto que fala (o da esquerda de quem
  // olha para o leste, o norte, -z), IGUAL embaixo do braseiro, FAZER embaixo do que estende o braço. Só o achado da palavra: longe do cesto, das
  // cordas, da roda e da manivela (não é pista do caminho); a tábua sai 12 cm da parede e sobram 1,26 m de passagem na faixa ══
  {
    const FZ = { z: GZ, y: TO.y + 1.55, w: 1.2 };
    const SZ = 0.2;
    const r = achadoRelief(kit, B, M, 'fazer', { x: X1, y: FZ.y, z: FZ.z, nx: -1, nz: 0, w: FZ.w, words: ['igual'], wordSize: SZ, tone: 0.46, age: 0.3, seed: 931 });
    boxes.push(r.box);
    rects.push([...r.rect, r.box.max.y, TO.y]); // (só neste andar: embaixo dele, a parede do patamar fica livre)
    const h = (FZ.w * 100) / 160;
    const ly = FZ.y - h / 2 - 0.1 - SZ / 2;
    const off = (FZ.w * 50) / 160; // (os vultos ficam a 50 px do meio, num desenho de 160)
    kit.inscribe({ words: ['dizer'], x: X1 - 0.125, y: ly, z: FZ.z - off, nx: -1, nz: 0, size: SZ, age: 0.3, seed: 932 });
    kit.inscribe({ words: ['fazer'], x: X1 - 0.125, y: ly, z: FZ.z + off, nx: -1, nz: 0, size: SZ, age: 0.3, seed: 933 });
  }

  // ══ AS PEÇAS QUE ANDAM: a GAIOLA (com os pesos embaixo e a cartela do IGUAL dentro) e o CESTO (com as pedras penduradas) ══
  const PALE = lambert(null, 0xaab4ac); // (a pedra aferida dos pesos, como nas outras salas)
  PALE.emissive.setHex(0x23282a); // (um fundo de luz própria, fraco, o mesmo das Pontes Levadiças: no escuro do poço as pedras não somem no preto)
  const ironM = M.iron;
  const darkM = M.ironDark;
  const GW = GA.x1 - GA.x0;
  const GD = GA.z1 - GA.z0;
  const GX = (GA.x0 + GA.x1) / 2;
  const gaiola = new THREE.Group();
  kit.group.add(gaiola);
  const gaiolaBoxes: { b: Box; y0: number; y1: number }[] = [];
  const gb = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => gaiolaBoxes.push({ b: { min: V3(x0, 0, z0), max: V3(x1, 0, z1) }, y0, y1 });
  {
    const P = new Parts();
    const FT = 0.12; // a espessura do piso (o alto dele é o y da gaiola)
    P.box(GW, FT, GD, darkM, GX, -FT / 2, GZ);
    // os pesos aparafusados EMBAIXO do piso: um GRANDE e um PEQUENO, com as cintas de ferro (de baixo se veem: 3)
    const sG = SALA.pedra.G;
    const sP = SALA.pedra.P;
    const xg = GA.x0 + 0.45;
    const xp = GA.x1 - 0.45;
    P.add(stoneBox(sG, sG, sG, PALE, xg, -FT - sG / 2, GZ));
    P.add(stoneBox(sP, sP, sP, PALE, xp, -FT - sP / 2, GZ));
    // (cenógrafo) as cintas descem pelos lados e só dobram um dedo por baixo, em ferro escuro: a cara de baixo da pedra fica inteira e clara,
    // que é o que se vê do patamar (o GRANDE e o PEQUENO são duas manchas claras de tamanhos diferentes no ferro escuro do piso)
    for (const [x, s] of [[xg, sG], [xp, sP]] as const) {
      for (const sd of [-1, 1]) {
        P.box(0.03, s + 0.02, 0.07, darkM, x + sd * (s / 2 + 0.015), -FT - s / 2, GZ);
        P.box(0.05, 0.02, 0.07, darkM, x + sd * (s / 2 - 0.01), -FT - s - 0.01, GZ);
      }
    }
    gb(xg - sG / 2, xg + sG / 2, GZ - sG / 2, GZ + sG / 2, -FT - sG, -FT);
    gb(xp - sP / 2, xp + sP / 2, GZ - sP / 2, GZ + sP / 2, -FT - sP, -FT);
    gb(GA.x0, GA.x1, GA.z0, GA.z1, -FT, 0);
    // os cantos, a grade de trás e a da esquerda (altas), a da frente (baixa: por cima dela se põe o dado no cesto) e a moldura do teto
    const A = GA.alto;
    for (const [x, z] of [[GA.x0 + 0.04, GA.z0 + 0.04], [GA.x1 - 0.04, GA.z0 + 0.04], [GA.x0 + 0.04, GA.z1 - 0.04], [GA.x1 - 0.04, GA.z1 - 0.04]]) P.box(0.08, A, 0.08, darkM, x, A / 2, z);
    for (const y of [0.05, GA.grade, A - 0.04]) {
      P.box(GW, 0.05, 0.05, ironM, GX, y, GA.z0 + 0.03);
      P.box(0.05, 0.05, GD, ironM, GA.x0 + 0.03, y, GZ);
      P.box(GW, 0.05, 0.05, ironM, GX, y, GA.z1 - 0.03);
    }
    P.box(0.05, 0.05, GD, ironM, GA.x1 - 0.03, A - 0.04, GZ); // (o lintel da porta)
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      P.box(0.025, A, 0.025, darkM, GA.x0 + GW * t, A / 2, GA.z0 + 0.03);
      P.box(0.025, A, 0.025, darkM, GA.x0 + 0.03, A / 2, GA.z0 + GD * t);
      P.box(0.025, GA.grade, 0.025, darkM, GA.x0 + GW * t, GA.grade / 2, GA.z1 - 0.03);
    }
    // a viga da frente, lá em cima, com a cartela do IGUAL virada para dentro (a catraca da gaiola: acende quando a corrente segura)
    P.box(0.7, 0.32, 0.06, M.dressed, GX, A - 0.28, GA.z1 - 0.09);
    // (cenógrafo) as sapatas de trás, embaixo e em cima: abraçam os trilhos-guia da parede do fundo
    for (const x of RAILS_X)
      for (const y of [0.22, A - 0.3]) {
        P.box(0.16, 0.22, 0.14, darkM, x, y, GA.z0 - 0.07);
        gb(x - 0.08, x + 0.08, GA.z0 - 0.14, GA.z0, y - 0.11, y + 0.11);
      }
    P.bake(gaiola, kit.surfaces);
    // o teto: duas barras em cruz até a argola da corrente (finas: o dado passa por entre elas)
    const roof: THREE.BufferGeometry[] = [];
    for (const [x, z] of [[GA.x0 + 0.04, GA.z0 + 0.04], [GA.x1 - 0.04, GA.z0 + 0.04], [GA.x0 + 0.04, GA.z1 - 0.04], [GA.x1 - 0.04, GA.z1 - 0.04]]) roof.push(chainGeometry([V3(x, A, z), V3(RD.x, A + 0.35, GZ)], 0.09, 0.016));
    const rm = new THREE.Mesh(mergeGeometries(roof)!, ironM);
    rm.userData.noCollide = true; // (as correntinhas finas do teto da gaiola até a argola: o dado e a mira passam por entre elas)
    gaiola.add(rm);
    gb(GA.x0, GA.x0 + 0.08, GA.z0, GA.z1, 0, A);
    gb(GA.x0, GA.x1, GA.z0, GA.z0 + 0.08, 0, A);
    gb(GA.x0, GA.x1, GA.z1 - 0.08, GA.z1, 0, GA.grade + 0.03);
    gb(GA.x1 - 0.08, GA.x1, GA.z1 - 0.08, GA.z1, 0, A); // (os postes da porta, até o teto)
    gb(GA.x1 - 0.08, GA.x1, GA.z0, GA.z0 + 0.08, 0, A);
    gb(GX - 0.35, GX + 0.35, GA.z1 - 0.12, GA.z1, A - 0.44, A);
    gb(GA.x0, GA.x1, GA.z0, GA.z1, A - 0.07, A); // (a moldura do teto)
  }
  // a cartela do IGUAL dentro da gaiola (anda com ela: os painéis da escrita entram no grupo dela)
  const nIns = kit.group.children.length;
  const igualG = kit.inscribe({ words: ['igual'], x: GX, y: GA.alto - 0.28, z: GA.z1 - 0.125, nx: 0, nz: -1, size: SALA.igual, age: 0.2, seed: 913, frame: true });
  const igualMeshes = kit.group.children.slice(nIns);
  for (const m of igualMeshes) gaiola.attach(m);
  // a grade da porta da gaiola (o lado da direita): duas barras que descem enquanto ela anda e sobem quando ela para
  const portao = new THREE.Group();
  {
    const P = new Parts();
    for (const y of [0.45, 0.95]) P.box(0.04, 0.05, GD - 0.1, ironM, GA.x1 - 0.03, y, GZ);
    P.bake(portao, null);
    portao.traverse((o) => (o.userData.noCollide = true)); // (a grade da porta: quem a segura é o retângulo da gaiola em movimento, abaixo)
    gaiola.add(portao);
  }
  // (cenógrafo) O LAMPIÃO DA GAIOLA: pende de uma haste de 70 cm embaixo do piso, na beira da frente, no meio. Lá no alto, visto do fundo, é a única
  // luz quente do poço (o objetivo da sala), e acende a cara de baixo e a da frente dos dois pesos, que é o que se lê do patamar. Anda com ela
  // (a luz é levada no `place`). Longe da cartela do IGUAL (2,7 m) e sem sombra (anda).
  const gLamp = (() => {
    const hook: THREE.BufferGeometry[] = [];
    leanAt(hook, new THREE.BoxGeometry(0.03, 0.72, 0.03), GX, -0.48, LAMP_Z);
    const { flame, glow } = lampBody(gaiola, GX, -0.84, LAMP_Z, hook, 0.45);
    const e = kit.light(GX, TO.y - LAMP_DY, LAMP_Z, 0xffb060, 4);
    e.range = 4.5;
    lamps.push({ flame, glow, e, base: 4, ph: 0.7 });
    gb(GX - 0.1, GX + 0.1, LAMP_Z - 0.1, LAMP_Z + 0.1, -1.1, -0.12);
    return e;
  })();

  // o CESTO: ferro vazado, vazio, com os dois braços embaixo para fora (as pedras penduradas: k1 à esquerda, k2 à direita)
  const cesto = new THREE.Group();
  kit.group.add(cesto);
  const CW = CE.w;
  const B0 = CE.borda;
  {
    const P = new Parts();
    const C = CESTO_R;
    P.box(CW, 0.05, CW, darkM, CX, -0.025, CZ);
    for (const [x, z] of [[C.x0 + 0.03, C.z0 + 0.03], [C.x1 - 0.03, C.z0 + 0.03], [C.x0 + 0.03, C.z1 - 0.03], [C.x1 - 0.03, C.z1 - 0.03]]) P.box(0.06, B0 + 0.03, 0.06, darkM, x, (B0 + 0.03) / 2, z);
    for (const y of [0.03, B0 / 2 + 0.02, B0 - 0.025]) {
      P.box(CW, 0.045, 0.04, ironM, CX, y, C.z0 + 0.025);
      P.box(CW, 0.045, 0.04, ironM, CX, y, C.z1 - 0.025);
      P.box(0.04, 0.045, CW, ironM, C.x0 + 0.025, y, CZ);
      P.box(0.04, 0.045, CW, ironM, C.x1 - 0.025, y, CZ);
    }
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      P.box(0.025, B0, 0.025, darkM, C.x0 + CW * t, B0 / 2, C.z0 + 0.025);
      P.box(0.025, B0, 0.025, darkM, C.x0 + CW * t, B0 / 2, C.z1 - 0.025);
      P.box(0.025, B0, 0.025, darkM, C.x0 + 0.025, B0 / 2, C.z0 + CW * t);
      P.box(0.025, B0, 0.025, darkM, C.x1 - 0.025, B0 / 2, C.z0 + CW * t);
    }
    for (const c of SALA.cordas) {
      const a0 = c.x > CX ? C.x1 : C.x0;
      P.box(Math.abs(c.x - a0) + 0.06, 0.06, 0.08, darkM, (c.x + a0) / 2, -0.06, CZ);
    }
    P.bake(cesto, kit.surfaces);
    const apex = V3(CX, 1.2, CZ);
    const bail: THREE.BufferGeometry[] = [];
    for (const [x, z] of [[C.x0 + 0.04, C.z0 + 0.04], [C.x1 - 0.04, C.z0 + 0.04], [C.x0 + 0.04, C.z1 - 0.04], [C.x1 - 0.04, C.z1 - 0.04]]) bail.push(chainGeometry([V3(x, B0 + 0.02, z), apex.clone().add(V3(0, -0.06, 0))], 0.07, 0.012));
    const bm = new THREE.Mesh(mergeGeometries(bail)!, ironM);
    bm.userData.noCollide = true; // (as correntinhas finas por cima do cesto: a mira e o dado passam por entre elas)
    cesto.add(bm);
  }
  // a caixa de mira do cesto (invisível, só do posicionar; anda com ele): o soquete leva o dado ao fundo (como nas Pontes Levadiças e na C7)
  const sock = { x: CX, y: 0, z: CZ, r: 1 };
  {
    const m = new THREE.Mesh(new THREE.BoxGeometry(CW + 0.12, B0 + 0.1, CW + 0.12), new THREE.MeshBasicMaterial());
    m.visible = false;
    m.userData.aimOnly = true;
    m.userData.noCollide = true; // (a mira em volta do cesto, que tem as caixas dele)
    m.userData.socket = sock;
    m.position.set(CX, (B0 + 0.1) / 2 - 0.04, CZ);
    cesto.add(m);
    kit.surfaces.push(m);
  }
  const cestoBoxes = [
    { b: { min: V3(CESTO_R.x0, 0, CESTO_R.z0), max: V3(CESTO_R.x1, 0, CESTO_R.z1) }, y0: -0.07, y1: 0.0 },
    ...[[CESTO_R.x0, CESTO_R.x1, CESTO_R.z0, CESTO_R.z0 + 0.08], [CESTO_R.x0, CESTO_R.x1, CESTO_R.z1 - 0.08, CESTO_R.z1], [CESTO_R.x0, CESTO_R.x0 + 0.08, CESTO_R.z0, CESTO_R.z1], [CESTO_R.x1 - 0.08, CESTO_R.x1, CESTO_R.z0, CESTO_R.z1]].map(([x0, x1, z0, z1]) => ({ b: { min: V3(x0, 0, z0), max: V3(x1, 0, z1) }, y0: 0, y1: B0 })),
    ...SALA.cordas.map((c) => {
      const a0 = c.x > CX ? CESTO_R.x1 : CESTO_R.x0;
      return { b: { min: V3(Math.min(a0, c.x) - 0.04, 0, CZ - 0.06), max: V3(Math.max(a0, c.x) + 0.04, 0, CZ + 0.06) }, y0: -0.1, y1: -0.02 };
    }),
  ];

  // as pedras penduradas e as cordas
  const ROPE = 0x9c937a;
  interface Pend {
    c: (typeof SALA.cordas)[number];
    s: number; // o lado da pedra
    state: 'hang' | 'burn' | 'fall' | 'down' | 'rise';
    t: number;
    y: number; // o alto da pedra
    vy: number;
    rope: THREE.Mesh;
    ropeMat: THREE.MeshLambertMaterial;
    stone: THREE.Group;
    box: Box;
    flame: THREE.Sprite;
  }
  const pend: Pend[] = [];
  for (const c of SALA.cordas) {
    const s = SALA.pedra[c.tam as 'P' | 'G'];
    const ropeMat = new THREE.MeshLambertMaterial({ color: ROPE });
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 5), ropeMat);
    rope.userData.noCollide = true; // (a corda: fina, o dado de Fogo passa por ela e a queima)
    kit.group.add(rope);
    const stone = new THREE.Group();
    {
      const P = new Parts();
      P.add(stoneBox(s, s, s, PALE, 0, -s / 2, 0));
      P.box(s + 0.04, 0.04, s + 0.04, ironM, 0, -0.02, 0); // a cinta de ferro com o olhal
      P.add(placed(new THREE.TorusGeometry(0.04, 0.012, 4, 8), ironM, 0, 0.03, 0));
      P.bake(stone, kit.surfaces);
    }
    kit.group.add(stone);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(0.16, 0.2, 1);
    flame.visible = false;
    kit.group.add(flame);
    pend.push({ c, s, state: 'hang', t: 0, y: 0, vy: 0, rope, ropeMat, stone, box: { min: V3(c.x - s / 2, 0, CZ - s / 2), max: V3(c.x + s / 2, 0, CZ + s / 2) }, flame });
  }
  const hangs = (q: Pend) => q.state === 'hang' || q.state === 'burn';
  const massaCesto = () => pend.reduce((m, q) => m + (hangs(q) ? q.c.peso : 0), CE.peso);
  const GAIOLA_PESO = GA.pesos.reduce((s, v) => s + v, 0);

  // onde está o dado
  const onGaiola = () => {
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const d = ctx.die.pos;
    return inR({ x0: GA.x0 - 0.05, x1: GA.x1 + 0.05, z0: GA.z0 - 0.05, z1: GA.z1 + 0.05 }, d.x, d.z) && Math.abs(d.y - R - gaiolaY) < 0.25;
  };
  const onCesto = () => {
    const s = ctx.die.state;
    if (s !== 'rest' && s !== 'placing') return false;
    const d = ctx.die.pos;
    return inR({ x0: CESTO_R.x0 - 0.05, x1: CESTO_R.x1 + 0.05, z0: CESTO_R.z0 - 0.05, z1: CESTO_R.z1 + 0.05 }, d.x, d.z) && d.y - R > cestoY - 0.1 && d.y - R < cestoY + B0 + 0.15;
  };
  let gaiolaY = TO.y;
  let cestoY = CESTO_TOP - CURSO;
  const roda = makeRoda(ctx, {
    a: { mass: GAIOLA_PESO, top: TO.y, on: onGaiola },
    b: { get mass() { return massaCesto(); }, top: CESTO_TOP, on: onCesto },
    travel: CURSO,
    k0: 0,
  });

  // ══ A RODA, A CORRENTE E A CARTELA DA RODA (de frente para a galeria de cima) ══
  const rc = V3(RD.x, RD.y, RD.z);
  const wheel = rodaWheel(kit, M, { c: rc, r: RD.r - 0.04, axis: 'x', aSide: V3(RD.x, 0, GZ), ratchet: 0.2 });
  B.add(placed(new THREE.CylinderGeometry(0.06, 0.06, X1 - X0, 6).rotateZ(Math.PI / 2), ironM, 0, RD.y, RD.z)); // o eixo, de parede a parede
  boxes.push({ min: V3(RD.x - 0.25, RD.y - RD.r - 0.08, RD.z - RD.r - 0.08), max: V3(RD.x + 0.3, RD.y + RD.r + 0.08, RD.z + RD.r + 0.08) }, { min: V3(X0, RD.y - 0.08, RD.z - 0.08), max: V3(X1, RD.y + 0.08, RD.z + 0.08) });
  // (a cartela da roda: pendurada do eixo ao lado dela, de frente para a galeria de cima, de onde se lê)
  const PLX = RD.x + 0.85;
  const PLY = RD.y - 0.6;
  B.stone(0.7, 0.7, 0.06, M.dressed, PLX, PLY, RD.z);
  for (const s of [-1, 1]) B.add(placed(new THREE.BoxGeometry(0.03, 0.3, 0.03), ironM, PLX + s * 0.25, RD.y - 0.15, RD.z));
  boxes.push({ min: V3(PLX - 0.36, PLY - 0.36, RD.z - 0.04), max: V3(PLX + 0.36, RD.y, RD.z + 0.04) });
  const igualR = kit.inscribe({ words: ['igual'], x: PLX, y: PLY, z: RD.z + 0.035, nx: 0, nz: 1, size: SALA.igualRoda, age: 0.2, seed: 917, frame: true });
  const chain = rodaChain(kit, M, () => [V3(RD.x, gaiolaY + GA.alto + 0.35, GZ), ...arcOver(rc, RD.r, V3(0, 0, -1), 14), V3(CX, cestoY + 1.2, CZ)]);

  // ══ AS MANIVELAS (no patamar e no alto, na parede do fundo, ao lado da gaiola): a passagem; a Casa leva a gaiola e repõe as pedras ══
  const manivelas: { g: THREE.Group; y: number }[] = [];
  for (const y of [PA.y, TO.y]) {
    const g = new THREE.Group();
    g.position.set(SALA.manivela.x, y + 1.15, MAN_Z + 0.08);
    const P = new Parts();
    P.add(placed(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 12).rotateX(Math.PI / 2), darkM, 0, 0, 0));
    P.box(0.05, 0.36, 0.05, ironM, 0, 0.16, 0.05);
    P.add(placed(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 6).rotateX(Math.PI / 2), ironM, 0, 0.32, 0.14));
    P.bake(g, null);
    kit.group.add(g);
    B.stone(0.5, 0.5, 0.12, M.dressed, SALA.manivela.x, y + 1.15, MAN_Z); // (o mancal na parede)
    // (a caixa: o disco, o braço e o punho, que gira a 0,32 m do eixo e sai 0,24 m para a frente do disco; a de antes deixava a ponta do punho
    // de fora, ~8 cm, e a conferência de colisão a achava do alto)
    boxes.push({ min: V3(SALA.manivela.x - 0.38, y + 0.76, Z0), max: V3(SALA.manivela.x + 0.38, y + 1.54, MAN_Z + 0.08 + 0.29) });
    rects.push([SALA.manivela.x - 0.38, Z0, SALA.manivela.x + 0.38, MAN_Z + 0.08 + 0.29, y + 1.54, y]);
    manivelas.push({ g, y });
  }

  // ══ A LUZ (cenógrafo, DESIGN.md §134.1; tochas a 1,6 m ou mais das escritas, as cartelas do IGUAL) ══
  // Poucas e com motivo. No fundo: a da entrada, a do meio da escada (na parede de frente, acende os degraus) e a do fim do corredor, que acende
  // a borda. No poço do contrapeso, dois lampiões baixos, um em cada canto da frente, fora do caminho do cesto: a mesma luz nas duas pedras
  // (nenhuma é «a certa» pela luz), na cara que se vê da borda. No patamar, a do fundo e a de cima do vão do cesto; no alto, as duas da porta;
  // e o lampião da gaiola. Saiu a tocha do fundo do poço: atrás do cesto, ela acendia as costas das pedras e o canto que ninguém vê.
  for (const [x, y, z, nx, nz] of [
    [X0 + 0.05, 2.2, 0.6, 1, 0],
    [X0 + 0.05, 2.2, -6.6, 1, 0],
    [X0 + 0.05, 4.6, -3.6, 1, 0],
    [1.65, PA.y + 2.5, Z0 + 0.05, 0, 1],
    [X0 + 0.05, PA.y + 3.4, -9.6, 1, 0],
    [X0 + 0.05, TO.y + 2.1, -8.4, 1, 0],
    [X1 - 0.05, TO.y + 2.9, -12.4, -1, 0], // (§229: subiu 0,8 m, para cima da tábua do FAZER: a 1,9 m dos rótulos e acima deles)
  ] as const) {
    kit.torch(x, y, z, nx, nz, x * 0.7 + z * 0.3 + y);
    kit.soot(x, y + 0.35, z, nx, nz, 0.7, 1.0);
  }
  for (const s of [-1, 1]) wallLamp(s < 0 ? X0 : PO.x1, POCO_LAMP.y, POCO_LAMP.z, -s, 0, 5, 4);

  // ══ A ARTE (cenógrafo, DESIGN.md §134.1): o poço de carga do Arquivo, visto do fundo ══
  const copeM = (M.dressed as THREE.MeshLambertMaterial).clone(); // (a pedra lavrada clara das beiras, a das Pontes Levadiças, com um fundo de luz)
  copeM.color.setScalar(1.65);
  copeM.emissive.setHex(0x14181a);
  copeM.polygonOffset = true;
  copeM.polygonOffsetFactor = -1;
  copeM.polygonOffsetUnits = -1;
  const lipM = (M.dressed as THREE.MeshLambertMaterial).clone();
  lipM.color.setScalar(1.45);
  lipM.emissive.setHex(0x101414);
  // A BORDA DO POÇO DO CONTRAPESO (aberta, como nas Pontes Levadiças): no chão, a capa clara de 35 cm rente ao vão, com a cantoneira de ferro
  // na quina, por cima do chão. Do corredor, no escuro, é uma linha clara que diz «aqui acaba o chão». (Nada sai da quina para o poço: é por
  // cima dela que o dado de Fogo desce até as cordas; a cantoneira tem 3 cm e não tem caixa, o dado passa por cima.)
  kit.add(floorPlane(X0, PO.x1, PO.z1, PO.z1 + 0.35, 0.003, copeM, ST));
  {
    const cant = placed(new THREE.BoxGeometry(PO.x1 - X0, 0.03, 0.05), ironM, (X0 + PO.x1) / 2, 0.015, PO.z1 + 0.025);
    cant.userData.noCollide = true; // (3 cm no chão, na quina: o jogador e o dado passam por cima)
    kit.add(cant, false);
  }
  // A ESCADA: a capa clara no alto do parapeito, degrau a degrau (da entrada, uma linha clara que sobe até o patamar)
  for (let i = 0; i < ES.n; i++) {
    const zb = ES.z1 - i * ES.piso;
    const h = (i + 1) * ALTO;
    B.stone(0.14, 0.05, ES.piso + 0.005, lipM, ES.x0 - 0.05, h + 0.925, zb - ES.piso / 2);
    boxes.push({ min: V3(ES.x0 - 0.12, h + 0.9, zb - ES.piso), max: V3(ES.x0 + 0.02, h + 0.95, zb) });
  }
  // AS CINTAS DOS ANDARES: uma fiada de pedra lavrada que sai 7 cm, na altura do patamar e na do alto (nas paredes que se veem do fundo: a da
  // esquerda, a da frente e a da direita, até o patamar), e a coroa embaixo do teto, nas quatro. Olhando para cima do fundo, três anéis que
  // dizem quantos andares o poço tem.
  // (a pedra lavrada lisa e clara do kit, não a cantaria: uma fiada só, sem juntas de bloco, que se lê como linha; sai 10 cm, o bastante para o
  // contorno do pós-processo desenhá-la, e menos de 12, a parede que o dado já respeita)
  const bandM = kit.slab.clone();
  bandM.color.setScalar(1.7);
  const ring = (y: number, zTo: number, back: boolean) => {
    const hh = 0.22;
    const d = 0.1;
    const yc = y - hh / 2;
    kit.box(d, hh, Z1 - zTo, bandM, X0 + d / 2, yc, (Z1 + zTo) / 2, false);
    kit.box(d, hh, Z1 - zTo, bandM, X1 - d / 2, yc, (Z1 + zTo) / 2, false);
    kit.box(X1 - X0 - 2 * d, hh, d, bandM, 0, yc, Z1 - d / 2, false);
    if (back) kit.box(X1 - X0 - 2 * d, hh, d, bandM, 0, yc, Z0 + d / 2, false);
  };
  ring(PA.y, PA.z1, false);
  ring(TO.y, TO.z1, false);
  ring(RH - 0.2, Z0, true);
  // OS BARROTES do teto (pedra lavrada, a cada 1,8 m: o ritmo do teto, 21 m acima do fundo)
  for (let z = Z1 - 0.7; z > Z0; z -= 1.8) B.stone(X1 - X0, 0.26, 0.3, M.dressed, 0, RH - 0.13, z);
  // OS MANCAIS DA RODA: o eixo assenta num bloco de pedra lavrada com a tampa de ferro, sobre uma mísula, em cada parede
  for (const sx of [-1, 1]) {
    const xw = sx < 0 ? X0 : X1;
    corbel(B, M, xw, RD.y - 0.17, RD.z, -sx, 0, 0.7);
    B.stone(0.28, 0.3, 0.5, M.dressed, xw - sx * 0.14, RD.y - 0.02, RD.z);
    B.add(placed(new THREE.BoxGeometry(0.3, 0.08, 0.36), ironM, xw - sx * 0.15, RD.y + 0.17, RD.z));
    boxes.push({ min: V3(Math.min(xw, xw - sx * 0.5), RD.y - 0.73, RD.z - 0.35), max: V3(Math.max(xw, xw - sx * 0.5), RD.y + 0.21, RD.z + 0.35) });
  }
  // OS TRILHOS-GUIA DA GAIOLA: dois perfis em T na parede do fundo, presos por mãos-francesas, de cima da caixa da máquina do patamar até acima da
  // gaiola lá no alto (as sapatas dela correm neles). Do fundo, duas linhas de ferro que sobem até ela
  {
    const y0 = PA.y + 1.2;
    const y1 = TO.y + GA.alto + 0.6;
    const L = y1 - y0;
    for (const x of RAILS_X) {
      B.add(placed(new THREE.BoxGeometry(0.14, L, 0.03), darkM, x, (y0 + y1) / 2, RAIL_Z - 0.06)); // a mesa
      B.add(placed(new THREE.BoxGeometry(0.035, L, 0.09), ironM, x, (y0 + y1) / 2, RAIL_Z)); // a lâmina
      for (let y = y0 + 0.5; y < y1; y += 1.6) B.add(placed(new THREE.BoxGeometry(0.1, 0.08, RAIL_Z - 0.075 - Z0), darkM, x, y, (Z0 + RAIL_Z - 0.075) / 2));
      boxes.push({ min: V3(x - 0.08, y0, Z0), max: V3(x + 0.08, y1, RAIL_Z + 0.05) });
    }
  }
  // A ÁGUA: entra pelas juntas do teto e desce pelas paredes (o escorrido); a linha da umidade no pé das paredes do fundo e do poço; o chão
  // molhado embaixo da gota que cai lá do alto (a laje do alto, 15 m acima), perto da borda
  seep(kit, X0, RH - 0.3, -4.4, 1, 0, 5.5, 0.6);
  seep(kit, X0, RH - 0.3, 0.6, 1, 0, 3.6, 0.5);
  seep(kit, X1, RH - 0.3, -2.4, -1, 0, 4.4, 0.55);
  seep(kit, -0.9, RH - 0.3, Z0, 0, 1, 6.2, 0.6);
  tideLine(kit, X0, Z1 - 0.4, X0, ATALHO ? NICHO.z1 : PO.z1, 0, 1, 0, 0.7);
  if (!ATALHO) tideLine(kit, X0, PO.z1, X0, Z0, PO.y, 1, 0, 0.8);
  else {
    // (§209: a boca do nicho interrompe a linha d'água; dentro dele, no fundo e nos lados, ela continua)
    tideLine(kit, X0, PO.z1, X0, NICHO.borda, PO.y, 1, 0, 0.8);
    tideLine(kit, X0, NICHO.z0, X0, Z0, PO.y, 1, 0, 0.8);
    tideLine(kit, NICHO.x0, NICHO.borda, NICHO.x0, NICHO.z0, PO.y, 1, 0, 0.8);
  }
  tideLine(kit, PO.x1, PO.z1, PO.x1, Z0, PO.y, -1, 0, 0.8);
  tideLine(kit, X0, Z0, PO.x1, Z0, PO.y, 0, 1, 0.8);
  tideLine(kit, X0, PO.z1, PO.x1, PO.z1, PO.y, 0, -1, 0.8);
  wetPatch(kit, -1.3, 0, -7.4, 1.0, 0.8, 31, 0.3);
  // O CHÃO GASTO: da entrada até a borda e até o pé da escada; no patamar, do alto da escada até a porta da gaiola; no alto, da gaiola à porta
  kit.wear([[-0.5, Z1 - 0.3], [-0.5, PO.z1 + 0.7]], 1.1, 0);
  kit.wear([[-0.3, Z1 - 0.5], [(ES.x0 + X1) / 2, ES.z1 + 0.2]], 0.9, 0);
  kit.wear([[(ES.x0 + X1) / 2, PA.z1 - 0.2], [(ES.x0 + X1) / 2, (GA.z0 + GA.z1) / 2], [GA.x1 + 0.15, (GA.z0 + GA.z1) / 2]], 0.9, PA.y);
  kit.wear([[GA.x1 + 0.7, (GA.z0 + GA.z1) / 2], [GA.x1 + 0.7, TO.z0 + 0.4], [X1 - 0.5, SALA.porta.z]], 0.9, TO.y);
  // QUEM ESPEROU NO FUNDO: a vela e a contagem riscada no canto da entrada, à esquerda (longe do caminho, da escada e da borda)
  traces(kit, 1, X0 + 0.38, Z1 - 0.55, { x: X0, z: Z1 - 0.7, nx: 1, nz: 0 }, 9);
  // um morcego cruza o alto do poço, embaixo da coroa (DESIGN.md §100: os bichos longe, sem som, de vez em quando)
  kit.fxUpd.push(bat(kit, V3(-1.3, 19.4, 1.0), V3(1.2, 18.6, -6.6), 75));
  // ══ (§209) O ATALHO DO CAPÍTULO 3: o nicho dos degraus de mão e o alçapão no fundo do poço (só com ?cap3=1) ══
  const tampa = new THREE.Group(); // (a tampa do alçapão: gira na dobradiça de trás; o ferrolho embaixo dela)
  const ferrolho = new THREE.Group();
  const tampaBox: Box = { min: V3(0, -99, 0), max: V3(0, -99, 0) }; // (a tampa em pé, para o dado; fechada, some)
  const ACX = (ALC.x0 + ALC.x1) / 2;
  const ACZ = (ALC.z0 + ALC.z1) / 2;
  if (ATALHO) {
    const N = NICHO;
    const NW = 0.4;
    // O NICHO: cavado na parede, de pedra como ela; o fundo, os dois lados e o teto; embaixo do patamarzinho, o maciço (a cara dele, virada para
    // o fundo do nicho, é a dos degraus de mão)
    // (o fundo é fino: atrás dele, a 10 cm, fica a caixa da Ponte de Madeira do capítulo 1, embaixo da galeria dela, por trás da parede do fosso)
    block(N.x0 - 0.05, N.x0, N.z0 - NW, N.z1 + NW, PO.y, N.h + NW, false);
    block(N.x0, N.sx1, N.z0 - NW, N.z0, PO.y, N.h + NW, false);
    block(N.x0, N.sx1, N.z1, N.z1 + NW, PO.y, N.h + NW, false);
    block(N.x0, N.sx1, N.z0, N.z1, N.h, N.h + NW, false);
    block(N.x0, X0, N.borda, N.z1, PO.y, 0, false, M.dressed);
    floor(N.x0, X0, N.z0, N.borda, PO.y);
    floor(N.x0, X0, N.borda, N.z1, 0);
    rects.push([N.x0 - 0.05, N.z0 - NW, N.x0, N.z1 + NW], [N.x0, N.z0 - NW, N.sx1, N.z0], [N.x0, N.z1, N.sx1, N.z1 + NW], [N.x0, N.borda, X0, N.z1, 0]);
    // a capa clara na beira do patamarzinho (como a da borda do poço: «aqui acaba o chão») e os DEGRAUS DE MÃO na cara do maciço: dois montantes
    // que passam 0,95 m do patamarzinho (onde se segura para sair) e os degraus de ferro, a cada 30 cm
    kit.add(floorPlane(N.x0, N.sx1, N.borda, N.borda + 0.3, 0.003, copeM, ST));
    const xr = (N.x0 + N.sx1) / 2;
    const zr = N.borda - 0.1;
    // (a escada é para se entrar nela: as peças ficam fora da colisão do jogador; o dado tem a caixa dela)
    const worn = new THREE.MeshLambertMaterial({ color: 0x8a8e8c, emissive: 0x16181a }); // (os degraus claros, gastos de mão: leem no escuro)
    const lad = new Map<THREE.Material, THREE.BufferGeometry[]>([[worn, []], [ironM, []], [darkM, []]]);
    const lb = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => lad.get(m)!.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
    for (let y = PO.y + 0.3; y < -0.05; y += 0.3) {
      lb(worn, 0.46, 0.035, 0.04, xr, y, zr);
      for (const sd of [-1, 1]) lb(ironM, 0.03, 0.03, 0.1, xr + sd * 0.21, y, N.borda - 0.05);
    }
    for (const sd of [-1, 1]) {
      lb(darkM, 0.05, 0.95 - PO.y, 0.05, xr + sd * 0.25, (PO.y + 0.95) / 2, zr);
      lb(darkM, 0.05, 0.05, 0.16, xr + sd * 0.25, 0.95, zr + 0.06); // (a ponta dobrada para o patamarzinho)
    }
    lad.forEach((gs, m) => {
      const mesh = new THREE.Mesh(mergeGeometries(gs)!, m);
      mesh.userData.noCollide = true;
      kit.add(mesh, false);
    });
    boxes.push({ min: V3(N.x0, PO.y, zr - 0.05), max: V3(N.sx1, 1, N.borda) });
    // o chão gasto de quem usou o atalho: do alçapão ao nicho, e do patamarzinho ao corredor
    kit.wear([[ALC.x1 + 0.35, ACZ], [ALC.x1 + 0.35, -10.75], [xr, -10.75]], 0.6, PO.y);
    kit.wear([[xr, N.borda + 0.3], [xr, -8.4], [X0 + 0.6, -8.4]], 0.6, 0);
    // O ALÇAPÃO: o aro (cantoneira de ferro rente ao piso, em volta da boca) e a TAMPA, com as frestas em volta (3 cm). Em cima, só ferro: a chapa,
    // duas cintas e a dobradiça; nada de argola (não se abre daqui). Embaixo, as travessas e o FERROLHO, que corre para o batente da torre
    {
      const aro: THREE.BufferGeometry[] = [];
      const w = ALC.x1 - ALC.x0;
      const d = ALC.z1 - ALC.z0;
      aro.push(new THREE.BoxGeometry(w + 0.16, 0.02, 0.08).translate(ACX, PO.y + 0.01, ALC.z0 - 0.04));
      aro.push(new THREE.BoxGeometry(w + 0.16, 0.02, 0.08).translate(ACX, PO.y + 0.01, ALC.z1 + 0.04));
      aro.push(new THREE.BoxGeometry(0.08, 0.02, d).translate(ALC.x0 - 0.04, PO.y + 0.01, ACZ));
      aro.push(new THREE.BoxGeometry(0.08, 0.02, d).translate(ALC.x1 + 0.04, PO.y + 0.01, ACZ));
      const am = new THREE.Mesh(mergeGeometries(aro)!, ironM);
      am.userData.noCollide = true; // (2 cm no chão: o jogador e o dado passam por cima)
      kit.add(am, false);
      tampa.position.set(ACX, PO.y, ALC.z0 + 0.03);
      const P = new Parts();
      const lw = w - 0.06;
      const ld = d - 0.06;
      P.box(lw, 0.05, ld, darkM, 0, -0.025, ld / 2); // a chapa (o alto rente ao piso)
      for (const sx of [-0.3, 0.3]) P.box(0.08, 0.016, ld - 0.04, ironM, sx, 0.008, ld / 2); // as cintas
      for (const sx of [-0.38, 0.38]) P.box(0.12, 0.05, 0.06, ironM, sx, 0, -0.01); // a dobradiça
      for (const zz of [0.2, ld - 0.2]) P.box(lw - 0.1, 0.04, 0.06, ironM, 0, -0.07, zz); // as travessas (embaixo)
      const FX = -lw / 2 + 0.12; // (o ferrolho corrido: passa 6 cm da beira da tampa, no batente da torre)
      for (const xx of [FX - 0.06, FX + 0.12]) P.box(0.05, 0.035, 0.09, ironM, xx, -0.075, ld / 2); // as guias do ferrolho
      P.bake(tampa, kit.surfaces);
      const F = new Parts();
      F.box(0.36, 0.035, 0.045, ironM, 0, 0, 0);
      F.box(0.03, 0.08, 0.03, ironM, 0.16, -0.03, 0); // (a manopla, para baixo: é por baixo que se corre)
      F.bake(ferrolho, null);
      ferrolho.position.set(FX, -0.08, ld / 2);
      ferrolho.userData.x0 = FX;
      tampa.add(ferrolho);
      tampa.traverse((o) => (o.userData.noCollide = true)); // (fechada, é o piso; aberta, a caixa `tampaBox` e o retângulo dela)
      kit.group.add(tampa);
      // as paredes da boca, para o dado que cai nela (até o patamar do alto da torre, lá embaixo)
      for (const [x0, x1, z0, z1] of [[ALC.x0 - 0.3, ALC.x0, ALC.z0 - 0.3, ALC.z1 + 0.3], [ALC.x1, ALC.x1 + 0.3, ALC.z0 - 0.3, ALC.z1 + 0.3], [ALC.x0, ALC.x1, ALC.z0 - 0.3, ALC.z0], [ALC.x0, ALC.x1, ALC.z1, ALC.z1 + 0.3]])
        boxes.push({ min: V3(x0, ALC.fundo, z0), max: V3(x1, PO.y - 0.02, z1) });
    }
  }
  B.flush(kit);

  // ══ O ESTADO ══
  let solved = false;
  let falling = false;
  let clock = 0;
  let aimIdx = -1;
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let prevState = ctx.die.state;
  let cranking = false;
  let crankTo = 0; // aonde a manivela leva a gaiola (o k da roda: 0 = no alto, 1 = no patamar)
  let standY = 0; // a altura em que o jogador estava de pé por último (para ver uma queda)
  let gateK = 0; // a grade da porta da gaiola (0 = em cima, aberta; 1 = embaixo, fechada)
  // (§209) a tampa do alçapão: o tempo desde que se abriu (-1 = fechada; quem carrega o jogo com ela aberta já a acha em pé)
  let tampaT = aberto() ? 2 : -1;
  let tampaBateu = tampaT >= 2;
  const poseTampa = () => {
    const kb = Math.min(1, Math.max(0, tampaT) / 0.35);
    ferrolho.position.x = (ferrolho.userData.x0 ?? 0) + 0.2 * kb;
    const kl = Math.max(0, Math.min(1, (tampaT - 0.45) / 1.1));
    tampa.rotation.x = -1.63 * (1 - (1 - kl) ** 3);
    const up = kl > 0.5;
    tampaBox.min.set(ALC.x0, up ? PO.y : -99, ALC.z0 - 0.1);
    tampaBox.max.set(ALC.x1, up ? PO.y + ALC.z1 - ALC.z0 - 0.04 : -99, ALC.z0 + 0.12);
  };
  if (ATALHO) poseTampa();
  const gate = shotGate(ctx.die);
  const lit = (p: { fire?: number }, on: boolean, dt: number) => (p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6));
  const atStop = (y: number) => Math.abs(gaiolaY - y) < 0.03 && !roda.moving && !cranking;
  const pedraHang = (q: Pend) => cestoY - 0.06 - q.c.comp; // o alto da pedra pendurada
  const hang = (q: Pend) => {
    q.state = 'hang';
    q.t = 0;
    q.vy = 0;
    q.flame.visible = false;
    q.ropeMat.color.setHex(ROPE);
  };
  const place = () => {
    gaiolaY = roda.ya;
    cestoY = roda.yb;
    gaiola.position.y = gaiolaY;
    cesto.position.y = cestoY;
    sock.y = cestoY;
    for (const g of gaiolaBoxes) {
      g.b.min.y = gaiolaY + g.y0;
      g.b.max.y = gaiolaY + g.y1;
    }
    for (const c of cestoBoxes) {
      c.b.min.y = cestoY + c.y0;
      c.b.max.y = cestoY + c.y1;
    }
    for (const q of pend) {
      const top = cestoY - 0.06;
      if (q.state === 'hang' || q.state === 'burn') {
        q.y = top - q.c.comp;
        setRope(q, top, q.y);
      } else if (q.state === 'down' || q.state === 'fall') setRope(q, top, top - q.c.comp * 0.35);
      q.stone.position.set(q.c.x, q.y, CZ);
      q.box.min.y = q.y - q.s - 0.02;
      q.box.max.y = q.y + 0.04;
    }
    chain.update();
    wheel.spin(roda.turn);
    gLamp.pos.set(GX, gaiolaY - LAMP_DY, LAMP_Z); // (o lampião da gaiola leva a luz junto)
    igualG.center.y = gaiolaY + GA.alto - 0.28;
  };
  const setRope = (q: Pend, top: number, bot: number) => {
    q.rope.visible = top - bot > 0.01;
    q.rope.scale.y = Math.max(0.01, top - bot);
    q.rope.position.set(q.c.x, (top + bot) / 2, CZ);
  };
  const resetAll = () => {
    for (const q of pend) hang(q);
    roda.reset();
    cranking = false;
    place();
    chain.update(true);
  };
  place();
  kit.bake(); // (cenógrafo: a fumaça das tochas e as sombras de contato num desenho só; depois do `place`, com a cartela da gaiola no lugar)
  const burn = (q: Pend) => {
    q.state = 'burn';
    q.t = 0;
    ctx.sfx('ignite', `elev-${q.c.id}`);
  };
  const ropeHit = (q: Pend, p: THREE.Vector3) => {
    if (q.state !== 'hang') return false;
    const top = cestoY - 0.06;
    // (o alto do braço do cesto é cestoY - 0,02: a caixa dele, `cestoBoxes`)
    return Math.hypot(p.x - q.c.x, p.z - CZ) < R + FOLGA && p.y > top - q.c.comp - q.s - 0.1 && p.y < cestoY - 0.02 + R + 0.03;
  };
  // (a física do dado chama `clampDie` a cada passo: o Fogo que entra na zona de uma corda fica anotado aqui, e o `update` do quadro o usa)
  let touch = -1;
  const inGaiola = (x: number, z: number, feet: number) => inR({ x0: GA.x0 + 0.05, x1: GA.x1 - 0.02, z0: GA.z0 + 0.05, z1: GA.z1 - 0.05 }, x, z) && Math.abs(feet - gaiolaY) < 0.45;

  // (§209) o chão no nicho dos degraus de mão: o fundo do poço na boca e embaixo dos degraus; a subida (rente ao fundo do nicho, `sx1` para
  // dentro), de s0 a s1; o patamarzinho no chão da entrada. A subida só pega quem já está nela (até 60 cm abaixo, como um degrau): quem chega
  // de lado, no fundo do poço, fica no fundo do poço
  const nicho = (x: number, z: number, feet: number): { h: number; k: string } => {
    const N = NICHO;
    if (x <= N.sx1 && z > N.s0) {
      const h = z >= N.s1 ? 0 : PO.y + ((0 - PO.y) * (z - N.s0)) / (N.s1 - N.s0);
      if (h <= feet + 0.6) return { h, k: 'degraus' };
      return { h: PO.y, k: 'nicho' };
    }
    if (x > N.sx1 && z >= PO.z1) return { h: 0, k: 'nicho' }; // (o vão do patamarzinho, na espessura da parede)
    if (x > N.sx1 && z >= N.borda - 0.3) return { h: feet > -0.5 ? 0 : PO.y, k: 'nicho' };
    return { h: PO.y, k: 'nicho' };
  };
  // o chão de cada ponto, com as peças onde estão agora; `feet` escolhe o andar (embaixo, no patamar, no alto, na gaiola)
  const floorAt = (x: number, z: number, feet: number): { h: number; k: string } => {
    if (z > Z1) return { h: 0, k: 'fora' };
    if (x > X1 && Math.abs(z - SALA.portaNova.z) < 0.95 && feet > PA.y - 0.6 && feet < PA.y + 2) return { h: PA.y, k: 'fora' }; // (o vão da porta nova, §135)
    if (x > X1) return { h: feet > PA.y + 2 ? TO.y : 0, k: 'fora' };
    if (ATALHO && x < X0 && z > NICHO.z0 && z < NICHO.z1) return nicho(x, z, feet); // (§209: o nicho dos degraus de mão, na parede da esquerda)
    x = Math.min(X1, Math.max(X0, x));
    z = Math.max(Z0, z);
    const g = inR(GAI, x, z);
    if (g && feet >= gaiolaY - 0.45) return { h: gaiolaY, k: 'gaiola' };
    // o alto
    if (feet >= TO.y - 0.6 && (inR(TOPO_MAIN, x, z) || inR(TOPO_FAIXA, x, z))) return { h: TO.y, k: 'topo' };
    // a escada e o maciço da direita (o topo dele é o patamar)
    if (x >= ES.x0) {
      if (z > ES.z1) return { h: 0, k: 'baixo' };
      if (z > PA.z1) return { h: Math.min(ES.n, Math.ceil((ES.z1 - z) / ES.piso - 1e-9)) * ALTO, k: 'escada' };
      return { h: PA.y, k: 'patamar' };
    }
    // o patamar (do lado do poço)
    if (feet >= PA.y - 0.6 && z <= PA.z1) {
      if (inR(AB, x, z)) {
        if (inR(CESTO_R, x, z) && feet >= cestoY - 0.25) return { h: cestoY, k: 'cesto' };
        return { h: PO.y, k: 'poco' };
      }
      if (g) return { h: PO.y, k: 'poco' }; // (o vão da gaiola, sem ela)
      if (inR(FRENTE, x, z) || inR(MURETA_MEIO, x, z)) return { h: PA.y + PA.guarda, k: 'mureta' };
      if (inR(CASA_TRAS, x, z) || inR(CASA_ESQ, x, z)) return { h: PA.y + 1.2, k: 'casa' };
      return { h: PA.y, k: 'patamar' };
    }
    // (§209) a boca do alçapão aberto: a descida pelos degraus de mão da torre, lá embaixo (do lado do núcleo, o x1, até o patamar do alto dela)
    if (ATALHO && feet < PA.y - 0.6 && inR(ALC, x, z) && aberto()) {
      if (x >= ALC_SUB.x1 || z < ALC_SUB.z0 || z > ALC_SUB.z1) return { h: PO.y, k: 'alcapao' }; // (na beira: o pé ainda no piso)
      if (x < ALC_SUB.x0) return { h: ALC.fundo, k: 'alcapao' }; // (longe dos degraus: cai-se no patamar lá embaixo)
      return { h: ALC.fundo + ((PO.y - ALC.fundo) * (x - ALC_SUB.x0)) / (ALC_SUB.x1 - ALC_SUB.x0), k: 'alcapao' };
    }
    // embaixo: o corredor da entrada e o poço do contrapeso (de borda aberta)
    if (z <= PO.z1) {
      if (inR(CESTO_R, x, z) && feet >= cestoY - 0.25) return { h: cestoY, k: 'cesto' };
      return { h: PO.y, k: 'poco' };
    }
    return { h: 0, k: 'baixo' };
  };
  const groundY = (x: number, z: number, feet = 0) => floorAt(x, z, feet).h;
  const dieY = () => (ctx.die.state === 'hand' ? 99 : ctx.die.pos.y - R);

  // A MANIVELA, A PASSAGEM (DESIGN.md §179): com tudo parado e o dado fora das peças, a manivela do andar em que o jogador está.
  //  - de DENTRO da gaiola, parada neste andar: a Casa a leva ao outro andar, com ele (o `groundY` lê a gaiola, como na subida pelo peso);
  //  - de FORA: a Casa chama a gaiola a este andar (de onde ela estiver, até do meio do poço); com ela já aqui, só repõe as pedras caídas.
  // Rodar sempre repõe as pedras (o caminho sem a manivela recomeça); o dado não pode estar no cesto nem na gaiola (recolher é de qualquer lugar).
  const kDe = (y: number) => (y === PA.y ? 1 : 0); // (o k da roda com a gaiola parada no andar y)
  const crankAlvo = (y: number): number | null => {
    if (cranking || roda.moving || onGaiola() || onCesto()) return null;
    const feet = ctx.feetY();
    if (Math.abs(feet - y) >= 0.6) return null;
    const aqui = Math.abs(roda.k - kDe(y)) < 0.001;
    if (inGaiola(ctx.player.pos.x, ctx.player.pos.z, feet)) return aqui ? 1 - kDe(y) : null;
    return !aqui || pend.some((q) => !hangs(q)) ? kDe(y) : null;
  };
  const interactables: Interactable[] = manivelas.map((mv) => ({
    pos: V3(SALA.manivela.x, mv.y + 1.15, MAN_Z + 0.2),
    r: SALA.manivela.r, // (de dentro da gaiola: de toda a faixa da porta, por onde se entra, e da maior parte do piso)
    // (narrador: «Rodar», não «Girar»: no celular, GIRAR é o botão que troca a face do dado, ao lado do AGIR deste aviso)
    label: T('Rodar a manivela', 'Wind the crank', 'Mover la manivela'),
    enabled: () => crankAlvo(mv.y) !== null,
    use: () => {
      const alvo = crankAlvo(mv.y);
      if (alvo === null) return;
      crankTo = alvo;
      cranking = true;
      ctx.sfx('chainRun');
      ctx.sfx('liftStart');
      for (const q of pend) if (!hangs(q)) q.state = 'rise';
    },
  }));

  const update = (dt: number, t: number) => {
    clock += dt;
    // (§209) a tampa do alçapão: o ferrolho corre (por baixo) e ela sobe até ficar em pé, encostada na dobradiça
    if (ATALHO && tampaT < 0 && aberto()) tampaT = 0;
    if (tampaT >= 0 && tampaT < 2) {
      tampaT += dt;
      poseTampa();
      if (tampaT >= 1.55 && !tampaBateu) {
        tampaBateu = true;
        ctx.sfx('gateSill', 'alcapao', V3(ACX, PO.y, ALC.z0)); // (sonoplasta, §230: a chapa de ferro grossa batendo em pé; era a sapata da grade)
      }
    }
    // (cenógrafo) as chamas dos lampiões
    for (const l of lamps) {
      l.flame.material.map = kit.frame(t * 8 + l.ph * 3);
      const f = 1 + 0.06 * Math.sin(t * 5.3 + l.ph) + 0.04 * Math.sin(t * 12.1 + l.ph * 2);
      l.e.intensity = l.base * f;
      l.glow.material.opacity = 0.24 * f;
    }
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') lock = -1;
    prevState = d.state;
    // ── o dado de Fogo nas cordas ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready() && !cranking) {
      for (const [i, q] of pend.entries()) {
        if (i !== touch && !ropeHit(q, d.pos)) continue;
        if (lock >= 0 && lock !== i) continue;
        if (!gate.take()) break;
        burn(q);
        break;
      }
    }
    touch = -1;
    // ── as cordas queimando, as pedras caindo no fundo do poço (e subindo de volta com a manivela) ──
    for (const q of pend) {
      if (q.state === 'burn') {
        if (!ctx.paused()) q.t += dt; // (a corda só solta depois da cena do dado queimando)
        const k = Math.min(1, q.t / BURN);
        q.flame.visible = true;
        q.flame.material.map = kit.frame(t * 9 + q.c.x);
        q.flame.position.set(q.c.x, cestoY - 0.2, CZ + 0.03);
        q.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : 0x5a4630);
        if (k >= 1) {
          ctx.sfx('ropeSnap'); // (§180)
          q.state = 'fall'; // (a pedra soltou: deste quadro em diante ela não pesa no cesto)
          q.vy = 0;
          q.flame.visible = false;
        }
      } else if (q.state === 'fall') {
        q.vy -= 14 * dt;
        q.y += q.vy * dt;
        const fl = PO.y + q.s;
        if (q.y <= fl) {
          q.y = fl;
          q.state = 'down';
          ctx.sfx('stoneFall'); // (a pedra no fundo do poço; §180)
        }
      } else if (q.state === 'rise') {
        // a manivela: a pedra sobe pela corda nova até o braço do cesto
        q.ropeMat.color.setHex(ROPE);
        q.y = Math.min(pedraHang(q), q.y + CRANK * 1.5 * dt);
        setRope(q, cestoY - 0.06, q.y);
      }
    }
    // a corda sob a mira clareia
    const aimed = aimIdx;
    aimIdx = -1;
    for (const [i, q] of pend.entries()) if (q.state === 'hang') q.ropeMat.color.setHex(aimed === i ? 0xe0b878 : ROPE);
    // ── a corrente: a regra da roda; com a manivela, a Casa gira a roda até o andar pedido (`crankTo`) ──
    if (cranking) {
      const step = (CRANK / CURSO) * dt;
      const k = roda.k < crankTo ? Math.min(crankTo, roda.k + step) : Math.max(crankTo, roda.k - step);
      roda.set(k);
      if (k !== crankTo) ctx.chain?.(0.8); // (a corrente correndo enquanto a manivela leva a gaiola, ~7 s; DESIGN.md §180)
      for (const mv of manivelas) mv.g.rotation.z -= dt * 5 * (crankTo > 0.5 ? -1 : 1);
      const pedras = pend.every((q) => q.state !== 'rise' || q.y >= pedraHang(q) - 1e-3);
      if (k === crankTo && pedras) {
        for (const q of pend) if (q.state === 'rise') hang(q);
        cranking = false;
        roda.set(crankTo);
        ctx.sfx('liftStop');
      }
    } else roda.update(dt);
    place();
    // a cartela do IGUAL (na gaiola e na roda): acende enquanto a corrente segura sozinha (os dois lados iguais e parada)
    // (L2, DESIGN.md §159) não com o dado de Peso parado no cesto: era aí que ela dizia «empatou» (o porquê de a gaiola não subir); o IGUAL foi
    // ensinado na s3, e a gaiola parada já é a resposta do mundo
    const igual = roda.equal && !roda.moving && !cranking && !(ctx.die.state === 'rest' && ctx.die.face === 2 && onCesto());
    lit(igualG.panels[0], igual, dt);
    lit(igualR.panels[0], igual, dt);
    // a grade da porta da gaiola: fecha enquanto ela anda
    gateK += ((roda.moving || cranking ? 1 : 0) - gateK) * Math.min(1, dt * 8);
    portao.position.y = (1 - gateK) * (GA.alto - 1.15);
    // ── chegou ao alto: a sala está resolvida (a porta já está aberta) ──
    const p = ctx.player.pos;
    const feet = ctx.feetY();
    if (!solved && feet > TO.y - 0.1 && (inR(TOPO_MAIN, p.x, p.z) || inR(TOPO_FAIXA, p.x, p.z) || inGaiola(p.x, p.z, feet))) solved = true;
    // ── CAIR (mais de 1,2 m abaixo de onde estava de pé, fora da gaiola que desce): o escuro e a volta à entrada ──
    // (só com o jogador DENTRO da sala: as salas vizinhas também rodam o `update`, e quem anda na s8, mais baixa, caía no escuro em laço)
    const inside = p.x >= X0 - 0.05 && p.x <= X1 + 0.05 && p.z >= Z0 - 0.05 && p.z <= Z1 + 0.05;
    if (!inside || !ctx.here()) standY = feet; // (e `ctx.here()`, a guarda de todas as quedas, DESIGN.md §133.2)
    else if (!falling) {
      const f = floorAt(p.x, p.z, feet);
      // (na gaiola que desce, o piso já andou neste quadro e os pés só o alcançam no `vertical` do motor: a 1,2 m/s da manivela, com o quadro
      // lento, a diferença passa de 5 cm, e quem descia dentro dela «caía». Quem está na gaiola, até 30 cm acima do piso dela, está de pé)
      if (Math.abs(feet - f.h) < 0.05 || (f.k === 'gaiola' && feet - f.h > -0.05 && feet - f.h < 0.3)) standY = feet;
      // (§209) nos degraus de mão da boca do alçapão não se cai: desce-se (e quem desce passa para a torre, a outra sala). Cair do chão da entrada
      // no poço continua sendo o escuro e a volta à entrada, com o alçapão aberto ou não (a frente do poço é o cesto: ninguém pisa ali)
      if (f.k === 'alcapao') standY = feet;
      if (feet < standY - 1.2 || (f.k === 'cesto' && feet < f.h + 0.15)) {
        falling = true;
        ctx.blackout(2.5, () => {
          ctx.toEntrance();
          standY = 0;
          falling = false;
        });
      }
    }
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__elevador = {
      state: () => ({
        gaiola: +gaiolaY.toFixed(2),
        cesto: +cestoY.toFixed(2),
        k: +roda.k.toFixed(3),
        massa: [roda.mass('a'), roda.mass('b')],
        igual: roda.equal && !roda.moving,
        moving: roda.moving,
        cranking,
        crankTo,
        cordas: pend.map((q) => `${q.c.id}:${q.state}`),
        on: { gaiola: onGaiola(), cesto: onCesto() },
        solved,
        falling,
      }),
      rope: (id: string) => {
        const q = pend.find((r) => r.c.id === id)!;
        return [q.c.x, cestoY - 0.06 - q.c.comp / 2, CZ];
      },
      cesto: () => [CX, cestoY, CZ],
      burn: (id: string) => {
        const q = pend.find((r) => r.c.id === id)!;
        if (q.state === 'hang') burn(q);
      },
      crank: (i = 0) => interactables[i].enabled() && (interactables[i].use(), true), // (0 = a do patamar, 1 = a do alto)
      crankOn: () => interactables.map((it) => it.enabled()),
      reset: () => resetAll(), // (testes: a Casa repõe, sem a manivela)
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Volta à Biblioteca',
    // (narrador: ele olha para cima do fundo de um poço, como ao acordar; a regra da sala fica com a sala)
    subtitle: T('De novo no fundo.', 'At the bottom again.', 'Otra vez en el fondo.'),
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    // (DESIGN.md §135) as duas passagens para a Biblioteca: do vão do patamar à porta nova do térreo dela, e da ponta do corredor da porta do alto
    // ao vão da passarela de cima (o motor faz os corredores; esta sala é a dona dos dois)
    links: [
      { id: 'bib-terreo', at: { x: X1 + TW, z: SALA.portaNova.z, dx: 1, dz: 0 }, y: PA.y, own: true },
      { id: 'bib-alto', at: { x: X1 + CORRIDOR, z: SALA.porta.z, dx: 1, dz: 0 }, y: TO.y, own: true },
      // (§209) o atalho do capítulo 3: o alçapão no fundo do poço do contrapeso (a dona é a s10, lá embaixo)
      ...(ATALHO ? [{ id: 'atalho-bib', at: { x: ACX, z: ACZ, dx: 0, dz: 0 }, y: PO.y, vertical: true }] : []),
    ],
    // (§209) a coluna do alçapão: abaixo do piso do poço, a torre da s10
    faixaY: ATALHO ? { min: PO.y - 0.05 } : undefined,
    // (§209) os degraus de mão (o nicho e a boca do alçapão) sobem e descem devagar
    ritmo: ATALHO
      ? (x, z, feet) => {
          if (x < X0 && x > NICHO.x0 && x <= NICHO.sx1 && z > NICHO.s0 - 0.05 && z < NICHO.s1 + 0.05) return RITMO;
          if (feet < PA.y - 0.6 && aberto() && inR(ALC_SUB, x, z)) return 0.13;
          return 1;
        }
      : undefined,
    entry: entrance.entry,
    exitDy: TO.y,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: { color: '#080b0b', near: 8, far: 34 },
    ambient: { color: 0x5c7c76, intensity: 0.95 },
    boxes: [...boxes, ...kit.boxes, ...gaiolaBoxes.map((g) => g.b), ...cestoBoxes.map((c) => c.b), ...pend.map((q) => q.box), ...(ATALHO ? [tampaBox] : [])],
    sockets: [],
    interactables,
    // (as gotas: uma no fundo do poço, embaixo do patamar; a outra cai lá do alto, 15 m, perto da borda, no chão molhado)
    // (§209: com o atalho, a gota do fundo pinga atrás da tampa do alçapão, não em cima da boca)
    ambience: { size: 0.9, drips: [ATALHO ? { x: -1.25, y: PO.y, z: -13.3 } : { x: -1.2, y: PO.y, z: -12.6 }, { x: -1.45, y: 0, z: -7.5 }] },
    rects: () => {
      // (as paredes do corredor da porta do alto só barram lá em cima: embaixo delas, no patamar, fica o vão da porta nova, §135)
      const out: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true).map((r): Rect => [r[0], r[1], r[2], r[3], r[4], TO.y])];
      // a gaiola: as grades dela (só para quem está dentro, na altura dela); a porta (o lado da direita) fecha enquanto ela anda
      const gy = gaiolaY;
      out.push([GA.x0, GA.z0, GA.x0 + 0.1, GA.z1, gy + 1.2, gy], [GA.x0, GA.z0, GA.x1, GA.z0 + 0.1, gy + 1.2, gy], [GA.x0, GA.z1 - 0.1, GA.x1, GA.z1, gy + 1.2, gy]);
      if (roda.moving || cranking) out.push([GA.x1 - 0.12, GA.z0, GA.x1, GA.z1, gy + 1.2, gy]);
      // os vãos da gaiola no patamar e no alto: fechados enquanto ela não está ali
      if (!atStop(PA.y)) out.push([GA.x1 - 0.02, GA.z0, GA.x1 + 0.12, GA.z1, PA.y + 1.2, PA.y]);
      if (!atStop(TO.y)) out.push([GA.x1 - 0.02, GA.z0, GA.x1 + 0.12, GA.z1, TO.y + 1.2, TO.y]);
      // o cesto, os braços e as pedras (penduradas ou caídas no fundo), do fundo do poço para cima: quem chegasse ali já caiu (o escuro); no
      // patamar, a guarda os separa do caminho
      out.push([PEDRAS_X0, CESTO_R.z0, PEDRAS_X1, CESTO_R.z1, cestoY + B0, PO.y]);
      if (ATALHO && tampaT > 0.9) out.push([ALC.x0, ALC.z0 - 0.12, ALC.x1, ALC.z0 + 0.14, PO.y + 1.2, PO.y]); // (§209: a tampa aberta, em pé)
      return out;
    },
    // a mira de Fogo: sobre uma corda ainda presa (o raio passa a menos de 20 cm dela, na altura dela)
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      const hh = dir.x * dir.x + dir.z * dir.z;
      if (!cranking && hh > 1e-4)
        pend.forEach((q, i) => {
          if (q.state !== 'hang') return;
          const top = cestoY - 0.06;
          const bot = top - q.c.comp - q.s;
          // (o ponto do raio que passa mais perto da vertical da corda, no plano; ali ele tem de estar na altura da corda ou da pedra)
          const tt = ((q.c.x - o.x) * dir.x + (CZ - o.z) * dir.z) / hh;
          if (!(tt > 0.3 && tt < 12)) return;
          const lat = Math.hypot(o.x + dir.x * tt - q.c.x, o.z + dir.z * tt - CZ);
          const py = o.y + dir.y * tt;
          // (olhando bem para baixo, um passo no plano vale muitos na altura: a folga cresce com a inclinação)
          const slack = 0.08 * Math.abs(dir.y) / Math.sqrt(hh);
          if (lat > 0.2 || py < bot - 0.15 - slack || py > top + 0.05 + slack) return;
          if (tt < bt) {
            bt = tt;
            bi = i;
            best = V3(q.c.x, Math.max(top - q.c.comp + 0.06, Math.min(top - 0.06, py)), CZ);
          }
        });
      aimIdx = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready() || cranking) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      pend.forEach((q, i) => {
        if (q.state !== 'hang' || (lock >= 0 && lock !== i)) return;
        const top = cestoY - 0.06;
        const c = V3(q.c.x, Math.max(top - q.c.comp + 0.06, Math.min(top - 0.06, p.y)), CZ);
        const dd = c.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = c;
        }
      });
      return best;
    },
    clampDie(p, vel, e, r) {
      // (o Fogo encostando numa corda ou no braço dela, neste passo, antes de a caixa do braço o empurrar de volta)
      if (touch < 0 && !cranking && ctx.die.face === 3 && ctx.die.state === 'flying' && gate.ready())
        for (const [i, q] of pend.entries())
          if ((lock < 0 || lock === i) && ropeHit(q, p)) {
            touch = i;
            break;
          }
      if (p.y > RH - r) {
        p.y = RH - r;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + r) {
        p.x = X0 + r;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - r) {
        p.x = X1 - r;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + r) {
        p.z = Z0 + r;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - r) {
        p.z = Z1 - r;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    dieFloor: (x, z) => (aberto() && inR(ALC, x, z) ? ALC.fundo : floorAt(x, z, dieY() + 0.1).h), // (§209: o dado cai pela boca até o patamar da torre)
    holdsDie: () => onGaiola() || onCesto(),
    // (a porta do alto leva ao 2º andar da Biblioteca, §135; o fim da demonstração é a porta do Arquivo Alto, a s10, §136)
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      solved = false;
      falling = false;
      standY = 0;
      resetAll();
      for (const p of [igualG.panels[0], igualR.panels[0]]) p.fire = 0;
    },
    skip() {
      // resolvida: a gaiola no patamar, as pedras nas cordas (3 contra 3, IGUAL: fica). Não mostra o caminho sem a manivela (§179: antes, a
      // corda do PEQUENO aparecia queimada, que é a resposta do segredo)
      solved = true;
      roda.set(1);
      place();
      chain.update(true);
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// ── as peças de desenho da sala (as mesmas das Pontes Levadiças) ────────────────────────────────────────────────────────────────────────────
function placed(g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
// as partes de uma peça que anda, juntadas numa malha por material dentro do grupo dela (um desenho por material)
class Parts {
  private by = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Mesh) {
    m.updateMatrix();
    let g = m.geometry.clone().applyMatrix4(m.matrix);
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const list = this.by.get(m.material as THREE.Material) ?? [];
    list.push(g);
    this.by.set(m.material as THREE.Material, list);
    m.geometry.dispose();
  }
  box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
    this.add(placed(new THREE.BoxGeometry(w, h, d), mat, x, y, z));
  }
  bake(parent: THREE.Object3D, surfaces: THREE.Object3D[] | null) {
    this.by.forEach((geos, mat) => {
      const m = new THREE.Mesh(mergeGeometries(geos)!, mat);
      geos.forEach((g) => g.dispose());
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      surfaces?.push(m);
    });
    this.by.clear();
  }
}
