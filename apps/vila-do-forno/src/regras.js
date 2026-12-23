// AS REGRAS DA LUTA, 3 CONTRA 3 (SISTEMA.md). Só contas e estado, sem tela: dá para simular no Node (tools/simula.mjs).
export const ELEMENTOS = { // cada um vence dois e perde para dois
  fogo: { nome: 'Fogo', vence: ['folha', 'luz'] }, agua: { nome: 'Água', vence: ['fogo', 'terra'] }, folha: { nome: 'Folha', vence: ['agua', 'ceu'] },
  terra: { nome: 'Terra', vence: ['ceu', 'fogo'] }, ceu: { nome: 'Céu', vence: ['luz', 'agua'] }, luz: { nome: 'Luz', vence: ['terra', 'folha'] },
};
export const STATUS = ['Vida', 'Força', 'Defesa', 'Rapidez'];
export const FOLEGO_MAX = 6, NV_EVOLUI = 8;
export const encaixe = (a, b) => (ELEMENTOS[a].vence.includes(b) ? 1.5 : ELEMENTOS[b].vence.includes(a) ? 0.67 : 1);

// alvo: um | todos (inimigos) · aliado | time (os nossos) · si. custo = fôlego; o golpe simples (custo 0) devolve 2. peso = demora até agir de novo
const g = (nome, el, poder, custo, alvo, diz, x = {}) => ({ nome, el, poder, custo, alvo, diz, peso: 1, ...x });
export const GOLPES = {
  cabecada: g('Cabeçada', 'terra', 15, 0, 'um', 'Simples.'),
  casco: g('Casco Fechado', 'terra', 0, 1, 'si', 'Chama os golpes para si e leva só metade.', { efeito: 'provoca', peso: 0.8 }),
  sopro: g('Sopro Quente', 'fogo', 25, 2, 'um', 'Fogo da garganta.'),
  atoleiro: g('Atoleiro', 'terra', 15, 3, 'todos', 'Lama nos três: atrasa a vez deles.', { efeito: 'lento' }),
  brasa: g('Brasa Viva', 'fogo', 40, 4, 'um', 'Bem quente.', { peso: 1.15 }),
  fornalha: g('Fornalha', 'fogo', 31, 5, 'todos', 'Abre o forno das costas nos três.', { peso: 1.2 }),
  arranhao: g('Arranhão', 'agua', 13, 0, 'um', 'Rápido: a vez volta antes.', { peso: 0.8 }),
  respingo: g('Respingo Gelado', 'agua', 25, 2, 'um', 'Gelo que brota do chão.'),
  passo: g('Passo de Gato', 'agua', 0, 1, 'aliado', 'Um amigo fica mais rápido por 3 vezes.', { efeito: 'agil', peso: 0.6 }),
  presa: g('Presa Gelada', 'agua', 29, 3, 'um', 'Passa por boa parte da defesa.', { efeito: 'fura' }),
  chuva: g('Chuva Fria', 'agua', 21, 4, 'todos', 'Cai nos três.'),
  mare: g('Maré Alta', 'agua', 45, 5, 'um', 'Um golpe enorme que também cura quem dá.', { efeito: 'suga' }),
  bicada: g('Bicada', 'fogo', 14, 0, 'um', 'Simples.'),
  leque: g('Leque de Cores', 'luz', 15, 3, 'todos', 'Luz colorida nos três.'),
  espelho: g('Espelho', 'luz', 0, 2, 'aliado', 'O próximo golpe no amigo volta pela metade.', { efeito: 'espelho', peso: 0.8 }),
  pena: g('Pena Quente', 'fogo', 30, 3, 'um', 'Certeira.'),
  roda: g('Roda de Fogo', 'fogo', 41, 4, 'um', 'Gira e queima.', { peso: 1.15 }),
  aurora: g('Aurora', 'fogo', 32, 5, 'todos', 'A cauda toda acesa nos três.', { peso: 1.2 }),
  po: g('Pó de Luz', 'luz', 12, 0, 'um', 'Simples.'),
  acalanto: g('Acalanto', 'luz', 0, 2, 'aliado', 'Cura um amigo.', { cura: 0.38 }),
  clarao: g('Clarão', 'luz', 19, 2, 'um', 'Ofusca: ele bate mais fraco por 2 vezes.', { efeito: 'fraco' }),
  lamparina: g('Lamparina', 'luz', 0, 4, 'time', 'Cura um pouco os três.', { cura: 0.24 }),
  vagalumes: g('Vaga-lumes', 'luz', 20, 4, 'todos', 'Um enxame em cima dos três.'),
  noite: g('Noite Clara', 'luz', 0, 5, 'time', 'Cura os três e deixa todos mais fortes.', { cura: 0.34, efeito: 'forte', peso: 1.1 }),
  patada: g('Patada', 'folha', 16, 0, 'um', 'Simples.'),
  casca: g('Casca Dura', 'folha', 0, 1, 'aliado', 'O próximo golpe no amigo pega pela metade.', { efeito: 'escudo', peso: 0.7 }),
  redemoinho: g('Redemoinho', 'folha', 15, 3, 'todos', 'Folhas nos três.'),
  raiz: g('Raiz', 'folha', 25, 2, 'um', 'Prende o pé: atrasa a vez dele.', { efeito: 'lento' }),
  seiva: g('Seiva', 'folha', 0, 3, 'si', 'Se cura e fica mais forte por 3 vezes.', { cura: 0.35, efeito: 'forte', peso: 0.9 }),
  abraco: g('Abraço de Urso', 'folha', 52, 5, 'um', 'O golpe mais forte do time.', { peso: 1.2 }),
  marrada: g('Marrada', 'ceu', 15, 0, 'um', 'Simples.'),
  raio: g('Raio', 'ceu', 26, 2, 'um', 'Cai do céu.'),
  nevoa: g('Névoa', 'ceu', 9, 2, 'todos', 'Atrasa a vez dos três.', { efeito: 'lento' }),
  cobertor: g('Cobertor', 'ceu', 0, 3, 'time', 'O próximo golpe em cada um pega pela metade.', { efeito: 'escudo', peso: 0.9 }),
  trovoada: g('Trovoada', 'ceu', 21, 4, 'todos', 'Um raio em cada um.'),
  temporal: g('Temporal', 'ceu', 30, 6, 'todos', 'Raios nos três, e atrasa todos.', { efeito: 'lento', peso: 1.2 }),
  tapa: g('Tapa Elétrico', 'ceu', 14, 0, 'um', 'Rápido e simples.', { peso: 0.85 }),
  estalo: g('Estalo', 'ceu', 28, 2, 'um', 'A juba solta um raio.'),
  careta: g('Careta', 'ceu', 0, 1, 'si', 'Se anima: bate mais forte por 3 vezes.', { efeito: 'forte', peso: 0.7 }),
  corrente: g('Raio em Cadeia', 'ceu', 17, 3, 'todos', 'Pula de um para o outro.'),
  salto: g('Salto do Trovão', 'ceu', 42, 4, 'um', 'Cai de cima, com tudo.', { peso: 1.15 }),
  tempestade: g('Coroa de Raios', 'ceu', 33, 5, 'todos', 'Todos os raios de uma vez.', { peso: 1.2 }),
  focinhada: g('Focinhada', 'agua', 14, 0, 'um', 'Simples.'),
  banho: g('Banho Morno', 'agua', 0, 2, 'aliado', 'Cura um amigo.', { cura: 0.34 }),
  poca: g('Poça', 'agua', 17, 2, 'um', 'Escorrega: atrasa a vez dele.', { efeito: 'lento' }),
  calma: g('Calmaria', 'agua', 0, 3, 'time', 'O próximo golpe em cada um pega pela metade.', { efeito: 'escudo', peso: 0.9 }),
  cascata: g('Cascata', 'agua', 20, 4, 'todos', 'Água nos três.'),
  lagoa: g('Lagoa Funda', 'agua', 0, 5, 'time', 'Cura os três e protege todos.', { cura: 0.3, efeito: 'escudo', peso: 1.1 }),
  unhada: g('Unhada', 'fogo', 15, 0, 'um', 'Simples.'),
  brasinha: g('Rabo de Brasa', 'fogo', 25, 2, 'um', 'Uma volta e pronto.'),
  fumacinha: g('Fumacinha', 'fogo', 10, 2, 'todos', 'Arde o olho: os três batem mais fraco.', { efeito: 'fraco' }),
  linguada: g('Linguada', 'terra', 26, 3, 'um', 'Passa por boa parte da defesa.', { efeito: 'fura' }),
  fogueira: g('Fogueira', 'fogo', 21, 4, 'todos', 'Fogo nos três.'),
  incendio: g('Rabo de Fogueira', 'fogo', 49, 5, 'um', 'A cauda inteira acesa.', { peso: 1.2 }),
  // dos bichinhos do mato
  rolar: g('Rolar', 'folha', 15, 0, 'um'), ventania: g('Folhas ao Vento', 'folha', 11, 0, 'todos', '', { forte: 1 }),
  espirro: g("Espirro d'Água", 'agua', 15, 0, 'um'), mergulho: g('Mergulho', 'agua', 26, 0, 'um', '', { forte: 1, peso: 1.2 }),
  rabada: g('Rabada', 'fogo', 13, 0, 'um', '', { peso: 0.8 }), faisca: g('Faísca', 'fogo', 25, 0, 'um', '', { forte: 1 }),
  cavucada: g('Cavucada', 'terra', 17, 0, 'um'), lama: g('Bola de Lama', 'terra', 13, 0, 'um', '', { forte: 1, efeito: 'lento' }),
  bicadinha: g('Bicadinha', 'ceu', 14, 0, 'um'), cantiga: g('Cantiga', 'ceu', 0, 0, 'aliado', '', { forte: 1, cura: 0.2 }),
  pulo: g('Pulo', 'luz', 14, 0, 'um', '', { peso: 0.85 }), brilho: g('Brilho', 'luz', 14, 0, 'um', '', { forte: 1, efeito: 'fraco' }),
};

