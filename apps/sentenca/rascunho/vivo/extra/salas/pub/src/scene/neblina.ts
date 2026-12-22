// A NEBLINA QUE DESCE (DESIGN.md §154, pedido do Pedro): no Claustro do Vento, a única sala sem teto, a névoa de fora entra pela abertura.
// Fiapos rolam por cima da borda das paredes (do lado de onde o vento vem), descem devagar, deitam um pouco nos telhados das galerias,
// escorregam para o pátio, viram com o vento e se desfazem antes de chegar à altura do olho. Vêm em ONDAS: uma onda entra, desce e se desfaz;
// depois o ar fica limpo um tempo; vem a próxima (o tamanho, a força e a pausa variam).
//
// Regras (as do §153 continuam valendo: nada de um véu chapado na frente das paredes que se leia como um céu baixo):
//  · é NÉVOA e não céu: cada fiapo é um tufo com ruído que se retorce, a barriga fria e escura e o topo claro (a luz vem de cima), mais escuro
//    quanto mais fundo no poço do claustro; translúcido em degraus de pontilhado (o mesmo da fumaça das tochas), nunca uma placa lisa;
//  · anda com o MESMO vento das folhas, do cata-vento e dos estandartes (a sala manda o vento a cada quadro): ajuda a ler o vento, não o muda;
//  · nunca tapa o que o jogador precisa ver ou acertar: denso no alto e na abertura, quase nada abaixo de 4 m, nada abaixo de ~3 m; nunca
//    embaixo dos telhados das galerias (onde ficam as frases, as portas e os braseiros das bordas); some perto do cata-vento, das gaiolas dos
//    estandartes e perto da câmera, e afina na altura dos frisos da constelação;
//  · custo (§144): um desenho só (as instâncias de um quadrado), um material, uma textura de ruído de 64 × 64 feita UMA vez, nenhuma luz, nada
//    alocado por quadro; de 14 (celular, qualidade baixa) a 26 fiapos; entre as ondas a malha nem é desenhada; só anda com a sala ativa.
import * as THREE from 'three';
import { BAYER4, FOG_PARS, fogFade, fxClock, fxEye, share, withFog } from './fx';
import { configStore } from '../story/config';
import type { Kit } from './kit';

export interface DescendingFogOpts {
  X0: number;
  X1: number;
  Z0: number;
  Z1: number;
  H: number; // o topo das paredes (a borda da abertura)
  roof: number; // o topo dos telhados das galerias
  court: [number, number, number, number]; // o pátio descoberto: x0, z0, x1, z1 (só ali a névoa desce abaixo dos telhados)
  clear: [number, number, number, number][]; // [x, z, raio, topo]: a névoa some se a borda de baixo do fiapo chega abaixo do topo, perto daí
  thin: [number, number, number, number, number][]; // [ax, az, bx, bz, y]: faixas (os frisos) onde a névoa afina
}

const MAX = 26;
// (só em desenvolvimento) `?neblina=0` desliga a neblina e a névoa do ar, para medir o custo delas (tools/verify_desempenho.mjs --query '&neblina=0')
export const NEBLINA_OFF = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('neblina') === '0';
const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches; // (celular: menos fiapos)
const COURT_FLOOR = 2.5; // o centro de um fiapo nunca desce abaixo disto (§154: no meio aberto do pátio, fiapos ralos chegam perto do olho)

