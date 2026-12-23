// A CIDADE VISTA DE CIMA, PELA LAJE PARTIDA DA s6 (cenógrafo, DESIGN.md §251): o «fundo pintado» até a s10 existir. Não é uma pintura num plano:
// é UM plano na boca do buraco (a 0,7 m, embaixo da espessura da laje) com um shader que TRAÇA a vista de verdade, raio a raio, no lugar certo do
// mundo: a garganta de rocha que alarga embaixo da laje (3 m, até o teto do salão da praça), e lá embaixo, a 25 m do chão da oficina, a PRAÇA da
// s10 como a planta a desenha (docs/cap4/planta.md; tools/planta/planta_cap4.py, CID_PRACA): o salão de 19 × 32 m, as casas encostadas nas
// paredes dele (as quadras, os terraços da escada das fachadas no norte, as fachadas talhadas na rocha), as JANELAS ACESAS (o quente: a única luz
// quente da sala sobe daqui), as poças de luz das portas, o CANAL (o rio que entra pelo arco do oeste e vira para o sul, pela rua: o líquido que
// brilha, no mesmo verde-cobre da queda da s5), a MESA DE LANCE embaixo do furo F e o fio de luz dele, e uns ECOS pequenos indo e vindo.
// Por que traçado: a névoa da sala apaga o que passa de ~12 m e a câmera acaba em 40 m; um plano pintado a 25 m sumia, e a 7 m lia como uma
// maquete logo embaixo do chão. Traçado, a perspectiva, a paralaxe (andar pela beira muda o que se vê) e a névoa do ar da cidade são os de 25 m,
// sem nada a 25 m de verdade: um desenho só, umas 30 caixas testadas por pixel, e só onde a boca está na tela.
// As coordenadas: as do plano (o meio da boca, y 0 = o chão da oficina). O salão, as casas e o furo vêm da planta (o mundo menos a boca).
import * as THREE from 'three';
import { fxClock, fxDim } from './fx';

export interface FundoCidade {
  mesh: THREE.Mesh;
}

// o salão da praça (relativo ao meio da boca): x de -9,25 a 9,75, z de -12,25 a 19,75 (CID_PRACA menos a boca, (32,25; -13,75) no mundo);
// o teto dele a -3 (o chão da oficina a -67, o teto da praça a -70), o chão a -25 (-92)
const SALAO = { x0: -9.25, z0: -12.25, x1: 9.75, z1: 19.75, teto: -3, chao: -25 };
const FURO: [number, number] = [-6.25, -3.75]; // o furo F (26; -17,5) no mundo: a mesa de lance embaixo dele

// AS CASAS: [x0, z0, x1, z1, altura]. Encostadas nas paredes do salão, com o meio livre (a praça); o norte sobe em terraços (a escada das fachadas,
// do balcão da s9 à praça); o oeste abre no arco do rio (z -2 a 1,5) e no lugar da mesa; o sul abre na rua do canal (x -2,25 a 7,75)
const CASAS: [number, number, number, number, number][] = [
  // o norte
  [-9.25, -12.25, -6.1, -9.3, 9.0],
  [-5.9, -12.25, -2.7, -9.9, 6.5],
  [-2.5, -12.25, 0.2, -9.6, 11.5],
  [0.4, -12.25, 3.2, -10.4, 14.0], // (os terraços)
  [0.4, -10.4, 3.2, -8.5, 9.5],
  [0.4, -8.5, 3.2, -6.6, 4.8],
  [3.4, -12.25, 6.4, -9.4, 8.0],
  [6.6, -12.25, 9.75, -9.8, 10.5],
  // o leste
  [7.2, -9.3, 9.75, -5.6, 7.0],
  [7.0, -5.4, 9.75, -1.0, 9.5],
  [7.3, -0.8, 9.75, 3.6, 6.0],
  [7.0, 3.8, 9.75, 8.2, 8.5],
  [7.4, 8.4, 9.75, 12.5, 6.5],
  // o oeste (o vão da mesa e o arco do rio)
  [-9.25, -9.1, -7.5, -6.3, 8.0],
  [-9.25, 1.6, -7.6, 5.2, 6.0],
  [-9.25, 5.4, -7.3, 9.6, 9.0],
  // o sul (dos dois lados da rua)
  [-9.25, 13.5, -2.5, 19.75, 8.0],
  [7.75, 13.5, 9.75, 19.75, 7.0],
];
// o canal: do arco (oeste) para o leste, em z -0,25, e para o sul em x 2,5, pela rua (largura 2 m, a água 0,6 m abaixo da praça)
const CANAL = { z: -0.25, x: 2.5, meia: 1.0, fundo: 0.6 };

