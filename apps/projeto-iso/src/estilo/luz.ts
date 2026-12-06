// A LUZ: duas fontes só, e as duas com intenção.
// - o SOL, baixo e quente, do sudoeste (sombras compridas que atravessam a praça); o único que faz sombra (mapa 2048, uma caixa de 40 m que
//   anda com a câmera, presa à grade de 1 m para a sombra não tremer);
// - o HEMISFÉRIO: o céu rosado-lilás de cima e o chão quente que rebate de baixo (a sombra nunca é preta: é rosada, a cor do céu).
// O DIA QUE ESQUENTA (`dusk` 0→1): o sol desce, alonga a sombra e passa de creme a laranja; a névoa esquenta.
// A NOITE DAS CONSTELAÇÕES (`night` 0→1): o mesmo sol vira a luz fria das estrelas (azul, mais alta, fraca), o hemisfério cai para os azuis
// da noite; quem brilha é o que é emissivo (o ouro das verdades, as estrelas, os pontos de luz).
import * as THREE from 'three';
import { smooth } from './util';

export const NEVOA_DIA = new THREE.Color('#e4b490');
export const NEVOA_NOITE = new THREE.Color('#1c2438');
const NEVOA_POENTE = new THREE.Color('#e89a7a');
const SOL_DIA = new THREE.Color('#ffc890');
const SOL_POENTE = new THREE.Color('#ff9a5a');
const LUA = new THREE.Color('#8098c0');
const CEU = new THREE.Color('#c0a8b8');
const CHAO = new THREE.Color('#d09a70');
const CEU_N = new THREE.Color('#3e4e76');
const CHAO_N = new THREE.Color('#1c2438');

export function criarLuz(cena: THREE.Scene) {
  const nevoa = NEVOA_DIA.clone();
  cena.fog = new THREE.Fog(nevoa, 50, 95); // só o muito longe (a cidade de baixo) desbota
  const hemi = new THREE.HemisphereLight(CEU.clone(), CHAO.clone(), 1.2);
  cena.add(hemi);
  const sol = new THREE.DirectionalLight(SOL_DIA.clone(), 2.7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.035;
  cena.add(sol, sol.target);
  const desvio = new THREE.Vector3(-6.5, 7.5, 9.5); // de onde vem o sol (relativo ao alvo)
  const estado = { dusk: 0, night: 0 };

  function atualizar(dusk: number, night: number) {
    estado.dusk = dusk;
    estado.night = night;
    sol.color.copy(SOL_DIA).lerp(SOL_POENTE, dusk).lerp(LUA, smooth(night, 0.3, 0.8));
    sol.intensity = THREE.MathUtils.lerp(2.7 - 0.5 * dusk, 0.75, smooth(night, 0, 0.6));
    desvio.set(-6.5 - 2.5 * dusk + 3 * night, 7.5 - 2.2 * dusk + 4 * night, 9.5 - 1.5 * dusk - 4 * night);
    hemi.color.copy(CEU).lerp(CEU_N, night);
    hemi.groundColor.copy(CHAO).lerp(CHAO_N, night);
    hemi.intensity = THREE.MathUtils.lerp(1.2, 0.9, night);
    nevoa.copy(NEVOA_DIA).lerp(NEVOA_POENTE, dusk * 0.5).lerp(NEVOA_NOITE, night);
  }
  const _p = new THREE.Vector3();
  // a caixa da sombra segue o alvo da câmera, em passos de 1 m
  function seguir(alvo: THREE.Vector3) {
    _p.set(Math.round(alvo.x), 0, Math.round(alvo.z));
    sol.target.position.copy(_p);
    sol.position.copy(_p).addScaledVector(desvio, 2.2);
    sol.target.updateMatrixWorld();
  }
  atualizar(0, 0);
  return { sol, hemi, nevoa, estado, atualizar, seguir };
}
export type Luz = ReturnType<typeof criarLuz>;
