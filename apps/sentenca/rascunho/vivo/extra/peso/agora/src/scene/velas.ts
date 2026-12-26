// AS VELAS NO PÉ DA PAREDE (DESIGN.md §268; pedido do Pedro, 22/12: «pode mexer na luz das salas, e enriquecer»). Nas salas fundas dos capítulos 3 e
// 4 a luz morria a três metros de cada tocha. Quem ficou ali deixou velas no chão, em grupinhos, com a cera derretida em volta: pontos de luz quente nos
// cantos escuros, que mostram a pedra e o tamanho da sala. São só enfeite: não se tocam, não colidem, e ONDE podem ficar sai dos mesmos trechos do pé
// das paredes (`pe.json`): nunca diante de peça de puzzle, escrita, trilha, porta ou degrau. Longe de toda outra chama (acesa ou por acender), para
// ninguém tomar uma vela por braseiro. No CAPÍTULO 4 o fogo do dado é a única luz quente (DESIGN.md §239): ali, no lugar das velas, brotos do CRISTAL de
// luz fria (luzfria.ts), miúdos, no pé da rocha; só a cidade, onde mora gente, tem velas. Três desenhos por sala (a cera, as chamas, o brilho).
import * as THREE from 'three';
import { BAYER4, FOG_PARS, fogFade, fxClock, fxDim, withFog } from './fx';
import { Emitter } from './kit';
import { criaLuzFria } from './luzfria';
import { trechosPe } from './pe';
import { rng } from './pedra';

// quantos grupos em cada sala (o lugar, a conta escolhe). Fora da lista: nenhuma (as de parede de rocha bruta, «Cinzas» e «No Fundo», não têm trecho no `pe.json`). As salas em que o ESCURO é a peça ficam com poucas ou sem
const QUANTAS: Record<string, number> = {
  'Temos Visita': 3,
  'Sem Resposta': 4,
  'Do Lado de Lá': 3,
  Arrepio: 4,
  'Ninguém em Casa': 3,
  'Pela Metade': 2,
  Pendurada: 3,
  'Sempre Embaixo da Luz': 4,
  Sozinha: 4,
  Encharcada: 4,
  'Todos Contra Mim': 5,
  'Pedra Solta': 3,
  'A Obra Parada': 3,
  'Colunas Deitadas': 4,
  'A Nave': 4,
  'Por Cima das Casas': 3,
  'O Pátio Partido': 4,
  Entulho: 3,
  'A Pedra Mais Velha': 4,
  'Os Que Ficaram': 9,
  'Portas Iguais': 4, // (a borda da cidade; «Sem Nome» fica de fora: no Arquivo só há as tochas)
  'Debaixo do Templo': 3,
  Verde: 0, // (a gruta já é toda cristal: os cachos dela são postos à mão, longe do céu do chão e do nicho)
  'Embaixo do Rio': 0, // (as luzes dela têm dono: a lanterna da porta, a do canto da obra, o cristal do teto)
  'Céu Pequeno': 0, // (o furo, a bancada e a porta; um broto roubava a vez deles)
  'Quatro Linhas': 0, // (nada a mais perto da porta que conta; o alto tem a coroa de cristal do altar)
};
const CRISTAL = new Set(['Pedra Solta', 'A Obra Parada', 'Colunas Deitadas', 'A Nave', 'Por Cima das Casas', 'O Pátio Partido', 'Entulho', 'A Pedra Mais Velha', 'Debaixo do Templo', 'Embaixo do Rio', 'Céu Pequeno']);
const COR = 0xffa04c;
const FRIA = 0x86c2b4;

const CHAMA_VS = `
  ${FOG_PARS}
  attribute vec2 aQ; attribute vec2 aS; varying vec2 vQ; varying float vF; varying float vFog;
  void main(){
    vQ = aQ; vF = aS.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    mv.xy += aQ * aS.x;
    vFog = ${fogFade('-mv.z')};
    gl_Position = projectionMatrix * mv;
  }`;
