// AS REGRAS DA BATALHA (SISTEMA.md). Só contas e estado, sem tela: dá para simular lutas no Node (tools/simula.mjs).
export const MATERIAIS = {
  barro: { nome: 'Barro', vence: ['luz', 'ferro'] },
  madeira: { nome: 'Madeira', vence: ['barro', 'vidro'] },
  luz: { nome: 'Luz', vence: ['madeira', 'la'] },
  vidro: { nome: 'Vidro', vence: ['luz', 'la'] },
  la: { nome: 'Lã', vence: ['ferro', 'barro'] },
  ferro: { nome: 'Ferro', vence: ['vidro', 'madeira'] },
};
export const CALOR_MAX = 6, NV_QUEIMA = 7, TURNOS_QUEIMA = 3, MAX_GOLPES = 4;

// poder 0 = golpe de apoio. calor = quanto esquenta. peso = quanto demora até agir de novo (1 = normal)
export const GOLPES = {
  cabecada: { nome: 'Cabeçada', mat: 'barro', poder: 17, calor: 0, peso: 1, diz: 'Simples e sem esquentar.' },
  sopro: { nome: 'Sopro de Forno', mat: 'luz', poder: 27, calor: 2, peso: 1.1, diz: 'Fogo da garganta.' },
  telhado: { nome: 'Virar Telhado', mat: 'barro', poder: 0, calor: 0, peso: .8, efeito: 'guarda', diz: 'Corta pela metade o próximo dano.' },
  atoleiro: { nome: 'Atoleiro', mat: 'barro', poder: 29, calor: 2, peso: 1, efeito: 'lento', diz: 'Barro mole: atrasa a vez do inimigo.' },
  brasa: { nome: 'Brasa Viva', mat: 'luz', poder: 42, calor: 3, peso: 1.25, diz: 'O golpe mais quente.' },
  arranhao: { nome: 'Arranhão', mat: 'barro', poder: 15, calor: 0, peso: .8, diz: 'Rápido: a vez volta antes.' },
  lascas: { nome: 'Lascas', mat: 'vidro', poder: 25, calor: 2, peso: 1, diz: 'Pontas que brotam do chão.' },
  passo: { nome: 'Passo de Gato', mat: 'barro', poder: 0, calor: 0, peso: .5, efeito: 'agil', diz: 'Mais rápido por 3 turnos.' },
  presa: { nome: 'Presa de Louça', mat: 'barro', poder: 30, calor: 2, peso: 1, efeito: 'fura', diz: 'Ignora parte da defesa.' },
  chuva: { nome: 'Chuva de Lascas', mat: 'vidro', poder: 41, calor: 3, peso: 1.2, diz: 'Cai de uma vez só.' },
  bicada: { nome: 'Bicada', mat: 'vidro', poder: 16, calor: 0, peso: .95, diz: 'Simples e sem esquentar.' },
  leque: { nome: 'Leque de Luz', mat: 'luz', poder: 26, calor: 2, peso: 1, diz: 'Abre as cores em leque.' },
  reflexo: { nome: 'Reflexo', mat: 'vidro', poder: 0, calor: 0, peso: .8, efeito: 'reflexo', diz: 'Devolve parte do próximo golpe.' },
  estilhaco: { nome: 'Estilhaço', mat: 'vidro', poder: 30, calor: 2, peso: 1, diz: 'Vidro na direção certa.' },
  rosa: { nome: 'Rosa de Luz', mat: 'luz', poder: 42, calor: 3, peso: 1.2, diz: 'Todas as cores de uma vez.' },
  // só na Segunda Queima
  boca: { nome: 'Boca do Forno', mat: 'luz', poder: 52, calor: 0, peso: 1.2, diz: 'Abre o forno das costas.' },
  costura: { nome: 'Costura de Ouro', mat: 'barro', poder: 44, calor: 0, peso: 1, efeito: 'cura', diz: 'Fere e se conserta junto.' },
  vitral: { nome: 'Vitral Inteiro', mat: 'vidro', poder: 50, calor: 0, peso: 1.1, diz: 'A cauda toda acesa.' },
  // dos Desfeitos
  fiapo: { nome: 'Chicote de Fio', mat: 'la', poder: 17, calor: 0, peso: 1 },
  agulhada: { nome: 'Agulhada', mat: 'ferro', poder: 21, calor: 0, peso: 1.1 },
  no: { nome: 'Nó Cego', mat: 'la', poder: 11, calor: 0, peso: .9, efeito: 'lento' },
  tranco: { nome: 'Tranco', mat: 'madeira', poder: 19, calor: 0, peso: 1 },
  embalo: { nome: 'Embalo', mat: 'madeira', poder: 27, calor: 0, peso: 1.4 },
  farpas: { nome: 'Farpas', mat: 'madeira', poder: 15, calor: 0, peso: .8 },
  tampada: { nome: 'Tampada', mat: 'ferro', poder: 20, calor: 0, peso: 1 },
  ferver: { nome: 'Ferver', mat: 'ferro', poder: 0, calor: 0, peso: .8, efeito: 'ferver' },
  apito: { nome: 'Apito de Vapor', mat: 'ferro', poder: 47, calor: 0, peso: 1.3 },
};

