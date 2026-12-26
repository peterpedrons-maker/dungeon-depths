// Verifica o ENSINO DA LÍNGUA no capítulo 5: toda palavra que uma sala usa já tem um achado forte antes dela (ou nela), e cada achado está mesmo no código (tools/c5_lingua.mjs).
// Uso: node tools/verify_c5_vocabulario.mjs
import { confere5 } from './c5_lingua.mjs';
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
for (const s of confere5()) check(!s.falta.length && !s.naoAchei.length, `${s.sala}${s.ensina.length ? `: ensina ${s.ensina.join(', ')}` : ''}${s.pede.length ? `; pede ${s.pede.join(', ')}` : ''}${s.falta.length ? `; FALTA ENSINAR ${s.falta}` : ''}${s.naoAchei.length ? `; NÃO ACHEI O ACHADO DE ${s.naoAchei}` : ''}`);
// a prova da prova: tirado um achado, o verificador tem de o acusar
for (const [w, sala] of [['acima', 's5'], ['memoria', 's9'], ['vir', 's11'], ['fogo', 's14']]) check(confere5(w).some((s) => s.sala.startsWith(sala) && s.falta.length), `sem o achado de ${w.toUpperCase()}, a ${sala} falha aqui`);
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
