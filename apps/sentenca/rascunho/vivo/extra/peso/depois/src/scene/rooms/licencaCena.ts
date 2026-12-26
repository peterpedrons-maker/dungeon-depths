// A CENA DE «COM LICENÇA» (cap. 5, s8; docs/cap5/textos.md §8): ele espera. O Escrivão não foge mais: fica de pé ao lado da porta. Quando o jogador chega
// perto, nada acontece, e é a primeira vez. O dado diz EU LEMBRAR ELE, uma vez no jogo; o capuz desce para o dado. Depois ele vai embora andando, catorze
// passos até uma passagem dele, e o Contador, na parede, conta os passos dele em vez dos do jogador.
// O jogador NUNCA perde o controle: sem faixas, sem câmera, sem trava; por isso não há o que pular. O puzzle não sabe que ele existe, e ele nunca olha para
// a porta nem para peça nenhuma. Marcos: `licenca5dado` (o balão do dado saiu), `licenca5` (o 14º passo: não há mais ninguém).
import * as THREE from 'three';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import type { ScribePose } from '../scribe';
import { C5_LICENCA } from '../../story/c5textos';
import { ui } from '../../story/ui';
import { makeContadorAnda } from './contador';
import type { Kit } from '../kit';
import type { Box, Ctx, Rect } from '../types';

export interface LicencaLugar {
  espera: [number, number]; // onde ele espera (x, z)
  olha: [number, number]; // para onde está virado: a entrada
  caminho: [number, number][]; // por onde anda até a passagem; o último ponto fica dentro dela, atrás da laje
  y: number; // o chão dali
  parede: { origin: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3; passo: number; dir: 1 | -1 }; // a do Contador: onde ele se risca, e o passo dele
  laje: { x: number; z: number; larg: number; alto: number; mat: THREE.Material }; // a passagem, na parede do leste (a face da parede em x)
  soleira(x: number, z: number): boolean; // o jogador na soleira da porta aberta
  aberta(): boolean; // a porta da sala
}
type Fase = 'espera' | 'silencio' | 'nota' | 'recuo' | 'dado' | 'olha' | 'vira' | 'anda' | 'fecha' | 'fim';
const ESC = 0.92;
const PASSO = 0.6; // (m por passo do corpo, scribeMotion.ts: o passo não muda com a velocidade)
const VEL = 0.847; // (0,7 s por passo)
const TOTAL = 14;
const suave = (u: number) => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};
const algarismos = (n: number) => (n < 6 ? [n] : [Math.floor(n / 6), n % 6]); // (a base é seis: n1 n0 = seis)

