// A REGRA DO CASTELO DE CARTAS (cap. 6, s11 «Pescoço Duro»; docs/cap6/puzzles.md §12). JavaScript puro: a sala (rooms/c6pescoco.ts) e o verificador
// (tools/verify_c6_pescoco.mjs) usam ESTE arquivo. Os tipos: cartasRegra.d.ts.
//
// O corte da torre, de frente: `N` vãos (0 a N-1, da esquerda para a direita) entre os apoios 0 a N (o 0 e o N são a rocha), e `K` andares (0 = o de baixo).
// Em cada apoio de cada andar há uma LÂMINA em pé ('r' = com frase, risca-se; 'x' = não se risca),
// um ARCO ('a': segura, e passa-se por baixo) ou nada ('.'). O chão do andar k (k ≥ 1) são LAJES deitadas de um
// apoio a outro: { k, a, b }, em cima das lâminas do andar k-1. `fixos` = chão que é da rocha: [k, vão]; `escadas` = lances da rocha, do
// andar k ao k+1: [k, vão].
//  1. Uma laje fica deitada enquanto tem as duas pontas em cima de alguma coisa. Perdida UMA, essa ponta desce ao chão do andar de baixo, e a laje vira RAMPA.
//  2. A ponta que desceu pousa no lugar da lâmina: essa já não volta (nada volta em cima de uma coisa).
//  3. Perdidas as duas, ou o que segurava a ponta de baixo, a laje parte-se e cai: fica o buraco.
// O que tombou fica tombado (a regra 5 do NÃO).
export const DEITADA = 0;
export const BAIXA_A = 1; // (a ponta `a`, a da esquerda, em baixo)
export const BAIXA_B = 2;
export const CAIU = 3;

export const lam = (k, b) => `l${k}${b}`;
// `J` = { N, K, el: [andar][apoio 1..N-1], lajes, fixos }; `L` = o estado de cada laje; `fora` = os ids das lâminas que não são agora (o dado, o eco, ou alguém dentro)
const tipo = (J, k, b) => (b === 0 || b === J.N ? 'x' : (J.el[k]?.[b - 1] ?? '.'));
export const calcada = (J, L, k, b) => J.lajes.some((l, i) => l.k === k + 1 && ((l.a === b && L[i] === BAIXA_A) || (l.b === b && L[i] === BAIXA_B)));
export function emPe(J, L, fora, k, b) {
  const t = tipo(J, k, b);
  return t === 'x' || (t === 'r' && !fora.includes(lam(k, b)) && !calcada(J, L, k, b));
}
export const segura = (J, L, fora, k, b) => tipo(J, k, b) === 'a' || emPe(J, L, fora, k, b);
export const chao = (J, L, k, i) => k === 0 || J.fixos.some(([q, v]) => q === k && v === i) || J.lajes.some((l, n) => l.k === k && l.a <= i && i < l.b && L[n] === DEITADA);
// na altura do chão do andar k, no apoio b, há onde uma ponta pousar?
const pousa = (J, L, fora, k, b) => k === 0 || segura(J, L, fora, k - 1, b) || chao(J, L, k, b) || chao(J, L, k, b - 1);
// deixa cair o que tem de cair; devolve o estado novo das lajes
export function assenta(J, L0, fora) {
  const L = [...L0];
  for (let mudou = true; mudou; ) {
    mudou = false;
    J.lajes.forEach((l, i) => {
      const e = L[i];
      if (e === CAIU) return;
      const [pa, pb] = [segura(J, L, fora, l.k - 1, l.a), segura(J, L, fora, l.k - 1, l.b)];
      let n = e;
      if (e === DEITADA) n = pa && pb ? e : !pa && !pb ? CAIU : pousa(J, L, fora, l.k - 1, pa ? l.b : l.a) ? (pa ? BAIXA_B : BAIXA_A) : CAIU;
      else if (e === BAIXA_A) n = pb && pousa(J, L, fora, l.k - 1, l.a) ? e : CAIU;
      else n = pa && pousa(J, L, fora, l.k - 1, l.b) ? e : CAIU;
      if (n !== e) ((L[i] = n), (mudou = true));
    });
  }
  return L;
}

// ── ONDE SE PISA ── `f k,i` = o chão do vão i no andar k; `r n` = em cima da laje n tombada; `d k,b` = no lugar de uma lâmina que não é
// o que está do lado `s` (-1 a esquerda, 1 a direita) do apoio b, à altura do andar k; null = um buraco (ou a rocha)
export function lado(J, L, k, b, s) {
  const i = s < 0 ? b - 1 : b;
  if (i < 0 || i >= J.N) return undefined;
  const em = (l) => (s < 0 ? l.b === b : l.a === b);
  const pe = J.lajes.findIndex((l, n) => l.k === k + 1 && em(l) && L[n] === (s < 0 ? BAIXA_B : BAIXA_A));
  if (pe >= 0) return `r${pe}`;
  if (chao(J, L, k, i)) return `f${k},${i}`;
  const alto = J.lajes.findIndex((l, n) => l.k === k && em(l) && L[n] === (s < 0 ? BAIXA_A : BAIXA_B));
  return alto >= 0 ? `r${alto}` : null;
}
// caindo no vão i, abaixo do chão do andar k
export function cai(J, L, k, i) {
  for (let q = k; q >= 1; q--) {
    const r = J.lajes.findIndex((l, n) => l.k === q && l.a <= i && i < l.b && (L[n] === BAIXA_A || L[n] === BAIXA_B));
    if (r >= 0) return `r${r}`;
    if (chao(J, L, q - 1, i)) return `f${q - 1},${i}`;
  }
  return `f0,${i}`;
}
// todas as passagens: { vai: Map sítio → [sítios] (nos dois sentidos), quedas: Map sítio → [sítios] (só para baixo) }
export function passagens(J, L, fora) {
  const vai = new Map();
  const quedas = new Map();
  const liga = (m, a, b) => (m.has(a) ? m.get(a) : m.set(a, []).get(a)).push(b);
  for (const [k, i] of J.escadas ?? []) (liga(vai, `f${k},${i}`, `f${k + 1},${i}`), liga(vai, `f${k + 1},${i}`, `f${k},${i}`));
  for (let k = 0; k <= J.K; k++)
    for (let b = 1; b < J.N; b++) {
      if (k < J.K && emPe(J, L, fora, k, b)) continue;
      const [e, d] = [lado(J, L, k, b, -1), lado(J, L, k, b, 1)];
      if (!e && !d) continue;
      const m = `d${k},${b}`;
      for (const [q, i] of [[e, b - 1], [d, b]])
        if (q) (liga(vai, q, m), liga(vai, m, q));
        else if (k > 0) liga(quedas, m, cai(J, L, k, i));
    }
  return { vai, quedas };
}
export function regiao(P, de) {
  const v = new Set([de]);
  for (const s of v) for (const q of P.vai.get(s) ?? []) v.add(q);
  return v;
}
// onde fica quem estava em `s` depois de as lajes mudarem de L para M
export function segue(J, L, M, s) {
  if (s[0] === 'd' || s[0] === 'p') return s; // (`p`: fora do castelo, no poço)
  if (s[0] === 'r') return M[+s.slice(1)] === CAIU ? cai(J, M, J.lajes[+s.slice(1)].k, J.lajes[+s.slice(1)].a) : s;
  const [k, i] = s.slice(1).split(',').map(Number);
  if (chao(J, M, k, i)) return s;
  const n = J.lajes.findIndex((l, q) => l.k === k && l.a <= i && i < l.b && M[q] !== CAIU);
  return n >= 0 ? `r${n}` : cai(J, M, k, i);
}
