// NO AR (o final secreto, docs/cap7/secreto.md, plano 6): o dado roda devagar, parado no meio da tela, e TUDO GIRA EM VOLTA DELE, um lugar de cada vez, sempre para o mesmo lado: a parede lisa, três salas
// do jogo, a do Juiz a apagar-se, e ela, que perde o peso. Quem roda é a câmera (o alto dela), nunca as coisas: por isso o manto cai para o chão dela, onde quer que ele esteja na imagem.
import * as THREE from 'three';
import type { Ar, FinaisCtx, Palco, Quadro } from '../engine/finais';
import type { RoomBuilder } from '../types';
import type { Emitter } from '../kit';
import { vesteMateria } from '../materia';
import { poePe } from '../pe';
import { poeVelas } from '../velas';
import { applyShadowFlags } from '../engine/shadowflags';
import { makeEco, type Eco } from '../ecos';
import { configStore } from '../../story/config';
import { paletaComDado, pxTex } from '../fundo';
import { acaso, Cena, entre, limita, passa, V } from './base';
import { makeCorpo, type Corpo } from '../corpo';
import { DUR, LUGARES } from './lancarTempos';
import type { fazDadoGemas } from './cubo';

const RAD = Math.PI / 180;
const VEL = 33; // (graus por segundo) o giro, em cheio
const ARRANCA = 2.2; // (s) o que ele leva a chegar lá, e a parar
// o ângulo da imagem no segundo `t`: a velocidade sobe e desce em seno, e a soma é o ângulo
const angulo = (t: number) => {
  const T = DUR.ar;
  const rampa = (x: number) => (x <= 0 ? 0 : x >= ARRANCA ? x - ARRANCA / 2 : x / 2 - (ARRANCA / (2 * Math.PI)) * Math.sin((Math.PI * x) / ARRANCA));
  return VEL * (t <= T - ARRANCA ? rampa(t) : rampa(T - ARRANCA) + rampa(ARRANCA) - rampa(T - t));
};

// UM LUGAR: onde está a câmera (anda de `de` a `ate`), para onde olha, e o que se mexe nele
export interface Lugar {
  c: Cena;
  ar: Ar;
  de: THREE.Vector3;
  ate: THREE.Vector3;
  olha: THREE.Vector3;
  olha2?: THREE.Vector3;
  fov?: number;
  perto?: number; // (m) a que distância fica o dado
  luz?: number; // quanto o dado alumia
  tomba?: number; // (graus) o que a imagem já vem virada, por cima do giro
  sombra?: { luz: number; a: number; corpo: number }; // a sombra dele (corpo.ts), a atravessar o lugar: a força da luz que a faz, e a que distância da câmera estão ela e ele (m)
  entra?(q: Quadro): void;
  anda?(q: Quadro, s: number): void; // `s`: segundos neste lugar
}

