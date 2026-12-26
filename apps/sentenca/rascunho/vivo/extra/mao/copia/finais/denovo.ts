// O FINAL «Repetir» (docs/cap7/textos.md §5.3), plano a plano. Vertigem, e depois um sorriso. A Casa responde com um movimento só: TUDO RECOMEÇA. Do baque em diante é a abertura
// (engine/opening.ts) outra vez: o mesmo chão, os mesmos olhos, a mesma boca de luz, as mesmas poses dela. O que muda: ele lê, o giz está pousado, e a mão LANÇA em vez de largar.
import * as THREE from 'three';
import type { Final, Palco, Plano, Quadro } from '../engine/finais';
import { C7_FINS, C7_LINHAS } from '../../story/c7textos';
import { masonry, reliefMat, stoneBox } from '../arch';
import { pxTex } from '../fundo';
import { fineDust } from '../fx';
import { LinhaQuePassa } from '../rooms/c7escrita';
import type { Inscription } from '../inscription';
import { acelera, Cena, clarao, entre, fazDado, fazGiz, limita, macio, passa, pisca, V } from './base';
import { AR, comDado, comGiz, FRASE_Y, GIZ_Z, gizNaMao, SOB_A_PALMA, LETRA, lugarJuiz, lugarParede, lugarPoco, MURETA, NA_MURETA, noMuro, poeFrase } from './lugares';

const T = C7_FINS.denovo;
// (a abertura: onde ela estende a mão, e o tamanho do dado na mão dela)
const HOLD_AT: [number, number, number] = [-0.5, 1.4, 1.25];
const NA_MAO = 0.22;
const GIRO_NA_MAO = new THREE.Euler(Math.PI / 2, 0, 0.25); // (uma face inteira encostada à palma; o rosto para baixo, para nós)

