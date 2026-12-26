// A MÃO DELA NA PAREDE LISA (cap. 7, s3; docs/cap7/textos.md §4.4), o único toque dela no jogo. A mão, os dedos e a manga são os do corpo aprovado (public/models/escrivao.glb), tirados da
// pose de ligação e postos aqui numa peça só, dobrada na CPU: a mão desce da mureta pela frente da parede, os dedos fecham-se no giz dele, o lado da mão apaga, e abrem-se um a um.
// A manga pende do pulso ao braço dela, lá em cima, e só estica no pano liso, por cima das faixas douradas. Nada atravessa a pedra: o pano encosta e achata, a mão pára à flor dela.
import * as THREE from 'three';
import { panoDela, preloadScribeRig } from '../scribeRig';
import type { MaoDela } from './paredeCena';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const passa = THREE.MathUtils.smoothstep;
const lim = THREE.MathUtils.clamp;
// o eixo do braço direito na pose de ligação (o `extras.braco` do modelo): D = do ombro à mão, E1 = para onde olha a palma, E2 = o lado do mindinho
const O = V(-0.28246, 1.3212, 0.01604);
const D = V(-0.7513, -0.65914, -0.03294);
const E1 = V(-0.02476, -0.02173, 0.99946);
const E2 = V(-0.65949, 0.75171, 0);
const NO = 0.672; // os nós dos dedos, ao longo do braço; a dobra do meio; o pulso
const MEIO = 0.722;
const PULSO = 0.54;
const PEGA = { a: 0.652, e: 0.044 }; // onde o giz passa, dentro do punho
const GIZ = V(0.8, -0.16, 0.58).normalize(); // do bico (na pedra) para fora
const LONGO = 0.2;

export interface LugarDaMao {
  z: number; // a face da pedra
  topo: number; // o alto da mureta
  manga(out: THREE.Vector3): THREE.Vector3; // onde a manga some, no braço dela (local da sala)
  chama(x: number | null): void; // ela vai para cima da casa (null: volta a olhar para ele)
}