// vida/força/defesa/pressa no nível 1 e o ganho por nível; `aprende` = o golpe de cada nível; `queima` = a forma evoluída
export const FEITOS = {
  telhinho: { nome: 'Telhinho', mat: 'barro', linha: 0, base: [44, 11, 13, 9], sobe: [7, 1.7, 2, 1.1], aprende: { 1: ['cabecada', 'sopro', 'telhado'], 6: ['atoleiro'], 8: ['brasa'] }, queima: { nome: 'Fornalho', linha: 1, golpe: 'boca' } },
  cobalto: { nome: 'Cobalto', mat: 'barro', linha: 2, base: [37, 12, 9, 14], sobe: [6, 1.9, 1.5, 1.7], aprende: { 1: ['arranhao', 'lascas', 'passo'], 6: ['presa'], 8: ['chuva'] }, queima: { nome: 'Lazúli', linha: 3, golpe: 'costura' } },
  vitral: { nome: 'Vitral', mat: 'vidro', linha: 4, base: [35, 13, 9, 12], sobe: [5.6, 2.1, 1.4, 1.5], aprende: { 1: ['bicada', 'leque', 'reflexo'], 6: ['estilhaco'], 8: ['rosa'] }, queima: { nome: 'Rosácea', linha: 5, golpe: 'vitral' } },
};
export const DESFEITOS = {
  emaranho: { nome: 'Emaranho', mat: 'la', linha: 6, nivel: 5, base: [62, 12, 9, 10], sobe: [9, 1.6, 1.5, 1], golpes: ['fiapo', 'agulhada', 'no'], xp: 52,
    pistas: ['Ele puxa um fio solto e enrola devagar, como quem embala alguém.', 'Cheira a sabão e a talco.', 'Numa ponta há um botão pequenino, menor que uma unha.'],
    era: 'a manta de um bebê', erradas: ['uma rede de pesca', 'o cachecol de um soldado', 'o tapete de uma sala'], volta: 'Manta', fala: 'Eu lembrei! Eu esquentava o pé dele.' },
  toco: { nome: 'Toco', mat: 'madeira', linha: 7, nivel: 6, base: [68, 13, 12, 8], sobe: [10, 1.7, 1.8, .9], golpes: ['tranco', 'embalo', 'farpas'], xp: 62,
    pistas: ['Mesmo parado, balança para a frente e para trás.', 'Os braços estão gastos bem onde alguém pousava as mãos.', 'Ele resmunga uma história comprida, sempre a mesma, sem chegar ao fim.'],
    era: 'a cadeira de quem contava histórias', erradas: ['a porta de um celeiro', 'a mesa de um açougue', 'o banco de uma igreja'], volta: 'Balanço', fala: 'O fim da história! Agora eu lembro do fim!' },
  chaleirao: { nome: 'Chaleirão', mat: 'ferro', linha: 8, nivel: 8, chefe: true, base: [150, 18, 15, 9], sobe: [16, 2.1, 1.9, 1], golpes: ['tampada', 'agulhada'], xp: 72,
    pistas: ['Solta o vapor em seis sopros. Sempre seis.', 'A tampa treme de alegria quando alguém senta por perto.', 'Por dentro, o fundo está gasto de tanto servir.'],
    era: 'a chaleira de uma mesa de seis', erradas: ['a caldeira de um navio', 'o sino de um quartel', 'o balde de um poço'], volta: 'Chaleira', fala: 'Sentem, sentem. Tem para todo mundo.' },
};
export const ITENS = { agua: { nome: 'Água fresca', diz: 'Esfria 3 de Calor.' }, unguento: { nome: 'Barbotina', diz: 'Cura 40% da vida.' } };