const final: Final = function* (cx, palco) {
  const J = yield* palco.comum('juiz', () => lugarJuiz(palco));
  const P = yield* palco.comum('parede', () => lugarParede(palco));
  poeFrase(P, 'denovo');
  yield;

  // ── o dado na parede: na mão dele, e depois na dela ──
  const dado = fazDado();
  P.c.g.add(dado.g);

  const copias: Inscription[] = [];
  const linhas: LinhaQuePassa[] = [];
  const CURVA = new THREE.CatmullRomCurve3([V(-3.5, 2.7, 9.6), V(-6.0, 2.5, 4.2), V(-6.9, 2.15, -1.6), V(-4.2, 2.1, -6.3), V(0, 2.1, -7.4), V(4.4, 2.1, -6.6), V(10, 2.0, -3.6), V(16.5, 1.75, -0.8), V(20.5, 1.6, 0), V(23.4, 1.6, 0)]);
  const COMPR = CURVA.getLength();

  const cab = V();
  const mao = V();
  const local = (o: THREE.Object3D, out: THREE.Vector3) => (o.updateWorldMatrix(true, false), O.c.g.worldToLocal(o.getWorldPosition(out)));
  // os olhos dele no Poço, a mirar um ponto (sem sair do corpo, como na abertura)
  const mira = V();
  const deBaixo = (q: Quadro, alvo: THREE.Vector3, fov: number, pressa = 1.6, corta = q.t === 0) => {
    if (corta) mira.copy(alvo);
    else mira.lerp(alvo, 1 - Math.exp(-q.dt * pressa));
    O.c.cam(q, O.olhos, mira, fov, corta, 0.35);
  };
  const FOV_UP = () => (innerWidth / Math.max(1, innerHeight) > 1.9 ? 9.5 : 11);
  let falou = 0;
  const vez = (n: number, sim: boolean, f: () => void) => {
    if (falou === n && sim) (falou++, f());
  };
  // o lançamento
  const de = V();
  const deitou = new THREE.Quaternion();
  const DEITADO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.2, Math.PI / 2)); // o giz no alto da mureta
  const naMaoQ = new THREE.Quaternion(); // o giro do dado na mão dela
  const giro = new THREE.Quaternion();
  const EIXO = V();

  const planos: Plano[] = [
    {
      // 1. as duas marcas apagam-se. Nada: é a única resposta sem som
      nome: 'juiz',
      dur: 3,
      palco: true,
      entra(q) {
        J.c.mostra();
        linhas.forEach((l) => (l.mesh.visible = false));
        J.conf.set(true, true);
        J.boato.set(true, true);
        q.ar(AR.juiz);
        q.veu(0, 0);
      },
      quadro(q) {
        if (q.t > 0.9) (J.conf.set(false), J.boato.set(false));
        J.anda(q, { sopro: 0.35 * (1 - passa(q.t, 0.9, 2.2)), luz: 1, ecos: 1 });
        J.c.cam(q, V(0, 2.1, 8.7 + q.u * 0.7), V(0, 5.3, -10.5), 58);
      },
    },
    {
      // 2. o dado olha para ele, e não tem medo
      nome: 'dado',
      dur: 4.8,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = false;
        P.giz.visible = false;
        dado.g.visible = true;
        q.ar(AR.parede);
        falou = 0;
      },
      quadro(q) {
        const u = macio(limita(q.t / 1.3, 0, 1));
        dado.g.position.set(-0.02, entre(1.16, 1.34, u) + Math.sin(q.t * 2.1) * 0.006, 1.72);
        dado.g.scale.setScalar(0.24);
        dado.g.rotation.set(entre(0.5, 0.2, u), entre(0.55, 0.16, u) + Math.sin(q.t * 0.9) * 0.03, 0);
        pisca(dado, q.t, { ey: q.t < 0.5 ? 1 : 0, by: q.t < 1.4 ? 0 : -1, expr: q.t < 1.4 ? 'neutro' : 'alegria', closed: q.t > 1.32 && q.t < 1.46 ? true : undefined });
        P.c.cam(q, V(-0.1 + q.u * 0.06, 1.6, 2.62 - q.u * 0.08), V(-0.02, 1.38, 1.6), 42);
        q.balao(P.c.noMundo(dado.g.position).add(V(0, 0.16, 0)));
        vez(0, q.t > 1.3, () => q.dado(T.dado!));
      },
    },
    {
      // 3a. a frase escreve-se outra vez por baixo, e outra, depressa
      nome: 'escreve',
      dur: 2.9,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = false;
        dado.g.visible = false;
        q.som('escreve');
      },
      quadro(q) {
        // cada uma demora metade da anterior a começar, e as últimas vêm todas juntas
        copias.forEach((ins, k) => {
          const t0 = 2.1 * (1 - Math.pow(0.74, k));
          const dur = Math.max(0.16, 0.95 * Math.pow(0.8, k));
          const n = ins.panels.length;
          for (let i = 0; i < n; i++) ins.setReveal(i, limita(((q.t - t0) / dur) * n - i, 0, 1));
        });
        const u = acelera(q.u);
        P.c.cam(q, V(0.5 - 0.5 * u, 1.45, entre(2.7, 6.6, u)), V(0, entre(1.35, 1.5, u), 0), 48);
      },
    },
    {
      // 3b. as sete linhas voltam a sair pela boca por onde entraram
      nome: 'boca',
      dur: 2.6,
      palco: true,
      entra(q) {
        J.c.mostra();
        J.conf.set(false, true);
        J.boato.set(false, true);
        J.boca.abre(1);
        q.ar(AR.juiz);
        q.som('linhas');
      },
      quadro(q) {
        J.anda(q, { sopro: 0.5, luz: 1, ecos: 1 });
        // cada uma sai da parede do lado às arrecuas, passa por diante da cadeira e foge por trás de quem olha
        linhas.forEach((l, i) => {
          const u = limita((q.t + 0.35 - (6 - i) * 0.2) / 1.5, 0, 1);
          l.mesh.visible = u > 0 && u < 1;
          l.poe(entre(COMPR, -l.len, 0.35 * u + 0.65 * u * u), COMPR, (x, p) => void CURVA.getPointAt(x / COMPR, p).setY(CURVA.getPointAt(x / COMPR).y + (i % 3) * 0.72 - 0.35), q.t);
        });
        const s = macio(q.u);
        J.c.cam(q, V(-1.5, 1.7, entre(6.2, 8.4, s)), V(entre(9, 1.5, s), 2.6, -7), 64);
      },
    },
    {
      // 3c. portas, braseiros e salas passam para trás
      nome: 'paratras',
      dur: 3,
      palco: true,
      entra(q) {
        R.c.mostra();
        q.ar({ cor: 0x08070a, perto: 9, longe: 34, luz: 0x9a96a8, forca: 0.5, paleta: 1 });
        q.som('paratras');
      },
      quadro: (q) => R.anda(q),
    },
    {
      // 4. ela pousa o giz na mureta. A mão procura outra coisa: o dado sobe da mão dele para a dela
      nome: 'giz',
      dur: 5,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = dado.g.visible = true;
        dado.g.scale.setScalar(NA_MAO);
        noMuro(P);
        P.ela.assenta?.();
        q.ar(AR.parede);
      },
      quadro(q) {
        const t = q.t;
        const pousa = passa(t, 0.2, 1.1);
        const larga = passa(t, 1.2, 1.5);
        const vai = passa(t, 1.75, 3.1);
        P.ela.pose(q, {
          lean: entre(0.55, 0.95, vai),
          headPitch: entre(0.35, 0.6, vai),
          headYaw: entre(-0.15, 0, vai),
          rest: 1,
          ...NA_MURETA,
          hold: 1,
          holdAt: [entre(entre(-0.3, -0.42, pousa), -0.18, vai), entre(entre(1.25, 0.9, pousa), 0.8, vai) + 0.22 * Math.sin(Math.PI * passa(t, 1.5, 2.6)), entre(0.36, 0.68, vai)],
          grip: Math.max(1 - larga, passa(t, 3.7, 4.1)),
          open: larga * (1 - passa(t, 3.7, 4.1)),
          // (o giz; a mão aberta por cima do que vem; e os dedos fecham-se em volta dele)
          maos: { D: t < 1.6 ? comGiz(1 - larga) : comDado(NA_MAO / 2, naMaoQ.setFromEuler(new THREE.Euler(0, 0.3, 0)), passa(t, 3.7, 3.72)) },
        });
        if (t < 1.35) {
          gizNaMao(P);
          de.copy(P.giz.position);
          deitou.copy(P.giz.quaternion);
        } else {
          const u = passa(t, 1.35, 1.5);
          P.giz.position.set(de.x, entre(de.y, MURETA + 0.024, u), entre(de.z, GIZ_Z, u));
          P.giz.quaternion.slerpQuaternions(deitou, DEITADO, u);
        }
        q.t - q.dt < 1.42 && q.t >= 1.42 && q.som('giz');
        // o dado: sai de baixo (da mão dele), sobe, e pára na dela
        const s = macio(limita((t - 2.2) / 1.6, 0, 1));
        P.ela.hand.updateWorldMatrix(true, false);
        P.c.g.worldToLocal(P.ela.hand.localToWorld(mao.set(...SOB_A_PALMA(NA_MAO / 2))));
        dado.g.position.set(-0.35, 1.0, 1.5).lerp(mao, s);
        dado.g.position.y += 0.3 * Math.sin(Math.PI * s) * (1 - s);
        dado.g.rotation.set(0.35 * (1 - s), 0.3 + 0.5 * Math.sin(s * Math.PI * 3) * (1 - s), 0);
        dado.g.quaternion.premultiply(P.ela.hand.quaternion);
        dado.g.visible = t > 2.1;
        pisca(dado, t, { ey: -1, by: -1, expr: 'alegria' });
        q.t - q.dt < 3.8 && q.t >= 3.8 && q.som('pega');
        P.c.cam(q, V(0.75 - 0.2 * q.u, 1.75, 3.5 - 0.35 * macio(q.u)), V(0.02, MURETA + 0.26, -0.35), 36);
      },
    },
    {
      // 5. o chão falta. A luz lá em cima vai ficando pequena. Redonda. Preto
      nome: 'cai',
      dur: 5,
      palco: true,
      entra(q) {
        Q.c.mostra();
        q.ar({ ...AR.preto, perto: 4, longe: 60, forca: 0.12 });
        q.som('cai');
      },
      quadro: (q) => (Q.anda(q), q.veu(0, passa(q.t, 4.35, 4.9))),
    },
    {
      // 6. um baque, poeira, a luz entra: o teto do Poço, exatamente como no primeiro minuto (a pose deitada de engine: cabeça a 0,35 m do chão, torta)
      nome: 'poco',
      dur: 6,
      palco: true,
      entra(q) {
        O.c.mostra();
        ela.group.visible = false;
        dela.g.visible = pousado.visible = false;
        q.ar(O.ar);
        q.veu(0, 1);
        q.som('baque');
        po.solta();
      },
      quadro(q) {
        const t = q.t;
        const u = macio(limita((t - 3.1) / 2.2, 0, 1));
        q.veu(0, 1 - macio(limita((t - 0.3) / 2.2, 0, 1)));
        // de deitado, com a cara virada para o lado, até de costas, a olhar o furo
        const olho = V(O.olhos.x, 0.35 + 0.02 * Math.sin(t * 1.5), O.olhos.z);
        const deitado = V(olho.x - Math.sin(0.55) * 3, olho.y - 0.42 * 0.9, olho.z - Math.cos(0.55) * 3).setY(olho.y + 0.55);
        const alvo = deitado.lerp(V(O.W.x, O.W.y, O.W.z), Math.pow(u, 1.5));
        cx.camera.up.set(Math.sin(0.34 * (1 - u)), Math.cos(0.34 * (1 - u)), 0);
        O.c.cam(q, olho, alvo, 60, q.t === 0, 0.4);
        po.anda(q.t);
      },
      sai: () => void cx.camera.up.set(0, 1, 0),
    },
    {
      // 7. ele ergue os olhos sem precisar de barulho nenhum. O capuz surge. A mesma pergunta; desta vez lê-se
      nome: 'capuz',
      dur: 10,
      palco: true,
      entra(q) {
        O.c.mostra();
        ela.group.visible = true;
        ela.setAlpha(1);
        dela.g.visible = false;
        pousado.visible = true;
        q.ar(O.ar);
        q.veu(0, 0);
        falou = 0;
      },
      quadro(q) {
        const u = passa(q.t, 1.2, 3.9);
        ela.pose(q, { lean: 1.05 * u, rest: Math.min(1, u * 1.6), headPitch: 0.1 + 0.25 * u, press: O.press, ledgeY: 0.8 });
        local(ela.head, cab);
        const alvo = V(O.W.x, O.W.y + 1.0, O.W.z + 0.35).lerp(cab.add(V(0, -0.25, 0.18)), u);
        deBaixo(q, alvo, q.t < 0.5 ? 44 : q.t < 2 ? 24 : FOV_UP());
        vez(0, q.t > 4.4, () => q.fala('escrivao', T.poco![0], true));
        vez(1, q.t > 8, () => q.pensa(T.pensa!));
        if (q.t > 1.2 && q.t < 9.9) cx.sfx.escrivao?.('longe');
      },
    },
    {
      // 8. as outras duas, as mesmas, com a anotação dele embaixo. O giz pousado na mureta. No cinto, a chave apanha a luz
      nome: 'perguntas',
      dur: 8,
      palco: true,
      entra(q) {
        O.c.mostra();
        ela.group.visible = pousado.visible = true;
        dela.g.visible = false;
        q.ar(O.ar);
        falou = 0;
        void q;
      },
      quadro(q) {
        const t = q.t;
        const b = passa(t, 0.6, 2.6);
        ela.pose(q, { lean: 1.05, rest: 1, headPitch: 0.35 + 0.05 * b, hold: b, holdAt: HOLD_AT, grip: 1, press: O.press, ledgeY: 0.8, cotovelo: [-1.2, 0.9, 0.1], maos: { D: comDado(NA_MAO / 2, naMaoQ.setFromEuler(GIRO_NA_MAO)) } });
        naMaoDela(b);
        local(ela.head, cab);
        local(ela.hand, mao);
        deBaixo(q, cab.lerp(mao, 0.45 * b), FOV_UP(), 1.4);
        vez(0, t > 0.8, () => q.fala('escrivao', T.poco![1], true));
        vez(1, t > 4.4, () => q.fala('escrivao', T.poco![2], true));
        if (t < 7.9) cx.sfx.escrivao?.('longe');
      },
    },
    {
      // 9. O ÚLTIMO PLANO. Da primeira vez a mão abriu-se e deixou cair. Agora fecha-se, sacode e lança. Preto antes de ele chegar; e no preto ele bate, rola, rola mais devagar
      nome: 'lanca',
      dur: 12.5,
      palco: true,
      entra(q) {
        O.c.mostra();
        ela.group.visible = pousado.visible = dela.g.visible = true;
        dela.brilho(3);
        q.ar(O.ar);
        falou = 0;
      },
      quadro(q) {
        const t = q.t;
        const SOLTA = 3.55;
        const fecha = passa(t, 0.3, 0.9);
        const sacode = passa(t, 1.0, 1.25) * (1 - passa(t, 2.6, 2.85));
        const arma = passa(t, 2.75, 3.2) * (1 - passa(t, 3.35, 3.6)); // (a mão recua antes de lançar)
        const lanca = passa(t, 3.35, 3.65);
        const w = t * 21;
        ela.pose(q, {
          lean: 1.05 + 0.05 * passa(t, 4, 5.5),
          rest: 1,
          headPitch: entre(0.4, 0.62, passa(t, 3.6, 5)),
          hold: 1,
          holdAt: [HOLD_AT[0] + 0.07 * sacode * Math.sin(w) - 0.1 * arma, HOLD_AT[1] + 0.09 * sacode * Math.cos(w * 1.1) + 0.28 * arma - 0.22 * lanca, HOLD_AT[2] - 0.12 * arma + 0.1 * lanca],
          grip: 1 + 0 * fecha,
          open: lanca,
          maos: { D: comDado(NA_MAO / 2, naMaoQ.setFromEuler(new THREE.Euler(GIRO_NA_MAO.x, 0, GIRO_NA_MAO.z + sacode * 0.35 * Math.sin(w * 0.9))), t < SOLTA ? 1 : 0) },
          press: O.press,
          ledgeY: 0.8,
          cotovelo: [-1.2, 0.9, 0.1],
        });
        local(ela.head, cab);
        local(ela.hand, mao);
        const olho = O.olhos;
        if (t < SOLTA) {
          naMaoDela(1, sacode * 0.35 * Math.sin(w * 0.9));
          de.copy(dela.g.position);
        } else {
          // vem para nós: a queda a sério (a gravidade), e um giro em volta do eixo que nos olha, entre o DOIS e o UM: nunca mostra o fundo dele
          // (a distância encurta por razão, e não por metros: assim ele CRESCE o tempo todo, em vez de saltar no fim)
          const T1 = 2.9;
          const u = limita((t - SOLTA) / T1, 0, 1);
          const d0 = de.distanceTo(olho);
          const s = (1 - Math.pow(0.62 / d0, 0.3 * u + 0.7 * u * u)) / (1 - 0.62 / d0);
          const fim = V(olho.x, olho.y + 0.62, olho.z + 0.02);
          dela.g.position.lerpVectors(de, fim, s);
          EIXO.subVectors(olho, dela.g.position).normalize();
          const acalma = 1 - passa(u, 0.72, 0.97);
          giro.setFromUnitVectors(V(-0.62 * acalma, 0.12 * acalma, 1).normalize(), EIXO);
          dela.g.quaternion.setFromAxisAngle(EIXO, (1 - Math.pow(u, 0.8)) * 15 * acalma).multiply(giro);
          dela.g.scale.setScalar(entre(NA_MAO, 0.34, s));
          dela.brilho(entre(3, 0.9, passa(u, 0.15, 0.6)));
          dela.olha({ ex: 0, ey: 0, by: -2, closed: false, expr: u > 0.45 ? 'alegria' : 'curioso' });
          q.veu(0, passa(u, 0.955, 0.985));
        }
        const cai = passa(t, SOLTA + 0.1, SOLTA + 2.4);
        const alvo = cab.clone().lerp(mao, 0.4 * (1 - cai));
        deBaixo(q, alvo, FOV_UP() + 13 * passa(t, SOLTA + 1.2, SOLTA + 2.8), 1.8);
        const som = (n: number, em: number, k: string) => vez(n, t >= em, () => q.som(k));
        som(0, 1.05, 'sacode');
        som(1, SOLTA - 0.05, 'lanca');
        som(2, 7.6, 'bate'); // (no preto; o som corta-se antes de ele parar)
        som(3, 8.1, 'rola');
        som(4, 11.3, 'corta');
        if (t < 6.3) cx.sfx.escrivao?.('longe');
      },
    },
  ];

  // o dado preso por baixo da palma dela, como na abertura; `k`: sai de trás da mureta
  function naMaoDela(k: number, balanca = 0) {
    dela.g.visible = k > 0.05;
    ela.hand.updateWorldMatrix(true, false);
    dela.g.position.set(...SOB_A_PALMA(NA_MAO / 2));
    O.c.g.worldToLocal(ela.hand.localToWorld(dela.g.position));
    dela.g.rotation.set(GIRO_NA_MAO.x, 0, GIRO_NA_MAO.z + balanca);
    dela.g.quaternion.premultiply(ela.hand.quaternion);
    dela.g.scale.setScalar(NA_MAO);
    pisca(dela, performance.now() / 1000, { by: -1, expr: 'curioso' }, 1.3);
  }
  yield planos;
  yield 2;

  // ── a frase que se escreve outra vez, e outra: por baixo, e depois em toda a parede ──
  // (mais miúdas do que a primeira, para caberem entre o chão e o beiral)
  for (const [x, y0] of [[-1, 2], [1, 2], [-3.1, 0], [3.1, 0], [-5.05, 0], [5.05, 0]] as [number, number][])
    for (let k = y0; k < 5; k++) {
      const y = FRASE_Y - 0.32 * k;
      copias.push(P.c.kit.inscribe({ words: ['voce', 'condenado', 'denovo'], x, y, z: 0.006, nx: 0, nz: 1, size: LETRA, age: 0.05, seed: 4711 + copias.length, hidden: true, chalk: true }));
      for (const p of copias[copias.length - 1].panels) (p.mat.color.setRGB(0.86, 0.9, 1), p.mat.emissive.set(0xaab4c6), (p.mat.emissiveIntensity = 0.75)); // (a cal da sala)
      yield;
    }
  yield 3;
  // ── as sete linhas que voltam a sair pela boca por onde entraram: o mesmo caminho da sala (rooms/c7juizArte.ts), de trás para a frente ──
  for (const l of C7_LINHAS) {
    const m = new LinhaQuePassa(l);
    m.mesh.visible = false;
    J.c.g.add(m.mesh);
    linhas.push(m);
    yield;
  }
  yield 4;

  // ── as portas e os braseiros que passam para trás ──
  const R = yield* fazRecuo(palco);
  yield 6;
  // ── a queda ──
  const Q = yield* fazQueda(palco);
  yield 7;

  // ── lá em cima, no Poço: o dado na mão dela, o giz pousado na mureta, a chave que apanha a luz ──
  const O = yield* lugarPoco(palco);
  const ela = O.ela!;
  const dela = fazDado({ cima: 3, frente: 2 });
  dela.brilho(3);
  semNevoa(dela.g);
  O.c.g.add(dela.g);
  const pousado = fazGiz(0.3); // (atravessado na borda, com a ponta de fora: é o que se vê de baixo)
  semNevoa(pousado);
  pousado.scale.setScalar(1.4);
  const raio = V(0.95, 0, 0.31).normalize();
  pousado.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.86, 0, 0.6).normalize());
  pousado.position.copy(O.W).addScaledVector(raio, 1.17).add(V(0, 0.83, 0));
  O.c.g.add(pousado);
  const po = nuvemDePo(O.c, V(O.sh.x, 0.1, O.sh.z));
};
export default final;

