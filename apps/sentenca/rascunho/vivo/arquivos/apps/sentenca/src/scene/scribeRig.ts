// O Escrivão ANIMADO (DESIGN.md §70; refeito em 22/12, DIRECAO_DE_ARTE.md §10.1). É o mesmo Escrivão de `scribe.ts`, com o esqueleto e as duas
// animações feitos no Mixamo pelo Pedro: "Start Walking" (andar) e "Standing Torch Inspect Downward" (olhar para baixo). Arquivo:
// `public/models/escrivao.glb` (a malha e a textura saem de `tools/escrivao_feitura.py`).
//
// A interface é a mesma do Escrivão de código (`Scribe`): as cenas não mudam. O que cada coisa faz aqui:
// · o CORPO chega depois: quando a cena parte, para ou vira, o peso dele atrasa e assenta (as molas `ex`, `ez`, `gQ`, `gP`, `gC`); virando, a cabeça
//   vai na frente, o peito segue e o quadril chega por último;
// · os PÉS pisam no chão e ficam onde pisaram (`Passos`, scribeMotion.ts); o corpo de cima anda no compasso deles;
// · `walk` = a velocidade da cena (m/s); `lean` = debruçar (o "olhar para baixo" do Mixamo, com um vaivém lento no fundo);
// · `rest`, `reach`, `back`, `raise`, `write`, `hold` = as mãos vão a um ponto (o braço é dobrado por conta, ombro e cotovelo); `palma` = a palma
//   para cima; `grip` e `open` = os dedos;
// · `sit` = sentado, com `banco` dizendo onde está o assento: o pano se dobra sozinho em cima dele;
// · parado, ele respira, troca o peso de perna e olha um pouco, sem se repetir; os olhos piscam devagar.
//
// A ROUPA é pano de verdade (`scribePano.ts`): cai, atrasa, dobra e não atravessa o corpo. A CHAVE do cinto só aparece com `setKey(true)`
// (o capítulo 4: decisão do Pedro, HISTORIA.md).
//
// Se o arquivo não carregar, fica o Escrivão de código (`?escrivao=antigo` também o mostra).
import { visto } from './visto';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { modelo } from './modelo';
import { makeScribe, type Scribe, type ScribePose } from './scribe';
import { ClothSim } from './scribeCloth';
import { Pano, type CorpoDoPano } from './scribePano';
import { contraPedra, Dedos, FORMAS, PINCA, PINCA_G, poeMaos, Pulso, type Angulos, type Pede } from './scribeMao';
import { doisOssos, Vira, Folego, giraMundo, giroMundo, Mola, Mola3, Passos, PE_X, PE_Z, Piscada, poeGiro, ruido, suave, volta } from './scribeMotion';