// n = vida, força, defesa, rapidez no nível 1; s = quanto sobe por nível; aprende[nível] = golpe; fig = o número da figura (folha×6 + linha; a evolução é a seguinte)
export const PARCEIROS = {
  vitral: { nome: 'Vitral', el: 'fogo', fig: 6, papel: 'Ataque', diz: 'Ave vaidosa. Acerta os três de uma vez.', n: [42, 13, 9, 11], s: [6, 2, 1.4, 0.9], aprende: { 1: ['bicada', 'leque', 'espelho'], 3: ['pena'], 5: ['roda'] }, evolui: { nome: 'Rosácea', golpe: 'aurora' } },
  cobalto: { nome: 'Cobalto', el: 'agua', fig: 8, papel: 'Veloz', diz: 'Lince orgulhoso. Age mais vezes que todo mundo.', n: [43, 12, 9, 13], s: [6.2, 1.8, 1.4, 1.1], aprende: { 1: ['arranhao', 'respingo', 'passo'], 3: ['presa'], 5: ['chuva'] }, evolui: { nome: 'Lazúli', golpe: 'mare' } },
  trisco: { nome: 'Trisco', el: 'ceu', fig: 10, papel: 'Ataque', diz: 'Mico elétrico, não para quieto. Bate muito e aguenta pouco.', n: [39, 13, 8, 12], s: [5.7, 2, 1.3, 1], aprende: { 1: ['tapa', 'estalo', 'careta'], 3: ['corrente'], 5: ['salto'] }, evolui: { nome: 'Trovisco', golpe: 'tempestade' } },
  telhinho: { nome: 'Telhinho', el: 'terra', fig: 12, papel: 'Protetor', diz: 'Tatu de casco colorido. Segura os golpes pelos amigos.', n: [56, 10, 14, 8], s: [8, 1.5, 2, 0.7], aprende: { 1: ['cabecada', 'casco', 'sopro'], 3: ['atoleiro'], 5: ['brasa'] }, evolui: { nome: 'Fornalho', golpe: 'fornalha' } },
  capim: { nome: 'Capim', el: 'agua', fig: 14, papel: 'Cura', diz: 'Capivara. Nada tira a calma dela, nem você.', n: [52, 10, 12, 8], s: [7.4, 1.5, 1.7, 0.7], aprende: { 1: ['focinhada', 'banho', 'poca'], 3: ['calma'], 5: ['cascata'] }, evolui: { nome: 'Remanso', golpe: 'lagoa' } },
  nuvelo: { nome: 'Nuvelo', el: 'ceu', fig: 16, papel: 'Controle', diz: 'Ovelha de nuvem, sempre com sono. Atrasa os adversários.', n: [47, 11, 11, 10], s: [6.8, 1.7, 1.6, 0.8], aprende: { 1: ['marrada', 'raio', 'nevoa'], 3: ['cobertor'], 5: ['trovoada'] }, evolui: { nome: 'Trovelão', golpe: 'temporal' } },
  bolota: { nome: 'Bolota', el: 'folha', fig: 18, papel: 'Força', diz: 'Ursinho teimoso. Bate forte e protege os outros.', n: [52, 13, 11, 8], s: [7.4, 1.9, 1.6, 0.7], aprende: { 1: ['patada', 'casca', 'redemoinho'], 3: ['raiz'], 5: ['seiva'] }, evolui: { nome: 'Carvalhão', golpe: 'abraco' } },
  lumari: { nome: 'Lumari', el: 'luz', fig: 20, papel: 'Cura', diz: 'Mariposa calma. Cuida de quem está cansado.', n: [44, 10, 10, 11], s: [6.4, 1.5, 1.5, 0.9], aprende: { 1: ['po', 'acalanto', 'clarao'], 3: ['lamparina'], 5: ['vagalumes'] }, evolui: { nome: 'Luzerna', golpe: 'noite' } },
  tamico: { nome: 'Tamico', el: 'fogo', fig: 22, papel: 'Ataque', diz: 'Tamanduá curioso. O focinho chega antes dele.', n: [45, 12, 10, 10], s: [6.5, 1.8, 1.5, 0.9], aprende: { 1: ['unhada', 'brasinha', 'fumacinha'], 3: ['linguada'], 5: ['fogueira'] }, evolui: { nome: 'Fogaréu', golpe: 'incendio' } },
};
export const TIMES = {
  ofensivo: { nome: 'Time Ofensivo', ids: ['vitral', 'cobalto', 'trisco'], diz: 'Rápido e forte, mas aguenta pouco e não se cura. Ganhe antes de apanhar.' },
  defensivo: { nome: 'Time Defensivo', ids: ['telhinho', 'capim', 'nuvelo'], diz: 'Protege, cura e atrasa. As lutas são mais longas e mais seguras.' },
  equilibrado: { nome: 'Time Equilibrado', ids: ['bolota', 'lumari', 'tamico'], diz: 'Um pouco de tudo. Bom para começar.' },
};
export const MATO = {
  ourico: { nome: 'Folhiço', el: 'folha', fig: 24, n: [40, 10, 10, 8], s: [6.8, 1.6, 1.7, 0.8], golpes: ['rolar', 'ventania'] },
  lontra: { nome: 'Nenúfa', el: 'agua', fig: 25, n: [40, 10, 9, 9], s: [6.6, 1.7, 1.5, 0.8], golpes: ['espirro', 'mergulho'] },
  esquilo: { nome: 'Faísco', el: 'fogo', fig: 26, n: [34, 11, 8, 11], s: [5.8, 1.8, 1.4, 1], golpes: ['rabada', 'faisca'] },
  toupeira: { nome: 'Toupim', el: 'terra', fig: 27, n: [44, 10, 11, 7], s: [7.4, 1.6, 1.7, 0.6], golpes: ['cavucada', 'lama'] },
  coruja: { nome: 'Pufim', el: 'ceu', fig: 28, n: [36, 9, 9, 10], s: [6, 1.6, 1.5, 0.9], golpes: ['bicadinha', 'cantiga'] },
  lebre: { nome: 'Lebrilho', el: 'luz', fig: 29, n: [34, 10, 8, 12], s: [5.8, 1.7, 1.4, 1], golpes: ['pulo', 'brilho'] },
};
export const ITENS = {
  fruta: { nome: 'Fruta doce', diz: 'Cura metade da vida de um amigo.', preco: 12 },
  cha: { nome: 'Chá de hortelã', diz: 'Devolve 4 de fôlego.', preco: 10 },
  mel: { nome: 'Pote de mel', diz: 'Acorda um amigo cansado, com metade da vida.', preco: 30 },
};

