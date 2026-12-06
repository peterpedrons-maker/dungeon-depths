// O CÉU ABERTO (DESIGN.md §152): o céu de uma sala sem teto (hoje, o Claustro do Vento; `FireSpec.sky`). Antes era uma placa plana de nuvens
// 10 m acima das paredes: de baixo, a textura entrava em perspectiva como um forro, a placa acabava antes do alcance da câmera (40 m) e, perto
// das paredes, o céu virava uma tampa baixa colada no topo delas. Agora o céu é uma CÚPULA que anda com a câmera (não tem paralaxe: lê-se
// infinitamente longe) e fica no fundo de tudo (desenhada na profundidade máxima, só onde não há nada na frente). Assim ela nunca corta uma
// parede, nunca aparece embaixo de um aro ou de um telhado e não precisa de tamanho certo para cada sala.
// Regra para qualquer sala com céu à vista (a mesma em todas): o céu fica no infinito, e o que boia "no céu" (a névoa) fica ACIMA do topo das
// paredes. Os furos redondos (skyhole.ts), os óculos e as janelas (dress.ts) continuam com o disco de céu no fim do tubo: são aberturas fechadas.
// A cor é a da névoa clara (DESIGN.md §99–§100): perto do horizonte, a névoa; no alto, quase branco; sem nuvens nem azul (lá fora não se sabe
// o que existe). No escuro da Casa ele apaga junto (como as janelas: `lightEnv`).
import * as THREE from 'three';
import { lightEnv, type Kit } from './kit';

// o degradê do céu: [altura no domo (0 = horizonte, 1 = zênite), cor]
// (§154) um pouco mais lilás perto do horizonte: os tons entre #8e8ca8 e #b8b4cc da paleta caíam no verde-acinzentado da tabela e o céu
// ganhava um anel esverdeado no meio da cúpula, bem atrás da neblina que desce. Agora o degradê inteiro cai no mesmo cinza-lilás claro
const SKY_STOPS: [number, THREE.Color][] = [
  [-0.2, new THREE.Color('#a8a4c0')],
  [0.15, new THREE.Color('#b0acc4')],
  [0.5, new THREE.Color('#b4b1c6')],
  [1, new THREE.Color('#c4c1cf')],
];

function skyColor(h: number, out: THREE.Color) {
  for (let i = 1; i < SKY_STOPS.length; i++) {
    const [h1, c1] = SKY_STOPS[i];
    if (h <= h1 || i === SKY_STOPS.length - 1) {
      const [h0, c0] = SKY_STOPS[i - 1];
      return out.copy(c0).lerp(c1, Math.min(1, Math.max(0, (h - h0) / (h1 - h0))));
    }
  }
  return out.copy(SKY_STOPS[0][1]);
}

export function openSky(kit: Kit) {
  const R = 20; // (o raio não importa: a profundidade é forçada para o fundo; só precisa caber entre o near e o far da câmera)
  // meia esfera e um pouco abaixo do horizonte (de cima de uma escada, olhando por cima de uma parede baixa, não sobra fresta)
  const geo = new THREE.SphereGeometry(R, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    skyColor(pos.getY(i) / R, c);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  // na profundidade máxima (um fio antes do 1,0 do fundo limpo): passa no teste só onde nada foi desenhado; e o pós-processo trata como fundo
  // (sem oclusão de ambiente nem contorno no meio do céu)
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tgl_Position.z = gl_Position.w * 0.999999;');
  };
  mat.customProgramCacheKey = () => 'openSky';
  const dome = new THREE.Mesh(geo, mat);
  dome.frustumCulled = false;
  dome.renderOrder = 1; // (depois das malhas opacas: só pinta o que sobrou)
  dome.raycast = () => {}; // (não é alvo de mira, teto de poeira, gota nem oclusão de leitura)
  dome.userData.noPlan = true;
  dome.userData.noShadow = true;
  dome.userData.noCollide = true;
  // anda com a câmera: na hora de desenhar, o domo vai para o olho (sem girar com a sala; o degradê é igual em toda volta)
  dome.onBeforeRender = (_r, _s, cam) => {
    dome.matrixWorld.makeTranslation(cam.matrixWorld.elements[12], cam.matrixWorld.elements[13], cam.matrixWorld.elements[14]);
  };
  kit.group.add(dome);
  // no escuro da Casa o céu apaga junto (a mesma regra das janelas e dos óculos, dress.ts)
  kit.fxUpd.push(() => mat.color.setScalar(Math.max(0.12, lightEnv.scale)));
  return dome;
}