// O PANO DESENHADO (`tools/escrivao_feitura.py`): no alfa da textura vai a inclinação de cada dobra (0 = buraco da barra puída): a luz pega um lado
// dela e larga o outro. A LUZ DE RECORTE: um fio frio na beira do pano, mais em cima, para o vulto não se fundir ao escuro (some no preto do
// capuz, e acompanha o brilho próprio: na boca do poço, em contraluz, quase não há). O AVESSO do pano é quase preto (dentro da manga, por baixo da saia). `uSome`: entrar e sair em PONTILHADO, como o resto do jogo
// se desfaz, em vez de ficar translúcido (translúcido, viam-se as camadas de dentro da roupa).
const PANO_PARS = `
#ifdef ESC_COLO
varying float vEsAlto;
uniform float uSenta;
#endif
uniform float uSome;
varying float vEsMao;
float esBayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
`;
const PANO_MAPA = `
	vec4 esT = texture2D(map, vMapUv);
	if (esT.a < 0.02) discard;
	if (uSome < 0.999 && esBayer2(0.5 * gl_FragCoord.xy) * 0.25 + esBayer2(gl_FragCoord.xy) + 0.03 > uSome) discard;
	diffuseColor.a = 1.0;
	diffuseColor.rgb *= 1.0 + vEsMao; // (a mão: o tom de cada ponto, scribeMao.ts)
`;
const PANO_NORMAL = `
	{
		vec3 esX = dFdx(-vViewPosition);
		vec3 esY = dFdy(-vViewPosition);
		vec2 esU = dFdx(vMapUv);
		vec2 esV = dFdy(vMapUv);
		vec3 esTan = (esX * esV.y - esY * esU.y) * sign(esU.x * esV.y - esU.y * esV.x);
		float esL = dot(esTan, esTan);
		if (esL > 1e-18) normal = normalize(normal - esTan * inversesqrt(esL) * (esT.a - 0.502) * 2.1);
	}
`;
const PANO_LUZ = `
	{
		float esF = 1.0 - abs(dot(normal, normalize(vViewPosition)));
		float esCima = 0.45 + 0.55 * clamp(dot((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, normal) + 0.35, 0.0, 1.0);
		float esLum = smoothstep(0.004, 0.03, dot(diffuseColor.rgb, vec3(0.333)));
		outgoingLight += vec3(0.30, 0.27, 0.56) * emissive.r * smoothstep(0.52, 0.86, esF) * esCima * esLum * (abs(vEsMao) > 0.001 ? 0.1 : 1.0);
		if (abs(vEsMao) > 0.001) outgoingLight /= 1.0 + dot(outgoingLight, vec3(0.3, 0.59, 0.11)) / 0.5; // (a mão clareia no escuro, e não estoura na luz: branca, passava por giz)
		#ifdef ESC_COLO
		{
			// (sentado de frente para quem olha, só a luz separa o colo da queda do pano: em cima das coxas ela bate, do joelho para baixo escurece)
			float esA = vEsAlto - uSenta;
			float esUp = dot((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, normal);
			float esColo = smoothstep(0.2, 0.75, esUp) * smoothstep(0.42, 0.3, esA) * smoothstep(-0.02, 0.08, esA) * esLum;
			outgoingLight = outgoingLight * (1.0 + 0.3 * esColo) + vec3(0.055, 0.045, 0.09) * esColo;
			outgoingLight *= 1.0 - 0.5 * smoothstep(0.1, -0.1, esA) * smoothstep(0.6, 0.1, esUp);
			// (de longe ele tem poucos pontos na tela: a roupa inteira clareia, para o vulto sair da parede)
			float esLonge = smoothstep(5.0, 11.0, length(vViewPosition)) * esLum;
			outgoingLight += (outgoingLight * 1.1 + vec3(0.06, 0.055, 0.105)) * esLonge;
		}
		#endif
		if (!gl_FrontFacing) outgoingLight *= 0.12;
	}
`;
// A ORDEM DAS CAMADAS também na tela: cada peça vale uns centímetros a mais que a de dentro na hora de decidir quem aparece (só a profundidade muda, a
// forma não). O pano já não se atravessa ponto a ponto (scribePano.ts); isto cobre o que sobra ENTRE os pontos, numa dobra fechada, onde duas
// malhas de triângulos se cortam por um dedo. As mãos (−4) abrem mão disso quando seguram ou mostram o dado, para ele não sumir atrás da palma.
export const CAMADA = 0.01; // (o atributo vem em centímetros)
const PARS_CAMADA = `
#ifdef ESC_COLO
varying float vEsAlto;
#endif
#ifdef ESC_CAMADA
#else
attribute float _camada;
#endif
attribute float _mao;
varying float vEsMao;
uniform float uMaoLivre;
`;
const VERT_CAMADA = `
	{
		vEsMao = _mao;
		#ifdef ESC_COLO
		vEsAlto = (modelMatrix * vec4(transformed, 1.0)).y;
		#endif
		#ifdef ESC_CAMADA
		float esK = ESC_CAMADA;
		#else
		float esK = _camada < 0.0 ? -_camada * uMaoLivre : _camada;
		#endif
		vec4 esP = projectionMatrix * vec4(mvPosition.xyz * (1.0 - esK * ${CAMADA} / max(0.3, length(mvPosition.xyz))), 1.0);
		gl_Position.z = esP.z * gl_Position.w / esP.w;
	}
`;
const naCamada = (sh: THREE.WebGLProgramParametersWithUniforms, livre: THREE.IUniform) => {
  sh.uniforms.uMaoLivre = livre;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${PARS_CAMADA}`).replace('#include <project_vertex>', `#include <project_vertex>\n${VERT_CAMADA}`);
};
// (os olhos somem no MESMO pontilhado do pano: de costas, não aparecem pelos furos do capuz)
const soSome = (m: THREE.Material, some: THREE.IUniform) => {
  (m.defines ??= {}).ESC_CAMADA = '7.5'; // (com o capuz)
  m.onBeforeCompile = (sh) => {
    naCamada(sh, some);
    sh.uniforms.uSome = some;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${PANO_PARS}`).replace('#include <map_fragment>', '#include <map_fragment>\n\tif (uSome < 0.999 && esBayer2(0.5 * gl_FragCoord.xy) * 0.25 + esBayer2(gl_FragCoord.xy) + 0.03 > uSome) discard;');
  };
  m.customProgramCacheKey = () => 'escrivao-some';
};
const pano = (sh: THREE.WebGLProgramParametersWithUniforms, some: THREE.IUniform, livre: THREE.IUniform) => {
  sh.uniforms.uSome = some;
  naCamada(sh, livre);
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>\n${PANO_PARS}`)
    .replace('#include <map_fragment>', `#include <map_fragment>\n${PANO_MAPA}`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\tif (abs(vEsMao) > 0.001) { totalEmissiveRadiance *= vec3(4.8, 5.2, 3.6); diffuseColor.rgb *= vec3(1.15, 1.28, 0.82); } // (a luva, mais clara do que a pedra e do que o preto da manga)\n\ttotalEmissiveRadiance *= 1.0 + vEsMao;')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${PANO_NORMAL}`)
    .replace('#include <opaque_fragment>', `${PANO_LUZ}\n#include <opaque_fragment>`);
};

export const SCRIBE_RIG = typeof location === 'undefined' || new URLSearchParams(location.search).get('escrivao') !== 'antigo';
// `?pano=0` desliga a roupa com peso (para comparar: DESIGN.md §114)
const CLOTH = typeof location === 'undefined' || new URLSearchParams(location.search).get('pano') !== '0';

let rigP: Promise<GLTF | null> | null = null;
// começa a baixar já (a cena do poço acontece logo no começo do jogo)
export function preloadScribeRig() {
  if (!SCRIBE_RIG) return Promise.resolve(null);
  if (!rigP) {
    const base = (import.meta as unknown as { env: { BASE_URL: string } }).env.BASE_URL;
    rigP = new Promise((res) =>
      new GLTFLoader().load(
        modelo(base, 'escrivao.glb'),
        (g) => res(g),
        undefined,
        () => {
          console.warn('Escrivão animado: o arquivo não carregou; fica o de código');

          res(null);
        },
      ),
    );
  }
  return rigP;
}

// ── os recortes das animações (medidos no arquivo; ver DESIGN.md §70) ──
// O ciclo de passos estável: 1,067 s … 2,551 s do "Start Walking". O período do passo é ~1,48 s (achado por busca: é o recorte em que a pose do
// fim mais se parece com a do começo; o antigo, 1,15 + 1,333 s, era curto demais e as pernas pulavam de fase a cada volta).
// (os números ficam num objeto para os testes poderem comparar recortes; o jogo usa estes)
export const WALK_CUT = { a: 1.067, l: 1.484, seam: 0.35 };
// no "olhar para baixo", aos 1,78 s ele já está debruçado e quase parado (depois varre de um lado ao outro e levanta); parado debruçado, um
// vaivém lento dentro deste trecho
const LOOK_SWAY: [number, number] = [1.78, 2.35];
const IDLE_T = 0.2; // a pose de pé, do começo do "Start Walking"
// SENTADO: a altura do quadril menos o pano embaixo dele: `group.y = assento − SENTA_Y × escala`
export const SENTA_Y = 0.78;
const SAPATO_Z = 0.16; // (o meio do sapato na malha, na pose de ligação)
// os olhos do Escrivão de código (mesmas medidas do modelo assado: mesma origem, pose A)
const EYES: [number, number, number][] = [
  [-0.077, 1.703, 0.17],
  [0.067, 1.703, 0.175],
];
const EYE_S = 0.042;

// (os tipos do three não mostram o `createInterpolant` das trilhas, que existe)
const interp = (tr: THREE.KeyframeTrack) => (tr as unknown as { createInterpolant(): THREE.Interpolant }).createInterpolant();
// o ciclo de passos: recorte, costura e a raiz parada (só o balanço de lado e de altura ficam)
function walkLoop(src: THREE.AnimationClip) {
  const { a: WALK_A, l: WALK_L, seam: SEAM } = WALK_CUT;
  const fps = 30;
  const n = Math.round(WALK_L * fps);
  const tracks: THREE.KeyframeTrack[] = [];
  let speed = 0.8;
  // quanto o quadril anda para a frente num ciclo (no arquivo, a frente é o eixo y do osso da raiz)
  const hipsTr = src.tracks.find((tr) => tr.name.endsWith('Hips.position'));
  const stride = hipsTr ? (interp(hipsTr).evaluate(WALK_A + WALK_L) as ArrayLike<number>)[1] - (interp(hipsTr).evaluate(WALK_A) as ArrayLike<number>)[1] : 0;
  for (const tr of src.tracks) {
    if (tr.name.endsWith('.scale')) continue;
    const f = interp(tr);
    const size = tr.getValueSize();
    const times = new Float32Array(n + 1);
    const vals = new Float32Array((n + 1) * size);
    const isQ = tr.name.endsWith('.quaternion');
    const qa = new THREE.Quaternion();
    const qb = new THREE.Quaternion();
    for (let i = 0; i <= n; i++) {
      const t = WALK_A + (i / n) * WALK_L;
      times[i] = (i / n) * WALK_L;
      const v = Array.from(f.evaluate(t) as ArrayLike<number>);
      const k = THREE.MathUtils.smoothstep((t - (WALK_A + WALK_L - SEAM)) / SEAM, 0, 1);
      if (k > 0) {
        const w = Array.from(f.evaluate(t - WALK_L) as ArrayLike<number>);
        // O QUADRIL do ciclo anterior está um passo inteiro atrás: soma o passo antes de misturar. (Sem isso, na costura o corpo escorregava
        // ~1,1 m para trás e, na volta do ciclo, pulava de novo para a frente num quadro só: o "travando" que o Pedro viu, DESIGN.md §78.)
        if (tr === hipsTr) w[1] += stride;
        if (isQ) {
          qa.fromArray(v);
          qb.fromArray(w);
          if (qa.dot(qb) < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w);
          qa.slerp(qb, k).toArray(v);
        } else for (let c = 0; c < size; c++) v[c] += (w[c] - v[c]) * k;
      }
      vals.set(v, i * size);
    }
    if (tr.name.endsWith('Hips.position')) {
      // (no arquivo, a frente do corpo é o eixo y do osso da raiz: tira o avanço e centra o corpo sobre a origem)
      const y0 = vals[1];
      const y1 = (Array.from(f.evaluate(WALK_A + WALK_L) as ArrayLike<number>) as number[])[1];
      speed = Math.abs(y1 - y0) / WALK_L;
      let mean = 0;
      for (let i = 0; i <= n; i++) {
        vals[i * 3 + 1] -= ((y1 - y0) * i) / n;
        mean += vals[i * 3 + 1];
      }
      mean /= n + 1;
      const idleY = (Array.from(f.evaluate(IDLE_T) as ArrayLike<number>) as number[])[1];
      for (let i = 0; i <= n; i++) vals[i * 3 + 1] += idleY - mean;
    }
    tracks.push(isQ ? new THREE.QuaternionKeyframeTrack(tr.name, times, vals) : new THREE.VectorKeyframeTrack(tr.name, times, vals));
  }
  return { clip: new THREE.AnimationClip('passos', WALK_L, tracks), speed };
}
// um quadro só de uma animação (a pose de pé)
function stillClip(src: THREE.AnimationClip, t: number, name: string) {
  const tracks = src.tracks
    .filter((tr) => !tr.name.endsWith('.scale'))
    .map((tr) => {
      const v = Array.from(interp(tr).evaluate(t) as ArrayLike<number>);
      // (dois quadros iguais: com duração zero, o relógio da ação vira NaN e o esqueleto se desfaz)
      return tr.name.endsWith('.quaternion') ? new THREE.QuaternionKeyframeTrack(tr.name, [0, 1], [...v, ...v]) : new THREE.VectorKeyframeTrack(tr.name, [0, 1], [...v, ...v]);
    });
  return new THREE.AnimationClip(name, 1, tracks);
}

// a fase do ciclo em que o pé ESQUERDO pisa (para o corpo de cima andar no compasso dos pés): medida uma vez no arquivo
let pisaEsq = -1;

const mix = THREE.MathUtils.lerp;
const TOCO_G = new THREE.CylinderGeometry(0.0095, 0.0105, 0.085, 6).translate(0, -0.012, 0);
// (o que as mãos tocam, reaproveitado a cada quadro)
const FORA_L = new THREE.Vector3();
const BEIRA_L = new THREE.Vector3();
const TOCA_L: { normal: THREE.Vector3; ponto: THREE.Vector3; beira?: THREE.Vector3; fora?: THREE.Vector3 } = { normal: new THREE.Vector3(0, 1, 0), ponto: new THREE.Vector3() };
const TOCAS_L = [TOCA_L];
const TOCA_C = { caixa: new THREE.Matrix4(), meio: 0.1 };
const TOCAS_C = [TOCA_C];
const TOCA_H = { haste: [new THREE.Vector3(), new THREE.Vector3()] as [THREE.Vector3, THREE.Vector3], raio: 0.02 };
const TOCAS_H = [TOCA_H];
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _q4 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const X = new THREE.Vector3();
const Y = new THREE.Vector3(); // (nos giros do corpo, sempre o alto do mundo)
const Z = new THREE.Vector3();

// o pé (o osso duro do sapato) e a mão (para onde os dedos e a palma apontam), medidos na pose de ligação
interface PeOsso {
  perna: THREE.Bone;
  pe: THREE.Bone;
  q0: THREE.Quaternion;
  d0: THREE.Vector3; // do meio do sapato ao osso
}
// uma mão: os ossos, o pulso de gente e os dedos (scribeMao.ts)
interface MaoOsso {
  mao: THREE.Bone;
  cot: THREE.Bone;
  pulso: Pulso;
  dedos: Dedos;
  pede: Pede; // para onde a cena a quer virada, neste quadro
}

// `wind`: brisa nos lugares abertos (0 a 1), mexe a roupa mesmo parado
// `colo`: para as cenas que passam `pose.colo` (o Sofá, cap. 5): a luz no colo e a sombra do joelho para baixo
export function makeScribeRig(o: { fog?: boolean; wind?: number; colo?: boolean } = {}): Scribe & { ready: Promise<boolean>; pousos?: () => number; pernas?: () => [THREE.Vector3, THREE.Vector3, number][]; tecido?: () => Pano | null; maoLivre?: () => number; pulsos?: () => { L?: Pulso; R?: Pulso } } {
  const fallback = makeScribe();
  // (personagem: a conferência de colisão não o mede como objeto; cada sala põe a caixa dele onde ele está, DESIGN.md §124)
  fallback.group.userData.noCollide = true;
  if (!SCRIBE_RIG) return { ...fallback, ready: Promise.resolve(false) };
  const group = new THREE.Group();
  group.userData.noCollide = true;
  group.add(fallback.group);
  fallback.group.visible = true;
  // as âncoras que as cenas usam (o dado na mão, a câmera mirando o capuz): ficam no Escrivão de código até o modelo chegar
  const hand = new THREE.Group();
  const head = new THREE.Group();
  const giz = new THREE.Group();
  // o toco com que ele escreve (some quando a mão não escreve; as cenas que têm o seu giz não o pedem)
  const toco = new THREE.Mesh(TOCO_G, new THREE.MeshLambertMaterial({ color: 0xe9e6dc, emissive: 0x5a5a5e }));
  toco.visible = false;
  toco.userData.noCollide = toco.userData.noPlan = true;
  fallback.hand.add(hand);
  fallback.head.add(head);
  // O CORPO, dentro do grupo que a cena move: atrasa e assenta (a inércia); os pés e as mãos que tocam alguma coisa não dependem dele
  const corpo = new THREE.Group();
  let alpha = 1;
  const some: THREE.IUniform = { value: 1 };
  const senta: THREE.IUniform = { value: 0 }; // (a altura do assento no mundo, só com `colo`)
  const maoLivre: THREE.IUniform = { value: 1 }; // (0: segurando ou mostrando o dado)
  let haloM: THREE.MeshBasicMaterial | null = null;
  let chao: THREE.Mesh | null = null;
  const olhos: THREE.Mesh[] = [];
  let olhoY = 1;
  let rig: null | {
    root: THREE.Object3D;
    mixer: THREE.AnimationMixer;
    walk: THREE.AnimationAction;
    idle: THREE.AnimationAction;
    look: THREE.AnimationAction;
    lookDur: number;
    b: Record<string, THREE.Bone>;
    touched: THREE.Bone[];
    base: THREE.Quaternion[];
    cloth: ClothSim;
    pes: [PeOsso, PeOsso];
    maos: { L: MaoOsso; R: MaoOsso };
    pano: Pano | null;
  } = null;
  let lastT = -1;
  let showKey = false;
  let keyMesh: THREE.Object3D | null = null;
  let keySit: THREE.Mesh | null = null;
  let brilho = 1;
  // (quem mostra ou esconde o grupo é a cena, ou o `setAlpha` dela: antes, quando o arquivo chegava, isto o ACENDIA, e nos Nichos ele aparecia
  // parado lá longe antes da hora)
  const applyAlpha = () => {
    some.value = alpha > 0.99 ? 1 : alpha;
    if (chao) (chao.material as THREE.MeshBasicMaterial).opacity = 0.62 * alpha * (1 - 0.8 * cur.sit.x);
  };

  // ── as molas (cada parte da pose chega no alvo sem pular de velocidade: peso de pano e de gente velha). O número é a pressa de cada uma ──
  const cur = {
    wW: new Mola(),
    lean: new Mola(),
    headYaw: new Mola(),
    headPitch: new Mola(),
    peitoYaw: new Mola(),
    rest: new Mola(),
    back: new Mola(),
    raise: new Mola(),
    reach: new Mola(),
    open: new Mola(),
    write: new Mola(),
    hold: new Mola(),
    grip: new Mola(),
    palma: new Mola(),
    sit: new Mola(),
    vaivem: new Mola(),
    lado: new Mola(), // o quadril sobre a perna que segura o peso
    // a INÉRCIA: o que falta ao corpo para chegar onde a cena o pôs (no mundo), e aos três andares dele no giro (quadril, peito, cabeça)
    ex: new Mola(),
    ez: new Mola(),
    gQ: new Mola(),

    gP: new Mola(),
    gC: new Mola(),
  };
  const M = cur;
  const foraM = [new Mola3(), new Mola3()]; // o quanto cada mão sai de dentro da roupa
  const maoD = new Mola3(); // onde o pulso direito está indo (`writeAt`, `holdAt`)
  const maoE = new Mola3(); // e o esquerdo (`restAt`, a borda)
  const viraE = new Vira(); // para que lado cada cotovelo dobra, com memória
  const viraD = new Vira();
  const passos = new Passos();
  const folego = new Folego();
  const pisca = new Piscada();
  const corpoP = { vento: o.wind ?? 0 } as unknown as CorpoDoPano;
  let chaoY = 0;
  let nasceSentado = false;
  let calma = 1;
  let scrib = 0;
  let voltaT = 0;
  let pele: THREE.Object3D | null = null;
  let chegou = 0; // há quantos quadros ele está aqui (0: acabou de aparecer, ou a cena o trocou de lugar)
  let gx0 = 0;
  let gz0 = 0;
  let gyaw0 = 0;
  let vx0 = 0;
  let vz0 = 0;
  let vyaw0 = 0;

  const ready = preloadScribeRig().then((g) => {
    if (!g) return false;
    const root = cloneSkinned(g.scene);
    let corpoM: THREE.SkinnedMesh | null = null;
    const b: Record<string, THREE.Bone> = {};
    const soPano = (sh: THREE.WebGLProgramParametersWithUniforms) => ((sh.uniforms.uSenta = senta), pano(sh, some, maoLivre));
    root.traverse((x) => {
      if ((x as THREE.Bone).isBone) b[x.name.replace('mixamorig', '')] = x as THREE.Bone;
      const m = x as THREE.SkinnedMesh;
      if (!m.isMesh) return;
      const sm = m.material as THREE.MeshStandardMaterial;
      if (sm.map && sm.map.minFilter !== THREE.NearestMipmapLinearFilter) {
        // (de longe, os moldes têm mipmaps: a dobra vira um tom só, em vez de cintilar)
        sm.map.magFilter = THREE.NearestFilter;
        sm.map.minFilter = THREE.NearestMipmapLinearFilter;
        sm.map.generateMipmaps = true;
        sm.map.needsUpdate = true;
      }
      // (como no Escrivão de código: o pano tem um brilho próprio de ~25% da cor, para a silhueta não sumir no escuro)
      const lm = new THREE.MeshLambertMaterial({ map: sm.map, emissive: 0xffffff, emissiveMap: sm.map, emissiveIntensity: o.colo ? 0.33 : 0.25, side: THREE.DoubleSide, fog: o.fog ?? true });
      if (m.isSkinnedMesh && m.name !== 'Chave') corpoM ??= m;
      if (m.name === 'Chave') lm.defines = { ESC_CAMADA: '5.0' };
      else if (o.colo) lm.defines = { ESC_COLO: '' };
      lm.onBeforeCompile = soPano;
      lm.customProgramCacheKey = () => 'escrivao-pano';
      m.material = lm;
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false; // (a caixa do esqueleto parado não acompanha a animação)
    });
    if (!b.Head || !b.RightHand || !b.LeftHand || !b.LeftFoot || !b.RightFoot) return false;
    root.updateMatrixWorld(true);
    // AS MÃOS: novas, na mesma malha (scribeMao.ts); daqui em diante `b.LeftHand` e `b.RightHand` são os pulsos delas
    const bracos = (corpoM as THREE.SkinnedMesh | null)?.userData.braco as Record<'L' | 'R', number[][]> | undefined;
    if (!corpoM || !bracos) return false;
    const [hE, hD] = poeMaos(corpoM, b, bracos);
    const fazMao = (l: 'Left' | 'Right', h: typeof hE): MaoOsso => ({ mao: h.pulso, cot: b[`${l}ForeArm`], pulso: new Pulso(h, b[`${l}Arm`], b[`${l}ForeArm`]), dedos: new Dedos(h, l === 'Left' ? 300 : 500), pede: { dedos: new THREE.Vector3(), palma: new THREE.Vector3(), peso: 0 } });
    const maos = { L: fazMao('Left', hE), R: fazMao('Right', hD) };
    // a roupa (scribePano.ts) e as duas molas que sobraram: o bico do capuz (com o esqueleto ainda na pose de ligação)
    const cloth = new ClothSim(root, b);
    cloth.wind = o.wind ?? 0;

    // os pés e as mãos, medidos na pose de ligação
    const mede = (perna: THREE.Bone, pe: THREE.Bone, x: number): PeOsso => ({
      perna,
      pe,
      q0: giroMundo(pe, new THREE.Quaternion()),
      d0: new THREE.Vector3().setFromMatrixPosition(pe.matrixWorld).sub(_v1.set(x, 0, SAPATO_Z)),
    });
    const pes: [PeOsso, PeOsso] = [mede(b.LeftLeg, b.LeftFoot, PE_X), mede(b.RightLeg, b.RightFoot, -PE_X)];
    // os panos (o arquivo diz, em `extras`, o eixo de cada braço)
    let tecido: Pano | null = null;
    if (CLOTH) {
      tecido = new Pano(corpoM, b, bracos);
      group.add(tecido.osso);
    }
    // A CHAVE fica à parte e escondida: ela só aparece no cinto a partir do capítulo 4 (decisão do Pedro, HISTORIA.md); `setKey(true)` a mostra
    keyMesh = root.getObjectByName('Chave') ?? null;
    if (keyMesh) keyMesh.visible = showKey;
    // A CHAVE COM ELE SENTADO (cap. 4, C4.6): a do cinto ficaria embaixo do pano dobrado; esta é a mesma, deitada no colo, à vista
    if (keyMesh && (keyMesh as THREE.SkinnedMesh).isSkinnedMesh) {
      const km = keyMesh as THREE.SkinnedMesh;
      const geo = km.geometry.clone();
      geo.deleteAttribute('skinIndex');
      geo.deleteAttribute('skinWeight');
      const cru = geo.attributes.position as THREE.BufferAttribute;
      const pos = new THREE.Float32BufferAttribute(new Float32Array(cru.count * 3), 3);
      const v = new THREE.Vector3();
      km.skeleton.update();
      for (let i = 0; i < cru.count; i++) {
        km.getVertexPosition(i, v).applyMatrix4(km.matrixWorld);
        root.worldToLocal(v).applyMatrix4(root.matrix);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geo.setAttribute('position', pos);
      geo.deleteAttribute('normal'); // (a do arquivo é de 8 bits: não serve para refazer)
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.max.y, -(bb.min.z + bb.max.z) / 2); // (pendurada pela argola)
      geo.computeVertexNormals();
      const sm = km.material as THREE.MeshLambertMaterial;
      const m = new THREE.MeshLambertMaterial({ map: sm.map, emissive: 0xffffff, emissiveMap: sm.map, emissiveIntensity: 0.55, fog: o.fog ?? true });
      m.defines = { ESC_CAMADA: '5.0' };
      m.onBeforeCompile = soPano;
      m.customProgramCacheKey = () => 'escrivao-pano';
      keySit = new THREE.Mesh(geo, m);
      keySit.position.set(-0.03, 1.2, 0.3);
      keySit.rotation.set(-1.32, 0.35, 0, 'YXZ');
      keySit.visible = false;
      keySit.userData.chaveNoColo = true;

      group.add(keySit);
    }
    // os olhos quadrados acesos e o halo deles, presos ao osso da cabeça (posições da pose de ligação = as do Escrivão de código)
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xfff2cc, fog: false });
    const haloCv = document.createElement('canvas');
    haloCv.width = haloCv.height = 16;
    {
      const gx = haloCv.getContext('2d')!;
      const img = gx.createImageData(16, 16);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const d = Math.hypot(x - 7.5, y - 7.5) / 8;
          const k = (y * 16 + x) * 4;
          img.data.set([255, 200, 120, Math.round(255 * Math.max(0, 1 - d) ** 2 * 0.75)], k);
        }
      gx.putImageData(img, 0, 0);
    }
    const haloT = new THREE.CanvasTexture(haloCv);
    haloT.magFilter = haloT.minFilter = THREE.NearestFilter;
    haloM = new THREE.MeshBasicMaterial({ map: haloT, transparent: true, opacity: 0.9, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
    soSome(eyeM, some);
    soSome(haloM, some);
    const hb = b.Head;
    const inv = new THREE.Matrix4().copy(hb.matrixWorld).invert();
    const hs = hb.getWorldScale(new THREE.Vector3());
    const hq = giroMundo(hb, new THREE.Quaternion()).invert();
    olhoY = 1 / hs.y;
    for (const [x, y, z] of EYES) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(EYE_S, EYE_S, EYE_S * 0.4), eyeM);
      e.position.set(x, y, z).applyMatrix4(inv);
      e.quaternion.copy(hq);
      e.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z);
      hb.add(e);
      olhos.push(e);
      const h = new THREE.Mesh(new THREE.PlaneGeometry(EYE_S * 3.2, EYE_S * 3.2), haloM);
      h.position.set(x, y, z + 0.012).applyMatrix4(inv);
      h.quaternion.copy(hq);
      h.scale.copy(e.scale);
      hb.add(h);
    }
    // a âncora do capuz (para a câmera): entre os olhos, um pouco para trás
    hb.add(head);
    head.position.set(0, 1.7, 0.1).applyMatrix4(inv);
    head.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z);
    head.quaternion.copy(hq);
    // a âncora do dado: no grupo, reposta a cada quadro em cima da palma (o dado fica sempre de pé, apoiado nela)
    giz.add(toco);
    group.add(hand, giz);
    hand.position.set(0, 1, 0);
    hand.rotation.set(0, 0, 0);
    hand.scale.setScalar(1);
    const andar = g.animations.find((c) => c.name === 'andar');
    const olhar = g.animations.find((c) => c.name === 'olhar');
    if (!andar || !olhar) return false;
    // (as mãos do arquivo não mandam em nada: scribeMao.ts)
    const semMao = (c: THREE.AnimationClip) => ((c.tracks = c.tracks.filter((tr) => !/Hand/.test(tr.name))), c);
    const mixer = new THREE.AnimationMixer(root);
    const loop = walkLoop(andar);
    const walk = mixer.clipAction(semMao(loop.clip));
    const idle = mixer.clipAction(semMao(stillClip(andar, IDLE_T, 'de_pe')));
    const lookClip = olhar.clone();
    lookClip.tracks = lookClip.tracks.filter((tr) => !tr.name.endsWith('.scale'));
    const look = mixer.clipAction(semMao(lookClip));
    for (const a of [walk, idle, look]) {
      a.play();
      a.setEffectiveWeight(0);
      a.timeScale = 0; // (o tempo de cada uma é posto à mão)
    }
    if (pisaEsq < 0) {
      // (o quadro do ciclo em que o pé esquerdo está mais à frente do direito: é quando ele pousa)
      walk.setEffectiveWeight(1);
      let m = -1e9;
      for (let i = 0; i < 40; i++) {
        walk.time = (i / 40) * WALK_CUT.l;
        mixer.update(0);
        root.updateMatrixWorld(true);
        const d = b.LeftFoot.matrixWorld.elements[14] - b.RightFoot.matrixWorld.elements[14];
        if (d > m) {
          m = d;
          pisaEsq = i / 40;
        }
      }
      walk.setEffectiveWeight(0);
    }
    idle.setEffectiveWeight(1);
    chao = sombraDeContato();
    group.add(chao);
    corpo.add(root);
    group.add(corpo);
    group.remove(fallback.group);
    // os ossos que o código mexe por cima da animação (o tronco, a cabeça, os braços, as mãos)
    const touched = [b.Spine, b.Spine1, b.Spine2, b.Head, b.LeftArm, b.LeftForeArm, b.RightArm, b.RightForeArm].filter(Boolean);
    rig = { root, mixer, walk, idle, look, lookDur: olhar.duration, b, touched, base: touched.map((x) => x.quaternion.clone()), cloth, pes, maos, pano: tecido };
    applyAlpha();
    return true;
  });

  // (o giro de uma mão com os dedos em `d` e a palma em `p`)
  const MB = new THREE.Matrix4();
  const B3 = new THREE.Vector3();
  const base = (d: THREE.Vector3, p: THREE.Vector3, o: THREE.Quaternion) => {
    d.normalize();
    p.addScaledVector(d, -p.dot(d)).normalize();
    return o.setFromRotationMatrix(MB.makeBasis(d, p, B3.crossVectors(d, p)));
  };
  const noMundo = (v: THREE.Vector3) => v.applyMatrix4(group.matrixWorld);
  // a chave se deita na roupa: no cinto, pendurada por cima do casaco; com ele sentado, no colo
  const chaveNoPano = (p: Pano, sc: number) => {
    const noColo = !!keySit && cur.sit.x > 0.6;
    if (keySit) keySit.visible = noColo;
    if (keyMesh) keyMesh.visible = !noColo;
    if (noColo && keySit) {
      p.ponto(-0.55, 1.15, 0.05, _v1, _v2, _v3);
      _v3.addScaledVector(_v2, -_v3.dot(_v2)).normalize().negate(); // (o alto da chave: contra a queda do pano)
      _m.makeBasis(X.crossVectors(_v3, _v2).normalize(), _v3, _v2);
      keySit.quaternion.setFromRotationMatrix(_m).premultiply(giroMundo(group, _q1).invert());
      group.worldToLocal(keySit.position.copy(_v1).multiplyScalar(sc));
    } else if (rig?.b.pano_chave_1) {
      const osso = rig.b.pano_chave_1;
      const fim = rig.b.pano_chave_fim;
      p.ponto(-2.35, 2.7, 0.05, _v1, _v2, _v3);
      _v1.multiplyScalar(sc).sub(_v2.setFromMatrixPosition(osso.matrixWorld)).normalize();
      _v3.setFromMatrixPosition(fim.matrixWorld).sub(_v2).normalize();
      poeGiro(osso, giroMundo(osso, _q1).premultiply(_q2.setFromUnitVectors(_v3, _v1)), 1);
    }
  };

  let aquece = false;
  let ensaio = false;
  let acomoda = 0; // (§341: os quadros de acomodar que ainda faltam, com o jogador a andar)
  const animate = (dt: number, t: number, pose: ScribePose) => {
    anima(dt, t, pose);
    // (§341: com o jogador a andar por perto, isso reparte-se por uma dúzia de quadros: de uma vez, era um engasgo à porta de cada sala em que ele está)
    if (rig?.pano && group.visible && CLOTH && visto.livre() && !pose.direto && !pose.walk) {
      if (chegou === 1) acomoda = 24;
      else if (acomoda > 0 && !rig.pano.falta) {
        const quieta = { ...pose, walk: 0 };
        for (let i = 0; i < 2 && acomoda > 0; i++, acomoda--) {
          ensaio = i === 0 && acomoda > 1; // (só a última destas se escreve na malha)
          anima(1 / 60, t, quieta);
        }
        ensaio = false;
      }
      return;
    }
    acomoda = 0;
    // a aparecer (ou a mudar de lugar): a roupa e a mão empurram-se uma à outra até se acomodarem, em duas dúzias de quadros. Isso passa-se antes de alguém ver
    if (rig?.pano && chegou === 1 && group.visible && CLOTH && !aquece) {
      aquece = true;
      const quieta = { ...pose, walk: 0 };
      for (let i = 0; i < 24; i++) anima(1 / 60, t, quieta);
      aquece = false;
    }
  };
  const anima = (dt: number, t: number, pose: ScribePose) => {
    if (!rig) {
      fallback.animate(dt, t, pose);
      return;
    }
    const { mixer, walk, idle, look, b } = rig;
    dt = Math.min(dt, 0.1);
    group.updateWorldMatrix(true, false);
    const gm = group.matrixWorld.elements;
    const sc = Math.hypot(gm[0], gm[1], gm[2]) || 1;
    const gx = gm[12];
    const gz = gm[14];
    const gyaw = Math.atan2(gm[8], gm[10]);
    const S = Math.sin(gyaw);
    const C = Math.cos(gyaw);
    // acabou de chegar, ou a cena o trocou de lugar: começa assentado, na pose pedida
    if (chegou === 0 || Math.hypot(gx - gx0, gz - gz0) > 0.6 * sc) {
      chegou = 0;
      for (const m of [M.ex, M.ez, M.gQ, M.gP, M.gC, M.wW, M.lado]) m.poe(0);
      vx0 = vz0 = vyaw0 = 0;
      gx0 = gx;
      gz0 = gz;
      gyaw0 = gyaw;
      nasceSentado = (pose.sit ?? 0) > 1e-4;
      passos.arrasta = !!pose.colo;
      passos.lado = pose.colo?.pes[0] ?? PE_X;
      passos.frente = PE_Z + ((pose.colo?.pes[1] ?? 0.4) - PE_Z) * suave((pose.sit ?? 0) * 1.3);
      passos.poe(gx, gz, gyaw, sc);
      rig.cloth.reset();
    }
    const vai = (m: Mola, alvo: number, w: number) => (chegou === 0 ? m.poe(alvo) : m.passo(alvo, w, dt));
    const anda0 = pose.walk ?? 0;
    if (pose.direto) M.lean.poe(Math.min(1, pose.lean ?? 0));
    const lean = vai(M.lean, Math.min(1, pose.lean ?? 0), 3.2);
    vai(M.headYaw, pose.headYaw ?? 0, 5.2);
    vai(M.headPitch, pose.headPitch ?? 0, 5.2);
    vai(M.peitoYaw, 0.28 * (pose.headYaw ?? 0), 2.9); // (a cabeça vai primeiro; o peito acompanha um pedaço, depois)
    vai(M.rest, pose.rest ?? 0, 6);
    vai(M.back, pose.back ?? 0, 7);
    vai(M.raise, pose.raise ?? 0, 5.5);
    vai(M.reach, pose.reach ?? 0, 6);
    vai(M.open, pose.open ?? 0, 14);
    vai(M.write, pose.write ?? 0, 6);
    vai(M.hold, pose.hold ?? 0, 3.6); // (devagar: o braço estendido tem peso)
    vai(M.grip, pose.grip ?? 0, 12);
    vai(M.palma, pose.palma ?? 0, 6);
    const sit = Math.max(0, vai(M.sit, pose.sit ?? 0, 14));
    if (keySit && !showKey) keySit.visible = false;
    // A INÉRCIA: a cena muda de velocidade de uma vez; o corpo, não. O que ela pulou vira atraso, e a mola o desfaz
    if (dt > 1e-5 && chegou > 0) {
      const vx = (gx - gx0) / dt;
      const vz = (gz - gz0) / dt;
      const vy = volta(gyaw - gyaw0) / dt;
      M.ex.v -= vx - vx0;
      M.ez.v -= vz - vz0;
      for (const m of [M.gQ, M.gP, M.gC]) m.v -= vy - vyaw0;
      vx0 = vx;
      vz0 = vz;
      vyaw0 = vy;
    }
    gx0 = gx;
    gz0 = gz;
    gyaw0 = gyaw;
    chegou++;
    M.ex.passo(0, 4.4, dt);
    M.ez.passo(0, 4.4, dt);
    const gQ = THREE.MathUtils.clamp(M.gQ.passo(0, 3.9, dt), -0.9, 0.9); // o quadril chega por último
    const gP = THREE.MathUtils.clamp(M.gP.passo(0, 5.4, dt), -0.8, 0.8);
    const gC = THREE.MathUtils.clamp(M.gC.passo(0, 9, dt), -0.6, 0.6); // a cabeça vai na frente
    const frente = (M.ex.x * S + M.ez.x * C) / sc; // (< 0: o corpo ficou para trás)
    const lado = (M.ex.x * C - M.ez.x * S) / sc;
    // ── os pés ──
    if (sit < 1e-4) chaoY = group.matrixWorld.elements[13];
    else if (nasceSentado) chaoY = group.matrixWorld.elements[13] + SENTA_Y * sc - (pose.banco?.[0] ?? 0.5);
    nasceSentado = nasceSentado && sit >= 1e-4;
    passos.lado = pose.colo?.pes[0] ?? PE_X;
    passos.frente = PE_Z + ((pose.colo?.pes[1] ?? 0.4) - PE_Z) * suave(sit * 1.3); // (sentado, os pés vêm para baixo dos joelhos)
    passos.passo(dt, gx, gz, gyaw, sc, anda0);
    const wW0 = M.wW.x;
    let wW = M.wW.passo(passos.anda ? THREE.MathUtils.clamp(Math.max(anda0, Math.hypot(passos.vx, passos.vz)) / 0.45, 0, 1) : 0, 5.5, dt);
    // (`direto`: a cena manda no passo; mesmo assim o corpo endireita-se para correr em meia dúzia de quadros, e não num)
    if (pose.direto) M.wW.poe((wW = wW0 + THREE.MathUtils.clamp(THREE.MathUtils.clamp(anda0 / 0.65, 0, 1) - wW0, -9 * dt, 6 * dt)));
    const [pL, pR] = passos.pes;
    const noAr = (pL.u >= 0 ? 1 : 0) - (pR.u >= 0 ? 1 : 0); // +1: o esquerdo no ar (o peso vai para o direito, −x)

    // ── o corpo: respira, troca o peso de perna, vai um pouco para o lado do pé que pisa ──
    const ar = folego.passo(dt);
    const quieto = (1 - wW) * (1 - 0.6 * sit);
    const peso = M.lado.passo(-0.022 * noAr * (1 - sit) + 0.02 * ruido(t * 0.13, 31) * quieto * (1 - lean), 4.2, dt);
    corpo.position.set(lado + peso, -0.006 * (1 - ar) * quieto, frente);
    corpo.rotation.set(0, gQ, -0.5 * peso + 0.12 * lado);
    // andar no compasso dos pés; debruçar pela inclinação (no fundo, um vaivém lento)
    walk.time = ((pisaEsq + passos.ciclo) % 1) * WALK_CUT.l;
    const fundo = vai(M.vaivem, (pose.lean ?? 0) > 0.97 && lean > 0.9 ? 1 : 0, 1.6);
    voltaT = fundo > 0.01 ? voltaT + dt : 0;
    look.time = Math.min(rig.lookDur, THREE.MathUtils.lerp(LOOK_SWAY[0] * Math.max(0, lean), LOOK_SWAY[0] + (LOOK_SWAY[1] - LOOK_SWAY[0]) * (0.5 - 0.5 * Math.cos(voltaT * 0.9)), fundo));
    const lw = (1 - wW) * suave(lean / 0.35);
    walk.setEffectiveWeight(wW);
    look.setEffectiveWeight(lw);
    idle.setEffectiveWeight(Math.max(0, 1 - wW - lw));
    // (o mixer só reescreve um osso quando o valor da animação MUDA: numa pose parada, o giro somado por código no quadro anterior ficaria e
    // se acumularia. Antes de cada quadro, os ossos mexidos voltam à pose da animação.)
    for (let i = 0; i < rig.touched.length; i++) rig.touched[i].quaternion.copy(rig.base[i]);
    mixer.update(dt);
    for (let i = 0; i < rig.touched.length; i++) rig.base[i].copy(rig.touched[i].quaternion);
    corpo.updateMatrixWorld(true);
    // o tronco: o giro que falta ao peito, o fôlego, um tico para trás ao partir e para a frente ao parar; ao sentar e ao levantar, o peso vai à frente
    {
      X.set(Math.cos(gyaw + gQ), 0, -Math.sin(gyaw + gQ));
      Y.set(0, 1, 0);
      const vira = gP - gQ + M.peitoYaw.x + (pose.peito ?? 0) * sit;
      const dobra = 0.3 * frente + 0.04 * sit + 0.42 * sit * (1 - sit) * 1.6 + 0.012 * ruido(t * 0.21, 41) * quieto - 0.018 * ar - (pose.colo?.recosta ?? 0) * sit;
      giraMundo(b.Spine, X, 0.4 * dobra);
      giraMundo(b.Spine1, X, 0.3 * dobra);
      giraMundo(b.Spine1, Y, 0.4 * vira);
      giraMundo(b.Spine2, X, 0.3 * dobra - 0.012 * ar);
      giraMundo(b.Spine2, Y, 0.6 * vira);
      if (pose.curva) {
        giraMundo(b.Spine, X, 0.4 * pose.curva);
        giraMundo(b.Spine1, X, 0.35 * pose.curva);
        giraMundo(b.Spine2, X, 0.25 * pose.curva);
      }
      if (pose.tomba) {
        Z.set(Math.sin(gyaw + gQ), 0, Math.cos(gyaw + gQ));
        giraMundo(b.Spine1, Z, 0.5 * pose.tomba);
        giraMundo(b.Spine2, Z, 0.5 * pose.tomba);
      }
      // a cabeça: no eixo do corpo (de lado = vira, para baixo = inclina); parado, o olhar passeia um pouco
      const solta = (1 - 0.6 * lean) * (1 - 0.5 * wW);
      const cy = gC - gP + M.headYaw.x - M.peitoYaw.x + 0.045 * ruido(t * 0.24, 51) * solta;
      const cp = 0.8 * M.headPitch.x - 0.5 * dobra + 0.03 * ruido(t * 0.31, 53) * solta + 0.02 * ar;
      X.set(Math.cos(gyaw + gC), 0, -Math.sin(gyaw + gC));
      giraMundo(b.Head, X, cp);
      giraMundo(b.Head, Y, cy);
      Z.set(Math.sin(gyaw + gC), 0, Math.cos(gyaw + gC));
      giraMundo(b.Head, Z, -0.06 * M.headYaw.x + 0.02 * ruido(t * 0.17, 57) * solta);
    }
    // os pés: no lugar em que pisaram (o osso do pé vai direto para lá; a perna, ninguém a vê)
    for (let l = 0; l < 2; l++) {
      const p = passos.pes[l];
      const O = rig.pes[l];
      _q1.setFromAxisAngle(Y.set(0, 1, 0), p.yaw);
      _q1.multiply(_q2.setFromAxisAngle(_v1.set(1, 0, 0), p.bico));
      _v2.copy(O.d0).multiplyScalar(sc).applyQuaternion(_q1);
      _v2.x += p.x;
      _v2.y += chaoY + p.y * sc;
      _v2.z += p.z;
      O.pe.position.copy(_v2).applyMatrix4(_m.copy(O.perna.matrixWorld).invert());
      poeGiro(O.pe, _q3.copy(_q1).multiply(O.q0), 1);
    }
    if (chao) {
      chao.position.set(corpo.position.x, (chaoY - gm[13]) / sc + 0.012, corpo.position.z + 0.06 + (pose.colo ? 0.34 : 0.12) * sit);
    }
    // os braços balançam ao contrário dos pés: a mão esquerda com o pé direito
    const vaiPe = THREE.MathUtils.clamp((((pR.x - pL.x) * S + (pR.z - pL.z) * C) / sc / 0.55) * wW, -1, 1);
    // a pedra em que a mão esquerda pousa (a mureta, a mesa): sem `restAt`, ou com a mão deitada nela
    const laje = pose.ledgeY ?? 0.86;
    const pousaE = !pose.restAt || !!pose.espalma;
    const PE = rig.maos.L.pede;
    for (const v of [viraE, viraD]) (v.dt = dt), (v.yaw = gyaw), (v.novo = v.novo || chegou === 1 || !!pose.direto);
    const PD = rig.maos.R.pede;
    PE.peso = PD.peso = 0;
    // a mão ESQUERDA: junto do corpo, ou pousada na borda à frente, no joelho, no dado (rest)
    {
      _v1.set(0.31 + 0.075 * wW, 0.81 + 0.03 * wW + 0.012 * ar + 0.02 * Math.abs(vaiPe), 0.03 + 0.07 * wW + 0.1 * vaiPe + 0.012 * ruido(t * 0.19, 61) * quieto).applyMatrix4(corpo.matrixWorld);
      _v3.set(0.75, 0.9, -0.5).applyMatrix4(corpo.matrixWorld);
      const w = M.rest.x;
      if (w > 0.002) {
        if (pose.restAt) _v2.set(pose.restAt[0], pose.restAt[1], pose.restAt[2]);
        else {
          // (quanto mais ele se debruça, mais para o lado ela apoia: por baixo do peito não há lugar para um braço)
          const d = THREE.MathUtils.clamp((M.lean.x - 0.45) / 0.5, 0, 1);
          _v2.set(0.24 + 0.42 * d, laje + 0.029 + 0.042 * d * d + 0.8 * w * (1 - w), (pose.press ?? 0.12) + 0.14 + 0.05 * d - 0.12 * (1 - w)); // (e passa por cima da beira, ao chegar e ao sair)
        }
        if (pousaE) _v2.y = Math.max(_v2.y, laje + 0.029); // (a palma por cima da pedra: a mão tem a sua grossura)
        if (w < 0.02 || chegou === 1) maoE.poe(_v2); // (a aparecer já com a mão pousada, ela nasce lá)
        _v2.copy(maoE.passo(_v2, 11, dt));
        noMundo(_v2);
        _v1.lerp(_v2, w);
        _v3.lerp(noMundo(pousaE ? _v4.set(0.5, 1.1, -0.9) : _v4.set(0.9, 0.6, -0.3)), w); // (debruçado, o cotovelo fica atrás: por fora, ele dava a volta quando a mão se afastava)
      }
      doisOssos(b.LeftArm, b.LeftForeArm, b.LeftHand, _v1, _v3, 1, viraE);
      if (w > 0.01) {
        // (pousada: a palma para baixo, os dedos para a frente)
        _v1.setFromMatrixPosition(rig.maos.L.mao.matrixWorld).sub(_v2.setFromMatrixPosition(rig.maos.L.cot.matrixWorld)).normalize();
        _v1.y *= 0.35;
        _v1.y -= 0.12;
        if (pousaE) _v1.y = -0.03; // (deitada na pedra, ela segue o antebraço)
        _v1.normalize();
        PE.dedos.copy(_v1);
        PE.palma.set(0, -1, 0);
        PE.peso = pousaE ? suave(w * 1.8) : w; // (a chegar, os dedos levantam-se antes de passar a beira)
      }
    }
    // a mão DIREITA: junto do corpo; para dentro do manto (back), à frente (reach), erguida (raise); e o que a cena mandar (write, hold)
    {
      _v1.set(-0.31 - 0.075 * wW, 0.81 + 0.03 * wW + 0.012 * ar + 0.02 * Math.abs(vaiPe), 0.03 + 0.07 * wW - 0.1 * vaiPe + 0.012 * ruido(t * 0.17, 63) * quieto).applyMatrix4(corpo.matrixWorld);
      _v3.set(-0.75, 0.9, -0.5).applyMatrix4(corpo.matrixWorld);
      const s = M.back.x + M.raise.x + M.reach.x;
      let w = 1;
      if (s > 0.002) {
        // (erguida = estendida à frente, sobre o meio da boca do poço: a 1 m do corpo e 1,5 m do chão)
        _v2.set(-0.22, 1.02, -0.2).multiplyScalar(M.back.x / s);
        _v2.addScaledVector(_v4.set(-0.1, 1.5, 1.0), M.raise.x / s).addScaledVector(_v4.set(-0.2, 1.25, 0.55), M.reach.x / s);
        noMundo(_v2);
        const q = Math.min(1, s);
        _v1.lerp(_v2, q);
        _v4.set(-0.9, M.raise.x > M.back.x ? -0.4 : 0.6, M.back.x > M.raise.x ? 0.4 : -0.3);
        _v3.lerp(noMundo(_v4), q);
      }
      // (o que a cena manda: escrever em `writeAt`, segurar em `holdAt`)
      const wr = M.write.x;
      const h = M.hold.x;
      if (wr > 0.002 || h > 0.002) {
        const k = h / Math.max(1e-6, h + wr * (1 - h)); // (o `hold` manda no `write`)
        const a = pose.writeAt;
        const q = pose.holdAt;
        _v2.set(a ? a[0] : -0.2, a ? a[1] : 1.36, a ? a[2] : 0.5);
        _v4.set(q ? q[0] : -0.15, q ? q[1] : 1.05, q ? q[2] : 1.0);
        _v2.lerp(_v4, k);
        if (Math.max(wr, h) < 0.02) maoD.poe(_v2);
        if (pose.direto || chegou === 1) maoD.poe(_v2);
        else _v2.copy(maoD.passo(_v2, 11, dt));
        // ESCREVER (DESIGN.md §114): risca curto, vai e volta; levanta o giz de vez em quando, respira, e volta a riscar
        const ritmo = suave(1.35 + 1.6 * Math.sin(t * 0.9) + 0.5 * ruido(t * 0.7, 61));
        scrib += dt * (0.25 + ritmo);
        const risca = wr * (1 - k) * (0.2 + 0.8 * ritmo);
        _v2.x += 0.034 * Math.sin(scrib * 7.6 + 0.8 * Math.sin(scrib * 2.3)) * risca;
        _v2.y += (0.02 * Math.sin(scrib * 3.1) + 0.012 * Math.abs(Math.sin(scrib * 3.8))) * risca;
        _v2.z += 0.02 * Math.cos(scrib * 5.9) * risca - 0.035 * (1 - ritmo) * wr * (1 - k);
        noMundo(_v2);
        _v4.set(-0.9, 0.5 - 0.3 * k, -0.35 + 0.55 * k);
        if (pose.cotovelo) _v4.fromArray(pose.cotovelo);
        noMundo(_v4);
        const w2 = Math.max(wr, h);
        const m = w2 / Math.max(1e-6, w2 + w * (1 - w2));
        _v1.lerp(_v2, m);
        _v3.lerp(_v4, m);
        w = 1 - (1 - w) * (1 - w2);
      }
      doisOssos(b.RightArm, b.RightForeArm, b.RightHand, _v1, _v3, w, viraD);
    }
    // AS MÃOS: para onde a cena as quer viradas. A palma para cima quando ele oferece ou segura o dado (`palma`; o `reach` sempre a mostra); `punho` = o que a cena disser. O pulso e os dedos
    // resolvem-se no fim, com o braço já no sítio dele (scribeMao.ts)
    const mostra = Math.min(1, Math.max(M.palma.x, 0.85 * M.reach.x)) * (1 - 0.6 * M.grip.x);
    if (mostra > 0.003) {
      // (os dedos seguem o antebraço, só que deitados; a palma um pouco virada para quem está na frente)
      _v1.setFromMatrixPosition(rig.maos.R.mao.matrixWorld).sub(_v2.setFromMatrixPosition(rig.maos.R.cot.matrixWorld)).normalize();
      _v1.y = _v1.y * 0.25 - 0.06;
      PD.dedos.copy(_v1).normalize();
      PD.palma.set(0, 1, 0).addScaledVector(PD.dedos, 0.12);
      PD.peso = mostra;
    }
    const vira = (P: Pede, o: { dedos: [number, number, number]; palma: [number, number, number]; peso: number }, k = 1) => {
      giroMundo(group, _q4);
      _v1.fromArray(o.dedos).applyQuaternion(_q4).normalize();
      _v2.fromArray(o.palma).applyQuaternion(_q4).normalize();
      const w = o.peso * k;
      if (w < 0.002) return;
      // (duas vontades: a que pesa mais leva a maior parte)
      const u = P.peso > 0.002 ? w / (w + P.peso * (1 - w)) : 1;
      P.dedos.lerp(_v1, u).normalize();
      P.palma.lerp(_v2, u).normalize();
      P.peso = 1 - (1 - P.peso) * (1 - w);
    };
    // a escrever: o bico do giz para a pedra em frente; na mesa, para baixo
    if (M.write.x > 0.003) vira(PD, contraPedra([0, 0, 1], 'giz', 1 - suave(((pose.writeAt?.[1] ?? 1.36) - 0.98) / 0.24)), M.write.x * (1 - M.hold.x));
    // (a mão que vai depressa de um lado para o outro segue o braço; vira-se para o que a cena quer ao chegar)
    calma += (1 - 0.9 * suave((maoD.v.length() - 0.7) / 1.3) - calma) * (1 - Math.exp(-dt * (chegou === 1 ? 1e3 : 14)));
    if (pose.maos?.D?.vira) vira(PD, pose.maos.D.vira, pose.maos.D.leva || pose.direto ? 1 : calma);
    if (pose.maos?.E?.vira) vira(PE, pose.maos.E.vira);
    if (pose.punho) vira(PD, pose.punho);
    // a mão que cairia dentro da roupa sai para o lado dela (o braço vai junto)
    if (rig.pano)
      for (let l = 0; l < 2; l++) {
        const M3 = foraM[l];
        // (a mola anda nas coordenadas do corpo: virando depressa, o empurrão vira junto)
        _v4.copy(M3.x).applyAxisAngle(Y, gyaw);
        rig.pano.foraDaMao(l, _v4, _v1);
        _v1.applyAxisAngle(Y, -gyaw);
        if (l === 0 && pousaE) _v1.y = Math.max(0, _v1.y) + (1 - M.rest.x) * Math.min(0, _v1.y); // (pousada na pedra: sai para o lado, nunca para baixo)
        if (chegou < 8) M3.poe(_v1);
        else M3.passo(_v1, 32, dt);
        if (M3.x.lengthSq() < 1e-6) continue;
        _v4.copy(M3.x).applyAxisAngle(Y, gyaw);
        const [up, low, fim] = l === 0 ? [b.LeftArm, b.LeftForeArm, b.LeftHand] : [b.RightArm, b.RightForeArm, b.RightHand];
        _v2.setFromMatrixPosition(fim.matrixWorld).addScaledVector(_v4, sc);
        _v3.setFromMatrixPosition(low.matrixWorld).addScaledVector(_v4, 2 * sc);
        doisOssos(up, low, fim, _v2, _v3, 1);
      }
    // o pulso e os dedos: em repouso, a palma para a coxa, um pouco para trás, o polegar à frente
    {
      _v4.setFromMatrixPosition(b.Spine1.matrixWorld);
      const ja = chegou <= 1;
      for (const l of ['L', 'R'] as const) {
        const H = rig.maos[l];
        const sem = l === 'L' ? 0 : 9;
        // (pendurado, o cotovelo abre para fora: a mão compensa, e a palma fica para a coxa)
        _v1.setFromMatrixPosition(H.cot.matrixWorld).sub(_v2.setFromMatrixPosition(H.mao.matrixWorld));
        const pende = suave((_v1.y / _v1.length() - 0.45) / 0.45);
        const nat: [number, number, number] = [0.12 + 0.05 * ruido(t * 0.21, 71 + sem) * quieto + 0.1 * wW * vaiPe * (l === 'L' ? 1 : -1), -0.04 + 0.03 * ruido(t * 0.17, 75 + sem) * quieto, mix(-0.3, 0.55, pende) + 0.06 * ruido(t * 0.13, 77 + sem) * quieto];
        H.pulso.passo(dt, nat, H.pede.peso > 0.002 ? H.pede : null, { ja, direto: pose.direto, tronco: _v4, escala: sc, yaw: gyaw });
      }
    }
    // o dado: em cima da palma (o meio entre o pulso e a base dos dedos, um pouco acima)
    _v1.setFromMatrixPosition(b.RightHand.matrixWorld).lerp(_v2.setFromMatrixPosition(rig.maos.R.dedos.h.dedos[1][0].matrixWorld), 0.72);
    hand.position.copy(group.worldToLocal(_v1));
    // (o que ela segura vai preso a ela: enquanto o pulso não chega ao que a cena pediu, o objeto vira com a mão, em vez de lhe entrar nos dedos)
    if (pose.maos?.D?.leva && PD.peso > 0.002) {
      const { D, E } = rig.maos.R.dedos.h;
      const R = rig.maos.R.pulso.R;
      base(_v1.copy(D).applyQuaternion(R), _v2.copy(E).applyQuaternion(R), _q1);
      base(_v1.copy(PD.dedos), _v2.copy(PD.palma), _q2);
      _q1.multiply(_q2.invert());
      giroMundo(group, _q2);
      hand.quaternion.copy(_q2).invert().multiply(_q1).multiply(_q2);
    } else hand.quaternion.identity();
    hand.position.add(_v1.set(0, 0.055, 0).applyQuaternion(hand.quaternion));
    hand.updateMatrixWorld(true);
    // os dedos: a forma do gesto, ou o que as quantidades da pose dizem; com alguma coisa na mão, fecham até lhe tocar
    for (const l of ['L', 'R'] as const) {
      const H = rig.maos[l];
      const ja = chegou <= 1;
      const gesto = l === 'L' ? pose.maos?.E : pose.maos?.D;
      const abre = l === 'R' ? M.open.x : 0;
      let toca = gesto?.toca;
      let A: Angulos;
      if (gesto) A = FORMAS[gesto.forma];
      else if (l === 'L') A = mistura(FORMAS.solta, FORMAS.pousada, M.rest.x);
      else A = mistura(mistura(mistura(FORMAS.solta, FORMAS.palma, mostra), FORMAS.giz, Math.max(M.grip.x, M.write.x)), FORMAS.larga, abre);
      if (l === 'L' && !toca && pousaE && M.rest.x > 0.9) {
        // (a laje, no mundo)
        noMundo(TOCA_L.ponto.set(0, laje, 0));
        if (pose.parapeito) (TOCA_L.fora = FORA_L.set(S, 0, C)), (TOCA_L.beira = noMundo(BEIRA_L.set(0, laje, pose.parapeito[1])));
        else TOCA_L.fora = TOCA_L.beira = undefined;
        toca = TOCAS_L;
      }
      if (gesto?.leva) {
        const g = gesto.leva;
        group.updateWorldMatrix(true, false);
        if ('haste' in g) {
          for (const i of [0, 1]) TOCA_H.haste[i].fromArray(g.haste[i]).applyMatrix4(hand.matrixWorld);
          TOCA_H.raio = g.raio * sc;
          toca = TOCAS_H;
        } else {
          TOCA_C.meio = g.meio * sc;
          TOCA_C.caixa.compose(_v1.fromArray(g.p), g.q ?? _q1.identity(), _v3.set(1, 1, 1)).premultiply(hand.matrixWorld);
          toca = TOCAS_C;
        }
      }
      H.dedos.passo(dt, t, A, { tocam: toca, fecha: gesto?.fecha, R: H.pulso.R, esc: sc, ja, vivo: !gesto || gesto.forma === 'solta' ? 1 : gesto.forma.startsWith('giz') ? 0.1 : 0.35 });
    }
    // o giz, na pinça
    {
      const { D, E, G: Gv, pulso } = rig.maos.R.dedos.h;
      const no = (v: THREE.Vector3, o: THREE.Vector3) => o.set(0, 0, 0).addScaledVector(D, v.x).addScaledVector(E, v.y).addScaledVector(Gv, v.z).applyQuaternion(rig!.maos.R.pulso.R);
      const pinca = pose.maos?.D?.forma === 'gizGrosso' ? PINCA_G : PINCA;
      no(pinca.em, _v1).multiplyScalar(sc).add(_v2.setFromMatrixPosition(pulso.matrixWorld));
      giz.position.copy(group.worldToLocal(_v1));
      no(pinca.bico, _v1).applyQuaternion(giroMundo(group, _q1).invert());
      giz.quaternion.setFromUnitVectors(_v2.set(0, 1, 0), _v1);
      giz.updateMatrixWorld(true);
      toco.visible = !!pose.giz || (pose.giz !== false && M.write.x > 0.25);
    }
    // A ROUPA: o bico do capuz (uma mola), e os panos, depois de tudo o que o corpo fez neste quadro
    // (§341: parado e fora da vista, o pano espera como está; são os 6 ms mais caros do quadro numa máquina fraca)
    if (!pele) group.traverse((o) => (pele ??= (o as THREE.Mesh).isMesh ? o : null));
    const escondido = visto.dorme(pele) || !visto.aVista(gx, gm[13] + 1.1 * sc, gz, 2.6 * sc);
    const espera = escondido && chegou > 40 && anda0 === 0 && !passos.anda && !pose.direto && !acomoda && !rig.pano?.falta;
    if (espera) {
      // nada
    } else if (group.visible && CLOTH) {
      rig.cloth.step(dt, t, group, pose.press);
      if (rig.pano) {
        // (a pose cabe num objeto só, reaproveitado)
        corpoP.bones = b;
        corpoP.group = group;
        corpoP.dado = hand;
        corpoP.yaw = gyaw + gQ;
        corpoP.sit = sit;
        corpoP.chaoY = chaoY;
        corpoP.press = pose.press;
        corpoP.banco = pose.banco;
        corpoP.parapeito = pose.parapeito;
        corpoP.colo = pose.colo;
        senta.value = chaoY + (pose.banco?.[0] ?? 0.46);
        corpoP.palma = Math.max(M.palma.x, M.reach.x);
        maoLivre.value = 1 - THREE.MathUtils.clamp(Math.max(M.palma.x, M.reach.x, M.grip.x, M.hold.x), 0, 1);
        const leve = visto.livre() && !pose.direto;
        if (leve ? chegou === 1 : chegou < 4) rig.pano.reset(); // (enquanto a pose se ajeita, o pano nasce assentado nela)
        rig.pano.step(dt, t, corpoP, leve ? (escondido ? 10 : 25) : 100, !leve || (!escondido && !ensaio));
        if (showKey) chaveNoPano(rig.pano, sc);
      }
    } else {
      rig.cloth.reset();
      rig.pano?.reset();
    }
    // os olhos: a piscada lenta, e um brilho vivo, quase nada
    const olho = pisca.passo(dt);
    for (const e of olhos) e.scale.y = olhoY * Math.max(0.1, olho);
    brilho = (0.94 + 0.05 * ruido(t * 1.7, 81) + 0.03 * ruido(t * 5.3, 83)) * (0.35 + 0.65 * olho);
    if (haloM) haloM.opacity = 0.9 * brilho;
    if (chao) (chao.material as THREE.MeshBasicMaterial).opacity = 0.62 * alpha * (1 - (pose.colo ? 0.1 : 0.8) * sit);
  };

  return {
    group,
    hand,
    giz,
    head,
    ready,
    animate,
    assenta() {
      chegou = 0;
    },
    pousos: () => passos.pousos,
    tecido: () => rig?.pano ?? null,
    maoLivre: () => maoLivre.value as number,
    pulsos: () => ({ L: rig?.maos.L.pulso, R: rig?.maos.R.pulso }), // (as ferramentas)
    pernas: () => rig?.pano?.pernasMundo(group.getWorldScale(_v1).x) ?? [], // (tools/verify_escrivao_pano.mjs)
    setAlpha(v) {
      alpha = Math.max(0, Math.min(1, v));
      fallback.setAlpha(alpha);
      group.visible = alpha > 0.01;
      if (rig) applyAlpha();
    },
    update(t, arm) {
      // (a cena antiga, A Entrada: escrevendo na parede com o braço estendido)
      if (!rig) return fallback.update(t, arm);
      const dt = lastT < 0 ? 0.016 : Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      animate(dt, t, { write: arm, lean: 0.25 * arm, headPitch: 0.15 });
    },
    setKey(on) {
      showKey = on;
      fallback.setKey?.(on);
      if (keyMesh) keyMesh.visible = on;
    },
  };
}

