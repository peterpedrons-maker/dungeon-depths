// CAPÍTULO 6 · SALA 12 · PAPEL DE SEDA (na tela «Última Chamada»; docs/cap6/puzzles.md §13; docs/cap6/planta.md; PUZZLES.md; `tools/verify_c6_papeldeseda.mjs`).
// Cinco folhas finas em fila, com uma palavra talhada de cada lado. Com fogo ATRÁS da folha, o talho de lá brilha através, ao contrário, e soma-se ao de cá: lê-se uma
// palavra só, que não está escrita em lado nenhum (sedaRegra.js). Por cima da fila, uma figura de cada lado; a porta quer que os dois lados digam a verdade.
// Cai «o que risquei é o que estou lendo»: a folha tem dois lados e um risco só. Antes de riscar, junta-se nas mesmas folhas tudo o que sobra, dos dois lados (a Troca).
// A SOLUÇÃO: FOGO CINCO SALA (de cá, com a luz de lá) e MESA DOIS CAMINHO (de lá, sem luz de cá): chão|caminho, três|dois, chão|mesa; as outras duas, riscadas (o dado e o eco).
// O SEGREDO (a gema 3): TODOS VER IGUAL. Com os dois fogos, a mesma frase lida dos dois lados. O JULGAMENTO: a argola. Graybox; as frases são provisórias (o narrador).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makeBrazier } from '../brazier';
import { makeEco } from '../ecos';
import { makeGemNiche } from '../firegrid';
import { trocaPalavras, type Inscription } from '../inscription';
import { WORDS } from '../../story/lexicon';
import { abre, comeco, fazSoma, igual, leitura, type Lado, type Seda } from '../sedaRegra';
import { solido } from './c4kit';
import { olhaPara } from './c5kit';
import { pelaPorta } from './c6corte';
import { corredor6, noQuadro } from './c6arte';
import { fogo6 } from './c6fogo';
import { caixa, comeca6, lamina, mats6, TEMA6, type LaminaDef } from './c6kit';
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
    {"id": "s1", "x": 5.4, "e": "chao", "f": "coisa"},
    {"id": "s2", "x": 3.4, "e": "n2", "f": "chao"},
    {"id": "s3", "x": 1.4, "e": "n4", "f": "n3"},
    {"id": "s4", "x": -0.6, "e": "mesa", "f": "caminho"},
    {"id": "s5", "x": -2.6, "e": "n1", "f": "n1"}
  ],
  "fogo": {"e": true, "f": false},
  "braseiros": {"e": [2.4, -9.3], "f": [2.4, -3.3]},
  "viga": {"y0": 3.1, "y1": 4.8, "x0": -3.9, "x1": 6.7, "prof": 0.5, "pilar": 0.3},
  "diz": {"e": ["fogo", "n5", "sala"], "f": ["mesa", "n2", "caminho"]},
  "laminas": [
    {"id": "entra", "eixo": "z", "c": -11.78, "de": -1.45, "ate": 1.45, "y0": 1, "alto": 1.3, "nivel": 0.8, "tamanho": 0.42, "vao": 0.3, "palavras": ["ninguem", "lembrar"]},
    {"id": "v1", "eixo": "x", "c": 7.5, "de": -5.0, "ate": -1.2, "alto": 6, "tamanho": 0.42, "vao": 0.15, "palavras": ["alguem", "vir", "depois", "conf"]}
  ],
  "ecos": [[4.7, -10.4, 0], [-3.4, -9.4, 0.2], [-1.2, -2.0, 3.14], [5.4, -2.2, 3.3]],
  "gema": "seda",
  "nicho": [-5.6, 1.45, -0.02],
  "segredo": ["todos", "ver", "igual", "conf"],
  "verga": ["n2", "dizer", "verdade", "seguir", "abrir", "porta", "conf"],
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
  const kit = new Kit(TEMA6);
  const cor = (c: number, e: number) => new THREE.MeshLambertMaterial({ color: c, emissive: e });
  const M = { ...mats6(), clara: cor(0x5c5c62, 0x08080a), relevo: cor(0xa8a8ae, 0x1c1c20), funda: cor(0x2c2c30, 0x040405) };
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ A CAIXA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.rocha, 2 * ST));
  B.stone(X1 - X0 + 1.2, 0.3, Z1 - Z0 + 1.2, M.rocha, 0, H + 0.15, (Z0 + Z1) / 2);
  solido(B, M.rocha, boxes, rects, X1, 0, Z0 - 0.45, X1 + 0.6, H, Z1 + 0.6); // o leste
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1, H, Z1 + 0.6); // o sul
  solido(B, M.rocha, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // (o pé da parede da entrada)
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS13 = !!planPlace('Nem Ninguém'); // i18n-ok (chave da planta: sem a s13, o corredor acaba numa folha de pedra)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS13, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  if (!comS13) B.stone(0.12, 2.4, 1.5, M.rocha, X0 - 3.05, 1.2, SALA.mundo.saida.z);
  kit.inscribe({ words: SALA.verga, x: X0 + 0.014, y: 3.3, z: SALA.mundo.saida.z, nx: 1, nz: 0, size: 0.42, age: 0.06, seed: 7700 });

  // ══ O PATAMAR ══ a mureta dos dois lados; na frente, a folha baixa (por cima dela vê-se a sala)
  solido(B, M.clara, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  for (const x of [PAT.x0, PAT.x1 - 0.15]) solido(B, M.clara, boxes, [], x, PAT.y, PAT.z0, x + 0.15, PAT.y + 0.9, PAT.z1);
  rects.push([PAT.x0, PAT.z0, PAT.x0 + 0.15, PAT.z1, PAT.y + 1.8], [PAT.x1 - 0.15, PAT.z0, PAT.x1, PAT.z1, PAT.y + 1.8]);
  const FIM = PAT.z1 + DEG.n * DEG.fundo;
  const degrau = (z: number) => PAT.y * (1 - (Math.floor((z - PAT.z1) / DEG.fundo) + 1) / (DEG.n + 1));
  for (let k = 0; k < DEG.n; k++) {
    const z = PAT.z1 + k * DEG.fundo;
    const y = degrau(z + 0.01);
    solido(B, M.clara, boxes, [], PAT.x0, 0, z, PAT.x1, y, z + DEG.fundo);
    for (const x of [PAT.x0, PAT.x1 - 0.08]) rects.push([x, z, x + 0.08, z + DEG.fundo, y]);
  }

  // ══ A VIGA ══ dois pilares e, por cima da fila, uma figura de cada lado: UM FOGO, CINCO SALAS (o da entrada); UMA MESA, com DOIS CAMINHOS em cima (o do fundo)
  const VG = SALA.viga;
  const [vz0, vz1] = [FI.z - VG.prof / 2, FI.z + VG.prof / 2];
  solido(B, M.rocha, boxes, [], VG.x0, VG.y0, vz0, VG.x1, VG.y1, vz1);
  for (const x of [VG.x0, VG.x1 - VG.pilar]) solido(B, M.rocha, boxes, rects, x, 0, vz0, x + VG.pilar, VG.y0, vz1);
  {
    const cx = (VG.x0 + VG.x1) / 2;
    const cy = (VG.y0 + VG.y1) / 2;
    // (u para a direita de quem olha)
    const poe = (l: Lado, u: number, v: number, w: number, h: number, m: THREE.Material, d = 0.06) => B.stone(w, h, d, m, cx + sinal(l) * u, cy + v, l === 'e' ? vz0 - d / 2 : vz1 + d / 2);
    const roda = (l: Lado, u: number, v: number, w: number, h: number, a: number, m: THREE.Material, d: number) => {
      const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      q.position.set(cx + sinal(l) * u, cy + v, l === 'e' ? vz0 - d / 2 : vz1 + d / 2);
      q.rotation.z = sinal(l) * a;
      kit.add(q);
    };
    poe('e', 0, 0, 5.6, 1.5, M.funda, 0.02);
    poe('f', 0, 0, 5.6, 1.5, M.funda, 0.02);
    // o fogo: a tigela e a chama
    poe('e', 0, -0.52, 0.5, 0.12, M.relevo);
    for (const [u, v, w, h] of [[0, -0.33, 0.36, 0.2], [0.02, -0.15, 0.24, 0.18], [-0.03, 0.0, 0.12, 0.16]]) poe('e', u, v, w, h, M.relevo);
    // as cinco salas: quatro paredes e um vão
    for (const u of [-2.2, -1.25, 1.25, 2.2, 0]) {
      const v = u ? -0.1 : 0.42;
      const L = u ? 0.72 : 0.5;
      poe('e', u, v + L / 2, L, 0.09, M.relevo);
      for (const s of [-1, 1]) {
        poe('e', u + (s * L) / 2, v, 0.09, L + 0.09, M.relevo);
        poe('e', u + s * L * 0.34, v - L / 2, L * 0.32, 0.09, M.relevo);
      }
    }
    // a mesa: o tampo visto de cima, quatro pés; e os dois caminhos, por cima do tampo, de borda a borda
    poe('f', 0, 0.18, 3.6, 0.8, M.relevo);
    for (const u of [-1.65, 1.65]) poe('f', u, -0.45, 0.18, 0.5, M.relevo);
    for (const u of [-1.2, 1.2]) poe('f', u, -0.36, 0.14, 0.32, M.relevo);
    for (const u of [-0.85, 0.85]) for (const [k, s] of [[0, 1], [1, -1], [2, 1]]) roda('f', u + (k === 1 ? 0 : 0), 0.44 - k * 0.26, 0.2, 0.36, s * 0.6, M.funda, 0.1);
  }

  // ══ OS DOIS FOGOS ══
  const bras = LADOS.map((l) => {
    const [x, z] = SALA.braseiros[l];
    const b = makeBrazier(kit, ctx, x, z, SALA.fogo[l], 1);
    boxes.push(...b.boxes);
    return b;
  });
  const fogos = LADOS.map((l, i) => fogo6(ctx, `fogo_${l}`, bras[i]));

  // ══ O NICHO ══
  const nicho = makeGemNiche(kit, ctx, SALA.nicho[0], SALA.nicho[1], SALA.nicho[2], 0, -1, undefined, SALA.gema);
  kit.inscribe({ words: SALA.segredo, x: SALA.nicho[0], y: 2.5, z: Z1 - 0.014, nx: 0, nz: -1, size: 0.36, age: 0.1, seed: 7720 });

  B.flush(kit);
  kit.bake();

  // ══ AS FOLHAS ══
  // A tinta de cada lado é uma inscrição de verdade (a Troca troca as palavras). Com fogo atrás, dois planos de luz por face: o talho de cá e o de lá, que atravessa
  // (o mesmo desenho, visto por trás: ao contrário). A luz só soma: os dois talhos leem-se como um
  const est: Seda = comeco(SALA);
  const luzM = (t: THREE.Texture | null, side: THREE.Side) =>
    new THREE.MeshBasicMaterial({ map: t, color: 0xd6d2c6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const pele = LADOS.map(() => new THREE.MeshLambertMaterial({ color: 0x55555c, emissive: 0x000000 }));
  const folhas = SALA.folhas.map((d, i) => {
    const c = [d.x - FI.larg / 2, 0, FI.z - FI.grosso / 2, d.x + FI.larg / 2, FI.alto, FI.z + FI.grosso / 2];
    const corpo = new THREE.Group();
    const some = new THREE.Group();
    kit.group.add(corpo, some);
    for (const l of LADOS) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(FI.larg, FI.alto, FI.grosso / 2), pele[l === 'e' ? 0 : 1]);
      m.position.set(d.x, FI.alto / 2, FI.z + (sinal(l) * FI.grosso) / 4);
      m.userData.noPlan = true;
      corpo.add(m);
      kit.surfaces.push(m);
    }
    const nada = new THREE.Mesh(new THREE.BoxGeometry(FI.larg, FI.alto, FI.grosso), M.nada);
    nada.position.set(d.x, FI.alto / 2, FI.z);
    nada.userData.noPlan = nada.userData.noCollide = nada.userData.noShadow = true;
    some.add(nada);
    some.visible = false;
    const face = (l: Lado) => FI.z + sinal(l) * (FI.grosso / 2 + 0.012);
    const ins = Object.fromEntries(LADOS.map((l) => [l, kit.inscribe({ words: [d[l]], x: d.x, y: FI.nivel, z: face(l), nx: 0, nz: sinal(l), size: FI.letra, age: 0.03, seed: 7740 + i * 2 + (l === 'e' ? 0 : 1) })])) as Record<Lado, Inscription>;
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
    const risc: Riscavel = { id: d.id, caixa: caixa(c), solido: [caixa(c)], corpo: () => [corpo], riscar: (on) => poe(!on) };
    return { d, c, ins, luzes, box, risc, corpo };
  });
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 7780 + i * 20));
  boxes.push(...folhas.map((q) => q.box), ...laminas.map((l) => l.box));
  const RISC: Riscavel[] = [...folhas.map((q) => q.risc), ...fogos.map((f) => f.risc), ...laminas.flatMap((l) => (l.risc ? [l.risc] : []))];

  const agora = (): Seda => {
    folhas.forEach((q, i) => (est.fora[i] = ctx.nao.naoE(q.d.id)));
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
          corpo: () => [q.corpo],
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
  const volta = () => {
    const alvo = SALA.folhas.flatMap((d) => LADOS.map((l) => ({ id: `${d.id}${l}`, w: d[l] })));
    const w = (id: string) => est.folhas[onde(id)[0]][onde(id)[1]];
    alvo.forEach((q, k) => {
      if (w(q.id) === q.w) return;
      const r = alvo.slice(k + 1).find((s) => w(s.id) === q.w && s.w !== q.w) ?? alvo.slice(k + 1).find((s) => w(s.id) === q.w)!;
      passa(q.id, r.id);
    });
    fogos.forEach((f, i) => f.poe(SALA.fogo[LADOS[i]]));
  };

  // ══ OS ÚLTIMOS ECOS ══ dois de cada lado, a olhar as folhas. Não fazem parte da conta
  const ecos = SALA.ecos.map(([x, z, yaw], i) => {
    const e = makeEco({ x, z, yaw, keys: [[0, { lean: 0.02, head: -0.06, armR: [0.05, 0.05, 0.12], armL: [0.05, 0.05, 0.12] }], [0.5, { lean: 0.05, head: 0.02, armR: [0.05, 0.05, 0.12], armL: [0.05, 0.05, 0.12] }]], period: 10 + i, n: 130, seed: 91 + i });
    kit.group.add(e.points);
    return e;
  });
  kit.light(-5.6, 4.2, -9.5, 0xe6e6ea, 6).shadow = false;
  kit.light(-5.6, 4.2, -3.2, 0xe6e6ea, 6).shadow = false;

  const altas = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).y > 4;
  const daS11 = pelaPorta(kit, { eixo: 'z', c: Z0, m: SALA.mundo.entrada.x, y: PAT.y, dir: 1 }, altas);

  let solved = false;
  let doorK = 0;
  let parado = 0;
  let gemaAberta = nicho.taken;
  const groundY = (x: number, z: number) => (x < PAT.x0 || x > PAT.x1 || z > FIM ? 0 : z <= PAT.z1 ? PAT.y : degrau(z));
  const estado = () => ({ folhas: est.folhas.map((q) => `${q.e}|${q.f}`).join(' '), fogos: fogos.map((f) => +f.aceso()).join(''), resolvida: solved, segredo: gemaAberta });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c6seda = () => {
      const q = agora();
      return { ...estado(), fora: q.fora.map(Number).join(''), arde: LADOS.map((l) => +q.fogo[l]).join(''), e: leitura(q, 'e', SOMA).map((w) => w ?? '?').join(' '), f: leitura(q, 'f', SOMA).map((w) => w ?? '?').join(' '), aceita: abre(SALA, q, SOMA), porta: doorK, gema: nicho.taken };
    };

  return {
    chapter: 6,
    name: 'Papel de Seda', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Falem um de cada vez.', 'One at a time, please.', 'Hablen de a uno.'), // (provisória: o narrador)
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
      // a luz: o que está atrás da folha acende o talho dos dois lados
      const nenhum = !q.fogo.e && !q.fogo.f;
      for (const [i, l] of LADOS.entries()) pele[i].emissive.setHex(q.fogo[l === 'e' ? 'f' : 'e'] ? 0x2a211a : 0x000000);
      for (const f of folhas) {
        for (const z of f.luzes) z.m.visible = q.fogo[z.em === 'e' ? 'f' : 'e'];
        for (const l of LADOS) f.ins[l].panels[0].mat.color.setScalar(nenhum ? 0.25 : 1);
      }
      if (!gemaAberta && ctx.here() && ctx.dark() <= 0) {
        parado = igual(q, SOMA) ? parado + dt : 0;
        if (parado > APAGA) {
          gemaAberta = true;
          nicho.open();
        }
      }
      nicho.update(dt, t);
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
