// O PERSONAGEM PROVISÓRIO: o Escrivão andando pela praça (andar 1,75 m/s, correr 4,4), subindo degraus de até 42 cm, caindo de onde não
// há chão, com a sombra de contato no pé e uma baforada de pó quando corre. A câmera segue de leve, um pouco à frente do passo; Z afasta.
import * as THREE from 'three';
import { FRENTE, DIREITA, SUBIDA, lerpAngle, sombraDeContato, type CameraIso, type Colisao, type Escrivao, type Particulas } from '../estilo';
import { movimento } from './entrada';

const ANDAR = 1.75;
const CORRER = 4.4;
const GRAV = 13;

export class Jogador {
  pos = new THREE.Vector3();
  vy = 0;
  yaw = 0;
  noChao = true;
  vel = 0;
  private sombra: THREE.Mesh;
  private poT = 0;
  longe = 0; // 0 = perto, 1 = afastado (Z)
  private longeK = 0;
  constructor(cena: THREE.Scene, private heroi: Escrivao, private col: Colisao, private part: Particulas, inicio: { x: number; z: number; yaw: number }) {
    cena.add(heroi.group);
    this.sombra = sombraDeContato(cena);
    this.pos.set(inicio.x, col.chao(inicio.x, inicio.z), inicio.z);
    this.yaw = inicio.yaw;
  }
  atualizar(dt: number) {
    const m = movimento();
    const dir = new THREE.Vector2().addScaledVector(FRENTE, m.y).addScaledVector(DIREITA, m.x);
    const quer = dir.length() * (m.correr ? CORRER : ANDAR);
    this.vel += (quer - this.vel) * (1 - Math.exp(-dt * (quer > this.vel ? 8 : 12)));
    if (dir.lengthSq() > 0.001) this.yaw = lerpAngle(this.yaw, Math.atan2(dir.x, dir.y), 1 - Math.exp(-dt * 12));
    const vx = Math.sin(this.yaw) * this.vel;
    const vz = Math.cos(this.yaw) * this.vel;
    const p = this.pos;
    const pode = (nx: number, nz: number) => this.col.chao(nx, nz) <= p.y + (this.noChao ? SUBIDA : 0.02);
    if (pode(p.x + vx * dt, p.z)) p.x += vx * dt;
    if (pode(p.x, p.z + vz * dt)) p.z += vz * dt;
    const g = this.col.chao(p.x, p.z);
    if (this.noChao) {
      if (g < p.y - 0.05) this.noChao = false;
      else p.y += (g - p.y) * Math.min(1, dt * 18);
    }
    if (!this.noChao) {
      this.vy -= GRAV * dt;
      p.y += this.vy * dt;
      if (p.y <= g) {
        p.y = g;
        if (this.vy < -2) this.part.baforada(p.x, p.y, p.z, 6, 1);
        this.vy = 0;
        this.noChao = true;
      }
    }
    if (this.noChao && this.vel > 3.2 && (this.poT += dt) > 0.22) {
      this.poT = 0;
      this.part.baforada(p.x, p.y, p.z, 1, 0.3);
    }
    this.heroi.group.position.copy(p);
    this.heroi.group.rotation.y = this.yaw;
    this.heroi.animar(dt, { speed: this.noChao ? this.vel : 0, air: !this.noChao });
    this.sombra.position.set(p.x, g + 0.02, p.z);
    this.sombra.scale.setScalar(Math.max(0.4, 1 - Math.max(0, p.y - g) * 0.5));
    return { vx, vz };
  }
  // a câmera: segue de leve, um pouco à frente do passo; afastada, recua e sobe para mostrar o horizonte
  seguirCamera(cam: CameraIso, dt: number, v: { vx: number; vz: number }, viewH: number, fixo?: [number, number] | null) {
    const p = this.pos;
    const olhar = new THREE.Vector3(p.x + v.vx * 0.35, p.y * 0.6 + 0.9, p.z + v.vz * 0.35);
    this.longeK += (this.longe - this.longeK) * (1 - Math.exp(-dt * 2));
    const z = this.longeK;
    if (z > 0.001) {
      olhar.x -= 1.6 * z;
      olhar.z -= 2.6 * z;
      olhar.y += 0.6 * z;
    }
    cam.setView(viewH + 4.5 * z);
    if (fixo) olhar.set(fixo[0], 0.9, fixo[1]);
    cam.alvo.lerp(olhar, fixo ? 1 : 1 - Math.exp(-dt * 2.6));
  }
}
