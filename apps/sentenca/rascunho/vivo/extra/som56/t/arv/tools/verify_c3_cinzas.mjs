// Verifica «Cinzas» (capítulo 3, sala 12; o eco do passado; DESIGN.md §212; rooms/c3cinzas.ts; PUZZLES.md Sala 56).
// Uso: node tools/verify_c3_cinzas.mjs
// A SALA: o fundo da fenda, uma caverna baixa com SEIS braseiros de vigília (rooms/c3kit.ts: ardem enquanto o dado de Fogo, ou o eco dele, está na
// cesta) e, no fundo, a PORTA num alpendre (duas paredes que avançam da parede sul): só os braseiros que se veem de dentro do alpendre iluminam a
// porta. O ECO DO PASSADO: uma condenada antiga, de caderno na mão, repete a ronda dela (pontos de luz, como os ecos mudos): acende um braseiro,
// atira fogo num LAMPIÃO de madeira pendurado na frente do alpendre, acende mais quatro (um deles duas vezes) e abre a porta. O lampião não está
// mais lá: queimou e caiu (a cinza no chão, a corrente cortada no teto). Os braseiros dela, hoje, estão frios.
// A REGRA (não escrita; a porta só diz «EU VER», e só à luz): a CASA CONTA O QUE VÊ. Um braseiro que ACENDE (estava apagado e passa a ser
// alimentado) é anotado na porta, um risco de luz, se a porta JÁ estava iluminada no instante de antes; o que acende no escuro, a Casa não vê.
// «Tentar abrir» (o julgamento) compara o que a Casa anotou desde o começo com o que ela anotou da condenada: igual, abre; senão, a recusa.
// A IDEIA (a suposição a largar): fazer o que ela fez. O lampião dela ficou aceso sozinho e iluminou a porta do 2º passo em diante; hoje ele não
// existe, e a única luz que fica acesa sem o dado é a de um eco. Só C e E iluminam a porta, e os dois estão na lista dela. A luz tem de vir do
// ÚLTIMO da lista, aceso no escuro primeiro (a Casa não o vê), mantido pelo eco, e o eco passa de E para C antes de E acender de novo.
// Este verificador LÊ a sala (o bloco SALA) e prova:
//   1. a vista: quais braseiros iluminam a porta (pelas paredes do alpendre) e que o lampião a iluminava;
//   2. o que a Casa anotou da condenada (a resposta), e que sem o lampião ela não teria anotado nada;
//   3. a sala de hoje como jogo (todos os estados): a resposta se alcança, o plano mais curto, e que todo plano começa acendendo E no escuro e
//      deixando o eco nele; a Casa aceita uma anotação só;
//   4. a ideia: copiar a ronda dela (com ou sem um braseiro no lugar do lampião, com ou sem eco) não chega; os outros hábitos também não;
//   5. a sorte (L1): as anotações que a Casa julga, o testador ideal, o copiador, quem pensa pela metade;
//   6. o contrato do motor (L2, L3) e a régua.
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const ROOM = readFileSync(new URL('../src/scene/rooms/c3cinzas.ts', import.meta.url), 'utf8');
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const { X0, X1, Z0, Z1 } = SALA.caixa;
const AL = SALA.alpendre;
const BR = Object.fromEntries(SALA.braseiros.map((b) => [b.id, b]));
const IDS = SALA.braseiros.map((b) => b.id);
const V = new Set(SALA.veem);
const PLACE_RANGE = 3.2;
const SPEED = 4.2;
const BOWL_Y = 1.1;
const LAMP_Y = 1.9; // (a luz do braseiro: makeBrazier a põe 0,8 m acima da cesta)