const CHAMA_FS = `
  uniform float uT; uniform float uDim; varying vec2 vQ; varying float vF; varying float vFog;
  void main(){
    // (a chama da vela: uma gota alta que treme; o miolo quase branco, a beira laranja, o pé azulado)
    float y = vQ.y * 0.5 + 0.5;
    float t = uT * 5.0 + vF * 9.0;
    float x = vQ.x + sin(t + y * 3.0) * 0.16 * y + sin(t * 2.3) * 0.08 * y;
    float alto = 0.86 + 0.1 * sin(t * 1.7) + 0.06 * sin(t * 4.1);
    float larg = 0.46 * sqrt(clamp(y * 4.5, 0.0, 1.0)) * (1.0 - smoothstep(0.12, alto, y));
    float d = larg - abs(x);
    if (d < 0.0 || y < 0.02) discard;
    vec3 c = mix(vec3(1.0, 0.36, 0.06), vec3(1.0, 0.93, 0.62), smoothstep(0.03, 0.2, d));
    c = mix(vec3(0.25, 0.3, 0.75), c, smoothstep(0.04, 0.2, y));
    gl_FragColor = vec4(c * (0.35 + 0.65 * uDim) * 1.5, 1.0);
  }`;
const BRILHO_FS = `
  uniform float uT; uniform float uDim; varying vec2 vQ; varying float vF; varying float vFog;
  ${BAYER4}
  void main(){
    float r = length(vQ);
    float k = pow(max(1.0 - r, 0.0), 2.2) * (0.2 + 0.03 * sin(uT * 7.0 + vF * 9.0)) * vFog * uDim;
    gl_FragColor = vec4(vec3(1.0, 0.56, 0.22) * k, 1.0);
  }`;

const quads = (l: { x: number; y: number; z: number; s: number; f: number }[], mat: THREE.ShaderMaterial, ordem: number) => {
  const p: number[] = [];
  const q: number[] = [];
  const s: number[] = [];
  for (const c of l)
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      p.push(c.x, c.y, c.z);
      q.push(a, b);
      s.push(c.s, c.f);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 2));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 2));
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 1;
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = ordem;
  return m;
};
let mats: { cera: THREE.Material; chama: THREE.ShaderMaterial; brilho: THREE.ShaderMaterial } | null = null;
const materiais = () => {
  if (mats) return mats;
  const sh = (fs: string, soma: boolean) => {
    const m = new THREE.ShaderMaterial({
      uniforms: withFog({}),
      vertexShader: CHAMA_VS,
      fragmentShader: fs,
      fog: true,
      transparent: soma,
      depthWrite: false,
      blending: soma ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    m.uniforms.uT = fxClock;
    m.uniforms.uDim = fxDim;
    return m;
  };
  mats = { cera: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x2a1408 }), chama: sh(CHAMA_FS, false), brilho: sh(BRILHO_FS, true) };
  return mats;
};