// ══ AS COISAS SOLTAS ══ o que estava pousado e já não está: folhas, cadernos, pesos. À volta do caminho da câmera, longe dela o bastante para nunca taparem o dado
let papelT: THREE.Texture | null = null;
const folhaEscrita = () => {
  if (papelT) return papelT;
  const k = document.createElement('canvas');
  k.width = 24;
  k.height = 32;
  const x = k.getContext('2d')!;
  x.fillStyle = '#e8d8b0';
  x.fillRect(0, 0, 24, 32);
  x.fillStyle = '#a88860';
  for (let j = 0; j < 8; j++) for (let i = 3; i < 21; i++) if (acaso(i * 7 + j * 31, 5) > 0.3 && !(j === 7 && i > 12)) x.fillRect(i, 4 + j * 3, 1, 1);
  return (papelT = pxTex(k, false));
};
type Coisa = 'papel' | 'livro' | 'peso' | 'giz';
export function fazSoltas(c: Cena, meio: THREE.Vector3, eixo: THREE.Vector3, o: { que: Coisa[]; n: number; r0: number; r1: number; longe: [number, number]; semente: number; chao?: number; tecto?: number }) {
  const papel = new THREE.MeshLambertMaterial({ map: folhaEscrita(), side: THREE.DoubleSide, emissive: 0x2a2418 });
  const capa = [0x5a3a26, 0x3d4a44, 0x5e2a2a, 0x46425e].map((h) => new THREE.MeshLambertMaterial({ color: h }));
  const miolo = new THREE.MeshLambertMaterial({ color: 0xcdb88c });
  const ferro = new THREE.MeshLambertMaterial({ color: 0x6a6e78 });
  const giz = new THREE.MeshLambertMaterial({ color: 0xf2f4ff, emissive: 0x6c707c });
  const gP = new THREE.PlaneGeometry(0.3, 0.4, 5, 2);
  {
    const p = gP.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 11 + 0.6) + 0.02 * Math.sin(p.getY(i) * 9));
    gP.computeVertexNormals();
  }
  const lado = V().crossVectors(eixo, Math.abs(eixo.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize();
  const alto = V().crossVectors(lado, eixo).normalize();
  const itens = Array.from({ length: o.n }, (_, i) => {
    const r = (k: number) => acaso(i * 13 + o.semente, k);
    const que = o.que[i % o.que.length];
    const g = new THREE.Group();
    const caixa = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.castShadow = true;
      g.add(b);
    };
    if (que === 'papel') g.add(new THREE.Mesh(gP, papel));
    else if (que === 'livro') {
      // aberto a meio, como um pássaro
      const m = capa[i % 4];
      for (const s of [-1, 1]) {
        const f = new THREE.Group();
        const a = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.36).translate(s * 0.13, 0, 0), m);
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.32).translate(s * 0.12, 0.035, 0), miolo);
        a.castShadow = true;
        f.add(a, b);
        f.rotation.z = s * (0.25 + 0.5 * r(8));
        g.add(f);
      }
    } else if (que === 'peso') {
      const e = 0.7 + 0.7 * r(9);
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.3, 10), ferro);
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 5, 12).translate(0, 0.22, 0), ferro);
      a.castShadow = true;
      g.add(a, b);
      g.scale.setScalar(e);
    } else caixa(0.035, 0.16, 0.035, giz);
    // num anel em volta do eixo do olhar (nunca no meio, que é do dado)
    const an = ((i + 0.6 * r(1)) / o.n) * Math.PI * 2 * 2.6;
    const raio = entre(o.r0, o.r1, Math.sqrt(r(2)));
    const d = entre(o.longe[0], o.longe[1], r(3));
    const p0 = meio.clone().addScaledVector(eixo, d).addScaledVector(lado, Math.cos(an) * raio).addScaledVector(alto, Math.sin(an) * raio);
    if (o.chao !== undefined) p0.y = Math.max(o.chao + 0.3, p0.y);
    if (o.tecto !== undefined) p0.y = Math.min(o.tecto - 0.3, p0.y);
    c.g.add(g);
    const va = V(r(4) - 0.5, r(5) - 0.3, r(6) - 0.5).multiplyScalar(0.22);
    const ax = V(r(10) - 0.5, r(11) - 0.5, r(12) - 0.5).normalize();
    return { g, p0, va, ax, w: 0.3 + 0.7 * r(7), f: r(13) * 6.28 };
  });
  return (s: number) => {
    for (const i of itens) {
      i.g.position.copy(i.p0).addScaledVector(i.va, s);
      i.g.quaternion.setFromAxisAngle(i.ax, i.f + i.w * s);
    }
  };
}
// os ecos que também perderam o chão: de braços abertos, a rodar devagar
export function fazEcosSoltos(c: Cena, onde: [number, number, number, number][]) {
  const es = onde.map(([x, y, z, yaw], i) => {
    const a = { armR: [0.5, 1.1, 0.5] as [number, number, number], armL: [0.3, 1.0, 0.6] as [number, number, number], legR: [0.35, 0.6] as [number, number], legL: [-0.1, 0.4] as [number, number], head: -0.2 };
    const b = { ...a, armR: [0.7, 1.4, 0.3] as [number, number, number], armL: [0.1, 1.3, 0.4] as [number, number, number], legL: [0.2, 0.7] as [number, number], head: 0.1 };
    const e: Eco = makeEco({ x: 0, z: 0, yaw: 0, period: 7 + i, delay: i * 1.7, seed: 41 + i * 7, n: 260, gain: 2, keys: [[0, a], [0.5, b]] });
    const g = new THREE.Group();
    e.points.position.y = -0.95; // (rodam pelo meio do corpo)
    g.add(e.points);
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    c.g.add(g);
    return { e, g, y, i };
  });
  return (t: number, s: number) => {
    for (const { e, g, y, i } of es) {
      e.update(t + 30);
      g.position.y = y + 0.16 * s;
      g.rotation.x = 0.35 * Math.sin(i * 2 + 0.3) + (0.12 + 0.05 * i) * s;
      g.rotation.z = (i % 2 ? -1 : 1) * 0.16 * s;
    }
  };
}