const VERT = /* glsl */ `
  varying vec3 vP;
  void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const N = CASAS.length;
const FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uCam; uniform float uT; uniform float uDim;
  uniform vec4 uCa[${N}]; uniform vec2 uCb[${N}];
  varying vec3 vP;
  const vec2 MEIA = vec2(1.75);          // a boca (3,5 × 3,5 m)
  const float Y_LAJE = -0.7;             // o pé da laje (o plano)
  const float ABRE = 2.4;                // a garganta alarga 2,4 m por metro de descida (o teto da praça caiu em volta da laje)
  const vec4 SAL = vec4(${SALAO.x0.toFixed(2)}, ${SALAO.z0.toFixed(2)}, ${SALAO.x1.toFixed(2)}, ${SALAO.z1.toFixed(2)});
  const float TETO = ${SALAO.teto.toFixed(2)};
  const float CHAO = ${SALAO.chao.toFixed(2)};
  const vec2 FURO = vec2(${FURO[0].toFixed(2)}, ${FURO[1].toFixed(2)});
  const vec3 QUENTE = vec3(1.0, 0.70, 0.36);
  const vec3 QUENTE2 = vec3(1.0, 0.56, 0.24);
  const vec3 AR = vec3(0.055, 0.035, 0.024);  // o ar da cidade (fumaça morna, escura: a cidade é escuro com pontos de luz)
  const vec3 FRIO = vec3(0.45, 0.92, 0.66);  // o líquido que brilha (o canal)
  const vec3 CEU = vec3(0.78, 0.88, 0.86);   // o fio do furo
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
  // a luz morna da cidade num ponto: as poças das portas (cada casa tem a sua, na frente que dá para a praça) e o calor que sobe do chão
  float poca(vec3 p){
    float L = 0.0;
    for (int i = 0; i < ${N}; i++){
      vec4 c = uCa[i];
      vec2 m = 0.5 * (c.xy + c.zw);
      // a frente da casa: o lado que olha para o meio da praça
      vec2 d = vec2(0.25, 3.0) - m;
      vec2 porta = abs(d.x) > abs(d.y) ? vec2(d.x > 0.0 ? c.z + 0.8 : c.x - 0.8, m.y) : vec2(m.x, d.y > 0.0 ? c.w + 0.8 : c.y - 0.8);
      float k = 0.55 + 0.6 * fract(uCb[i].y * 7.3);
      vec2 q = p.xz - porta;
      L += k * exp(-dot(q, q) / 2.2) * exp(-max(p.y - CHAO, 0.0) / 2.2);
    }
    return L;
  }
  // as janelas de uma fachada (u ao longo dela, v a altura acima do chão da praça); s = a semente da casa; devolve a luz (0 = parede)
  vec3 janela(float u, float v, float s, float base, bool porta, float uMeio){
    if (porta && v < 1.9 && abs(u - uMeio) < 0.42) return QUENTE2 * 1.35;
    float andar = floor(v / 2.8);
    float fv = v - andar * 2.8;
    if (andar < 0.5 || fv < 1.15 || fv > 2.2) return vec3(0.0);
    float col = floor((u + s * 3.1) / 1.7);
    float fu = (u + s * 3.1) - col * 1.7;
    if (fu < 0.55 || fu > 1.2) return vec3(0.0);
    float r = h1(vec2(col, andar) + s * 13.7);
    if (r < base) return vec3(0.025, 0.018, 0.012); // (apagada: o vão escuro)
    float tr = 1.0 + 0.07 * sin(uT * (1.3 + r * 2.0) + r * 40.0);
    return mix(QUENTE, QUENTE2, fract(r * 9.1)) * (0.8 + 0.5 * fract(r * 17.3)) * tr;
  }
  void main(){
    vec3 rd = normalize(vP - uCam);
    if (rd.y > -0.002) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
    vec3 ro = uCam + rd * ((Y_LAJE - uCam.y) / rd.y); // (o raio começa no pé da laje; o plano fica mais embaixo, para o estrado parado aparecer na frente)
    // ── 1. A GARGANTA embaixo da laje: alarga para baixo; a borda de baixo (o teto do salão) quebrada ──
    float tB = (TETO - ro.y) / rd.y;
    vec3 pb = ro + rd * tB;
    tB = (TETO + 1.3 * (vn(pb.xz * 0.55) - 0.5) + 0.5 * (vn(pb.xz * 2.1) - 0.5) - ro.y) / rd.y;
    float tW = 1e9; vec3 nW = vec3(0.0);
    for (int k = 0; k < 4; k++){
      float s = k < 2 ? 1.0 : -1.0;
      bool ex = k == 0 || k == 2;
      float o = ex ? ro.x : ro.z;
      float d = ex ? rd.x : rd.z;
      float den = s * d + ABRE * rd.y;
      if (den > 1e-4){
        float t = (MEIA.x - s * o) / den;
        if (t < tW){ tW = t; nW = ex ? vec3(-s, -ABRE, 0.0) : vec3(0.0, -ABRE, -s); }
      }
    }
    vec3 col;
    if (tW < tB){
      // a rocha da garganta: as camadas, mais quente embaixo (a cidade a acende), quase preta em cima
      vec3 p = ro + rd * tW;
      float k = clamp((Y_LAJE - p.y) / (Y_LAJE - TETO), 0.0, 1.0);
      float est = vn(vec2(p.y * 5.0, (p.x + p.z) * 0.8));
      float g = vn((p.xz + p.y) * 3.0);
      vec3 pedra = mix(vec3(0.07, 0.06, 0.05), vec3(0.16, 0.13, 0.10), est) * (0.75 + 0.5 * g);
      col = pedra * (0.25 + 2.6 * k * k) + QUENTE2 * 0.08 * k * k * k;
      gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)) * uDim, 1.0);
      return;
    }
    // ── 2. O SALÃO DA PRAÇA ──
    vec3 p0 = ro + rd * tB;
    float tF = (CHAO - p0.y) / rd.y;
    float tx = rd.x > 0.0 ? (SAL.z - p0.x) / rd.x : (SAL.x - p0.x) / rd.x;
    float tz = rd.z > 0.0 ? (SAL.w - p0.z) / rd.z : (SAL.y - p0.z) / rd.z;
    float tP = min(tF, min(tx, tz)); // a parede do salão ou o chão
    int tipo = tF <= min(tx, tz) ? 0 : 1; // 0 chão, 1 parede do salão, 2 casa, 3 mesa
    vec3 nH = vec3(0.0);
    float sH = 0.0;
    vec4 cH = vec4(0.0);
    // as casas
    for (int i = 0; i < ${N}; i++){
      vec4 c = uCa[i];
      vec3 bmin = vec3(c.x, CHAO, c.y);
      vec3 bmax = vec3(c.z, CHAO + uCb[i].x, c.w);
      vec3 inv = 1.0 / rd;
      vec3 t0 = (bmin - p0) * inv;
      vec3 t1 = (bmax - p0) * inv;
      vec3 tn = min(t0, t1);
      vec3 tf = max(t0, t1);
      float a = max(max(tn.x, tn.y), tn.z);
      float b = min(min(tf.x, tf.y), tf.z);
      if (a < b && a > 0.0 && a < tP){
        tP = a; tipo = 2; sH = uCb[i].y; cH = c;
        nH = a == tn.x ? vec3(-sign(rd.x), 0.0, 0.0) : a == tn.y ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, -sign(rd.z));
      }
    }
    // a mesa de lance (a pedra clara, embaixo do furo)
    {
      vec3 bmin = vec3(FURO.x - 0.75, CHAO, FURO.y - 0.5);
      vec3 bmax = vec3(FURO.x + 0.75, CHAO + 0.95, FURO.y + 0.5);
      vec3 inv = 1.0 / rd;
      vec3 tn = min((bmin - p0) * inv, (bmax - p0) * inv);
      vec3 tf = max((bmin - p0) * inv, (bmax - p0) * inv);
      float a = max(max(tn.x, tn.y), tn.z);
      float b = min(min(tf.x, tf.y), tf.z);
      if (a < b && a > 0.0 && a < tP){ tP = a; tipo = 3; nH = a == tn.y ? vec3(0.0, 1.0, 0.0) : vec3(0.3, 0.0, 0.3); }
    }
    vec3 p = p0 + rd * tP;
    float dist = tB + tP;
    vec3 brilho = vec3(0.0); // o que brilha por si (janelas, portas, o canal): atravessa mais o ar
    float luz = poca(p);
    float frioMesa = exp(-dot(p.xz - FURO, p.xz - FURO) / 2.2);
    if (tipo == 0){
      // o chão da praça: as lajes de 1,2 m (as juntas escuras), o canal no chão
      vec2 q = p.xz / 1.2;
      vec2 f = abs(fract(q + vec2(0.5 * floor(q.y), 0.0)) - 0.5);
      float junta = step(0.45, max(f.x, f.y));
      vec3 laje = mix(vec3(0.20, 0.16, 0.12), vec3(0.27, 0.22, 0.17), h1(floor(q + vec2(0.5 * floor(q.y), 0.0))));
      laje *= 1.0 - 0.55 * junta;
      col = laje * (0.22 + 1.5 * luz) + QUENTE * 0.14 * luz * luz;
      col += CEU * 0.55 * frioMesa;
      bool noCanal = (abs(p.z - ${CANAL.z.toFixed(2)}) < ${CANAL.meia.toFixed(2)} && p.x < ${CANAL.x.toFixed(2)} + ${CANAL.meia.toFixed(2)}) || (abs(p.x - ${CANAL.x.toFixed(2)}) < ${CANAL.meia.toFixed(2)} && p.z > ${CANAL.z.toFixed(2)} - ${CANAL.meia.toFixed(2)});
      if (noCanal){
        // a água (um palmo abaixo): o verde-cobre que brilha, com o rastro das janelas e umas cristas que correm
        float corre = vn(vec2((p.x + p.z) * 2.0 - uT * 0.6, (p.x - p.z) * 0.7));
        col = mix(vec3(0.02, 0.07, 0.05), FRIO * 0.30, 0.35 + 0.5 * corre);
        brilho += FRIO * (0.16 + 0.3 * step(0.8, corre)) + QUENTE * 0.25 * luz * step(0.6, h1(floor(p.xz * 5.0) + floor(uT * 2.0)));
        // a beira do canal, de pedra clara
        float bx = min(abs(abs(p.z - ${CANAL.z.toFixed(2)}) - ${CANAL.meia.toFixed(2)}), abs(abs(p.x - ${CANAL.x.toFixed(2)}) - ${CANAL.meia.toFixed(2)}));
        if (bx < 0.14) col = vec3(0.30, 0.25, 0.19) * (0.15 + 1.4 * luz);
      }
    } else if (tipo == 1){
      // a parede do salão: a rocha com as fachadas talhadas nela (as janelas menos juntas, até 15 m); o arco do rio no oeste; a rua no sul
      float v = p.y - CHAO;
      bool oeste = tx < tz && rd.x < 0.0;
      bool sul = tz < tx && rd.z > 0.0;
      float u = (tx < tz) ? p.z : p.x;
      // a rocha (escura, em camadas) e, talhadas nela, as FACHADAS: uma por trecho de 3 a 6 m, a face lavrada mais clara até a altura dela, as
      // janelas em fileiras (menos acesas no alto), a porta no pé; em cima da fachada, a rocha crua
      float camada = vn(vec2(u * 0.35, v * 1.6)) * 0.6 + 0.4 * step(0.5, fract(v * 0.9 + vn(vec2(u * 0.2, 3.0)) * 0.6));
      col = mix(vec3(0.045, 0.036, 0.03), vec3(0.09, 0.07, 0.055), camada);
      float fc = floor(u / 4.6 + (oeste ? 0.3 : 0.0));
      float sf = h1(vec2(fc, oeste ? 3.0 : sul ? 5.0 : 7.0));
      float alto = 7.0 + 11.0 * sf;
      float fu = u - fc * 4.6;
      if (v < alto && fu > 0.25 && fu < 4.35){
        float fiada = step(0.9, fract(v / 0.5)) * 0.3;
        col = mix(vec3(0.13, 0.10, 0.08), vec3(0.18, 0.14, 0.11), fract(sf * 7.0)) * (1.0 - fiada);
        if (fu < 0.4 || fu > 4.2 || v > alto - 0.15) col *= 0.2; // (o contorno da fachada)
        brilho += janela(u, v, sf * 9.0 + 2.0, 0.38 + 0.025 * v, true, fc * 4.6 + 2.3);
      }
      col *= 0.9 + 1.6 * luz + 0.9 * exp(-v / 4.0);
      if (oeste && abs(p.z - ${CANAL.z.toFixed(2)}) < 1.6 && v < 3.4 - 0.3 * pow(abs(p.z - ${CANAL.z.toFixed(2)}), 2.0)){
        col = mix(vec3(0.02, 0.05, 0.04), FRIO * 0.25, smoothstep(3.4, 0.0, v)); // o arco do rio: o escuro e a luz fria do abismo lá dentro
      }
      if (sul && p.x > -2.25 && p.x < 7.75){
        // a rua do canal indo para o sul: o fundo escuro com as janelas de longe, miúdas
        col = AR * 0.6;
        vec2 g = floor(vec2(p.x * 3.0, v * 2.6));
        if (v < 9.0 && h1(g + 0.37) > 0.93) brilho += QUENTE * 0.8;
      }
    } else if (tipo == 2){
      float v = p.y - CHAO;
      vec3 parede = mix(vec3(0.17, 0.13, 0.10), vec3(0.24, 0.19, 0.14), fract(sH * 3.7));
      if (nH.y > 0.5){
        // o telhado (o terraço plano das casas da Casa): escuro, a mureta clara na beirada, uns trastes
        float bx = min(min(p.x - cH.x, cH.z - p.x), min(p.z - cH.y, cH.w - p.z));
        col = vec3(0.11, 0.09, 0.075) * (0.7 + 0.5 * vn(p.xz * 2.0));
        if (bx < 0.22) col = parede * 0.95;
        col *= 0.55 + 0.9 * luz;
        if (bx < 0.05 + dist * 0.0025) col *= 0.15; // (o contorno: a beirada do telhado)
      } else {
        float u = abs(nH.x) > 0.5 ? p.z : p.x;
        float uMeio = abs(nH.x) > 0.5 ? 0.5 * (cH.y + cH.w) : 0.5 * (cH.x + cH.z);
        // a porta só na frente (a face que olha para o meio da praça)
        vec2 m = 0.5 * (cH.xy + cH.zw);
        vec2 d = vec2(0.25, 3.0) - m;
        vec3 nf = abs(d.x) > abs(d.y) ? vec3(sign(d.x), 0.0, 0.0) : vec3(0.0, 0.0, sign(d.y));
        bool frente = dot(nf, nH) > 0.5;
        float fiada = step(0.92, fract(v / 0.45)) * 0.35; // (as fiadas da cantaria)
        col = parede * (1.0 - fiada) * (0.85 + 1.5 * luz + 0.9 * exp(-v / 3.5)) * (abs(nH.x) > 0.5 ? 0.8 : 1.0);
        float ue = abs(nH.x) > 0.5 ? min(p.z - cH.y, cH.w - p.z) : min(p.x - cH.x, cH.z - p.x);
        if (ue < 0.05 + dist * 0.0025) col *= 0.15; // (o contorno: a quina da casa)
        brilho += janela(u, v, sH, frente ? 0.35 : 0.6, frente, uMeio);
      }
    } else {
      // a mesa de lance: a pedra clara no fio de luz
      col = vec3(0.42, 0.40, 0.36) * (0.35 + 1.3 * frioMesa) * (nH.y > 0.5 ? 1.0 : 0.6);
    }
    // ── 3. O QUE ESTÁ NO AR: os ecos andando na praça, o fio do furo F, o ar morno da cidade ──
    // os ecos: um vulto em pé (1,7 m) de pontos, cada um no seu vaivém
    for (int i = 0; i < 9; i++){
      float fi = float(i);
      vec2 A = vec2(-5.0 + 1.3 * fi, -6.5 + mod(fi * 3.7, 9.0));
      vec2 B = A + vec2(sin(fi * 2.3), cos(fi * 1.7)) * (3.0 + mod(fi, 3.0));
      float w = 0.5 + 0.5 * sin(uT * (0.16 + 0.03 * fi) + fi * 1.9);
      vec2 e = mix(A, B, w);
      if (fi > 6.5) e = FURO + vec2(1.3 * cos(fi), 1.1 * sin(fi)); // (dois parados perto da mesa)
      vec2 dxz = rd.xz;
      float L2 = dot(dxz, dxz);
      float t = dot(e - p0.xz, dxz) / L2;
      if (t > 0.0 && t < tP){
        vec2 c = p0.xz + dxz * t;
        float y = p0.y + rd.y * t - CHAO;
        float r = length(c - e);
        if (y > 0.0 && y < 1.7 && r < 0.22 - 0.05 * step(1.45, y)){
          float pt = h1(floor(gl_FragCoord.xy) + floor(uT * 6.0) + fi);
          if (pt > 0.45) brilho += vec3(0.86, 0.86, 0.78) * (0.55 + 0.6 * pt);
        }
      }
    }
    // o fio de luz do furo F: o cilindro claro de cima até a mesa, com a poeira dentro
    {
      vec2 dxz = rd.xz;
      float L2 = max(dot(dxz, dxz), 1e-5);
      float t = dot(FURO - p0.xz, dxz) / L2;
      if (t > 0.0 && t < tP){
        float d = length(p0.xz + dxz * t - FURO);
        float y = p0.y + rd.y * t;
        if (d < 0.75 && y > CHAO && y < TETO){
          float corda = sqrt(max(0.0, 0.5625 - d * d));
          brilho += CEU * 0.22 * corda * (0.6 + 0.4 * smoothstep(TETO, CHAO, y));
          if (h1(floor(gl_FragCoord.xy * 0.5) + floor(uT * 1.5)) > 0.985) brilho += CEU * 0.5;
        }
      }
    }
    float ar = 1.0 - exp(-dist * 0.035);
    col = mix(col, AR, ar * 0.65) + brilho * exp(-dist * 0.012);
    // (as cores acima são as da tela, sRGB; o motor espera linear e converte na saída)
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)) * uDim, 1.0);
  }`;

