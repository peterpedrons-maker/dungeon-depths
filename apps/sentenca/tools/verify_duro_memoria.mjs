// Verifica A MEMÓRIA DA CASA com ?duro=1 (sala 23; DESIGN.md §163; PUZZLES.md, sala 23 «com ?duro=1»; dados em src/scene/rooms/duro_cap1.json,
// a mesma fonte da sala, FIRE_MEMORIA_DURO em src/scene/rooms/chapter1b.ts).
// A sala: sete braseiros em roda no salão (UM a CINCO com o número no pedestal; um GRANDE e um PEQUENO SEM NÚMERO: o tamanho é o nome); três
// anexos: A, uma confirmada; B, dois boatos; C, a lei «DOIS BOATO IGUAL VERDADE» e o quadro vazio com o soquete frio (o da Antecâmara).
// A IDEIA: acender o soquete traz o escuro, e no escuro o quadro mostra, em cal, A MEMÓRIA DO ÚLTIMO FOGO: a frase do último braseiro aceso (com
// ele de sujeito e a marca dele, CONFIRMADO ou BOATO). Sem braseiro aceso, o quadro fica vazio. A Antecâmara ensinou que o quadro mostra UMA frase;
// aqui ele mostra uma por braseiro, e as que vêm com BOATO entram na conta da lei. A 7ª ignição pede o julgamento: a memória do último só se lê
// noutra tentativa (acendendo-o antes).
// O que se prova:
//  (1) uma ordem só com tudo; toda memória é necessária (as sete: ler todas custa pelo menos uma recusa); toda frase à vista e a lei também;
//  (2) os hábitos: o quadro como frase fixa (a Memória antiga: lê-se uma e pronto), a lei só nos boatos à vista (esquecer os do escuro), sem as
//      memórias, ler GRANDE como o TRÊS (o apelido das salas antigas): nenhum chega à resposta;
//  (3) a sorte (L1, fim de capítulo) e quem pensa pela metade (seis memórias, sem a recusa que lê a sétima);
//  (4) L2 e L3 no código da sala.
// Uso: node tools/verify_duro_memoria.mjs
import { readFileSync } from 'node:fs';
const D = JSON.parse(readFileSync(new URL('../src/scene/rooms/duro_cap1.json', import.meta.url))).memoria;
const src = readFileSync(new URL('../src/scene/rooms/chapter1b.ts', import.meta.url), 'utf8');
let fail = false;
const check = (ok, msg) => {
  console.log(`  ${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) fail = true;
};
const FICHA = { pensar: 30, seg: 45 }; // minutos de pensar (achar a ideia, ler as sete memórias em duas tentativas, a conta); segundos da montagem inteira

const B = D.braseiros;
const idx = (e) => {
  const i = B.findIndex((b) => b.id === e);
  if (i < 0) throw new Error(`nome sem braseiro: ${e}`);
  return i;
};
for (const t of ['grande', 'pequeno']) if (B.filter((b) => b.tamanho === t).length !== 1 || B.find((b) => b.tamanho === t).mark) throw new Error(`${t}: um só, sem número`);
const NB = B.length;
// as 5040 ordens, com a posição de cada braseiro (Uint8Array por ordem)
const P = [];
const rec = (pre, rest) => {
  if (!rest.length) return void P.push(pre);
  rest.forEach((x, i) => rec([...pre, x], [...rest.slice(0, i), ...rest.slice(i + 1)]));
};
rec([], B.map((_, i) => i));
const POS = P.map((o) => {
  const p = new Uint8Array(NB);
  o.forEach((v, i) => (p[v] = i));
  return p;
});
const vale = (s, k, ix = idx) => {
  const a = POS[k][ix(s.a)];
  const b = POS[k][ix(s.b)];
  return s.rel === 'antes' ? a < b : a > b;
};
const sat = (Cs, Bs, k, ix = idx) => {
  const out = [];
  for (let i = 0; i < P.length; i++) if (Cs.every((s) => vale(s, i, ix)) && (k == null || Bs.filter((s) => vale(s, i, ix)).length === k)) out.push(i);
  return out;
};
const nm = (e) => ({ grande: 'GRANDE', pequeno: 'PEQUENO' })[e] ?? ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'][Number(e.slice(1)) - 1];
const txt = (s) => `${nm(s.a)} ${s.rel.toUpperCase()} ${nm(s.b)}${s.marca ? (s.marca === 'conf' ? ' CONFIRMADO' : ' BOATO') : ''}`;
const ord = (k) => P[k].map((i) => nm(B[i].id)).join(', ');
const M = B.map((b) => D.memorias[b.id]);
check(M.every((m, i) => m && m.a === B[i].id), 'cada braseiro tem uma memória, e ela fala dele (ele é o sujeito)');
const MC = M.filter((m) => m.marca === 'conf');
const MB = M.filter((m) => m.marca === 'boato');
const Cs = [...MC, ...D.confirmadas];
const Bs = [...MB, ...D.boatos];
const K = D.lei;

console.log('A Memória da Casa (?duro=1)');
console.log('  (1) a resposta:');
const all = sat(Cs, Bs, K);
const SOL = D.solucao.map(idx);
const solK = P.findIndex((o) => o.join() === SOL.join());
check(all.length === 1 && all[0] === solK, `com as sete memórias, a confirmada, os dois boatos e a lei: uma ordem só, ${ord(solK)}`);
const tv = Bs.map((s) => vale(s, solK));
check(tv.filter(Boolean).length === K && MB.some((m) => vale(m, solK)), `os dois boatos verdadeiros: ${Bs.filter((_, i) => tv[i]).map(txt).join(' e ')} (ao menos um vem do ESCURO: a lei conta as memórias)`);
M.forEach((m) => {
  const n = m.marca === 'conf' ? sat(Cs.filter((s) => s !== m), Bs, K).length : sat(Cs, Bs.filter((s) => s !== m), vale(m, solK) ? K - 1 : K).length;
  check(n > 1, `sem a memória do ${nm(m.a)} («${txt(m)}»): ${n} ordens (necessária)`);
});
D.confirmadas.forEach((c) => check(sat(Cs.filter((s) => s !== c), Bs, K).length > 1, `sem a confirmada à vista «${txt(c)}»: várias (necessária)`));
D.boatos.forEach((b) => {
  const n = sat(Cs, Bs.filter((s) => s !== b), vale(b, solK) ? K - 1 : K).length;
  console.log(`      sem o boato à vista «${txt(b)}» (a lei descontada): ${n} ordem(ns)${n > 1 ? '' : ' (redundante)'}`);
});
const semLei = sat(Cs, Bs, null).length;
check(semLei > 1, `sem a lei: ${semLei} ordens (necessária)`);

console.log('  (2) os hábitos:');
{
  const vis = sat(D.confirmadas, D.boatos, null).length;
  const visLei = sat(D.confirmadas, D.boatos, K).length;
  check(vis >= 1000 && visLei >= 100, `sem achar as memórias (só o que está à vista): ${vis} ordens; com a lei nos dois boatos à vista, ${visLei}`);
  // o quadro como frase fixa (a Memória antiga): lê-se a memória de um braseiro só (a do primeiro aceso, qualquer que seja) e pronto
  const fixoS = M.map((m) => (m.marca === 'conf' ? sat([m, ...D.confirmadas], D.boatos, K) : sat(D.confirmadas, [m, ...D.boatos], K)));
  const fixo = fixoS.map((s) => s.length);
  check(fixoS.every((s) => s.length !== 1 || s[0] !== solK), `o quadro como frase fixa (a Antecâmara e a Memória antiga: uma frase só, lida uma vez): qualquer que seja a lida, contradição ou várias ordens (${fixo.join(', ')})`);
  const esq = sat(Cs, D.boatos, K).length;
  check(esq !== 1, `a lei só nos boatos à vista (esquece que as memórias com BOATO também contam): ${esq} ordens (${esq === 0 ? 'contradição' : 'a leitura não decide'})`);
  // GRANDE como o TRÊS (o apelido do Tribunal e do claustro antigo): o grande sem número vira o TRÊS
  const ixG = (e) => (e === 'grande' ? idx('n3') : idx(e));
  const Cg = Cs.filter((s) => ixG(s.a) !== ixG(s.b));
  const Bg = Bs.filter((s) => ixG(s.a) !== ixG(s.b));
  const g = sat(Cg, Bg, K, ixG).length;
  check(g !== 1 || sat(Cg, Bg, K, ixG)[0] !== solK, `ler GRANDE como o TRÊS (o apelido das outras salas): ${g === 0 ? 'contradição' : g + ' ordens'}`);
  const todosConf = sat([...Cs, ...MB], D.boatos, null).length;
  check(todosConf === 0 || todosConf > 1, `as memórias todas como verdade (sem olhar a marca): ${todosConf === 0 ? 'contradição' : todosConf + ' ordens'}`);
  check(SOL.join() !== B.map((_, i) => i).join() && SOL[0] !== idx('n1'), 'a ordem não começa pelo UM nem segue a roda');
}

console.log('  (3) a sorte e a força bruta (L1, fim de capítulo; só «não», a sala volta ao começo a cada erro):');
{
  const N = P.length;
  const c = FICHA.seg;
  const h = (n) => ((n * c) / 3600).toFixed(1);
  const acaso = (N + 1) / 2;
  console.log(`      N = ${N} ordens dos sete; p1 = 1 em ${N}; ao acaso (e o testador ideal, que não lê: nada ordena as ordens) ~${acaso.toFixed(0)} tentativas de ~${c} s: ~${h(acaso)} h`);
  check(1 / N <= 1 / 1000, `a lei da sorte: 1 em ${N}`);
  check((acaso * c) / 60 >= 8 * FICHA.pensar && (acaso * c) / 3600 > 3, `o testador ideal custa ~${h(acaso)} h contra ~${FICHA.pensar} min de pensar (${((acaso * c) / 60 / FICHA.pensar).toFixed(0)} vezes, e mais de 3 h)`);
  console.log('      quem pensa pela metade:');
  const seis = M.map((m) => (m.marca === 'conf' ? sat(Cs.filter((s) => s !== m), Bs, null) : sat(Cs, Bs.filter((s) => s !== m), null)));
  // sem a 7ª memória: ele não sabe a marca nem a frase; o que sobra é o que vale para alguma frase possível sobre aquele braseiro → aproximação por cima:
  // a lei com a 7ª desconhecida aceita K ou K−1 verdadeiros entre os outros boatos
  const sem7 = M.map((m) => {
    const Cm = Cs.filter((s) => s !== m);
    const Bm = Bs.filter((s) => s !== m);
    return new Set([...sat(Cm, Bm, K), ...sat(Cm, Bm, K - 1)]).size;
  });
  sem7.forEach((n, i) => console.log(`        · leu seis memórias e não a do ${nm(B[i].id)} (não quis gastar a recusa que a lê): ${n} ordens, ~${((n + 1) / 2).toFixed(0)} tentativas na média (~${h((n + 1) / 2)} h)`));
  check(Math.min(...sem7) >= 6, `pular a 7ª memória não sai barato: no mínimo ${Math.min(...sem7)} ordens para chutar (a recusa que a lê custa uma tentativa só)`);
  void seis;
  console.log(`        · achou o soquete e leu o quadro só com nada aceso: o quadro fica vazio; com a lei e o que está à vista, ${sat(D.confirmadas, D.boatos, K).length} ordens`);
  console.log('      o custo de ler: as seis primeiras memórias numa tentativa (acender, o soquete, ler; seis vezes), a sétima noutra (ela primeiro): uma recusa');
}

console.log('  (4) L2 e L3 no código da sala:');
{
  const mm = src.slice(src.indexOf('function memoriaDuroExtra'), src.indexOf('export const FIRE_MEMORIA_DURO'));
  check(mm.length > 100, 'a sala dura existe (memoriaDuroExtra, FIRE_MEMORIA_DURO)');
  check(/ultimo = /.test(mm) && /mostra = ultimo/.test(mm), 'o quadro mostra a memória do ÚLTIMO braseiro aceso, guardada no instante em que o soquete pega (sem braseiro aceso, nada)');
  check(!/caption\(/.test(mm) && !/pulse|pisca/.test(mm.replace(/\/\/.*$/gm, '')), 'nada explica nem pisca: nenhuma legenda, nenhum braseiro aponta o que falta (L2)');
  check(/recomecar\(\) \{[\s\S]*ultimo = -1/.test(mm), 'a recusa apaga a memória junto com os braseiros (L3: a sala volta ao começo)');
  check(/MD\.memorias|DURO_CAP1\.memoria/.test(src), 'as frases vêm do JSON (a mesma fonte deste verificador)');
}
console.log(fail ? '\nFALHOU' : '\nOK: a Memória dura tem uma resposta só, pede as sete memórias e nada se acha por sorte.');
process.exit(fail ? 1 : 0);