// ══ UMA SALA DO JOGO ══ inteira, sem as portas (do ar, só se vê o que há dentro)
export function* salaNoAr(palco: Palco, faz: RoomBuilder, forca = 1): Generator<void | undefined, { c: Cena; ar: Ar; r: ReturnType<RoomBuilder> }> {
  const c = new Cena(palco, palco.cenas);
  const r = palco.monta((ctx) => {
    const s = faz(ctx);
    s.skip?.();
    return s;
  });
  palco.grupo.remove(r.group);
  c.g.add(r.group);
  yield;
  const nome = r.name.replace(/^Sala \d+ · /, '');
  vesteMateria(r.group);
  if (!r.group.userData.ownShadows) applyShadowFlags(r.group);
  yield;
  poePe(r.group, nome, r.theme ?? 'crypt');
  yield;
  const era = r.emitters.length;
  poeVelas(r.group, nome, r.emitters, [r.entry ?? { x: 0, z: r.entranceZ, dx: 0, dz: -1 }, r.exit ?? { x: 0, z: r.doorZ, dx: 0, dz: -1 }]);
  palco.acende(r.emitters.slice(era), r.group);
  yield;
  return { c, r, ar: { cor: new THREE.Color(r.fog.color).getHex(), perto: r.fog.near, longe: r.fog.far, luz: r.ambient.color, forca: r.ambient.intensity * forca, paleta: r.chapter ?? 1 } };
}