// o ruído (feito uma vez, para todas as salas): quatro camadas que se repetem sem emenda, de 64 × 64
// R = o corpo do tufo (fbm de 4 oitavas); G, B = o empurrão que retorce (fbm largo); A = o detalhe fino
let noiseTex: THREE.DataTexture | null = null;
function fogNoise() {
  if (noiseTex) return noiseTex;
  const N = 64;
  const data = new Uint8Array(N * N * 4);
  const hash = (x: number, y: number, s: number) => {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const vnoise = (x: number, y: number, P: number, s: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % P) + P) % P;
    const y0 = ((yi % P) + P) % P;
    const x1 = (x0 + 1) % P;
    const y1 = (y0 + 1) % P;
    const a = hash(x0, y0, s);
    const b = hash(x1, y0, s);
    const c = hash(x0, y1, s);
    const d = hash(x1, y1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x: number, y: number, P0: number, oct: number, s: number) => {
    let sum = 0;
    let amp = 0.5;
    let norm = 0;
    let P = P0;
    for (let o = 0; o < oct; o++) {
      sum += amp * vnoise(x * P, y * P, P, s + o * 7);
      norm += amp;
      amp *= 0.5;
      P *= 2;
    }
    return sum / norm;
  };
  const stretch = (v: number, k: number) => Math.max(0, Math.min(1, (v - 0.5) * k + 0.5));
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = x / N;
      const v = y / N;
      const o = (y * N + x) * 4;
      data[o] = Math.round(255 * stretch(fbm(u, v, 4, 4, 1), 1.9));
      data[o + 1] = Math.round(255 * stretch(fbm(u, v, 3, 3, 101), 1.6));
      data[o + 2] = Math.round(255 * stretch(fbm(u, v, 3, 3, 203), 1.6));
      data[o + 3] = Math.round(255 * stretch(fbm(u, v, 8, 3, 307), 1.7));
    }
  noiseTex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.magFilter = THREE.LinearFilter;
  noiseTex.minFilter = THREE.LinearFilter;
  noiseTex.generateMipmaps = false;
  noiseTex.needsUpdate = true;
  return noiseTex;
}

