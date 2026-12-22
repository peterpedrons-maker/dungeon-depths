// OS OBJETOS DAS SALAS DO CAPÍTULO 1, leva 1 (cenógrafo, 22/12, docs/props_salas.md): o Vestíbulo («Na Fila»), a Chama Curta («Atrás das Grades») e os
// Banhos Secos. Cada função põe as coisas de UMA sala, em grupos com motivo, encostados nas paredes; as peças são de quemPassou.ts. O que não se toca (o
// puzzle, as escritas, as folhas, os furos) está dito em cada grupo que passa perto. Coordenadas da sala; `a` = ao longo da parede.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { TOM } from './c4vida';
import { BARRO, escorridoSeco, linhaDagua, PANO, Passou, raloSeco, type Muro } from './quemPassou';

const MADEIRA = [0.27, 0.22, 0.155];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const vezes = (c: readonly number[], k: number) => c.map((v) => v * k);

// ══ SALA 2 · O VESTÍBULO: uma FILA. Gente que esperou dias a vez de ser chamada, do lado da parede de frente para a porta. Os bancos estão gastos, a
// parede guarda as costas de cada um, a corda ainda diz por onde se anda; as coisas ficaram porque os donos entraram. O último tramo (os dois
// braseiros, a frase, a luz da fresta) fica vazio de propósito: ali é a Casa quem fala ══
export function propsVestibulo(kit: Kit, X0: number, X1: number, Z0: number, Z1: number) {
  const p = new Passou(kit, 20222);
  const O: Muro = { eixo: 'z', w: X0, n: 1 }; // a parede da fila (esquerda de quem entra)
  const F: Muro = { eixo: 'x', w: Z1, n: -1 }; // a parede da entrada

  // 1 · OS DOIS BANCOS da fila, embaixo da tocha, e as marcas das costas (cada pessoa num lugar, uma mais baixa que as outras)
  const s1 = p.banco(O, -4.25, -1.75, { calco: -1 });
  p.banco(O, -1.2, 0.55, { h: 0.41, prof: 0.33 });
  for (const [a, y, s] of [[-3.85, 1.02, 1], [-3.05, 0.97, 1.04], [-2.2, 1.0, 0.96], [-0.75, 0.94, 1], [0.12, 0.8, 0.82]]) p.encosto(O, a, y, s);
  // no banco: a trouxa de quem guardava o lugar de alguém, a manta dobrada e a tigela; no chão, as sandálias que esperaram de pé
  p.trouxa(X0 + 0.27, s1, -3.55, 0.21, PANO.verde);
  p.dobrado(X0 + 0.25, s1, -2.25, PANO.azul, 0.3, 0.36, 0.1);
  p.pote(X0 + 0.24, -2.72, 0.075, { tipo: 'tigela', y: s1, cor: BARRO.a });
  p.sandalias(X0 + 0.62, 0, -2.6, 1.35, 1.2);
  p.sandalias(X0 + 0.66, 0, 0.1, 1.9, 0.8); // (as pequenas, do lugar da marca baixa)

  // 2 · A CORDA que fazia a fila; a última ponta foi solta e ficou no chão
  p.fila([[-2.55, -4.15], [-2.62, -2.15], [-2.5, -0.15]], [-2.95, 1.05]);

  // 3 · O CANTO DA ENTRADA: as trouxas que ninguém voltou para buscar e a capa ainda no prego
  p.trouxa(X0 + 0.46, 0, Z1 - 0.48, 0.42, PANO.cinza);
  p.trouxa(X0 + 1.2, 0, Z1 - 0.38, 0.31, PANO.azul);
  p.trouxa(X0 + 0.42, 0, Z1 - 1.22, 0.27, PANO.cru);
  const T1 = p.cabide(F, -3.2, -1.7, 1.72, 4, 2);
  p.capa(F, T1[1], 1.74, PANO.azul, { alto: 1.12, larg: 0.56 });
  p.trouxa(T1[3], 1.42, Z1 - 0.13, 0.11, PANO.cinza, false);
  p.solidoEm(F, -3.2, -1.7, 1.2, 1.8, 0, 0.27); // (a sacolinha, pendurada pelo nó)

  // 4 · A ÁGUA DA ESPERA (à direita de quem entra, longe da porta da saída): o pote grande num calço de pedra, a concha, as tigelas emborcadas
  kit.box(0.78, 0.16, 0.7, kit.slab, X1 - 0.5, 0.08, Z1 - 0.46, false);
  p.pote(X1 - 0.5, Z1 - 0.46, 0.66, { tipo: 'pote', y: 0.16, cor: BARRO.a });
  p.solido(X1 - 0.89, 0, Z1 - 0.81, X1 - 0.11, 0.82, Z1 - 0.11);
  kit.contact(X1 - 0.5, Z1 - 0.46, 1.4, 1.3);
  p.fita(V(X1 - 0.62, 0.72, Z1 - 0.5), V(X1 - 0.86, 1.02, Z1 - 0.62), 0.032, MADEIRA);
  p.banquinho(X1 - 1.32, Z1 - 0.4, { r: 0.2, h: 0.38 });
  p.solido(X1 - 1.52, 0.38, Z1 - 0.6, X1 - 1.12, 0.52, Z1 - 0.2, false);
  p.solido(X1 - 1.0, 0.8, Z1 - 0.72, X1 - 0.55, 1.05, Z1 - 0.4, false); // (o cabo da concha)
  for (const k of [0, 1, 2]) p.roda([[0.095 - k * 0.004, 0], [0.085, 0.03], [0.045, 0.062]], 8, (_k, i) => vezes(k % 2 ? BARRO.b : BARRO.a, 0.8 + (i % 3) * 0.12), p.em(X1 - 1.32 + k * 0.006, 0.38 + k * 0.036, Z1 - 0.4));

  // 5 · QUEM DORMIU NA FILA (o 2º tramo, à esquerda, antes da pedra que caiu): a esteira, a manta jogada, a bilha; a parede guarda a marca de quem ficou em pé
  p.esteira(X0 + 0.5, -6.0, 0.74, 1.35, 0.06, PANO.palha);
  p.dobrado(X0 + 0.42, 0.03, -5.55, PANO.cinza, 0.42, 0.24, 0.3);
  p.pote(X0 + 0.28, -6.98, 0.34, { cor: BARRO.b });
  p.encosto(O, -8.55, 1.36, 1.1);

  // 6 · O BANCO DE PEDRA (à direita, embaixo das argolas; já existia): o que o último deixou ao ser chamado
  p.trouxa(X1 - 0.28, 0.5, -8.02, 0.22, PANO.cru);
  p.manta({ eixo: 'z', w: X1, n: -1 }, -7.05, -6.45, 0.505, 0.08, 0.52, 0.3, PANO.verde);
  p.solido(X1 - 0.62, 0.18, -7.1, X1, 0.56, -6.4, false);
  p.sandalias(X1 - 0.75, 0, -7.55, -1.4, 1.2);
  p.acaba([X0, Z0, X1, Z1]);
}

