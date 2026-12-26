// O ALTAR DO ECO (o fim do capítulo 2; DESIGN.md §161; docs/cap2/textos.md §5; o mesmo ritual do altar do Peso no Tribunal, `tribunal.ts`, §77,
// §149, de propósito: o jogador reconhece o ritual, e o Eco é repetir). Mora na parede da ESQUERDA da Balança Grande (`c2balancagrande.ts`),
// embaixo da lei, no lugar e no tamanho do bloco que a sala já tinha (o salão e a luz são do cenógrafo, §160.1).
//  · A Casa aceita a balança: a porta NÃO abre (a frase dela acende, só). Um instante depois a pedra do altar RACHA (a câmera vira para ela).
//  · Empurrada, a pedra recua e desce para dentro do bloco: no tampo, a giz, a LINHA 2 da acusação, «PENA IGUAL CRIME BOATO» (escondida até aqui:
//    nunca se mistura com as frases do puzzle); no fundo do nicho, talhado, o DE NOVO (o glifo da face nova), ainda apagado. O dado olha para
//    dentro e fala como no Tribunal: «EU DENTRO» · «VOCÊ ESPERAR». Lida a linha 2, uma vez, sem travar: «Que crime?».
//  · «Pôr o dado» (com o dado na mão; fora dela, E/AGIR o recolhe como sempre): a cena do motor (`ctx.altar`, o marco `eco`, a face 1). Com a
//    pedra fechada, a luz acende lá dentro; ao abrir, o DE NOVO do fundo está aceso e o dado volta com a face nova (o glifo dela é o DE NOVO).
//  · O dado comemora: «DE NOVO» (alegre) · «DE NOVO» (a face nova demonstrada na própria fala) · «VOCÊ ABRIR LIVRO» (como no Vestíbulo e no
//    Tribunal); o caderno pulsa e abre na página das faces (§149). Ao guardar (ou ~10 s sem abrir), «PLACA»: a placa da porta sobe do chão e a
//    câmera vira para ela (a saída da s18 é «a placa de sempre», docs/cap2/puzzles.md §3.6 item 4, aprovado). A placa é da SALA.
// Nenhuma dica de puzzle: o altar só racha depois que a Casa aceitou; nada aqui fala da balança. Nenhuma legenda (a sala não tem `caption`).
import * as THREE from 'three';
import { Kit, worldBoxUV } from '../kit';
import { makeInscription } from '../inscription';
import { LINGER_MS } from '../../story/writing';
import type { Box, Ctx, Interactable, Rect } from '../types';
import type { Flag } from '../../story/progress';
import { T, type Tx } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { ui } from '../../story/ui';
import { tabuaMat } from './c2salao';

// rachaduras na pedra (canvas pequeno, pixel): as mesmas do altar do Tribunal (o jogador reconhece a pedra)
function crackTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const walk = (x: number, y: number, dx: number, dy: number, n: number, w: number) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 3 === 0 ? '#0b0807' : '#15100d';
      g.fillRect(Math.round(x), Math.round(y), w, w);
      if (w > 1 && i < n * 0.6 && i % 2 === 0) {
        g.fillStyle = i < 4 ? '#ffd27a' : '#c88a38';
        g.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      x += dx + (rnd() - 0.5) * 1.4;
      y += dy + (rnd() - 0.5) * 1.4;
      if (i === Math.floor(n / 2) && w > 1) walk(x, y, dy * 0.8, -dx * 0.8, Math.floor(n / 2), 1);
    }
  };
  walk(15, 15, 0.9, -0.7, 16, 2);
  walk(15, 15, -0.8, 0.6, 14, 2);
  walk(15, 15, 0.2, 1, 12, 1);
  walk(15, 15, -0.5, -1, 9, 1);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  return t;
}

