// AS DUAS CENAS DE «SEM CORRIMÃO» (cap. 7, s1; docs/cap7/textos.md §2). O jogador nunca perde o controle, e nada disto barra ninguém.
//  · O CONTADOR vai à frente dele, no muro do nascente, e conta-lhe os passos até n5 n5, onde o muro inteiro acaba. Aí baixa a cabeça, apaga o número com a manga, e fica. Só quem olhou
//    ouve «Parou de contar.» (marco `contou7`); quem volta encontra-o parado, sem cabeça.
//  · O ESCRIVÃO, na mureta por cima da porta, contra a luz: não faz gesto nenhum. A vista é paralela à escada, e ele continua lá até a meia volta (marco `mureta7`).
import * as THREE from 'three';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import { pxTex } from '../fundo';
import { C7_DESCIDA } from '../../story/c7textos';
import { makeContadorAnda, makeContadorConta } from './contador';
import { perto7 } from './c7escrita';
import type { Kit } from '../kit';
import type { Ctx } from '../types';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const algarismos = (n: number) => (n < 6 ? [n] : [Math.floor(n / 6), n % 6]);

export interface Cena7 {
  muro: { x: number; z0: number }; // o muro dele: a face em x, e onde ele começa
  mureta: THREE.Vector3; // o chão dele
  piso(x: number, z: number): number;
  onde(x: number, z: number): string;
}
const PASSO = 0.6; // (m por passo contado: os 35 cabem no muro inteiro)
const ESC = 1.36; // (maior do que ele costuma ser: lê-se de lado, a andar)