function texturaMancha() {
  const c = document.createElement('canvas');
  c.width = 40;
  c.height = 28;
  const g = c.getContext('2d')!;
  let k = 4177;
  const rnd = () => ((k = (k * 16807) % 2147483647) & 0xffff) / 0x10000;
  // (duas passadas de lado, uma por cima da outra)
  for (let i = 0; i < 26; i++) {
    const b = i % 2;
    const y = Math.round((b ? 16 : 7) + (rnd() - 0.5) * 9);
    const x = Math.round(3 + rnd() * 9);
    const l = Math.round(14 + rnd() * 16);
    for (let q = 0; q < l && x + q < 38; q++) {
      if (rnd() < 0.25) continue;
      g.fillStyle = `rgba(255,255,255,${(0.35 + 0.4 * rnd()) * Math.min(1, (l - q) / 6)})`;
      g.fillRect(x + q, y, 1, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  return t;
}

interface Ponto {
  a: number;
  e: number;
  f: number;
  dedo: number; // -1 = a palma e o pulso; 0..3 = os dedos, do indicador ao mindinho; 4 = o polegar; 5 = a manga
  na: number;
  ne: number;
  nf: number;
}

export function maoDela(grupo: THREE.Group, L: LugarDaMao): MaoDela & { visivel(): boolean; temGiz(): boolean; estado(): unknown } {
  const g = new THREE.Group();
  g.name = 'mao-dela';
  g.visible = false;
  g.userData.noCollide = g.userData.noPlan = true;
  grupo.add(g);
  const P: Ponto[] = [];
  let pos: THREE.BufferAttribute | null = null;
  let nor: THREE.BufferAttribute | null = null;
  void preloadScribeRig().then((glb) => {
    const m = glb?.scene.getObjectByName('Escrivao') as THREE.SkinnedMesh | undefined;
    if (!m?.isSkinnedMesh) return;
    glb!.scene.updateMatrixWorld(true);
    m.skeleton.update();
    const geo = m.geometry;
    const pano = (geo.attributes._pano ?? geo.attributes._PANO) as THREE.BufferAttribute;
    const cam = (geo.attributes._camada ?? geo.attributes._CAMADA) as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const n0 = geo.attributes.normal as THREE.BufferAttribute;
    const ix = geo.index!;
    const v = V();
    const w = V();
    const nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
    const inv = glb!.scene.matrixWorld.clone().invert();
    const loc: [number, number, number][] = [];
    for (let i = 0; i < cam.count; i++) {
      m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).applyMatrix4(inv).sub(O);
      loc.push([v.dot(D), v.dot(E1), v.dot(E2)]);
    }
    const daMao = (i: number) => Math.abs(cam.getX(i) + 4) < 0.1 && pano.getX(i) < 0.5 && loc[i][0] > 0.42 && loc[i][0] < 0.85 && Math.abs(loc[i][2]) < 0.2;
    const daManga = (i: number) => Math.round(pano.getX(i)) === 6 && Math.abs(cam.getX(i) - 3.5) > 0.1;
    const uvs: number[] = [];
    // (os dedos do modelo são peças soltas: a de cada um sai de onde ele está, de lado)
    const qual = (a: number, e: number, f: number) => {
      if (f < -0.07 || (f < -0.045 && a < 0.65 && a > 0.56 && e > 0.001)) return 4;
      if (a < NO - 0.002) return -1;
      return f < -0.0275 ? 0 : f < -0.0005 ? 1 : f < 0.0295 ? 2 : 3;
    };
    for (let t = 0; t < ix.count; t += 3) {
      const tri = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)];
      const mao = tri.every(daMao);
      if (!mao && !tri.every(daManga)) continue;
      const meio = [0, 1, 2].map((k) => (loc[tri[0]][k] + loc[tri[1]][k] + loc[tri[2]][k]) / 3);
      const dedo = mao ? qual(meio[0], meio[1], meio[2]) : 5;
      for (const i of tri) {
        w.fromBufferAttribute(n0, i).applyMatrix3(nm).normalize();
        P.push({ a: loc[i][0], e: loc[i][1], f: loc[i][2], dedo, na: w.dot(D), ne: w.dot(E1), nf: w.dot(E2) });
        uvs.push(uv.getX(i), uv.getY(i));
      }
    }
    const ge = new THREE.BufferGeometry();
    pos = new THREE.BufferAttribute(new Float32Array(P.length * 3), 3).setUsage(THREE.DynamicDrawUsage);
    nor = new THREE.BufferAttribute(new Float32Array(P.length * 3), 3).setUsage(THREE.DynamicDrawUsage);
    ge.setAttribute('position', pos);
    ge.setAttribute('normal', nor);
    ge.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    // (a luva é o que há de mais escuro nela, e aqui é o que se tem de ver: o mesmo desenho, com mais luz)
    const pele = (luz: number, propria: number) => {
      const mt = panoDela(((m.material as THREE.MeshStandardMaterial).map ?? null) as THREE.Texture | null);
      mt.color.setScalar(luz);
      mt.emissiveIntensity = propria;
      return mt;
    };
    for (let a = 0; a < P.length; ) {
      let b = a;
      while (b < P.length && (P[b].dedo === 5) === (P[a].dedo === 5)) b++;
      ge.addGroup(a, b - a, P[a].dedo === 5 ? 1 : 0);
      a = b;
    }
    const me = new THREE.Mesh(ge, [pele(3.6, 1.7), pele(2.1, 0.7)]);
    me.frustumCulled = false;
    me.castShadow = me.receiveShadow = true;
    me.userData.noCollide = me.userData.noPlan = true;
    g.add(me);
  });
  // o giz dele, na mão dela
  const giz = new THREE.Group();
  {
    const peca = (r: number, a: number, b: number, cor: number, luz: number) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, b - a, 8).translate(0, (a + b) / 2, 0), new THREE.MeshLambertMaterial({ color: cor, emissive: luz }));
      m.castShadow = true;
      m.userData.noCollide = m.userData.noPlan = true;
      giz.add(m);
    };
    peca(0.018, 0, LONGO, 0xf2f4ff, 0x8c909c);
    peca(0.021, LONGO * 0.68, LONGO * 0.92, 0xa02840, 0x3a0c18); // (a tira dele)
  }
  // a mancha clara que fica na pedra onde ela esfregou
  const mancha = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshBasicMaterial({ map: texturaMancha(), color: 0xd4dae6, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -5 }));
  mancha.userData.noCollide = mancha.userData.noPlan = mancha.userData.noShadow = true;
  mancha.visible = false;
  mancha.renderOrder = 3;
  grupo.add(mancha);
  giz.quaternion.setFromUnitVectors(V(0, 1, 0), GIZ);
  g.add(giz);

  // ── a pose ── o punho (onde o giz passa) em `c`; `rola` = o lado da mão virado para a pedra; `dedos` 0 = abertos, 1 = fechados; `toca` = quanto a mão encosta
  const c = V();
  const cv = V();
  const alvo = V();
  const dedos = [0, 0, 0, 0, 0];
  let rola = 0;
  let toca = 0;
  const bal = V(); // (o atraso da boca da manga)
  const bv = V();
  const ant = V();
  const d = V();
  const e = V();
  const f = V();
  const T = V();
  const W = V();
  const C1 = V();
  const q = V();
  const tg = V();
  const u1 = V();
  const u2 = V();
  const quat = new THREE.Quaternion();
  const poe = () => {
    if (!pos || !nor) return;
    d.set(-0.12, -0.95, -0.28).normalize();
    e.set(0, 0, -1).addScaledVector(d, d.z).normalize();
    f.crossVectors(d, e).multiplyScalar(-1); // (o mindinho para a esquerda de quem olha)
    quat.setFromAxisAngle(d, rola);
    e.applyQuaternion(quat);
    f.applyQuaternion(quat);
    // a mão: os dedos dobram nos nós e no meio
    let fundo = 9;
    const p = pos.array as Float32Array;
    const nn = nor.array as Float32Array;
    for (let i = 0; i < P.length; i++) {
      const k = P[i];
      if (k.dedo === 5) continue;
      let { a, e: y, f: z, na, ne, nf } = k;
      if (k.dedo >= 0 && k.dedo < 4) {
        const x = dedos[k.dedo];
        const giro = (ang: number, a0: number, e0: number) => {
          const [co, si] = [Math.cos(ang), Math.sin(ang)];
          [a, y] = [a0 + (a - a0) * co - (y - e0) * si, e0 + (a - a0) * si + (y - e0) * co];
          [na, ne] = [na * co - ne * si, na * si + ne * co];
        };
        if (a > MEIO - 0.004) giro(0.12 + 1.36 * x, MEIO, 0);
        giro(0.1 + 0.98 * x, NO, 0);
      } else if (k.dedo === 4) {
        // o polegar vem por cima do giz, para o meio da mão
        const x = dedos[4];
        const ang = 0.75 * x;
        const [co, si] = [Math.cos(ang), Math.sin(ang)];
        const [a0, f0] = [0.572, -0.055];
        [y, z] = [y + (z - f0) * -si * 0.7 + 0.012 * x, f0 + (z - f0) * co];
        a = a0 + (a - a0) * (1 - 0.12 * x);
        [ne, nf] = [ne * co - nf * si, ne * si + nf * co];
      }
      const o = i * 3;
      a -= PEGA.a;
      y -= PEGA.e;
      p[o] = c.x + d.x * a + e.x * y + f.x * z;
      p[o + 1] = c.y + d.y * a + e.y * y + f.y * z;
      p[o + 2] = c.z + d.z * a + e.z * y + f.z * z;
      nn[o] = d.x * na + e.x * ne + f.x * nf;
      nn[o + 1] = d.y * na + e.y * ne + f.y * nf;
      nn[o + 2] = d.z * na + e.z * ne + f.z * nf;
      if (p[o + 2] < fundo) fundo = p[o + 2];
    }
    // à flor da pedra: nunca por dentro, e encostada quando é para encostar
    const falta = face + 0.004 - fundo;
    const dz = falta > 0 ? falta : falta * toca;
    for (let i = 0; i < P.length; i++) if (P[i].dedo !== 5) p[i * 3 + 2] += dz;
    c.z += dz;
    // a manga: do pulso, na direção do braço, até ao braço dela
    W.copy(c).addScaledVector(d, PULSO - PEGA.a - 0.055).addScaledVector(e, -PEGA.e);
    L.manga(T);
    C1.copy(W).addScaledVector(d, -Math.max(0.25, 0.45 * W.distanceTo(T)));
    for (let i = 0; i < P.length; i++) {
      const k = P[i];
      if (k.dedo !== 5) continue;
      // (até 0,35 do ombro o pano é liso: é ele que estica; dali à boca vai com o antebraço)
      const s = k.a < 0.35 ? 1 - ((k.a - 0.17) / 0.18) * (1 - 0.17 / Math.max(0.4, W.distanceTo(T))) : (0.17 / Math.max(0.4, W.distanceTo(T))) * (1 - (k.a - 0.35) / (0.53 - 0.35));
      const t = lim(s, 0, 1);
      const m = 1 - t;
      q.set(0, 0, 0).addScaledVector(W, m * m).addScaledVector(C1, 2 * m * t).addScaledVector(T, t * t);
      tg.copy(W).sub(C1).multiplyScalar(m).addScaledVector(u1.copy(C1).sub(T), t).normalize();
      u1.copy(e).addScaledVector(tg, -e.dot(tg)).normalize();
      u2.crossVectors(tg, u1).multiplyScalar(-1);
      const boca = lim((k.a - 0.3) / 0.23, 0, 1);
      const r = (k.a < 0.35 ? 0.62 : 0.72) * (1 - 0.25 * t);
      const o = i * 3;
      p[o] = q.x + (u1.x * k.e + u2.x * k.f) * r + bal.x * boca;
      p[o + 1] = q.y + (u1.y * k.e + u2.y * k.f) * r + bal.y * boca * 0.4;
      p[o + 2] = q.z + (u1.z * k.e + u2.z * k.f) * r + bal.z * boca;
      // (o pano encosta e achata; por cima da moldura da casa e do beiral da mureta, por fora deles)
      const min = L.z + 0.1 + 0.02 * boca + 0.09 * lim((p[o + 1] - L.topo + 0.5) / 0.2, 0, 1);
      if (p[o + 2] < min) p[o + 2] = min + 0.06 * (p[o + 2] - min);
      nn[o] = tg.x * k.na + u1.x * k.ne + u2.x * k.nf;
      nn[o + 1] = tg.y * k.na + u1.y * k.ne + u2.y * k.nf;
      nn[o + 2] = tg.z * k.na + u1.z * k.ne + u2.z * k.nf;
    }
    pos.needsUpdate = nor.needsUpdate = true;
  };

  // ── a cena ──
  let q0: null | { t: number; vem: number; fechou: number; limpa: number; abre: number; dur: number; falou: boolean; p: THREE.Vector3; o: { apaga(u: number): void; fala(): void }; fim: () => void } = null;
  let espera = 0; // (s) já vinha a caminho, e ele ainda não acabou de escrever
  let some = 0; // a subir
  let fora = true;
  const casa = V();
  let face = L.z; // (a pedra em que a mão toca: a da casa sai um dedo da parede)
  const alto = (x: number) => alvo.set(x, L.topo + 0.25, L.z + 0.3);
  const nasce = (x: number) => {
    if (!fora) return;
    fora = false;
    c.copy(alto(x));
    ant.copy(c);
    cv.set(0, 0, 0);
    bal.set(0, 0, 0);
    bv.set(0, 0, 0);
    dedos.fill(0.18);
    rola = toca = 0;
    g.visible = true;
  };
  // o punho com o bico do giz em `p`
  const punho = (p: THREE.Vector3, out: THREE.Vector3) => out.copy(p).setZ(face + 0.004).addScaledVector(GIZ, 0.1);
  const vai = (k: number, dt: number) => {
    // (uma mola sem ressalto: parte e chega macio)
    const w = k;
    u1.copy(c).sub(alvo);
    u2.copy(cv).addScaledVector(u1, w).multiplyScalar(dt);
    const ex = Math.exp(-w * dt);
    cv.addScaledVector(u2, -w).multiplyScalar(ex);
    c.copy(alvo).add(u1.add(u2).multiplyScalar(ex));
  };
  return {
    visivel: () => g.visible,
    temGiz: () => !!q0 && q0.t > q0.vem * 0.8 && q0.t < q0.abre + 0.3,
    estado: () => ({ t: q0?.t ?? -1, c: c.toArray().map((x) => +x.toFixed(3)), visivel: g.visible, pontos: P.length, dedos: dedos.map((x) => +x.toFixed(2)) }),
    vem(p) {
      casa.copy(p);
      face = p.z - 0.003;
      nasce(p.x);
      L.chama(p.x);
      espera = 6;
      some = 0;
    },
    volta() {
      if (!q0 && !fora) {
        espera = 0;
        some = Math.max(some, 1e-3);
        L.chama(null);
      }
    },
    fecha(p, primeira, o, fim) {
      casa.copy(p);
      face = p.z - 0.003;
      mancha.visible = false;
      nasce(p.x);
      L.chama(p.x);
      some = espera = 0;
      q0 = primeira
        ? { t: 0, vem: 0.7, fechou: 1, limpa: 3.6, abre: 5, dur: 6, falou: false, p: p.clone(), o, fim }
        : { t: 0, vem: 0.12, fechou: 0.3, limpa: 1.1, abre: 2.5, dur: 3, falou: true, p: p.clone(), o, fim };
    },
    update(dt) {
      if (fora || dt <= 0) return;
      let k = 9;
      let quer = 0.18;
      if (q0) {
        const Q = q0;
        Q.t += dt;
        const t = Q.t;
        if (!Q.falou && t > Q.fechou + 0.4) {
          Q.falou = true;
          Q.o.fala();
        }
        const u = lim((t - Q.limpa) / (Q.abre - Q.limpa), 0, 1);
        Q.o.apaga(u);
        if (u > 0) {
          mancha.visible = true;
          mancha.position.set(casa.x - 0.13, casa.y - 0.07, face + 0.002);
          (mancha.material as THREE.MeshBasicMaterial).opacity = 0.34 * u;
        }
        punho(Q.p, alvo);
        k = t < Q.vem ? 8 / Q.vem : 26;
        const segura = passa(t, Q.vem, Q.fechou);
        quer = 0.18 + 0.82 * segura;
        rola = 0;
        toca = 0;
        if (u > 0 && u < 1) {
          // o lado da mão: os dois pontos, da esquerda para a direita; e o risco, outra vez da esquerda para a direita
          const s = 0.13;
          const [a, b] = u < 0.45 ? [u / 0.45, 0] : [(u - 0.45) / 0.55, 1];
          const vem = passa(u, 0, 0.07);
          alvo.x += vem * (-2 * s - 0.1 + a * (2 * s + 0.12));
          alvo.y += b ? -s * passa(a, 0, 0.16) - s * 0.55 * passa(a, 0.1, 0.3) : 0;
          rola = -1.05 * vem;
          toca = vem;
          k = 30;
        } else if (u >= 1) {
          // abre os dedos um a um, e sobe
          const w = lim((t - Q.abre) / (Q.dur - Q.abre), 0, 1);
          rola = -1.05 * (1 - passa(w, 0, 0.3));
          for (let i = 0; i < 4; i++) dedos[3 - i] = Math.min(dedos[3 - i], 1 - 0.95 * passa(w, 0.05 + i * 0.13, 0.22 + i * 0.13));
          dedos[4] = Math.min(dedos[4], 1 - 0.95 * passa(w, 0.5, 0.65));
          quer = -1;
          alvo.x -= 0.13;
          alvo.y -= 0.13;
          alvo.z += 0.1 * passa(w, 0.35, 0.8);
          if (w > 0.7) alvo.lerp(u1.set(casa.x, L.topo + 0.25, L.z + 0.32), passa(w, 0.7, 1));
          k = 12;
        }
        if (t > Q.dur) {
          q0 = null;
          some = 1e-3;
          L.chama(null);
          Q.fim();
        }
      } else if (some > 0) {
        some += dt;
        alto(casa.x);
        quer = 0.1;
        rola *= Math.exp(-6 * dt);
        toca = 0;
        k = 5;
        if (some > 1.3) {
          fora = true;
          g.visible = false;
          return;
        }
      } else {
        // a caminho: por cima da casa, à espera do segundo ponto
        espera -= dt;
        punho(casa, alvo);
        alvo.y += 0.3;
        alvo.z += 0.07;
        k = 6;
        if (espera <= 0) {
          some = 1e-3;
          L.chama(null);
        }
      }
      if (quer >= 0) for (let i = 0; i < 5; i++) dedos[i] += (quer - dedos[i]) * (1 - Math.exp(-18 * dt));
      giz.visible = !!q0 && q0.t > q0.vem * 0.8 && q0.t < q0.abre + 0.3;
      vai(k, dt);
      // (a boca da manga atrasa-se e balança)
      u1.copy(c).sub(ant).divideScalar(dt).clampLength(0, 5);
      ant.copy(c);
      const h = Math.min(dt, 0.04);
      bv.addScaledVector(u1, -2.2 * h * 6).addScaledVector(bal, -120 * h).multiplyScalar(Math.exp(-9 * h));
      bal.addScaledVector(bv, h).clampLength(0, 0.14);
      poe();
      giz.position.copy(c).addScaledVector(GIZ, -0.1);
    },
    para() {
      q0 = null;
      some = espera = 0;
      fora = true;
      g.visible = mancha.visible = false;
      L.chama(null);
    },
  };
}