export const xpPara = (nv) => nv * 10;
const val = (d, nv, i) => d.base[i] + d.sobe[i] * (nv - 1);
export function novoFeito(id, nivel = 5) {
  const d = FEITOS[id], golpes = [];
  for (const n of Object.keys(d.aprende)) if (n <= nivel) golpes.push(...d.aprende[n]);
  return { id, nivel, xp: 0, golpes: golpes.slice(-MAX_GOLPES), rachas: 0, emendas: 0 };
}
export const vidaMax = (f) => Math.round(val(FEITOS[f.id], f.nivel, 0) * (1 - .1 * f.rachas));

// ── a luta ── (todo acontecimento vira uma linha em `eventos`, que a tela conta uma por uma)
export function criaLuta(time, idInimigo, sorte = Math.random) {
  const D = DESFEITOS[idInimigo];
  const lado = time.map((f) => {
    const d = FEITOS[f.id], k = 1 + .05 * f.emendas;
    return { ref: f, id: f.id, nome: d.nome, mat: d.mat, linha: d.linha, nivel: f.nivel, max: vidaMax(f), vida: vidaMax(f), forca: val(d, f.nivel, 1) * k, defesa: val(d, f.nivel, 2), pressa: val(d, f.nivel, 3), golpes: [...f.golpes], calor: 0, queima: 0, efeitos: {}, fora: false, rachas: f.rachas };
  });
  const v = Math.round(val(D, D.nivel, 0));
  const ini = { ini: true, id: idInimigo, nome: D.nome, mat: D.mat, linha: D.linha, nivel: D.nivel, max: v, vida: v, forca: val(D, D.nivel, 1), defesa: val(D, D.nivel, 2), pressa: val(D, D.nivel, 3), golpes: D.golpes, efeitos: {}, pistas: 0, furia: 0 };
  const L = { lado, ini, ativo: 0, rel: 0, eventos: [], fim: null, itens: { agua: 2, unguento: 2 }, sorte, tNosso: 0, tDele: 0 };
  L.tNosso = espera(lado[0], 1) * .9; L.tDele = espera(ini, 1);
  return L;
}
export const nosso = (L) => L.lado[L.ativo];
const pressaDe = (u) => u.pressa * (u.efeitos.agil ? 1.4 : 1) * (u.queima ? 1.2 : 1);
const espera = (u, peso) => (100 / pressaDe(u)) * peso;
export const vezDe = (L) => (L.tNosso <= L.tDele ? 'nosso' : 'dele');
// quem age nas próximas vezes, supondo golpes normais
export function fila(L, n = 6) {
  let a = L.tNosso, b = L.tDele; const r = [];
  while (r.length < n) if (a <= b) { r.push('nosso'); a += espera(nosso(L), 1); } else { r.push('dele'); b += espera(L.ini, 1); }
  return r;
}
export const encaixe = (matGolpe, matAlvo) => (MATERIAIS[matGolpe].vence.includes(matAlvo) ? 1.5 : MATERIAIS[matAlvo].vence.includes(matGolpe) ? .67 : 1);
const diz = (L, tipo, o = {}) => L.eventos.push({ tipo, ...o });
function dano(L, a, b, g) {
  const f = a.forca * (a.queima ? 1.25 : 1) * (a.furia ? 1.15 : 1), d = b.defesa * (b.queima ? 1.2 : 1) * (g.efeito === 'fura' ? .6 : 1);
  let n = g.poder * (f / d) * .72 * encaixe(g.mat, b.mat) * (g.mat === a.mat ? 1.15 : 1) * (.93 + L.sorte() * .14);
  if (b.efeitos.guarda) n *= .5;
  return Math.max(1, Math.round(n));
}
function fere(L, b, n, o) {
  b.vida = Math.max(0, b.vida - n); diz(L, 'dano', { alvo: b.ini ? 'dele' : 'nosso', n, vida: b.vida, ...o });
}
function golpeia(L, a, b, id) {
  const g = GOLPES[id];
  diz(L, 'golpe', { quem: a.ini ? 'dele' : 'nosso', id, nome: a.nome, golpe: g.nome, mat: g.mat, apoio: !g.poder });
  if (g.poder) {
    const e = encaixe(g.mat, b.mat), n = dano(L, a, b, g), refl = b.efeitos.reflexo;
    fere(L, b, n, { forte: e > 1, fraco: e < 1, guarda: !!b.efeitos.guarda });
    delete b.efeitos.guarda; delete b.efeitos.reflexo;
    if (refl && b.vida > 0) { diz(L, 'texto', { t: `${b.nome} devolve parte do golpe!` }); fere(L, a, Math.max(1, Math.round(n * .5)), {}); }
    if (g.efeito === 'cura') { const c = Math.min(a.max - a.vida, Math.round(a.max * .18)); if (c > 0) { a.vida += c; diz(L, 'cura', { alvo: a.ini ? 'dele' : 'nosso', n: c, vida: a.vida }); } }
    if (g.efeito === 'lento' && b.vida > 0) { if (b.ini) L.tDele += espera(b, .5); else L.tNosso += espera(b, .4); diz(L, 'texto', { t: `${b.nome} perde o passo.` }); }
  } else if (g.efeito === 'agil') { a.efeitos.agil = 4; diz(L, 'texto', { t: `${a.nome} fica mais rápido.` }); }
  else if (g.efeito === 'ferver') { a.fervendo = true; diz(L, 'texto', { t: 'A tampa treme. Vem coisa grande!' }); }
  else { a.efeitos[g.efeito] = true; diz(L, 'texto', { t: g.efeito === 'guarda' ? `${a.nome} se encolhe na casca.` : `${a.nome} vira um espelho.` }); }
}
// os outros descansam no banco e esfriam
function passaTurnoNosso(L, peso) {
  const u = nosso(L); if (u.efeitos.agil && --u.efeitos.agil <= 0) delete u.efeitos.agil;
  L.tNosso += espera(u, peso); L.lado.forEach((o, i) => { if (i !== L.ativo && !o.fora) o.calor = Math.max(0, o.calor - 1); });
}
function confere(L) {
  const i = L.ini, u = nosso(L);
  if (i.vida <= 0) { L.fim = 'quebrou'; diz(L, 'fim', { como: 'quebrou' }); return true; }
  for (const [k, q] of [[1, .8], [2, .6], [3, .42]]) if (i.pistas < k && i.vida <= i.max * q) { i.pistas = k; diz(L, 'pista', { k, t: DESFEITOS[i.id].pistas[k - 1] }); }
  if (u.vida <= 0 && !u.fora) {
    u.fora = true; u.queima = 0; u.calor = 0; u.efeitos = {}; if (u.ref.rachas < 3) u.ref.rachas++; diz(L, 'racha', { nome: u.nome, fora: true });
    if (L.lado.every((o) => o.fora)) { L.fim = 'perdeu'; diz(L, 'fim', { como: 'perdeu' }); return true; }
    L.precisaTrocar = true;
  }
  return false;
}
export const podeConsertar = (L) => L.ini.pistas >= 3;
export const podeQueimar = (L) => { const u = nosso(L); return u.nivel >= NV_QUEIMA && u.calor >= CALOR_MAX && !u.queima && !u.fora; };
export const golpesDe = (L) => { const u = nosso(L); return u.queima ? [...u.golpes.filter((g) => GOLPES[g].poder).slice(-3), FEITOS[u.id].queima.golpe] : u.golpes; };
export const vaiRachar = (L, id) => { const u = nosso(L); return !u.queima && GOLPES[id].calor > 0 && u.calor + GOLPES[id].calor > CALOR_MAX; };

