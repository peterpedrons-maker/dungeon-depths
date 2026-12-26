// LÁ FORA, DE MANHÃ (o final Absolver): o pátio em ruínas da abertura (rooms/vestibulo.ts: a mesma mureta, os mesmos postes, as mesmas pedras) sem a neblina: em volta há um campo. (0;0;0) é o
// meio do poço, ao nível do chão. É a única luz de dia do jogo.
import * as THREE from 'three';
import { drawText, LINE, wrap } from '../../book/font';
import { HER_PAGES, HER_RELATO } from '../../story/herpages';
import { tx } from '../../i18n';
import { masonry, reliefMat, ST } from '../arch';
import { noise3, pxTex, usePalette } from '../fundo';
import type { Ar, Palco } from '../engine/finais';
import { fazCampo } from './campo';
import { acaso, Cena, fazChave, fazDado, passa, V } from './base';

export const AR_MANHA: Ar = { cor: 0xd3e3ea, perto: 9, longe: 46, luz: 0xc3d4e2, forca: 1.5, paleta: 72 };
const R0 = 1.2;
const R1 = 1.63;
const ALTO = 0.8;

export function lugarFora(palco: Palco, todas: Cena[]) {
  usePalette(72);
  const c = new Cena(palco, todas);
  const g = c.g;
  const lam = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);

  // ── o pátio: a pedra velha ao sol ──
  const pedra = reliefMat(masonry({ rows: [18, 26], blocks: [26, 50], seed: 3701, theme: 'ruin' }), 2.4, 0xfff4dc);
  const uvM = (geo: THREE.BufferGeometry, su: number, sv: number) => {
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    return geo;
  };
  const laje = new THREE.Mesh(uvM(new THREE.CircleGeometry(4.7, 26), 4, 4).rotateX(-Math.PI / 2).translate(0, 0.015, 0), pedra);
  laje.receiveShadow = true;
  g.add(laje);
  const prof: [number, number][] = [[R0, 0.2], [R0, ALTO - 0.05], [R0 + 0.04, ALTO], [R1 - 0.04, ALTO], [R1, ALTO - 0.05], [R1, 0]];
  const mureta = new THREE.Mesh(uvM(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40), 10 / ST, 0.9), pedra);
  pedra.side = THREE.DoubleSide;
  mureta.castShadow = mureta.receiveShadow = true;
  g.add(mureta);
  const pau = lam({ color: 0x8a6a4a });
  const cx = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, ry = 0, rz = 0) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (m === pedra) uvM(geo, w / ST, h / ST);
    const me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z);
    me.rotation.set(0, ry, rz);
    me.castShadow = me.receiveShadow = true;
    g.add(me);
    return me;
  };
  for (const s of [-1, 1]) cx(0.15, 2.15, 0.15, s * (R1 + 0.05), 1.07, 0, pau, 0, -0.03 * s);
  cx(2 * R1 + 0.5, 0.13, 0.13, 0, 2.08, 0, pau);
  cx(3.2, 1.1, 0.5, -3.6, 0.5, 2.4, pedra, 0.5);
  cx(2.4, 1.7, 0.5, 3.9, 0.8, -1.2, pedra, -0.9);
  cx(0.6, 2.8, 0.6, -2.8, 1.35, -2.6, pedra, 0.2);
  cx(1.8, 0.7, 0.45, 2.6, 0.3, 3.2, pedra, 0.25);
  for (const [x, z, s] of [[1.9, 1.9, 0.22], [-2.1, -1.1, 0.3], [-2.2, 1.6, 0.18], [2.3, -2.4, 0.26]]) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), lam({ color: 0xa89f91, flatShading: true }));
    m.position.set(x, s * 0.6, z);
    m.castShadow = true;
    g.add(m);
  }
  // ── a boca: rasa, cheia de pó branco ──
  {
    const geo = new THREE.CircleGeometry(R0 + 0.01, 30, 0, Math.PI * 2);
    const disco = new THREE.RingGeometry(0.001, R0 + 0.01, 30, 7).rotateX(-Math.PI / 2);
    geo.dispose();
    const p = disco.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.05 * noise3(p.getX(i) * 2.2, p.getZ(i) * 2.2, 5, 2) + 0.06 * (1 - Math.hypot(p.getX(i), p.getZ(i)) / R0));
    disco.computeVertexNormals();
    const k = document.createElement('canvas');
    k.width = k.height = 64;
    const x2 = k.getContext('2d')!;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) (x2.fillStyle = ['#e6e0d2', '#ffffff', '#ecf2f0', '#ffffff'][Math.floor(acaso(x * 67 + y, 9) * 4)]), x2.fillRect(x, y, 1, 1);
    const m = new THREE.Mesh(disco, lam({ map: pxTex(k), color: 0xb0b0ae, emissive: 0x4a4a48 }));
    m.position.y = ALTO - 0.17;
    m.receiveShadow = true;
    g.add(m);
  }
  // ── o sol: baixo, de trás e da direita de quem olha o campo; dourado ──
  const sol = c.kit.light(9, 7.5, -8, 0xffe6b8, 620);
  sol.range = 60;
  sol.shadow = true;
  const enche = c.kit.light(-3.5, 4.5, 6.5, 0xd8e6f2, 60);
  enche.range = 20;

  // ── em cima da mureta: o caderno dela aberto, a chave a segurar a página, e o dado ──
  const mesa = new THREE.Group();
  mesa.position.set(0, ALTO, (R0 + R1) / 2);
  g.add(mesa);
  const cad = fazCaderno();
  cad.g.position.set(-0.06, 0.012, 0);
  cad.g.rotation.y = 0.05;
  mesa.add(cad.g);
  const chave = fazChave(true);
  chave.scale.setScalar(0.46);
  chave.position.set(0.075, 0.034, 0.105);
  chave.rotation.set(0, 0.24, 0);
  mesa.add(chave);
  const dado = fazDado({ semRosto: true });
  dado.brilho(0.12);
  dado.g.scale.setScalar(0.13);
  dado.g.position.set(0.33, 0.066, -0.03);
  dado.g.rotation.y = 0.62; // (o TRÊS em cima, o DOIS e o UM dos lados)
  mesa.add(dado.g);
  c.pronta();
  const longe = new THREE.Group(); // (fora do `bake`: quase tudo ali se mexe)
  g.add(longe);
  const pecas = fazCampo(longe);
  let campo = pecas.next();
  while (!campo.done) campo = pecas.next();
  const anda = campo.value;
  return {
    c,
    mesa,
    cad,
    dado,
    sol,
    anda,
  };
}

