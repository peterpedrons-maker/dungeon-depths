import json
P={int(k):v for k,v in json.load(open('/tmp/claude-0/s/744101831698/scratchpad/trab/pedacos.json')).items()}
CAB='''// O Escrivão ANIMADO (DESIGN.md §70; refeito em 22/12, DIRECAO_DE_ARTE.md §10.1). É o mesmo Escrivão de `scribe.ts`, com o esqueleto e as duas
// animações feitos no Mixamo pelo Pedro: "Start Walking" (andar) e "Standing Torch Inspect Downward" (olhar para baixo). Arquivo:
// `public/models/escrivao.glb` (a malha e a textura saem de `tools/escrivao_feitura.py`).
//
// A interface é a mesma do Escrivão de código (`Scribe`): as cenas não mudam. O que cada coisa faz aqui:
// · o CORPO chega depois: quando a cena parte, para ou vira, o peso dele atrasa e assenta (as molas `ex`, `ez`, `gQ`, `gP`, `gC`); virando, a cabeça
//   vai na frente, o peito segue e o quadril chega por último;
// · os PÉS pisam no chão e ficam onde pisaram (`Passos`, scribeMotion.ts); o corpo de cima anda no compasso deles;
// · `walk` = a velocidade da cena (m/s); `lean` = debruçar (o "olhar para baixo" do Mixamo, com um vaivém lento no fundo);
// · `rest`, `reach`, `back`, `raise`, `write`, `hold` = as mãos vão a um ponto (o braço é dobrado por conta, ombro e cotovelo); `palma` = a palma
//   para cima; `grip` e `open` = os dedos;
// · `sit` = sentado, com `banco` dizendo onde está o assento: o pano se dobra sozinho em cima dele;
// · parado, ele respira, troca o peso de perna e olha um pouco, sem se repetir; os olhos piscam devagar.
//
// A ROUPA é pano de verdade (`scribePano.ts`): cai, atrasa, dobra e não atravessa o corpo. A CHAVE do cinto só aparece com `setKey(true)`
// (o capítulo 4: decisão do Pedro, HISTORIA.md).
//
// Se o arquivo não carregar, fica o Escrivão de código (`?escrivao=antigo` também o mostra).
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { makeScribe, type Scribe, type ScribePose } from './scribe';
'''
A='''
          res(null);
        },
'''
B='''
    gP: new Mola(),
    gC: new Mola(),
  };
  const M = cur;
  const foraM = [new Mola3(), new Mola3()]; // o quanto cada mão sai de dentro da roupa
  const maoD = new Mola3(); // onde o pulso direito está indo (`writeAt`, `holdAt`)
  const maoE = new Mola3(); // e o esquerdo (`restAt`, a borda)
  const passos = new Passos();
  const folego = new Folego();
  const pisca = new Piscada();
  const corpoP = { vento: o.wind ?? 0 } as unknown as CorpoDoPano;
  let chaoY = 0;
  let nasceSentado = false;
  let scrib = 0;
  let voltaT = 0;
  let chegou = 0; // há quantos quadros ele está aqui (0: acabou de aparecer, ou a cena o trocou de lugar)
  let gx0 = 0;
  let gz0 = 0;
  let gyaw0 = 0;
  let vx0 = 0;
  let vz0 = 0;
  let vyaw0 = 0;

'''
C='''
    // os pés e as mãos, medidos na pose de ligação
    const mede = (perna: THREE.Bone, pe: THREE.Bone, x: number): PeOsso => ({
      perna,
      pe,
      q0: giroMundo(pe, new THREE.Quaternion()),
      d0: new THREE.Vector3().setFromMatrixPosition(pe.matrixWorld).sub(_v1.set(x, 0, SAPATO_Z)),
    });
    const pes: [PeOsso, PeOsso] = [mede(b.LeftLeg, b.LeftFoot, PE_X), mede(b.RightLeg, b.RightFoot, -PE_X)];
    const medeMao = (l: 'Left' | 'Right'): MaoOsso => {
      const mao = b[`${l}Hand`];
      const d1 = b[`${l}HandIndex1`];
      // (na pose de ligação os dedos seguem o braço e a palma olha para a frente)
      const dir = _v1.setFromMatrixPosition(d1.matrixWorld).sub(_v2.setFromMatrixPosition(mao.matrixWorld)).normalize();
      const base = baseMao(dir, _v3.set(0, 0, 1), new THREE.Quaternion()).invert().multiply(giroMundo(mao, _q2));
      const eixo = _v4.crossVectors(dir, _v3).normalize();
      return {
        mao,
        cot: b[`${l}ForeArm`],
        base,
        dedos: ([[`${l}HandIndex1`, 0.85], [`${l}HandIndex2`, 1.05]] as const).map(([n, k]) => ({ b: b[n], q: b[n].quaternion.clone(), eixo: eixo.clone().applyQuaternion(giroMundo(b[n], new THREE.Quaternion()).invert()), k })),
      };
    };
    const maos = { L: medeMao('Left'), R: medeMao('Right') };
    // os panos (o arquivo diz, em `extras`, o eixo de cada braço)
    const braco = (corpoM as THREE.SkinnedMesh | null)?.userData.braco as Record<'L' | 'R', number[][]> | undefined;
    let tecido: Pano | null = null;
    if (CLOTH && corpoM && braco) {
      tecido = new Pano(corpoM, b, braco);
      group.add(tecido.osso);
    }
    // A CHAVE fica à parte e escondida: ela só aparece no cinto a partir do capítulo 4 (decisão do Pedro, HISTORIA.md); `setKey(true)` a mostra
    keyMesh = root.getObjectByName('Chave') ?? null;
    if (keyMesh) keyMesh.visible = showKey;
    // A CHAVE COM ELE SENTADO (cap. 4, C4.6): a do cinto ficaria embaixo do pano dobrado; esta é a mesma, deitada no colo, à vista
    if (keyMesh && (keyMesh as THREE.SkinnedMesh).isSkinnedMesh) {
      const km = keyMesh as THREE.SkinnedMesh;
      const geo = km.geometry.clone();
      geo.deleteAttribute('skinIndex');
      geo.deleteAttribute('skinWeight');
      const cru = geo.attributes.position as THREE.BufferAttribute;
      const pos = new THREE.Float32BufferAttribute(new Float32Array(cru.count * 3), 3);
      const v = new THREE.Vector3();
      km.skeleton.update();
      for (let i = 0; i < cru.count; i++) {
        km.getVertexPosition(i, v).applyMatrix4(km.matrixWorld);
        root.worldToLocal(v).applyMatrix4(root.matrix);
        pos.setXYZ(i, v.x, v.y, v.z);
'''
D='''
      group.add(keySit);
    }
    // os olhos quadrados acesos e o halo deles, presos ao osso da cabeça (posições da pose de ligação = as do Escrivão de código)
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xfff2cc, fog: false });
    const haloCv = document.createElement('canvas');
    haloCv.width = haloCv.height = 16;
    {
      const gx = haloCv.getContext('2d')!;
      const img = gx.createImageData(16, 16);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const d = Math.hypot(x - 7.5, y - 7.5) / 8;
          const k = (y * 16 + x) * 4;
          img.data.set([255, 200, 120, Math.round(255 * Math.max(0, 1 - d) ** 2 * 0.75)], k);
        }
      gx.putImageData(img, 0, 0);
    }
    const haloT = new THREE.CanvasTexture(haloCv);
    haloT.magFilter = haloT.minFilter = THREE.NearestFilter;
    haloM = new THREE.MeshBasicMaterial({ map: haloT, transparent: true, opacity: 0.9, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
    soSome(eyeM, some);
    soSome(haloM, some);
    const hb = b.Head;
    const inv = new THREE.Matrix4().copy(hb.matrixWorld).invert();
    const hs = hb.getWorldScale(new THREE.Vector3());
    const hq = giroMundo(hb, new THREE.Quaternion()).invert();
    olhoY = 1 / hs.y;
    for (const [x, y, z] of EYES) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(EYE_S, EYE_S, EYE_S * 0.4), eyeM);
      e.position.set(x, y, z).applyMatrix4(inv);
      e.quaternion.copy(hq);
      e.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z);
      hb.add(e);
      olhos.push(e);
      const h = new THREE.Mesh(new THREE.PlaneGeometry(EYE_S * 3.2, EYE_S * 3.2), haloM);
      h.position.set(x, y, z + 0.012).applyMatrix4(inv);
      h.quaternion.copy(hq);
      h.scale.copy(e.scale);
      hb.add(h);
    }
    // a âncora do capuz (para a câmera): entre os olhos, um pouco para trás
    hb.add(head);
    head.position.set(0, 1.7, 0.1).applyMatrix4(inv);
    head.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z);
    head.quaternion.copy(hq);
    // a âncora do dado: no grupo, reposta a cada quadro em cima da palma (o dado fica sempre de pé, apoiado nela)
    group.add(hand);
    hand.position.set(0, 1, 0);
    hand.rotation.set(0, 0, 0);
    hand.scale.setScalar(1);
    const andar = g.animations.find((c) => c.name === 'andar');
    const olhar = g.animations.find((c) => c.name === 'olhar');
    if (!andar || !olhar) return false;
    const mixer = new THREE.AnimationMixer(root);
    const loop = walkLoop(andar);
    const walk = mixer.clipAction(loop.clip);
    const idle = mixer.clipAction(stillClip(andar, IDLE_T, 'de_pe'));
    const lookClip = olhar.clone();
    lookClip.tracks = lookClip.tracks.filter((tr) => !tr.name.endsWith('.scale'));
    const look = mixer.clipAction(lookClip);
    for (const a of [walk, idle, look]) {
      a.play();
      a.setEffectiveWeight(0);
      a.timeScale = 0; // (o tempo de cada uma é posto à mão)
    }
    if (pisaEsq < 0) {
      // (o quadro do ciclo em que o pé esquerdo está mais à frente do direito: é quando ele pousa)
      walk.setEffectiveWeight(1);
      let m = -1e9;
      for (let i = 0; i < 40; i++) {
        walk.time = (i / 40) * WALK_CUT.l;
        mixer.update(0);
        root.updateMatrixWorld(true);
        const d = b.LeftFoot.matrixWorld.elements[14] - b.RightFoot.matrixWorld.elements[14];
        if (d > m) {
          m = d;
          pisaEsq = i / 40;
        }
      }
      walk.setEffectiveWeight(0);
    }
    idle.setEffectiveWeight(1);
    chao = sombraDeContato();
    group.add(chao);
    corpo.add(root);
    group.add(corpo);
    group.remove(fallback.group);
    // os ossos que o código mexe por cima da animação (o tronco, a cabeça, os braços, as mãos)
    const touched = [b.Spine, b.Spine1, b.Spine2, b.Head, b.LeftArm, b.LeftForeArm, b.RightArm, b.RightForeArm, b.RightHand, b.LeftHand].filter(Boolean);
    // as mãos de pé (no andar e no debruçar do arquivo, os pulsos ficavam tortos)
    const handAt = (n: string) => {
      const tr = andar.tracks.find((x) => x.name.endsWith(`${n}.quaternion`));
      return tr ? new THREE.Quaternion().fromArray(Array.from(interp(tr).evaluate(IDLE_T) as ArrayLike<number>)) : null;
    };
    const restHand = { L: handAt('LeftHand'), R: handAt('RightHand') };
    rig = { root, mixer, walk, idle, look, lookDur: olhar.duration, b, touched, base: touched.map((x) => x.quaternion.clone()), restHand, cloth, pes, maos, pano: tecido };
    applyAlpha();
    return true;
  });

  // para onde a mão aponta (`dedos`) e para onde a palma olha (`palma`), no mundo
  const viraMao = (H: MaoOsso, dedos: THREE.Vector3, palma: THREE.Vector3, peso: number) => poeGiro(H.mao, baseMao(dedos, palma, _q1).multiply(H.base), peso);
  // os dedos: 0 = retos, 1 = fechados
  const fecha = (H: MaoOsso, c: number) => {
    for (const d of H.dedos) d.b.quaternion.copy(d.q).multiply(_q1.setFromAxisAngle(d.eixo, c * d.k));
  };
  const noMundo = (v: THREE.Vector3) => v.applyMatrix4(group.matrixWorld);
  // a chave se deita na roupa: no cinto, pendurada por cima do casaco; com ele sentado, no colo
  const chaveNoPano = (p: Pano, sc: number) => {
    const noColo = !!keySit && cur.sit.x > 0.6;
    if (keySit) keySit.visible = noColo;
    if (keyMesh) keyMesh.visible = !noColo;
    if (noColo && keySit) {
      p.ponto(-0.55, 1.15, 0.05, _v1, _v2, _v3);
      _v3.addScaledVector(_v2, -_v3.dot(_v2)).normalize().negate(); // (o alto da chave: contra a queda do pano)
      _m.makeBasis(X.crossVectors(_v3, _v2).normalize(), _v3, _v2);
      keySit.quaternion.setFromRotationMatrix(_m).premultiply(giroMundo(group, _q1).invert());
      group.worldToLocal(keySit.position.copy(_v1).multiplyScalar(sc));
    } else if (rig?.b.pano_chave_1) {
      const osso = rig.b.pano_chave_1;
      const fim = rig.b.pano_chave_fim;
      p.ponto(-2.35, 2.7, 0.05, _v1, _v2, _v3);
      _v1.multiplyScalar(sc).sub(_v2.setFromMatrixPosition(osso.matrixWorld)).normalize();
      _v3.setFromMatrixPosition(fim.matrixWorld).sub(_v2).normalize();
      poeGiro(osso, giroMundo(osso, _q1).premultiply(_q2.setFromUnitVectors(_v3, _v1)), 1);
    }
  };

  const animate = (dt: number, t: number, pose: ScribePose) => {
    if (!rig) {
      fallback.animate(dt, t, pose);
      return;
    }
    const { mixer, walk, idle, look, b } = rig;
    dt = Math.min(dt, 0.1);
    group.updateWorldMatrix(true, false);
    const gm = group.matrixWorld.elements;
    const sc = Math.hypot(gm[0], gm[1], gm[2]) || 1;
    const gx = gm[12];
    const gz = gm[14];
    const gyaw = Math.atan2(gm[8], gm[10]);
    const S = Math.sin(gyaw);
    const C = Math.cos(gyaw);
    // acabou de chegar, ou a cena o trocou de lugar: começa assentado, na pose pedida
    if (chegou === 0 || Math.hypot(gx - gx0, gz - gz0) > 0.6 * sc) {
      chegou = 0;
      for (const m of [M.ex, M.ez, M.gQ, M.gP, M.gC, M.wW, M.lado]) m.poe(0);
      vx0 = vz0 = vyaw0 = 0;
      gx0 = gx;
      gz0 = gz;
      gyaw0 = gyaw;
      nasceSentado = (pose.sit ?? 0) > 1e-4;
      passos.frente = PE_Z + (0.4 - PE_Z) * suave((pose.sit ?? 0) * 1.3);
      passos.poe(gx, gz, gyaw, sc);
      rig.cloth.reset();
    }
    const vai = (m: Mola, alvo: number, w: number) => (chegou === 0 ? m.poe(alvo) : m.passo(alvo, w, dt));
    const anda0 = pose.walk ?? 0;
    const lean = vai(M.lean, Math.min(1, pose.lean ?? 0), 3.2);
    vai(M.headYaw, pose.headYaw ?? 0, 5.2);
    vai(M.headPitch, pose.headPitch ?? 0, 5.2);
    vai(M.peitoYaw, 0.28 * (pose.headYaw ?? 0), 2.9); // (a cabeça vai primeiro; o peito acompanha um pedaço, depois)
    vai(M.rest, pose.rest ?? 0, 6);
    vai(M.back, pose.back ?? 0, 7);
    vai(M.raise, pose.raise ?? 0, 5.5);
    vai(M.reach, pose.reach ?? 0, 6);
    vai(M.open, pose.open ?? 0, 14);
    vai(M.write, pose.write ?? 0, 6);
    vai(M.hold, pose.hold ?? 0, 3.6); // (devagar: o braço estendido tem peso)
    vai(M.grip, pose.grip ?? 0, 12);
    vai(M.palma, pose.palma ?? 0, 6);
    const sit = Math.max(0, vai(M.sit, pose.sit ?? 0, 14));
    if (keySit && !showKey) keySit.visible = false;
    // A INÉRCIA: a cena muda de velocidade de uma vez; o corpo, não. O que ela pulou vira atraso, e a mola o desfaz
    if (dt > 1e-5 && chegou > 0) {
      const vx = (gx - gx0) / dt;
      const vz = (gz - gz0) / dt;
      const vy = volta(gyaw - gyaw0) / dt;
      M.ex.v -= vx - vx0;
      M.ez.v -= vz - vz0;
      for (const m of [M.gQ, M.gP, M.gC]) m.v -= vy - vyaw0;
      vx0 = vx;
      vz0 = vz;
      vyaw0 = vy;
'''
E_='''
    // ── o corpo: respira, troca o peso de perna, vai um pouco para o lado do pé que pisa ──
    const ar = folego.passo(dt);
    const quieto = (1 - wW) * (1 - 0.6 * sit);
    const peso = M.lado.passo(-0.022 * noAr * (1 - sit) + 0.02 * ruido(t * 0.13, 31) * quieto * (1 - lean), 4.2, dt);
    corpo.position.set(lado + peso, -0.006 * (1 - ar) * quieto, frente);
    corpo.rotation.set(0, gQ, -0.5 * peso + 0.12 * lado);
    // andar no compasso dos pés; debruçar pela inclinação (no fundo, um vaivém lento)
    walk.time = ((pisaEsq + passos.ciclo) % 1) * WALK_CUT.l;
    const fundo = vai(M.vaivem, (pose.lean ?? 0) > 0.97 && lean > 0.9 ? 1 : 0, 1.6);
    voltaT = fundo > 0.01 ? voltaT + dt : 0;
    look.time = Math.min(rig.lookDur, THREE.MathUtils.lerp(LOOK_SWAY[0] * Math.max(0, lean), LOOK_SWAY[0] + (LOOK_SWAY[1] - LOOK_SWAY[0]) * (0.5 - 0.5 * Math.cos(voltaT * 0.9)), fundo));
    const lw = (1 - wW) * suave(lean / 0.35);
    walk.setEffectiveWeight(wW);
    look.setEffectiveWeight(lw);
    idle.setEffectiveWeight(Math.max(0, 1 - wW - lw));
    // (o mixer só reescreve um osso quando o valor da animação MUDA: numa pose parada, o giro somado por código no quadro anterior ficaria e
    // se acumularia. Antes de cada quadro, os ossos mexidos voltam à pose da animação.)
    for (let i = 0; i < rig.touched.length; i++) rig.touched[i].quaternion.copy(rig.base[i]);
    mixer.update(dt);
    for (let i = 0; i < rig.touched.length; i++) rig.base[i].copy(rig.touched[i].quaternion);
    corpo.updateMatrixWorld(true);
    // o tronco: o giro que falta ao peito, o fôlego, um tico para trás ao partir e para a frente ao parar; ao sentar e ao levantar, o peso vai à frente
    {
      X.set(Math.cos(gyaw + gQ), 0, -Math.sin(gyaw + gQ));
      Y.set(0, 1, 0);
      const vira = gP - gQ + M.peitoYaw.x;
      const dobra = 0.3 * frente + 0.04 * sit + 0.42 * sit * (1 - sit) * 1.6 + 0.012 * ruido(t * 0.21, 41) * quieto - 0.018 * ar;
      giraMundo(b.Spine, X, 0.4 * dobra);
      giraMundo(b.Spine1, X, 0.3 * dobra);
      giraMundo(b.Spine1, Y, 0.4 * vira);
      giraMundo(b.Spine2, X, 0.3 * dobra - 0.012 * ar);
      giraMundo(b.Spine2, Y, 0.6 * vira);
      // a cabeça: no eixo do corpo (de lado = vira, para baixo = inclina); parado, o olhar passeia um pouco
      const solta = (1 - 0.6 * lean) * (1 - 0.5 * wW);
      const cy = gC - gP + M.headYaw.x - M.peitoYaw.x + 0.045 * ruido(t * 0.24, 51) * solta;
      const cp = 0.8 * M.headPitch.x - 0.5 * dobra + 0.03 * ruido(t * 0.31, 53) * solta + 0.02 * ar;
      X.set(Math.cos(gyaw + gC), 0, -Math.sin(gyaw + gC));
      giraMundo(b.Head, X, cp);
      giraMundo(b.Head, Y, cy);
      Z.set(Math.sin(gyaw + gC), 0, Math.cos(gyaw + gC));
      giraMundo(b.Head, Z, -0.06 * M.headYaw.x + 0.02 * ruido(t * 0.17, 57) * solta);
    }
    // os pés: no lugar em que pisaram (o osso do pé vai direto para lá; a perna, ninguém a vê)
    for (let l = 0; l < 2; l++) {
      const p = passos.pes[l];
      const O = rig.pes[l];
      _q1.setFromAxisAngle(Y.set(0, 1, 0), p.yaw);
      _q1.multiply(_q2.setFromAxisAngle(_v1.set(1, 0, 0), p.bico));
      _v2.copy(O.d0).multiplyScalar(sc).applyQuaternion(_q1);
      _v2.x += p.x;
      _v2.y += chaoY + p.y * sc;
      _v2.z += p.z;
      O.pe.position.copy(_v2).applyMatrix4(_m.copy(O.perna.matrixWorld).invert());
      poeGiro(O.pe, _q3.copy(_q1).multiply(O.q0), 1);
    }
    if (chao) {
      chao.position.set(corpo.position.x, (chaoY - gm[13]) / sc + 0.012, corpo.position.z + 0.06 + 0.12 * sit);
    }
    // os braços balançam ao contrário dos pés: a mão esquerda com o pé direito
    const vaiPe = THREE.MathUtils.clamp((((pR.x - pL.x) * S + (pR.z - pL.z) * C) / sc / 0.55) * wW, -1, 1);
    if (rig.restHand.L) b.LeftHand.quaternion.slerp(rig.restHand.L, Math.max(wW, lw));
    if (rig.restHand.R) b.RightHand.quaternion.slerp(rig.restHand.R, Math.max(wW, lw));
    // a mão ESQUERDA: junto do corpo, ou pousada na borda à frente, no joelho, no dado (rest)
    {
      _v1.set(0.31 + 0.075 * wW, 0.86 + 0.012 * ar + 0.02 * Math.abs(vaiPe), 0.08 + 0.035 * wW + 0.1 * vaiPe + 0.012 * ruido(t * 0.19, 61) * quieto).applyMatrix4(corpo.matrixWorld);
      _v3.set(0.75, 0.9, -0.5).applyMatrix4(corpo.matrixWorld);
      const w = M.rest.x;
      if (w > 0.002) {
        if (pose.restAt) _v2.set(pose.restAt[0], pose.restAt[1], pose.restAt[2]);
        else _v2.set(0.22, pose.ledgeY ?? 0.86, (pose.press ?? 0.12) + 0.14);
        if (w < 0.02) maoE.poe(_v2);
        _v2.copy(maoE.passo(_v2, 11, dt));
        noMundo(_v2);
        _v1.lerp(_v2, w);
        _v3.lerp(noMundo(_v4.set(0.9, 0.6, -0.3)), w);
      }
      doisOssos(b.LeftArm, b.LeftForeArm, b.LeftHand, _v1, _v3, 1);
      if (w > 0.01) {
        // (pousada: a palma para baixo, os dedos para a frente)
        _v1.setFromMatrixPosition(rig.maos.L.mao.matrixWorld).sub(_v2.setFromMatrixPosition(rig.maos.L.cot.matrixWorld)).normalize();
        _v1.y *= 0.35;
        _v1.y -= 0.12;
        _v1.normalize();
        viraMao(rig.maos.L, _v1, _v2.set(0, -1, 0), 0.85 * w);
      }
    }
    // a mão DIREITA: junto do corpo; para dentro do manto (back), à frente (reach), erguida (raise); e o que a cena mandar (write, hold)
    {
      _v1.set(-0.31 - 0.075 * wW, 0.86 + 0.012 * ar + 0.02 * Math.abs(vaiPe), 0.08 + 0.035 * wW - 0.1 * vaiPe + 0.012 * ruido(t * 0.17, 63) * quieto).applyMatrix4(corpo.matrixWorld);
      _v3.set(-0.75, 0.9, -0.5).applyMatrix4(corpo.matrixWorld);
      const s = M.back.x + M.raise.x + M.reach.x;
      let w = 1;
      if (s > 0.002) {
        // (erguida = estendida à frente, sobre o meio da boca do poço: a 1 m do corpo e 1,5 m do chão)
        _v2.set(-0.22, 1.02, -0.2).multiplyScalar(M.back.x / s);
        _v2.addScaledVector(_v4.set(-0.1, 1.5, 1.0), M.raise.x / s).addScaledVector(_v4.set(-0.2, 1.25, 0.55), M.reach.x / s);
        noMundo(_v2);
        const q = Math.min(1, s);
        _v1.lerp(_v2, q);
        _v4.set(-0.9, M.raise.x > M.back.x ? -0.4 : 0.6, M.back.x > M.raise.x ? 0.4 : -0.3);
        _v3.lerp(noMundo(_v4), q);
      }
'''
F='''
let sombraG: THREE.PlaneGeometry | null = null;
let sombraT: THREE.CanvasTexture | null = null;
function sombraDeContato() {
  if (!sombraT) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const g = cv.getContext('2d')!;
    const img = g.createImageData(32, 32);
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const d = Math.hypot(x - 15.5, y - 15.5) / 16;
        const k = Math.max(0, 1 - Math.max(0, d - 0.34) / 0.62) ** 1.6;
        const passo = Math.floor(k * 6 + ((x + y) % 2) * 0.5) / 6;
        img.data.set([4, 3, 8, Math.round(255 * Math.min(1, passo))], (y * 32 + x) * 4);
      }
    g.putImageData(img, 0, 0);
    sombraT = new THREE.CanvasTexture(cv);
    sombraT.magFilter = sombraT.minFilter = THREE.NearestFilter;
    sombraT.generateMipmaps = false;
    sombraG = new THREE.PlaneGeometry(1.36, 1.36).rotateX(-Math.PI / 2);
  }
  const m = new THREE.Mesh(sombraG!, new THREE.MeshBasicMaterial({ map: sombraT, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.renderOrder = 1;
  return m;
}
// o giro de uma mão com os dedos para `dedos` e a palma para `palma` (os dois no mundo)
const _x = new THREE.Vector3();
const _z = new THREE.Vector3();
const _mb = new THREE.Matrix4();
function baseMao(dedos: THREE.Vector3, palma: THREE.Vector3, q: THREE.Quaternion) {
  _z.copy(palma).addScaledVector(dedos, -palma.dot(dedos)).normalize();
  _x.crossVectors(dedos, _z);
  return q.setFromRotationMatrix(_mb.makeBasis(_x, dedos, _z));
}
'''
full=CAB+P[22]+A+P[95]+B+P[318]+C+P[425]+D+P[625]+E_+P[795]+F
open('/home/user/dungeon-depths/apps/sentenca/src/scene/scribeRig.ts','w').write(full)