export function cenaLicenca(kit: Kit, ctx: Ctx, C: LicencaLugar) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(ESC);
  scribe.setKey?.(true);
  kit.group.add(scribe.group);
  const giz = makeContadorAnda({ origin: C.parede.origin, u: C.parede.u, n: C.parede.n, esc: 1.12 });
  giz.mesh.userData.noCollide = giz.mesh.userData.noPlan = true;
  kit.group.add(giz.mesh);

  // ══ A LAJE: igual às outras, com uma junta fina. Recua um palmo e corre para o lado, para dentro da parede ══
  const L = C.laje;
  const laje = new THREE.Mesh(new THREE.BoxGeometry(0.16, L.alto - 0.02, L.larg - 0.03), L.mat);
  laje.castShadow = laje.receiveShadow = true;
  const ESCURO = new THREE.MeshBasicMaterial({ color: 0x040308, side: THREE.BackSide, fog: false });
  const vao = new THREE.Mesh(new THREE.BoxGeometry(1.7, L.alto, L.larg), ESCURO);
  vao.position.set(L.x + 0.86, C.y + L.alto / 2, L.z);
  for (const m of [laje, vao]) {
    m.userData.noCollide = m.userData.noPlan = true;
    kit.group.add(m);
  }
  let lajeK = 0; // 0 fechada, 1 aberta
  let lajeQuer = 0;
  const poeLaje = () => {
    const fundo = suave(lajeK / 0.3);
    const lado = suave((lajeK - 0.25) / 0.75);
    laje.position.set(L.x + 0.08 + 0.0 + 0.2 * fundo, C.y + L.alto / 2, L.z + (L.larg + 0.02) * lado);
    vao.visible = lajeK > 0.001;
  };
  poeLaje();

  // ══ O PÓ: um pouco de giz no chão, onde ele esperou muito tempo. Fica depois que ele vai ══
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g2 = cv.getContext('2d')!;
  let sem = 8117;
  const ac = () => ((sem = (sem * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let i = 0; i < 330; i++) {
    // (em volta dos pés, mais junto na barra do manto: um anel falhado, e quase nada no meio)
    const an = ac() * Math.PI * 2;
    const ra = 15 + (ac() + ac() - 1) * 13;
    g2.fillStyle = `rgba(${ac() < 0.5 ? '214,214,222' : '168,168,184'},${ac() < 0.6 ? 1 : 0.6})`;
    g2.fillRect(Math.round(32 + Math.cos(an) * ra), Math.round(32 + Math.sin(an) * ra * 0.9), ac() < 0.15 ? 2 : 1, 1);
  }
  const poTex = new THREE.CanvasTexture(cv);
  poTex.magFilter = poTex.minFilter = THREE.NearestFilter;
  poTex.generateMipmaps = false;
  poTex.colorSpace = THREE.SRGBColorSpace;
  const po = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ map: poTex, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
  );
  po.position.set(C.espera[0], C.y + 0.012, C.espera[1]);
  po.userData.noCollide = po.userData.noPlan = true;
  po.visible = false;
  kit.group.add(po);

  // o caminho: o comprimento de cada trecho
  const pts: [number, number][] = [C.espera, ...C.caminho];
  const s = { x: C.espera[0], z: C.espera[1], yaw: Math.atan2(C.olha[0] - C.espera[0], C.olha[1] - C.espera[1]), alpha: 1 };
  const corpo: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  const poeCorpo = () => {
    const vivo = f !== 'fim' && s.alpha > 0.3;
    corpo.min.set(s.x - 0.28, vivo ? C.y : -50, s.z - 0.28);
    corpo.max.set(s.x + 0.28, vivo ? C.y + 1.85 : -49, s.z + 0.28);
  };

  let f: Fase = 'espera';
  let t = 0;
  let comecou = false;
  let aqui = 0;
  let abertaT = 0;
  let falaS = 7.9;
  let indo = 0; // (o trecho do caminho)
  let foi = 0; // (m andados)
  let ultimo = 0; // (m andados no último passo contado)
  let pousos0 = 0;
  let n = 0; // o número da conta
  let dito = 0; // 0 = «Agora conta» por dizer; 1 = dizendo; 2 = dito
  let pensa = false; // (um pensamento desta cena está na tela: não para a cena)
  let some = -1;
  let olha = 0;
  let visto = 0; // (a hora do último quadro: a sala dorme quando o jogador vai longe)
  let relogio = 0; // (o tempo da cena: não corre com o caderno ou uma conversa)
  const pose: ScribePose = {};
  const tmp = V(0, 0, 0);
  poeCorpo();
  const quando = (q: Fase) => {
    f = q;
    t = 0;
  };
  const cabeca = () => kit.group.worldToLocal(scribe.head.getWorldPosition(tmp)).clone();
  const perto = (x: number, z: number) => Math.max(0, 1 - Math.hypot(ctx.player.pos.x - x, ctx.player.pos.z - z) / 14);
  const naTela = (p: THREE.Vector3, min = 0.72) => {
    const { o, d } = ctx.aim();
    return p.clone().sub(o).normalize().dot(d) > min;
  };
  const diz = (texto: typeof C5_LICENCA.naoSumiu, depois?: () => void) => {
    pensa = true;
    ctx.say([{ who: 'thought', text: texto }], { block: false, onEnd: () => ((pensa = false), depois?.()) });
  };
  const vira = (dt: number, yaw: number, r: number) => {
    const d = Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw));
    s.yaw += Math.max(-2.6 * dt, Math.min(2.6 * dt, d * (1 - Math.exp(-dt * r))));
    return Math.abs(d);
  };
  // o capuz: para o rosto do jogador, ou (`dado` 1) para o que ele tem na mão
  const encara = (dado = 0) => {
    const alvo = tmp.copy(ctx.player.pos).setY(ctx.player.pos.y - 0.42 * dado);
    const p = scribe.group.worldToLocal(kit.group.localToWorld(alvo));
    pose.headYaw = Math.max(-1.05, Math.min(1.05, Math.atan2(p.x, Math.max(0.05, p.z))));
    pose.headPitch = Math.max(-0.35, Math.min(0.6, (1.62 - p.y) / Math.max(0.8, Math.hypot(p.x, p.z))));
  };
  const acabou = () => {
    scribe.group.visible = false;
    s.alpha = 0;
    ctx.milestone('licenca5dado');
    ctx.milestone('licenca5');
    giz.some(relogio - 9);
    lajeQuer = lajeK = 0;
    poeLaje();
    quando('fim');
    poeCorpo();
  };
  const conta = () => {
    n++;
    ultimo = foi;
    giz.numero(algarismos(n), relogio);
    if (n >= 4) giz.passo(C.parede.passo, C.parede.dir, relogio);
    if (ctx.here()) {
      const q = V(C.parede.origin.x, C.y + 1.5, C.parede.origin.z + C.parede.u.z * giz.a);
      ctx.sfx('lugar4', 'escPasso', V(s.x, C.y, s.z), 1.25);
      ctx.sfx('ecoFala', 'ponto', q, 0.4 + 0.3 * perto(q.x, q.z)); // (o pé e o giz caem juntos, e o giz fica uns 4 dB abaixo: conta-se pelo pé)
    }
    if (n === 12) {
      lajeQuer = 1;
      if (ctx.here()) ctx.sfx('lugar4', 'c5lajeAbre', V(L.x, C.y + 1, L.z), 0.55);
    }
    if (n === TOTAL) {
      ctx.milestone('licenca5');
      some = relogio + 4;
    }
  };

  const update = (dt: number, time: number) => {
    if (!comecou) {
      comecou = true;
      po.visible = ctx.flag('nota5'); // (antes da nota, nunca esteve ninguém aqui)
      if (ctx.flag('licenca5') || !ctx.flag('nota5')) {
        scribe.group.visible = false;
        s.alpha = 0;
        f = 'fim';
        poeCorpo();
      }
    }
    // (sem a nota ainda não há ninguém aqui: a sala vista de longe fica vazia, e ele aparece na primeira vez em que ela já foi lida)
    if (f === 'fim' && !scribe.group.visible && !ctx.here() && ctx.flag('nota5') && !ctx.flag('licenca5') && n === 0) {
      scribe.group.visible = true;
      po.visible = true;
      s.alpha = 1;
      quando('espera');
      poeCorpo();
    }
    if (f === 'espera' && ctx.flag('licenca5')) return acabou(); // (o progresso carregado depois: já foi)
    if (f === 'fim') return;
    const p = ctx.player.pos;
    const para = ui.diaryOpen() || (ctx.paused() && !pensa) || ctx.dark() > 0.4;
    const passa = para ? 0 : dt;
    relogio += passa;
    t += passa;
    aqui = ctx.here() ? aqui + passa : 0;
    abertaT = C.aberta() ? abertaT + passa : 0;
    // atravessou correndo, já com o balão dito: ele foi
    const dormiu = time - visto > 1.5;
    visto = time;
    if ((!ctx.here() || dormiu) && ctx.flag('licenca5dado') && (f === 'anda' || f === 'fecha')) return acabou();
    pose.walk = 0;
    pose.headYaw = pose.headPitch = 0;
    const dist = Math.hypot(p.x - s.x, p.z - s.z);
    if (f !== 'vira' && f !== 'anda' && f !== 'fecha') ctx.temaEscrivao?.(dist < 4 ? 'perto' : 'sala');
    else ctx.temaEscrivao?.('calado'); // (nenhuma música enquanto os passos contam: ela se desfaz enquanto ele se vira, e no 1º passo já não há nada)
    if (ctx.here() && f !== 'espera') ctx.calaDado(3);

    if (f === 'espera') {
      encara();
      if (ctx.here() && (olha -= dt) < 0) {
        olha = 2;
        ctx.dieLook(cabeca(), 2.6);
      }
      const chegou = dist < 1.8 || (abertaT > 2 && C.soleira(p.x, p.z));
      if (aqui > 4 && !para && !pensa && chegou) quando(ctx.flag('licenca5dado') ? 'olha' : 'silencio');
    } else if (f === 'silencio') {
      encara();
      if (t > 0.6) {
        quando('nota');
        diz(C5_LICENCA.naoSumiu, () => f === 'nota' && quando('recuo'));
      }
    } else if (f === 'nota') {
      encara();
      if (t > 8) quando('recuo');
    } else if (f === 'recuo') {
      encara();
      if (ctx.die.state !== 'hand') t = Math.min(t, 0.1); // (sem o dado na mão, espera ele voltar)
      else if (t > 0.35 && olha > -50) {
        olha = -99;
        ctx.dieReact('recua');
        ctx.dieLook(cabeca(), 12);
      }
      if (t > 1.3) {
        falaS = ctx.dieTalk([{ glyphs: C5_LICENCA.dado }], { quiet: true }) / 1000;
        ctx.milestone('licenca5dado');
        quando('dado');
      }
    } else if (f === 'dado') {
      encara(suave((t - falaS * 0.36) / 0.7));
      if (t > falaS + 0.2) quando('olha');
    } else if (f === 'olha') {
      encara(1);
      // só se vira para ir com o jogador na sala e com ele na tela
      if (t > 1.2 && ctx.here() && naTela(cabeca(), 0.6)) {
        giz.risca(relogio);
        if (ctx.here()) ctx.sfx('ecoFala', 'anel', C.parede.origin, 0.6 * perto(C.parede.origin.x, C.parede.origin.z));
        quando('vira');
      }
    } else if (f === 'vira') {
      const a = pts[1];
      vira(passa, Math.atan2(a[0] - s.x, a[1] - s.z), 5);
      if (t > 1.6) {
        pousos0 = scribe.pousos?.() ?? 0;
        quando('anda');
      }
    } else if (f === 'anda' || f === 'fecha') {
      const alvo = pts[indo + 1];
      if (alvo && passa > 0) {
        const [dx, dz] = [alvo[0] - s.x, alvo[1] - s.z];
        const d = Math.hypot(dx, dz);
        const quer = Math.atan2(dx, dz);
        vira(passa, quer, 6);
        // o jogador na frente: para a um passo dele e espera (ninguém empurra ninguém)
        const [px, pz] = [p.x - s.x, p.z - s.z];
        const frente = (px * dx + pz * dz) / Math.max(1e-3, d);
        const barra = frente > 0 && frente < 1.05 && Math.abs(px * dz - pz * dx) / Math.max(1e-3, d) < 0.62;
        if (barra) encara();
        else if (Math.cos(quer - s.yaw) > 0.5) {
          const q = Math.min(d, VEL * passa);
          s.x += (dx / d) * q;
          s.z += (dz / d) * q;
          foi += q;
          pose.walk = VEL;
        }
        if (d < 0.06) indo++;
      }
      // o pé pousou: um número. (Quem parou e voltou a andar não ganha passo de graça: a conta também anda com o chão)
      const pousos = scribe.pousos?.() ?? Math.floor(foi / PASSO);
      if (pousos !== pousos0) {
        pousos0 = pousos;
        if (n < TOTAL && foi - ultimo > PASSO * 0.45) conta();
      }
      s.alpha = Math.max(0, Math.min(1, 1 - (s.x - L.x - 0.45) / 0.7));
      scribe.setAlpha(s.alpha);
      // «Agora conta outros passos.»: no quarto, com o Contador na tela; senão, no primeiro número em que estiver
      if (n >= 4 && !dito && ctx.here() && !pensa && !para) {
        const o = C.parede.origin;
        if (naTela(V(o.x + C.parede.u.x * giz.a, C.y + 1.4, o.z + C.parede.u.z * giz.a))) {
          dito = 1;
          diz(C5_LICENCA.outros, () => (dito = 2));
        }
      }
      if (f === 'anda' && s.x > L.x + 0.55) {
        while (n < TOTAL) conta(); // (quem ficou na frente dele pode ter mudado um passo: a conta fecha com a laje)
        lajeQuer = 0;
        if (ctx.here()) ctx.sfx('lugar4', 'c5lajeFecha', V(L.x, C.y + 1, L.z), 0.7);
        quando('fecha');
      }
      if (some > 0 && relogio > some) {
        some = -1;
        giz.some(relogio);
        if (ctx.here()) ctx.sfx('ecoFala', 'po', V(C.parede.origin.x, C.y + 1, C.parede.origin.z + C.parede.u.z * giz.a), 2.2);
      }
      if (f === 'fecha' && some < 0 && lajeK <= 0 && t > 4.5) return acabou();
    }

    if (lajeK !== lajeQuer) {
      lajeK = lajeQuer > lajeK ? Math.min(1, lajeK + passa / 1.1) : Math.max(0, lajeK - passa / 1.2);
      poeLaje();
    }
    if (f === 'vira' || f === 'anda' || f === 'fecha') giz.paint(relogio);
    poeCorpo();
    if (s.alpha <= 0) return;
    scribe.group.position.set(s.x, C.y, s.z);
    scribe.group.rotation.y = s.yaw;
    scribe.animate(dt, time, pose);
  };

  return {
    corpo,
    update,
    rects: (): Rect[] => (f !== 'fim' && s.alpha > 0.3 ? [[s.x - 0.28, s.z - 0.28, s.x + 0.28, s.z + 0.28]] : []),
    presente: () => f !== 'fim',
    conta: () => f === 'vira' || f === 'anda' || f === 'fecha', // (os passos contam: o lugar cala, docs/cap5/som.md)
    acaba: acabou, // (o link de teste que deixa a sala vista)
    estado: () => ({ f, t, n, x: s.x, z: s.z, a: giz.a, laje: lajeK, alpha: s.alpha, foi }),
  };
}