// uma página do caderno dela, com a letra de sempre (book/font.ts)
export function folhaDela(paras: string[], esq: boolean) {
  const [PW, PH] = [132, 176];
  const k = document.createElement('canvas');
  k.width = PW;
  k.height = PH;
  const x = k.getContext('2d')!;
  for (let j = 0; j < PH; j++)
    for (let i = 0; i < PW; i++) {
      const lombo = esq ? PW - i : i;
      const beira = Math.min(i, PW - i, j, PH - j);
      x.fillStyle = lombo < 5 ? '#b98a58' : lombo < 11 ? '#dcbc84' : beira < 2 && acaso(i * 7 + j) < 0.5 ? '#dcbc84' : acaso(i * 199 + j, 3) < 0.04 ? '#e6dfa6' : '#f0deb4';
      x.fillRect(i, j, 1, 1);
    }
  let y = 18;
  x.fillStyle = 'rgba(138,90,52,0.28)';
  for (let r = 0; r < 14; r++) x.fillRect(14, y + 8 + r * LINE, PW - 26, 1);
  for (const [n, p] of paras.entries()) {
    if (n) y += LINE;
    for (const l of wrap(p, 18)) {
      if (y > PH - 16) break;
      drawText(x, l, 14, y, '#5e3b24');
      y += LINE;
    }
  }
  return pxTex(k, false);
}

// ══ O CADERNO DELA ══ aberto: à esquerda a última página do relato, à direita a folha que começa por «escrevi.» (story/herpages.ts, as palavras de sempre). O vento levanta o canto de fora
function fazCaderno() {
  const PW = 132;
  const PH = 176;
  const L = 0.19;
  const A = (L * PH) / PW;
  const g = new THREE.Group();
  const couro = new THREE.MeshLambertMaterial({ color: 0x5e3b24, emissive: 0x1a0f08 });
  const miolo = new THREE.MeshLambertMaterial({ color: 0xc4a878 });
  for (const s of [-1, 1]) {
    const capa = new THREE.Mesh(new THREE.BoxGeometry(L + 0.012, 0.008, A + 0.016).translate((s * (L + 0.008)) / 2, 0.002, 0), couro);
    capa.castShadow = capa.receiveShadow = true;
    const mio = new THREE.Mesh(new THREE.BoxGeometry(L - 0.004, 0.012, A - 0.006).translate((s * L) / 2, 0.011, 0), miolo);
    mio.receiveShadow = true;
    g.add(capa, mio);
  }
  const nota = HER_PAGES.find((p) => p.id === 'nota')!;
  const pag = (map: THREE.Texture, s: number) => {
    const geo = new THREE.PlaneGeometry(L, A, 10, 8).rotateX(-Math.PI / 2).translate((s * L) / 2, 0, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, color: 0xf0ece4, emissive: 0x2a2620 }));
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  const esq = pag(folhaDela(HER_RELATO[HER_RELATO.length - 1].map((p) => tx(p)), true), -1);
  const dir = pag(folhaDela(nota.body.map((p) => tx(p)), false), 1);
  const curva = (m: THREE.Mesh, s: number, w: number) => {
    const p = m.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const u = Math.abs(((i % 11) / 10) * L - (s < 0 ? L : 0)) / L; // 0 no lombo, 1 fora
      const z = p.getZ(i);
      const v = (z + A / 2) / A; // 0 no alto da folha, 1 embaixo (onde está a chave)
      const solta = w * passa(u, 0.35, 1) * (1 - passa(v, 0.35, 0.78));
      p.setY(i, 0.019 + 0.011 * Math.sin(Math.min(1, u * 1.35) * Math.PI) * (1 - 0.3 * u) + solta * 0.075);
      p.setX(i, s * (u * L - solta * 0.03));
    }
    p.needsUpdate = true;
    m.geometry.computeVertexNormals();
  };
  curva(esq, -1, 0);
  curva(dir, 1, 0);
  return { g, vento: (w: number) => curva(dir, 1, w) };
}