// ══ SALA 7 · A CHAMA CURTA: ATRÁS DAS GRADES. Deste lado do portão, quem vinha ver os seus: o banco da visita, o cesto da comida, os trapos atados nas
// barras (cada um, uma promessa de voltar). Do outro, quem ficava: as tarimbas de corrente, uma por pessoa, e cada uma acabou de um jeito.
// O que não se toca: o centro, os dois labirintos de óleo, os braseiros e a corrida do fundo até a entrada (tudo a menos de 80 cm da parede). A parede
// esquerda do meio para o fundo fica nua: ali corre o labirinto falso. Nenhum risco de contagem em lugar nenhum (a sala pede QUATRO).
// `portao` = o grupo da grade, que sobe: os trapos vão nele ══
export function propsGrades(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number; H: number; gateZ: number; portao: THREE.Object3D; colunas: number[] }) {
  const { X0, X1, H, gateZ } = o;
  const p = new Passou(kit, 70722);
  const E: Muro = { eixo: 'z', w: X0, n: 1 }; // a parede da esquerda
  const D: Muro = { eixo: 'z', w: X1, n: -1 }; // a da direita

  // 1 · A ANTECÂMARA, à direita: o banco da visita (duas marcas de encosto), a manta dobrada de quem veio de longe, o cesto coberto com a comida
  const b = p.banco(D, -2.75, -0.7);
  p.encosto(D, -2.2, 1.0, 1);
  p.encosto(D, -1.4, 0.96, 0.95);
  p.dobrado(X1 - 0.25, b, -0.98, PANO.azul, 0.3, 0.36, 0.08);
  p.solido(X1 - 0.43, b, -1.18, X1 - 0.07, b + 0.13, -0.78, false);
  p.cesto(X1 - 0.38, -3.2, { r: 0.25, h: 0.3 });
  // (o pano por cima do cesto: chato em cima, com as beiras caídas)
  p.roda([[0.3, 0.24], [0.285, 0.33], [0.18, 0.385], [0.001, 0.4]], 8, (k, i) => vezes(PANO.cru, (k ? 0.95 : 0.7) * (i % 2 ? 0.82 : 1)), p.em(X1 - 0.38, 0, -3.2, { ry: 0.3 }));

  // 2 · À ESQUERDA, a visita que acabou mal: o banquinho caído e a trouxa que ela trazia
  p.banquinho(X0 + 0.44, -0.5, { r: 0.18, h: 0.36, tomba: true });
  p.solido(X0 + 0.06, 0, -0.96, X0 + 0.68, 0.4, -0.27); // (com as pernas para o ar)
  p.trouxa(X0 + 0.38, 0, -1.45, 0.26, PANO.verde);

  // 3 · A REFEIÇÃO QUE PASSAVA PELAS BARRAS: a tábua com duas tigelas deste lado; do outro, a tigela de quem puxava
  p.tabua({ eixo: 'x', w: gateZ, n: 1 }, 1.95, 0.03, 0.3, 0.8, 0.045, 0.24);
  p.pote(1.74, gateZ + 0.3, 0.085, { tipo: 'tigela', y: 0.052, cor: BARRO.a });
  p.pote(2.1, gateZ + 0.31, 0.075, { tipo: 'tigela', y: 0.052, cor: BARRO.b });
  p.pote(1.86, gateZ - 0.32, 0.08, { tipo: 'tigela', cor: BARRO.a });

  // 4 · A PAREDE ESQUERDA, embaixo da tocha: a tarimba feita, a do último que ficou. O colchão, a manta, a trouxa de travesseiro; a bilha e as sandálias
  const y1 = p.tarimba(E, -9.55, -7.65, 'baixa');
  p.colchao(E, -9.47, -7.73, y1, 0.36, 0.58);
  p.manta(E, -9.0, -7.95, y1 + 0.115, 0.08, 0.67, 0.27, PANO.cinza);
  p.trouxa(X0 + 0.34, y1 + 0.1, -9.22, 0.16, PANO.cru, false);
  p.solidoEm(E, -9.47, -7.73, y1, y1 + 0.2, 0, 0.7, false);
  p.pote(X0 + 0.26, -7.28, 0.36, { cor: BARRO.b });
  p.sandalias(X0 + 0.55, 0, -9.85, 1.5, 1.15);

  // 5 · A PAREDE DIREITA. A dobrada: quem saiu daqui saiu andando, e deixou tudo arrumado (a tarimba erguida, a esteira enrolada, a manta em cima dela)
  p.tarimba(D, -10.5, -8.6, 'dobrada');
  p.esteiraRolo(X1 - 0.24, 0, -9.7, 0.95, 0.13, { deitada: true, ry: Math.PI / 2 });
  p.solidoEm(D, -10.2, -9.2, 0, 0.26, 0.08, 0.4);
  p.dobrado(X1 - 0.26, 0, -8.88, PANO.terra, 0.3, 0.36, 0.04);
  p.sandalias(X1 - 0.26, 0.105, -8.88, -Math.PI / 2, 1);
  p.solidoEm(D, -9.1, -8.66, 0, 0.18, 0.06, 0.46);

  // 6 · A QUE A CORRENTE LARGOU: um lado no chão, a manta escorrida para o canto; ninguém mais dormiu ali. (Longe da tocha: a tábua nua, à luz dela, ficava
  // vermelha como os panos que queimam. O som raro da corrente é desta: sonsCap1.ts)
  p.tarimba(D, -13.85, -11.95, 'caida');
  p.esteira(X1 - 0.48, -14.42, 0.5, 0.75, 0.35, PANO.cinza);
  p.pote(X1 - 0.26, -14.72, 0.32, { cor: BARRO.a, tomba: 1, ry: 2 });

  // 7 · A DE PALHA, embaixo da tocha do fundo: o colchão rasgado, a palha que saiu dele, o balde ao pé. Deitada até o fim
  const y2 = p.tarimba(D, -17.95, -16.05, 'baixa');
  p.colchao(D, -17.85, -16.5, y2, 0.36, 0.56, vezes(PANO.palha, 0.9));
  p.solidoEm(D, -17.85, -16.5, y2, y2 + 0.12, 0.05, 0.66, false);
  // (a palha solta: três molhos chatos e largos, um na ponta da tábua e dois no chão, embaixo dela)
  for (const [a, d, h, q] of [[-16.3, 0.36, y2 + 0.01, 0.4], [-16.62, 0.66, 0.012, 1.1], [-16.15, 0.5, 0.012, 2.2]]) {
    for (let k = 0; k < 4; k++) p.geo(new THREE.BoxGeometry(0.4 - k * 0.05, 0.022, 0.09).rotateY(q + k * 0.55).translate(X1 - d, h + k * 0.014, a), vezes(PANO.palha, 0.55 + k * 0.15));
  }
  p.balde(X1 - 0.28, -18.35, { r: 0.18, h: 0.3 });

  // 8 · O TETO: uma viga de pedra sobre cada coluna (elas seguravam um teto liso). Alta, na altura do ábaco: não desce no caminho do dado
  for (const z of o.colunas) {
    kit.box(X1 - X0, 0.3, 0.52, kit.slab, 0, H - 0.15, z, false);
    p.solido(X0, H - 0.3, z - 0.26, X1, H, z + 0.26, false);
  }
  p.acaba([X0, o.Z0, X1, o.Z1]);

  // 9 · OS TRAPOS atados nas barras: na altura das mãos, em três magotes onde a gente parava (nenhum em fila nem do mesmo tamanho), dois deles do lado de
  // lá. Vão no grupo do portão e sobem com ele
  const t = new Passou(kit, 7722);
  const barra = (k: number) => X0 + 0.15 + k * 0.28; // (as barras da grade: chamaCurta.ts)
  for (const [k, y, h, cor, nz] of [[11, 1.26, 0.5, PANO.cru, 1], [12, 1.02, 0.34, PANO.azul, 1], [14, 1.62, 0.62, PANO.cinza, 1], [13, 1.2, 0.42, PANO.terra, -1], [22, 1.56, 0.56, PANO.cru, 1], [23, 1.14, 0.38, PANO.verde, 1], [25, 1.24, 0.5, PANO.azul, -1], [31, 1.08, 0.46, PANO.terra, 1]] as const) t.trapo(barra(k), y, gateZ, h, cor, nz);
  const trapos = t.fim();
  trapos.name = 'props';
  o.portao.add(trapos);
}

