// A ARTE DA s15 «EMBAIXO DO RIO» (cenógrafo, docs/cap4/arte.md §s15): o que é só lugar, e a forma dos bancos.
// O LUGAR: uma galeria de serviço cavada por baixo do rio. A rocha do teto não aguentou sozinha: alguém a ESCOROU com madeira, uma viga a cada 1,75 m (o
// passo dos bancos: a fila e a obra andam juntas), apoiada em mísulas de pedra do lado dos ecos e em postes do lado da rocha, com tábuas por cima. As
// tábuas cederam onde a água achou caminho: ali ela pinga, junta em poças, escorre pela rocha e vai por um REGO rente à parede oeste até um ralo. A luz
// fria treme no chão e na rocha, como quem olha o rio por baixo. O lado LESTE, o dos ecos, fica seco, limpo e reto: nada sai da parede entre a cintura e
// as mísulas (a fila se lê de uma ponta à outra), e a luz que treme não passa nas lajes.
import * as THREE from 'three';
import type { Emitter, Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { blocoGeo, escadaDeMao, uvMetros, vara, type C4Mats } from './c4kit';
import { lanternaMalha } from './c4obraparada';
import { aguaMiuda, TOM, Vida } from './c4vida';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rockSheet } from '../rocha';
import { corLiquido, type LuzFria } from '../luzfria';
import { gotejo, poca, superficie } from '../agua';
import { musgo } from './c4verdeArte';
import { BAYER4, FOG_PARS, fogFade, fxClock, fxDim, withFog } from '../fx';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ══ O BANCO de um eco: um bloco só, com a FRENTE inclinada (de pé, a um passo, lê-se o nome nela) e o assento gasto; os pontos do nome, fundos e
// grandes, numa placa lisa mais clara. Dois desenhos por banco. O meio do banco na origem, a frente para -x; cabe na caixa de sempre ══
let bancoM: THREE.MeshLambertMaterial | null = null; // (a pedra do banco, um tom abaixo da placa do nome)
export function bancoEco(M: C4Mats, w: number, h: number, nome: readonly number[], seed: number) {
  const g = new THREE.Group();
  const hw = w / 2;
  const recuo = 0.15; // (quanto o alto da frente recua)
  const junta = (gs: THREE.BufferGeometry[]) => {
    const l = gs.map((q) => {
      const n = q.index ? q.toNonIndexed() : q;
      for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
      return n;
    });
    return mergeGeometries(l)!;
  };
  // o perfil (em x, y): o rodapé, a frente inclinada, o assento, as costas retas
  const y0 = 0.07;
  const y1 = h - 0.05;
  const sh = new THREE.Shape();
  sh.moveTo(-hw, 0);
  sh.lineTo(-hw, y0);
  sh.lineTo(-hw + recuo, y1);
  sh.lineTo(-hw + recuo - 0.03, h - 0.02);
  sh.lineTo(-hw + recuo, h);
  sh.lineTo(hw - 0.03, h);
  sh.lineTo(hw, h - 0.03);
  sh.lineTo(hw, 0);
  sh.closePath();
  const corpo = new THREE.ExtrudeGeometry(sh, { depth: w - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.0, bevelSegments: 1 }).translate(0, 0, -(w - 0.06) / 2);
  uvMetros(corpo, seed);
  // a placa do nome, deitada na frente inclinada
  const ang = Math.atan2(recuo, y1 - y0);
  const naFrente = (q: THREE.BufferGeometry, a: number, b: number, fora: number) => {
    // (a = ao longo de z; b = subindo pela frente, do meio dela; fora = para o lado de quem lê)
    q.rotateZ(-ang);
    const mx = -hw + recuo / 2;
    const my = (y0 + y1) / 2;
    return q.translate(mx + Math.sin(ang) * b - Math.cos(ang) * fora, my + Math.cos(ang) * b + Math.sin(ang) * fora, a);
  };
  const placa = naFrente(new THREE.BoxGeometry(0.03, 0.31, 0.42), 0, 0, 0.002);
  uvMetros(placa, seed + 3);
  const pedra = new THREE.Mesh(junta([corpo]), (bancoM ??= Object.assign(M.stone.clone(), { color: new THREE.Color(0xb0aaa0) })));
  pedra.castShadow = true;
  const clara = new THREE.Mesh(junta([placa]), M.stone); // (sem junta: uma junta escura no meio dos pontos lia como ponto)
  const pts = new THREE.Mesh(junta(nome.map((k) => naFrente(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 10).rotateZ(Math.PI / 2), ((k % 3) - 1) * 0.115, (1 - Math.floor(k / 3)) * 0.092, 0.017))), M.dark);
  for (const m of [clara, pts]) m.userData.noCollide = m.userData.noShadow = true;
  g.add(pedra, clara, pts);
  return g;
}