// (cenógrafo) a RACHADURA QUE PASSA DA PEDRA PARA O BLOCO: o mesmo traço da pedra (o jogador reconhece), saindo das quinas e das bordas da boca
// para a face do altar (1,5 × 0,84 m, 64 px por metro; o meio, onde fica a boca, transparente). Na pedra escura o sulco sozinho some: o que desenha
// a fenda é a LASCA clara dos dois lados (pedra escura partida mostra o miolo claro), com luz de verdade (o decalque é Lambert). `ember`: as brasas
// perto da boca, num mapa de emissão à parte: acesas enquanto a pedra está rachada (a luz de dentro vazando, como na pedra), apagadas depois (o
// sulco e a lasca ficam para sempre: o altar fica partido)
function crackFrontTextures() {
  const Wd = 96;
  const Hd = 54;
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = Wd;
    c.height = Hd;
    return c;
  };
  const cm = mk();
  const ce = mk();
  const g = cm.getContext('2d')!;
  const ge = ce.getContext('2d')!;
  ge.fillStyle = '#000';
  ge.fillRect(0, 0, Wd, Hd);
  let s = 3301;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // a boca (0,5 m = 32 px) fica de fora: o sulco nasce na borda dela e corre para fora
  const inMouth = (x: number, y: number) => x >= 32 && x < 64 && y >= 11 && y < 43;
  const walk = (x: number, y: number, dx: number, dy: number, n: number, w: number, depth = 0) => {
    for (let i = 0; i < n; i++) {
      const px = Math.round(x);
      const py = Math.round(y);
      if (px < 0 || py < 0 || px >= Wd || py >= Hd) return;
      if (!inMouth(px, py)) {
        // a lasca (antes do sulco: o sulco pinta por cima): embaixo sempre, em cima de vez em quando
        g.fillStyle = '#b8ae9c';
        g.fillRect(px, py + w, w, 1);
        if (i % 3 === 1) g.fillRect(px, py - 1, 1, 1);
        g.fillStyle = i % 3 === 0 ? '#0b0807' : '#18120e';
        g.fillRect(px, py, w, w);
        if (w > 1 && i < 5) {
          ge.fillStyle = i < 2 ? '#ffd27a' : '#c88a38';
          ge.fillRect(px, py, 1, 1);
          ge.fillRect(px + 1, py, 1, 1);
        }
      }
      x += dx + (rnd() - 0.5) * 1.2;
      y += dy + (rnd() - 0.5) * 1.2;
      if (depth < 1 && i === Math.floor(n * 0.55)) walk(x, y, dx * 0.6 + dy * 0.5, dy * 0.6 - dx * 0.5, Math.floor(n * 0.45), 1, depth + 1);
    }
  };
  // das quinas da boca, em diagonal; das bordas, mais curtas (um lado tem mais: a pedra não parte por igual)
  walk(31, 10, -1.0, -0.55, 22, 2);
  walk(64, 10, 0.95, -0.7, 12, 2);
  walk(31, 43, -1.0, 0.45, 15, 2);
  walk(64, 43, 1.0, 0.5, 26, 2);
  walk(48, 10, 0.25, -1, 8, 1);
  walk(64, 26, 1, 0.1, 14, 1);
  walk(31, 30, -1, 0.2, 9, 1);
  const tex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: tex(cm), ember: tex(ce) };
}
// o halo da escrita acesa no chão do nicho (o mesmo do IGUAL da lei no Tribunal), pontilhado: o alphaTest recorta a borda em pixel
function haloTexture() {
  const N = 32;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const r = Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) * 2;
      const k = Math.max(0, 1 - r);
      const o = (y * N + x) * 4;
      img.data[o] = img.data[o + 1] = img.data[o + 2] = 255;
      img.data[o + 3] = Math.round(255 * k * k * (((x * 5 + y * 3) % 4) / 4 < k * 1.6 ? 1 : 0.35));
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return t;
}

export interface AltarEcoOpts {
  x0: number; // a face de dentro da parede da esquerda (o altar sai dela para +x)
  z: number; // o meio do altar
  w: number; // a largura (em z)
  d: number; // quanto sai da parede (em x)
  h: number; // a altura do bloco (o tampo fica em h + 0,1)
  mat: THREE.Material;
  plate: THREE.Vector3; // a placa da porta (local, no chão): para onde o dado olha ao dizer «PLACA»
  // (DESIGN.md §217) O MESMO RITUAL PARA OUTRA FACE: o altar da Troca, no fim do capítulo 3 («Todos Contra Mim», `c3todoscontramim.ts`), usa este
  // altar com as opções abaixo. Sem elas, é o altar do Eco da Balança Grande, como sempre foi.
  linha?: string[]; // a linha da acusação a giz no tampo (padrão: a linha 2)
  antes?: string[][]; // (cap. 4, C4.8) as linhas já lidas, em cima dela, na mesma letra: o tampo guarda as quatro juntas (a de `linha` é a última)
  glifo?: string; // o glifo da face nova, talhado no fundo do nicho (padrão: DE NOVO)
  flag?: Flag; // o marco que libera a face (padrão: `eco`)
  face?: number; // a face nova (padrão: 1, o Eco)
  pensa?: Tx | Tx[] | null; // o pensamento depois de ler a linha (padrão: «Que crime?»; null = nenhum; uma lista = um depois do outro, a virada do cap. 4)
  depois?: string; // o que o dado diz depois do caderno, olhando para `plate` (padrão: PLACA)
  seed?: number; // (as sementes da escrita: outro altar, outra mão)
  // (docs/cap6/textos.md §17.7) O ÚLTIMO ALTAR: o mesmo bloco e os mesmos tempos, e o dado volta igual. Fundo do nicho liso, nenhuma luz, nem fala na volta; `volta` = ele está
  // de novo na mão (o que vem depois é da sala, e é ela que grava o marco `flag`)
  igual?: { volta(): void };
}
export type AltarEcoSt = 'sealed' | 'cracked' | 'pushing' | 'open' | 'ritual' | 'done';
// a linha 2 da acusação (HISTORIA.md, parte C; chapters.ts): o cartão de fecho do capítulo 2 escreve a mesma
export const LINHA2 = ['pena', 'igual', 'crime', 'boato']; // i18n-ok (ids do léxico)