export const xpPara = (nv) => 10 + 20 * nv + 3 * nv * nv;
const val = (d, nv, i) => d.n[i] + d.s[i] * (nv - 1);
const FORMA = 1.12; // quanto a evolução melhora cada número
export const novoParceiro = (id, nivel = 1) => {
  const f = { id, nivel, xp: 0, golpes: [], evoluido: false, vida: null };
  for (const n of Object.keys(PARCEIROS[id].aprende)) if (n <= nivel) f.golpes.push(...PARCEIROS[id].aprende[n]);
  if (nivel >= NV_EVOLUI) { f.evoluido = true; f.golpes.push(PARCEIROS[id].evolui.golpe); }
  return f;
};
export const numeros = (f) => { const k = f.evoluido ? FORMA : 1; return [0, 1, 2, 3].map((i) => val(PARCEIROS[f.id], f.nivel, i) * k); };
export const vidaMax = (f) => Math.round(numeros(f)[0]);
export const vidaDe = (f) => f.vida ?? vidaMax(f); // null = cheia
export const nomeDe = (f) => (f.evoluido ? PARCEIROS[f.id].evolui.nome : PARCEIROS[f.id].nome);
export const figDe = (f) => PARCEIROS[f.id].fig + (f.evoluido ? 1 : 0);