export interface Vela {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
}
// (na rua da s11, só nas pontas, no largo e no beco: nunca numa fachada, onde a luz escolheria uma das quatro placas, nem numa casa vazia)
const naRua = (x: number, z: number) => (Math.abs(x) < 3.2 && (z > -0.6 || z < -17.6)) || (x < -3.8 && z > -10.1 && z < -5.4) || (x > 3.8 && z > -10.2 && z < -8.8);
// ONDE: nos trechos livres do pé das paredes, o ponto mais longe de toda chama da sala e das velas já postas (com um gosto pelos cantos)
export function ondeVelas(nome: string, fogos: Emitter[], evita: { x: number; z: number }[]): Vela[] {
  const n = QUANTAS[nome] ?? 0;
  if (!n) return [];
  const cand: (Vela & { k: number })[] = [];
  for (const [L, x0, z0, x1, z1, c0, c1] of trechosPe(nome)) {
    if (nome === 'Encharcada' && L < -0.3) continue; // (o fundo das bacias: a água sobe até lá)
    if (nome === 'Sem Resposta' && L > 0.3) continue; // (na galeria da entrada a luz batia de cheio no parapeito)
    const len = Math.hypot(x1 - x0, z1 - z0);
    const tx = (x1 - x0) / len;
    const tz = (z1 - z0) / len;
    for (let s = 0.42; s <= len - 0.42; s += 0.35) {
      if (nome === 'Portas Iguais' && !naRua(x0 + tx * s, z0 + tz * s)) continue;
      const canto = (c0 && s < 0.8) || (c1 && len - s < 0.8);
      cand.push({ x: x0 + tx * s + tz * 0.2, y: L, z: z0 + tz * s - tx * 0.2, nx: tz, nz: -tx, k: canto ? 1.4 : 0 });
    }
  }
  const out: Vela[] = [];
  const longe = (c: Vela, p: { x: number; y?: number; z: number }) => Math.hypot(c.x - p.x, c.z - p.z, p.y === undefined ? 0 : Math.max(0, Math.abs(p.y - c.y) - 2.5) * 2);
  while (out.length < n) {
    let melhor: Vela | null = null;
    let nota = 0;
    for (const c of cand) {
      if (evita.some((p) => Math.hypot(c.x - p.x, c.z - p.z) < 3.2)) continue;
      const d1 = fogos.reduce((m, e) => Math.min(m, longe(c, e.pos)), 9);
      const d2 = out.reduce((m, o) => Math.min(m, longe(c, o)), 9);
      if (d1 < 3 || d2 < 3.4) continue;
      const v = Math.min(d1, 7) + Math.min(d2, 8) * 1.1 + c.k;
      if (v > nota) (nota = v), (melhor = c);
    }
    if (!melhor) break;
    out.push(melhor);
  }
  return out;
}

// os BROTOS de cristal: um cacho no pé da parede, um menor ao lado e a crosta miúda na junta
function poeCristais(grupo: THREE.Object3D, nome: string, emissores: Emitter[], onde: Vela[]) {
  const lf = criaLuzFria({ seed: 5000 + nome.length * 97 + nome.charCodeAt(0) });
  for (const o of onde) {
    const r = rng(Math.round(o.x * 733 + o.z * 1931) >>> 0);
    const em = (a: number, b: number, y: number) => new THREE.Vector3(o.x - o.nz * a + o.nx * (b - 0.17), o.y + y, o.z + o.nx * a + o.nz * (b - 0.17));
    const n = new THREE.Vector3(o.nx, 0.9 + r() * 0.5, o.nz);
    const lado = r() < 0.5 ? -1 : 1;
    lf.cacho(em(0, 0.03, 0.03), n, 0.26 + r() * 0.16, { quantos: 4 });
    lf.cacho(em(lado * (0.24 + r() * 0.14), 0.02, 0.02), new THREE.Vector3(o.nx - o.nz * lado * 0.4, 0.8, o.nz + o.nx * lado * 0.4), 0.13 + r() * 0.07, { quantos: 3 });
    lf.crosta(em(-0.5, 0.05, 0.01), em(0.5, 0.05, 0.01), new THREE.Vector3(o.nx, 1.2, o.nz), { tam: 0.055, passo: 0.12, falhas: 0.45 });
    const e = new Emitter(new THREE.Vector3(o.x + o.nx * 0.5, o.y + 0.55, o.z + o.nz * 0.5), FRIA, 11);
    e.range = 8;
    emissores.push(e);
  }
  for (const m of lf.malhas()) {
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = m.userData.pe = true; // (pe: a ferramenta do pé das paredes não as vê)
    grupo.add(m);
  }
}

