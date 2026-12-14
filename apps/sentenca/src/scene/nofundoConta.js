// A CONTA DOS ECOS DE «NO FUNDO» (a s13 do capítulo 3; DESIGN.md §213; PUZZLES.md Sala 57). JavaScript puro, sem dependências: a sala
// (rooms/c3nofundo.ts) e o verificador (tools/verify_c3_nofundo.mjs) usam ESTE arquivo, como a casa de pontos (gizPontos.js). Os tipos estão em
// nofundoConta.d.ts.
//
// A parede dos nove nichos é uma casa de pontos grande: o nicho i fica onde fica a covinha i (0..8, da esquerda para a direita de quem olha a parede,
// de cima para baixo). Um eco lê SÓ OS PONTOS do que se escreve na casa dele (as linhas e a moldura ele não sabe mais: HISTORIA.md B4), vê se esses
// pontos são os de alguma palavra (se não forem, abaixa a cabeça) e responde, em pontos de luz, QUANTAS PEDRAS há nos nichos desses pontos: o número
// (UM a CINCO), o anel do ZERO, ou MAIS a partir de seis (ele só conta uma mão). O mentiroso conta a parede ESPELHADA (troca a esquerda pela direita):
// é coerente consigo, e só difere dos outros nas palavras cujos pontos não são iguais dos dois lados.
export const ESPELHO = [2, 1, 0, 5, 4, 3, 8, 7, 6];
export const TETO = 6; // a partir daqui o eco escreve MAIS

// os pontos de um glifo do léxico (os pontos e as pontas das linhas), em ordem; [] se não tem ponto nenhum (o anel do ZERO, ECO, VAZIO)
export function pontosDe(g) {
  if (!g) return [];
  return [...new Set([...(g.p || []), ...(g.l || []).flat()])].sort((a, b) => a - b);
}
// as formas (conjuntos de pontos) que um eco reconhece: as de toda palavra do léxico que tem glifo e algum ponto
export function formasDoEco(lex) {
  const s = new Set();
  for (const w of lex) {
    const p = pontosDe(w.g);
    if (p.length) s.add(p.join(','));
  }
  return s;
}
// quantas pedras há nos nichos destes pontos (o mentiroso lê a parede espelhada)
export function conta(nichos, pontos, espelho) {
  let n = 0;
  for (const i of pontos) n += nichos[espelho ? ESPELHO[i] : i];
  return n;
}
// a resposta, como o eco a escreve: { anel: true } para o ZERO; senão os pontos (UM a CINCO, MAIS)
export const RESPOSTA = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], MAIS: [1, 3, 4, 5, 7] };
export function resposta(n) {
  if (n <= 0) return { anel: true, pontos: [] };
  if (n >= TETO) return { anel: false, pontos: RESPOSTA.MAIS };
  return { anel: false, pontos: RESPOSTA[n] };
}
// o que um eco responde ao que foi escrito (os pontos lidos): null = não é palavra (abaixa a cabeça); senão o número contado (TETO = MAIS)
export function responde(nichos, pontos, espelho, formas) {
  if (!pontos.length || !formas.has([...pontos].sort((a, b) => a - b).join(','))) return null;
  return Math.min(TETO, conta(nichos, pontos, espelho));
}

// O ANEL (o ZERO) escrito a giz numa casa: o giz forma uma volta em torno da covinha do meio, por dentro das outras covinhas, e não passa pelo meio.
// Sem isto o leitor da casa (gizPontos.js) leria o anel como o ponto do meio (UM). `pts`: os pontinhos [u, v] no plano da casa; `S`: o passo da grade
export function ehAnel(pts, S) {
  if (pts.length < 6) return false;
  const r = pts.map(([u, v]) => Math.hypot(u, v));
  const dentro = r.filter((x) => x >= 0.16 * S && x <= 0.85 * S).length;
  if (dentro < 0.85 * pts.length) return false;
  if (r.some((x) => x < 0.1 * S)) return false;
  const oct = new Set(pts.map(([u, v]) => Math.floor(((Math.atan2(v, u) + Math.PI) / (2 * Math.PI)) * 8) % 8));
  return oct.size >= 7;
}

// LÊ UMA TAMPA (o julgamento): em branco ou o anel = 0; UM a CINCO = o número; qualquer outra coisa = null (não é um número: a Casa recusa).
// `lido`: o que gizPontos.lerPontos leu na tampa (ou null, se está em branco)
export function numeroDaTampa(pts, S, lido) {
  if (!pts.length) return 0;
  if (ehAnel(pts, S)) return 0;
  const m = /^n([1-5])$/.exec(lido?.id ?? '');
  return m ? Number(m[1]) : null;
}

// O DESENHO DO ANEL a giz (para o verificador e os testes do jogo): uma volta de raio `r` em torno do meio, com o tremor da mão
export function desenharAnel(S, r = 0.45 * S, tremor = 0, rnd = Math.random) {
  const out = [];
  for (let a = 0; a < Math.PI * 2.05; a += 0.18) out.push([Math.cos(a) * r + (rnd() - 0.5) * 2 * tremor, Math.sin(a) * r + (rnd() - 0.5) * 2 * tremor]);
  return out;
}