export function descendingFog(kit: Kit, o: DescendingFogOpts) {
  if (NEBLINA_OFF) return { mesh: null, update: (_dt: number, _wx: number, _wz: number) => {}, reset: () => {}, level: () => 0 };
  const { X0, X1, Z0, Z1, H, roof } = o;
  const [cx0, cz0, cx1, cz1] = o.court;
  const rcx = (X0 + X1) / 2;
  const rcz = (Z0 + Z1) / 2;
  const ex = (X1 - X0) / 2;
  const ez = (Z1 - Z0) / 2;
  // ── o estado de cada fiapo (tudo alocado aqui, uma vez) ──
  const px = new Float32Array(MAX);
  const py = new Float32Array(MAX);
  const pz = new Float32Array(MAX);
  const vx = new Float32Array(MAX);
  const vy = new Float32Array(MAX);
  const vz = new Float32Array(MAX);
  const age = new Float32Array(MAX);
  const life = new Float32Array(MAX);
  const hw0 = new Float32Array(MAX); // meia-largura (m) ao nascer (cresce um pouco com a idade)
  const hwNow = new Float32Array(MAX); // a deste quadro
  const clipY = new Float32Array(MAX); // o corte de baixo deste quadro
  const asp = new Float32Array(MAX); // altura / largura
  const amax = new Float32Array(MAX);
  const sink = new Float32Array(MAX);
  const drift = new Float32Array(MAX);
  const seed = new Float32Array(MAX);
  const spin = new Float32Array(MAX);
  const spinV = new Float32Array(MAX);
  const alive = new Uint8Array(MAX);
  const alpha = new Float32Array(MAX); // a opacidade deste quadro (para ordenar e escrever)
  const dist = new Float32Array(MAX);
  const order = new Int32Array(MAX);
  // ── o desenho: as instâncias de um quadrado virado para a câmera ──
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const iPos = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); // x, y, z, meia-largura (0 = não desenha)
  const iInf = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); // opacidade, semente, giro, meia-altura
  const iClip = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1); // a altura (da sala) abaixo da qual o fiapo não aparece
  iPos.setUsage(THREE.DynamicDrawUsage);
  iInf.setUsage(THREE.DynamicDrawUsage);
  iClip.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iPos', iPos);
  geo.setAttribute('iInf', iInf);
  geo.setAttribute('iClip', iClip);
  geo.instanceCount = MAX;
  // (a esfera de recorte fixa: a abertura inteira, com folga; nada de recalcular por quadro)
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(rcx, H, rcz), Math.hypot(ex + 3, ez + 3, 6));
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({
        uT: { value: 0 },
        uDim: { value: 1 },
        tN: { value: fogNoise() },
        // as duas cores escolhidas contra a PALETA (a tabela do pós-processo): misturadas com o céu e com a pedra, em qualquer degrau de
        // transparência, caem nos cinza-lilases e nunca no verde-acinzentado nem no azul (um cinza "neutro" virava verde na tabela)
        uLit: { value: new THREE.Color('#f2eefc') }, // o topo do tufo, na luz do céu (mais claro que o céu: a crista se lê contra ele)
        uShade: { value: new THREE.Color('#7c789c') }, // a barriga, fria
      }),
      vertexShader: `
        ${FOG_PARS}
        attribute vec4 iPos; attribute vec4 iInf; attribute float iClip;
        varying vec2 vC; varying vec4 vI; varying float vH; varying vec2 vY;
        void main(){
          vec4 mv = modelViewMatrix * vec4(iPos.xyz, 1.0);
          float depth = -mv.z;
          vec2 off = position.xy * vec2(iPos.w, iInf.w);
          mv.xy += off;
          // a altura de verdade deste canto, na sala (o quadrado olha para a câmera; olhando para cima, o "alto" dele não é o alto do mundo)
          vY = vec2(iPos.y + modelViewMatrix[1][0] * off.x + modelViewMatrix[1][1] * off.y, iClip);
          gl_Position = projectionMatrix * mv;
          vC = position.xy;
          // some perto do olho (nada de névoa na cara) e com a névoa da sala, ao longe
          vI = vec4(iInf.x * smoothstep(0.8, 2.8, depth) * ${fogFade('depth')}, iInf.y, iInf.z, 0.0);
          vH = smoothstep(3.2, 7.6, iPos.y);
        }`,
      fragmentShader: `
        uniform float uT; uniform float uDim; uniform sampler2D tN; uniform vec3 uLit; uniform vec3 uShade;
        varying vec2 vC; varying vec4 vI; varying float vH; varying vec2 vY;
        ${BAYER4}
        void main(){
          float a0 = vI.x * smoothstep(0.12, 0.7, uDim);
          if (a0 < 0.004) discard;
          float c = cos(vI.z), s = sin(vI.z);
          vec2 p = vec2(c * vC.x - s * vC.y, s * vC.x + c * vC.y);
          vec2 base = p * 0.2 + vec2(vI.y * 7.31, vI.y * 3.17);
          // retorce: o ruído largo empurra o corpo, e anda devagar (o tufo se revolve por dentro)
          vec4 w = texture2D(tN, base * 0.8 + vec2(uT * 0.012, -uT * 0.008));
          vec2 uv = base + (w.gb - 0.5) * 0.28 + vec2(uT * 0.002, uT * 0.004);
          float n = texture2D(tN, uv).r;
          float det = texture2D(tN, uv * 3.0 + w.gr * 0.3).a;
          float r = length(vC);
          // o corpo: um tufo redondo de borda rasgada pelo ruído, mais denso onde o ruído é alto (nunca uma placa lisa)
          float body = 1.0 - smoothstep(0.3, 1.0, r + (n - 0.5) * 0.7 + (det - 0.5) * 0.3);
          float d = body * (0.55 + 0.45 * smoothstep(0.15, 0.85, n));
          // o que está abaixo do topo da parede (fora da sala) ou do telhado da galeria fica escondido: a névoa rola POR CIMA da borda e deita em
          // cima do telhado, com a borda de baixo rasgada pelo ruído; nunca atravessa a pedra
          d *= smoothstep(vY.y - 0.1, vY.y + 0.5, vY.x + (n - 0.5) * 0.5);
          // a luz vem de cima: o lado de cima do tufo (onde o ruído cai na direção do alto da tela) clareia, a barriga escurece
          float nUp = texture2D(tN, uv + vec2(-s, c) * 0.05).r;
          float lit = clamp(0.45 + (n - nUp) * 3.0 + vC.y * 0.4, 0.0, 1.0);
          // fundo no poço do claustro, longe do céu, o topo não pega luz: o tufo fica todo na cor da barriga
          vec3 col = mix(uShade, uLit, smoothstep(0.45, 0.85, lit) * (0.2 + 0.8 * vH)) * uDim;
          // translúcido em PONTILHADO, como a fumaça das tochas: a densidade decide quantos pixels da tela o tufo cobre (o padrão 4 × 4 da
          // tela), e cada pixel coberto mistura 72% de névoa. Contra o céu claro, um véu de transparência lisa só aparecia onde a mistura
          // passava do meio entre duas cores da paleta (manchas de borda dura); assim a névoa se desfaz em degraus de pixel, nunca chapada
          if (d * a0 <= bayer4(gl_FragCoord.xy) * 0.94 + 0.03) discard;
          gl_FragColor = vec4(col, 0.72);
        }`,
      transparent: true,
      depthWrite: false,
      fog: true,
    }),
  );
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 3;
  mesh.visible = false;
  mesh.raycast = () => {}; // (não é alvo de mira, nem tapa a leitura, nem segura gota ou poeira)
  mesh.userData.noPlan = true;
  mesh.userData.noShadow = true;
  mesh.userData.noCollide = true;
  let seen = false;
  mesh.onBeforeRender = () => {
    seen = true;
  };
  kit.group.add(mesh);

  // ── as ondas ──
  let waveLeft = 0; // fiapos que ainda vão nascer nesta onda
  let spawnT = 0;
  let pauseT = 2 + Math.random() * 3; // (a primeira onda chega logo)
  let strength = 1;
  let nAlive = 0;
  let level = 0; // quanto de névoa entrou agora (0..1, devagar): engrossa a névoa do ar da sala (Room.haze) quando a onda chega
  let fwx = 0; // o vento da névoa (o da sala, com mais inércia)
  let fwz = -1;
  const cap = () => {
    const q = configStore.get().quality;
    if (COARSE) return q === 'alta' ? 18 : 14;
    return q === 'baixa' ? 14 : q === 'media' ? 22 : MAX;
  };
  const startWave = () => {
    const c = cap();
    waveLeft = Math.round(c * (0.6 + Math.random() * 0.3));
    strength = 0.85 + Math.random() * 0.25;
    spawnT = 0;
    pauseT = 4 + Math.random() * 6; // (o ar limpo depois desta onda: conta quando o último fiapo dela se desfez)
  };
  const spawn = () => {
    const c = cap();
    let i = -1;
    for (let k = 0; k < c; k++)
      if (!alive[k]) {
        i = k;
        break;
      }
    if (i < 0) return;
    let ux = fwx;
    let uz = fwz;
    const l = Math.hypot(ux, uz);
    if (l < 0.2) {
      ux = 0;
      uz = -1;
    } else {
      ux /= l;
      uz /= l;
    }
    const sky = Math.random() < 0.5;
    hw0[i] = sky ? 1.4 + Math.random() * 0.8 : 1.7 + Math.random() * 0.8;
    asp[i] = 0.5 + Math.random() * 0.15;
    const hh = hw0[i] * asp[i];
    const ccx = (cx0 + cx1) / 2;
    const ccz = (cz0 + cz1) / 2;
    if (sky) {
      // cai do céu pela abertura, em cima do pátio e um pouco para o lado de onde o vento vem (o vento o leva por cima dele enquanto desce)
      px[i] = ccx - ux * 2.5 + (Math.random() * 2 - 1) * (cx1 - cx0) * 0.45;
      pz[i] = ccz - uz * 2.5 + (Math.random() * 2 - 1) * (cz1 - cz0) * 0.45;
      py[i] = H + 2.4 + Math.random() * 1.6;
      sink[i] = 0.25 + Math.random() * 0.1;
      drift[i] = 0.3 + Math.random() * 0.2;
    } else {
      // rola por cima da borda de onde o vento vem (a borda de baixo do tufo já acima do topo da parede: ele não atravessa a pedra)
      const out = 0.3 + Math.random() * 0.7;
      if (Math.abs(ux) > Math.abs(uz)) {
        px[i] = ux > 0 ? X0 - out : X1 + out;
        pz[i] = Z0 + 1.5 + Math.random() * (Z1 - Z0 - 3);
      } else {
        pz[i] = uz > 0 ? Z0 - out : Z1 + out;
        px[i] = X0 + 1.5 + Math.random() * (X1 - X0 - 3);
      }
      py[i] = H + hh * 0.3 + Math.random() * 0.6; // (a parte de baixo, atrás da parede, fica escondida pelo corte)
      sink[i] = 0.18 + Math.random() * 0.08;
      drift[i] = 0.55 + Math.random() * 0.25;
    }
    vx[i] = ux * drift[i];
    vz[i] = uz * drift[i];
    vy[i] = -sink[i] * 0.5;
    age[i] = 0;
    life[i] = 12.5 + Math.random() * 3.5;
    amax[i] = Math.min(0.85, (0.62 + Math.random() * 0.2) * strength);
    seed[i] = Math.random();
    spin[i] = Math.random() * 6.283;
    spinV[i] = (Math.random() - 0.5) * 0.12;
    alive[i] = 1;
  };
  // a névoa some perto das coisas que se leem e se acertam
  // (as listas viram números corridos: o laço do quadro não cria nada)
  const CL = Float32Array.from(o.clear.flat());
  const TH = Float32Array.from(o.thin.flat());
  const clearK = (x: number, z: number, bottom: number, top: number, hw: number) => {
    let k = 1;
    for (let j = 0; j < CL.length; j += 4) {
      const ty = CL[j + 3];
      if (bottom > ty) continue;
      const near = 1 - Math.min(1, Math.max(0, (Math.hypot(x - CL[j], z - CL[j + 1]) - CL[j + 2] - hw * 0.55) / 1.2)); // 1 = em cima
      const deep = Math.min(1, (ty - bottom) / 0.6); // 1 = a borda de baixo bem abaixo do topo
      k *= 1 - near * deep;
    }
    for (let j = 0; j < TH.length; j += 5) {
      const y = TH[j + 4];
      if (bottom > y + 0.4 || top < y - 0.4) continue;
      const ax = TH[j];
      const az = TH[j + 1];
      const dx = TH[j + 2] - ax;
      const dz = TH[j + 3] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      const dd = Math.hypot(x - ax - dx * t, z - az - dz * t) - hw * 0.4;
      k *= 0.35 + 0.65 * Math.min(1, Math.max(0, dd / 1.0));
    }
    return k;
  };
  const sm = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const inv = new THREE.Matrix4();
  const eye = new THREE.Vector3();
  const pa = iPos.array as Float32Array;
  const ia = iInf.array as Float32Array;
  const ca = iClip.array as Float32Array;
  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__neblina = {
      state: () => ({ level: +level.toFixed(2), alive: nAlive, waveLeft, pause: +pauseT.toFixed(1), cap: cap(), wind: [+fwx.toFixed(2), +fwz.toFixed(2)], low: Math.min(99, ...Array.from(py).filter((_, k) => alive[k])).toFixed(2) }),
      wave: () => {
        pauseT = 0;
        if (!waveLeft) startWave();
      },
      clear: () => {
        alive.fill(0);
        waveLeft = 0;
        pauseT = 1e9;
      },
      resume: (s = 3) => (pauseT = s),
      list: () => Array.from(alive).map((a, k) => (a ? [+px[k].toFixed(1), +py[k].toFixed(1), +pz[k].toFixed(1), +alpha[k].toFixed(2)] : null)).filter(Boolean),
    };
  }
  return {
    mesh,
    // dt = 0 quando o jogo está parado (cena, conversa); (wx, wz) = o vento da sala neste quadro (o mesmo das folhas)
    update(dt: number, wx: number, wz: number) {
      const c = cap();
      fwx += (wx - fwx) * Math.min(1, dt * 0.8);
      fwz += (wz - fwz) * Math.min(1, dt * 0.8);
      // a onda: nasce aos poucos; quando a última se desfez, o ar fica limpo um tempo
      if (waveLeft > 0) {
        spawnT -= dt;
        if (spawnT <= 0) {
          spawn();
          waveLeft--;
          spawnT = 0.12 + Math.random() * 0.3;
        }
      } else if (nAlive === 0) {
        pauseT -= dt;
        if (pauseT <= 0) {
          startWave();
        }
      }
      const tt = fxClock.value; // (o relógio dos efeitos: os redemoinhos andam no tempo do jogo)
      nAlive = 0;
      for (let i = 0; i < MAX; i++) {
        if (!alive[i]) continue;
        if (i >= c) {
          alive[i] = 0; // (a qualidade baixou no meio da onda)
          continue;
        }
        age[i] += dt;
        // cresce um pouco com a idade e AFINA ao descer no poço do pátio (vira fiapo, não desce um tufo inteiro até o olho)
        const hw = (hwNow[i] = hw0[i] * (1 + 0.25 * Math.min(1, age[i] / life[i])) * (0.62 + 0.38 * sm(2.8, 6.0, py[i])));
        const hh = hw * asp[i];
        // o vento da névoa, com um redemoinho lento e rajadas
        const g = 1 + 0.25 * Math.sin(tt * 0.5 + seed[i] * 9);
        const tvx = fwx * drift[i] * g + 0.12 * Math.sin(tt * 0.37 + seed[i] * 17);
        const tvz = fwz * drift[i] * g + 0.12 * Math.cos(tt * 0.31 + seed[i] * 13);
        // em cima dos telhados, a névoa escorre para o pátio (o lugar mais baixo), mais quanto mais perto do telhado ela já desceu
        const m = hw * 0.55 + 0.25;
        const roofFloor = roof + 0.25 + hh * 0.4; // (a metade de baixo some abaixo do telhado: a névoa deita nele)
        let dvx = 0;
        let dvz = 0;
        const gx = Math.min(cx1 - m, Math.max(cx0 + m, px[i])) - px[i];
        const gz = Math.min(cz1 - m, Math.max(cz0 + m, pz[i])) - pz[i];
        const gd = Math.hypot(gx, gz);
        if (gd > 0.01) {
          const drain = 0.4 * (1 - sm(roofFloor + 0.4, roofFloor + 2.2, py[i]));
          dvx = (gx / gd) * drain;
          dvz = (gz / gd) * drain;
        }
        const kv = Math.min(1, dt * 0.55);
        vx[i] += (tvx + dvx - vx[i]) * kv;
        vz[i] += (tvz + dvz - vz[i]) * kv;
        px[i] += vx[i] * dt;
        pz[i] += vz[i] * dt;
        // onde ele cabe? no pátio (desce até embaixo) ou em cima de um telhado (deita nele)
        const inCourt = px[i] > cx0 + m && px[i] < cx1 - m && pz[i] > cz0 + m && pz[i] < cz1 - m;
        const floor = inCourt ? COURT_FLOOR : roofFloor;
        if (!inCourt && py[i] < roofFloor) {
          // abaixo da altura dos telhados ele não sai do pátio (não entra embaixo deles nem atravessa as gaiolas)
          px[i] = Math.min(cx1 - m, Math.max(cx0 + m, px[i]));
          pz[i] = Math.min(cz1 - m, Math.max(cz0 + m, pz[i]));
          age[i] += dt * 1.5; // (encostado na borda, ele se desfaz mais depressa)
        }
        // o corte de baixo: fora da sala, o topo da parede (rola por cima da borda); entrando, ele desce aos poucos (escorre pela borda para
        // dentro); em cima das galerias, o telhado; entrando no pátio, desce de novo (escorre pela beirada do telhado)
        const dIn = Math.min(px[i] - X0, X1 - px[i], pz[i] - Z0, Z1 - pz[i]);
        const dC = Math.min(px[i] - cx0, cx1 - px[i], pz[i] - cz0, cz1 - pz[i]);
        const clip = (clipY[i] = Math.max(H + 0.05 - Math.max(0, dIn - 0.2) * 1.1, roof + 0.1 - Math.max(0, dC + 0.3) * 1.3));
        // perto das paredes, com parte à vista abaixo do topo delas: não atravessa a pedra (encosta e se desfaz)
        if (Math.max(py[i] - hh, clip) < H) {
          const wm = hw * 0.85;
          if (px[i] < X0 + wm || px[i] > X1 - wm || pz[i] < Z0 + wm || pz[i] > Z1 - wm) {
            px[i] = Math.min(X1 - wm, Math.max(X0 + wm, px[i]));
            pz[i] = Math.min(Z1 - wm, Math.max(Z0 + wm, pz[i]));
            age[i] += dt * 2;
          }
        }
        // desce: mais depressa no poço do pátio, e deita devagar ao chegar no chão dele (no telhado ou no fundo do pátio)
        const ts = -sink[i] * (inCourt ? 1.3 : 1) * sm(floor - 0.05, floor + 0.9, py[i]);
        vy[i] += (ts - vy[i]) * Math.min(1, dt * 0.7);
        py[i] = Math.max(floor - 0.05, py[i] + vy[i] * dt);
        spin[i] += spinV[i] * dt;
        // a opacidade: entra devagar, sai no fim; densa no alto e quase nada embaixo; some perto do que se lê
        const env = sm(0, 2.2, age[i]) * (1 - sm(life[i] - 3.5, life[i], age[i]));
        const hk = (0.16 + 0.84 * sm(3.0, 5.6, py[i])) * sm(COURT_FLOOR, COURT_FLOOR + 0.8, py[i] - 0.25);
        const a = amax[i] * env * hk * clearK(px[i], pz[i], py[i] - hh, py[i] + hh, hw);
        if (age[i] >= life[i] || (inCourt && py[i] < COURT_FLOOR + 0.3)) {
          // (chegou ao fundo do que pode descer: já é transparente ali; libera o lugar para a próxima onda)
          alive[i] = 0;
          continue;
        }
        alpha[i] = a;
        order[nAlive++] = i;
      }
      // (a névoa do ar engrossa devagar com a onda, ~4 s, e clareia mais devagar ainda, ~8 s, depois que ela se desfaz)
      let sum = 0;
      for (let k = 0; k < nAlive; k++) sum += alpha[order[k]];
      const want = Math.min(1, sum / (c * 0.4));
      level += (want - level) * Math.min(1, dt * (want > level ? 0.25 : 0.12));
      const was = mesh.visible;
      mesh.visible = nAlive > 0;
      // (só escreve para a placa se a névoa foi desenhada no quadro anterior ou acabou de aparecer: fora da tela, nada sobe)
      if (mesh.visible && (seen || !was)) writeOut();
      seen = false;
    },
    level: () => level,
    reset() {
      alive.fill(0);
      waveLeft = 0;
      nAlive = 0;
      pauseT = 2 + Math.random() * 3;
      mesh.visible = false;
    },
  };
  // de trás para a frente (o mais longe primeiro: a transparência compõe certo), só os vivos; o resto vira quadrado de tamanho zero
  function writeOut() {
    inv.copy(kit.group.matrixWorld).invert();
    eye.copy(fxEye).applyMatrix4(inv);
    for (let k = 0; k < nAlive; k++) {
      const i = order[k];
      dist[i] = (px[i] - eye.x) ** 2 + (py[i] - eye.y) ** 2 + (pz[i] - eye.z) ** 2;
    }
    for (let k = 1; k < nAlive; k++) {
      const i = order[k];
      let j = k - 1;
      while (j >= 0 && dist[order[j]] < dist[i]) {
        order[j + 1] = order[j];
        j--;
      }
      order[j + 1] = i;
    }
    for (let k = 0; k < MAX; k++) {
      const o4 = k * 4;
      if (k >= nAlive) {
        pa[o4 + 3] = 0;
        ia[o4] = 0;
        continue;
      }
      const i = order[k];
      const hw = hwNow[i];
      pa[o4] = px[i];
      pa[o4 + 1] = py[i];
      pa[o4 + 2] = pz[i];
      pa[o4 + 3] = alpha[i] > 0.003 ? hw : 0;
      ia[o4] = alpha[i];
      ia[o4 + 1] = seed[i];
      ia[o4 + 2] = spin[i];
      ia[o4 + 3] = hw * asp[i];
      ca[k] = clipY[i];
    }
    iPos.needsUpdate = true;
    iInf.needsUpdate = true;
    iClip.needsUpdate = true;
  }
}
