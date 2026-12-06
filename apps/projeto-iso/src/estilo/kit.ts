// O KIT DE CONSTRUÇÃO. Duas regras de material que valem para tudo:
// 1. O que NÃO SE MEXE vai para um balde por material e sai numa malha só, fundida (`fundir()`, chame no fim da montagem): uma chamada de
//    desenho por material, não uma por caixa. Use `sbox`, `splane`, `sgeo`.
// 2. O que se mexe é malha própria (`box`). O que se REPETE muito (jarros, cestos) é instância (ver objetos.ts).
// A textura sempre em METROS: `geoCaixa` acerta o UV de cada face pelo tamanho dela (1,2 m por ladrilho), nada estica.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from './util';
import { texturaTijolo, texturaPiso, texturaLaje, texturaMadeira } from './texturas';
import { Colisao, PAREDE } from './colisao';
import { texturaFrase, materialFrase, PPM, EMISSIVO, type OpcoesFrase } from './frases';

export const M_POR_LADRILHO = 1.2;
export const lambert = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);

// os materiais da cidade (pedra 'sol' e 'ocre', laje, teto, madeira, o escuro das aberturas)
export function criarMateriais() {
  const rep = 1 / M_POR_LADRILHO;
  const T = {
    parede: texturaTijolo([rep, rep], 'sol', 11),
    parede2: texturaTijolo([rep, rep], 'ocre', 23),
    pisoGrande: texturaPiso([1 / 8, 1 / 8], 'sol', 5, 8),
    pisoBaixo: texturaPiso([1, 1], 'ocre', 9),
    laje: texturaLaje([1, 1], 'sol', 29),
    laje2: texturaLaje([1, 1], 'ocre', 31),
    teto: texturaPiso([1, 1], 'sol', 17),
    madeira: texturaMadeira([1, 1]),
  };
  const M = {
    parede: lambert({ map: T.parede }),
    parede2: lambert({ map: T.parede2 }),
    laje: lambert({ map: T.laje }),
    laje2: lambert({ map: T.laje2 }),
    teto: lambert({ map: T.teto }),
    madeira: lambert({ map: T.madeira }),
    pisoGrande: lambert({ map: T.pisoGrande }),
    pisoBaixo: lambert({ map: T.pisoBaixo }),
    escuro: lambert({ color: '#2a1c1e' }), // o escuro de dentro (janelas, abertura do teto)
    porta: lambert({ color: '#3a2a28' }),
    corda: lambert({ color: '#8c6a40' }),
    pano: lambert({ color: '#c4a6a0', side: THREE.DoubleSide }),
    barro: lambert({ color: '#a05030', flatShading: true }),
    terra: lambert({ color: '#5a4030' }),
  };
  return { T, M };
}
export type Materiais = ReturnType<typeof criarMateriais>['M'];

// caixa com UV em metros (a textura não estica)
export function geoCaixa(w: number, h: number, d: number, tile = M_POR_LADRILHO) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const [su, sv] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h];
    uv.setXY(i, (uv.getX(i) * su) / tile, (uv.getY(i) * sv) / tile);
  }
  return g;
}

interface OpCaixa {
  cast?: boolean;
  recv?: boolean;
  rotY?: number;
  tile?: number;
}
export interface OpCasa {
  mat?: THREE.Material;
  base?: number; // a altura do chão da casa (as de baixo descem o morro)
  porta?: { face: 'x' | 'z'; at: number; w?: number } | null; // na face +z (sul) ou +x (leste), centrada em `at`
  janelas?: boolean;
  abertura?: boolean; // a abertura no teto para ver o céu
  aberturaEm?: [number, number] | null;
  seed?: number;
  cast?: boolean;
  colide?: boolean;
  escada?: { face: 'x' | 'z'; de: number; dir?: 1 | -1 } | null; // escada de fora até o teto
}

export class Kit {
  private baldes = new Map<string, { mat: THREE.Material; cast: boolean; geos: THREE.BufferGeometry[] }>();
  constructor(public cena: THREE.Scene, public M: Materiais, public col: Colisao) {}

