// A ARTE DA LOJA (docs/STEAM.md §2): a cena das capas, com as peças do próprio jogo (o dado, a pedra, a escrita). Uma cena só; cada capa é um
// enquadramento dela, desenhado do zero na resolução dos pixels da arte (nunca encolhido). Quem chama é capa.mjs; o nome entra depois (capa.py).
import * as THREE from 'three';
import { fazDado } from '/src/scene/finais/base.ts';
import { brickTexture, floorTexture, flameGlowTexture } from '/src/scene/textures.ts';
import { drawGlyphPart } from '/src/book/font.ts';
import { glyphsOf } from '/src/story/lexicon.ts';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const drawGlyph = (c, g, x, y, s, cor, grosso = 2) => drawGlyphPart(c, g, x, y, s, cor, 1, grosso); // (o traço da escrita, engrossado: tem de se ler numa capa pequena)
let semente = 7;
const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

// A PAREDE: as falas do começo do jogo, uma por fiada. A do dado («eu cair», «você ajudar eu ?») fica na altura dos olhos, atrás dele
const FIADAS = [
  ['ordem', 'acender', 'todos', 'brasa', 'n2', 'antes', 'n3', 'porta', 'abrir', 'depois', 'acender', 'n1', 'ordem', 'igual', 'conf', 'todos'],
  ['n4', 'brasa', 'igual', 'n4', 'voce', 'boato', 'dizer', 'porta', 'eu', 'cair', 'poco', 'ver', 'luz', 'n5', 'boato', 'escuro'],
  ['parede', 'dizer', 'conf', 'voce', 'eu', 'cair', 'voce', 'ajudar', 'eu', 'perg', 'caminho', 'antes', 'pedra', 'depois', 'agua', 'n2'],
  ['n3', 'ver', 'ordem', 'n5', 'fogo', 'todos', 'brasa', 'acender', 'porta', 'abrir', 'n1', 'igual', 'n1', 'boato', 'voce', 'ler'],
];
export const PPM = 84; // pixels por metro da pintura da escrita
const LARG = 18, ALT = 5.4;
function escrita(foco, raio, tam, linhas) {
  const mk = () => { const c = document.createElement('canvas'); c.width = LARG * PPM; c.height = ALT * PPM; return [c, c.getContext('2d')]; };
  const [c, g] = mk(), [b, h] = mk(), [z, q] = mk();
  const passo = tam * 1.16;
  // `linhas` = [fiada, altura do meio (m), deslocamento para o lado (m)]
  linhas.forEach(([n, y, dx0]) => {
    FIADAS[n].flatMap((w) => glyphsOf(w)).forEach((gl, k, L) => {
      const x = (k - (L.length - 1) / 2) * passo + (dx0 ?? 0);
      if (Math.abs(x) > LARG / 2 - 0.5) return;
      const d = Math.hypot(x - foco[0], (y - foco[1]) * 1.15);
      const t = Math.max(0, 1 - d / raio) * 0.85; // 1 = em brasa; 0 = só o sulco
      const px = Math.round((x + LARG / 2) * PPM), py = Math.round((ALT - y) * PPM), s = tam * PPM * 1.15;
      for (const [dx, dy] of [[-2, -2], [-1, -1], [-2, 0], [0, -2]]) drawGlyph(g, gl, px + dx, py + dy, s, '#07050b'); // a sombra do sulco (a luz vem de cima)
      drawGlyph(g, gl, px + 1, py + 1, s, '#6a5a48');
      const cor = (a, e) => `rgb(${a.map((v, n) => Math.round(v + (e[n] - v) * Math.min(1, t * 1.8))).join(',')})`;
      drawGlyph(g, gl, px, py, s, cor([132, 112, 92], [255, 212, 148]));
      if (t > 0.02) {
        drawGlyph(h, gl, px, py, s, `rgba(255,${Math.round(180 + 40 * t)},${Math.round(104 + 70 * t)},${Math.min(1, t * 1.6)})`);
      }
    });
  });
  // o clarão na pedra: a mesma escrita, borrada de perto e de longe, uma vez para a parede inteira
  for (const [px, forca] of [[8, 1], [24, 1]]) { q.filter = `blur(${px}px) saturate(1.5)`; q.globalAlpha = forca; q.globalCompositeOperation = 'lighter'; q.drawImage(b, 0, 0); }
  q.filter = 'none'; q.globalAlpha = 1; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffa03c'; q.fillRect(0, 0, z.width, z.height);
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { sulco: tex(c), brasa: tex(b), clarao: tex(z) };
}

