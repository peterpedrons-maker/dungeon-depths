// CAPÍTULO 5 · SALA 14 · CINZA FRIA, na tela «Terra Firme» (docs/cap5/puzzles.md §14; docs/cap5/planta.md; PUZZLES.md; tools/verify_c5_cinzafria.mjs).
// O FOGO JÁ PASSOU. Seis fogueiras de pedra, frias; em cima de cinco delas passava uma corda, e cada corda segurava uma pedra por cima de OUTRA fogueira. O
// que se vê é o fim: cinza inteira, achas pretas pela metade, lenha crua, e as pedras caídas por cima. A verga pede: «FOGO IGUAL ANTES ENTÃO ABRIR CONFIRMADO».
// A REGRA (src/scene/cinzaRegra.js, a MESMA do verificador): a frase da parede («ACENDER _ ENTÃO _ ENTÃO _ ...») acende uma fogueira por tempo, na ordem escrita.
// PARA QUE ELA ACENDA ALGUMA COISA: a frase arde com o FOGO (a tigela ao lado dela), e a luz tem de ter por onde ir: um rastro do anel SENTENÇA ao anel FOGO.
// Um dado só para as duas coisas: o ECO segura o rastro.
// O JULGAMENTO: o último fogo se apaga. As marcas são as de antes: a porta sobe. Arderam todas as seis: abre-se o vão pequeno (a folha p44). Senão, a Casa recusa.
// O ACHADO de FOGO: no patamar da entrada, a palavra acende primeiro, e o fogo pega depois.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { FLAME_H, FLAME_W } from '../textures';
import { c4Mats, solido } from './c4kit';
import { andaLuz5, chao5, comeca5, luz5, pisoCom, TEMA5 } from './c5arte';
import { folhaNumeros, polidoDe } from './c5kit';
import { fogos } from './c5quasesemsomArte';
import { DE_COSTAS_NA_S14 } from './c5abismo';
import { achasPretas, arteCinzaFria, cinzaInteira, coisas14, corda, corrente as correnteGeo, junta, lenhaCrua, pedra14, pedraPendurada, pinta14, viga as vigaGeo, type Medidas14 } from './c5cinzafriaArte';
import { CASA_F, CASA_S, casaPontos, type CasaPontos } from './c4casaPontos';
import { palavraNaCasa } from '../bocaRegra';
import { CINZA, corre, CRUA, escrita, MEIA, veredito, type Corrida, type Marca } from '../cinzaRegra';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { WORDS } from '../../story/lexicon';
import type { Box, Ctx, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 76 + x e y = 104 + z (src/scene/planta_cap5.json). y 0 = o chão (-129).
// `fogueiras`: `achas` = quantos tempos ela arde (os cavaletes de ferro se contam na borda); `cai` = em cima de qual a pedra da corda dela pende.
const SALA = {
  "sala": "Cinza Fria",
  "planta": {"nivel": -129, "largura": 16, "comprimento": 18, "teto": 9},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [76.0, 104.0], "nota": "x do mundo = 76 + x; y do mundo = 104 + z", "entrada": {"parede": "W", "z": -10.0, "de": "a s13; entra-se a -128, num patamar 1 m acima do chão"}, "saida": {"parede": "E", "z": -14.0, "para": "a s15, no chão (-129)"}},
  "patamar": {"rect": [-8.0, -12.0, -5.6, -8.0], "y": 1.0, "escada": {"x0": -7.5, "x1": -5.7, "zLow": -5.75, "n": 5}},
  "larg": 0.9,
  "fogueiras": [
    {"nome": "n3", "achas": 3, "cai": null, "p": [-2.8, -13.6]},
    {"nome": "n0", "achas": 2, "cai": "n2", "p": [-3.0, -7.4]},
    {"nome": "n4", "achas": 3, "cai": "n2", "p": [1.2, -5.8]},
    {"nome": "n1", "achas": 3, "cai": "n3", "p": [1.2, -15.6]},
    {"nome": "n5", "achas": 2, "cai": "n1", "p": [4.8, -12.2]},
    {"nome": "n2", "achas": 2, "cai": "n5", "p": [5.0, -7.2]}
  ],
  "antes": ["n3", "n0", "n4", "n1", "n5"],
  "todas": [["n3", "n1", "n5", "n2", "n0", "n4"], ["n3", "n1", "n5", "n2", "n4", "n0"]],
  "paradas": [
    {"id": "S", "tipo": "instante", "p": [-1.1, -1.7], "o_que_e": "o anel SENTENÇA, ao pé da frase"},
    {"id": "M", "tipo": "marco", "p": [-1.1, -10.6]},
    {"id": "F", "tipo": "instante", "p": [1.1, -10.6], "o_que_e": "o anel FOGO, ao pé da pira"}
  ],
  "faixas": [["S", "M"], ["M", "F"]],
  "pira": [2.3, -10.6],
  "frase": {"x": 2.0, "y": [2.12, 1.36], "passo": 0.62, "tigela": [-1.1, -0.42, 0.86]},
  "verga": ["fogo", "igual", "antes", "seguir", "abrir", "conf"],
  "vao": {"x": 6.4, "y": 0.2, "w": 0.9, "h": 0.8, "verga": ["acender", "todos", "brasa", "seguir", "abrir", "conf"], "folha": "p44"},
  "achado": {"p": [-5.9, -10.2], "palavra": "fogo"},
  "tempo": {"frase": 1.8, "volta": 1.8, "beat": 2.2, "cai": 0.45},
  "custo": {"casa": 3.5, "rastro": 14, "acender": 6, "luz": 4.5, "recusa": 6, "pensar": 780}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const ESC = SALA.patamar.escada;
const PATAMAR_DA_S15 = 6.4; // (desta parede do leste até a beira do patamar da entrada da s15, a leste do corredor)
const TP = SALA.tempo;
const FR = SALA.frase;
const VAO = SALA.vao;
const LEXICO = WORDS as unknown as { id: string }[];
const ANTES = corre(SALA, SALA.antes).marcas; // (as marcas do fogo que passou: as que se veem ao entrar)
const ALTO = 0.55; // a mesa de pedra de uma fogueira
const VIGA = 5.4; // a altura das vigas de ferro
const PEDRA = 0.58; // o lado das pedras penduradas
const lado = (achas: number) => (achas === 3 ? 0.82 : 0.58); // (meia largura da mesa)

// quantos tempos cada fogueira ardeu no fogo que passou (a fuligem e a cinza do chão contam o mesmo que as marcas; DOIS, nenhum)
const TEMPOS_ANTES: Record<string, number> = (() => {
  const R = corre(SALA, SALA.antes);
  return Object.fromEntries(SALA.fogueiras.map((f) => {
    const e = R.marcas.find((m) => m.nome === f.nome)!.est;
    return [f.nome, e === CRUA ? 0 : e === MEIA ? 1 : f.achas];
  }));
})();
const MED: Medidas14 = {
  caixa: SALA.caixa, pat: PAT, esc: ESC, entrada: SALA.mundo.entrada.z, porta: SALA.mundo.saida.z, verga: { y: 3.6, meia: 2.7 },
  frase: { x0: -1.6, x1: 4.2, y0: 0.7, y1: 2.6 }, vao: { x0: VAO.x - VAO.w / 2, x1: VAO.x + VAO.w / 2, y0: VAO.y, y1: VAO.y + VAO.h }, alto: ALTO,
  fogueiras: SALA.fogueiras.map((f) => ({ nome: f.nome, achas: f.achas, x: f.p[0], z: f.p[1], m: lado(f.achas), ardeu: TEMPOS_ANTES[f.nome] })),
  caminhos: [[[-6.6, -5.4], [-5.2, -4.2], [-1.1, -3.4], [-1.1, -1.2], [4.4, -1.4]], [[-1.1, -3.4], [-1.1, -10.6], [1.1, -10.6]], [[-1.1, -9.6], [-4.9, -11.2], [-4.9, -16.2], [-0.8, -16.6]], [[1.0, -10.6], [3.0, -13.9], [7.6, -14]], [[3.0, -8.6], [6.9, -9.6], [6.9, -4.6], [3.2, -3.6]]],
  pegadas: [[[-6.6, -5.3], [-5.4, -4.4], [-4.8, -8.6], [-4.7, -12.8]], [[-6.9, -3.4], [-3.0, -4.3], [0.4, -3.6]], [[-4.0, -12.0], [-1.2, -12.2], [3.4, -13.6], [7.2, -14.0]]],
};

// o halo das chamas desta sala: liso, sem pontilhado
let liso: THREE.Texture | null = null;
function haloLiso() {
  if (liso) return liso;
  const N = 64;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  for (const [k, a] of [[0, 0.8], [0.25, 0.42], [0.55, 0.13], [1, 0]]) r.addColorStop(k, `rgba(255,190,100,${a})`);
  g.fillStyle = r;
  g.fillRect(0, 0, N, N);
  return (liso = new THREE.CanvasTexture(c));
}

export function buildC5CinzaFria(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.1 });
  // A ARTE (c5cinzafriaArte.ts): a pedra seca, com os fogos que ela sente (as três tochas, o achado, a pira; os três últimos lugares são das fogueiras que ardem agora)
  // e a fuligem de quem já ardeu
  const ardeu = (n: string) => TEMPOS_ANTES[n] ?? 0;
  const TOCHAS = [[X0 + 0.02, 3.4, -4.2], [5.2, 3.4, Z1 - 0.02], [-4.6, 3.6, Z0 + 0.02]];
  const FOGOS = fogos([[X0 + 0.28, 3.75, -4.2, 5.4], [5.2, 3.75, Z1 - 0.28, 4.0], [-4.6, 3.95, Z0 + 0.28, 4.0], [SALA.achado.p[0], PAT.y + 1.75, SALA.achado.p[1], 3.4], [SALA.pira[0], 1.5, SALA.pira[1], 6.5], [0, 1.1, 0, 5.5], [0, 1.1, 0, 5.5], [0, 1.1, 0, 5.5]]);
  const SUJA = [...SALA.fogueiras.filter((f) => ardeu(f.nome)).map((f) => [f.p[0], f.p[1], 0.9 + 0.62 * ardeu(f.nome), 1]), ...TOCHAS.map(([x, , z]) => [x, z, 0.75, 0.9])];
  const ROCHA = pedra14(U, FOGOS, SUJA, { liso: 0.88 });
  const LISA = pedra14(U, FOGOS, SUJA, { tom: 1.9, liso: 0.8 });
  const PEDRAS = pedra14(U, FOGOS, SUJA, { geo: true });
  const COISA = coisas14(U);
  const CORRENTE = coisas14(U, VIGA - 0.18);
  const OCULTA = new THREE.MeshBasicMaterial(); // (o que só segura o dado e a mira: a pedra que se vê está em c5cinzafriaArte.ts)
  const M = c4Mats();
  const B = new Batch();
  const INV = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const solto = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const q = new THREE.Mesh(geo, m);
    q.position.set(x, y, z);
    q.castShadow = true;
    q.userData.noCollide = q.userData.noPlan = true;
    g.add(q);
    return q;
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  const piso = pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: SALA.paradas, faixas: SALA.faixas, larg: SALA.larg, seed: 6401, pinta: pinta14(MED) }));
  kit.add(piso);
  // (a porta da entrada está à vista? Os dois batentes dela contra o olhar, com folga para quem gira depressa)
  piso.frustumCulled = false;
  const [frente, ate] = [V(0, 0, 0), V(0, 0, 0)];
  piso.onBeforeRender = (_r, _s, cam) => {
    if (!ctx.here()) return void (DE_COSTAS_NA_S14.v = false);
    cam.getWorldDirection(frente).setY(0).normalize();
    const p = ctx.player.pos;
    DE_COSTAS_NA_S14.v = [-1.4, 1.4].every((d) => {
      ate.set(X0 - p.x, 0, SALA.mundo.entrada.z + d - p.z).normalize();
      return frente.dot(ate) < 0.17; // (a s14 não está girada na planta: o olhar do mundo é o da sala)
    });
  };
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte (a rocha lisa por trás das lajes)
  const [v0, v1] = [VAO.x - VAO.w / 2, VAO.x + VAO.w / 2];
  for (const [x0, y0, x1, y1] of [[X0 - 0.6, 0, v0, H], [v1, 0, X1 + 0.6, H], [v0, VAO.y + VAO.h, v1, H], [v0, 0, v1, VAO.y]]) solido(B, ROCHA, boxes, [], x0, y0, Z1, x1, y1, Z1 + 0.6); // o sul, com o vão
  solido(B, LISA, boxes, [], v0, VAO.y, Z1 + 0.5, v1, VAO.y + VAO.h, Z1 + 0.6);
  rects.push([X0 - 0.6, Z1, X1 + 0.6, Z1 + 0.6]);
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS15 = !!planPlace('Quase Sem Som'); // i18n-ok (chave da planta: sem a s15, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS15, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  kit.inscribe({ words: SALA.verga, x: X1 - 0.02, y: 3.6, z: SALA.mundo.saida.z - 0.06, nx: -1, nz: 0, size: 0.43, plaque: true, age: 0.15, seed: 6402 });

  // ══ O PATAMAR, o parapeito e a escada (para o sul) ══
  solido(INV, OCULTA, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  const dp = (ESC.zLow - PAT.z1) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const zb = ESC.zLow - k * dp;
    const top = ((k + 1) * PAT.y) / ESC.n;
    solido(INV, OCULTA, boxes, [], ESC.x0, 0, zb - dp, ESC.x1, top, zb);
    solido(INV, OCULTA, boxes, [], ESC.x0, top - 0.07, zb - dp, ESC.x1, top, zb + 0.05); // (e o focinho do piso)
    for (const x of [ESC.x0, ESC.x1 - 0.08]) rects.push([x, zb - dp, x + 0.08, zb, top]);
  }
  for (const [x0, z0, x1, z1] of [[PAT.x1 - 0.14, PAT.z0, PAT.x1, PAT.z1], [PAT.x0, PAT.z0, PAT.x1, PAT.z0 + 0.14]]) {
    INV.stone(x1 - x0, 0.6, z1 - z0, OCULTA, (x0 + x1) / 2, PAT.y + 0.3, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.6, z1) });
    rects.push([x0, z0, x1, z1]);
  }

  // OS NOMES: um número por face, os seis num desenho só (o ZERO com o anel largo: talhado pequeno, o furo se fecha e ele se lê UM)
  const NUM = new THREE.MeshLambertMaterial({ map: folhaNumeros(), color: 0xf2ead8, emissive: 0x6a6458, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const quatro = (nome: string, l: number, d: number) =>
    [0, 1, 2, 3].map((k) => {
      const g = new THREE.PlaneGeometry(l, l).translate(0, 0, d).rotateY((k * Math.PI) / 2);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, (Number(nome[1]) + uv.getX(i)) / 6);
      return g;
    });

  // uma CHAMA: o desenho e a luz dela (`k` 0..1)
  const chama = (x: number, y: number, z: number, s: number, forca: number) => {
    const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    q.userData.noCollide = q.userData.noPlan = true;
    q.visible = false;
    q.center.set(0.5, 0);
    kit.group.add(q);
    const halo = kit.flameGlow(x, y + s * 0.6, z, s * 3);
    // (o halo comum é um pontilhado de 24 quadros, feito para tochas ao longe; aqui o fogo está a um metro e meio do olho, e ele virava um xadrez na parede)
    halo.material.map = haloLiso();
    halo.visible = false;
    const luz = kit.light(x, y + 0.9, z, 0xff9a3c, 0);
    luz.ouve = s > 0.7 ? 4 : 1; // (as fogueiras e a pira crepitam até o outro lado da sala: vê-se e ouve-se quem ainda arde)
    let k = 0;
    return {
      get k() {
        return k;
      },
      poe(alvo: number, dt: number, t: number) {
        k += (alvo - k) * Math.min(1, dt * 6);
        if (Math.abs(alvo - k) < 0.02) k = alvo;
        q.visible = halo.visible = k > 0.05;
        q.scale.set(s * (0.6 + 0.4 * k), ((s * FLAME_H) / FLAME_W) * Math.max(0.2, k), 1);
        q.position.set(x, y - 0.03, z);
        q.material.map = kit.frame(t * 9 + x * 3, true);
        luz.intensity = forca * k * (1 + 0.06 * Math.sin(t * 11 + x) + 0.04 * Math.sin(t * 17.3 + z));
      },
    };
  };

  // ══ AS FOGUEIRAS ══ uma mesa de pedra cada, com o nome; em cima, a lenha, as achas pretas ou a cinza; na borda, um cavalete de ferro por acha
  const placas: THREE.BufferGeometry[] = [];
  const fog = SALA.fogueiras.map((f) => {
    const [x, z] = f.p;
    const m = lado(f.achas);
    solido(INV, OCULTA, boxes, rects, x - m, 0, z - m, x + m, ALTO, z + m);
    placas.push(...quatro(f.nome, 0.42, m + 0.014).map((g) => g.translate(x, 0.29, z)));
    const semente = 6470 + Number(f.nome[1]);
    const [crua, meia, cinza] = [lenhaCrua(m, f.achas, semente), achasPretas(m, f.achas, semente), cinzaInteira(m, semente)].map((g) => solto(kit.group, g, COISA, x, ALTO, z));
    return { ...f, x, z, m, crua, meia, cinza, arde: false, est: CRUA as number, pedras: [] as string[], fogo: chama(x, ALTO + 0.1, z, f.achas === 3 ? 1.0 : 0.75, 15) };
  });
  const nomes = new THREE.Mesh(mergeGeometries(placas), NUM);
  nomes.userData.noCollide = nomes.userData.noPlan = true;
  kit.group.add(nomes);
  const de = (n: string) => fog.find((f) => f.nome === n)!;
  // ══ AS CORDAS, AS VIGAS E AS PEDRAS ══ a viga de ferro liga as duas roldanas (de cima de quem segura até em cima de onde a pedra pende): ela não muda nunca
  const nDaPilha: Record<string, number> = {};
  const ferros: THREE.BufferGeometry[] = [];
  const presas = fog.filter((f) => f.cai).map((f) => {
    const y = de(f.cai!);
    // (duas pedras em cima da mesma fogueira: cada uma com a sua roldana, lado a lado)
    const n = (nDaPilha[f.cai!] = (nDaPilha[f.cai!] ?? 0) + 1);
    const duas = fog.filter((q) => q.cai === f.cai).length > 1;
    const d = duas ? (n === 1 ? -0.2 : 0.2) : 0;
    const a = V(f.x, VIGA, f.z);
    const b = V(y.x + d, VIGA, y.z + (duas ? d : 0));
    ferros.push(...vigaGeo(a, b));
    const inteira = solto(kit.group, corda(ALTO, VIGA - 0.2), COISA, a.x, 0, a.z);
    const toco = solto(kit.group, corda(VIGA - 1.3, VIGA - 0.2, true), COISA, a.x, 0, a.z); // (com a ponta queimada)
    const pedra = solto(kit.group, pedraPendurada(PEDRA, 6480 + Number(f.nome[1])), PEDRAS, b.x, 0, b.z);
    pedra.rotation.y = n % 2 ? 0.12 : -0.2;
    solto(pedra, mergeGeometries(quatro(f.nome, 0.36, PEDRA / 2 + 0.01)), NUM); // (o nome de quem a segurava)
    const corrente = solto(kit.group, correnteGeo(VIGA), CORRENTE, b.x, 0, b.z);
    return { de: f.nome, em: f.cai!, a, b, inteira, toco, pedra, corrente, y: 3.0, vy: 0, alvo: 3.0, caiu: false, bate: false };
  });
  solto(kit.group, junta(ferros), COISA).userData.noShadow = true;
  const NO_ALTO = 3.0;
  const pousoDe = (i: number) => ALTO + 0.34 + i * PEDRA * 0.88;
  const poePresa = (p: (typeof presas)[number]) => {
    p.inteira.visible = !p.caiu;
    p.toco.visible = p.caiu;
    p.pedra.position.y = p.y;
    p.corrente.position.y = p.y + PEDRA * 0.43; // (o que passa da roldana não se desenha)
  };
  const poeMarcas = (marcas: readonly Marca[]) => {
    for (const m of marcas) {
      const f = de(m.nome);
      f.est = m.est;
      f.pedras = [...m.pedras];
      f.arde = false;
    }
    for (const p of presas) {
      const i = de(p.em).pedras.indexOf(p.de);
      p.caiu = i >= 0;
      p.y = p.alvo = i >= 0 ? pousoDe(i) : NO_ALTO;
      p.vy = 0;
      p.bate = false;
      poePresa(p);
    }
    mostra();
  };
  const mostra = () => {
    for (const f of fog) {
      f.crua.visible = f.est === CRUA || f.arde;
      f.meia.visible = f.est === MEIA && !f.arde;
      f.cinza.visible = f.est === CINZA && !f.arde;
    }
  };

  // ══ A FRASE, na parede do sul: «ACENDER _ ENTÃO _ ENTÃO _ / ENTÃO _ ENTÃO _ ENTÃO _» ══ (quem lê olha para o sul: a direita é o oeste)
  const xDe = (c: number) => FR.x + (2.5 - c) * FR.passo;
  const palavras = [0, 1, 2, 3, 4, 5].map((k) => kit.inscribe({ words: [k ? 'seguir' : 'acender'], x: xDe((k % 3) * 2), y: FR.y[k < 3 ? 0 : 1], z: Z1 - 0.02, nx: 0, nz: -1, size: 0.44, age: 0.12, seed: 6440 + k }));
  const casas = [0, 1, 2, 3, 4, 5].map((k) => {
    const c = casaPontos(kit, B, M, boxes, xDe((k % 3) * 2 + 1), FR.y[k < 3 ? 0 : 1], Z1, 0, -1);
    const f = CASA_F + 0.03;
    const forma = new THREE.Shape([new THREE.Vector2(-f, -f), new THREE.Vector2(f, -f), new THREE.Vector2(f, f), new THREE.Vector2(-f, f)]);
    const d = f - 0.025;
    forma.holes.push(new THREE.Path([new THREE.Vector2(-d, -d), new THREE.Vector2(-d, d), new THREE.Vector2(d, d), new THREE.Vector2(d, -d)]));
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0, depthWrite: false });
    const aro = solto(kit.group, new THREE.ShapeGeometry(forma), mat, c.c.x, c.c.y, c.c.z - 0.03);
    aro.rotation.y = Math.PI;
    aro.castShadow = false;
    return { ...c, mat, palavra: null as string | null };
  });
  const pontosDe = (c: CasaPontos): [number, number][] => ctx.chalk.dotsOn(c.mesh).filter((d) => d.nz < -0.7).map((d) => [(d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z, d.y - c.c.y]);
  const leCasas = () => {
    for (const c of casas) c.palavra = palavraNaCasa(pontosDe(c), CASA_S, CASA_F, LEXICO);
  };
  // a TIGELA da frase: onde o dado de Fogo a acende
  const [tx, tz, ty] = FR.tigela;
  solido(B, LISA, boxes, rects, tx - 0.2, 0, tz - 0.2, tx + 0.2, ty - 0.14, tz + 0.2);
  kit.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.16, 12).translate(tx, ty - 0.08, tz), LISA));
  boxes.push({ min: V(tx - 0.34, ty - 0.16, tz - 0.34), max: V(tx + 0.34, ty, tz + 0.34) });
  rects.push([tx - 0.3, tz - 0.32, tx + 0.3, Z1, ty]);
  const fogoFrase = chama(tx, ty, tz, 0.5, 8);
  // os dois anéis têm nome, deitado no chão ao lado, para quem vem do patamar
  const noChao = (w: string, x: number, z: number, seed: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.012, z);
    g.rotation.set(-Math.PI / 2, 0, 0);
    kit.group.add(g);
    const ins = kit.inscribe({ words: [w], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.62, age: 0.1, seed });
    for (const q of ins.panels) g.add(q.mesh);
    ins.center.set(x, 0.02, z);
    ins.normal.set(0, 1, 0);
    return ins;
  };
  noChao('sentenca', SALA.paradas[0].p[0] - 1.05, SALA.paradas[0].p[1], 6450);
  const nomeFogo = noChao('fogo', SALA.paradas[2].p[0], SALA.paradas[2].p[1] + 1.0, 6451);
  // a PIRA do anel FOGO
  const [px, pz] = SALA.pira;
  solido(B, LISA, boxes, rects, px - 0.35, 0, pz - 0.35, px + 0.35, 0.5, pz + 0.35);
  kit.add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.36, 0.3, 14).translate(px, 0.65, pz), LISA));
  boxes.push({ min: V(px - 0.62, 0.5, pz - 0.62), max: V(px + 0.62, 0.81, pz + 0.62) });
  rects.push([px - 0.6, pz - 0.6, px + 0.6, pz + 0.6, 0.8]);
  const fogoPira = chama(px, 0.8, pz, 1.1, 18);

  // ══ O ACHADO DE FOGO, no patamar: a palavra acende, e só então o fogo pega ══
  const [ax, az] = SALA.achado.p;
  solido(B, LISA, boxes, rects, ax - 0.2, PAT.y, az - 0.42, ax + 0.2, PAT.y + 1.34, az + 0.42);
  const dizFogo = kit.inscribe({ words: [SALA.achado.palavra], x: ax - 0.212, y: PAT.y + 0.94, z: az, nx: -1, nz: 0, size: 0.62, age: 0.1, seed: 6460 });
  kit.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.12, 10).translate(ax, PAT.y + 1.4, az), LISA));
  boxes.push({ min: V(ax - 0.28, PAT.y + 1.34, az - 0.28), max: V(ax + 0.28, PAT.y + 1.47, az + 0.28) });
  const fogoAchado = chama(ax, PAT.y + 1.44, az, 0.3, 8);
  let achadoT = 0;

  // ══ O VÃO PEQUENO (a folha), na parede do sul ══
  const laje = solto(kit.group, new THREE.BoxGeometry(VAO.w - 0.02, VAO.h - 0.02, 0.12), LISA, VAO.x, 0, Z1 + 0.08);
  kit.surfaces.push(laje);
  const lajeBox: Box = { min: V(v0, VAO.y, Z1 + 0.02), max: V(v1, VAO.y + VAO.h, Z1 + 0.14) };
  boxes.push(lajeBox);
  kit.inscribe({ words: VAO.verga, x: VAO.x, y: VAO.y + VAO.h + 0.3, z: Z1 - 0.012, nx: 0, nz: -1, size: 0.24, age: 0.3, seed: 6403 });
  const pg = HER_PAGES.find((p) => p.id === VAO.folha);
  let tomada = (diaryStore.get().pages ?? []).includes(VAO.folha);
  const folha = solto(kit.group, new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }), VAO.x + 0.05, VAO.y + 0.01, Z1 + 0.3);
  folha.rotation.y = -0.4;

  // ══ A LUZ ══
  kit.torch(X0 + 0.02, 3.4, -4.2, 1, 0, 0.3, 0xff9a3c, 14);
  kit.torch(5.2, 3.4, Z1 - 0.02, 0, -1, 1.2, 0xff9a3c, 15);
  kit.torch(-4.6, 3.6, Z0 + 0.02, 0, 1, 2.1, 0xff9a3c, 15);
  kit.light(0.2, 5.2, -11.6, 0xb8b4d0, 30);
  kit.light(-0.6, 4.6, -4.2, 0xb8b4d0, 24);
  arteCinzaFria(kit, PEDRAS, COISA, MED, boxes, rects);
  INV.flush(kit).forEach((m) => (m.visible = false));
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  let vaoAberto = tomada;
  let vaoK = tomada ? 1 : 0;
  let rev = -1;
  // a frase arde → a luz corre pelo rastro → tudo volta ao que era antes do fogo → o fogo obedece → a Casa olha
  let fase: 'quieta' | 'frase' | 'luz' | 'volta' | 'corre' = 'quieta';
  let tf = 0;
  let R: Corrida | null = null;
  let iEv = 0;
  // (docs/cap5/som.md: tudo soa do lugar dele, um pouco mais baixo de longe; as fogueiras, sempre iguais, sem dizer se é a hora certa)
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol / (1 + (Math.hypot(at.x - ctx.player.pos.x, at.z - ctx.player.pos.z) / 16) ** 1.5)));
  let ouviu = 0; // (quantas palavras da frase já se ouviram acender)
  const poeVao = () => {
    laje.position.y = VAO.y + VAO.h / 2 - vaoK * (VAO.h + 0.02);
    lajeBox.min.y = VAO.y - vaoK * VAO.h;
    lajeBox.max.y = lajeBox.min.y + VAO.h;
    folha.visible = !!pg && pg.body.length > 0 && !tomada && vaoK > 0.05;
  };
  const poeInicio = () => {
    fase = 'quieta';
    tf = 0;
    R = null;
    iEv = 0;
    poeMarcas(ANTES);
    for (const c of casas) {
      ctx.chalk.clear(c.mesh);
      c.palavra = null;
    }
    rev = -1;
  };
  poeInicio();
  poeVao();
  // (o motor larga a luz no rastro quando a frase acaba de arder; o anel FOGO a recebe)
  const PARS: Parada[] = SALA.paradas.map((p) => ({
    id: p.id,
    tipo: p.tipo as Parada['tipo'],
    ponto: V(p.p[0], 0, p.p[1]),
    ativa: () => false,
    disparar: () => {
      if (p.id !== 'F' || fase !== 'luz' || !R) return;
      fase = 'volta';
      tf = 0;
      soa('desfaz14', V(0, VIGA, -10));
      soa('pira14', V(px, 1, pz));
    },
  }));
  const POLIDO = polidoDe(SALA.paradas, SALA.faixas, SALA.larg);
  const acendeFrase = () => {
    leCasas();
    R = corre(SALA, escrita(casas.map((c) => c.palavra)));
    fase = 'frase';
    tf = 0;
    ctx.sfx('ignite', 'frase14', V(tx, ty, tz));
  };
  const julga = () => {
    const v = veredito(SALA, R!, ANTES);
    fase = 'quieta';
    if (v === 'igual') {
      if (!solved) ctx.sfx('door');
      solved = true;
      return;
    }
    if (v === 'todas' && !vaoAberto) {
      vaoAberto = true;
      soa('vaozinho', V(VAO.x, VAO.y, Z1)); // (a laje da folha da s12, que também leva 1,2 s)
    }
    if (v === 'todas' || solved) ctx.blackout(1.2, () => poeMarcas(ANTES)); // (nada a recusar: as fogueiras voltam ao que eram)
    else ctx.recusa();
  };

  const estado = () => ({ fase, casas: casas.map((c) => c.palavra), marcas: fog.map((f) => `${f.nome}${f.est}${f.pedras.join('')}`).join(' '), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5cinzaLimpa = () => casas.forEach((c) => ctx.chalk.clear(c.mesh)); // (teste: a parede sem giz)
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5cinzaCorre = (o: string[]) => {
      R = corre(SALA, o);
      fase = 'volta'; // (teste: o fogo sem a frase)
      tf = 0;
    };
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5cinza = () => ({
      ...estado(),
      porta: doorK,
      vao: vaoK,
      tf,
      veredito: R ? veredito(SALA, R, ANTES) : null,
      achado: { palavra: dizFogo.panels[0].fire ?? 0, fogo: fogoAchado.k },
      SALA,
      casasXYZ: casas.map((c) => ({ c: c.c.toArray(), n: c.n.toArray(), r: c.r.toArray(), S: CASA_S, F: CASA_F })),
    });

  const groundY = (x: number, z: number) => {
    if (x <= PAT.x1 && z >= PAT.z0 && z <= PAT.z1) return PAT.y;
    if (x < ESC.x0 || x > ESC.x1 || z >= ESC.zLow || z <= PAT.z1) return 0;
    return Math.min(PAT.y, (Math.ceil((ESC.zLow - z) / dp - 1e-6) * PAT.y) / ESC.n);
  };

  return {
    chapter: 5,
    name: 'Cinza Fria', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('As pernas ainda tremem.', 'My legs are still shaking.', 'Todavía me tiemblan las piernas.'), // (narrador, docs/cap5/textos.md §1)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 1.0, PAT.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2,
    fog: { color: '#0a0914', near: 18, far: 44 },
    ambient: { color: 0x727098, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes],
    // (terra firme: seco e baixo; do abismo, só um resto atrás da porta da entrada. Com a frase a arder, nada solto soa)
    ambience: {
      size: 0.46,
      quarto: { trickle: 0, trickleNear: 0, dripBase: 0, air: 0, caverna: 0.012, windTone: 0.4, verbLP: 4200, sizeK: 0.7, nearK: 1 },
      fontes: [{ som: 'queda', x: X0 - 1.5, y: PAT.y + 1.4, z: SALA.mundo.entrada.z, r: 8, v: 0.3, lp: 420 }],
      raros: [{ som: 'c5seco', cada: [28, 65], r: 20, quando: () => fase === 'quieta' }],
      silencio: () => fase !== 'quieta',
    },
    surfaceAt: () => 'stone',
    eco: true,
    entao: true,
    paradas: () => PARS,
    // (com a frase a arder ou o fogo a correr, o rastro é o que era)
    get polido() {
      return fase === 'quieta' ? POLIDO : [];
    },
    sockets: [{ x: tx, y: ty, z: tz, r: 0.4, face: 3 }],
    interactables: [
      {
        pos: V(folha.position.x, VAO.y + 0.3, Z1),
        r: 1.9,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => folha.visible && vaoK > 0.7,
        use: () => {
          tomada = true;
          folha.visible = false;
          diary.addPage(VAO.folha);
          ctx.sfx('gem');
        },
      },
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, v, e, r) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.y > H - r) bb('y', H - r, -1);
      if (p.x < X0 + r) bb('x', X0 + r, 1);
      else if (p.x > X1 - r) bb('x', X1 - r, -1);
      if (p.z < Z0 + r) bb('z', Z0 + r, 1);
      else if (p.z > Z1 - r) bb('z', Z1 - r, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      if (ctx.chalk.revision !== rev && fase === 'quieta') {
        rev = ctx.chalk.revision;
        leCasas();
      }
      tf += dt;
      const N = R ? R.ev.filter((e) => e.faz === 'acende').length : 0;
      // ── o dado de Fogo na tigela: a frase pega ──
      const d = ctx.die;
      if (fase === 'quieta' && ctx.dark() <= 0.02 && d.state === 'rest' && d.face === 3 && Math.hypot(d.pos.x - tx, d.pos.z - tz) < 0.42 && Math.abs(d.pos.y - ty) < 0.5 && fogoFrase.k <= 0.05) acendeFrase();
      if (fase === 'frase' && tf > TP.frase) {
        fase = 'luz';
        tf = 0;
        ctx.entao.aconteceu('S');
      } else if (fase === 'luz' && tf > 0.3 && ctx.entao.luzes === 0) {
        fase = 'quieta'; // (a luz não tem por onde ir, ou o caminho não chega ao FOGO: a frase se apaga, e nada se julga)
        soa('pequena', V(tx, ty, tz));
      }
      else if (fase === 'volta') {
        // antes do fogo: as pedras sobem, as cordas estão inteiras, a lenha está crua
        const u = Math.min(1, tf / TP.volta);
        for (const p of presas) {
          p.y = p.alvo + (NO_ALTO - p.alvo) * u * u * (3 - 2 * u);
          p.caiu = p.caiu && u < 0.5;
          poePresa(p);
        }
        if (u >= 0.5)
          for (const f of fog) {
            f.est = CRUA;
            f.pedras = [];
          }
        mostra();
        if (u >= 1) {
          fase = 'corre'; // i18n-ok
          tf = 0;
          iEv = 0;
        }
      } else if (fase === 'corre' && R) {
        const agora = tf / TP.beat;
        while (iEv < R.ev.length && R.ev[iEv].t <= agora) {
          const e = R.ev[iEv++];
          const f = e.qual ? fog.find((q) => q.nome === e.qual) : undefined;
          if (e.faz === 'acende' && f) {
            f.arde = true;
            soa('acende14', V(f.x, 1, f.z));
          } else if (e.faz === 'apaga' && f && f.arde) {
            f.arde = false;
            f.est = CINZA;
            soa('apaga14', V(f.x, 1, f.z));
          } else if (e.faz === 'cai') {
            const p = presas.find((q) => q.de === e.qual)!;
            const y = de(p.em);
            p.caiu = true;
            soa('corda14', p.a);
            p.vy = 0;
            p.bate = true;
            p.alvo = pousoDe(y.pedras.length);
            y.pedras.push(p.de);
          }
        }
        mostra();
        if (agora >= R.fim) julga();
      }
      // as pedras que caem (na volta, quem as leva é o laço de cima)
      for (const p of presas) {
        if (!p.bate) continue;
        p.vy -= 16 * dt;
        p.y += p.vy * dt;
        if (p.y <= p.alvo) {
          p.y = p.alvo;
          p.bate = false;
          const y = de(p.em);
          // (o que se ouve é o chão em que ela caiu: outra pedra, o fogo, a cinza, a lenha crua)
          soa(y.pedras.indexOf(p.de) > 0 ? 'naPedra14' : y.arde ? 'noFogo14' : y.est === CINZA ? 'naCinza14' : 'naLenha14', V(p.b.x, 0.8, p.b.z));
          if (y.arde) {
            y.arde = false;
            y.est = MEIA;
          }
          mostra();
        }
        poePresa(p);
      }
      // ── as luzes ──
      for (const f of fog) f.fogo.poe(f.arde ? 1 : 0, dt, t);
      // (a pedra sente quem arde agora: no máximo três de uma vez; a pira e o achado, sempre no lugar deles)
      const ardem = fog.filter((f) => f.fogo.k > 0.02);
      for (let i = 0; i < 3; i++) {
        const f = ardem[i];
        FOGOS.uFk.value[5 + i] = f ? f.fogo.k * (1 + 0.05 * Math.sin(t * 11 + f.x)) : 0;
        if (f) FOGOS.uFg.value[5 + i].set(f.x, 1.3, f.z, f.achas === 3 ? 6 : 5);
      }
      FOGOS.uFk.value[3] = fogoAchado.k;
      FOGOS.uFk.value[4] = fogoPira.k;
      fogoFrase.poe(fase === 'quieta' ? 0 : 1, dt, t);
      fogoPira.poe(fase === 'volta' || fase === 'corre' ? 1 : 0, dt, t);
      const lidas = fase === 'frase' ? Math.floor((tf / TP.frase) * 13) : fase === 'quieta' ? 0 : 12;
      // (cada palavra que se acende, uma vez: a do ACENDER e as do ENTÃO um pouco mais fortes, os números depois, como nas pedras da s7)
      if (fase !== 'frase') ouviu = 0;
      else
        for (; ouviu < Math.min(12, lidas); ouviu++) {
          const c = casas[ouviu >> 1];
          if (ouviu % 2 === 0 || c.palavra) soa(ouviu % 2 ? 'letra1' : 'letra0', c.c, 0.8);
        }
      const vez = fase === 'corre' ? Math.floor(tf / TP.beat) : -1; // (o nome da vez, forte)
      for (let k = 0; k < 6; k++) {
        const on = lidas > 2 * k && (k <= Math.max(0, N - 1) || fase === 'frase') ? 1 : 0;
        for (const q of palavras[k].panels) q.fire = (q.fire ?? 0) + (on - (q.fire ?? 0)) * Math.min(1, dt * 6);
        const c = casas[k];
        const alvo = !c.palavra ? 0 : fase === 'quieta' ? 0.3 : lidas > 2 * k + 1 ? (vez < 0 || vez === k ? 1 : 0.45) : 0.3;
        c.mat.opacity += (alvo - c.mat.opacity) * Math.min(1, dt * 7);
      }
      for (const q of nomeFogo.panels) q.fire = (q.fire ?? 0) + ((fase === 'volta' || fase === 'corre' ? 1 : 0) - (q.fire ?? 0)) * Math.min(1, dt * 6);
      // ── o achado ── de perto, a palavra acende; o fogo, só depois
      const pp = ctx.player.pos;
      const perto = ctx.here() && ctx.feetY() > PAT.y - 0.3 && Math.hypot(pp.x - ax, pp.z - az) < 2.6;
      achadoT = perto ? achadoT + dt : Math.max(0, Math.min(achadoT, 2.4) - dt * 0.5);
      for (const q of dizFogo.panels) q.fire = (q.fire ?? 0) + ((achadoT > 0.9 ? 1 : 0) - (q.fire ?? 0)) * Math.min(1, dt * 5);
      if (perto && achadoT > 0.9 && achadoT - dt <= 0.9) soa('palavra14', V(ax, PAT.y + 1, az));
      if (perto && achadoT >= 2.2 && achadoT - dt < 2.2) soa('fogo14', V(ax, PAT.y + 1, az));
      fogoAchado.poe(achadoT > 2.2 ? 1 : 0, dt, t);

      if (vaoAberto && vaoK < 1) {
        vaoK = Math.min(1, vaoK + dt / 1.2);
        poeVao();
      }
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      ctx.entao.limpar();
    },
    // (L3) a recusa: as marcas do fogo que passou, a frase sem nada escrito
    recomecar: poeInicio,
    estado,
    // (salvamento) a sala de trás volta resolvida: a porta aberta; o vão, se a folha já foi pega
    skip() {
      poeInicio();
      solved = true;
      doorK = 1;
      door.setOpen(1);
      vaoAberto = tomada;
      vaoK = tomada ? 1 : 0;
      poeVao();
    },
    isSolved: () => solved,
    // (com a porta fechada, a s15 não se desenha atrás dela; e esta, vista de lá, só de cima do patamar da entrada: de longe, a porta é um corredor escuro)
    vistaSeguinte: () => doorK > 0 && ctx.player.pos.x < X1 + PATAMAR_DA_S15,
    dispose() {},
  };
}
