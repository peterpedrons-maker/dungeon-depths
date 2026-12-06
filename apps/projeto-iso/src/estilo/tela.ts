// O RENDERIZADOR DE BAIXA RESOLUÇÃO: o mundo é desenhado numa imagem interna de 240 px de altura (?pix= muda; a largura acompanha a tela)
// e só no fim esticado para a tela, sem suavizar. A ordem de cada quadro:
//   céu pintado → mundo (com profundidade) → pós-processo (paleta, contorno, pontilhado) → cópia para a tela.
// Sem antialias (a borda dura é o estilo), pixel ratio 1, sombras PCF de uma luz só (o sol).
import * as THREE from 'three';
import { NEAR, FAR, type CameraIso } from './camera';
import { criarPos, criarCopia, cenaDeQuadro } from './pos';

export class Tela {
  renderer: THREE.WebGLRenderer;
  W = 400;
  H: number;
  private rt: THREE.WebGLRenderTarget;
  private rtPos: THREE.WebGLRenderTarget;
  private posMat: THREE.ShaderMaterial;
  private cenaPos: THREE.Scene;
  private cenaCopia: THREE.Scene;
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  constructor(pai: HTMLElement, pixH = 240, { paleta = true } = {}) {
    this.H = pixH;
    const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.autoClear = false;
    r.info.autoReset = false; // as contas (chamadas de desenho, triângulos) valem pelo quadro inteiro, não por passada
    r.domElement.style.imageRendering = 'pixelated';
    pai.appendChild(r.domElement);
    this.renderer = r;
    // a imagem do mundo em meia precisão (a luz forte passa de 1 e o ombro do pós-processo a dobra) e a profundidade numa textura (o contorno)
    this.rt = new THREE.WebGLRenderTarget(this.W, this.H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType });
    this.rt.depthTexture = new THREE.DepthTexture(this.W, this.H);
    this.rtPos = new THREE.WebGLRenderTarget(this.W, this.H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.posMat = criarPos(this.rt, NEAR, FAR, paleta);
    this.cenaPos = cenaDeQuadro(this.posMat);
    this.cenaCopia = cenaDeQuadro(criarCopia(this.rtPos.texture));
  }
  // a tela mudou de tamanho: a imagem interna mantém a altura e ganha a largura da proporção da tela
  redimensionar(w: number, h: number) {
    this.renderer.setSize(w, h, true);
    this.W = Math.max(1, Math.round((this.H * w) / h));
    this.rt.setSize(this.W, this.H);
    this.rtPos.setSize(this.W, this.H);
    this.posMat.uniforms.uRes.value.set(this.W, this.H);
  }
  desenhar(mundo: THREE.Scene, camera: CameraIso, ceu: THREE.Scene | null) {
    const r = this.renderer;
    r.info.reset();
    r.setRenderTarget(this.rt);
    r.clear(true, true, true);
    if (ceu) r.render(ceu, this.quadCam);
    r.render(mundo, camera.cam);
    r.setRenderTarget(this.rtPos);
    r.render(this.cenaPos, this.quadCam);
    r.setRenderTarget(null);
    r.render(this.cenaCopia, this.quadCam);
  }
  descartar() {
    this.rt.dispose();
    this.rtPos.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
