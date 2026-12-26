// O CORPO DE QUEM JOGA (pedido do Pedro, 26/12: «a sombra do personagem [...] tem que melhorar bastante»; DESIGN.md §313): ninguém o vê, só a SOMBRA dele, em todas as
// luzes que projetam sombra e nas salas brancas do capítulo 6. Antes era um cilindro com uma bola em cima. Agora é gente: a cabeça de perfil certo, o cabelo curto, a
// túnica de manga curta até o meio da coxa (a dos condenados dos filmes), os braços, as pernas e os pés, no passo que se ouve. O dado vai na mão direita, à altura do peito.
// Uma malha só, com os pontos refeitos no processador quando a pose muda (uns 700: nada). Não conta para puzzle nenhum: na s9 do capítulo 6, onde a sombra é a resposta, a regra é
// a conta de sombraRegra.js, que não olha para isto.
import * as THREE from 'three';

export interface PoseCorpo {
  yaw: number; // para onde se olha
  pitch: number; // (+ para cima)
  bob: number; // a fase do passo do motor (π = um passo: o mesmo que toca o som)
  amp: number; // o quanto anda (0 parado, 1 à velocidade cheia)
  dado: boolean; // o dado está na mão
}
export interface Corpo {
  malha: THREE.Mesh;
  versao(): number; // sobe quando a pose muda o bastante para a sombra ser refeita, mesmo sem sair do lugar
  update(dt: number, p: PoseCorpo): void;
}

const PASSO = 1.7; // (m; o STRIDE do motor) o chão que cada passo anda
const NO_CHAO = 0.25; // a parte do ciclo em que cada pé pisa (a passada é longa: é quase corrida)
const COXA = 0.424;
const QUADRIL = 0.95;
const N = 10; // os lados de cada membro
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// um membro: anéis ao longo de um caminho; cada anel é um oval (o lado, a frente)
interface Anel {
  p: THREE.Vector3;
  a: number;
  b: number;
}
const suave = (x: number) => x * x * (3 - 2 * x);

