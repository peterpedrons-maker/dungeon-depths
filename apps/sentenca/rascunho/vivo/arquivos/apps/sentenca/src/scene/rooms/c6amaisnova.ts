// CAPÍTULO 6 · SALA 4 · A MAIS NOVA (na tela «Quarto de Hóspedes»; docs/cap6/puzzles.md §5; docs/cap6/planta.md §5; `tools/verify_c6_amaisnova.mjs`).
// CENA, SEM PUZZLE: uma câmara lisa, sem uma palavra nas paredes, e no meio, sozinha, a tábua com a sentença DELA. As linhas talhadas terminam em CONFIRMADO: o dado
// quica nelas. Seis: cinco se leem; da sexta só resta a marca (as palavras se gastaram). A última, VOCÊ CONDENADO PERGUNTA, está A GIZ, e o giz não se risca (REGRAS_FACES.md, C3): ele quica na pedra da tábua. Nada nela muda nunca.
// O PENSAMENTO «A dela tem a marca.», uma vez no jogo (o marco `dela6`, que se salva). O gatilho, o primeiro dos três: 1,2 s depois de o dado do NÃO quicar numa
// linha confirmada; ou, para quem não arremessa, olhá-la de perto por 9 s ao todo; ou ir para a saída tendo olhado para ela por 1,5 s. Nos dois primeiros, ele
// espera a última linha estar à vista, acima de onde a caixa do texto aparece (`vista`): ela nunca a cobre.
// A saída está aberta desde o começo. A arte: c6amaisnovaArte.ts (docs/cap6/arte.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { solido } from './c4kit';
import { comeca6, frase, TEMA6 } from './c6kit';
import { comecaS4, costasS4, gizCinza, mancha, saidaS4, tapaS4 } from './c6amaisnovaArte';
import { emCinza } from './c6arte';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';
import { C6_DELA } from '../../story/c6textos';
import { CELL, PAD } from '../glyphcell';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 44 + x e y = 68 + z (src/scene/planta_cap6.json). y 0 = o chão (-133).
const SALA = {
  "sala": "A Mais Nova",
  "planta": {"nivel": -133, "largura": 12, "comprimento": 12, "teto": 7},
  "caixa": {"X0": -6, "X1": 6, "Z0": -12, "Z1": 0},
  "mundo": {"origem": [44, 68], "entrada": {"parede": "O", "z": -6, "y": 0}, "saida": {"parede": "E", "z": -4, "y": 0}},
  "tabua": {"caixa": [1.4, 0, -8.0, 1.75, 4.5, -4.0], "letra": 0.34, "y0": 4.06, "passo": 0.45},
  "linhas": [
    ["voce", "acender", "casa", "conf"],
    ["pena", "igual", "crime", "conf"],
    ["voce", "acender", "denovo", "conf"],
    ["trocar", "alguem", "voce", "conf"],
    ["sentenca", "seguir", "fogo", "conf"]
  ],
  "gasta": {"palavras": ["conf"], "largura": 2.5},
  "giz": ["voce", "condenado", "perg"],
  "pensa": {"quicou": 1.2, "olhou": 9, "perto": 6, "sai": {"x": 3.6, "olhou": 1.5}, "vista": {"abaixo": 15, "acima": 24, "lado": 20}}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;

export function buildC6AMaisNova(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS4(SALA); // (a pedra e a luz: c6amaisnovaArte.ts)
  const M = { rocha: A.parede };
  kit.slab = kit.stone = A.degrau;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CÂMARA LISA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST));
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
  solido(B, A.tabua, boxes, rects, tx0, ty0, tz0, tx1, ty1, tz1);
  B.flush(kit);
  kit.bake();
  costasS4(kit, A, SALA);
  saidaS4(kit, A, SALA, !comS5);
  const tz = (tz0 + tz1) / 2;
  const TB = SALA.tabua;
  const yGasta = TB.y0 - SALA.linhas.length * TB.passo;
  const yGiz = yGasta - TB.passo - 0.08; // (a última, a giz)
  let quicouHa = -1; // (s desde que o dado quicou numa linha; -1 = nunca)
  const quicou = () => {
    if (quicouHa < 0) quicouHa = 0;
    ctx.sfx('cap6', pensou ? 'tabua' : 'tabuaCala', V(tx0, 2.6, tz)); // (docs/cap6/som.md)
  };
  const LUZ = { forca: 0.42, alcance: 1.7 }; // (cada linha acende só a pedra em volta dela; a sala, quem acende é a tábua inteira)
  const RISC: Riscavel[] = SALA.linhas.map((words, i) => {
    const ins = kit.inscribe({ words, x: tx0 - 0.015, y: TB.y0 - i * TB.passo, z: tz, nx: -1, nz: 0, size: TB.letra, age: 0.02, seed: 6600 + i });
    const f = frase(kit, `dela${i + 1}`, ins, { confirmado: true, luz: A.U.daFrase(ins, LUZ) }); // i18n-ok (um id)
    f.quicou = quicou;
    return f;
  });
  // A LINHA GASTA (docs/cap6/textos.md §7.3): as sentenças antigas têm as mesmas linhas que a dele; nesta, uma não se lê mais. Das palavras fica uma mancha corrida, que
  // não se conta nem se adivinha (não há palavra nenhuma por baixo: nada vai ao caderno); a marca do fim está inteira, e o dado quica nela como nas outras
  {
    const W = SALA.gasta.largura;
    const w1 = ((CELL + 2 * PAD) / CELL) * TB.letra; // (a marca)
    const wm = W - w1 - TB.letra * 0.3;
    const ins = kit.inscribe({ words: SALA.gasta.palavras, x: tx0 - 0.015, y: yGasta, z: tz + (W - w1) / 2, nx: -1, nz: 0, size: TB.letra, age: 0.02, seed: 6608 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wm, w1), emCinza(new THREE.MeshLambertMaterial({ map: mancha(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), 1.5));
    m.rotation.y = -Math.PI / 2;
    m.position.set(tx0 - 0.015, yGasta, tz - (W - wm) / 2);
    m.renderOrder = 1;
    m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
    kit.group.add(m);
    const f = frase(kit, 'gasta', ins, { confirmado: true, luz: A.U.linha(V(tx0, yGasta, tz - W / 2 + 0.2), V(tx0, yGasta, tz + W / 2 - 0.2), V(-1, 0, 0), LUZ) }); // (a luz é da linha toda: a marca sozinha não chama ninguém) // i18n-ok (um id)
    f.caixa.min.z = tz - W / 2 - 0.1; // (a linha toda, não só a marca)
    f.alvo = V(tx0 - 0.015, yGasta, tz);
    f.quicou = quicou;
    RISC.push(f);
  }
  const giz = kit.inscribe({ words: SALA.giz, x: tx0 - 0.02, y: yGiz, z: tz, nx: -1, nz: 0, size: TB.letra, chalk: true, longe: 3, seed: 6610 });
  for (const q of giz.panels) gizCinza(q.mat, 1.6, true); // (o cinza claro do giz, sem brilho: lê-se da entrada, mais baixo que as talhadas)
  A.U.linha(V(tx0, yGiz, tz - 1), V(tx0, yGiz, tz + 1), V(-1, 0, 0), LUZ);

  for (const [x, y, z, k] of [[-1.6, 3.6, tz, 11], [4.2, 3.2, -3.4, 4]]) kit.light(x, y, z, 0xe6e4de, k).shadow = false;

  // ══ O PENSAMENTO ══
  let pensou = ctx.flag('dela6');
  let olhou = 0;
  let calou = false; // (o lugar se cala um pouco antes do pensamento: docs/cap6/som.md)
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
    // (a caixa do pensamento ocupa o pé da tela: ela espera a última linha estar à vista, acima dela. `vista`: graus em volta da mira; vale para a tela larga e o celular)
    const [ex, ey, ez] = [tx0 - o.x, yGiz - TB.letra / 2 - o.y, tz - o.z];
    if (!calou && olhou > S.olhou - 1) {
      calou = true;
      ctx.sfx('cap6', 'cala');
    }
    const G = 180 / Math.PI;
    const desce = (Math.asin(d.y) - Math.atan2(ey, Math.hypot(ex, ez))) * G;
    const lado = Math.abs(Math.atan2(ez, ex) - Math.atan2(d.z, d.x)) * G;
    const ve = ex > 0.5 && desce < S.vista.abaixo && desce > -S.vista.acima && lado < S.vista.lado;
    if (!((ve && (quicouHa > S.quicou || olhou > S.olhou)) || (p.x > S.sai.x && olhou > S.sai.olhou))) return;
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
    subtitle: T('Ninguém dormiu aqui.', 'Nobody slept here.', 'Aquí no durmió nadie.'), // (narrador, docs/cap6/textos.md §7.1: responde ao «Quarto de Hóspedes» dela; nada da tábua nem da marca)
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
    // (docs/cap6/som.md) o silêncio mais limpo do capítulo: só os passos dele, e a câmara lisa que os devolve
    ambience: { size: 0.85, quarto: { windTone: 0.04, caverna: 0, verbLP: 6500, sizeK: 1.15, nearK: 1.2, shaft: 0.2, shaftT: 0.085 } },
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
      A.U.anda(kit);
      tapaS4(SALA, ctx.here(), ctx.player.pos.x, ctx.player.pos.z);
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
