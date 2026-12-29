// TAMANHO E QUALIDADE: o tamanho da imagem (o pixel do jogo, o campo de visão, o lugar das mãos), as configurações (story/config.ts: volume,
// brilho, qualidade e sombras, sensibilidade, limite de quadros) e a RESOLUÇÃO DINÂMICA do celular (DESIGN.md §144).
// Saiu do scene.ts (DESIGN.md §146); o estado que o resto do motor lê (fovBase, handX, dynStep...) continua no createScene e chega pelo contexto (cx).
import * as THREE from 'three';
import { fxView } from '../fx';
import { uMarcha } from '../patina';
import { configStore } from '../../story/config';
import { BUDGET, SHADOWS } from './lights';
import { dbg } from '../kit';
import type { Sfx } from '../audio';
import type { Room } from '../types';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface QualityCtx {
  readonly budget: { pool: number };
  readonly buildLightPools: (q: string, sh: string) => void;
  calmFx: boolean;
  readonly camera: THREE.PerspectiveCamera;
  readonly COARSE: boolean;
  dieBaseY: number;
  readonly dieCam: THREE.PerspectiveCamera;
  dieScaleBase: number;
  dynEma: number;
  dynStep: number;
  fovBase: number;
  fpsCap: number;
  handX: number;
  hudHalfW: number;
  invY: number;
  pixScale: number;
  readonly postMat: THREE.ShaderMaterial;
  readonly renderer: THREE.WebGLRenderer;
  readonly rooms: Room[];
  readonly rt: THREE.WebGLRenderTarget;
  readonly rtHud: THREE.WebGLRenderTarget;
  readonly rtSnap: THREE.WebGLRenderTarget;
  sensMouse: number;
  sensTouch: number;
  readonly sfx: Sfx;
  readonly shadowCfg: { n: number; size: number; pcf: boolean; radius: number; room: number; perFrame: number; ao: number };
  shadowsOn: boolean;
  readonly remonta: () => void;
}

