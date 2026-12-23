// CAPÍTULO 4 · SALA 12 · SEM NOME (docs/cap4/puzzles.md §12; docs/cap4/planta.md §4 e §7; PUZZLES.md Sala 73; `tools/verify_c4_semnome.mjs`).
// SÓ LÍNGUA: O QUE SE DIZ, NÃO COMO SE DIZ. O dado não é peça (nenhuma casa da Troca, nenhum eco). Publicada em 23/12.
// O LUGAR: o Arquivo na rocha. Entra-se pelo sul, num patamar 1 m acima do chão; as paredes de NICHOS sobem 18 m no escuro, cheias de tábuas iguais
// (os vereditos, «VOCÊ CONDENADO CONFIRMADO»; umas poucas com DE NOVO ou PERGUNTA no lugar da marca), alguns vazios. Ninguém tem nome: todas dizem
// VOCÊ. Na parede norte, a ESTANTE de noventa nichos (cinco colunas de dezoito): embaixo, os quinze ao alcance da mão, onde as tábuas não dizem o
// veredito, mas o que cada um FEZ; seis tábuas fora do lugar, encostadas no pé dela. Uma PASSARELA corre na frente da estante, 3,9 m acima (a escada
// na parede leste): só dela se leem as duas fileiras seguintes. A saída, na parede oeste, tem a argola: ela julga.
// A REGRA (src/scene/semnomeLeitura.js, a MESMA do verificador): cada coluna guarda as tábuas que DIZEM O MESMO, com outras palavras, e nunca há duas
// colunas para a mesma coisa. O número antes da coisa conta e depois dela é nome; X ANTES Y = Y DEPOIS X; quem vê e quem faz não se trocam.
// A SOLUÇÃO (PUZZLES.md Sala 73): uma das tábuas guardadas está na coluna errada (na 4ª, «… UM PEDRA E DOIS PEDRA», que é da 2ª: do alto se vê que a
// 4ª é a das pedras UM e DOIS); a que diz uma coisa que nenhuma coluna diz abre a coluna vazia. Mexe-se nas tábuas pela lousa-painel: tocar uma
// tábua a levanta (ela vem para o lado, maior); tocar um nicho a guarda (ou troca as duas). «Tentar abrir». Errado: a recusa (o escuro, as tábuas de volta; o jogador fica).
// A CENA DO ESCRIVÃO (C4.6, força 3) fica FORA do puzzle: o lugar dela está reservado na parede leste, perto da entrada (`SALA.cena`: onde ele apaga as
// marcas, o degrau em que senta, a câmera, as duas saídas); quem a monta é a cena, depois. As marcas das quatro tábuas da fileira de baixo são malhas
// soltas (`CENA_MARCAS`): a manga as apaga.
// A ARTE (cenógrafo): `rooms/c4semnomeArte.ts`; aqui, só o que é do puzzle. As frases das tábuas, o nome na tela, a legenda e os autos já passaram pelo `narrador`
// (docs/cap4/textos.md §15); os textos da cena do Escrivão estão em `src/story/c4cena.ts`.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { crispGlyphMips } from '../glyphtex';
import { drawGlyph } from '../../book/font';
import { glyphsOf } from '../../story/lexicon';
import type { Inscription, InscriptionPanel } from '../inscription';
import { stairs } from './shell';
import { c4Mats, caixaM, entulho, malhaTeto, tetoRocha } from './c4kit';
import { arteSemNome } from './c4semnomeArte'; // (a arte: o que é só lugar)
import { semnomeLeitura } from '../semnomeLeitura';
import { planPlace } from '../plan';
import type { Box, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';
import { QUARTO_MUDO } from '../ambience';
import { cenaEscrivao } from './semnomeCena';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (docs/cap4/puzzles.md §12.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo, x = 53 + x e
// y = -28 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-94 no mundo); a entrada fica 1 m acima, num patamar.
const SALA = {
  "sala": "Sem Nome",
  "planta": {"nivel": -94, "largura": 18, "comprimento": 18, "teto": 18},
  "caixa": {"X0": -9, "X1": 9, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [53.0, -28.0], "nota": "x do mundo = 53 + x; y do mundo = -28 + z (planta_cap4.py: a sala 12 em x 44 a 62, y -46 a -28)", "entrada": {"parede": "S", "x": 0.0, "de": "a s11 (o corredor de 6 m na x 53 do mundo); entra-se a -93, 1 m acima do chão: o patamar"}, "saida": {"parede": "W", "z": -13.0, "para": "a s13 (a -94): a porta que julga"}},
  "patamar": {"rect": [-2.0, -2.0, 2.0, 0.0], "y": 1.0, "nota": "os degraus descem para o norte"},
  "estante": {
    "parede": "N", "x0": -2.5, "passo": 1.0, "linhas": 18, "baixo": [3.15, 2.25, 1.35], "alto": [5.65, 4.8],
    "nota": "cinco colunas de dezoito nichos (noventa). `baixo`: as três fileiras ao alcance da mão (o jogador guarda e tira); `alto`: as duas que só se leem da passarela (não se tocam); as treze de cima ficam no escuro",
    "colunas": [
      {"id": "c1", "alto": [["alguem", "ver", "voce", "pegar", "livro"]]},
      {"id": "c2", "alto": [["voce", "pegar", "livro", "depois", "n3", "pedra"]]},
      {"id": "c3", "alto": []},
      {"id": "c4", "alto": [["voce", "pegar", "livro", "depois", "pedra", "n1", "e", "pedra", "n2"], ["voce", "pegar", "pedra", "n2", "e", "pedra", "n1", "antes", "livro"]]},
      {"id": "c5", "alto": [["voce", "ver", "alguem", "pegar", "livro"], ["alguem", "pegar", "livro", "e", "voce", "ver", "alguem"]]}
    ]
  },
  "tabuas": {
    "T1": ["alguem", "ver", "voce", "pegar", "livro"],
    "T2": ["voce", "pegar", "livro", "e", "alguem", "ver"],
    "T3": ["voce", "pegar", "n3", "pedra", "antes", "livro"],
    "T4": ["voce", "pegar", "livro", "depois", "n3", "pedra"],
    "T5": ["voce", "pegar", "livro", "depois", "n1", "pedra", "e", "n2", "pedra"],
    "T6": ["voce", "pegar", "livro", "antes", "n3", "pedra"],
    "T7": ["voce", "pegar", "livro", "antes", "n2", "pedra", "e", "n1", "pedra"],
    "T8": ["voce", "pegar", "livro", "depois", "pedra", "n2", "e", "pedra", "n1"],
    "T9": ["voce", "pegar", "pedra", "n1", "e", "pedra", "n2", "antes", "livro"],
    "T10": ["voce", "pegar", "livro", "e", "alguem", "ver", "voce"],
    "T11": ["alguem", "pegar", "livro", "e", "voce", "ver"]
  },
  "inicio": {"T1": "c1:0", "T2": "c1:1", "T3": "c2:0", "T4": "c2:1", "T5": "c4:0", "T6": "b2", "T7": "b5", "T8": "b1", "T9": "b4", "T10": "b6", "T11": "b3"},
  "pe": {"vagas": ["b1", "b2", "b3", "b4", "b5", "b6"], "x0": -2.375, "passo": 0.95, "y": 0.48, "z": -17.46, "o_que_e": "o pé da estante: a soleira de pedra em que as tábuas fora do lugar ficam encostadas"},
  "passarela": {"y": 3.9, "parapeito": 1.3, "rect": [-3.6, -18.0, 7.6, -16.4], "escada": {"rect": [7.6, -15.4, 9.0, -9.2], "degraus": 16, "nota": "sobe para o norte, colada à parede leste"}, "patamar": [7.6, -18.0, 9.0, -15.4], "o_que_e": "a passarela do arquivista: dela se leem as duas fileiras do alto; do chão, o parapeito e a distância as escondem"},
  "vereditos": {"frase": ["voce", "condenado", "conf"], "outras": [["voce", "condenado", "denovo"], ["voce", "condenado", "perg"]], "o_que_e": "as tábuas de todas as outras paredes (e as treze fileiras do alto da estante): CONDENADO só avistado; nada delas entra no puzzle"},
  "porta": {"z": -13.0, "julgamento": "«Tentar abrir» (olhando para ela, a da argola): nenhuma tábua fora da estante; em cada coluna, todas as tábuas (as do alto também) dizem o mesmo; nenhuma coisa em duas colunas. Senão, ctx.recusa(): as tábuas voltam ao lugar do começo"},
  "cena": {
    "o_que_e": "o lugar RESERVADO da cena do Escrivão (docs/ROTEIRO_CENAS_4-7.md C4.6; força 3), fora do puzzle: a parede leste, perto da entrada. Quem a monta é a cena, depois",
    "gatilho": {"rect": [-2.0, -4.5, 9.0, 0.0], "nota": "do patamar já se vê ele de lado, a ~8 m"},
    "apaga": {"p": [8.05, -6.7], "olha": "E", "nota": "de lado para a entrada, passando a manga nas marcas da fileira de baixo (as quatro tábuas de `marcas`), do norte para o sul"},
    "senta": {"p": [8.33, -4.6], "y": 0.42, "olha": "W", "nota": "no degrau de pedra ao pé dos nichos, de frente para o jogador; a chave no cinto do lado da tocha (o sul)"},
    "marcas": [[-6.4, 1.35], [-5.4, 1.35], [-4.4, 1.35], [-3.4, 1.35]],
    "perto": 2.0, "para_a": 6.0,
    "dado": {"p": [8.33, 0.42, -3.7], "nota": "onde ela põe o dado (no degrau, entre os dois)"},
    "camera": {"p": [6.1, 1.62, -4.35], "olha": [8.4, 1.05, -4.55]},
    "sai_entregou": {"caminho": [[7.0, -5.2], [2.5, -9.5], [-6.0, -12.8], [-8.6, -13.0]], "nota": "pelo caminho principal, à frente: a porta oeste a deixa passar e fecha atrás dela (a sala continua por resolver)"},
    "sai_ficou": {"caminho": [[8.0, -7.4], [8.9, -8.1], [9.9, -8.1]], "nota": "entre os nichos: a fresta escura da parede leste (x 9 a 10,2; z -8,6 a -7,6)"}
  },
  "custo": {"mover": 4, "ler": 6, "andar": 12, "tentar": 5, "recusa": 6, "pensar": 15}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const REGRA = semnomeLeitura(SALA);
const [PX0, PZ0, PX1] = SALA.patamar.rect;
const PAT = { x0: PX0, x1: PX1, z0: PZ0, y: SALA.patamar.y };
const DEG = { zLow: PZ0 - 1.2, n: 5 };
const E = SALA.estante;
const PROF = 0.38; // a fundura dos nichos
const FZ = Z0 + PROF; // a face da estante
const TAB = { w: 0.86, h: 0.78, d: 0.05, g: 0.265 }; // uma tábua (todas iguais): três por três glifos
const PS = SALA.passarela;
const [WX0, , WX1, WZ1] = PS.rect;
const [SX0, SZ0, SX1, SZ1] = PS.escada.rect; // a escada (sobe para o norte)
const SN = PS.escada.degraus;
const FRESTA = { z0: -8.6, z1: -7.6, x: 10.2, h: 2.4 }; // a fresta entre os nichos (a cena)
const colX = (i: number) => E.x0 + E.passo * (i + 0.5);

// (a cena) as marcas CONFIRMADO das quatro tábuas da fileira de baixo da parede leste, soltas: a manga as apaga
export const CENA_MARCAS: THREE.Mesh[] = [];

// ── A ESCRITA DE UMA TÁBUA: até nove palavras, três por linha, a cal no sulco (o mesmo traço das inscrições), numa imagem só ──
const CEL = 64;
const escritaMemo = new Map<string, THREE.CanvasTexture>();
function escrita(linhas: (string | null)[][], seed: number) {
  const chave = JSON.stringify(linhas);
  const ja = escritaMemo.get(chave);
  if (ja) return ja;
  const nc = Math.max(...linhas.map((l) => l.length));
  const c = document.createElement('canvas');
  c.width = nc * CEL;
  c.height = linhas.length * CEL;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const size = CEL * 0.9; // (um dedo de tábua entre um símbolo e o outro: as molduras não se encostam)
  const passa = (r: number, cor: string) => {
    for (let a = 0; a < 12; a++) {
      const dx = Math.round(Math.cos((a / 12) * Math.PI * 2) * r);
      const dy = Math.round(Math.sin((a / 12) * Math.PI * 2) * r);
      linhas.forEach((l, j) =>
        l.forEach((w, i) => {
          if (w) for (const gl of glyphsOf(w).slice(0, 1)) drawGlyph(g, gl, CEL * (i + 0.5) + dx, CEL * (j + 0.5) + dy, size, cor);
        }),
      );
    }
  };
  passa(3, '#15110f');
  passa(1.4, '#f1ebd9');
  // o desgaste: a cal descascou em pontos
  const im = g.getImageData(0, 0, c.width, c.height);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let k = 0; k < im.data.length; k += 4) {
    if (im.data[k + 3] === 0 || im.data[k] < 180) continue;
    const q = rnd();
    if (q < 0.06) (im.data[k] = 22), (im.data[k + 1] = 17), (im.data[k + 2] = 15);
    else if (q < 0.14) (im.data[k] = 186), (im.data[k + 1] = 176), (im.data[k + 2] = 154);
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  crispGlyphMips(t);
  escritaMemo.set(chave, t);
  return t;
}
const matEscrita = (t: THREE.Texture) =>
  new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.05, depthWrite: false, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
const VAZIO_MAT = new THREE.MeshBasicMaterial({ visible: false }); // (os alvos da leitura: não se desenham)

// a inscrição de uma tábua (para o caderno e as anotações): a escrita é um desenho só; cada palavra tem um alvo invisível para a mira
function lerTabua(g: THREE.Group, ws: string[], mat: THREE.MeshLambertMaterial): Inscription {
  const panels: InscriptionPanel[] = ws.map((id, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(TAB.g, TAB.h / 3), VAZIO_MAT);
    m.position.set(((i % 3) - 1) * TAB.g, (1 - Math.floor(i / 3)) * (TAB.h / 3 - 0.005), TAB.d / 2 + 0.012);
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    g.add(m);
    return { id, mesh: m, mat };
  });
  return { words: [...ws], center: new THREE.Vector3(), normal: new THREE.Vector3(0, 0, 1), panels, read: false, seeT: 0, hidden: false, setReveal() {}, extras: [mat], setGlow(v) { mat.emissiveIntensity = v; }, reveal() {} };
}

export function buildC4SemNome(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const bloco = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) => {
    if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3 || z1 - z0 < 1e-3) return;
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  bloco(M.rock, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte (atrás da estante)
  // o leste, com a FRESTA entre os nichos (o lugar por onde ele some, se o jogador fica com o dado)
  bloco(M.rock, X1, 0, Z0, X1 + 0.6, H, FRESTA.z0);
  bloco(M.rock, X1, 0, FRESTA.z1, X1 + 0.6, H, Z1 + 0.6);
  bloco(M.rock, X1, FRESTA.h, FRESTA.z0, X1 + 0.6, H, FRESTA.z1, false);
  bloco(M.rock, X1 + 0.6, 0, FRESTA.z0 - 0.3, FRESTA.x, FRESTA.h + 0.3, FRESTA.z0);
  bloco(M.rock, X1 + 0.6, 0, FRESTA.z1, FRESTA.x, FRESTA.h + 0.3, FRESTA.z1 + 0.3);
  bloco(M.rock, X1 + 0.6, FRESTA.h, FRESTA.z0, FRESTA.x, FRESTA.h + 0.3, FRESTA.z1, false);
  kit.add(floorPlane(X1, FRESTA.x, FRESTA.z0, FRESTA.z1, 0.002, M.rockFloor, ST));
  {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(FRESTA.z1 - FRESTA.z0, FRESTA.h), M.dark);
    f.position.set(FRESTA.x - 0.01, FRESTA.h / 2, (FRESTA.z0 + FRESTA.z1) / 2);
    f.rotation.y = -Math.PI / 2;
    f.userData.noPlan = true;
    kit.group.add(f);
    boxes.push({ min: V(FRESTA.x - 0.02, 0, FRESTA.z0), max: V(FRESTA.x + 0.3, FRESTA.h, FRESTA.z1) });
    rects.push([FRESTA.x - 0.02, FRESTA.z0, FRESTA.x + 0.3, FRESTA.z1]);
  }
  // a ENTRADA (sul, no patamar a +1) e a PORTA (oeste, no chão: a argola, julga)
  bloco(M.rock, X0, 0, Z1, X1, PAT.y, Z1 + 0.45, false);
  rects.push([X0, Z1, PAT.x0, Z1 + 0.45, PAT.y], [PAT.x1, Z1, X1, Z1 + 0.45, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS13 = !!planPlace('Debaixo do Templo'); // i18n-ok (chave da planta: sem a s13, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS13, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  // o PATAMAR e os degraus para o norte
  bloco(M.dressed, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, Z1, false);
  rects.push([PAT.x0, PAT.z0, PAT.x1, Z1, PAT.y]);
  boxes.push(...stairs(kit, { x0: PAT.x0 + 0.2, x1: PAT.x1 - 0.2, zLow: DEG.zLow, zHigh: PAT.z0, yHigh: PAT.y, n: DEG.n }));
  const dp = (PAT.z0 - DEG.zLow) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const za = DEG.zLow + k * dp;
    const top = ((k + 1) * PAT.y) / DEG.n;
    rects.push([PAT.x0 + 0.12, za, PAT.x0 + 0.2, za + dp, top], [PAT.x1 - 0.2, za, PAT.x1 - 0.12, za + dp, top]);
  }
  for (const x of [PAT.x0 + 0.1, PAT.x1 - 0.1]) {
    B.stone(0.2, 0.3, Z1 - PAT.z0, M.collar, x, PAT.y + 0.15, (PAT.z0 + Z1) / 2);
    boxes.push({ min: V(x - 0.1, PAT.y, PAT.z0), max: V(x + 0.1, PAT.y + 0.3, Z1) });
    rects.push([x - 0.1, PAT.z0, x + 0.1, Z1]);
  }

  // ══ AS TÁBUAS DOS VEREDITOS (todas as outras paredes e as treze fileiras do alto da estante): enfeite, num lote por escrita ══
  const veredito = [SALA.vereditos.frase, ...SALA.vereditos.outras].map((f, i) => {
    const t = escritaVeredito(f, 12100 + i);
    return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.05, depthWrite: false, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.16, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  });
  const BV = new Batch();
  let sv = 4177;
  const rv = () => ((sv = (sv * 16807) % 2147483647) & 0xffff) / 0x10000;
  // uma grade de nichos numa parede: os montantes e as prateleiras de pedra lavrada (a fundura PROF) e uma tábua em cada um (uns vazios)
  // `eixo`: a parede corre em x ('x', a face para +z) ou em z ('z', a face para `dir` em x); `a0..a1` = o trecho; `f` = a parede; `ys` = as prateleiras
  const grade = (o: { eixo: 'x' | 'z'; f: number; dir: number; a0: number; a1: number; n: number; ys: number[]; enche: (i: number, j: number) => boolean; rect?: boolean; alta?: boolean }) => {
    const L = (o.a1 - o.a0) / o.n;
    const y0 = o.ys[0];
    const y1 = o.ys[o.ys.length - 1];
    const cx = o.f + (o.dir * PROF) / 2;
    const poe = (mat: THREE.Material, a: number, y: number, la: number, h: number, d = PROF, c = cx) => (o.eixo === 'x' ? B.stone(la, h, d, mat, a, y, c) : B.stone(d, h, la, mat, c, y, a));
    for (let i = 0; i <= o.n; i++) poe(M.dressed, o.a0 + L * i, (y0 + y1) / 2, 0.1, y1 - y0);
    for (const y of o.ys) poe(M.dressed, (o.a0 + o.a1) / 2, y, o.a1 - o.a0 + 0.1, 0.09);
    if (y0 > 0.1 && !o.alta) poe(M.dressed, (o.a0 + o.a1) / 2, y0 / 2, o.a1 - o.a0 + 0.1, y0);
    // (o fundo dos nichos, escuro; a colisão é a estante inteira)
    const [b0, b1] = [Math.min(o.f, o.f + o.dir * PROF), Math.max(o.f, o.f + o.dir * PROF)];
    boxes.push(o.eixo === 'x' ? { min: V(o.a0 - 0.05, o.alta ? y0 : 0, b0), max: V(o.a1 + 0.05, y1 + 0.05, b1) } : { min: V(b0, 0, o.a0 - 0.05), max: V(b1, y1 + 0.05, o.a1 + 0.05) });
    if (o.rect !== false) rects.push(o.eixo === 'x' ? [o.a0 - 0.05, b0, o.a1 + 0.05, b1] : [b0, o.a0 - 0.05, b1, o.a1 + 0.05]);
    for (let i = 0; i < o.n; i++)
      for (let j = 0; j + 1 < o.ys.length; j++) {
        if (!o.enche(i, j)) continue;
        const a = o.a0 + L * (i + 0.5);
        const y = (o.ys[j] + o.ys[j + 1]) / 2;
        const h = Math.min(TAB.h, o.ys[j + 1] - o.ys[j] - 0.12);
        const c = o.f + o.dir * (PROF - 0.09);
        poe(M.stone, a, y, TAB.w, h, 0.05, c);
        const q = rv();
        const v = j < 5 || q < 0.86 ? 0 : q < 0.95 ? 1 : 2; // (as com DE NOVO e as poucas com PERGUNTA só no alto)
        const p = new THREE.Mesh(new THREE.PlaneGeometry(TAB.w * 0.92, h * 0.92), veredito[v]);
        p.position.set(o.eixo === 'x' ? a : c + o.dir * 0.03, y, o.eixo === 'x' ? c + o.dir * 0.03 : a);
        p.rotation.y = o.eixo === 'x' ? (o.dir > 0 ? 0 : Math.PI) : (o.dir * Math.PI) / 2;
        BV.add(p);
      }
  };
  const ALTAS = Array.from({ length: 14 }, (_, k) => 6.07 + k * 0.87); // as prateleiras das treze fileiras do alto
  const PRAT = Array.from({ length: 18 }, (_, k) => 0.9 + k * 0.95);
  // (a cena) a parede leste, perto da entrada: a fileira de baixo tem as quatro tábuas de `marcas`, com a marca solta
  grade({ eixo: 'z', f: X1, dir: -1, a0: -6.9, a1: -0.9, n: 6, ys: PRAT, enche: (_i, j) => (j === 0 ? false : rv() < 0.82) });
  grade({ eixo: 'z', f: X0, dir: 1, a0: -10.6, a1: -0.6, n: 10, ys: PRAT, enche: () => rv() < 0.8 });
  grade({ eixo: 'x', f: Z0, dir: 1, a0: -8.4, a1: -4.4, n: 4, ys: PRAT, enche: () => rv() < 0.8 });
  // (o sul, dos dois lados da entrada: só do alto, sobre a cornija; quem olha para trás vê que a parede continua)
  const SUL = Array.from({ length: 14 }, (_, k) => 4.35 + k * 0.95);
  for (const a0 of [-8.4, 2.5]) grade({ eixo: 'x', f: Z1, dir: -1, a0, a1: a0 + 5.9, n: 6, ys: SUL, enche: () => rv() < 0.78, rect: false, alta: true });
  // o degrau de pedra ao pé dos nichos da parede leste (onde ele senta)
  bloco(M.stone, X1 - PROF - 0.62, 0, -6.6, X1 - PROF, SALA.cena.senta.y, -2.6);

  // ══ A ESTANTE da parede norte: cinco colunas de dezoito nichos (noventa) ══
  {
    const ys = [...E.baixo.map((y) => y - 0.45), E.baixo[0] + 0.45].sort((a, b) => a - b); // 0,9 a 3,6
    const mont = (y0: number, y1: number) => {
      for (let i = 0; i <= 5; i++) B.stone(0.1, y1 - y0, PROF, M.dressed, E.x0 + i * E.passo, (y0 + y1) / 2, Z0 + PROF / 2);
    };
    const prat = (y: number, h = 0.09) => B.stone(5.1, h, PROF, M.dressed, 0, y, Z0 + PROF / 2);
    mont(ys[0], ys[3]);
    ys.forEach((y) => prat(y));
    B.stone(5.1, ys[0], PROF, M.dressed, 0, ys[0] / 2, Z0 + PROF / 2); // o pé
    B.stone(5.1, 4.37 - 3.6, PROF, M.dressed, 0, (4.37 + 3.6) / 2, Z0 + PROF / 2); // a faixa cega atrás da passarela
    mont(4.37, ALTAS[13]);
    for (const y of [4.37, 5.22, ...ALTAS]) prat(y);
    boxes.push({ min: V(-2.55, 0, Z0), max: V(2.55, ALTAS[13], FZ) });
    rects.push([-2.55, Z0, 2.55, FZ]);
    // as treze fileiras do alto: vereditos (uns vazios), no escuro
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 13; j++) {
        if (rv() < 0.2) continue;
        const y = (ALTAS[j] + ALTAS[j + 1]) / 2;
        B.stone(TAB.w, 0.7, 0.05, M.stone, colX(i), y, FZ - 0.09);
        const q = rv();
        const p = new THREE.Mesh(new THREE.PlaneGeometry(TAB.w * 0.92, 0.64), veredito[q < 0.84 ? 0 : q < 0.95 ? 1 : 2]);
        p.position.set(colX(i), y, FZ - 0.06);
        BV.add(p);
      }
    // a soleira do pé (as tábuas fora do lugar encostadas nela)
    bloco(M.collar, -2.95, 0, FZ, 2.95, 0.08, -17.18, false);
    rects.push([-2.95, FZ, 2.95, -17.18, 3.0]);
  }

  // ══ A PASSARELA do arquivista (o parapeito cheio esconde as duas fileiras de quem está no chão), a escada na parede leste e o patamar dela ══
  {
    const y = PS.y;
    bloco(M.wood, WX0, y - 0.16, Z0, WX1, y, WZ1, false); // (o tabuado e o parapeito de tábuas; a escada e o patamar são de pedra)
    bloco(M.woodV, WX0 - 0.15, y, WZ1, WX1, y + PS.parapeito, WZ1 + 0.15, false);
    rects.push([WX0 - 0.15, WZ1, WX1, WZ1 + 0.15, undefined, 3.0]);
    bloco(M.woodV, WX0 - 0.15, y, Z0, WX0, y + PS.parapeito, WZ1, false);
    rects.push([WX0 - 0.15, Z0, WX0, WZ1, undefined, 3.0]);
    // os consolos e os três postes que a seguram
    for (const x of [WX0 + 0.12, 3.4]) bloco(M.woodV, x - 0.1, 0, WZ1 - 0.2, x + 0.1, y - 0.16, WZ1);
    B.stone(WX1 - WX0, 0.18, 0.16, M.wood, (WX0 + WX1) / 2, y - 0.25, WZ1 - 0.1);
    boxes.push({ min: V(WX0, y - 0.34, WZ1 - 0.18), max: V(WX1, y - 0.16, WZ1 - 0.02) });
    // o patamar do alto (cheio até o chão) e o parapeito dele para a sala
    bloco(M.dressed, SX0, 0, Z0, SX1, y, SZ0, false);
    rects.push([SX0, Z0, SX1, SZ0, y - 0.01]);
    bloco(M.dressed, SX0 - 0.15, y - 0.16, WZ1 + 0.15, SX0, y + PS.parapeito, SZ0, false);
    rects.push([SX0 - 0.15, WZ1 + 0.15, SX0, SZ0, undefined, 3.0]);
    // a escada (sobe para o norte) com a mureta do lado da sala
    const run = (SZ1 - SZ0) / SN;
    for (let k = 0; k < SN; k++) {
      const zb = SZ1 - k * run;
      const top = ((k + 1) * y) / SN;
      bloco(M.dressed, SX0, 0, zb - run, SX1, top, zb, false);
      bloco(M.dressed, SX0 - 0.15, 0, zb - run, SX0, top + 0.85, zb, false);
      rects.push([SX0 - 0.15, zb - run, SX0, zb, top + 0.85]);
    }
  }

  // ══ AS TÁBUAS DO PUZZLE ══
  const nichoDe = (id: string): THREE.Vector3 => {
    if (id.startsWith('b')) return V(SALA.pe.x0 + SALA.pe.passo * SALA.pe.vagas.indexOf(id), SALA.pe.y, SALA.pe.z);
    const [c, j] = id.split(':');
    return V(colX(REGRA.COLUNAS.indexOf(c)), E.baixo[+j], FZ - 0.09);
  };
  const VAGAS = [...REGRA.COLUNAS.flatMap((c) => E.baixo.map((_, j) => `${c}:${j}`)), ...SALA.pe.vagas];
  const linhasDe = (f: string[]) => [0, 1, 2].map((j) => [0, 1, 2].map((i) => f[j * 3 + i] ?? null));
  interface Tab {
    id: string;
    g: THREE.Group;
    mat: THREE.MeshLambertMaterial;
    ins: Inscription;
    alvo: THREE.Vector3;
  }
  const mkTab = (id: string, f: string[], seed: number): Tab => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(caixaM(TAB.w, TAB.h, TAB.d, seed), M.wood);
    m.castShadow = true;
    m.userData.noCollide = true; // (dentro do nicho ou encostada no pé: a estante já segura o jogador e o dado)
    g.add(m);
    const mat = matEscrita(escrita(linhasDe(f), 12000 + seed));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(TAB.g * 3, TAB.h - 0.02), mat);
    p.position.z = TAB.d / 2 + 0.004;
    p.renderOrder = 1;
    p.userData.noCollide = true;
    p.userData.noPlan = true;
    g.add(p);
    kit.group.add(g);
    const ins = lerTabua(g, f, mat);
    kit.inscriptions.push(ins);
    return { id, g, mat, ins, alvo: V(0, 0, 0) };
  };
  const TABS: Record<string, Tab> = Object.fromEntries(REGRA.MOVEIS.map((t, i) => [t, mkTab(t, REGRA.FRASE[t], 31 + i * 7)]));
  // as do alto (só se leem da passarela; não se tocam)
  SALA.estante.colunas.forEach((c, i) =>
    (c.alto as string[][]).forEach((f, j) => {
      const t = mkTab(`${c.id}^${j}`, f, 131 + i * 11 + j);
      t.g.position.set(colX(i), E.alto[j], FZ - 0.09);
      t.ins.center.copy(t.g.position);
    }),
  );

  // ══ (a cena) as quatro tábuas da fileira de baixo da parede leste, com a marca solta, e a leitura delas (CONDENADO avistado) ══
  CENA_MARCAS.length = 0;
  for (const [z, y] of SALA.cena.marcas) {
    const g = new THREE.Group();
    const c = V(X1 - PROF + 0.09, y, z);
    g.position.copy(c);
    g.rotation.y = -Math.PI / 2;
    const m = new THREE.Mesh(caixaM(TAB.w, TAB.h, TAB.d, 211 + Math.round(z * 3)), M.stone);
    m.userData.noCollide = true;
    g.add(m);
    const [f] = [SALA.vereditos.frase];
    const mat = matEscrita(escritaVeredito([f[0], f[1]], 12201));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(TAB.w * 0.92, TAB.h * 0.92), mat);
    p.position.z = TAB.d / 2 + 0.004;
    g.add(p);
    const mm = matEscrita(escritaVeredito(['', '', f[2]], 12203));
    const marca = new THREE.Mesh(new THREE.PlaneGeometry(TAB.w * 0.92, TAB.h * 0.92), mm);
    marca.position.z = TAB.d / 2 + 0.005;
    g.add(marca);
    for (const q of [p, marca]) {
      q.userData.noCollide = true;
      q.userData.noPlan = true;
      q.renderOrder = 1;
    }
    CENA_MARCAS.push(marca);
    kit.group.add(g);
    kit.inscriptions.push({ words: [...f], center: c.clone(), normal: V(-1, 0, 0), panels: [], read: false, seeT: 0, hidden: false, setReveal() {}, extras: [], setGlow(v) { mat.emissiveIntensity = mm.emissiveIntensity = v; }, reveal() {} });
  }

  // ══ A LUZ: só o fogo das tochas (sem cristal, sem furo, sem água acesa): a estante, a passarela, a parede da cena e a porta ══
  kit.torch(-4.12, 2.7, Z0 + 0.02, 0, 1, 0.2);
  kit.torch(4.4, 2.3, Z0 + 0.02, 0, 1, 1.1, 0xff9a3c, 32); // (baixa: por cima dela passa o tabuado da passarela)
  kit.torch(3.6, 5.7, Z0 + 0.02, 0, 1, 2.3);
  kit.torch(X1 - 0.02, 2.5, -0.45, -1, 0, 0.7);
  kit.torch(X0 + 0.02, 2.5, -15.6, 1, 0, 1.9);
  kit.torch(-5.35, 2.75, Z1 - 0.02, 0, -1, 2.9); // (a da bancada de talhar)
  arteSemNome({ kit, B, M, boxes, rects, caixa: SALA.caixa, H, prof: PROF, pat: PAT, pass: { x0: WX0, x1: WX1, z1: WZ1, y: PS.y, parapeito: PS.parapeito }, esc: { x0: SX0, z0: SZ0, z1: SZ1 } });
  entulho(B, M.dressed, 12401, -8.6, -17.2, -5.0, -16.6, 5, -0.06);
  entulho(B, M.dressed, 12403, 5.0, -15.8, 7.0, -14.2, 5, -0.06);

  B.flush(kit);
  for (const m of BV.flush(kit, false)) {
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    m.renderOrder = 1;
    m.castShadow = false;
  }
  kit.bake();
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 12501, sobe: 1.4, cell: 0.7 }), M.rockTeto));

  // ══ O ESTADO: em que vaga está cada tábua ══
  const em: Record<string, string> = {}; // tábua → vaga
  const naVaga = (v: string) => REGRA.MOVEIS.find((t) => em[t] === v) ?? null;
  let sel: string | null = null; // a tábua levantada (pela lousa-painel)
  let solved = false;
  let doorK = 0;
  // (à direita da estante: no celular a coluna de botões empurra o quadro para a esquerda, e ali sobra mais parede)
  const CEL_MAO = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  const ERGUIDA = V(CEL_MAO ? 3.42 : 3.24, 2.2, FZ + 0.2);
  const MAIOR = CEL_MAO ? 1.75 : 1.45;
  const poeTab = (t: Tab, ja: boolean) => {
    t.alvo.copy(nichoDe(em[t.id]));
    if (sel === t.id) t.alvo.copy(ERGUIDA); // (levantada, vem para o lado da estante, maior: no celular é assim que se lê)
    if (ja) t.g.position.copy(t.alvo);
    t.ins.center.copy(nichoDe(em[t.id]));
  };
  const aplica = (ja = false) => {
    for (const t of Object.values(TABS)) poeTab(t, ja);
  };
  const poeInicio = () => {
    Object.assign(em, SALA.inicio);
    sel = null;
    solved = false;
    doorK = 0;
    door.setOpen(0);
    aplica(true);
  };
  poeInicio();
  const colunaDe = (t: string) => (em[t].startsWith('b') ? null : em[t].split(':')[0]);
  const aceita = () => REGRA.aceita(Object.fromEntries(REGRA.MOVEIS.map((t) => [t, colunaDe(t)])));

  // A LOUSA-PAINEL (§184) da estante: os quinze nichos ao alcance da mão e as seis vagas do pé. Tocar uma tábua a levanta; tocar outro lugar a guarda
  // nele (ou troca as duas); tocar a mesma a devolve
  const toca = (i: number) => {
    if (solved || ctx.dark() > 0) return;
    const v = VAGAS[i];
    const t = naVaga(v);
    const guarda = !!sel;
    if (!sel) {
      if (!t) return;
      sel = t;
    } else if (t === sel) sel = null;
    else {
      const de = em[sel];
      if (t) em[t] = de;
      em[sel] = v;
      sel = null;
    }
    ctx.sfx('cap4', guarda ? 'tabuaEntra' : 'tabuaSai', nichoDe(v).setZ(FZ));
    aplica();
  };
  {
    const alvos: PainelAlvo[] = VAGAS.map((v) => ({ p: nichoDe(v).setZ(FZ), n: V(0, 0, 1) }));
    const ctr = V(0, 1.82, FZ);
    const p: Painel = {
      center: (out) => out.copy(ctr),
      normal: V(0, 0, 1),
      span: 1.84,
      largura: 2.95,
      pick: 0.52,
      alvos: () => alvos,
      ativo: () => ctx.here() && !solved,
      toque: toca,
      maoFora: true,
      rotulo: T('Tocar as tábuas', 'Touch the tablets', 'Tocar las tablas'),
      dica: { pc: T('Clique numa tábua e num nicho', 'Click a tablet, then a niche', 'Haz clic en una tabla y en un nicho'), toque: T('Toque numa tábua e num nicho', 'Tap a tablet, then a niche', 'Toca una tabla y un nicho') },
    };
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 3.6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }));
    hit.position.set(0, 1.84, FZ + 0.2);
    hit.visible = false;
    hit.userData.aimOnly = true;
    hit.userData.noCollide = true;
    hit.userData.noPlan = true;
    hit.userData.painel = p;
    kit.group.add(hit);
    kit.surfaces.push(hit);
  }

  // O JULGAMENTO: «Tentar abrir» a porta (olhando para ela, a da argola)
  const interactables: Interactable[] = [
    {
      pos: V(X0 + 0.6, 1.2, SALA.porta.z),
      r: 1.8,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved && ctx.aim().d.x < -0.35,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (aceita()) {
          solved = true;
          sel = null;
          aplica();
          ctx.sfx('door');
        } else ctx.recusa();
      },
    },
  ];

  // ══ A CENA DO ESCRIVÃO (C4.6; semnomeCena.ts): fora do puzzle, uma vez por jogo ══
  const cena = cenaEscrivao(kit, ctx, SALA.cena, CENA_MARCAS, X0);
  interactables.push(...cena.interactables);
  let frestaPorta = 0; // (a porta abre só para ele passar, e fecha atrás)

  const estado = () => ({ em: { ...em }, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__semnome = () => ({ cena, ...estado(), sel, aceita: aceita(), porta: doorK, vagas: Object.fromEntries(VAGAS.map((v) => [v, nichoDe(v).toArray()])), sent: REGRA.SENT });

  const run = (SZ1 - SZ0) / SN;
  const groundY = (x: number, z: number, feet = 0) => {
    if (z > PAT.z0 && x > PAT.x0 && x < PAT.x1) return PAT.y;
    if (z > DEG.zLow && z <= PAT.z0 && x > PAT.x0 + 0.2 && x < PAT.x1 - 0.2) return Math.min(PAT.y, (Math.ceil((z - DEG.zLow) / dp - 1e-6) * PAT.y) / DEG.n);
    if (x >= SX0) {
      if (z <= SZ0) return PS.y;
      if (z < SZ1) return Math.min(PS.y, (Math.ceil((SZ1 - z) / run - 1e-6) * PS.y) / SN);
    }
    if (feet > 3 && x > WX0 - 0.3 && x < WX1 + 0.1 && z < WZ1 + 0.15) return PS.y;
    return 0;
  };

  return {
    chapter: 4,
    name: 'Sem Nome', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Dá para ouvir as tochas.', 'You can hear the torches.', 'Se oyen las antorchas.'), // (narrador, docs/cap4/textos.md §15: o silêncio da sala, pelo ouvido; a altura a tela já mostra)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(SALA.mundo.entrada.x, PAT.y, Z1 - 1.0),
    startYaw: 0, // (de frente para o norte: a estante de noventa nichos subindo no escuro, a passarela; à direita, a parede da cena)
    fog: { color: '#050404', near: 12, far: 40 },
    ambient: { color: 0x6c96ae, intensity: 3.2 },
    boxes: [...boxes, ...kit.boxes],
    interactables,
    // (o Arquivo: só as tochas, os passos e o poço de 18 m que os devolve; nada pinga, nada corre)
    ambience: { size: 1.0, quarto: { ...QUARTO_MUDO, shaft: 0.22, shaftT: 0.105 } },
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects(), ...cena.rects()],
    clampDie(p, vel, e, Rd) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) bb('y', H - Rd, -1);
      if (p.x < X0 + Rd) bb('x', X0 + Rd, 1);
      const xmax = p.z > FRESTA.z0 + Rd && p.z < FRESTA.z1 - Rd && p.y < FRESTA.h ? FRESTA.x - Rd : X1 - Rd;
      if (p.x > xmax) bb('x', xmax, -1);
      if (p.z < Z0 + Rd) bb('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) bb('z', Z1 - Rd, -1);
    },
    groundY: (x, z, feet) => groundY(x, z, feet),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const tb of Object.values(TABS)) {
        tb.g.position.lerp(tb.alvo, 1 - Math.exp(-dt * 12));
        const s = sel === tb.id ? MAIOR : 1;
        tb.g.scale.setScalar(tb.g.scale.x + (s - tb.g.scale.x) * (1 - Math.exp(-dt * 12)));
      }
      cena.update(dt, t);
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.4);
        door.setOpen(doorK);
      }
      const quer = !solved && cena.porta() ? 1 : 0;
      if (!solved && frestaPorta !== quer) {
        if (frestaPorta === 0 || frestaPorta === 1) ctx.sfx(quer ? 'door' : 'doorClose', undefined, V(X0, 1.2, SALA.porta.z), 0.7);
        frestaPorta = quer ? Math.min(1, frestaPorta + dt / 1.2) : Math.max(0, frestaPorta - dt / 1.2);
        door.setOpen(frestaPorta);
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    // (L3) a recusa: as tábuas voltam ao lugar do começo
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as tábuas nas colunas certas, a porta aberta
    skip() {
      poeInicio();
      Object.assign(em, { T10: 'c1:2', T5: 'c2:2', T6: 'c3:0', T7: 'c3:1', T8: 'c4:0', T9: 'c4:1', T11: 'c5:0' });
      aplica(true);
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// a escrita de um VEREDITO («VOCÊ / CONDENADO / a marca»): CONDENADO tem três símbolos (JULGAR + PRENDER + o que foi feito): a linha do meio inteira
function escritaVeredito(f: string[], seed: number) {
  const chave = `v:${f.join(' ')}`;
  const ja = escritaMemo.get(chave);
  if (ja) return ja;
  const c = document.createElement('canvas');
  c.width = 3 * CEL;
  c.height = 3 * CEL;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const size = CEL;
  for (const [r, cor] of [[3, '#15110f'], [1.4, '#e4dcc6']] as const)
    for (let a = 0; a < 12; a++) {
      const dx = Math.round(Math.cos((a / 12) * Math.PI * 2) * r);
      const dy = Math.round(Math.sin((a / 12) * Math.PI * 2) * r);
      f.forEach((w, j) => {
        if (!w) return;
        const gs = glyphsOf(w);
        gs.forEach((gl, i) => drawGlyph(g, gl, CEL * (1.5 + i - (gs.length - 1) / 2) + dx, CEL * (j + 0.5) + dy, size, cor));
      });
    }
  void seed;
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  crispGlyphMips(t);
  escritaMemo.set(chave, t);
  return t;
}
