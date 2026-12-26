// O MOVIMENTO DO ESCRIVÃO (22/12, pedido do Pedro: «mais suave»; DIRECAO_DE_ARTE.md §10.1): as peças de que `scribeRig.ts` faz o corpo dele.
// · `Mola` e `Mola3`: molas criticamente amortecidas, resolvidas por conta exata: chegam ao alvo sem passar dele, a velocidade nunca pula, e a 30, 60
//   ou 144 quadros por segundo a curva é a mesma;
// · `Passos`: os pés PISAM e ficam onde pisaram, no mundo; o pé que sobra atrás é o que levanta, e pousa onde o corpo vai estar;
// · `Folego` e `Piscada`: a respiração e a piscada, que nunca se repetem iguais;
// · os giros de osso no mundo e o braço (ombro, cotovelo e pulso) que alcança um ponto. Nada aqui aloca memória por quadro.
import * as THREE from 'three';

export class Mola {
  x = 0;
  v = 0;
  passo(alvo: number, w: number, dt: number) {
    const k = Math.exp(-w * dt);
    const e = this.x - alvo;
    const j = this.v + w * e;
    this.x = alvo + (e + j * dt) * k;
    this.v = (this.v - w * j * dt) * k;
    return this.x;
  }
  poe(x: number) {
    this.x = x;
    this.v = 0;
    return x;
  }
}
export class Mola3 {
  x = new THREE.Vector3();
  v = new THREE.Vector3();
  passo(alvo: THREE.Vector3, w: number, dt: number) {
    const k = Math.exp(-w * dt);
    for (let i = 0; i < 3; i++) {
      const c = i === 0 ? 'x' : i === 1 ? 'y' : 'z';
      const e = this.x[c] - alvo[c];
      const j = this.v[c] + w * e;
      this.x[c] = alvo[c] + (e + j * dt) * k;
      this.v[c] = (this.v[c] - w * j * dt) * k;
    }
    return this.x;
  }
  poe(p: THREE.Vector3) {
    this.x.copy(p);
    this.v.set(0, 0, 0);
  }
}

