// CAPÍTULO 6 · SALA 13 · NEM NINGUÉM (na tela «Deu Branco»; docs/cap6/textos.md §15; docs/cap6/puzzles.md §14; docs/cap6/planta.md). RESPIRO 3, sem puzzle: a sala lisa e muda. Nem frase,
// nem lâmina, nem eco de gente, nem pensamento; só a folha p46, em pé, encostada na porta de saída. Pega-se a folha, o caderno abre nela, fecha-se, e a porta desce para dentro do chão.
// FOLHA NO CADERNO = PORTA ABERTA, sempre (a única conta é essa: um jogo guardado a meio não prende ninguém).
// Ao entrar, o marco `varal6fim`: quem passou direto pela s8 deixou os dois à espera, e eles se vão agora (varalCena.ts).
// Forma simples do enigmista: a arte é do cenógrafo, e o silêncio, do sonoplasta.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { usePalette } from '../fundo';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { ui, uiStore } from '../../story/ui';
import { ARCH_TOP } from '../kit';
import { solido } from './c4kit';
import { noQuadro } from './c6arte';
import { comecaBranca, corredorLiso, folhaDaSala, folhaDela, portasLisas } from './c6brancoArte';
import { arDaFolha } from './c6som';
import { comeca6, TEMA6 } from './c6kit';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 28 + x e y = 142 + z (src/scene/planta_cap6.json). y 0 = o chão (-144).
const SALA = {
  "sala": "Nem Ninguém",
  "planta": {"nivel": -144, "largura": 12, "comprimento": 12, "teto": 6},
  "caixa": {"X0": -6, "X1": 6, "Z0": -12, "Z1": 0},
  "mundo": {"origem": [28, 142], "entrada": {"parede": "L", "z": -3, "y": 0}, "saida": {"parede": "O", "z": -6, "y": 0}},
  "folha": {"id": "p46", "p": [-5.84, -6]}
}; // fim da SALA
// (s) da mão ao caderno aberto; do caderno fechado à porta; a porta a descer
const TEMPO = { abre: 0.6, cala: 0.8, desce: 1.4 };

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;

