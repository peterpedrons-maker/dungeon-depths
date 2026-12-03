// OS CONTÁVEIS do mockup (docs/mundo/MUNDO.md §4, §12, §27): humanoides de pele morena com pontos que dizem quem cada um é. A criança é lisa,
// o adulto tem alguns pontos, o velho quase coberto de número (os pontos se ligam em riscos). A roupa (uma túnica sem manga, até o joelho)
// deixa rosto, braços e canelas à mostra: esconder os pontos é esconder o nome. Figuras low-poly montadas em caixas, no mesmo pixel do jogo,
// animadas à mão (passo, sentar, olhar o céu) e com a mão levada por IK (o twoBoneIK do rig do Escrivão, rig.js).
import * as THREE from 'three';
import { skinTextures } from './tex.js';
import { twoBoneIK } from './rig.js';

const AGE = {
  // escala do corpo, cabeça relativa, densidade de pontos na pele, riscos ligando os pontos, curvatura
  child: { s: 0.66, head: 1.25, dens: 0.05, lines: 0, stoop: 0 },
  adult: { s: 1.0, head: 1.0, dens: 0.38, lines: 0, stoop: 0 },
  elder: { s: 0.95, head: 1.0, dens: 0.92, lines: 8, stoop: 0.16 },
};
const lam = (o) => new THREE.MeshLambertMaterial(o);

