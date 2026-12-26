// A CENA DE «PASSO CURTO» (cap. 6, s14; docs/cap6/textos.md §16; docs/ROTEIRO_CENAS_4-7.md C6.6; docs/cap6/puzzles.md §15): o Escrivão de pé no meio do caminho, no mesmo chão do jogador. O
// jogador chega perto; o pensamento; o dado recua; ele escreve uma frase no ar, espera uma resposta que não há, e sai do caminho, até a parede ao lado da porta. Fica ali.
// Quem não para ouve-a na soleira da saída: ali a cena salta para a mão que se ergue. Ninguém passa sem a pergunta. O jogador só para enquanto a frase está na tela (e, na
// soleira, no segundo antes dela). Sair antes da frase deixa tudo à espera; depois dela, ele some fora da vista do jogador, e a frase não se repete.
// O corpo que anda para diante de quem estiver no caminho dele, jogador ou dado, e, se ninguém sai, vai para a outra parede. Ninguém empurra ninguém.
// Marcos: `limiar6viu` (o pensamento), `limiar6` (a frase), `limiar6foi` (já não está).
import * as THREE from 'three';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import { dialogue } from '../../story/dialogue';
import { diary } from '../../story/diary';
import { ui } from '../../story/ui';
import { C6_LIMIAR } from '../../story/c6textos';
import { noQuadro } from './c6arte';
import type { ScribePose } from '../scribe';
import type { Kit } from '../kit';
import type { Box, Ctx, Rect } from '../types';

export interface LimiarLugar {
  espera: number[]; // onde ele está (x, z)
  olha: number[]; // para onde está virado: a entrada
  lados: number[][]; // onde ele pode encostar-se, uma parede de cada lado
  soleira: number[]; // a boca da saída (x0, z0, x1, z1): dali ninguém passa sem a frase
  frente: number; // para onde se vira encostado (rad)
}
// OS TEXTOS: src/story/c6textos.ts (os glifos não se traduzem na tela)
const PENSA = C6_LIMIAR.pensa;
const FRASE = C6_LIMIAR.fala;
// OS TEMPOS da cena, num lugar só (s; m): docs/cap6/textos.md §16.2. `nome` = o nome da sala na tela, que o pensamento não atropela
const TEMPO = { nome: 3.8, perto: 3.4, longe: 7, antes: 0.5, pensaMax: 8, recuo: 1.1, mao: 0.8, cala: 1.8, vira: 0.9, vel: 0.847 };
// O TEMA DELE: desligado; `?tema14=1` liga-o, para o Pedro ouvir as duas versões. Entra uma vez só, quando a mão desce depois da frase, e sai com o jogador
const TEMA = new URLSearchParams(location.search).get('tema14') === '1';

type Fase = 'espera' | 'silencio' | 'pensa' | 'recuo' | 'mao' | 'fala' | 'cala' | 'vira' | 'anda' | 'encosta' | 'lado' | 'fim';
const ESC = 0.94; // (os olhos a 1,60 m, os do jogador; nas outras salas, 0,92)
const LONGE = 9; // (m) a essa distância, fora da sala, já não se vê
const suave = (u: number) => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};