export function buildC6NemNinguem(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const PALETA = { de: usePalette(65), para: 65, k: 0 };
  const A = comecaBranca({
    caixa: SALA.caixa,
    teto: H,
    portas: [{ parede: 'O', c: SALA.mundo.saida.z }, { parede: 'L', c: SALA.mundo.entrada.z }],
    // a janela é uma página em pé ao lado da entrada, quase do chão ao teto, nas costas de quem chega: a luz entra rasa, corre o chão todo até a porta de saída e sobe por ela
    janela: { parede: 'L', a0: -7.55, a1: -4.4, y0: 0.42, y1: 5.45, sobe: 0.17, desvia: 0.003, balanca: 0.006 },
    clara: 0.48,
    semQuinas: true,
    sol: 0.5,
    cimo: 0.78,
    tomLaje: 0.056,
    tomJanela: 0.8,
    ar: 0.34,
    polido: 1.1,
    folha: SALA.folha.p,
  });
  const M = { rocha: A.pedra };
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CAIXA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.rocha, 2 * ST));
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.rocha, boxes, [], X0 - 0.6, H, Z0 - 0.6, X1 + 0.6, H + 0.3, Z1 + 0.6);
  const dantes = kit.group.children.length;
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS14 = !!planPlace('Passo Curto'); // i18n-ok (chave da planta)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS14, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  door.slab.remove(door.slab.children[1]); // (o emblema das portas do jogo: aqui a laje é lisa, «nem desenho, nem marca»)
  portasLisas(A, kit.group.children.slice(dantes), door.slab);

  // ══ A LUZ ══ a da pedra é conta (c6brancoArte.ts); estas são só para o dado e a mão
  for (const [x, z] of [[-3, -3], [3, -3], [-3, -9], [3, -9]]) kit.light(x, 4.2, z, 0xe2e2e8, 12).shadow = false;

  // ══ A FOLHA ══
  const F = SALA.folha;
  const pg = HER_PAGES.find((p) => p.id === F.id);
  const tem = () => (diaryStore.get().pages ?? []).includes(F.id);
  const folha = folhaDela(A);
  folha.position.set(F.p[0], 0.17, F.p[1]);
  folha.rotation.z = 0.24; // (encostada: o alto na laje)

  B.flush(kit);
  kit.bake();
  folhaDaSala(kit, A, 1301, 30);
  kit.group.add(folha);
  // a laje desce (o `setOpen` do kit ergue-a: aqui, o mesmo curso para baixo)
  let porta = 0;
  const poePorta = (k: number) => {
    porta = k;
    door.setOpen(k);
    door.slab.position.y = -k * (ARCH_TOP + 0.2);
  };
  poePorta(0);
  let fase: 'folha' | 'pega' | 'le' | 'desce' | 'aberta' = 'folha';
  let tf = 0;
  let soou = false;
  let saltada = false; // (`?ir=` para adiante, sem a folha: a porta abre na mesma)
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6nem = () => ({ fase, porta, tem: tem(), folha: folha.visible, SALA });

  return {
    chapter: 6,
    name: 'Nem Ninguém', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: '', // (de propósito: o nome sozinho, a única sala sem legenda; narrador, docs/cap6/textos.md §15.2)
    quieta: true,
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    vistaSeguinte: () => porta > 0 && noQuadro(ctx, [[X0, SALA.mundo.saida.z - 1], [X0, SALA.mundo.saida.z + 1]]),
    paleta: () => PALETA, // (arte: mais cinzas, para a pedra polida)
    lisa: true,
    dressCorridor: corredorLiso(),
    start: V(X1 - 0.9, 0, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste)
    fog: { color: '#0c0c0e', near: 20, far: 44 },
    ambient: { color: 0xa2a2a8, intensity: 1.8 },
    boxes: [...boxes, ...kit.boxes],
    ambience: arDaFolha(),
    surfaceAt: () => 'stone',
    eco: true, // (o do dado, que é do jogador; os de gente acabaram na s12)
    nao: true,
    riscaveis: () => [],
    interactables: [
      {
        pos: V(F.p[0], 0.3, F.p[1]),
        r: 1.7,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => fase === 'folha' && folha.visible,
        use() {
          ctx.sfx('lugar4', 'c6folha', V(F.p[0], 0.3, F.p[1]));
          fase = 'pega';
          tf = 0;
        },
      },
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(porta > 0.9), ...entrance.rects()],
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
    semPergunta: () => true, // (muda: o dado também)
    update(dt, t) {
      kit.tick(dt, t);
      tf += dt;
      if (fase === 'folha' && (saltada || !pg?.body.length || tem())) {
        poePorta(1); // (já lida: o jogo salvo, a volta)
        fase = 'aberta';
      } else if (fase === 'pega' && tf > TEMPO.abre) {
        diary.addPage(F.id);
        ui.setDiary(true); // (abre nela: book/book3d.ts)
        fase = 'le';
        tf = 0;
      } else if (fase === 'le') {
        if (tf < 0.4 || ui.diaryOpen() || uiStore.get().bookOut) {
          folha.visible = false;
          A.temFolha.value = 0;
          return ctx.calaDado(3);
        }
        fase = 'desce';
        tf = -TEMPO.cala;
        soou = false;
      } else if (fase === 'desce') {
        if (tf > 0 && !soou) {
          soou = true;
          ctx.sfx('lugar4', 'c6lajeFunda', V(X0, 1.5, SALA.mundo.saida.z));
        }
        const u = Math.max(0, Math.min(1, tf / TEMPO.desce));
        poePorta(u * u * (3 - 2 * u));
        if (u >= 1) fase = 'aberta';
      }
      folha.visible = fase === 'folha' && !tem();
      A.temFolha.value = folha.visible ? 1 : 0;
      A.aberta.value = porta;
      A.anda(kit, ctx, t);
      if (!ctx.here()) return;
      ctx.calaDado(3);
      if (!ctx.flag('varal6fim')) ctx.milestone('varal6fim');
    },
    antesDoQuadro: (r) => A.recorta(r),
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
    },
    isSolved: () => fase === 'aberta',
    skip() {
      saltada = true;
    },
    dispose() {},
  };
}
