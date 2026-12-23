// A CAL (PUZZLES_PROPOSTAS Ficha 1): escrita fosforescente verde-limão pálida que só aparece no ESCURO da Casa (`ctx.blackout`).
// Opacidade = 1 − nível de luz, só abaixo de 25% de luz. Não calcula luz de verdade: segue o próprio escuro (`ctx.dark()`).
// Na parede (`nx`, `nz`) ou no TETO (`ceil: true`: a frase olha para baixo e se lê de pé, olhando para cima, de frente para a porta).
// Quando a cal aparece pela 1ª vez, as palavras vão para o diário (`ctx.seen`).
import * as THREE from 'three';
import { makeInscription, type Inscription } from './inscription';
import type { Kit } from './kit';
import type { Ctx } from './types';

export const CAL_COLOR = new THREE.Color('#c8f0a0');

export interface CalText {
  ins: Inscription;
  group: THREE.Group;
  v: number; // 0..1, quanto está visível agora
  seen: boolean;
  update(): void;
}

export function makeCal(kit: Kit, ctx: Ctx, o: { words: string[]; x: number; y: number; z: number; nx?: number; nz?: number; ceil?: boolean; size?: number; seed?: number }): CalText {
  const g = new THREE.Group();
  g.position.set(o.x, o.y, o.z);
  // no teto: olha para baixo; para quem está de frente para a porta (−z) e olha para cima, o alto da tela é +z e a direita é +x
  if (o.ceil) g.rotation.set(Math.PI / 2, 0, 0);
  kit.group.add(g);
  const ins = makeInscription(g, { words: o.words, x: 0, y: 0, z: 0, nx: o.ceil ? 0 : (o.nx ?? 0), nz: o.ceil ? 1 : (o.nz ?? 1), size: o.size ?? 0.3, age: 0.05, seed: o.seed ?? 51, hidden: true }, []);
  ins.center.set(o.x, o.y, o.z);
  for (const p of ins.panels) {
    p.mat.color.copy(CAL_COLOR);
    p.mat.emissive.copy(CAL_COLOR);
    p.mat.emissiveIntensity = 1.2;
    p.mat.fog = false;
  }
  ins.panels.forEach((_, i) => ins.setReveal(i, 0));
  const c: CalText = {
    ins,
    group: g,
    v: 0,
    seen: false,
    update() {
      const light = 1 - 0.92 * ctx.dark();
      c.v = light < 0.25 ? Math.min(1, (0.25 - light) / 0.12) : 0;
      ins.panels.forEach((_, i) => ins.setReveal(i, c.v));
      if (c.v > 0.6 && !c.seen) {
        c.seen = true;
        for (const w of ins.words) ctx.seen(w);
      }
    },
  };
  return c;
}

// (cenógrafo, DESIGN.md §163.1) O QUADRO DE FRASE VAZIO sob medida para a cal que ele guarda: a laje e a moldura talhada (o sulco largo e o fio
// claro de dentro, como o da Antecâmara Fria) com a largura da frase e um sulco pequeno EM VOLTA DA MARCA, onde a última palavra da cal cai. A
// medida vem dos painéis da própria cal (o quadro antigo tinha largura fixa: a frase passava das bordas e a marca caía fora do sulco dela).
// `x, y, z`: o ponto da PAREDE em frente ao qual a cal foi posta (a cal fica 6 cm à frente dele; a moldura, 5,5 cm). Não mexe na cal.
export function calFrame(kit: Kit, cal: CalText, o: { x: number; y: number; z: number; nx: number; nz: number; h?: number; pad?: number }) {
  const ry = Math.atan2(o.nx, o.nz);
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  let u0 = Infinity;
  let u1 = -Infinity;
  let mark = { u: 0, w: 0, h: 0 };
  for (const p of cal.ins.panels) {
    const g = p.mesh.geometry as THREE.PlaneGeometry;
    const u = p.mesh.position.x * c - p.mesh.position.z * s;
    const w = g.parameters.width;
    u0 = Math.min(u0, u - w / 2);
    u1 = Math.max(u1, u + w / 2);
    if (u >= mark.u || mark.w === 0) mark = { u, w, h: g.parameters.height };
  }
  const pad = o.pad ?? 0.16;
  const H = o.h ?? 0.62;
  const W = u1 - u0 + 2 * pad;
  const um = (u0 + u1) / 2; // o meio da frase, ao longo da parede (a partir do ponto da cal)
  const cx = o.x + c * um;
  const cz = o.z - s * um;
  kit.box(Math.abs(o.nz) > 0.5 ? W + 0.04 : 0.05, H + 0.02, Math.abs(o.nx) > 0.5 ? W + 0.04 : 0.05, kit.slab, cx + o.nx * 0.025, o.y, cz + o.nz * 0.025, false);
  const PX = 100; // pixels por metro (o mesmo grão da moldura antiga: 140 px em 1,36 m)
  const cw = Math.round(W * PX);
  const ch = Math.round(H * PX);
  const cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = ch;
  const g = cv.getContext('2d')!;
  const groove = (x: number, y: number, ww: number, hh: number, t: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(x, y, ww, t);
    g.fillRect(x, y + hh - t, ww, t);
    g.fillRect(x, y, t, hh);
    g.fillRect(x + ww - t, y, t, hh);
  };
  groove(3, 3, cw - 6, ch - 6, 4, '#2a2430');
  groove(5, 5, cw - 10, ch - 10, 1, '#8a8478');
  // o lugar da marca: um sulco em volta da última palavra (centrado nela, com folga)
  const mw = Math.round((mark.w + 0.08) * PX);
  const mh = Math.round((mark.h + 0.06) * PX);
  const mx = Math.round((mark.u - (um - W / 2)) * PX - mw / 2);
  groove(mx, Math.round((ch - mh) / 2), mw, mh, 3, '#2a2430');
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.05, depthWrite: false }));
  fm.position.set(cx + o.nx * 0.055, o.y, cz + o.nz * 0.055);
  fm.rotation.y = ry;
  kit.group.add(fm);
  return { w: W, cx, cz };
}
