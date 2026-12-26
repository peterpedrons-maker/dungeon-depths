// CAPÍTULO 6 · SALA 14 · PASSO CURTO (na tela «Depois de Você»; docs/cap6/puzzles.md §15; docs/cap6/planta.md). CENA, sem puzzle: o limiar liso, sem estratos nem eco de gente, e o
// Escrivão de pé no meio do caminho, na altura do jogador (./limiarCena.ts). Atrás dele, a porta para a s15.
// A PORTA do fundo está aberta desde o começo (a passagem para a s15 só existe com ela na planta: até lá a laje fica fechada, e a cena é a mesma, na soleira dela).
// ELE está na linha reta da entrada à saída, e onde a s13 não o vê, nem com a porta dela aberta (a folha diz «nem ninguém»; provado em tools/verify_c6_limiar.mjs).
// Forma simples do enigmista: a arte é do cenógrafo; os textos e os tempos, do narrador; o som, do sonoplasta.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { usePalette } from '../fundo';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { solido } from './c4kit';
import { noQuadro } from './c6arte';
import { comecaBranca, corredorLiso, folhaDaSala, portasLisas } from './c6brancoArte';
import { arDoLimiar } from './c6som';
import { comeca6, TEMA6 } from './c6kit';
import { cenaLimiar } from './limiarCena';
import { C6_LIMIAR } from '../../story/c6textos';
import type { Box, Ctx, Rect, Room } from '../types';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 10,7 + x e y = 145,5 + z (src/scene/planta_cap6.json). y 0 = o chão (-144).
const SALA = {
  "sala": "Passo Curto",
  "planta": {"nivel": -144, "largura": 14.6, "comprimento": 15.5, "teto": 10},
  "caixa": {"X0": -7.3, "X1": 7.3, "Z0": -15.5, "Z1": 0},
  "mundo": {"origem": [10.7, 145.5], "entrada": {"parede": "L", "z": -9.5, "y": 0}, "saida": {"parede": "N", "x": 0.3, "y": 0}},
  "ele": {"espera": [3.5, -13.0], "olha": [7.3, -9.5], "lados": [[3.1, -14.85], [-2.5, -14.85]], "soleira": [-0.75, -15.6, 1.35, -14.6], "frente": 0}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;

export function buildC6PassoCurto(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const PALETA = { de: usePalette(64), para: 64, k: 0 };
  const A = comecaBranca({
    caixa: SALA.caixa,
    teto: H,
    portas: [{ parede: 'N', c: SALA.mundo.saida.x }, { parede: 'L', c: SALA.mundo.entrada.z }],
    // a janela é a parede do sul quase toda; a luz passa por cima da sala vazia e apanha os dois, com a parede do fundo clara até à altura deles
    janela: { parede: 'S', a0: -3.4, a1: 6.8, y0: 3.35, y1: 7.35, sobe: 0.36, desvia: 0.05, balanca: 0.008 },
    clara: 0.15,
  });
  const M = { rocha: A.pedra };
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CAIXA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.rocha, 2 * ST));
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.rocha, boxes, [], X0 - 0.6, H, Z0 - 0.6, X1 + 0.6, H + 0.3, Z1 + 0.6);
  const dantes = kit.group.children.length;
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS15 = !!planPlace('Vinte Passos'); // i18n-ok (chave da planta: sem a s15, a porta não abre)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS15, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  door.slab.remove(door.slab.children[1]); // (o emblema das portas do jogo: aqui a laje é lisa, «nem desenho, nem marca»)
  portasLisas(A, kit.group.children.slice(dantes), door.slab);

  // ══ A LUZ ══ a da pedra é conta (c6brancoArte.ts); estas são as dele, do dado e da mão
  for (const [x, y, z, k] of [[2.6, 4.4, -10.2, 22], [-3.4, 4.6, -11.6, 14], [3.6, 4.8, -4.4, 12], [-3.6, 4.8, -4.4, 10], [0.3, 3.6, -13.6, 8]]) kit.light(x, y, z, 0xe2e2e8, k).shadow = false;
  B.flush(kit);
  kit.bake();
  folhaDaSala(kit, A, 1401, 44);

  const cena = cenaLimiar(kit, ctx, SALA.ele);
  boxes.push(cena.corpo);
  void cena.pronta.then(() => A.vesteEle(cena.figura));
  const doorK = comS15 ? 1 : 0;
  door.setOpen(doorK);
  A.aberta.value = doorK;
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6passo = () => ({ ...cena.estado(), porta: doorK, SALA });

  return {
    chapter: 6,
    name: 'Passo Curto', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C6_LIMIAR.legenda, // (narrador, docs/cap6/textos.md §16.7)
    quieta: true, // (ele está ali, de pé: chega-se sem gongo)
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z0], [SALA.mundo.saida.x + 1, Z0]]),
    paleta: () => PALETA, // (arte: mais cinzas, para a pedra polida)
    dressCorridor: corredorLiso(),
    start: V(X1 - 0.9, 0, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste)
    fog: { color: '#0c0c0e', near: 22, far: 46 },
    ambient: { color: 0xa2a2a8, intensity: 1.8 },
    boxes: [...boxes, ...kit.boxes],
    ambience: arDoLimiar(() => cena.presente()),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => [],
    interactables: [],
    rects: () => [...rects, ...cena.rects(), ...kit.rects, ...door.rects(comS15), ...entrance.rects()],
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
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    semPergunta: () => true, // (o dado não pergunta nada: nem com ele ali, nem na sala vazia)
    update(dt, t) {
      kit.tick(dt, t);
      cena.update(dt, t);
      A.anda(kit, ctx, t, cena.presente() ? cena.estado() : null);
    },
    antesDoQuadro: (r) => A.recorta(r),
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
    },
    isSolved: () => true, // (nada a resolver)
    // (o jogo guardado salta toda sala «resolvida», e esta diz sempre que está: o que conta da cena são os marcos dela, que o `update` lê)
    skip() {},
    dispose() {},
  };
}
