// OS PÁSSAROS: caixinhas escuras (corpo, cabeça, duas asas em dobradiça) que fazem SOMBRA no chão (é a sombra que conta que estão no alto).
// Um BANDO cruza a cena na diagonal de tempos em tempos; uns POUSADOS numa platibanda bicam, viram a cabeça e às vezes abrem a asa.
import * as THREE from 'three';
import { lambert } from './kit';

interface Passaro {
  g: THREE.Group;
  asas: THREE.Group[];
  cabeca: THREE.Mesh;
}
const corpoM = lambert({ color: '#3a2a28' });
const asaM = lambert({ color: '#5a4540' });
function passaro(cena: THREE.Scene): Passaro {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.26), corpoM);
  corpo.castShadow = true;
  g.add(corpo);
  const cabeca = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), asaM);
  cabeca.position.set(0, 0.06, 0.14);
  g.add(cabeca);
  const asas: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group();
    pv.position.x = s * 0.05;
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.14), asaM);
    w.position.x = s * 0.14;
    w.castShadow = true;
    pv.add(w);
    g.add(pv);
    asas.push(pv);
  }
  cena.add(g);
  return { g, asas, cabeca };
}

export interface OpBando {
  de: [number, number]; // (x, z) onde o bando entra
  ate: [number, number]; // onde sai
  altura?: number;
  periodo?: number; // a cada quantos segundos passa
  voo?: number; // quantos segundos dura a travessia
}
export class Passaros {
  private bando: (Passaro & { off: [number, number]; ph: number })[] = [];
  private pousados: (Passaro & { x: number; z: number; y: number; ph: number })[] = [];
  constructor(private cena: THREE.Scene, private op: OpBando) {
    const offs: [number, number][] = [[0, 0], [0.9, -0.7], [-0.8, -0.9], [1.7, -1.5], [-1.6, -1.6]];
    offs.forEach((off, i) => this.bando.push({ ...passaro(cena), off, ph: i * 1.3 }));
  }
  // um pássaro pousado em (x, y, z) (y = o topo da platibanda)
  pousar(x: number, y: number, z: number) {
    this.pousados.push({ ...passaro(this.cena), x, y, z, ph: this.pousados.length * 2.1 });
  }
  // `noite`: de noite o bando não voa (os pousados ficam)
  atualizar(t: number, noite = 0) {
    const { de, ate, altura = 7.5, periodo = 15, voo = 9 } = this.op;
    const tau = (t + voo) % periodo;
    const u = tau / voo;
    const dx = ate[0] - de[0];
    const dz = ate[1] - de[1];
    for (const b of this.bando) {
      const vis = u < 1 && noite < 0.5;
      b.g.visible = vis;
      if (!vis) continue;
      b.g.position.set(de[0] + u * dx + b.off[0], altura + Math.sin(u * 3 + b.ph) * 0.4, de[1] + u * dz + b.off[1]);
      b.g.rotation.y = Math.atan2(dx, dz);
      const f = Math.sin(t * 14 + b.ph * 3) * 0.7;
      b.asas[0].rotation.z = f;
      b.asas[1].rotation.z = -f;
    }
    for (const b of this.pousados) {
      const pulo = Math.max(0, Math.sin(t * 0.7 + b.ph * 3) - 0.97) * 6;
      b.g.position.set(b.x + Math.sin(t * 0.3 + b.ph) * 0.15, b.y + 0.045 + pulo * 0.12, b.z);
      b.g.rotation.y = 0.6 + Math.sin(t * 0.5 + b.ph) * 1.2;
      b.cabeca.position.y = 0.06 - Math.max(0, Math.sin(t * 2.3 + b.ph * 5)) * 0.06; // bica
      const f = pulo > 0 ? Math.sin(t * 20) * 0.8 : 0;
      b.asas[0].rotation.z = f;
      b.asas[1].rotation.z = -f;
    }
  }
}
