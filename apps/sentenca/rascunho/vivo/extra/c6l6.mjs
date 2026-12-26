// A LÍNGUA DO CAPÍTULO 6, sala por sala: o que cada uma ensina (com a prova no código dela) e o que cada uma pede (lido do bloco SALA dela). Usam-no
// verify_c6_vocabulario.mjs e os verificadores das salas. Os capítulos 1 a 4 vêm dos verificadores deles (entao_modelo.mjs, `vocabulario`).
import { readFileSync } from 'node:fs';
import { vocabulario } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
import { lerSala6 } from '/home/user/dungeon-depths/apps/sentenca/tools/nao_modelo.mjs';

const LEX = JSON.parse(readFileSync(new URL('file:///home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json', import.meta.url), 'utf8'));
// a palavra que sobra tirado o NÃO de dentro (null: não o tem)
const semONao = (w) => {
  const p = Object.values(LEX).find((q) => q.id === w)?.c;
  return p?.length === 2 && p[0] === 'atravessar' ? p[1] : null;
};

const le = (arq) => readFileSync(new URL(`file:///home/user/dungeon-depths/apps/sentenca/src/scene/rooms/${arq}.ts`, import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
// os achados do capítulo 5 que o 6 usa
const CAP5 = [
  { sala: 'cap. 5, s7 Boca Seca', arq: 'c5bocaseca', ensina: { ir: /"achado"/ } },
  { sala: 'cap. 5, s11 Quem Vem Lá', arq: 'c5quemvemla', ensina: { vir: /\(\['vir', 'ir'\] as const\)\.map/ } },
  { sala: 'cap. 5, s12 Parapeito', arq: 'c5parapeito', ensina: { acima: /"ensaio": \["acima"/, abaixo: /"ensaio": \["acima", "abaixo"\]/ } },
  { sala: 'cap. 5, s14 Cinza Fria', arq: 'c5cinzafria', ensina: { fogo: /"achado": \{[^}]*"palavra": "fogo"/ } },
];
// as palavras da s15 vêm de src/story/c6textos.ts (C6_PASSOS): a porta, os arcos, a estela e as duas fileiras que se procuram na parede (as outras são as frases do capítulo)
const passos15 = () => {
  const s = readFileSync(new URL('file:///home/user/dungeon-depths/apps/sentenca/src/story/c6textos.ts', import.meta.url), 'utf8');
  const b = s.slice(s.indexOf('export const C6_PASSOS'));
  return ['porta', 'certa', 'arco1', 'arco2', 'entaipado', 'estela'].flatMap((n) => [...b.match(new RegExp(`\\n  ${n}: (\\[.*\\]),`))[1].matchAll(/'([a-z0-9]+)'/g)].map((m) => m[1]));
};
// na ordem do caminho. `ensina`: a palavra e a prova de que o achado está lá (figura, rótulo ou efeito); `pede`: o que é preciso ler para resolver
export const CAP6 = [
  { sala: 's1 Papel em Pé', arq: 'c6papelempe', ensina: { atravessar: /nao: true/ }, pede: (S) => S.porta.palavras },
  { sala: 's2 Por um Triz', arq: 'c6porumtriz', ensina: {}, pede: (S) => S.porta.flat() },
  { sala: 's3 Boca Fechada', arq: 'c6bocafechada', ensina: { com: /relevoS3\(kit, A, w/, dentro: /relevoS3\(kit, A, w/, condenado: /condenadoS3\(/ }, pede: (S) => [...S.porta.palavras, ...S.frases.map((f) => f.diz), ...S.coisas] },
  { sala: 's4 A Mais Nova', arq: 'c6amaisnova', ensina: {}, pede: () => [] },
  { sala: 's5 Retrato', arq: 'c6retrato', ensina: { vida: /C6_RETRATO\.mural/ }, pede: () => [] },
  { sala: 's6 Corrente de Ar', arq: 'c6corrente', ensina: {}, pede: (S) => [...S.verga, ...S.avesso.frase, 'menos', 'n1'] },
  { sala: 's7 Letra Miúda', arq: 'c6letramiuda', ensina: { fechar: /"fechar", "todos", "porta"[^]*comecaLer\(\)/, quebrar: /"quebrar", "todos", "pedra"[^]*comecaLer\(\)/ }, pede: (S) => [...S.verga, ...S.leis.flatMap((l) => l.palavras)] },
  { sala: 's8 Lá no Fundo', arq: 'c6fundo', ensina: {}, pede: () => [] },
  { sala: 'o corredor da s8 para a s9', arq: 'c6vistacansada', ensina: { sempre: /achadoSempre\(kit, SALA\.sempre/ }, pede: () => [] },
  { sala: 's9 Vista Cansada', arq: 'c6vistacansada', ensina: {}, pede: (S) => [...S.faixa.palavras.map((p) => p.w), 'sempre', ...S.c12.titulo] },
  { sala: 's10 Mal Contado', arq: 'c6malcontado', ensina: {}, pede: (S) => [...S.verga, ...S.cochos.map((c) => `n${c.diz}`), 'pedra'] },
  { sala: 's11 Pescoço Duro', arq: 'c6pescoco', ensina: {}, pede: (S) => S.porta },
  { sala: 's12 Papel de Seda', arq: 'c6papeldeseda', ensina: {}, pede: (S) => [...S.verga, ...S.segredo, ...S.diz.e, ...S.diz.f, ...S.folhas.flatMap((q) => [q.e, q.f])] }, // (e as dez palavras das folhas, também as que sobram: o jogador não sabe quais servem)
  { sala: 's13 Nem Ninguém', arq: 'c6nemninguem', ensina: {}, pede: () => [] },
  { sala: 's14 Passo Curto', arq: 'c6passocurto', ensina: {}, pede: () => ['voce', 'escolher'] }, // (a fala dele: não é puzzle, mas lê-se)
  { sala: 's15 Vinte Passos', arq: 'c6vintepassos', ensina: {}, pede: () => passos15() },
];
// o que falta em cada sala: [{ sala, pede, falta }]. `sem`: um achado que se finge não haver (para provar que ele é preciso)
export function confere(sem = null) {
  const V = vocabulario();
  const sabe = new Set([...V].filter(([, v]) => v.fortes).map(([w]) => w));
  const aprende = (s, src) => Object.entries(s.ensina).forEach(([w, prova]) => w !== sem && prova.test(src) && sabe.add(w));
  CAP5.forEach((s) => aprende(s, le(s.arq)));
  // (uma palavra com o NÃO dentro lê-se quando as duas metades já se leem: SEM, FORA, NUNCA)
  const le1 = (w) => sabe.has(w) || (!!semONao(w) && sabe.has('atravessar') && sabe.has(semONao(w)));
  return CAP6.map((s) => {
    aprende(s, le(s.arq));
    const pede = [...new Set(s.pede(lerSala6(s.arq)))];
    return { sala: s.sala, ensina: Object.keys(s.ensina).filter((w) => sabe.has(w)), naoAchei: Object.keys(s.ensina).filter((w) => !sabe.has(w)), pede, falta: pede.filter((w) => !le1(w)) };
  });
}

export const sabeAte=(p)=>{const V=vocabulario();const sabe=new Set([...V].filter(([,v])=>v.fortes).map(([w])=>w));const ap=(s,t)=>Object.entries(s.ensina).forEach(([w,q])=>q.test(t)&&sabe.add(w));CAP5.forEach(s=>ap(s,le(s.arq)));for(const s of CAP6){if(s.sala.startsWith(p))break;ap(s,le(s.arq));}return sabe;};
