// A PRAÇA DE DEMONSTRAÇÃO: um pedaço de cidade no alto de um morro, no fim da tarde, montado SÓ com o motor do estilo (src/estilo/). É a
// vitrine do estilo, não um nível: não há regra nenhuma aqui, e nada de tema (é só pedra, água, fogo, gente que mora ali).
// - ao norte, casas ao sol (as fachadas viradas para o sul, para a praça), com a fonte encostada numa delas;
// - a oeste, casas na sombra (fachadas viradas para o leste), com um banco e plantas;
// - no meio, uma mesa redonda de pedra com uma tigela de frutas, entre dois braseiros;
// - o canal que sai da fonte, com duas pontes, e a cascata onde ele cai pelo muro de arrimo;
// - ao sul e a leste o platô acaba no muro de arrimo, e a CIDADE DE BAIXO desce o morro (a câmera vê por cima dos tetos); uma escada desce;
// - jarros, cestos, bancos, uma oliveira, plantas, um toldo de pano; pássaros; fumaça das cozinhas lá embaixo; de noite as janelas acendem.
// Eixos: x para o leste, z para o sul, y para cima. A câmera olha do sudeste para o noroeste: vê as faces viradas para +x e +z.
import * as THREE from 'three';
import { Kit, Colisao, PAREDE, criarMateriais, lambert, Agua, Particulas, Braseiro, Passaros, Objetos, rng, v3, type Ciclo } from '../estilo';

// o platô (a praça e as casas em volta) e a cidade de baixo
export const PX0 = -14;
export const PX1 = 10;
export const PZ0 = -14;
export const PZ1 = 9;
export const BAIXO = -3; // a altura da cidade de baixo
const ZN = -10; // a linha das fachadas do norte (ao sol)
const XW = -10; // a linha das fachadas do oeste (na sombra)
const CANAL_X = -1.5;
const ESCADA = { x0: 5, x1: 7 }; // a escada que desce ao sul
export const MESA = { x: 2.5, z: 0.5, y: 1.15 };

export interface Praca {
  col: Colisao;
  part: Particulas;
  inicio: { x: number; z: number; yaw: number };
  atualizar(dt: number, t: number, alvoCamera: THREE.Vector3): void;
}

