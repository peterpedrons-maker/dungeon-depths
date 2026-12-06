// EFEITOS PEQUENOS DE SUPERFÍCIE: a sombra de contato no pé de quem anda (a sombra do sol é comprida; esta assenta o corpo no chão) e o
// disco de brilho macio (a poça de luz que o fogo ou uma coisa acesa joga no chão em volta, somada, sem escrever profundidade).
import * as THREE from 'three';
import { discTexture } from './util';

export function sombraDeContato(cena: THREE.Scene, tamanho = 0.9) {
  const tex = discTexture(16, [30, 18, 20], (d) => 0.7 * (1 - d * d));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tamanho, tamanho).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  cena.add(m);
  return m;
}

export function discoDeBrilho(cena: THREE.Scene, tamanho = 2.4, cor: [number, number, number] = [255, 224, 140]) {
  const tex = discTexture(32, cor, (d) => 0.55 * (1 - d) ** 1.5);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tamanho, tamanho).rotateX(-Math.PI / 2), mat);
  cena.add(m);
  return m;
}
