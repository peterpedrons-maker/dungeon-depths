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
import { Kit } from '../kit';
import { makeInscription } from '../inscription';
import { LINGER_MS } from '../../story/writing';
import type { Box, Ctx, Interactable, Rect } from '../types';
import { T } from '../../i18n';
import { diary, diaryStore } from '../../story/diary';
import { ui } from '../../story/ui';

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

export interface AltarEcoOpts {
  x0: number; // a face de dentro da parede da esquerda (o altar sai dela para +x)
  z: number; // o meio do altar
  w: number; // a largura (em z)
  d: number; // quanto sai da parede (em x)
  h: number; // a altura do bloco (o tampo fica em h + 0,1)
  mat: THREE.Material;
  plate: THREE.Vector3; // a placa da porta (local, no chão): para onde o dado olha ao dizer «PLACA»
}
export type AltarEcoSt = 'sealed' | 'cracked' | 'pushing' | 'open' | 'ritual' | 'done';
// a linha 2 da acusação (HISTORIA.md, parte C; chapters.ts): o cartão de fecho do capítulo 2 escreve a mesma
export const LINHA2 = ['pena', 'igual', 'crime', 'boato']; // i18n-ok (ids do léxico)

export function makeAltarEco(kit: Kit, ctx: Ctx, o: AltarEcoOpts) {
  const { x0: X0, z: AZ, w: W, d: D, h: H, mat } = o;
  const XF = X0 + D; // a frente do bloco
  const ZA = AZ - W / 2;
  const ZB = AZ + W / 2;
  const OW = 0.5; // a boca do nicho (largura = altura)
  const OY0 = 0.28; // o chão do nicho
  const OY1 = OY0 + OW;
  const MY = (OY0 + OY1) / 2;
  const TOP = H + 0.1; // o tampo (a capa de pedra lavrada)
  const boxes: Box[] = [];
  const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    kit.box(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, false);
    boxes.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
  };
  // o bloco (o mesmo volume de antes: d × h × w) com a boca do nicho no meio da frente, e a capa
  B(X0, 0, ZA, XF, OY0, ZB); // embaixo da boca
  B(X0, OY1, ZA, XF, H, ZB); // em cima
  B(X0, OY0, ZA, XF, OY1, AZ - OW / 2); // dos lados
  B(X0, OY0, AZ + OW / 2, XF, OY1, ZB);
  B(X0, H, ZA - 0.06, XF + 0.12, TOP, ZB + 0.06); // a capa
  // o fundo do nicho, escuro (sem luz: a boca se lê sempre como um buraco; o dado lá dentro tem brilho próprio), e o forro de dentro
  const back = new THREE.Mesh(new THREE.PlaneGeometry(OW, OW), new THREE.MeshBasicMaterial({ color: 0x07060a }));
  back.position.set(X0 + 0.1, MY, AZ);
  back.rotation.y = Math.PI / 2;
  kit.group.add(back);
  const inner = new THREE.MeshBasicMaterial({ color: 0x0f0d13 });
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
  const line = makeInscription(lineG, { words: LINHA2, x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.2, age: 0.08, seed: 2771, hidden: true, chalk: true }, []);
  line.center.set(X0 + D / 2 + 0.06, TOP + 0.01, AZ);
  line.normal.set(1, 0, 0);
  line.chalk = true;
  kit.inscriptions.push(line);
  const showLine = (on: boolean) => {
    if (on) line.reveal();
    else {
      line.hidden = true;
      line.panels.forEach((_, i) => line.setReveal(i, 0));
    }
  };
  // O DE NOVO talhado no FUNDO do nicho, deitado no chão dele, na metade da frente (escondido até a pedra abrir: atrás dela, a leitura o pegaria pela
  // pedra); acende na cena. (Na parede de trás ele não se via de pé: a borda de cima da boca o tapa para quem está a menos de ~3,6 m)
  const DNX = X0 + 0.74;
  const dnG = new THREE.Group();
  dnG.position.set(DNX, OY0 + 0.004, AZ);
  dnG.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ');
  kit.group.add(dnG);
  const denovo = makeInscription(dnG, { words: ['denovo'], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.22, age: 0.1, seed: 2781, hidden: true, frame: true }, []);
  denovo.center.set(DNX, OY0 + 0.01, AZ);
  denovo.normal.set(0, 1, 0);
  kit.inscriptions.push(denovo);
  const showDenovo = (on: boolean, fire: number) => {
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
  slab.add(new THREE.Mesh(new THREE.BoxGeometry(OW - 0.02, OW - 0.02, 0.08), mat));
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
  seams.position.set(XF + 0.003, MY, AZ);
  seams.rotation.y = Math.PI / 2;
  seams.renderOrder = 4;
  kit.group.add(seams);
  const glowLight = kit.light(X0 + 0.2, OY0 + 0.14, AZ, 0xffc070, 0);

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
    ctx.dieTalk([{ glyphs: ['placa'] }], { delay });
    ctx.dieLook(o.plate, 4);
    if (ctx.here()) ctx.lookAt(o.plate.clone().setY(0.4), 1.2);
    nudge = 22;
  };

  const toDone = () => {
    st = 'done';
    slabK = slabTo = 0;
    glow = glowTo = 0.18; // fica uma brasa de luz lá dentro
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
    if (ctx.flag('eco')) {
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
    enabled: () => st === 'open' && performance.now() >= readyAt && ctx.die.state === 'hand' && ctx.have().die,
    use() {
      ctx.altar({
        at: NICHE_AT,
        n: new THREE.Vector3(1, 0, 0),
        flag: 'eco',
        face: 1,
        onPhase(p) {
          if (p === 'in') {
            st = 'ritual';
            pensar = false; // (pôs o dado antes de o pensamento vir: ele não vem depois, em cima da fala do dado)
          }
          else if (p === 'shut') slabTo = 1;
          else if (p === 'glow') {
            glowTo = 1;
            shake = 1.4;
            puff(16);
            ctx.seen('denovo'); // (o glifo da face: §147; o marco `eco` já liberou a face neste instante)
          } else if (p === 'open') {
            slabTo = 0;
            glowTo = 0.5;
            ctx.lookAt(STONE_AT, 0.8);
          } else if (p === 'done') {
            toDone();
            // o dado comemora a face nova e pede o caderno, como no Tribunal (§149); quando o balão termina, o botão do caderno pulsa
            call = 'talk';
            const ms = ctx.dieTalk([{ glyphs: ['denovo'], joy: true }, { glyphs: ['denovo'] }, { glyphs: ['voce', 'abrir', 'livro'], pic: 'abrir' }], { delay: 0.4, quiet: true });
            window.setTimeout(() => {
              if (call !== 'talk') return;
              diary.setNewFace(1);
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
      ctx.say([{ who: 'thought', text: T('Que crime?', 'What crime?', '¿Qué crimen?') }], { block: false });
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
