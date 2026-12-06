// A PRAÇA DE DEMONSTRAÇÃO: um pedaço de cidade dos Contáveis no alto de um morro, no fim da tarde, montado SÓ com o motor do estilo
// (src/estilo/). É a vitrine do estilo, não um nível: não há regra nenhuma aqui.
// - ao norte, casas ao sol (as fachadas viradas para o sul, para a praça), com a LEI talhada em ouro em cima da fonte;
// - a oeste, casas na sombra (fachadas viradas para o leste): o MURO DOS BOATOS a giz, e um boato que se escreve aos poucos;
// - no meio, a mesa de pedra com o dado e o glifo CONFIRMADO no tampo (acende quando alguém chega perto), entre dois braseiros;
// - a fonte e o canal, com duas pontes, e a cascata onde o canal cai pelo muro de arrimo;
// - ao sul e a leste o platô acaba no muro de arrimo, e a CIDADE DE BAIXO desce o morro (a câmera vê por cima dos tetos); uma escada desce;
// - jarros, cestos, bancos, uma oliveira, plantas, um toldo de pano; pássaros; fumaça das cozinhas lá embaixo; o céu com A Casa.
// Eixos: x para o leste, z para o sul, y para cima. A câmera olha do sudeste para o noroeste: vê as faces viradas para +x e +z.
import * as THREE from 'three';
import {
  Kit, Colisao, PAREDE, criarMateriais, lambert, geoCaixa, Agua, Particulas, Braseiro, Passaros, Objetos, discoDeBrilho,
  escritaAosPoucos, materialFrase, PPM, EMISSIVO, glifosDe, desenharGlifo, faceDoDado, canvas, toTexture, rng, smooth, v3,
  type Ciclo,
} from '../estilo';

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
  atualizar(dt: number, t: number, quem: THREE.Vector3, alvoCamera: THREE.Vector3): void;
}