// ── a luta ── todo acontecimento vira uma linha em `eventos`, que a tela conta uma por uma
const espera = (u, peso = 1) => (100 / (u.pressa * (u.ef.agil ? 1.4 : 1))) * peso;
export function criaLuta(time, mato, itens = {}, sorte = Math.random) {
  const base = (x) => ({ ef: {}, folego: 0, ...x });
  const nossos = time.map((f, i) => { const [, forca, defesa, pressa] = numeros(f); return base({ k: i, nosso: true, ref: f, nome: nomeDe(f), el: PARCEIROS[f.id].el, fig: figDe(f), nivel: f.nivel, max: vidaMax(f), vida: vidaDe(f), forca, defesa, pressa, golpes: f.golpes, folego: 2 }); });
  const deles = mato.map((m, i) => { const d = MATO[m.id], k = 1 + 0.024 * (m.nivel - 1); return base({ k: 3 + i, nosso: false, id: m.id, nome: d.nome, el: d.el, fig: d.fig, nivel: m.nivel, max: Math.round(val(d, m.nivel, 0) * k), vida: Math.round(val(d, m.nivel, 0) * k), forca: val(d, m.nivel, 1) * k, defesa: val(d, m.nivel, 2), pressa: val(d, m.nivel, 3), golpes: d.golpes, conta: i }); });
  // dois iguais ganham um número no nome
  for (const u of deles) { const ig = deles.filter((o) => o.id === u.id); if (ig.length > 1) u.rotulo = `${u.nome} ${ig.indexOf(u) + 1}`; } for (const u of deles) if (u.rotulo) u.nome = u.rotulo;
  const L = { u: [...nossos, ...deles], itens, sorte, eventos: [], fim: null };
  for (const u of L.u) u.t = espera(u) * (0.75 + sorte() * 0.25) * (u.nosso ? 0.95 : 1);
  for (const u of deles) planeja(L, u);
  return L;
}
export const vivos = (L, nosso) => L.u.filter((u) => u.nosso === nosso && u.vida > 0);
export const vez = (L) => L.u.filter((u) => u.vida > 0).reduce((a, b) => (b.t < a.t ? b : a));
export function fila(L, n = 8) { // quem age nas próximas vezes, supondo golpes normais
  const t = L.u.map((u) => (u.vida > 0 ? u.t : Infinity)), r = [];
  while (r.length < n) { const i = t.indexOf(Math.min(...t)); r.push(L.u[i]); t[i] += espera(L.u[i]); }
  return r;
}
const diz = (L, tipo, o = {}) => L.eventos.push({ tipo, ...o });
// o bichinho do mato já avisa o que vai fazer e em quem: dá para se preparar
function planeja(L, u) {
  const [simples, forte] = u.golpes, ferido = vivos(L, false).filter((o) => o.vida < o.max * 0.65).sort((a, b) => a.vida / a.max - b.vida / b.max)[0];
  let id = u.conta++ % 3 === 2 ? forte : simples; if (GOLPES[id].cura && !ferido) id = simples;
  const x = GOLPES[id], op = vivos(L, true); let alvo = null;
  if (x.alvo === 'aliado') alvo = ferido.k;
  else if (x.alvo === 'um' && op.length) alvo = op.map((o) => [o.k, (0.4 + L.sorte()) * encaixe(x.el, o.el) * (1.25 - (0.4 * o.vida) / o.max)]).sort((a, b) => b[1] - a[1])[0][0];
  u.plano = { id, alvo };
}
function fere(L, a, b, n, o = {}) {
  b.vida = Math.max(0, b.vida - n); diz(L, 'dano', { k: b.k, n, vida: b.vida, el: o.el ?? a.el, ...o });
  if (b.vida <= 0) { b.ef = {}; b.folego = 0; diz(L, 'cansou', { k: b.k, nome: b.nome }); }
}
export function previsto(a, b, id) { // o dano médio, para a tela e para quem simula
  const x = GOLPES[id]; if (!x.poder) return 0;
  const f = a.forca * (a.ef.forte ? 1.3 : 1) * (a.ef.fraco ? 0.7 : 1), d = b.defesa * (x.efeito === 'fura' ? 0.6 : 1);
  return x.poder * (f / d) * 0.8 * encaixe(x.el, b.el) * (x.el === a.el ? 1.1 : 1) * (b.ef.escudo || b.ef.provoca || b.ef.defende ? 0.5 : 1);
}
function golpeia(L, a, id, alvo) {
  const x = GOLPES[id], meus = vivos(L, a.nosso), outros = vivos(L, !a.nosso); let alvos;
  if (x.alvo === 'todos') alvos = outros; else if (x.alvo === 'time') alvos = meus; else if (x.alvo === 'si') alvos = [a];
  else { const lista = x.alvo === 'aliado' ? meus : outros; alvos = [lista.find((u) => u.k === alvo) ?? lista[0]]; if (x.alvo === 'um') { const p = outros.find((u) => u.ef.provoca); if (p) alvos = [p]; } }
  diz(L, 'golpe', { k: a.k, id, alvos: alvos.map((u) => u.k), nome: a.nome });
  for (const b of alvos) {
    if (x.poder) {
      const e = encaixe(x.el, b.el), n = Math.max(1, Math.round(previsto(a, b, id) * (0.93 + L.sorte() * 0.14))), esp = b.ef.espelho, meio = !!(b.ef.escudo || b.ef.provoca || b.ef.defende);
      delete b.ef.escudo; delete b.ef.espelho; fere(L, a, b, n, { forte: e > 1, resiste: e < 1, meio, el: x.el });
      if (esp && a.vida > 0) { diz(L, 'texto', { t: 'O Espelho devolve metade!' }); fere(L, b, a, Math.max(1, Math.round(n * 0.5)), { el: 'luz' }); }
      if (x.efeito === 'suga' && a.vida > 0) cura(L, a, 0.2);
      if (b.vida > 0 && x.efeito === 'lento') { b.t += espera(b, 0.45); diz(L, 'efeito', { k: b.k, t: 'atrasou' }); }
      if (b.vida > 0 && x.efeito === 'fraco') { b.ef.fraco = 2; diz(L, 'efeito', { k: b.k, t: 'ofuscado' }); }
    } else {
      if (x.cura) cura(L, b, x.cura);
      if (x.efeito) { b.ef[x.efeito] = ['agil', 'forte'].includes(x.efeito) ? 3 + (b === a ? 1 : 0) : 1; diz(L, 'efeito', { k: b.k, t: { provoca: 'aqui!', agil: 'rápido', forte: 'forte', escudo: 'protegido', espelho: 'espelho' }[x.efeito], bom: true }); }
    }
  }
}
function cura(L, u, q) { const c = Math.min(u.max - u.vida, Math.round(u.max * q)); u.vida += c; diz(L, 'cura', { k: u.k, n: c, vida: u.vida }); }
function comeca(u) { delete u.ef.provoca; delete u.ef.defende; } // o que dura até a vez de novo
function termina(L, u, peso) {
  for (const e of ['agil', 'forte', 'fraco']) if (u.ef[e] && --u.ef[e] <= 0) delete u.ef[e];
  u.t += espera(u, peso);
  if (!vivos(L, false).length) L.fim = 'venceu'; else if (!vivos(L, true).length) L.fim = 'perdeu';
  if (!L.fim) for (const o of vivos(L, false)) { const x = GOLPES[o.plano.id], b = o.plano.alvo === null ? null : L.u[o.plano.alvo]; if (b && (b.vida <= 0 || (x.cura && b.vida >= b.max))) { o.conta--; planeja(L, o); } }
}
export const podeUsar = (u, id) => u.folego >= GOLPES[id].custo;
export const alvosDe = (L, u, id) => { const a = GOLPES[id].alvo; return a === 'um' ? vivos(L, !u.nosso) : a === 'aliado' ? vivos(L, u.nosso) : null; }; // null = não precisa escolher
export const alvosItem = (L, id) => L.u.filter((u) => u.nosso && (id === 'mel' ? u.vida <= 0 : u.vida > 0 && (id === 'fruta' ? u.vida < u.max : u.folego < FOLEGO_MAX)));

