// CAPÍTULO 6 · SALA 9 · VISTA CANSADA (na tela «Dor de Cabeça»; docs/cap6/puzzles.md §10; docs/cap6/planta.md; PUZZLES.md; `tools/verify_c6_vistacansada.mjs`).
// A FRASE DA PORTA FOI ESCRITA EM CAL: só se vê, e só se diz, onde nenhum fogo chega. Quatro braseiros acesos (que o NÃO apaga), um frio (que o Fogo acende), duas
// lâminas com frase (riscadas, a luz passa), três biombos lisos que se empurram, e o corpo do próprio jogador. A conta é de sombra: ../sombraRegra.js.
// Cai «a luz mostra» (o capítulo 1): aqui ela cala. E a frase inteira, no escuro, diz NUNCA: o que se quer é luz em cima do NÃO de dentro de NUNCA, e escuro no resto.
// O JULGAMENTO: a argola, com a parede como ela está NAQUELA hora, com ele ali: o corpo de quem abre também faz sombra.
// Com tudo no lugar e o frio apagado, a parede diz NUNCA ABRIR PORTA CONFIRMADO: para calar o NÃO, ACENDE-SE.
// A GEMA (a constelação C12): na parede do leste, também em cal, três linhas brancas partidas. O que não está escrito são os pontos.
// A arte está em c6vistacansadaArte.ts (docs/cap6/arte.md); os textos são do narrador.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makeBrazier } from '../brazier';
import { makeGemNiche } from '../firegrid';
import { abre, dita, escuro, fechaC12, simbolos, type Luzes } from '../sombraRegra';
import { Sombra9 } from '../sombraLuz';
import { solido } from './c4kit';
import { olhaPara } from './c5kit';
import { pelaPorta } from './c6corte';
import { corredor6, emCinza, noQuadro, pecasEmCinza } from './c6arte';
import { biomboS9, caixaS9, comecaS9, trilhosS9 } from './c6vistacansadaArte';
import { comeca6, lamina, TEMA6, type LaminaDef } from './c6kit';
import { fogo6 } from './c6fogo';
import { achadoSempre, type Sempre } from './c6sempre';
import { osFogos } from './c6som';
import type { Box, Ctx, Interactable, Painel, PainelAlvo, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 86 + x e y = 140 + z (src/scene/planta_cap6.json). y 0 = o chão (-141).
// `faixa` = a linha da porta (de quem olha para o oeste, da esquerda para a direita); `fogos` = os acesos; `frio` = o que está apagado; `biombos` = as paradas de cada um
// (x0, z0, x1, z1) e em qual começa; `laminas` = a do norte (v1) passa 10 cm para lá do fogo f1: rente a ele, sobrava um fio de luz em cima da constelação; `argola` = de onde se abre a porta (o verificador experimenta todos esses lugares).
const SALA = {
  "sala": "Vista Cansada",
  "planta": {"nivel":-141,"largura":16,"comprimento":18,"teto":9.5},
  "caixa": {"X0":-8,"X1":8,"Z0":-18,"Z1":0},
  "mundo": {"origem":[86,140],"entrada":{"parede":"N","x":-2,"y":2},"saida":{"parede":"O","z":-10,"y":0}},
  "patamar": {"rect":[-3.4,-18,-0.6,-16],"y":2,"degraus":{"xLow":3.4,"n":9}},
  "sempre": {"palavra":"sempre","paredes":[-2.95,-1.05],"z":[-21.35,-18.95],"chao":2,"base":0.7,"alto":0.72,"quadro":0.466,"arvore":["nua","brotos","cheia","cai","nua"],"letra":[1.86,0.42]},
  "faixa": {"y":1.5,"letra":0.7,"palavras":[{"w":"acender","z":-1.6},{"w":"fogo","z":-3.5},{"w":"seguir","z":-5.4},{"w":"nunca","z":-7.4},{"w":"abrir","z":-12.1},{"w":"porta","z":-14},{"w":"conf","z":-15.9}]},
  "fogos": [
    {"id":"f1","p":[-2,-13],"aceso":true},
    {"id":"f2","p":[-2,-6.5],"aceso":true},
    {"id":"f3","p":[-1,-3],"aceso":true},
    {"id":"f4","p":[3.5,-4],"aceso":true},
    {"id":"frio","p":[5.5,-14],"aceso":false}
  ],
  "biomboAlto": 2.6,
  "biombos": [
    {"id":"b1","comeca":0,"paradas":[[-5.15,-14.4,-4.85,-12.6],[-5.15,-12.9,-4.85,-11.1],[-5.15,-11.4,-4.85,-9.6],[-5.15,-9.9,-4.85,-8.1],[-5.15,-8.4,-4.85,-6.6]]},
    {"id":"b2","comeca":3,"paradas":[[-0.55,-6.65,1.05,-6.35],[0.95,-6.65,2.55,-6.35],[2.45,-6.65,4.05,-6.35],[3.95,-6.65,5.55,-6.35]]},
    {"id":"b3","comeca":3,"paradas":[[3.35,-14.45,3.65,-13.05],[3.35,-12.95,3.65,-11.55],[3.35,-11.45,3.65,-10.05],[3.35,-9.95,3.65,-8.55]]}
  ],
  "laminas": [
    {"id":"v1","eixo":"x","c":-0.5,"de":-13.1,"ate":-10,"alto":5,"vao":0.2,"palavras":["eu","ver","todos","mem"]},
    {"id":"v2","eixo":"x","c":-3.5,"de":-8,"ate":-4,"alto":5,"palavras":["ninguem","contar","tempo"]}
  ],
  "argola": {"r":1.6,"de":[[-7.3,-10],[-6.6,-10],[-7.2,-9.4],[-7.2,-10.6],[-6.5,-9.5],[-6.5,-10.5]]},
  "c12": {"faixa":[-13.9,-1],"y":1.6,"passo":0.45,"falha":0.2,"titulo":["ninguem","dizer","nome","conf"],"lousa":{"x":4.6,"y":1.35,"larg":2.2,"vao":1.14,"passo":0.27,"furo":0.075},"nicho":[6.9,1.45,-0.02],"grupos":[{"w":"escrever","pontos":[2,3,6],"z":-12.6},{"w":"som","pontos":[2,4,5,8],"z":-6.5}]},
  "gema": "c12",
  "custo": {"empurrar":3,"riscar":4,"acender":5,"tentar":18,"pensar":1500}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const F = SALA.faixa;
const C12 = SALA.c12;
const TAPA_ALTO = 1.45; // (o que é mais baixo não tapa a luz: a chama está a 1,2 m, e a frase, a 1,5)
const suave = (u: number) => u * u * (3 - 2 * u);

export function buildC6VistaCansada(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const som = new Sombra9();
  const A = comecaS9(SALA, som);
  const M = { rocha: A.rocha };
  kit.slab = kit.stone = A.degrau;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST)); // (o teto é da arte)
  solido(B, M.rocha, boxes, rects, X1, 0, Z0 - 0.6, X1 + 0.6, H, Z1 + 0.6); // o leste
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.rocha, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const dantes = kit.group.children.length;
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS10 = !!planPlace('Mal Contado'); // i18n-ok (chave da planta: sem a s10, o corredor acaba numa folha de pedra)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS10, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  pecasEmCinza(kit.group.children.slice(dantes), 0.8, 0.4);
  if (!comS10) B.stone(0.12, 2.4, 1.5, M.rocha, X0 - 3.05, 1.2, SALA.mundo.saida.z);

  // ══ O PATAMAR (-139) e os degraus, para o leste ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  const dp = (DEG.xLow - PAT.x1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const x = PAT.x1 + k * dp;
    const y = PAT.y - ((k + 1) * PAT.y) / (DEG.n + 1);
    solido(B, kit.slab, boxes, [], x, 0, PAT.z0, x + dp, y, PAT.z1);
    rects.push([x, PAT.z1 - 0.08, x + dp, PAT.z1, y]);
  }

  // ══ O ACHADO DE SEMPRE ══ no corredor que vem da s8, antes da porta: a frase desta sala pede a palavra (c6sempre.ts)
  boxes.push(...achadoSempre(kit, SALA.sempre as Sempre, 7380));

  // ══ AS FAIXAS LISAS ══ a do oeste, dos dois lados da porta (a linha dela), e a do leste (as três linhas brancas)
  const faixaZ: [number, number][] = [[SALA.mundo.saida.z + 1.15, Z1 - 0.3], [Z0 + 0.3, SALA.mundo.saida.z - 1.15]];
  for (const [a, b] of faixaZ) B.stone(0.1, 1.3, b - a, A.faixa, X0 + 0.0, F.y, (a + b) / 2);
  const [ez0, ez1] = C12.faixa;
  B.stone(0.1, 1.7, ez1 - ez0, A.faixa, X1, C12.y, (ez0 + ez1) / 2);

  // ══ A LOUSA DO NICHO ══ (na parede do sul) duas palavras de nove furos, cada furo com o seu tampão branco: tira-se o tampão, fica um ponto escuro
  const LO = C12.lousa;
  const laje = new THREE.Mesh(new THREE.BoxGeometry(LO.larg, 1.1, 0.08), A.lousa);
  laje.position.set(LO.x, LO.y, Z1 - 0.04);
  laje.userData.noPlan = true;
  kit.group.add(laje);
  kit.surfaces.push(laje);
  boxes.push({ min: V(LO.x - LO.larg / 2, LO.y - 0.55, Z1 - 0.08), max: V(LO.x + LO.larg / 2, LO.y + 0.55, Z1) });
  // (de quem olha para o sul: a esquerda é o leste)
  const furoP = (g: number, k: number) => V(LO.x + (0.5 - g) * LO.vao - ((k % 3) - 1) * LO.passo, LO.y + (1 - Math.floor(k / 3)) * LO.passo, Z1 - 0.08);
  const titulo = kit.inscribe({ words: C12.titulo, x: LO.x, y: LO.y + 0.86, z: Z1 - 0.014, nx: 0, nz: -1, size: 0.3, age: 0.2, seed: 7360 });
  const nicho = makeGemNiche(kit, ctx, C12.nicho[0], C12.nicho[1], C12.nicho[2], 0, -1, undefined, SALA.gema);

  B.flush(kit);
  const fogosB = SALA.fogos.map((f) => {
    const n = kit.group.children.length;
    const b = makeBrazier(kit, ctx, f.p[0], f.p[1], f.aceso, 1, 0, 0.01, 0.55);
    const meus = kit.group.children.slice(n);
    // (as cinco brasas, num desenho só; e o lugar do braseiro, para o corte: o modelo dele chega depois)
    const brasas = meus.filter((o) => (o as THREE.Mesh).geometry?.type === 'DodecahedronGeometry') as THREE.Mesh[];
    if (brasas.length) {
      const g = mergeGeometries(brasas.map((o) => (o.updateMatrix(), o.geometry.clone().applyMatrix4(o.matrix))));
      for (const o of brasas.slice(1)) kit.group.remove(o);
      brasas[0].geometry = g;
      brasas[0].position.set(0, 0, 0);
    }
    for (const o of meus) o.userData.corte = new THREE.Box3(V(f.p[0] - 0.5, 0, f.p[1] - 0.5), V(f.p[0] + 0.5, 2.4, f.p[1] + 0.5));
    return b;
  }); // (a poça de luz do braseiro, não: a luz no chão é a da regra)
  for (const l of kit.emitters) l.shadow = false; // (nem a sombra de verdade: a pedra não a vê, e custava seis desenhos da sala por chama)
  for (const q of titulo.panels) emCinza(q.mat, 1.2, 0.8);
  kit.bake();
  caixaS9(kit, A, SALA, { oeste: faixaZ, alto: 1.3, leste: C12.faixa, altoL: 1.7 });
  trilhosS9(kit, A, SALA);
  boxes.push(...fogosB.flatMap((b) => b.boxes));
  const fogos = SALA.fogos.map((f, i) => fogo6(ctx, f.id, fogosB[i]));

  const solto = <T extends THREE.Object3D>(o: T): T => {
    o.userData.noPlan = o.userData.noCollide = o.userData.noShadow = true;
    kit.group.add(o);
    return o;
  };
  // ══ A CAL ══ (a sombra está na pedra: c6vistacansadaArte.ts)
  const linha = F.palavras.map(({ w, z }, i) => {
    const ins = kit.inscribe({ words: [w], x: X0 + 0.07, y: F.y, z, nx: 1, nz: 0, size: F.letra, age: 0.04, seed: 7300 + i, hidden: true });
    for (const q of ins.panels) {
      q.mesh.material = som.cal(q.mat.map); // (o motor da leitura continua a ver a palavra; quem a mostra é a sombra)
      q.mesh.visible = true;
    }
    return ins;
  });
  // as três linhas brancas: cada uma se parte onde há um ponto
  {
    const cal = som.cal(null);
    const tracos: THREE.BufferGeometry[] = [];
    const T1 = C12.passo;
    for (const g of C12.grupos)
      for (let l = 0; l < 3; l++) {
        const y = C12.y + (1 - l) * T1;
        // (de quem olha para o leste, a esquerda é o norte)
        const col = (c: number) => g.z + (c - 1) * T1;
        const cortes = [0, 1, 2].filter((c) => g.pontos.includes(l * 3 + c));
        let a = g.z - 1.62 * T1;
        for (const c of [...cortes, -1]) {
          const b = c < 0 ? g.z + 1.62 * T1 : col(c) - C12.falha / 2;
          if (b - a > 0.02) {
            tracos.push(new THREE.PlaneGeometry(b - a, 0.045).rotateY(-Math.PI / 2).translate(X1 - 0.07, y, (a + b) / 2));
          }
          a = c < 0 ? b : col(c) + C12.falha / 2;
        }
      }
    solto(new THREE.Mesh(mergeGeometries(tracos), cal)).renderOrder = 2;
  }

  // ══ OS BIOMBOS ══ folhas lisas de pedra num trilho: empurram-se para longe de quem empurra, uma parada de cada vez
  interface Biombo {
    g: THREE.Group;
    box: Box;
    p: number[][];
    onde: number;
    de: number;
    k: number; // 0 a 1, de `de` a `onde`
    r: number[];
    eixoZ: boolean;
  }
  const biombos: Biombo[] = SALA.biombos.map((b, i) => {
    const p = b.paradas;
    const r = p[b.comeca];
    const g = new THREE.Group();
    const m = new THREE.Mesh(biomboS9(r[2] - r[0], SALA.biomboAlto, r[3] - r[1], 7310 + i), A.biombo);
    m.position.y = SALA.biomboAlto / 2;
    g.add(m);
    g.userData.noPlan = true;
    g.userData.corte = new THREE.Box3(V(Math.min(...p.map((q) => q[0])), 0, Math.min(...p.map((q) => q[1]))), V(Math.max(...p.map((q) => q[2])), SALA.biomboAlto, Math.max(...p.map((q) => q[3]))));
    kit.group.add(g);
    kit.surfaces.push(m);
    const eixoZ = Math.abs(p[1][1] - p[0][1]) > 0.01;
    return { g, box: { min: V(0, 0, 0), max: V(0, 0, 0) }, p, onde: b.comeca, de: b.comeca, k: 1, r: [...r], eixoZ };
  });
  const poeBiombo = (b: Biombo) => {
    const u = suave(b.k);
    b.r = b.p[b.de].map((v, i) => v + (b.p[b.onde][i] - v) * u);
    b.g.position.set((b.r[0] + b.r[2]) / 2, 0, (b.r[1] + b.r[3]) / 2);
    b.box.min.set(b.r[0], 0, b.r[1]);
    b.box.max.set(b.r[2], SALA.biomboAlto, b.r[3]);
  };
  biombos.forEach(poeBiombo);
  boxes.push(...biombos.map((b) => b.box));
  // para onde ele o empurra: de uma ponta, para a outra; do lado, para onde olha
  const rumo = (b: Biombo): number => {
    const q = ctx.player.pos;
    const [a, c, m] = b.eixoZ ? [q.z, (b.r[1] + b.r[3]) / 2, (b.r[3] - b.r[1]) / 2] : [q.x, (b.r[0] + b.r[2]) / 2, (b.r[2] - b.r[0]) / 2];
    const { d } = ctx.aim();
    const s = Math.abs(a - c) > m * 0.75 ? Math.sign(c - a) : Math.abs(b.eixoZ ? d.z : d.x) > 0.2 ? Math.sign(b.eixoZ ? d.z : d.x) : 0;
    if (!s) return 0;
    const [i0, i1] = [b.p[0], b.p[1]];
    const cresce = b.eixoZ ? Math.sign(i1[1] - i0[1]) : Math.sign(i1[0] - i0[0]);
    const n = b.onde + s * cresce;
    return n >= 0 && n < b.p.length ? s * cresce : 0;
  };
  const empurra: Interactable[] = biombos.map((b) => ({
    get pos() {
      // (o ponto do biombo mais perto dele: toca-se em qualquer parte)
      const q = ctx.player.pos;
      return V(Math.max(b.r[0], Math.min(b.r[2], q.x)), 1.2, Math.max(b.r[1], Math.min(b.r[3], q.z)));
    },
    r: 1.15,
    label: T('Empurrar', 'Push', 'Empujar'),
    enabled: () => b.k >= 1 && ctx.feetY() < 0.3 && rumo(b) !== 0,
    use: () => {
      const s = rumo(b);
      if (!s || b.k < 1 || ctx.dark() > 0) return;
      b.de = b.onde;
      b.onde += s;
      b.k = 0;
      ctx.sfx('cap6', 'biombo', V(b.g.position.x, 0.5, b.g.position.z));
    },
  }));

  // ══ O QUE SE RISCA ══ o fogo de cada braseiro e as duas lâminas (a frase da porta é CONFIRMADA e é cal: o dado bate na parede)
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 7320 + i * 20, undefined, A.U, { pele: A.pele, letra: [1.2, 0.8] }));
  boxes.push(...laminas.map((l) => l.box));
  const RISC: Riscavel[] = [...fogos.map((f) => f.risc), ...laminas.flatMap((l) => (l.risc ? [l.risc] : []))];

  // ══ A CONTA ══
  const FIXAS = [[PAT.x0, PAT.z0, PAT.x1, PAT.z1], ...Array.from({ length: DEG.n }, (_, k) => [PAT.x1 + k * dp, PAT.z0, PAT.x1 + (k + 1) * dp, PAT.z1, PAT.y - ((k + 1) * PAT.y) / (DEG.n + 1)]).filter((r) => r[4] >= TAPA_ALTO).map((r) => r.slice(0, 4))];
  const LAMR = (SALA.laminas as LaminaDef[]).map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]));
  // (na placa, o patamar e os dois degraus altos são uma caixa só, que é o que são juntos; cada caixa com a altura dela)
  const JUNTAS = [Math.min(...FIXAS.map((r) => r[0])), PAT.z0, Math.max(...FIXAS.map((r) => r[2])), PAT.z1];
  const naPlaca = (L: Luzes): Luzes => ({ ...L, caixas: [JUNTAS, ...L.caixas.slice(FIXAS.length)] });
  SALA.laminas.forEach((l, i) => (som.alturas.value[1 + biombos.length + i] = l.alto));
  const luzes = (corpo = true): Luzes => {
    const q = ctx.player.pos;
    return {
      fogos: SALA.fogos.filter((_, i) => fogos[i].arde()).map((f) => f.p),
      caixas: [...FIXAS, ...biombos.map((b) => b.r), ...LAMR.filter((_, i) => !ctx.nao.naoE(SALA.laminas[i].id))],
      corpo: corpo && ctx.here() && ctx.feetY() < 0.9 ? [q.x, q.z] : null,
    };
  };
  const FAIXA = { x: X0 + 0.07, letra: F.letra, palavras: F.palavras };

  // ══ A LOUSA, por dentro ══
  const furos: Set<number>[] = C12.grupos.map(() => new Set());
  const tampaG = new THREE.CylinderGeometry(LO.furo, LO.furo, 0.05, 12).rotateX(Math.PI / 2);
  const fundoM = new THREE.MeshBasicMaterial({ color: 0x030304 });
  const tampaM = emCinza(new THREE.MeshLambertMaterial({ color: 0xe4e4e0, emissive: 0x3a3a38 }));
  // (dois desenhos: os dezoito furos, e os tampões que estão neles)
  const FUROS = furos.flatMap((_, g) => Array.from({ length: 9 }, (_, k) => furoP(g, k)));
  solto(new THREE.Mesh(mergeGeometries(FUROS.map((p) => new THREE.CircleGeometry(LO.furo, 14).rotateY(Math.PI).translate(p.x, p.y, p.z - 0.004))), fundoM));
  const tampas = solto(new THREE.InstancedMesh(tampaG, tampaM, FUROS.length));
  const poeTampa = (g: number, k: number, on: boolean) => {
    const p = FUROS[g * 9 + k];
    tampas.setMatrixAt(g * 9 + k, on ? new THREE.Matrix4().makeTranslation(p.x, p.y, p.z - 0.02) : new THREE.Matrix4().makeScale(0, 0, 0));
    tampas.instanceMatrix.needsUpdate = true;
  };
  FUROS.forEach((_, i) => poeTampa((i / 9) | 0, i % 9, true));
  tampas.computeBoundingSphere();
  const alvos: PainelAlvo[] = furos.flatMap((_, g) => Array.from({ length: 9 }, (_, k) => ({ p: furoP(g, k), n: V(0, 0, -1) })));
  let gemaAberta = nicho.taken;
  let parado = 0;
  const painel: Painel = {
    center: (out) => out.set(LO.x, LO.y, Z1 - 0.08),
    normal: V(0, 0, -1),
    span: 0.75,
    largura: LO.larg / 2 + 0.1,
    pick: LO.passo * 0.6,
    alvos: () => alvos,
    ativo: () => !gemaAberta,
    toque: (i) => {
      const [g, k] = [(i / 9) | 0, i % 9];
      if (furos[g].has(k)) furos[g].delete(k);
      else furos[g].add(k);
      poeTampa(g, k, !furos[g].has(k));
      parado = 0;
      ctx.sfx('cap6', furos[g].has(k) ? 'tampaoTira' : 'tampaoPoe', furoP(g, k));
    },
    maoFora: true,
  };
  laje.userData.painel = painel;

  // ══ A LUZ ══ (a dos braseiros é a de verdade; estas, fracas e frias, só para o alto da sala não sumir)
  for (const [x, y, z, k] of [[-4, 6, -5, 4], [4, 6, -13, 4]]) kit.light(x, y, z, 0xc8ccd4, k).shadow = false;

  // O CORTE (c6corte.ts): de fora, por cada uma das duas portas, só se desenha o que a janela dela deixa ver
  const altas = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).y > 6;
  const daS8 = pelaPorta(kit, { eixo: 'z', c: Z0, m: SALA.mundo.entrada.x, y: PAT.y, dir: 1 }, altas);
  const daS10 = pelaPorta(kit, { eixo: 'x', c: X0, m: SALA.mundo.saida.z, y: 0, dir: 1 }, altas);

  let solved = false;
  let doorK = 0;
  const comecaTudo = () => {
    fogos.forEach((f, i) => f.poe(SALA.fogos[i].aceso));
    biombos.forEach((b, i) => {
      b.onde = b.de = SALA.biombos[i].comeca;
      b.k = 1;
      poeBiombo(b);
    });
  };
  const groundY = (x: number, z: number) => {
    if (z > PAT.z1 || x < PAT.x0 || x >= DEG.xLow) return 0;
    return x <= PAT.x1 ? PAT.y : PAT.y - ((Math.floor((x - PAT.x1) / dp) + 1) * PAT.y) / (DEG.n + 1);
  };
  const estado = () => ({ biombos: biombos.map((b) => b.onde).join(''), fogos: fogos.map((f) => +f.aceso()).join(''), resolvida: solved, segredo: gemaAberta });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c6vista = () => ({ ...estado(), arde: fogos.map((f) => +f.arde()).join(''), dita: dita(FAIXA, luzes()), semMim: dita(FAIXA, luzes(false)), aceita: abre(FAIXA, luzes()), porta: doorK, furos: furos.map((f) => [...f]), gema: nicho.taken });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6sombra = som;
  const somDoFogo = osFogos(ctx, fogos);
  const lidos = simbolos(FAIXA).map(() => 0);
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c6vistaPoe = (onde: number[], frio: boolean) => {
      biombos.forEach((b, i) => ((b.onde = b.de = onde[i]), (b.k = 1), poeBiombo(b)));
      fogos[SALA.fogos.findIndex((f) => !f.aceso)].poe(frio);
    };

  return {
    chapter: 6,
    name: 'Vista Cansada', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Ar de quarto fechado.', 'Stuffy as a shut room.', 'Aire de cuarto cerrado.'), // (narrador, docs/cap6/textos.md §11: o clima; nada da luz, do escuro nem da parede)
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
    fog: { color: '#0a0a0c', near: 20, far: 44 },
    ambient: { color: 0x9a9aa2, intensity: 1.1 },
    boxes: [...boxes, ...kit.boxes],
    ambience: somDoFogo.ar,
    dressCorridor: corredor6(),
    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[X0, SALA.mundo.saida.z - 1], [X0, SALA.mundo.saida.z + 1]]),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 11, chega: (_p, face) => face === 6 || face === 3 },
    interactables: [
      {
        pos: V(X0, 1.3, SALA.mundo.saida.z),
        r: SALA.argola.r,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, -1, 0) && biombos.every((b) => b.k >= 1),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (abre(FAIXA, luzes())) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
      ...empurra,
      nicho.interactable,
    ],
    rects: () => [...rects, ...fogosB.map((b): Rect => [b.x - 0.32, b.z - 0.32, b.x + 0.32, b.z + 0.32]), ...biombos.map((b): Rect => [b.r[0], b.r[1], b.r[2], b.r[3]]), ...laminas.flatMap((l) => l.rects()), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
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
      for (const f of fogos) f.toque();
      somDoFogo.ouve();
      for (const b of fogosB) b.update(t);
      for (const b of biombos)
        if (b.k < 1) {
          b.k = Math.min(1, b.k + dt / 0.8);
          poeBiombo(b);
        }
      kit.group.getWorldPosition(som.origem.value);
      const L = luzes();
      som.poe(SALA.fogos.map((f, i) => [f.p[0], f.p[1], fogos[i].arde() ? 1 - ctx.dark() : 0]), naPlaca(L), t);
      A.anda(kit);
      const olho = ctx.aim().o;
      daS8(olho, ctx.here());
      daS10(olho, ctx.here() || olho.z < Z0); // (de quem está na s8, só conta a porta da s8)
      // (o que ele já viu inteiro entra no caderno, como toda escrita)
      linha.forEach((ins, i) => {
        const e = escuro(L, FAIXA.x, F.palavras[i].z, F.letra * (F.palavras[i].w === 'nunca' ? 2 : 1)); // i18n-ok (um id)
        lidos[i] = e === 1 ? lidos[i] + dt : 0;
        ins.hidden = e < 1;
        if (e === 1 && lidos[i] > 0.4) ctx.seen(F.palavras[i].w);
      });
      if (!gemaAberta && fechaC12(C12, furos) && (parado += dt) > 0.9) {
        gemaAberta = true;
        nicho.open();
      }
      nicho.update(dt, t);
      for (const l of laminas) l.anda(dt);
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
        // (aberta a porta, o que estava frio torna a esfriar: a constelação pede-o apagado, e já não há recusa que o apague)
        if (doorK >= 1) fogos.forEach((f, i) => !SALA.fogos[i].aceso && f.poe(false));
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      comecaTudo();
    },
    recomecar() {
      if (!solved) comecaTudo();
    },
    bonus: () => gemaAberta || nicho.taken,
    estado,
    skip() {
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