// ══ O PLANO ══
export function fazNoAr(cx: FinaisCtx, palco: Palco, gemas: ReturnType<typeof fazDadoGemas>, lugares: (Lugar | undefined)[]) {
  const D = gemas.g;
  const luzes = new Map<Lugar, Emitter>();
  const sombras = new Map<Lugar, { luz: Emitter; corpo: Corpo; g: THREE.Group }>();
  let agora = -1;
  const olha = V();
  const onde = V();
  const frente = V();
  const alto = V();
  const lado = V();
  const M = new THREE.Matrix4();
  const pose = new THREE.Quaternion();
  const e = new THREE.Euler();
  return {
    // a luz que sai dos furos, em cada lugar (chamar antes do `pronta()` dele)
    alumia(l: Lugar) {
      const x = l.c.kit.light(0, 0, 0, 0xffeccc, 0);
      x.range = 7;
      luzes.set(l, x);
      if (!l.sombra) return [x];
      // ele também está no ar: ninguém o vê, só a sombra, que passa pelas paredes
      const luz = l.c.kit.light(0, 0, 0, 0xfff0d8, 0);
      luz.range = 16;
      luz.shadow = true;
      luz.sombraDe = 0.3;
      const corpo = makeCorpo(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
      const g = new THREE.Group();
      corpo.malha.position.y = -1; // (roda pelo meio do corpo)
      corpo.malha.castShadow = true;
      g.add(corpo.malha);
      l.c.g.add(g);
      sombras.set(l, { luz, corpo, g });
      return [x, luz];
    },
    entra() {
      agora = -1;
      palco.grupo.add(D);
    },
    sai() {
      cx.camera.up.set(0, 1, 0);
    },
    anda(q: Quadro) {
      const t = q.t;
      let n = 0;
      while (n + 1 < LUGARES.length && t >= LUGARES[n + 1]) n++;
      while (n > 0 && !lugares[n]) n--;
      const l = lugares[n]!;
      const corta = n !== agora;
      const s = t - LUGARES[n];
      const dur = (LUGARES[n + 1] ?? DUR.ar) - LUGARES[n];
      if (corta) {
        agora = n;
        l.c.mostra();
        palco.corta();
        q.ar({ ...l.ar, paleta: paletaComDado(l.ar.paleta) });
        l.entra?.(q);
        if (n) q.som('ar.lugar', n);
      }
      l.anda?.(q, s);
      const u = limita(s / dur, 0, 1);
      onde.lerpVectors(l.de, l.ate, u);
      olha.copy(l.olha);
      if (l.olha2) olha.lerp(l.olha2, u);
      frente.subVectors(olha, onde).normalize();
      // o alto da câmera roda em volta do olhar
      const a = (angulo(t) * (configStore.get().reduceMotion ? 0.12 : 1) + (l.tomba ?? 0)) * RAD;
      alto.set(0, 1, 0).applyAxisAngle(frente, a);
      if (Math.abs(frente.y) > 0.98) alto.set(1, 0, 0).applyAxisAngle(frente, a);
      cx.camera.up.copy(alto);
      l.c.cam(q, onde, olha, l.fov ?? 62, corta, 0);
      // o dado: no eixo do olhar, com o alto dele no alto da tela; roda só em volta de si, e o UM inclina-se para nós (a face de baixo nunca se vê)
      lado.crossVectors(frente, alto).normalize();
      alto.crossVectors(lado, frente).normalize();
      M.makeBasis(lado, alto, V().copy(frente).negate());
      const d = l.perto ?? 1.45;
      D.scale.setScalar(0.34);
      const no = onde.clone().addScaledVector(frente, d);
      D.position.copy(no).add(l.c.g.position);
      D.quaternion.setFromRotationMatrix(M).multiply(pose.setFromEuler(e.set(0.62 + 0.16 * Math.sin(t * 0.5), 0.55 * t + 0.4, 0.1 * Math.sin(t * 0.7), 'XYZ')));
      const x = luzes.get(l);
      if (x) {
        x.pos.copy(no).addScaledVector(frente, 0.5).addScaledVector(alto, -0.9);
        x.intensity = l.luz ?? 4;
      }
      const so = sombras.get(l);
      if (so) {
        // a luz já passado o dado (que assim não a apanha na cara), ele adiante (ninguém o vê), a passar de um lado ao outro, de braços e pernas soltos
        lado.crossVectors(frente, alto.set(0, 1, 0)).normalize();
        so.luz.pos.copy(onde).addScaledVector(frente, l.sombra!.a).addScaledVector(alto, 0.9);
        so.luz.intensity = l.sombra!.luz;
        so.corpo.update(Math.max(1e-3, q.dt), { yaw: 0, pitch: 0.2, bob: 0.9 + 1.4 * s, amp: 0.8, dado: false });
        so.g.position.copy(onde).addScaledVector(frente, l.sombra!.corpo).addScaledVector(lado, entre(2.2, -2.2, u)).addScaledVector(alto, 0.8 - 0.4 * u);
        so.g.rotation.set(0.35 + 0.3 * u, Math.atan2(-frente.x, -frente.z) + 0.9, 1.1 * u - 0.7);
      }
      if (n === lugares.length - 1) q.veu(0, passa(t, DUR.ar - 0.25, DUR.ar));
    },
  };
}
