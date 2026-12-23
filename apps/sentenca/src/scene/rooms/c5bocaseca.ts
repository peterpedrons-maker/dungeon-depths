// CAPÍTULO 5 · SALA 7 · BOCA SECA (docs/cap5/puzzles.md §7; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_bocaseca.mjs`). Só com ?cap5=1. O que se vê: c5bocasecaArte.ts.
// SÓ LÍNGUA: as pedras são as frases. Cai a hipotese «cada frase vale sozinha».
// O LUGAR: na parede do leste, a porta e, à direita dela, seis pedras penduradas em fila. Cada uma tem um nome (um número) e diz «PEGAR PEDRA _ / ENTÃO IR _»;
// uma parte está talhada, a outra são casas de giz. Na frente delas corre um trilho com uma lamparina, parada diante da pedra ZERO.
// A REGRA (src/scene/bocaRegra.js, a MESMA do verificador): a pedra diante da lamparina é lida inteira e a Casa cumpre: a pedra dita sobe e sai da fila (a
// frase dela deixa de existir), e a lamparina vai ao lugar dito, na fila que ficou. A que chega à porta tem de ter erguido as pedras que a verga conta.
// O JULGAMENTO: «Tentar abrir» (a argola) solta a lamparina. Se a luz morre no caminho, ou chega à porta sem o peso certo, a Casa recusa e o giz some.
// O ACHADO de IR: no patamar da entrada, uma lamparina pequena à mão do leitor e, afastando-se dele, três placas (UM, DOIS, TRÊS). A placa diz «IR _»; quem
// escreve um número a vê ir até lá. Não se erra: é onde se experimenta. A chama nova acende no lugar dela: nunca se vê a luz voltar.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, type Emitter } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { c4Mats, solido } from './c4kit';
import { stairs } from './shell';
import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, TEMA5 } from './c5arte';
import { arteBocaSeca, chaoGeo7, ferragem7, ferro7, FOLHA7, fundo7, lamparinaGeo7, pedraFraseGeo, pinta7, rocha7, trilhoGeo7 } from './c5bocasecaArte';
import { CASA_F, CASA_S, casaPontos, type CasaPontos } from './c4casaPontos';
import { olhaPara } from './c5kit';
import { abre, corre, palavraNaCasa, type Frase } from '../bocaRegra';
import { WORDS } from '../../story/lexicon';
import type { Inscription } from '../inscription';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 26 + x e y = 138 + z (src/scene/planta_cap5.json). y 0 = o chão (-110).
// `pedras`: na ordem da parede, da porta para o fundo (quem lê olha para o leste: a porta fica à esquerda). null = uma casa de giz.
const SALA = {
  "sala": "Boca Seca",
  "planta": {"nivel": -110, "largura": 16, "comprimento": 18, "teto": 8},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [26.0, 138.0], "nota": "x do mundo = 26 + x; y do mundo = 138 + z", "entrada": {"parede": "N", "x": -2.0, "de": "a s6; entra-se a -108, num patamar 2 m acima do chão"}, "saida": {"parede": "E", "z": -16.0, "para": "a s8, pelo corredor da pergunta"}},
  "patamar": {"rect": [-7.9, -18.0, -0.6, -15.4], "y": 2.0, "escada": {"x0": -3.0, "x1": -0.6, "zLow": -12.2, "n": 10}},
  "pedras": [
    {"nome": "n3", "z": -13.0, "a": "n5", "b": null},
    {"nome": "n1", "z": -10.8, "a": null, "b": "n2"},
    {"nome": "n5", "z": -8.6, "a": null, "b": "depois"},
    {"nome": "n0", "z": -6.4, "a": null, "b": null},
    {"nome": "n2", "z": -4.2, "a": null, "b": null},
    {"nome": "n4", "z": -2.0, "a": "n0", "b": null}
  ],
  "partida": "n0",
  "conta": 5,
  "verga": ["porta", "igual", "n5", "pedra", "conf"],
  "laje": {"w": 1.96, "y0": 0.72, "y1": 3.06, "face": 7.62, "fundo": 7.86, "nome": 2.64, "linha1": 1.94, "linha2": 1.22, "passo": 0.6, "sobe": 4.4},
  "trilho": {"x": 6.95, "y": 3.86, "lamparina": 3.54},
  "achado": {"estela": [-4.35, 3.32], "face": -15.42, "x": -6.4, "z0": -15.0, "y0": 3.05, "sobe": 0.214, "placas": [{"n": "n1", "z": -11.5}, {"n": "n2", "z": -8.0}, {"n": "n3", "z": -4.5}]},
  "tempo": {"palavra": 0.32, "cumpre": 0.45, "ergue": 1.2, "vel": 3.2, "morre": 0.9},
  "solucao": {"n0": ["n1", "n4"], "n4": ["n0", "n5"], "n5": ["n4", "depois"], "n2": ["n2", "n3"], "n3": ["n5", "porta"]},
  "custo": {"giz": 6, "tentar": 4, "recusa": 6, "volta": 5, "pensar": 1200}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const ESC = SALA.patamar.escada;
