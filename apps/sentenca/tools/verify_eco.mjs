// Verifica O MOTOR DO ECO (a face 1, DE NOVO; DESIGN.md §192; src/scene/engine/eco.ts). Uso: node tools/verify_eco.mjs
// Node puro, sem servidor: LÊ o código do motor e das salas e confere as regras como estão escritas no topo de eco.ts:
//   1. nasce só do RECOLHER PEDIDO PELO JOGADOR (E, AGIR, o botão de posicionar, a lousa-painel), com o dado PARADO, a face DE NOVO na mão e a sala
//      ecoando; o recolher automático, a queda, a recusa, a passagem e o dado dado na mão (giveDie) nunca fazem eco;
//   2. faz o que o dado fazia: as placas (pesoFisica.ts) contam o eco do Peso e os braseiros de vigília (rooms/c3kit.ts) o eco do Fogo; o eco do
//      DE NOVO não pesa nem acende;
//   3. um por vez: o eco novo desfaz o velho, sempre (no mundo inteiro);
//   4. a recusa da Casa e o recomeçar da sala levam o eco junto; o eco não é salvo;
//   5. só as salas do capítulo 3 em diante (e as salas de teste do Deslizar e do Atravessar) ecoam (`eco: true`: c3*, c4*...), e toda sala que ecoa limpa o eco no `reset()`;
// e roda o modelo das regras (a mesma conta do motor, em JS puro) numa bateria de seqüências, conferindo o que a sala vê.
import { readdirSync, readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const ECO = src('engine/eco.ts');
const DIE = src('engine/die.ts');
const INPUT = src('engine/input.ts');
const PAINEL = src('engine/painel.ts');
const FRAME = src('engine/frame.ts');
const ROOMCTX = src('engine/roomctx.ts');
const PASSAGE = src('engine/passage.ts');
const SCENE = src('scene.ts');
const TYPES = src('types.ts');
const PESO = src('pesoFisica.ts');
const C3KIT = src('rooms/c3kit.ts');
const ROOMS = readdirSync(new URL('../src/scene/rooms/', import.meta.url)).filter((f) => f.endsWith('.ts'));

console.log('1. Quando o eco nasce');
const birth = ECO.slice(ECO.indexOf('export function ecoAoRecolher'), ECO.indexOf('export function ecoEm'));
check(/cx\.hasDie/.test(birth) && /cx\.dieState !== 'rest'/.test(birth) && /cx\.face !== ECO_FACE/.test(birth) && /room\?\.eco/.test(birth), 'nasce só com o dado na posse do jogador, PARADO (nem em voo, nem voltando, nem sendo posto), com a face DE NOVO na mão e numa sala que ecoa');
check(/export const ECO_FACE = 1;/.test(ECO), 'a face do eco é a 1 (o DE NOVO)');
check(/face: cx\.thrownFace/.test(birth) && /pos: cx\.dieP\.clone\(\)/.test(birth), 'o eco guarda a face que o dado tinha LÁ FORA (não a da mão) e o ponto dele, na sala dele');
// os recolher do jogador: todos passam pelo eco antes; os outros, nunca
const before = (code, anchor) => {
  const i = code.indexOf(anchor);
  return i >= 0 && /ecoAoRecolher\(\)/.test(code.slice(Math.max(0, i - 220), i));
};
const actBody = DIE.slice(DIE.indexOf('const action = () => {'), DIE.indexOf('const selectFace'));
const placeBody = DIE.slice(DIE.indexOf('const place = () => {'), DIE.indexOf('const action = () => {'));
check(/ecoAoRecolher\(\);\s*recall\(\);/.test(actBody), 'AGIR (clique, espaço, o botão do celular) com o dado lá fora: o eco antes de recolher');
check(/ecoAoRecolher\(\);\s*recall\(\);/.test(placeBody), 'o botão de posicionar (G) com o dado lá fora: o eco antes de recolher');
check(/ecoAoRecolher\(\);[^\n]*\n\s*cx\.recall\(\);/.test(INPUT), 'a tecla E com o dado lá fora: o eco antes de recolher');
check(/ecoAoRecolher\(\);[^\n]*\n\s*cx\.recall\(\);/.test(PAINEL), 'a lousa-painel (o toque que recolhe): o eco antes de recolher');
check(!/ecoAoRecolher/.test(FRAME) && /restReturn > 1\.8\) recall\(\)/.test(FRAME), 'o recolher AUTOMÁTICO (o dado parado à toa volta sozinho em 1,8 s) não faz eco');
check(!/ecoAoRecolher/.test(PASSAGE) && !/ecoAoRecolher/.test(ROOMCTX), 'a passagem entre capítulos, o giveDie, a queda (toEntrance) e a recusa não fazem eco');
const callers = [DIE, INPUT, PAINEL, FRAME, ROOMCTX, PASSAGE, SCENE].join('\n').match(/ecoAoRecolher\(\)/g) ?? [];
check(callers.length === 4, `o eco é chamado em exatamente quatro lugares (os quatro recolher do jogador): ${callers.length}`);
check(/initEco\(cx\)/.test(SCENE), 'o motor liga o eco ao montar a cena (scene.ts)');

