// A LUZ E A SOMBRA DA S9 DO CAPÍTULO 6, NA PLACA DE VÍDEO (docs/cap6/puzzles.md §10): a mesma conta de sombraRegra.js, ponto a ponto, com os mesmos números. Os
// dois desenhos que dependem dela: a luz dos fogos na pedra, e a cal, que só aparece onde nenhum fogo chega (`cal`).
// A LUZ DOS FOGOS na pedra (`NA_PEDRA`, para o `extra` da Luz6) é a mesma conta: não há outra sombra na sala, e nenhuma luz de verdade a desmente (docs/cap6/arte.md).
// O custo: cada ponto só percorre os fogos que ardem e o que tapa agora (`uNf`, `uNb`), e nem isso onde a face está de costas para o fogo.
import * as THREE from 'three';
import { FOG_PARS, fogFade, share, withFog } from './fx';
import { CORPO, type Luzes } from './sombraRegra';

const NF = 6;
const NB = 8;
const FOLGA = 0.005; // (só na pedra: o que tapa conta meio centímetro mais. Fecha o risco de 3 cm que passava entre dois biombos para o vão da porta; a cal e a regra não mudam)
export class Sombra9 {
  readonly fogos = { value: Array.from({ length: NF }, () => new THREE.Vector3(0, 0, 0)) }; // x, z, quanto arde (0 a 1)
  readonly caixas = { value: Array.from({ length: NB }, () => new THREE.Vector4(99, 99, 99, 99)) };
  readonly naPedraCaixas = { value: Array.from({ length: NB }, () => new THREE.Vector4(99, 99, 99, 99)) }; // (as mesmas, com a folga)
  readonly alturas = { value: new Float32Array(NB).fill(2.6) }; // (a sala diz a altura do que tapa, na ordem das caixas; menos de 2,6 conta como 2,6)
  readonly corpo = { value: new THREE.Vector3(0, 0, 0) };
  readonly quantos = { value: new THREE.Vector2(0, 0) }; // quantos fogos ardem, quantas caixas há
  readonly vivo = { value: new Float32Array(NF).fill(1) }; // (a chama respira: só a força da luz, nunca a sombra)
  readonly forca = { value: 1 }; // (no escuro da Casa, a sombra é tudo)
  readonly origem = { value: new THREE.Vector3() }; // o 0 da sala no mundo (as salas do capítulo 6 não giram)
  poe(fogos: number[][], L: Luzes, t = 0) {
    // (`fogos` = todos, com a força de cada um; `L`, o que tapa)
    let n = 0;
    fogos.forEach((f, i) => {
      if (f[2] < 0.02) return;
      this.vivo.value[n] = 1 + 0.035 * Math.sin(t * 6.1 + i * 2.1) + 0.025 * Math.sin(t * 10.7 + i * 4.7);
      this.fogos.value[n++].set(f[0], f[1], f[2]);
    });
    this.quantos.value.set(n, L.caixas.length);
    this.caixas.value.forEach((v, i) => {
      if (L.caixas[i]) v.fromArray(L.caixas[i]);
      else v.set(99, 99, 99, 99);
      this.naPedraCaixas.value[i].set(v.x - FOLGA, v.y - FOLGA, v.z + FOLGA, v.w + FOLGA);
    });
    this.corpo.value.set(L.corpo?.[0] ?? 0, L.corpo?.[1] ?? 0, L.corpo ? 1 : 0);
  }
  // a conta: `luz9(p)` = a luz que chega ao ponto p (x, z), e a que chegaria sem nada na frente
  static readonly CONTA = /* glsl */ `
    uniform vec3 uF[${NF}]; uniform vec4 uB[${NB}]; uniform vec3 uQ; uniform vec2 uNb;
    // (a divisão é uma só por fogo; o resto são contas de somar e multiplicar)
    vec4 inv9(vec2 d){ return (1.0 / vec2(abs(d.x) < 1e-5 ? 1e-5 : d.x, abs(d.y) < 1e-5 ? 1e-5 : d.y)).xyxy; }
    bool tapa9(vec4 r, vec4 a, vec4 v, out float t0){
      vec4 w = (r - a) * v;
      vec2 lo = min(w.xy, w.zw), hi = max(w.xy, w.zw);
      t0 = max(max(lo.x, lo.y), 0.0);
      return t0 <= min(min(hi.x, hi.y), 1.0);
    }
    float corpo9(vec2 a, vec2 d){ return clamp(dot(uQ.xy - a, d) / max(dot(d, d), 1e-4), 0.0, 1.0); }
    vec2 luz9(vec2 p){
      vec2 s = vec2(0.0);
      int nf = int(uNb.x), nb = int(uNb.y);
      for (int i = 0; i < nf; i++) {
        vec2 a = uF[i].xy, d = p - a;
        float k = uF[i].z / (1.0 + 0.05 * dot(d, d));
        s.y += k;
        bool t = false;
        float t0;
        vec4 aa = a.xyxy, v = inv9(d);
        for (int j = 0; j < nb; j++) if (tapa9(uB[j], aa, v, t0)) { t = true; break; }
        if (!t && uQ.z > 0.5) t = distance(uQ.xy, a + d * corpo9(a, d)) < ${CORPO.toFixed(2)};
        if (!t) s.x += k;
      }
      return s;
    }
    vec2 grao9(vec2 p){ return (floor(p / 0.03) + 0.5) * 0.03; }`;
  // na pedra da sala: `fogo9(P, N)` = a luz dos fogos num ponto da pedra (x), e se algum o alcança (y). Até 2,6 m é a conta de cima, sem altura; dali para o alto, a sombra
  // sobe como sobe de uma chama a 1,35 m (o que tapa tem a altura `uH`)
  static readonly NA_PEDRA = /* glsl */ `
    ${Sombra9.CONTA}
    uniform float uVi[${NF}]; uniform float uH[${NB}];
    vec2 fogo9(vec3 P, vec3 N){
      vec2 s = vec2(0.0);
      vec2 p = grao9(P.xz) + N.xz * 0.05;
      int nf = int(uNb.x), nb = int(uNb.y);
      for (int i = 0; i < nf; i++) {
        vec3 l = vec3(uF[i].x - P.x, 1.35 - P.y, uF[i].y - P.z);
        float c = dot(N, l);
        if (c < 0.0) continue;
        vec2 a = uF[i].xy, d = p - a;
        bool t = false;
        float t0;
        vec4 aa = a.xyxy, v = inv9(d);
        for (int j = 0; j < nb; j++) if (tapa9(uB[j], aa, v, t0) && (P.y < 2.6 || 1.35 + (P.y - 1.35) * t0 < uH[j])) { t = true; break; }
        if (!t && uQ.z > 0.5) { float u = corpo9(a, d); t = distance(uQ.xy, a + d * u) < ${CORPO.toFixed(2)} && (P.y < 2.6 || 1.35 + (P.y - 1.35) * u < 2.6); }
        if (t) continue;
        float q = dot(l, l);
        s += vec2(uVi[i] * uF[i].z * (0.38 + 0.62 * c / sqrt(q)) / (1.0 + 0.3 * q), uF[i].z);
      }
      return s;
    }`;
  naPedra() {
    return { uF: this.fogos, uB: this.naPedraCaixas, uQ: this.corpo, uNb: this.quantos, uVi: this.vivo, uH: this.alturas };
  }
  private static PARS = /* glsl */ `
    ${FOG_PARS}
    varying vec3 vL; varying vec2 vU; varying float vD; uniform float uK;
    ${Sombra9.CONTA}
`;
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
    Object.assign(m.uniforms, { uF: this.fogos, uB: this.caixas, uQ: this.corpo, uNb: this.quantos, uK: this.forca, uO: this.origem });
    return share(m);
  }
  // a cal: onde nenhum fogo chega. `mapa` = o desenho (a palavra talhada); sem ele, a malha inteira
  cal(mapa: THREE.Texture | null) {
    return this.faz(
      /* glsl */ `uniform vec3 uCor; ${mapa ? 'uniform sampler2D uMapa;' : ''}
      void main(){
        ${mapa ? 'vec4 m = texture2D(uMapa, vU); float a = m.a * step(0.42, dot(m.rgb, vec3(0.34))); // (só o risco claro; o sulco em volta, não)' : 'float a = 1.0;'}
        if (a < 0.35 || luz9(vL.xz).x > 0.004) discard;
        gl_FragColor = vec4(uCor * ${fogFade('vD')} * uK, 1.0);
      }`,
      { uCor: { value: new THREE.Color('#7fffb0').multiplyScalar(0.92) }, // (a cal da paleta do capítulo 6, exata: a de sempre, mais amarela, caía aqui no dourado, que é da escrita acesa)
        ...(mapa ? { uMapa: { value: mapa } } : {}) },
      { transparent: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 },
    );
  }
}