const LJ = SALA.laje;
const TR = SALA.trilho;
const AC = SALA.achado;
const TP = SALA.tempo;
const ORDEM = SALA.pedras.map((p) => p.nome);
const LEXICO = WORDS as unknown as { id: string }[];

// O ZERO destas pedras: o anel maior que o do léxico (o de sempre, talhado neste tamanho, fecha o buraco e se lê UM)
const aneis: (THREE.CanvasTexture | null)[] = [null, null];
function anelLargo(quadro: boolean) {
  const pronto = aneis[+quadro];
  if (pronto) return pronto;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.strokeStyle = '#fff';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(32, 32, 14, 0, Math.PI * 2);
  g.stroke();
  if (quadro) {
    g.lineWidth = 3;
    g.strokeRect(3.5, 3.5, 57, 57); // (a moldura dos nomes)
  }
  const anelTex = new THREE.CanvasTexture(c);
  aneis[+quadro] = anelTex;
  anelTex.magFilter = anelTex.minFilter = THREE.NearestFilter;
  anelTex.generateMipmaps = false;
  anelTex.colorSpace = THREE.SRGBColorSpace;
  return anelTex;
}

export function buildC5BocaSeca(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.1 });
  const ROCHA = rocha7(U, { claro: 0.8, sal: true });
  const LISA = rocha7(U, { claro: 1.35, sulcos: 0 });
  const LAJE = rocha7(U, { claro: 0.8, sulcos: 0, local: true, seca: 0.6 }); // (as pedras-frase e as placas do achado)
  const LESTE = rocha7(U, { claro: 0.34, sulcos: 0, brilho: 0 }); // (atrás das pedras: lisa e escura)
  const FERRO = ferro7();
  const PRETO = new THREE.MeshLambertMaterial({ color: 0x24212c }); // (o ferro das lamparinas, com a chama encostada)
  const M = c4Mats();
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  const CHAO = chao5(U, SALA.caixa, { paradas: [], faixas: [], larg: 0.9, lajeado: [Z0, Z1], seed: 5701, pinta: pinta7 });
  kit.add(pisoCom(SALA.caixa, [FOLHA7], CHAO));
  const relevo = new THREE.Mesh(chaoGeo7(), CHAO); // (a bacia e a calha secas)
  relevo.receiveShadow = true;
  relevo.userData.noShadow = true;
  kit.add(relevo);
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  ceu.position.set(0, H, (Z0 + Z1) / 2);
  kit.add(ceu);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  boxes.push({ min: V(X0 - 0.6, -0.5, Z1), max: V(X1 + 0.6, H, Z1 + 0.6) }); // o sul: a parede, com a boca, é da arte
  rects.push([X0 - 0.6, Z1, X1 + 0.6, Z1 + 0.6, H]);
  for (const [x0, y0, z0, x1, y1, z1] of arteBocaSeca(kit, U, B, ROCHA, { X0, X1, H, patZ: PAT.z1 }).solidos) {
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    rects.push([x0, z0, x1, z1]);
  }
  solido(B, ROCHA, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS8 = !!planPlace('Com Licença'); // i18n-ok (chave da planta: sem a s8, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS8, wallMat: LESTE, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  kit.inscribe({ words: SALA.verga, x: X1 - 0.02, y: 4.2, z: SALA.mundo.saida.z + 0.1, nx: -1, nz: 0, size: 0.46, plaque: true, age: 0.15, seed: 5702 });

  // ══ O PATAMAR, o parapeito e a escada (para o sul) ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  solido(B, ROCHA, boxes, [], X0, 0, PAT.z0, PAT.x0, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: ESC.x0, x1: ESC.x1, zLow: ESC.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: ESC.n }));
  const dp = (ESC.zLow - PAT.z1) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const zb = ESC.zLow - k * dp;
    const top = ((k + 1) * PAT.y) / ESC.n;
    rects.push([ESC.x0, zb - dp, ESC.x0 + 0.08, zb, top], [ESC.x1 - 0.08, zb - dp, ESC.x1, zb, top]);
  }
  for (const [x0, z0, x1, z1] of [[PAT.x1 - 0.14, PAT.z0, PAT.x1, PAT.z1], [PAT.x0, PAT.z1 - 0.16, ESC.x0, PAT.z1]]) {
    B.stone(x1 - x0, 0.7, z1 - z0, LISA, (x0 + x1) / 2, PAT.y + 0.35, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.7, z1) });
    rects.push([x0, z0, x1, z1]);
  }

  // uma LAMPARINA: o gancho, a caixa de ferro e a chama (`k` 0..1 = quanto arde)
  const lamparina = (s: number, forca: number, rodas: number) => {
    const g = new THREE.Group();
    const p = (geo: THREE.BufferGeometry, m: THREE.Material, y: number) => {
      const q = new THREE.Mesh(geo, m);
      q.position.y = y * s;
      q.userData.noCollide = q.userData.noPlan = true;
      g.add(q);
      return q;
    };
    p(lamparinaGeo7(s, rodas), PRETO, 0);
    const fogo = p(new THREE.OctahedronGeometry(0.1 * s, 0), new THREE.MeshBasicMaterial({ color: 0xffc25a }), -0.02);
    kit.group.add(g);
    const luz: Emitter = kit.light(0, 0, 0, 0xffa84c, forca);
    let k = 1;
    return {
      g,
      get k() {
        return k;
      },
      poe(x: number, y: number, z: number, nk: number, t = 0) {
        k = nk;
        g.position.set(x, y, z);
        luz.pos.set(x, y, z);
        luz.intensity = forca * k * (1 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3));
        fogo.visible = k > 0.02;
        fogo.scale.set(0.5 + 0.5 * k, 0.3 + 0.9 * k + 0.06 * Math.sin(t * 13), 0.5 + 0.5 * k);
      },
    };
  };
  // uma CASA de giz com o aro que acende: fraco quando a Casa LÊ uma palavra ali (qualquer uma), forte quando a luz passa por ela
  const comAro = (c: CasaPontos) => {
    const f = CASA_F + 0.03;
    const forma = new THREE.Shape([new THREE.Vector2(-f, -f), new THREE.Vector2(f, -f), new THREE.Vector2(f, f), new THREE.Vector2(-f, f)]);
    const d = f - 0.025;
    forma.holes.push(new THREE.Path([new THREE.Vector2(-d, -d), new THREE.Vector2(-d, d), new THREE.Vector2(d, d), new THREE.Vector2(d, -d)]));
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0, depthWrite: false });
    const aro = new THREE.Mesh(new THREE.ShapeGeometry(forma), mat);
    aro.position.copy(c.c).addScaledVector(c.n, 0.03);
    aro.rotation.y = Math.atan2(c.n.x, c.n.z);
    aro.userData.noCollide = aro.userData.noPlan = true;
    kit.group.add(aro);
    return { ...c, aro, mat, palavra: null as string | null };
  };
  type CasaAro = ReturnType<typeof comAro>;
  const pontosDe = (c: CasaAro): [number, number][] =>
    ctx.chalk
      .dotsOn(c.mesh)
      .filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7)
      .map((d) => [(d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z, d.y - c.c.y]);

  const viga = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material = FERRO) => {
    const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    q.position.set(x, y, z);
    q.userData.noCollide = q.userData.noPlan = true;
    kit.group.add(q);
    return q;
  };
  // ══ AS SEIS PEDRAS ══ cada uma inteira num grupo que sobe (a laje, as palavras, as casas e as correntes dela, que somem no teto)
  // (o peitoril embaixo delas: ninguém fica debaixo de uma pedra)
  solido(B, LISA, boxes, rects, 7.5, 0, -14.1, X1, 0.5, -0.9);
  viga(0.3, 0.012, 12.9, 7.78, 0.502, -7.5, new THREE.MeshLambertMaterial({ color: 0x14111c })); // (o rego dele, vazio)
  const zDe = (i: number, col: number) => SALA.pedras[i].z + (col - 1) * LJ.passo; // (quem lê olha para o leste: a direita é o sul)
  const zeros: Inscription[] = [];
  const pedras = SALA.pedras.map((p, i) => {
    const g = new THREE.Group();
    kit.group.add(g);
    const suas: Box[] = [];
    const Bl = new Batch();
    Bl.add(new THREE.Mesh(pedraFraseGeo(LJ, p.z, 5720 + i), LAJE));
    suas.push({ min: V(LJ.face, LJ.y0, p.z - LJ.w / 2), max: V(LJ.fundo, LJ.y1, p.z + LJ.w / 2) });
    const inscreve = (w: string, y: number, z: number, size: number, k: number, frame = false) => {
      const ins = kit.inscribe({ words: [w], x: LJ.face - 0.012, y, z, nx: -1, nz: 0, size, age: 0.12, frame, seed: 5710 + i * 8 + k });
      for (const q of ins.panels) g.add(q.mesh);
      if (w === 'n0') {
        ins.panels[0].mat.map = ins.panels[0].mat.emissiveMap = anelLargo(frame);
        ins.burnable = true; // (o brilho dele é o da sala: a luz que corre nos sulcos das outras palavras taparia o buraco)
        zeros.push(ins);
      }
      return ins;
    };
    const casa = (y: number, z: number) => {
      const c = comAro(casaPontos(kit, Bl, M, suas, LJ.face, y, z, -1, 0));
      g.add(c.mesh, c.aro);
      return c;
    };
    const nome = inscreve(p.nome, LJ.nome, p.z, 0.62, 0, true);
    const a = p.a ? inscreve(p.a, LJ.linha1, zDe(i, 2), 0.46, 3) : casa(LJ.linha1, zDe(i, 2));
    const b = p.b ? inscreve(p.b, LJ.linha2, zDe(i, 2), 0.46, 6) : casa(LJ.linha2, zDe(i, 2));
    // (ENTÃO é o glifo da face 5: no léxico, `seguir`)
    const frase: (Inscription | CasaAro)[] = [inscreve('pegar', LJ.linha1, zDe(i, 0), 0.46, 1), inscreve('pedra', LJ.linha1, zDe(i, 1), 0.46, 2), a, inscreve('seguir', LJ.linha2, zDe(i, 0), 0.46, 4), inscreve('ir', LJ.linha2, zDe(i, 1), 0.46, 5), b];
    for (const m of Bl.flush(new Kit(TEMA5), false)) {
      m.userData.noShadow = true;
      g.add(m);
      kit.surfaces.push(m);
    }
    boxes.push(...suas);
    ferragem7(LJ, p.z, H, FERRO, g); // (as correntes somem no teto)
    const centros = [nome, ...frase].filter((x): x is Inscription => 'panels' in x).map((ins) => ({ ins, y: ins.center.y }));
    return { i, z: p.z, nome: p.nome, g, titulo: nome, frase, a, b, suas: suas.map((c) => ({ c, y0: c.min.y, y1: c.max.y })), centros, casas: [a, b].filter((x): x is CasaAro => 'aro' in x), sobe: false, k: 0, po: null as THREE.Points | null };
  });
  const pedra = (n: string) => pedras.find((p) => p.nome === n)!;
  const poePedra = (p: (typeof pedras)[number]) => {
    const e = p.k * p.k * (3 - 2 * p.k);
    const dy = LJ.sobe * e;
    p.g.position.y = dy;
    for (const s of p.suas) (s.c.min.y = s.y0 + dy), (s.c.max.y = s.y1 + dy);
    for (const c of p.centros) c.ins.center.y = c.y + dy;
  };
  // (o giz sobe com a pedra: o desenho do motor fica onde foi riscado, então ele passa para a pedra na hora em que ela sai)
  const levaGiz = (p: (typeof pedras)[number]) => {
    const pos: number[] = [];
    for (const c of p.casas) {
      for (const d of ctx.chalk.dotsOn(c.mesh)) pos.push(d.x + d.nx * 0.014, d.y, d.z + d.nz * 0.014);
      ctx.chalk.clear(c.mesh);
    }
    if (!pos.length) return;
    p.po = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: 0xf0ecdc, size: 0.045 }));
    p.po.userData.noCollide = p.po.userData.noPlan = true;
    p.g.add(p.po);
  };
  const largaGiz = (p: (typeof pedras)[number]) => {
    if (!p.po) return;
    p.g.remove(p.po);
    p.po.geometry.dispose();
    p.po = null;
  };
  // ══ O TRILHO e a lamparina que anda nele ══
  B.add(new THREE.Mesh(trilhoGeo7(TR.x, TR.y, -16.9, -0.7, X1, [-16.8, -11.9, -7.5, -3.1, -0.8]), FERRO));
  const luzinha = lamparina(1, 17, TR.y - TR.lamparina);
  const zPorta = SALA.mundo.saida.z;
  const lugar = (n: string) => (n === 'porta' ? zPorta : pedra(n).z);

  // ══ O ACHADO DE IR ══ a estela no parapeito («IR _»), o trilho que se afasta de quem lê e as três placas penduradas nele
  const [ex, ey] = AC.estela;
  const lascada = (w: number, y0: number, y1: number, d: number, x: number, z: number, seed: number) => B.add(new THREE.Mesh(pedraFraseGeo({ w, y0, y1, face: 0, fundo: d }, 0, seed).rotateY(-Math.PI / 2).translate(x, 0, z), LAJE)); // (a face em z)
  lascada(1.5, PAT.y, ey + 0.5, 0.2, ex, AC.face, 5760);
  boxes.push({ min: V(ex - 0.75, PAT.y, AC.face), max: V(ex + 0.75, ey + 0.5, AC.face + 0.2) });
  const dizIr = kit.inscribe({ words: ['ir'], x: ex + 0.31, y: ey, z: AC.face - 0.012, nx: 0, nz: -1, size: 0.5, age: 0.1, seed: 5770 });
  const casaIr = comAro(casaPontos(kit, B, M, boxes, ex - 0.31, ey, AC.face, 0, -1));
  const yTrilho = (z: number) => AC.y0 + (z - AC.z0) * AC.sobe;
  {
    const zf = AC.placas[2].z + 0.5;
    const d = Math.hypot(zf - AC.z0 + 0.3, (zf - AC.z0) * AC.sobe);
    const q = viga(0.06, 0.08, d, AC.x, yTrilho((zf + AC.z0) / 2) + 0.36, (zf + AC.z0) / 2);
    q.rotation.x = -Math.atan(AC.sobe);
  }
  const placas = AC.placas.map((p, i) => {
    const y = yTrilho(p.z) - 1.05;
    lascada(0.86, y - 0.43, y + 0.43, 0.1, AC.x, p.z - 0.05, 5765 + i);
    boxes.push({ min: V(AC.x - 0.43, y - 0.43, p.z - 0.05), max: V(AC.x + 0.43, y + 0.43, p.z + 0.05) });
    for (const s of [-0.34, 0.34]) viga(0.04, 0.98, 0.04, AC.x + s, y + 0.92, p.z);
    viga(0.72, 0.05, 0.05, AC.x, yTrilho(p.z) + 0.36, p.z);
    const ins = kit.inscribe({ words: [p.n], x: AC.x, y, z: p.z - 0.062, nx: 0, nz: -1, size: 0.7, age: 0.05, seed: 5771 + i });
    return { ...p, ins };
  });
  const pequena = lamparina(0.85, 14, 0.36);
  let irRev = -1;
  let irQuieto = 0;
  const ir = { alvo: null as (typeof placas)[number] | null, z: AC.z0, t: 0, k: 1, usou: 0, feito: null as string | null };

  // ══ A LUZ ══
  kit.torch(X0 + 0.02, 3.0, -9.5, 1, 0, 0.3, 0xff9a3c, 16);
  kit.torch(-2.9, 3.2, Z1 - 0.02, 0, -1, 2.1, 0xff9a3c, 16);
  kit.torch(3.4, 4.6, Z0 + 0.02, 0, 1, 1.2, 0xff9a3c, 16);
  kit.light(4.2, 5.6, -10.8, 0xb8b4cc, 24);
  kit.light(4.2, 5.6, -4.2, 0xb8b4cc, 24);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.9, alto: 1.2, altoS: 0.8 }), ROCHA));
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  let rev = -1;
  let corrida: { r: ReturnType<typeof corre>; i: number; fase: 'le' | 'cumpre' | 'vai' | 'morre'; t: number } | null = null; // i18n-ok
  let zL = lugar(SALA.partida);
  let kL = 1;
  let tocou = 0; // (as palavras já soadas da pedra que a luz lê)
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol));
  const longe = () => 1 / (1 + (Math.max(0, pequena.g.position.distanceTo(ctx.player.pos) - 1.5) / 4) ** 1.3); // (a lamparina do achado se afasta: some aos poucos)
  const le = () => {
    for (const p of pedras) if (!p.sobe) for (const c of p.casas) c.palavra = palavraNaCasa(pontosDe(c), CASA_S, CASA_F, LEXICO);
    casaIr.palavra = palavraNaCasa(pontosDe(casaIr), CASA_S, CASA_F, LEXICO);
  };
  const frases = (): Record<string, Frase> => Object.fromEntries(pedras.map((p) => [p.nome, ([['a', p.a], ['b', p.b]] as const).map(([q, x]) => ('aro' in x ? x.palavra : SALA.pedras[p.i][q])) as Frase]));
  // quanto cada palavra da pedra `p` arde (n = quantas já foram lidas)
  const acende = (p: (typeof pedras)[number], n: number, dt: number) =>
    p.frase.forEach((x, k) => {
      const alvo = k < n ? 1 : 0;
      if ('aro' in x) {
        const v = alvo ? 1 : x.palavra ? 0.3 : 0;
        x.mat.opacity += (v - x.mat.opacity) * Math.min(1, dt * 7);
      } else for (const q of x.panels) q.fire = (q.fire ?? 0) + (alvo - (q.fire ?? 0)) * Math.min(1, dt * 7);
    });
  const poeInicio = () => {
    corrida = null;
    zL = lugar(SALA.partida);
    kL = 1;
    tocou = 0;
    for (const p of pedras) {
      p.sobe = false;
      p.k = 0;
      largaGiz(p);
      poePedra(p);
      for (const c of p.casas) {
        ctx.chalk.clear(c.mesh);
        c.palavra = null;
      }
      acende(p, 0, 10);
    }
    rev = -1;
    luzinha.poe(TR.x, TR.lamparina, zL, kL);
  };
  poeInicio();
  const solta = () => {
    if (solved || corrida || ctx.dark() > 0.02) return;
    le();
    corrida = { r: corre(ORDEM, frases(), SALA.partida), i: 0, fase: 'le', t: 0 };
    tocou = 0;
    soa('argola', V(X1, 1.3, zPorta));
    soa('solta', V(TR.x, TR.y, zL));
  };
  const estado = () => ({ erguidas: pedras.filter((p) => p.sobe).map((p) => p.nome), luz: corrida ? corrida.fase : 'parada', giz: pedras.flatMap((p) => p.casas.map((c) => c.palavra)), resolvida: solved }); // i18n-ok
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5boca = () => ({
      ...estado(),
      z: zL,
      k: kL,
      porta: doorK,
      em: corrida ? corrida.r.passos[corrida.i].em : null,
      corrida: corrida?.r ?? null,
      ir: { palavra: casaIr.palavra, z: ir.z, k: ir.k, usou: ir.usou },
      SALA,
      solta,
      // (testes) as casas: onde estão, para riscar nelas com o giz do motor
      casas: Object.fromEntries([...pedras.flatMap((p) => p.casas.map((c) => [`${p.nome}.${p.frase[2] === c ? 'a' : 'b'}`, c] as const)), ['ir', casaIr] as const].map(([k, c]) => [k, { c: c.c.toArray(), n: c.n.toArray(), r: c.r.toArray(), S: CASA_S, F: CASA_F, palavra: c.palavra }])),
    });

  const groundY = (x: number, z: number) => {
    if (z <= PAT.z1 && x <= PAT.x1) return PAT.y;
    if (x < ESC.x0 || x > ESC.x1 || z >= ESC.zLow || z <= PAT.z1) return fundo7(x, z);
    return Math.min(PAT.y, (Math.ceil((ESC.zLow - z) / dp - 1e-6) * PAT.y) / ESC.n);
  };

  return {
    chapter: 5,
    name: 'Boca Seca', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Não ouço mais a água.', "I can't hear the water anymore.", 'Ya no oigo el agua.'), // (narrador, docs/cap5/textos.md)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.8),
    startYaw: Math.PI,
    fog: { color: '#0a0812', near: 18, far: 44 },
    ambient: { color: 0x78708e, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes],
    // (seca, a única do capítulo: nenhuma gota, nenhum fio, quase nada do vazio; o pó come o claro do eco e a cauda é curta. De vez em quando ela cede: docs/cap5/som.md)
    ambience: {
      size: 0.48,
      quarto: { air: 0, trickle: 0, trickleNear: 0, dripBase: 0, dripEvery: [60, 120], dripFar: 1, windTone: 0.5, verbLP: 3000, sizeK: 0.7, nearK: 1.25, caverna: 0.02 },
      raros: [{ som: 'c5seco', cada: [35, 85], quando: () => !corrida && !ir.alvo }],
    },
    surfaceAt: () => 'stone',
    eco: true,
    interactables: [
      {
        pos: V(X1 - 0.3, 1.3, SALA.mundo.saida.z),
        r: 1.9,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && !corrida && ctx.dark() <= 0.02 && olhaPara(ctx, 1, 0),
        use: solta,
      },
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, v, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      if (ctx.chalk.revision !== rev) {
        rev = ctx.chalk.revision;
        if (!corrida) le();
      }
      // ── A CORRIDA DA LUZ ──
      let lendo: string | null = null;
      let lidas = 0;
      if (corrida) {
        const c = corrida;
        const s = c.r.passos[c.i];
        const p = pedra(s.em);
        c.t += dt;
        const morre = () => ((c.fase = 'morre'), (c.t = 0), soa('morre', V(TR.x, TR.lamparina, zL))); // i18n-ok
        if (c.fase === 'le') {
          lendo = s.em;
          lidas = Math.min(6, Math.floor(c.t / TP.palavra) + 1);
          if (lidas > tocou && c.t < 6 * TP.palavra) {
            tocou = lidas;
            soa(lidas % 3 === 1 ? 'letra0' : 'letra1', V(LJ.face, 1.6, p.z)); // (a primeira de cada linha, um pouco mais forte)
          }
          if (!s.pega && c.t > 3 * TP.palavra) morre();
          else if (c.t > 6 * TP.palavra) {
            c.fase = 'cumpre'; // i18n-ok
            c.t = 0;
            if (s.pega) {
              const q = pedra(s.pega);
              q.sobe = true;
              levaGiz(q);
              soa('laje', V(X1, 3, q.z));
            }
          }
        } else if (c.fase === 'cumpre') {
          lendo = s.em;
          lidas = 6;
          if (c.t > TP.cumpre) {
            if (s.vai) c.fase = 'vai'; // i18n-ok
            else morre();
          }
        } else if (c.fase === 'vai') {
          const alvo = lugar(s.vai!);
          const d = alvo - zL;
          const passo = TP.vel * dt;
          if (Math.abs(d) > passo) {
            zL += Math.sign(d) * passo;
            soa('trilho', luzinha.g.position);
          } else {
            if (d) soa('chega', luzinha.g.position);
            zL = alvo;
            if (s.vai !== 'porta') {
              c.i++;
              c.fase = 'le'; // i18n-ok
              c.t = 0;
              tocou = 0;
            } else if (pedras.every((q) => !q.sobe || q.k >= 1)) {
              if (abre(c.r, SALA.conta)) {
                corrida = null;
                solved = true;
                ctx.sfx('door');
              } else morre();
            }
          }
        } else {
          kL = Math.max(0, 1 - c.t / TP.morre);
          if (c.t > TP.morre + 0.25 && !solved) {
            corrida = null;
            ctx.recusa();
          }
        }
      }
      for (const p of pedras) {
        if (p.sobe && p.k < 1) {
          p.k = Math.min(1, p.k + dt / TP.ergue);
          poePedra(p);
        }
        acende(p, p.nome === lendo ? lidas : 0, dt);
      }
      for (const { panels: [q] } of zeros) {
        const f = q.fire ?? 0;
        q.mat.color.setRGB(0.55 + 0.3 * f, 0.51 + 0.05 * f, 0.45 - 0.3 * f);
        q.mat.emissive.setRGB(1, 0.94 - 0.24 * f, 0.84 - 0.6 * f);
        q.mat.emissiveIntensity = 0.42 + 0.3 * f;
      }
      luzinha.poe(TR.x, TR.lamparina, zL, kL, t);
      // ── O ACHADO ── escreveu um número e tirou a mão: a lamparina vai até a placa dele e se apaga lá; a chama nova acende onde ela estava
      const mudou = irRev !== ctx.chalk.revision;
      irRev = ctx.chalk.revision;
      irQuieto = mudou ? 0 : irQuieto + dt;
      if (!casaIr.palavra) ir.feito = null;
      if (!ir.alvo && ir.k >= 1 && irQuieto > 0.9 && casaIr.palavra && casaIr.palavra !== ir.feito) {
        ir.feito = casaIr.palavra;
        ir.alvo = placas.find((p) => p.n === casaIr.palavra) ?? null;
        ir.t = 0;
        if (ir.alvo) soa('letra0', V(ex, ey, AC.face));
      }
      if (ir.alvo) {
        ir.t += dt;
        const anda = ir.z < ir.alvo.z - 0.26;
        if (ir.t > 0.7) ir.z = Math.min(ir.alvo.z - 0.25, ir.z + dt * 2.4);
        if (ir.t > 0.7 && ir.t - dt <= 0.7) soa('solta', pequena.g.position, 0.6);
        if (ir.t > 0.7 && anda) soa(ir.z < ir.alvo.z - 0.26 ? 'trilhoP' : 'chega', pequena.g.position, longe());
        if (ir.z >= ir.alvo.z - 0.26) {
          if (ir.k >= 1 && ir.t - Math.max(ir.usou, 0) > 2.6 && ir.usou) soa('pequena', pequena.g.position, longe());
          if (ir.usou !== -1) ir.usou = ir.usou > 0 ? ir.usou : ir.t;
          const passou = ir.t - ir.usou;
          if (passou > 2.6) ir.k = Math.max(0, ir.k - dt / 0.8);
          if (ir.k === 0) {
            ir.alvo = null;
            ir.z = AC.z0;
            ir.usou = 0;
            soa('pega', V(AC.x, yTrilho(AC.z0), AC.z0));
          }
        }
      } else if (ir.k < 1) ir.k = Math.min(1, ir.k + dt / 0.8);
      const la = ir.alvo;
      for (const p of placas) for (const q of p.ins.panels) q.fire = (q.fire ?? 0) + ((p === la && ir.usou > 0 && ir.k > 0.4 ? 1 : 0) - (q.fire ?? 0)) * Math.min(1, dt * 6);
      for (const q of dizIr.panels) q.fire = (q.fire ?? 0) + ((la ? 1 : 0) - (q.fire ?? 0)) * Math.min(1, dt * 6);
      casaIr.mat.opacity += ((la ? 1 : casaIr.palavra ? 0.3 : 0) - casaIr.mat.opacity) * Math.min(1, dt * 7);
      pequena.poe(AC.x, yTrilho(ir.z), ir.z, ir.k, t);

      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      if (!solved) poeInicio();
      ctx.chalk.clear(casaIr.mesh);
      ctx.eco.clear();
    },
    // (L3) a recusa: as seis pedras na fila, a lamparina na partida, o giz delas apagado (o do achado fica: não se erra ali)
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as cinco pedras no alto, a lamparina diante da porta
    skip() {
      poeInicio();
      const r = corre(ORDEM, { ...frases(), ...(SALA.solucao as unknown as Record<string, Frase>) }, SALA.partida);
      for (const s of r.passos) {
        const p = pedra(s.pega!);
        p.sobe = true;
        p.k = 1;
        poePedra(p);
      }
      zL = zPorta;
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
