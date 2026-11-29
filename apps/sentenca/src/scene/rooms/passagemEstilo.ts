// A PASSAGEM QUE ESPERA, sala de exemplo (?vitrine=passagem; docs/passagens/arte.md). FORA da lista de salas: não salva, não conta nada. É a
// régua da CARA das passagens secretas (pedido do Pedro, 29/11): a PROMESSA que se vê no capítulo 1 (o trecho de parede que "tem alguma
// coisa") e a CÂMARA que ela guarda (o glifo talhado e, logo abaixo, o desenho que o explica). As palavras, a frase e a regra são do narrador e
// do enigmista (docs/passagens/textos.md e regras.md): aqui elas são de mentira, só para ver a parede inteira.
// A CARA DA PROMESSA (sempre a mesma, para o jogador aprender sozinho): um trecho de parede de PEDRA LAVRADA EM BLOCOS GRANDES no meio do tijolo
// (outra mão, outra época), assentado sem argamassa: pelas juntas passa um fio de luz fria e sai um sopro de ar (a poeira fina corre para fora;
// o vento se ouve de perto). Ao lado, a frase talhada com a lacuna (a pedra polida emoldurada que o giz vai preencher).
// A CHAVE é o GIZ (pedido do Pedro: "ter que escrever com o giz", não escolher): a frase é «ABRIR ▢ CONFIRMADO» (a L1 do narrador, falta PORTA)
// e o jogador ESCREVE o glifo na lacuna, à mão (Tab/Q troca para o giz nesta sala). Quando ele para de riscar, a Casa lê o que está na pedra
// polida (`readGap`: o traço tem de cobrir o glifo e quase nada fora dele); se for PORTA, o selo afunda. ?aberta=1 mostra a câmara aberta.
// A câmara de exemplo é VER (docs/passagens/textos.md §1.2): o vulto de perfil olha um braseiro aceso; o outro braseiro, atrás dele, não recebe
// o olhar. O mesmo vulto e o mesmo talho dos relevos do capítulo 2 (`achados.ts`).
import * as THREE from 'three';
import { Kit } from '../kit';
import { canvasTex, carve, vulto, type Pt } from '../achados';
import { drawGlyph } from '../../book/font';
import { glyphsOf, WORDS } from '../../story/lexicon';
import { CELL, GLYPH_SIZE, PAD } from '../glyphcell';
import { roomShell, mkBox } from './shell';
import { windNear } from '../ambience';
import { fineDust, lightShaft } from '../fx';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// a câmara: um caixote de alvenaria encostado na parede da esquerda; a frente dele é a parede da promessa
const CX1 = -2.0; // a face da parede da promessa (virada para o salão, +x)
const TH = 0.3; // espessura dela
const CZ0 = -9.2; // o fundo e a frente da câmara (o fundo longe do selo: a frase cabe ao lado dele)
const CZ1 = -4;
const SZ0 = -6.7; // o vão do selo (os blocos lavrados)
const SZ1 = -5.3;
const SH = 2.3; // altura do selo