  // DINÂMICO: uma malha própria
  box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, { cast = true, recv = true, tile }: OpCaixa = {}) {
    const m = new THREE.Mesh(geoCaixa(w, h, d, tile), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = recv;
    this.cena.add(m);
    return m;
  }
  // ESTÁTICO: qualquer geometria já no lugar vai para o balde do material
  sgeo(g: THREE.BufferGeometry, mat: THREE.Material, cast = true) {
    const key = mat.uuid + (cast ? 'c' : 'n');
    let b = this.baldes.get(key);
    if (!b) this.baldes.set(key, (b = { mat, cast, geos: [] }));
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    b.geos.push(g);
  }
  sbox(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, { cast = true, rotY = 0, tile }: OpCaixa = {}) {
    const g = geoCaixa(w, h, d, tile);
    if (rotY) g.rotateY(rotY);
    g.translate(x, y, z);
    this.sgeo(g, mat, cast);
  }
  // um chão retangular na altura y (UV em metros)
  splane(x0: number, x1: number, z0: number, z1: number, y: number, mat: THREE.Material, tile = M_POR_LADRILHO) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / tile, (uv.getY(i) * (z1 - z0)) / tile);
    g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    this.sgeo(g, mat, false);
  }
  // um cilindro estático (bacias, canteiros, a mesa de pedra)
  scil(r0: number, r1: number, h: number, lados: number, mat: THREE.Material, x: number, y: number, z: number, cast = true) {
    const g = new THREE.CylinderGeometry(r0, r1, h, lados);
    g.translate(x, y, z);
    this.sgeo(g, mat, cast);
  }
  // junta tudo o que é estático: chame UMA vez, no fim da montagem
  fundir() {
    for (const b of this.baldes.values()) {
      const m = new THREE.Mesh(mergeGeometries(b.geos, false), b.mat);
      m.castShadow = b.cast;
      m.receiveShadow = true;
      this.cena.add(m);
    }
    this.baldes.clear();
  }

  // UMA CASA DOS CONTÁVEIS: teto plano (a laje clara), platibanda baixa em volta, a abertura no teto para ver o céu (o escuro de dentro e o
  // aro de pedra), janelas pequenas e altas nas faces que se veem (sul e leste), a porta com soleira e verga de pedra, e às vezes uma escada
  // de fora até o teto (casas de teto plano se usam por cima)
  casa(x0: number, x1: number, z0: number, z1: number, h: number, op: OpCasa = {}) {
    const M = this.M;
    const { mat = M.parede, base = 0, porta = null, janelas = true, abertura = true, aberturaEm = null, seed = 1, cast = true, colide = true, escada = null } = op;
    const r = rng(seed);
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    this.sbox(w, h, d, mat, cx, base + h / 2, cz, { cast });
    this.sbox(w - 0.3, 0.04, d - 0.3, M.teto, cx, base + h + 0.02, cz, { cast: false });
    const ph = 0.28;
    const pt = 0.18;
    this.sbox(w + 0.12, ph, pt, M.laje, cx, base + h + ph / 2, z1 - pt / 2 + 0.06, { cast });
    this.sbox(w + 0.12, ph, pt, M.laje, cx, base + h + ph / 2, z0 + pt / 2 - 0.06, { cast });
    this.sbox(pt, ph, d, M.laje, x1 - pt / 2 + 0.06, base + h + ph / 2, cz, { cast });
    this.sbox(pt, ph, d, M.laje, x0 + pt / 2 - 0.06, base + h + ph / 2, cz, { cast });
    if (abertura && w > 2.4 && d > 2.4) {
      let ox = cx + (r() - 0.5) * (w - 2.2) * 0.6;
      let oz = cz + (r() - 0.5) * (d - 2.2) * 0.6;
      if (aberturaEm) [ox, oz] = aberturaEm;
      this.sbox(1.0, 0.03, 1.0, M.escuro, ox, base + h + 0.05, oz, { cast: false });
      for (const [dx, dz, ww, dd] of [[0, 0.56, 1.24, 0.12], [0, -0.56, 1.24, 0.12], [0.56, 0, 0.12, 1.0], [-0.56, 0, 0.12, 1.0]]) this.sbox(ww, 0.1, dd, M.laje2, ox + dx, base + h + 0.07, oz + dz, { cast: false });
      if (colide && base === 0) this.col.add(ox - 0.6, ox + 0.6, oz - 0.6, oz + 0.6, PAREDE);
    }
    if (janelas) {
      const nz = Math.max(1, Math.floor(w / 1.8));
      for (let i = 0; i < nz; i++) if (r() < 0.7) this.sbox(0.42, 0.55, 0.06, M.escuro, x0 + (i + 0.5) * (w / nz), base + h * 0.68, z1 + 0.02, { cast: false });
      const nx = Math.max(1, Math.floor(d / 1.8));
      for (let i = 0; i < nx; i++) if (r() < 0.6) this.sbox(0.06, 0.55, 0.42, M.escuro, x1 + 0.02, base + h * 0.68, z0 + (i + 0.5) * (d / nx), { cast: false });
    }
    if (porta) {
      const { face, at, w: dw = 0.95 } = porta;
      if (face === 'z') {
        this.sbox(dw, 1.95, 0.08, M.porta, at, base + 0.975, z1 + 0.03, { cast: false });
        this.sbox(dw + 0.36, 0.22, 0.2, M.laje2, at, base + 2.06, z1 + 0.08);
        this.sbox(dw + 0.2, 0.08, 0.35, M.laje, at, base + 0.04, z1 + 0.17, { cast: false });
      } else {
        this.sbox(0.08, 1.95, dw, M.porta, x1 + 0.03, base + 0.975, at, { cast: false });
        this.sbox(0.2, 0.22, dw + 0.36, M.laje2, x1 + 0.08, base + 2.06, at);
        this.sbox(0.35, 0.08, dw + 0.2, M.laje, x1 + 0.17, base + 0.04, at, { cast: false });
      }
    }
    if (escada) {
      const { face, de, dir = 1 } = escada;
      const n = Math.round(h / 0.3);
      for (let i = 0; i < n; i++) {
        const yy = (i + 1) * 0.3;
        if (face === 'x') {
          const z = de + dir * i * 0.32;
          this.sbox(0.7, yy, 0.32, M.laje, x1 + 0.35, base + yy / 2, z);
          if (colide) this.col.add(x1, x1 + 0.7, z - 0.16, z + 0.16, base + yy);
        } else {
          const x = de + dir * i * 0.32;
          this.sbox(0.32, yy, 0.7, M.laje, x, base + yy / 2, z1 + 0.35);
          if (colide) this.col.add(x - 0.16, x + 0.16, z1, z1 + 0.7, base + yy);
        }
      }
    }
    if (colide) this.col.add(x0, x1, z0, z1, base + h);
  }

  // degraus de pedra lavrada ao longo de +z, começando em z0: o degrau i tem o topo em y0 + alt·(i+1) (alt < 0 desce) e é um bloco maciço
  // até `fundo` (o chão de baixo), com colisão
  degrausZ(x0: number, x1: number, z0: number, n: number, alt: number, prof: number, y0 = 0, fundo = -3) {
    for (let i = 0; i < n; i++) {
      const top = y0 + alt * (i + 1);
      const h = top - fundo;
      const z = z0 + i * prof + prof / 2;
      this.sbox(x1 - x0, h, prof, this.M.laje, (x0 + x1) / 2, fundo + h / 2, z);
      this.col.add(x0, x1, z - prof / 2, z + prof / 2, top);
    }
  }

  // UMA FRASE NUMA PAREDE (ver frases.ts): `rotY` 0 = parede virada para +z, π/2 = virada para +x. Devolve a malha (o material guarda o
  // emissivo para a noite).
  frase(lines: string[][], op: OpcoesFrase, pos: THREE.Vector3, rotY: number, emissivo = op.mode === 'giz' ? EMISSIVO.giz : EMISSIVO.talhado) {
    const { tex, w, h } = texturaFrase(lines, op);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w / PPM, h / PPM), materialFrase(tex, emissivo));
    m.position.copy(pos);
    m.rotation.y = rotY;
    m.receiveShadow = true;
    this.cena.add(m);
    return m;
  }
}