export function cenaLimiar(kit: Kit, ctx: Ctx, C: LimiarLugar) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.scale.setScalar(ESC);
  scribe.setKey?.(true);
  kit.group.add(scribe.group);

  // o pó de onde ele esteve parado: só se vê quando ele já não está (forma simples; o desenho é do cenógrafo)
  const po = new THREE.Group();
  const poMat = new THREE.MeshBasicMaterial({ color: 0x8d8b88, transparent: true, opacity: 0.34, depthWrite: false });
  for (let k = 0; k < 22; k++) {
    const [a, r] = [k * 2.4, 0.42 * Math.sqrt((k + 0.5) / 22)];
    const g = new THREE.Mesh(new THREE.CircleGeometry(0.05 + 0.045 * Math.abs(Math.sin(k * 5.1)), 6).rotateX(-Math.PI / 2), poMat);
    g.position.set(C.espera[0] + Math.cos(a) * r, 0.012 + k * 0.0003, C.espera[1] + Math.sin(a) * r);
    g.userData.noCollide = g.userData.noPlan = true;
    po.add(g);
  }
  po.visible = false;
  kit.group.add(po);

  const yaw0 = Math.atan2(C.olha[0] - C.espera[0], C.olha[1] - C.espera[1]);
  const s = { x: C.espera[0], z: C.espera[1], yaw: yaw0 };
  const corpo: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  let f: Fase = 'espera';
  let t = 0;
  let comecou = false;
  let gen = 0; // (uma fala que ficou para trás não mexe na cena)
  let conversa = false; // (uma fala desta cena está na tela: não a para)
  let alvo = 0; // (qual das paredes)
  let barrado = 0;
  let pousos0 = 0;
  let olha = 0;
  let recuou = false;
  let mao = 0;
  let aqui = 0; // (há quanto tempo o jogador está na sala)
  let atalho = false; // (a frase apanhou-o na soleira)
  let preso = false;
  let tema = false; // (uma vez só: da mão que desce até o jogador sair)
  const pose: ScribePose = {};
  const H = V(-0.17, 1.0, 0.3);
  const tmp = V(0, 0, 0);
  const quando = (q: Fase) => {
    f = q;
    t = 0;
  };
  const poeCorpo = () => {
    const on = f !== 'fim';
    corpo.min.set(s.x - 0.28, on ? 0 : -50, s.z - 0.28);
    corpo.max.set(s.x + 0.28, on ? 1.85 : -49, s.z + 0.28);
  };
  const cabeca = () => kit.group.worldToLocal(scribe.head.getWorldPosition(tmp)).clone();
  const som = (banco: 'lugar4', k: string, y: number, v: number) => void (ctx.here() && ctx.sfx(banco, k, V(s.x, y, s.z), v));
  const vira = (dt: number, yaw: number, r: number) => {
    const d = Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw));
    s.yaw += Math.max(-2.6 * dt, Math.min(2.6 * dt, d * (1 - Math.exp(-dt * r))));
    return Math.abs(d);
  };
  const encara = () => {
    const p = scribe.group.worldToLocal(kit.group.localToWorld(tmp.copy(ctx.player.pos)));
    pose.headYaw = Math.max(-1.05, Math.min(1.05, Math.atan2(p.x, p.z)));
    pose.headPitch = Math.max(-0.35, Math.min(0.6, (1.62 - p.y) / Math.max(0.8, Math.hypot(p.x, p.z))));
  };
  const paraEle = () => Math.atan2(ctx.player.pos.x - s.x, ctx.player.pos.z - s.z);
  // o que está no chão e ele não pisa: o jogador, o dado parado e o eco dele, cada um com o seu espaço
  const noChao = (): [number, number, number][] => {
    const o: [number, number, number][] = [[ctx.player.pos.x, ctx.player.pos.z, 1.05]];
    if (ctx.die.state === 'rest') o.push([ctx.die.pos.x, ctx.die.pos.z, 0.95]);
    if (ctx.eco.here) o.push([ctx.eco.pos.x, ctx.eco.pos.z, 0.95]);
    return o;
  };
  const barra = ([ax, az]: number[]) => {
    const [dx, dz] = [ax - s.x, az - s.z];
    const d = Math.hypot(dx, dz);
    if (d < 1e-3) return false;
    return noChao().some(([x, z, r]) => {
      const [px, pz] = [x - s.x, z - s.z];
      const a = (px * dx + pz * dz) / d;
      return a > 0 && a < Math.min(r, d + 0.6) && Math.abs(px * dz - pz * dx) / d < 0.62;
    });
  };
  // a folga do caminho até uma parede: do que está no chão ao troço, no ponto mais perto
  const folga = ([ax, az]: number[]) => {
    const [dx, dz] = [ax - s.x, az - s.z];
    const q = dx * dx + dz * dz || 1;
    return Math.min(...noChao().map(([x, z]) => {
      const u = Math.max(0, Math.min(1, ((x - s.x) * dx + (z - s.z) * dz) / q));
      return Math.hypot(x - s.x - dx * u, z - s.z - dz * u);
    }));
  };
  const escolheLado = () => {
    const g = C.lados.map(folga);
    alvo = g[0] >= Math.min(g[1], 1.4) ? 0 : 1; // (a primeira, se estiver livre; senão, a mais desimpedida)
  };
  const segura = (on: boolean) => {
    if (on !== preso) ctx.freeze((preso = on));
  };
  const acaba = () => {
    gen++;
    segura(false);
    tema = false;
    ctx.milestone('limiar6');
    ctx.milestone('limiar6foi');
    scribe.group.visible = false;
    quando('fim');
    poeCorpo();
  };
  // a frase acabou: o marco, e a página das Conversas
  const dita = () => {
    ctx.milestone('limiar6');
    diary.hearTalk(FRASE, 'Passo Curto'); // i18n-ok (a chave da sala)
  };
  const encostado = () => {
    [s.x, s.z] = C.lados[alvo];
    s.yaw = C.frente;
    quando('lado');
    poeCorpo();
  };
  const recomeca = () => {
    gen++;
    conversa = atalho = false;
    segura(false);
    [s.x, s.z] = C.espera;
    s.yaw = yaw0;
    quando('espera');
    poeCorpo();
  };
  const diz = (linha: Parameters<Ctx['say']>[0][number], block: boolean, depois: () => void) => {
    const g = ++gen;
    conversa = true;
    ctx.say([linha], {
      block,
      onEnd: () => {
        if (g !== gen) return;
        conversa = false;
        depois();
      },
    });
  };
  poeCorpo();

  const update = (dt: number, time: number) => {
    if (!comecou) {
      comecou = true;
      // (a frase já dita e ele ainda aqui: o jogo salvo a meio; está encostado, no fim dos passos dele)
      if (ctx.flag('limiar6foi')) acaba();
      else if (ctx.flag('limiar6')) {
        const [ax, az] = C.lados[0];
        alvo = Math.hypot(ctx.player.pos.x - ax, ctx.player.pos.z - az) > 1.3 ? 0 : 1; // (nunca em cima de quem volta)
        encostado();
      }
    }
    po.visible = f === 'fim';
    if (f === 'fim') return;
    if (ctx.flag('limiar6foi')) return acaba();
    if (!ctx.here()) {
      // saiu: depois da frase, vai-se assim que o jogador o perde de vista; antes, tudo à espera outra vez
      aqui = 0;
      tema = false;
      if (ctx.flag('limiar6')) {
        if (!noQuadro(ctx, [[s.x, s.z]]) || Math.hypot(ctx.player.pos.x - s.x, ctx.player.pos.z - s.z) > LONGE) return acaba();
      } else if (f !== 'espera') recomeca();
    }
    const para = ui.diaryOpen() || (ctx.paused() && !conversa && !preso) || ctx.dark() > 0.4;
    const passa = para ? 0 : dt;
    t += passa;
    const p = ctx.player.pos;
    const dist = Math.hypot(p.x - s.x, p.z - s.z);
    pose.walk = 0;
    encara();
    if (TEMA && tema) ctx.temaEscrivao?.('perto');
    if (ctx.here()) {
      aqui += passa;
      // o dado: os olhos nele, e nem uma palavra. Recua uma vez de cada vez que ele fica perto
      ctx.calaDado(3);
      if ((olha -= dt) < 0) {
        olha = 1.4;
        if (dist < 11) ctx.dieLook(cabeca(), 2);
      }
    }
    const longe = dist > TEMPO.longe;
    const [sx0, sz0, sx1, sz1] = C.soleira;
    if (!para && ctx.here() && !atalho && !ctx.flag('limiar6') && f !== 'fala' && p.x > sx0 && p.x < sx1 && p.z > sz0 && p.z < sz1) {
      // passou por ele sem parar: a mão já se ergue, e o jogador vira-se para ela
      gen++;
      conversa = false;
      atalho = true;
      segura(true);
      ctx.lookAt(cabeca(), 0.8);
      som('lugar4', 'c6pano', 1.1, 0.8);
      quando('mao');
    }

    if (f === 'espera') {
      vira(passa, dist < 6 ? paraEle() : yaw0, 2);
      if (ctx.here() && !para && aqui > TEMPO.nome && dist < TEMPO.perto) quando('silencio');
    } else if (f === 'silencio') {
      vira(passa, paraEle(), 3);
      if (longe) quando('espera');
      else if (t > TEMPO.antes) {
        if (ctx.flag('limiar6viu')) quando('recuo');
        else {
          ctx.milestone('limiar6viu');
          quando('pensa');
          diz({ who: 'thought', text: PENSA }, false, () => f === 'pensa' && quando('recuo'));
        }
      }
    } else if (f === 'pensa') {
      vira(passa, paraEle(), 3);
      if (t > TEMPO.pensaMax) quando('recuo');
    } else if (f === 'recuo') {
      vira(passa, paraEle(), 3);
      // (longe, espera que ele volte; com o dado fora da mão, não há quem recue, e a cena segue)
      if (longe) t = Math.min(t, 0.1);
      else if (t > 0.3 && !recuou) {
        recuou = true;
        if (ctx.die.state === 'hand') ctx.dieReact('recua');
      }
      if (t > TEMPO.recuo) {
        som('lugar4', 'c6pano', 1.1, 0.8);
        quando('mao');
      }
    } else if (f === 'mao') {
      vira(passa, paraEle(), 4);
      if (longe && !atalho) quando('recuo');
      else if (t > TEMPO.mao && !para) {
        const c = cabeca();
        const { o, d } = ctx.aim();
        if (tmp.copy(c).sub(o).normalize().dot(d) < 0.86) ctx.lookAt(c, 0.8);
        quando('fala');
        segura(false); // (daqui, é a frase que o segura)
        diz({ who: 'escrivao', glyphs: FRASE }, true, () => {
          dita();
          if (f === 'fala') quando('cala');
        });
      }
    } else if (f === 'fala') {
      vira(passa, paraEle(), 4);
      // (a fala apagada por fora, sem o fim dela: a cena não fica à espera do que não vem)
      if (t > 1 && !dialogue.blocking) {
        gen++;
        conversa = false;
        dita();
        quando('cala');
      }
    } else if (f === 'cala') {
      if (TEMA && !tema && ctx.here()) tema = true;
      vira(passa, paraEle(), 3); // (espera uma resposta: nenhum botão)
      if (t > TEMPO.cala) {
        escolheLado();
        som('lugar4', 'c6pano', 1, 0.8);
        quando('vira');
      }
    } else if (f === 'vira') {
      const [ax, az] = C.lados[alvo];
      vira(passa, Math.atan2(ax - s.x, az - s.z), 5);
      if (t > TEMPO.vira) {
        pousos0 = scribe.pousos?.() ?? 0;
        barrado = 0;
        quando('anda');
      }
    } else if (f === 'anda') {
      const a = C.lados[alvo];
      const [dx, dz] = [a[0] - s.x, a[1] - s.z];
      const d = Math.hypot(dx, dz);
      const quer = Math.atan2(dx, dz);
      if (d < 0.04) quando('encosta');
      else if (barra(a)) {
        barrado += passa;
        if (barrado > 2.5 && folga(C.lados[1 - alvo]) > 0.62) { // (com os dois caminhos tapados, espera parado)
          alvo = 1 - alvo;
          barrado = 0;
        }
      } else {
        vira(passa, quer, 6);
        if (Math.cos(quer - s.yaw) > 0.6) {
          const v = TEMPO.vel * Math.min(1, 0.35 + d / 0.5);
          const q = Math.min(d, v * passa);
          s.x += (dx / d) * q;
          s.z += (dz / d) * q;
          if (passa > 0) pose.walk = v;
        }
      }
      const pousos = scribe.pousos?.() ?? 0;
      if (pousos !== pousos0) som('lugar4', 'escPasso', 0, 1);
      pousos0 = pousos;
    } else if (f === 'encosta') {
      if (vira(passa, C.frente, 3) < 0.03 || t > 3) quando('lado');
    }
    // (com ele à parede, passa-se rente: o dado encolhe-se outra vez)
    if (dist > 3.8) recuou = false;
    else if (f === 'lado' && dist < 2.6 && !recuou && ctx.here() && ctx.die.state === 'hand') {
      recuou = true;
      ctx.dieReact('recua');
    }

    // a mão do giz, no ar, enquanto escreve
    mao += ((f === 'mao' || f === 'fala' ? 1 : 0) - mao) * (1 - Math.exp(-dt * 5));
    H.set(-0.12 + 0.12 * Math.sin(time * 2.3) * mao, 1.36 + 0.05 * Math.sin(time * 5.1), 0.5);
    pose.hold = suave(mao);
    pose.holdAt = [H.x, H.y, H.z];
    pose.grip = 0.6 * mao;
    poeCorpo();
    scribe.group.position.set(s.x, 0, s.z);
    scribe.group.rotation.y = s.yaw;
    if (ctx.here()) scribe.animate(dt, time, pose);
  };

  return {
    corpo,
    update,
    presente: () => f !== 'fim',
    passou: () => f === 'encosta' || f === 'lado' || f === 'fim', // (o caminho está livre)
    rects: (): Rect[] => (f !== 'fim' ? [[s.x - 0.28, s.z - 0.28, s.x + 0.28, s.z + 0.28]] : []),
    acaba,
    estado: () => ({ f, t: +t.toFixed(2), x: s.x, z: s.z, yaw: s.yaw, alvo, conversa, barrado, eco: ctx.eco.here, temaLigado: TEMA, tema, preso, atalho }),
  };
}
