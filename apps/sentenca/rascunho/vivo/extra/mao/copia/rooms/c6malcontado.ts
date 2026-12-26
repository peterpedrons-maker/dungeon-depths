// CAPÍTULO 6 · SALA 10 · MAL CONTADO (na tela «Cemitério de Elefantes»; docs/cap6/puzzles.md §11; docs/cap6/planta.md; PUZZLES.md; `tools/verify_c6_malcontado.mjs`).
// A CORRENTE DA CASA: um sino que toca sozinho e dois rastros do ENTÃO, ligados desde sempre (`Room.rastrosDaCasa`, engine/entao.ts). A luz corre por eles e, em cada
// placa, um braço leva uma pedra de um cocho para outro, ou para o campo. Não se refaz, não se acrescenta: só se corta (o NÃO num trecho; com o eco, dois cortes).
// Cada cocho tem escrito quantas pedras há nele. É mentira: a máquina passa sempre do ponto. A porta quer que os quatro digam a verdade.
// Cai «acrescentar resolve»: o que falta num cocho só vem do que se deixa correr, e cada corrida traz junto o que não se quer. Um braço num cocho vazio não faz mal.
// A SOLUÇÃO: primeiro o rastro do oeste (uma vez até a 2ª placa, uma vez inteiro), com o do leste cortado; depois o do leste (duas vezes só a 1ª placa, uma vez inteiro).
// Quando não sobra pedra nenhuma, a Casa torna a encher: a máquina se vê trabalhar quantas vezes se quiser. O JULGAMENTO: a argola.
// O CAMPO DOS DADOS DE PEDRA fica ao norte da passarela. A arte está em c6malcontadoArte.ts (docs/cap6/arte.md); os textos são do narrador.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makeEco } from '../ecos';
import { aceita as querem, comeca, leva, vazia, type Braco } from '../contaRegra';
import { solido } from './c4kit';
import { olhaPara } from './c5kit';
import { pelaPorta } from './c6corte';
import { corredor6, emCinza, noQuadro, pecasEmCinza } from './c6arte';
import { bracosS10, caixaS10, calhaS10, campoS10, comecaS10, correnteS10, pesoS10, saidaS10 } from './c6malcontadoArte';
import { Malha } from './c5quasesemsomArte';
import { comeca6, frase, lamina, TEMA6, type LaminaDef } from './c6kit';
import { arDoCampo, daMaquina, oPeso } from './c6som';
import type { Box, Ctx, Parada, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 66 + x e y = 140 + z (src/scene/planta_cap6.json). y 0 = o chão (-142).
// `cochos` = quantas pedras `tem` no começo e quantas `diz`; `bracos` = de onde e para onde (os cochos por índice; -1 = o campo); `rastros` = a ordem da luz.
const SALA = {
  "sala": "Mal Contado",
  "planta": {"nivel": -142, "largura": 16, "comprimento": 18, "teto": 16},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [66, 140], "entrada": {"parede": "L", "z": -10, "y": 1}, "saida": {"parede": "O", "z": -15, "y": 0}},
  "passarela": {"rect": [-5.4, -10.8, 8, -9.0], "y": 1, "degraus": {"x0": -6.6, "n": 5}},
  "muro": [-6.4, -18, -6.2, -10.8],
  "campo": [-6.2, -18, 8, -10.9],
  "cochos": [
    {"p": [-5.6, -6.4], "alto": 1.1, "tem": 4, "diz": 1},
    {"p": [5.6, -6.4], "alto": 0.95, "tem": 1, "diz": 1},
    {"p": [1.9, -6.4], "alto": 0.8, "tem": 3, "diz": 2},
    {"p": [-1.9, -6.4], "alto": 0.65, "tem": 0, "diz": 3}
  ],
  "cocho": 1.1,
  "bracos": [
    {"id": "a1", "de": 2, "para": 3, "p": [1.9, -4.4]},
    {"id": "a2", "de": 1, "para": -1, "p": [4.7, -4.4]},
    {"id": "a3", "de": 1, "para": 2, "p": [6.9, -4.4]},
    {"id": "b1", "de": 3, "para": -1, "p": [-1.9, -4.4]},
    {"id": "b2", "de": 0, "para": 1, "p": [-4.8, -4.4]},
    {"id": "b3", "de": 0, "para": 2, "p": [-7.0, -4.4]}
  ],
  "sino": {"p": [0.5, -1.5], "cada": 12, "primeira": 12, "peso": [0.5, -0.45]},
  "marcos": [{"id": "ma", "p": [1.9, -1.5]}, {"id": "mb", "p": [-1.9, -1.5]}],
  "rastros": [["S", "ma", "a1", "a2", "a3"], ["S", "mb", "b1", "b2", "b3"]],
  "laminas": [
    {"id": "v1", "eixo": "x", "c": 7.4, "de": -3.2, "ate": -0.6, "alto": 6, "tamanho": 0.42, "vao": 0.15, "palavras": ["eu", "fazer", "dado", "mem"]},
    {"id": "v2", "eixo": "x", "c": -7.4, "de": -3.2, "ate": -0.6, "alto": 6, "tamanho": 0.42, "vao": 0.15, "palavras": ["medo", "ir", "agora", "boato"]},
    {"id": "v3", "eixo": "z", "c": -0.35, "de": -5.6, "ate": -2.0, "alto": 6, "tamanho": 0.42, "vao": 0.15, "palavras": ["fogo", "ir", "escuro", "vir", "conf"]}
  ],
  "dados": [[-3.6, -14.6, 3.2, 0.5, 0.35], [1.4, -15.6, 3.8, -0.4, 0.2], [5.7, -13.4, 2.6, 0.9, -0.3], [0.2, -12.4, 1.8, 0.2, 0.5], [6.4, -16.6, 2.2, -0.7, 0.4], [-5.0, -12.0, 1.4, 1.2, -0.2]],
  "ecos": [[-4.2, -10.35, 0], [2.7, -10.35, 0], [-7.0, -16.9, -1.57]],
  "verga": ["n4", "dizer", "verdade", "seguir", "abrir", "porta", "conf"],
  "custo": {"batida": 12, "corte": 5, "recomeca": 20, "tentar": 14, "pensar": 1500}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAS = { x0: SALA.passarela.rect[0], z0: SALA.passarela.rect[1], x1: SALA.passarela.rect[2], z1: SALA.passarela.rect[3], y: SALA.passarela.y };
const DEG = SALA.passarela.degraus;
const BR = SALA.bracos as (Braco & { p: number[] })[];
const PEDRA_R = 0.13;
const CANO = 0.72; // (a calha que vai para o campo sai pelo lado do cocho: não passa na frente do que ele diz)
const cl = (v: number) => Math.max(0, Math.min(1, v));
const suave = (u: number) => u * u * (3 - 2 * u);
// um cubo torto, para o dado bater nele: fatias retas, cada uma do tamanho do que há do cubo nela
function cheias(m: THREE.Mesh, l: number): Box[] {
  m.updateMatrix();
  const inv = m.matrix.clone().invert();
  const b = new THREE.Box3().setFromBufferAttribute(m.geometry.getAttribute('position') as THREE.BufferAttribute).applyMatrix4(m.matrix);
  const [NX, NY, NZ, SUB] = [6, 5, 40, 4];
  const p = new THREE.Vector3();
  const out: Box[] = [];
  const y0 = Math.max(0, b.min.y);
  const [dx, dy, dz] = [(b.max.x - b.min.x) / NX, (b.max.y - y0) / NY, (b.max.z - b.min.z) / NZ];
  for (let i = 0; i < NX; i++)
    for (let j = 0; j < NY; j++) {
      let [z0, z1] = [Infinity, -Infinity];
      for (let u = 0; u <= SUB; u++)
        for (let v = 0; v <= SUB; v++)
          for (let k = 0; k <= NZ; k++) {
            const z = b.min.z + k * dz;
            p.set(b.min.x + (i + u / SUB) * dx, y0 + (j + v / SUB) * dy, z).applyMatrix4(inv);
            if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) <= l / 2 + 0.03) [z0, z1] = [Math.min(z0, z), Math.max(z1, z)];
          }
      if (z1 > z0) out.push({ min: new THREE.Vector3(b.min.x + i * dx, y0 + j * dy, z0), max: new THREE.Vector3(b.min.x + (i + 1) * dx, y0 + (j + 1) * dy, z1) });
    }
  return out;
}