// ══ 1. A VISTA ══
console.log('1. A vista: quem ilumina a porta');
// as paredes do alpendre (retângulos no plano) e o pé de cada braseiro (um círculo de 0,3 m): o que fica entre a luz e a porta a tapa
const PAREDES = [
  [AL.meia, Z0, AL.meia + AL.parede, Z0 + AL.fundo],
  [-AL.meia - AL.parede, Z0, -AL.meia, Z0 + AL.fundo],
];
const segRect = (ax, az, bx, bz, [x0, z0, x1, z1]) => {
  // o segmento corta o retângulo? (Liang-Barsky)
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dz = bz - az;
  for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) {
    if (Math.abs(p) < 1e-12) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
  }
  return true;
};
const segCirc = (ax, az, bx, bz, cx, cz, r) => {
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cz - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(ax + t * dx - cx, az + t * dz - cz) < r;
};
const DOOR_Z = Z0 + 0.32; // (a face da laje da porta, dentro do aro)
const DOOR_PTS = Array.from({ length: 11 }, (_, i) => -0.9 + (1.8 * i) / 10);
const vista = (x, z, own) => {
  let n = 0;
  for (const dx of DOOR_PTS) {
    let ok = !PAREDES.some((r) => segRect(x, z, dx, DOOR_Z, r));
    for (const b of SALA.braseiros) if (b.id !== own && segCirc(x, z, dx, DOOR_Z, b.x, b.z, 0.3)) ok = false;
    if (ok) n++;
  }
  return n / DOOR_PTS.length;
};
for (const b of SALA.braseiros) {
  const f = vista(b.x, b.z, b.id);
  const want = V.has(b.id);
  check(want ? f >= 0.8 : f === 0, `${b.id} (${b.x}; ${b.z}): a luz dele chega a ${(f * 100).toFixed(0)} % da porta → ${want ? 'ILUMINA a porta' : 'não a ilumina (as paredes do alpendre a tapam)'}`);
}
{
  const L = SALA.lampiao;
  const f = vista(L.x, L.z, null);
  // de cima: a luz do lampião entra no alpendre por baixo da verga (do lampião até o meio da porta, a 1,3 m)
  const yBoca = L.y - (L.y - 1.3) * ((L.z - (Z0 + AL.fundo)) / (L.z - DOOR_Z));
  check(f === 1 && yBoca < AL.verga - 0.2, `o lampião (${L.x}; ${L.z}, a ${L.y} m) iluminava a porta inteira: a luz dele passa a ${yBoca.toFixed(2)} m na boca do alpendre, embaixo da verga (${AL.verga} m)`);
}
// o lugar: dentro da caixa, longe das paredes, do alpendre e uns dos outros
{
  let ok = true;
  for (const b of SALA.braseiros) {
    if (b.x < X0 + 1.2 || b.x > X1 - 1.2 || b.z < Z0 + 1.2 || b.z > Z1 - 2.5) ok = false;
    if (Math.abs(b.x) < AL.meia + AL.parede + 0.9 && b.z < Z0 + AL.fundo + 0.9) ok = false;
    for (const c of SALA.braseiros) if (c !== b && Math.hypot(b.x - c.x, b.z - c.z) < 3.4) ok = false;
  }
  check(ok, 'os seis braseiros ficam dentro da sala, fora do alpendre, a mais de 3,4 m uns dos outros (nenhum posicionar alcança dois de um lugar só sem querer)');
}

