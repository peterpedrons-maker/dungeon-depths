// CAPÍTULO 6 · SALA 4 · A MAIS NOVA (na tela «Quarto de Hóspedes»; docs/cap6/puzzles.md §5; docs/cap6/planta.md §5; `tools/verify_c6_amaisnova.mjs`).
// CENA, SEM PUZZLE: uma câmara lisa, sem uma palavra nas paredes, e no meio, sozinha, a tábua com a sentença DELA. As linhas talhadas terminam em CONFIRMADO: o dado
// quica nelas. A última, VOCÊ CONDENADO PERGUNTA, está A GIZ, e o giz não se risca (REGRAS_FACES.md, C3): ele quica na pedra da tábua. Nada nela muda nunca.
// O PENSAMENTO «A dela tem a marca.», uma vez no jogo (o marco `dela6`, que se salva). O gatilho, o primeiro dos três: 1,2 s depois de o dado do NÃO quicar numa
// linha confirmada; ou, para quem não arremessa, olhá-la de perto por 9 s ao todo; ou ir para a saída tendo olhado para ela por 1,5 s.
// A saída está aberta desde o começo. Graybox: a cena, a luz e a tábua são do cenógrafo e do narrador (docs/ROTEIRO_CENAS_4-7.md C6.1).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { solido } from './c4kit';
import { comeca6, frase, mats6, TEMA6 } from './c6kit';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';
import { C6_DELA } from '../../story/c6textos';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 44 + x e y = 68 + z (src/scene/planta_cap6.json). y 0 = o chão (-133).
const SALA = {
  "sala": "A Mais Nova",
  "planta": {"nivel": -133, "largura": 12, "comprimento": 12, "teto": 7},
  "caixa": {"X0": -6, "X1": 6, "Z0": -12, "Z1": 0},
  "mundo": {"origem": [44, 68], "entrada": {"parede": "O", "z": -6, "y": 0}, "saida": {"parede": "E", "z": -4, "y": 0}},
  "tabua": {"caixa": [1.4, 0, -8.0, 1.75, 3.7, -4.0], "letra": 0.38, "y0": 3.2, "passo": 0.52},
  "linhas": [
    ["voce", "acender", "casa", "conf"],
    ["pena", "igual", "crime", "conf"],
    ["voce", "acender", "denovo", "conf"],
    ["trocar", "alguem", "voce", "conf"],
    ["sentenca", "seguir", "fogo", "conf"]
  ],
  "giz": ["voce", "condenado", "perg"],
  "pensa": {"quicou": 1.2, "olhou": 9, "perto": 6, "sai": {"x": 3.6, "olhou": 1.5}}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;

export function buildC6AMaisNova(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const M = mats6();
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CÂMARA LISA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, kit.stone, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0);
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: 0, h: H, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS5 = !!planPlace('Retrato'); // i18n-ok (chave da planta: sem a s5, o corredor acaba numa parede, no escuro)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS5, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });

  // ══ A TÁBUA DELA ══
  const [tx0, ty0, tz0, tx1, ty1, tz1] = SALA.tabua.caixa;
  solido(B, M.clara, boxes, rects, tx0, ty0, tz0, tx1, ty1, tz1);
  B.flush(kit);
  kit.bake();
  const tz = (tz0 + tz1) / 2;
  const TB = SALA.tabua;
  let quicouHa = -1; // (s desde que o dado quicou numa linha; -1 = nunca)
  const RISC: Riscavel[] = SALA.linhas.map((words, i) => {
    const ins = kit.inscribe({ words, x: tx0 - 0.015, y: TB.y0 - i * TB.passo, z: tz, nx: -1, nz: 0, size: TB.letra, age: 0.02, seed: 6600 + i });
    const f = frase(kit, `dela${i + 1}`, ins, { confirmado: true }); // i18n-ok (um id)
    f.quicou = () => {
      if (quicouHa < 0) quicouHa = 0;
    };
    return f;
  });
  kit.inscribe({ words: SALA.giz, x: tx0 - 0.02, y: TB.y0 - SALA.linhas.length * TB.passo - 0.12, z: tz, nx: -1, nz: 0, size: TB.letra, chalk: true, seed: 6610 });

  for (const [x, y, z, k] of [[-1.6, 4.4, tz, 16], [4, 4.2, -3.4, 7]]) kit.light(x, y, z, 0xe6e4de, k).shadow = false;

  // ══ O PENSAMENTO ══
  let pensou = ctx.flag('dela6');
  let olhou = 0;
  const pensa = (dt: number) => {
    if (pensou || !ctx.here() || ctx.paused()) return;
    if (quicouHa >= 0) quicouHa += dt;
    const p = ctx.player.pos;
    const { o, d } = ctx.aim();
    // (a mira corta a face escrita da tábua?)
    const u = d.x > 0.05 ? (tx0 - o.x) / d.x : -1;
    const [y, z] = [o.y + d.y * u, o.z + d.z * u];
    if (u > 0 && u < SALA.pensa.perto + 1 && y > 0.2 && y < ty1 && z > tz0 && z < tz1) olhou += dt;
    const S = SALA.pensa;
    if (!(quicouHa > S.quicou || olhou > S.olhou || (p.x > S.sai.x && olhou > S.sai.olhou))) return;
    pensou = true;
    ctx.milestone('dela6');
    ctx.say([{ who: 'thought', text: C6_DELA }], { block: false });
  };
  const estado = () => ({ pensou, olhou: +olhou.toFixed(1) });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6dela = () => ({ ...estado(), SALA });
  door.setOpen(1);

  return {
    chapter: 6,
    name: 'A Mais Nova', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Arrumado, e ninguém.', 'Tidy, and no one.', 'Ordenado, y nadie.'), // (PROVISÓRIA: o narrador escreve a dele)
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 0.9, 0, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2, // (de frente para o leste: a tábua)
    fog: { color: '#0a0a0c', near: 16, far: 38 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.6, semMusica: true, quarto: { windTone: 0.1, caverna: 0 } },
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: (_p, face) => face === 6 },
    interactables: [],
    rects: () => [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects()],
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
    update(dt, t) {
      kit.tick(dt, t);
      pensa(dt);
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
    },
    estado,
    isSolved: () => true, // (nada a resolver: a saída está aberta desde o começo)
    skip() {},
    dispose() {},
  };
}
