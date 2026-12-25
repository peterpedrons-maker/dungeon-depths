// Verifica «LÁ NO FUNDO» (capítulo 6, s8; na tela «Roupa no Varal»; docs/cap6/textos.md §10; docs/cap6/puzzles.md §9). Não é um puzzle: o que se prova é o lugar (da porta não
// se vê ninguém; do lugar do Contador, um vão até ela; ninguém passa por ela para sair), o que ela entende do que se escreve, que nenhuma frase que toque um final tem reação,
// os tempos do roteiro, e que o jogador nunca perde o controle. Uso: node tools/verify_c6_fundo.mjs
import { readFileSync } from 'node:fs';
import { chega, vocabulario } from './entao_modelo.mjs';
import { lerSala6, planta6 } from './nao_modelo.mjs';
import { CASAS, simbolos } from '../src/scene/sofaRegra.js';
import { entende6 } from '../src/scene/varalRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const le = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const semNota = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const S = lerSala6('c6fundo');
const cena = semNota(le('src/scene/rooms/varalCena.ts'));
const raw = JSON.parse(le('src/story/lexicon.json'));
const LEX = Array.isArray(raw) ? raw : raw.words;

console.log('── o lugar ──');
{
  const j = planta6('Lá no Fundo');
  check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `F,${S.mundo.saida.x}` && j.entrada.join() === `B,${S.mundo.entrada.x}`, 'a origem, o nível, a entrada e a porta batem com a planta');
}
// (a fronha, uma folha a mais ao lado da V3, tapa como as outras; o tanque é baixo: só fecha a passagem)
const cx = [...S.laminas, S.fronha].map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]));
const livre = (a, b, menos = []) => !cx.some((c, i) => {
  if (menos.includes([...S.laminas, S.fronha][i].id)) return false;
  let [t0, t1] = [0, 1];
  for (const k of [0, 1]) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-9) {
      if (a[k] < c[k] || a[k] > c[k + 2]) return false;
      continue;
    }
    const [p, q] = [(c[k] - a[k]) / d, (c[k + 2] - a[k]) / d];
    t0 = Math.max(t0, Math.min(p, q));
    t1 = Math.min(t1, Math.max(p, q));
  }
  return t0 < t1;
});
const ELA = [S.ela.x, S.ela.z];
const ELE = [S.contador.x, S.contador.z];
{
  // de todo o patamar e dos degraus, os cantos do corpo dela
  const [x0, z0, x1] = S.patamar.rect;
  const canto = [ELA, [S.corpo[0], S.corpo[2]], [S.corpo[3], S.corpo[2]]];
  let ve = 0;
  let n = 0;
  for (let x = x0 + 0.3; x <= x1 - 0.3; x += 0.1) for (let z = z0 - 0.4; z <= S.patamar.degraus.zLow + 0.3; z += 0.2) for (const c of canto) (n++, livre([x, z], c) && ve++);
  check(!ve, `da porta e dos degraus não se vê ninguém no fundo (${ve} de ${n} olhares)`);
  check(S.laminas.filter((l) => ['V1', 'V2', 'V3'].includes(l.id)).every((l) => l.alto > S.patamar.y + 1.62 + 0.9), 'nem por cima das lâminas');
  // do lugar do Contador: quem está ao norte dele, de 1,2 a 5 m
  let bom = 0;
  let tot = 0;
  for (let x = ELE[0] - 2.5; x <= ELE[0] + 1.2; x += 0.2) for (let z = ELE[1] - 3.8; z <= ELE[1] - 1.2; z += 0.2) (tot++, livre([x, z], ELA) && bom++);
  const d = Math.hypot(ELA[0] - ELE[0], ELA[1] - ELE[1]);
  check(bom / tot > 0.5, `do lugar do Contador, o vão vai até ela (${Math.round((100 * bom) / tot)} % dos lugares diante dele), a ${d.toFixed(1)} m`);
  check(d > 15 && Math.hypot(ELA[0] - S.mundo.saida.x, ELA[1]) > 12, 'ela está longe dele e da saída');
}
{
  const corpo = [S.corpo[0], S.corpo[2], S.corpo[3], S.corpo[5]];
  const TQ = S.tanque.rects;
  const r = chega(S.caixa, [...cx, ...TQ, corpo], [S.mundo.entrada.x, S.patamar.degraus.zLow + 0.8]);
  const f = S.fila;
  check(r([S.mundo.saida.x, -0.7]), 'a saída se alcança a pé, sem riscar nada');
  const longe = chega(S.caixa, [...cx, ...TQ, [ELA[0] - 3, ELA[1] - 3, ELA[0] + 3, ELA[1] + 3]], [S.mundo.entrada.x, S.patamar.degraus.zLow + 0.8]);
  check(longe([S.mundo.saida.x, -0.7]), 'e sem passar a menos de 3 m dela');
  // O CAMINHO: quem ainda não passou diante dele (não cruzou a linha que sai dele para o norte) só a vê de perto dele
  {
    check(S.tanque.alto < 1 && TQ.every((t) => t[1] - S.patamar.degraus.zLow > 2), 'o tanque vê-se por cima, e fica a mais de 2 m do pé da escada');
    const antes = chega(S.caixa, [...cx, ...TQ, corpo, [ELE[0] - 0.1, S.caixa.Z0, ELE[0] + 0.1, ELE[1] + 0.07]], [S.mundo.entrada.x, S.patamar.degraus.zLow + 0.8]);
    let [vem, longeDele] = [0, 0];
    for (let x = S.caixa.X0 + 0.3; x < S.caixa.X1; x += 0.2) for (let z = S.caixa.Z0 + 0.3; z < S.caixa.Z1; z += 0.2) if (antes([x, z]) && [ELA, [S.corpo[0], S.corpo[2]], [S.corpo[3], S.corpo[2]]].some((c) => livre([x, z], c))) (vem++, Math.hypot(x - ELE[0], z - ELE[1]) > 4.6 && longeDele++);
    check(!longeDele, `antes de passar diante dele, ela só se vê a menos de 4,6 m dele (${vem} lugares; mais longe, ${longeDele})`);
  }
  check(f.xs.length === CASAS && f.xs.every((x) => r([x, S.ela.face - 0.9])), 'de pé, chega-se diante das seis casas');
  check(f.y >= 1.2 && f.y <= 1.7 && Math.min(...f.xs) - 0.25 > S.corpo[3], 'à altura do braço, e o corpo dela não tapa nenhuma');
  const l = (n) => S.laminas.find((q) => q.id === n);
  check(!l('K').palavras.length && !l('ela').palavras.length, 'a lâmina dele e a dela são lisas: o dado quica nos dois');
  check(S.laminas.filter((q) => q.palavras.length).every((q) => (q.palavras.at(-1) === 'conf') === (q.id === 'V2')), 'das outras, três se riscam e uma tem a marca');
  // riscada qualquer uma, da porta continua a ser pelo vão ou por ela: diz qual
  const abre = S.laminas.filter((q) => q.palavras.length && q.palavras.at(-1) !== 'conf' && livre([S.mundo.entrada.x, -19], ELA, [q.id])).map((q) => q.id);
  console.log(`  (riscada, deixa vê-la desde a porta: ${abre.join(', ') || 'nenhuma'}; nada na cena depende disso)`);
}