// ações do jogador; devolvem os eventos do que aconteceu
export function age(L, acao) {
  L.eventos = []; if (L.fim) return L.eventos; const u = nosso(L);
  if (L.precisaTrocar && acao.tipo !== 'trocar') return L.eventos;
  if (acao.tipo === 'queimar') { // não gasta a vez: evolui e ainda golpeia
    if (podeQueimar(L)) { u.queima = TURNOS_QUEIMA; u.linha = FEITOS[u.id].queima.linha; u.nome = FEITOS[u.id].queima.nome; const c = Math.round(u.max * .15); u.vida = Math.min(u.max, u.vida + c); diz(L, 'queima', { nome: u.nome, de: FEITOS[u.id].nome, vida: u.vida }); }
    return L.eventos;
  }
  if (acao.tipo === 'golpe') {
    const g = GOLPES[acao.id], racha = vaiRachar(L, acao.id);
    golpeia(L, u, L.ini, acao.id);
    if (!u.queima && g.calor) { u.calor = Math.min(CALOR_MAX, u.calor + g.calor); diz(L, 'calor', { n: u.calor }); }
    if (racha && u.vida > 0) { if (u.ref.rachas < 3) u.ref.rachas++; u.rachas = u.ref.rachas; diz(L, 'racha', { nome: u.nome }); fere(L, u, Math.round(u.max * .15), {}); u.calor = 3; diz(L, 'calor', { n: 3 }); }
    if (u.queima && --u.queima === 0) { u.linha = FEITOS[u.id].linha; u.nome = FEITOS[u.id].nome; u.calor = 0; diz(L, 'apaga', { nome: u.nome }); }
    passaTurnoNosso(L, g.peso); confere(L); return L.eventos;
  }
  if (acao.tipo === 'trocar') {
    const n = L.lado[acao.i]; if (!n || n.fora || acao.i === L.ativo) return L.eventos;
    const forcado = L.precisaTrocar; if (u.queima) { u.queima = 0; u.calor = 0; u.linha = FEITOS[u.id].linha; u.nome = FEITOS[u.id].nome; }
    delete u.efeitos.guarda; delete u.efeitos.reflexo; L.ativo = acao.i; L.precisaTrocar = false; diz(L, 'troca', { nome: n.nome });
    if (forcado) L.tNosso = L.tDele + espera(n, .3); else passaTurnoNosso(L, .6);
    return L.eventos;
  }
  if (acao.tipo === 'item') {
    if (!L.itens[acao.id]) return L.eventos; L.itens[acao.id]--; diz(L, 'item', { t: `Lia usa ${ITENS[acao.id].nome}.` });
    if (acao.id === 'agua') { u.calor = Math.max(0, u.calor - 3); diz(L, 'calor', { n: u.calor }); }
    else { const c = Math.min(u.max - u.vida, Math.round(u.max * .4)); u.vida += c; diz(L, 'cura', { alvo: 'nosso', n: c, vida: u.vida }); }
    passaTurnoNosso(L, .7); return L.eventos;
  }
  if (acao.tipo === 'consertar') {
    if (!podeConsertar(L)) return L.eventos;
    if (acao.certo) { L.fim = 'consertou'; diz(L, 'fim', { como: 'consertou' }); }
    else { const i = L.ini, c = Math.round(i.max * .15); i.vida = Math.min(i.max, i.vida + c); i.furia = 1; diz(L, 'texto', { t: 'Não era isso. Ele se enfurece!' }); diz(L, 'cura', { alvo: 'dele', n: c, vida: i.vida }); passaTurnoNosso(L, 1); }
    return L.eventos;
  }
  return L.eventos;
}
export function ageInimigo(L) {
  L.eventos = []; if (L.fim || L.precisaTrocar) return L.eventos; const i = L.ini, u = nosso(L); let id;
  if (i.fervendo) { id = 'apito'; i.fervendo = false; i.descanso = 3; }
  else if (DESFEITOS[i.id].chefe && !(i.descanso > 0) && i.vida < i.max * .85) id = 'ferver';
  else { const p = i.golpes.map((g) => GOLPES[g].poder * encaixe(GOLPES[g].mat, u.mat) * (.5 + L.sorte())); id = i.golpes[p.indexOf(Math.max(...p))]; if (i.descanso) i.descanso--; }
  golpeia(L, i, u, id); L.tDele += espera(i, GOLPES[id].peso); confere(L); return L.eventos;
}
// ganha experiência: sobe de nível, aprende golpes (se já tem quatro, o jogador escolhe qual sai) e libera a Segunda Queima
export function ganha(f, xp) {
  const r = { niveis: [], aprendeu: [], escolher: [], queima: false }; f.xp += xp;
  while (f.xp >= xpPara(f.nivel)) {
    f.xp -= xpPara(f.nivel); f.nivel++; r.niveis.push(f.nivel); if (f.nivel === NV_QUEIMA) r.queima = true;
    for (const g of FEITOS[f.id].aprende[f.nivel] ?? []) if (f.golpes.length < MAX_GOLPES) { f.golpes.push(g); r.aprendeu.push(g); } else r.escolher.push(g);
  }
  return r;
}