export function montarPraca(cena: THREE.Scene, ciclo: Ciclo): Praca {
  const { T, M } = criarMateriais();
  const col = new Colisao();
  const kit = new Kit(cena, M, col);
  const part = new Particulas(cena, (x, z) => col.chao(x, z, 0));
  const agua = new Agua(cena);
  const obj = new Objetos(kit);
  ciclo.brilho(M.janela, 0, 0.9); // metade das janelas acende de noite

  // ── O CHÃO ──
  kit.splane(PX0, PX1, PZ0, PZ1, 0, M.pisoGrande);
  col.add(PX0, PX1, PZ0, PZ1, 0);
  kit.splane(-45, 70, PZ1, 70, BAIXO, M.pisoBaixo, 2.4);
  kit.splane(PX1, 70, -45, PZ1, BAIXO, M.pisoBaixo, 2.4);
  // o muro de arrimo (as faces que a câmera vê: sul e leste) e o parapeito em cima, com o vão do canal e o da escada
  kit.sbox(PX1 - PX0, -BAIXO, 0.5, M.parede, (PX0 + PX1) / 2, BAIXO / 2, PZ1 + 0.25);
  kit.sbox(0.5, -BAIXO, PZ1 - PZ0, M.parede, PX1 + 0.25, BAIXO / 2, (PZ0 + PZ1) / 2);
  for (const [x0, x1] of [[PX0, CANAL_X - 0.45], [CANAL_X + 0.45, ESCADA.x0], [ESCADA.x1, PX1]]) kit.sbox(x1 - x0, 0.45, 0.35, M.laje, (x0 + x1) / 2, 0.225, PZ1 - 0.17);
  kit.sbox(0.35, 0.45, PZ1 - ZN, M.laje, PX1 - 0.17, 0.225, (ZN + PZ1) / 2);
  // na quina do oeste, onde as casas acabam, o parapeito também (o morro cai para o vale)
  kit.sbox(0.35, 0.45, PZ1 - 6.5, M.laje, PX0 + 0.17, 0.225, (6.5 + PZ1) / 2);
  col.add(PX0 - 9, ESCADA.x0, PZ1 - 0.35, PZ1 + 9, PAREDE);
  col.add(ESCADA.x1, PX1 + 9, PZ1 - 0.35, PZ1 + 9, PAREDE);
  col.add(PX1 - 0.35, PX1 + 9, PZ0, PZ1 + 9, PAREDE);
  col.add(PX0 - 9, PX0 + 0.35, 6.5, PZ1, PAREDE);
  // a escada que desce para a cidade de baixo (oito degraus de 37,5 cm), com a mureta do lado do canal e o patamar embaixo
  kit.degrausZ(ESCADA.x0, ESCADA.x1, PZ1, 8, -0.375, 0.5, 0, BAIXO);
  kit.sbox(0.3, 3, 4.2, M.parede2, ESCADA.x0 - 0.15, -1.5, PZ1 + 2.1);
  col.add(ESCADA.x0, ESCADA.x1, PZ1 + 4, PZ1 + 7, BAIXO);
  col.add(ESCADA.x0 - 9, ESCADA.x0, PZ1, PZ1 + 9, PAREDE);
  col.add(ESCADA.x1, ESCADA.x1 + 9, PZ1, PZ1 + 9, PAREDE);
  col.add(ESCADA.x0, ESCADA.x1, PZ1 + 7, PZ1 + 9, PAREDE);

  // ── AS CASAS ──
  // a fileira do norte: as fachadas ao sol
  kit.casa(-14, -10, PZ0, ZN, 3.4, { mat: M.parede2, seed: 2 });
  kit.casa(-10, -6, PZ0, ZN, 3.0, { seed: 3, porta: { face: 'z', at: -8.0 } });
  kit.casa(-6, 0.6, PZ0, ZN, 3.9, { seed: 4, porta: { face: 'z', at: -4.6 } }); // a casa da fonte (a bica encostada na fachada)
  kit.casa(0.6, 4.4, PZ0, ZN, 3.2, { mat: M.parede2, seed: 5, porta: { face: 'z', at: 3.4 } });
  kit.casa(4.4, PX1, PZ0, ZN, 3.0, { seed: 6 });
  // a fileira do oeste: as fachadas na sombra; a última tem escada até o teto
  kit.casa(PX0, XW, ZN, -4, 3.2, { seed: 8 });
  kit.casa(PX0, XW, -4, 1.5, 2.8, { mat: M.parede2, seed: 9, porta: { face: 'x', at: -1.3 } });
  kit.casa(PX0, XW, 1.5, 6.5, 3.0, { seed: 10, porta: { face: 'x', at: 5.6 }, escada: { face: 'x', de: 1.75, dir: 1 } });
  // a cidade de baixo: as casas descem o morro; os tetos ficam abaixo da praça (a câmera vê por cima deles, com as aberturas no teto)
  {
    const r = rng(71);
    for (let i = 0; i < 34; i++) {
      const leste = i % 2 === 1;
      const x = leste ? 12 + r() * 22 : -22 + r() * 50;
      const z = leste ? -26 + r() * 38 : 12 + r() * 20;
      const w = 2.6 + r() * 2.6;
      const d = 2.6 + r() * 2.6;
      const h = 2.2 + r() * 0.8;
      const mat = r() < 0.5 ? M.parede : M.parede2;
      if (!leste && x > ESCADA.x0 - 3.5 && x < ESCADA.x1 + 3.5 && z < 21) continue;
      if (!leste && Math.abs(x - CANAL_X) < 3.5 && z < 16) continue;
      const base = BAIXO - (leste ? (x - 12) * 0.06 : (z - 12) * 0.08);
      kit.casa(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, { mat, base, seed: 100 + i, cast: false, colide: false });
    }
  }

  // ── A FONTE E O CANAL, com duas pontes e a cascata que cai para a cidade de baixo ──
  {
    kit.sbox(1.0, 0.5, 0.35, M.laje, CANAL_X, 1.35, ZN + 0.17); // a bica
    kit.sbox(0.25, 0.12, 0.45, M.laje, CANAL_X, 1.12, ZN + 0.38);
    kit.sbox(2.0, 0.55, 1.2, M.laje, CANAL_X, 0.275, ZN + 0.6); // a bacia
    col.add(CANAL_X - 1, CANAL_X + 1, ZN, ZN + 1.2, PAREDE);
    const z0 = ZN + 1.2;
    const z1 = PZ1;
    kit.sbox(0.3, 0.2, z1 - z0, M.laje, CANAL_X - 0.45, 0.1, (z0 + z1) / 2, { cast: false });
    kit.sbox(0.3, 0.2, z1 - z0, M.laje, CANAL_X + 0.45, 0.1, (z0 + z1) / 2, { cast: false });
    agua.plano(0.6, z1 - z0, CANAL_X, 0.06, (z0 + z1) / 2, { rep: [1, (z1 - z0) / 1.2] });
    agua.plano(1.7, 0.9, CANAL_X, 0.56, ZN + 0.62, { rep: [1.6, 1], speed: 0.2 });
    agua.plano(0.16, 0.55, CANAL_X, 0.85, ZN + 0.58, { emPe: true, rep: [0.3, 1], speed: 1.2, emissivo: 0.4, opacidade: 0.85 });
    // a cascata: o canal passa sob o parapeito e cai pela face do muro de arrimo
    agua.plano(0.55, -BAIXO, CANAL_X, BAIXO / 2, PZ1 + 0.52, { emPe: true, rep: [1, 2.5], speed: 1.6, emissivo: 0.35 });
    agua.plano(1.6, 1.2, CANAL_X, BAIXO + 0.03, PZ1 + 1.3, { rep: [1.4, 1], speed: 0.4 });
    // as pontes: lajes sobre o canal (o canal só se atravessa por elas)
    const pontes = [-4, 5];
    for (const bz of pontes) {
      kit.sbox(1.6, 0.14, 1.3, M.laje2, CANAL_X, 0.24, bz);
      col.add(CANAL_X - 0.8, CANAL_X + 0.8, bz - 0.65, bz + 0.65, 0.31);
    }
    let za = z0;
    for (const bz of [...pontes, z1 + 0.65]) {
      col.add(CANAL_X - 0.6, CANAL_X + 0.6, za, bz - 0.65, PAREDE);
      za = bz + 0.65;
    }
  }

  // ── A MESA REDONDA DE PEDRA, com uma tigela de frutas ──
  const { x: TX, z: TZ, y: TY } = MESA;
  const pedraMesa = lambert({ map: T.laje });
  for (const [r0, r1, h, y] of [[2.3, 2.35, 0.16, 0.08], [0.55, 0.75, 0.8, 0.56], [1.15, 1.05, 0.2, 1.05]]) kit.scil(r0, r1, h, 8, pedraMesa, TX, y, TZ);
  col.add(TX - 2.3, TX + 2.3, TZ - 2.3, TZ + 2.3, 0.16);
  col.add(TX - 1.15, TX + 1.15, TZ - 1.15, TZ + 1.15, PAREDE);
  // uma tigela de barro com frutas (estático: vai para os baldes)
  const cores = [lambert({ color: '#c88a4c', flatShading: true }), lambert({ color: '#a8321a', flatShading: true }), lambert({ color: '#8e9a58', flatShading: true })];
  const tigela = (x: number, y: number, z: number, raio: number, seed: number) => {
    kit.scil(raio, raio * 0.6, raio * 0.55, 8, M.barro, x, y + raio * 0.275, z);
    const r = rng(seed);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + r();
      const g = new THREE.DodecahedronGeometry(raio * 0.36, 0);
      g.translate(x + Math.cos(a) * raio * 0.45, y + raio * 0.6 + r() * raio * 0.15, z + Math.sin(a) * raio * 0.45);
      kit.sgeo(g, cores[i % 3]);
    }
  };
  tigela(TX + 0.2, TY + 0.1, TZ - 0.1, 0.28, 3);
  // ── OS BRASEIROS da praça (ficam acesos de noite: `apagar()` existe se a cena pedir) ──
  const braseiros = [new Braseiro(kit, TX - 2.0, TZ + 2.25, part), new Braseiro(kit, TX + 2.25, TZ - 2.0, part)];

  // ── O TOLDO e a mesa de madeira na frente de uma casa (uma tigela e um jarro largados: alguém mora aqui) ──
  {
    const FX = -8.0;
    const FZ = ZN + 1.6;
    kit.sbox(1.6, 0.08, 0.85, M.madeira, FX, 0.74, FZ);
    for (const [dx, dz] of [[-0.68, -0.32], [0.68, -0.32], [-0.68, 0.32], [0.68, 0.32]]) kit.sbox(0.08, 0.7, 0.08, M.madeira, FX + dx, 0.35, FZ + dz);
    col.add(FX - 0.8, FX + 0.8, FZ - 0.43, FZ + 0.43, PAREDE);
    obj.banco(FX, FZ + 0.75, 'x', 1.5, 0.32);
    const pano = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), M.pano);
    pano.rotation.x = -Math.PI / 2 + 0.25;
    pano.position.set(FX, 2.55, ZN + 0.55);
    pano.castShadow = true;
    cena.add(pano);
    for (const dx of [-1.05, 1.05]) kit.sbox(0.06, 2.4, 0.06, M.madeira, FX + dx, 1.2, ZN + 1.15);
    obj.balanca((t) => (pano.rotation.x = -Math.PI / 2 + 0.25 + Math.sin(t * 2.1) * 0.025));
    tigela(FX + 0.3, 0.78, FZ - 0.05, 0.18, 7);
    kit.scil(0.07, 0.09, 0.2, 7, M.barro, FX - 0.45, 0.88, FZ + 0.1); // um copo de barro
  }

  // ── OBJETOS ──
  obj.banco(XW + 0.4, -5.6, 'z', 1.4); // o banco encostado na parede da sombra
  obj.arbusto(XW + 0.55, -8.4, 12, 0.4);
  obj.banco(-6.5, PZ1 - 0.75, 'x', 2.0);
  obj.banco(TX, TZ + 3.4, 'x', 1.8);
  obj.jarros([
    [XW + 0.45, 7.0, 1], [XW + 0.4, 7.55, 0.8], [XW + 0.85, 7.3, 0.65],
    [CANAL_X - 1.0 - 0.15, ZN + 0.45, 0.9], [CANAL_X + 1.25, ZN + 0.45, 0.75],
    [8.6, ZN + 0.5, 0.9], [9.1, ZN + 0.8, 0.7],
  ]);
  obj.cestos([[7.6, ZN + 0.6, '#c88a4c'], [7.1, ZN + 0.9, '#a8321a'], [XW + 0.5, 0.9 + 1.0, '#e8b878'], [3.4, PZ1 - 0.9, '#8e9a58'], [-4.4, PZ1 - 0.8, '#c88a4c']], T.madeira);
  obj.arbusto(-5.2, ZN + 0.55, 9);
  obj.arbusto(1.4, ZN + 0.55, 10);
  obj.arbusto(9.2, PZ1 - 0.9, 5);
  obj.arbusto(-13.2, 7.9, 3);
  obj.oliveira(7.0, 4.6, 5);

  kit.fundir();

  // ── PÁSSAROS: o bando cruza a praça na diagonal da tela; três pousados na platibanda da casa da fonte ──
  const passaros = new Passaros(cena, { de: [-22, 14], ate: [18, -18], altura: 7.5, periodo: 15, voo: 9 });
  for (let i = 0; i < 3; i++) passaros.pousar(-5 + i * 1.7, 3.9 + 0.28, ZN + 0.02);

  // a fumaça das cozinhas lá embaixo
  const fumacas = [v3(-6, BAIXO + 2.5, 16), v3(17, BAIXO + 2.1, -2), v3(21, BAIXO + 1.6, -15)];

  function atualizar(dt: number, t: number, alvoCam: THREE.Vector3) {
    const night = ciclo.night;
    agua.atualizar(t, night);
    obj.atualizar(t);
    passaros.atualizar(t, night);
    // o fogo (mais forte no poente e na noite, quando o sol já não ilumina tanto)
    for (const b of braseiros) b.atualizar(dt, t, 0.5 + ciclo.duskEfetivo, night);
    // fumaça das cozinhas, 5 vezes por segundo
    if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) for (const s of fumacas) part.fumaca(s.x, s.y, s.z, { alpha: 0.45 * (1 - night * 0.6) });
    // folhas e pó levados pelo vento (de oeste para leste), e o pó dourado parado no sol baixo (só de dia), em volta da câmera
    if (part.chance() < dt * 5) {
      const u = part.r(-12, 12);
      const v = part.r(-9, 9);
      part.folha(alvoCam.x + (u - v) * Math.SQRT1_2 - 6, part.r(0.5, 3.5), alvoCam.z + (-u - v) * Math.SQRT1_2);
    }
    if (part.chance() < dt * 3 * (1 - night)) {
      const u = part.r(-10, 10);
      const v = part.r(-6, 6);
      part.poDourado(alvoCam.x + (u - v) * Math.SQRT1_2, part.r(0.6, 2.4), alvoCam.z + (-u - v) * Math.SQRT1_2);
    }
    // um respingo de vez em quando onde a bica cai na bacia
    if (part.chance() < dt * 4) part.respingo(CANAL_X, 0.62, ZN + 0.6);
    part.atualizar(dt, t);
  }

  return { col, part, inicio: { x: -6.5, z: 2.5, yaw: Math.PI / 2 }, atualizar };
}