export function makeAltarEco(kit: Kit, ctx: Ctx, o: AltarEcoOpts) {
  const { x0: X0, z: AZ, w: W, d: D, h: H, mat } = o;
  const LINHA = o.linha ?? LINHA2;
  const GLIFO = o.glifo ?? 'denovo'; // i18n-ok (id do léxico)
  const FLAG: Flag = o.flag ?? 'eco';
  const FACE = o.face ?? 1;
  const PENSA = o.pensa === undefined ? T('Que crime?', 'What crime?', '¿Qué crimen?') : o.pensa;
  const DEPOIS = o.depois ?? 'placa'; // i18n-ok (id do léxico)
  const SEED = o.seed ?? 0;
  const IGUAL = o.igual;
  const XF = X0 + D; // a frente do bloco
  const ZA = AZ - W / 2;
  const ZB = AZ + W / 2;
  const OW = 0.5; // a boca do nicho (largura = altura)
  const OY0 = 0.28; // o chão do nicho
  const OY1 = OY0 + OW;
  const MY = (OY0 + OY1) / 2;
  const TOP = H + 0.1; // o tampo (a capa de pedra lavrada)
  const boxes: Box[] = [];
  // (cenógrafo, DESIGN.md §161 «A arte») O CORPO do altar em pedra ESCURA de um bloco só, a pedra das tábuas da Casa (`tabuaMat`): na mesma
  // cantaria da parede ele sumia nela. O tampo, a base e a moldura da boca em pedra lavrada clara (`mat`): o altar do Tribunal (bloco, capa,
  // degrau, a boca no meio, a mesma pedra que racha) com a fala do salão de pesos (o bloco maciço, a pedra escura que a Casa reserva ao que é dela)
  const body = tabuaMat(2791);
  const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material = body) => {
    kit.box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, false);
    boxes.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
  };
  // o bloco (o mesmo volume de antes: d × h × w) com a boca do nicho no meio da frente, e a capa
  B(X0, 0, ZA, XF, OY0, ZB); // embaixo da boca
  B(X0, OY1, ZA, XF, H, ZB); // em cima
  B(X0, OY0, ZA, XF, OY1, AZ - OW / 2); // dos lados
  B(X0, OY0, AZ + OW / 2, XF, OY1, ZB);
  B(X0, H, ZA - 0.06, XF + 0.12, TOP, ZB + 0.06, mat); // a capa
  // a BASE (o degrau do altar do Tribunal) e a MOLDURA embaixo da capa (o perfil: capa, moldura, corpo). A moldura sai só 4 cm e fica 12 cm acima
  // da boca: o raio do olho que passa rente à borda de cima da boca (e vê o DE NOVO no chão do nicho) passa por baixo dela
  B(X0, 0, ZA - 0.07, XF + 0.08, 0.09, ZB + 0.07, mat);
  B(X0, H - 0.05, ZA - 0.03, XF + 0.04, H, ZB + 0.03, mat);
  // a MOLDURA DA BOCA, em pedra clara rente à face (6 mm para fora: o verificador mede a borda de cima da boca; a 6 mm, o DE NOVO continua inteiro
  // de pé): as ombreiras, a verga e a SOLEIRA, que sai 5 cm (o lábio por onde o dado entra). Na pedra escura, a boca se lê de longe como uma porta
  {
    const FW = 0.06;
    const FX0 = XF - 0.006;
    const FX1 = XF + 0.006;
    B(FX0, OY0 - FW, AZ - OW / 2 - FW, FX1, OY1 + FW, AZ - OW / 2, mat);
    B(FX0, OY0 - FW, AZ + OW / 2, FX1, OY1 + FW, AZ + OW / 2 + FW, mat);
    B(FX0, OY1, AZ - OW / 2, FX1, OY1 + FW, AZ + OW / 2, mat);
    B(FX0, OY0 - 0.05, AZ - OW / 2 - FW - 0.02, XF + 0.05, OY0, AZ + OW / 2 + FW + 0.02, mat);
  }
  kit.contact(X0 + (D + 0.08) / 2, AZ, D + 0.7, W + 0.7);
  // o fundo do nicho, escuro (sem luz: a boca se lê sempre como um buraco; o dado lá dentro tem brilho próprio), e o forro de dentro. (cenógrafo)
  // Os dois esquentam com a luz de dentro (`glow`): na cena, o nicho inteiro acende, não só a escrita; depois fica uma brasa
  const backM = new THREE.MeshBasicMaterial({ color: 0x07060a });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(OW, OW), backM);
  back.position.set(X0 + 0.1, MY, AZ);
  back.rotation.y = Math.PI / 2;
  kit.group.add(back);
  const inner = new THREE.MeshBasicMaterial({ color: 0x0f0d13 });
  const IN_C0 = new THREE.Color(0x0f0d13);
  const IN_C1 = new THREE.Color(0x5a3414);
  const BACK_C0 = new THREE.Color(0x07060a);
  const BACK_C1 = new THREE.Color(0x3a210c);
  const IN = D - 0.1;
  for (const [y, z, ry, rx, w, h] of [
    [MY, AZ - OW / 2 + 0.002, 0, 0, IN, OW], // (os lados: planos em x-y, virados para dentro)
    [MY, AZ + OW / 2 - 0.002, Math.PI, 0, IN, OW],
    [OY1 - 0.002, AZ, 0, Math.PI / 2, IN, OW], // (o teto e o chão)
    [OY0 + 0.002, AZ, 0, -Math.PI / 2, IN, OW],
  ] as [number, number, number, number, number, number][]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), inner);
    m.position.set(X0 + 0.1 + IN / 2, y, z);
    m.rotation.set(rx, ry, 0);
    kit.group.add(m);
  }

  // A LINHA 2 DA ACUSAÇÃO, a giz, no TAMPO (deitada, o alto das letras para o lado da parede; quem está na frente lê da esquerda para a direita)
  const lineG = new THREE.Group();
  lineG.position.set(X0 + D / 2 + 0.06, TOP + 0.003, AZ);
  lineG.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ');
  kit.group.add(lineG);
  // (cap. 4: com as linhas de antes, as letras diminuem e as linhas se empilham do lado da parede para o de quem lê)
  const ANTES = o.antes ?? [];
  const PASSO_L = 0.215;
  const meioL = (i: number) => (i - ANTES.length / 2) * PASSO_L; // (0..n: a última é a `linha`)
  if (ANTES.length) lineG.position.x += meioL(ANTES.length);
  const deAntes = ANTES.map((words, i) => {
    const g = new THREE.Group();
    g.position.set(X0 + D / 2 + 0.06 + meioL(i), TOP + 0.003, AZ);
    g.rotation.copy(lineG.rotation);
    kit.group.add(g);
    const ins = makeInscription(g, { words, x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.16, age: 0.08, seed: 2791 + SEED + i * 7, hidden: true, chalk: true }, []);
    ins.center.set(g.position.x, TOP + 0.01, AZ);
    ins.normal.set(1, 0, 0);
    ins.chalk = true;
    kit.inscriptions.push(ins);
    return ins;
  });
  const line = makeInscription(lineG, { words: LINHA, x: 0, y: 0, z: 0, nx: 0, nz: 1, size: ANTES.length ? 0.16 : 0.2, age: 0.08, seed: 2771 + SEED, hidden: true, chalk: true }, []);
  line.center.set(lineG.position.x, TOP + 0.01, AZ);
  line.normal.set(1, 0, 0);
  line.chalk = true;
  kit.inscriptions.push(line);
  const showLine = (on: boolean) => {
    for (const l of [...deAntes, line]) {
      if (on) l.reveal();
      else {
        l.hidden = true;
        l.panels.forEach((_, i) => l.setReveal(i, 0));
      }
    }
  };
  // O DE NOVO talhado no FUNDO do nicho, deitado no chão dele, na metade da frente (escondido até a pedra abrir: atrás dela, a leitura o pegaria pela
  // pedra); acende na cena. (Na parede de trás ele não se via de pé: a borda de cima da boca o tapa para quem está a menos de ~3,6 m)
  const DNX = X0 + 0.74;
  const dnG = new THREE.Group();
  dnG.position.set(DNX, OY0 + 0.004, AZ);
  dnG.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ');
  kit.group.add(dnG);
  const denovo = makeInscription(dnG, { words: [GLIFO], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.22, age: 0.1, seed: 2781 + SEED, hidden: true, frame: true }, []);
  denovo.center.set(DNX, OY0 + 0.01, AZ);
  denovo.normal.set(0, 1, 0);
  kit.inscriptions.push(denovo);
  // (cenógrafo) o HALO do DE NOVO aceso, no chão do nicho, embaixo do glifo (aditivo, o ouro da escrita da Casa): acende com ele, na cena, e fica
  const haloM = new THREE.MeshBasicMaterial({ map: haloTexture(), color: 0xffa838, transparent: true, opacity: 0, alphaTest: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), haloM);
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(DNX, OY0 + 0.003, AZ);
  halo.visible = false;
  halo.userData.noCollide = true;
  kit.group.add(halo);
  const showDenovo = (on: boolean, fire: number) => {
    if (IGUAL) on = false; // (o fundo é liso)
    if (on) denovo.reveal();
    else {
      denovo.hidden = true;
      denovo.panels.forEach((_, i) => denovo.setReveal(i, 0));
    }
    denovo.panels.forEach((p) => p.id && (p.fire = fire));
  };

  // A PEDRA que tampa a boca (o grupo gira: a espessura fica em x)
  const slab = new THREE.Group();
  slab.rotation.y = Math.PI / 2;
  // (a pedra é um pedaço do corpo: a mesma pedra escura, com a textura em metros, como a dele)
  const slabGeo = new THREE.BoxGeometry(OW - 0.02, OW - 0.02, 0.08);
  worldBoxUV(slabGeo, 0, MY, AZ);
  slab.add(new THREE.Mesh(slabGeo, body));
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(OW - 0.04, OW - 0.04), new THREE.MeshBasicMaterial({ map: crackTexture(), transparent: true, alphaTest: 0.4, depthWrite: false }));
  crack.position.z = 0.041;
  crack.visible = false;
  slab.add(crack);
  kit.group.add(slab);
  const SLAB_X = XF - 0.04;
  const SLAB_IN = XF - 0.1;
  const SLAB_DOWN = OY0 - OW / 2 - 0.02; // escondida dentro do bloco
  const slabBox: Box = { min: new THREE.Vector3(), max: new THREE.Vector3() };
  boxes.push(slabBox);
  const setSlab = (x: number, y: number) => {
    slab.position.set(x, y, AZ);
    slabBox.min.set(x - 0.04, y - OW / 2 + 0.01, AZ - OW / 2 + 0.01);
    slabBox.max.set(x + 0.04, y + OW / 2 - 0.01, AZ + OW / 2 - 0.01);
  };
  setSlab(SLAB_X, MY);

  // as FRESTAS de luz em volta da pedra (só brilham na cena) e a luz que vaza do nicho
  const seamMat = new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const seams = new THREE.Group();
  const TS = 0.028;
  for (const [x, y, w, h] of [
    [0, OW / 2, OW + TS, TS],
    [0, -OW / 2, OW + TS, TS],
    [-OW / 2, 0, TS, OW],
    [OW / 2, 0, TS, OW],
  ]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), seamMat);
    m.position.set(x, y, 0);
    seams.add(m);
  }
  seams.position.set(XF + 0.009, MY, AZ); // (na frente da moldura da boca, que fica 6 mm para fora)
  seams.rotation.y = Math.PI / 2;
  seams.renderOrder = 4;
  kit.group.add(seams);
  const glowLight = kit.light(X0 + 0.2, OY0 + 0.14, AZ, 0xffc070, 0);
  // (cenógrafo) a rachadura que passa da pedra para a face do bloco (quente com a pedra rachada, fria depois: o altar fica partido) e a luz de dentro
  // que vaza para o chão na frente da boca (uma poça aditiva; só existe enquanto há luz lá dentro)
  const CF = crackFrontTextures();
  const crackFrontM = new THREE.MeshLambertMaterial({ map: CF.map, emissiveMap: CF.ember, emissive: 0x000000, transparent: true, alphaTest: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const crackFront = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.84), crackFrontM);
  crackFront.position.set(XF + 0.008, MY, AZ);
  crackFront.rotation.y = Math.PI / 2;
  crackFront.renderOrder = 3;
  crackFront.visible = false;
  crackFront.userData.noCollide = true;
  kit.group.add(crackFront);
  const poolM = kit.lightPool(XF + 0.68, AZ, 0.6, 0, 0xffb060);
  const pool = kit.group.children[kit.group.children.length - 1];
  pool.visible = false;
  pool.userData.noCollide = true;

  // pó que cai da pedra (quando racha, quando é empurrada, quando fecha)
  const N = 40;
  const dustPos = new Float32Array(N * 3);
  const dustV = new Float32Array(N * 3);
  const dustLife = new Float32Array(N);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xb8ab98, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  kit.group.add(dust);
  let dustT = 0;
  const puff = (n = N) => {
    for (let i = 0; i < Math.min(N, n); i++) {
      dustPos[i * 3] = XF + 0.02;
      dustPos[i * 3 + 1] = OY0 + Math.random() * OW;
      dustPos[i * 3 + 2] = AZ + (Math.random() - 0.5) * OW;
      dustV[i * 3] = 0.15 + Math.random() * 0.45;
      dustV[i * 3 + 1] = Math.random() * 0.3;
      dustV[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      dustLife[i] = 0.8 + Math.random() * 0.8;
    }
    dustT = 1.6;
  };

  // ── o estado ── (o mesmo do Tribunal) sealed · cracked · pushing · open · ritual · done
  let st: AltarEcoSt = 'sealed';
  let crackIn = -1;
  let k = 0;
  let shake = 0;
  let slabK = 0;
  let slabTo = 0;
  let glow = 0;
  let glowTo = 0;
  let talked = false;
  let readyAt = 0;
  let pensar = false; // a linha 2 foi revelada AGORA (não num jogo carregado): o «Que crime?» espera a leitura
  let pensou = false;
  // (a virada do cap. 4, dois pensamentos em seguida) o dado só entra depois deles: quem não olha a linha espera no máximo 12 s
  let virada = Array.isArray(PENSA) ? -1 : Infinity; // -1 = por dizer; > 0 = desde quando pode
  // a face nova e o caderno (§149): talk · wait · open · idle; e a placa: `plateCall` sobe a placa da sala (a 1ª vez) e o dado a mostra
  let call: 'idle' | 'talk' | 'wait' | 'open' = 'idle';
  let callT = 0;
  let nudge = -1;
  let placaDita = false;
  let plateDone = () => false; // (a sala diz quando a placa já abriu a porta: o dado para de olhar)
  const NICHE_AT = new THREE.Vector3(X0 + 0.1 + 0.24, OY0 + 0.22 + 0.01, AZ);
  const STONE_AT = new THREE.Vector3(XF, MY, AZ);
  const sayPlate = (delay: number) => {
    call = 'idle';
    placaDita = true;
    ctx.dieTalk([{ glyphs: [DEPOIS] }], { delay });
    ctx.dieLook(o.plate, 4);
    if (ctx.here()) ctx.lookAt(o.plate.clone().setY(0.4), 1.2);
    nudge = 22;
  };

  const toDone = () => {
    st = 'done';
    slabK = slabTo = 0;
    glow = glowTo = IGUAL ? 0 : 0.18; // fica uma brasa de luz lá dentro
    crack.visible = false;
    showLine(true);
    showDenovo(true, 1);
  };
  const toCracked = () => {
    st = 'cracked';
    crack.visible = true;
    glowTo = 0.4; // as frestas soltam um fio de luz: a pedra se vê do outro lado da sala
  };
  const toSealed = () => {
    st = 'sealed';
    crackIn = -1;
    k = shake = 0;
    slabK = slabTo = 0;
    glow = glowTo = 0;
    crack.visible = false;
    talked = false;
    readyAt = 0;
    pensar = pensou = false;
    call = 'idle';
    nudge = -1;
    placaDita = false;
    showLine(false);
    showDenovo(false, 0);
  };
  // `solved`: a balança já foi aceita (num jogo carregado: o `skip` da sala). Com o Eco já ganho, o altar está aberto e vazio
  const begin = (solved: boolean) => {
    toSealed();
    if (ctx.flag(FLAG)) {
      toDone();
      placaDita = true; // (jogo carregado com o Eco: nada de fala nem de caderno; a placa já está em cima)
    } else if (solved) toCracked();
  };

  const push: Interactable = {
    pos: new THREE.Vector3(XF + 0.3, MY, AZ),
    r: 1.7,
    label: T('Empurrar a pedra', 'Push the stone', 'Empujar la piedra'),
    enabled: () => st === 'cracked',
    use() {
      st = 'pushing';
      k = 0;
      glowTo = 0;
      ctx.sfx('altarPush');
      ctx.dieReact('perk');
      puff(24);
    },
  };
  // (com o dado fora da mão, o rótulo não aparece e E/AGIR o recolhe, como em todo lugar; a sala não tem legenda)
  const put: Interactable = {
    pos: new THREE.Vector3(XF + 0.3, MY, AZ),
    r: 1.7,
    label: T('Pôr o dado', 'Place the die', 'Poner el dado'),
    enabled: () => st === 'open' && performance.now() >= readyAt && (!pensar || virada === Infinity || (virada >= 0 && performance.now() >= virada) || performance.now() > readyAt + 12000) && ctx.die.state === 'hand' && ctx.have().die,
    use() {
      ctx.altar({
        at: NICHE_AT,
        n: new THREE.Vector3(1, 0, 0),
        flag: FLAG,
        face: FACE,
        igual: !!IGUAL,
        onPhase(p) {
          if (p === 'in') {
            st = 'ritual';
            pensar = false; // (pôs o dado antes de o pensamento vir: ele não vem depois, em cima da fala do dado)
          }
          else if (p === 'shut') slabTo = 1;
          else if (IGUAL && (p === 'glow' || p === 'out')) return;
          else if (p === 'glow') {
            glowTo = 1;
            shake = 1.4;
            puff(16);
            ctx.seen(GLIFO); // (o glifo da face: §147; o marco `eco` já liberou a face neste instante)
          } else if (p === 'open') {
            slabTo = 0;
            glowTo = IGUAL ? 0 : 0.5;
            ctx.lookAt(STONE_AT, 0.8);
          } else if (p === 'done') {
            toDone();
            if (IGUAL) return IGUAL.volta();
            // o dado comemora a face nova e pede o caderno, como no Tribunal (§149); quando o balão termina, o botão do caderno pulsa
            call = 'talk';
            const ms = ctx.dieTalk([{ glyphs: [GLIFO], joy: true }, { glyphs: [GLIFO] }, { glyphs: ['voce', 'abrir', 'livro'], pic: 'abrir' }], { delay: 0.4, quiet: true });
            window.setTimeout(() => {
              if (call !== 'talk') return;
              diary.setNewFace(FACE);
              call = 'wait';
              callT = 0;
            }, ms + 400);
          }
        },
      });
    },
  };

  const update = (dt: number, solved: boolean) => {
    // a Casa aceitou a balança: um instante depois (a frase da porta acendendo), a pedra racha e a câmera vira para ela
    if (st === 'sealed' && solved) {
      if (crackIn < 0) crackIn = 2.0;
      crackIn -= dt;
      if (crackIn <= 0) {
        toCracked();
        shake = 0.7;
        puff();
        ctx.sfx('altarCrack');
        ctx.dieReact('perk');
        if (ctx.here()) ctx.lookAt(STONE_AT, 1.1);
        ctx.dieLook(STONE_AT, 4);
      }
    }
    if (st === 'pushing') {
      k += dt;
      const a = Math.min(1, k / 0.45);
      const b = Math.max(0, Math.min(1, (k - 0.45) / 0.8));
      setSlab(SLAB_X + (SLAB_IN - SLAB_X) * a, MY + (SLAB_DOWN - MY) * b * b);
      if (k > 1.3) {
        st = 'open';
        crack.visible = false;
        showLine(true);
        showDenovo(true, 0);
        pensar = true;
        if (!talked) {
          talked = true;
          readyAt = performance.now() + 300 + ctx.dieTalk([{ glyphs: ['eu', 'dentro'] }, { glyphs: ['voce', 'esperar'] }], { delay: 0.3 }) - LINGER_MS + 600;
          ctx.dieLook(NICHE_AT, 4);
        }
      }
    } else if (st === 'sealed' || st === 'cracked') {
      setSlab(SLAB_X, MY);
    } else {
      slabK += (slabTo - slabK) * Math.min(1, dt * (slabTo > slabK ? 5 : 4));
      const e = slabK * slabK * (3 - 2 * slabK);
      setSlab(SLAB_IN, SLAB_DOWN + (MY - SLAB_DOWN) * e);
      if (slabTo === 1 && slabK > 0.96 && dustT <= 0) puff(18);
    }
    slab.visible = !(st === 'open' || st === 'done') || slabK > 0.02;
    if (shake > 0) {
      shake = Math.max(0, shake - dt);
      slab.position.z += (Math.random() - 0.5) * 0.008 * Math.min(1, shake * 2);
      slab.position.y += (Math.random() - 0.5) * 0.006 * Math.min(1, shake * 2);
    }
    // a luz: as frestas, a luz que vaza e o DE NOVO do fundo (acende com a luz de dentro, na cena, e fica aceso)
    glow += (glowTo - glow) * Math.min(1, dt * (glowTo > glow ? 2.2 : 1.2));
    const closed = slabK > 0.9 && st === 'ritual';
    seamMat.opacity = (st === 'cracked' ? 0.8 : closed ? 1 : 0.25) * glow * (0.85 + 0.15 * Math.sin(performance.now() / 90));
    glowLight.intensity = glow * 9;
    if (st === 'ritual' && glowTo === 1) denovo.panels.forEach((p) => p.id && (p.fire = Math.max(p.fire ?? 0, Math.min(1, glow * 1.3))));
    // (cenógrafo) o nicho esquenta com a luz de dentro; o halo segue o fogo do DE NOVO; a poça no chão só com a boca aberta e luz lá dentro; a
    // rachadura da face aparece com a da pedra, quente enquanto ela está rachada e fria depois
    const gk = Math.min(1, glow);
    inner.color.copy(IN_C0).lerp(IN_C1, gk);
    backM.color.copy(BACK_C0).lerp(BACK_C1, gk);
    const dnFire = denovo.hidden ? 0 : (denovo.panels.find((p) => p.id)?.fire ?? 0);
    haloM.opacity = 0.55 * dnFire * (0.75 + 0.25 * gk);
    halo.visible = haloM.opacity > 0.01;
    const mouthOpen = st === 'open' || st === 'done' || (st === 'ritual' && slabK < 0.6);
    poolM.opacity = 0.16 * gk; // (um vazamento: forte, o pontilhado da poça virava um xadrez vermelho na frente da base)
    pool.visible = mouthOpen && poolM.opacity > 0.01;
    crackFront.visible = st !== 'sealed';
    crackFrontM.emissive.setScalar(st === 'cracked' || st === 'pushing' ? 1 : 0);
    // o pó
    if (dustT > 0) {
      dustT -= dt;
      for (let i = 0; i < N; i++) {
        if (dustLife[i] <= 0) {
          dustPos[i * 3 + 1] = -9;
          continue;
        }
        dustLife[i] -= dt;
        dustV[i * 3 + 1] -= 0.9 * dt;
        dustPos[i * 3] += dustV[i * 3] * dt;
        dustPos[i * 3 + 1] = Math.max(0.02, dustPos[i * 3 + 1] + dustV[i * 3 + 1] * dt);
        dustPos[i * 3 + 2] += dustV[i * 3 + 2] * dt;
      }
      dustGeo.attributes.position.needsUpdate = true;
      dustMat.opacity = Math.min(0.8, dustT);
    } else dustMat.opacity = 0;
    // «Que crime?» (textos.md §5): a linha 2 lida, uma vez, sem travar, fora da cena e depois de o dado terminar de falar
    if (pensar && !pensou && line.read && st !== 'ritual' && !ctx.paused() && performance.now() > readyAt + 400) {
      pensou = true;
      if (PENSA) ctx.say((Array.isArray(PENSA) ? PENSA : [PENSA]).map((text) => ({ who: 'thought' as const, text })), { block: false, onEnd: () => (virada = 0) });
    }
    // o caderno (§149): abriu na face nova → ao guardar, a PLACA; não abriu em ~10 s → a PLACA assim mesmo, uma vez só
    if (call === 'wait') {
      if (!diaryStore.get().newFace) call = 'open';
      else if (!ui.diaryOpen() && !ctx.paused() && (callT += dt) > 10) sayPlate(0);
    } else if (call === 'open' && !ui.diaryOpen() && !ctx.paused()) sayPlate(0.4);
    // o jogador demorou para usar a placa: o dado olha para ela de novo
    if (st === 'done' && placaDita && nudge > 0 && !ctx.paused() && !plateDone()) {
      nudge -= dt;
      if (nudge <= 0) {
        ctx.dieLook(o.plate, 3);
        nudge = 25;
      }
    }
  };

  return {
    boxes,
    rects: [[X0 - 0.1, ZA - 0.14, XF + 0.2, ZB + 0.14]] as Rect[],
    interactables: [push, put],
    update,
    begin,
    state: () => st,
    done: () => st === 'done',
    // a placa da porta pode subir: o dado já disse «PLACA» (ou o jogo carregou com o Eco)
    placa: () => placaDita,
    onPlateDone(f: () => boolean) {
      plateDone = f;
    },
    // (testes) o estado e os lugares
    debug: () => ({ st, slabK: +slabK.toFixed(2), glow: +glow.toFixed(2), linha: !line.hidden, lida: line.read, denovo: !denovo.hidden, fogo: denovo.panels.find((p) => p.id)?.fire ?? 0, call, placa: placaDita, pensou }),
    stoneAt: STONE_AT,
    lineAt: line.center,
    crack: () => st === 'sealed' && toCracked(),
  };
}