// o plano embaixo da boca da laje: `cx, cz` = o meio da boca (local da sala), `w, d` = o tamanho do plano (maior que a boca: os raios oblíquos que
// passam por ela o alcançam), `y` = a altura dele (abaixo do pé da laje, -0,7: o que pende entre os dois, o estrado, fica na frente)
export function fundoCidade(o: { cx: number; cz: number; w: number; d: number; y: number }): FundoCidade {
  const geo = new THREE.PlaneGeometry(o.w, o.d);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, o.y, 0);
  const uCam = { value: new THREE.Vector3() };
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uCam,
      uT: fxClock,
      uDim: fxDim,
      uCa: { value: CASAS.map(([a, b, c, d]) => new THREE.Vector4(a, b, c, d)) },
      uCb: { value: CASAS.map(([, , , , h], i) => new THREE.Vector2(h, ((i * 0.618034) % 1) * 9 + 1)) },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(o.cx, 0, o.cz);
  mesh.userData.noPlan = true;
  mesh.userData.noCollide = true;
  mesh.frustumCulled = true;
  // o olho no espaço do plano (a sala pode estar girada no mundo)
  const inv = new THREE.Matrix4();
  mesh.onBeforeRender = (_r, _s, cam) => {
    inv.copy(mesh.matrixWorld).invert();
    uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv);
  };
  return { mesh };
}
