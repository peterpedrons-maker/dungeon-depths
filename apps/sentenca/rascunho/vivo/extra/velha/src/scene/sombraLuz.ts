// A LUZ E A SOMBRA DA S9 DO CAPÍTULO 6, NA PLACA DE VÍDEO (docs/cap6/puzzles.md §10): a mesma conta de sombraRegra.js, ponto a ponto, com os mesmos números. Os
// três desenhos que dependem dela: a sombra no chão e nas faixas da parede (`vestir`), e a cal, que só aparece onde nenhum fogo chega (`cal`).
// Graybox: a cor e o grão são do cenógrafo; a conta não muda.
import * as THREE from 'three';
import { FOG_PARS, fogFade, share, withFog } from './fx';
import { CAL_COLOR } from './cal';
import { CORPO, type Luzes } from './sombraRegra';

const NF = 6;
const NB = 12;
export class Sombra9 {
  readonly fogos = { value: Array.from({ length: NF }, () => new THREE.Vector3(0, 0, 0)) }; // x, z, quanto arde (0 a 1)
  readonly caixas = { value: Array.from({ length: NB }, () => new THREE.Vector4(99, 99, 99, 99)) };
  readonly corpo = { value: new THREE.Vector3(0, 0, 0) };
  readonly forca = { value: 1 }; // (no escuro da Casa, a sombra é tudo)
  readonly origem = { value: new THREE.Vector3() }; // o 0 da sala no mundo (as salas do capítulo 6 não giram)
  poe(fogos: number[][], L: Luzes) {
    // (`fogos` = todos, com a força de cada um; `L`, o que tapa)
    this.fogos.value.forEach((v, i) => (fogos[i] ? v.set(fogos[i][0], fogos[i][1], fogos[i][2]) : v.set(0, 0, 0)));
    this.caixas.value.forEach((v, i) => (L.caixas[i] ? v.fromArray(L.caixas[i]) : v.set(99, 99, 99, 99)));
    this.corpo.value.set(L.corpo?.[0] ?? 0, L.corpo?.[1] ?? 0, L.corpo ? 1 : 0);
  }
  private static PARS = /* glsl */ `
    ${FOG_PARS}
    uniform vec3 uF[${NF}]; uniform vec4 uB[${NB}]; uniform vec3 uQ; uniform float uK;
    varying vec3 vL; varying vec2 vU; varying float vD;
    bool tapa9(vec4 r, vec2 a, vec2 d){
      vec2 e = vec2(abs(d.x) < 1e-5 ? 1e-5 : d.x, abs(d.y) < 1e-5 ? 1e-5 : d.y);
      vec2 u = (r.xy - a) / e, v = (r.zw - a) / e;
      vec2 lo = min(u, v), hi = max(u, v);
      return max(max(lo.x, lo.y), 0.0) <= min(min(hi.x, hi.y), 1.0);
    }
    // x = a luz que chega; y = a que chegaria sem nada na frente
    vec2 luz9(vec2 p){
      vec2 s = vec2(0.0);
      for (int i = 0; i < ${NF}; i++) {
        if (uF[i].z < 0.02) continue;
        vec2 a = uF[i].xy, d = p - a;
        float k = uF[i].z / (1.0 + 0.05 * dot(d, d));
        s.y += k;
        bool t = false;
        for (int j = 0; j < ${NB}; j++) if (tapa9(uB[j], a, d)) { t = true; break; }
        if (!t && uQ.z > 0.5) { float u = clamp(dot(uQ.xy - a, d) / max(dot(d, d), 1e-4), 0.0, 1.0); t = distance(uQ.xy, a + d * u) < ${CORPO.toFixed(2)}; }
        if (!t) s.x += k;
      }
      return s;
    }
    vec2 grao9(vec2 p){ return (floor(p / 0.03) + 0.5) * 0.03; }`;
  private static VERT = /* glsl */ `
    uniform vec3 uO; varying vec3 vL; varying vec2 vU; varying float vD;
    void main(){ vL = (modelMatrix * vec4(position, 1.0)).xyz - uO; vU = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
  private faz(frag: string, u: Record<string, THREE.IUniform>, o: THREE.ShaderMaterialParameters) {
    const m = new THREE.ShaderMaterial({
      uniforms: withFog(u),
      vertexShader: Sombra9.VERT,
      fragmentShader: `${Sombra9.PARS}\n${frag}`,
      transparent: true,
      depthWrite: false,
      fog: true,
      ...o,
    });
    Object.assign(m.uniforms, { uF: this.fogos, uB: this.caixas, uQ: this.corpo, uK: this.forca, uO: this.origem });
    ((globalThis as any).__velha ??= []).push(m);
    return share(m);
  }
  // a sombra deitada por cima de uma superfície (o chão, a faixa da parede)
  sobre(forca: number) {
    return this.faz(
      /* glsl */ `void main(){ vec2 s = luz9(grao9(vL.xz)); float a = ${forca.toFixed(2)} * (1.0 - s.x / max(s.y, 0.05)) * ${fogFade('vD')}; if (a < 0.01) discard; gl_FragColor = vec4(0.015, 0.015, 0.02, a); }`,
      {},
      { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 },
    );
  }
  // a cal: onde nenhum fogo chega. `mapa` = o desenho (a palavra talhada); sem ele, a malha inteira
  cal(mapa: THREE.Texture | null) {
    return this.faz(
      /* glsl */ `uniform vec3 uCor; ${mapa ? 'uniform sampler2D uMapa;' : ''}
      void main(){
        ${mapa ? 'vec4 m = texture2D(uMapa, vU); float a = m.a * step(0.42, dot(m.rgb, vec3(0.34))); // (só o risco claro; o sulco em volta, não)' : 'float a = 1.0;'}
        if (a < 0.35 || luz9(vL.xz).x > 0.004) discard;
        gl_FragColor = vec4(uCor * 1.9 * ${fogFade('vD')} * uK, 1.0); // (o tom é do cenógrafo; tem de se ler a 10 m)
      }`,
      { uCor: { value: CAL_COLOR.clone() }, ...(mapa ? { uMapa: { value: mapa } } : {}) },
      { transparent: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 },
    );
  }
}
