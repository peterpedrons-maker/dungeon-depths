// O PÓS-PROCESSO: a paleta fixa (uma tabela 3D por capítulo), o contorno, o dithering e o shader que junta sala, HUD e transições.
// Saiu do scene.ts (DESIGN.md §145).
import * as THREE from 'three';
import { PALETTES } from '../palettes';
import { TINTA_MAO } from './diehud';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface PostCtx {
  readonly CAM_FAR: number;
  readonly CAM_NEAR: number;
  readonly rt: THREE.WebGLRenderTarget<THREE.Texture<unknown, THREE.TextureEventMap>>;
  readonly rtHud: THREE.WebGLRenderTarget<THREE.Texture<unknown, THREE.TextureEventMap>>;
  readonly rtSnap: THREE.WebGLRenderTarget<THREE.Texture<unknown, THREE.TextureEventMap>>;
}

export function createPost(cx: PostCtx) {
  // Paleta fixa (estilo pixel art de verdade): cada pixel vira a cor mais
  // próxima desta lista, com um dithering ordenado bem leve só pra suavizar.
  const PALETTE = [
    '#000000', '#0b0912', '#1c1b26', '#2c2a3e', '#403e56', '#55536e', '#6e6c8a', '#8e8ca8', '#b8b4cc', '#e4e0f0',
    '#1d1816', '#3a2a28', '#5a4540', '#7a5e54', '#9c7d6c', '#c2a48e',
    '#2a180e', '#3a2214', '#4a2c1c', '#7a3420', '#8c4228', '#a05030', '#5a3a20', '#6a4028', '#7a5030', '#8c5a38', '#a06a3c', '#b07a4c', '#c88a4c', '#d8a070', '#e8b878', '#f0c890', '#ffe0b0',
    '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8',
    '#123a4a', '#1f7a90', '#2ab8d6', '#6ff0ff', '#d8ffff',
    '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
    '#4a1020', '#a02840', '#ff4d6d',
    '#1a3a30', '#3a7a62', '#7fffb0',
    '#4a3a7a', '#7a5ab0', '#b18cff',
    '#1c2438', '#2c3a58', '#3e4e76', '#5a6e98', '#8098c0', '#aabcdc',
    '#5e7068', '#7f958c', '#a9bdb2', '#e9f0e6',
    '#ffffff',
  ];
  // Tabela 3D (cor → cor mais próxima da paleta): troca o laço de ~60 comparações por pixel
  // por uma única leitura de textura.
  // (UMA POR CAPÍTULO, DIRECAO_DE_ARTE.md §4.1: a do capítulo 1 é esta; as outras vêm de palettes.ts e são montadas uma vez, quando a primeira
  // sala daquele capítulo aparece; `Room.chapter`)
  const buildLut = (pal: string[]) => {
    const palVec = pal.map((h) => {
      const n = parseInt(h.slice(1), 16);
      return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    });
    const LUT = 48;
    const lutData = new Uint8Array(LUT * LUT * LUT * 4);
    for (let bz = 0; bz < LUT; bz++) {
      for (let gy = 0; gy < LUT; gy++) {
        for (let rx = 0; rx < LUT; rx++) {
          const cr = (rx + 0.5) / LUT;
          const cg = (gy + 0.5) / LUT;
          const cb = (bz + 0.5) / LUT;
          let best = 0;
          let bd = 1e9;
          for (let i = 0; i < palVec.length; i++) {
            const p = palVec[i];
            const d = (cr - p.x) ** 2 * 0.6 + (cg - p.y) ** 2 + (cb - p.z) ** 2 * 0.45;
            if (d < bd) {
              bd = d;
              best = i;
            }
          }
          const o = ((bz * LUT + gy) * LUT + rx) * 4;
          lutData[o] = Math.round(palVec[best].x * 255);
          lutData[o + 1] = Math.round(palVec[best].y * 255);
          lutData[o + 2] = Math.round(palVec[best].z * 255);
          lutData[o + 3] = 255;
        }
      }
    }
    const tex = new THREE.Data3DTexture(lutData, LUT, LUT, LUT);
    tex.format = THREE.RGBAFormat;
    tex.type = THREE.UnsignedByteType;
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.unpackAlignment = 1;
    tex.needsUpdate = true;
    return tex;
  };
  const lutTex = buildLut(PALETTE);
  PALETTES[1] ??= PALETTE; // (para quem a quer com mais umas cores: fundo.ts, paletaComDado)
  const lutCache = new Map<number, THREE.Data3DTexture>([[1, lutTex]]);
  const lutFor = (ch: number) => {
    let t = lutCache.get(ch);
    if (!t) {
      t = PALETTES[ch] ? buildLut(PALETTES[ch]) : lutTex;
      lutCache.set(ch, t);
    }
    return t;
  };

  // ── pós-processo: contorno + paleta + dithering ─────────────────────────
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    uniforms: {
      tRoom: { value: cx.rt.texture },
      tDepth: { value: cx.rt.depthTexture },
      tHud: { value: cx.rtHud.texture },
      uRes: { value: new THREE.Vector2(64, 64) },
      uNear: { value: cx.CAM_NEAR },
      uFar: { value: cx.CAM_FAR },
      uEdgeFog: { value: new THREE.Vector3(0, 1, 0) }, // (near, far, força): o contorno some junto com a névoa (só lá fora, na neblina, DESIGN.md §99)
      tLut: { value: lutTex },
      // (DESIGN.md §191) A COR NO CAMINHO: a paleta do capítulo seguinte, misturada em pontilhado (0 = só `tLut`, 1 = só esta)
      tLut2: { value: lutTex },
      uLutMix: { value: 0 },
      uTinta: TINTA_MAO, // (§318) a cor da face no ouro do dado da mão
      uBloom: { value: 1 },
      uBright: { value: 1 },
      uGlowK: { value: 0.16 },
      uVaza: { value: 1 }, // (as cenas dos finais: quanto a luz forte vaza; 1 = o do jogo)
      uBlur: { value: 0 },
      uFocus: { value: 1 },
      tSnap: { value: cx.rtSnap.texture },
      uDis: { value: -1 },
      uAO: { value: 1 },
      uContato: { value: 1 },
      uTraco: { value: 1 },
      uLisa: { value: 0 }, // (Room.lisa: a pedra que se desenha com alfa 0 não recebe a sombra de contato nem o contorno)
      uTan: { value: new THREE.Vector2(1, 1) },
      tBack: { value: null as THREE.Texture | null },
      uBack: { value: 0 },
      uShoulder: { value: 1 }, // o ombro das luzes fortes (DESIGN.md §99): 0 = o corte seco de antes
      // (DESIGN.md §210) O VÉU: a imagem do MUNDO vai para uma cor chapada (rgb, na cor da tela) na medida `a`, em pontilhado; o dado e a mão (o HUD)
      // ficam por cima, inteiros. A sala diz (`Room.veu`): o branco da luz que toma a tela no corredor da sala do Juiz
      uVeil: { value: new THREE.Vector4(1, 1, 1, 0) },
      // o AR QUENTE em cima dos braseiros (DESIGN.md §100): até 4 colunas, cada uma (u, v do pé; meia largura em v; distância em m)
      uHot: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
      // A COR QUE ANDA COM O CAPÍTULO (DESIGN.md §100): um banho de cor muito leve na imagem do mundo, que muda com a sala em que o jogador está
      uGrade: { value: new THREE.Vector3(1, 1, 1) },
      uTime: { value: 0 },
      // A NÉVOA DO CLAUSTRO (DESIGN.md §154): o ar com névoa de uma sala (`Room.haze`), pela altura e pela distância, só dentro da caixa dela.
      // Desligada (uHazeOn = 0) em todo lugar onde essa sala não está ativa: ali o pós-processo não faz conta nenhuma a mais
      uHazeOn: { value: 0 },
      uHazeM: { value: new THREE.Matrix4() }, // da câmera para a sala
      uHazeB0: { value: new THREE.Vector3() }, // a caixa da sala (coordenadas dela)
      uHazeB1: { value: new THREE.Vector3() },
      uHazeD: { value: new THREE.Vector4() }, // densidade (por metro): constante, a do alto (no topo das paredes), escala da altura, a do chão
      uHazeE: { value: new THREE.Vector4() }, // escala da camada do chão, topo das paredes, força (as ondas), luz do mundo (o escuro da Casa)
      uHazeLo: { value: new THREE.Color() }, // a cor embaixo
      uHazeHi: { value: new THREE.Color() }, // a cor no alto (perto da abertura)
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tRoom; uniform sampler2D tDepth; uniform sampler2D tHud;
      uniform sampler2D tBack; uniform float uBack;
      uniform vec2 uRes; uniform float uNear; uniform float uFar;
      uniform vec3 uEdgeFog;
      uniform highp sampler3D tLut;
      uniform highp sampler3D tLut2; uniform float uLutMix; uniform vec3 uTinta;
      uniform float uBloom;
      uniform float uBright;
      uniform float uGlowK;
      uniform float uVaza;
      uniform float uBlur; // profundidade de campo da tela inicial: o chão em volta do dado nítido, o resto da sala desfocado
      uniform float uFocus; // a distância (m) em que está o dado (o plano em foco)
      uniform sampler2D tSnap;
      uniform float uDis; // transição em pontilhado: < 0 desligada; 0..1 = quanto da imagem nova já apareceu
      uniform float uLisa;
      uniform float uTraco; // (os finais: quanto do contorno fica neste plano; 1 = todo)
      uniform float uContato; // (os finais: quanto dessa oclusão fica neste plano; 1 = toda)
      uniform float uAO; // força da oclusão de ambiente (0 = desligada)
      uniform vec2 uTan; // tangente da metade do campo de visão (x, y): para voltar da tela à posição no espaço da câmera
      uniform float uShoulder;
      uniform vec4 uVeil;
      uniform vec4 uHot[4];
      uniform float uTime;
      uniform vec3 uGrade;
      uniform float uHazeOn; uniform mat4 uHazeM; uniform vec3 uHazeB0; uniform vec3 uHazeB1; uniform vec4 uHazeD; uniform vec4 uHazeE;
      uniform vec3 uHazeLo; uniform vec3 uHazeHi;
      varying vec2 vUv;
      // O OMBRO DA LUZ (DESIGN.md §99): perto de uma chama a pedra recebe muito mais luz que 1. Cortar cada canal seco no 1 (o de antes)
      // chapava a parede num creme sem desenho, com um anel vermelho duro em volta. Aqui cada canal entra numa curva macia a partir de 0,7
      // (1 → 0,88; 1,5 → 0,94; 3 → 0,98): o vermelho enche primeiro, depois o verde, e a cor passa de laranja a amarelo e a branco aos poucos,
      // como numa foto de fogo, e a pedra continua desenhada onde a luz é forte. Abaixo de 0,7 (quase tudo) nada muda.
      vec3 shoulder(vec3 c){
        const float K = 0.7;
        vec3 x = max(c - K, 0.0);
        return min(c, vec3(K)) + (1.0 - K) * x / (x + 0.2);
      }
      float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
      float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }
      // inverso da distância: varia de forma LINEAR na tela dentro de uma superfície
      // plana, então a derivada segunda só "acende" nas bordas de objetos.
      float invZ(vec2 uv){
        if (texture2D(tHud, uv).a > 0.5) return 2.5;
        float d = texture2D(tDepth, uv).r;
        float z = uNear * uFar / (uFar - d * (uFar - uNear));
        return 1.0 / z;
      }
      float linZ(vec2 uv){
        float d = texture2D(tDepth, uv).r;
        return uNear * uFar / (uFar - d * (uFar - uNear));
      }
      vec3 viewP(vec2 uv){ float z = linZ(uv); return vec3((uv * 2.0 - 1.0) * uTan * z, -z); }
      // OCLUSÃO DE AMBIENTE (DESIGN.md §66): a luz que vem "de todo lado" chega menos nos cantos, embaixo dos objetos, entre as pedras e onde
      // um objeto encosta no outro. Oito amostras num disco de ~0,5 m em volta do ponto (girado pelo pontilhado: o ruído vira dither da paleta).
      float ambientOccK(vec2 uv, vec2 o, float k);
      float ambientOcc(vec2 uv, vec2 o){ return ambientOccK(uv, o, uAO * uContato); }
      float ambientOccK(vec2 uv, vec2 o, float k){
        uv = (floor(uv * uRes) + 0.5) / uRes;
        float d0 = texture2D(tDepth, uv).r;
        if (d0 > 0.99995) return 1.0;
        vec3 P = viewP(uv);
        vec3 pr = viewP(uv + vec2(o.x, 0.0)) - P;
        vec3 pl = P - viewP(uv - vec2(o.x, 0.0));
        vec3 pu = viewP(uv + vec2(0.0, o.y)) - P;
        vec3 pd = P - viewP(uv - vec2(0.0, o.y));
        vec3 N = normalize(cross(abs(pr.z) < abs(pl.z) ? pr : pl, abs(pu.z) < abs(pd.z) ? pu : pd));
        const float R = 0.6;
        float rs = min(R / (-P.z * uTan.y * 2.0), 0.15);
        vec2 rv = vec2(rs * uRes.y / uRes.x, rs);
        float rot = bayer4(floor(uv * uRes)) * 6.2832;
        float occ = 0.0;
        for (int k = 0; k < 8; k++) {
          float a = rot + float(k) * 2.39996;
          vec2 su = uv + vec2(cos(a), sin(a)) * rv * sqrt((float(k) + 0.5) / 8.0);
          su = (floor(su * uRes) + 0.5) / uRes; // no centro do pixel (a profundidade é de pixel inteiro: senão o chão "entorta")
          if (su.x < 0.0 || su.y < 0.0 || su.x > 1.0 || su.y > 1.0) continue;
          vec3 v = viewP(su) - P;
          float vv = dot(v, v);
          occ += max(0.0, dot(v, N) * inversesqrt(vv + 1e-4) - 0.1) / (1.0 + 2.0 * vv / (R * R));
        }
        return clamp(1.0 - k * occ * 0.55, 0.0, 1.0);
      }
      // ∫ e^(y/S) ao longo de um trecho reto de L metros, da altura yA à yB (a névoa que cresce ou cai com a altura, sem amostrar)
      float hzExp(float yA, float yB, float L, float S){
        float dy = yB - yA;
        if (abs(dy) < 1e-3) return L * exp(0.5 * (yA + yB) / S);
        return L * S * (exp(yB / S) - exp(yA / S)) / dy;
      }
      // A NÉVOA DA SALA (DESIGN.md §154): quanto do raio do olho até este pixel passa DENTRO da caixa da sala, e quanta névoa há nesse trecho
      // (uma camada fina constante + a que engrossa para o alto, perto da abertura + uma camada rente ao chão). O que brilha (chamas, brasa,
      // escrita acesa, o fogo dos frisos) atravessa a névoa quase inteiro, como uma chama azul num salão enevoado. Devolve a fração (0..1)
      float hzF = 0.0;
      vec3 haze(vec3 room, vec2 uv){
        float d = texture2D(tDepth, uv).r;
        vec3 P = viewP(uv);
        // (o céu fica como está: misturado à névoa, o cinza-lilás claro dele caía no verde-acinzentado da paleta; contra o céu, quem
        // mostra a névoa são os fiapos)
        if (d > 0.99995) return room;
        vec3 ro = (uHazeM * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 v = (uHazeM * vec4(P, 1.0)).xyz - ro;
        vec3 iv = 1.0 / (v + vec3(1e-6));
        vec3 t0 = (uHazeB0 - ro) * iv;
        vec3 t1 = (uHazeB1 - ro) * iv;
        vec3 tn = min(t0, t1);
        vec3 tx = max(t0, t1);
        float ta = max(max(tn.x, tn.y), max(tn.z, 0.0));
        float tb = min(min(tx.x, tx.y), min(tx.z, 1.0));
        if (tb <= ta) return room;
        float ya = ro.y + v.y * ta;
        float yb = ro.y + v.y * tb;
        float L = length(v) * (tb - ta);
        float H = uHazeE.y;
        float tau = uHazeD.x * L + uHazeD.y * hzExp(ya - H, yb - H, L, uHazeD.z) + uHazeD.w * hzExp(-ya, -yb, L, uHazeE.x);
        float f = 1.0 - exp(-tau * uHazeE.z);
        float mx = max(room.r, max(room.g, room.b));
        f *= 1.0 - 0.85 * smoothstep(0.5, 1.15, mx);
        // degraus de pixel na névoa (a paleta faria faixas lisas): o pontilhado da tela, mais forte onde há mais névoa
        f = clamp(f + (bayer4(floor(uv * uRes)) - 0.5) * 0.09 * f, 0.0, 0.94);
        hzF = f;
        vec3 col = mix(uHazeLo, uHazeHi, smoothstep(1.2, H, 0.35 * min(ya, yb) + 0.65 * max(ya, yb))) * uHazeE.w;
        return mix(room, col, f);
      }
      void main(){
        vec2 o = 1.0 / uRes;
        vec4 hud = texture2D(tHud, vUv);
        if (uBack > 0.5) {
          // a TELA DE CARREGAMENTO: o fundo pintado (sRGB, volta ao linear) no lugar do mundo; o dado do HUD por cima; a mesma paleta e pontilhado
          vec3 cb = hud.a > 0.5 ? hud.rgb : pow(texture2D(tBack, vUv).rgb, vec3(2.2));
          cb = pow(clamp(cb * uBright, 0.0, 1.0), vec3(1.0 / 2.2));
          cb += (bayer4(floor(vUv * uRes)) - 0.47) * 0.035;
          gl_FragColor = vec4(texture(tLut, clamp(cb, 0.0, 1.0)).rgb, 1.0);
          return;
        }
        // O AR QUENTE: em cima de cada braseiro aceso, as linhas da imagem escorregam um pixel para os lados, em ondas que sobem (só o que
        // está ATRÁS da coluna de ar treme; o que está na frente dela, não)
        vec2 ruv = vUv;
        for (int i = 0; i < 4; i++) {
          vec4 hs = uHot[i];
          if (hs.z <= 0.0) continue;
          vec2 hd = vec2((vUv.x - hs.x) / (hs.z * 1.6 * uRes.y / uRes.x), (vUv.y - hs.y) / (hs.z * 4.6));
          if (hd.y > 0.0 && hd.y < 1.0 && abs(hd.x) < 1.0 && hud.a < 0.5) {
            float hw = (1.0 - hd.x * hd.x) * sin(hd.y * 3.14159) * step(hs.w - 0.5, linZ(vUv));
            ruv.x += sin(floor(vUv.y * uRes.y) * 1.7 - uTime * 7.0 + float(i) * 2.0) * hw * 1.2 / uRes.x;
          }
        }
        vec3 room = texture2D(tRoom, ruv).rgb;
        if (uAO < -150.0) { vec3 P = viewP(vUv); vec3 N = normalize(cross(viewP(vUv + vec2(o.x, 0.0)) - P, viewP(vUv + vec2(0.0, o.y)) - P)); gl_FragColor = vec4(N * 0.5 + 0.5, 1.0); return; }
        if (uAO < -50.0) { gl_FragColor = vec4(vec3(fract(linZ(vUv))), 1.0); return; }
        if (uAO < 0.0) { gl_FragColor = vec4(vec3(ambientOccK(vUv, o, -uAO)), 1.0); return; }
        if (uAO > 0.0 && hud.a < 0.5 && uBlur < 0.01 && !(uLisa > 0.5 && texture2D(tRoom, ruv).a < 0.02)) {
          // o que já está bem iluminado pela chama perto quase não escurece (a oclusão é da luz ambiente)
          float lum = dot(room, vec3(0.299, 0.587, 0.114));
          room *= mix(ambientOcc(vUv, o), 1.0, smoothstep(0.45, 1.6, lum));
        }
        if (uHazeOn > 0.5 && hud.a < 0.5) room = haze(room, vUv);
        float coc = 0.0; // círculo de confusão: 0 no plano do dado, 1 longe dele
        if (uBlur > 0.01) {
          float dz = texture2D(tDepth, vUv).r;
          float zl = uNear * uFar / (uFar - dz * (uFar - uNear));
          coc = clamp(abs(zl - uFocus) / max(zl, 0.05) * 1.5 - 0.22, 0.0, 1.0);
        }
        if (uBlur > 0.01 && hud.a < 0.5 && coc > 0.02) {
          vec3 acc = room;
          for (int k = 0; k < 14; k++) {
            float a = float(k) * 2.39996;
            float r = (0.6 + float(k) * 0.16) * uBlur * coc;
            acc += texture2D(tRoom, vUv + vec2(cos(a), sin(a)) * o * r).rgb;
          }
          room = acc / 15.0;
        }
        vec3 c = hud.a > 0.5 ? hud.rgb : room;
        float ic = invZ(vUv);
        float lx = invZ(vUv - vec2(o.x, 0.0)) + invZ(vUv + vec2(o.x, 0.0)) - 2.0 * ic;
        float ly = invZ(vUv - vec2(0.0, o.y)) + invZ(vUv + vec2(0.0, o.y)) - 2.0 * ic;
        float edge = step(0.1 * ic + 0.025, max(lx, ly)) * (hud.a > 0.5 ? 1.0 : 1.0 - min(1.0, uBlur * 0.5 * coc));
        edge *= uTraco;
        edge *= 1.0 - min(1.0, hzF * 1.4); // (dentro da névoa o contorno some junto: o que está longe vira silhueta macia, não desenho a traço)
        if (uLisa > 0.5 && edge > 0.0 && hud.a < 0.5) {
          // (Room.lisa) entre pedra e pedra, nenhum traço; em volta de quem está na sala, o de sempre
          float a = max(texture2D(tRoom, vUv).a, max(max(texture2D(tRoom, vUv - vec2(o.x, 0.0)).a, texture2D(tRoom, vUv + vec2(o.x, 0.0)).a), max(texture2D(tRoom, vUv - vec2(0.0, o.y)).a, texture2D(tRoom, vUv + vec2(0.0, o.y)).a)));
          if (a < 0.02) edge = 0.0;
        }
        if (uEdgeFog.z > 0.0 && hud.a < 0.5) {
          // na neblina, quem está longe não tem contorno: some inteiro, e o contorno volta conforme ele chega (o lado de perto da borda manda)
          float zc = min(linZ(vUv), min(min(linZ(vUv - vec2(o.x, 0.0)), linZ(vUv + vec2(o.x, 0.0))), min(linZ(vUv - vec2(0.0, o.y)), linZ(vUv + vec2(0.0, o.y)))));
          edge *= 1.0 - uEdgeFog.z * smoothstep(uEdgeFog.x, uEdgeFog.y, zc);
        }
        // brilho (bloom barato): luz forte "vaza" pros pixels vizinhos
        if (hud.a < 0.5 && uBloom > 0.5) {
          vec3 glow = vec3(0.0);
          for (int k = 0; k < 8; k++) {
            float a = float(k) * 0.7853982;
            vec3 sm = texture2D(tRoom, vUv + vec2(cos(a), sin(a)) * o * 2.5).rgb;
            glow += max(sm - 0.7, 0.0);
          }
          c += glow * uGlowK * uVaza;
        }
        c *= uBright;
        if (hud.a < 0.5) c *= uGrade;
        if (uShoulder > 0.5 && hud.a < 0.5) c = shoulder(c);
        c = clamp(c, 0.0, 1.0);
        c = pow(c, vec3(1.0 / 2.2));
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, 1.0);
        c *= mix(1.0, 0.32, edge);
        if (uVeil.a > 0.0 && hud.a < 0.5) c = mix(c, uVeil.rgb, uVeil.a); // (§210) o véu: o mundo some na cor, o contorno junto; o HUD não
        c += (bayer4(floor(vUv * uRes)) - 0.47) * 0.035;
        // (§191) entre dois capítulos: cada pixel escolhe uma das duas paletas pelo pontilhado (a dissolução, só que parada no meio do caminho;
        // a grade fica deslocada da do pontilhado da cor, para as duas não andarem juntas)
        if (uLutMix > 0.0 && bayer4(floor(vUv * uRes) + vec2(1.0, 2.0)) < uLutMix) gl_FragColor = vec4(texture(tLut2, clamp(c, 0.0, 1.0)).rgb, 1.0);
        else gl_FragColor = vec4(texture(tLut, clamp(c, 0.0, 1.0)).rgb, 1.0);
        if (hud.a > 0.6 && hud.a < 0.9) {
          // (§318) o ouro tingido do dado da mão: quatro degraus da cor da face, fora da paleta do capítulo (que não tem todas)
          vec3 tc = pow(uTinta, vec3(1.0 / 2.2));
          float dg = clamp(dot(c, tc) / dot(tc, tc), 0.0, 1.2) + (bayer4(floor(vUv * uRes)) - 0.47) * 0.12;
          gl_FragColor = vec4(min(tc * (dg < 0.4 ? 0.3 : dg < 0.66 ? 0.58 : dg < 0.92 ? 0.82 : 1.06), 1.0), 1.0);
        }
        if (uDis >= 0.0 && bayer4(floor(vUv * uRes)) >= uDis * 1.0) gl_FragColor = texture2D(tSnap, vUv);
      }`,
    depthTest: false,
    depthWrite: false,
  });
  const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
  postQuad.frustumCulled = false;
  postScene.add(postQuad);
  return { lutFor, postScene, postCam, postMat };

}
