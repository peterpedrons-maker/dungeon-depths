// A ARTE DA DESCIDA DE «O ABISMO» (cap. 5, s13; docs/cap5/arte.md). A pedra (a borda baixa do lado do vazio, os arcos, o beiral, a calha molhada) está em
// ../abismo.ts, porque é do lugar e se vê das outras salas; aqui, só o que existe com o jogador nesta:
//  · O CAMINHO DE VOLTA: uma corda na parede, por cima da beirada, de argola em argola, e seis lamparinas de barro. É o que diz que ali se anda; e, para quem
//    escorrega, é o que passa rente. As lamparinas pegam quando os quatro braseiros estão acesos, e não gastam luz do motor (são conta na pedra: `luzDeDentro`).
//  · ATRÁS DA QUEDA: a água que pinga do beiral até o lago, e os respingos no ar. Só ali.
//  · O QUE SE VÊ DE BAIXO: a janela da s12, acesa por dentro, e a beira da s4 com o fogo dela (as duas salas não estão montadas: são pinturas).
//  · A CHEGADA: a água se abre em anéis dos dois lados de quem acaba de descer.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AB, beiral, bloco, BOCAS, fundoY, juntaPedras, LINHA, luzDeDentro, NL, pinta, type Abismo } from '../abismo';
import { MURO, noMuro } from '../abismoMuro';
import { aguaQual } from '../agua';
import { noise3 } from '../fundo';
import { fxDim } from '../fx';
import type { Kit } from '../kit';
import type { Ctx } from '../types';
import { FLAME_H, FLAME_W } from '../textures';
import { segura } from './c5bemenceradoArte';
import { beiraDeLonge } from './c5parapeitoArte';
import { COR, noEscuro, torno } from './c5quemvemlaArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const L = LINHA[LINHA.length - 1].s;
const noPonto = (s: number, lat: number, h: number) => {
  const q = LINHA[Math.max(0, Math.min(LINHA.length - 1, Math.round((s / L) * (LINHA.length - 1))))];
  return V(q.p.x + q.lat.x * lat, q.p.y + h, q.p.z + q.lat.z * lat);
};
// (metros da boca) nenhuma perto do Contador, das palavras nem da tranca
const LAMPS = [13.5, 18.9, 24.6, 30.4, 37.2, 42.8];
// (e na margem do lago: no chão, ao pé de quem olha a água, e uma na parede, ao lado da porta da s14)
const MARGEM: [number, number][] = [[6.35, -15.3], [5.35, -7.1], [6.9, -11.9]];
// (e a do muro da boca, maior: a luz que risca o painel do Contador vem dela, e ela se vê)
const DO_MURO = noMuro(1.36, 1.5, 0.46);
const DA_PORTA = V(11.5, 2.35, -14.15); // (longe do título, que fica do outro lado)
const LAMP_H = 2.42; // (do fundo da calha: acima da cabeça de quem anda na beirada)
const CORDA: [number, number] = [8.6, 46.4];

const so = (gs: THREE.BufferGeometry[], cor: number) => {
  const c = new THREE.Color(cor);
  return gs.map((g) => {
    const q = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k);
    q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3));
    return q;
  });
};

