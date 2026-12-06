// O CÉU E O LONGE, pintados na tela atrás de tudo (numa câmera ortográfica nada "longe" diminui, então o longe é desenhado):
// - o gradiente do fim de tarde (creme embaixo, rosado no meio, azul em cima), que esquenta com o poente (`dusk`);
// - as CHAPADAS de topo reto no horizonte e o VALE embaixo dele, em três camadas de morros na névoa (a mais perto passa por cima);
// - de noite, as ESTRELAS (presas à tela: estão no infinito), em três brilhos, cintilando.
// O horizonte fica preso ao MUNDO como se estivesse na linha `v = horizonteV`: anda com a câmera como uma coisa distante.
import * as THREE from 'three';
import { paraU } from './camera';
import { canvas, rng } from './util';

// o mapa de estrelas: pó de estrelas em três brilhos e algumas estrelas fortes (uma cruz de luz em volta)
export function texturaEstrelas(W: number, H: number, seed = 9, fortes = 14) {
  const { c, ctx } = canvas(W, H);
  const r = rng(seed);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H * 0.012; i++) {
    const b = r();
    ctx.fillStyle = b > 0.92 ? '#ffffff' : b > 0.6 ? '#aabcdc' : '#5a6e98';
    ctx.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1);
  }
  for (let i = 0; i < fortes; i++) {
    const X = Math.floor(r() * W);
    const Y = Math.floor(r() * H);
    ctx.fillStyle = 'rgba(255,240,200,0.45)';
    ctx.fillRect(X - 1, Y, 4, 2);
    ctx.fillRect(X, Y - 1, 2, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(X, Y, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = false;
  return t;
}

export interface OpcoesCeu {
  horizonteV?: number; // em que linha do mundo (na direção do fundo da tela) o horizonte "fica"
}

export function criarCeu(nevoa: THREE.Color, op: OpcoesCeu = {}) {
  const horizonteV = op.horizonteV ?? 14;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uHy: { value: 0.5 },
      uMy: { value: 0.1 },
      uMx: { value: 0.1 },
      uU: { value: 0 },
      uDusk: { value: 0 },
      uNight: { value: 0 },
      uT: { value: 0 },
      uRes: { value: new THREE.Vector2(400, 240) },
      tStars: { value: texturaEstrelas(256, 160) },
      uFog0: { value: nevoa },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform float uHy, uMy, uMx, uU, uDusk, uNight, uT; uniform vec2 uRes; uniform sampler2D tStars; uniform vec3 uFog0;
      varying vec2 vUv;
      // as cores daqui são sRGB (como as da paleta); a névoa da cena chega linear e sai linear no fim
      #define uFog pow(uFog0, vec3(1.0 / 2.2))
      float h1(float n){ return fract(sin(n * 91.345) * 43758.5453); }
      void main(){
        vec2 p = vUv * 2.0 - 1.0;
        float m = (p.y - uHy) / uMy;           // metros (de tela) acima do horizonte
        float xm = p.x / uMx + uU;             // metros na horizontal, presos ao mundo
        float a = clamp(m / 10.0, 0.0, 1.0);
        vec3 dLow = mix(vec3(0.941, 0.784, 0.565), vec3(1.0, 0.69, 0.43), uDusk);
        vec3 dMid = mix(vec3(0.769, 0.518, 0.471), vec3(0.66, 0.36, 0.42), uDusk);
        vec3 dTop = mix(vec3(0.353, 0.431, 0.596), vec3(0.24, 0.30, 0.46), uDusk);
        vec3 day = mix(mix(dLow, dMid, smoothstep(0.0, 0.4, a)), dTop, smoothstep(0.4, 1.0, a));
        vec3 nig = mix(mix(vec3(0.17, 0.23, 0.35), vec3(0.11, 0.14, 0.22), smoothstep(0.0, 0.35, a)), vec3(0.04, 0.035, 0.07), smoothstep(0.35, 1.0, a));
        vec3 col = mix(day, nig, uNight);
        // as estrelas e o cintilar
        vec2 sp = floor(vUv * uRes);
        vec3 st = texture2D(tStars, vec2((sp.x + 0.5) / 256.0, 1.0 + (sp.y - uRes.y + 0.5) / 160.0)).rgb;
        float tw = 0.65 + 0.35 * sin(uT * 2.7 + h1(sp.x * 7.0 + sp.y * 131.0) * 40.0);
        col += st * tw * smoothstep(0.35, 1.0, uNight) * smoothstep(0.5, 3.0, m);
        // as chapadas no horizonte
        float cellW = 9.0;
        float id = floor(xm / cellW), fx = fract(xm / cellW);
        float hm = h1(id) > 0.45 ? (0.35 + h1(id + 7.0) * 0.6) * smoothstep(0.0, 0.08, fx) * smoothstep(1.0, 0.85 - h1(id + 3.0) * 0.4, fx) : 0.0;
        hm = max(hm, 0.12 + 0.12 * h1(floor(xm / 2.5)));
        vec3 mesa = mix(mix(vec3(0.78, 0.55, 0.50), vec3(0.62, 0.40, 0.42), uDusk), vec3(0.11, 0.12, 0.2), uNight);
        if (m < hm) col = mesa;
        // o vale: camadas de morros cada vez mais perto (mais escuras), na névoa
        if (m < 0.0) {
          col = mix(uFog, uFog * 0.8, clamp(-m / 8.0, 0.0, 1.0));
          for (int k = 1; k <= 3; k++) {
            float fk = float(k);
            float rid = -1.1 * fk + 0.35 * sin(xm * (0.21 + 0.07 * fk) + fk * 2.0) + 0.2 * sin(xm * 0.53 + fk);
            if (m < rid) col = mix(uFog, mix(vec3(0.55, 0.36, 0.32), vec3(0.06, 0.07, 0.12), uNight), 0.18 + 0.14 * fk);
          }
        }
        // o morro mais perto
        float rid1 = -0.9 + 0.3 * sin(xm * 0.37 + 1.0) + 0.15 * sin(xm * 0.9);
        if (m < rid1) col = mix(uFog, mix(vec3(0.55, 0.36, 0.32), vec3(0.06, 0.07, 0.12), uNight), 0.5) * mix(1.0, 0.8, 1.0 - uNight);
        gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
      }`,
    depthTest: false,
    depthWrite: false,
  });
  const _hz = new THREE.Vector3();
  // a cada quadro, depois de posicionar a câmera: onde o horizonte cai na tela
  function atualizar(cam: THREE.OrthographicCamera, alvo: THREE.Vector3, viewH: number, W: number, H: number, t: number, dusk: number, night: number) {
    const u = paraU(alvo.x, alvo.z);
    const hv = horizonteV;
    _hz.set((u - hv) * Math.SQRT1_2, 0, (-u - hv) * Math.SQRT1_2).project(cam);
    const U = mat.uniforms;
    U.uHy.value = _hz.y;
    U.uMy.value = 2 / viewH;
    U.uMx.value = 2 / (viewH * (W / H));
    U.uU.value = u;
    U.uT.value = t;
    U.uRes.value.set(W, H);
    U.uDusk.value = dusk;
    U.uNight.value = night;
  }
  return { mat, atualizar };
}
