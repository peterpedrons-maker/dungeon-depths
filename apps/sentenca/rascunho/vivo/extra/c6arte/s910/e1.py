import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
R=B+'rooms/'
ed(R+'c6arte.ts',[
("  luz?: number; // quanto as luzes de verdade contam\n","  luz?: number; // quanto as luzes de verdade contam (0 = nem se calculam)\n  lisa?: boolean; // a luz não vai em degraus (onde a sombra tem de ter a beira certa)\n"),
("          e6 = mix(degrau6(","          ${o.lisa ? '' : 'e6 = mix(degrau6('}".replace("'e6 = mix(degrau6('","`e6 = mix(degrau6(") ) if False else ("          e6 = mix(degrau6(e6, 0.5 * (ru6(q6 * vec2(6.0, 3.2)) - 0.5) + 0.3 * (ru6(q6 * 21.0) - 0.5)), e6, lis6 * 0.85);","          ${o.lisa ? 'e6 *= 0.93 + 0.14 * ru6(q6 * vec2(6.0, 3.2));' : 'e6 = mix(degrau6(e6, 0.5 * (ru6(q6 * vec2(6.0, 3.2)) - 0.5) + 0.3 * (ru6(q6 * 21.0) - 0.5)), e6, lis6 * 0.85);'}"),
("  m.customProgramCacheKey = () => `pedra6|","  // (sem as luzes de verdade: o laço delas e os mapas de sombra saem da conta)\n  if (o.luz === 0) {\n    const com = m.onBeforeCompile;\n    m.onBeforeCompile = (sh: Sh, r) => {\n      com.call(m, sh, r);\n      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '');\n    };\n  }\n  m.customProgramCacheKey = () => `pedra6|"),
])
ed(B+'sombraLuz.ts',[
("// Graybox: a cor e o grão são do cenógrafo; a conta não muda.\n","// A LUZ DOS FOGOS na pedra (`NA_PEDRA`, para o `extra` da Luz6) é a mesma conta: não há outra sombra na sala, e nenhuma luz de verdade a desmente (docs/cap6/arte.md).\n// O custo: cada ponto só percorre os fogos que ardem e o que tapa agora (`uNf`, `uNb`), e nem isso onde a face está de costas para o fogo.\n"),
("  readonly forca = { value: 1 };","  readonly quantos = { value: new THREE.Vector2(0, 0) }; // quantos fogos ardem, quantas caixas há\n  readonly vivo = { value: new Float32Array(NF).fill(1) }; // (a chama respira: só a força da luz, nunca a sombra)\n  readonly forca = { value: 1 };"),
("    // (`fogos` = todos, com a força de cada um; `L`, o que tapa)\n    this.fogos.value.forEach((v, i) => (fogos[i] ? v.set(fogos[i][0], fogos[i][1], fogos[i][2]) : v.set(0, 0, 0)));\n","    // (`fogos` = todos, com a força de cada um; `L`, o que tapa)\n    let n = 0;\n    fogos.forEach((f, i) => {\n      if (f[2] < 0.02) return;\n      this.vivo.value[n] = 1 + 0.035 * Math.sin(t * 6.1 + i * 2.1) + 0.025 * Math.sin(t * 10.7 + i * 4.7);\n      this.fogos.value[n++].set(f[0], f[1], f[2]);\n    });\n    this.quantos.value.set(n, L.caixas.length);\n"),
("  poe(fogos: number[][], L: Luzes) {","  poe(fogos: number[][], L: Luzes, t = 0) {"),
("    this.corpo.value.set(","    this.corpo.value.set("),
])
s=open(B+'sombraLuz.ts').read()
a=s.index("    uniform vec3 uF["); b=s.index("    varying vec3 vL; varying vec2 vU; varying float vD;\n    bool tapa9")
s=s[:a]+"    varying vec3 vL; varying vec2 vU; varying float vD; uniform float uK;\n    ${Sombra9.CONTA}\n"+s[b+len("    varying vec3 vL; varying vec2 vU; varying float vD;\n"):]
# tirar tapa9 + luz9 + grao9 do PARS e pô-los em CONTA
a=s.index("    bool tapa9(vec4 r"); b=s.index("`;\n  private static VERT")
s=s[:a].rstrip(' ')+s[b:]
CONTA='''  // a conta: `luz9(p)` = a luz que chega ao ponto p (x, z), e a que chegaria sem nada na frente
  static readonly CONTA = /* glsl */ `
    uniform vec3 uF[${NF}]; uniform vec4 uB[${NB}]; uniform vec3 uQ; uniform vec2 uNb;
    bool tapa9(vec4 r, vec2 a, vec2 d, out float t0){
      vec2 e = vec2(abs(d.x) < 1e-5 ? 1e-5 : d.x, abs(d.y) < 1e-5 ? 1e-5 : d.y);
      vec2 u = (r.xy - a) / e, v = (r.zw - a) / e;
      vec2 lo = min(u, v), hi = max(u, v);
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
        for (int j = 0; j < nb; j++) if (tapa9(uB[j], a, d, t0)) { t = true; break; }
        if (!t && uQ.z > 0.5) t = distance(uQ.xy, a + d * corpo9(a, d)) < ${CORPO.toFixed(2)};
        if (!t) s.x += k;
      }
      return s;
    }
    vec2 grao9(vec2 p){ return (floor(p / 0.03) + 0.5) * 0.03; }`;
  // na pedra da sala: `fogo9(P, N)` = a luz dos fogos num ponto da pedra (x), e se algum o alcança (y). Até 2,6 m é a conta de cima, sem altura; dali para o alto, a sombra
  // sobe como sobe de uma chama a 1,35 m (o que tapa tem a altura \\`uH\\`)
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
        for (int j = 0; j < nb; j++) if (tapa9(uB[j], a, d, t0) && (P.y < 2.6 || 1.35 + (P.y - 1.35) * t0 < uH[j])) { t = true; break; }
        if (!t && uQ.z > 0.5) { float u = corpo9(a, d); t = distance(uQ.xy, a + d * u) < ${CORPO.toFixed(2)} && (P.y < 2.6 || 1.35 + (P.y - 1.35) * u < 2.6); }
        if (t) continue;
        float q = dot(l, l);
        s += vec2(uVi[i] * uF[i].z * (0.38 + 0.62 * c / sqrt(q)) / (1.0 + 0.17 * q), uF[i].z);
      }
      return s;
    }`;
  naPedra() {
    return { uF: this.fogos, uB: this.caixas, uQ: this.corpo, uNb: this.quantos, uVi: this.vivo, uH: this.alturas };
  }
'''
i=s.index("  private static PARS"); s=s[:i]+CONTA.lstrip('\n')+s[i:]
s=s.replace("\\`uH\\`","`uH`")
s=s.replace("Object.assign(m.uniforms, { uF: this.fogos, uB: this.caixas, uQ: this.corpo, uK: this.forca, uO: this.origem });","Object.assign(m.uniforms, { uF: this.fogos, uB: this.caixas, uQ: this.corpo, uNb: this.quantos, uK: this.forca, uO: this.origem });")
s=s.replace("  readonly corpo = {","  readonly alturas = { value: new Float32Array(NB).fill(2.6) }; // (a sala diz a altura do que tapa, na ordem das caixas; menos de 2,6 conta como 2,6)\n  readonly corpo = {")
s=s.replace("const NB = 12;","const NB = 8;")
open(B+'sombraLuz.ts','w').write(s)
