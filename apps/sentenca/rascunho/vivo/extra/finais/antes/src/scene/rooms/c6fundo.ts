// CAPÍTULO 6 · SALA 8 · LÁ NO FUNDO (na tela «Roupa no Varal»; docs/cap6/textos.md §10; docs/cap6/puzzles.md §9; docs/cap6/planta.md). RESPIRO 2, sem puzzle: a cena do
// Contador e dela (./varalCena.ts), e a 2ª conversa a giz. A saída está aberta desde o começo.
// O LUGAR: lâminas claras em pé, como lençóis num varal. Da porta não se vê ninguém; do lugar do Contador, um vão vai até o canto mais longe. As lâminas dos dois são
// LISAS (nunca foram ditas): o dado quica nelas. Nada aponta a fila de casas nem o vão.
// O CAMINHO (docs/cap6/arte.md): o `tanque`, baixo, vai da ponta da lâmina dele à do oeste: quem entra passa diante dele antes de chegar ao meio da sala, de onde ela já se
// vê; e a `fronha`, ao lado da V3, tapa-a a quem segue dali para a saída. O vão dele até ela fica igual. A arte: c6fundoArte.ts; os textos, do narrador.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { c4Mats, solido } from './c4kit';
import { casaPontos } from './c4casaPontos';
import { stairs } from './shell';
import { corredor6, emCinza, noQuadro } from './c6arte';
import { pelaPorta, semCostas } from './c6corte';
import { caixa, comeca6, lamina, TEMA6, type LaminaDef } from './c6kit';
import { caixasDasPilhas, caixaS8, comecaS8, lencolDe, tanqueS8, varaisS8 } from './c6fundoArte';
import { saida78 } from './c6letramiudaArte';
import { arDoVaral } from './c6som';
import { cenaVaral } from './varalCena';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { C6_VARAL } from '../../story/c6textos';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 77,5 + x e y = 118 + z (src/scene/planta_cap6.json). y 0 = o chão (-139).
const SALA = {
  "sala": "Lá no Fundo",
  "planta": {"nivel": -139, "largura": 19, "comprimento": 20, "teto": 7},
  "caixa": {"X0": -9.5, "X1": 9.5, "Z0": -20, "Z1": 0},
  "mundo": {"origem": [77.5, 118], "entrada": {"parede": "N", "x": 0.5, "y": 1}, "saida": {"parede": "S", "x": 6.5, "y": 0}},
  "patamar": {"rect": [-0.9, -20, 1.9, -18.5], "y": 1, "degraus": {"zLow": -17.1, "n": 4}},
  "laminas": [
    {"id": "K", "eixo": "z", "c": -14.6, "de": 2.6, "ate": 6.9, "alto": 3.6, "palavras": []},
    {"id": "ela", "eixo": "z", "c": -1.9, "de": -9.5, "ate": -1.3, "alto": 4.2, "palavras": []},
    {"id": "V1", "eixo": "z", "c": -12, "de": -9.5, "ate": -1.1, "alto": 4.6, "palavras": ["escuro", "pegar", "pequeno", "boato"]},
    {"id": "V2", "eixo": "z", "c": -10.2, "de": 4.3, "ate": 9.5, "alto": 4.2, "palavras": ["n1", "mais", "n1", "igual", "n2", "conf"]},
    {"id": "V3", "eixo": "z", "c": -6.4, "de": -1.6, "ate": 3.2, "alto": 4.6, "palavras": ["eu", "lembrar", "nome"]},
    {"id": "V4", "eixo": "x", "c": 4.2, "de": -5.2, "ate": -1.2, "alto": 4.2, "palavras": ["eu", "ir", "depois"]}
  ],
  "tanque": {"alto": 0.8, "rects": [[-1.1, -15.05, 2.53, -14.15], [-1.5, -14.15, -0.7, -12.07]]},
  "fronha": {"id": "fronha", "eixo": "z", "c": -6.4, "de": -3.5, "ate": -1.6, "alto": 3.3, "palavras": []},
  "contador": {"x": 4.1, "z": -14.67, "esc": 1.0, "frase": [5.85, 1.5]},
  "ela": {"x": -7.35, "z": -2.5, "face": -1.97},
  "fila": {"xs": [-2.0, -2.6, -3.2, -3.8, -4.4, -5.0], "y": 1.45},
  "fileiras": {"x": [-5.75, -6.35], "ys": [1.08, 0.86, 0.64, 0.42, 0.2], "letra": 0.17},
  "resposta": {"x": -6.2, "y": 1.36, "letra": 0.2},
  "ponto": [-6.95, 1.3],
  "corpo": [-7.95, 0, -3.15, -6.8, 1.35, -1.97]
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;

export function buildC6Fundo(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS8(SALA);
  const M = { rocha: A.rocha };
  kit.slab = kit.stone = A.degrau;
  const M4 = { ...c4Mats(), collar: A.casa as unknown as THREE.MeshLambertMaterial }; // (o caixilho das casas, na pedra daqui: o bronze dele caía no dourado)
  const B = new Batch();
  const semDesenho = new Batch(); // (o que a arte desenha: daqui ficam só as caixas)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6);
  solido(B, M.rocha, boxes, rects, X1, 0, Z0 - 0.6, X1 + 0.6, H, Z1 + 0.6);
  solido(B, M.rocha, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS9 = !!planPlace('Vista Cansada'); // i18n-ok (chave da planta: sem a s9, o corredor acaba numa folha de pedra, no escuro)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS9, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });

  // ══ O PATAMAR (-138) e os degraus, para o sul ══
  solido(B, A.chao, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const zb = DEG.zLow - k * dp;
    for (const x of [PAT.x0, PAT.x1 - 0.08]) rects.push([x, zb - dp, x + 0.08, zb, ((k + 1) * PAT.y) / DEG.n]);
  }

  // ══ A FILA ══ seis casas de pontos na lâmina dela, à altura do braço de quem está de pé. À direita, a parede dela: o giz do jogador não pega ali
  const casas = SALA.fila.xs.map((x) => casaPontos(kit, B, M4, boxes, x, SALA.fila.y, SALA.ela.face, 0, -1));
  const casa6 = emCinza((casas[0].mesh.material as THREE.Material).clone(), 0.95); // (a luz quente do dado na mão pintava as placas de castanho)
  for (const c of casas) c.mesh.material = casa6;
  const corpo = caixa(SALA.corpo);
  boxes.push(corpo);

  // ══ A LUZ ══
  for (const [x, y, z, k] of [[0.6, 4.6, -16.2, 11], [4.4, 3.8, -17.4, 11], [-5.6, 4.4, -15.8, 8], [7, 4.4, -12.4, 7], [1.4, 4.6, -9.4, 9], [-5.6, 4.6, -8.6, 9], [-6.6, 3.6, -4.6, 11], [-2.6, 3.8, -4.2, 9], [6.8, 4.2, -5.6, 9], [6.6, 3.8, -1.8, 7]]) kit.light(x, y, z, 0xf0eee6, k).shadow = false;

  // ══ O TANQUE ══ o de lavar e a pedra de bater, à altura da cinta: vê-se por cima
  for (const [x0, z0, x1, z1] of SALA.tanque.rects) solido(semDesenho, A.rocha, boxes, rects, x0, 0, z0, x1, SALA.tanque.alto, z1);
  boxes.push(...caixasDasPilhas(SALA));

  B.flush(kit);
  kit.bake();
  caixaS8(kit, A, SALA);
  tanqueS8(kit, A, SALA);
  varaisS8(kit, A, SALA);
  saida78(kit, A, SALA, !comS9);

  const laminas = ([...SALA.laminas, SALA.fronha] as LaminaDef[]).map((l, i) => lamina(kit, l, 7000 + i * 20, undefined, A.U, { pele: A.pele(l.id), forma: (w, h, d) => lencolDe(l, 7230 + i, w, h, d) }));
  boxes.push(...laminas.map((l) => l.box));
  const RISC: Riscavel[] = laminas.flatMap((l) => (l.risc ? [l.risc] : []));
  // vê-se de a até b (no chão), pelas lâminas que são agora?
  const livre = (ax: number, az: number, bx: number, bz: number) =>
    !laminas.some((l) =>
      l.rects().some(([x0, z0, x1, z1]) => {
        let [t0, t1] = [0, 1];
        for (const [a, d, m, n] of [[ax, bx - ax, x0, x1], [az, bz - az, z0, z1]]) {
          if (Math.abs(d) < 1e-9) {
            if (a < m || a > n) return false;
            continue;
          }
          const [p, q] = [(m - a) / d, (n - a) / d];
          t0 = Math.max(t0, Math.min(p, q));
          t1 = Math.min(t1, Math.max(p, q));
        }
        return t0 < t1;
      }),
    );
  const antes = kit.group.children.length;
  const cena = cenaVaral(kit, ctx, { sala: SALA.sala, contador: SALA.contador, ela: SALA.ela, fileiras: SALA.fileiras, resposta: SALA.resposta, ponto: SALA.ponto, casas, corpo, livre });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6fundoLimpa = () => casas.forEach((c) => ctx.chalk.clear(c.mesh));
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6fundoGiz = () => casas.map((c) => ctx.chalk.dotsOn(c.mesh).map((d) => [+((d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z).toFixed(3), +(d.y - c.c.y).toFixed(3)]));
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6fundo = () => ({ ...cena.estado(), casas: casas.map((c) => ({ c: c.c.toArray(), n: c.n.toArray(), r: c.r.toArray() })) });

  // ══ O QUE SE DESENHA ══ (docs/cap6/arte.md) da s7, só o que a porta dela deixa ver
  {
    // (os dois mexem-se, e o corpo dela chega depois: cada um pela caixa de onde nunca sai)
    const [K, E] = [SALA.contador, SALA.ela];
    const dele = new THREE.Box3(V(K.x - 2.2, 0, K.z - 0.9), V(K.x + 2.2, 3.2, K.z + 0.1));
    const dela = new THREE.Box3(V(E.x - 1.6, 0, E.z - 1.6), V(E.x + 1.6, 2.4, E.face + 0.2));
    kit.group.children.slice(antes).forEach((o, i) => {
      if (!i || (!(o as THREE.Mesh).isMesh && o.children.length === 5)) o.userData.corte = dele;
      else if (!(o as THREE.Mesh).isMesh) o.userData.corte = dela;
    });
  }
  const daMiuda = pelaPorta(kit, { eixo: 'z', c: Z0, m: SALA.mundo.entrada.x, y: PAT.y, dir: 1 }, () => false);
  const daVista = pelaPorta(kit, { eixo: 'z', c: Z1, m: SALA.mundo.saida.x, y: 0, dir: -1 }, () => false); // (e da s9, pela porta do sul)
  const costas = semCostas(kit);

  const groundY = (x: number, z: number) => {
    if (x < PAT.x0 || x > PAT.x1 || z >= DEG.zLow) return 0;
    return z <= PAT.z1 ? PAT.y : Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  door.setOpen(1);

  return {
    chapter: 6,
    name: 'Lá no Fundo', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C6_VARAL.legenda,
    quieta: true,
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    vistaSeguinte: () => noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z1], [SALA.mundo.saida.x + 1, Z1]]),
    dressCorridor: corredor6(),
    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),
    startYaw: Math.PI, // (de frente para o sul)
    fog: { color: '#0c0c0e', near: 22, far: 46 },
    ambient: { color: 0xa2a2a8, intensity: 1.8 },
    boxes: [...boxes, ...kit.boxes],
    ambience: arDoVaral(() => cena.presente()),
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: (_p, face) => face === 6 },
    interactables: [],
    rects: () => [...rects, ...laminas.flatMap((l) => l.rects()), ...cena.rects(), ...kit.rects, ...door.rects(true), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: groundY,
    holdsDie: () => false,
    semPergunta: () => cena.presente(),
    update(dt, t) {
      kit.tick(dt, t);
      cena.update(dt, t);
      for (const l of laminas) l.anda(dt);
      A.anda(kit);
      const olho = ctx.aim().o;
      daMiuda(olho, ctx.here());
      daVista(olho, ctx.here());
      costas(olho);
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
    },
    isSolved: () => true, // (nada a resolver: a saída está aberta desde o começo)
    skip() {},
    dispose() {},
  };
}
