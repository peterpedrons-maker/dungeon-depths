// O BRASEIRO: pedestal de pedra lavrada, a bacia, as brasas emissivas e a chama feita de cinco cubinhos (laranja, âmbar, creme) que dançam;
// uma luz pontual quente, as brasas que sobem (partículas) e, de noite, a poça de luz no chão. `apagar()` baixa a chama
// depressa e solta a fumaça; `acender()` traz de volta devagar.
// Luz real é cara: um braseiro = uma PointLight. Poucos na cena (dois na praça), sempre com motivo.
import * as THREE from 'three';
import type { Kit } from './kit';
import { lambert } from './kit';
import { PAREDE } from './colisao';
import type { Particulas } from './particulas';
import { discoDeBrilho } from './efeitos';

export class Braseiro {
  on = 1;
  apagado = false;
  private chamas: THREE.Mesh[] = [];
  private brasas: THREE.Mesh;
  luz: THREE.PointLight;
  private tBrasa = 0;
  private poca: THREE.Mesh;
  constructor(kit: Kit, public x: number, public z: number, private part: Particulas) {
    const M = kit.M;
    kit.sbox(0.5, 0.95, 0.5, M.laje, x, 0.475, z);
    kit.scil(0.42, 0.26, 0.26, 8, M.laje2, x, 1.08, z);
    kit.col.add(x - 0.3, x + 0.3, z - 0.3, z + 0.3, PAREDE);
    this.brasas = kit.box(0.5, 0.04, 0.5, lambert({ color: '#5a1a10', emissive: '#a8321a', emissiveIntensity: 0.8 }), x, 1.2, z, { cast: false });
    const cores = ['#ff5a1f', '#ffb02e', '#fff3a8'];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: cores[i % 3], fog: false }));
      kit.cena.add(m);
      this.chamas.push(m);
    }
    this.luz = new THREE.PointLight('#ff9a40', 2.2, 7, 1.3);
    this.luz.position.set(x, 1.7, z);
    kit.cena.add(this.luz);
    this.poca = discoDeBrilho(kit.cena, 3.2, [255, 176, 96]);
    this.poca.position.set(x, 0.015, z);
  }
  apagar() {
    if (this.apagado) return;
    this.apagado = true;
    const p = this.part;
    for (let k = 0; k < 10; k++) p.fumaca(this.x + p.r(-0.15, 0.15), 1.3, this.z + p.r(-0.15, 0.15), { size: 2, alpha: 0.6, cor: '#a08668', life: p.r(1.5, 2.5) });
  }
  acender() {
    this.apagado = false;
  }
  // `calor` = quanto a luz pesa (mais forte no poente, quando o sol já não ilumina tanto); `noite` acende a poça de luz no chão
  atualizar(dt: number, t: number, calor = 1, noite = 0) {
    this.on += ((this.apagado ? 0 : 1) - this.on) * (1 - Math.exp(-dt * (this.apagado ? 5 : 2)));
    const { x, z, on } = this;
    this.chamas.forEach((m, i) => {
      const fl = Math.sin(t * 17 + i * 2.3) * 0.5 + Math.sin(t * 29 + i) * 0.3;
      const s = on * (0.9 + fl * 0.3) * (1 - i * 0.12);
      m.visible = s > 0.05;
      m.scale.setScalar(Math.max(0.01, s));
      m.position.set(x + Math.sin(i * 2.1 + t * 3) * 0.08, 1.28 + i * 0.07 * on + Math.abs(fl) * 0.05, z + Math.cos(i * 1.7 + t * 2.5) * 0.08);
      m.rotation.y = t * 2 + i;
    });
    this.luz.intensity = on * (2.0 + Math.sin(t * 13 + x) * 0.35) * calor;
    (this.brasas.material as THREE.MeshLambertMaterial).emissiveIntensity = 0.2 + 0.6 * on;
    (this.poca.material as THREE.MeshBasicMaterial).opacity = on * (0.12 + 0.5 * noite) * (0.92 + Math.sin(t * 11 + x) * 0.08);
    if (on > 0.5 && (this.tBrasa -= dt) <= 0) {
      this.tBrasa = 0.12;
      this.part.brasa(x, 1.35, z);
    }
  }
}