export function makeCorpo(mat: THREE.Material): Corpo {
  const MAX = 1400;
  const pos = new Float32Array(MAX * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(MAX * 3).fill(0.577), 3)); // (ninguém a vê: só a sombra)
  const idx: number[] = [];
  let feito = false; // os triângulos são sempre os mesmos: montados uma vez
  let n = 0;
  const eixo = V();
  const lado = V();
  const frente = V();
  const ponto = (x: number, y: number, z: number) => {
    pos[n * 3] = x;
    pos[n * 3 + 1] = y;
    pos[n * 3 + 2] = z;
    return n++;
  };
  // `ref`: para que lado fica a frente do membro (o corpo olha para −z, como a câmera)
  const membro = (an: Anel[], ref: THREE.Vector3) => {
    const b = n;
    for (let i = 0; i < an.length; i++) {
      eixo.subVectors(an[Math.min(an.length - 1, i + 1)].p, an[Math.max(0, i - 1)].p).normalize();
      lado.crossVectors(eixo, ref).normalize();
      frente.crossVectors(lado, eixo).normalize();
      for (let k = 0; k < N; k++) {
        const t = (k / N) * Math.PI * 2;
        const c = Math.cos(t) * an[i].a;
        const s = Math.sin(t) * an[i].b;
        const p = an[i].p;
        ponto(p.x + lado.x * c + frente.x * s, p.y + lado.y * c + frente.y * s, p.z + lado.z * c + frente.z * s);
      }
    }
    const t0 = ponto(an[0].p.x, an[0].p.y, an[0].p.z);
    const u = an[an.length - 1].p;
    const t1 = ponto(u.x, u.y, u.z);
    if (feito) return;
    for (let i = 0; i < an.length; i++)
      for (let k = 0; k < N; k++) {
        const q = (k + 1) % N;
        if (i + 1 < an.length) idx.push(b + i * N + k, b + i * N + q, b + (i + 1) * N + k, b + i * N + q, b + (i + 1) * N + q, b + (i + 1) * N + k);
        if (i === 0) idx.push(t0, b + q, b + k);
        if (i === an.length - 1) idx.push(t1, b + i * N + k, b + i * N + q);
      }
  };
  const A = (p: THREE.Vector3, a: number, b = a): Anel => ({ p, a, b });
  const entre = (p: THREE.Vector3, q: THREE.Vector3, k: number) => p.clone().lerp(q, k);

  let corpoYaw: number | null = null; // o tronco: segue o olhar quando anda; parado, a cabeça vira primeiro
  let mao = 0; // 1 = o braço direito com o dado
  let lanca = 0; // o gesto de lançar, que passa
  let tinha = false;
  let anda = 0;
  let sopro = 0;
  let versao = 0;
  let vYaw = 9;
  let vMao = 9;
  const dir = V(0, 0, -1); // para onde anda, no corpo
  const ult = V(NaN, 0, 0);
  const malha = new THREE.Mesh(geo, mat);
  malha.castShadow = true;
  malha.frustumCulled = false;
  malha.userData.noCollide = true; // (é quem joga: não é coisa da sala)

  const monta = (p: PoseCorpo, cab: number) => {
    n = 0;
    const w = suave(Math.min(1, anda));
    const f = (((p.bob / (2 * Math.PI)) % 1) + 1) % 1;
    const FR = V(0, 0, -1);
    const balanco = Math.cos(f * 4 * Math.PI) * 0.028 * w;
    const quadril = V(0, QUADRIL - 0.07 * w - balanco, 0);
    const torce = 0.13 * Math.cos(f * 2 * Math.PI) * w; // o peito contra a bacia
    const inclina = 0.11 * w * -dir.z;
    const sobe = V(0, Math.cos(inclina), -Math.sin(inclina));
    const dirX = V(Math.cos(torce), 0, -Math.sin(torce)); // o lado direito do peito
    const noTronco = (h: number, x = 0, z = 0) => quadril.clone().addScaledVector(sobe, h).addScaledVector(dirX, x).add(V(0, 0, z));
    const resp = 0.004 * Math.sin(sopro * 1.5);
    // ── as pernas ──
    const pe = (u: number): [number, number, number] => {
      const m = PASSO * 2 * NO_CHAO * 0.5;
      if (u < NO_CHAO) return [m - (u / NO_CHAO) * 2 * m, 0, 0];
      const v = (u - NO_CHAO) / (1 - NO_CHAO);
      // no ar: o calcanhar sobe atrás, o joelho passa, e o pé volta à frente
      return [-m + suave(v) * 2 * m, 0.3 * Math.sin(Math.PI * Math.min(1, v * 1.25)) * (1 - v * 0.55), Math.sin(Math.PI * Math.min(1, v * 1.6)) * 0.9];
    };
    const joelhos: THREE.Vector3[] = [];
    const quadris: THREE.Vector3[] = [];
    for (const s of [1, -1]) {
      const [fz, fy, dobra] = pe((f + (s > 0 ? 0 : 0.5)) % 1);
      const hp = quadril.clone().add(V(0.088 * s, -0.03, 0));
      const tz = V(s * (0.1 - 0.035 * w), 0.075 + fy * w, s > 0 ? 0.02 * (1 - w) : -0.05 * (1 - w)).addScaledVector(dir, fz * w);
      // dois ossos: o joelho dobra para a frente
      const d = tz.clone().sub(hp);
      const L = Math.min(d.length(), 2 * COXA - 0.004);
      d.normalize();
      const kn = hp.clone().addScaledVector(d, L / 2);
      const polo = V(0.12 * s, 0, -1);
      polo.addScaledVector(d, -polo.dot(d)).normalize();
      kn.addScaledVector(polo, Math.sqrt(Math.max(0, COXA * COXA - (L * L) / 4)));
      const tn = hp.clone().addScaledVector(d, L);
      joelhos.push(kn);
      quadris.push(hp);
      membro([A(hp, 0.086, 0.09), A(entre(hp, kn, 0.55), 0.07, 0.075), A(kn, 0.052, 0.056), A(entre(kn, tn, 0.3), 0.053, 0.061), A(entre(kn, tn, 0.72), 0.038, 0.042), A(tn, 0.036, 0.04)], FR);
      // o pé: do calcanhar à ponta (a ponta cai quando ele está no ar)
      const pt = V(0.1 * s, -dobra * w * 0.9, -1).normalize();
      const sola = tn.clone().add(V(0, -0.035, 0));
      const cima = V(0, 1, 0);
      membro([A(sola.clone().addScaledVector(pt, -0.06), 0.026, 0.028), A(sola.clone().addScaledVector(pt, -0.02), 0.036, 0.042), A(sola.clone().addScaledVector(pt, 0.08), 0.042, 0.032), A(sola.clone().addScaledVector(pt, 0.16), 0.036, 0.02), A(sola.clone().addScaledVector(pt, 0.19), 0.016, 0.012)], cima);
    }
    // ── a saia da túnica: abre com as pernas ──
    {
      const m = entre(quadris[0], joelhos[0], 0.62).add(entre(quadris[1], joelhos[1], 0.62)).multiplyScalar(0.5);
      const abre = Math.abs(entre(quadris[0], joelhos[0], 0.62).z - entre(quadris[1], joelhos[1], 0.62).z) / 2;
      const baixo = V(m.x, Math.max(m.y, quadril.y - 0.33), m.z * 0.8);
      membro([A(noTronco(0.13), 0.142, 0.108), A(noTronco(0.0), 0.168, 0.128), A(entre(quadril, baixo, 0.5), 0.182, 0.14 + abre * 0.45), A(baixo, 0.2, 0.15 + abre * 0.85)], FR);
    }
    // ── o tronco (com a túnica), o pescoço ──
    membro([A(noTronco(0.05), 0.158, 0.115), A(noTronco(0.15), 0.139, 0.103), A(noTronco(0.3), 0.158, 0.114 + resp), A(noTronco(0.39), 0.168, 0.112 + resp), A(noTronco(0.462), 0.162, 0.092), A(noTronco(0.502), 0.108, 0.07), A(noTronco(0.522), 0.062, 0.058), A(noTronco(0.59, 0, -0.012), 0.05, 0.053)], FR);
    // ── a cabeça: o queixo, o rosto, o nariz, a testa, a nuca com o cabelo curto ──
    {
      const nuca = noTronco(0.572, 0, -0.012);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.max(-0.75, Math.min(0.6, p.pitch * 0.75)), cab, 0, 'YXZ'));
      const cabeca = (x: number, y: number, z: number) => V(x, y, z).applyQuaternion(q).add(nuca);
      const olha = V(0, 0, -1).applyQuaternion(q);
      membro([A(cabeca(0, -0.012, -0.045), 0.026, 0.03), A(cabeca(0, 0.018, -0.03), 0.052, 0.066), A(cabeca(0, 0.06, -0.016), 0.066, 0.083), A(cabeca(0, 0.105, -0.006), 0.075, 0.096), A(cabeca(0, 0.15, 0.0), 0.079, 0.102), A(cabeca(0, 0.19, 0.004), 0.073, 0.094), A(cabeca(0, 0.222, 0.006), 0.05, 0.068), A(cabeca(0, 0.238, 0.008), 0.02, 0.03)], olha);
      const desce = V(0, -1, 0).applyQuaternion(q);
      membro([A(cabeca(0, 0.12, -0.088), 0.01, 0.014), A(cabeca(0, 0.092, -0.096), 0.014, 0.022), A(cabeca(0, 0.078, -0.098), 0.017, 0.026), A(cabeca(0, 0.068, -0.086), 0.014, 0.02)], olha.clone().addScaledVector(desce, 0.01));
      for (const s of [1, -1]) membro([A(cabeca(0.066 * s, 0.12, 0.006), 0.014, 0.016), A(cabeca(0.074 * s, 0.1, 0.012), 0.014, 0.019), A(cabeca(0.066 * s, 0.07, 0.006), 0.01, 0.011)], olha);
    }
    // ── os braços: em contrafase com as pernas; o direito leva o dado ──
    for (const s of [1, -1]) {
      const om = noTronco(0.432, 0.162 * s);
      const vai = -Math.cos(f * 2 * Math.PI) * s * 0.52 * w * (dir.z > 0.3 ? -1 : 1);
      let fw = 0.04 + vai * (s > 0 ? 1 - 0.8 * mao : 1); // (+ = para a frente)
      let dob = 0.16 + 0.95 * w + Math.max(0, vai) * 0.5;
      let ab = 0.12;
      if (s > 0) {
        fw += (0.3 - fw * 0.5) * mao + 1.25 * lanca;
        dob += (1.62 - dob) * mao;
        dob *= 1 - 0.85 * lanca;
        ab += 0.05 * mao;
      }
      const osso = (a: number, abre: number) => V(0, -Math.cos(a), -Math.sin(a)).addScaledVector(dirX, Math.sin(abre) * s).normalize();
      const ct = om.clone().addScaledVector(osso(fw, ab), 0.285);
      const an = osso(fw + dob, s > 0 ? ab * (1 - 1.4 * mao) : ab * 0.4);
      const pu = ct.clone().addScaledVector(an, 0.25);
      const FB = V(0, 0, -1).addScaledVector(an, an.z).add(V(0, 0.001, 0)).normalize();
      membro([A(entre(om, ct, -0.09), 0.03, 0.035), A(entre(om, ct, 0.06), 0.052, 0.056), A(entre(om, ct, 0.5), 0.062, 0.066), A(entre(om, ct, 0.52), 0.044, 0.046), A(ct, 0.037, 0.039), A(entre(ct, pu, 0.3), 0.04, 0.041), A(entre(ct, pu, 0.85), 0.026, 0.028), A(pu, 0.024, 0.027)], FB);
      const fim = pu.clone().addScaledVector(an, 0.16);
      membro([A(pu, 0.022, 0.027), A(entre(pu, fim, 0.35), 0.022, 0.044), A(entre(pu, fim, 0.65), 0.02, 0.041), A(fim, 0.012, 0.022)], FB);
      if (s > 0) {
        // o dado na mão (encolhe até sumir quando ela o larga)
        const c = pu.clone().addScaledVector(an, 0.13).add(V(-0.01, 0.064, -0.012));
        const h = 0.07 * (tinha ? 1 : 0.001);
        const g = 0.5;
        const b = n;
        for (let i = 0; i < 8; i++) {
          const x = i & 1 ? h : -h;
          const y = i & 2 ? h : -h;
          const z = i & 4 ? h : -h;
          ponto(c.x + x * Math.cos(g) - z * Math.sin(g), c.y + y, c.z + x * Math.sin(g) + z * Math.cos(g));
        }
        if (!feito) for (const t of [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5]) idx.push(b + t);
      }
    }
    if (!feito) {
      geo.setIndex(idx);
      feito = true;
    }
    geo.attributes.position.needsUpdate = true;
  };

  const volta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  return {
    malha,
    versao: () => versao,
    update(dt, p) {
      corpoYaw ??= p.yaw;
      sopro += dt;
      const m = malha.parent?.position ?? malha.position;
      if (dt > 0 && !Number.isNaN(ult.x)) {
        const dx = m.x - ult.x;
        const dz = m.z - ult.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.004 && d < 1) {
          const c = Math.cos(corpoYaw);
          const s = Math.sin(corpoYaw);
          const k = Math.min(1, dt * 10);
          dir.x += ((dx * c - dz * s) / d - dir.x) * k;
          dir.z += ((dx * s + dz * c) / d - dir.z) * k;
        }
      }
      ult.copy(m);
      anda += (Math.min(1, p.amp * 1.15) - anda) * Math.min(1, dt * 12);
      // o tronco vem atrás do olhar: andando, logo; parado, só quando a cabeça já virou o que podia
      const falta = volta(p.yaw - corpoYaw);
      const folga = 0.55 * (1 - Math.min(1, anda * 3));
      if (Math.abs(falta) > folga) corpoYaw += (falta - Math.sign(falta) * folga) * Math.min(1, dt * 9);
      if (Math.abs(volta(p.yaw - corpoYaw)) > 1.2) corpoYaw = p.yaw - Math.sign(falta) * 1.2;
      if (tinha && !p.dado) lanca = 1;
      tinha = p.dado;
      lanca *= Math.exp(-dt * 4.5);
      mao += ((p.dado ? 1 : 0) - mao) * Math.min(1, dt * 7);
      malha.rotation.y = corpoYaw;
      monta(p, volta(p.yaw - corpoYaw));
      if (Math.abs(volta(corpoYaw - vYaw)) > 0.06 || Math.abs(mao + lanca - vMao) > 0.08) {
        vYaw = corpoYaw;
        vMao = mao + lanca;
        versao++;
      }
    },
  };
}
