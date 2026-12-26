// O FINAL «Absolver» (docs/cap7/textos.md §5.2), plano a plano. Ar, e falta de quem não veio. A Casa responde com um movimento só: UM RISCO ATRAVESSA TUDO.
import * as THREE from 'three';
import type { Final, Plano, Quadro } from '../engine/finais';
import { chega } from '../engine/preparo';
import { C7_FINS } from '../../story/c7textos';
import { fazQuedaDoPano } from './manto';
import { acaso, clarao, entre, fazChave, fazDado, fazPo, fazRisco, limita, macio, passa, pisca, V } from './base';
import { AR_MANHA, lugarFora } from './fora';
import { AR, BEIRAL, comGiz, FRASE_Y, gizNaMao, lugarJuiz, lugarParede, MURETA, MURO, NA_MURETA, noMuro, poeFrase } from './lugares';
import { fazSubida } from './subida';

const T = C7_FINS.nao;

const final: Final = function* (_cx, palco) {
  const J = yield* palco.comum('juiz', () => lugarJuiz(palco));
  const P = yield* palco.comum('parede', () => lugarParede(palco));
  const { vaga } = poeFrase(P, 'atravessar');
  yield;

  // ── o risco na parede: da palavra dele, por cima da frase inteira, até o canto, e pela outra parede ──
  const n0 = V(0, 0, 1);
  const n1 = V(1, 0, 0);
  const CANTO = Math.min(FRASE_Y + 0.42, MURETA - 0.42); // (por baixo do beiral)
  const rp = fazRisco(
    [
      { p: V(vaga.x, FRASE_Y - 0.05, 0.085), n: n0 },
      { p: V(-1.4, FRASE_Y + 0.05, 0.022), n: n0 },
      { p: V(-5.985, CANTO, 0.014), n: n0 },
      { p: V(-5.985, CANTO, 0.014), n: n1 },
      { p: V(-5.985, FRASE_Y + 1.15, 9), n: n1 },
    ],
    0.075,
    { passo: 0.04 },
  );
  P.c.g.add(rp.m);
  const pontaP = clarao(0xffffff, 1.1, 0.8);
  P.c.g.add(pontaP);
  const luzRisco = P.c.kit.light(0, 2, 1, 0xf6f6f0, 0);
  luzRisco.range = 6;
  palco.acende([luzRisco], P.c.g);
  yield;
  // ── e na sala do Juiz: vem do chão, sobe pela cátedra e pela concha, e corta a coluna de luz ──
  const rj = fazRisco([{ p: V(-15, 0.6, -3.2), n: n0 }, { p: V(-7.5, 2.6, -3.2), n: n0 }, { p: V(3.5, 6.6, -3.2), n: n0 }, { p: V(17, 14.5, -3.2), n: n0 }], 0.16, { passo: 0.16, semente: 9 });
  J.c.g.add(rj.m);
  // a claridade de dia que sai dele: um pano de luz que se abre para os dois lados do risco
  const faixa = faixaDeDia();
  const dia = new THREE.Mesh(faixa.g, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  J.c.g.add(dia);
  const luzDia = J.c.kit.light(-1, 5, -2, 0xf4f6f2, 0);
  luzDia.range = 26;
  palco.acende([luzDia], J.c.g);
  const poJ = fazPo(420);
  J.c.g.add(poJ.p);

  // ── na parede ──
  const dado = fazDado();
  P.c.g.add(dado.g);
  const chave = fazChave();
  P.c.g.add(chave);
  ((chave.children[0] as THREE.Mesh).material as THREE.MeshLambertMaterial).emissive.set(0x8c8a96); // (o chão é claro: ela tem de ser o que há de mais claro nele)
  const forcaDaParede = P.luz.intensity;
  const O = palco.O;
  const cai = fazQuedaDoPano(O.y + MURETA, O.z + BEIRAL, O.x + 0.15, BEIRAL + MURO);
  yield* chega(P.ela.ready);
  cai.liga(P.ela.group);
  palco.frio(P.ela.group); // (o pano dela passa a saber cair: outro programa)
  const po = fazPo(520);
  P.c.g.add(po.p);
  const noAr: THREE.Object3D[] = []; // o que nela não é pano (os olhos, o halo): some antes
  const luzDela = P.c.kit.light(-0.5, MURETA + 3.3, 1.6, 0xfaf6ea, 0);
  luzDela.range = 8;
  palco.acende([luzDela], P.c.g);

  let falou = 0;
  const vez = (n: number, sim: boolean, f: () => void) => {
    if (falou === n && sim) (falou++, f());
  };
  const CLARO = { ...AR.parede, luz: 0xb4b4b8, forca: 0.5 };
  // ela e o que cai dela, do começo do plano 5 ao fim do 6 (`t` corre pelos dois)
  const poeEla = (q: Quadro, t: number) => {
    const desfaz = passa(t, 0.5, 1.5);
    const vira = passa(t, 1.7, 2.7);
    const ergue = passa(t, 3.9, 5.0);
    const queda = limita((t - 5.5) / 3.6, 0, 1);
    P.ela.pose(q, {
      lean: entre(0.54, 0.46, ergue),
      headPitch: entre(entre(0.36, 0.58, vira), -0.8, ergue),
      headYaw: entre(-0.28, -0.1, ergue),
      rest: 1,
      ...NA_MURETA,
      hold: 1,
      holdAt: [entre(-0.33, -0.24, vira), entre(entre(1.2, 1.16, vira), 1.12, ergue), 0.52],
      grip: 1 - Math.max(desfaz * 0.4, vira),
      open: vira,
      palma: vira,
      maos: { D: t < 1.45 ? comGiz() : undefined },
    });
    cai.k.value = queda;
    if (!noAr.length)
      P.ela.group.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m && !(m instanceof THREE.MeshLambertMaterial) && (o as THREE.Mesh).visible) noAr.push(o);
      });
    for (const o of noAr) o.visible = t < 5.35;
    // o giz: desfaz-se nos dedos
    P.giz.visible = t < 1.45;
    if (P.giz.visible) gizNaMao(P);
    P.giz.scale.setScalar(1 - 0.85 * desfaz);
    // o pó: o do giz cai um pouco dos dedos e fica; o do manto SOBE
    for (let i = 0; i < po.n; i++) {
      if (i < 60) {
        const s = t - 0.5 - acaso(i, 1);
        const a = acaso(i, 2) * 6.283;
        if (s < 0) po.poe(i, 0, -99, 0);
        else po.poe(i, P.giz.position.x + Math.cos(a) * 0.05 * (1 + s), P.giz.position.y - 0.12 * s * Math.exp(-s * 0.5) + 0.16 * Math.max(0, s - 1.6), 0.02 + P.giz.position.z + Math.sin(a) * 0.05 * (1 + s * 0.6));
        continue;
      }
      const h = acaso(i, 3); // 1 = o capuz
      const s = t - 5.6 - 2.3 * (1 - h) * 0.9 - 0.5 * acaso(i, 4);
      if (s < 0) po.poe(i, 0, -99, 0);
      else {
        const a = acaso(i, 5) * 6.283;
        const r = (0.1 + 0.2 * (1 - h)) * Math.sqrt(acaso(i, 6));
        const sobe = 0.18 * s + 0.2 * s * s * (0.6 + 0.6 * acaso(i, 7));
        po.poe(i, 0.15 + Math.cos(a + s * 0.5) * r * (1 + 0.35 * s) + 0.1 * s * s * 0.3, MURETA - 0.1 + 1.45 * h + sobe, -0.28 + Math.sin(a + s * 0.5) * r * (1 + 0.35 * s) + 0.12 * s);
      }
    }
    po.vai();
    luzDela.intensity = 26 * passa(t, 3.4, 5.2);
  };

  const planos: Plano[] = [
    {
      // 1. BOATO acende, e apaga-se com ele a outra
      nome: 'juiz',
      dur: 3.4,
      palco: true,
      entra(q) {
        J.c.mostra();
        rj.ate(0);
        dia.visible = false;
        luzDia.intensity = 0;
        J.conf.set(true, true);
        J.boato.set(false, true);
        q.ar(AR.juiz);
        q.veu(0, 0);
        falou = 0;
      },
      quadro(q) {
        vez(0, q.t > 0.45, () => (J.boato.set(true), q.som('boato')));
        vez(1, q.t > 2.0, () => (J.boato.set(false), J.conf.set(false), q.som('apagam')));
        J.anda(q, { sopro: 0.2, luz: 1, ecos: 1 });
        J.c.cam(q, V(0.6 + 0.4 * q.u, 2.1, 8.6 - q.u * 0.8), V(0.9 + q.u * 0.5, 5.1, -10.5), 58);
      },
    },
    {
      // 2. da palavra dele sai um risco que corta a frase inteira, e não pára na moldura: segue pela parede, pelo canto, pela outra parede
      nome: 'risco',
      dur: 4.4,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = dado.g.visible = chave.visible = po.p.visible = false;
        q.ar(AR.parede);
        q.som('risco');
      },
      quadro(q) {
        const u = limita((q.t - 0.5) / 3.3, 0, 1);
        const v = 0.17 * passa(u, 0, 0.4) + 0.83 * Math.pow(u, 2.1);
        rp.ate(v);
        pontaP.visible = v > 0;
        pontaP.position.copy(rp.ponta).add(V(0.02, 0, 0.03));
        pontaP.scale.setScalar(0.9 + 0.2 * Math.sin(q.t * 31));
        luzRisco.pos.copy(rp.ponta).add(V(0.7, 0.1, 0.7));
        luzRisco.intensity = 6.5 * (v > 0 ? 1 : 0);
        const seg = macio(passa(u, 0.3, 1));
        P.c.cam(q, V(entre(0.35, -1.6, seg), 1.6, entre(2.5, 3.9, seg)), V(entre(0.1, -6.2, seg), entre(1.6, 2.1, seg), entre(0, 2.4, seg)), entre(50, 60, seg));
      },
      sai: () => void (luzRisco.intensity = 0),
    },
    {
      // 3. o risco passa pela sala do Juiz, sobe pela concha, corta a coluna de luz. Do risco sai claridade de dia. Os três desfazem-se em pontos, para cima. A cadeira é só pedra
      nome: 'atravessa',
      dur: 6,
      palco: true,
      entra(q) {
        J.c.mostra();
        J.conf.set(false, true);
        J.boato.set(false, true);
        dia.visible = true;
        dia.frustumCulled = false;
        q.ar(AR.juiz);
        q.som('atravessa');
      },
      quadro(q) {
        const t = q.t;
        rj.ate(Math.pow(limita((t - 0.1) / 1.3, 0, 1), 1.4));
        const D = macio(passa(t, 1.2, 4.4));
        faixa.abre(D);
        (dia.material as THREE.MeshBasicMaterial).opacity = 0.75 * passa(t, 1.2, 2.2);
        luzDia.intensity = 210 * D;
        // as luzes da Casa apagam-se debaixo do dia: a cadeira fica pedra
        q.ar({ ...AR.juiz, luz: 0xc8ccd0, forca: entre(0.3, 0.95, D), cor: new THREE.Color(0x020203).lerp(new THREE.Color(0x4c4c52), D).getHex() });
        J.anda(q, { sopro: 0, luz: 1 - 0.75 * D, ecos: 1 - passa(t, 2.2, 3.4) });
        const B = J.mudos.grupo;
        for (let i = 0; i < poJ.n; i++) {
          const s = t - 2.2 - 1.3 * acaso(i, 1);
          if (s < 0) {
            poJ.poe(i, 0, -99, 0);
            continue;
          }
          const k = i % 3;
          const lado = [-1.45, 0.05, 1.5][k] + (acaso(i, 2) - 0.5) * 0.55;
          const x = B.position.x + Math.cos(B.rotation.y) * lado;
          const z = B.position.z - Math.sin(B.rotation.y) * lado;
          poJ.poe(i, x + 0.25 * Math.sin(s * 1.4 + i), 0.3 + acaso(i, 3) * 1.3 + 0.35 * s + 0.75 * s * s, z + 0.25 * Math.cos(s * 1.1 + i));
        }
        poJ.vai();
        J.c.cam(q, V(entre(1.6, 0.4, macio(q.u)), 1.9, 9.2 - 0.6 * q.u), V(entre(-2.4, -1.2, macio(q.u)), entre(3.6, 5.2, macio(q.u)), -9), 66);
      },
    },
    {
      // 4. o dado olha para ele. Diz; e a cara vai-se apagando: primeiro os olhos param, depois são só pontos. É um dado
      nome: 'dado',
      dur: 7,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = P.giz.visible = chave.visible = pontaP.visible = po.p.visible = false;
        dado.g.visible = true;
        dado.rosto(1);
        dado.pedra(0);
        rp.ate(1);
        q.ar(CLARO);
        falou = 0;
      },
      quadro(q) {
        const t = q.t;
        const u = macio(limita(t / 1.4, 0, 1));
        const peso = macio(passa(t, 5, 6.4));
        dado.g.position.set(-0.02, entre(1.2, 1.35, u) + Math.sin(t * 1.9) * 0.006 * (1 - peso) - 0.035 * peso, 1.72);
        dado.g.scale.setScalar(0.24);
        dado.g.rotation.set(entre(0.45, 0.24, u), entre(0.4, 0.14, u), 0);
        vez(0, t > 1.4, () => q.dado(T.dado!));
        if (t < 4.0) pisca(dado, t, { by: t < 1.5 ? 0 : -1, expr: t < 1.5 ? 'neutro' : 'alegria', closed: t > 1.42 && t < 1.56 ? true : undefined });
        else dado.olha({ ex: 0, ey: 0, by: 0, closed: false, expr: 'neutro' }); // (os olhos param: já não piscam)
        vez(1, t > 4.6, () => q.som('apaga'));
        dado.rosto(1 - passa(t, 4.6, 6.1));
        dado.brilho(entre(1, 0.25, passa(t, 4.8, 6.4)));
        P.c.cam(q, V(-0.08 + 0.05 * q.u, 1.62, 2.66 - 0.16 * q.u), V(-0.02, 1.38 - 0.09 * peso, 1.6), 42);
        if (t < 4.4) q.balao(P.c.noMundo(dado.g.position).add(V(0, 0.16, 0)));
      },
    },
    {
      // 5. o giz desfaz-se nos dedos dela. A mão não volta à parede: vira-se, aberta, e ela olha para a palma. O capuz ergue-se para a luz. E o manto escorrega; embaixo não há ninguém: só pó, que SOBE
      nome: 'manto',
      dur: 10.5,
      palco: true,
      entra(q) {
        P.c.mostra();
        dado.g.visible = pontaP.visible = chave.visible = false;
        P.ela.group.visible = P.giz.visible = po.p.visible = true;
        noMuro(P);
        P.ela.assenta?.();
        P.ela.setKey?.(true);
        cai.k.value = 0;
        q.ar(CLARO);
        falou = 0;
      },
      quadro(q) {
        vez(0, q.t > 0.5, () => q.som('desfaz'));
        vez(1, q.t > 5.5, () => q.som('manto'));
        poeEla(q, q.t);
        const s = macio(q.u);
        P.c.cam(q, V(entre(0.85, 0.5, s), entre(1.8, 2.1, s), entre(3.4, 3.15, s)), V(0.1, entre(MURETA + 0.4, MURETA + 0.6, s), -0.35), entre(36, 42, s));
      },
    },
    {
      // 6. o manto fica vazio sobre a mureta. Uma chave cai dele, bate na pedra, pára ao pé do jogador
      nome: 'chave',
      dur: 3.6,
      palco: true,
      entra(q) {
        P.c.mostra();
        P.ela.group.visible = true;
        chave.visible = true;
        dado.g.visible = pontaP.visible = false;
        falou = 0;
        void q;
      },
      quadro(q) {
        const t = q.t;
        poeEla(q, 10.5 + t);
        // cai (0,55 s de nada antes), bate, salta duas vezes e pára
        const z = (u: number) => entre(BEIRAL + 0.07, 1.75, u);
        const T0 = 0.55;
        const T1 = T0 + Math.sqrt((2 * (MURETA - 0.05)) / 9.8);
        let y = MURETA;
        let u = 0;
        let g = 0;
        if (t > T0) {
          if (t < T1) (y = MURETA - 4.9 * (t - T0) ** 2), (u = 0.28 * ((t - T0) / (T1 - T0))), (g = (t - T0) * 7);
          else {
            const saltos = [[0.34, 0.5], [0.2, 0.3], [0.1, 0.12]]; // [duração, quanto anda]
            let s = t - T1;
            u = 0.28;
            y = 0.02;
            g = 5.5;
            for (const [d, a] of saltos) {
              if (s <= 0) break;
              const v = Math.min(1, s / d);
              y = 0.02 + 4 * v * (1 - v) * 4.9 * (d / 2) ** 2;
              u += a * v * 1.0;
              g += v * 9 * d;
              s -= d;
            }
          }
        }
        u = Math.min(1, u);
        chave.position.set(entre(0.32, 0.12, u), Math.max(0.024, y), z(u));
        const fim = passa(t, T1 + 0.4, T1 + 0.62);
        chave.rotation.set(entre(g, 0, fim) * (t > T0 ? 1 : 0), 0.7 + g * 0.22, entre(g * 0.4, 0, fim));
        vez(0, t > T1, () => q.som('chave'));
        const s = macio(passa(t, T0 + 0.1, T1 + 0.5));
        P.luz.intensity = forcaDaParede * (1 - 0.72 * s); // (a sala apaga-se à volta da chave)
        q.ar({ ...CLARO, forca: entre(CLARO.forca, 0.26, s) });
        P.c.cam(q, V(-0.12 + 0.1 * s, entre(1.75, 1.35, s), entre(3.35, 3.0, s)), V(0.15, entre(MURETA, 0.05, s), entre(-0.1, 1.55, s)), 46);
      },
      sai: () => void (P.luz.intensity = forcaDaParede),
    },
    {
      // 7. o risco abriu degraus à volta da coluna de luz. Ele sobe. À frente, sempre um pouco acima, o pó. Em volta a Casa é escrita, depois risco, depois nada
      nome: 'sobe',
      dur: 10.5,
      palco: true,
      entra(q) {
        S.c.mostra();
        q.som('sobe');
      },
      quadro(q) {
        S.anda(q);
        q.veu(0xffffff, passa(q.u, 0.9, 1));
      },
    },
    {
      // 8. sai pela boca do poço, ao pátio em ruínas da abertura. Olha para trás: a boca é uma roda rasa de pedra, cheia de pó branco
      nome: 'boca',
      dur: 6,
      palco: true,
      entra(q) {
        X.c.mostra();
        X.mesa.visible = false;
        q.ar(AR_MANHA);
        q.som('fora');
      },
      quadro(q) {
        const t = q.t;
        X.anda(t);
        q.veu(0xffffff, 1 - macio(limita(t / 1.9, 0, 1)));
        const s = macio(limita(t / 2.2, 0, 1));
        const v = macio(limita((t - 2.5) / 2.0, 0, 1));
        const pos = V(entre(0.1, 0.55, s), entre(0.95, 1.65, s), entre(-0.5, -3.5, s)).lerp(V(0.75, 1.7, -3.9), v);
        // sai a olhar o campo do outro lado, e volta-se: pela direita dele
        const a = entre(Math.PI, 0.17, v); // (π = −z; 0 = +z, a boca)
        const alto = entre(0.05, -0.37, macio(limita((t - 3.1) / 1.6, 0, 1)));
        X.c.cam(q, pos, V(pos.x + Math.sin(a) * 4 * (v < 1 ? 1 : 1) - 0.0, pos.y + alto * 4, pos.z + Math.cos(a) * 4), 54, q.t === 0, 0.8);
      },
    },
    {
      // 9. O ÚLTIMO PLANO. O caderno dela, aberto na folha que começa por «escrevi.». O vento quer virá-la; a chave segura a página. Ao lado, o dado, parado, sem cara. Os olhos sobem: um campo, ninguém
      nome: 'caderno',
      dur: 15,
      palco: true,
      entra(q) {
        X.c.mostra();
        X.mesa.visible = true;
        q.veu(0xffffff, 0);
        q.ar(AR_MANHA);
        falou = 0;
        q.som('vento');
      },
      quadro(q) {
        const t = q.t;
        X.anda(t + 6);
        // as rajadas: a folha ergue-se, treme e volta, porque a chave está em cima
        const raj = passa(t, 1.0, 1.7) * (1 - passa(t, 2.5, 3.1)) + 0.8 * passa(t, 4.4, 5.0) * (1 - passa(t, 5.6, 6.3));
        X.cad.vento(raj * (0.8 + 0.2 * Math.sin(t * 13)) + 0.05 * Math.max(0, Math.sin(t * 2.1)));
        vez(0, t > 1.0, () => q.som('folha'));
        vez(1, t > 4.4, () => q.som('folha', 0.8));
        const s = macio(limita((t - 6.6) / 4.6, 0, 1));
        const pos = V(entre(0.0, 0.1, s), entre(1.36, 1.55, s), entre(1.86, 2.2, s)).add(V(0.02 * Math.sin(t * 0.4), 0, 0));
        const perto = V(0.05, 0.79, 1.4);
        const longe = V(-0.7, 1.75, -8);
        X.c.cam(q, pos, perto.lerp(longe, Math.pow(s, 1.8)), entre(34, 52, s), q.t === 0, 0.7);
        vez(2, t > 10.8, () => q.pensa(T.pensa!));
      },
    },
  ];
  yield planos;
  yield 6;
  const S = yield* fazSubida(palco);
  yield 7;
  const X = yield* lugarFora(palco);
};
export default final;

// o pano de luz do risco na sala do Juiz: a linha dele no meio (forte), e a claridade que se abre e se perde para os dois lados. `abre` 0..1
function faixaDeDia() {
  const P = [[-15, 0.6], [-7.5, 2.6], [3.5, 6.6], [17, 14.5]];
  const B = [[-5.5, 0], [-0.4, 0.55], [0, 1], [0.4, 0.55], [7.5, 0]];
  const pos = new THREE.Float32BufferAttribute(new Float32Array(P.length * B.length * 3), 3);
  const cor: number[] = [];
  const idx: number[] = [];
  P.forEach((_, i) => {
    for (const [, c] of B) cor.push(c, c, c * 0.96);
    if (i) for (let k = 0; k < 4; k++) {
      const a = (i - 1) * 5 + k;
      idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', pos);
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  return {
    g,
    abre(k: number) {
      P.forEach(([x, y], i) => B.forEach(([d], j) => pos.setXYZ(i * 5 + j, x - d * 0.42 * k, y + d * k, -3.26)));
      pos.needsUpdate = true;
    },
  };
}