export function poeVelas(grupo: THREE.Object3D, nome: string, emissores: Emitter[], evita: { x: number; z: number }[]) {
  const onde = ondeVelas(nome, emissores, evita);
  if (!onde.length) return;
  if (CRISTAL.has(nome)) return poeCristais(grupo, nome, emissores, onde);
  const pos: number[] = [];
  const nor: number[] = [];
  const cor: number[] = [];
  const chamas: Parameters<typeof quads>[0] = [];
  const brilhos: Parameters<typeof quads>[0] = [];
  const tubo = (x: number, y: number, z: number, r0: number, r1: number, h: number, c: THREE.Color, topo: number, torto: () => number) => {
    const N = 7;
    const pt = (i: number, r: number, yy: number) => [x + Math.cos((i / N) * 6.2832) * r, yy, z + Math.sin((i / N) * 6.2832) * r];
    const alt = Array.from({ length: N }, () => h * (1 - torto() * 0.12));
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const a = pt(i, r0, y);
      const b = pt(j, r0, y);
      const d = pt(i, r1, y + alt[i]);
      const e = pt(j, r1, y + alt[j]);
      const m = [x, y + h * 0.93, z];
      const an = ((i + 0.5) / N) * 6.2832;
      for (const [v, k] of [[a, 0.55], [d, topo], [b, 0.55], [b, 0.55], [d, topo], [e, topo]] as const) {
        pos.push(...v), nor.push(Math.cos(an), 0.25, Math.sin(an)), cor.push(c.r * k, c.g * k, c.b * k);
      }
      for (const v of [d, m, e]) pos.push(...v), nor.push(0, 1, 0), cor.push(c.r * topo * 1.15, c.g * topo * 1.05, c.b * topo * 0.9);
    }
  };
  const luzes: { e: Emitter; k: number; f: number }[] = [];
  for (const o of onde) {
    const r = rng(Math.round(o.x * 733 + o.z * 1931) >>> 0);
    const n = 3 + Math.floor(r() * 4);
    const ceras = [0xd9cba8, 0xcdb98e, 0xe4dcc4].map((c) => new THREE.Color(c));
    let alta = 0;
    const postas: [number, number, number][] = [];
    for (let k = 0; k < n; k++) {
      const R = 0.02 + r() * 0.016;
      let x = 0;
      let z = 0;
      for (let t = 0; t < 12; t++) {
        const a = (r() - 0.5) * 0.52; // (ao longo da parede)
        const b = r() * 0.24 - 0.06;
        x = o.x - o.nz * a + o.nx * b;
        z = o.z + o.nx * a + o.nz * b;
        if (postas.every(([px, pz, pr]) => Math.hypot(px - x, pz - z) > pr + R + 0.018)) break;
      }
      postas.push([x, z, R]);
      const h = 0.045 + r() ** 1.5 * 0.2;
      const c = ceras[Math.floor(r() * 3)];
      tubo(x, o.y + 0.004, z, R * (2 + r()), R * 1.5, 0.012 + r() * 0.012, c, 0.8, r); // (a cera que escorreu e secou em volta do pé)
      tubo(x, o.y + 0.006, z, R * 1.12, R, h, c, 1.1, r);
      if (k > 1 && r() < 0.3) continue; // (uma ou outra já apagou)
      const s = 0.034 + r() * 0.012;
      chamas.push({ x, y: o.y + h + s * 0.92, z, s, f: r() });
      alta = Math.max(alta, h);
    }
    const f = r();
    brilhos.push({ x: o.x, y: o.y + 0.16, z: o.z, s: 0.62, f });
    const e = new Emitter(new THREE.Vector3(o.x + o.nx * 0.5, o.y + alta + 0.42, o.z + o.nz * 0.5), COR, 12);
    e.range = 8;
    emissores.push(e);
    luzes.push({ e, k: 12, f });
  }
  const M = materiais();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  for (const m of [new THREE.Mesh(g, M.cera), quads(chamas, M.chama, 2), quads(brilhos, M.brilho, 3)]) {
    Object.assign(m.userData, { noCollide: true, noPlan: true, noShadow: true, pe: true });
    m.name = 'velas';
    grupo.add(m);
  }
  // (o tremor da luz: devagar, cada grupo no seu passo)
  return () => {
    const t = fxClock.value;
    for (const l of luzes) l.e.intensity = l.k * (0.93 + 0.05 * Math.sin(t * 6.1 + l.f * 40) + 0.04 * Math.sin(t * 11.3 + l.f * 90));
  };
}
