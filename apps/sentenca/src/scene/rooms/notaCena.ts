// A CENA DA NOTA, em «Água Parada» (cap. 5, s6; docs/cap5/textos.md §7; HISTORIA.md E5). O Escrivão espera na laje, do outro lado da água, com a folha
// dela na mão. Quando o jogador chega à margem, ele tenta ler, não consegue, e a solta: ela escorrega até o jogador. Pegar abre o caderno no relato
// (book/book3d.ts). Depois ele pergunta se foi lida, espera, e vai. Os textos: src/story/c5textos.ts. O que acontece se ele anda para longe, volta,
// pula ou fecha o jogo no meio: §7.6. Marcos: `nota5caiu` (a folha está na margem), a página `nota` no caderno (pegou), `nota5` (acabou).
import * as THREE from 'three';
import { makeScribeRig } from '../scribeRig';
import { comPeso, contraPedra, VIRA } from '../scribeMao';
import { adoptLayers } from '../models';
import type { ScribePose } from '../scribe';
import { C5_NOTA } from '../../story/c5textos';
import { diary, diaryStore } from '../../story/diary';
import { ui, uiStore } from '../../story/ui';
import { dialogueStore } from '../../story/dialogue';
import { T } from '../../i18n';
import type { Kit } from '../kit';
import type { Ctx, Interactable } from '../types';

export interface NotaLugar {
  laje: { x: number; y: number; z: number }; // onde ele está de pé
  fenda: [number, number][]; // por onde ele sai (x, z), na altura da laje
  some: number; // o x da boca da fenda: dali para dentro ele some no escuro
  lingua: [number, number, number][]; // por onde a folha escorrega: do alto da língua até a margem
  para: [number, number, number]; // onde ela para
  margem(x: number, z: number, pes: number): boolean; // o jogador chegou à margem do sul
  anel(): void; // um anel só na água, embaixo dele
}
type Fase = 'espera' | 'tenta' | 'solta' | 'chao' | 'pega' | 'le' | 'volta' | 'pergunta' | 'cala' | 'vai' | 'letra' | 'fim';
const ESC = 0.92;
const suave = (u: number) => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};

// a folha: a mesma do caderno, vista de longe (linhas em sépia, a beirada rasgada). Uma face de cada lado
function folha() {
  const c = document.createElement('canvas');
  c.width = 22;
  c.height = 30;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f7efd9'; // (clara: mais escura que isto, a luz fria e a paleta a deixam laranja, e ela parece uma tábua)
  g.fillRect(0, 0, 22, 30);
  for (let y = 0; y < 30; y++) g.clearRect(0, y, 1 + ((y * 7) % 3 === 0 ? 1 : 0), 1); // (o lado que foi arrancado)
  g.fillStyle = '#6b4a38';
  [2, 5, 7, 9, 11, 13, 17, 19].forEach((y, i) => g.fillRect(4, y + 1, [5, 14, 12, 15, 13, 6, 14, 11][i], 1));
  g.fillStyle = 'rgba(107,74,56,0.55)';
  g.fillRect(4, 22, 13, 1);
  g.fillStyle = 'rgba(107,74,56,0.35)';
  g.fillRect(4, 24, 9, 1);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.33, 2, 3),
    new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5 }),
  );
  m.userData.noCollide = m.userData.noPlan = true;
  return m;
}