// O DESENHO da câmara de VER (160 × 100, como os achados do capítulo 2): o vulto de perfil à esquerda do meio, os três traços em leque que
// saem do olho até o braseiro aceso à direita; atrás dele, à esquerda, outro braseiro aceso que NÃO recebe traço nenhum (é isso que separa
// VER de LUZ: não é o fogo que faz o olhar, é o olhar que escolhe)
function braseiro(g: CanvasRenderingContext2D, x: number, foot: number, s = 1) {
  const k = (v: number) => v * s;
  // a bacia, o pé e a base
  carve(g, [[[x - k(11), foot - k(22)], [x + k(11), foot - k(22)], [x + k(7), foot - k(15)], [x - k(7), foot - k(15)], [x - k(11), foot - k(22)]]], 2);
  carve(g, [[[x, foot - k(15)], [x, foot - k(3)]], [[x - k(7), foot], [x + k(7), foot]]], 2);
  // a chama (uma gota de três línguas), talhada como tudo
  carve(g, [[[x - k(8), foot - k(23)], [x - k(6), foot - k(31)], [x - k(2), foot - k(27)], [x, foot - k(38)], [x + k(3), foot - k(28)], [x + k(6), foot - k(32)], [x + k(8), foot - k(23)]]], 2);
}
function verTexture() {
  return canvasTex(160, 100, (g) => {
    g.clearRect(0, 0, 160, 100);
    const foot = 92;
    braseiro(g, 26, foot, 0.95); // o de trás (ninguém olha para ele)
    braseiro(g, 132, foot, 1.05); // o que ele vê
    const vx = 70;
    const s = 1.5;
    carve(g, vulto(vx, foot, s, { arm: [[6, 12]], lean: 2 }), 2);
    // o olho: no lado da cabeça virado para a direita; o leque de três traços até a chama do braseiro da direita
    const eye: Pt = [vx + 2 * 0.7 + 3 * s, foot - 38 * s + 3 * s];
    const fy = foot - 30 * 1.05;
    carve(g, [[eye, [118, fy - 6]], [eye, [121, fy + 2]], [eye, [118, fy + 10]]], 1);
  });
}