console.log('\n── o que ela entende (varalRegra.js, por cima de sofaRegra.js) ──');
{
  const responde = (t) => {
    const q = t.split(' ').flatMap((w) => simbolos(w, LEX));
    const r = new Set();
    for (let d = 0; d + q.length <= CASAS; d++) r.add(entende6(Array.from({ length: CASAS }, (_, i) => q[i - d] ?? null), LEX).faz);
    return [...r].join('/') || 'não cabe';
  };
  const TAB = {
    desvia: ['voce escrivao perg', 'voce escrivao', 'voce quem', 'quem voce'],
    esquece: ['voce lembrar perg', 'voce lembrar', 'voce esquecer perg', 'voce lembrar nome'],
    apaga: ['voce condenado perg', 'voce condenado', 'eu condenado perg'],
    fica: ['eu ajudar voce', 'eu com voce'],
    devolve: ['voce viver perg', 'voce viver', 'voce vida perg', 'voce vida'],
    nome: ['voce nome perg', 'voce nome', 'voce nome quem', 'quem voce nome'],
    le: ['n1 n0', 'n5 n1', 'lancar', 'eu lancar', 'casa dado', 'casa igual dado', 'ele', 'nao', 'atravessar', 'boato', 'conf', 'voce conf', 'voce boato', 'denovo', 'eu escrever', 'eu escrever sentenca', 'escrivao mem', 'voce alegria', 'voce tristeza', 'eu viver', 'nome', 'n2'],
  };
  for (const [faz, fs] of Object.entries(TAB)) {
    const mal = fs.filter((f) => f.split(' ').every((w) => LEX.some((q) => q.id === w)) && !['não cabe', faz].includes(responde(f))).map((f) => `${f} → ${responde(f)}`);
    check(!mal.length, `${faz}: ${fs.length} frases, em qualquer lugar da fila${mal.length ? `; ERRADAS: ${mal.join('; ')}` : ''}`);
  }
  check(entende6([null, null, null, null, null, null], LEX).faz === 'nada' && entende6(['', null, '', null, null, null], LEX).faz === 'letras' && entende6(['voce', '', null, null, null, null], LEX).faz === 'torta', 'vazia, em letras, e com um símbolo torto: como no Sofá');
  const ramo = cena.slice(cena.indexOf("faz === 'fica'"), cena.indexOf('if (chave !== minha &&'));
  check(!/lancar|n0|casa|boato|conf'/.test(ramo) && !/=== 'le'/.test(cena), 'o que toca um final cai no mesmo ramo, com o mesmo tempo, que «qualquer outra coisa»');
}

console.log('\n── o roteiro ──');
{
  // do virar da cabeça ao braço esticado, pelos tempos do código
  const dele = cena.slice(cena.indexOf('1 e 2 ·') > 0 ? cena.indexOf('1 e 2 ·') : cena.indexOf('function* roteiroDele'), cena.indexOf('let t = 0;\n      while (t < 8'));
  const ds = [...dele.matchAll(/dura\(([\d.]+)/g)].map((m) => +m[1]);
  const [vira, cai, bate, para, fica, espera, dedo, peito, peito2, fecha, fecha2, braco] = ds;
  const total = vira + cai + 4 * (bate + para + fica) + espera + 5 * dedo + peito + peito2 + fecha + fecha2 + braco;
  check(ds.length === 12 && Math.abs(total - 18.6) < 0.05, `${total.toFixed(1)} s até apontar (o roteiro: 18,6)`);
  const flags = ['conta6frase', 'conta6dedos', 'conta6', 'conta6numero', 'varal6', 'varal6fundo', 'varal6ponto', 'varal6soponto', 'varal6fim'];
  const P = le('src/story/progress.ts');
  check(flags.every((f) => P.includes(`'${f}'`) && cena.includes(`'${f}'`)), `os marcos: ${flags.join(', ')}`);
  check(!/ctx\.(freeze|cutscene|lookAt|temaEscrivao|dieTalk|emprestaDado)/.test(cena) && !/block: true/.test(cena), 'nenhuma trava, câmera, balão nem música');
  check(!/sofaCena/.test(cena) && /from '\.\.\/varalRegra'/.test(cena), 'a cena do Sofá não foi tocada; a leitura é a dela, com duas respostas a mais');
  const T = le('src/story/conversas.ts');
  check(/id: 'varal'[^]*C6_VARAL\.cabeca[^]*C6_VARAL\.desvia[^]*C6_VARAL\.esquece[^]*C6_VARAL\.devolve/.test(T), 'nas Conversas: a frase dele e as três respostas dela (os números, não)');
}

console.log('\n── as palavras ──');
{
  const V = vocabulario();
  const CAP5 = ['ir', 'mem', 'escuro', 'lembrar'];
  const pede = [...new Set(S.laminas.flatMap((l) => l.palavras))];
  const mal = pede.filter((w) => !CAP5.includes(w) && !V.get(w)?.fortes);
  check(!mal.length, `as das lâminas já têm achado forte${mal.length ? `; FALTAM ${mal}` : ''}`);
  check(!pede.some((w) => ['voce', 'casa', 'crime', 'pena', 'condenado', 'sentenca', 'escrivao', 'lancar', 'denovo', 'perg', 'nunca', 'nao', 'sem', 'fora', 'julgar', 'escolher', 'acender'].includes(w)), 'nada da acusação nas lâminas');
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