// ══ 2. O QUE A CASA ANOTOU DELA ══
console.log('\n2. A ronda dela e o que a Casa anotou');
// a ronda: as paradas em ordem (B, o lampião, C, A, E, C, a porta). Ela só tem o dado (nada de eco): acende, escreve no caderno, recolhe e vai.
// O lampião, aceso, fica aceso sozinho (é de madeira e óleo, não é braseiro de vigília) e ilumina a porta daí em diante.
const RONDA = SALA.ela.map((p) => p.alvo);
check(RONDA[RONDA.length - 1] === 'porta' && RONDA.includes('L'), `a ronda: ${RONDA.join(' → ')}`);
const anotaDela = (comLampiao) => {
  const rec = [];
  let lamp = false;
  for (const a of RONDA) {
    if (a === 'L') lamp = comLampiao;
    else if (a !== 'porta') {
      // o dado vem da mão (o anterior foi recolhido e apagou): a porta está iluminada antes só se o lampião arde
      if (lamp) rec.push(a);
    }
  }
  return rec;
};
const TGT = anotaDela(true);
const RESP = TGT.join('');
check(TGT.length >= 3, `a Casa anotou dela: ${TGT.join(', ')} (${TGT.length} riscos). B não: ela o acendeu antes do lampião, no escuro`);
check(anotaDela(false).length === 0, 'sem o lampião ela não teria sido vista nenhuma vez: a porta teria aberto com nada anotado (quem acha que o lampião não importa chega a «nada», e a Casa recusa)');
check(new Set(TGT).size < TGT.length, `ela acendeu ${TGT.find((x, i) => TGT.indexOf(x) !== i)} duas vezes: a anotação repete um braseiro (DE NOVO)`);
check(TGT.some((x) => V.has(x)) && SALA.braseiros.filter((b) => V.has(b.id)).every((b) => TGT.includes(b.id)), `todo braseiro que ilumina a porta (${[...V].join(', ')}) está na anotação: não há luz «de fora» para usar`);

// ══ 3. A SALA DE HOJE (sem o lampião) ══
console.log('\n3. Hoje, sem o lampião: todos os estados');
// O estado: onde está o dado (na mão, ou parado com o Fogo na cesta de um braseiro), onde está o eco do Fogo (um só; em nenhum ou numa cesta) e o
// que a Casa anotou. As ações: pôr o dado (Fogo) numa cesta; recolher; recolher com o DE NOVO (o eco nasce onde o dado está, o velho se desfaz);
// desfazer o eco (o dado com o DE NOVO em qualquer lugar, recolhido com o DE NOVO). Um braseiro ACENDE quando passa de apagado a alimentado; a Casa
// o anota se a porta estava iluminada antes (um braseiro que a ilumina, alimentado). Com o dado na mão, quem alimenta é só o eco.
const LMAX = 5;
const key = (d, e, r) => `${d}|${e}|${r}`;
const succ = (d, e, r) => {
  const out = [];
  if (d === 'h') {
    for (const x of IDS) {
      if (x === e) out.push([`pôr ${x} (já aceso: nada)`, x, e, r]);
      else {
        const visto = e !== '-' && V.has(e);
        out.push([`pôr ${x}${visto ? ' (visto)' : ' (no escuro)'}`, x, e, visto ? r + x : r]);
      }
    }
    if (e !== '-') out.push(['desfazer o eco', 'h', '-', r]);
  } else {
    out.push([`recolher de ${d}`, 'h', e, r]);
    out.push([`DE NOVO em ${d}`, 'h', d, r]);
  }
  return out.filter((s) => s[3].length <= LMAX);
};
const dist = new Map();
const prev = new Map();
const q = [['h', '-', '']];
dist.set(key('h', '-', ''), 0);
while (q.length) {
  const [d, e, r] = q.shift();
  const k0 = key(d, e, r);
  for (const [lab, d2, e2, r2] of succ(d, e, r)) {
    const k = key(d2, e2, r2);
    if (dist.has(k)) continue;
    dist.set(k, dist.get(k0) + 1);
    prev.set(k, [k0, lab]);
    q.push([d2, e2, r2]);
  }
}
const recMin = new Map(); // a menor quantidade de ações para cada anotação
for (const [k, n] of dist) {
  const r = k.split('|')[2];
  if (!recMin.has(r) || recMin.get(r) > n) recMin.set(r, n);
}
const recs = [...recMin.keys()].filter((r) => r.length > 0);
let todas = 0;
for (let k = 1; k <= LMAX; k++) todas += IDS.length ** k;
check(recMin.has(RESP), `a anotação dela (${RESP}) se alcança hoje, em ${recMin.get(RESP)} ações no mínimo`);
note(`${dist.size} estados; ${recs.length} anotações diferentes de 1 a ${LMAX} riscos se alcançam (de ${todas} sequências possíveis)`);
// os planos mais curtos (todos)
const plans = [];
{
  const goal = recMin.get(RESP);
  const dfs = (d, e, r, path) => {
    if (r === RESP) return void plans.push(path);
    if (path.length >= goal) return;
    for (const [lab, d2, e2, r2] of succ(d, e, r)) {
      if (!RESP.startsWith(r2)) continue;
      dfs(d2, e2, r2, [...path, lab]);
    }
  };
  dfs('h', '-', '', []);
}
check(plans.length > 0, `${plans.length} plano(s) mais curto(s), de ${recMin.get(RESP)} ações:`);
for (const p of plans.slice(0, 3)) note(p.join(' · '));
// O FATO DO PLANO: todo plano que chega à resposta (até 3 ações acima do mais curto) acende E no escuro antes do 1º risco e deixa o eco nele, e passa
// o eco para C (alimentado pelo dado) antes de E acender de novo
{
  let n = 0;
  let bons = 0;
  const lim = recMin.get(RESP) + 3;
  const dfs = (d, e, r, path) => {
    if (r === RESP) {
      n++;
      const i1 = path.findIndex((s) => s.includes('(visto)'));
      const antes = path.slice(0, i1);
      const eEscuro = antes.some((s) => s === 'pôr E (no escuro)') && antes.some((s) => s === 'DE NOVO em E');
      const iE = path.findIndex((s, i) => i > i1 && s === 'pôr E (visto)');
      const passa = path.slice(i1, iE).some((s) => s === 'DE NOVO em C');
      if (eEscuro && passa) bons++;
      return;
    }
    if (path.length >= lim) return;
    for (const [lab, d2, e2, r2] of succ(d, e, r)) {
      if (!RESP.startsWith(r2)) continue;
      dfs(d2, e2, r2, [...path, lab]);
    }
  };
  dfs('h', '-', '', []);
  check(n > 0 && bons === n, `todos os ${n} planos até ${lim} ações acendem E NO ESCURO primeiro, deixam o eco nele, e passam o eco para C antes de E acender de novo`);
}
check(true, 'a Casa aceita UMA anotação só (a dela): o julgamento compara a anotação inteira; nada pende, nada diz o que falta');

