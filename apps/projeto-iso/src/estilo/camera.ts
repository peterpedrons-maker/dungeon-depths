// A CÂMERA ISOMÉTRICA: ortográfica, guinada de 45° e mergulho de 35° (a vista de Diablo). `viewH` = quantos metros cabem na altura da tela
// (12 por padrão; ?view= muda). A câmera é presa à GRADE DE PIXELS da imagem interna: andar não faz o mundo "nadar" (as texturas não
// tremem de um quadro para o outro).
import * as THREE from 'three';

export const GUINADA = THREE.MathUtils.degToRad(45);
export const MERGULHO = THREE.MathUtils.degToRad(35);
export const DIST = 40; // a câmera fica 40 m atrás do alvo (só importa para near/far)
export const NEAR = 1;
export const FAR = 120;
export const DIR = new THREE.Vector3(Math.sin(GUINADA) * Math.cos(MERGULHO), Math.sin(MERGULHO), Math.cos(GUINADA) * Math.cos(MERGULHO));

// coordenadas da tela no chão: u = para a direita da tela, v = para o fundo (noroeste)
export const paraU = (x: number, z: number) => (x - z) * Math.SQRT1_2;
export const paraV = (x: number, z: number) => -(x + z) * Math.SQRT1_2;
// as direções do chão que correspondem a "para cima" e "para a direita" na tela (para andar com o teclado e o direcional)
export const FRENTE = new THREE.Vector2(-Math.sin(GUINADA), -Math.cos(GUINADA));
export const DIREITA = new THREE.Vector2(Math.cos(GUINADA), -Math.sin(GUINADA));

export class CameraIso {
  cam = new THREE.OrthographicCamera(-1, 1, 1, -1, NEAR, FAR);
  alvo = new THREE.Vector3(); // o ponto que a câmera olha (segue o personagem)
  viewH: number;
  private W = 400;
  private H = 240;
  private right = new THREE.Vector3();
  private up = new THREE.Vector3();
  constructor(viewH = 12) {
    this.viewH = viewH;
  }
  // o tamanho da imagem interna (em pixels de verdade)
  tamanho(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.setView(this.viewH);
  }
  setView(v: number) {
    this.viewH = v;
    const a = this.W / this.H;
    this.cam.left = (-v * a) / 2;
    this.cam.right = (v * a) / 2;
    this.cam.top = v / 2;
    this.cam.bottom = -v / 2;
    this.cam.updateProjectionMatrix();
  }
  // põe a câmera no lugar, arredondada à grade de pixels
  posicionar() {
    const cam = this.cam;
    cam.position.copy(this.alvo).addScaledVector(DIR, DIST);
    cam.lookAt(this.alvo);
    cam.updateMatrixWorld();
    this.right.setFromMatrixColumn(cam.matrixWorld, 0);
    this.up.setFromMatrixColumn(cam.matrixWorld, 1);
    const wpp = this.viewH / this.H; // metros por pixel
    const a = cam.position.dot(this.right);
    const b = cam.position.dot(this.up);
    cam.position.addScaledVector(this.right, Math.round(a / wpp) * wpp - a).addScaledVector(this.up, Math.round(b / wpp) * wpp - b);
    cam.updateMatrixWorld();
  }
}
