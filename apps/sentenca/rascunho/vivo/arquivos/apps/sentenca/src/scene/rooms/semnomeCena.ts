// A CENA DO ESCRIVÃO EM «SEM NOME» (cap. 4, s12; docs/ROTEIRO_CENAS_4-7.md C4.6 e 8.1; os textos em src/story/c4cena.ts). Fora do puzzle: não trava
// nem ensina nada da sala. Ele passa a manga nas tábuas da fileira de baixo (só a marca sai); quando o jogador chega perto, senta no degrau e o
// encara; a ação «Ouvir» faz ele estender a mão e pedir o dado. Entregar ou ficar com ele: as duas acabam bem, uma vez por jogo (`c4_dado`; quem
// entregou, também `c4_entregou`). Pula-se (depois da escolha) como a abertura. Se o jogo fechar no meio, o dado está na mão ao voltar.
import * as THREE from 'three';
import { makeScribeRig, SENTA_Y } from '../scribeRig';
import { comPeso, contraPedra, espelho, pulsoDe, VIRA, type Vira } from '../scribeMao';
import { adoptLayers } from '../models';
import type { Gesto, ScribePose } from '../scribe';
import { C4_ESCAPA, C4_ESCOLHA, C4_FALA, C4_OUVIR, C4_PENSA } from '../../story/c4cena';
import { T } from '../../i18n';
import type { Kit } from '../kit';
import type { Ctx, Interactable, Rect } from '../types';

export interface CenaLugar {
  gatilho: { rect: number[] };
  senta: { p: number[]; y: number };
  marcas: number[][];
  para_a: number;
  sai_entregou: { caminho: number[][] };
  sai_ficou: { caminho: number[][] };
}

type Fase = 'limpa' | 'vira' | 'senta' | 'espera' | 'pede' | 'passa' | 'gira' | 'dedo' | 'antes' | 'pousa' | 'depois' | 'baixa' | 'fala' | 'levanta' | 'vai' | 'fim';
const ESC = 0.92;
const FRENTE = 7.66; // de pé diante do degrau (x)
const DEGRAU = 8.0; // a beira da frente do degrau em que ele senta (x): o pano da roupa cai nela
const DADO = 0.27; // (m) o lado do dado na mão dele
const NA_PALMA = 0.176; // (m) o meio dele, a contar da âncora da mão
const LE: Vira = { dedos: [-0.5, -0.72, 0.5], palma: [-0.2, -0.45, -0.87], peso: 1 }; // a esquerda, com o dedo na face
const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;

