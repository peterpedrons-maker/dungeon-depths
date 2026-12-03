// O Escrivão animado, ADAPTADO de apps/sentenca/src/scene/scribeRig.ts: o mesmo escrivao.glb, a túnica que não é calça (robeNotTrousers),
// o ciclo de passos recortado do "Start Walking" (walkLoop, com a raiz parada e a costura), a pose de pé (stillClip), os braços junto do corpo
// andando e a mão que se estende (twoBoneIK), os olhos acesos. Fica de fora a roupa com peso (ClothSim) e o empurrão da manga.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const ROBE_SWAY = 0.22;
function robeNotTrousers(g) {
  g.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const m = o;
    const geo = m.geometry;
    const si = geo.attributes.skinIndex;
    const sw = geo.attributes.skinWeight;
    const uv = geo.attributes.uv;
    const names = m.skeleton.bones.map((b) => b.name.replace('mixamorig', '').replace(':', ''));
    const idx = (n) => names.indexOf(n);
    const hips = idx('Hips');
    const up = { Left: idx('LeftUpLeg'), Right: idx('RightUpLeg') };
    if (hips < 0 || up.Left < 0 || up.Right < 0) return;
    const sideOf = names.map((n) => /^(Left|Right)(UpLeg|Leg|Foot|ToeBase|Toe_End)$/.exec(n)?.[1] ?? null);
    const shoe = new Uint8Array(si.count);
    const img = m.material.map?.image;
    if (uv && img?.width) {
      const cv = document.createElement('canvas');
      cv.width = img.width;
      cv.height = img.height;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0);
      const px = cx.getImageData(0, 0, img.width, img.height).data;
      const index = geo.index;
      const tri = index ? index.count / 3 : si.count / 3;
      const vi = (k) => (index ? index.getX(k) : k);
      for (let t = 0; t < tri; t++) {
        const a = vi(t * 3), b = vi(t * 3 + 1), c = vi(t * 3 + 2);
        const u = (uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3;
        const v = (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3;
        const x = Math.min(img.width - 1, Math.max(0, Math.floor(u * img.width)));
        const y = Math.min(img.height - 1, Math.max(0, Math.floor(v * img.height)));
        const o4 = (y * img.width + x) * 4;
        if (px[o4] < 40 && px[o4 + 1] < 36 && px[o4 + 2] < 46) shoe[a] = shoe[b] = shoe[c] = 1;
      }
    }
    const w = new Map();
    for (let i = 0; i < si.count; i++) {
      if (shoe[i]) continue;
      w.clear();
      let moved = 0;
      for (let k = 0; k < 4; k++) {
        const bi = si.getComponent(i, k);
        const wi = sw.getComponent(i, k);
        if (wi <= 0) continue;
        const side = sideOf[bi];
        if (side) {
          w.set(up[side], (w.get(up[side]) ?? 0) + wi * ROBE_SWAY);
          moved += wi * (1 - ROBE_SWAY);
        } else w.set(bi, (w.get(bi) ?? 0) + wi);
      }
      if (moved <= 0) continue;
      w.set(hips, (w.get(hips) ?? 0) + moved);
      const top = [...w.entries()].sort((p, q) => q[1] - p[1]).slice(0, 4);
      const sum = top.reduce((s, e) => s + e[1], 0);
      for (let k = 0; k < 4; k++) {
        si.setComponent(i, k, top[k]?.[0] ?? 0);
        sw.setComponent(i, k, top[k] ? top[k][1] / sum : 0);
      }
    }
    si.needsUpdate = true;
    sw.needsUpdate = true;
  });
}

