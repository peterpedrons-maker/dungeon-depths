import * as THREE from 'three';

// O CAMPO DE VISÃO DO QUADRO (DESIGN.md §341): quem custa caro a animar (o pano do Escrivão) pergunta aqui se alguém o vê. Fora do jogo (um filme, uma cena) está
// desligado, e tudo anda sempre.
const campo = new THREE.Frustum();
const m = new THREE.Matrix4();
const bola = new THREE.Sphere();
let ligado = false;
export const visto = {
  quadro(camera: THREE.Camera, vale: boolean) {
    ligado = vale;
    if (vale) campo.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  },
  // o jogador anda livre: nada de filme nem de cena com câmera
  livre: () => ligado,
  // a sala dele está longe, ou cortada (numa camada que a câmera não vê)
  dorme: (o: THREE.Object3D | null) => ligado && !!o && !(o.layers.mask & 1),
  // (o raio com folga: a sombra e o quadro seguinte de quem vira depressa)
  aVista(x: number, y: number, z: number, raio: number) {
    return !ligado || campo.intersectsSphere(bola.set(bola.center.set(x, y, z), raio));
  },
};