const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
r.shadowMap.enabled = true;
r.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(r.domElement);

window.capa = (o) => {
  semente = o.semente ?? 7;
  const s = new THREE.Scene();
  s.background = new THREE.Color('#0b0808');
  s.fog = new THREE.Fog('#0f0b0a', o.nevoa?.[0] ?? 6, o.nevoa?.[1] ?? 15);
  const Z = -1.75;
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshLambertMaterial({ map: brickTexture([26 / 1.2, 9 / 1.2], 1, 11, 'crypt') }));
  parede.position.set(0, 4.5, Z);
  parede.receiveShadow = true;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), new THREE.MeshLambertMaterial({ map: floorTexture([26 / 1.2, 12 / 1.2], 'crypt') }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.set(0.35, 0, Z + 6);
  chao.receiveShadow = true;
  s.add(parede, chao);
  const E = escrita(o.foco ?? [0, 1.6], o.raio ?? 3.4, o.glifo ?? 0.78, o.linhas);
  const plano = (map, z, extra) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(LARG, ALT), new extra.M({ map, transparent: true, depthWrite: false, ...extra.o })); m.position.set(0, ALT / 2 + (o.sobe ?? 0), Z + z); s.add(m); return m; };
  plano(E.sulco, 0.012, { M: THREE.MeshLambertMaterial, o: {} });
  plano(E.clarao, 0.02, { M: THREE.MeshBasicMaterial, o: { blending: THREE.AdditiveBlending, opacity: o.halo ?? 0.24, fog: false } });
  plano(E.brasa, 0.03, { M: THREE.MeshBasicMaterial, o: { fog: false } });

  const D = fazDado({ cima: o.cima ?? 3, frente: o.frente ?? 2 });
  D.g.position.set(o.dado?.[0] ?? 0, 0.5, o.dado?.[1] ?? 0.55);
  D.g.rotation.y = o.giro ?? -0.42;
  D.olha(o.olhar ?? { ex: 0, ey: -1, by: -1 });
  D.brilho(o.brilho ?? 1.0);
  // como na mão, com a face do Fogo: o filete e os cravos na cor dela, o rosto no ouro claro, a pedra quase preta
  D.g.traverse((m) => {
    if (!m.isMesh) return;
    for (const k of [].concat(m.material)) {
      if (!k.map) { k.color.set('#ff9a4a'); k.emissive.set('#c25a16'); k.emissiveIntensity = 0.55; continue; }
      const antes = k.onBeforeCompile;
      k.onBeforeCompile = (sh, g) => {
        antes(sh, g);
        sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          { vec2 b = abs(vMapUv - 0.5); float borda = step(0.36, max(b.x, b.y)); float ouro = smoothstep(0.03, 0.1, diffuseColor.r - diffuseColor.b);
            float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / 0.42; // (a mesma conta do dado da mão: engine/diehud.ts, tingeOuro)
            diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(0.42, 0.66, 0.80), vec3(1.0, 0.86, 0.95), ouro), vec3(1.0, 0.36, 0.09) * lum, ouro * borda); }`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance *= vec3(1.0, 0.88, 0.95);
          { vec2 b = abs(vMapUv - 0.5); if (max(b.x, b.y) > 0.365) totalEmissiveRadiance *= vec3(1.0, 0.5, 0.2); }`);
      };
      k.customProgramCacheKey = () => 'capa-dado';
      k.needsUpdate = true;
    }
  });
  s.add(D.g);

  s.add(new THREE.AmbientLight('#7a6a62', o.amb ?? 1.25));
  const poco = new THREE.SpotLight('#ffdcae', o.poco ?? 170, 14, 0.34, 0.75, 1.6); // a luz do alto do poço, em cima dele
  poco.position.set((o.dado?.[0] ?? 0) - 1.3, 6.8, (o.dado?.[1] ?? 0.55) + 1.6);
  poco.target.position.set(o.dado?.[0] ?? 0, 0.3, o.dado?.[1] ?? 0.55);
  poco.castShadow = true;
  poco.shadow.mapSize.set(2048, 2048);
  poco.shadow.radius = 2;
  poco.shadow.bias = -0.0006;
  s.add(poco, poco.target);
  const quente = new THREE.PointLight('#ffc070', o.quente ?? 9, 9, 1.5); // a escrita em brasa ilumina por trás
  quente.position.set((o.foco?.[0] ?? 0), (o.foco?.[1] ?? 1.6), Z + 0.8);
  const frente = new THREE.PointLight('#ffd9ac', o.luzFrente ?? 4, 7, 1.6);
  frente.position.set((o.dado?.[0] ?? 0) + 0.9, 1.1, (o.dado?.[1] ?? 0.55) + 2.1);
  s.add(quente, frente);

  // o feixe do poço e a poeira nele
  if (o.feixe !== 0) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const g = c.getContext('2d');
    for (let x = 0; x < 64; x++) for (let y = 0; y < 128; y++) {
      const lado = 1 - Math.abs(x - 31.5) / (18 + y * 0.11);
      if (lado > 0) { g.fillStyle = `rgba(255,222,176,${lado * lado * (1 - y / 150) * 0.55})`; g.fillRect(x, y, 1, 1); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o.feixe ?? 0.4, fog: false }));
    m.position.set((o.dado?.[0] ?? 0) - 0.42, 3.5, (o.dado?.[1] ?? 0.55) - 0.4);
    m.rotation.z = -0.13;
    s.add(m);
  }
  const cam = new THREE.PerspectiveCamera(o.fov ?? 34, o.W / o.H, 0.05, 40);
  cam.position.set(...o.cam);
  cam.lookAt(...o.olha);
  if (o.desloca) cam.setViewOffset(o.W, o.H, o.desloca[0], o.desloca[1], o.W, o.H);
  r.setPixelRatio(1);
  r.setSize(o.W, o.H, false);
  r.render(s, cam);

  // o acabamento: fagulhas de 1 pixel, o escuro das bordas, e as cores em degraus com pontilhado (o mesmo jeito da imagem do jogo)
  const c = document.createElement('canvas'); c.width = o.W; c.height = o.H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(r.domElement, 0, 0);
  // o clarão do que está aceso (a escrita, os olhos, o ouro): só o que passa de um tanto de claro, borrado e somado
  {
    const m = document.createElement('canvas'); m.width = o.W; m.height = o.H;
    const mg = m.getContext('2d'); mg.filter = 'brightness(1.25) contrast(3.2)'; mg.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = o.clarao ?? 0.2; g.filter = 'blur(3px)'; g.drawImage(m, 0, 0);
    g.globalAlpha = (o.clarao ?? 0.2) * 0.7; g.filter = 'blur(12px)'; g.drawImage(m, 0, 0);
    g.filter = 'none'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  for (let i = 0; i < (o.fagulhas ?? 40); i++) {
    const p = V((o.foco?.[0] ?? 0) + (rnd() - 0.5) * 6, 0.2 + rnd() * 3.6, Z + 0.3 + rnd() * 2.6).project(cam);
    const x = Math.round((p.x * 0.5 + 0.5) * o.W), y = Math.round((0.5 - p.y * 0.5) * o.H), k = rnd();
    g.fillStyle = k > 0.75 ? '#ffe0a0' : k > 0.35 ? '#ff9a3c' : '#c2501c';
    g.fillRect(x, y, 1, k > 0.85 ? 2 : 1);
  }
  const im = g.getImageData(0, 0, o.W, o.H), d = im.data;
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const N = o.degraus ?? 26;
  const esc = o.escurece ?? []; // [cx, cy, rx, ry, força] em fração da imagem: o fundo calmo atrás do nome
  for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) {
    const i = (y * o.W + x) * 4, u = x / o.W, v = y / o.H;
    let k = 1 - (o.vinheta ?? 0.55) * Math.min(1, Math.pow(Math.hypot((u - (o.vc?.[0] ?? 0.5)) * 1.55, (v - (o.vc?.[1] ?? 0.5)) * 1.45), 2.4));
    for (const [cx, cy, rx, ry, f] of esc) k *= 1 - f * Math.exp(-(((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2) * 1.2);
    const t = (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    for (let n = 0; n < 3; n++) d[i + n] = Math.max(0, Math.min(255, Math.round((255 * Math.pow((d[i + n] * k * (o.exp ?? 1.2)) / 255, o.gama ?? 0.94)) / (255 / N) + t * 0.7) * (255 / N)));
  }
  g.putImageData(im, 0, 0);
  return c.toDataURL('image/png');
};
window.pronta = true;
