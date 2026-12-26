// Verifica o ENSINO DA LÍNGUA no capítulo 6: toda palavra que uma sala pede já tem um achado forte antes dela (ou nela). O que se pede é lido do bloco SALA de cada sala, e cada
// achado tem de estar no código (tools/c6_lingua.mjs). Nasceu da s9, que pedia SEMPRE sem ninguém a ter ensinado: a lista era de confiança, e agora é prova.
// Uso: node tools/verify_c6_vocabulario.mjs
import { confere } from './c6_lingua.mjs';
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
for (const s of confere()) check(!s.falta.length && !s.naoAchei.length, `${s.sala}${s.ensina.length ? `: ensina ${s.ensina.join(', ')}` : ''}${s.pede.length ? `; pede ${s.pede.join(', ')}` : ''}${s.falta.length ? `; FALTA ENSINAR ${s.falta}` : ''}${s.naoAchei.length ? `; O ACHADO NÃO ESTÁ LÁ: ${s.naoAchei}` : ''}`);
// a prova da prova: tirado um achado, o verificador tem de o acusar
for (const [w, sala] of [['sempre', 's9'], ['com', 's3'], ['quebrar', 's7'], ['fogo', 's7']]) check(confere(w).some((s) => s.sala.startsWith(sala) && s.falta.length), `sem o achado de ${w.toUpperCase()}, a ${sala} falha aqui`);
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
