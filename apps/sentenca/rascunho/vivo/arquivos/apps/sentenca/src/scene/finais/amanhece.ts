// LÁ FORA (o final secreto, docs/cap7/secreto.md, planos 11 e 12), no mesmo lugar em que a Casa se abriu (casaAberta.ts). Primeiro para trás: a noite que ainda há, as últimas estrelas, a sombra dele
// comprida por cima das pedras deitadas; e os olhos vão dando a volta até ao dia. Depois o chão: o manto dela dobrado, a chave em cima, a folha; as pegadas; e, no alto da encosta, alguém.
// Não é o campo do Absolver: aquele é o dia feito, azul e sem ninguém. Este está a nascer, a erva está na sombra e molhada, e espera-se por ele.
import * as THREE from 'three';
import type { Quadro } from '../engine/finais';
import { configStore } from '../../story/config';
import { makeCorpo } from '../corpo';
import { noise3, pxTex } from '../fundo';
import { acaso, type Dado, entre, fazChave, limita, macio, passa, V } from './base';
import { ALI, encosta, type fazCasaAberta, TRILHO } from './casaAberta';
import { DUR, PESSOA } from './lancarTempos';
import { fraco } from './recuo';
import { fazRelva, type Pe } from './relva';

type Casa = ReturnType<typeof fazCasaAberta> extends Generator<unknown, infer T> ? T : never;

// O MANTO DOBRADO: o pano dela em quatro voltas, com a barra de ouro na beira de cada uma e o forro vermelho numa dobra
function mantoDobrado() {
  const g = new THREE.Group();
  const roxo = new THREE.MeshLambertMaterial({ color: 0x5a4494, emissive: 0x1c1236 });
  const claro = new THREE.MeshLambertMaterial({ color: 0x7656b4, emissive: 0x1e1438 });
  const forro = new THREE.MeshLambertMaterial({ color: 0x8c1f36, emissive: 0x200810 });
  const ouro = new THREE.MeshLambertMaterial({ color: 0xc89c44, emissive: 0x3a2a0c });
  const volta = (w: number, h: number, d: number, y: number, s: number, m: THREE.Material, x = 0, z = 0) => {
    const geo = new THREE.BoxGeometry(w, h, d, 14, 4, 12);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      let [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
      // (a beira da dobra é redonda, e o pano cede)
      const [u, v] = [Math.abs(a) / (w / 2), Math.abs(c) / (d / 2)];
      const f = Math.min(1, (1 - Math.max(u, v)) / 0.16);
      b *= 0.35 + 0.65 * Math.sqrt(Math.max(0, 1 - (1 - f) ** 2));
      a += 0.012 * noise3(c * 9, y * 30, s, 3);
      c += 0.012 * noise3(a * 9, y * 30, s + 5, 3);
      b += 0.014 * noise3(a * 7 + s, c * 7, s, 5) * (b > 0 ? 1 : 0.3);
      p.setXYZ(i, a, b, c);
    }
    geo.computeVertexNormals();
    const me = new THREE.Mesh(geo, m);
    me.position.set(x, y + h / 2, z);
    me.rotation.y = 0.05 * Math.sin(s * 3);
    me.castShadow = me.receiveShadow = true;
    g.add(me);
    return me;
  };
  volta(0.66, 0.085, 0.46, 0, 1, roxo);
  volta(0.63, 0.03, 0.45, 0.07, 2, forro, 0.004, -0.012);
  volta(0.64, 0.08, 0.44, 0.09, 3, claro);
  volta(0.61, 0.07, 0.42, 0.155, 4, roxo, -0.01, 0.006);
  // a barra: um fio de ouro ao longo das duas voltas de cima, e o canto que ficou de fora (a ponta, de onde saem as pegadas)
  for (const [y, d, w] of [[0.128, 0.226, 0.6], [0.19, 0.212, 0.57]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.018, 0.012), ouro);
    b.position.set(0, y, -d);
    g.add(b);
  }
  const ponta = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26, 6, 5).rotateX(-Math.PI / 2), roxo.clone());
  (ponta.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
  const p = ponta.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, 0.02 + 0.05 * passa(-p.getX(i), -0.15, 0.15) + 0.012 * Math.sin(p.getX(i) * 30));
  ponta.geometry.computeVertexNormals();
  ponta.position.set(0.4, 0, 0.14);
  ponta.rotation.y = -0.5;
  ponta.castShadow = true;
  g.add(ponta);
  return { g, alto: 0.232 };
}