export interface ArteRio {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  lugares: number[]; // o z de cada banco
  pinga: [number, number][];
  patamar: { x0: number; x1: number; z1: number };
  lf: LuzFria;
  som?: (chave: string, onde: THREE.Vector3, alcance: number) => void; // (o que soa aqui: a gota no balde; a sala sabe se é hora)
  frias: Emitter[]; // (as luzes do cristal: tremem devagar, como se a água passasse na frente delas)
}
export function arteRio(o: ArteRio) {
  const { kit, B, M, boxes, rects, H, lf } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  let sd = 15011;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) & 0xffff) / 0x10000;
  const YV = 4.72; // o pé das vigas

  // ══ 1 · A ROCHA do oeste, em folhas (rente ao chão ela sai um palmo) ══
  const lu = Z1 - Z0;
  const folha = new THREE.Mesh(
    rockSheet({ origin: V(X0, 0, Z1), u: V(0, 0, -1), v: V(0, 1, 0), lu, lv: H + 0.1, cell: 0.55, amp: 0.3, freq: 0.7, seed: 15021, bulge: (_u, t) => 0.03 + 0.12 * Math.max(0, (t - 2.6) / 3), pin: (u, t) => Math.min(1, u / 0.4 + 0.1, (lu - u) / 0.4 + 0.1, 0.45 + t / 2.5) }),
    M.rock,
  );
  folha.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const naRocha = (y: number, z: number) => {
    ray.set(V(0, y, z), V(-1, 0, 0));
    const h = ray.intersectObject(folha, false)[0];
    return h ? { p: h.point, n: h.face!.normal.clone() } : { p: V(X0, y, z), n: V(1, 0, 0) };
  };
  // (a rocha e o ralo; o rego é raso: anda-se nele)
  rects.push([X0, Z0, X0 + 0.3, Z1]);
  boxes.push({ min: V(X0, 0, Z0), max: V(X0 + 0.4, H, Z1) });

  // ══ 2 · O ESCORAMENTO: as vigas entre um banco e outro (nunca em cima de um eco), as mísulas do leste, os postes do oeste, as tábuas ══
  const passo = o.lugares[1] - o.lugares[0];
  const zs: number[] = [];
  for (let z = o.lugares[o.lugares.length - 1] + passo / 2; z > Z0 + 0.5; z -= passo) zs.push(z);
  const xp = X0 + 0.42; // o eixo dos postes
  for (const [i, z] of zs.entries()) {
    const cede = i === 3 ? 0.05 : 0; // (uma viga cedeu um dedo no meio)
    const xm = (X0 + X1) / 2 - 0.3;
    if (cede) {
      vara(B, M.wood, V(X0 + 0.1, YV + 0.14, z), V(xm, YV + 0.14 - cede, z), 0.24, 0.26);
      vara(B, M.wood, V(xm, YV + 0.14 - cede, z), V(X1, YV + 0.14, z), 0.24, 0.26);
      // a tala: duas tábuas pregadas dos lados do lugar em que ela rachou
      for (const q of [-1, 1]) B.stone(1.3, 0.2, 0.05, M.wood, xm, YV + 0.13 - cede, z + q * 0.155);
    } else B.stone(X1 - X0 - 0.1, 0.28, 0.25, M.wood, 0.05, YV + 0.14, z);
    boxes.push({ min: V(X0, YV - 0.08, z - 0.2), max: V(X1, YV + 0.3, z + 0.2) });
    // o leste: a mísula de pedra, em dois degraus
    B.stone(0.42, 0.2, 0.4, M.collar, X1 - 0.21, YV - 0.1, z);
    B.stone(0.26, 0.2, 0.34, M.dressed, X1 - 0.13, YV - 0.3, z);
    boxes.push({ min: V(X1 - 0.42, YV - 0.4, z - 0.2), max: V(X1, YV, z + 0.2) });
    // o oeste: o poste no pé de pedra, a mão-francesa e a cunha
    B.stone(0.21, YV - 0.2, 0.21, M.woodV, xp, (YV + 0.2) / 2, z);
    const b = new THREE.Mesh(blocoGeo(0.4, 0.22, 0.4, 1510 + i), M.dressed);
    b.position.set(xp, 0.1, z);
    B.add(b);
    vara(B, M.woodV, V(xp + 0.08, YV - 0.95, z), V(xp + 0.88, YV, z), 0.13);
    B.stone(0.34, 0.07, 0.3, M.wood, xp, YV - 0.035, z);
    rects.push([X0, z - 0.2, xp + 0.2, z + 0.2]);
    boxes.push({ min: V(X0, 0, z - 0.2), max: V(xp + 0.2, YV, z + 0.2) }, { min: V(xp, YV - 1.0, z - 0.09), max: V(xp + 0.5, YV - 0.4, z + 0.09) }, { min: V(xp + 0.3, YV - 0.6, z - 0.09), max: V(xp + 0.95, YV, z + 0.09) });
  }
  // as tábuas, de viga a viga: as que faltam, faltam onde a água passou
  const pontas = [Z1, ...zs, Z0];
  for (let k = 0; k + 1 < pontas.length; k++) {
    const [zb, za] = [pontas[k], pontas[k + 1]];
    for (let x = X0 + 0.35; x < X1 - 0.1; x += 0.36) {
      const zm = (za + zb) / 2;
      if (o.pinga.some(([px, pz]) => Math.hypot(px - x, pz - zm) < 1.05) || rnd() < 0.2) continue;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, zb - za + 0.12), M.woodV);
      const uv = m.geometry.attributes.uv as THREE.BufferAttribute;
      const p = m.geometry.attributes.position as THREE.BufferAttribute;
      for (let q = 0; q < uv.count; q++) uv.setXY(q, (p.getX(q) + x) / 2.4, (p.getZ(q) + zm) / 2.4); // (o veio ao longo da tábua)
      m.position.set(x, YV + 0.31 + (k % 2) * 0.02, zm);
      m.rotation.z = (rnd() - 0.5) * 0.05;
      B.add(m);
    }
  }
  boxes.push({ min: V(X0, YV + 0.3, Z0), max: V(X1, H, Z1) });

  // ══ 3 · A ÁGUA: o rego rente à rocha (corre para o sul, até o ralo), as poças embaixo de cada goteira, os fios na pedra ══
  const xr = X0 + 0.92; // a beira do rego
  for (let z = Z0; z < Z1 - 0.1; ) {
    const L = Math.min(0.5 + rnd() * 0.45, Z1 - z);
    B.stone(0.13, 0.05, L - 0.02, M.dressed, xr + 0.05 + rnd() * 0.012, 0.018, z + L / 2);
    z += L;
  }
  const canal = superficie(kit, {
    geo: new THREE.PlaneGeometry(xr - X0, lu, 1, 1).rotateX(-Math.PI / 2).translate((X0 + xr) / 2, 0.02, (Z0 + Z1) / 2),
    flow: [0, 0.55],
    turb: 0.35,
    scale: 0.8,
    foam: 0,
    foamColor: 0x4a8a72,
    deep: 0x0a2226,
    lit: 0x2f6260,
    env: corLiquido.env,
    f0: 0.18,
    espelha: 1,
    opacidade: 0.8,
  });
  kit.zone('water', (x, z) => x < xr || o.pinga.some(([a, b]) => Math.hypot(x - a, z - b) < 0.6));
  // o ralo no pé da parede da porta
  B.stone(0.56, 0.34, 0.04, M.dark, (X0 + xr) / 2 + 0.06, 0.18, Z1 - 0.02);
  for (let k = 0; k < 5; k++) B.stone(0.035, 0.34, 0.05, M.iron, (X0 + xr) / 2 - 0.16 + k * 0.11, 0.18, Z1 - 0.045);
  B.stone(0.7, 0.09, 0.1, M.collar, (X0 + xr) / 2 + 0.06, 0.39, Z1 - 0.05);
  boxes.push({ min: V(X0, 0, Z1 - 0.12), max: V(xr + 0.12, 0.45, Z1) });
  const pocas = o.pinga.map(([x, z], i) => poca(kit, () => kit.emitters, x, 0.016, z, 0.78 - i * 0.06));
  const anel = { anel: (x: number, z: number, a = 1) => pocas.reduce((m, q, i) => (Math.hypot(o.pinga[i][0] - x, o.pinga[i][1] - z) < 0.8 ? q : m), canal).anel(x, z, a) } as unknown as Parameters<typeof gotejo>[1];
  // (as gotas de quem pôs um balde embaixo batem na água dele: `NO_BALDE`, a altura da água; na goteira do meio, a pior, chove)
  const NO_BALDE: Record<number, number> = { 0: 0.27, 2: 0.25 };
  const segunda = o.pinga.map(([x, z], i) => ({ x: x + 0.28, z: z - 0.22, yTop: YV + 0.3, yBot: NO_BALDE[i] ?? 0.02, period: 4.7 + i * 0.5, phase: 2 + i }));
  const chuva = Array.from({ length: 11 }, (_, k) => ({ x: o.pinga[1][0] - 0.45 + rnd() * 1.0, z: o.pinga[1][1] - 0.6 + rnd() * 1.2, yTop: YV + (k % 3 ? 0.3 : 0), yBot: 0.02, period: 1.3 + rnd() * 1.5, phase: rnd() * 3 }));
  const anel2 = { anel: (x: number, z: number, a = 1) => anel.anel(x, z, chuva.some((c) => c.x === x && c.z === z) ? a * 0.2 : a) } as unknown as Parameters<typeof gotejo>[1]; // (a chuva miúda mal arranha a poça)
  const gotas = gotejo(kit, anel2, [...o.pinga.map(([x, z], i) => ({ x, z, yTop: H - 0.45, yBot: 0.02, period: 2.9 + i * 0.7, phase: i * 1.3 })), ...segunda, ...chuva], undefined, corLiquido.gota);
  for (const [y, z, w] of [[4.3, -9.35, 0.18], [3.7, -5.9, 0.14], [4.1, -13.9, 0.13]] as const) {
    const a = naRocha(y, z);
    const b = naRocha(0.12, z + 0.2);
    lf.fio(a.p.addScaledVector(a.n, 0.05), b.p.addScaledVector(b.n, 0.05), V(1, 0, 0), { w });
    lf.cacho(naRocha(y + 0.1, z).p, V(1, -0.2, 0), 0.22 + w, { quantos: 4 });
  }
  const volta = [-1, -1, -1];
  kit.fxUpd.push((_dt, t) => {
    // (a gota do norte bate na água do balde, a do sul na do pote: o som no instante em que o anel abre)
    for (const i of [0, 2]) {
      const g = segunda[i];
      const n = Math.floor((t + g.phase + 0.05) / g.period);
      if (n !== volta[i] && volta[i] >= 0) o.som?.(i ? 'pote' : 'balde', V(g.x, NO_BALDE[i], g.z), i ? 7 : 9);
      volta[i] = n;
    }
    canal.update();
    for (const p of pocas) p.update();
    gotas.update(t);
    for (const [i, e] of o.frias.entries()) e.intensity = 27 * (0.9 + 0.09 * Math.sin(t * 1.7 + i * 2.1) + 0.05 * Math.sin(t * 3.9 + i * 1.3));
  });
  // o LIMO: na rocha rente ao rego, no pé dos postes, na madeira molhada das goteiras
  {
    const gs: THREE.BufferGeometry[] = [];
    for (const [y, z, t] of [[0.42, -12.4, 1.0], [0.36, -10.7, 0.8], [0.4, -9.0, 1.1], [0.38, -6.9, 0.8], [0.36, -5.2, 1.0], [0.4, -2.1, 0.9]] as const) {
      const h = naRocha(y, z);
      gs.push(new THREE.PlaneGeometry(t, t * 0.8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), h.n)).translate(h.p.x + h.n.x * 0.06, h.p.y, h.p.z + h.n.z * 0.06));
    }
    for (const [x, z, t] of [[xr + 0.3, -11.2, 0.7], [xr + 0.26, -7.4, 0.8], [xr + 0.3, -3.5, 0.65], [X0 + 1.2, -14.9, 0.8]] as const) gs.push(new THREE.PlaneGeometry(t, t).rotateX(-Math.PI / 2).rotateY(z).translate(x, 0.012, z));
    const m = new THREE.Mesh(mergeGeometries(gs)!, musgo());
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    m.renderOrder = 1;
    kit.group.add(m);
  }
  for (const [x, z] of o.pinga) {
    const d = kit.damp(x + 0.1, 0.01, z, 0, 0, 2.3);
    d.rotation.set(-Math.PI / 2, 0, x);
    d.userData.merge = true;
  }

  // ══ 4 · A LUZ QUE TREME: a rede do rio no chão e na rocha (soma, em pixel, dois degraus); nunca na parede dos ecos ══
  {
    const chao = new THREE.PlaneGeometry(4.6, lu - 0.2).rotateX(-Math.PI / 2).translate(X0 + 2.95, 0.028, (Z0 + Z1) / 2);
    const par = new THREE.PlaneGeometry(lu - 0.2, 3.9).rotateY(Math.PI / 2).translate(X0 + 0.48, 2.3, (Z0 + Z1) / 2);
    const g = mergeGeometries([chao, par])!;
    const mat = new THREE.ShaderMaterial({
      uniforms: withFog({}),
      fog: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `${FOG_PARS}
        varying vec2 vP; varying float vY; varying float vFog;
        void main(){
          vP = abs(normal.y) > 0.5 ? position.xz : position.zy * vec2(1.0, 0.8);
          vY = abs(normal.y) > 0.5 ? smoothstep(2.35, 0.9, position.x) * smoothstep(-3.7, -2.4, position.x) : smoothstep(0.3, 1.2, position.y) * smoothstep(4.3, 2.6, position.y);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vFog = ${fogFade('-mv.z')};
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform float uT; uniform float uDim; varying vec2 vP; varying float vY; varying float vFog;
        ${BAYER4}
        float rede(vec2 p, float t){
          vec2 q = p * 2.1;
          float c = 0.0;
          for (int i = 0; i < 3; i++) {
            float f = float(i);
            q += vec2(sin(q.y * 1.7 + t * (0.7 + f * 0.2) + f), cos(q.x * 1.5 - t * (0.6 + f * 0.17) + f * 2.0)) * 0.42;
            c += 1.0 / max(0.12, length(vec2(sin(q.x + f), cos(q.y - f))) * 3.0);
          }
          return c / 3.0;
        }
        void main(){
          vec2 px = floor(vP * 26.0) / 26.0;
          float k = rede(px, uT * 0.9);
          float mancha = 0.55 + 0.45 * sin(px.x * 0.9 + uT * 0.21) * sin(px.y * 0.7 - uT * 0.17);
          k = smoothstep(0.5, 1.5, k) * mancha * vY;
          k = floor(k * 3.0 + 0.5) / 3.0;
          gl_FragColor = vec4(vec3(0.36, 0.72, 0.62) * k * 0.3 * vFog * uDim, 1.0);
        }`,
    });
    mat.uniforms.uT = fxClock;
    mat.uniforms.uDim = fxDim;
    const m = new THREE.Mesh(g, mat);
    m.renderOrder = 4;
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    kit.group.add(m);
  }

  // ══ 5 · O DESGASTE: por onde se lê a fila (a escada → ao longo dos bancos → a porta) ══
  {
    const n0 = kit.group.children.length;
    kit.wear([[-0.2, o.patamar.z1 + 1.7], [0.9, -10.6], [1.1, -3.0], [-0.1, Z1 - 0.6]], 1.25);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
  }

  // ══ 6 · QUEM ESCOROU O TETO, e a água que continua entrando ══ (tudo do lado oeste e nos cantos: o caminho e a parede dos ecos ficam livres; nada
  // passa de 1 m de altura entre quem lê e as lajes)
  const vd = new Vida(kit, B, M, boxes, rects, 15601);
  const ag = aguaMiuda(kit);
  const zv = (k: number) => zs[k]; // (as vigas, do sul para o norte)
  const barril = V(0, 0, 0); // (onde a calha cai: a sala põe ali o som da bica)
  {
    // a CALHA de tábua, pendurada em duas varas deitadas entre as vigas: pega o que cai no meio da galeria e leva ao barril, que transborda no rego
    const z = (zv(4) + zv(5)) / 2;
    const [a, b] = [V(1.12, 4.3, z), V(-2.28, 3.7, z)];
    const at = (x: number) => a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y);
    vd.vara(M.wood, a, b, 0.03, 0.22);
    for (const q of [-1, 1]) vd.vara(M.wood, a.clone().add(V(0, 0.05, q * 0.115)), b.clone().add(V(0, 0.05, q * 0.115)), 0.15, 0.03);
    for (const x of [0.45, -1.55]) {
      vd.vara(M.woodV, V(x, YV - 0.045, zv(4) + 0.22), V(x + 0.05, YV - 0.045, zv(5) - 0.22), 0.085);
      const y = at(x);
      vd.corda([V(x - 0.02, YV - 0.02, z - 0.13), V(x, y - 0.03, z - 0.15), V(x, y - 0.045, z + 0.15), V(x + 0.03, YV - 0.02, z + 0.13)], 0.036);
      vd.geo(new THREE.BoxGeometry(0.1, 0.09, 0.12).translate(x, YV - 0.03, z + 0.13), TOM.corda);
    }
    for (const [x0, x1] of [[-2.32, -1.2], [-1.2, 0], [0, 1.15]]) boxes.push({ min: V(x0, at(x0) - 0.05, z - 0.14), max: V(x1, at(x1) + 0.14, z + 0.14) });
    ag.bica(V(0.96, H - 0.35, z), at(0.96) + 0.03, { w: 0.06 });
    ag.corre(V(1.02, at(1.02) + 0.03, z), V(-2.28, at(-2.28) + 0.03, z), 0.17);
    const [bx, h] = [-2.5, 0.68];
    ag.bica(V(-2.29, b.y + 0.02, z), h - 0.05, { w: 0.1, sai: V(-0.26, 0, 0) });
    barril.set(bx, h, z);
    vd.tina(bx, z, { r: 0.34, h, barriga: 1.08, nivel: 0.9 });
    ag.flor(bx, h - 0.045, z, 0.285, { ferve: true });
    const beira = (an: number, y: number) => ({ p: V(bx + Math.cos(an) * (y > 0.4 ? 0.36 : 0.35), y, z + Math.sin(an) * (y > 0.4 ? 0.36 : 0.35)), n: V(Math.cos(an), 0, Math.sin(an)) });
    for (const an of [2.5, 3.7]) ag.veio([beira(an, h), beira(an, 0.4), beira(an, 0.015)], 0.17);
  }
  // os baldes: quem veio aparar a goteira deixou um embaixo dela, outro caído; na do sul, um pote de barro
  segunda.forEach((g, i) => {
    if (!(i in NO_BALDE)) return;
    if (i === 0) vd.balde(g.x, g.z, { r: 0.2, h: 0.32 });
    else vd.pote(g.x, g.z, 0.31, { tipo: 'pote', cor: TOM.barro });
    ag.flor(g.x, NO_BALDE[i], g.z, i === 0 ? 0.178 : 0.118, { periodo: g.period, fase: (g.phase + 0.05) / g.period });
  });
  vd.balde(-2.2, -12.25, { tomba: true, ry: 0.7 });
  vd.pote(-1.42, -4.3, 0.11, { tipo: 'tigela', cor: TOM.barro, solido: false });
  // a água que desce pela rocha (a do rio, escura; o verde é o outro líquido) e os peixes que ela trouxe, cegos, no rego
  const saida = (y: number, z: number) => {
    // (o ponto mais saído da pedra em volta: a lâmina passa por cima das quinas, não por dentro delas)
    const l = [-0.09, 0, 0.09].flatMap((a) => [-0.12, 0, 0.12].map((b) => naRocha(Math.max(0.02, y + a), z + b)));
    return { p: V(Math.max(...l.map((h) => h.p.x)) + 0.03, y, z), n: V(1, 0, 0) };
  };
  for (const [z0, y0, w, d] of [[-12.5, 4.5, 0.34, 0.25], [-7.05, 4.6, 0.46, -0.2], [-3.75, 4.4, 0.3, 0.15], [-10.6, 4.55, 0.24, 0.1]] as const) {
    const n = 20;
    ag.veio(Array.from({ length: n + 1 }, (_, k) => saida(y0 + ((0.05 - y0) * k) / n, z0 + d * Math.sin((k / n) * 4.2))), w);
  }
  for (const [za, zb, L] of [[-15.2, -10.4, 0.2], [-11.5, -6.0, 0.24], [-6.8, -1.2, 0.18], [-4.5, -1.0, 0.22]] as const) ag.peixe(X0 + 0.74, 0.036, za, zb, L);
  // as RAÍZES do que cresce no leito, pelos buracos das tábuas
  const RAIZ = TOM.raiz.map((v) => v * 0.3); // (escuras: estão a um palmo da luz do cristal)
  for (const [x, z] of o.pinga)
    for (let k = 0; k < 7; k++) {
      const [px, pz, L] = [x - 0.7 + rnd() * 1.4, z - 0.6 + rnd() * 1.2, 0.5 + rnd() * 1.1];
      const y = H - 0.25;
      const p1 = V(px + (rnd() - 0.5) * 0.3, y - L * 0.55, pz + (rnd() - 0.5) * 0.3);
      vd.corda([V(px, y, pz), p1, V(p1.x + (rnd() - 0.5) * 0.25, y - L, p1.z + (rnd() - 0.5) * 0.25)], 0.032, 0.07, RAIZ);
      vd.corda([p1, V(p1.x + (rnd() - 0.5) * 0.5, y - L * 0.95, p1.z + (rnd() - 0.5) * 0.5)], 0.02, 0.05, RAIZ);
    }
  { // a ESCADA na viga do sul, com o buraco por fechar em cima; as cunhas e o malho no pé
    const z = zv(1);
    escadaDeMao(B, M, V(-1.75, 0, z + 0.98), V(-1.75, YV + 0.12, z + 0.2), V(1, 0, 0), { larg: 0.5 });
    rects.push([-2.05, z + 0.1, -1.45, z + 1.02]);
    for (let k = 0; k < 4; k++) boxes.push({ min: V(-2.05, k * 1.15, z + 0.76 - k * 0.19), max: V(-1.45, (k + 1) * 1.15, z + 1.02 - k * 0.19) });
    kit.contact(-1.75, z + 0.95, 1.0, 0.7);
    vd.cesto(-2.35, z + 1.0, { r: 0.23, h: 0.27, cheio: TOM.tabua });
    vd.peca(M.wood, 0.14, 0.14, 0.27, -1.05, 0.07, z + 1.2, 0.5);
    vd.vara(M.woodV, V(-1.05, 0.08, z + 1.2), V(-0.86, 0.025, z + 0.72), 0.045);
  }
  { // o CAVALETE: a escora nova, serrada até a metade; a serra ficou no corte, a serragem embaixo
    const [x, z] = [-2.2, -5.85];
    for (const q of [-0.62, 0.62]) vd.cavalete(x, z + q, { L: 0.42, h: 0.62, ry: Math.PI / 2 });
    vd.peca(M.woodV, 0.2, 0.2, 1.3, x + 0.02, 0.73, z - 0.42, 0.02);
    vd.peca(M.woodV, 0.2, 0.2, 0.72, x + 0.02, 0.73, z + 0.63, 0.02);
    vd.peca(M.woodV, 0.2, 0.1, 0.1, x + 0.02, 0.68, z + 0.25, 0.02);
    vd.peca(M.chain, 0.86, 0.13, 0.012, x + 0.24, 0.79, z + 0.25, 0, 0, 0.16);
    vd.peca(M.wood, 0.05, 0.24, 0.05, x + 0.69, 0.85, z + 0.25, 0, 0, 0.16);
    vd.solido(x - 0.3, 0, z - 1.08, x + 0.3, 0.84, z + 1.0);
    vd.solido(x + 0.3, 0.6, z + 0.18, x + 0.76, 1.02, z + 0.32); // (a serra, com o cabo para fora)
    kit.contact(x, z, 1.1, 2.4);
    vd.roda([[0.34, 0.006], [0.18, 0.03], [0.001, 0.055]], 9, (k, i) => TOM.linho.map((v) => v * (0.36 + ((i + k) % 3) * 0.05)), vd.em(x + 0.3, 0, z + 0.28));
    for (let k = 0; k < 7; k++) vd.peca(M.wood, 0.05 + rnd() * 0.12, 0.025, 0.04 + rnd() * 0.05, x + 0.15 + rnd() * 0.6, 0.014, z - 0.7 + rnd() * 1.5, rnd() * 3);
  }
  vd.tabuas(-2.28, -10.12, { n: 4, L: 1.05, larg: 0.25, ry: 0.05 });
  { // o canto do norte, atrás do patamar: as escoras de reserva em pé, a corda, os sacos que seguravam a água
    for (const [x, zp, y, w] of [[-3.2, -15.05, 3.7, 0.15], [-2.98, -15.2, 4.2, 0.13], [-2.74, -14.95, 3.3, 0.17], [-2.52, -15.15, 3.9, 0.12], [-2.36, -15.3, 2.8, 0.14]] as const) vd.vara(M.woodV, V(x, 0.02, zp), V(x + 0.1, y, Z0 + 0.12 + w * 0.6), w);
    vd.solido(X0 + 0.3, 0, Z0, o.patamar.x0, 2.0, Z0 + 1.15);
    boxes.push({ min: V(X0 + 0.3, 2.0, Z0), max: V(o.patamar.x0 + 0.06, 4.3, Z0 + 0.6) });
    vd.rolo(-2.6, -14.45, 0.23, 4);
    for (const [x, y, z, r] of [[-2.44, 0, -13.72, 0.2], [-2.4, 0, -13.2, -0.15], [-2.46, 0.2, -13.46, 0.1]] as const) vd.saco(x, y, z, r);
    vd.solido(-2.72, 0, -13.95, -2.14, 0.45, -12.98);
    kit.contact(-2.42, -13.45, 1.0, 1.5);
    // a lanterna de quem trabalhava ali, num braço cravado no poste
    const lt = lanternaMalha(M.iron, kit);
    const [lx, lz] = [xp + 0.42, zv(7)];
    lt.position.set(lx, 3.05, lz);
    kit.group.add(lt);
    B.stone(0.46, 0.05, 0.05, M.iron, lx - 0.18, 3.07, lz);
    boxes.push({ min: V(xp, 2.45, lz - 0.18), max: V(lx + 0.18, 3.12, lz + 0.18) });
    const luz = kit.light(lx + 0.6, 2.7, lz + 0.35, 0xffb070, 15);
    luz.range = 7;
    luz.moth = V(lx + 0.3, 2.85, lz);
    luz.mothN = V(1, 0, 0);
  }
  // no canto do leste, embaixo da pedra do começo: o que alguém trouxe para passar o turno
  vd.pote(3.36, -15.62, 0.44, { cor: TOM.barro });
  vd.pote(2.98, -15.74, 0.27, { tipo: 'pote', cor: TOM.barro2 });
  vd.dobrado(2.55, 0.0, -15.72, TOM.anil, 0.36, 0.28, 0.2);
  vd.fim();
  ag.fim();
  B.add(folha);
  return { barril };
}
