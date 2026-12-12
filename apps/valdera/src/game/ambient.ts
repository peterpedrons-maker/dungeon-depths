import * as THREE from "three";
import { CAMP, FARM, forest, water } from "../sim/data/vale";
import type { VFX } from "./vfx";

// Vida do ambiente (só enfeite, nada de regra de jogo): borboletas nos campos, bandos de pássaros
// no céu, folhas caindo perto das árvores e fumaça na chaminé do sítio e na fogueira.
// Tudo acompanha o jogador: o que fica longe é reposicionado perto dele.

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

interface Fly {
  anchor: THREE.Vector3;
  t: number;
  speed: number;
  r: number;
  h: number;
}
interface Bird {
  pos: THREE.Vector3;
  dir: THREE.Vector3;
  t: number;
}
interface Leaf {
  pos: THREE.Vector3;
  vy: number;
  spin: number;
  t: number;
  alive: boolean;
}

export class Ambient {
  private flies: Fly[] = [];
  private flyMesh: THREE.InstancedMesh;
  private birds: Bird[] = [];
  private birdMesh: THREE.InstancedMesh;
  private leaves: Leaf[] = [];
  private leafMesh: THREE.InstancedMesh;
  private smokeT = 0;
  private chimney: THREE.Vector3;

  constructor(scene: THREE.Scene, private vfx: VFX) {
    // borboleta: duas asas (triângulos) abrindo e fechando pela escala x
    const wing = new THREE.BufferGeometry();
    wing.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.06, 0.13, 0.02, 0.1, 0.12, 0, -0.06, 0, 0, 0.06, -0.13, 0.02, 0.1, -0.12, 0, -0.06], 3));
    wing.computeVertexNormals();
    this.flyMesh = new THREE.InstancedMesh(wing, new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide }), 28);
    const cols = ["#ffd84a", "#f4f2ee", "#ff9a3a", "#8ab4ff", "#f49ac2"];
    for (let i = 0; i < 28; i++) {
      this.flyMesh.setColorAt(i, new THREE.Color(cols[i % cols.length]));
      this.flies.push({ anchor: new THREE.Vector3(1e9, 0, 1e9), t: Math.random() * 100, speed: 0.6 + Math.random() * 0.6, r: 1.5 + Math.random() * 3, h: 0.5 + Math.random() * 1.1 });
    }
    this.flyMesh.frustumCulled = false;
    scene.add(this.flyMesh);

    // pássaro: "V" escuro batendo as asas (escala y troca de sinal)
    const bird = new THREE.BufferGeometry();
    bird.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.15, -0.6, 0.18, -0.05, 0, 0, -0.15, 0, 0, 0.15, 0.6, 0.18, -0.05, 0, 0, -0.15], 3));
    bird.computeVertexNormals();
    this.birdMesh = new THREE.InstancedMesh(bird, new THREE.MeshBasicMaterial({ color: "#2a2630", side: THREE.DoubleSide, fog: true }), 15);
    for (let f = 0; f < 3; f++) {
      const dir = new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
      const start = new THREE.Vector3((Math.random() - 0.5) * 200, 30 + Math.random() * 12, (Math.random() - 0.5) * 200);
      for (let k = 0; k < 5; k++) {
        const side = k % 2 ? 1 : -1, row = Math.ceil(k / 2);
        const off = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(side * row * 1.6).addScaledVector(dir, -row * 1.4);
        this.birds.push({ pos: start.clone().add(off), dir, t: Math.random() * 10 });
      }
    }
    this.birdMesh.frustumCulled = false;
    scene.add(this.birdMesh);

    // folha caindo: quadradinho girando
    const leaf = new THREE.PlaneGeometry(0.14, 0.09);
    this.leafMesh = new THREE.InstancedMesh(leaf, new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide }), 60);
    const lc = ["#d8a03a", "#c86a2a", "#9ab84a", "#e8c050", "#b84a2a"];
    for (let i = 0; i < 60; i++) {
      this.leafMesh.setColorAt(i, new THREE.Color(lc[i % lc.length]));
      this.leaves.push({ pos: new THREE.Vector3(), vy: 0, spin: 0, t: Math.random() * 10, alive: false });
    }
    this.leafMesh.frustumCulled = false;
    scene.add(this.leafMesh);

    // topo da chaminé da casa do sítio (casa girada 0,15 rad e 1,5× maior)
    const lx = 3.45, lz = -1.2, a = 0.15;
    this.chimney = new THREE.Vector3(FARM.x + lx * Math.cos(a) + lz * Math.sin(a), 9.1, FARM.z - lx * Math.sin(a) + lz * Math.cos(a));
  }

  update(dt: number, t: number, focus: THREE.Vector3) {
    // ---- borboletas: voam em laços em volta de um ponto do campo perto do jogador
    this.flies.forEach((f, i) => {
      if (Math.hypot(f.anchor.x - focus.x, f.anchor.z - focus.z) > 30) {
        for (let k = 0; k < 6; k++) {
          const ax = focus.x + (Math.random() - 0.5) * 50, az = focus.z + (Math.random() - 0.5) * 50;
          if (forest(ax, az) < 0.3 && water(ax, az).depth === 0) {
            f.anchor.set(ax, 0, az);
            break;
          }
        }
      }
      f.t += dt * f.speed;
      const x = f.anchor.x + Math.sin(f.t * 0.9) * f.r + Math.sin(f.t * 2.3) * 0.5;
      const z = f.anchor.z + Math.sin(f.t * 0.6 + 1.3) * f.r;
      const y = f.h + Math.sin(f.t * 3.1) * 0.25;
      const head = Math.atan2(Math.cos(f.t * 0.9) * 0.9, Math.cos(f.t * 0.6 + 1.3) * 0.6);
      tmpQ.setFromAxisAngle(UP, head);
      tmpS.set(0.25 + Math.abs(Math.sin(t * 18 + i)) * 0.85, 1, 1);
      tmpM.compose(tmpP.set(x, y, z), tmpQ, tmpS);
      this.flyMesh.setMatrixAt(i, tmpM);
    });
    this.flyMesh.instanceMatrix.needsUpdate = true;

    // ---- pássaros: bandos em V atravessando o céu; quando somem longe, voltam do outro lado
    this.birds.forEach((b, i) => {
      b.pos.addScaledVector(b.dir, dt * 7);
      b.t += dt;
      if (i % 5 === 0 && Math.hypot(b.pos.x - focus.x, b.pos.z - focus.z) > 170) {
        // reposiciona o bando todo do outro lado, vindo na direção do jogador
        const ang = Math.random() * Math.PI * 2;
        const start = new THREE.Vector3(focus.x + Math.cos(ang) * 150, 30 + Math.random() * 12, focus.z + Math.sin(ang) * 150);
        const dir = new THREE.Vector3(focus.x - start.x + (Math.random() - 0.5) * 80, 0, focus.z - start.z + (Math.random() - 0.5) * 80).normalize();
        for (let k = 0; k < 5; k++) {
          const nb = this.birds[i + k];
          const side = k % 2 ? 1 : -1, row = Math.ceil(k / 2);
          nb.dir = dir;
          nb.pos.copy(start).add(new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(side * row * 1.6)).addScaledVector(dir, -row * 1.4);
        }
      }
      tmpQ.setFromAxisAngle(UP, Math.atan2(b.dir.x, b.dir.z));
      const flap = Math.sin(b.t * 7 + i * 0.7);
      tmpS.set(1, flap, 1);
      tmpM.compose(tmpP.copy(b.pos), tmpQ, tmpS);
      this.birdMesh.setMatrixAt(i, tmpM);
    });
    this.birdMesh.instanceMatrix.needsUpdate = true;

    // ---- folhas caindo onde tem árvore por perto
    this.leaves.forEach((l, i) => {
      if (!l.alive) {
        if (Math.random() < dt * 0.8) {
          const ax = focus.x + (Math.random() - 0.5) * 44, az = focus.z + (Math.random() - 0.5) * 44;
          if (forest(ax, az) > 0.25) {
            l.pos.set(ax, 5 + Math.random() * 6, az);
            l.vy = 0.5 + Math.random() * 0.5;
            l.spin = (Math.random() - 0.5) * 6;
            l.alive = true;
          }
        }
        if (!l.alive) {
          tmpM.makeScale(0, 0, 0);
          this.leafMesh.setMatrixAt(i, tmpM);
          return;
        }
      }
      l.t += dt;
      l.pos.y -= l.vy * dt;
      l.pos.x += Math.sin(l.t * 1.7 + i) * dt * 0.8 + dt * 0.3;
      l.pos.z += Math.cos(l.t * 1.3 + i) * dt * 0.6;
      if (l.pos.y < 0.02) l.alive = false;
      tmpQ.setFromEuler(new THREE.Euler(l.t * l.spin, l.t * 1.3, l.t * l.spin * 0.7));
      tmpM.compose(l.pos, tmpQ, tmpS.set(1, 1, 1));
      this.leafMesh.setMatrixAt(i, tmpM);
    });
    this.leafMesh.instanceMatrix.needsUpdate = true;

    // ---- fumaça: chaminé do sítio e fogueira do acampamento (só quando o jogador está perto)
    this.smokeT -= dt;
    if (this.smokeT <= 0) {
      this.smokeT = 0.3;
      const puff = (p: THREE.Vector3) =>
        this.vfx.puff({
          pos: p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.2, 0, (Math.random() - 0.5) * 0.2)),
          vel: new THREE.Vector3(0.35 + Math.random() * 0.2, 1.1 + Math.random() * 0.4, 0.1),
          color: "#d8d8de",
          color2: "#8e8e98",
          life: 3.2,
          size: 14,
          drag: 0.2,
        });
      if (this.chimney.distanceTo(focus) < 70) puff(this.chimney);
      if (Math.hypot(CAMP.x - focus.x, CAMP.z - focus.z) < 60) puff(new THREE.Vector3(CAMP.x, 0.9, CAMP.z));
    }
  }
}