export function arteDaDescida(kit: Kit, ctx: Ctx, ab: Abismo) {
  const baixa = aguaQual().q === 'baixa';
  const g = new THREE.Group();
  g.visible = false;
  kit.group.add(g);
  const poe = <T extends THREE.Object3D>(o: T): T => {
    o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true;
    g.add(o);
    return o;
  };
  // ══ A CORDA ══ solta entre as argolas, mais baixa no meio
  {
    const n = Math.round((CORDA[1] - CORDA[0]) / 2.7);
    const gs: THREE.BufferGeometry[] = [];
    const fe: THREE.BufferGeometry[] = [];
    for (let i = 0; i <= n; i++) {
      const s = CORDA[0] + ((CORDA[1] - CORDA[0]) * i) / n;
      const p = noPonto(s, 1.97, 1.72);
      const q = noPonto(s, 2.4, 1.78);
      const pino = new THREE.CylinderGeometry(0.035, 0.05, p.distanceTo(q), 6).rotateX(Math.PI / 2);
      pino.applyMatrix4(new THREE.Matrix4().lookAt(q, p, V(0, 1, 0)).setPosition(p.clone().lerp(q, 0.5)));
      const aro = new THREE.TorusGeometry(0.085, 0.024, 5, 12).rotateY(Math.atan2(LINHA[0].t.x, LINHA[0].t.z));
      aro.applyMatrix4(new THREE.Matrix4().lookAt(noPonto(s - 0.3, 1.97, 1.7), noPonto(s + 0.3, 1.97, 1.7), V(0, 1, 0)).setPosition(p.clone().add(V(0, -0.05, 0))));
      fe.push(pino, aro);
      if (i === n) break;
      const pts = Array.from({ length: 8 }, (_, k) => {
        const u = k / 7;
        return noPonto(s, 1.96, 1.67).lerp(noPonto(s + (CORDA[1] - CORDA[0]) / n, 1.96, 1.67), u).lerp(noPonto(s + ((CORDA[1] - CORDA[0]) / n) * u, 1.96, 1.67), 1).add(V(0, -0.24 * 4 * u * (1 - u) * (0.8 + 0.4 * noise3(s, 0, 0, 9)), 0));
      });
      gs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 9, 0.031, 5));
    }
    // (as duas pontas: um nó e um palmo de corda que sobrou)
    for (const s of CORDA) gs.push(new THREE.SphereGeometry(0.06, 7, 5).translate(...noPonto(s, 1.95, 1.64).toArray()), new THREE.CylinderGeometry(0.03, 0.02, 0.5, 5).translate(...noPonto(s, 1.95, 1.4).toArray()));
    const mat = segura(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2c2632 })), 0.3);
    poe(new THREE.Mesh(mergeGeometries([...so(gs, 0xa8916c), ...so(fe, 0x4c465c)])!, mat));
  }
  const gizes: THREE.BufferGeometry[] = [];
  // ══ AS LAMPARINAS ══ um beiço de pedra na parede e a tigela de barro
  const lamps = [...LAMPS.map((s) => ({ s, p: noPonto(s, 1.9, LAMP_H) })), ...MARGEM.map(([x, z]) => ({ s: -1, p: V(x, fundoY(x, z) + 0.13, z) })), { s: -2, p: DA_PORTA }, { s: -3, p: DO_MURO }];
  {
    const barro: THREE.BufferGeometry[] = [];
    const pedra: THREE.BufferGeometry[] = [];
    // (a do muro: uma bacia de pedra com a beira grossa, em cima de uma mão-francesa que sai do pilar)
    {
      const { x, y, z } = DO_MURO;
      pedra.push(torno([[0.001, -0.3], [0.07, -0.28], [0.12, -0.2], [0.27, -0.08], [0.3, -0.02], [0.27, 0.0], [0.2, -0.05], [0.001, -0.07]], 12).translate(x, y - 0.02, z));
      pedra.push(new THREE.BoxGeometry(0.42, 0.13, 0.17).translate(x + 0.24, y - 0.2, z), new THREE.BoxGeometry(0.2, 0.2, 0.13).translate(x + 0.3, y - 0.36, z), new THREE.BoxGeometry(0.12, 0.17, 0.1).translate(x + 0.33, y - 0.52, z));
      // o giz dele, na soleira do painel: um toco e a lasca, e o pó
      const q = noMuro(-0.62, MURO.pe, 0.2);
      gizes.push(new THREE.CylinderGeometry(0.022, 0.026, 0.15, 6).rotateX(Math.PI / 2 - 0.15).rotateY(0.5).translate(q.x, q.y + 0.03, q.z), new THREE.CylinderGeometry(0.014, 0.024, 0.05, 5).rotateX(1.2).translate(q.x + 0.05, q.y + 0.02, q.z - 0.17));
    }
    for (const { s, p } of lamps) {
      barro.push(torno([[0.001, 0], [0.07, 0], [0.13, 0.06], [0.12, 0.1], [0.06, 0.08], [0.001, 0.07]], 9).translate(p.x, p.y - 0.13, p.z));
      if (s === -3) {
        barro.pop();
        continue;
      }
      if (s === -1) continue;
      const a = s < 0 ? V(p.x + 0.08, p.y - 0.24, p.z) : noPonto(s, 1.98, LAMP_H - 0.24);
      const dir = s < 0 ? V(1, 0, 0) : noPonto(s, 1, 0).sub(noPonto(s, 0, 0));
      pedra.push(new THREE.CylinderGeometry(0.26, 0.07, 0.22, 9).scale(1, 1, 1).translate(a.x + dir.x * 0.04, a.y, a.z + dir.z * 0.04));
    }
    poe(new THREE.Mesh(mergeGeometries([...so(barro, COR.barro), ...so(pedra, 0x8078a0), ...so(gizes, 0xc8c8d4)])!, segura(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3c3648 })), 0.3)));
  }
  const fogo = new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false });
  const T = 0.24;
  const chamas = lamps.map(({ p }) => {
    const s = poe(new THREE.Sprite(fogo));
    const k = p === DO_MURO ? 1.7 : 1;
    s.scale.set(T * k, (T * k * FLAME_H) / FLAME_W, 1);
    s.userData.k = k;
    s.center.set(0.5, 0);
    s.position.copy(p).add(V(0, -0.04, 0));
    return s;
  });
  const uLamps = Array.from({ length: NL }, () => new THREE.Vector4());
  let acesas = 0;

  // ══ ATRÁS DA QUEDA ══ a cortina que pinga do beiral
  const uT = { value: 0 };
  const N = 20;
  const fio = beiral(N);
  let cortina: THREE.Mesh | null = null;
  {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    let u = 0;
    fio.forEach((p, i) => {
      if (i) u += Math.hypot(p.x - fio[i - 1].x, p.z - fio[i - 1].z);
      pos.push(p.x, p.y + 0.06, p.z, p.x, AB.AGUA, p.z + 0.35);
      uv.push(u, 0, u, p.y - AB.AGUA);
      if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    });
    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    ge.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { uT, uDim: fxDim, uW: { value: u } },
      vertexShader: 'varying vec2 vU; varying vec3 vV; void main(){ vU = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); vV = v.xyz; gl_Position = projectionMatrix * v; }',
      fragmentShader: /* glsl */ `
        uniform float uT; uniform float uDim; uniform float uW; varying vec2 vU; varying vec3 vV;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        void main(){
          float a = 0.0;
          float claro = 0.0;
          // (quem escorrega atravessa a cortina: a um palmo do olho, um fio virava uma faixa lisa de cima a baixo. De perto ele afina e some)
          float longe = smoothstep(1.0, 4.0, length(vV));
          if (longe < 0.03) discard;
          // três camadas de fios, cada uma com a sua largura; a queda acelera: o fio estica
          for (int i = 0; i < 3; i++) {
            float f = float(i);
            float w = 0.085 - 0.018 * f;
            float c = floor((vU.x + f * 0.031 + 0.012 * sin(vU.y * 1.3 + uT * 1.1 + f)) / w);
            float k = h(vec2(c, f * 7.0));
            float beira = min(vU.x, uW - vU.x);
            float densa = 0.42 * smoothstep(0.0, 1.6, beira) * smoothstep(0.42, 0.75, 0.5 + 0.3 * sin(vU.x * 1.7 + 1.0) + 0.24 * sin(vU.x * 4.3 + f));
            if (k > densa) continue;
            float t = sqrt(max(vU.y, 0.0) * 0.2041 + 0.02);
            float g = fract(t * (1.5 + k * 2.0) - uT * (1.2 + k * 1.4) + k * 17.0);
            float on = step(g, 0.55 + 0.25 * h(vec2(c, 3.0)));
            float x = abs(fract((vU.x + f * 0.031 + 0.012 * sin(vU.y * 1.3 + uT * 1.1 + f)) / w) - 0.5);
            on *= step(x, (0.1 + 0.2 * k) * (0.15 + 0.85 * longe));
            a = max(a, on * (0.5 + 0.5 * (1.0 - g)));
            claro = max(claro, on * (1.0 - g));
          }
          if (a < 0.12) discard;
          vec3 cor = mix(vec3(0.105, 0.085, 0.19), vec3(0.46, 0.42, 0.62), claro * claro * claro);
          gl_FragColor = vec4(cor * uDim, (0.4 + 0.5 * a) * longe);
          #include <colorspace_fragment>
        }`,
    });
    cortina = poe(new THREE.Mesh(ge, mat));
    cortina.renderOrder = 3;
  }
  // os RESPINGOS no ar: presos ao lugar (quem escorrega passa por eles), numa caixa que acompanha quem olha; só perto da queda
  const uOlho = { value: V(0, 0, 0) };
  let gotas: THREE.Points | null = null;
  if (!baixa) {
    const M = 130;
    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: M * 3 }, () => Math.random()), 3));
    ge.boundingSphere = new THREE.Sphere(V(0, 0, 0), 1e6);
    gotas = poe(
      new THREE.Points(
        ge,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { uT, uOlho, uDim: fxDim },
          vertexShader: /* glsl */ `
            uniform float uT; uniform vec3 uOlho; varying float vA;
            void main(){
              vec3 C = vec3(9.0, 6.0, 9.0);
              vec3 q = position * C + vec3(uT * (0.25 + 0.3 * position.y), -uT * (0.7 + 1.5 * position.x), uT * (0.5 * position.x + 0.2));
              vec3 p = mod(q - uOlho + C * 0.5, C) - C * 0.5 + uOlho;
              float d = length((p.xz - vec2(0.0, -22.6)) * vec2(0.62, 1.0));
              vA = (1.0 - smoothstep(3.0, 6.5, d)) * smoothstep(0.35, 0.9, length(p - uOlho));
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
              gl_PointSize = clamp(5.0 / gl_Position.w, 1.0, 2.6);
              if (vA < 0.05) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            }`,
          fragmentShader: 'uniform float uDim; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.6, 0.56, 0.78) * uDim, vA * 0.8);\n#include <colorspace_fragment>\n }',
        }),
      ),
    );
    gotas.frustumCulled = false;
  }

  // ══ O QUE SE VÊ DE BAIXO ══ a beira da s4, com o fogo dela, e a janela da s12: a galeria com a luz da sala no fundo
  const beira = beiraDeLonge(kit, V);
  // A JANELA DA s12: a galeria de verdade, funda, com a parede do fundo e o vão por onde sai a luz da sala. (Perto da boca é a própria s12 que se vê: isto se esconde)
  const janela = poe(new THREE.Group());
  {
    const b = BOCAS.s12;
    const [x0, x1, y0, y1] = [b.c.x - 2.7, b.c.x + 2.7, b.c.y - 0.1, b.c.y + 4.5];
    const [z0, z1] = [0.46, 2.3];
    const cx = b.c.x - 0.75; // o meio do vão para a sala
    const perto = (x: number, y: number, z: number) => Math.exp(-(((x - cx) / 1.7) ** 2) - ((y - y0 - 1.4) / 2.2) ** 2 - ((z1 - z) / 1.3) ** 2);
    const tom = (k: number) => (x: number, y: number, z: number) => k * (0.8 + 0.5 * perto(x, y, z));
    const gs = [
      bloco(x0 - 0.3, x0, y0, y1, z0, z1, tom(1.1), 0.7), bloco(x1, x1 + 0.3, y0, y1, z0, z1, tom(1.1), 0.7),
      bloco(x0, x1, y1, y1 + 0.3, z0, z1, tom(1.0), 0.7), bloco(x0, x1, y0 - 0.3, y0, z0, z1, tom(1.5), 0.7),
      ...[0.9, 1.65].map((z) => bloco(x0, x1, y1 - 0.34, y1, z - 0.14, z + 0.14, 1.7, 0.7)), // as vergas do teto
      ...[x0 + 0.16, x1 - 0.16].map((x) => bloco(x - 0.16, x + 0.16, y0, y1, 0.78, 1.02, 1.8, 0.7)),
    ];
    // a parede do fundo: aduelas em volta do vão, a pedra em fiadas, a luz em três degraus (as terracotas da paleta)
    const [W, H] = [72, 62];
    const c = document.createElement('canvas');
    [c.width, c.height] = [W, H];
    const x = c.getContext('2d')!;
    const im = x.createImageData(W, H);
    const [LX, LY] = [x1 - x0, y1 - y0];
    const DEG = [[23, 20, 34], [46, 38, 66], [94, 58, 48], [138, 84, 64], [176, 122, 90]];
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const [a, y] = [x1 - ((i + 0.5) / W) * LX - cx, (1 - (j + 0.5) / H) * LY];
        const r = y < 2.1 ? Math.abs(a) : Math.hypot(a, y - 2.1);
        const n = noise3(a * 1.6 + 9, y * 3.1, 1, 71);
        const fi = Math.floor(y / 0.42);
        const junta = y % 0.42 < 0.075 || Math.abs(((a + (fi % 2) * 0.45 + 9) % 0.9) - 0.04) < 0.04;
        let k: number;
        if (r < 0.78) k = 4.2 - Math.max(0, y - 1.5) * 1.1 - Math.abs(a) * 0.6 + n * 0.4; // o vão: a luz da sala, mais forte embaixo
        else if (r < 1.08) k = 2.7 - (Math.abs(((y < 2.1 ? y * 2.6 : Math.atan2(a, y - 2.1) * 3.1) % 1 + 1) % 1) < 0.16 ? 1.6 : 0); // as aduelas
        else k = 2.5 - (r - 1.08) * 1.25 + n * 0.7 - (junta ? 0.9 : 0);
        if (r < 0.78 && y < 0.14) k = 3;
        const q = DEG[Math.max(0, Math.min(4, Math.round(k)))];
        im.data.set([q[0], q[1], q[2], 255], (j * W + i) * 4);
      }
    x.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LX, LY).rotateY(Math.PI).translate((x0 + x1) / 2, (y0 + y1) / 2, z1 - 0.02), new THREE.MeshBasicMaterial({ map: tex, fog: false }));
    const p = new THREE.Mesh(juntaPedras(gs), ab.pedra);
    for (const o of [m, p]) { o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true; janela.add(o); }
  }

  let on = false;
  let quando = 0;
  return {
    // `aqui` = o jogador nesta sala; `fogos` = quantos braseiros estão acesos; `indo` = onde ele escorrega
    anda(dt: number, t: number, aqui: boolean, fogos: number, indo: { s: number; v: number } | null, longe = true) {
      if (aqui !== on) {
        on = aqui;
        g.visible = aqui;
        if (!aqui) luzDeDentro(false);
      }
      beira(t, aqui && ctx.player.pos.z > -20);
      janela.visible = longe;
      if (!aqui) return;
      uT.value = t % 3600;
      acesas += ((fogos >= 4 ? 1 : 0) - acesas) * Math.min(1, dt * 1.5);
      const p = ctx.player.pos;
      uOlho.value.copy(p);
      fogo.map = kit.frame(t * 9 + 2, true);
      const perto = lamps.map((l, i) => ({ i, d: Math.hypot(l.p.x - p.x, l.p.z - p.z) })).sort((a, b) => a.d - b.d);
      perto.forEach(({ i, d }, k) => {
        const x = lamps[i];
        const f = acesas * (0.94 + 0.1 * noise3(t * 3.1, i * 5, 0, 8));
        chamas[i].visible = f > 0.05 && d < 24;
        chamas[i].scale.y = ((T * chamas[i].userData.k * FLAME_H) / FLAME_W) * Math.max(0.15, f) * (0.95 + 0.07 * Math.sin(t * (7 + i) + i * 2));
        // (a seguinte mais perto já não ilumina: a última se apaga antes de trocar com ela)
        if (k < NL) uLamps[k].set(x.p.x, x.p.y + 0.16, x.p.z, (x.s === -3 ? 5 : 2.4) * f * Math.min(1, Math.max(0, (perto[NL].d - d) / 2)));
      });
      luzDeDentro(true, uLamps);
      // a chegada: a água se abre dos dois lados
      if (indo && indo.s > L - 9 && t > quando) {
        quando = t + 0.32;
        for (const lado of [-1, 1]) {
          const a = noPonto(indo.s + 0.6, lado * 2.7, 0);
          ab.anel(a.x, a.z);
        }
      }
    },
  };
}