// duas formas da mão, uma a caminho da outra
const _mist: Angulos[] = [0, 1, 2, 3].map(() => ({ d: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], p: [0, 0, 0, 0] }));
let _mi = 0;
function mistura(a: Angulos, b: Angulos, k: number) {
  if (k <= 0.001) return a;
  if (k >= 0.999) return b;
  const o = _mist[(_mi = (_mi + 1) % 4)];
  for (let i = 0; i < 4; i++) for (let c = 0; c < 4; c++) o.d[i][c] = a.d[i][c] + (b.d[i][c] - a.d[i][c]) * k;
  for (let c = 0; c < 4; c++) o.p[c] = a.p[c] + (b.p[c] - a.p[c]) * k;
  return o;
}

// a sombra de contato (uma textura e um plano para todos): o borrão em degraus de pixel, mais escuro embaixo da barra

let sombraG: THREE.PlaneGeometry | null = null;
let sombraT: THREE.CanvasTexture | null = null;
function sombraDeContato() {
  if (!sombraT) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const g = cv.getContext('2d')!;
    const img = g.createImageData(32, 32);
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const d = Math.hypot(x - 15.5, y - 15.5) / 16;
        const k = Math.max(0, 1 - Math.max(0, d - 0.34) / 0.62) ** 1.6;
        const passo = Math.floor(k * 6 + ((x + y) % 2) * 0.5) / 6;
        img.data.set([4, 3, 8, Math.round(255 * Math.min(1, passo))], (y * 32 + x) * 4);
      }
    g.putImageData(img, 0, 0);
    sombraT = new THREE.CanvasTexture(cv);
    sombraT.magFilter = sombraT.minFilter = THREE.NearestFilter;
    sombraT.generateMipmaps = false;
    sombraG = new THREE.PlaneGeometry(1.36, 1.36).rotateX(-Math.PI / 2);
  }
  const m = new THREE.Mesh(sombraG!, new THREE.MeshBasicMaterial({ map: sombraT, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.renderOrder = 1;
  return m;
}