export function createQuality(cx: QualityCtx) {
  // as constantes do createScene declaradas antes desta fábrica, lidas uma vez (no caminho quente, sem passar pelo getter a cada uso)
  const { buildLightPools, camera, COARSE, dieCam, postMat, renderer, rooms, rt, rtHud, rtSnap, sfx } = cx;
  // ── tamanho / proporção ─────────────────────────────────────────────────
  const soapBase = new THREE.Vector3(-0.4, -0.15, -1);
  // vindos das CONFIGURAÇÕES (story/config.ts)
  let pixelSize: 'fino' | 'medio' | 'grosso' = 'medio';
  let fovH = 95;
  // A RESOLUÇÃO DINÂMICA DO CELULAR (DESIGN.md §144, pedido do Pedro): quando os quadros ficam lentos (abaixo de ~25 por segundo por 3 s),
  // o pixel do jogo fica um ponto de tela maior (no Pixel 7 deitado, de ~206 para ~137 linhas: o mesmo pixel art, mais graúdo); com folga
  // (acima de ~48 por segundo) por um tempo, volta. Se voltar e pesar de novo logo, espera o dobro antes de tentar outra vez. Só no celular
  // (toque), nunca no teste de desempenho; o caderno, a gema e as pausas não contam
  let dynT = 0;
  let dynWait = 8;
  let dynUpAt = -1e9;
  let dynPrev = 0;
  const DYN = COARSE && !new URLSearchParams(location.search).has('bench');
  const dynTick = (now: number, counting: boolean) => {
    const gap = dynPrev ? now - dynPrev : 16;
    dynPrev = now;
    if (!DYN || !counting) {
      dynT = 0;
      return;
    }
    cx.dynEma += (Math.min(gap, 200) - cx.dynEma) * 0.05;
    dynT += gap / 1000;
    if (cx.dynStep < 1 && cx.dynEma > 40 && dynT > 3) {
      cx.dynStep++;
      dynT = 0;
      if (now - dynUpAt < 20000) dynWait = Math.min(120, dynWait * 2);
      resize();
    } else if (cx.dynStep > 0 && cx.dynEma < 21 && dynT > dynWait) {
      cx.dynStep--;
      dynT = 0;
      dynUpAt = now;
      cx.dynEma = 24;
      resize();
    }
  };
  const resize = () => {
    // Linhas na vertical: no celular ~200 (pixel bem visível); no PC e telas grandes, um meio-termo (~240 a 290): com 200 linhas num monitor
    // grande cada pixel virava um bloco de 5 a 7 e ficava difícil de entender; com 360 o pixel art sumia demais (pedidos do Pedro).
    const big = window.innerHeight >= 600;
    const pixelLines = big ? (pixelSize === 'fino' ? 360 : pixelSize === 'grosso' ? 200 : 280) : pixelSize === 'fino' ? 270 : pixelSize === 'grosso' ? 150 : 200;
    // (29/12) no PC, um pixel do jogo tem sempre um número INTEIRO de pontos do monitor: com a tela do Windows em 125% ou 150%, ou numa resolução menor que
    // a do monitor, um pixel de 4,5 pontos saía ora com 4, ora com 5, e a imagem ficava torta
    const dpr = COARSE ? 1 : window.devicePixelRatio || 1;
    const scale = Math.max(2, Math.round((window.innerHeight * dpr) / pixelLines)) / dpr + cx.dynStep; // (+ a resolução dinâmica do celular, §144)
    cx.pixScale = scale;
    const w = Math.max(64, Math.ceil(window.innerWidth / scale - 0.01));
    const h = Math.max(64, Math.ceil(window.innerHeight / scale - 0.01));
    renderer.setSize(w, h, false);
    rt.setSize(w, h);
    rtHud.setSize(w, h);
    rtSnap.setSize(w, h);
    if (rt.depthTexture) {
      rt.depthTexture.image.width = w;
      rt.depthTexture.image.height = h;
      rt.depthTexture.dispose();
    }
    postMat.uniforms.uRes.value.set(w, h);
    fxView.value = h;
    const aspect = w / h;
    const vFromH = (hDeg: number, a = aspect) => (2 * Math.atan(Math.tan((hDeg * Math.PI) / 360) / a) * 180) / Math.PI;
    // telas mais largas que 16:9 (ultrawide 21:9, 32:9) veem MAIS dos lados com a mesma altura de visão (o campo de visão escolhido vale para
    // 16:9). Antes o campo horizontal ficava fixo e, num monitor 3440×1440, a imagem parecia um "zoom": tudo grande e os pixels gordos.
    // (o horizontal não passa de ~125°, para não distorcer nas bordas)
    const aRef = Math.min(aspect, 16 / 9);
    cx.fovBase = aspect >= 1 ? Math.min(66 * (fovH / 95), vFromH(fovH, aRef), vFromH(125)) : Math.min(100, Math.max(66, vFromH(82 * (fovH / 95))));
    camera.fov = cx.fovBase;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    dieCam.aspect = aspect;
    dieCam.updateProjectionMatrix();
    const halfW = Math.tan((45 * Math.PI) / 360) * aspect;
    cx.dieScaleBase = Math.min(0.235, halfW * 0.56);
    cx.dieBaseY = aspect < 1 ? -0.1 : -0.14;
    cx.handX = Math.min(halfW * 0.4, 0.47);
    cx.hudHalfW = halfW;
    soapBase.set(-cx.handX, cx.dieBaseY + 0.02, -1);
  };
  resize();
  window.addEventListener('resize', resize);
  const applyConfig = () => {
    const c = configStore.get();
    sfx.setVolumes(c.volMaster / 10, c.volMusic / 10, c.volSfx / 10);
    postMat.uniforms.uBright.value = 1 + c.brightness * 0.07;
    postMat.uniforms.uBloom.value = c.quality === 'baixa' ? 0 : 1;
    uMarcha.value = c.quality === 'baixa' ? 0 : 1; // (a fundura da pedra, §266)
    postMat.uniforms.uGlowK.value = c.reduceFlash ? 0.08 : 0.16;
    let luzesNovas = false;
    if ((BUDGET[c.quality] ?? BUDGET.alta) !== cx.budget || (SHADOWS[c.shadows] ?? SHADOWS.altas) !== cx.shadowCfg) {
      buildLightPools(c.quality, c.shadows);
      luzesNovas = true;
    }
    postMat.uniforms.uAO.value = COARSE && c.quality !== 'alta' ? 0 : cx.shadowCfg.ao; // (no celular, a oclusão de ambiente só na qualidade alta, §144)
    // a luz principal da sala (a fresta, a chama do nicho): com sombra nas sombras médias e altas, num mapa do tamanho escolhido
    cx.shadowsOn = cx.shadowCfg.room > 0;
    rooms.forEach((r) => {
      const l = r.shadowLight;
      if (!l) return;
      if (l.castShadow !== cx.shadowsOn) l.castShadow = cx.shadowsOn;
      l.shadow.autoUpdate = false; // (o motor decide quando refazer: DESIGN.md §106)
      if (cx.shadowsOn && l.shadow.mapSize.x !== cx.shadowCfg.room) {
        l.shadow.mapSize.set(cx.shadowCfg.room, cx.shadowCfg.room);
        l.shadow.map?.dispose();
        l.shadow.map = null;
        l.shadow.needsUpdate = true;
      }
      l.shadow.radius = cx.shadowCfg.radius;
    });
    pixelSize = c.pixel;
    fovH = c.fov;
    cx.sensMouse = c.mouseSens / 5;
    cx.sensTouch = c.touchSens / 5;
    cx.invY = c.invertY ? -1 : 1;
    cx.fpsCap = c.fpsCap;
    cx.calmFx = c.reduceFlash;
    dbg.bob = !c.reduceMotion;
    dbg.flicker = !c.reduceMotion; // (reduzir movimento: a luz das chamas também para de oscilar)
    resize();
    if (luzesNovas) cx.remonta(); // (§339) os materiais todos dependem do número de luzes e de sombras: montados por trás, sem travar a imagem (no fim, com a luz das salas já como vai ficar)
  };
  const unsubConfig = configStore.subscribe(applyConfig);
  return { soapBase, dynTick, resize, applyConfig, unsubConfig };
}