export function cenaNota(kit: Kit, ctx: Ctx, C: NotaLugar) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(ESC);
  scribe.setKey?.(true);
  kit.group.add(scribe.group);
  const papel = folha();
  kit.group.add(papel);
  const PARA = V(...C.para);
  const s = { ...C.laje, yaw: Math.atan2(PARA.x - C.laje.x, PARA.z - C.laje.z), alpha: 1 };

  // O PÓ: o primeiro do jogo, um pouco só, da barra do manto (cai na água)
  const NP = 14;
  const po = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NP * 3), 3)),
    new THREE.PointsMaterial({ color: 0xe8e4da, size: 0.035, transparent: true, opacity: 0, depthWrite: false }),
  );
  po.frustumCulled = false;
  po.visible = false;
  po.userData.noCollide = true;
  kit.group.add(po);
  let poT = -1;
  let poDe = V(0, 0, 0);
  let anelou = false;

  let f: Fase = 'espera';
  let t = 0;
  let gen = 0;
  let comecou = false;
  let aqui = 0; // há quanto tempo ele está nesta sala
  let preso = false;
  let pisa = 0.6;
  let falou = false;
  let olha = 0;
  let porta = false;
  let pensa = 0; // 0 = nada dito; 1 = a letra; 2 = estava com ele; 3 = tudo dito
  let calma = 0;
  let mudo = 0; // (há quanto tempo não há conversa na tela: outra fala que tome o lugar da dele não chama o fim dela, e a cena não pode ficar à espera)
  let falta = 0; // (o pensamento que está na tela: 1 ou 2; 0 = nenhum)
  let rumo: [number, number][] = [];
  const pose: ScribePose = {};
  const H = V(-0.12, 1.14, 0.42);
  const HA = H.clone();
  const tmp = V(0, 0, 0);
  const qm = new THREE.Quaternion();
  const quando = (n: Fase) => {
    f = n;
    t = 0;
  };
  const tem = () => (diaryStore.get().pages ?? []).includes('nota');
  const cabeca = () => kit.group.worldToLocal(scribe.head.getWorldPosition(tmp)).clone();
  const segura = (on: boolean) => {
    if (on !== preso) ctx.freeze(on);
    preso = on;
    ui.setBars(on);
    if (!on) ctx.zoom?.(0);
  };
  const som = (chave: string, at: THREE.Vector3, vol = 1) => ctx.here() && ctx.sfx('cap5', chave, at, vol);

  // ── a folha ──
  const luz = (cor: number, brilho: number) => {
    const m = papel.material as THREE.MeshLambertMaterial;
    m.color.setScalar(cor);
    m.emissiveIntensity = brilho;
  };
  const naMao = (vira: number) => {
    luz(0.3, 0.3); // (a racha de luz bate em cheio nele: sem isto a folha estoura em branco e as linhas somem)
    scribe.hand.getWorldPosition(papel.position);
    kit.group.worldToLocal(papel.position);
    // (pela beira de baixo, entre o polegar, que fica do lado dele, e os quatro dedos, do lado de quem olha)
    const [px, py, pz] = [0.005, 0.134, 0.016];
    papel.position.add(V(px * Math.cos(s.yaw) + pz * Math.sin(s.yaw), py, -px * Math.sin(s.yaw) + pz * Math.cos(s.yaw)));
    papel.rotation.set(0, s.yaw + Math.PI + 0.32, 0, 'YXZ');
    papel.rotateX(-0.2);
    papel.rotateZ(vira * Math.PI);
  };
  const noChao = () => {
    luz(1, 0.5);
    papel.position.copy(PARA);
    papel.rotation.set(-Math.PI / 2, 0, 0.5, 'YXZ');
    papel.visible = true;
  };
  // o caminho: cai da mão no alto da língua (0,8 s), escorrega, dá uma volta e meia, perde a força e para (3,6 s)
  const trilho = new THREE.CatmullRomCurve3([...C.lingua, C.para].map((p) => V(...p)), false, 'centripetal');
  const deOnde = V(0, 0, 0);
  const desce = (u: number) => {
    luz(0.3 + 0.7 * suave((u - 0.9) / 0.8), 0.3 + 0.2 * suave((u - 0.9) / 0.8)); // (só depois de sair do clarão da laje)
    if (u < 0.8) {
      const k = u / 0.8;
      const a = trilho.getPointAt(0);
      papel.position.set(deOnde.x + (a.x - deOnde.x) * k + 0.12 * Math.sin(k * 7), deOnde.y + (a.y - deOnde.y) * k * k, deOnde.z + (a.z - deOnde.z) * k);
      papel.rotation.set(-Math.PI / 2 * suave(k) + 0.5 * Math.sin(k * 6) * (1 - k), s.yaw + Math.PI, 0.4 * Math.sin(k * 5), 'YXZ');
      return;
    }
    const k = Math.min(1, (u - 0.8) / 3.6);
    const e = 1 - (1 - k) ** 2.4;
    trilho.getPointAt(e, papel.position);
    papel.position.y = Math.max(papel.position.y, PARA.y); // (a curva passava por baixo do chão, no pé da língua)
    const d = trilho.getTangentAt(Math.min(0.999, e), tmp);
    const incl = Math.atan2(-d.y, Math.hypot(d.x, d.z));
    qm.setFromAxisAngle(V(-d.z, 0, d.x).normalize(), -incl);
    papel.rotation.set(-Math.PI / 2, 0, 0.5 - 3 * Math.PI * (1 - e), 'YXZ'); // (uma volta e meia)
    papel.quaternion.premultiply(qm);
  };
  const caiu = () => {
    noChao();
    som('folhaPara', PARA);
    ctx.milestone('nota5caiu');
    segura(false);
    ctx.cutscene?.(null);
    quando('chao');
  };
  // ele já foi: a laje vazia, e os dois pensamentos no primeiro momento calmo
  const foi = () => {
    gen++;
    scribe.group.visible = false;
    s.alpha = 0;
    ctx.milestone('nota5');
    segura(false);
    ctx.cutscene?.(null);
    quando('letra');
  };

  const interactables: Interactable[] = [
    {
      pos: PARA.clone().setY(PARA.y + 0.3),
      r: 1.9,
      label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
      enabled: () => f === 'chao',
      use: () => {
        segura(true);
        som('papel', PARA, 0.8);
        quando('pega');
      },
    },
  ];

  const vira = (dt: number, yaw: number, r: number) => {
    s.yaw += Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw)) * (1 - Math.exp(-dt * r));
  };
  const encara = () => {
    const p = scribe.group.worldToLocal(kit.group.localToWorld(tmp.copy(ctx.player.pos)));
    pose.headYaw = Math.max(-1.05, Math.min(1.05, Math.atan2(p.x, Math.max(0.05, p.z))));
    pose.headPitch = Math.max(-0.35, Math.min(0.55, (1.62 - p.y) / Math.max(1, Math.hypot(p.x, p.z))));
  };

  const update = (dt: number, time: number) => {
    if (f === 'fim') return;
    if (!comecou) {
      comecou = true;
      if (ctx.flag('nota5')) {
        scribe.group.visible = papel.visible = false;
        porta = true;
        f = 'fim';
        return;
      }
      if (tem()) {
        papel.visible = false;
        f = 'volta';
      } else if (ctx.flag('nota5caiu')) {
        noChao();
        f = 'chao';
      }
    }
    t += dt;
    mudo = dialogueStore.get() ? 0 : mudo + dt;
    aqui = ctx.here() ? aqui + dt : 0;
    const p = ctx.player.pos;
    pose.walk = 0;
    pose.hold = 1;
    pose.open = pose.grip = pose.rest = 0;
    pose.headYaw = pose.headPitch = 0;
    HA.set(-0.12, 1.06, 0.42);
    let r = 4;
    // (o som, docs/cap5/som.md) o tema dele só enquanto ele lê, parado; dali até a porta, música nenhuma
    ctx.temaEscrivao?.(f === 'espera' ? 'mudo' : 'calado');
    if (ctx.here()) ctx.calaDado(3); // (o dado fica quieto a cena inteira, até a porta abrir)

    if (f === 'espera') {
      pose.headPitch = 0.3; // (lê, parado)
      naMao(0);
      if (ctx.here() && (olha -= dt) < 0) {
        olha = 2;
        ctx.dieLook(cabeca(), 2.6);
      }
      // (a legenda da sala já saiu da tela)
      if (aqui > 5 && !ctx.paused() && C.margem(p.x, p.z, ctx.feetY())) {
        // a câmera da cena já desde aqui: de longe, com o jogador olhando para outro lado, não se via que era um papel (a leitura às cegas, textos.md §7.7)
        segura(true);
        ctx.cutscene?.(caiu);
        ctx.lookAt(cabeca().add(V(0, -0.4, 0)), 0.9);
        ctx.zoom?.(19);
        quando('tenta');
      }
    } else if (f === 'tenta') {
      // aproxima a folha do rosto, vira-a de cabeça para baixo e a desvira, e baixa a mão
      const perto = suave((t - 0.8) / 0.6) - suave((t - 2.7) / 0.5); // (0,8 s: a câmera chega primeiro)
      HA.set(-0.12 + 0.03 * perto, 1.06 + 0.07 * perto, 0.42 - 0.02 * perto); // (chega ao rosto sem nunca tapar os olhos)
      r = 7;
      pose.headPitch = 0.3 - 0.12 * perto;
      naMao(suave((t - 1.35) / 0.45) - suave((t - 2.15) / 0.45));
      if (t > 3.2) {
        falou = false;
        quando('solta');
      }
    } else if (f === 'solta') {
      encara();
      vira(dt, Math.atan2(p.x - s.x, p.z - s.z), 3);
      HA.set(-0.2, 1.2, 0.55);
      pose.open = suave((t - 0.7) / 0.4);
      if (t < 1.1) {
        naMao(0);
        deOnde.copy(papel.position);
      } else {
        if (!falou) {
          falou = true;
          som('folhaCorre', deOnde);
        }
        desce(t - 1.1);
        // (a câmera da cena segue a folha até o chão)
        if ((olha -= dt) < 0) {
          olha = 0.1;
          // (a câmera mira onde a folha vai estar, senão chega sempre atrasada)
          const la = Math.min(1, Math.max(0, (t - 1.1 - 0.8 + 0.3) / 3.6));
          ctx.lookAt(t < 1.9 ? papel.position.clone() : trilho.getPointAt(1 - (1 - la) ** 2.4), 0.22);
          // (o papel do mesmo tamanho na tela a descida toda: a lente abre conforme ele chega perto)
          const longe = ctx.player.pos.distanceTo(papel.position);
          ctx.zoom?.(Math.min(60, 2 * THREE.MathUtils.radToDeg(Math.atan(1.9 / Math.max(1, longe)))));
        }
        if (t > 5.6) caiu();
      }
    } else if (f === 'chao') {
      encara();
      vira(dt, Math.atan2(PARA.x - s.x, PARA.z - s.z), 3);
      pose.hold = 1 - suave(t / 1.5);
    } else if (f === 'pega') {
      encara();
      pose.hold = 0;
      papel.position.y = PARA.y + 0.5 * suave(t / 0.5);
      papel.visible = t < 0.5;
      if (t > 0.6) {
        diary.addPage('nota');
        ui.setDiary(true); // (abre no relato e a folha entra no buraco: book/book3d.ts)
        ui.setBars(false);
        quando('le');
      }
    } else if (f === 'le') {
      encara();
      pose.hold = 0;
      if (t > 0.5 && !ui.diaryOpen() && !uiStore.get().bookOut) quando('volta');
    } else if (f === 'volta') {
      // o caderno fechou (ou o jogo voltou daqui): um instante, e a pergunta
      encara();
      pose.hold = 0;
      vira(dt, Math.atan2(p.x - s.x, p.z - s.z), 3);
      if (!ctx.here() || (ctx.paused() && !preso) || !C.margem(p.x, p.z, ctx.feetY())) t = Math.min(t, 0.2);
      else if (t > 1) {
        segura(true);
        ctx.cutscene?.(foi);
        const c = cabeca();
        const { o, d } = ctx.aim();
        const fora = tmp.copy(c).sub(o).normalize().dot(d) < 0.82;
        if (fora) ctx.lookAt(c, 0.8);
        const g = gen;
        quando('pergunta');
        window.setTimeout(() => {
          if (g !== gen) return;
          ctx.say([{ who: 'escrivao', glyphs: C5_NOTA.fala, resta: true, voz: 'lago' }], { block: true, onEnd: () => g === gen && (segura(false), quando('cala')) });
        }, fora ? 850 : 50);
      }
    } else if (f === 'pergunta') {
      encara();
      if (t > 2.5 && mudo > 1) {
        segura(false);
        quando('cala');
      }
      // a mão do giz, no ar
      HA.set(-0.12 + 0.12 * Math.sin(t * 2.3), 1.36 + 0.05 * Math.sin(t * 5.1), 0.55);
      pose.hold = suave(t / 0.6);
    } else if (f === 'cala') {
      encara(); // (espera uma resposta: nenhum botão)
      pose.hold = 1 - suave(t / 0.8);
      if (t > 2) {
        rumo = C.fenda.slice();
        quando('vai');
      }
    } else if (f === 'vai') {
      pose.hold = 0;
      const a = rumo[0];
      if (a) {
        const [dx, dz] = [a[0] - s.x, a[1] - s.z];
        const d = Math.hypot(dx, dz);
        const quer = Math.atan2(dx, dz);
        vira(dt, quer, 4);
        if (Math.cos(quer - s.yaw) > 0.7) {
          const q = Math.min(d, 0.85 * dt);
          s.x += (dx / d) * q;
          s.z += (dz / d) * q;
          pose.walk = 0.85;
        }
        if (d < 0.08) rumo.shift();
      }
      if (t > 0.5 && poT < 0) {
        poT = 0;
        poDe = V(s.x, s.y + 0.12, s.z);
        po.visible = true;
      }
      s.alpha = Math.max(0, Math.min(1, 1 - (s.x - C.some) / 0.9));
      scribe.setAlpha(s.alpha);
      if (!rumo.length || s.alpha <= 0) foi();
    } else if (f === 'letra') {
      // só com ele fora de vista, onde o jogador estiver, no primeiro momento calmo. Depois, longe, a porta do sul abre pelo outro lado
      if (pensa === 0 || pensa === 1) calma = ctx.paused() ? 0 : calma + dt;
      const diz = (texto: typeof C5_NOTA.letra, n: number) => {
        calma = -1e6;
        falta = n;
        mudo = 0;
        ctx.say([{ who: 'thought', text: texto }], { block: false, onEnd: () => ((pensa = n), (calma = 0), (falta = 0)) });
      };
      if (falta && mudo > 1.5) {
        pensa = falta;
        falta = calma = 0;
      }
      if (pensa === 0 && calma > 1.2) diz(C5_NOTA.letra, 1);
      else if (pensa === 1 && calma > 0.8) diz(C5_NOTA.comEle, 2);
      else if (pensa === 2) {
        pensa = 3;
        diary.folhaAutos();
        t = 0;
      } else if (pensa === 3 && t > 0.8) porta = true;
    }

    // o pó cai devagar e desmancha na água, que faz um anel só
    if (poT >= 0 && poT < 3) {
      poT += dt;
      const a = po.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < NP; i++) {
        const q = Math.max(0, poT - i * 0.05);
        a.setXYZ(i, poDe.x - 0.35 - 0.35 * Math.min(1, q) + 0.14 * Math.sin(i * 2.4), Math.max(0.74, poDe.y - 1.1 * q * q - 0.1 * q), poDe.z + 0.22 * Math.sin(i * 5.1));
      }
      a.needsUpdate = true;
      (po.material as THREE.PointsMaterial).opacity = 0.85 * (1 - suave((poT - 2) / 1));
      if (!anelou && poT > 1.75) {
        anelou = true;
        C.anel();
      }
      if (poT >= 3) po.visible = false;
    }
    if (pensa === 3 && porta && !po.visible) {
      f = 'fim';
      return;
    }
    if (s.alpha <= 0) return;
    if ((pose.walk ?? 0) > 0.05) {
      pisa += (dt * 1.05) / 0.742;
      if (pisa >= 1) {
        pisa -= 1;
        if (ctx.here()) ctx.sfx('lugar4', 'escPasso', V(s.x, s.y, s.z), 0.7 * s.alpha);
      }
    } else pisa = 0.6;
    H.lerp(HA, 1 - Math.exp(-dt * r));
    pose.holdAt = [H.x, H.y, H.z];
    // as mãos: a direita tem a folha (o polegar de um lado, os dedos do outro), larga-a, e depois fala com o giz no ar
    const k = pose.hold ?? 0;
    const tem1 = f === 'espera' || f === 'tenta' || (f === 'solta' && t < 0.85);
    pose.giz = f === 'pergunta' && k > 0.4;
    pose.maos = { D: tem1 ? { forma: 'papel', vira: VIRA.papel } : f === 'solta' || f === 'chao' ? { forma: 'larga', vira: comPeso(VIRA.papel, k) } : (f === 'pergunta' || f === 'cala') && k > 0.02 ? { forma: 'giz', vira: comPeso(contraPedra([0, 0, 1], 'giz'), k) } : undefined };
    scribe.group.position.set(s.x, s.y, s.z);
    scribe.group.rotation.y = s.yaw;
    scribe.animate(dt, time, pose);
  };

  return {
    interactables,
    update,
    porta: () => porta,
    acaba() {
      // (o link de teste que deixa a sala vista: `skip` da sala)
      diary.addPage('nota');
      diary.readPage();
      diary.folhaAutos();
      ctx.milestone('nota5caiu');
      ctx.milestone('nota5');
      scribe.group.visible = papel.visible = false;
      porta = true;
      comecou = true;
      f = 'fim';
    },
    // (só nos testes: como se o jogo tivesse sido fechado aqui e aberto de novo)
    recarrega() {
      gen++;
      segura(false);
      ctx.cutscene?.(null);
      f = 'espera';
      t = pensa = 0;
      comecou = porta = false;
      s.alpha = 1;
      scribe.setAlpha(1);
      scribe.group.visible = papel.visible = true;
      Object.assign(s, C.laje);
    },
    estado: () => ({ f, t, pensa, porta, x: s.x, alpha: s.alpha, papel: papel.position.toArray() }),
  };
}
