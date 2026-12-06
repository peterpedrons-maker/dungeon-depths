// O ESCRIVÃO (PERSONAGEM PROVISÓRIO), portado do mockup (`rig.js`), que adaptou apps/sentenca/src/scene/scribeRig.ts: o mesmo
// `escrivao.glb` (CÓPIA em public/models/), a túnica que não anda como calça (`tunicaNaoCalca`), o ciclo de passos recortado do "andar" do
// Mixamo (com a raiz parada e a costura macia), a pose de pé, os braços junto do corpo andando (IK de dois ossos) e os olhos quadrados acesos.
// Fica de fora a roupa com peso (as molas do pano) e o empurrão da manga. Correr é o passo acelerado (não há animação de correr).
// Quando o jogo novo tiver o seu protagonista, este arquivo sai (ou vira a base do rig dele).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonarComOssos } from 'three/examples/jsm/utils/SkeletonUtils.js';

const BALANCO_TUNICA = 0.22;
// a túnica cai do quadril como um sino: o peso das pernas na saia vai quase todo para o quadril (só os sapatos, pixels bem escuros da
// textura, seguem os pés)
function tunicaNaoCalca(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const geo = m.geometry;
    const si = geo.attributes.skinIndex as THREE.BufferAttribute;
    const sw = geo.attributes.skinWeight as THREE.BufferAttribute;
    const uv = geo.attributes.uv;
    const nomes = m.skeleton.bones.map((b) => b.name.replace('mixamorig', '').replace(':', ''));
    const idx = (n: string) => nomes.indexOf(n);
    const quadril = idx('Hips');
    const coxa: Record<string, number> = { Left: idx('LeftUpLeg'), Right: idx('RightUpLeg') };
    if (quadril < 0 || coxa.Left < 0 || coxa.Right < 0) return;
    const lado = nomes.map((n) => /^(Left|Right)(UpLeg|Leg|Foot|ToeBase|Toe_End)$/.exec(n)?.[1] ?? null);
    const sapato = new Uint8Array(si.count);
    const img = (m.material as THREE.MeshStandardMaterial).map?.image as HTMLImageElement | ImageBitmap | undefined;
    if (uv && img?.width) {
      const cv = document.createElement('canvas');
      cv.width = img.width;
      cv.height = img.height;
      const cx = cv.getContext('2d', { willReadFrequently: true })!;
      cx.drawImage(img as CanvasImageSource, 0, 0);
      const px = cx.getImageData(0, 0, img.width, img.height).data;
      const index = geo.index;
      const tri = index ? index.count / 3 : si.count / 3;
      const vi = (k: number) => (index ? index.getX(k) : k);
      for (let t = 0; t < tri; t++) {
        const a = vi(t * 3);
        const b = vi(t * 3 + 1);
        const c = vi(t * 3 + 2);
        const u = (uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3;
        const v = (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3;
        const x = Math.min(img.width - 1, Math.max(0, Math.floor(u * img.width)));
        const y = Math.min(img.height - 1, Math.max(0, Math.floor(v * img.height)));
        const o4 = (y * img.width + x) * 4;
        if (px[o4] < 40 && px[o4 + 1] < 36 && px[o4 + 2] < 46) sapato[a] = sapato[b] = sapato[c] = 1;
      }
    }
    const w = new Map<number, number>();
    for (let i = 0; i < si.count; i++) {
      if (sapato[i]) continue;
      w.clear();
      let movido = 0;
      for (let k = 0; k < 4; k++) {
        const bi = si.getComponent(i, k);
        const wi = sw.getComponent(i, k);
        if (wi <= 0) continue;
        const s = lado[bi];
        if (s) {
          w.set(coxa[s], (w.get(coxa[s]) ?? 0) + wi * BALANCO_TUNICA);
          movido += wi * (1 - BALANCO_TUNICA);
        } else w.set(bi, (w.get(bi) ?? 0) + wi);
      }
      if (movido <= 0) continue;
      w.set(quadril, (w.get(quadril) ?? 0) + movido);
      const top = [...w.entries()].sort((p, q) => q[1] - p[1]).slice(0, 4);
      const soma = top.reduce((s, e) => s + e[1], 0);
      for (let k = 0; k < 4; k++) {
        si.setComponent(i, k, top[k]?.[0] ?? 0);
        sw.setComponent(i, k, top[k] ? top[k][1] / soma : 0);
      }
    }
    si.needsUpdate = true;
    sw.needsUpdate = true;
  });
}