// ══ A TRANCA E O NICHO (o desvio): UMA FACE LAVRADA SÓ ══ A mesma pedra da parede, alisada: de longe é um ombro da rocha; de perto, a lousa de quatro casas em
// duas linhas, o nicho com a porta de pedra e a argola nela. A porta desce para dentro da soleira. As medidas (a lousa, as casas, o vão) são as da sala
export function faceDaTranca(ab: Abismo, [x, y, z]: number[], nz: number) {
  const g = new THREE.Group();
  const ss = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const [Z0, Z1, Y0, Y1] = [z - 0.92, nz + 0.74, y - 1.45, y + 0.98];
  const VAO: [number, number] = [0.36, 0.42]; // (meia largura e meia altura do vão do nicho)
  const linhas = (a: number, b: number, marcas: number[]) => {
    const v = [...marcas.filter((m) => m >= a && m <= b)];
    const n = Math.round((b - a) / 0.1);
    for (let i = 0; i <= n; i++) {
      const c = a + ((b - a) * i) / n;
      if (!marcas.some((m) => Math.abs(m - c) < 0.035)) v.push(c);
    }
    return v.sort((p, q) => p - q);
  };
  const beiras = (c: number, m: number, bisel: number) => [c - m - bisel, c - m, c + m, c + m + bisel];
  const zs = linhas(Z0, Z1, [...[-0.28, 0.28].flatMap((d) => beiras(z + d, 0.2, 0.035)), ...beiras(z, 0.55, 0.05), ...beiras(nz, VAO[0], 0.05), ...beiras(nz, 0.5, 0.04)]);
  const ys = linhas(Y0, Y1, [...[-0.3, 0.3].flatMap((d) => beiras(y + d, 0.2, 0.035)), ...beiras(y, 0.58, 0.05), ...beiras(y, VAO[1], 0.05), y + 0.56, y + 0.6, y - 0.62, y - 0.58]);
  const caixa = (a: number, b: number, ma: number, mb: number) => Math.max(Math.abs(a) - ma, Math.abs(b) - mb);
  const fundo = (cz: number, cy: number) => {
    const gasto = noise3(cz * 3.1, cy * 3.1, 2, 17);
    // (o ombro: sai da rocha e volta a ela, sem quina)
    const e = Math.min(cz - Z0, Z1 - cz, Y1 - cy) - 0.12 * noise3(cz * 1.7, cy * 1.7, 5, 23);
    let d = x + 0.03 + 0.03 * (gasto - 0.5) - 0.75 * (1 - ss(-0.02, 0.3, e));
    const daLousa = caixa(cz - z, cy - y, 0.55, 0.58);
    d += 0.035 * (1 - ss(0.0, 0.12, Math.abs(daLousa - 0.09))) * ss(0.05, 0.3, e); // (o cordão em volta)
    d -= (d - (x + 0.024)) * (1 - ss(0, 0.05, daLousa));
    for (const a of [-0.28, 0.28]) for (const b of [-0.3, 0.3]) d -= 0.026 * (1 - ss(0, 0.035, caixa(cz - z - a, cy - y - b, 0.2, 0.2)));
    // o vão do nicho: ombreiras, verga mais saltada e a soleira que engole a porta
    const doVao = caixa(cz - nz, cy - y, VAO[0], VAO[1]);
    if (Math.abs(cz - nz) < 0.54) {
      const p = 1 - ss(0.5, 0.54, Math.abs(cz - nz));
      if (cy < y - VAO[1]) d = Math.max(d, x + (0.03 + 0.14 * p) * ss(0, 0.05, y - VAO[1] - cy + 0.02) - 0.02);
      else if (doVao < 0.16) d = Math.max(d, x + 0.03 + 0.075 * p);
      else if (cy < y + 0.6) d = Math.max(d, x + 0.03 + 0.115 * p);
    }
    return d;
  };
  const pos: number[] = [];
  const idx: number[] = [];
  const W = zs.length;
  ys.forEach((cy, j) =>
    zs.forEach((cz, i) => {
      pos.push(fundo(cz, cy), cy, cz);
      if (!i || !j) return;
      const [mz, my] = [(cz + zs[i - 1]) / 2, (cy + ys[j - 1]) / 2];
      if (Math.abs(mz - nz) < VAO[0] && Math.abs(my - y) < VAO[1]) return;
      const a = (j - 1) * W + i - 1;
      idx.push(a, a + W, a + W + 1, a, a + W + 1, a + 1);
    }),
  );
  const bruta = new THREE.BufferGeometry();
  bruta.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  bruta.setIndex(idx);
  const face = bruta.toNonIndexed(); // (facetada nas quinas: as juntas se leem)
  face.computeVertexNormals();
  // (mais escura nos cantos do que foi cavado; mais clara onde a mão gastou)
  const tom = (_x: number, cy: number, cz: number) => {
    const casa = Math.min(...[-0.28, 0.28].flatMap((a) => [-0.3, 0.3].map((b) => Math.abs(caixa(cz - z - a, cy - y - b, 0.2, 0.2)))));
    const vao = Math.abs(caixa(cz - nz, cy - y, VAO[0], VAO[1]));
    return 0.95 + 0.3 * noise3(cz * 2, cy * 2, 1, 5) - 0.4 * (1 - ss(0, 0.05, Math.min(casa, vao))) - 0.25 * ss(y - 0.7, y - 1.4, cy);
  };
  pinta(face, tom);
  // por dentro do vão: o fundo, os lados, e o degrau onde a gema fica
  const [xf, xb] = [x + 0.06, x - 0.34];
  const dentro = [
    bloco(xb - 0.05, xb, y - 0.5, y + 0.5, nz - 0.42, nz + 0.42, 0.42),
    ...[-1, 1].map((s) => bloco(xb, xf, y - 0.5, y + 0.5, nz + s * 0.4 - 0.04, nz + s * 0.4 + 0.04, 0.6)),
    bloco(xb, xf, y + 0.42, y + 0.5, nz - 0.4, nz + 0.4, 0.45),
    bloco(xb, x - 0.09, y - 0.5, y - 0.36, nz - 0.4, nz + 0.4, 0.95),
  ];
  g.add(new THREE.Mesh(juntaPedras([face, ...dentro.map((d) => d.toNonIndexed())]), ab.pedra));
  // a porta e a argola nela
  const porta = new THREE.Group();
  const chapa = juntaPedras([bloco(x - 0.05, x + 0.055, y - 0.44, y + 0.43, nz - 0.355, nz + 0.355, 0.72), bloco(x + 0.05, x + 0.078, y - 0.3, y + 0.31, nz - 0.23, nz + 0.23, 0.98)]);
  porta.add(new THREE.Mesh(chapa, ab.pedra));
  const ferro = mergeGeometries([
    ...so([new THREE.CylinderGeometry(0.055, 0.07, 0.05, 8).rotateZ(-Math.PI / 2).translate(x + 0.1, y - 0.14, nz), new THREE.TorusGeometry(0.13, 0.023, 6, 16).rotateY(Math.PI / 2).rotateZ(-0.09).translate(x + 0.125, y - 0.27, nz)], 0x5a5468),
  ])!;
  porta.add(new THREE.Mesh(ferro, segura(noEscuro(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x24202c })), 0.3)));
  g.add(porta);
  g.traverse((o) => (o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true));
  return { g, porta };
}