// ══ SALA 9 · OS BANHOS SECOS: a água foi embora no meio de um dia comum. Tudo está onde os banhistas deixaram, e a pedra guarda até onde a água ia. A piscina
// funda (os quatro braseiros, as duas frases, o ralo do segredo) fica limpa: só a linha d'água, em três paredes ══
export function propsBanhos(kit: Kit, o: { HALL: number; EY: number; pools: { x0: number; x1: number; z0: number; z1: number; y: number }[] }) {
  const { HALL, EY } = o;
  const [A, B, C] = o.pools;
  const p = new Passou(kit, 90922, HALL);

  // a LINHA D'ÁGUA nas três piscinas (a frente e o fundo, os dois lados), o ralo da rasa e o da média
  const quatro = (q: typeof A, h: number, semFundo = false): [number, number, number, number, number, number, number, number][] => [
    [q.x0, q.z0, q.x0, q.z1, 1, 0, q.y, h],
    [q.x1, q.z0, q.x1, q.z1, -1, 0, q.y, h],
    [q.x0, q.z1, q.x1, q.z1, 0, -1, q.y, h],
    ...(semFundo ? [] : [[q.x0, q.z0, q.x1, q.z0, 0, 1, q.y, h] as [number, number, number, number, number, number, number, number]]),
  ];
  linhaDagua(kit, [...quatro(A, 0.47), ...quatro(B, 0.94, true), ...quatro(C, 0.7)]);
  raloSeco(kit, -5.4, A.y, -10.35, 1.5);
  raloSeco(kit, -5.7, C.y, -18.6, 1.7);
  escorridoSeco(kit, 0, HALL + 1.08, -12.65, 0, 1, 0.5, 0.96); // (embaixo da bica da fonte)

  // a beira da bacia da fonte, de frente para a escadaria: a toalha de alguém, a tigela de tirar água, o balde pousado na borda
  const B0: Muro = { eixo: 'x', w: -11.4, n: 1 };
  p.toalha(B0, -0.78, 0.565, 0.44, 0.4, vezes(PANO.cru, 1.15), 0.015, 0.008);
  p.dobrado(-0.78, 0.55, -11.52, vezes(PANO.cru, 1.1), 0.44, 0.2);
  p.pote(0.62, -11.52, 0.085, { tipo: 'tigela', y: 0.55, cor: BARRO.a });
  p.balde(1.2, -11.53, { r: 0.13, h: 0.24, y: 0.55, ry: 0.5 });
  p.solido(1.06, 0.55, -11.67, 1.34, 0.86, -11.39, false);

  // 1 · O PATAMAR: ninguém descia calçado. As sandálias em fila na tábua ao pé do parapeito (uma falha: alguém voltou), os tamancos do outro lado
  p.y0 = EY;
  const G: Muro = { eixo: 'x', w: -0.75, n: 1 };
  p.tabua(G, -5.5, 0.13, 0.24, 2.9, 0.045, 0.36);
  for (const a of [-6.7, -5.5, -4.3]) p.tabua(G, a, 0.055, 0.24, 0.09, 0.11, 0.32);
  for (const [x, r, s] of [[-4.3, 0.05, 1.2], [-4.75, -0.08, 1.1], [-5.65, 0.04, 1.25], [-6.1, 0.3, 0.85], [-6.6, -0.03, 1.2]]) p.sandalias(x, 0.153, -0.51, r, s);
  p.solido(-6.97, 0, -0.75, -4.03, 0.24, -0.31, false);
  p.tamancos(4.6, 0, -0.35, 0.1);
  p.tamancos(5.15, 0, -0.27, -0.35, 0.5);
  p.y0 = HALL;

  // 2 · O VESTIÁRIO (no pé do patamar, à esquerda da escadaria): o banco comprido com a roupa dobrada, os tornos em cima, o cesto
  const S: Muro = { eixo: 'x', w: -1, n: -1 };
  const b = p.banco(S, -8.6, -6.35, { prof: 0.4 }) - HALL;
  const t = p.cabide(S, -8.4, -6.5, 1.35, 6, 3);
  p.capa(S, t[0], 1.37, PANO.azul, { alto: 0.78, larg: 0.46 });
  p.toalha(S, t[4], 1.37, 0.34, 0.62, PANO.cru);
  p.pendurado(S, -8.45, -6.45, 0.5, 1.45);
  p.dobrado(-7.85, b, -1.28, PANO.terra, 0.34, 0.28, 0.05);
  p.dobrado(-7.86, b + 0.1, -1.29, PANO.cru, 0.3, 0.26, -0.08);
  p.dobrado(-7.1, b, -1.27, PANO.azul, 0.32, 0.28, 0.2);
  p.solido(-8.04, b, -1.45, -6.92, b + 0.23, -1.12, false);
  p.trouxa(-6.68, b, -1.27, 0.17, PANO.cinza);
  p.tamancos(-7.4, 0, -1.72, 0.2);
  p.cesto(-5.35, -1.42, { r: 0.27, h: 0.4, cheio: PANO.cru });

  // 3 · OS CÂNTAROS (à direita da escadaria, longe da porta): a água que se trazia para a última enxaguada; um quebrou e ficou
  p.pote(8.42, -1.62, 0.92, { cor: BARRO.a });
  p.pote(7.72, -1.45, 0.72, { cor: BARRO.b });
  p.pote(8.5, -2.45, 0.6, { tipo: 'pote', cor: BARRO.a });
  p.pote(7.5, -2.3, 0.46, { cor: BARRO.a, tomba: 1, ry: 2.4 });
  p.solido(7.05, 0, -2.75, 7.95, 0.34, -1.95);
  p.balde(6.85, -1.5, { ry: 0.4 });

  // 4 · A PAREDE DO OESTE, ao longo da piscina rasa: as toalhas nos tornos (rentes: a passagem ali é estreita)
  const W: Muro = { eixo: 'z', w: -9, n: 1 };
  const tw = p.cabide(W, -10.7, -8.5, 1.5, 5, 1);
  p.toalha(W, tw[0], 1.52, 0.36, 0.78, PANO.cru, 0.085);
  p.toalha(W, tw[2], 1.52, 0.32, 0.6, PANO.cinza, 0.085);
  p.toalha(W, tw[3], 1.52, 0.38, 0.84, vezes(PANO.cru, 0.8), 0.085);
  p.pendurado(W, -10.75, -8.45, 0.6, 1.62);
  // dentro da piscina rasa, quem ficou sentado esperando a água voltar: o banquinho, o balde
  p.y0 = A.y;
  p.banquinho(-7.05, -9.5, { r: 0.2, h: 0.36 });
  p.balde(-6.75, -10.15, { ry: 2.4, tomba: true });
  p.y0 = HALL;

  // 5 · A CÂMARA DO OESTE, a do asseio, arrumada: a bacia e a bilha embaixo da tocha, as toalhas em cima do banco da entrada, a escova. (O banco do fundo
  // fica vazio: ali está a folha dela)
  p.pote(-11.55, -15.0, 0.27, { tipo: 'tigela', cor: BARRO.a });
  p.pote(-10.9, -15.2, 0.46, { cor: BARRO.b });
  const cw: Muro = { eixo: 'x', w: -11.5, n: -1 };
  const tc = p.cabide(cw, -11.6, -10.0, 1.62, 4, 1);
  p.toalha(cw, tc[0], 1.64, 0.34, 0.74, PANO.cru, 0.085);
  p.toalha(cw, tc[2], 1.64, 0.3, 0.56, PANO.terra, 0.085);
  p.dobrado(-10.15, 0.5, -11.8, PANO.cru, 0.34, 0.28, 0.1);
  p.dobrado(-10.15, 0.6, -11.8, PANO.cinza, 0.3, 0.26, -0.06);
  p.escova(-10.75, 0.5, -11.82, 0.5);
  p.tamancos(-10.55, 0, -12.42, 0.15);

  // 6 · A CÂMARA DO LESTE, a da pressa: o banco com o pano endurecido de seco, os baldes largados
  p.manta({ eixo: 'x', w: -19.2, n: -1 }, 10.2, 11.1, 0.5, 0.12, 0.58, 0.34, PANO.cinza, 0);
  p.balde(9.95, -22.65, { r: 0.18, h: 0.3 });
  p.balde(10.45, -22.5, { ry: 0.7, tomba: true });
  p.pote(11.55, -19.5, 0.08, { tipo: 'tigela', y: 0.5 });
  p.escova(11.2, 0, -21.9, 1.1);
  p.tamancos(11.4, 0, -20.6, 1.7, 0.8);

  // 7 · O LAVA-PÉS (atrás da fonte, entre as duas tochas do fundo): o cocho de pedra, as três bicas secas e a crosta embaixo de cada uma
  const ZF = -24;
  const bruta = kit.brick([1, 1], 0.9, 41); // (material próprio: as peças dele se juntam num desenho só)
  const cocho = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material = bruta) => kit.box(w, h, d, m, x, HALL + y, z, false);
  cocho(3.9, 0.5, 0.16, 0, 0.25, ZF + 0.68);
  for (const s of [-1, 1]) cocho(0.18, 0.5, 0.62, s * 1.86, 0.25, ZF + 0.31);
  cocho(4.0, 0.07, 0.22, 0, 0.535, ZF + 0.68, kit.slab);
  for (const s of [-1, 1]) cocho(0.24, 0.07, 0.62, s * 1.86, 0.535, ZF + 0.29, kit.slab);
  cocho(3.6, 0.04, 0.62, 0, 0.16, ZF + 0.31, kit.slab);
  p.solido(-2.0, 0, ZF, 2.0, 0.57, ZF + 0.79);
  kit.contact(0, ZF + 0.5, 4.8, 1.9, HALL);
  for (const [k, x] of [-1.22, 0, 1.22].entries()) {
    cocho(0.26, 0.26, 0.2, x, 1.08, ZF + 0.1, kit.slab);
    if (k !== 2) p.geo(new THREE.CylinderGeometry(0.036, 0.042, 0.2, 7).rotateX(Math.PI / 2 + 0.35).translate(x, 1.04, ZF + 0.27), vezes(TOM.ferro, 0.9)); // (de uma, a bica se foi)
    p.solido(x - 0.14, 0.9, ZF, x + 0.14, 1.24, ZF + 0.4, false);
    escorridoSeco(kit, x, HALL + 0.96, ZF, 0, 1, 0.42, 0.78);
  }
  p.pote(1.5, ZF + 0.68, 0.075, { tipo: 'tigela', y: 0.57 });
  p.escova(-0.62, 0.57, ZF + 0.68, 0.3);
  p.balde(2.45, ZF + 0.42, { r: 0.2, h: 0.32 });
  p.banquinho(-2.55, ZF + 0.5, { r: 0.19, h: 0.34 });
  p.toalha({ eixo: 'x', w: ZF + 0.79, n: 1 }, -1.35, 0.585, 0.4, 0.42, PANO.cru, 0.015, 0.008);

  // 8 · O CANTO DO FUNDO, à esquerda: a tina grande posta a secar contra a parede, a pequena de pé
  p.tinaVirada(-8.25, ZF + 0.62, 0.62, 0.56, -Math.PI / 2 + 0.35);
  p.tina(-7.05, ZF + 0.5, { r: 0.34, h: 0.36 });
  p.acaba([-12.5, -24, 12.5, 2]); // (o salão e as duas câmaras)
}