export const suave = (u: number) => {
  const k = u < 0 ? 0 : u > 1 ? 1 : u;
  return k * k * (3 - 2 * k);
};
export const acaso = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// um vaivém que não se repete (−1..1), um para cada `sem`
export const ruido = (t: number, sem: number) => {
  const i = Math.floor(t);
  const a = acaso(i + sem * 57.3) * 2 - 1;
  const b = acaso(i + 1 + sem * 57.3) * 2 - 1;
  return a + (b - a) * suave(t - i);
};
// um ângulo de volta para −π..π
export const volta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// ── OS PÉS ──
export const PE_X = 0.11; // de cada lado do meio
export const PE_Z = 0.13; // o meio do sapato, à frente do meio dele
const PASSO_S = 0.742; // um passo, andando a 0,807 m/s (o mesmo compasso do som dos passos nas salas)
const NO_AR = 0.88; // a parte do passo em que o pé está no ar
class Pe {
  x = 0;
  z = 0;
  y = 0; // a altura do chão
  yaw = 0;
  bico = 0; // a inclinação (+: a ponta para baixo)
  u = -1; // −1: no chão; 0..1: no ar
  x0 = 0;
  z0 = 0;
  yaw0 = 0;
  dura = 0.5;
}
export class Passos {
  pes: [Pe, Pe] = [new Pe(), new Pe()]; // esquerdo (+x), direito
  frente = PE_Z;
  lado = PE_X;
  arrasta = false; // (sentado que desliza no banco: os pés vão com ele, arrastando de leve um e outro, em vez de ficarem para trás a cada passo)
  anda = false;
  vx = 0;
  vz = 0;
  ciclo = 0; // 0..1: 0 = o esquerdo pousa; 0,5 = o direito
  pousos = 0; // quantas vezes um pé pousou, andando (a cena conta por aqui: o som e o número caem com o pé)
  private vez = 0;
  private relogio = 0;
  private espera = 0;
  private gx = 0;
  private gz = 0;
  private casaX = 0;
  private casaZ = 0;
  // onde este pé descansaria, com ele em (gx, gz)
  private casa(l: number, gx: number, gz: number, yaw: number, sc: number, recuo = 0) {
    const x = (l === 0 ? this.lado : -this.lado) * sc;
    const z = (this.frente - recuo) * sc;
    const s = Math.sin(yaw);
    const c = Math.cos(yaw);
    this.casaX = gx + x * c + z * s;
    this.casaZ = gz + z * c - x * s;
  }
  poe(gx: number, gz: number, gyaw: number, sc: number) {
    for (let l = 0; l < 2; l++) {
      const p = this.pes[l];
      this.casa(l, gx, gz, gyaw, sc);
      p.x = this.casaX;
      p.z = this.casaZ;
      p.yaw = gyaw;
      p.y = p.bico = 0;
      p.u = -1;
    }
    this.gx = gx;
    this.gz = gz;
    this.vx = this.vz = this.relogio = this.espera = 0;
    this.anda = false;
  }
  private levanta(l: number, dura: number) {
    const p = this.pes[l];
    p.x0 = p.x;
    p.z0 = p.z;
    p.yaw0 = p.yaw;
    p.u = 0;
    p.dura = dura;
    this.vez = 1 - l;
    this.relogio = 0;
  }
  passo(dt: number, gx: number, gz: number, gyaw: number, sc: number, anda0: number) {
    if (dt < 1e-5) return;
    const k = 1 - Math.exp(-14 * dt);
    this.vx += ((gx - this.gx) / dt - this.vx) * k;
    this.vz += ((gz - this.gz) / dt - this.vz) * k;
    this.gx = gx;
    this.gz = gz;
    const v = Math.hypot(this.vx, this.vz);
    if (this.arrasta) {
      this.ciclo = (this.ciclo + (v * dt) / (0.5 * sc)) % 1;
      const q = Math.min(1, v / 0.4);
      for (let l = 0; l < 2; l++) {
        const p = this.pes[l];
        const a = (this.ciclo + l * 0.5) * Math.PI * 2;
        this.casa(l, gx, gz, gyaw, sc);
        p.x = this.casaX + (v > 1e-4 ? this.vx / v : 0) * 0.05 * sc * Math.sin(a) * q;
        p.z = this.casaZ + (v > 1e-4 ? this.vz / v : 0) * 0.05 * sc * Math.sin(a) * q;
        p.y = 0.018 * Math.max(0, Math.cos(a)) * q;
        p.yaw = gyaw + (l === 0 ? 0.12 : -0.12);
        p.bico = 0;
        p.u = -1;
      }
      this.anda = false;
      return;
    }
    const antes = this.anda;
    this.anda = v > 0.12 || (anda0 > 0.05 && v > 0.05);
    const T = PASSO_S / Math.min(1.7, Math.max(0.6, v / 0.807));
    this.relogio += dt;
    // quem está no ar segue para onde o corpo vai estar quando ele pousar, e meio passo além
    for (let l = 0; l < 2; l++) {
      const p = this.pes[l];
      if (p.u < 0) continue;
      p.u = Math.min(1, p.u + dt / p.dura);
      const falta = this.anda ? (1 - p.u) * p.dura + 0.42 * T : 0;
      this.casa(l, gx + this.vx * falta, gz + this.vz * falta, gyaw, sc, this.anda ? 0.13 : 0); // (andando, a passada é para a frente e para trás do meio dele)
      const s = suave(p.u);
      p.x = p.x0 + (this.casaX - p.x0) * s;
      p.z = p.z0 + (this.casaZ - p.z0) * s;
      p.yaw = p.yaw0 + volta(gyaw + (l === 0 ? 0.08 : -0.08) - p.yaw0) * s;
      const longe = Math.min(1, Math.hypot(this.casaX - p.x0, this.casaZ - p.z0) / 0.7);
      p.y = (0.03 + 0.055 * longe) * Math.sin(Math.PI * p.u) ** 1.5;
      p.bico = longe * (0.55 * Math.sin(Math.PI * Math.min(1, p.u * 1.5)) * (1 - p.u) - 0.3 * Math.sin(Math.PI * p.u) * p.u * p.u);
      if (p.u >= 1) {
        p.u = -1;
        if (this.anda) this.pousos++;
        p.y = p.bico = 0;
        this.espera = 0;
      }
    }
    const [a, b] = this.pes;
    if (this.anda) {
      if (!antes) {
        // o primeiro passo é do pé que está mais atrás
        if (a.u < 0 && b.u < 0) {
          const da = (a.x - gx) * this.vx + (a.z - gz) * this.vz;
          const db = (b.x - gx) * this.vx + (b.z - gz) * this.vz;
          this.levanta(Math.abs(da - db) < 0.01 ? this.vez : da < db ? 0 : 1, T * NO_AR);
        }
      } else if (this.relogio >= T && this.pes[this.vez].u < 0) this.levanta(this.vez, T * NO_AR);
    } else if (a.u < 0 && b.u < 0) {
      // parado: o pé que ficou longe de casa vem para o lugar (o último passo, a virada), um de cada vez
      this.espera += dt;
      let pior = -1;
      let m = 1;
      for (let l = 0; l < 2; l++) {
        const p = this.pes[l];
        this.casa(l, gx, gz, gyaw, sc);
        const e = Math.max(Math.hypot(this.casaX - p.x, this.casaZ - p.z) / 0.05, Math.abs(volta(gyaw - p.yaw)) / 0.3);
        if (e > m) {
          m = e;
          pior = l;
        }
      }
      if (pior >= 0 && this.espera > 0.05) this.levanta(pior, m > 4 ? 0.4 : 0.46);
    }
    // a fase do passo, para o corpo de cima andar no compasso dos pés
    const u = Math.min(1, this.relogio / (T * NO_AR));
    const quer = this.vez === 1 ? 0.5 + 0.5 * u : 0.5 * u; // (a vez já é do outro: quem está no ar é o 1 − vez)
    if (this.anda && !antes) this.ciclo = quer;
    let d = quer - this.ciclo;
    d -= Math.round(d);
    this.ciclo += (this.anda ? dt / (2 * T) : 0) + d * (this.anda ? 1 - Math.exp(-7 * dt) : 0);
    this.ciclo -= Math.floor(this.ciclo);
  }
}