// O LEITOR DA LACUNA: a pedra polida tem o tamanho de uma célula de glifo (CELL + 2·PAD px, `inscription.ts`); o glifo esperado é desenhado no
// meio dela, no tamanho de toda escrita. Os pontos de giz viram pixels dessa célula; vale se o traço cobre o glifo (quase todo) e fica nele
// (quase nada fora). O giz não precisa ser bonito: precisa ser aquela palavra.
function glyphInk(id: string): Pt[] {
  const n = CELL + PAD * 2;
  const c = document.createElement('canvas');
  c.width = n;
  c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const def = glyphsOf(id)[0];
  if (def) drawGlyph(g, def, n / 2, n / 2, GLYPH_SIZE, '#fff');
  const d = g.getImageData(0, 0, n, n).data;
  const out: Pt[] = [];
  for (let y = 0; y < n; y += 3) for (let x = 0; x < n; x += 3) if (d[(y * n + x) * 4 + 3] > 40) out.push([x, y]);
  return out;
}
// A Casa compara o que está na pedra com TODOS os glifos de um símbolo só da língua e fica com o mais parecido (a nota de cada um é a média
// de "o traço cobre o glifo" e "o traço fica no glifo", com 9 px de folga, um terço da distância entre dois pontos da grade). Só vale se o
// mais parecido for a palavra esperada e a nota dela passar de 0,7. Sem essa comparação, SALA, CASA, LIVRO e CHAVE (a mesma moldura de PORTA
// com traços a mais) passavam por PORTA.
const INKS = new Map<string, Pt[]>();
const inkOf = (id: string) => {
  let v = INKS.get(id);
  if (!v) INKS.set(id, (v = glyphInk(id)));
  return v;
};
function score(ink: Pt[], dots: Pt[]) {
  const near = (p: Pt, list: Pt[], r: number) => list.some((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < r * r);
  const recall = ink.filter((p) => near(p, dots, 9)).length / ink.length;
  const precision = dots.filter((p) => near(p, ink, 9)).length / dots.length;
  return { recall, precision, f: recall + precision > 0 ? (2 * recall * precision) / (recall + precision) : 0 };
}
export function readGap(want: string, dots: Pt[]): { ok: boolean; best: string; f: number } {
  if (dots.length < 10) return { ok: false, best: '', f: 0 };
  let best = '';
  let bf = -1;
  for (const w of WORDS) {
    if (glyphsOf(w.id).length !== 1) continue;
    const { f } = score(inkOf(w.id), dots);
    if (f > bf) {
      bf = f;
      best = w.id;
    }
  }
  return { ok: best === want && bf >= 0.7, best, f: bf };
}

export function buildPassagemEstilo(ctx: Ctx): Room {
  const kit = new Kit('crypt');
  const S = roomShell(kit, { hx: 3.6, z0: -12, h: 3.2, lamps: 1 });
  const { X0, X1, Z0, Z1, H } = S;
  S.decorate();
  const boxes: Box[] = [];
  const brick = kit.brick([1, 1], 0.95, 61);
  const q = new URLSearchParams(location.search);
  let open = q.get('aberta') === '1' ? 1 : 0;
  let opening = false;

  // ── a câmara (as paredes do caixote) ──
  const wallBox = (x0: number, x1: number, z0: number, z1: number, y0 = 0, y1 = H) => {
    kit.box(x1 - x0, y1 - y0, z1 - z0, brick, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, false);
    boxes.push(mkBox(x0, y0, z0, x1, y1, z1));
  };
  wallBox(X0, CX1, CZ0 - TH, CZ0); // o fundo (do lado do fundo da sala)
  wallBox(X0, CX1, CZ1, CZ1 + TH); // a frente
  wallBox(CX1 - TH, CX1, CZ0, SZ0); // a parede da promessa, dos dois lados do selo e em cima dele
  wallBox(CX1 - TH, CX1, SZ1, CZ1);
  wallBox(CX1 - TH, CX1, SZ0, SZ1, SH, H);
  // a verga de pedra lavrada em cima do selo (a moldura do vão)
  kit.box(0.12, 0.16, SZ1 - SZ0 + 0.3, kit.slab, CX1 + 0.04, SH + 0.08, (SZ0 + SZ1) / 2, false);

  // ── O SELO: blocos lavrados grandes, sem argamassa (3 × 5), um pouco salientes, cada um de um tom; atrás deles, a luz da câmara, que passa
  // pelas juntas (o fio de luz fria) ──
  const seal = new THREE.Group();
  kit.group.add(seal);
  const BW = (SZ1 - SZ0) / 3;
  const BH = SH / 5;
  const GAP = 0.032;
  const tones = [0.94, 0.86, 1.0, 0.9, 0.82];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 3; c++) {
      const off = r % 2 ? (c === 0 ? 0.08 : 0) : 0; // (fiadas desencontradas)
      const m = new THREE.Mesh(new THREE.BoxGeometry(TH + 0.02, BH - GAP, BW - GAP), kit.slab.clone() as THREE.MeshLambertMaterial);
      (m.material as THREE.MeshLambertMaterial).color.multiplyScalar(tones[(r * 3 + c) % 5]);
      m.position.set(CX1 - TH / 2 + 0.01 + ((r * 7 + c * 3) % 3) * 0.006, BH * r + BH / 2, SZ0 + BW * c + BW / 2 + off * 0);
      seal.add(m);
    }
  // a luz atrás das juntas (só se vê pelas frestas) e o sopro de ar com poeira para fora
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(SZ1 - SZ0, SH), new THREE.MeshBasicMaterial({ color: 0xd8dccc, fog: false }));
  leak.position.set(CX1 - TH - 0.05, SH / 2, (SZ0 + SZ1) / 2); // (atrás dos blocos, já dentro da câmara: só aparece pelas juntas)
  leak.rotation.y = Math.PI / 2;
  kit.group.add(leak);
  // o fio de luz nas juntas: fios claros dentro delas, rente à face dos blocos (a fresta de 3 cm, sozinha, vira contorno escuro no pós-processo);
  // mais forte em cima e no lado de onde vem o ar, falhando aqui e ali
  const seams = new THREE.Group();
  kit.group.add(seams);
  const seamMat = new THREE.MeshBasicMaterial({ color: 0xc8ccc0, fog: false });
  const seam = (z0: number, z1: number, y0: number, y1: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.014, z1 - z0), Math.max(0.014, y1 - y0)), seamMat);
    m.position.set(CX1 - 0.004, (y0 + y1) / 2, (z0 + z1) / 2);
    m.rotation.y = Math.PI / 2;
    seams.add(m);
  };
  seam(SZ0, SZ1, SH - 0.007, SH + 0.007); // em cima, inteiro
  seam(SZ1 - 0.007, SZ1 + 0.007, 0.25, SH); // o lado da direita, quase inteiro
  for (let r = 1; r < 5; r++) seam(SZ0 + 0.1 + (r % 2) * 0.25, SZ1 - 0.15 - (r % 3) * 0.2, BH * r - 0.007, BH * r + 0.007); // as fiadas, falhando
  seam(SZ0 + BW - 0.007, SZ0 + BW + 0.007, BH * 2.2, BH * 4.6); // um pedaço de junta vertical
  const draft = new THREE.Group();
  kit.group.add(draft);
  fineDust(draft, new THREE.Vector3(CX1 + 0.02, 1.2, (SZ0 + SZ1) / 2), new THREE.Vector3(CX1 + 1.1, 1.0, (SZ0 + SZ1) / 2 + 0.25), 0.3, 0.55, 90, 0xf0eee4);

  // a frase com a lacuna, na parede da promessa, à esquerda do selo: «ABRIR ▢ CONFIRMADO» (a L1 do narrador; falta PORTA). Grande, para dar
  // para escrever na lacuna com a mão (a pedra polida tem ~52 cm)
  const SIGN = 0.4;
  const sign = kit.inscribe({ words: ['abrir', null, 'conf'], x: CX1 + 0.005, y: 1.5, z: (CZ0 + SZ0) / 2, nx: 1, nz: 0, size: SIGN, age: 0.2, seed: 41 });
  const gapMesh = sign.gap!;
  const pxm = SIGN / CELL; // metros por pixel da célula

  // ── dentro: o GLIFO talhado em cima e, logo abaixo, o DESENHO (pedido do Pedro); a luz fria de uma fresta alta na parede do fundo ──
  const GZ = (CZ0 + CZ1) / 2;
  kit.inscribe({ words: ['ver'], x: X0 + 0.026, y: 2.3, z: GZ, nx: 1, nz: 0, size: 0.46, age: 0.1, seed: 43 });
  const rel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 0.85),
    new THREE.MeshLambertMaterial({ map: verTexture(), transparent: true, alphaTest: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
  );
  rel.position.set(X0 + 0.01, 1.25, GZ);
  rel.rotation.y = Math.PI / 2;
  kit.group.add(rel);
  // a laje lisa em que os dois estão talhados (um pouco saliente, pedra lavrada)
  kit.box(0.04, 1.95, 1.6, kit.slab, X0 + 0.0, 1.72, GZ, false);
  rel.position.x = X0 + 0.03;
  // a fresta alta (a luz fria de longe) e o facho que desce sobre a laje
  const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), new THREE.MeshBasicMaterial({ color: 0xe4e2d4, fog: false }));
  slit.position.set((X0 + CX1 - TH) / 2, H - 0.25, CZ0 + 0.005);
  kit.group.add(slit);
  lightShaft(kit.group, new THREE.Vector3((X0 + CX1 - TH) / 2, H - 0.3, CZ0 + 0.05), new THREE.Vector3(X0 + 0.5, 0.3, GZ + 0.6), 0.1, 0.35, 0xe0e4d8, 0.045);
  const chamberLight = kit.light((X0 + CX1 - TH) / 2 + 0.2, 2.4, GZ, 0xc8ccc0, 3);

  // tochas do salão (enfeite)
  kit.torch(X1 - 0.1, 1.7, -3.5, -1, 0, 0.4, 0xffa860, 30);
  kit.torch(X1 - 0.1, 1.7, -9.5, -1, 0, 1.9, 0xffa860, 30);
  kit.torch(CX1 + 0.1, 1.7, CZ1 + 1.6, 1, 0, 2.7, 0xffa860, 26);

  let sealBox: Box | null = null;
  const setOpen = (k: number) => {
    open = k;
    // o selo inteiro afunda no chão de uma vez (os blocos são uma laje só, travados uns nos outros), devagar no começo; a câmara se acende
    const kk = k * k * (3 - 2 * k);
    seal.children.forEach((m, i) => {
      const r = Math.floor(i / 3);
      m.position.y = BH * r + BH / 2 - kk * (SH + 0.2);
      m.visible = m.position.y + BH / 2 > -0.02;
    });
    leak.visible = k < 0.02; // (abrindo, a luz de trás some: vê-se a câmara)
    seams.visible = k < 0.05;
    draft.visible = k < 0.3;
    chamberLight.intensity = 1.5 + 2.5 * k;
    if (sealBox) sealBox.max.y = k < 0.5 ? SH : 0; // (aberta, o dado passa)
  };
  const sealRect: Rect = [CX1 - TH, SZ0, CX1, SZ1];
  sealBox = mkBox(CX1 - TH, 0, SZ0, CX1, SH, SZ1);
  setOpen(open);
  const begin = () => {
    if (open > 0 || opening) return;
    opening = true;
    ctx.shake(0.35, 1.6);
    ctx.sfx('secret');
  };
  // a Casa lê a lacuna quando o jogador para de riscar (0,8 s sem traço novo)
  let lastRev = -1;
  let idle = 0;
  let lastRead = { ok: false, best: '', f: 0, n: 0 };
  const readNow = () => {
    const ry = Math.PI / 2; // a parede olha +x: o "à direita de quem lê" é -z
    const dots: Pt[] = ctx.chalk.dotsOn(gapMesh).map((d) => {
      const u = (d.x - gapMesh.position.x) * Math.cos(ry) - (d.z - gapMesh.position.z) * Math.sin(ry);
      const w = d.y - gapMesh.position.y;
      return [(CELL + PAD * 2) / 2 + u / pxm, (CELL + PAD * 2) / 2 - w / pxm];
    });
    const r = readGap('porta', dots);
    lastRead = { ...r, n: dots.length };
    if (r.ok) begin();
  };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__passagem = { open: () => begin(), state: () => open, read: () => lastRead, gap: () => gapMesh.position.toArray() };

  return {
    name: 'A Passagem que Espera',
    subtitle: T('Uma sala de exemplo.', 'An example room.', 'Una sala de ejemplo.'),
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables: [],
    doorZ: Z0,
    entranceZ: Z1,
    start: new THREE.Vector3(0.6, 0, 1.0),
    startYaw: 0.35,
    fog: { color: '#0a0a10', near: 5, far: 18 },
    ambient: { color: 0x7a78a8, intensity: 1.3 },
    boxes: [...S.boxes, ...kit.boxes, ...boxes, sealBox!],
    sockets: [],
    rects() {
      const r: Rect[] = [...S.rects(0), [X0 - 1, CZ0 - TH, CX1, CZ0], [X0 - 1, CZ1, CX1, CZ1 + TH], [CX1 - TH, CZ0, CX1, SZ0], [CX1 - TH, SZ1, CX1, CZ1]];
      if (open < 0.5) r.push(sealRect);
      return r;
    },
    clampDie: S.clampDie,
    groundY: () => 0,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o sopro da fresta se ouve de perto (e, aberta, a câmara é um quartinho abafado)
    ambience: { size: 0.3, wind: windNear([{ x: CX1, z: (SZ0 + SZ1) / 2, hz: (SZ1 - SZ0) / 2, y: 1.2, r: 2.2, k: 0.35 }]), quiet: true },
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      if (open === 0 && !opening) {
        if (ctx.chalk.revision !== lastRev) {
          lastRev = ctx.chalk.revision;
          idle = 0;
        } else if ((idle += dt) > 0.8 && idle - dt <= 0.8) readNow();
      }
      if (opening && open < 1) {
        setOpen(Math.min(1, open + dt / 2.2));
        if (open >= 1) opening = false;
      }
      void sign;
    },
    reset() {
      opening = false;
      setOpen(q.get('aberta') === '1' ? 1 : 0);
    },
    dispose() {},
  };
}