console.log('\n2. O que o eco faz');
check(/eco: \{\s*readonly here: boolean;\s*readonly face: number;\s*readonly pos: THREE\.Vector3;\s*clear\(\): void;/.test(TYPES), 'a sala vê o eco em ctx.eco (está aqui?, a face, o ponto da sala) e pode limpá-lo');
check(/get here\(\) \{\s*return ecoEm\(idx\)\.here;/.test(ROOMCTX) && /clear: \(\) => ecoLimpar\(idx\)/.test(ROOMCTX), 'o ctx.eco de cada sala só diz «aqui» para o eco da própria sala');
check(/e\.here && e\.face === 2 && Math\.abs\(e\.pos\.x - o\.x\) < half \+ 0\.05 && Math\.abs\(e\.pos\.z - o\.z\) < half \+ 0\.05/.test(PESO) && /const heavy = \(here && ctx\.die\.face === 2\) \|\| eco \|\| !!o\.load\?\.\(\);/.test(PESO), 'a PLACA: o eco do Peso parado nela pesa como o dado (e só o do Peso)');
check(/ctx\.eco\.here && ctx\.eco\.face === 3 && inBowl\(ctx\.eco\.pos\)/.test(C3KIT), 'o BRASEIRO DE VIGÍLIA: o eco do Fogo na cesta mantém o fogo (e só o do Fogo)');
check(!/eco/.test(PESO.slice(PESO.indexOf('holds: () =>'), PESO.indexOf('holds: () =>') + 40)), 'o eco não «segura o dado» (holds): o dado de verdade é que não volta sozinho');
check(/userData\.noCollide = true/.test(ECO) && !/boxes|rects/.test(ECO), 'o eco não é sólido (nem caixa para o dado, nem obstáculo para o jogador)');

console.log('\n3. Um por vez');
check(/desfaz\(\);\s*const t = fxClock\.value;\s*now = \{/.test(birth), 'antes de nascer, o eco velho se desfaz (o que ele segurava solta no mesmo quadro)');
check(/^let now: EcoNow \| null = null;/m.test(ECO), 'há um eco só no mundo inteiro (uma variável, não uma lista)');

console.log('\n4. Quanto dura');
check(/ecoLimpar\(idx\); \/\/ \(§192/.test(ROOMCTX) && ROOMCTX.indexOf('ecoLimpar(idx);') < ROOMCTX.indexOf('if (r.recomecar) r.recomecar();'), 'a recusa da Casa leva o eco da sala, antes de ela recomeçar');
check(!/eco/i.test(src('engine/save.ts')), 'o eco não é salvo (engine/save.ts não fala dele)');
check(!/setTimeout|setInterval|dur\b|duração/.test(birth), 'o eco não tem tempo marcado (dura até o próximo, ou até a sala recomeçar)');

console.log('\n5. Onde se ecoa');
const ecoRooms = ROOMS.filter((f) => /\beco: true,/.test(src(`rooms/${f}`)));
check(ecoRooms.length >= 2 && ecoRooms.every((f) => /^c[3-7]/.test(f) || f === 'entaolab.ts' || f === 'naolab.ts'), `só as salas do capítulo 3 em diante (e as salas de teste do Deslizar e do Atravessar) ecoam (as dos capítulos 1 e 2 não foram feitas para o eco): ${ecoRooms.join(', ')}`);
for (const f of ecoRooms) check(/reset\(\) \{[^}]*ctx\.eco\.clear\(\);/.test(src(`rooms/${f}`)), `${f}: o recomeçar da sala (a tecla R, o jogo novo) leva o eco junto`);

console.log('\n6. O modelo das regras (a conta do motor, em JS puro)');
// o mundo: salas (com `eco`), o dado (na mão ou parado num ponto, com a face de fora), a face da mão e o eco
const world = (ecoRoom) => {
  const w = { die: { state: 'hand', room: -1, face: 3, at: null }, hand: 3, eco: null, born: 0 };
  const rooms = [{ eco: false }, { eco: ecoRoom }, { eco: ecoRoom }];
  const recolherDoJogador = () => {
    if (w.die.state === 'rest' && w.hand === 1 && rooms[w.die.room].eco) {
      w.eco = { room: w.die.room, face: w.die.face, at: w.die.at };
      w.born++;
    }
    w.die = { state: 'hand', room: -1, face: w.die.face, at: null };
  };
  const recolherAutomatico = () => (w.die = { state: 'hand', room: -1, face: w.die.face, at: null });
  const por = (room, at) => (w.die = { state: 'rest', room, face: w.hand, at });
  const vê = (room, at) => ({
    pesa: (w.die.state === 'rest' && w.die.room === room && w.die.at === at && w.die.face === 2) || (w.eco?.room === room && w.eco.at === at && w.eco.face === 2),
    arde: (w.die.state === 'rest' && w.die.room === room && w.die.at === at && w.die.face === 3) || (w.eco?.room === room && w.eco.at === at && w.eco.face === 3),
  });
  const recusa = (room) => {
    if (w.eco?.room === room) w.eco = null;
  };
  return { w, recolherDoJogador, recolherAutomatico, por, vê, recusa, face: (n) => (w.hand = n) };
};
{
  const M = world(true);
  M.face(2);
  M.por(1, 'placa');
  check(M.vê(1, 'placa').pesa, 'o dado de Peso na placa pesa');
  M.face(2);
  M.recolherDoJogador();
  check(!M.vê(1, 'placa').pesa && !M.w.eco, 'recolhido com a face do Peso na mão: a placa sobe, e não há eco (o recolher de sempre)');
  M.por(1, 'placa');
  M.face(1);
  M.recolherDoJogador();
  check(M.vê(1, 'placa').pesa && M.w.eco?.face === 2, 'recolhido com o DE NOVO na mão: o eco fica e a placa continua afundada (o eco do Peso)');
  M.face(3);
  M.por(1, 'braseiro');
  check(M.vê(1, 'braseiro').arde && M.vê(1, 'placa').pesa, 'o dado vai a outro lugar, até com outra face: o eco continua pesando');
  M.face(1);
  M.recolherDoJogador();
  check(M.vê(1, 'braseiro').arde && !M.vê(1, 'placa').pesa && M.w.born === 2, 'um eco por vez: o eco novo (do Fogo, no braseiro) desfaz o velho (a placa sobe)');
  M.face(1);
  M.por(1, 'placa');
  M.recolherDoJogador();
  check(!M.vê(1, 'placa').pesa && !M.vê(1, 'braseiro').arde && M.w.eco?.face === 1, 'o eco do próprio DE NOVO não pesa nem acende: é o jeito de desfazer um eco sem fazer outro que sirva');
  M.face(2);
  M.por(1, 'placa');
  M.face(1);
  M.recolherDoJogador();
  M.face(2);
  M.por(1, 'placa');
  check(M.vê(1, 'placa').pesa, 'o dado e o eco no mesmo lugar: os dois pesam (a placa já afunda com um)');
  M.recolherAutomatico();
  check(M.vê(1, 'placa').pesa && M.w.born === 4, 'o recolher automático não faz eco nem desfaz o que há');
  M.recusa(2);
  check(!!M.w.eco, 'a recusa de OUTRA sala não mexe no eco');
  M.recusa(1);
  check(!M.w.eco && !M.vê(1, 'placa').pesa, 'a recusa da sala do eco o leva junto');
}
{
  const M = world(false);
  M.face(2);
  M.por(1, 'placa');
  M.face(1);
  M.recolherDoJogador();
  check(!M.w.eco && !M.vê(1, 'placa').pesa, 'numa sala que não ecoa (capítulos 1 e 2), o DE NOVO na mão é o recolher de sempre');
}

console.log(fail ? '\nFALHOU' : '\nOK: o Eco nasce só do recolher do jogador com o DE NOVO na mão e o dado parado numa sala que ecoa; pesa e mantém o fogo como o dado; um por vez; vai junto com a recusa e o recomeçar; não é salvo.');
process.exit(fail ? 1 : 0);
