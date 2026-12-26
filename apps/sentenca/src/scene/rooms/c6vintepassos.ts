// CAPÍTULO 6 · SALA 15 · VINTE PASSOS (na tela «Fim da Linha»; docs/cap6/puzzles.md §16; docs/cap6/s15_projeto.md; docs/cap6/textos.md §17; PUZZLES.md;
// `tools/verify_c6_vintepassos.mjs`; o modelo inteiro: tools/vintepassos_modelo.mjs). A última do capítulo: a PORTA-PUZZLE com as seis faces, e o último altar.
// A REGRA: por cima da escada há arcos com «EM VEZ DE x, y». Quem passa por baixo de um, a subir ou a descer, faz trocar de lugar as pedras x e y da porta. Subir e descer desfaz
// tudo. A porta pede a troca FOGO/ESCURO, que nenhuma frase da sala diz: a parede do fundo tem as duas frases certas, entre as outras.
// AS TRÊS GARANTIAS (sem elas o puzzle fura; provado): (1) a Casa ouve uma frase de cada vez (a fila de vintepassosRegra.js); (2) o Peso só se POUSA na porta, de perto: o que se
// arremessa bate nela e cai; (3) não se sai da escada sem passar pelos arcos.
// O JULGAMENTO: voltar à laje da entrada. Ela cede um dedo, e a porta responde: igual ao começo, nada; certa, abre; outra coisa, a recusa.
// DEPOIS DA PORTA: o altar, que não dá nada; os vinte lances (c6vintepassosFim.ts), a volta à s1, a porta da luz, o cartão. Forma simples do enigmista: a arte é do cenógrafo;
// os textos, do narrador; os sons próprios, do sonoplasta (a música dele entra por `ctx.musicaDoAltar`).
import { CAP7 } from '../plan';
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makeBrazier } from '../brazier';
import { onBrazierModel } from '../models';
import { trocaPalavras, type Inscription } from '../inscription';
import { WORDS } from '../../story/lexicon';
import { chapter } from '../../story/chapters';
import { C6_PASSOS } from '../../story/c6textos';
import { diary } from '../../story/diary';
import { anda, calada, julga, novaFila, ouve, par, troca, type Fila } from '../vintepassosRegra';
import { makeAltarEco } from './c2altareco';
import { solido } from './c4kit';
import { corredor6, emCinza, noQuadro, pecasEmCinza } from './c6arte';
import { pelaPorta, semCostas } from './c6corte';
import { fogo6 } from './c6fogo';
import { comeca6, TEMA6 } from './c6kit';
import { FIADA, fraseDaFileira, paredeEscrita } from './c6parede';
import { aPorta, arDosPassos, osFogos } from './c6som';
import { corredorDaVolta, osVinteLances } from './c6vintepassosFim';
import { altarS15, caixaS15, comecaS15, corredorDaLuz, frestaS15, geoTipo, laminaS15, letraDoTipo, apagavel } from './c6vintepassosArte';
import type { Box, Casa, Ctx, Painel, Parada, Rect, Riscavel, Room, Socket } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 10,7 + x e y = 126 + z (src/scene/planta_cap6.json). y 0 = o chão (-145).
// (as frases vêm de C6_PASSOS, src/story/c6textos.ts: só lá se mudam)
const SALA = {
  "sala": "Vinte Passos",
  "planta": {"nivel": -145, "largura": 14.6, "comprimento": 16, "teto": 23},
  "caixa": {"X0": -7.3, "X1": 7.3, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [10.7, 126], "entrada": {"parede": "S", "x": 0.3, "y": 1}, "saida": {"parede": "N", "x": 3.8, "y": 0}, "volta": {"parede": "L", "z": -13.5, "y": 15}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "patamar": {"rect": [-1.2, -2.4, 1.8, 0], "y": 1, "degraus": {"x0": -0.7, "x1": 1.3, "n": 4, "fundo": 0.35}},
  "escada": {
    "sul": {"x0": 2.4, "z": -1.8, "n": 10, "piso": 0.3},
    "canto": {"x": 5.4, "y": 2.75},
    "leste": {"z0": -2.1, "x": 5.5, "n": 10, "piso": 0.3},
    "alto": {"z": -6.9, "y": 4.5},
    "espelho": 0.175,
    "parapeito": 0.8
  },
  "arcos": {
    "d1": {"eixo": "x", "c": 1.8, "de": -2.95, "ate": 0, "meio": -1.45, "vao": [-1.8, 0], "pe": 1, "letra": 0.46},
    "d2": {"eixo": "z", "c": -1.95, "de": 5.0, "ate": 7.3, "meio": 6.2, "vao": [5.5, 7.3], "pe": 2.75, "letra": 0.46},
    "longe": {"eixo": "x", "c": -1.28, "de": -2.95, "ate": 0, "meio": -1.45, "vao": [-1.8, 0], "pe": 1, "letra": 0.4}
  },
  "arco": {"alto": 2.35, "verga": 0.7, "grosso": 0.3},
  "folga": 0.15,
  "lamparina": [1.42, -2.12],
  "polido": [-1.15, -1.25, 1.75, -0.55, 1],
  "paradas": {"a1": [1.4, -0.9], "lon": [-0.75, -0.9]},
  "muro": {"z": [-9.2, -8.8], "topo": 3.7, "vao": [-1.5, 2.1], "h": 3.1},
  "pedras": {"larg": 0.8, "alto": 0.74, "passo": 0.86, "x": 0.3, "y": [2.15, 0.86], "fundo": 0.42, "conf": 2.5},
  "estela": {"x": -3.2, "z": -8.2, "larg": 2.3, "alto": 1.5, "grosso": 0.24, "nivel": 1.02, "letra": 0.44},
  "altar": {"x0": -3.7, "z": -12.9, "w": 1.8, "d": 0.95, "h": 0.95},
  "lances": {
    "n": 20, "corre": 0.95, "degraus": 5, "beira": 0.35,
    "tramos": [
      {"lances": [1, 2, 3, 4], "eixo": "x", "de": -1.85, "dir": -1, "dentro": -9.2, "fora": -10.7},
      {"lances": [5, 6, 7, 8], "eixo": "z", "de": -10.7, "dir": -1, "dentro": -7.3, "fora": -5.65},
      {"lances": [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], "eixo": "x", "de": -5.65, "dir": 1, "dentro": -16, "fora": -14.5}
    ],
    "patamares": [
      {"depois": 4, "rect": [-7.3, -10.7, -5.65, -9.2], "y": 3},
      {"depois": 8, "rect": [-7.3, -16, -5.65, -14.5], "y": 6},
      {"depois": 20, "rect": [5.75, -16, 7.3, -12.5], "y": 15}
    ]
  },
  "fresta": {"z": [-14.45, -12.55], "y": [15, 22], "corte": [-13.75, -13.25], "peitoril": 15.9},
  "cena": {"pensa": 1.0, "primeira": 4.2, "solta": 6.6, "cada": 0.4, "abre": 1.6},
  "custo": {"arco": 3, "gesto": 4, "preparos": 60, "pensar": 3000}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const [px0, pz0, px1, pz1] = SALA.patamar.rect;
const PY = SALA.patamar.y;
const DEG = SALA.patamar.degraus;
const ES = SALA.escada;
const AR = SALA.arcos;
const [mz0, mz1] = SALA.muro.z;
const PE = SALA.pedras;
const ET = SALA.estela;
const FR = SALA.fresta;
const CE = SALA.cena;
const COMECO = C6_PASSOS.porta.flat();
const CERTA = C6_PASSOS.certa.flat();
const FAM = Object.fromEntries(WORDS.map((w) => [w.id, w.fam])) as Record<string, string>;
const suave = (u: number) => u * u * (3 - 2 * u);
type Arco = 'd1' | 'd2' | 'longe'; // i18n-ok (ids)

export function buildC6VintePassos(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS15(SALA); // (a pedra e a luz da sala: c6vintepassosArte.ts)
  const M = { rocha: A.rocha, clara: A.clara, ferro: A.fundo };
  kit.slab = kit.stone = M.clara;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: V(x0, y0, z0), max: V(x1, y1, z1) });

  // ══ A CAIXA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST));
  solido(B, M.rocha, boxes, [], X0 - 0.6, H, Z0 - 0.6, X1 + 0.6, H + 0.3, Z1 + 0.6);
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste (a escrita fica por cima)
  rects.push([X0, mz1, X0 + 0.42, Z1]);
  boxes.push(caixa(X0, 0, mz1, X0 + 0.3, H, Z1));
  // o leste, com a fresta: um corte de meio metro (à vista de quem sobe a escada, muito alto), que depois do altar alarga e desce até ao chão do último patamar
  const [fz0, fz1] = FR.z;
  solido(B, M.rocha, boxes, [], X1, 0, Z0 - 0.6, X1 + 0.6, H, fz0);
  solido(B, M.rocha, boxes, [], X1, 0, fz1, X1 + 0.6, H, Z1 + 0.6);
  solido(B, M.rocha, boxes, [], X1, 0, fz0, X1 + 0.6, FR.y[0], fz1);
  solido(B, M.rocha, boxes, [], X1, FR.y[1], fz0, X1 + 0.6, H, fz1);
  rects.push([X1, Z0 - 0.6, X1 + 0.6, fz0], [X1, fz1, X1 + 0.6, Z1 + 0.6], [X1, fz0, X1 + 0.6, fz1, FR.y[0]]);
  // o sul (a entrada, a +1) e o norte (a porta da luz)
  solido(B, M.rocha, boxes, [], X0, 0, Z1, X1, PY, Z1 + 0.45);
  rects.push([X0, Z1, px0, Z1 + 0.45], [px1, Z1, X1, Z1 + 0.45]);
  const dantes = kit.group.children.length;
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PY, h: H - PY, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const porta7 = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: false, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  rects.push([SALA.mundo.saida.x - 1.6, Z0 - 0.45, SALA.mundo.saida.x + 1.6, Z0, H, 3.4]); // (o vão dela é só em baixo: por cima passam os lances)
  pecasEmCinza(kit.group.children.slice(dantes), 0.8, 0.4);
  // atrás dela: um corredor curto e claro (quando o capítulo 7 existir, segue para lá)
  const claro = corredorDaLuz(kit, SALA);

  // ══ O MURO que corta a sala, com a porta no meio; por cima dele, do alto da escada, vê-se o altar ══
  const [vx0, vx1] = SALA.muro.vao;
  const TOPO = SALA.muro.topo;
  solido(B, M.rocha, boxes, rects, X0, 0, mz0, vx0, TOPO, mz1);
  solido(B, M.rocha, boxes, rects, vx1, 0, mz0, X1, TOPO, mz1);
  solido(B, M.rocha, boxes, [], vx0, SALA.muro.h, mz0, vx1, TOPO, mz1);
  for (const x of [vx0 - 0.14, vx1]) solido(B, M.clara, boxes, [], x, 0, mz1, x + 0.14, SALA.muro.h + 0.14, mz1 + 0.1);
  solido(B, M.clara, boxes, [], vx0, SALA.muro.h, mz1, vx1, SALA.muro.h + 0.14, mz1 + 0.1);

  // ══ O PATAMAR DA ENTRADA ══ a laje dele escuta. Os degraus descem para a porta; para o leste, o 1º arco e a escada; no oeste, o arco entaipado
  solido(B, M.rocha, boxes, rects, px0, 0, pz0, px1, PY - 0.06, pz1);
  boxes.push(caixa(px0, PY - 0.06, pz0, px1, PY, pz1));
  const nDeg = DEG.n;
  const degN = (z: number) => PY * (1 - (Math.floor((pz0 - z) / DEG.fundo) + 1) / (nDeg + 1));
  for (let k = 0; k < nDeg; k++) {
    const z = pz0 - k * DEG.fundo;
    solido(B, M.clara, boxes, [], DEG.x0, 0, z - DEG.fundo, DEG.x1, degN(z - 0.01), z);
    for (const x of [DEG.x0, DEG.x1 - 0.06]) rects.push([x, z - DEG.fundo, x + 0.06, z, degN(z - 0.01)]);
  }
  // (a laje que cede: um desenho à parte)
  const lajeM = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0 - 0.04, 0.06, pz1 - pz0 - 0.04), M.clara);
  lajeM.position.set((px0 + px1) / 2, PY - 0.03, (pz0 + pz1) / 2);
  kit.group.add(lajeM);
  kit.surfaces.push(lajeM);
  const FIMN = pz0 - nDeg * DEG.fundo;
  // a beira do patamar, dos dois lados dos degraus
  for (const [a, b] of [[px0, DEG.x0], [DEG.x1, px1 + 0.1]]) {
    solido(B, M.clara, boxes, [], a, PY, pz0 - 0.1, b, PY + 0.9, pz0);
    rects.push([a, pz0 - 0.1, b, pz0]);
  }

  // ══ A ESCADA ══ dois lances: para o leste, à beira da parede do sul; e, no canto, para o norte, até ao alto, que não dá para lado nenhum
  const sulY = (x: number) => PY + ES.espelho * Math.max(0, Math.min(ES.sul.n, Math.floor((x - ES.sul.x0) / ES.sul.piso) + 1));
  const lesY = (z: number) => ES.canto.y + ES.espelho * Math.max(0, Math.min(ES.leste.n, Math.floor((ES.leste.z0 - z) / ES.leste.piso) + 1));
  solido(B, M.clara, boxes, [], px1, 0, ES.sul.z, ES.sul.x0, PY, Z1);
  for (let k = 0; k < ES.sul.n; k++) {
    const x = ES.sul.x0 + k * ES.sul.piso;
    solido(B, M.clara, boxes, [], x, 0, ES.sul.z, k === ES.sul.n - 1 ? X1 : x + ES.sul.piso, sulY(x + 0.01), Z1);
  }
  solido(B, M.clara, boxes, [], ES.leste.x, 0, ES.leste.z0, X1, ES.canto.y, ES.sul.z);
  for (let k = 0; k < ES.leste.n; k++) {
    const z = ES.leste.z0 - k * ES.leste.piso;
    solido(B, M.clara, boxes, [], ES.leste.x, 0, k === ES.leste.n - 1 ? ES.alto.z : z - ES.leste.piso, X1, lesY(z - 0.01), z);
  }
  // (GARANTIA 3) o parapeito: de um arco ao outro e até ao alto, sem falha
  const G = 0.16;
  const barra = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    solido(B, M.rocha, boxes, [], x0, y0, z0, x1, y1, z1);
    rects.push([x0, z0, x1, z1]);
  };
  const cxF = ES.leste.x; // (o canto de dentro)
  // a guarda é VAZADA: da escada, a porta vê-se por baixo da barra (cheia, tapava-a do 2º lance inteiro: tools/verify_c6_escadas.mjs mede-o); a barreira é a mesma
  const guarda = (x0: number, z0: number, x1: number, z1: number, pes: number) => {
    const [ex, ez] = x1 - x0 > z1 - z0 || x1 - x0 > 0.2 ? [0, (z1 - z0) / 2 - 0.03] : [(x1 - x0) / 2 - 0.03, 0];
    boxes.push(caixa(x0 + ex, pes + ES.parapeito - 0.06, z0 + ez, x1 - ex, pes + ES.parapeito, z1 - ez)); // (o corrimão que se vê é um só: caixaS15)
    rects.push([x0, z0, x1, z1]);
  };
  const poste = (x: number, z: number, pes: number) => void boxes.push(caixa(x, 0, z, x + 0.07, pes + ES.parapeito, z + 0.07));
  guarda(px1 + 0.1, ES.sul.z - G, ES.sul.x0, ES.sul.z, PY);
  for (let x = ES.sul.x0; x < cxF - 0.01; x += ES.sul.piso) guarda(x, ES.sul.z - G, Math.min(cxF, x + ES.sul.piso), ES.sul.z, sulY(x + 0.01));
  for (let z = ES.leste.z0; z > ES.alto.z + 0.01; z -= ES.leste.piso) guarda(cxF - G, z - ES.leste.piso, cxF, z, lesY(z - 0.01));
  rects.push([cxF - G, ES.leste.z0, cxF, ES.sul.z]);
  guarda(cxF, ES.alto.z - G, X1, ES.alto.z, ES.alto.y);
  for (const x of [3.6, 4.8]) poste(x, ES.sul.z - 0.12, sulY(x));
  for (const z of [-4.9, ES.alto.z - 0.12]) poste(cxF - 0.12, z, lesY(z + 0.07));

  // ══ OS ARCOS ══ uma verga escrita dos dois lados, em dois pés; o do oeste está entaipado
  const AL = SALA.arco;
  const verga = (id: Arco) => {
    const a = AR[id];
    const y0 = a.pe + AL.alto;
    const g = AL.grosso / 2;
    return a.eixo === 'x' ? caixa(a.c - g, y0, a.de, a.c + g, y0 + AL.verga, a.ate) : caixa(a.de, y0, a.c - g, a.ate, y0 + AL.verga, a.c + g);
  };
  for (const id of ['d1', 'd2', 'longe'] as Arco[]) {
    const a = AR[id];
    const q = verga(id);
    solido(B, M.rocha, boxes, [], q.min.x, q.min.y, q.min.z, q.max.x, q.max.y, q.max.z);
    const g = AL.grosso / 2;
    const pe = (u0: number, u1: number, y0 = 0) => (a.eixo === 'x' ? barra(a.c - g, y0, u0, a.c + g, a.pe + AL.alto, u1) : barra(u0, y0, a.c - g, u1, a.pe + AL.alto, a.c + g));
    const so = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => (boxes.push(caixa(x0, y0, z0, x1, y1, z1)), rects.push([x0, z0, x1, z1, y1])); // (o ferro deles: caixaS15)
    // (os pés são finos: quem acaba de passar por baixo olha para a porta, e eles estão no caminho dos olhos)
    if (id === 'd1') so(a.c - 0.05, 0, a.vao[0] - 0.15, a.c + 0.05, a.pe + AL.alto, a.vao[0] - 0.05);
    else if (id === 'd2') so(a.vao[0] - 0.13, 0, a.c - 0.05, a.vao[0] - 0.03, a.pe + AL.alto, a.c + 0.05);
    else pe(a.de, a.ate); // (entaipado)
  }

  // ══ A ESTELA ══ de pé no chão, ao lado da porta
  solido(B, M.rocha, boxes, rects, ET.x - ET.larg / 2, 0, ET.z - ET.grosso, ET.x + ET.larg / 2, ET.alto, ET.z);

  // ══ A LAMPARINA do 1º arco (apagada) ══
  const nBras = kit.group.children.length;
  const bras = makeBrazier(kit, ctx, SALA.lamparina[0], SALA.lamparina[1], false, 0.62, PY, 0.01, 0.6); // (sem a poça laranja dele: a luz no chão é a da conta)
  boxes.push(...bras.boxes);
  {
    const pes = kit.group.children.slice(nBras);
    for (const o of pes) if ((o as THREE.Sprite).isSprite && o.renderOrder === 3) (o as THREE.Sprite).material.color.set(0x5c5a58); // (como na s12: em laranja, na pedra escura, fazia quadrados castanhos)
    onBrazierModel(() => pecasEmCinza(pes.filter((o) => o.type === 'Group'), 0.9, 0.5));
  }
  const fogo = fogo6(ctx, 'lamparina', bras); // i18n-ok (id)
  const somFogo = osFogos(ctx, [fogo]);

  // ══ O ALTAR ══ o mesmo dos outros cinco capítulos, a olhar para o leste; e não dá nada
  const N6 = chapter(6);
  const [nAltar, nLuz] = [kit.group.children.length, kit.emitters.length];
  const altar = makeAltarEco(kit, ctx, {
    x0: SALA.altar.x0, z: SALA.altar.z, w: SALA.altar.w, d: SALA.altar.d, h: SALA.altar.h,
    mat: A.altar,
    plate: V(SALA.mundo.saida.x, 1.3, Z0),
    linha: N6.line,
    antes: [1, 2, 3, 4, 5].map((n) => chapter(n).line),
    glifo: 'atravessar', // i18n-ok (id; aqui não se talha: o fundo é liso)
    flag: 'cap6',
    face: 6,
    pensa: null,
    seed: 600,
    igual: { volta: () => comecaCena() },
  });
  altarS15(kit.group.children.slice(nAltar), A);
  for (const e of kit.emitters.slice(nLuz)) e.color = 0xe6e6ea;
  altar.begin(false);
  boxes.push(...altar.boxes);
  boxes.push(caixa(SALA.altar.x0, 0.3, SALA.altar.z - 0.22, SALA.altar.x0 + 0.1, 0.76, SALA.altar.z + 0.22)); // (o fundo do nicho: aqui o altar não encosta em parede)
  rects.push(...altar.rects.map((r) => [r[0], r[1], r[2], r[3], 1.6] as Rect));

  // a tampa da fresta: o que sai do caminho quando ela alarga
  const [cz0, cz1] = FR.corte;
  const tampas = [[FR.y[0], fz0, FR.y[1], cz0], [FR.y[0], cz1, FR.y[1], fz1], [FR.y[0], cz0, FR.peitoril, cz1]].map(([y0, z0, y1, z1]) => caixa(X1, y0, z0, X1 + 0.6, y1, z1));
  boxes.push(...tampas);

  // as luzes: a escrita é a luz (a da parede é dela); estas são para o dado, a mão e as pedras
  for (const [x, y, z, k] of [[-0.5, 4.4, -6.6, 20], [-4.6, 4, -4, 14], [3.6, 5.4, -2.8, 12], [5.2, 7, -5.4, 10], [0.4, 5, -12.4, 18], [-1.6, 3, -12.4, 2.5]]) kit.light(x, y, z, 0xe6e6ea, k).shadow = false;

  B.flush(kit);
  kit.bake();
  caixaS15(kit, A, SALA);
  const alarga = frestaS15(kit, A, SALA);
  laminaS15(kit, A, SALA);

  // ══ A PAREDE ESCRITA ══ o oeste inteiro, até ao teto; atrás do muro, também a do norte e as costas dele. Um desenho só. (E o que se lê para o caderno, sem desenho à parte)
  const teto = Math.floor(H / FIADA);
  kit.group.add(
    paredeEscrita([
      { em: (a, y, d) => V(X0 + d, y, -a), a0: -Z1, a1: -mz1, y0: 0, de: 1, ate: 4 },
      { em: (a, y, d) => V(X0 + d, y, -a), a0: -Z1, a1: -Z0, y0: 0, de: 5, ate: teto },
      { em: (a, y, d) => V(X0 + d, y, -a), a0: -mz0, a1: -Z0, y0: 0, de: 1, ate: 4 },
      { em: (a, y, d) => V(a, y, Z0 + d), a0: X0, a1: X1, y0: 0, de: 1, ate: teto, sai: 0.1, vaos: [[SALA.mundo.saida.x - 1.4, SALA.mundo.saida.x + 1.4, 1, 4]] },
      { em: (a, y, d) => V(-a, y, mz0 - d), a0: -vx0 + 0.1, a1: -X0, y0: 0, de: 1, ate: 4, sai: 0.1 },
    ], { perto: A.perto }),
  );
  for (let n = 1; n <= 8; n++)
    for (const z of [-2.6, -6.4])
      kit.inscriptions.push({ words: fraseDaFileira(n), center: V(X0 + 0.3, (n - 0.5) * FIADA, z), normal: V(1, 0, 0), panels: [], read: false, seeT: 0, hidden: false, setReveal() {}, extras: [], setGlow() {}, reveal() {} } as Inscription);

  // ══ OS VINTE LANCES e a volta ══
  const lances = osVinteLances(kit, SALA.lances, A);
  boxes.push(...lances.boxes);
  const volta = corredorDaVolta(FR.y[1] - FR.y[0]);

  // ══ AS PEDRAS DA PORTA ══ sete, em dois lugares de fileira; as que trocam andam mesmo de um lugar ao outro
  const folha = new THREE.Group();
  kit.group.add(folha);
  const larg = vx1 - vx0;
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(larg, SALA.muro.h, 0.2), M.ferro);
  fundo.position.set((vx0 + vx1) / 2, SALA.muro.h / 2, mz1 - 0.1);
  folha.add(fundo);
  kit.surfaces.push(fundo);
  const FZ = mz1 + PE.fundo; // a face das pedras
  const LUGAR = COMECO.map((_, i) => (i < 4 ? V(PE.x + (i - 1.5) * PE.passo, PE.y[0], mz1) : V(PE.x + (i - 5) * PE.passo, PE.y[1], mz1)));
  const pedras = COMECO.map((w, i) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(geoTipo(PE.larg, PE.alto, PE.fundo, i), A.tipo);
    g.add(m);
    kit.surfaces.push(m);
    const ins = kit.inscribe({ words: [w], x: 0, y: 0, z: PE.fundo + 0.012, nx: 0, nz: 1, size: w === 'escuro' ? 0.38 : 0.56, age: 0.04, seed: 9000 + i }); // i18n-ok (id)
    letraDoTipo(ins, w, PE.larg - 0.09, PE.alto - 0.09, 9000 + i);
    g.add(ins.panels[0].mesh);
    g.position.copy(LUGAR[i]);
    folha.add(g);
    return { w, g, ins, m, de: i, para: i, u: 1, treme: 0 };
  });
  const daPedra = (w: string) => pedras.find((p) => p.w === w)!;
  // (GARANTIA 2) os encaixes, em cima das pedras: só servem ao dado POSTO; a auto-mira não gruda neles de longe
  const sockets: Socket[] = LUGAR.map((l) => ({ x: l.x, y: l.y + PE.alto / 2, z: mz1 + PE.fundo / 2, r: 0.34, face: 2 as const, autoAim: false }));
  const alvos = LUGAR.map((l, i) => {
    const o = new THREE.Object3D();
    o.userData.socket = sockets[i];
    return { p: V(l.x, l.y, FZ), n: V(0, 0, 1), obj: o };
  });
  const lousa: Painel = {
    center: (out) => out.set(PE.x + 0.1, (PE.y[0] + PE.y[1]) / 2 + 0.12, FZ),
    normal: V(0, 0, 1),
    span: 1.4,
    largura: 2.05,
    pick: 0.5,
    alvos: () => alvos,
    ativo: () => !solved && pousado < 0.5, // (assente o Peso, a lousa fecha-se: o mesmo botão passa a recolhê-lo)
    rotulo: T('Tocar a porta', 'Touch the door', 'Tocar la puerta'),
    dica: { pc: T('Clique numa pedra', 'Click a stone', 'Haz clic en una piedra'), toque: T('Toque numa pedra', 'Tap a stone', 'Toca una piedra') },
  };
  folha.userData.painel = lousa;
  const folhaBox = caixa(vx0, 0, mz1 - 0.2, vx1, SALA.muro.h, mz1);
  const pedraBox = LUGAR.map((l) => caixa(l.x - PE.larg / 2, l.y - PE.alto / 2, mz1, l.x + PE.larg / 2, l.y + PE.alto / 2, FZ));
  boxes.push(folhaBox, ...pedraBox);
  // o CONFIRMADO da moldura, um por fileira, sem luz até a porta abrir (narrador, docs/cap6/textos.md §17.1: aceso, a Casa confirmava uma coisa falsa)
  const marcas = PE.y.map((y, i) => kit.inscribe({ words: ['conf'], x: PE.conf, y, z: mz1 + 0.014, nx: 0, nz: 1, size: 0.44, age: 0.1, seed: 9020 + i }));

  // ══ AS FRASES ══
  const naVerga = (id: Arco, frase: string[], lado: 1 | -1, seed: number) => {
    const a = AR[id];
    const y = a.pe + AL.alto + AL.verga / 2;
    const f = lado * (AL.grosso / 2 + 0.012);
    return kit.inscribe(a.eixo === 'x' ? { words: frase, x: a.c + f, y, z: a.meio, nx: lado, nz: 0, size: a.letra, vao: 0.4, age: 0.05, seed } : { words: frase, x: a.meio, y, z: a.c + f, nx: 0, nz: lado, size: a.letra, vao: 0.4, age: 0.05, seed });
  };
  const F1 = ([-1, 1] as const).map((l, i) => naVerga('d1', C6_PASSOS.arco1, l, 9040 + i * 10));
  const F2 = ([1, -1] as const).map((l, i) => naVerga('d2', C6_PASSOS.arco2, l, 9060 + i * 10)); // (a 1ª é a de quem sobe)
  const FL = [naVerga('longe', C6_PASSOS.entaipado, 1, 9080)];
  const FE = [kit.inscribe({ words: C6_PASSOS.estela, x: ET.x, y: ET.nivel, z: ET.z + 0.012, nx: 0, nz: 1, size: ET.letra, vao: 0.4, age: 0.06, seed: 9090 })];
  for (const i of [...F1, ...F2, ...FL]) for (const c of i.panels) emCinza(c.mat, 1.3);
  for (const c of FE[0].panels) emCinza(c.mat, 0.7, 0.4); // (a estela diz, mas não chama: quem chama é a porta)
  for (const c of marcas.flatMap((i) => i.panels)) emCinza(c.mat, 1.3);
  // (a luz de cada escrita na pedra em volta: a regra do capítulo; a das pedras da porta é a maior, e vai-se com ela)
  const daEscrita = {
    d1: F1.map((i) => A.U.daFrase(i, { forca: 0.7, alcance: 4 })),
    d2: F2.map((i) => A.U.daFrase(i, { forca: 0.7, alcance: 4 })),
    longe: [A.U.daFrase(FL[0], { forca: 0.55 })],
    estela: [A.U.daFrase(FE[0], { forca: 0.5, alcance: 2.4 })],
    porta: PE.y.map((y, k) => A.U.linha(V(PE.x - PE.passo * (k ? 1 : 1.5), y, FZ), V(PE.x + PE.passo * (k ? 1 : 1.5), y, FZ), V(0, 0, 1), { forca: k ? 0.8 : 0.95, alcance: 6.5 })),
    fogo: [A.U.linha(V(SALA.lamparina[0], PY + 0.95, SALA.lamparina[1]), V(SALA.lamparina[0], PY + 1.15, SALA.lamparina[1]), null, { forca: 1.1, alcance: 5 })],
  };
  // (o brilho da cal é do motor, a cada quadro: quem está às escuras apaga-se aqui, no material)
  const luzDe = new Map([...F1, ...F2, ...FL, ...FE, ...marcas].flatMap((i) => i.panels.map((c) => [c, apagavel(c.mat)] as const)));
  const costas = semCostas(kit);
  const estelaAgora = [...C6_PASSOS.estela];
  const arco2Agora = [...C6_PASSOS.arco2];

  // ══ O QUE SE RISCA ══
  const cE = V(ET.x, ET.nivel, ET.z);
  const lados = (q: Box, folga = 0.09) => caixa(q.min.x - folga, q.min.y - 0.05, q.min.z - folga, q.max.x + folga, q.max.y + 0.05, q.max.z + folga);
  const meioDa = (id: Arco) => { const q = verga(id); return q.min.clone().add(q.max).multiplyScalar(0.5); };
  const some = { d2: false, estela: false };
  const RISC: Riscavel[] = [
    { id: 'd2', caixa: lados(verga('d2')), alvo: meioDa('d2'), riscar: (on) => void (some.d2 = on) }, // i18n-ok (ids)
    { id: 'estela', caixa: caixa(ET.x - ET.larg / 2, ET.nivel - 0.42, ET.z - 0.1, ET.x + ET.larg / 2, ET.nivel + 0.42, ET.z + 0.09), alvo: cE.clone(), riscar: (on) => void (some.estela = on) }, // i18n-ok
    fogo.risc,
    { id: 'd1', caixa: lados(verga('d1'), 0.02), confirmado: true, alvo: meioDa('d1'), riscar: () => {} }, // i18n-ok
    { id: 'longe', caixa: lados(verga('longe'), 0.02), confirmado: true, alvo: meioDa('longe'), riscar: () => {} }, // i18n-ok
    { id: 'porta', caixa: caixa(vx0, 0, mz1 - 0.1, vx1 + 0.8, SALA.muro.h, FZ + 0.02), confirmado: true, ativo: () => !solved, riscar: () => {} }, // i18n-ok
    { id: 'parede', caixa: caixa(X0 - 0.1, 0, Z0, X0 + 0.32, H, Z1), confirmado: true, riscar: () => {} }, // i18n-ok
  ];
  // (o corpo de cada uma não a esconde da mira)
  for (const [r, fs] of [[RISC[0], F2], [RISC[1], FE], [RISC[3], F1], [RISC[4], FL]] as [Riscavel, Inscription[]][]) r.corpo = () => fs.flatMap((i) => i.panels.map((p) => p.mesh));

  // ══ O QUE SE TROCA ══ as duas palavras do 2º arco (dos dois lados dele) e as duas da estela. O EM VEZ DE não é casa; o que tem CONFIRMADO quica
  const naFrente = (z: number) => ctx.player.pos.z > z;
  const casas: Casa[] = [];
  const casaDe = (id: string, F: Inscription[], i: number, q: (p: THREE.Vector3) => Box, nunca: boolean, conteudo: () => string, ativa?: () => boolean, ponto?: () => THREE.Vector3) => {
    const p0 = F[0].panels.filter((p) => p.id)[i].mesh.position;
    const k = q(p0);
    casas.push({
      id,
      especie: 'palavra',
      get familia() { return FAM[conteudo()]; },
      palavra: { insc: F[0], i: F[0].panels.findIndex((p) => p === F[0].panels.filter((x) => x.id)[i]) },
      get ponto() { return ponto ? ponto() : p0.clone(); },
      caixa: [k.min.x, k.min.y, k.min.z, k.max.x, k.max.y, k.max.z],
      conteudo,
      nunca,
      ativa,
      corpo: () => F.flatMap((f) => f.panels.map((p) => p.mesh)),
    });
  };
  const v2 = verga('d2');
  for (const i of [1, 2]) {
    const x = F2[0].panels.filter((p) => p.id)[i].mesh.position.x;
    const y = (v2.min.y + v2.max.y) / 2;
    casaDe(`d2_${i}`, F2, i, (p) => caixa(p.x - 0.36, v2.min.y - 0.05, v2.min.z - 0.24, p.x + 0.36, v2.max.y + 0.05, v2.max.z + 0.24), false, () => arco2Agora[i], () => !some.d2, () => V(x, y, naFrente(AR.d2.c) ? v2.max.z + 0.04 : v2.min.z - 0.04));
    casaDe(`est_${i}`, FE, i, (p) => caixa(p.x - 0.36, ET.nivel - 0.36, ET.z - 0.02, p.x + 0.36, ET.nivel + 0.36, ET.z + 0.26), false, () => estelaAgora[i], () => !some.estela);
  }
  casas.push(...LUGAR.map((l, i): Casa => ({ id: `porta_${i}`, especie: 'palavra', get familia() { return FAM[porta[i]]; }, ponto: V(l.x, l.y, FZ + 0.03), caixa: [l.x - PE.larg / 2, l.y - PE.alto / 2, mz1, l.x + PE.larg / 2, l.y + PE.alto / 2, FZ + 0.24], conteudo: () => porta[i], nunca: true, ativa: () => !solved, corpo: () => [folha] })));
  // (a palavra do 2º arco está escrita dos dois lados: trocam as duas. No lado de quem desce, a mesma ordem)
  const lugarDe = (id: string) => ({ F: id.startsWith('d2') ? F2 : FE, frase: id.startsWith('d2') ? arco2Agora : estelaAgora, i: +id.at(-1)! });
  const painelDe = (f: Inscription, i: number) => f.panels.indexOf(f.panels.filter((p) => p.id)[i]);
  const passa = (a: string, b: string) => {
    const [A, C] = [lugarDe(a), lugarDe(b)];
    trocaPalavras(A.F[0], painelDe(A.F[0], A.i), C.F[0], painelDe(C.F[0], C.i));
    [A.frase[A.i], C.frase[C.i]] = [C.frase[C.i], A.frase[A.i]];
    copiaCostas();
    return { a: [A.F[0].panels[painelDe(A.F[0], A.i)].mesh], b: [C.F[0].panels[painelDe(C.F[0], C.i)].mesh] };
  };
  // (as costas do 2º arco dizem sempre o mesmo que a frente)
  const copiaCostas = () => {
    const [f, c] = F2;
    const [pf, pc] = [f, c].map((q) => q.panels.filter((p) => p.id));
    pf.forEach((p, i) => {
      if (pc[i].mat.map === p.mat.map) return;
      const w = (t: THREE.Texture | null) => (t?.image as { width?: number } | undefined)?.width ?? 1;
      pc[i].mesh.userData.w0 ??= w(pc[i].mat.map);
      pc[i].mat.map = pc[i].mat.emissiveMap = p.mat.map;
      pc[i].mat.needsUpdate = true;
      pc[i].mesh.scale.x = w(p.mat.map) / pc[i].mesh.userData.w0;
      pc[i].id = p.id;
    });
    c.words = [...f.words];
  };
  const desfazTrocas = () => {
    const quer: [string, string][] = [['d2_1', C6_PASSOS.arco2[1]], ['d2_2', C6_PASSOS.arco2[2]], ['est_1', C6_PASSOS.estela[1]], ['est_2', C6_PASSOS.estela[2]]];
    const tem = (id: string) => { const l = lugarDe(id); return l.frase[l.i]; };
    quer.forEach(([id, w], k) => {
      if (tem(id) === w) return;
      const o = quer.slice(k + 1).find(([j, wj]) => tem(j) === w && wj !== w) ?? quer.slice(k + 1).find(([j]) => tem(j) === w);
      if (o) passa(id, o[0]);
    });
  };

  // ══ O ESTADO ══
  let porta = [...COMECO];
  let fila: Fila = novaFila();
  let p = 0; // onde ele está: 0 a laje (e o chão), 1 entre os arcos, 2 depois do 2º
  let solved = false;
  let pousado = 0; // (s) há quanto tempo o dado pesa numa pedra
  let desce = 0; // a folha da porta (0..1)
  let laje = 0; // a laje do patamar (0..1)
  let naLaje = false;
  let cedeu = 0;
  let abriu = false; // a fresta larga e a porta da luz
  let abre = 0;
  let fimT = 0;
  let cartaoT = -1; // (s desde o cartão)
  let andou = 0;
  const falou: Record<Arco, number> = { d1: 0, d2: 0, longe: 0 };
  const antes = V(0, 0, 0);
  // o que pesa na porta agora: o dado de Peso POSTO, ou o eco dele
  const presas = () => {
    const out: string[] = [];
    const ve = (q: THREE.Vector3) => LUGAR.forEach((_, i) => {
      const s = sockets[i];
      if (Math.hypot(q.x - s.x, q.z - s.z) < 0.3 && Math.abs(q.y - ctx.die.R - s.y) < 0.2 && !out.includes(porta[i])) out.push(porta[i]);
    });
    if (ctx.die.state === 'rest' && ctx.die.face === 2 && !ctx.die.thrown && ctx.here()) ve(ctx.die.pos);
    if (ctx.eco.here && ctx.eco.face === 2) ve(ctx.eco.pos);
    return out;
  };
  const rastro = () => [ctx.entao.rastro, ctx.entao.rastroEco].some((r) => !!r && r.indexOf('a1') >= 0 && r.indexOf('a1') < r.length - 1); // i18n-ok (id)
  const meioPorta = V(PE.x, PE.y[0], FZ);
  const som = aPorta(ctx, meioPorta);
  const troca2 = (a: string, b: string, segura: string[]) => {
    const nova = troca(porta, a, b, segura);
    if (!nova) {
      // (o arco falou; a pedra com o peso em cima não saiu do lugar)
      for (const w of [a, b]) if (porta.includes(w) && a !== b) daPedra(w).treme = 0.4;
      if (a !== b) som.presa(porta, a, b);
      return;
    }
    som.troca(porta, a, b); // (antes de trocar: a ordem em que elas estavam)
    porta = nova;
    for (const w of [a, b]) {
      const q = daPedra(w);
      q.de = q.para;
      q.para = porta.indexOf(w);
      q.u = 0;
    }
  };
  const oQueFaz = {
    arco(q: { arco: string; par: [string, string]; presas: string[] }) {
      falou[q.arco as Arco] = 1;
      som.fala(porta, q.par[0], q.par[1], meioDa(q.arco as Arco));
      troca2(q.par[0], q.par[1], q.presas);
    },
    pulsa: () => ctx.entao.aconteceu('a1'), // i18n-ok (id)
    luzes: () => ctx.entao.luzes,
    cede() {
      naLaje = true;
      cedeu = 1;
      ctx.sfx('cap6', 'lajeEscuta', V((px0 + px1) / 2, PY, -1.2));
      ctx.shake(0.12, 0.2);
    },
    juiz() {
      const r = julga(porta, COMECO, CERTA);
      if (r === 'abre') {
        solved = true;
        som.abre();
      } else if (r === 'recusa') ctx.recusa({ entrada: true });
    },
  };
  // o par que um arco diz agora, ou null (às escuras, riscado)
  const diz = (id: Arco): [string, string] | null => (id === 'd1' ? (fogo.arde() ? par(C6_PASSOS.arco1) : null) : id === 'd2' ? (some.d2 ? null : par(arco2Agora)) : par(C6_PASSOS.entaipado));
  const passouPor = (id: 'd1' | 'd2') => {
    const d = diz(id);
    if (d) ouve(fila, { tipo: 'arco', arco: id, par: d, presas: presas(), pulso: id === 'd1' && rastro() });
    else if (id === 'd1') ctx.sfx('cap6', 'arcoMudo', meioDa(id));
  };
  const daEscada = (x: number, z: number, pes: number) => pes > 0.85 && x > px1 - 0.3 && z > ES.alto.z - 0.4 && (z > ES.sul.z - 0.3 || x > cxF - 0.3);
  const onde = () => {
    const { x, z } = ctx.player.pos;
    if (!daEscada(x, z, ctx.feetY())) return 0;
    const f = SALA.folga;
    if (z > ES.sul.z - 0.05 && x < ES.leste.x) return x > AR.d1.c + (p === 0 ? f : -f) ? 1 : 0;
    return z < AR.d2.c + (p === 2 ? f : -f) ? 2 : 1;
  };
  const poeFolha = (k: number) => {
    desce = k;
    folha.position.y = -(SALA.muro.h + 0.05) * suave(k);
    folha.visible = k < 1;
    const y = k > 0 ? -50 : 0;
    folhaBox.min.y = y;
    folhaBox.max.y = y + SALA.muro.h;
    pedraBox.forEach((b, i) => ((b.min.y = y + LUGAR[i].y - PE.alto / 2), (b.max.y = y + LUGAR[i].y + PE.alto / 2)));
    for (const s of sockets) s.r = k > 0 ? 0 : 0.34;
    for (const m of marcas) for (const q of m.panels) q.fire = k > 0 ? 1 : 0;
  };
  const poePortas = (k: number) => {
    abre = k;
    porta7.setOpen(k);
    alarga(k);
    A.uPo.value = suave(Math.max(0, k * 1.4 - 0.4)); // (a luz da porta do norte entra com as folhas dela)
    tampas.forEach((b, i) => ((b.min.y = k > 0 ? -50 : i === 2 ? FR.y[0] : FR.y[0]), (b.max.y = k > 0 ? -49.9 : i === 2 ? FR.peitoril : FR.y[1])));
    volta.mostra(k > 0);
  };
  const arruma = (g: string[]) => {
    porta = [...g];
    for (const q of pedras) {
      q.de = q.para = porta.indexOf(q.w);
      q.u = 1;
      q.treme = 0;
      q.g.position.copy(LUGAR[q.para]);
    }
  };
  const poeInicio = () => {
    fila = novaFila();
    p = 0;
    naLaje = false;
    laje = cedeu = 0;
    arruma(COMECO);
    desfazTrocas();
    fogo.poe(false);
    falou.d1 = falou.d2 = falou.longe = 0;
  };

  // ══ A CENA DO ALTAR (docs/cap6/textos.md §17.7) ══ t conta do dado de volta à mão (11,7 s da tabela)
  let cena = -1;
  let presa = false;
  let disse = false;
  const solta = () => {
    if (!presa) return;
    presa = false;
    ctx.freeze(false);
  };
  const comecaCena = () => {
    cena = 0;
    disse = false;
    if (!presa) ctx.freeze(true);
    presa = true;
    ctx.milestone('cap6'); // (quem carregar daqui em diante encontra tudo aberto)
  };
  const tudoFora = () => {
    lances.poeFora(SALA.lances.n, true);
    abriu = true;
    poePortas(1);
  };
  let ultima = 0; // quantas fileiras já saíram inteiras (a deixa da música)
  const andaCena = (dt: number) => {
    cena += dt;
    if (!disse && cena > CE.pensa) {
      disse = true;
      ctx.say([{ who: 'thought', text: C6_PASSOS.pensa }], { block: false });
    }
    if (cena < CE.primeira) return;
    const k0 = lances.fora();
    if (k0 === 0) {
      ctx.lookAt(V(-3.8, 1.5, mz0), 0.9);
    }
    // uma a cada 0,4 s; se ele já vai a subir e se chega à última, a seguinte sai já
    const lp = lances.piso(ctx.player.pos.x, ctx.player.pos.z, ctx.feetY());
    const pressa = lp && lp.k > 0 && lp.k >= Math.floor(k0) - 1 ? 3 : 1;
    const k = Math.min(SALA.lances.n, k0 + (dt / CE.cada) * pressa);
    lances.poeFora(k);
    while (ultima < Math.min(SALA.lances.n, Math.floor(k) + 1)) {
      ctx.musicaDoAltar?.('fileira', ultima, SALA.lances.n); // (a nota dela, na mesma hora: som.md §17.)
      ctx.sfx('cap6', 'lance', lances.lances.find((q) => q.k === ultima + 1)?.meio);
      ultima++;
    }
    if (cena > CE.solta) solta();
    if (k >= SALA.lances.n && !abriu) {
      abriu = true;
      ctx.musicaDoAltar?.('abre');
      ctx.sfx('cap6', 'fresta', V(X1, FR.y[0], (fz0 + fz1) / 2));
      cena = -1;
      solta();
    }
  };
  let lida = false;
  let cartaoFeito = false;
  const ult = V(0, 0, 0);
  const chegaFeita = () => {
    // (a face já não muda: a sala não se fecha atrás dele. Sem o pensamento e sem o cartão, que são de quem viu a cena)
    solved = true;
    poeFolha(1);
    ultima = SALA.lances.n;
    cartaoFeito = true;
    tudoFora();
  };

  const PARADAS: Parada[] = [
    { id: 'a1', tipo: 'instante', ponto: V(SALA.paradas.a1[0], PY, SALA.paradas.a1[1]), raio: 0.55, disparar: () => {} }, // i18n-ok (ids)
    {
      id: 'lon', // i18n-ok
      tipo: 'instante',
      ponto: V(SALA.paradas.lon[0], PY, SALA.paradas.lon[1]),
      raio: 0.55,
      // (o pulso chegou: a frase do arco entaipado fala, com o que pesava na porta quando ele passou)
      disparar: () => {
        falou.longe = 1;
        const [a, b] = par(C6_PASSOS.entaipado);
        som.fala(porta, a, b, meioDa('longe'));
        troca2(a, b, fila.noPulso?.presas ?? presas());
      },
    },
  ];

  // ══ LER A PORTA DE LONGE ══ parado, com a mira na porta, o campo fecha meio segundo, e só o que faltar para a pedra mais longe ter LE.alto pontos de altura
  // (no celular, do 2º lance, tinha uns 10). Ao andar, ou com a mira fora dela, volta. A mira e o alcance não mudam: só o campo (`Room.campo`)
  const LE = { alto: 16.5, parado: 0.12, fecha: 0.5, volta: 0.3, minimo: 38, folga: 0.5, solta: 1 };
  const lendo = { k: 0, fov: 0, quieto: 0, em: V(0, 0, 0) };
  const campo = (base: number, linhas: number, dt: number) => {
    const q = ctx.player.pos;
    lendo.quieto = Math.hypot(q.x - lendo.em.x, q.z - lendo.em.z) < 0.004 ? lendo.quieto + dt : 0;
    lendo.em.copy(q);
    const { o, d } = ctx.aim();
    const u = d.z < -0.05 ? (FZ - o.z) / d.z : -1;
    const [x, y, m] = [o.x + d.x * u, o.y + d.y * u, lendo.k > 0 ? LE.solta : LE.folga];
    const nela = !solved && ctx.dark() <= 0 && u > 0 && x > vx0 - m && x < vx1 + m && y > -m && y < SALA.muro.h + m;
    if (nela && lendo.quieto > LE.parado) {
      // (a altura, em pontos, da pedra mais longe: a da ponta de lá da fileira de cima)
      const longe = LUGAR[q.x > PE.x ? 0 : 3];
      const chao = Math.hypot(o.x - longe.x, o.z - FZ);
      const tem = (PE.alto * chao * linhas) / (2 * (chao * chao + (o.y - longe.y) ** 2) * Math.tan((base * Math.PI) / 360));
      lendo.fov = Math.max(LE.minimo, Math.min(base, (360 / Math.PI) * Math.atan((Math.tan((base * Math.PI) / 360) * tem) / LE.alto)));
      lendo.k = Math.min(1, lendo.k + dt / LE.fecha);
    } else lendo.k = Math.max(0, lendo.k - dt / LE.volta);
    return lendo.k > 0 ? base + (lendo.fov - base) * suave(lendo.k) : 0;
  };

  const groundY = (x: number, z: number, pes = 0) => {
    if (z > pz0 && x >= px0 && x <= px1) return PY;
    if (x > px1 && z > ES.sul.z) return x < ES.sul.x0 ? PY : x < ES.canto.x ? sulY(x) : ES.canto.y;
    if (x > ES.leste.x && z > ES.alto.z) return lesY(z);
    if (z <= pz0 && z > FIMN && x >= DEG.x0 && x <= DEG.x1) return degN(z);
    if (z < mz0) {
      const l = lances.piso(x, z, pes);
      if (l) return l.y;
    }
    if (x > X1 - 0.05 && pes > FR.y[0] - 1) return FR.y[0]; // (a soleira da fresta)
    return 0;
  };
  const estado = () => ({ porta: porta.join(' '), lamparina: fogo.aceso(), d2: arco2Agora.join(' '), estela: estelaAgora.join(' '), resolvida: solved });
  poeFolha(0);
  poePortas(0);
  // (vista da s14, pela porta da entrada: só as peças que essa porta deixa ver)
  const daS14 = pelaPorta(kit, { eixo: 'z', c: Z1, m: SALA.mundo.entrada.x, y: PY, dir: -1 }, () => false);
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c6vinte = () => ({
      poeFecho: (k: number, a: number) => (poeFolha(1), lances.poeFora(k), poePortas(a)), // (só para as fotos do fecho)
      ...estado(), p, fila: fila.itens.length + (fila.agora ? 1 : 0), agora: fila.agora?.tipo ?? null, presas: presas(), rastro: rastro(), laje, desce, altar: altar.debug(), fora: lances.fora(), abre, cena, cartaoT, piso: !!lances.piso(ctx.player.pos.x, ctx.player.pos.z, ctx.feetY()), SALA,
    });

  return {
    chapter: 6,
    name: 'Vinte Passos', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C6_PASSOS.legenda,
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PY,
    exit: porta7.exit,
    entry: entrance.entry,
    links: [
      {
        id: 'volta6', // i18n-ok (o par: c6papelempe.ts)
        at: { x: X1 + 0.02, z: SALA.mundo.volta.z, dx: 1, dz: 0 },
        y: SALA.mundo.volta.y,
        own: true,
        se: 'cap6',
        quando: () => ctx.flag('cap6') && abre > 0 && Math.abs(ctx.feetY() - SALA.mundo.volta.y) < 6 && (noQuadro(ctx, [[X1, fz0], [X1, fz1]], 4) || ctx.player.pos.x > X1 - 1),
        dress: (pts, y) => volta.dress(pts, y),
      },
    ],
    dressCorridor: corredor6(),
    start: V(SALA.mundo.entrada.x, PY, Z1 - 0.9),
    startYaw: 0,
    fog: { color: '#0a0a0c', near: 22, far: 50 },
    ambient: { color: 0x9a9aa2, intensity: 1.8 },
    boxes: [...boxes, ...kit.boxes],
    sockets: [...sockets, bras.socket],
    ambience: arDosPassos({ x: X1, y: (FR.y[0] + FR.y[1]) / 2, z: (fz0 + fz1) / 2 }, () => abre > 0, () => !solved && calada(fila), somFogo.ar),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    troca: true,
    entao: true,
    casas: () => casas,
    trocar: (a, b) => passa(a, b),
    riscaveis: () => RISC,
    paradas: () => PARADAS,
    polido: [SALA.polido as [number, number, number, number, number]],
    autoAim: { raio: 9, chega: (_q, face) => face === 6 || face === 4 || face === 3 },
    interactables: [...altar.interactables],
    rects: () => {
      const out: Rect[] = [...rects, bras.rect, ...kit.rects, ...entrance.rects(), ...porta7.rects(abre > 0.85), ...lances.rects()];
      if (desce < 0.8) out.push([vx0, mz0, vx1, FZ]);
      if (abre < 0.5) out.push([X1, fz0, X1 + 0.6, fz1]);
      return out;
    },
    clampDie(q, v, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', at: number, sgn: 1 | -1) => {
        q[axis] = at;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      // (GARANTIA 2) o que se arremessa contra a porta bate nela e cai: nunca assenta em cima de uma pedra
      if (!solved && ctx.die.thrown && ctx.die.state === 'flying' && q.x > vx0 - R && q.x < vx1 + R && q.y < SALA.muro.h && q.z > mz1 - 0.2 && q.z < FZ + R) bb('z', FZ + R, 1);
      if (q.y > H - R) bb('y', H - R, -1);
      if (q.x < X0 + 0.3 + R && (q.z > mz1 || lances.fora() === 0)) bb('x', X0 + 0.3 + R, 1);
      else if (q.x < X0 + R) bb('x', X0 + R, 1);
      else if (q.x > X1 - R) bb('x', X1 - R, -1);
      if (q.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (q.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    campo,
    groundY,
    dieFloor: (x, z) => (z < mz0 ? 0 : groundY(x, z, ctx.feetY())),
    // (o Peso posto numa pedra da porta não volta sozinho para a mão)
    holdsDie: () => !solved && ctx.die.face === 2 && !ctx.die.thrown && presas().length > 0,
    update(dt, t) {
      kit.tick(dt, t);
      A.anda(kit);
      lances.tick(dt);
      daS14(ctx.aim().o, ctx.here() || ctx.aim().o.z < 0.6);
      costas(ctx.aim().o); // (a escrita de costas para quem olha não se desenha)
      bras.update(t);
      if (ctx.dark() <= 0 && fogo.toque()) ctx.sfx('cap6', 'folhaAcende_1', meioDa('d1'), 1.2); // (a pedra escrita estala ao aquecer)
      somFogo.ouve();
      const q = ctx.player.pos;
      const aqui = ctx.here() && !ctx.paused();
      // ── por onde ele passa ── (um salto maior que um passo é um teletransporte: nem fala, nem julga)
      if (ctx.here() && !solved && ctx.dark() <= 0) {
        const n = onde();
        const pulou = antes.distanceTo(q) > 1.5;
        if (pulou) {
          p = n;
          // (um jogo carregado no meio da escada: a porta fica como a subida a deixa, para a descida a desfazer)
          if (n > 0 && calada(fila) && porta.join() === COMECO.join()) arruma(n === 2 ? troca(COMECO, ...par(C6_PASSOS.arco2))! : COMECO);
        } else
          while (p !== n) {
            const sobe = n > p;
            passouPor((sobe ? p : p - 1) === 0 ? 'd1' : 'd2');
            p += sobe ? 1 : -1;
            if (!sobe && p === 0) ouve(fila, { tipo: 'juiz' });
          }
        anda(fila, dt, oQueFaz);
        // a laje: cede sob o pé de quem chega a ela pela entrada ou pelos degraus; quem volta da escada, só quando a Casa acaba de ouvir
        const pisa = p === 0 && q.x > px0 && q.x < px1 && q.z > pz0 && Math.abs(ctx.feetY() - PY) < 0.1;
        if (!pisa) naLaje = false;
        else if (!naLaje && calada(fila)) oQueFaz.cede();
      }
      antes.copy(q);
      pousado = ctx.die.state === 'rest' && ctx.die.face === 2 && !ctx.die.thrown && ctx.die.pos.z > mz1 && ctx.die.pos.z < FZ + 0.1 && ctx.die.pos.y > 1 ? pousado + dt : 0;
      laje += ((naLaje ? 1 : 0) - laje) * Math.min(1, dt * (naLaje ? 16 : 5));
      cedeu = Math.max(0, cedeu - dt);
      lajeM.position.y = PY - 0.03 - 0.035 * laje;
      // ── as pedras andam ──
      for (const s of pedras) {
        if (s.u < 1) {
          s.u = Math.min(1, s.u + dt / 0.5);
          const u = suave(s.u);
          s.g.position.lerpVectors(LUGAR[s.de], LUGAR[s.para], u);
          s.g.position.z += Math.sin(Math.PI * u) * (s.de < s.para ? 0.5 : 0.16); // (uma passa pela frente da outra)
        } else if (s.treme > 0) {
          s.treme = Math.max(0, s.treme - dt);
          s.g.position.copy(LUGAR[s.para]);
          s.g.position.x += Math.sin(s.treme * 70) * 0.014 * Math.min(1, s.treme * 5);
        }
        s.ins.center.set(s.g.position.x, s.g.position.y, FZ);
      }
      // ── a escrita dos arcos: às escuras, riscada, ou a falar agora ──
      const luz = (F: Inscription[], id: Arco | null, k: number) => {
        const f = id ? (falou[id] = Math.max(0, falou[id] - dt / 0.9)) : 0;
        for (const i of F) {
          i.hidden = k < 0.5;
          for (const c of i.panels) {
            luzDe.get(c)!.value = k < 0.5 ? 0.02 : 1 + f;
            c.fire = k < 0.5 ? 0 : f;
          }
        }
      };
      luz(F1, 'd1', fogo.arde() ? 1 : 0);
      luz(F2, 'd2', some.d2 ? 0 : 1);
      for (const f of daEscrita.d1) f.liga(fogo.arde() ? 1 + falou.d1 : 0);
      for (const f of daEscrita.d2) f.liga(some.d2 ? 0 : 1 + falou.d2);
      for (const f of daEscrita.longe) f.liga(1 + falou.longe);
      for (const f of daEscrita.estela) f.liga(some.estela ? 0 : 1);
      for (const f of daEscrita.porta) f.liga(1 - desce);
      for (const f of daEscrita.fogo) f.liga(fogo.arde() ? 0.92 + 0.08 * Math.sin(t * 9) * Math.sin(t * 5.3) : 0);
      luz(FL, 'longe', 1);
      luz(FE, null, some.estela ? 0 : 1);
      if (desce === 0) for (const m of marcas) for (const c of m.panels) luzDe.get(c)!.value = 0.02;
      else for (const m of marcas) for (const c of m.panels) luzDe.get(c)!.value = 1;
      // ── a porta desce ──
      if (solved && desce < 1) poeFolha(Math.min(1, desce + dt / 1.8));
      // ── o altar racha quando ele passa a porta (não antes: vê-se do alto da escada) ──
      altar.update(dt, solved && ctx.here() && q.z < mz0 - 0.2);
      if (!lida && altar.debug().lida) {
        lida = true;
        diary.hearTalk(C6_PASSOS.linha, 'Vinte Passos'); // i18n-ok (a chave da sala)
      }
      if (cena >= 0) andaCena(dt);
      if (abriu && abre < 1) poePortas(Math.min(1, abre + dt / CE.abre));
      claro.visible = abre > 0;
      if (CAP7) (claro.material as THREE.ShaderMaterial).uniforms.uAb.value = Math.min(1, Math.max(0, (Z0 + 1.2 - q.z) / 2)); // (dos 4,9 m aos 2,9 m do fundo)
      // ── O FECHO DO CAPÍTULO: o cartão, quando ele torna a andar (1 m), depois da última fileira ──
      if (cartaoT >= 0) cartaoT += dt;
      if (abriu && !cartaoFeito && aqui && abre >= 1) {
        andou += Math.min(0.3, Math.hypot(q.x - ult.x, q.z - ult.z));
        if (andou > 1) {
          cartaoFeito = true;
          cartaoT = 0;
          ctx.cartao(6);
        }
      }
      ult.copy(q);
      // ── ATRÁS DA PORTA DA LUZ, por enquanto: a tela «continua», uma vez, depois de o cartão sair ──
      if (!CAP7 && abre >= 1 && ctx.flag('cap6') && !ctx.flag('fim6') && aqui && q.z < Z0 - 0.9 && (cartaoT < 0 ? cartaoFeito : cartaoT > 11.6)) {
        if ((fimT += dt) > 0.4) {
          ctx.milestone('fim6');
          ctx.fimPorAgora?.(6);
        }
      } else fimT = 0;
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      ctx.troca.limpar();
      ctx.entao.limpar();
      solta();
      cena = -1;
      poeInicio();
      solved = false;
      poeFolha(0);
      altar.begin(false);
      if (altar.done()) chegaFeita();
      else {
        lances.poeFora(0);
        ultima = 0;
        abriu = cartaoFeito = false;
        poePortas(0);
      }
    },
    recomecar() {
      if (solved) return;
      ctx.troca.limpar();
      ctx.entao.limpar();
      poeInicio();
    },
    estado,
    // (salvamento) a porta no chão; com o marco `cap6`, tudo o que o altar abriu
    skip() {
      poeInicio();
      arruma(CERTA);
      solved = true;
      poeFolha(1);
      altar.begin(true);
      if (altar.done()) chegaFeita();
    },
    isSolved: () => solved,
    semPergunta: () => solved && !(altar.done() && abriu),
    dispose() {},
  };
}
