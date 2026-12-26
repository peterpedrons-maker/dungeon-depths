// CAPÍTULO 6 · SALA 3 · BOCA FECHADA (na tela «Bico Calado»; docs/cap6/puzzles.md §4; docs/cap6/planta.md §3; PUZZLES.md; `tools/verify_c6_bocafechada.mjs`).
// SÓ LÍNGUA: O NÃO DE DENTRO DA PALAVRA. SEM = NÃO + COM; FORA = NÃO + DENTRO. O NÃO é o primeiro símbolo da palavra, e é uma coisa riscável por conta própria:
// o dado cravado NELE o tira, e o resto da frase continua dito (SEM diz COM). Cravado em qualquer outro lugar da frase, risca a frase inteira, como sempre.
// O LUGAR: três salas dentro da sala, com nome a giz (SALA UM, DOIS, TRÊS), e três frases talhadas no fundo de cada uma. FORA quer dizer fora DESTA sala. Na parede do
// leste, longe delas, a LOUSA: quatro pedras (MESA, CHAVE, GIZ, SINO), cada uma num trilho de três paradas, uma por sala. A porta: TRÊS SALA DIZER VERDADE CONFIRMADO.
// A CONTA (../caladoRegra.js): as nove frases, como estão, não cabem juntas; UM NÃO tem de sair. O DADO é uma coisa como as outras: está na sala em que o dado está,
// cravado ou largado no chão. A que cai: «o dado só serve para riscar».
// A SOLUÇÃO: o eco no NÃO de MESA SEM CHAVE (sala TRÊS); o dado largado na sala DOIS, sem riscar nada; na lousa, mesa e chave na DOIS, giz na TRÊS, sino na UM.
// O JULGAMENTO: as três salas dizem a verdade, agora. Senão, a recusa. A arte: c6bocafechadaArte.ts (docs/cap6/arte.md); os textos, do narrador (docs/cap6/textos.md).
// OS ACHADOS: SEM e FORA em relevo na parede do fundo (riscado o NÃO, as figuras mudam: COM, DENTRO); CONDENADO, com figura, a giz (o dado não risca giz), ao lado da porta.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { palavras, semONao, tresVerdades, type FraseBoca, type Onde } from '../caladoRegra';
import { solido } from './c4kit';
import { stairs } from './shell';
import { caixaS3, comecaS3, condenadoS3, corredorDaPorta, lousaS3, pecaDaLousa, relevoS3, soDeDentro, soltaONao, vidaS3, type Figura } from './c6bocafechadaArte';
import { DA_TABUA, gizCinza } from './c6amaisnovaArte';
import { corredor6, emCinza, noQuadro, type Fio6 } from './c6arte';
import { olhaPara } from './c5kit';
import { comeca6, frase, lamina, TEMA6, type LaminaDef } from './c6kit';
import type { Inscription } from '../inscription';
import type { Box, Ctx, Painel, PainelAlvo, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 26 + x e y = 71 + z (src/scene/planta_cap6.json). y 0 = o chão (-133).
// `celas`: a caixa por fora [x0, z0, x1, z1] (as paredes da casca da sala não contam), o vão (de que lado, de onde até onde) e a parede das frases.
const SALA = {
  "sala": "Boca Fechada",
  "planta": {"nivel": -133, "largura": 16, "comprimento": 18, "teto": 10},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [26, 71], "entrada": {"parede": "S", "x": 0, "y": 1}, "saida": {"parede": "E", "z": -9, "y": 0}},
  "patamar": {"rect": [-2, -2, 2, 0], "y": 1, "degraus": {"zLow": -3.5, "n": 5}},
  "parede": 0.4,
  "alto": 4,
  "vao": {"alto": 3},
  "celas": [
    {"n": 1, "rect": [-8, -6.4, -3.4, 0], "vao": ["E", -4.4, -2.0], "frases": {"p": [-8, -3.0], "n": [1, 0]}},
    {"n": 2, "rect": [-8, -18, -3, -12.4], "vao": ["S", -6.9, -4.5], "frases": {"p": [-5.7, -18], "n": [0, 1]}},
    {"n": 3, "rect": [3, -18, 8, -12.6], "vao": ["S", 4.5, 6.9], "frases": {"p": [5.7, -18], "n": [0, 1]}}
  ],
  "altura": [2.95, 2.0, 1.05],
  "letra": 0.6,
  "frases": [
    {"id": "f1a", "cela": 1, "diz": "sem", "a": "giz", "b": "dado", "conf": true},
    {"id": "f1b", "cela": 1, "diz": "fora", "a": "giz"},
    {"id": "f1c", "cela": 1, "diz": "com", "a": "mesa", "b": "dado", "conf": true},
    {"id": "f2a", "cela": 2, "diz": "sem", "a": "chave", "b": "sino"},
    {"id": "f2b", "cela": 2, "diz": "com", "a": "chave", "b": "dado", "conf": true},
    {"id": "f2c", "cela": 2, "diz": "fora", "a": "sino"},
    {"id": "f3a", "cela": 3, "diz": "sem", "a": "mesa", "b": "chave"},
    {"id": "f3b", "cela": 3, "diz": "fora", "a": "mesa", "conf": true},
    {"id": "f3c", "cela": 3, "diz": "fora", "a": "sino"}
  ],
  "coisas": ["mesa", "chave", "giz", "sino"],
  "lousa": {"p": [8, 1.6, -4.3], "passo": [0.8, 0.5], "comeco": [3, 1, 1, 2], "certa": [2, 2, 3, 1]},
  "porta": {"palavras": ["n3", "sala", "dizer", "verdade", "conf"], "y": 3.5, "letra": 0.4},
  "murais": {"sem": [-1.45, -18], "fora": [1.45, -18], "condenado": [8, -11.45]},
  "laminas": [
    {"id": "e1", "eixo": "z", "c": -9.4, "de": -7.6, "ate": -4.0, "alto": 5, "palavras": ["pedra", "dizer", "nome", "boato"]},
    {"id": "e2", "eixo": "x", "c": 3.6, "de": -7.2, "ate": -2.4, "alto": 5, "palavras": ["ler", "livro", "depois"]},
    {"id": "e3", "eixo": "x", "c": -1.7, "de": -13.6, "ate": -10.0, "alto": 5, "palavras": ["alguem", "pegar", "livro", "boato"]},
    {"id": "e4", "eixo": "x", "c": 1.7, "de": -13.6, "ate": -10.0, "alto": 5, "vao": 0.1, "palavras": ["n2", "pequeno", "igual", "grande", "conf"]}
  ],
  "custo": {"arremesso": 6, "andar": 5, "eco": 4, "lousa": 8, "tentar": 14, "pensar": 900}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const FRASES = SALA.frases as FraseBoca[];
const CERTA = SALA.lousa.certa;

export function buildC6BocaFechada(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS3(SALA); // (a pedra e a luz: c6bocafechadaArte.ts)
  const M = { rocha: A.rocha, clara: A.nucleo };
  kit.slab = kit.stone = A.degrau;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, M.rocha, boxes, rects, X0, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.rocha, boxes, [], X0, 0, Z1, X1, PAT.y, Z1 + 0.45); // o pé da parede da entrada
  rects.push([X0, Z1, PAT.x0, Z1 + 0.45, PAT.y], [PAT.x1, Z1, X1, Z1 + 0.45, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS4 = !!planPlace('A Mais Nova'); // i18n-ok (chave da planta)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS4, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);

  // ══ O PATAMAR (-132) e os degraus, para o norte ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z0, yHigh: PAT.y, n: DEG.n }));
  const dp = (PAT.z0 - DEG.zLow) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const za = DEG.zLow + k * dp;
    const top = ((k + 1) * PAT.y) / DEG.n;
    rects.push([PAT.x0, za, PAT.x0 + 0.08, za + dp, top], [PAT.x1 - 0.08, za, PAT.x1, za + dp, top]);
  }
  for (const x of [PAT.x0, PAT.x1 - 0.14]) {
    solido(B, A.degrau, boxes, [], x, PAT.y, PAT.z0, x + 0.14, PAT.y + 0.7, PAT.z1);
    rects.push([x, PAT.z0, x + 0.14, PAT.z1]);
  }

  // ══ AS TRÊS SALAS ══ (paredes de 0,4 m, teto a 4 m, um vão de 2,4 × 3 m; de fora vê-se um pedaço do fundo, e só de dentro se leem as três frases)
  const [E, ALTO] = [SALA.parede, SALA.alto];
  const dentro = SALA.celas.map((c) => {
    const [x0, z0, x1, z1] = c.rect;
    const [lado, a, b] = c.vao as [string, number, number];
    const h = SALA.vao.alto;
    // as paredes que não são da casca: a do vão, em três pedaços, e a outra
    const muro = (px0: number, pz0: number, px1: number, pz1: number, y0 = 0) => solido(B, M.clara, boxes, rects, px0, y0, pz0, px1, ALTO, pz1);
    if (lado === 'E') {
      muro(x1 - E, z0, x1, a);
      muro(x1 - E, b, x1, z1);
      muro(x1 - E, a, x1, b, h);
      muro(x0, z0, x1 - E, z0 + E);
    } else {
      muro(x0, z1 - E, a, z1);
      muro(b, z1 - E, x1, z1);
      muro(a, z1 - E, b, z1, h);
      if (x0 === X0) muro(x1 - E, z0, x1, z1 - E);
      else muro(x0, z0, x0 + E, z1 - E);
    }
    solido(B, M.clara, boxes, [], x0, ALTO, z0, x1, ALTO + 0.3, z1); // o teto dela
    return { n: c.n, x0, z0, x1, z1 };
  });
  B.flush(kit);
  kit.bake();
  caixaS3(kit, A, SALA);
  vidaS3(kit, SALA);
  // o nome de cada uma, a giz, por cima do vão (o dado não risca giz)
  SALA.celas.forEach((c, i) => {
    const [lado, a, b] = c.vao as [string, number, number];
    const m = (a + b) / 2;
    const [x, z, nx, nz] = lado === 'E' ? [c.rect[2] + 0.012, m, 1, 0] : [m, c.rect[3] + 0.012, 0, 1];
    const nome = kit.inscribe({ words: ['sala', `n${c.n}`], x, y: 3.5, z, nx, nz, size: 0.42, chalk: true, longe: 4, seed: 6400 + i });
    for (const q of nome.panels) gizCinza(q.mat, 1.8, true);
    A.U.daFrase(nome, { forca: 1.5, alcance: 4 }); // (o nome acende a fachada dela)
  });

  // ══ AS FRASES ══ cada uma é uma coisa riscável; o NÃO dela, outra, um dedo mais para fora (o dado que vai nele encosta nele antes)
  const RISC: Riscavel[] = [];
  const saidas: ReturnType<typeof soltaONao>[] = [];
  const poeFrase = (id: string, ins: Inscription, conf: boolean, luz: Fio6, muda?: (on: boolean) => void) => {
    const f = frase(kit, id, ins, { confirmado: conf, luz });
    const p = ins.panels.findIndex((q) => q.id && semONao(q.id));
    if (p < 0) return void RISC.push(f);
    const sai = soltaONao(ins, p, luz, () => ctx.nao.naoE(id));
    saidas.push(sai);
    // (de uma frase que não diz nada, não há NÃO que tirar: o dado passa por onde ele estava)
    const nao = tiraNao(`${id}.nao`, ins, p, f.corpo!()[0], conf, (on) => { // i18n-ok (um id)
      sai.muda(on);
      muda?.(on);
    });
    // a mira gruda na frase por uma palavra que não encosta no NÃO (a coisa de que ela fala)
    f.alvo = ins.panels[0].mesh.position.clone();
    nao.ativo = () => !ctx.nao.naoE(id) || ctx.nao.riscada(nao.id);
    RISC.push(nao, f);
  };
  const ditas = FRASES.map((f, i) => {
    const c = SALA.celas[f.cela - 1].frases;
    const [nx, nz] = c.n;
    const y = SALA.altura[FRASES.filter((g) => g.cela === f.cela).indexOf(f)];
    const ins = kit.inscribe({ words: palavras(f), x: c.p[0] + nx * 0.015, y, z: c.p[1] + nz * 0.015, nx, nz, size: SALA.letra, age: 0.08, seed: 6410 + i });
    poeFrase(f.id, ins, !!f.conf, A.celas[f.cela - 1].U.daFrase(ins, { forca: 1.0, alcance: 5 }));
    return ins;
  });
  // a da porta (CONFIRMADA)
  const insPorta = kit.inscribe({ words: SALA.porta.palavras, x: X1 - 0.03, y: SALA.porta.y, z: SALA.mundo.saida.z, nx: -1, nz: 0, size: SALA.porta.letra, age: 0.05, seed: 6430 });
  poeFrase('porta', insPorta, true, A.U.daFrase(insPorta, { forca: 2.0, alcance: 4.6 }));

  // ══ OS RELEVOS DE SEM E DE FORA (os achados; riscáveis como tudo o que é dito): riscado o NÃO, a figura faz o que a palavra diz sem ele ══
  const figuras: Figura[] = [];
  const mural = (w: 'sem' | 'fora') => {
    const [x, z] = SALA.murais[w];
    const laje = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.1, 0.06), A.lousa);
    laje.position.set(x, 2.6, z + 0.03);
    laje.userData.noPlan = laje.userData.noCollide = true;
    kit.group.add(laje);
    kit.surfaces.push(laje);
    figuras.push(relevoS3(kit, A, w, x, z));
    const f = figuras[figuras.length - 1];
    const ins = kit.inscribe({ words: [w], x, y: 1.25, z: z + 0.03, nx: 0, nz: 1, size: 0.55, age: 0.08, seed: w === 'sem' ? 6440 : 6442 });
    poeFrase(`mural_${w}`, ins, false, A.U.daFrase(ins, { forca: 2.3, alcance: 3.6 }), (on) => {
      f.on = on;
      if (ctx.here() && ctx.dark() <= 0) ctx.sfx('cap6', w === 'sem' ? 'livro' : 'pessoa', V(x, 2.6, z)); // (docs/cap6/som.md; na recusa, calado)
    }); // i18n-ok (um id)
  };
  mural('sem');
  mural('fora');

  // ══ O ACHADO DE CONDENADO: um desenho a giz (a balança de JULGAR por cima de uma cela, com alguém dentro) e a palavra embaixo ══
  {
    const [x, z] = SALA.murais.condenado;
    condenadoS3(kit, x, z);
    for (const q of kit.inscribe({ words: ['condenado'], x: x - 0.02, y: 1.2, z, nx: -1, nz: 0, size: 0.4, chalk: true, seed: 6450 }).panels) gizCinza(q.mat, 1.7, true);
  }

  // ══ AS LÂMINAS (as frases que não são do puzzle: docs/cap6/textos.md §3) ══
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 6460 + i * 10, undefined, A.U));
  boxes.push(...laminas.map((l) => l.box));
  RISC.push(...laminas.flatMap((l) => (l.risc ? [l.risc] : [])));

  // ══ A LOUSA ══ (a lousa-painel do motor, §184) quatro trilhos, três paradas; o cabeçalho, a giz: SALA UM, DOIS, TRÊS
  const LO = SALA.lousa;
  const [lx, ly, lz] = LO.p;
  const [PZ, PY] = LO.passo;
  const casa = (lin: number, col: number) => V(lx - 0.13, ly + 0.55 - lin * PY, lz + (col - 1) * PZ); // (de frente para o leste, a esquerda é o norte)
  const laje = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.75, 2.8), A.lousa);
  laje.position.set(lx - 0.05, ly, lz);
  laje.userData.noPlan = true;
  kit.group.add(laje);
  kit.surfaces.push(laje);
  kit.group.add(lousaS3(A, SALA));
  A.U.linha(V(lx, ly + 1.12, lz - 1), V(lx, ly + 1.12, lz + 1), V(-1, 0, 0), { forca: 1.0, alcance: 3 });
  A.U.linha(V(lx, ly - 0.5, lz - 0.9), V(lx, ly - 0.5, lz + 0.9), V(-1, 0, 0), { forca: 0.8, alcance: 2.6 });
  boxes.push({ min: V(lx - 0.1, ly - 1.4, lz - 1.4), max: V(lx, ly + 1.4, lz + 1.4) });
  for (let c = 0; c < 3; c++) for (const q of kit.inscribe({ words: ['sala', `n${c + 1}`], x: lx - 0.115, y: ly + 1.12, z: lz + (c - 1) * PZ, nx: -1, nz: 0, size: 0.24, chalk: true, longe: 3, seed: 6500 + c }).panels) gizCinza(q.mat, 1.8, true);
  const pecas = SALA.coisas.map((w, i) => {
    const g = new THREE.Group();
    g.add(pecaDaLousa(A, i));
    kit.group.add(g);
    const p0 = casa(i, 0);
    // (a palavra vai com a pedra; a peça não é uma frase, e está a giz)
    const ins = kit.inscribe({ words: [w], x: p0.x - 0.05, y: p0.y, z: p0.z, nx: -1, nz: 0, size: 0.34, chalk: true, longe: 2, seed: 6510 + i });
    g.position.copy(p0);
    for (const q of ins.panels) {
      gizCinza(q.mat, 2); // (a palavra da pedra que se move é a mais clara da lousa)
      q.mesh.position.sub(p0);
      g.add(q.mesh);
    }
    return g;
  });
  const onde: number[] = [...LO.comeco];
  const poePecas = () => pecas.forEach((g, i) => g.position.copy(casa(i, onde[i] - 1)));
  poePecas();
  const alvos: PainelAlvo[] = SALA.coisas.flatMap((_, i) => [0, 1, 2].map((c) => ({ p: casa(i, c), n: V(-1, 0, 0) })));
  const painel: Painel = {
    center: (out) => out.set(lx - 0.1, ly, lz),
    normal: V(-1, 0, 0),
    span: 1.5,
    pick: 0.4,
    alvos: () => alvos,
    ativo: () => !solved,
    toque: (k) => {
      const [i, c] = [(k / 3) | 0, (k % 3) + 1];
      if (solved || ctx.dark() > 0 || onde[i] === c) return;
      ctx.sfx('cap6', `peca_${SALA.coisas[i]}_${Math.abs(c - onde[i])}`, casa(i, c - 1)); // (docs/cap6/som.md)
      onde[i] = c;
    },
    maoFora: true,
  };
  laje.userData.painel = painel;

  // ══ A LUZ (sem fogo) ══ a escrita é a luz (docs/cap6/arte.md); as de verdade são fracas, para o dado, a mão e as letras
  for (const [x, y, z, k] of [[-5.2, 3.3, -3.0, 7], [-5.6, 3.3, -15.2, 7], [5.6, 3.3, -15.2, 7], [0, 4.6, -15.4, 7], [5.6, 3.6, -9.4, 7], [6.2, 2.4, -4.3, 6], [-3, 4.6, -8.4, 6], [0, 4.2, -2.6, 5]]) kit.light(x, y, z, 0xe6e4de, k).shadow = false;

  const forro = corredorDaPorta((u, h, l) => V(X1 + u, h, SALA.mundo.saida.z + l), A.pecas, 6490, 0.5, 3.2);
  kit.group.add(forro);
  let solved = false;
  let doorK = 0;
  // em que sala está o DADO (o de verdade, cravado ou no chão): 0 = em nenhuma das três
  const dadoEm = () => {
    if (ctx.die.state !== 'rest') return 0;
    const p = ctx.die.pos;
    return dentro.find((c) => p.x > c.x0 - 0.3 && p.x < c.x1 && p.z > c.z0 - 0.3 && p.z < c.z1 && p.y < ALTO)?.n ?? 0;
  };
  const naCela = (x: number, z: number) => dentro.some((c) => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1);
  let ficou = false; // (o som: o dado largado numa das três salas)
  const ondeDe = (): Onde => Object.fromEntries(SALA.coisas.map((w, i) => [w, onde[i]]));
  const aceita = () => tresVerdades(FRASES, ondeDe(), dadoEm(), (id) => ctx.nao.naoE(`${id}.nao`), (id) => ctx.nao.naoE(id)); // i18n-ok (um id)
  const recomeca = () => {
    onde.splice(0, 4, ...LO.comeco);
    poePecas();
  };
  const groundY = (x: number, z: number) => {
    if (x < PAT.x0 || x > PAT.x1 || z < DEG.zLow) return 0;
    return z >= PAT.z0 ? PAT.y : Math.min(PAT.y, (Math.max(1, Math.ceil((z - DEG.zLow) / dp - 1e-6)) * PAT.y) / DEG.n);
  };
  const daqui = soDeDentro(kit, SALA);
  const estado = () => ({ onde: onde.join(''), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6boca = () => ({ ...estado(), aceita: aceita(), dado: dadoEm(), porta: doorK, ditas: ditas.map((i) => i.words.join(' ')), figuras: figuras.map((f) => +f.g.position.x.toFixed(2)), SALA });

  return {
    chapter: 6,
    name: 'Boca Fechada', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Meus ouvidos zumbem.', 'My ears are ringing.', 'Me zumban los oídos.'), // (narrador, docs/cap6/textos.md §7.1: o silêncio, no corpo dele; nada de palavras, coisas nem salas)
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(SALA.mundo.entrada.x, PAT.y, Z1 - 0.9),
    startYaw: 0, // (de frente para o norte: os dois relevos, no fundo)
    vistaSeguinte: () => doorK > 0 && !DA_TABUA.tapa() && noQuadro(ctx, [[X1, SALA.mundo.saida.z - 1], [X1, SALA.mundo.saida.z + 1]]),
    dressCorridor: corredor6(),
    fog: { color: '#0a0a0c', near: 18, far: 42 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    // (docs/cap6/som.md) o ar parado; dentro de cada cubículo, mais curto ainda, e quase no limite de ouvir o próprio ouvido
    ambience: { size: (x, z) => (naCela(x, z) ? 0.12 : 0.48), quarto: { windTone: 0.08, caverna: 0 }, raros: [{ som: 'c6ouvido', cada: [35, 80], quando: () => naCela(ctx.player.pos.x, ctx.player.pos.z) }] },
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: (_p, face) => face === 6 },
    interactables: [
      {
        pos: V(X1, 1.3, SALA.mundo.saida.z),
        r: 1.9,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, 1, 0),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (aceita()) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...laminas.flatMap((l) => l.rects()), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, v, k, R) {
      const bb = (axis: 'x' | 'y' | 'z', at: number, sgn: 1 | -1) => {
        p[axis] = at;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * k;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => !solved && dadoEm() > 0, // (nas três salas, o dado parado conta: fica onde está até ele o recolher; fora delas volta sozinho, como sempre)
    update(dt, t) {
      kit.tick(dt, t);
      A.anda(kit);
      SALA.celas.forEach((c, i) => {
        const ds = FRASES.filter((f) => f.cela === c.n);
        A.U.uX.value.setComponent(i, ds.filter((f) => !ctx.nao.naoE(f.id)).length / ds.length); // (a luz que sai pelo vão é a das frases que ainda dizem)
      });
      for (const s of saidas) s.anda(dt);
      const fica = dadoEm() > 0 && !ctx.nao.dado;
      if (fica && !ficou && ctx.here()) ctx.sfx('cap6', 'dadoFica', ctx.die.pos); // (docs/cap6/som.md)
      ficou = fica;
      forro.visible = doorK > 0;
      daqui.visible = ctx.player.pos.x < X1 + 4;
      for (const l of laminas) l.anda(dt);
      pecas.forEach((g, i) => {
        const z = lz + (onde[i] - 2) * PZ;
        g.position.z += Math.sign(z - g.position.z) * Math.min(Math.abs(z - g.position.z), dt * 3.5);
      });
      for (const f of figuras) {
        const x = f.on ? f.ate : f.de;
        f.g.position.x += Math.sign(x - f.g.position.x) * Math.min(Math.abs(x - f.g.position.x), dt * 1.8);
        f.poe((f.g.position.x - f.de) / (f.ate - f.de));
      }
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      recomeca();
    },
    recomecar: recomeca,
    estado,
    skip() {
      solved = true;
      onde.splice(0, 4, ...CERTA);
      poePecas();
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// O NÃO DE DENTRO DA PALAVRA `p` da frase: riscado, some o primeiro símbolo dela (fica a cópia escura), e o que sobra é outra palavra, que a leitura e o caderno leem
// como tal (SEM vira COM). As duas metades saem da mesma imagem talhada (dois símbolos: metade e metade)
function tiraNao(id: string, ins: Inscription, p: number, corpo: THREE.Object3D, conf: boolean, muda?: (on: boolean) => void): Riscavel {
  const q = ins.panels[p];
  const inteira = q.mesh.geometry as THREE.PlaneGeometry;
  const { width: w, height: h } = inteira.parameters;
  const metade = (k: 0 | 1) => {
    const g = new THREE.PlaneGeometry(w / 2, h).translate(((k - 0.5) * w) / 2, 0, 0);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + k) / 2);
    return g;
  };
  const resto = metade(1);
  const escuro = q.mat.clone();
  escuro.userData = {};
  emCinza(escuro);
  escuro.color.multiplyScalar(0.35);
  escuro.emissive.multiplyScalar(0.15);
  const apagado = new THREE.Mesh(metade(0), escuro);
  apagado.position.copy(q.mesh.position);
  apagado.quaternion.copy(q.mesh.quaternion);
  apagado.visible = false;
  apagado.userData.noPlan = apagado.userData.noCollide = apagado.userData.noShadow = true;
  corpo.add(apagado);
  const palavra = q.id!;
  const nua = semONao(palavra)!;
  const i = ins.words.indexOf(palavra);
  const c = new THREE.Vector3(-w / 4, 0, 0).applyQuaternion(q.mesh.quaternion).add(q.mesh.position);
  const nx = Math.abs(ins.normal.x) > 0.5;
  const m = new THREE.Vector3(nx ? 0.14 : w / 4, h / 2, nx ? w / 4 : 0.14);
  return {
    id,
    caixa: { min: c.clone().sub(m), max: c.clone().add(m) },
    confirmado: conf,
    pedaco: true, // (docs/cap6/som.md)
    alvo: c.clone(),
    corpo: () => [corpo],
    riscar(on) {
      q.mesh.geometry = on ? resto : inteira;
      q.id = on ? nua : palavra;
      ins.words[i] = q.id;
      apagado.visible = on;
      muda?.(on);
    },
  };
}
