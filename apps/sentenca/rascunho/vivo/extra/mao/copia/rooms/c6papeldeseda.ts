// CAPÍTULO 6 · SALA 12 · PAPEL DE SEDA (na tela «Última Chamada»; docs/cap6/puzzles.md §13; docs/cap6/planta.md; PUZZLES.md; `tools/verify_c6_papeldeseda.mjs`).
// Cinco folhas finas em fila, com uma palavra talhada de cada lado. Com fogo ATRÁS da folha, o talho de lá brilha através, ao contrário, e soma-se ao de cá: lê-se uma
// palavra só, que não está escrita em lado nenhum (sedaRegra.js). Por cima da fila, uma figura de cada lado; a porta quer que os dois lados digam a verdade.
// Cai «o que risquei é o que estou lendo»: a folha tem dois lados e um risco só. Antes de riscar, junta-se nas mesmas folhas tudo o que sobra, dos dois lados (a Troca).
// A SOLUÇÃO: SALA CINCO LIVRO (de cá, com a luz de lá) e DADO DOIS MESA (de lá, sem luz de cá): sala|mesa, três|dois, livro|dado; as outras duas, riscadas (o dado e o eco).
// O SEGREDO (a gema 3): TODOS VER IGUAL. Com os dois fogos, a mesma frase lida dos dois lados. O JULGAMENTO: a argola. As frases: docs/cap6/textos.md §14.
// A ARTE está em c6papeldesedaArte.ts (as folhas, a luz dos fogos, a caixa, as figuras da viga): docs/cap6/arte.md.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makeBrazier } from '../brazier';
import { onBrazierModel } from '../models';
import { makeEco } from '../ecos';
import { makeGemNiche } from '../firegrid';
import { trocaPalavras, type Inscription } from '../inscription';
import { WORDS } from '../../story/lexicon';
import { abre, comeco, fazSoma, igual, leitura, type Lado, type Seda } from '../sedaRegra';
import { usePalette } from '../fundo';
import { solido } from './c4kit';
import { olhaPara } from './c5kit';
import { pelaPorta, semCostas } from './c6corte';
import { corredor6, emCinza, noQuadro, pecasEmCinza } from './c6arte';
import { fogo6 } from './c6fogo';
import { arDaSeda, asFolhas } from './c6som';
import { caixaS12, comecaS12, figurasS12, folhaS12 } from './c6papeldesedaArte';
import { caixa, comeca6, lamina, TEMA6, type LaminaDef } from './c6kit';
import type { Box, Casa, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 46 + x e y = 145,5 + z (src/scene/planta_cap6.json). y 0 = o chão (-144).
// `folhas` = da esquerda para a direita de quem entra (do leste para o oeste): `e` = a palavra do lado da entrada, `f` = a do fundo; `diz` = o que cada lado tem de dizer.
const SALA = {
  "sala": "Papel de Seda",
  "planta": {"nivel": -144, "largura": 16, "comprimento": 13.5, "teto": 10},
  "caixa": {"X0": -8, "X1": 8, "Z0": -13.5, "Z1": 0},
  "mundo": {"origem": [46, 145.5], "entrada": {"parede": "N", "x": 0, "y": 1}, "saida": {"parede": "O", "z": -6.5, "y": 0}},
  "patamar": {"rect": [-1.6, -13.5, 1.6, -11.7], "y": 1, "degraus": {"n": 4, "fundo": 0.35}},
  "fila": {"z": -6.4, "larg": 1.6, "alto": 2.5, "grosso": 0.08, "letra": 0.8, "nivel": 1.5},
  "folhas": [
    {"id": "s1", "x": 5.4, "e": "dado", "f": "livro"},
    {"id": "s2", "x": 3.4, "e": "n2", "f": "sala"},
    {"id": "s3", "x": 1.4, "e": "n4", "f": "n3"},
    {"id": "s4", "x": -0.6, "e": "mesa", "f": "pedra"},
    {"id": "s5", "x": -2.6, "e": "n1", "f": "n1"}
  ],
  "fogo": {"e": true, "f": false},
  "braseiros": {"e": [2.4, -9.3], "f": [2.4, -3.3]},
  "viga": {"y0": 3.1, "y1": 4.8, "x0": -3.9, "x1": 6.7, "prof": 0.5, "pilar": 0.3},
  "diz": {"e": ["sala", "n5", "livro"], "f": ["dado", "n2", "mesa"]},
  "laminas": [
    {"id": "entra", "eixo": "z", "c": -11.78, "de": -1.45, "ate": 1.45, "y0": 1, "alto": 1.3, "nivel": 0.8, "tamanho": 0.42, "vao": 0.3, "palavras": ["ninguem", "lembrar"]},
    {"id": "v1", "eixo": "x", "c": 7.5, "de": -5.0, "ate": -1.2, "alto": 6, "tamanho": 0.42, "vao": 0.15, "palavras": ["alguem", "vir", "depois", "conf"]}
  ],
  "ecos": [[4.7, -10.4, 0], [-3.4, -9.4, 0.2], [-1.2, -2.0, 3.14], [5.4, -2.2, 3.3]],
  "gema": "seda",
  "nicho": [-5.6, 1.45, -0.02],
  "segredo": ["todos", "ver", "igual", "conf"],
  "verga": ["dizer", "n2", "verdade", "seguir", "abrir", "porta", "conf"],
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "custo": {"troca": 20, "corte": 8, "luz": 12, "recomeca": 20, "tentar": 15, "ler": 15, "pensar": 1500}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const FI = SALA.fila;
const LADOS: Lado[] = ['e', 'f'];
const sinal = (l: Lado) => (l === 'e' ? -1 : 1); // (para onde a face olha, em z)
const SOMA = fazSoma(WORDS);
const FAM = Object.fromEntries(WORDS.map((w) => [w.id, w.fam])) as Record<string, string>;
const APAGA = 0.9; // s: a mesma frase dos dois lados, parada

export function buildC6PapelDeSeda(ctx: Ctx): Room {
  comeca6();
  const PALETA = { de: usePalette(63), para: 63, k: 0 };
  const kit = new Kit(TEMA6);
  const A = comecaS12(SALA);
  const M = { rocha: A.rocha };
  kit.slab = kit.stone = A.degrau;
  const semDesenho = new Batch(); // (o que a arte desenha: daqui ficam só as caixas)
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CAIXA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST)); // (o teto é da arte)
  solido(B, M.rocha, boxes, rects, X1, 0, Z0 - 0.45, X1 + 0.6, H, Z1 + 0.6); // o leste
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1, H, Z1 + 0.6); // o sul
  solido(B, M.rocha, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // (o pé da parede da entrada)
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const dantes = kit.group.children.length;
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS13 = !!planPlace('Nem Ninguém'); // i18n-ok (chave da planta: sem a s13, o corredor acaba numa folha de pedra)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS13, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  pecasEmCinza(kit.group.children.slice(dantes), 0.8, 0.4);
  if (!comS13) B.stone(0.12, 2.4, 1.5, M.rocha, X0 - 3.05, 1.2, SALA.mundo.saida.z);
  const verga = kit.inscribe({ words: SALA.verga, x: X0 + 0.014, y: 3.3, z: SALA.mundo.saida.z, nx: 1, nz: 0, size: 0.42, age: 0.06, seed: 7700 });

  // ══ O PATAMAR ══ a mureta dos dois lados; na frente, a folha baixa (por cima dela vê-se a sala)
  solido(semDesenho, M.rocha, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  for (const x of [PAT.x0, PAT.x1 - 0.15]) solido(semDesenho, M.rocha, boxes, [], x, PAT.y, PAT.z0, x + 0.15, PAT.y + 0.9, PAT.z1);
  rects.push([PAT.x0, PAT.z0, PAT.x0 + 0.15, PAT.z1, PAT.y + 1.8], [PAT.x1 - 0.15, PAT.z0, PAT.x1, PAT.z1, PAT.y + 1.8]);
  const FIM = PAT.z1 + DEG.n * DEG.fundo;
  const degrau = (z: number) => PAT.y * (1 - (Math.floor((z - PAT.z1) / DEG.fundo) + 1) / (DEG.n + 1));
  for (let k = 0; k < DEG.n; k++) {
    const z = PAT.z1 + k * DEG.fundo;
    const y = degrau(z + 0.01);
    solido(semDesenho, M.rocha, boxes, [], PAT.x0, 0, z, PAT.x1, y, z + DEG.fundo);
    for (const x of [PAT.x0, PAT.x1 - 0.08]) rects.push([x, z, x + 0.08, z + DEG.fundo, y]);
  }

  // ══ A VIGA ══ dois pilares e, por cima da fila, uma figura de cada lado: UMA SALA com CINCO LIVROS (o da entrada); UM DADO entre DUAS MESAS (o do fundo)
  const VG = SALA.viga;
  const [vz0, vz1] = [FI.z - VG.prof / 2, FI.z + VG.prof / 2];
  solido(semDesenho, M.rocha, boxes, [], VG.x0, VG.y0, vz0, VG.x1, VG.y1, vz1);
  for (const x of [VG.x0, VG.x1 - VG.pilar]) solido(semDesenho, M.rocha, boxes, rects, x, 0, vz0, x + VG.pilar, VG.y0, vz1);

  // ══ OS DOIS FOGOS ══
  const bras = LADOS.map((l) => {
    const [x, z] = SALA.braseiros[l];
    const antes = kit.group.children.length;
    const b = makeBrazier(kit, ctx, x, z, SALA.fogo[l], 1, 0, 0.01, 0.55); // (a poça de luz do braseiro, não: a luz no chão é a da conta)
    boxes.push(...b.boxes);
    // (o brilho no ar, em cinza e fraco: em laranja, na pedra escura, fazia quadrados castanhos)
    for (const o of kit.group.children.slice(antes)) if ((o as THREE.Sprite).isSprite && o.renderOrder === 3) (o as THREE.Sprite).material.color.set(0x5c5a58);
    // (as cinco brasas, num desenho só, como na s9)
    // (e a pedra dele em cinza, como a das outras: contra a luz, ficava castanha. O modelo chega depois)
    const pes = kit.group.children.slice(antes).filter((o) => o.type === 'Group');
    onBrazierModel(() => pecasEmCinza(pes, 0.9, 0.5));
    const brasas = kit.group.children.slice(antes).filter((o) => (o as THREE.Mesh).geometry?.type === 'DodecahedronGeometry') as THREE.Mesh[];
    if (brasas.length) {
      const g = mergeGeometries(brasas.map((o) => (o.updateMatrix(), o.geometry.clone().applyMatrix4(o.matrix))));
      for (const o of brasas.slice(1)) kit.group.remove(o);
      brasas[0].geometry = g;
      brasas[0].position.set(0, 0, 0);
      brasas[0].rotation.set(0, 0, 0);
      brasas[0].scale.setScalar(1);
    }
    return b;
  });
  const fogos = LADOS.map((l, i) => fogo6(ctx, `fogo_${l}`, bras[i]));

  for (const l of kit.emitters) l.shadow = false; // (nem a sombra de verdade: a pedra não a vê, e custava)

  // ══ O NICHO ══
  kit.stone = A.nicho;
  const nicho = makeGemNiche(kit, ctx, SALA.nicho[0], SALA.nicho[1], SALA.nicho[2], 0, -1, undefined, SALA.gema);
  kit.stone = A.degrau;
  {
    // (a moldura e o pé do nicho, que não se mexem, num desenho só)
    const g = nicho.slab.parent!;
    const fixas = g.children.filter((o) => o !== nicho.slab && (o as THREE.Mesh).isMesh && (o as THREE.Mesh).material === nicho.slab.material) as THREE.Mesh[];
    if (fixas.length > 1) {
      const geo = mergeGeometries(fixas.map((o) => (o.updateMatrix(), o.geometry.clone().applyMatrix4(o.matrix))));
      for (const o of fixas.slice(1)) g.remove(o);
      fixas[0].geometry = geo;
      fixas[0].position.set(0, 0, 0);
      fixas[0].rotation.set(0, 0, 0);
    }
  }
  const segredo = kit.inscribe({ words: SALA.segredo, x: SALA.nicho[0], y: 2.5, z: Z1 - 0.014, nx: 0, nz: -1, size: 0.36, age: 0.1, seed: 7720 });

  for (const q of [...verga.panels, ...segredo.panels]) emCinza(q.mat, 1.9, 1.6);
  B.flush(kit);
  kit.bake();
  caixaS12(kit, A, SALA);
  const figuras = figurasS12(kit, A, SALA);
  A.U.daFrase(verga, { forca: 1.7 });
  A.U.daFrase(segredo, { forca: 3.4, alcance: 3.8 });

  // ══ AS FOLHAS ══
  // A tinta de cada lado é uma inscrição de verdade (a Troca troca as palavras). Com fogo atrás, dois planos de luz por face: o talho de cá e o de lá, que atravessa
  // (o mesmo desenho, visto por trás: ao contrário). Onde os dois passam, fica o mais claro (e não a soma): o traço tem uma força só, e os dois talhos leem-se como um
  const est: Seda = comeco(SALA);
  const luzM = (t: THREE.Texture | null, side: THREE.Side) =>
    new THREE.MeshBasicMaterial({ map: t, color: 0xf6f3ec, transparent: true, alphaTest: 0.3, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const folhas = SALA.folhas.map((d, i) => {
    const c = [d.x - FI.larg / 2, 0, FI.z - FI.grosso / 2, d.x + FI.larg / 2, FI.alto, FI.z + FI.grosso / 2];
    const corpo = new THREE.Group();
    const some = new THREE.Group();
    kit.group.add(corpo, some);
    const arte = folhaS12(kit, A, SALA, i);
    corpo.add(arte.pedra);
    kit.surfaces.push(arte.pedra);
    some.add(...arte.some);
    some.visible = false;
    const face = (l: Lado) => FI.z + sinal(l) * (FI.grosso / 2 + 0.012);
    const ins = Object.fromEntries(LADOS.map((l) => [l, kit.inscribe({ words: [d[l]], x: d.x, y: FI.nivel, z: face(l), nx: 0, nz: sinal(l), size: FI.letra, age: 0.03, seed: 7740 + i * 2 + (l === 'e' ? 0 : 1) })])) as Record<Lado, Inscription>;
    for (const l of LADOS) emCinza(ins[l].panels[0].mat, 1.7, 1.6);
    const luzes = LADOS.flatMap((de) =>
      LADOS.map((em) => {
        const p = ins[de].panels[0];
        const m = new THREE.Mesh(p.mesh.geometry, luzM(p.mat.map, de === em ? THREE.FrontSide : THREE.BackSide));
        m.quaternion.copy(p.mesh.quaternion);
        m.position.set(d.x, FI.nivel, face(em) + sinal(em) * 0.004);
        m.renderOrder = 2;
        m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
        corpo.add(m);
        return { m, de, em };
      }),
    );
    for (const l of LADOS) corpo.add(ins[l].panels[0].mesh);
    const box = caixa(c);
    const poe = (on: boolean) => {
      corpo.position.y = on ? 0 : -500;
      some.visible = !on;
      box.min.y = on ? 0 : -500;
      box.max.y = on ? FI.alto : -499.99;
    };
    const risc: Riscavel = { id: d.id, fina: true, caixa: caixa(c), solido: [caixa(c)], corpo: () => [corpo], semPontos: true, espera: (on) => arte.D.espera(on), riscar: (on, onde) => (poe(!on), arte.risca(on, onde)) };
    return { d, c, ins, luzes, arte, box, risc, corpo };
  });
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 7780 + i * 20, undefined, A.U, { pele: A.pele, letra: [1.7, 1.6] }));
  boxes.push(...folhas.map((q) => q.box), ...laminas.map((l) => l.box));
  const RISC: Riscavel[] = [...folhas.map((q) => q.risc), ...fogos.map((f) => f.risc), ...laminas.flatMap((l) => (l.risc ? [l.risc] : []))];

  const agora = (): Seda => {
    folhas.forEach((q, i) => {
      est.fora[i] = ctx.nao.naoE(q.d.id);
      est.espera[i] = est.fora[i] && !ctx.nao.riscada(q.d.id);
    });
    LADOS.forEach((l, i) => (est.fogo[l] = fogos[i].arde()));
    return est;
  };

  // ══ O QUE SE TROCA ══ cada lado de cada folha é uma casa (o alvo é a face quase inteira); e os dois fogos
  const casas: Casa[] = [
    ...folhas.flatMap((q, i) =>
      LADOS.map((l): Casa => {
        const z = [FI.z + (sinal(l) * FI.grosso) / 2, FI.z + sinal(l) * (FI.grosso / 2 + 0.24)].sort((a, b) => a - b);
        return {
          id: `${q.d.id}${l}`,
          especie: 'palavra',
          get familia() { return FAM[est.folhas[i][l]]; },
          palavra: { insc: q.ins[l], i: 0 },
          ponto: V(q.d.x, FI.nivel, FI.z + sinal(l) * (FI.grosso / 2 + 0.05)),
          caixa: [q.c[0] + 0.1, 0.6, z[0], q.c[3] - 0.1, FI.alto - 0.1, z[1]],
          conteudo: () => est.folhas[i][l],
          ativa: () => !ctx.nao.naoE(q.d.id),
          corpo: () => [q.ins[l].panels[0].mesh], // (a pedra não: ela esconde da mira o outro lado)
        };
      }),
    ),
    ...LADOS.map((l, i): Casa => ({ id: `fogo_${l}`, especie: 'fogo', ponto: bras[i].bowl.clone(), raio: 0.55, conteudo: () => (fogos[i].aceso() ? 'fogo' : null), ativa: () => !ctx.nao.naoE(`fogo_${l}`), corpo: () => [] })),
  ];
  const onde = (id: string): [number, Lado] => [folhas.findIndex((q) => id.startsWith(q.d.id)), id.at(-1) as Lado];
  const passa = (a: string, b: string) => {
    const [[i, l], [j, m]] = [onde(a), onde(b)];
    trocaPalavras(folhas[i].ins[l], 0, folhas[j].ins[m], 0);
    [est.folhas[i][l], est.folhas[j][m]] = [est.folhas[j][m], est.folhas[i][l]];
    for (const q of [folhas[i], folhas[j]]) for (const z of q.luzes) z.m.material.map = q.ins[z.de].panels[0].mat.map;
    return { a: [folhas[i].ins[l].panels[0].mesh], b: [folhas[j].ins[m].panels[0].mesh] };
  };
  // volta tudo ao começo (por trocas: as palavras são sempre as mesmas dez)
  const arruma = (palavras: { e: string; f: string }[], fogo: Record<Lado, boolean>) => {
    const alvo = SALA.folhas.flatMap((d, i) => LADOS.map((l) => ({ id: `${d.id}${l}`, w: palavras[i][l] })));
    const w = (id: string) => est.folhas[onde(id)[0]][onde(id)[1]];
    alvo.forEach((q, k) => {
      if (w(q.id) === q.w) return;
      const r = alvo.slice(k + 1).find((s) => w(s.id) === q.w && s.w !== q.w) ?? alvo.slice(k + 1).find((s) => w(s.id) === q.w)!;
      passa(q.id, r.id);
    });
    fogos.forEach((f, i) => f.poe(fogo[LADOS[i]]));
  };
  const volta = () => arruma(SALA.folhas, SALA.fogo);

  // ══ OS ÚLTIMOS ECOS ══ dois de cada lado, a olhar as folhas. Não fazem parte da conta
  const ecos = SALA.ecos.map(([x, z, yaw], i) => {
    const e = makeEco({ x, z, yaw, keys: [[0, { lean: 0.02, head: -0.06, armR: [0.05, 0.05, 0.12], armL: [0.05, 0.05, 0.12] }], [0.5, { lean: 0.05, head: 0.02, armR: [0.05, 0.05, 0.12], armL: [0.05, 0.05, 0.12] }]], period: 10 + i, n: 240, color: 0xf0f0ee, seed: 91 + i });
    kit.group.add(e.points);
    return e;
  });
  kit.light(-5.6, 4.2, -9.5, 0xe6e6ea, 6).shadow = false;
  kit.light(-5.6, 4.2, -3.2, 0xe6e6ea, 6).shadow = false;

  const altas = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).y > 4;
  const daS11 = pelaPorta(kit, { eixo: 'z', c: Z0, m: SALA.mundo.entrada.x, y: PAT.y, dir: 1 }, altas);
  const costas = semCostas(kit);

  const somDasFolhas = asFolhas(ctx, fogos, SALA.folhas.map((d) => V(d.x, FI.nivel, FI.z)));
  let solved = false;
  let doorK = 0;
  let parado = 0;
  let gemaAberta = nicho.taken;
  const groundY = (x: number, z: number) => (x < PAT.x0 || x > PAT.x1 || z > FIM ? 0 : z <= PAT.z1 ? PAT.y : degrau(z));
  const estado = () => ({ folhas: est.folhas.map((q) => `${q.e}|${q.f}`).join(' '), fogos: fogos.map((f) => +f.aceso()).join(''), resolvida: solved, segredo: gemaAberta });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6sedaPoe = arruma;
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c6seda = () => {
      const q = agora();
      return { ...estado(), fora: q.fora.map(Number).join(''), espera: q.espera.map(Number).join(''), arde: LADOS.map((l) => +q.fogo[l]).join(''), e: leitura(q, 'e', SOMA).map((w) => w ?? '?').join(' '), f: leitura(q, 'f', SOMA).map((w) => w ?? '?').join(' '), aceita: abre(SALA, q, SOMA), porta: doorK, gema: nicho.taken };
    };

  return {
    chapter: 6,
    paleta: () => PALETA, // (arte: os tons do fogo na pedra fina)
    name: 'Papel de Seda', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Todos de pé.', 'Standing room only.', 'Todos de pie.'), // (narrador, docs/cap6/textos.md §14: os que estão lá; nada das folhas nem do que vem depois)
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
    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),
    startYaw: Math.PI, // (de frente para o sul)
    fog: { color: '#0a0a0c', near: 18, far: 40 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    sockets: bras.map((b) => b.socket),
    dressCorridor: corredor6(),
    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[X0, SALA.mundo.saida.z - 1], [X0, SALA.mundo.saida.z + 1]]),
    ambience: arDaSeda(SALA.ecos, fogos),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    troca: true,
    casas: () => casas,
    trocar(a, b) {
      if (!a.startsWith('fogo_')) return passa(a, b);
      const [i, j] = [a, b].map((q) => LADOS.indexOf(q.at(-1) as Lado));
      const [p, q] = [fogos[i].aceso(), fogos[j].aceso()];
      fogos[i].poe(q);
      fogos[j].poe(p);
      return { som: [q ? 'fogo' : null, p ? 'fogo' : null] };
    },
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: true },
    interactables: [
      nicho.interactable,
      {
        pos: V(X0, 1.3, SALA.mundo.saida.z),
        r: 1.8,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, -1, 0),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (abre(SALA, agora(), SOMA)) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...folhas.flatMap((q) => (ctx.nao.naoE(q.d.id) ? [] : [[q.c[0], q.c[2], q.c[3], q.c[5], FI.alto] as Rect])), ...laminas.flatMap((l) => l.rects()), ...bras.map((b) => b.rect), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: groundY,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const e of ecos) e.update(t);
      if (ctx.dark() <= 0) for (const f of fogos) f.toque();
      for (const b of bras) b.update(t);
      const q = agora();
      somDasFolhas(q.fora);
      // a luz: o que está atrás da folha acende o talho dos dois lados
      const deCa: Lado = ctx.aim().o.z < FI.z ? 'e' : 'f'; // (o lado de onde se olha: do outro, nada da folha chega à tela)
      const nenhum = !q.fogo.e && !q.fogo.f;
      for (const f of folhas) {
        for (const z of f.luzes) z.m.visible = z.em === deCa && q.fogo[z.em === 'e' ? 'f' : 'e'];
        for (const l of LADOS) {
          // (com fogo atrás, só a luz: os dois talhos saem do mesmo desenho, com a mesma força)
          const { mat } = f.ins[l].panels[0];
          mat.color.setScalar(nenhum ? 0.25 : 1);
          mat.visible = !q.fogo[l === 'e' ? 'f' : 'e'];
        }
        f.arte.anda(dt);
      }
      for (const g of figuras) g.m.visible = g.lado === deCa;
      for (const l of laminas) l.anda(dt);
      A.anda(kit, LADOS.map((l) => +q.fogo[l]), folhas.map((f) => f.arte.D.k), t, 1 - ctx.dark(), ctx.here());
      if (!gemaAberta && ctx.here() && ctx.dark() <= 0) {
        parado = igual(q, SOMA) ? parado + dt : 0;
        if (parado > APAGA) {
          gemaAberta = true;
          nicho.open();
        }
      }
      nicho.update(dt, t);
      costas(ctx.aim().o);
      daS11(ctx.aim().o, ctx.here());
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      ctx.troca.limpar();
      volta();
      nicho.reset();
      gemaAberta = nicho.taken;
    },
    recomecar() {
      if (solved) return;
      ctx.troca.limpar();
      volta();
    },
    estado,
    skip() {
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    bonus: () => gemaAberta || nicho.taken,
    isSolved: () => solved,
    dispose() {},
  };
}
