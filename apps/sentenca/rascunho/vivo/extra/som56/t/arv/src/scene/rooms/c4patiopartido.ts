// CAPÍTULO 4 · SALA 7 · O PÁTIO PARTIDO (docs/cap4/puzzles.md §7; docs/cap4/planta.md §4 e §7; PUZZLES.md Sala 68; DESIGN.md §252;
// `tools/verify_c4_patiopartido.mjs`). MÁQUINA: A FECHADURA QUE SE LÊ DOS DOIS LADOS. Publicada em 23/12.
// O LUGAR: um pátio do templo partido ao meio. A metade sul está de pé, lajeada (o pátio de cima, +1); a metade norte caiu 1 m, com as lajes
// partidas e o entulho. Na beira, a TELA: seis ESTELAS de pé numa mureta partida e, no meio delas, um PORTÃO de grade com a argola. Atrás do portão,
// de pé, a LAJE que o tranca (DOIS na face do pátio, CINCO na de dentro); a corrente da Casa pende da trave em cima dela. No pátio, doze estelas
// soltas nos berços delas (a GUARDA), com caminho em volta de cada uma. Cada estela tem uma palavra em cada face (a sul e a norte); elas são
// COISAS (colar «estela»): trocam de berço pela Troca, e as duas palavras vão com elas. O ARCO da entrada perdeu o portão: ficaram os dois UMBRAIS,
// cada um uma pedra que atravessa a parede com uma palavra de cada lado (colar «umbral»: só trocam um com o outro).
// A REGRA (src/scene/patioLeitura.js, a MESMA do verificador): «Tentar abrir» o portão: a Casa lê a tela do pátio (as faces sul, de oeste para
// leste) e de dentro (as faces norte, de leste para oeste); as duas leituras têm de ser a mesma frase, e ela uma ordem que a Casa faz inteira (a
// Lacuna, cap. 2): «PEGAR PEDRA DOIS E ABRIR PORTA». Aceita: a corrente ergue a laje, o portão sobe e fica (a volta livre); senão, a recusa (o
// escuro, as dezoito estelas de volta aos berços, o jogador na entrada). Nada se mexe antes do «sim».
// A SOLUÇÃO (PUZZLES.md): com a face EM VEZ DE, f1 ↔ PEGAR|PORTA, f2 ↔ PEDRA|ABRIR, f3 ↔ DOIS|E, f4 ↔ E|DOIS, f5 ↔ ABRIR|PEDRA, f6 ↔ PORTA|PEGAR
// (cada estela da tela com a da guarda de mesma frente e o verso do lugar espelhado); «Tentar abrir».
// O SEGREDO (a GEMA 4, `patio`, §7.12): na metade que caiu, o nicho da parede norte com a argola. O lintel diz «PORTA TRÊS ABRIR PEDRA UM»; três
// pedaços caídos no entulho dão as palavras (casas de PALAVRA, uma lousa-painel em cada frase, só depois do portão). O nicho abre quando o lintel diz
// uma verdade da sala: a laje tem um nome de cada lado, «PEDRA DOIS IGUAL PEDRA CINCO». Errado: a recusa (as quatro frases de volta; o portão fica).
// O GRAYBOX: a arte fina é do `cenografo` (o pátio partido, as lajes quebradas, o entulho, a luz das trincas); as palavras são as propostas do
// enigmista (o `narrador` revisa), o nome na tela, a legenda e os autos são do narrador.
import * as THREE from 'three';
import { buildDoor, doorFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makeInscription, trocaPalavras, type Inscription } from '../inscription';
import { stairs } from './shell';
import { blocoGeo, c4Mats, entulho, malhaTeto, solido, tetoRocha } from './c4kit';
import { criaLuzFria } from '../luzfria';
import { makeGemNiche } from '../firegrid';
import { planPlace } from '../plan';
import { patioLeitura } from '../patioLeitura';
import { LEX } from '../../story/lexicon';
import type { Box, Casa, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argola } from '../argola'; // (§245) o portão e o nicho que julgam
import { arcoEntrada, artePatio, FALHA_FIXOS } from './c4patioArte'; // (§253) o lugar: a falha, a cornija, a rocha, o chão que caiu, a luz fria

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (as do projeto, docs/cap4/puzzles.md §7.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo,
// x = 56 + x e y = -8 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão da metade que caiu (-68 no mundo); o pátio de cima e
// a entrada ficam 1 m acima (a planta: entra-se a -67).
const SALA = {
  "sala": "O Pátio Partido",
  "planta": {"nivel": -68, "largura": 16, "comprimento": 18, "teto": 7},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [56.0, -8.0], "nota": "x do mundo = 56 + x; y do mundo = -8 + z (planta_cap4.py: a sala 7 em x 48 a 64, y -26 a -8)", "entrada": {"parede": "W", "z": -8.0, "de": "a s6 (o corredor de 4 m na y -16 do mundo, com a pergunta q21); entra-se a -67, no pátio de cima"}, "saida": {"parede": "N", "x": 0.0, "para": "a s8 (o corredor de 4 m na x 56 do mundo); sai-se a -68, do chão que caiu"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patio": {"rect": [-8.0, -10.6, 8.0, 0.0], "y": 1.0, "o_que_e": "a metade de pé: o pátio de cima, lajeado, com as estelas da guarda"},
  "desabado": {"rect": [-8.0, -18.0, 8.0, -10.6], "y": 0.0, "o_que_e": "a metade que caiu 1 m: lajes partidas e entulho; só se entra pelo portão da tela"},
  "arco": {"o_que_e": "o arco da entrada: o portão apodreceu, ficaram os dois umbrais, cada um uma pedra que atravessa a parede com uma palavra de cada lado", "colar": "umbral", "umbrais": {"UN": {"p": [-8.0, 1.0, -8.6], "oeste": "abrir", "leste": "porta"}, "US": {"p": [-8.0, 1.0, -7.4], "oeste": "porta", "leste": "abrir"}}},
  "tela": {"z": -10.4, "altura": 2.2, "colar": "estela", "portao": {"x": [-0.9, 0.9], "argola": true}, "lugares": [{"id": "f1", "x": -6.4}, {"id": "f2", "x": -4.4}, {"id": "f3", "x": -2.4}, {"id": "f4", "x": 2.4}, {"id": "f5", "x": 4.4}, {"id": "f6", "x": 6.4}], "o_que_e": "a fechadura do portão: seis estelas de pé numa mureta partida, na beira da metade que caiu; o portão de grade no meio. Lê-se do pátio (as faces sul, de oeste para leste) e de dentro (as faces norte, de leste para oeste)"},
  "laje": {"p": [0.0, 0.0, -11.6], "tamanho": [2.4, 2.4, 0.4], "sul": "n2", "norte": "n5", "corrente": [0.0, 5.6, -11.6], "o_que_e": "a laje de pé atrás do portão, que o tranca: DOIS talhado na face sul (vê-se pela grade), CINCO na face norte (só se vê do lado de dentro); a corrente da Casa pende da trave em cima dela"},
  "guarda": [{"id": "g1", "p": [-5.2, -2.2]}, {"id": "g2", "p": [-1.8, -2.2]}, {"id": "g3", "p": [1.8, -2.2]}, {"id": "g4", "p": [5.2, -2.2]}, {"id": "g5", "p": [-5.2, -4.8]}, {"id": "g6", "p": [-1.8, -4.8]}, {"id": "g7", "p": [1.8, -4.8]}, {"id": "g8", "p": [5.2, -4.8]}, {"id": "g9", "p": [-5.2, -7.4]}, {"id": "g10", "p": [-1.8, -7.4]}, {"id": "g11", "p": [1.8, -7.4]}, {"id": "g12", "p": [5.2, -7.4]}],
  "estelas": {
    "L1": ["pegar", "pegar"], "L2": ["pedra", "pedra"], "L3": ["n2", "n2"], "L4": ["e", "e"], "L5": ["abrir", "abrir"], "L6": ["porta", "porta"],
    "A1": ["pegar", "porta"], "A2": ["pedra", "abrir"], "A3": ["n2", "e"], "A4": ["e", "n2"], "A5": ["abrir", "pedra"], "A6": ["porta", "pegar"],
    "V1": ["pegar", "pedra"], "V2": ["pedra", "pegar"], "V3": ["n2", "abrir"], "V4": ["e", "pedra"], "V5": ["abrir", "porta"], "V6": ["porta", "abrir"]
  },
  "inicio": {"f1": "L1", "f2": "L2", "f3": "L3", "f4": "L4", "f5": "L5", "f6": "L6", "g1": "V4", "g2": "A6", "g3": "V1", "g4": "A3", "g5": "A1", "g6": "V5", "g7": "A4", "g8": "V2", "g9": "V6", "g10": "A2", "g11": "V3", "g12": "A5"},
  "porta": {"julgamento": "«Tentar abrir» o portão (olhando para ele, o da argola): a Casa lê a tela dos dois lados; se as duas leituras são a mesma frase e ela é uma ordem que a Casa pode fazer inteira (a Lacuna), faz: ergue a laje pela corrente e abre o portão; senão, ctx.recusa({ entrada: true })"},
  "gema": {
    "nicho": {"p": [5.6, 1.0, -17.95], "argola": true, "o_que_e": "o nicho da gema 4, na parede norte da metade que caiu, a leste da saída"},
    "textos": {
      "G": {"p": [5.6, 1.9, -17.95], "palavras": ["porta", "n3", "abrir", "pedra", "n1"], "o_que_e": "o lintel do nicho: a frase que a Casa julga"},
      "F1": {"p": [-5.0, 0.4, -14.0], "palavras": ["pedra", "n4", "pegar", "sino", "n0"], "o_que_e": "um lintel caído no entulho"},
      "F2": {"p": [-2.6, 0.6, -16.6], "palavras": ["mesa", "n5", "igual", "porta", "n2"], "o_que_e": "a base partida de uma estela"},
      "F3": {"p": [3.0, 0.5, -13.0], "palavras": ["livro", "n1", "dizer", "mesa", "n4"], "o_que_e": "um bloco rachado"}
    },
    "julgamento": "«Tentar abrir» o nicho (a argola): a Casa lê o lintel G; abre se ele é verdade; senão, ctx.recusa() (as palavras das quatro frases voltam; o portão, se já se abriu, fica aberto)"
  },
  "custo": {"toque": 3, "andar": 7, "tentar": 5, "recusa": 6, "pensar": 20, "pensar_gema": 6}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto; // (o chão de baixo a -68, o teto a -61)
const FAM = (w: string) => LEX[w]?.fam ?? '';
const REGRA = patioLeitura(SALA, { fam: FAM });
const PY = SALA.patio.y; // o pátio de cima (+1)
const ZB = SALA.patio.rect[1]; // a beira do pátio (-10,6): dali para o norte, o chão que caiu
const TZ = SALA.tela.z;
const [PX0, PX1] = SALA.tela.portao.x;
const PORTAO_H = SALA.tela.altura; // a grade: do pátio até 2,2 m acima dele
const MURETA_H = 1.2; // a mureta partida entre as estelas da tela (ninguém passa)
const EST = { w: 0.9, h: 2.0, d: 0.3, plinto: 0.08, letra: 0.4, yLetra: 1.3 }; // a estela: o bloco, o plinto do berço, o glifo e a altura dele
const ESCADA = { x0: -1.1, x1: 1.1, zLow: -11.4, zHigh: ZB, n: 3 }; // os degraus de entulho do portão para baixo
const [LW, LH, LD] = SALA.laje.tamanho;
const LZ = SALA.laje.p[2];
const LAJE_SOBE = 3.1; // (o pé da laje erguida: passa-se embaixo dela pelos degraus)
const TRAVE_Y = SALA.laje.corrente[1];
const POSTE_X = 1.55; // os dois postes da trave da corrente
// o umbral: a ombreira do portal, atravessa a parede (o corredor a oeste, o pátio a leste) e sai dela dos dois lados. (cenógrafo, 21/12) Os dois
// SÃO as ombreiras do arco: cada um encosta no lado do vão (`vao`: 1,24 m de passagem entre eles; eram 0,84 m), em cima da base dele (`pe`), com a
// imposta por cima (`imposta`); o z de cada um vem do lado dele no bloco SALA (o do norte, o do sul), a meia largura dele além da beira do vão
const UMB = { x0: -8.52, x1: -7.88, w: 0.36, vao: 1.24, pe: 0.1, h: 1.52, imposta: 0.14, letra: 0.24, yLetra: 1.3 };
const PRIMEIRO_SOL = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6']; // (o `skip`: a resposta, f1 a f6)

export function buildC4PatioPartido(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO (o pátio de cima e a metade que caiu), O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, ZB, Z1, PY, M.slabs, 2 * ST)); // o pátio de cima: as lajes de pé
  kit.add(floorPlane(X0, X1, Z0, ZB, 0, M.rockFloor, ST)); // a metade que caiu: a terra e as lajes partidas
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  // o corpo do pátio (1 m de pedra embaixo das lajes; a beira dele é a parede de 1 m que se vê de dentro)
  solido(B, M.dressed, boxes, [], X0, 0, ZB, X1, PY - 0.01, Z1);
  rects.push([X0, ZB, X1, Z1, PY - 0.01]);
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.dressed, boxes, rects, X1, 0, Z0 - 0.6, X1 + 0.6, H, Z1); // o leste
  solido(B, M.dressed, boxes, rects, X0 - 0.45, 0, Z0, X0, PY, Z1, { rect: false }); // (o pé da parede oeste, abaixo da entrada)
  rects.push([X0 - 0.45, Z0, X0, ZB]); // (a parede oeste da metade de baixo)
  // a ENTRADA (oeste, no pátio de cima: o arco que perdeu o portão) e a SAÍDA (norte, no chão de baixo: uma passagem, sempre aberta)
  // (cenógrafo, 21/12) a parede oeste do pátio de cima e o PORTAL da entrada (as bases, as impostas, o arco, a soleira): `c4patioArte.ts`
  const entrance = arcoEntrada({ B, M, kit, boxes, X0, Z0, Z1, H, PY, zc: SALA.mundo.entrada.z, u: UMB });
  const comS8 = !!planPlace('Entulho'); // i18n-ok (chave da planta: sem a s8, o corredor da passagem acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS8, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  door.setOpen(1);

  // ══ OS DEGRAUS DE ENTULHO do portão para baixo (do pátio ao chão que caiu, logo antes da laje) ══
  boxes.push(...stairs(kit, { x0: ESCADA.x0, x1: ESCADA.x1, zLow: ESCADA.zLow, zHigh: ESCADA.zHigh, yHigh: PY, n: ESCADA.n }));
  const passo = (ESCADA.zHigh - ESCADA.zLow) / ESCADA.n;
  for (let k = 0; k < ESCADA.n; k++) {
    const za = ESCADA.zLow + k * passo;
    const top = ((k + 1) * PY) / ESCADA.n;
    rects.push([ESCADA.x0 - 0.08, za, ESCADA.x0, za + passo, top], [ESCADA.x1, za, ESCADA.x1 + 0.08, za + passo, top]);
  }

  // ══ A TELA: a mureta partida, os pilares do portão, o portão de grade (com a argola) ══
  // (os trechos da mureta: entre as paredes, as estelas da tela e os pilares do portão)
  const MUR: [number, number][] = [];
  {
    const cortes = [X0, ...SALA.tela.lugares.flatMap((l) => [l.x - EST.w / 2 - 0.02, l.x + EST.w / 2 + 0.02]), PX0 - 0.22, PX1 + 0.22, X1].sort((p, q) => p - q);
    for (let i = 0; i + 1 < cortes.length; i += 2) if (cortes[i + 1] - cortes[i] > 0.05) MUR.push([cortes[i], cortes[i + 1]]);
  }
  MUR.forEach(([a, b], i) => {
    // (partida: cada trecho acaba numa altura; nunca abaixo de 1,2 m: ninguém pula)
    const h = MURETA_H + ((i * 37) % 5) * 0.06;
    B.stone(b - a, h, 0.3, M.dressed, (a + b) / 2, PY + h / 2, TZ);
    boxes.push({ min: V(a, PY, TZ - 0.15), max: V(b, PY + h, TZ + 0.15) });
  });
  // os dois pilares do portão e a verga partida em cima
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? PX0 - 0.22 : PX1;
    solido(B, M.dressed, boxes, [], x0, PY, TZ - 0.2, x0 + 0.22, PY + PORTAO_H + 0.5, TZ + 0.2);
  }
  B.stone(PX1 - PX0 + 0.6, 0.3, 0.4, M.dressed, 0, PY + PORTAO_H + 0.65, TZ);
  boxes.push({ min: V(PX0 - 0.3, PY + PORTAO_H + 0.5, TZ - 0.2), max: V(PX1 + 0.3, PY + PORTAO_H + 0.8, TZ + 0.2) });
  // (a linha da tela: ninguém passa, do pátio nem de baixo; o portão, só aberto)
  rects.push([X0, TZ - 0.2, PX0, TZ + 0.2], [PX1, TZ - 0.2, X1, TZ + 0.2]);
  // o PORTÃO: a grade de ferro (o olho passa, o dado não), a chapa com a argola no meio
  const portao = new THREE.Group();
  portao.position.set(0, PY, TZ);
  {
    const gw = PX1 - PX0;
    for (let x = PX0 + 0.09; x < PX1 - 0.05; x += 0.15) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.035, PORTAO_H, 0.035), M.iron);
      b.position.set(x, PORTAO_H / 2, 0);
      portao.add(b);
    }
    for (const y of [0.12, PORTAO_H * 0.5, PORTAO_H - 0.08]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.06, 0.05), M.iron);
      r.position.set(0, y, 0);
      portao.add(r);
    }
    argola(portao, 0, 1.15, 0.035, 0, { chapa: true });
  }
  kit.group.add(portao);
  const portaoBox: Box = { min: V(PX0, PY, TZ - 0.08), max: V(PX1, PY + PORTAO_H, TZ + 0.08) };

  // ══ A LAJE (de pé atrás do portão, DOIS no sul e CINCO no norte), A TRAVE E A CORRENTE ══
  const laje = new THREE.Group();
  {
    // (cenógrafo, §253: a laje é UM bloco, a pedra lavrada sem junta; um tom abaixo da pedra clara das coisas: ela não se troca)
    const lajeMat = M.stone.clone();
    lajeMat.color.setScalar(0.78);
    const m = new THREE.Mesh(blocoGeo(LW, LH, LD, 7711), lajeMat);
    m.position.y = LH / 2;
    m.castShadow = true;
    laje.add(m);
  }
  const lajeIns = [
    { ins: makeInscription(laje, { words: [SALA.laje.sul], x: 0, y: 1.45, z: LD / 2 + 0.008, nx: 0, nz: 1, size: 0.5, age: 0.3, seed: 7701 }, []), off: V(0, 1.45, LD / 2 + 0.008) },
    { ins: makeInscription(laje, { words: [SALA.laje.norte], x: 0, y: 1.45, z: -LD / 2 - 0.008, nx: 0, nz: -1, size: 0.5, age: 0.3, seed: 7703 }, []), off: V(0, 1.45, -LD / 2 - 0.008) },
  ];
  for (const l of lajeIns) kit.inscriptions.push(l.ins);
  kit.group.add(laje);
  const lajeBox: Box = { min: V(-LW / 2, 0, LZ - LD / 2), max: V(LW / 2, LH, LZ + LD / 2) };
  // a trave (madeira) nos dois postes, e a corrente que desce dela até o alto da laje
  for (const sx of [-1, 1]) solido(B, M.woodV, boxes, rects, sx * POSTE_X - 0.1, 0, LZ - 0.1, sx * POSTE_X + 0.1, TRAVE_Y + 0.25, LZ + 0.1);
  B.stone(2 * POSTE_X + 0.4, 0.26, 0.26, M.wood, 0, TRAVE_Y + 0.13, LZ);
  boxes.push({ min: V(-POSTE_X - 0.2, TRAVE_Y, LZ - 0.13), max: V(POSTE_X + 0.2, TRAVE_Y + 0.26, LZ + 0.13) });
  const corrente = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.07), M.chain);
  kit.group.add(corrente);
  const roldana = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10), M.iron);
  roldana.rotation.x = Math.PI / 2;
  roldana.position.set(0, TRAVE_Y - 0.1, LZ);
  kit.group.add(roldana);

  // ══ O ARCO DA ENTRADA: os dois umbrais (cada um atravessa a parede com uma palavra de cada lado; colar «umbral») ══
  const obj: Record<string, THREE.Group> = {};
  const insDe: { coisa: string; ins: Inscription; off: THREE.Vector3; n: THREE.Vector3 }[] = [];
  for (const [id, u] of Object.entries(SALA.arco.umbrais)) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(blocoGeo(UMB.x1 - UMB.x0, UMB.h, UMB.w, 7721 + id.length * 3), M.stone);
    m.position.y = UMB.h / 2;
    m.castShadow = true;
    g.add(m);
    const hx = (UMB.x1 - UMB.x0) / 2 + 0.006;
    for (const [w, nx, seed] of [[u.oeste, -1, 7731], [u.leste, 1, 7737]] as const) {
      const off = V(nx * hx, UMB.yLetra - UMB.pe, 0); // (o grupo fica em cima da base)
      const ins = makeInscription(g, { words: [w], x: off.x, y: off.y, z: off.z, nx, nz: 0, size: UMB.letra, age: 0.35, seed: seed + (id === 'UN' ? 0 : 3) }, []);
      kit.inscriptions.push(ins);
      insDe.push({ coisa: id, ins, off, n: V(nx, 0, 0) });
    }
    obj[id] = g;
    kit.group.add(g);
  }
  const ZE = SALA.mundo.entrada.z;
  const ONDE_U: Record<string, number> = Object.fromEntries(Object.entries(SALA.arco.umbrais).map(([id, u]) => [id, ZE + Math.sign(u.p[2] - ZE) * (UMB.vao / 2 + UMB.w / 2)]));
  for (const z of Object.values(ONDE_U)) {
    boxes.push({ min: V(UMB.x0, PY + UMB.pe, z - UMB.w / 2), max: V(UMB.x1, PY + UMB.pe + UMB.h, z + UMB.w / 2) });
    rects.push([UMB.x0, z - UMB.w / 2, UMB.x1, z + UMB.w / 2]);
  }

  // ══ AS ESTELAS (casas de coisa, colar «estela»): o bloco claro com uma palavra em cada face; os berços (o plinto) na tela e na guarda ══
  const BERCO: Record<string, { x: number; z: number }> = {};
  for (const l of SALA.tela.lugares) BERCO[l.id] = { x: l.x, z: TZ };
  for (const g of SALA.guarda) BERCO[g.id] = { x: g.p[0], z: g.p[1] };
  for (const [id, b] of Object.entries(BERCO)) {
    // o plinto do berço (o encaixe à vista: a laje clara comprida, do tamanho do pé da estela)
    B.stone(EST.w + 0.24, EST.plinto, EST.d + 0.24, M.collar, b.x, PY + EST.plinto / 2, b.z);
    boxes.push({ min: V(b.x - EST.w / 2 - 0.12, PY, b.z - EST.d / 2 - 0.12), max: V(b.x + EST.w / 2 + 0.12, PY + EST.plinto, b.z + EST.d / 2 + 0.12) });
    boxes.push({ min: V(b.x - EST.w / 2, PY, b.z - EST.d / 2), max: V(b.x + EST.w / 2, PY + EST.plinto + EST.h, b.z + EST.d / 2) });
    if (id.startsWith('g')) rects.push([b.x - EST.w / 2 - 0.12, b.z - EST.d / 2 - 0.12, b.x + EST.w / 2 + 0.12, b.z + EST.d / 2 + 0.12]);
  }
  Object.entries(SALA.estelas).forEach(([id, [sul, norte]], i) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(blocoGeo(EST.w, EST.h, EST.d, 7801 + i * 7), M.stone);
    m.position.y = EST.h / 2;
    m.castShadow = true;
    g.add(m);
    for (const [w, nz, seed] of [[sul, 1, 7811], [norte, -1, 7813]] as const) {
      const off = V(0, EST.yLetra, nz * (EST.d / 2 + 0.006));
      const ins = makeInscription(g, { words: [w], x: off.x, y: off.y, z: off.z, nx: 0, nz, size: EST.letra, age: 0.3, seed: seed + i * 19 }, []);
      kit.inscriptions.push(ins);
      insDe.push({ coisa: id, ins, off, n: V(0, 0, nz) });
    }
    obj[id] = g;
    kit.group.add(g);
  });

  // ══ A METADE QUE CAIU: o entulho (fora do caminho dos degraus à saída e ao nicho), as lajes partidas encostadas na beira do pátio ══
  entulho(B, M.dressed, 7901, X0 + 0.4, -12.6, -3.0, -11.0, 14);
  entulho(B, M.dressed, 7902, 2.2, -12.4, X1 - 0.4, -11.0, 12);
  entulho(B, M.dressed, 7903, X0 + 0.4, -17.6, -4.2, -15.6, 9);
  boxes.push({ min: V(X0 + 0.2, 0, -12.8), max: V(-2.8, 0.3, -10.8) }, { min: V(2.0, 0, -12.6), max: V(X1 - 0.2, 0.3, -10.8) }, { min: V(X0 + 0.2, 0, -17.8), max: V(-4.0, 0.25, -15.4) });
  for (const [x, z, ry, s] of [[-5.6, -11.2, 0.35, 7911], [-3.6, -11.0, -0.2, 7913], [3.4, -11.1, 0.25, 7917], [6.2, -11.3, -0.4, 7919]] as const) {
    const m = new THREE.Mesh(blocoGeo(1.3, 0.16, 0.9, s), M.dressed);
    m.position.set(x, 0.42, z);
    m.rotation.set(0.75, ry, 0);
    B.add(m);
    rects.push([x - 0.7, z - 0.5, x + 0.7, z + 0.5]);
    boxes.push({ min: V(x - 0.8, 0, z - 0.55), max: V(x + 0.8, 0.85, z + 0.55) });
  }

  // ══ A GEMA 4 (o segredo, §7.12): o nicho da parede norte com a argola e o lintel; os três pedaços caídos no entulho ══
  const GM = SALA.gema;
  const nicho = makeGemNiche(kit, ctx, GM.nicho.p[0], GM.nicho.p[1], GM.nicho.p[2], 0, 1, undefined, 'patio');
  argola(nicho.slab, 0, 0.12, 0.065, 0, { chapa: true });
  type Txt = { id: string; ins: Inscription; n: THREE.Vector3; pn: THREE.Vector3 };
  const textos: Txt[] = [];
  {
    // o lintel do nicho: a pedra lavrada saliente em cima dele
    const G = GM.textos.G;
    const zf = G.p[2] + 0.42;
    B.stone(1.8, 0.34, 0.42, M.dressed, G.p[0], G.p[1], G.p[2] + 0.21);
    boxes.push({ min: V(G.p[0] - 0.9, G.p[1] - 0.17, G.p[2]), max: V(G.p[0] + 0.9, G.p[1] + 0.17, zf) });
    rects.push([G.p[0] - 0.9, G.p[2], G.p[0] + 0.9, zf]); // (a cabeça bate na pedra do lintel)
    const ins = kit.inscribe({ words: G.palavras, x: G.p[0], y: G.p[1], z: zf + 0.006, nx: 0, nz: 1, size: 0.2, age: 0.35, seed: 7951 });
    textos.push({ id: 'G', ins, n: V(0, 0, 1), pn: V(0, 0, 1) });
    // os pedaços caídos: a frase na face sul de cada um (lê-se de quem vem dos degraus), o bloco atrás dela
    const ped: Record<string, [number, number, number]> = { F1: [1.75, 0.62, 0.5], F2: [1.7, 0.95, 0.6], F3: [1.7, 0.85, 0.6] };
    for (const k of ['F1', 'F2', 'F3'] as const) {
      const t = GM.textos[k];
      const [w, h, d] = ped[k];
      const m = new THREE.Mesh(blocoGeo(w, h, d, 7960 + k.charCodeAt(1)), M.dressed);
      m.position.set(t.p[0], h / 2, t.p[2] - d / 2);
      m.rotation.y = k === 'F2' ? 0.04 : -0.05;
      B.add(m);
      boxes.push({ min: V(t.p[0] - w / 2, 0, t.p[2] - d), max: V(t.p[0] + w / 2, h, t.p[2]) });
      rects.push([t.p[0] - w / 2, t.p[2] - d, t.p[0] + w / 2, t.p[2], h]);
      const ins = kit.inscribe({ words: t.palavras, x: t.p[0], y: t.p[1], z: t.p[2] + 0.006, nx: 0, nz: 1, size: 0.17, age: 0.45, seed: 7970 + k.charCodeAt(1) });
      textos.push({ id: k, ins, n: V(0, 0, 1), pn: V(0, 0.5, 0.87).normalize() });
    }
  }

  // ══ A LUZ E O LUGAR (cenógrafo, §253: `c4patioArte.ts`): a falha, as pilastras e a cornija, a rocha, o chão que caiu, o gasto; a fria é UMA só,
  // a do cacho grande que pende da falha em cima da beira; nada acende ══
  const lf = criaLuzFria({ seed: 7991, longe: [...Object.values(BERCO).map((b) => [b.x, PY + 1.3, b.z, 1.4] as [number, number, number, number]), [0, 1.4, LZ, 2.2], [GM.nicho.p[0], 1.4, GM.nicho.p[2], 1.6]] });
  artePatio({ kit, B, M, boxes, rects, caixa: SALA.caixa, H, PY, ZB, lf, berços: Object.values(BERCO) });

  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 7993, sobe: 1.1, fixos: [[0, LZ, 1.2], ...FALHA_FIXOS] }), M.rockTeto));

  // ══ O ESTADO: a estela de cada berço e o umbral de cada lado do arco ══
  let solved = false;
  let tSim = -1; // (o «sim»: a corrente ergue a laje, depois o portão sobe)
  let lajeK = 0;
  let portaoK = 0;
  let gemaAberta = false;
  const em: Record<string, string> = {};
  const Y = V(0, 1, 0);
  const tmp = V(0, 0, 0);
  const aplica = () => {
    for (const [casa, coisa] of Object.entries(em)) {
      const g = obj[coisa];
      if (casa in ONDE_U) g.position.set(UMB.x0 + (UMB.x1 - UMB.x0) / 2, PY + UMB.pe, ONDE_U[casa]);
      else g.position.set(BERCO[casa].x, PY + EST.plinto, BERCO[casa].z);
      // as palavras vão com a coisa (o caderno as lê onde ela está)
      for (const n of insDe) if (n.coisa === coisa) n.ins.center.copy(tmp.copy(n.off).applyAxisAngle(Y, g.rotation.y).add(g.position));
    }
  };
  const poeEstelas = () => {
    for (const [k, v] of Object.entries(SALA.inicio)) em[k] = v;
    em.UN = 'UN';
    em.US = 'US';
    aplica();
  };
  const tela = () => REGRA.LUG.map((l) => em[l]);
  const poeLaje = () => {
    const y = lajeK * LAJE_SOBE;
    laje.position.set(0, y, LZ);
    lajeBox.min.y = y;
    lajeBox.max.y = y + LH;
    for (const l of lajeIns) l.ins.center.copy(l.off).add(laje.position);
    const topo = y + LH;
    corrente.scale.y = Math.max(0.05, TRAVE_Y - 0.1 - topo);
    corrente.position.set(0, (TRAVE_Y - 0.1 + topo) / 2, LZ);
    portao.position.y = PY + portaoK * (PORTAO_H + 0.1);
    portaoBox.min.y = PY + portaoK * (PORTAO_H + 0.1);
    portaoBox.max.y = portaoBox.min.y + PORTAO_H;
  };

  // ══ AS CASAS (docs/cap4/puzzles.md §M.1): os 18 berços de estela e os 2 umbrais (coisa); as 20 palavras das quatro frases de dentro (palavra,
  // só depois do portão: antes, ninguém as alcança nem precisa) ══
  const casas: Casa[] = [];
  for (const [id, b] of Object.entries(BERCO)) {
    casas.push({
      id,
      especie: 'coisa',
      colar: SALA.tela.colar,
      ponto: V(b.x, PY + EST.plinto + 1.05, b.z),
      caixa: [b.x - EST.w / 2 - 0.08, PY, b.z - EST.d / 2 - 0.12, b.x + EST.w / 2 + 0.08, PY + EST.plinto + EST.h + 0.06, b.z + EST.d / 2 + 0.12],
      conteudo: () => em[id] ?? null,
      corpo: () => [obj[em[id]]],
    });
  }
  for (const [id, z] of Object.entries(ONDE_U))
    casas.push({
      id,
      especie: 'coisa',
      colar: SALA.arco.colar,
      ponto: V(UMB.x1, PY + UMB.yLetra, z),
      caixa: [UMB.x0 - 0.04, PY, z - UMB.w / 2 - 0.04, UMB.x1 + 0.32, PY + UMB.pe + UMB.h + 0.04, z + UMB.w / 2 + 0.04],
      conteudo: () => em[id] ?? null,
      corpo: () => [obj[em[id]]],
    });
  interface Lugar {
    ins: Inscription;
    i: number;
  }
  const lugar: Record<string, Lugar> = {};
  const hitDe: Record<string, THREE.Object3D> = {};
  for (const t of textos)
    t.ins.panels.forEach((pn, i) => {
      const id = `${t.id}:${i}`;
      lugar[id] = { ins: t.ins, i };
      casas.push({
        id,
        especie: 'palavra',
        familia: FAM(pn.id ?? ''),
        palavra: { insc: t.ins, i },
        ponto: pn.mesh.position.clone().addScaledVector(t.n, 0.06),
        raio: 0.18,
        ativa: () => solved,
        conteudo: () => pn.id,
        corpo: () => [pn.mesh, ...(hitDe[id] ? [hitDe[id]] : [])],
      });
    });
  const palavra = (id: string) => lugar[id].ins.panels[lugar[id].i].id!;
  const IDS_PAL = Object.keys(lugar);
  const START: Record<string, string> = Object.fromEntries(IDS_PAL.map((id) => [id, palavra(id)]));
  // as palavras de volta a um arranjo (a recusa, o recomeçar): trocas, família por família (a palavra vai inteira)
  const arranja = (alvo: Record<string, string>) => {
    for (const a of IDS_PAL) {
      if (palavra(a) === alvo[a]) continue;
      const b = IDS_PAL.find((x) => x !== a && palavra(x) === alvo[a] && palavra(x) !== alvo[x]);
      if (b) trocaPalavras(lugar[a].ins, lugar[a].i, lugar[b].ins, lugar[b].i);
    }
  };
  // AS LOUSAS-PAINEL (§184): cada frase de dentro (cinco palavras juntas: nunca mira fina)
  const hitMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
  for (const t of textos) {
    const ids = t.ins.panels.map((_, i) => `${t.id}:${i}`);
    const ps = t.ins.panels.map((p) => p.mesh.position);
    const ctr = ps.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / ps.length);
    const w = Math.max(...ps.map((p) => Math.abs(p.x - ctr.x))) + 0.3;
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(2 * w, 0.62), hitMat);
    hit.position.copy(ctr).addScaledVector(t.n, 0.04);
    const alvos: PainelAlvo[] = ids.map((id) => ({ p: lugar[id].ins.panels[lugar[id].i].mesh.position.clone(), n: t.n.clone(), obj: lugar[id].ins.panels[lugar[id].i].mesh }));
    const painel: Painel = {
      center: (out) => out.copy(ctr),
      normal: t.pn.clone(),
      span: 0.42,
      largura: w + 0.1,
      pick: 0.3,
      alvos: () => alvos,
      ativo: () => ctx.here() && solved && !gemaAberta,
      rotulo: T('Tocar a frase', 'Touch the sentence', 'Tocar la frase'),
      dica: { pc: T('Clique numa palavra', 'Click a word', 'Haz clic en una palabra'), toque: T('Toque numa palavra', 'Tap a word', 'Toca una palabra') },
    };
    hit.visible = false;
    hit.userData.aimOnly = true;
    hit.userData.noCollide = true;
    hit.userData.noPlan = true;
    hit.userData.painel = painel;
    kit.group.add(hit);
    kit.surfaces.push(hit);
    for (const id of ids) hitDe[id] = hit;
  }

  const poeInicio = () => {
    poeEstelas();
    arranja(START);
    solved = false;
    tSim = -1;
    lajeK = 0;
    portaoK = 0;
    poeLaje();
  };
  poeInicio();

  // OS JULGAMENTOS: «Tentar abrir» o portão (olhando para ele) e o nicho (depois do portão)
  const gemaVerdade = () => REGRA.verdade(textos[0].ins.panels.map((p) => p.id ?? ''));
  const interactables: Interactable[] = [
    {
      pos: V(0, PY + 1.1, TZ + 0.5),
      r: 1.8,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved && ctx.aim().d.z < -0.35,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (REGRA.julga(tela()) === null) {
          solved = true;
          tSim = 0;
          ctx.sfx('cap4', 'fuste', V(0, TRAVE_Y, LZ));
        } else ctx.recusa({ entrada: true });
      },
    },
    {
      pos: V(GM.nicho.p[0], GM.nicho.p[1], GM.nicho.p[2] + 0.7),
      r: 1.8,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => solved && !gemaAberta && ctx.aim().d.z < -0.3,
      use: () => {
        if (!solved || gemaAberta || ctx.dark() > 0) return;
        if (gemaVerdade()) {
          gemaAberta = true;
          nicho.open();
        } else ctx.recusa();
      },
    },
    nicho.interactable,
  ];

  const estado = () => ({ estelas: { ...em }, palavras: Object.fromEntries(IDS_PAL.map((id) => [id, palavra(id)])), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__patio = () => ({ ...estado(), tela: tela(), fora: REGRA.lerFora(tela()), dentro: REGRA.lerDentro(tela()), julga: REGRA.julga(tela()), lintel: textos[0].ins.panels.map((p) => p.id), gema: gemaVerdade(), gemaAberta, laje: lajeK, portao: portaoK });

  // o chão: o pátio a +1 (do sul até a beira), os degraus do portão, a metade que caiu a 0
  const groundY = (x: number, z: number) => {
    if (z >= ZB) return PY;
    if (x >= ESCADA.x0 && x <= ESCADA.x1 && z > ESCADA.zLow) return Math.min(PY, (Math.ceil((z - ESCADA.zLow) / passo - 1e-6) * PY) / ESCADA.n);
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'O Pátio Partido', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Metade ficou de pé.', 'Half of it is still standing.', 'La mitad sigue en pie.'), // (narrador, 21/12: a do construtor fica; embaixo de «Tropeço», o que caiu e o que não caiu; docs/cap4/textos.md §13)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PY,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(X0 + 1.0, PY, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2 + 0.25, // (de frente para o leste, um pouco para o norte: o pátio, a guarda e a tela ao fundo, o portão)
    fog: { color: '#060505', near: 12, far: 38 },
    ambient: { color: 0x6c96ae, intensity: 2.53 }, // (§268; antes, cenógrafo, §253: o banho frio do capítulo; a luz fria é uma só, a do cacho da falha)
    boxes: [...boxes, portaoBox, lajeBox, ...kit.boxes],
    interactables,
    ambience: { size: 0.85, raros: [{ som: 'graos', cada: [30, 75] }] },
    autoAim: { raio: 7, chega: true }, // (o alcance não conta: anda-se até qualquer estela)
    casas: () => casas,
    trocar(a, b) {
      if (a in em && b in em) {
        [em[a], em[b]] = [em[b], em[a]];
        aplica();
        return { a: [obj[em[a]]], b: [obj[em[b]]], som: ['pedra', 'pedra'] };
      }
      trocaPalavras(lugar[a].ins, lugar[a].i, lugar[b].ins, lugar[b].i);
      return { a: [lugar[a].ins.panels[lugar[a].i].mesh], b: [lugar[b].ins.panels[lugar[b].i].mesh] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects()];
      if (portaoK < 0.85) r.push([PX0, TZ - 0.15, PX1, TZ + 0.15]);
      if (lajeK < 0.6) r.push([-LW / 2, LZ - LD / 2, LW / 2, LZ + LD / 2]);
      return r;
    },
    clampDie(p, vel, e, Rd) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) bb('y', H - Rd, -1);
      if (p.x < X0 + Rd) bb('x', X0 + Rd, 1);
      else if (p.x > X1 - Rd) bb('x', X1 - Rd, -1);
      if (p.z < Z0 + Rd) bb('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) bb('z', Z1 - Rd, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      nicho.update(dt, t);
      // o «sim»: a corrente ergue a laje (DOIS de um lado, CINCO do outro) e o portão sobe e fica
      if (tSim >= 0 && portaoK < 1) {
        const t0 = tSim;
        tSim += dt;
        const u = Math.min(1, Math.max(0, (tSim - 0.3) / 1.8));
        lajeK = u * u * (3 - 2 * u);
        if (t0 < 2.2 && tSim >= 2.2) ctx.sfx('door');
        if (tSim >= 2.2) portaoK = Math.min(1, portaoK + dt / 1.3);
        poeLaje();
      }
    },
    reset() {
      poeInicio();
      gemaAberta = false;
      nicho.reset();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: as estelas de volta, se o portão não abriu; as quatro frases de dentro de volta sempre. O nicho aberto e a gema ficam
    recomecar() {
      if (!solved) poeEstelas();
      arranja(START);
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as seis estelas da resposta na tela, a laje em cima, o portão aberto (a volta livre)
    skip() {
      poeEstelas();
      PRIMEIRO_SOL.forEach((s, i) => {
        const f = REGRA.LUG[i];
        const g = Object.keys(em).find((k) => em[k] === s)!;
        [em[f], em[g]] = [em[g], em[f]];
      });
      aplica();
      solved = true;
      tSim = 99;
      lajeK = 1;
      portaoK = 1;
      poeLaje();
    },
    isSolved: () => solved,
    bonus: () => gemaAberta || nicho.taken,
    dispose() {},
  };
}