const CORTE = { a: 1.067, l: 1.484, costura: 0.35 }; // o trecho do "andar" que vira ciclo (s) e a costura macia no fim
const T_DE_PE = 0.2;
const SEGURA_BRACO = 0.7;
const OLHOS: [number, number, number][] = [[-0.077, 1.703, 0.17], [0.067, 1.703, 0.175]];
const OLHO_S = 0.042;

// (os tipos do three não mostram o `createInterpolant` das trilhas, que existe)
const interp = (tr: THREE.KeyframeTrack) => (tr as unknown as { createInterpolant(): THREE.Interpolant }).createInterpolant();
// o valor de uma trilha no instante t, como lista de números
const valor = (f: THREE.Interpolant, t: number): number[] => Array.from(f.evaluate(t) as ArrayLike<number>);
function cicloDePassos(src: THREE.AnimationClip) {
  const { a: A, l: L, costura: C } = CORTE;
  const fps = 30;
  const n = Math.round(L * fps);
  const tracks: THREE.KeyframeTrack[] = [];
  let speed = 0.8;
  const quadrilTr = src.tracks.find((tr) => tr.name.endsWith('Hips.position'));
  const passada = quadrilTr ? valor(interp(quadrilTr), A + L)[1] - valor(interp(quadrilTr), A)[1] : 0;
  for (const tr of src.tracks) {
    if (tr.name.endsWith('.scale')) continue;
    const f = interp(tr);
    const size = tr.getValueSize();
    const times = new Float32Array(n + 1);
    const vals = new Float32Array((n + 1) * size);
    const isQ = tr.name.endsWith('.quaternion');
    const qa = new THREE.Quaternion();
    const qb = new THREE.Quaternion();
    for (let i = 0; i <= n; i++) {
      const t = A + (i / n) * L;
      times[i] = (i / n) * L;
      const v = valor(f, t);
      const k = THREE.MathUtils.smoothstep((t - (A + L - C)) / C, 0, 1);
      if (k > 0) {
        const w = valor(f, t - L);
        if (tr === quadrilTr) w[1] += passada;
        if (isQ) {
          qa.fromArray(v);
          qb.fromArray(w);
          if (qa.dot(qb) < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w);
          qa.slerp(qb, k).toArray(v);
        } else for (let c = 0; c < size; c++) v[c] += (w[c] - v[c]) * k;
      }
      vals.set(v, i * size);
    }
    if (tr.name.endsWith('Hips.position')) {
      const y0 = vals[1];
      const y1 = valor(f, A + L)[1];
      speed = Math.abs(y1 - y0) / L;
      let media = 0;
      for (let i = 0; i <= n; i++) {
        vals[i * 3 + 1] -= ((y1 - y0) * i) / n;
        media += vals[i * 3 + 1];
      }
      media /= n + 1;
      const yDePe = valor(f, T_DE_PE)[1];
      for (let i = 0; i <= n; i++) vals[i * 3 + 1] += yDePe - media;
    }
    tracks.push(isQ ? new THREE.QuaternionKeyframeTrack(tr.name, times, vals) : new THREE.VectorKeyframeTrack(tr.name, times, vals));
  }
  return { clip: new THREE.AnimationClip('passos', L, tracks), speed };
}
function poseParada(src: THREE.AnimationClip, t: number, nome: string) {
  const tracks = src.tracks
    .filter((tr) => !tr.name.endsWith('.scale'))
    .map((tr) => {
      const v = valor(interp(tr), t);
      return tr.name.endsWith('.quaternion') ? new THREE.QuaternionKeyframeTrack(tr.name, [0, 1], [...v, ...v]) : new THREE.VectorKeyframeTrack(tr.name, [0, 1], [...v, ...v]);
    });
  return new THREE.AnimationClip(nome, 1, tracks);
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
const _e = new THREE.Vector3();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
function apontarOsso(osso: THREE.Object3D, de: THREE.Vector3, para: THREE.Vector3) {
  _q.setFromUnitVectors(de, para);
  osso.getWorldQuaternion(_q2);
  _q2.premultiply(_q);
  osso.parent!.getWorldQuaternion(_q3);
  osso.quaternion.copy(_q3.invert().multiply(_q2));
  osso.updateMatrixWorld(true);
}
// IK de dois ossos (braço e antebraço) até `alvo`, com o cotovelo para o lado de `polo`; `w` mistura com a pose da animação
export function ikDoisOssos(cima: THREE.Object3D, baixo: THREE.Object3D, ponta: THREE.Object3D, alvo: THREE.Vector3, polo: THREE.Vector3, w: number) {
  if (w <= 0.001) return;
  const keepU = cima.quaternion.clone();
  const keepL = baixo.quaternion.clone();
  cima.getWorldPosition(_a);
  baixo.getWorldPosition(_b);
  ponta.getWorldPosition(_c);
  const l1 = _a.distanceTo(_b);
  const l2 = _b.distanceTo(_c);
  _d.subVectors(alvo, _a);
  const dist = THREE.MathUtils.clamp(_d.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  _d.normalize();
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _p.subVectors(polo, _a);
  _p.addScaledVector(_d, -_p.dot(_d));
  if (_p.lengthSq() < 1e-6) _p.set(0, -1, 0);
  _p.normalize();
  const cotovelo = _e.copy(_a).addScaledVector(_d, l1 * cosA).addScaledVector(_p, l1 * sinA);
  apontarOsso(cima, _b.sub(_a).normalize(), cotovelo.clone().sub(_a).normalize());
  baixo.getWorldPosition(_b);
  ponta.getWorldPosition(_c);
  const quer = _a.copy(_d).multiplyScalar(dist).add(cima.getWorldPosition(new THREE.Vector3())).sub(_b).normalize();
  apontarOsso(baixo, _c.sub(_b).normalize(), quer);
  if (w < 0.999) {
    cima.quaternion.copy(keepU.slerp(cima.quaternion, w));
    baixo.quaternion.copy(keepL.slerp(baixo.quaternion, w));
    cima.updateMatrixWorld(true);
  }
}

export interface PoseEscrivao {
  speed: number; // m/s no chão
  air?: boolean;
  reach?: number; // 0..1: a mão direita se estende à frente
  reachY?: number;
}
export interface Escrivao {
  group: THREE.Group;
  animar(dt: number, pose: PoseEscrivao): void;
  velAndar: number; // a velocidade natural do ciclo de passos (m/s)
}

export async function carregarEscrivao(url: string): Promise<Escrivao> {
  const g = await new GLTFLoader().loadAsync(url);
  tunicaNaoCalca(g.scene);
  const root = clonarComOssos(g.scene);
  const b: Record<string, THREE.Object3D> = {};
  root.traverse((x) => {
    if ((x as THREE.Bone).isBone) b[x.name.replace('mixamorig', '')] = x;
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    const sm = mesh.material as THREE.MeshStandardMaterial;
    if (sm.map) {
      sm.map.magFilter = THREE.NearestFilter;
      sm.map.minFilter = THREE.NearestFilter;
      sm.map.generateMipmaps = false;
      sm.map.needsUpdate = true;
    }
    // Lambert como o resto do mundo (a luz do estilo é Lambert), com um pouco da própria cor como emissivo: o roxo lê na sombra
    mesh.material = new THREE.MeshLambertMaterial({ map: sm.map, emissive: 0xffffff, emissiveMap: sm.map, emissiveIntensity: 0.25, side: THREE.DoubleSide });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
  });
  const chave = root.getObjectByName('Chave');
  if (chave) chave.visible = false;
  root.updateMatrixWorld(true);
  // os olhos quadrados acesos
  const olhoM = new THREE.MeshBasicMaterial({ color: 0xfff2cc });
  const hb = b.Head;
  const inv = new THREE.Matrix4().copy(hb.matrixWorld).invert();
  const hs = hb.getWorldScale(new THREE.Vector3());
  for (const [x, y, z] of OLHOS) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(OLHO_S, OLHO_S, OLHO_S * 0.4), olhoM);
    e.position.set(x, y, z).applyMatrix4(inv);
    e.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z);
    hb.add(e);
  }
  const andar = g.animations.find((c) => c.name === 'andar')!;
  const mixer = new THREE.AnimationMixer(root);
  const ciclo = cicloDePassos(andar);
  const walk = mixer.clipAction(ciclo.clip);
  const idle = mixer.clipAction(poseParada(andar, T_DE_PE, 'de_pe'));
  walk.play();
  idle.play();
  // a fase do passo com as pernas mais abertas (no ar, o salto congela nela)
  let fasePassada = 0;
  {
    walk.setEffectiveWeight(1);
    idle.setEffectiveWeight(0);
    let best = -1;
    const fa = new THREE.Vector3();
    const fb = new THREE.Vector3();
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * ciclo.clip.duration;
      walk.time = t;
      mixer.update(0);
      root.updateMatrixWorld(true);
      b.LeftFoot.getWorldPosition(fa);
      b.RightFoot.getWorldPosition(fb);
      const d = Math.abs(fa.z - fb.z);
      if (d > best) (best = d), (fasePassada = t);
    }
    walk.time = 0;
    walk.setEffectiveWeight(0);
    idle.setEffectiveWeight(1);
    mixer.update(0);
  }
  const group = new THREE.Group();
  group.add(root);
  const mexidos = [b.Head, b.LeftArm, b.LeftForeArm, b.RightArm, b.RightForeArm, b.RightHand, b.LeftHand];
  const base = mexidos.map((x) => x.quaternion.clone());
  const maoEm = (n: string) => {
    const tr = andar.tracks.find((x) => x.name.endsWith(`${n}.quaternion`));
    return tr ? new THREE.Quaternion().fromArray(valor(interp(tr), T_DE_PE)) : null;
  };
  const maoParada = { L: maoEm('LeftHand'), R: maoEm('RightHand') };
  const cur = { wW: 0, reach: 0, air: 0 };
  const seguir = (k: keyof typeof cur, alvo: number, taxa: number, dt: number) => (cur[k] += (alvo - cur[k]) * (1 - Math.exp(-dt * taxa)));
  const tv = new THREE.Vector3();
  const polo = new THREE.Vector3();

  function animar(dt: number, pose: PoseEscrivao) {
    const andando = pose.speed > 0.1;
    seguir('wW', andando || pose.air ? 1 : 0, 7, dt);
    seguir('reach', pose.reach ?? 0, 6, dt);
    seguir('air', pose.air ? 1 : 0, 10, dt);
    walk.timeScale = pose.air ? 0 : THREE.MathUtils.clamp(pose.speed / ciclo.speed, 0.6, 2.4);
    if (pose.air) walk.time += (fasePassada - walk.time) * (1 - Math.exp(-dt * 14));
    root.rotation.x = cur.air * 0.18;
    walk.setEffectiveWeight(cur.wW);
    idle.setEffectiveWeight(Math.max(0, 1 - cur.wW));
    mexidos.forEach((bn, i) => bn.quaternion.copy(base[i]));
    mixer.update(dt);
    mexidos.forEach((bn, i) => base[i].copy(bn.quaternion));
    root.updateMatrixWorld(true);
    const segura = cur.wW * SEGURA_BRACO;
    let balanco = 0;
    if (segura > 0.001) {
      b.LeftFoot.getWorldPosition(_a);
      b.RightFoot.getWorldPosition(_b);
      group.worldToLocal(_a);
      group.worldToLocal(_b);
      balanco = THREE.MathUtils.clamp((_b.z - _a.z) / 0.5, -1, 1) * (1 + 0.6 * Math.min(1, Math.max(0, pose.speed - 2) / 2));
      if (maoParada.L) b.LeftHand.quaternion.slerp(maoParada.L, segura);
      if (maoParada.R) b.RightHand.quaternion.slerp(maoParada.R, segura * (1 - cur.reach));
    }
    const sobe = cur.air * 0.25;
    {
      const lado = tv.set(0.3 + 0.05 * cur.wW + sobe * 0.3, 0.86 + 0.02 * cur.wW + sobe, 0.08 + (0.04 + 0.07 * balanco) * cur.wW);
      group.localToWorld(lado);
      polo.set(0.7, 0.9, -0.5);
      group.localToWorld(polo);
      ikDoisOssos(b.LeftArm, b.LeftForeArm, b.LeftHand, lado, polo, segura);
    }
    {
      const hR = segura * (1 - cur.reach);
      const wR = Math.max(cur.reach, hR);
      if (wR > 0.001) {
        const alvo = new THREE.Vector3();
        const s = cur.reach + hR + 1e-6;
        alvo.addScaledVector(new THREE.Vector3(-0.35 - sobe * 0.3, 0.88 + sobe, 0.12 - 0.07 * balanco), hR / s);
        alvo.addScaledVector(new THREE.Vector3(-0.15, pose.reachY ?? 1.05, 0.62), cur.reach / s);
        group.localToWorld(alvo);
        polo.set(-0.9, 0.6, -0.3);
        group.localToWorld(polo);
        ikDoisOssos(b.RightArm, b.RightForeArm, b.RightHand, alvo, polo, wR);
      }
    }
  }
  return { group, animar, velAndar: ciclo.speed };
}