export function montarPraca(cena: THREE.Scene, ciclo: Ciclo): Praca {
  const { T, M } = criarMateriais();
  const col = new Colisao();
  const kit = new Kit(cena, M, col);
  const part = new Particulas(cena, (x, z) => col.chao(x, z, 0));
  const agua = new Agua(cena);
  const obj = new Objetos(kit);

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
  kit.casa(-6, 0.6, PZ0, ZN, 3.9, { seed: 4, janelas: false }); // a casa da lei (a fonte embaixo)
  kit.casa(0.6, 4.4, PZ0, ZN, 3.2, { mat: M.parede2, seed: 5, porta: { face: 'z', at: 3.4 } });
  kit.casa(4.4, PX1, PZ0, ZN, 3.0, { seed: 6 });
  // a fileira do oeste: as fachadas na sombra (o muro dos boatos); a última tem escada até o teto
  kit.casa(PX0, XW, ZN, -4, 3.2, { seed: 8, janelas: false });
  kit.casa(PX0, XW, -4, 1.5, 2.8, { mat: M.parede2, seed: 9, janelas: false });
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

  // ── AS FRASES: a pedra talhada é verdade (ouro); o giz é boato ──
  const verdades: THREE.Mesh[] = [];
  // a lei da cidade, talhada grande na casa da lei, em cima da fonte: JULGAR IGUAL LANÇAR
  verdades.push(kit.frase([['lei', 'julgar', 'igual', 'lancar']], { cell: 26, gap: 7, mode: 'talhado' }, v3(-2.7, 2.85, ZN + 0.012), 0));
  // VERDADE PEDRA ao lado de uma porta; um nome talhado na casa da quina (quem morre tem o nome na pedra)
  verdades.push(kit.frase([['verdade', 'pedra']], { cell: 13, gap: 5, mode: 'talhado', seed: 4 }, v3(1.7, 2.45, ZN + 0.012), 0));
  verdades.push(kit.frase([['nome', 'n4', 'n2']], { cell: 11, gap: 4, mode: 'talhado', seed: 6 }, v3(-12, 2.2, ZN + 0.012), 0));
  for (const m of verdades) ciclo.brilho(m.material as THREE.MeshLambertMaterial, EMISSIVO.talhado, EMISSIVO.talhado + 0.4);
  // no muro da sombra, o GIZ: ALGUÉM ACENDER CASA na altura da mão; BOATO ? baixo (escrito por criança); EU DAR TRÊS ? velho e apagado no alto
  kit.frase([['alguem', 'acender', 'casa']], { cell: 19, gap: 6, mode: 'giz', seed: 8 }, v3(XW + 0.012, 1.7, -7.2), Math.PI / 2);
  kit.frase([['boato', 'perg']], { cell: 13, gap: 4, mode: 'giz', seed: 12 }, v3(XW + 0.012, 0.75, -4.9), Math.PI / 2);
  (kit.frase([['eu', 'dar', 'n3', 'perg']], { cell: 12, gap: 4, mode: 'giz', seed: 15 }, v3(XW + 0.012, 2.65, -8.6), Math.PI / 2).material as THREE.Material).opacity = 0.45;

  // O BOATO QUE SE ESCREVE AOS POUCOS (a demonstração da escrita toque a toque: no jogo, alguém segura o giz): EU DAR TRÊS ÁGUA ?
  const ESC = { z: -1.25, y: 1.55 };
  const esc = escritaAosPoucos([['eu', 'dar', 'n3', 'agua', 'perg']], { cell: 16, gap: 5, mode: 'giz', seed: 21 });
  const escMesh = new THREE.Mesh(new THREE.PlaneGeometry(esc.w / PPM, esc.h / PPM), materialFrase(esc.tex, EMISSIVO.giz));
  escMesh.position.set(XW + 0.014, ESC.y, ESC.z);
  escMesh.rotation.y = Math.PI / 2;
  cena.add(escMesh);
  const escOnde = (n: number) => {
    const [px, py] = esc.onde(n);
    return v3(XW + 0.03, ESC.y + (0.5 - py / esc.h) * (esc.h / PPM), ESC.z - (px / esc.w - 0.5) * (esc.w / PPM));
  };
  const escrita = { n: esc.total * 0.4, modo: 'escreve' as 'escreve' | 'olha' | 'apaga', espera: 0 };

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

  // ── A MESA DE PEDRA, com o dado e o glifo CONFIRMADO talhado no tampo ──
  const { x: TX, z: TZ, y: TY } = MESA;
  const pedraMesa = lambert({ map: T.laje });
  for (const [r0, r1, h, y] of [[2.3, 2.35, 0.16, 0.08], [0.55, 0.75, 0.8, 0.56], [1.15, 1.05, 0.2, 1.05]]) kit.scil(r0, r1, h, 8, pedraMesa, TX, y, TZ);
  col.add(TX - 2.3, TX + 2.3, TZ - 2.3, TZ + 2.3, 0.16);
  col.add(TX - 1.15, TX + 1.15, TZ - 1.15, TZ + 1.15, PAREDE);
  // o glifo CONFIRMADO no meio do tampo: ouro fosco; acende (branco-ouro) com quem chega perto
  const gc = canvas(40);
  const gTex = toTexture(gc.c, null, false);
  const desenhaConf = (aceso: boolean) => {
    const x = gc.ctx;
    x.clearRect(0, 0, 40, 40);
    x.fillStyle = 'rgba(90,60,40,0.3)';
    x.fillRect(4, 4, 32, 32);
    for (const g of glifosDe('conf')) {
      desenharGlifo(x, g, 21, 21, 38, '#5a3a22', 1);
      desenharGlifo(x, g, 20, 20, 38, aceso ? '#fff3a8' : '#a87a28', aceso ? 1 : 0);
    }
    gTex.needsUpdate = true;
  };
  desenhaConf(false);
  const confMat = lambert({ map: gTex, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: gTex, emissiveIntensity: 0.15, polygonOffset: true, polygonOffsetFactor: -2 });
  const conf = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), confMat);
  conf.position.set(TX - 0.05, TY + 0.002, TZ - 0.05);
  conf.rotation.y = Math.PI / 4;
  cena.add(conf);
  // a lousa com a pergunta a giz: CASA NOVO BOM ?
  {
    const S = canvas(64, 20);
    const x = S.ctx;
    x.fillStyle = '#2c2a3e';
    x.fillRect(0, 0, 64, 20);
    x.fillStyle = '#403e56';
    x.fillRect(0, 0, 64, 1);
    ['casa', 'novo', 'bom', 'perg'].flatMap(glifosDe).forEach((g, i) => desenharGlifo(x, g, 7 + i * 10, 10, 11, '#fbf6ea'));
    const st = toTexture(S.c, null, false);
    const lousa = new THREE.Mesh(geoCaixa(0.9, 0.03, 0.28), [M.escuro, M.escuro, lambert({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.2 }), M.escuro, M.escuro, M.escuro]);
    const g = lousa.geometry;
    const uv = g.attributes.uv;
    const n = g.attributes.normal;
    const p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) if (n.getY(i) > 0.5) uv.setXY(i, p.getX(i) / 0.9 + 0.5, -p.getZ(i) / 0.28 + 0.5);
    lousa.position.set(TX + 0.5, TY + 0.015, TZ + 0.5);
    lousa.rotation.y = -0.75;
    lousa.receiveShadow = true;
    cena.add(lousa);
  }
  // o dado (corpo escuro, ouro), parado de lado no tampo
  const faces = [3, 4, 5, 2, 1, 6].map((n) => lambert({ map: faceDoDado(n), emissive: 0xffffff, emissiveMap: faceDoDado(n), emissiveIntensity: 0.15 }));
  for (const m of faces) ciclo.brilho(m, 0.15, 0.35);
  const dado = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), faces);
  dado.position.set(TX + 0.35, TY + 0.17, TZ - 0.3);
  dado.rotation.y = 0.4;
  dado.castShadow = true;
  cena.add(dado);
  const disco = discoDeBrilho(cena, 2.4);
  disco.position.set(TX, TY + 0.01, TZ);
  const luzConf = new THREE.PointLight('#ffd890', 0, 6, 1.5);
  luzConf.position.set(TX, TY + 0.8, TZ);
  cena.add(luzConf);
  const confirma = { k: 0, aceso: false };

  // ── OS BRASEIROS da praça (na Noite das Constelações a cidade apaga todo fogo) ──
  const braseiros = [new Braseiro(kit, TX - 2.0, TZ + 2.25, part), new Braseiro(kit, TX + 2.25, TZ - 2.0, part)];

  // ── O TOLDO e a mesa de quem escreve em casa (duas lousas pequenas largadas: alguém estava aqui) ──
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
    const lousinha = (x: number, z: number, rot: number, ws: string[], seed: number) => {
      const w = escritaAosPoucos([ws], { cell: 9, gap: 3, pad: 3, mode: 'giz', seed });
      w.revelar(w.total);
      const fundo = new THREE.Mesh(new THREE.PlaneGeometry(w.w / 26 + 0.06, w.h / 26 + 0.06).rotateX(-Math.PI / 2), M.escuro);
      fundo.position.set(x, 0.785, z);
      fundo.rotation.y = rot;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w.w / 26, w.h / 26).rotateX(-Math.PI / 2), materialFrase(w.tex, EMISSIVO.giz));
      m.position.set(x, 0.79, z);
      m.rotation.y = rot;
      cena.add(fundo, m);
    };
    lousinha(FX + 0.2, FZ - 0.1, 0, ['pai', 'amigo'], 41);
    lousinha(FX - 0.5, FZ + 0.05, Math.PI / 2, ['filho', 'bom'], 43);
  }

  // ── OBJETOS ──
  obj.banco(XW + 0.4, -5.6, 'z', 1.4); // o banco do muro dos boatos, com pedaços de giz
  const gizM = lambert({ color: '#f4f0e6', emissive: '#f4f0e6', emissiveIntensity: 0.2 });
  for (const [dz, ry] of [[-0.3, 0.3], [0.15, 1.2], [0.35, -0.4]]) kit.sbox(0.1, 0.05, 0.05, gizM, XW + 0.45, 0.525, -5.6 + dz, { rotY: ry, cast: false });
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

  // ── PÁSSAROS: o bando cruza a praça na diagonal da tela; três pousados na platibanda da casa da lei ──
  const passaros = new Passaros(cena, { de: [-22, 14], ate: [18, -18], altura: 7.5, periodo: 15, voo: 9 });
  for (let i = 0; i < 3; i++) passaros.pousar(-5 + i * 1.7, 3.9 + 0.28, ZN + 0.02);

  // a fumaça das cozinhas lá embaixo
  const fumacas = [v3(-6, BAIXO + 2.5, 16), v3(17, BAIXO + 2.1, -2), v3(21, BAIXO + 1.6, -15)];

  function atualizar(dt: number, t: number, quem: THREE.Vector3, alvoCam: THREE.Vector3) {
    const night = ciclo.night;
    agua.atualizar(t, night);
    obj.atualizar(t);
    passaros.atualizar(t, night);
    // o fogo: apaga um braseiro de cada vez quando a noite cai; volta com o dia
    braseiros.forEach((b, i) => {
      if (night > 0.12 + i * 0.18) b.apagar();
      else if (ciclo.quer === 0) b.acender();
      b.atualizar(dt, t, 0.5 + ciclo.duskEfetivo);
    });
    // a escrita aos poucos: um toque a cada 1/26 s, uma pausa entre glifos, olha, lava a parede, recomeça (de noite ninguém escreve)
    if (night < 0.4) {
      if (escrita.modo === 'escreve') {
        if (escrita.espera > 0) escrita.espera -= dt;
        else {
          const antes = escrita.n;
          escrita.n = Math.min(esc.total, escrita.n + 26 * dt);
          const prox = esc.inicios.find((g) => g > antes && g <= escrita.n);
          if (prox != null) (escrita.n = prox), (escrita.espera = 0.75);
          if (Math.floor(escrita.n) % 4 === 0 && escrita.n > antes) part.poDeGiz(escOnde(escrita.n), 1);
          if (escrita.n >= esc.total) (escrita.modo = 'olha'), (escrita.espera = 3.5);
        }
        esc.revelar(escrita.n);
      } else if (escrita.modo === 'olha') {
        if ((escrita.espera -= dt) <= 0) (escrita.modo = 'apaga'), (escrita.espera = 1.6);
      } else {
        escrita.espera -= dt;
        (escMesh.material as THREE.Material).opacity = Math.max(0, escrita.espera / 1.6);
        if (escrita.espera <= 0) (escrita.n = 0), esc.revelar(0), ((escMesh.material as THREE.Material).opacity = 1), (escrita.modo = 'escreve');
      }
    }
    // o CONFIRMADO acende com quem chega perto da mesa: o glifo, o disco de luz no tampo, a luz quente e umas faíscas de ouro
    const perto = Math.hypot(quem.x - TX, quem.z - TZ) < 2.7 ? 1 : 0;
    confirma.k += (perto - confirma.k) * (1 - Math.exp(-dt * (perto ? 2.5 : 1.2)));
    const k = smooth(confirma.k, 0, 1);
    if (k > 0.5 !== confirma.aceso) desenhaConf((confirma.aceso = k > 0.5));
    confMat.emissiveIntensity = 0.15 + 1.3 * k + 0.35 * night;
    (disco.material as THREE.MeshBasicMaterial).opacity = k * 0.8;
    luzConf.intensity = k * 3;
    if (k > 0.4 && part.chance() < k * 0.25) part.faiscasDeOuro(v3(TX, TY, TZ), 1);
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
