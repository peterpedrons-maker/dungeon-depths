def ed(f,prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
s=open(B+'audioCap7.ts').read()
i=s.index("// A VOZ QUE LIA"); j=s.index("let blocos = 0;")
s=s[:i]+"""// A VOZ QUE LIA (c5_murmurio, a do Sofá: não trocar): `n` pedaços, um a cada 0,36 s, quando o símbolo acende na pedra (rooms/c7juizArte.ts, TEMPO7.simbolo). Um murmúrio de leitura, sem palavra
// nenhuma. Cada linha começa no começo de uma frase da gravação, e nunca duas vezes seguidas na mesma. `IGUAL` = quanto cada pedaço da gravação sobe ou desce para todos terem a mesma força (medido,
// até 5 dB): nenhum símbolo pesa mais do que outro, seja qual for a palavra
let frase = 0;
const FRASES = [0, 6, 12, 3, 9, 15];
const SIMB = 0.36;
const IGUAL = [0.81, 1.04, 0.98, 0.99, 1.4, 0.99, 0.85, 0.94, 1.09, 0.95, 0.95, 1.16, 0.82, 0.94, 1.73, 0.81, 0.95, 0.95];
function le(M: Mesa, n: number, v: number, p: number) {
  const k0 = FRASES[frase++ % FRASES.length];
  for (let k = 0; k < n; k++) {
    const q = (k0 + k) % 18;
    const f = v * IGUAL[q];
    M.t('c5_murmurio', 0.1 * f, 1, k * SIMB, 0.8, p, 3000, q * 0.45, 0.41); // (do alto da pedra clara, a 17 m: mais sala do que boca)
    M.m('c5_murmurio', 0.22 * f, 1, p, { delay: k * SIMB, off: q * 0.45, dur: 0.41, hp: 330, lp: 3200, sala: 0.6 }); // (o meio da voz, para se ouvir da cadeira à parede, e num celular)
  }
}

"""+s[j:]
open(B+'audioCap7.ts','w').write(s)
ed(B+'audioCap7.ts',[
("O giz que corre quando cada uma entra e quando segue; a voz, enquanto ela para diante da cadeira","O giz que corre quando cada uma entra; a voz, enquanto ela acende símbolo a símbolo na pedra clara; um sopro quando se solta"),
("M.abre(+arg * 0.45 + 0.4);","M.abre(+arg * SIMB + 0.4);"),
("""    case 'c7segue': // (parte a acelerar)
      M.t('pro_giz', 0.17 * v, 0.66, 0, 0.7, p, 1300, 2.6, 0.7);
""","""    case 'c7segue': // apagou-se, e solta-se da pedra a giz: um sopro macio, uns grãos que caem, e o giz que parte devagar para o lado
      M.m('gust', 0.17 * v, 1.25, p, { off: 0.75, dur: 1.5, hp: 180, lp: 850, sala: 0.6 });
      po(M, 0.75 * v, 0.1, 1.1, p, 5);
      M.t('pro_giz', 0.11 * v, 0.6, 0.7, 0.8, Math.min(1, p + 0.25), 1200, 2.6, 0.7);
"""),
("    case 'c7mao': {\n","""    case 'c7debruca': // e o corpo inteiro que se debruça: o pano passa no beiral, e a outra mão pousa e segura o peso. Discreto: o gesto é a mão
      M.t('c4_pano', 0.17 * v, 0.82, 0, 0.3, p, 1500, C4_AT.manga[0], 0.6);
      M.s('put1', 0.13 * v, 0.62, 0.2, 0.25, p + 0.05, 650);
      M.s('catch', 0.06 * v, 0.6, 0.2, 0.2, p + 0.05, 900);
      return;
    case 'c7mao': {
"""),
])
ed(B+'rooms/c7som.ts',[
("// a cada quadro da cena: `u` = o tempo da linha i (s); `T` = os tempos dela; `onde` = o meio dela; `parede` = já entra na parede. Cada som, uma vez\nexport function somDasLinhas(ctx: Ctx, T: { vem: number; para: number; vai: number }) {",
 "// a cada quadro da cena: `u` = o tempo da linha i (s); `T` = quando assentam na pedra clara, e (de cada uma) quando está toda acesa e quando se solta: c7juizArte.ts, `marcos7`; `parede` = já\n// entra na parede. Cada som, uma vez\nexport function somDasLinhas(ctx: Ctx, T: { passo: number; vem: number; toda: number[]; parte: number[] }) {"),
("  const BOCA = new THREE.Vector3(0, 3.2, 10);\n","  const BOCA = new THREE.Vector3(0, 3.2, 10);\n  const PEDRA = new THREE.Vector3(0, 12.5, -12); // (a pedra clara do espaldar, onde cada uma assenta e é lida)\n"),
("""      if (u > 0.25 && u < 1.5) uma(`v${i}`, `c7linha_${i}`, BOCA);
      const n = SIMBOLOS[i];
      const le = Math.max(1.4, T.vem + T.para / 2 - (n * 0.45) / 2);
      if (u > le && u < le + 1) uma(`l${i}`, `c7le_${n}`, FRENTE);
      if (u > T.vem + T.para + 0.4 && u < T.vem + T.para + 1.5) uma(`s${i}`, 'c7segue', FRENTE);
""","""      const entra = Math.max(0.25, i ? T.toda[i - 1] - T.passo + 0.15 : 0); // (nunca por cima da leitura da anterior)
      if (u > entra && u < entra + 1) uma(`v${i}`, `c7linha_${i}`, BOCA);
      if (u >= T.vem && u < T.vem + 1) uma(`l${i}`, `c7le_${SIMBOLOS[i]}`, PEDRA);
      if (u >= T.parte[i] && u < T.parte[i] + 1) uma(`s${i}`, 'c7segue', PEDRA);
"""),
])
ed(B+'rooms/c7juizArte.ts',[("somDasLinhas(ctx, { vem: T.vem, para: 4 * T.simbolo + T.inteira + T.apaga, vai: T.vai });","somDasLinhas(ctx, { passo: T.passo, vem: T.vem, toda: linhas.map((l) => l.m.toda), parte: linhas.map((l) => l.m.parte) });")])
ed(B+'rooms/maoDela.ts',[
("  pisa(p: THREE.Vector3): void; // um pé no chão, a correr\n","  pisa(p: THREE.Vector3): void; // um pé no chão, a correr\n  debruca?(p: THREE.Vector3): void; // (o som) o corpo dobra-se sobre o beiral, e a outra mão pousa\n"),
("(pisa = 0.62), L.pisa(P);","(pisa = Math.max(0.62, 0.19 * Math.abs(vel))), L.pisa(P); // (depressa, o passo é mais largo: nunca mais de cinco por segundo)"),
("    braco += ((sobe ? 0.35","    if (desce > 0.3 && !dobrada) (dobrada = true), L.debruca?.(P);\n    else if (desce < 0.08) dobrada = false;\n    braco += ((sobe ? 0.35"),
("  let pisa = 0;\n","  let pisa = 0;\n  let dobrada = false;\n"),
])
ed(B+'rooms/c7paredeArte.ts',[("'c7corre_l' : 'c7corre_r', p, 1) });","'c7corre_l' : 'c7corre_r', p, 1), debruca: (p) => ctx.sfx('lugar4', 'c7debruca', p, 1) });")])