// AS PEGADAS: a erva pisada, um pé e outro, e o risco escuro no orvalho que se vê de longe. Assentam no chão da encosta
// (os primeiros, que se veem de perto, são os da relva.ts: desenham-se aqui por último, e no plano do chão ficam de fora)
const DE_PERTO = 5;
function pegadas() {
  const g = new THREE.Group();
  const perto: Pe[] = [];
  const L = TRILHO.getLength();
  const n = Math.floor(L / 0.62);
  const forma = document.createElement('canvas');
  forma.width = 10;
  forma.height = 20;
  const x = forma.getContext('2d')!;
  x.fillStyle = '#ffffff';
  for (const [a, b, w, h] of [[2, 0, 6, 1], [1, 1, 8, 7], [2, 8, 6, 3], [3, 11, 4, 2], [2, 13, 6, 5], [3, 18, 4, 1]]) x.fillRect(a, b, w, h);
  const mat = new THREE.MeshLambertMaterial({ map: pxTex(forma, false), alphaTest: 0.5, color: 0x16241f, emissive: 0x080e0c, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 });
  const pes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 0.3).rotateX(-Math.PI / 2), mat, n);
  const m = new THREE.Matrix4();
  const [a, b, c] = [V(), V(), V()];
  const normal = (px: number, pz: number) => V(encosta(px - 0.2, pz) - encosta(px + 0.2, pz), 0.4, encosta(px, pz - 0.2) - encosta(px, pz + 0.2)).normalize();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.4) / n;
    const p = TRILHO.getPointAt(u);
    const d = TRILHO.getTangentAt(u).setY(0).normalize();
    const lado = i % 2 ? 1 : -1;
    const [px, pz] = [p.x - d.z * 0.12 * lado, p.z + d.x * 0.12 * lado];
    const nn = normal(px, pz);
    if (i < DE_PERTO) perto.push({ x: px, z: pz, d: d.clone(), lado });
    // (a ponta do pé, o −z da figura, vai para onde ela foi)
    c.copy(d).negate().addScaledVector(nn, d.dot(nn)).normalize();
    a.crossVectors(nn, c).normalize();
    m.makeBasis(a, nn, c).setPosition(b.set(px, encosta(px, pz) + 0.045, pz));
    pes.setMatrixAt(n - 1 - i, m);
  }
  pes.receiveShadow = true;
  g.add(pes);
  // o risco no orvalho: uma fita com a beira comida, mais larga ao longe para não se perder
  const K = 70;
  const pos: number[] = [];
  const idx: number[] = [];
  const cor: number[] = [];
  for (let i = 0; i <= K; i++) {
    const p = TRILHO.getPointAt(i / K);
    const d = TRILHO.getTangentAt(i / K).setY(0).normalize();
    const w = (0.2 + 0.09 * (i / K)) * (0.8 + 0.5 * acaso(i, 3));
    for (const s of [-1, 0, 1]) {
      const [px, pz] = [p.x - d.z * w * s, p.z + d.x * w * s];
      pos.push(px, encosta(px, pz) + 0.03, pz);
      cor.push(1, 1, 1, s ? 0 : 0.85 * passa(i, 1, 6));
    }
    if (i) for (const k of [0, 1]) {
      const q = i * 3 + k;
      idx.push(q - 3, q, q - 2, q - 2, q, q + 1);
    }
  }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(cor, 4));
  geo.setIndex(idx);
  const fita = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1d3230, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }));
  fita.renderOrder = 1;
  g.add(fita);
  return { g, perto, longe: (so: boolean) => void (pes.count = so ? n - DE_PERTO : n) };
}

