// CAPÍTULO 6 · SALA 7 · LETRA MIÚDA (docs/cap6/puzzles.md §8; docs/cap6/planta.md; PUZZLES.md; `tools/verify_c6_letramiuda.mjs`).
// A MÁQUINA DE LEIS: um quadro com cinco leis, que a Casa lê de cima para baixo a cada puxada da alavanca, e três poços, em que ela as cumpre: portinholas, pedras, placas.
// O que uma lei fez fica para as outras e para a leitura que vem. A regra: ../leisRegra.js, a mesma do verificador.
// A terceira lei fica debaixo de uma portinhola do próprio quadro: só se lê e só se risca com ela aberta, e quem a abre e fecha são as leis das portas.
// Só se riscam duas coisas de cada vez (o dado e o eco). Enquanto a Casa lê, o quadro está parado: o que ela vai ler não se risca, e o que não leu não volta.
// A SOLUÇÃO: [o NÃO de ABRIR ... SEM FOGO, e FECHAR]; [FECHAR, e o NÃO de COLOCAR ... SEM FOGO]; [as duas de QUEBRAR]; outra vez [as duas de QUEBRAR].
// O JULGAMENTO: a argola. As três placas com pedra; senão, a recusa, e a máquina volta ao começo.
// Graybox: a arte é do cenógrafo; os textos, do narrador.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makeBrazier } from '../brazier';
import { aceita as querem, comeca, dita, umaLei, type Diz, type Faz, type Lei, type Mundo, type Riscos } from '../leisRegra';
import { semONao } from '../caladoRegra';
import { c4Mats, solido } from './c4kit';
import { stairs } from './shell';
import { alavanca, olhaPara } from './c5kit';
import { comeca6, frase, lamina, mats6, naoDeDentro, TEMA6, type LaminaDef } from './c6kit';
import { arDasLeis } from './c6som';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { C6_LEIS } from '../../story/c6textos';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 77,75 + x e y = 94 + z (src/scene/planta_cap6.json). y 0 = o chão (-138).
// `quadro` = as leis, de cima para baixo, na parede do oeste; `tampa` = a portinhola do quadro, em cima de qual lei; `pocos` = os três, e como começam.
const SALA = {
  "sala": "Letra Miúda",
  "planta": {"nivel": -138, "largura": 15.5, "comprimento": 18, "teto": 6.5},
  "caixa": {"X0": -7.75, "X1": 7.75, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [77.75, 94], "entrada": {"parede": "N", "x": 0.25, "y": 2}, "saida": {"parede": "S", "x": 0.25, "y": 0}},
  "patamar": {"rect": [-1.15, -18, 1.65, -16.4], "y": 2, "degraus": {"zLow": -13.4, "n": 8}},
  "quadro": {"rect": [-7.75, -4.95, -7.5, -0.35], "z": -2.65, "alto": 4.3, "letra": 0.46, "ys": [3.75, 3.13, 2.51, 1.89, 1.27]},
  "leis": [
    {"id": "abre", "faz": "abrir", "diz": "sem", "palavras": ["abrir", "porta", "sem", "fogo"]},
    {"id": "quebra", "faz": "quebrar", "diz": "todos", "palavras": ["quebrar", "todos", "pedra"]},
    {"id": "queima", "faz": "quebrar", "diz": "com", "palavras": ["quebrar", "pedra", "com", "fogo"]},
    {"id": "fecha", "faz": "fechar", "diz": "todos", "palavras": ["fechar", "todos", "porta"]},
    {"id": "poe", "faz": "colocar", "diz": "sem", "palavras": ["colocar", "pedra", "acima", "porta", "sem", "fogo"]}
  ],
  "tampa": {"lei": "queima", "aberta": false},
  "maquina": {"rect": [-7.75, -13.4, -6.25, -5.5], "largura": 1.7, "base": 0.95, "porta": 3.25, "placa": 1.07, "boca": 5.0},
  "pocos": [
    {"z": -6.8, "cima": true},
    {"z": -9.45, "fogo": true},
    {"z": -12.1, "cima": true}
  ],
  "alavanca": [1.6, -6.6],
  "laminas": [
    {"id": "D1", "eixo": "x", "c": 4.4, "de": -12.6, "ate": -8.8, "alto": 6.5, "palavras": ["dado", "mentir", "boato"]},
    {"id": "D2", "eixo": "x", "c": 4.4, "de": -7.4, "ate": -1.8, "alto": 6.5, "palavras": ["todos", "dizer", "ninguem", "fazer"]},
    {"id": "D3", "eixo": "z", "c": -10.7, "de": 4.47, "ate": 7.75, "alto": 6.5, "palavras": ["eu", "fazer", "ele", "mentir"]},
    {"id": "D4", "eixo": "z", "c": -4.6, "de": 4.47, "ate": 7.75, "alto": 6.5, "palavras": ["dizer", "igual", "fazer", "conf"]}
  ],
  "verga": ["todos", "placa", "com", "pedra", "seguir", "abrir", "porta", "conf"],
  "solucao": [{"abre": "n", "fecha": "x"}, {"fecha": "x", "poe": "n"}, {"quebra": "x", "queima": "x"}, {"quebra": "x", "queima": "x"}],
  "custo": {"risco": 6, "leitura": 8, "anda": 3, "tentar": 14, "pensar": 1500}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const Q = SALA.quadro;
const MQ = SALA.maquina;
const LEIS: Lei[] = SALA.leis.map((l) => ({ id: l.id, faz: l.faz as Faz, diz: l.diz as Diz }));
const PED = 0.8; // o lado da pedra
const CLAREIA = 0.4; // s: a linha clareia da primeira à última palavra, e só então a coisa acontece
const DURA = { abrir: 1.15, fechar: 0.85, quebrar: 1.15, colocar: 1.35 } as Record<Faz, number>;
const CALADA = 0.3; // (a que não é: a luz passa por ela)

const suave = (u: number) => u * u * (3 - 2 * u);
const cl = (u: number) => Math.max(0, Math.min(1, u));

export function buildC6LetraMiuda(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const M = mats6();
  const B = new Batch();
  const FUNDO = new THREE.MeshLambertMaterial({ color: 0x18181b });
  const PEDRA = new THREE.MeshLambertMaterial({ color: 0xb4b2aa, emissive: 0x1a1a1a });
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, c4Mats().slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, M.rocha, boxes, rects, X1, 0, Z0 - 0.6, X1 + 0.6, H, Z1 + 0.6); // o leste
  solido(B, M.rocha, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS8 = !!planPlace('Lá no Fundo'); // i18n-ok (chave da planta: sem a s8, o corredor acaba numa folha de pedra)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS8, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  if (!comS8) B.stone(1.5, 2.4, 0.12, M.rocha, SALA.mundo.saida.x, 1.2, Z1 + 3.05);

  // ══ O PATAMAR (-136) e os degraus, para o sul ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const zb = DEG.zLow - k * dp;
    for (const x of [PAT.x0, PAT.x1 - 0.08]) rects.push([x, zb - dp, x + 0.08, zb, ((k + 1) * PAT.y) / DEG.n]);
  }

  // ══ A MÁQUINA ══ três poços no mesmo bloco de pedra: a boca por onde a Casa põe a pedra, a portinhola, a placa; e a bacia do fogo, acesa num só
  const [mx0, mz0, mx1, mz1] = MQ.rect;
  const meio = MQ.largura / 2;
  const muros = [mz1, ...SALA.pocos.flatMap((p) => [p.z + meio, p.z - meio]), mz0];
  for (let i = 0; i < muros.length; i += 2) B.stone(mx1 - mx0, H, muros[i] - muros[i + 1], M.lamina, (mx0 + mx1) / 2, H / 2, (muros[i] + muros[i + 1]) / 2);
  B.stone(mx1 - mx0, MQ.base, mz1 - mz0, M.lamina, (mx0 + mx1) / 2, MQ.base / 2, (mz0 + mz1) / 2);
  B.stone(mx1 - mx0, H - MQ.boca, mz1 - mz0, M.lamina, (mx0 + mx1) / 2, (H + MQ.boca) / 2, (mz0 + mz1) / 2);
  boxes.push({ min: V(mx0, 0, mz0), max: V(mx1, H, mz1) }); // (a grade é um sólido só: nem o dado nem a mão entram)
  rects.push([mx0, mz0, mx1, mz1]);
  for (const p of SALA.pocos) {
    for (let k = 1; k < 5; k++) B.stone(0.03, MQ.boca - MQ.base, 0.03, M.ferro, mx1 - 0.04, (MQ.boca + MQ.base) / 2, p.z - meio + (k * MQ.largura) / 5);
    B.stone(0.05, 0.05, MQ.largura, M.ferro, mx1 - 0.04, 2.3, p.z);
    B.stone(0.04, MQ.boca - MQ.base, MQ.largura, FUNDO, mx0 + 0.02, (MQ.boca + MQ.base) / 2, p.z);
  }

  // ══ O QUADRO ══
  solido(B, M.lamina, boxes, rects, Q.rect[0], 0.8, Q.rect[1], Q.rect[2], Q.alto, Q.rect[3]);
  rects.push([Q.rect[0], Q.rect[1], Q.rect[2], Q.rect[3]]);
  const linhas = SALA.leis.map((l, i) => kit.inscribe({ words: l.palavras, x: Q.rect[2] + 0.014, y: Q.ys[i], z: Q.z, nx: 1, nz: 0, size: Q.letra, age: 0.06, seed: 6900 + i }));
  // a frase da porta
  kit.inscribe({ words: SALA.verga, x: SALA.mundo.saida.x, y: 3.5, z: Z1 - 0.03, nx: 0, nz: -1, size: 0.42, age: 0.05, seed: 6950 });
  B.flush(kit);
  const alav = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], -1);
  const bacias = SALA.pocos.map((p) => makeBrazier(kit, ctx, mx0 + 0.42, p.z + 0.52, !!p.fogo, 0.5, MQ.base, 0.8, 0.5));
  kit.bake();

  // ══ AS PORTINHOLAS ══ duas folhas que se afastam para os lados e se juntam no meio (ABRIR e FECHAR são os mesmos dois riscos, longe e perto)
  const solto = <T extends THREE.Object3D>(o: T): T => {
    o.userData.noPlan = o.userData.noCollide = true;
    kit.group.add(o);
    return o;
  };
  interface Porta {
    folhas: THREE.Mesh[];
    z: number;
    larg: number;
    k: number; // 0 fechada … 1 aberta
    quer: number;
  }
  const portinhola = (x: number, y: number, z: number, larg: number, fundo: number, alto: number): Porta => {
    const folhas = [1, -1].map((s) => {
      const f = solto(new THREE.Mesh(new THREE.BoxGeometry(fundo, alto, larg / 2 - 0.015), M.ferro));
      f.position.set(x, y, z + (s * larg) / 4);
      f.castShadow = true;
      return f;
    });
    return { folhas, z, larg, k: 0, quer: 0 };
  };
  const portas = SALA.pocos.map((p) => portinhola((mx0 + mx1) / 2 - 0.05, MQ.porta, p.z, MQ.largura, mx1 - mx0 - 0.2, 0.16));
  const iTampa = LEIS.findIndex((l) => l.id === SALA.tampa.lei);
  const tampa = portinhola(Q.rect[2] + 0.07, Q.ys[iTampa], Q.z, Q.rect[3] - Q.rect[1], 0.08, 0.6);
  // a luz da leitura: uma faixa atrás das palavras, da primeira à última (debaixo da portinhola fechada, sai pelas frestas)
  const LF = Q.rect[3] - Q.rect[1] - 0.3;
  const faixas = SALA.leis.map((_, i) => {
    const m = solto(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.66).rotateY(Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: 0xffe6b4, transparent: true, opacity: 0, depthWrite: false })));
    m.position.set(Q.rect[2] + 0.007, Q.ys[i], Q.z + LF / 2);
    return m;
  });
  const poePorta = (p: Porta) => p.folhas.forEach((f, i) => (f.position.z = p.z + (i ? -1 : 1) * (p.larg / 4 + (p.k * p.larg) / 2)));

  // ══ AS PLACAS E AS PEDRAS ══
  const placas = SALA.pocos.map((p) => {
    const m = solto(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 1.0), M.lamina));
    m.position.set(mx1 - 0.62, MQ.placa, p.z - 0.28);
    return m;
  });
  interface Pedra {
    g: THREE.Group;
    a: THREE.Mesh;
    b: THREE.Mesh;
    racha: THREE.Mesh;
  }
  // a racha em degrau (três riscos, como no glifo) corta a pedra em duas
  const rachaG = (() => {
    const s = new THREE.Shape();
    const e = 0.035;
    const p: [number, number][] = [[-0.12, PED / 2], [-0.12, 0.13], [0.0, 0.13], [0.0, -0.13], [0.12, -0.13], [0.12, -PED / 2]];
    p.forEach(([a, b], i) => (i ? s.lineTo(a - e, b - (i > 0 && i < 5 ? e : 0)) : s.moveTo(a - e, b)));
    [...p].reverse().forEach(([a, b], i) => s.lineTo(a + e, b + (i > 0 && i < 5 ? e : 0)));
    return new THREE.ShapeGeometry(s).rotateY(Math.PI / 2);
  })();
  const escuro = new THREE.MeshBasicMaterial({ color: 0x050506, side: THREE.DoubleSide });
  const pedra = (): Pedra => {
    const g = solto(new THREE.Group());
    const meia = (s: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(PED, PED, PED / 2), PEDRA);
      m.position.z = (s * PED) / 4;
      m.castShadow = true;
      g.add(m);
      return m;
    };
    const a = meia(1);
    const b = meia(-1);
    const racha = new THREE.Mesh(rachaG, escuro);
    racha.position.x = PED / 2 + 0.006;
    g.add(racha);
    racha.visible = false;
    g.visible = false;
    return { g, a, b, racha };
  };
  const px = mx1 - 0.62;
  const yCima = MQ.porta + 0.08 + PED / 2;
  const yPlaca = MQ.placa + 0.06 + PED / 2;
  const pedras = SALA.pocos.map((p) => {
    const cima = pedra();
    const placa = pedra();
    cima.g.position.set(px, yCima, p.z - 0.28);
    placa.g.position.set(px, yPlaca, p.z - 0.28);
    return { cima, placa, z: p.z - 0.28 };
  });

  // ══ O ESTADO, E O QUE SE MOVE ══
  let mundo: Mundo = comeca(SALA);
  let solved = false;
  let doorK = 0;
  let anim: { t: number; d: number; f: (u: number) => void; fim?: () => void }[] = [];
  const move = (atraso: number, d: number, f: (u: number) => void, fim?: () => void) => anim.push({ t: -atraso, d, f, fim });
  // (docs/cap6/som.md: as chaves `lei...` de audioCap6.ts)
  const soa = (s: string, z: number, x = px, y = 2.2) => {
    if (ctx.here()) ctx.sfx('cap6', s, V(x, y, z));
  };
  const inteira = (p: Pedra, on: boolean) => {
    p.g.visible = on;
    p.a.position.set(0, 0, PED / 4);
    p.b.position.set(0, 0, -PED / 4);
    p.a.scale.setScalar(1);
    p.b.scale.setScalar(1);
    p.racha.visible = false;
  };
  const poe = () => {
    anim = [];
    mundo.pocos.forEach((p, i) => {
      portas[i].k = portas[i].quer = p.porta ? 1 : 0;
      poePorta(portas[i]);
      const q = pedras[i];
      q.cima.g.position.set(px, yCima, q.z);
      q.placa.g.position.set(px, yPlaca, q.z);
      inteira(q.cima, p.cima);
      inteira(q.placa, p.placa);
      placas[i].position.y = MQ.placa - (p.placa ? 0.05 : 0);
    });
    tampa.k = tampa.quer = mundo.tampa ? 1 : 0;
    poePorta(tampa);
  };
  poe();
  const quebra = (p: Pedra, z: number) => {
    p.racha.visible = true;
    soa('leiQuebra', z);
    move(0.4, 0.55, (u) => {
      const k = suave(u);
      p.racha.visible = false;
      p.a.position.set(0, -0.25 * k, PED / 4 + 0.35 * k);
      p.b.position.set(0, -0.25 * k, -PED / 4 - 0.35 * k);
      p.a.scale.setScalar(1 - k);
      p.b.scale.setScalar(1 - k);
    }, () => inteira(p, false));
  };
  // a pedra cai pela portinhola aberta; se a placa já tem uma, a que chega rola para a vala
  const larga = (i: number, atraso: number, havia: boolean) => {
    const q = pedras[i];
    move(atraso, 0.5, (u) => (q.cima.g.position.y = yCima + (yPlaca + (havia ? PED : 0) - yCima) * u * u), () => {
      soa(havia ? 'leiRola' : 'leiNaPlaca', q.z);
      if (!havia) {
        inteira(q.cima, false);
        q.cima.g.position.y = yCima;
        inteira(q.placa, true);
        placas[i].position.y = MQ.placa - 0.05;
        return;
      }
      move(0, 0.45, (u) => {
        q.cima.g.position.x = px - 0.7 * u;
        q.cima.g.position.y = yPlaca + PED * (1 - u * u);
        q.cima.g.scale.setScalar(1 - 0.6 * u);
      }, () => {
        q.cima.g.scale.setScalar(1);
        q.cima.g.position.set(px, yCima, q.z);
        inteira(q.cima, false);
      });
    });
  };
  // a Casa cumpre a lei `i`: o mundo muda já, e o que se vê vai atrás
  const cumpre = (lei: Lei, riscos: Riscos) => {
    const antes = mundo;
    mundo = umaLei(lei, riscos, antes);
    let k = 0;
    mundo.pocos.forEach((p, i) => {
      const a = antes.pocos[i];
      const z = pedras[i].z;
      const chega = lei.faz === 'colocar' && !a.cima && vale(lei, riscos, p.fogo);
      if (p.porta !== a.porta) {
        const at = 0.12 * k++;
        move(at, 0.01, () => {
          portas[i].quer = p.porta ? 1 : 0;
        }, () => soa(`${p.porta ? 'leiAbre' : 'leiFecha'}_${i}`, z)); // (batem uma depois da outra)
        if (p.porta && a.cima) larga(i, at + 0.18, a.placa);
      }
      if (lei.faz === 'quebrar') {
        if (a.cima && !p.cima) quebra(pedras[i].cima, z);
        if (a.placa && !p.placa) {
          quebra(pedras[i].placa, z);
          move(0.4, 0.3, (u) => (placas[i].position.y = MQ.placa - 0.05 * (1 - u)));
        }
      }
      if (chega) {
        const q = pedras[i].cima;
        const at = 0.12 * k++;
        q.g.position.set(mx0 + 0.3, yCima + 0.5, z);
        move(at, 0.01, () => {
          inteira(q, true);
        }, () => soa('leiVem', z));
        move(at, 0.45, (u) => q.g.position.set(mx0 + 0.3 + (px - mx0 - 0.3) * suave(u), yCima + 0.5 * (1 - u * u), z));
        if (a.porta) larga(i, at + 0.45, a.placa);
        else move(at + 0.45, 0.01, () => {}, () => soa('leiNaPorta', z));
      }
    });
    if (mundo.tampa !== antes.tampa) {
      tampa.quer = mundo.tampa ? 1 : 0;
      soa(mundo.tampa ? 'leiAbre_3' : 'leiFecha_3', Q.z, Q.rect[2], Q.ys[iTampa]);
    }
  };
  const vale = (lei: Lei, riscos: Riscos, fogo: boolean) => {
    const d = dita(lei, riscos);
    return d === 'todos' || (d !== null && (d === 'com') === fogo);
  };

  // ══ A LEITURA ══ `lendo` = em que linha, há quanto tempo, e o que não estava dito quando ela começou
  let lendo: { i: number; t: number; fez: boolean; riscos: Riscos } | null = null;
  let leituras = 0;
  let viuUma = false;
  let puxada = 0;
  const brilho = SALA.leis.map(() => 0);
  const acesa = SALA.leis.map(() => false);
  const riscosAgora = (): Riscos => Object.fromEntries(LEIS.map((l) => [l.id, ctx.nao.naoE(l.id) ? 'x' : ctx.nao.naoE(`${l.id}.nao`) ? 'n' : undefined])); // i18n-ok (um id)
  const comecaLer = () => {
    if (lendo) return;
    lendo = { i: 0, t: 0, fez: false, riscos: riscosAgora() };
    puxada = 0.8;
  };
  const le = (dt: number) => {
    if (!lendo) return;
    lendo.t += dt;
    const lei = LEIS[lendo.i];
    const muda = !dita(lei, lendo.riscos);
    if (lendo.t <= dt) soa(`${muda ? 'leiMuda' : 'leiLe'}_${lendo.i}`, Q.z, Q.rect[2], Q.ys[lendo.i]);
    if (!muda && !lendo.fez && lendo.t >= CLAREIA) {
      lendo.fez = true;
      cumpre(lei, lendo.riscos);
    }
    if (lendo.t < (muda ? CALADA : CLAREIA + DURA[lei.faz])) return;
    lendo = lendo.i + 1 < LEIS.length ? { ...lendo, i: lendo.i + 1, t: 0, fez: false } : null;
    if (!lendo) {
      leituras++;
      acesa.fill(false);
    }
  };

  // ══ O QUE SE RISCA ══ cada lei, e o NÃO de dentro das duas que o têm. Enquanto a Casa lê, a que ela vai cumprir faz o dado quicar, e a que não era só volta no fim
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 6920 + i * 20));
  boxes.push(...laminas.map((l) => l.box));
  const RISC: Riscavel[] = [];
  linhas.forEach((ins, i) => {
    const id = LEIS[i].id;
    const f = frase(kit, id, ins);
    f.alvo = ins.panels[0].mesh.position.clone();
    const seLe = () => i !== iTampa || tampa.k > 0.6 || ctx.nao.naoE(id);
    f.ativo = seLe;
    const duas: Riscavel[] = [f];
    const p = ins.panels.findIndex((q) => q.id && semONao(q.id));
    if (p >= 0) {
      const nao = naoDeDentro(`${id}.nao`, ins, p, f.corpo!()[0]); // i18n-ok (um id)
      nao.ativo = () => !ctx.nao.naoE(id) || ctx.nao.riscada(nao.id);
      duas.unshift(nao);
    }
    for (const r of duas) {
      Object.defineProperty(r, 'confirmado', { get: () => !!lendo });
      r.solido = [r.caixa]; // (ninguém cabe ali: serve para ela esperar pelo fim da leitura)
      r.semPontos = true;
      r.ocupado = () => !!lendo;
    }
    RISC.push(...duas);
  });
  RISC.push(...laminas.flatMap((l) => (l.risc ? [l.risc] : [])));

  // ══ A LUZ ══
  for (const [x, y, z, k] of [[-4.6, 5.2, -2.7, 12], [-4.9, 3.4, -6.8, 6], [-4.9, 3.4, -9.45, 6], [-4.9, 3.4, -12.1, 6], [1.4, 4.6, -4, 11], [1.4, 4.6, -10, 10], [0.4, 5, -15.6, 9], [6, 4.4, -7.6, 8], [6, 4.4, -2.4, 7], [6, 4.4, -14, 7]]) kit.light(x, y, z, 0xe6e4de, k).shadow = false;

  const groundY = (x: number, z: number) => {
    if (x < PAT.x0 || x > PAT.x1 || z >= DEG.zLow) return 0;
    return z <= PAT.z1 ? PAT.y : Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  const volta = () => {
    lendo = null;
    acesa.fill(false);
    mundo = comeca(SALA);
    poe();
  };
  const mostra = (m: Mundo) => ({ pocos: m.pocos.map((p) => ({ ...p })), tampa: m.tampa });
  const estado = () => ({ mundo: mostra(mundo), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6letraAlvos = () => Object.fromEntries(RISC.filter((r) => r.alvo).map((r) => [r.id, r.alvo!.toArray()]));
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6letra = () => ({ ...estado(), lendo: lendo && { i: lendo.i, riscos: lendo.riscos }, leituras, riscos: riscosAgora(), aceita: querem(mundo), porta: doorK, SALA });

  return {
    chapter: 6,
    name: 'Letra Miúda', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C6_LEIS.legenda,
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
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: arDasLeis(SALA.pocos.map((p) => p.z), px, () => !lendo),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: (_p, face) => face === 6 },
    interactables: [
      {
        pos: V(SALA.alavanca[0], 1, SALA.alavanca[1]),
        r: 1.7,
        label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
        enabled: () => !lendo && !solved,
        use: () => {
          if (lendo || solved || ctx.dark() > 0) return;
          viuUma = true;
          comecaLer();
          soa('leiPuxa', SALA.alavanca[1], SALA.alavanca[0], 1);
        },
      },
      {
        pos: V(SALA.mundo.saida.x, 1.3, Z1),
        r: 1.8,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && !lendo && olhaPara(ctx, 0, 1),
        use: () => {
          if (solved || lendo || ctx.dark() > 0) return;
          if (querem(mundo)) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...laminas.flatMap((l) => l.rects()), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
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
      for (const b of bacias) b.update(t);
      if (ctx.dark() <= 0) {
        // (a primeira leitura a Casa faz sozinha, quando ele chega ao chão com a máquina à vista: o mundo acaba como estava)
        if (!viuUma && !solved && ctx.here() && ctx.feetY() < 0.3 && ctx.nao.dado === null && ctx.nao.eco === null) {
          viuUma = true;
          comecaLer();
        }
        le(dt);
      }
      puxada = Math.max(0, puxada - dt);
      alav.anda(puxada > 0, dt);
      const vivos = anim;
      anim = [];
      for (const a of vivos) {
        a.t += dt;
        if (a.t >= 0) a.f(cl(a.t / a.d));
        if (a.t < a.d) anim.push(a);
        else a.fim?.();
      }
      for (const p of [...portas, tampa])
        if (p.k !== p.quer) {
          p.k = p.quer > p.k ? Math.min(p.quer, p.k + dt / 0.3) : Math.max(p.quer, p.k - dt / 0.14);
          poePorta(p);
        }
      // a linha que a Casa lê clareia, palavra por palavra; as já lidas ficam a meio até o fim
      faixas.forEach((_, i) => {
        const agora = lendo?.i === i && !!dita(LEIS[i], lendo.riscos);
        if (agora) acesa[i] = true;
        brilho[i] += ((agora ? 1 : acesa[i] ? 0.25 : 0) - brilho[i]) * Math.min(1, dt * (agora ? 14 : 5));
        const f = faixas[i];
        if (agora) f.scale.z = Math.max(0.01, LF * cl(lendo!.t / CLAREIA));
        (f.material as THREE.MeshBasicMaterial).opacity = 0.32 * brilho[i];
      });
      for (const l of laminas) l.anda(dt);
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      volta();
    },
    recomecar() {
      if (!solved) volta();
    },
    estado,
    skip() {
      solved = viuUma = true;
      lendo = null;
      mundo = { pocos: SALA.pocos.map((p) => ({ porta: false, cima: false, placa: true, fogo: !!p.fogo })), tampa: false };
      poe();
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