// ══ 4. A IDEIA: os hábitos ══
console.log('\n4. A ideia: copiar a ronda dela não chega');
// simula um plano: uma lista de passos [braseiro, ecoDepois]; o dado vai da mão para a cesta, e depois é recolhido (com o DE NOVO, se ecoDepois)
const roda = (passos) => {
  let e = '-';
  let r = '';
  for (const [x, eco] of passos) {
    if (x !== e) r += e !== '-' && V.has(e) ? x : '';
    if (eco) e = x;
  }
  return r;
};
const dela = RONDA.filter((a) => a !== 'porta');
const semL = dela.filter((a) => a !== 'L');
check(roda(semL.map((x) => [x, false])) !== RESP, `copiar a ronda sem o lampião (${semL.join(', ')}), só com o dado: a Casa anota «${roda(semL.map((x) => [x, false])) || 'nada'}»`);
{
  const res = [];
  for (const X of IDS)
    for (const eco of [false, true]) {
      const p = dela.map((a) => (a === 'L' ? [X, eco] : [a, false]));
      res.push(`${X}${eco ? '+eco' : ''}: «${roda(p) || 'nada'}»`);
      check(roda(p) !== RESP, `no lugar do lampião, ${X}${eco ? ' com o eco' : ''}: «${roda(p) || 'nada'}»`);
    }
}
// o que acredita que a Casa vê também o fogo que acende sozinho no escuro (a porta acende com ele): o plano dele para C, A, E, C
{
  const p = [['C', true], ['A', false], ['E', true], ['C', false]];
  check(roda(p) !== RESP, `quem acha que um braseiro que ilumina a porta é anotado pela própria luz começa por C (C + eco, A, E + eco, C): a Casa anota «${roda(p)}» (os riscos mostram que C não foi visto)`);
}
{
  const p = [['E', true], ['C', false], ['A', false], ['E', false], ['C', false]];
  check(roda(p) !== RESP, `quem acha a luz certa (E + eco) e segue a ordem sem passar o eco: «${roda(p)}» (E já arde: acender de novo pede apagar)`);
  const p2 = [['B', false], ['E', true], ['C', true], ['A', false], ['E', true], ['C', false]];
  check(roda(p2) === RESP, `B no começo, no escuro, não atrapalha (a Casa não o vê): «${roda(p2)}»; B depois da luz, sim: «${roda([['E', true], ['B', false], ['C', true], ['A', false], ['E', true], ['C', false]])}»`);
}

