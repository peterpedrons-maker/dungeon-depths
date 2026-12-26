B='/home/user/dungeon-depths/apps/sentenca/'
def ed(f,prs):
    s=open(B+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:90],s.count(a)); s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('src/scene/music7.ts',[
("// `n` = a quantas vezes já veio esta deixa (0, 1, 2...)\n","// `n` = a quantas vezes já veio esta deixa (0, 1, 2...). Os planos não mandam o nome deles: o primeiro lugar vem com o arremesso, e a folha vem com o lado de fora (ou com 'pula')\nexport const LANCA7 = 5; // (s) `mao`: quando o braço começa a ir (a deixa 'mao.lanca', em finais/lancar.ts)\nconst depois = (a: Note2[], s: number) => a.map((q) => ({ ...q, t: q.t + s }));\n"),
("      const d = DUR.mao - SOLTA;\n      F.n(0, 'timpani', 45","      const d = DUR.mao - LANCA7;\n      F.n(SOLTA - LANCA7, 'timpani', 45"),
("      F.n(0, 'pizzicato_strings', 45, 0.7,","      F.n(SOLTA - LANCA7, 'pizzicato_strings', 45, 0.7,"),
("0.3, d, 0.2, 1.4);\n      return { notas: F.lista };","0.3, d, 0.2, 1.4);\n      return { notas: [...F.lista, ...depois(secreto('ar', 0)!.notas, d)] };"),
("    case 'ar.lugar': {\n      const i = n % 6;","    case 'ar':\n    case 'ar.lugar': {\n      const i = k === 'ar' ? 0 : Math.min(5, n + 1);"),
("    case 'cai': // a queda corta tudo (só a 1ª vez: as outras são os quiques)\n      return { notas: [], corta: 0.16 };\n    case 'cala':\n      return { notas: [], corta: 0.05 };\n","    case 'cai': // (a roda já se calou, com o plano: isto só garante que nada passa da pancada)\n      return n ? null : { notas: [], corta: 0.05 };\n"),
("      if (!n) return null;\n      const m = [69, 64, 76, 61][(n - 1) % 4];","      const m = [69, 64, 76, 61][n % 4];"),
("0, 5.2, 0.1 + 0.02 * n, 1.5);","0, 5.2, 0.12 + 0.02 * n, 1.5);"),
("      return { notas: F.lista, corta: 1.4 };\n    }\n    case 'folha': {","      return { notas: [...F.lista, ...depois(secreto('folha', 0)!.notas, DUR.fora)], corta: 1.4 };\n    }\n    case 'pula':\n    case 'folha': {\n      if (k === 'folha' && n) return null;"),
("[56, 62, 64], P + 6 * w, FIM, 0.24, 1.2);","[56, 62, 64], P + 6 * w, FIM, 0.24, 1.2);"),
])
s=open(B+'src/scene/music7.ts').read()
i=s.index("    case 'pula':\n    case 'folha'"); j=s.index("corta: 1.2 };",i); s=s[:j]+"corta: 0.5 };"+s[j+13:]
s=s.replace("      if (k === 'folha' && n) return null;\n","")
open(B+'src/scene/music7.ts','w').write(s)
ed('src/scene/audio.ts',[
("      const T = k === 'pula' ? { notas: [], corta: 0.5 } :","      const T = k === 'pula' && id !== 'lancar' ? { notas: [], corta: 0.5 } :"),
("trecho7(id, k, n);","k === 'folha' || k === 'ar' ? null : trecho7(id, k, n); // (no secreto, essas duas já vêm com 'fora' e com 'mao.lanca')"),
("else if (k === 'para' || k === 'cala' || k === 'pula')","else if (k === 'para' || k === 'cala' || k === 'parede' || k === 'pula')"),
])
s=open(B+'src/scene/audioFim7.ts').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:90],s.count(a)); s=s.replace(a,b)
r("    case 'lancar.mao': // a mão entra por baixo\n      M.t('c4_pano', 0.12 * v, 1.05, 0.1, 0.1, 0.15, 1800, C4_AT.manga[0], 0.7);\n      return;\n","")
r("      M.s('throw1', 0.5 * v, 0.8, 0, 0.35, 0, 2600);\n      M.s('gust', 0.2 * v, 1.1, 0.15, 0.5, 0, 1500);\n","      M.t('c4_pano', 0.13 * v, 1.05, 0, 0.1, 0.15, 1800, C4_AT.manga[0], 0.6);\n      M.s('throw1', 0.5 * v, 0.8, SOLTA - LANCA7 - 0.05, 0.35, 0, 2600);\n      M.s('gust', 0.2 * v, 1.1, SOLTA - LANCA7 + 0.1, 0.5, 0, 1500);\n      M.s('gust', 0.17, 1.15, DUR.mao - LANCA7, 0.4, -0.6, 1500); // (o primeiro lugar)\n")
r("      const q = n % 6;\n","      const q = Math.min(5, n + 1);\n")
r("C4_AT.tunica[0], 1.7);\n      return;\n    }\n    case 'lancar.cai': { // a 1ª deixa é a queda (só o ar); depois, a pancada e os quiques, cada um mais pequeno\n      if (!n) return void M.s('gust', 0.3, 1.3, 0, 0.1, 0, 1700, 0.55, 0.6);\n      const f = [1, 0.62, 0.42, 0.28, 0.2][Math.min(4, n - 1)];\n      M.s(n % 2 ? 'bounce3' : 'bounce1', 0.95 * f, 0.7 + 0.05 * n, 0, 0.55, 0.05 * (n % 2 ? -1 : 1), 3600);",
"C4_AT.tunica[0], 1.7);\n      if (q === 5) M.s('gust', 0.3, 1.3, DUR.ar - LUGARES[5], 0.1, 0, 1700, 0.55, 0.6); // (e a queda: só o ar)\n      return;\n    }\n    case 'lancar.cai': { // a pancada e os quiques, cada um mais pequeno\n      const f = [1, 0.62, 0.42, 0.28, 0.2][Math.min(4, n)];\n      M.s(n % 2 ? 'bounce1' : 'bounce3', 0.95 * f, 0.75 + 0.05 * n, 0, 0.55, 0.05 * (n % 2 ? 1 : -1), 3600);")
r("      if (n === 1) M.s('door_shut', 0.32","      if (!n) M.s('door_shut', 0.32")
r("    case 'lancar.trinca': { // (a 1ª deixa é o plano) um estalo","    case 'lancar.trinca': { // um estalo")
r("      if (!n) return;\n      const g = n % 2 === 0;","      const g = n % 2 === 1;")
s=s.replace("0.3 + 0.05 * n, g ? 0.62","0.35 + 0.05 * n, g ? 0.62").replace("0.26 + 0.05 * n, g ? 0.55","0.31 + 0.05 * n, g ? 0.55")
r("""      passaros(M, 2.6, 0.7, 1, 0.45);
      return;
    case 'lancar.folha':
      M.t('c5_folha', 0.12 * v, 1, 1.2, 0.03, 0.1, 3000, 0.4, 1.3);
      M.s('gust', 0.16 * v, 0.95, 3.2, 0, 0.3, 2600);
      passaros(M, 6.3, 0.6 * v, 0.94, -0.5);
      passaros(M, 13, 0.5 * v, 1.05, 0.3);
      return;
""","""      passaros(M, 2.6, 0.7, 1, 0.45);
      ultimo7(M, DUR.fora);
      return;
    case 'lancar.pula':
      ultimo7(M, 0);
      return;
""")
r("// `n` = a quantas vezes já veio esta deixa","// o último plano do secreto: a folha na erva, o vento, e os pássaros\nconst ultimo7 = (M: Mesa, d: number) => {\n  M.t('c5_folha', 0.12, 1, d + 1.2, 0.03, 0.1, 3000, 0.4, 1.3);\n  M.s('gust', 0.16, 0.95, d + 3.2, 0, 0.3, 2600);\n  passaros(M, d + 6.3, 0.6, 0.94, -0.5);\n  passaros(M, d + 13, 0.5, 1.05, 0.3);\n};\n// `n` = a quantas vezes já veio esta deixa")
r("import { CAI7, palavras7, type Fim7 }","import { CAI7, LANCA7, palavras7, type Fim7 }")
i=s.index("import { CAI7"); s=s[:i]+"import { DUR, LUGARES, SOLTA } from './finais/lancarTempos';\n"+s[i:]
r("mao: { ...PAREDE, quarto: Q(1) }, ar: {","'mao.fecha': { ...PAREDE, quarto: Q(1) }, 'mao.lanca': {")
r("cala: NADA, para: NADA, trinca:","para: NADA, trinca:")
r("abre: { ...base, wind: 0.2","parede: { ...base, wind: 0.2"); r("fora: FORA, folha: FORA, pula: FORA,","fora: FORA, pula: FORA,")
open(B+'src/scene/audioFim7.ts','w').write(s)
s=open(B+'docs/cap7/som.md').read()
i=s.index("### As deixas do secreto"); j=s.index("## 5. O veredito")
s=s[:i]+"""### As deixas do secreto (para quem faz a imagem)
**Os planos não mandam o nome deles, e não é preciso.** Por ordem: `le` (2 vezes), `mexe`, `salta`, `encaixa`, `caderno`, `dobra`, `mao.fecha`, `mao.lanca` (aos 5 s do plano, `LANCA7`; traz já o primeiro lugar),
`ar.lugar` (5 vezes: do segundo lugar ao Escrivão), `cai` (**só nas pancadas**, uma por cada `BATIDAS`; nunca à entrada do plano), `parte`, `para` (o silêncio começa aqui), `trinca` (uma por estalo, no dado e na
parede à vez), `cairdado`, `racha`, `parede` (3 vezes, quando ela **começa** a cair; a pancada vem 1,5 s depois, `CAI7` = `TOMBA`), `fora` (traz já o último plano). O número que elas trazem não se usa: o som conta as vezes.

"""+s[j:]
open(B+'docs/cap7/som.md','w').write(s)