export function cenaEscrivao(kit: Kit, ctx: Ctx, C: CenaLugar, marcas: THREE.Mesh[], portaX: number) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(ESC);
  scribe.setKey?.(true); // (do capítulo 4 em diante a chave está no cinto)
  kit.group.add(scribe.group);
  const ASSENTO = { x: C.senta.p[0], z: C.senta.p[1], y: C.senta.y - SENTA_Y * ESC };
  const PEGA = V(8.2, C.senta.y, ASSENTO.z - 0.56); // onde ele põe o dado: no degrau, à direita dele
  const s = { x: FRENTE, y: 0, z: C.marcas[0][0] - 0.12, yaw: LESTE, alpha: 1 };

  let f: Fase = 'limpa';
  let t = 0;
  let gen = 0;
  let k = 0; // a marca da vez
  let entregou = false;
  let preso = false;
  let disse = -1; // «Apaga só a marca.» (há quanto tempo)
  let depois = -1; // conta para o último pensamento
  let dadoNoDegrau = false;
  let manga = -1; // o gesto da manga na palavra que escapou
  let olhaT = 0;
  let comecou = false;
  let rumo: number[][] = [];
  const pose: ScribePose = {};
  const H = V(-0.18, 1.0, 0.3); // a mão direita (coordenadas dele), com a sua própria demora
  const HA = V(0, 0, 0);
  const L = V(0.18, 1.1, 0.4); // a esquerda
  const LA = V(0, 0, 0);
  const face = { q: new THREE.Quaternion() };
  const tmp = V(0, 0, 0);
  const quando = (nova: Fase) => {
    f = nova;
    t = 0;
  };
  const diz = (linhas: Parameters<Ctx['say']>[0], entao: () => void) => {
    const g = gen;
    ctx.say(linhas, { block: true, onEnd: () => g === gen && entao() });
  };
  const cabeca = () => {
    scribe.head.getWorldPosition(tmp);
    return kit.group.worldToLocal(tmp).clone();
  };
  const local = (p: THREE.Vector3) => scribe.group.worldToLocal(kit.group.localToWorld(tmp.copy(p))); // (da sala para o corpo dele)
  const marca = (i: number, v: number) => {
    const m = marcas[i];
    if (!m) return;
    (m.material as THREE.MeshLambertMaterial).opacity = v;
    m.visible = v > 0.02;
  };
  const solta = () => {
    if (preso) ctx.freeze(false);
    preso = false;
    ctx.cutscene?.(null);
  };
  const marco = () => {
    ctx.milestone('c4_dado');
    if (entregou) ctx.milestone('c4_entregou');
  };
  // o fim (a cena acabou, foi pulada, ou o jogo salvo já passou dela)
  const fim = () => {
    gen++;
    for (let i = 0; i < 3; i++) marca(i, 0);
    scribe.group.visible = false;
    if (dadoNoDegrau || entregou) ctx.emprestaDado(null);
    dadoNoDegrau = false;
    solta();
    f = 'fim';
  };
  const pula = () => {
    marco();
    fim();
  };
  const deitado = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0.35, 0, 'YXZ')).multiply(ctx.faceQ(5)); // (no degrau, a face lisa para cima)
  const naPalma = (o: { p: THREE.Vector3; q: THREE.Quaternion; s: number }) => {
    scribe.hand.updateWorldMatrix(true, false);
    kit.group.worldToLocal(scribe.hand.localToWorld(o.p.set(0, NA_PALMA, 0))); // (assente na palma, e os dedos à volta dele)
    qi.setFromAxisAngle(eixoA.set(0, 1, 0), s.yaw);
    o.q.copy(qi).multiply(scribe.hand.quaternion).multiply(qi.invert()).multiply(face.q);
    o.s = DADO;
  };
  // (o mesmo dado, para os dedos: no corpo dele)
  const virada = new THREE.Quaternion(); // para onde a face mostrada olha
  const qi = new THREE.Quaternion();
  const qd = new THREE.Quaternion();
  const eixoA = V(0, 0, 0);
  const eixoB = V(0, 0, 0);
  const eixoN = V(0, 0, 0);
  const giroInv = () => qi.setFromAxisAngle(eixoA.set(0, 1, 0), -s.yaw);
  const comDado = (): Gesto => ({ forma: 'palma', leva: { p: [0, NA_PALMA, 0], q: qd.copy(giroInv()).multiply(face.q), meio: DADO / 2 / ESC } });
  // vira a face `n` do dado para cima e para o jogador (ele a vê de cima, na palma)
  const mostra = (n: number, giro = 0) => {
    const d = ctx.player.pos.clone().sub(cabeca());
    face.q.copy(virada.setFromEuler(new THREE.Euler(-0.95, Math.atan2(d.x, d.z) + giro, 0, 'YXZ'))).multiply(ctx.faceQ(n));
  };
  const escapou = { palavra: C4_ESCAPA, limpa: () => (manga = 0) };

  const interactables: Interactable[] = [
    {
      pos: V(ASSENTO.x - 0.5, 1.1, ASSENTO.z),
      r: 2.1,
      label: C4_OUVIR,
      enabled: () => f === 'espera' && ctx.die.state === 'hand' && ctx.have().die && ctx.dark() === 0,
      use: () => {
        quando('pede');
        preso = true;
        ctx.freeze(true);
        ctx.lookAt(cabeca().add(V(-0.1, -0.12, 0)), 0.9);
        const g = gen;
        // (a mão se estende primeiro; a fala vem com ela já aberta)
        window.setTimeout(() => {
          if (g !== gen) return;
          diz([{ who: 'escrivao', glyphs: C4_FALA.pede }], () =>
            ctx.escolhe([C4_ESCOLHA.entregar, C4_ESCOLHA.ficar], (i) => {
              if (g !== gen) return;
              ctx.cutscene?.(pula);
              if (i === 0) {
                entregou = true;
                mostra(1);
                quando('passa');
                const ok = ctx.emprestaDado(naPalma, () => {
                  if (g !== gen) return;
                  som('palma', cabeca());
                  diz([{ who: 'thought', text: C4_PENSA.mao }], () => quando('gira'));
                });
                if (!ok) (entregou = false), quando('baixa');
              } else quando('baixa');
            }),
          );
        }, 1300);
      },
    },
    {
      pos: PEGA,
      r: 2.4,
      label: T('Pegar o dado', 'Take the die', 'Tomar el dado'),
      enabled: () => dadoNoDegrau && (f === 'levanta' || f === 'vai'),
      use: () => {
        dadoNoDegrau = false;
        ctx.emprestaDado(null);
      },
    },
  ];

  const anda = (dt: number, para: number[], v: number) => {
    const dx = para[0] - s.x;
    const dz = para[1] - s.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.06) return true;
    vira(dt, Math.atan2(dx, dz), 5);
    const p = Math.min(d, v * dt);
    s.x += (dx / d) * p;
    s.z += (dz / d) * p;
    pose.walk = v;
    return false;
  };
  const vira = (dt: number, yaw: number, r: number) => {
    s.yaw += Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw)) * (1 - Math.exp(-dt * r));
  };
  const encara = () => {
    const p = local(ctx.player.pos);
    pose.headYaw = Math.max(-1.05, Math.min(1.05, Math.atan2(p.x, Math.max(0.05, p.z))));
    pose.headPitch = Math.max(-0.35, Math.min(0.3, (1.62 - p.y) / Math.max(1, Math.hypot(p.x, p.z))));
  };
  // OS SONS DELE (sonoplasta, docs/cap4/som.md): discretos, e só o pano, a bota (a mesma da ponte do capítulo 3) e o dado. Cada um pela distância
  const som = (chave: string, at: THREE.Vector3, vol = 1) => {
    if (ctx.here()) ctx.sfx('lugar4', chave, at, vol * Math.max(0, 1 - Math.hypot(ctx.player.pos.x - at.x, ctx.player.pos.z - at.z) / 15));
  };
  let passada = -1; // a passada da manga que já soou
  let pisa = 0.6; // o passo dele: meia volta do ciclo da animação (1,484 s a 0,807 m/s, scribeRig.ts)
  let sentou = false;
  const suave = (u: number) => u * u * (3 - 2 * u);
  const senta = (u: number) => {
    const e = suave(Math.max(0, Math.min(1, u)));
    s.x = FRENTE + (ASSENTO.x - FRENTE) * suave(Math.min(1, u * 1.25));
    s.y = ASSENTO.y * e;
    s.z = ASSENTO.z;
    pose.sit = e;
  };

  const update = (dt: number, time: number) => {
    if (depois >= 0 && f === 'fim') {
      // (depois dele sumir, com o dado de volta) a única palavra que ele leu sem aprender
      if (ctx.here() && ctx.die.state === 'hand' && !ctx.paused()) depois += dt;
      if (depois > 1.6) {
        depois = -1;
        ctx.say([{ who: 'thought', text: C4_PENSA.li }], { block: false });
      }
    }
    if (f === 'fim') return;
    if (!comecou) {
      if (ctx.flag('c4_dado')) return fim();
      comecou = true;
    }
    t += dt;
    const p = ctx.player.pos;
    const perto = Math.hypot(p.x - s.x, p.z - s.z);
    pose.walk = 0;
    pose.sit = 0;
    pose.hold = pose.rest = pose.open = pose.grip = 0;
    pose.lean = 0;
    pose.palma = 0;
    pose.headYaw = pose.headPitch = 0;
    // as mãos sentado: uma em cada joelho
    HA.set(-0.17, 1.12, 0.4);
    LA.set(0.17, 1.12, 0.4);
    let rH = 4;
    // (o que cada mão faz: pousada no joelho, senão o que a fase disser)
    let D: Gesto | undefined;
    let E: Gesto | undefined;
    const sentado = () => {
      s.x = ASSENTO.x;
      s.y = ASSENTO.y;
      s.z = ASSENTO.z;
      vira(dt, OESTE, 6);
      pose.sit = 1;
      pose.hold = pose.rest = 1;
      D = { forma: 'pousada', vira: VIRA.joelho };
      E = { forma: 'pousada', vira: espelho(VIRA.joelho) };
      encara();
    };
    if (ctx.here() && (f === 'espera' || f === 'pede' || f === 'baixa') && (olhaT -= dt) < 0) {
      olhaT = 2;
      ctx.dieLook(cabeca(), 2.6); // (o olhar longo, quieto)
    }

    if (f !== 'limpa' && ctx.here()) ctx.calaDado(120); // (o silêncio dele: da hora em que o encaram até a sala seguinte)
    if (f === 'limpa') {
      vira(dt, LESTE, 5);
      const alvo = C.marcas[k][0] - 0.12;
      if (Math.abs(alvo - s.z) > 0.03) {
        s.z += Math.sign(alvo - s.z) * Math.min(Math.abs(alvo - s.z), dt * 0.5);
        t = 0;
      } else if (ctx.here()) {
        // a manga: três passadas largas, e a marca sai por baixo dela
        pose.hold = 1;
        D = { forma: 'esfrega', vira: contraPedra([0, 0, 1], 'palma') };
        const w = Math.max(0, t - 0.9);
        HA.set(-0.12 + 0.24 * Math.sin(w * 3.1), C.marcas[k][1] / ESC - 0.12 + 0.1 * Math.cos(w * 6.2), 1.02);
        rH = 9;
        pose.headPitch = 0.12;
        if (w > 0) marca(k, Math.max(0, 1 - Math.max(0, w - 0.5) / 2));
        // (uma passada = meia volta do vaivém: três)
        const n = w > 0 ? Math.min(2, Math.floor((w * 3.1) / Math.PI)) : -1;
        if (n !== passada) {
          passada = n;
          if (n >= 0) som('manga', V(s.x, C.marcas[k][1], s.z), 1 - 0.12 * n);
        }
        if (w > 3.2) {
          if (k < 2) {
            k++;
            t = 0;
          } else pose.hold = 0;
        }
      }
      const [x0, z0, x1, z1] = C.gatilho.rect;
      const saiu = !marcas[0]?.visible;
      if (disse >= 0) disse += dt;
      else if (saiu && ctx.here() && !ctx.paused() && ((p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) || perto < C.para_a + 2)) {
        disse = 0;
        ctx.say([{ who: 'thought', text: C4_PENSA.apaga }], { block: false });
      }
      if (disse > 1.6 && ctx.here() && perto < C.para_a && ctx.feetY() < 0.9 && !ctx.paused()) quando('vira');
    } else if (f === 'vira') {
      // baixa o braço, olha para trás, e vai até o meio do degrau
      if (t < 0.7) pose.headYaw = 0.9;
      else if (anda(dt, [FRENTE, ASSENTO.z], 0.75)) {
        vira(dt, OESTE, 4.5);
        encara();
        if (Math.abs(Math.sin((s.yaw - OESTE) / 2)) < 0.05) quando('senta');
      }
    } else if (f === 'senta') {
      vira(dt, OESTE, 6);
      encara();
      if (!sentou) {
        sentou = true;
        som('senta', V(s.x, 1, s.z));
      }
      senta(t / 1.5);
      pose.hold = pose.rest = Math.min(1, t);
      D = { forma: 'pousada', vira: comPeso(VIRA.joelho, pose.hold) };
      E = { forma: 'pousada', vira: comPeso(espelho(VIRA.joelho), pose.hold) };
      if (t > 1.7 && !ctx.paused()) {
        quando('espera');
        ctx.say([{ who: 'thought', text: C4_PENSA.quer }], { block: false });
      }
    } else if (f === 'espera') sentado();
    else if (f === 'pede' || f === 'passa') {
      sentado();
      // a mão aberta, a palma para cima, na direção dele
      const q = local(p);
      const a = Math.max(-0.9, Math.min(0.7, Math.atan2(q.x, q.z)));
      HA.set(-0.2 + 0.5 * Math.sin(a), 1.22, 0.14 + 0.56 * Math.cos(a)); // (abaixo dos olhos: vê-se a palma por cima)
      pose.palma = 1;
      D = f === 'pede' ? { forma: 'palma' } : comDado();
    } else if (f === 'gira' || f === 'dedo' || f === 'antes') {
      sentado();
      // o dado perto do rosto: as quatro faces com glifo, e para numa lisa; a ponta do dedo nela
      HA.set(-0.14, 1.24, 0.5);
      pose.palma = 1;
      D = comDado();
      pose.headYaw = -0.12;
      pose.headPitch = 0.42;
      if (f === 'gira') {
        const n = Math.min(4, Math.floor(t / 0.85));
        if (n < 4) mostra([1, 2, 3, 4][n], 0.25 * Math.sin(t * 2));
        else mostra(5);
        if (t > 4.3) quando('dedo');
      } else {
        const c = scribe.hand.position;
        // (a ponta do dedo na face de cima, devagar, como quem lê pontos: anda sobre ela, encostada)
        const k = (DADO / 2 + 0.008) / ESC;
        eixoN.set(0, 0, 1).applyQuaternion(virada).applyQuaternion(giroInv());
        eixoB.crossVectors(eixoN, eixoA.set(1, 0, 0)).normalize();
        eixoA.crossVectors(eixoB, eixoN);
        const [u, v] = [0.045 * Math.sin(t * 1.7), 0.03 * Math.sin(t * 2.6)];
        const alvo = [c.x + eixoN.x * k + eixoA.x * u + eixoB.x * v, c.y + NA_PALMA + eixoN.y * k + eixoA.y * u + eixoB.y * v, c.z + eixoN.z * k + eixoA.z * u + eixoB.z * v] as [number, number, number];
        LA.set(...pulsoDe(alvo, LE, 'dedo', true));
        E = { forma: 'aponta', vira: LE };
        if (f === 'dedo' && t > 2.4) {
          quando('antes');
          diz([{ who: 'escrivao', glyphs: C4_FALA.antes }], () => quando('pousa'));
        }
      }
    } else if (f === 'pousa') {
      sentado();
      const c = local(PEGA);
      HA.set(c.x, c.y + 0.16, c.z - 0.02);
      pose.palma = 0.9;
      D = dadoNoDegrau ? { forma: 'larga' } : comDado();
      pose.headYaw = -0.6;
      pose.headPitch = 0.4;
      rH = 3;
      if (t > 1.7 && !dadoNoDegrau) {
        dadoNoDegrau = true;
        ctx.emprestaDado((o) => {
          o.p.copy(PEGA).setY(PEGA.y + ctx.die.R);
          o.q.copy(deitado);
          o.s = 0.42;
        });
        som('degrau', PEGA);
        marco();
      }
      if (t > 2.4) {
        quando('depois');
        diz([{ who: 'escrivao', glyphs: C4_FALA.depois, escapa: escapou }], () => (solta(), quando('levanta')));
      }
    } else if (f === 'depois') {
      sentado();
      HA.set(-0.42, 1.42, 0.55); // (aponta o caminho à frente: a porta do outro lado da sala)
      pose.palma = 0;
      D = { forma: 'aponta', vira: { dedos: [-0.5, 0.12, 0.85], palma: [0.55, -0.8, 0.3], peso: 1 } };
      if (t < 2.4) pose.headYaw = -0.45;
    } else if (f === 'baixa') {
      sentado();
      // segura mais um instante, fecha os dedos, baixa a mão; o capuz inclina uma vez
      if (t < 1.0) {
        HA.set(-0.2, 1.22, 0.66);
        pose.palma = 1;
        D = { forma: 'palma' };
      } else {
        // (os dedos fecham-se sobre nada, e a mão volta ao joelho)
        D = t < 1.7 ? { forma: 'punho' } : { forma: 'pousada', vira: VIRA.joelho };
        rH = 2.4;
        if (t < 2.2) pose.headPitch = 0.42;
      }
      if (t > 2.6) {
        quando('fala');
        diz([{ who: 'thought', text: C4_PENSA.baixou }], () =>
          diz([{ who: 'escrivao', glyphs: C4_FALA.espera, escapa: escapou }], () => (marco(), solta(), quando('levanta'))),
        );
      }
    } else if (f === 'fala') sentado();
    else if (f === 'levanta') {
      vira(dt, OESTE, 6);
      if (sentou) {
        sentou = false;
        som('levanta', V(s.x, 1, s.z));
      }
      senta(1 - t / 1.4);
      if (t < 0.6) encara();
      if (t > 1.5) {
        rumo = (entregou ? C.sai_entregou : C.sai_ficou).caminho.slice();
        if (entregou) rumo.push([portaX - 2, rumo[rumo.length - 1][1]]); // (atravessa a porta e some no corredor)
        quando('vai');
      }
    } else if (f === 'vai') {
      if (rumo.length && anda(dt, rumo[0], entregou ? 1.15 : 0.9)) rumo.shift();
      if (rumo.length) pose.walk = entregou ? 1.15 : 0.9; // (sem parar nas curvas)
      // some no escuro: além da porta, ou entre os nichos
      const fora = entregou ? portaX - 0.2 - s.x : s.x - 9.05;
      if (fora > 0) s.alpha = Math.max(0, 1 - fora / 0.8);
      scribe.setAlpha(s.alpha);
      if (!rumo.length || s.alpha <= 0) {
        depois = 0;
        const falta = dadoNoDegrau; // (o dado ainda no degrau: fica lá até ele pegar)
        if (!falta) fim();
      }
    }
    // a manga na palavra que escapou: passa no ar, da esquerda para a direita
    if (manga >= 0) {
      manga += dt;
      const u = suave(Math.min(1, manga / 0.8));
      HA.set(0.25 - 0.6 * u, 1.38, 0.52);
      rH = 10;
      D = { forma: 'esfrega', vira: contraPedra([0, 0, 1], 'palma') };
      if (manga > 1.1) manga = -1;
    }

    if ((pose.walk ?? 0) > 0.05 && s.alpha > 0.15) {
      pisa += (dt * Math.max(0.6, Math.min(1.7, (pose.walk ?? 0) / 0.807))) / 0.742;
      if (pisa >= 1) {
        pisa -= 1;
        som('escPasso', V(s.x, 0, s.z), s.alpha);
      }
    } else pisa = 0.6;

    // o tema dele (sonoplasta, docs/som_escrivao.md): quase nada; esta sala é muda. Limpando as tábuas, só de perto e olhando para ele
    if ((f as Fase) !== 'fim' && s.alpha > 0.4 && (f !== 'limpa' || (perto < 9 && ctx.feetY() < 0.9))) ctx.temaEscrivao?.('mudo');
    H.lerp(HA, 1 - Math.exp(-dt * rH));
    L.lerp(LA, 1 - Math.exp(-dt * 3.5));
    pose.maos = { D, E };
    pose.holdAt = [H.x, H.y, H.z];
    pose.restAt = [L.x, L.y, L.z];
    // (a beira é medida para onde ele olha: só vale de costas para o degrau; ao virar para sair, o degrau ia junto e a saia ficava apoiada no ar)
    pose.banco = f !== 'limpa' && f !== 'vai' && Math.cos(s.yaw - OESTE) > 0.9 ? [C.senta.y, s.x - DEGRAU] : undefined;
    scribe.group.position.set(s.x, s.y, s.z);
    scribe.group.rotation.y = s.yaw;
    if (s.alpha > 0) scribe.animate(dt, time, pose);
  };

  return {
    interactables,
    update,
    // o corpo dele (ninguém o atravessa)
    rects: (): Rect[] => (f === 'fim' || s.alpha < 0.5 ? [] : [[s.x - 0.26, s.z - 0.26, s.x + 0.26, s.z + 0.26, 1.7, 0]]),
    // a porta oeste o deixa passar e fecha atrás dele (0 a 1: o quanto a sala a abre)
    porta: () => f === 'vai' && entregou && s.x < portaX + 2.6 && s.x > portaX - 0.75,
    estado: () => ({ f, t, k, entregou, dadoNoDegrau, s: { ...s } }),
    // (testes) põe a cena numa fase
    vai: (n: Fase) => quando(n),
  };
}