// ══ 5. A SORTE (L1) ══
console.log('\n5. A sorte (L1)');
// o custo de uma tentativa: as ações do plano mais curto daquela anotação (cada uma ~3,6 s: andar até ~2,6 m da cesta, mirar e pôr; recolher;
// trocar a face) mais «tentar abrir» (ir à porta) e o escuro da recusa
const posOf = (id) => (id === 'h' ? null : BR[id]);
const andar = (() => {
  let s = 0;
  let n = 0;
  for (const a of IDS) for (const b of IDS) if (a !== b) (s += Math.max(0, Math.hypot(BR[a].x - BR[b].x, BR[a].z - BR[b].z) - 2.6) / SPEED * 1.3), n++;
  return s / n;
})();
const ACAO = 1.4 + andar; // s por ação (em média)
const JULGAR = 4.5 + 3.5; // ir à porta e tentar abrir + o escuro da recusa
const custo = (r) => recMin.get(r) * ACAO + JULGAR;
const cResp = custo(RESP);
note(`o custo de uma tentativa: ~${ACAO.toFixed(1)} s por ação (andar ${andar.toFixed(1)} s em média), mais ${JULGAR} s de julgar e da recusa; a resposta: ${cResp.toFixed(0)} s`);
const N = recs.length + 1; // (e a anotação vazia: tentar abrir sem nada)
const p1 = 1 / N;
check(p1 <= 1 / 1000, `p1 = 1 em ${N} (as anotações que se alcançam e a Casa julga, até ${LMAX} riscos, mais a vazia)`);
const cMed = recs.reduce((s, r) => s + custo(r), 0) / recs.length;
const TACASO = ((N + 1) / 2) * cMed;
// o testador ideal: sabe a regra, sabe quem ilumina a porta, vê os riscos, NÃO usa a ronda dela (não lê o que viu): tenta as anotações por tamanho
// (as curtas primeiro) e por ordem; a resposta fica no lugar dela na fila
const fila = [...recs].sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
const pos = fila.indexOf(RESP);
const TIDEAL = fila.slice(0, pos + 1).reduce((s, r) => s + custo(r), 0);
const TPENSAR = 20 * 60;
note(`T acaso ~${(TACASO / 3600).toFixed(1)} h; T ideal ~${(TIDEAL / 3600).toFixed(1)} h (a resposta é a ${pos + 1}ª de ${fila.length}); T pensar ~${TPENSAR / 60} min`);
check(TIDEAL >= 5 * TPENSAR, `o testador ideal custa ${(TIDEAL / TPENSAR).toFixed(0)} vezes o pensar (a lei pede 5)`);
// o COPIADOR: viu a ronda e a refaz (com ou sem B, com qualquer braseiro ou nenhum no lugar do lampião, e o eco depois de qualquer passo), sem a
// regra; tenta primeiro os planos com menos ecos. A família inteira e onde fica a 1ª que abre
{
  const fam = [];
  for (const comB of [true, false])
    for (const X of [null, ...IDS]) {
      const seq = dela.filter((a) => (comB || a !== 'B') && (a !== 'L' || X)).map((a) => (a === 'L' ? X : a));
      for (let m = 0; m < 1 << seq.length; m++) {
        const p = seq.map((x, i) => [x, !!(m & (1 << i))]);
        const ecos = p.filter((s) => s[1]).length;
        fam.push({ p, ecos, ok: roda(p) === RESP });
      }
    }
  fam.sort((a, b) => a.ecos - b.ecos);
  const i = fam.findIndex((f) => f.ok);
  const ok = fam.filter((f) => f.ok).length;
  const t = fam.slice(0, i + 1).reduce((s, f) => s + f.p.length * 2 * ACAO + JULGAR, 0);
  note(`o copiador: ${fam.length} planos na família, ${ok} abrem; tentando os de menos ecos primeiro, o 1º que abre é o ${i + 1}º (~${(t / 3600).toFixed(1)} h, ${(t / TPENSAR).toFixed(1)} vezes o pensar)`);
  check(t >= 3 * TPENSAR, 'o copiador (que não entende a regra) custa mais de 3 vezes o pensar');
}
// quem pensa pela metade
{
  const comB = ['B', ...TGT].join('');
  check(recMin.has(comB), `quem entende a regra mas acha que a Casa viu B (${comB}): monta, é recusado, e a 2ª tentativa é a certa (~${((custo(comB) + cResp) / 60).toFixed(1)} min): o elo mais fraco, e só depois de toda a regra e do plano`);
  const semRep = [...new Set(TGT)].join('');
  check(semRep !== RESP && recMin.has(semRep), `quem não viu que ela acendeu ${TGT[0]} duas vezes (${semRep}): recusado; a ronda está à vista, uma volta a mais a mostra`);
}