export function buildC6MalContado(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS10(SALA);
  const M = { rocha: A.rocha };
  kit.slab = kit.stone = A.degrau;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  // o norte: para quem anda e para o dado, uma parede só; do lado do campo ela são três pilares, e o campo segue (a arte)
  boxes.push({ min: V(X0 - 0.6, 0, Z0 - 0.6), max: V(X1 + 0.6, H, Z0) });
  rects.push([X0 - 0.6, Z0 - 0.6, X1 + 0.6, Z0, H]);
  B.stone(SALA.muro[2] - X0 + 0.6, H, 0.6, M.rocha, (X0 - 0.6 + SALA.muro[2]) / 2, H / 2, Z0 - 0.3);
  B.stone(X1 + 0.6 - SALA.muro[2], H - 9.5, 0.6, M.rocha, (X1 + 0.6 + SALA.muro[2]) / 2, (H + 9.5) / 2, Z0 - 0.3);
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.rocha, boxes, [], X1, 0, Z0, X1 + 0.45, PAS.y, Z1); // o pé da parede da entrada
  rects.push([X1, Z0, X1 + 0.45, PAS.z0, PAS.y], [X1, PAS.z1, X1 + 0.45, Z1, PAS.y]);
  const dantes = kit.group.children.length;
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAS.y, h: H - PAS.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS11 = !!planPlace('Pescoço Duro'); // i18n-ok (chave da planta: sem a s11, o corredor acaba numa folha de pedra)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS11, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  pecasEmCinza(kit.group.children.slice(dantes), 0.8, 0.4);

  // ══ A PASSARELA (-141) ══ da entrada, por cima da borda do campo, até os degraus do oeste; a mureta do lado do campo
  solido(B, kit.slab, boxes, rects, PAS.x0, 0, PAS.z0, PAS.x1, PAS.y, PAS.z1);
  const passo = (PAS.x0 - DEG.x0) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const y = ((k + 1) * PAS.y) / DEG.n;
    const x = DEG.x0 + k * passo;
    solido(B, kit.slab, boxes, [], x, 0, PAS.z0, x + passo, y, PAS.z1);
    for (const z of [PAS.z0, PAS.z1 - 0.08]) rects.push([x, z, x + passo, z + 0.08, y]);
  }
  solido(B, M.rocha, boxes, [], PAS.x0, PAS.y, PAS.z0, PAS.x1, PAS.y + 0.5, PAS.z0 + 0.14);
  rects.push([PAS.x0, PAS.z0, PAS.x1, PAS.z0 + 0.14, PAS.y + 1.8]);
  solido(B, M.rocha, boxes, rects, SALA.muro[0], 0, SALA.muro[1], SALA.muro[2], 1.5, SALA.muro[3]);
  rects.push([SALA.campo[0], SALA.campo[1], SALA.campo[2], SALA.campo[3], 3]); // (ninguém desce ao campo)

  // ══ O CAMPO DOS DADOS DE PEDRA ══ aqui, só o que o dado sente: um cubo cada um (a pedra que se vê, campoS10, cabe nele)
  for (const [x, z, l, ry, rz] of SALA.dados) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(l, l, l));
    d.position.set(x, l * 0.34, z);
    d.rotation.set(rz * 0.6, ry, rz);
    boxes.push(...cheias(d, l));
  }

  // ══ OS COCHOS ══ em cima de um pé cada um, do mais alto ao mais baixo; no pé, do lado da passarela, o que ele diz
  const L = SALA.cocho / 2;
  const falas = SALA.cochos.map((c, i) => {
    const [x, z] = c.p;
    solido(B, A.cocho, boxes, rects, x - L, 0, z - L, x + L, c.alto, z + L);
    return kit.inscribe({ words: [`n${c.diz}`, 'pedra'], x, y: Math.min(0.52, c.alto - 0.24), z: z - L - 0.014, nx: 0, nz: -1, size: 0.4, age: 0.06, seed: 7400 + i }); // i18n-ok (um id)
  });
  // as calhas de pedra: por onde cada braço leva a pedra (do lado da corrente; as que vão ao campo saem por trás, por baixo da passarela)
  const rota = (b: Braco & { p: number[] }): THREE.Vector3[] => {
    const a = SALA.cochos[b.de];
    if (b.para < 0) return [V(a.p[0], a.alto + 0.2, a.p[1]), V(a.p[0] + CANO, a.alto + 0.02, a.p[1] - L + 0.1), V(a.p[0] + CANO, 0.45, PAS.z1 + 0.1), V(a.p[0] + CANO, 0.2, SALA.campo[3] - 0.5)];
    const c = SALA.cochos[b.para];
    const z = a.p[1] + L + (b.id === 'b2' ? 0.42 : 0.16);
    const s = Math.sign(c.p[0] - a.p[0]);
    return [V(a.p[0], a.alto + 0.2, a.p[1]), V(a.p[0] + s * 0.2, a.alto + 0.06, z), V(c.p[0] - s * 0.2, c.alto + 0.1, z), V(c.p[0], c.alto + 0.2, c.p[1])];
  };
  const rotas = BR.map(rota);
  const calhas = new Malha(7540);
  BR.forEach((b, i) => {
    const [, p, q] = rotas[i];
    const m = p.clone().add(q).multiplyScalar(0.5);
    const deitada = b.para >= 0;
    calhaS10(calhas, p, q, deitada ? 0.24 : 0.26, PEDRA_R + 0.01);
    // (inclinada: o dado bate nela aos pedaços)
    for (let k = 0; k < 10; k++) {
      const [a, e] = [p.clone().lerp(q, k / 10), p.clone().lerp(q, (k + 1) / 10)];
      const y = [Math.min(a.y, e.y) - PEDRA_R - 0.07, Math.max(a.y, e.y) - PEDRA_R + 0.01];
      boxes.push(deitada ? { min: V(Math.min(a.x, e.x), y[0], m.z - 0.11), max: V(Math.max(a.x, e.x), y[1], m.z + 0.11) } : { min: V(m.x - 0.12, y[0], Math.min(a.z, e.z)), max: V(m.x + 0.12, y[1], Math.max(a.z, e.z)) });
    }
    rects.push(deitada ? [Math.min(p.x, q.x), m.z - 0.12, Math.max(p.x, q.x), m.z + 0.12, 1.2] : [m.x - 0.13, PAS.z1, m.x + 0.13, p.z, 1.2]);
  });

  // ══ O SINO DA CASA ══ um peso que desce pela coluna, devagar (o relógio que se vê), bate na placa e torna a subir
  const [sx, sz] = SALA.sino.p;
  const [px, pz] = SALA.sino.peso;
  solido(B, M.rocha, boxes, rects, px - 0.3, 0, pz - 0.15, px + 0.3, 4.6, pz + 0.3);
  // a frase da porta
  const verga = kit.inscribe({ words: SALA.verga, x: X0 + 0.03, y: 3.3, z: SALA.mundo.saida.z, nx: 1, nz: 0, size: 0.42, age: 0.05, seed: 7450 });
  for (const q of verga.panels) emCinza(q.mat, 1.5);
  A.U.daFrase(verga, { forca: 2.6, alcance: 3.6 });
  B.flush(kit);
  kit.bake();
  caixaS10(kit, A, SALA);
  campoS10(kit, A, SALA);
  const bracos = bracosS10(kit, A, SALA);
  const fim = comS11 ? null : saidaS10(kit, A, SALA);
  if (fim) fim.visible = false;

  const solto = <T extends THREE.Object3D>(o: T): T => {
    o.userData.noPlan = o.userData.noCollide = true;
    kit.group.add(o);
    return o;
  };
  solto(calhas.malha(A.pecas));
  const peso = solto(new THREE.Mesh(pesoS10(), A.peso));
  const corrente = solto(new THREE.Mesh(correnteS10(4.2), A.ferro));
  const ELO = corrente.geometry.attributes.position.count / Math.round(4.2 / 0.09);
  // as pedras: as que estão nos cochos, e as que vão a caminho
  const pedraM = emCinza(new THREE.MeshLambertMaterial({ color: 0xc9c6bb, emissive: 0x3a3a38, flatShading: true }), 1.6, 0.75);
  const pedraG = new THREE.DodecahedronGeometry(PEDRA_R, 1);
  const MAX = 7;
  const lugar = (i: number, k: number) => {
    const c = SALA.cochos[i];
    // (duas fileiras de três, e a sétima em cima: contam-se de longe)
    return k < 6 ? V(c.p[0] + ((k % 3) - 1) * 0.31, c.alto + PEDRA_R + 0.01, c.p[1] + (k < 3 ? 0.17 : -0.17)) : V(c.p[0], c.alto + PEDRA_R * 2.6, c.p[1]);
  };
  const nosCochos = SALA.cochos.map((_, i) =>
    Array.from({ length: MAX }, (_, k) => {
      const m = new THREE.Object3D();
      m.position.copy(lugar(i, k));
      m.rotation.set(k, i, k * 2);
      return m;
    }),
  );
  const viajam: { m: THREE.Object3D; r: THREE.Vector3[]; t: number; d: number; para: number }[] = [];
  const reserva = Array.from({ length: 10 }, () => {
    const m = new THREE.Object3D();
    m.visible = false;
    return m;
  });
  // (todas num desenho só)
  const TODAS = [...nosCochos.flat(), ...reserva];
  const pedras = solto(new THREE.InstancedMesh(pedraG, pedraM, TODAS.length));
  pedras.frustumCulled = false;
  const NADA = new THREE.Matrix4().makeScale(0, 0, 0);
  const assenta = () => {
    TODAS.forEach((m, i) => {
      if (m.visible) m.updateMatrix();
      pedras.setMatrixAt(i, m.visible ? m.matrix : NADA);
    });
    pedras.instanceMatrix.needsUpdate = true;
  };

  // ══ O ESTADO ══ `conta` muda na hora em que a luz chega; a pedra que se vê vai atrás
  let conta = comeca(SALA);
  let solved = false;
  let doorK = 0;
  let falta = SALA.sino.primeira; // (s até a próxima batida)
  let batidas = 0;
  let enche = -1; // (a Casa torna a encher)
  let suja = true;
  const poe = () => {
    conta.forEach((n, i) => nosCochos[i].forEach((m, k) => (m.visible = k < n - viajam.filter((v) => v.para === i).length)));
    suja = true;
  };
  poe();
  const age = (b: Braco & { p: number[] }, i: number) => {
    const n = leva(b, conta);
    if (!solved) bracos.age(i);
    if (!n && !solved) ctx.sfx('lugar4', 'c6contaNada', V(b.p[0], 0, b.p[1]));
    if (!n || solved) return;
    conta = n;
    const m = reserva.find((q) => !q.visible);
    if (m) {
      m.visible = true;
      m.position.copy(rotas[i][0]);
      viajam.push({ m, r: rotas[i], t: 0, d: b.para < 0 ? 1.2 : 0.5 + rotas[i][1].distanceTo(rotas[i][2]) / 9, para: b.para });
      ctx.sfx('lugar4', `c6contaBraco_${Math.round(10 * viajam[viajam.length - 1].d)}`, V(b.p[0], 0, b.p[1]));
    }
    poe();
  };
  const volta = () => {
    for (const v of viajam.splice(0)) v.m.visible = false;
    conta = comeca(SALA);
    falta = SALA.sino.primeira;
    enche = -1;
    ctx.entao.limpar();
    poe();
  };

  // ══ A CORRENTE ══ (os rastros, a luz e o corte são do motor: engine/entao.ts)
  const PAR: Parada[] = [
    { id: 'S', tipo: 'instante', ponto: V(sx, 0.06, sz) },
    ...SALA.marcos.map((m): Parada => ({ id: m.id, tipo: 'marco', ponto: V(m.p[0], 0.0, m.p[1]) })),
    ...BR.map((b, i): Parada => ({ id: b.id, tipo: 'instante', ponto: V(b.p[0], 0.05, b.p[1]), disparar: () => age(b, i) })),
  ];

  // ══ O QUE SE RISCA ══ os trechos da corrente (o motor os junta), o sino, o que cada cocho diz, e as lâminas da conversa
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 7460 + i * 20, undefined, A.U, { pele: A.pele }));
  boxes.push(...laminas.map((l) => l.box));
  const RISC: Riscavel[] = [
    { id: 'S', caixa: { min: V(sx - 0.3, 0, sz - 0.3), max: V(sx + 0.3, 0.14, sz + 0.3) }, alvo: V(sx, 0.1, sz), riscar: () => {} },
    ...falas.map((ins, i) => frase(kit, `c${i}`, ins, { luz: A.U.daFrase(ins, { forca: 1.5, alcance: 1.5 }) })), // i18n-ok (um id)
    ...laminas.flatMap((l) => (l.risc ? [l.risc] : [])),
  ];

  // ══ A GENTE ══ parados, olhando o campo. Não fazem parte da conta
  const ecos = SALA.ecos.map(([x, z, yaw], i) => {
    const e = makeEco({ x, z, yaw, keys: [[0, { lean: 0.03, head: 0.16, armR: [0.05, 0.05, 0.12], armL: [0.05, 0.05, 0.12] }], [0.5, { lean: 0.05, head: 0.2, armR: [0.05, 0.05, 0.12], armL: [0.05, 0.05, 0.12] }]], period: 9 + i, n: 210, color: 0xf0f0ee, gain: 1.5, seed: 7480 + i });
    e.points.position.y = i < 2 ? PAS.y : 0;
    kit.group.add(e.points);
    return e;
  });

  // (as luzes de verdade: só para as pedras, a mão e o dado; a pedra da sala tem a dela)
  for (const [x, y, z, k] of [[-3.6, 3.6, -5.2, 9], [3.6, 3.6, -5.2, 9], [0, 4.6, -11, 8]]) kit.light(x, y, z, 0xe6e6ea, k).shadow = false;

  // O CORTE (c6corte.ts): da s9, pela porta, só o que a janela dela deixa ver
  const daS9 = pelaPorta(kit, { eixo: 'x', c: X1, m: SALA.mundo.entrada.z, y: PAS.y, dir: -1 }, (o) => o === peso || o === corrente || o === pedras || o === fim || new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).y > 6);

  const groundY = (x: number, z: number) => {
    if (z < PAS.z0 || z > PAS.z1 || x < DEG.x0) return 0;
    return x >= PAS.x0 ? PAS.y : Math.min(PAS.y, ((Math.floor((x - DEG.x0) / passo) + 1) * PAS.y) / DEG.n);
  };
  const torre = V(px, 1, pz);
  const dente = oPeso(ctx, torre);
  const calado = (i: number) => ctx.nao.naoE(`c${i}`); // i18n-ok (um id)
  const estado = () => ({ conta: conta.join(''), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6conta = () => ({ ...estado(), falta: +falta.toFixed(2), batidas, aceita: querem(SALA, conta, calado), porta: doorK, viajam: viajam.length });

  return {
    chapter: 6,
    name: 'Mal Contado', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Faltam flores.', 'No flowers.', 'Faltan flores.'), // (narrador, docs/cap6/textos.md §12: responde ao cemitério dela; nada das pedras, do sino nem dos dados)
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAS.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X1 - 0.9, PAS.y, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste)
    fog: { color: '#0a0a0c', near: 20, far: 44 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: arDoCampo(SALA.ecos, PAS.y),
    dressCorridor: corredor6(),
    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[X0, SALA.mundo.saida.z - 1], [X0, SALA.mundo.saida.z + 1]]),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    entao: true, // (o dado do ENTÃO assenta nas placas e não sai do lugar: o chão aqui não é polido)
    paradas: () => PAR,
    rastrosDaCasa: () => SALA.rastros,
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: (_p, face) => face === 6 || face === 5 },
    interactables: [
      {
        pos: V(X0, 1.3, SALA.mundo.saida.z),
        r: 1.8,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, -1, 0),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (querem(SALA, conta, calado)) {
            solved = true;
            ctx.sfx('door');
            ctx.sfx('lugar4', 'c6contaPara', torre, daMaquina(ctx, torre));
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
      for (const e of ecos) e.update(t);
      if (ctx.dark() <= 0 && ctx.here() && !solved) {
        falta -= dt;
        if (enche >= 0 && (enche -= dt) <= 0) {
          enche = -1;
          conta = comeca(SALA);
          poe();
          ctx.sfx('lugar4', 'c6contaEnche');
        }
        dente(falta);
        if (falta <= 0) {
          falta += SALA.sino.cada;
          batidas++;
          ctx.sfx('lugar4', ctx.nao.naoE('S') ? 'c6contaSurdo' : 'c6contaSino', torre, daMaquina(ctx, torre));
          ctx.entao.aconteceu('S');
          if (vazia(conta)) enche = SALA.sino.cada / 2; // (nada mais há para contar)
        }
      }
      // O PESO: cai um dente a cada segundo e meio, e trava (o clique é o de `oPeso`). Bateu: fica meio segundo no chão, e a corrente o ergue em sete décimos (o som dela
      // começa aí); o dente seguinte já o acha lá no alto
      {
        const d = SALA.sino.cada - falta;
        const k = Math.floor(d / 1.5 + 1e-6);
        const desce = 3.92 - 0.45 * (k + suave(cl((d - 1.5 * k - 1.25) / 0.25)));
        const y = batidas && d < 1.2 ? 0.32 + (3.92 - 0.32) * suave(cl((d - 0.5) / 0.7)) : Math.max(0.32, desce);
        peso.position.set(px, y, pz - 0.36);
        corrente.position.set(px, y + 0.24, pz - 0.36);
        corrente.geometry.setDrawRange(0, ELO * Math.max(0, Math.ceil((4.28 - y - 0.24) / 0.09)));
      }
      bracos.anda(dt);
      if (suja || viajam.length) assenta();
      suja = viajam.length > 0;
      for (let i = viajam.length - 1; i >= 0; i--) {
        const v = viajam[i];
        v.t += dt;
        const u = cl(v.t / v.d);
        // (o braço a ergue, a calha a leva, e ela cai no outro)
        const s = u < 0.2 ? [0, u / 0.2] : u < 0.85 ? [1, suave((u - 0.2) / 0.65)] : [2, (u - 0.85) / 0.15];
        v.m.position.lerpVectors(v.r[s[0]], v.r[s[0] + 1], s[1]);
        v.m.rotation.x += dt * 9;
        if (u < 1) continue;
        v.m.visible = false;
        viajam.splice(i, 1);
        ctx.sfx('lugar4', v.para < 0 ? 'c6contaCampo' : 'c6contaCocho', v.r[3]);
        poe();
      }
      for (const l of laminas) l.anda(dt);
      if (fim) fim.visible = doorK > 0;
      A.anda(kit);
      const olho = ctx.aim().o;
      daS9(olho, ctx.here());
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
      solved = true;
      for (const v of viajam.splice(0)) v.m.visible = false;
      conta = SALA.cochos.map((c) => c.diz);
      poe();
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
