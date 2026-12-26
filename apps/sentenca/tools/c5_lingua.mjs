// A LÍNGUA DO CAPÍTULO 5, sala por sala, na ordem do caminho (a irmã de c6_lingua.mjs): `ensina` = a palavra e a prova, no código da sala, de que o achado está lá (relevo, figura ou efeito);
// o que cada uma PEDE é tudo o que é palavra no bloco SALA dela (`naoLidas`: nomes de peças que calham ser palavras, e que ninguém lê). Usa-o verify_c5_vocabulario.mjs.
import { readFileSync } from 'node:fs';
import { lerSala, vocabulario } from './entao_modelo.mjs';

const IDS = new Set(Object.values(JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'))).map((q) => q.id));
const le = (arq) => readFileSync(new URL(`../src/scene/rooms/${arq}.ts`, import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
export const CAP5 = [
  { sala: 's1 Pedra Molhada', arq: 'c5pedramolhada', ensina: {} },
  { sala: 's2 Escorregão', arq: 'c5escorregao', ensina: {} },
  { sala: 's3 Frio nos Pés', arq: 'c5frionospes', ensina: {} },
  { sala: 's5 Ferro-Velho', arq: 'c5ferrovelho', ensina: { acima: /"teclas": \[[^\]]*"acima"/, abaixo: /"teclas": \[[^\]]*"abaixo"/ } }, // (a máquina: a frase faz, e o que ela faz é a palavra)
  { sala: 's7 Boca Seca', arq: 'c5bocaseca', ensina: { ir: /"achado"/ } },
  { sala: 's8 Com Licença', arq: 'c5comlicenca', ensina: {} },
  { sala: 's9 Bem Encerado', arq: 'c5bemencerado', ensina: { memoria: /words: \['memoria'\]/ }, naoLidas: ['forte', 'fraco'] }, // (as duas correntes; os relevos e a estela são o achado)
  { sala: 's11 Quem Vem Lá', arq: 'c5quemvemla', ensina: { vir: /\(\['vir', 'ir'\] as const\)\.map/ } },
  { sala: 's12 Parapeito', arq: 'c5parapeito', ensina: {} },
  { sala: 's13 O Abismo', arq: 'c5abismo', ensina: {} },
  { sala: 's14 Cinza Fria', arq: 'c5cinzafria', ensina: { fogo: /"achado": \{[^}]*"palavra": "fogo"/ } },
  { sala: 's15 Quase Sem Som', arq: 'c5quasesemsom', ensina: {} },
  { sala: 's16 Cinco Linhas', arq: 'c5cincolinhas', ensina: {} },
];
const palavras = (S, fora = []) => {
  const w = new Set();
  const anda = (o) => (typeof o === 'string' ? IDS.has(o) && !fora.includes(o) && w.add(o) : o && typeof o === 'object' && Object.values(o).forEach(anda));
  anda(S);
  return [...w];
};
// `sem`: um achado que se finge não haver (para provar que ele é preciso)
export function confere5(sem = null) {
  const sabe = new Set([...vocabulario()].filter(([, v]) => v.fortes).map(([w]) => w));
  return CAP5.map((s) => {
    const src = le(s.arq);
    Object.entries(s.ensina).forEach(([w, prova]) => w !== sem && prova.test(src) && sabe.add(w));
    const pede = palavras(lerSala(s.arq).SALA, s.naoLidas);
    return { sala: s.sala, ensina: Object.keys(s.ensina).filter((w) => sabe.has(w)), naoAchei: Object.keys(s.ensina).filter((w) => !sabe.has(w)), pede, falta: pede.filter((w) => !sabe.has(w)) };
  });
}