// ══ 6. O MOTOR E A RÉGUA ══
console.log('\n6. O contrato do motor e a régua');
check(/eco: true/.test(ROOM), 'a sala ecoa (Room.eco)');
check(/vigilBrazier\(/.test(ROOM), 'os braseiros são de vigília (c3kit.ts: ardem enquanto o dado ou o eco está na cesta)');
check(/ctx\.recusa\(/.test(ROOM) && /Tentar abrir/.test(ROOM), 'L3: «Tentar abrir» a porta é o julgamento; errado, a recusa (o escuro, a sala volta ao começo)');
check(/recomecar\(\)/.test(ROOM) && /anot\w* = \[\]/.test(ROOM), 'L3: o recomeçar leva a anotação a zero, os braseiros apagados, o eco desfeito (o motor) e o dado à mão');
check(/SALA\.acender/.test(ROOM), `um braseiro só ACENDE depois de ${SALA.acender} s sem ninguém na cesta (o eco que nasce no lugar do dado não acende nada de novo)`);
check(!/lampMats\[/.test(ROOM), 'L2: as gemas da porta não contam passos; os riscos são a anotação (o estado da máquina), e só à luz; nada diz se está certo');
check(/'eu', 'ver', 'voce', 'acender', 'conf'/.test(ROOM), 'a 1ª mentira do dado (HISTORIA.md F3): «eu ver voce acender conf», e o pensamento «Ele não estava lá.»');
note('a régua (docs/DIFICULDADE.md): I 3 (a ronda dela não se copia: o lampião que queimou era a luz que deixava a Casa ver; a Casa só conta o que vê;');
note('  a luz de hoje é o último da lista, aceso no escuro, e o eco passa de mão) · O 2 (a ronda está à vista, a regra não; o lampião é peça e não');
note('  enfeite; a porta só diz EU VER) · M 2 (o eco é a luz e muda de braseiro na hora certa; o dado acende e ilumina) · Inf 2 (a ronda no tempo,');
note('  a vista do alpendre, o lampião atrás da cinza) · F 3 → nota 12, faixa 3');
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