const WALK_CUT = { a: 1.067, l: 1.484, seam: 0.35 };
const IDLE_T = 0.2;
const ARM_HOLD = 0.7;
const EYES = [[-0.077, 1.703, 0.17], [0.067, 1.703, 0.175]];
const EYE_S = 0.042;
const interp = (tr) => tr.createInterpolant();
function walkLoop(src) {
  const { a: WALK_A, l: WALK_L, seam: SEAM } = WALK_CUT;
  const fps = 30;
  const n = Math.round(WALK_L * fps);
  const tracks = [];
  let speed = 0.8;
  const hipsTr = src.tracks.find((tr) => tr.name.endsWith('Hips.position'));
  const stride = hipsTr ? interp(hipsTr).evaluate(WALK_A + WALK_L)[1] - interp(hipsTr).evaluate(WALK_A)[1] : 0;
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
      const t = WALK_A + (i / n) * WALK_L;
      times[i] = (i / n) * WALK_L;
      const v = Array.from(f.evaluate(t));
      const k = THREE.MathUtils.smoothstep((t - (WALK_A + WALK_L - SEAM)) / SEAM, 0, 1);
      if (k > 0) {
        const w = Array.from(f.evaluate(t - WALK_L));
        if (tr === hipsTr) w[1] += stride;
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
      const y1 = Array.from(f.evaluate(WALK_A + WALK_L))[1];
      speed = Math.abs(y1 - y0) / WALK_L;
      let mean = 0;
      for (let i = 0; i <= n; i++) {
        vals[i * 3 + 1] -= ((y1 - y0) * i) / n;
        mean += vals[i * 3 + 1];
      }
      mean /= n + 1;
      const idleY = Array.from(f.evaluate(IDLE_T))[1];
      for (let i = 0; i <= n; i++) vals[i * 3 + 1] += idleY - mean;
    }
    tracks.push(isQ ? new THREE.QuaternionKeyframeTrack(tr.name, times, vals) : new THREE.VectorKeyframeTrack(tr.name, times, vals));
  }
  return { clip: new THREE.AnimationClip('passos', WALK_L, tracks), speed };
}
function stillClip(src, t, name) {
  const tracks = src.tracks
    .filter((tr) => !tr.name.endsWith('.scale'))
    .map((tr) => {
      const v = Array.from(interp(tr).evaluate(t));
      return tr.name.endsWith('.quaternion') ? new THREE.QuaternionKeyframeTrack(tr.name, [0, 1], [...v, ...v]) : new THREE.VectorKeyframeTrack(tr.name, [0, 1], [...v, ...v]);
    });
  return new THREE.AnimationClip(name, 1, tracks);
}

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _p = new THREE.Vector3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
function aimBone(bone, from, to) {
  _q.setFromUnitVectors(from, to);
  bone.getWorldQuaternion(_q2);
  _q2.premultiply(_q);
  bone.parent.getWorldQuaternion(_q3);
  bone.quaternion.copy(_q3.invert().multiply(_q2));
  bone.updateMatrixWorld(true);
}
export function twoBoneIK(up, low, end, target, pole, w) {
  if (w <= 0.001) return;
  const keepU = up.quaternion.clone();
  const keepL = low.quaternion.clone();
  up.getWorldPosition(_a);
  low.getWorldPosition(_b);
  end.getWorldPosition(_c);
  const l1 = _a.distanceTo(_b);
  const l2 = _b.distanceTo(_c);
  _d.subVectors(target, _a);
  const dist = THREE.MathUtils.clamp(_d.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  _d.normalize();
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _p.subVectors(pole, _a);
  _p.addScaledVector(_d, -_p.dot(_d));
  if (_p.lengthSq() < 1e-6) _p.set(0, -1, 0);
  _p.normalize();
  const elbow = _e.copy(_a).addScaledVector(_d, l1 * cosA).addScaledVector(_p, l1 * sinA);
  aimBone(up, _b.sub(_a).normalize(), elbow.clone().sub(_a).normalize());
  low.getWorldPosition(_b);
  end.getWorldPosition(_c);
  const want = _a.copy(_d).multiplyScalar(dist).add(up.getWorldPosition(new THREE.Vector3())).sub(_b).normalize();
  aimBone(low, _c.sub(_b).normalize(), want);
  if (w < 0.999) {
    up.quaternion.copy(keepU.slerp(up.quaternion, w));
    low.quaternion.copy(keepL.slerp(low.quaternion, w));
    up.updateMatrixWorld(true);
  }
}

export async function loadScribe(url) {
  const g = await new GLTFLoader().loadAsync(url);
  robeNotTrousers(g);
  const root = cloneSkinned(g.scene);
  const b = {};
  root.traverse((x) => {
    if (x.isBone) b[x.name.replace('mixamorig', '')] = x;
    if (!x.isMesh) return;
    const sm = x.material;
    if (sm.map) {
      sm.map.magFilter = THREE.NearestFilter;
      sm.map.minFilter = THREE.NearestFilter;
      sm.map.generateMipmaps = false;
      sm.map.needsUpdate = true;
    }
    x.material = new THREE.MeshLambertMaterial({ map: sm.map, emissive: 0xffffff, emissiveMap: sm.map, emissiveIntensity: 0.25, side: THREE.DoubleSide });
    x.castShadow = true;
    x.receiveShadow = true;
    x.frustumCulled = false;
  });
  const key = root.getObjectByName('Chave');
  if (key) key.visible = false;
  root.updateMatrixWorld(true);
  // os olhos quadrados acesos
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xfff2cc });
  const hb = b.Head;
  const inv = new THREE.Matrix4().copy(hb.matrixWorld).invert();
  const hs = hb.getWorldScale(new THREE.Vector3());
  for (const [x, y, z] of EYES) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(EYE_S, EYE_S, EYE_S * 0.4), eyeM);
    e.position.set(x, y, z).applyMatrix4(inv);
    e.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z);
    hb.add(e);
  }
  const andar = g.animations.find((c) => c.name === 'andar');
  const mixer = new THREE.AnimationMixer(root);
  const loop = walkLoop(andar);
  const walk = mixer.clipAction(loop.clip);
  const idle = mixer.clipAction(stillClip(andar, IDLE_T, 'de_pe'));
  walk.play();
  idle.play();
  walk.setEffectiveWeight(0);
  idle.setEffectiveWeight(1);
  // a fase do passo com as pernas mais abertas (no ar, o salto congela nela)
  let stridePhase = 0;
  {
    walk.setEffectiveWeight(1);
    idle.setEffectiveWeight(0);
    let best = -1;
    const fa = new THREE.Vector3(), fb = new THREE.Vector3();
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * loop.clip.duration;
      walk.time = t;
      mixer.update(0);
      root.updateMatrixWorld(true);
      b.LeftFoot.getWorldPosition(fa);
      b.RightFoot.getWorldPosition(fb);
      const d = Math.abs(fa.z - fb.z);
      if (d > best) (best = d), (stridePhase = t);
    }
    walk.time = 0;
    walk.setEffectiveWeight(0);
    idle.setEffectiveWeight(1);
    mixer.update(0);
  }
  const group = new THREE.Group();
  group.add(root);
  const touched = [b.Head, b.LeftArm, b.LeftForeArm, b.RightArm, b.RightForeArm, b.RightHand, b.LeftHand];
  const base = touched.map((x) => x.quaternion.clone());
  const handAt = (n) => {
    const tr = andar.tracks.find((x) => x.name.endsWith(`${n}.quaternion`));
    return tr ? new THREE.Quaternion().fromArray(Array.from(interp(tr).evaluate(IDLE_T))) : null;
  };
  const restHand = { L: handAt('LeftHand'), R: handAt('RightHand') };
  const cur = { wW: 0, reach: 0, air: 0 };
  const follow = (k, target, rate, dt) => (cur[k] += (target - cur[k]) * (1 - Math.exp(-dt * rate)));
  const tv = new THREE.Vector3();
  const pole = new THREE.Vector3();

  // pose: { speed (m/s no chão), air (0/1), reach (0..1) }
  function animate(dt, pose) {
    const moving = pose.speed > 0.1;
    follow('wW', moving || pose.air ? 1 : 0, 7, dt);
    follow('reach', pose.reach ?? 0, 6, dt);
    follow('air', pose.air ? 1 : 0, 10, dt);
    // no ar o passo quase congela (um salto com a perna à frente); correndo o passo acelera
    walk.timeScale = pose.air ? 0 : THREE.MathUtils.clamp(pose.speed / loop.speed, 0.6, 2.4);
    if (pose.air) walk.time += (stridePhase - walk.time) * (1 - Math.exp(-dt * 14));
    root.rotation.x = cur.air * 0.18; // inclinado para a frente no salto
    walk.setEffectiveWeight(cur.wW);
    idle.setEffectiveWeight(Math.max(0, 1 - cur.wW));
    touched.forEach((bn, i) => bn.quaternion.copy(base[i]));
    mixer.update(dt);
    touched.forEach((bn, i) => base[i].copy(bn.quaternion));
    root.updateMatrixWorld(true);
    const hold = cur.wW * ARM_HOLD;
    let swing = 0;
    if (hold > 0.001) {
      b.LeftFoot.getWorldPosition(_a);
      b.RightFoot.getWorldPosition(_b);
      group.worldToLocal(_a);
      group.worldToLocal(_b);
      swing = THREE.MathUtils.clamp((_b.z - _a.z) / 0.5, -1, 1) * (1 + 0.6 * Math.min(1, Math.max(0, pose.speed - 2) / 2));
      if (restHand.L) b.LeftHand.quaternion.slerp(restHand.L, hold);
      if (restHand.R) b.RightHand.quaternion.slerp(restHand.R, hold * (1 - cur.reach));
    }
    const lift = cur.air * 0.25; // no ar os braços sobem um pouco (equilíbrio)
    {
      const side = tv.set(0.3 + 0.05 * cur.wW + lift * 0.3, 0.86 + 0.02 * cur.wW + lift, 0.08 + (0.04 + 0.07 * swing) * cur.wW);
      group.localToWorld(side);
      pole.set(0.7, 0.9, -0.5);
      group.localToWorld(pole);
      twoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, side, pole, hold);
    }
    {
      const hR = hold * (1 - cur.reach);
      const wR = Math.max(cur.reach, hR);
      if (wR > 0.001) {
        const tgt = new THREE.Vector3();
        const s = cur.reach + hR + 1e-6;
        tgt.addScaledVector(new THREE.Vector3(-0.35 - lift * 0.3, 0.88 + lift, 0.12 - 0.07 * swing), hR / s);
        tgt.addScaledVector(new THREE.Vector3(-0.15, pose.reachY ?? 1.05, 0.62), cur.reach / s);
        group.localToWorld(tgt);
        pole.set(-0.9, 0.6, -0.3);
        group.localToWorld(pole);
        twoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, tgt, pole, wR);
      }
    }
  }
  return { group, animate, walkSpeed: loop.speed };
}