// ══ O RECUO ══ uma fila de portais, cada um de uma pedra da Casa, com as duas folhas e um braseiro de cada lado. Anda-se de costas por ela, cada vez mais depressa: as folhas batem atrás
// de quem passou e os braseiros apagam-se
function* fazRecuo(palco: Palco) {
  const c = new Cena(palco, palco.cenas, 'ruin');
  const VAO = 5.2;
  const N = 11;
  const temas = ['ruin', 'umida', 'crypt', 'ember', 'moss', 'frost'];
  const mats: THREE.MeshLambertMaterial[] = [];
  for (const [i, tema] of temas.entries()) {
    mats.push(reliefMat(masonry({ rows: [18, 26], blocks: [30, 54], seed: 3300 + i, theme: tema })));
    yield;
  }
  const pau = new THREE.MeshLambertMaterial({ map: tabuas() });
  const ferro = new THREE.MeshLambertMaterial({ color: 0x2c2a30 });
  const vaos: { z: number; fl: THREE.Group[]; br: { x: number; fogo: THREE.Sprite; aura: THREE.Sprite }[]; luz: ReturnType<typeof c.kit.light> }[] = [];
  for (let i = 0; i < N; i++) {
    const z = -i * VAO;
    const M = mats[i % mats.length];
    const larg = 2.9 + (i % 3) * 0.5;
    const alto = 4.2 + ((i * 2) % 3) * 0.7;
    const b = (w: number, h: number, d: number, x: number, y: number, zz: number) => {
      const m = stoneBox(w, h, d, M, x, y, zz);
      m.castShadow = m.receiveShadow = true;
      c.kit.add(m);
    };
    for (const s of [-1, 1]) {
      b(0.4, alto, VAO, s * (larg + 0.2), alto / 2, z - VAO / 2);
      b(larg - 1.0, alto, 0.5, s * (1.0 + (larg - 1.0) / 2), alto / 2, z);
    }
    b(2, alto - 2.9, 0.5, 0, 2.9 + (alto - 2.9) / 2, z);
    b(larg * 2 + 0.8, 0.3, VAO, 0, -0.15, z - VAO / 2);
    b(larg * 2 + 0.8, 0.3, VAO, 0, alto + 0.15, z - VAO / 2);
    const fl = [-1, 1].map((s) => {
      const f = new THREE.Group();
      const t = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.88, 0.09).translate(-s * 0.5, 1.44, 0), pau);
      t.castShadow = true;
      f.add(t);
      for (const y of [0.5, 1.5, 2.4]) f.add(new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 0.13).translate(-s * 0.5, y, 0), ferro));
      f.position.set(s * 1.0, 0, z + 0.2);
      c.g.add(f);
      return f;
    });
    const br = [-1, 1].map((s) => {
      const x = s * 1.62;
      const zz = z - VAO + 0.8;
      const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.85, 8).translate(x, 0.42, zz), M);
      const tz = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.26, 10).translate(x, 0.96, zz), ferro);
      c.g.add(pe, tz);
      const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: c.kit.frame(i, true), fog: false, alphaTest: 0.5, depthWrite: false }));
      fogo.scale.set(0.5, 0.95, 1);
      fogo.center.set(0.5, 0.12);
      fogo.position.set(x, 1.04, zz);
      const aura = clarao(0xff9a3c, 2, 0.35);
      aura.position.set(x, 1.4, zz);
      c.g.add(fogo, aura);
      return { x, fogo, aura };
    });
    const luz = c.kit.light(0, 1.9, z - VAO + 1.7, 0xffc890, 24);
    luz.range = 7.5;
    vaos.push({ z, fl, br, luz });
    if (i % 3 === 2) yield;
  }
  c.pronta();
  const FIM = -VAO * (N - 1) + 1;
  return {
    c,
    anda(q: Quadro) {
      // de costas: olha para −z e recua para +z, cada vez mais depressa
      const u = 0.12 * q.u + 0.88 * Math.pow(q.u, 1.7);
      const z = entre(FIM + 2, 3.5, u);
      for (const [i, v] of vaos.entries()) {
        const passou = z - v.z; // > 0: o portal já ficou à frente dos olhos
        const fecha = passa(passou, 0.9, 5.5);
        v.fl[0].rotation.y = -1.5 * (1 - acelera(fecha));
        v.fl[1].rotation.y = 1.5 * (1 - acelera(fecha));
        const aceso = 1 - passa(passou, 3.4, 6.2);
        v.luz.intensity = 24 * aceso * (1 + 0.12 * Math.sin(q.t * 19 + i));
        for (const b of v.br) {
          b.fogo.visible = aceso > 0.06;
          b.fogo.scale.set(0.5 * aceso, 0.95 * aceso, 1);
          b.fogo.material.map = c.kit.frame(q.t * 11 + i * 2 + b.x, true);
          b.aura.material.opacity = 0.35 * aceso;
        }
      }
      c.cam(q, V(0.12 * Math.sin(q.t * 2), 1.6, z), V(0, 1.75, z - 6), entre(62, 84, acelera(q.u)));
    },
  };
}