// ── o fôlego: enche mais depressa do que esvazia, e cada um é diferente do outro ──
export class Folego {
  private f = 0.4;
  private n = 1;
  passo(dt: number) {
    this.f += (dt / 4.4) * (0.82 + 0.4 * acaso(this.n));
    if (this.f >= 1) {
      this.f -= 1;
      this.n++;
    }
    const f = this.f;
    const forte = 0.75 + 0.45 * acaso(this.n + 0.5);
    return forte * (f < 0.38 ? suave(f / 0.38) : 1 - suave((f - 0.38) / 0.5));
  }
}
// ── a piscada lenta: 1 aberto, 0 fechado ──
export class Piscada {
  private t = -2.2;
  private n = 1;
  passo(dt: number) {
    this.t += dt;
    if (this.t > 0.55) {
      const q = acaso(this.n++);
      this.t = q > 0.86 ? -0.1 : -(2.4 + 4.6 * acaso(this.n + 0.3)); // (de vez em quando, duas seguidas)
    }
    const t = this.t;
    if (t <= 0) return 1;
    return t < 0.17 ? 1 - suave(t / 0.17) : t < 0.23 ? 0 : suave((t - 0.23) / 0.3);
  }
}

// ── os ossos, no mundo ──
const _m = new THREE.Matrix4();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
const _p = new THREE.Vector3();
const _e = new THREE.Vector3();
const _ku = new THREE.Quaternion();
const _kl = new THREE.Quaternion();
export const giroMundo = (o: THREE.Object3D, q: THREE.Quaternion) => q.setFromRotationMatrix(_m.extractRotation(o.matrixWorld));
// põe o osso com este giro no mundo (`peso`: quanto do caminho)
export function poeGiro(o: THREE.Object3D, q: THREE.Quaternion, peso: number) {
  giroMundo(o.parent!, _q3).invert();
  _q3.multiply(q);
  if (peso >= 0.999) o.quaternion.copy(_q3);
  else o.quaternion.slerp(_q3, peso);
  o.updateMatrixWorld(true);
}
// soma um giro em volta de um eixo do mundo
export function giraMundo(o: THREE.Object3D, eixo: THREE.Vector3, ang: number) {
  if (Math.abs(ang) < 1e-6) return;
  giroMundo(o, _q1).premultiply(_q2.setFromAxisAngle(eixo, ang));
  poeGiro(o, _q1, 1);
}
function aponta(o: THREE.Object3D, de: THREE.Vector3, para: THREE.Vector3) {
  giroMundo(o, _q1).premultiply(_q2.setFromUnitVectors(de, para));
  poeGiro(o, _q1, 1);
}
// PARA ONDE O COTOVELO DOBRA, com memória: quando o lado pedido passa pela linha do braço, ele saltava de um lado para o outro num quadro, e a mão com ele. Aqui roda à volta dessa linha, com a
// velocidade de um braço. Guardado nas coordenadas do corpo (`yaw`): virar o corpo não conta
const _va = new THREE.Vector3();
const _vb = new THREE.Vector3();
const _vy = new THREE.Vector3(0, 1, 0);
export class Vira {
  private p = new THREE.Vector3();
  private v = 0;
  novo = true;
  dt = 0;
  yaw = 0;
  constructor(private max = 5.5, private atraso = 9) {} // (rad/s, e quanto pode ficar para trás)
  passo(p: THREE.Vector3, eixo: THREE.Vector3) {
    if (!this.novo) {
      _va.copy(this.p).applyAxisAngle(_vy, this.yaw);
      _va.addScaledVector(eixo, -_va.dot(eixo));
      if (_va.lengthSq() > 1e-4) {
        _va.normalize();
        const a = Math.atan2(eixo.dot(_vb.crossVectors(_va, p)), _va.dot(p));
        // (parte e chega sem tranco)
        const teto = this.max + 30 * Math.max(0, Math.abs(a) - this.atraso); // (longe de mais, apressa-se)
        const quer = Math.max(-teto, Math.min(teto, a * 13));
        this.v += (quer - this.v) * (1 - Math.exp(-28 * this.dt));
        const d = this.v * this.dt;
        p.copy(_va).applyAxisAngle(eixo, Math.abs(d) > Math.abs(a) && d * a > 0 ? a : d);
      }
    } else this.v = 0;
    this.novo = false;
    this.p.copy(p).applyAxisAngle(_vy, -this.yaw);
  }
}
// o braço: o pulso (`fim`) vai ao `alvo`, com o cotovelo para o lado do `polo`; tudo no mundo
export function doisOssos(up: THREE.Object3D, low: THREE.Object3D, fim: THREE.Object3D, alvo: THREE.Vector3, polo: THREE.Vector3, peso: number, vira?: Vira) {
  if (peso <= 0.001) return;
  _ku.copy(up.quaternion);
  _kl.copy(low.quaternion);
  _a.setFromMatrixPosition(up.matrixWorld);
  _b.setFromMatrixPosition(low.matrixWorld);
  _c.setFromMatrixPosition(fim.matrixWorld);
  const l1 = _a.distanceTo(_b);
  const l2 = _b.distanceTo(_c);
  _d.subVectors(alvo, _a);
  // (perto de todo esticado, o cotovelo ainda guarda uma dobra: sem o estalo do braço reto)
  const max = (l1 + l2) * 0.992;
  let dist = _d.length();
  _d.multiplyScalar(1 / Math.max(dist, 1e-6));
  const mole = max * 0.94;
  if (dist > mole) dist = mole + (max - mole) * (1 - Math.exp(-(dist - mole) / (max - mole)));
  dist = Math.max(dist, Math.abs(l1 - l2) + 0.02);
  const cos = Math.min(1, Math.max(-1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  const sen = Math.sqrt(1 - cos * cos);
  _p.subVectors(polo, _a);
  _p.addScaledVector(_d, -_p.dot(_d));
  if (_p.lengthSq() < 1e-6) _p.set(0, -1, 0);
  _p.normalize();
  if (vira) vira.passo(_p, _d);
  _e.copy(_d).multiplyScalar(cos).addScaledVector(_p, sen); // (do ombro ao cotovelo)
  aponta(up, _b.sub(_a).normalize(), _e);
  _b.setFromMatrixPosition(low.matrixWorld);
  _c.setFromMatrixPosition(fim.matrixWorld);
  _e.copy(_a).addScaledVector(_d, dist).sub(_b).normalize();
  aponta(low, _c.sub(_b).normalize(), _e);
  if (peso < 0.999) {
    up.quaternion.copy(_ku.slerp(up.quaternion, peso));
    low.quaternion.copy(_kl.slerp(low.quaternion, peso));
    up.updateMatrixWorld(true);
  }
}