// uma caixa pendurada no pivô (o topo no ponto 0 e o corpo para baixo)
function limb(w, h, d, mat, y0 = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, -h / 2 + y0, 0);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function makeFigure({ age = 'adult', tunic = '#e4ceac', trim = '#a87a28', seed = 1, inherit = null, skin = '#8c5a38', scale = 1 } = {}) {
  const A = AGE[age];
  const S = A.s * scale;
  const skinHead = skinTextures(7, 7, A.dens, seed, { skin, lines: A.lines, inherit: inherit?.head });
  const skinArm = skinTextures(3, 7, A.dens, seed + 7, { skin, lines: Math.ceil(A.lines / 2), inherit: inherit?.arm });
  const skinLeg = skinTextures(3, 7, A.dens * 0.8, seed + 13, { skin, lines: Math.ceil(A.lines / 3) });
  const dotMat = (t) => lam({ map: t.map, emissive: '#f0d880', emissiveMap: t.mask, emissiveIntensity: 0.25 });
  const M = { head: dotMat(skinHead), arm: dotMat(skinArm), leg: dotMat(skinLeg), tunic: lam({ color: tunic }), trim: lam({ color: trim }), foot: lam({ color: '#4a2c1c' }), eye: new THREE.MeshBasicMaterial({ color: '#1d1816' }) };

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.9 * S;
  body.add(pelvis);
  const torso = new THREE.Group();
  pelvis.add(torso);
  // a túnica: o peito (caixa) e a saia (tronco de cone, com a barra de outra cor)
  const chest = limb(0.36 * S, 0.56 * S, 0.22 * S, M.tunic, 0.52 * S);
  torso.add(chest);
  const belt = limb(0.38 * S, 0.05 * S, 0.24 * S, M.trim, 0.02 * S);
  torso.add(belt);
  const skirt = new THREE.Group();
  pelvis.add(skirt);
  {
    const g = new THREE.CylinderGeometry(0.2 * S, 0.25 * S, 0.4 * S, 6);
    g.translate(0, -0.2 * S, 0);
    const m = new THREE.Mesh(g, M.tunic);
    m.castShadow = m.receiveShadow = true;
    skirt.add(m);
    const h = new THREE.CylinderGeometry(0.253 * S, 0.256 * S, 0.05 * S, 6);
    h.translate(0, -0.395 * S, 0);
    const hm = new THREE.Mesh(h, M.trim);
    skirt.add(hm);
  }
  // a cabeça (lisa, sem cabelo: o crânio também é página) e os olhos
  const neck = new THREE.Group();
  neck.position.y = 0.53 * S;
  torso.add(neck);
  const hs = S * A.head;
  const head = new THREE.Group();
  neck.add(head);
  {
    const n = limb(0.1 * S, 0.06 * S, 0.1 * S, M.arm, 0.06 * S);
    neck.add(n);
    const g = new THREE.BoxGeometry(0.23 * hs, 0.27 * hs, 0.23 * hs);
    g.translate(0, 0.135 * hs + 0.05 * S, 0);
    const hm = new THREE.Mesh(g, M.head);
    hm.castShadow = hm.receiveShadow = true;
    head.add(hm);
    for (const sx of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.045 * hs, 0.04 * hs, 0.02), M.eye);
      e.position.set(sx * 0.056 * hs, 0.15 * hs + 0.05 * S, 0.116 * hs);
      head.add(e);
    }
  }
  // braços: ombro → cotovelo → mão
  const arm = (sx) => {
    const sh = new THREE.Group();
    sh.position.set(sx * 0.225 * S, 0.47 * S, 0);
    torso.add(sh);
    sh.add(limb(0.1 * S, 0.28 * S, 0.1 * S, M.arm));
    const el = new THREE.Group();
    el.position.y = -0.28 * S;
    sh.add(el);
    el.add(limb(0.09 * S, 0.25 * S, 0.09 * S, M.arm));
    const hand = new THREE.Group();
    hand.position.y = -0.25 * S;
    el.add(hand);
    hand.add(limb(0.08 * S, 0.08 * S, 0.08 * S, M.arm));
    return { sh, el, hand };
  };
  const armL = arm(1), armR = arm(-1);
  // pernas: quadril → joelho → pé
  const leg = (sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.1 * S, 0, 0);
    pelvis.add(hip);
    hip.add(limb(0.13 * S, 0.44 * S, 0.13 * S, M.leg));
    const kn = new THREE.Group();
    kn.position.y = -0.44 * S;
    hip.add(kn);
    kn.add(limb(0.11 * S, 0.42 * S, 0.11 * S, M.leg));
    const ft = limb(0.12 * S, 0.06 * S, 0.2 * S, M.foot, 0);
    ft.position.set(0, -0.4 * S, 0.04 * S);
    kn.add(ft);
    return { hip, kn };
  };
  const legL = leg(1), legR = leg(-1);

  const T = new THREE.Vector3(), P = new THREE.Vector3();
  const st = { headPitch: 0, headYaw: 0 };
  // a pose de cada quadro. Tudo opcional:
  // walk (fase em rad), amt (0..1), sit (0..1, altura do assento seatH), ground (sentado no chão, pernas à frente), lookUp (0..1),
  // headYaw / headPitch (rad), lean (rad), armL/armR: { x, z, el } (ângulos à mão) ou { target: Vector3 (mundo), pole: Vector3 (local), w }
  function pose(p = {}, dt = 1 / 60) {
    const a = p.amt ?? 0;
    const ph = p.walk ?? 0;
    const sit = p.sit ?? 0;
    const sw = Math.sin(ph);
    // pernas
    const hipSit = -Math.PI / 2 * sit;
    legL.hip.rotation.set(-sw * 0.55 * a + hipSit, 0, p.ground ? 0.25 * sit : 0);
    legR.hip.rotation.set(sw * 0.55 * a + hipSit, 0, p.ground ? -0.25 * sit : 0);
    const kneeSit = p.ground ? 0.1 * sit : (Math.PI / 2) * sit;
    legL.kn.rotation.x = Math.max(0, Math.sin(ph + 1.9)) * 0.9 * a + kneeSit;
    legR.kn.rotation.x = Math.max(0, Math.sin(ph + 1.9 + Math.PI)) * 0.9 * a + kneeSit;
    skirt.rotation.x = -1.2 * sit;
    skirt.scale.y = 1 - 0.35 * sit;
    // corpo: o balanço do passo, a curvatura do velho, a respiração
    const breathe = Math.sin((p.t ?? 0) * 1.7 + seed) * 0.006;
    body.position.y = Math.abs(Math.cos(ph)) * 0.035 * a * S;
    pelvis.position.y = 0.9 * S * (1 - sit) + sit * (p.ground ? 0.1 * S : p.seatH ?? 0.45) + breathe;
    torso.rotation.x = A.stoop + (p.lean ?? 0) + 0.06 * a;
    torso.rotation.y = -sw * 0.08 * a;
    // a cabeça: olhar alguém, olhar o céu
    const look = p.lookUp ?? 0;
    const k = 1 - Math.exp(-dt * 5);
    st.headPitch += ((p.headPitch ?? 0) - look * 0.9 - A.stoop * 0.6 - st.headPitch) * k;
    st.headYaw += ((p.headYaw ?? 0) - st.headYaw) * k;
    head.rotation.set(st.headPitch, st.headYaw, 0);
    // braços: o balanço do passo e as poses à mão
    const armPose = (ar, o, s) => {
      ar.sh.rotation.set(sw * 0.45 * a * s + (o?.x ?? 0), 0, (o?.z ?? 0.08) * -s);
      ar.el.rotation.set((o?.el ?? -0.25) - 0.15 * a, 0, 0);
    };
    armPose(armL, p.armL && !p.armL.target ? p.armL : null, 1);
    armPose(armR, p.armR && !p.armR.target ? p.armR : null, -1);
    root.updateMatrixWorld(true);
    for (const [ar, o, sx] of [[armL, p.armL, 1], [armR, p.armR, -1]]) {
      if (!o?.target) continue;
      T.copy(o.target);
      P.copy(o.pole ?? new THREE.Vector3(sx * 0.8, -0.2, -0.6));
      root.localToWorld(P);
      twoBoneIK(ar.sh, ar.el, ar.hand, T, P, o.w ?? 1);
    }
  }
  function setGlow(k) {
    M.head.emissiveIntensity = M.arm.emissiveIntensity = M.leg.emissiveIntensity = k;
  }
  pose();
  return { root, pose, setGlow, armL, armR, head, S, cells: { head: skinHead.cells, arm: skinArm.cells } };
}