// ══ A QUEDA ══ o tubo do Poço visto por quem cai de costas: o círculo de luz encolhe até ser um ponto. `ela`: ninguém na boca
export function* fazQueda(palco: Palco, cor = 0xe8ecf6) {
  const c = new Cena(palco, palco.cenas);
  const R = 0.62; // (à escala: o motor não vê além de 40 m)
  const H = 39.5;
  const t = masonry({ rows: [18, 26], blocks: [30, 54], seed: 3390, theme: 'ruin' });
  yield;
  // a luz entra por cima e gasta-se na descida: a pedra perto da boca é clara, depois só o rebordo das fiadas
  const m = new THREE.MeshBasicMaterial({ map: t.map, side: THREE.BackSide, vertexColors: true, fog: false });
  const g = new THREE.CylinderGeometry(R, R, H, 24, 60, true).translate(0, -H / 2, 0);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const p = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, uv.getX(i) * 4, p.getY(i) / 1.2);
    const k = 0.85 * Math.exp(p.getY(i) / 4) + 0.055;
    col.set([k, k, k * 1.12], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  c.g.add(new THREE.Mesh(g, m));
  const ceu = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: cor, fog: false }));
  c.g.add(ceu);
  const aura = clarao(cor, 2.4, 0.5);
  aura.position.y = -0.3;
  c.g.add(aura);
  fineDust(c.g, V(0, 0, 0), V(0, -16, 0), R * 0.7, R * 0.9, 260, 0xe8ecf6);
  c.pronta();
  return {
    c,
    anda(q: Quadro, D = 38) {
      const u = 0.1 * q.u + 0.9 * Math.pow(q.u, 1.55);
      const y = entre(-1, -D, u);
      const vira = q.t * 0.5;
      aura.scale.setScalar(entre(1.9, 5, u));
      const pos = V(Math.sin(vira) * 0.15, y, Math.cos(vira) * 0.15);
      c.cam(q, pos, V(0.06 * Math.sin(q.t * 1.7), y + 4, 0.01), 66, q.t === 0, 1.6);
    },
  };
}
// (contra o céu, a 17 m: sem a névoa da sala, como ela)
function semNevoa(g: THREE.Object3D) {
  g.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    for (const x of Array.isArray(m) ? m : m ? [m] : []) (x as THREE.MeshLambertMaterial).fog = false;
  });
}
// as tábuas de uma folha de porta
export function tabuas() {
  const k = document.createElement('canvas');
  k.width = 32;
  k.height = 64;
  const g = k.getContext('2d')!;
  const tom = ['#4e3624', '#5a3f29', '#46301f', '#54392a'];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = tom[i];
    g.fillRect(i * 8, 0, 8, 64);
    g.fillStyle = '#20150e';
    g.fillRect(i * 8, 0, 1, 64);
    g.fillStyle = '#3a281a';
    for (let y = (i * 13) % 9; y < 64; y += 7 + ((i * 5 + y) % 6)) g.fillRect(i * 8 + 2 + ((y * 3) % 5), y, 1, 4);
  }
  return pxTex(k);
}
// a poeira que o baque levanta: grãos que abrem para os lados e assentam
export function nuvemDePo(c: Cena, onde: THREE.Vector3, n = 220) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: 0xd8d2c4, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  p.position.copy(onde);
  c.g.add(p);
  const s = Array.from({ length: n }, (_, i) => ({ a: i * 2.39996, r: 0.35 + ((i * 0.618) % 1) * 1.9, h: 0.1 + ((i * 0.377) % 1) * 1.5, v: 0.5 + ((i * 0.731) % 1) }));
  return {
    solta: () => void (m.opacity = 0.9),
    anda(t: number) {
      const u = 1 - Math.exp(-t * 1.3);
      s.forEach((k, i) => pos.set([Math.cos(k.a) * k.r * u, k.h * u * (1 - 0.12 * t * k.v) + 0.03 * Math.sin(t * k.v + i), Math.sin(k.a) * k.r * u], i * 3));
      m.opacity = 0.9 * (1 - passa(t, 2.5, 6));
      g.attributes.position.needsUpdate = true;
    },
  };
}