// (`miudo`: a tela tem poucas linhas, e a folha lê-se de mais perto)
export function* fazLaFora(H: Casa, dado: Dado, papel: THREE.Texture, miudo: () => boolean) {
  const g = new THREE.Group();
  H.c.g.add(g);
  const manto = mantoDobrado();
  manto.g.position.copy(ALI).add(V(0.02, 0, 0.42));
  g.add(manto.g);
  yield;
  const chave = fazChave(true);
  chave.scale.setScalar(0.62);
  chave.position.copy(manto.g.position).add(V(0.02, manto.alto + 0.016, 0));
  chave.rotation.y = Math.PI + 0.35;
  g.add(chave);
  // a folha, à frente: papel novo, com as pontas um nada levantadas
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.4, 8, 6).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshLambertMaterial({ map: papel, side: THREE.DoubleSide, color: 0x9c948e, emissive: 0x6a6462, emissiveMap: papel }));
  {
    const p = folha.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.012 + 0.02 * Math.pow(Math.abs(p.getX(i)) / 0.23, 3) + 0.012 * Math.pow(Math.max(0, p.getZ(i)) / 0.2, 2));
    folha.geometry.computeVertexNormals();
  }
  folha.position.copy(ALI).add(V(0, 0.012, -0.08));
  folha.rotation.y = -0.04;
  folha.castShadow = folha.receiveShadow = true;
  yield;
  const marcas = pegadas();
  yield;
  g.add(folha, marcas.g);
  // a relva de perto, só para o plano do chão
  const relva = yield* fazRelva(marcas.perto, V(ALI.x - 0.03, ALI.y + 1.12, ALI.z - 0.95), miudo() || fraco());
  g.add(relva);
  // ALGUÉM: gente como ele, sem manto. Contra o sol: vê-se a figura e a beira acesa dela
  // (a cor vai pela altura: o cabelo e a pele, a túnica clara dos condenados, as pernas)
  const pano = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  pano.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAlto;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlto = position.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAlto;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vAlto > 1.6 ? vec3(0.02, 0.015, 0.02) : vAlto > 1.43 ? vec3(0.05, 0.028, 0.026) : vAlto > 0.62 ? vec3(0.07, 0.06, 0.085) : vec3(0.05, 0.03, 0.03);');
  };
  pano.customProgramCacheKey = () => 'finais-alguem';
  pano.fog = false; // (a névoa da manhã clareava-a: uma silhueta é escura)
  const alguem = makeCorpo(pano);
  alguem.malha.castShadow = true;
  const quem = new THREE.Group();
  quem.add(alguem.malha);
  const fim = TRILHO.getPointAt(1).add(V(-0.1, 0, 0.5));
  quem.position.set(fim.x, encosta(fim.x, fim.z) - 0.02, fim.z);
  g.add(quem);
  // a manhã no peito dela, que vem do céu todo
  const lume = H.c.kit.light(ALI.x + 0.7, ALI.y + 1.5, ALI.z - 1.0, 0xdcd4e4, 0);
  lume.range = 6;

  const poePessoa = (dt: number, t: number) => {
    // de costas (olha para o dia); volta-se primeiro com a cabeça, depois com o corpo, e fica
    const v = macio(limita((t - PESSOA) / 1.7, 0, 1));
    alguem.update(Math.max(1e-3, dt), { yaw: 0, pitch: 0.06 * v, bob: 0, amp: 0, dado: false });
    quem.rotation.y = Math.PI * (1 - v) + 0.12 * v;
  };
  const dia = (t: number) => {
    H.poe(99);
    H.vento(t);
    H.raiosFora();
  };
  return {
    lume,
    // 11. dá a volta com os olhos, da noite para o dia
    fora(q: Quadro) {
      dia(q.t + 70);
      lume.intensity = 0;
      const de = V(0, 1.68, -0.6);
      H.noSitio(0, 0);
      H.ele.visible = true;
      H.ele.position.set(0.35, 0, -1.25);
      H.corpo.update(Math.max(1e-3, q.dt), { yaw: 0, pitch: 0.12, bob: 0, amp: 0, dado: false });
      poePessoa(q.dt, 0);
      relva.visible = false;
      marcas.longe(false);
      quem.visible = false; // (daqui ainda não se deve dar por ela)
      // o companheiro, na pedra ao lado dele: olha para ele, e depois para onde ele olha
      H.c.g.add(dado.g);
      dado.brilho(2); // (à luz do dia, os riscos do rosto têm de se ver)
      const vira = macio(limita((q.t - 5.5) / 0.8, 0, 1));
      dado.g.visible = true;
      dado.g.scale.setScalar(0.36);
      dado.g.position.set(1.15, 0.18 + 0.09 * Math.max(0, Math.sin(Math.PI * vira)), 3.75);
      dado.g.rotation.set(0, entre(Math.PI + 0.45, 0.55, vira), 0);
      dado.olha({ ex: 0, ey: vira > 0.5 ? -1 : -2, by: -2, expr: 'alegria', closed: q.t > 4.8 && q.t < 4.92 });
      const pouco = configStore.get().reduceMotion;
      // (azimute, de +z: 180 = para trás; vai por poente)
      const u = macio(limita((q.t - 0.5) / 4.9, 0, 1));
      const az = (entre(pouco ? 40 : 158, -7, u) * Math.PI) / 180;
      const alto = entre(entre(0.02, 0.2, passa(u, 0, 0.45)), -0.1, passa(u, 0.45, 1));
      H.c.cam(q, de, V(de.x + Math.sin(az) * Math.cos(alto) * 10, de.y + Math.sin(alto) * 10, de.z + Math.cos(az) * Math.cos(alto) * 10), entre(66, 56, u), q.t === 0, 0.6);
    },
    // 12. o último plano
    folha(q: Quadro) {
      const t = q.t;
      dia(t + 80);
      dado.g.removeFromParent();
      H.ele.visible = false;
      relva.visible = true;
      marcas.longe(true);
      quem.visible = true;
      poePessoa(q.dt, t);
      const olho = V(ALI.x - 0.05, 0, ALI.z - 0.95);
      H.noSitio(olho.x, 0);
      lume.intensity = 2.2;
      // o tempo de ler duas vezes; depois os olhos vão pelas pegadas, uma a uma, até lá acima
      const s = macio(limita((t - 6.6) / 3.0, 0, 1));
      const no = limita(s * 1.0, 0, 1);
      // (primeiro o que ela deixou, inteiro; depois a folha, de perto)
      const le = macio(limita((t - 0.9) / 1.5, 0, 1)) * (1 - macio(limita((t - 6.0) / 1.4, 0, 1)));
      const chao = V(ALI.x + 0.01, ALI.y, ALI.z + entre(0.17, -0.08, le));
      const p = TRILHO.getPointAt(limita(no * 1.02, 0, 1));
      p.y = encosta(p.x, p.z) + entre(0, 0.75, passa(no, 0.6, 1));
      const alvo = chao.lerp(p, passa(s, 0, 0.35));
      const perto = passa(t, PESSOA, DUR.folha);
      H.c.cam(q, V(olho.x + 0.04 * le, ALI.y + entre(1.12, 1.62, macio(limita((t - 6.4) / 2.6, 0, 1))), olho.z + 0.35 * passa(t, 9.6, 15)), alvo, entre(entre(48, miudo() ? 17 : 22, le), entre(36, 27, perto), passa(s, 0, 0.8)), t === 0, 0.7);
      q.veu(0xffffff, Math.pow(passa(t, DUR.folha - 2.6, DUR.folha - 0.15), 1.5));
    },
    esconde: () => dado.g.removeFromParent(),
  };
}