export function age(L, acao) { // a vez de um dos nossos
  L.eventos = []; const u = vez(L); if (L.fim || !u.nosso) return L.eventos;
  if (acao.tipo === 'fugir') { L.fim = 'fugiu'; return L.eventos; }
  if (acao.tipo === 'golpe') {
    const x = GOLPES[acao.id]; if (!podeUsar(u, acao.id)) return L.eventos; comeca(u);
    u.folego = Math.min(FOLEGO_MAX, u.folego - x.custo + (x.custo ? 0 : 2)); golpeia(L, u, acao.id, acao.alvo); termina(L, u, x.peso);
  }
  if (acao.tipo === 'defender') { comeca(u); u.ef.defende = 1; u.folego = Math.min(FOLEGO_MAX, u.folego + 2); diz(L, 'texto', { t: `${u.nome} se protege e recupera o fôlego.` }); termina(L, u, 0.75); }
  if (acao.tipo === 'item') {
    const b = L.u[acao.alvo]; if (!L.itens[acao.id] || !alvosItem(L, acao.id).includes(b)) return L.eventos; comeca(u); L.itens[acao.id]--;
    diz(L, 'texto', { t: `${ITENS[acao.id].nome} para ${b.nome}!` });
    if (acao.id === 'fruta') cura(L, b, 0.5); if (acao.id === 'cha') { b.folego = Math.min(FOLEGO_MAX, b.folego + 4); diz(L, 'efeito', { k: b.k, t: 'fôlego!', bom: true }); }
    if (acao.id === 'mel') { b.t = Math.max(b.t, u.t) + espera(b, 0.6); diz(L, 'acorda', { k: b.k }); cura(L, b, 0.5); }
    termina(L, u, 0.8);
  }
  return L.eventos;
}
export function ageMato(L) {
  L.eventos = []; const u = vez(L); if (L.fim || u.nosso) return L.eventos;
  const { id, alvo } = u.plano; golpeia(L, u, id, alvo); if (u.vida > 0) planeja(L, u); termina(L, u, GOLPES[id].peso); return L.eventos;
}
// ── depois da luta ──
export const premio = (L) => { const d = L.u.filter((u) => !u.nosso); return { xp: d.reduce((s, u) => s + 7 + 4 * u.nivel, 0), moedas: d.reduce((s, u) => s + 2 + u.nivel, 0) }; };
export const guardaVida = (L) => { for (const u of L.u) if (u.nosso) u.ref.vida = u.vida >= u.max ? null : u.vida; };
export function ganha(f, xp) {
  const r = { niveis: 0, aprendeu: [], evoluiu: false }; f.xp += xp;
  while (f.xp >= xpPara(f.nivel)) {
    const antes = vidaMax(f); f.xp -= xpPara(f.nivel); f.nivel++; r.niveis++; const novos = [...(PARCEIROS[f.id].aprende[f.nivel] ?? [])];
    if (f.nivel === NV_EVOLUI) { f.evoluido = true; r.evoluiu = true; novos.push(PARCEIROS[f.id].evolui.golpe); }
    f.golpes.push(...novos); r.aprendeu.push(...novos); if (f.vida) f.vida += vidaMax(f) - antes;
  }
  return r;
}