export function cenaDescida7(kit: Kit, ctx: Ctx, C: Cena7) {
  // ══ O CONTADOR ══
  const O = { origin: V(C.muro.x, 0, C.muro.z0), u: V(0, 0, 1), n: V(-1, 0, 0) };
  const anda = makeContadorAnda({ ...O, esc: ESC });
  const Z_FIM = C.muro.z0 - PASSO * C7_DESCIDA.conta;
  const conta = makeContadorConta({ ...O, origin: V(C.muro.x, 0, Z_FIM), esc: ESC, tooth: () => 1 });
  for (const m of [anda.mesh, conta.mesh]) {
    m.userData.noCollide = m.userData.noPlan = true;
    m.frustumCulled = false;
    const mat = m.material as THREE.MeshLambertMaterial;
    if (mat.map) mat.map.minFilter = THREE.LinearFilter; // (de longe o risco afina, em vez de se partir em pontos)
    mat.emissive.setHex(0xd2d2cc);
    kit.group.add(m);
  }
  conta.mesh.visible = false;
  const chao = (z: number) => C.piso(C.muro.x - 0.3, z) + 0.02;
  conta.mesh.position.y = chao(Z_FIM - 0.25);
  let n = 0; // (o que ele já contou)
  let livre = 0; // (quando acaba o passo que está a dar)
  let nasceu = -1;
  let y = 0;
  let fim = ctx.flag('contou7') ? 9 : 0; // 0 = conta; 1.. = os tempos do fim; 9 = parado, sem cabeça
  let tf = 0;
  let visto = 0;
  const parado = (now: number) => {
    anda.mesh.visible = false;
    conta.mesh.visible = true;
    conta.gesto('baixa', now, 'ja');
    conta.numero([], now);
    conta.paint(now + 1);
    fim = 9;
  };
  const alvo = V(0, 0, 0);
  // (o som dele, do lugar dele)
  const boca7 = V(0, 0, 0);
  const conta7 = (nome: 'ecoFala' | 'lugar4', k: string) => {
    boca7.set(C.muro.x, y + 1.9, C.muro.z0 + anda.a);
    ctx.sfx(nome, k, boca7, 0.45 + 0.55 * Math.max(0, 1 - boca7.distanceTo(ctx.player.pos) / 14));
  };
  const olha = (ang: number, max: number) => {
    const { o, d } = ctx.aim();
    const v = alvo.clone().sub(o);
    const L = v.length();
    return L < max && v.dot(d) / L > Math.cos(ang);
  };
  let pronto = false;

  // ══ O ESCRIVÃO ══ ele, e a claridade que tem atrás: uma peça só, para se ver de qualquer degrau da ida
  const dele = new THREE.Group();
  kit.group.add(dele);
  const scribe = makeScribeRig({ fog: false, wind: 0.35 });
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(0.94);
  scribe.group.rotation.y = Math.PI; // (virado para a escada)
  dele.add(scribe.group);
  {
    // o vão: a coluna de luz está logo ali ao lado, para o poente
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const g = c.getContext('2d')!;
    for (let x = 0; x < 32; x++)
      for (let y = 0; y < 32; y++) {
        const k = 0.6 + 0.4 * (x / 31) - 0.22 * Math.pow(y / 31, 2);
        const l = Math.round(252 * k);
        g.fillStyle = `rgb(${l},${l},${Math.round(l * 0.97)})`;
        g.fillRect(x, y, 1, 1);
      }
    const F = new THREE.MeshBasicMaterial({ map: pxTex(c, false), fog: false, side: THREE.BackSide });
    const L = (k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 0.98), fog: false, side: THREE.BackSide });
    const nada = new THREE.MeshBasicMaterial({ visible: false });
    const [W, H, D] = [3.0, 4.3, 1.7];
    // (+x, -x, +y, -y, +z, -z: aberto para o norte)
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(W, H, D).translate(0, H / 2, D / 2 - 0.2), [L(0.34), L(0.8), L(0.3), L(0.24), F, nada]);
    caixa.userData.noCollide = caixa.userData.noPlan = true;
    dele.add(caixa);
  }
  let viu = 0;
  let foi = ctx.flag('mureta7');
  let tema = 0; // (s) o tema dela, ao longe, uma vez só: a pergunta inteira, e cala (musicEscrivao.ts)
  const PEITO = V(0, 0, 0);

  return {
    estado: () => ({ n, fim, viu, visto }),
    update(dt: number, t: number) {
      const eu = ctx.here();
      const p = ctx.player.pos;
      const q = eu ? C.onde(p.x, p.z) : 'fora';
      const cima = q === 'patamar' || q === 'ida';
      // ── o Escrivão ──
      dele.visible = cima && !ctx.flag('parede7');
      if (tema > 0 && dele.visible) {
        if (!ctx.paused()) tema -= dt;
        ctx.temaEscrivao?.('longe');
      }
      if (dele.visible) {
        perto7(dele, C.mureta, p);
        scribe.animate(dt, t, { lean: 0.45, headPitch: 1.1, rest: 1, ledgeY: 0.64, press: 0.2 });
        if (!foi && !ctx.paused()) {
          alvo.copy(PEITO.copy(C.mureta).setY(C.mureta.y + 1.2));
          const perto = alvo.distanceTo(p);
          viu = olha(Math.max(0.12, Math.min(0.3, 2.4 / perto)), 90) && (q === 'patamar' ? p.z < -2.5 : true) ? viu + dt : 0;
          if (viu > 0.6) {
            foi = true;
            tema = 11;
            if (ctx.milestone('mureta7')) ctx.say([{ who: 'thought', text: C7_DESCIDA.mureta }], { block: false });
          }
        }
      }
      // ── o Contador ──
      if (!pronto) {
        pronto = true;
        if (fim === 9) parado(t);
      }
      if (fim === 9) {
        conta.mesh.visible = cima;
        return;
      }
      if (!cima) {
        // (saiu sem o ver acabar: da próxima vez, ele está lá)
        if (n > 0 && q !== 'fora') parado(t);
        else anda.mesh.visible = false;
        return;
      }
      if (ctx.paused()) return;
      if (nasceu < 0) {
        nasceu = t;
        const d = anda.risca(t);
        livre = t + d + 0.6;
        conta7('lugar4', `c7risca_${Math.round(d * 100)}`);
      }
      alvo.set(C.muro.x, y + 1.3, C.muro.z0 + anda.a);
      const ve = olha(0.5, 11);
      visto = ve ? visto + dt : Math.max(0, visto - dt * 0.2);
      if (fim === 0) {
        const quer = Math.min(C7_DESCIDA.conta, Math.floor((-1.4 - p.z) / PASSO));
        if (t >= livre && n < quer) {
          const k = Math.min(quer - n, 2); // (se o outro corre, ele também: dois de uma vez)
          n += k;
          anda.passo(PASSO * k, -1, t);
          anda.numero(algarismos(n), t);
          conta7('ecoFala', 'bate');
          livre = t + 0.41;
        }
        anda.paint(t);
        y += (chao(C.muro.z0 + anda.a - 0.25) - y) * Math.min(1, dt * 14);
        anda.mesh.position.y = y;
        anda.mesh.visible = true;
        if (n >= C7_DESCIDA.conta && t > livre + 0.2) {
          // (espera que olhem para ele, ou que passem)
          tf += dt;
          if ((ve && tf > 0.3) || p.z < Z_FIM - 4) {
            fim = 1;
            tf = 0;
            anda.mesh.visible = false;
            conta.mesh.visible = true;
            conta.gesto('calmo', t, 'ja');
            conta.numero(algarismos(n), t - 1);
          }
        }
      } else {
        tf += dt;
        const passa = (s: number, f: () => void) => {
          if (tf >= s && tf - dt < s) f();
        };
        passa(0.7, () => (conta.gesto('baixa', t), conta7('lugar4', 'c6baixa')));
        passa(2.0, () => (conta.gesto('apaga0', t), conta7('lugar4', 'c7apaga_2')));
        passa(2.45, () => {
          conta.gesto('apaga1', t);
          conta.numero([], t, true);
          conta7('lugar4', 'c7apaga_0');
        });
        passa(2.95, () => (conta.gesto('apaga0', t), conta7('lugar4', 'c7apaga_2')));
        passa(3.4, () => (conta.gesto('apaga1', t), conta7('lugar4', 'c7apaga_1')));
        passa(4.0, () => (conta.gesto('baixa', t), conta7('lugar4', 'c6baixa')));
        conta.paint(t);
        conta.mesh.visible = true;
        if (tf > 5.4) {
          fim = 9;
          if (visto > 1 && ctx.milestone('contou7')) ctx.say([{ who: 'thought', text: C7_DESCIDA.parou }], { block: false });
        }
      }
    },
  };
}
