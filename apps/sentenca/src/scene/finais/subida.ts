// A SUBIDA (o final Absolver): o risco abriu degraus à volta da coluna de luz. Quem sobe vê em volta a Casa ser escrita, depois só risco, depois nada; e à frente, sempre um pouco acima, o pó.
import * as THREE from 'three';
import type { Palco, Quadro } from '../engine/finais';
import { C7_LINHAS } from '../../story/c7textos';
import { glyphStrip, pxTex, worldUV } from '../fundo';
import { fineDust, lightShaft } from '../fx';
import { smoothTexture } from '../rooms/cap7estilo';
import { acaso, Cena, entre, fazPo, fazRisco, macio, passa, V } from './base';

const DA = 0.235; // o giro de cada degrau
const DY = 0.19; // e a altura
const N = 74;
const RI = 2.15;
const RO = 3.75;
const RP = 5.6; // a parede

export function fazSubida(palco: Palco, todas: Cena[]) {
  const c = new Cena(palco, todas);
  const g = c.g;
  const M = new THREE.MeshLambertMaterial({ map: smoothTexture(761, 176) });
  // os degraus: cunhas soltas no ar, com a beira de dentro acesa pelo risco
  const ponto = (r: number, a: number, y: number) => V(Math.cos(a) * r, y, -Math.sin(a) * r);
  const forma = (() => {
    const s = new THREE.Shape();
    const h = DA * 0.56;
    s.moveTo(Math.cos(-h) * RI, Math.sin(-h) * RI);
    s.absarc(0, 0, RO, -h, h, false);
    s.lineTo(Math.cos(h) * RI, Math.sin(h) * RI);
    s.absarc(0, 0, RI, h, -h, true);
    return s;
  })();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.13, bevelEnabled: false, curveSegments: 3 }).rotateX(-Math.PI / 2).translate(0, -0.13, 0);
  worldUV(geo, 3);
  const deg = new THREE.InstancedMesh(geo, M, N);
  const m = new THREE.Matrix4();
  for (let i = 0; i < N; i++) deg.setMatrixAt(i, m.makeRotationY(i * DA).setPosition(0, i * DY, 0));
  deg.frustumCulled = false;
  g.add(deg);
  const pts: { p: THREE.Vector3; n: THREE.Vector3 }[] = [];
  for (let i = 0; i < N; i++) {
    pts.push({ p: ponto(RI + 0.03, (i - 0.5) * DA, i * DY + 0.012), n: V(0, 1, 0) }, { p: ponto(RI + 0.03, (i + 0.5) * DA, i * DY + 0.012), n: V(0, 1, 0) });
  }
  const risco = fazRisco(pts, 0.05, { passo: 0.1, semente: 11 });
  risco.ate(1);
  g.add(risco.m);
  // a coluna de luz
  lightShaft(g, V(0, 34, 0), V(0, -4, 0), 1.7, 1.7, 0xf6f4ec, 0.32);
  fineDust(g, V(0, 18, 0), V(0, -2, 0), 1.4, 1.4, 420, 0xffffff);
  // a parede em volta: a escrita das sete linhas, em anéis; mais acima, o que resta de cada linha é um risco; depois, nada
  const F = 9.0; // (até onde há parede)
  const pedra = new THREE.Mesh(new THREE.CylinderGeometry(RP + 0.05, RP + 0.05, F + 3, 40, 1, true).translate(0, (F - 3) / 2, 0), new THREE.MeshLambertMaterial({ map: smoothTexture(763, 140), side: THREE.BackSide, transparent: true }));
  {
    const uv = pedra.geometry.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 12, uv.getY(i) * 4);
  }
  g.add(pedra);
  const aneis: { m: THREE.Mesh; y: number }[] = [];
  let k = 0;
  for (let y = -1.6; y < 13.5; y += 0.46, k++) {
    const escrita = y < 5.4 + 1.2 * acaso(k, 2);
    let tex: THREE.Texture;
    let rep = 1;
    if (escrita) {
      const s = glyphStrip([C7_LINHAS[k % 7], C7_LINHAS[(k + 3) % 7]], { ink: '#f1ebd9', thick: 3 });
      tex = pxTex(s.canvas, true);
      rep = (2 * Math.PI * RP) / (s.units * 0.36);
    } else {
      // o risco: um traço comido, cada vez com mais falhas
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 32;
      const x = cv.getContext('2d')!;
      const falha = passa(y, 6, 13.5);
      x.fillStyle = '#ffffff';
      for (let i = 0; i < 512; i++) if (acaso(Math.floor(i / (5 + (k % 5))), k) > falha * 0.96) x.fillRect(i, 15 + Math.round(Math.sin(i * 0.07 + k)), 1, 2);
      tex = pxTex(cv, true);
      rep = 7;
    }
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.x = -rep; // (visto de dentro, a escrita lê-se direita)
    const an = new THREE.Mesh(new THREE.CylinderGeometry(RP, RP, 0.36, 48, 1, true).rotateY(k * 1.7).translate(0, y, 0), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, transparent: true, alphaTest: 0.3, color: 0xb4b4b8, fog: true }));
    an.renderOrder = 2;
    g.add(an);
    aneis.push({ m: an, y });
  }
  const luz = c.kit.light(0, 4, 0, 0xf6f4ec, 46);
  luz.range = 9;
  // o pó
  const po = fazPo(340);
  g.add(po.p);
  c.pronta();
  // (o fundo: sem nada atrás, o pó de luz não se vê)
  const fundo = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 60, 20, 1, false).translate(0, 12, 0), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false }));
  fundo.renderOrder = -2;
  g.add(fundo);
  const escuro = new THREE.Color(0x050506);
  const claro = new THREE.Color(0xecf2f0);
  const cor = new THREE.Color();
  return {
    c,
    anda(q: Quadro) {
      const t = q.t;
      const u = 0.12 * q.u + 0.88 * (q.u * q.u * (3 - 2 * q.u)) * 1;
      const i = entre(7, 50, u);
      const a = i * DA;
      const passo = i * Math.PI; // (um degrau, um passo)
      const y = i * DY + 1.6 + 0.035 * Math.abs(Math.sin(passo));
      const olho = ponto(3.0, a, y).add(V(0, 0, 0));
      const frente = ponto(2.55, a + 0.85, y + 0.62 + 0.25 * q.u);
      luz.pos.set(0, y + 0.6, 0);
      const L = macio(passa(q.u, 0.45, 1));
      cor.lerpColors(escuro, claro, L * L);
      fundo.material.color.copy(cor);
      q.ar({ cor: cor.getHex(), perto: entre(5, 1.5, L), longe: entre(17, 11, L), luz: 0xe6e6ea, forca: entre(0.5, 1.7, L), paleta: 7 });
      // o pó: um punhado solto, sem forma de gente, que vai à frente e espera
      const centro = ponto(2.75, a + 0.95 + 0.06 * Math.sin(t * 0.8), y + 0.5 + 0.12 * Math.sin(t * 1.1) + 1.6 * macio(passa(q.u, 0.82, 1)));
      for (let n = 0; n < po.n; n++) {
        const b = acaso(n, 1) * 6.283 + t * (0.25 + 0.5 * acaso(n, 5));
        const r = 0.05 + 0.42 * acaso(n, 2) ** 1.5 * (1 + 0.25 * Math.sin(t * 1.3 + n));
        const atras = acaso(n, 6) ** 3 * 0.9; // (uma cauda que ficou para trás)
        po.poe(n, centro.x + Math.cos(b) * r + Math.sin(a) * atras * 0.9, centro.y + (acaso(n, 3) - 0.5) * 0.8 + 0.1 * Math.sin(t * 2 + n) - atras * 0.45, centro.z + Math.sin(b) * r + Math.cos(a) * atras * 0.9);
      }
      po.vai();
      pedra.material.opacity = 1;
      for (const s of aneis) (s.m.material as THREE.MeshBasicMaterial).color.setScalar(entre(0.62, 0.9, L));
      c.cam(q, olho, frente, 66, q.t === 0, 1.2);
      return i;
    },
  };
}
