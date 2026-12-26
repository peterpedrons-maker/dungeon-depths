import sys
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('src/scene/paredeRegra.js',[
("LANÇAR é IR + DADO, CASA é SALA + MUITOS; a ordem são quatro casas.","LANÇAR é IR + DADO: a ordem são duas casas (LANÇAR CASA, com SALA + MUITOS, são quatro, e também vale)."),
("//  · LANÇAR CASA é uma ORDEM: o verbo vem primeiro.","//  · LANÇAR é uma ORDEM, e basta: na sala só há uma coisa para lançar (Pedro, 26/12: quatro símbolos eram demais, mesmo para um segredo). Quem disser o quê, LANÇAR CASA, diz o mesmo.\n//    O verbo vem primeiro."),
("//  · LANÇAR CASA pede a casa de cima VAZIA","//  · LANÇAR pede a casa de cima VAZIA"),
("export const ORDEM = ['lancar', 'casa'];","export const ORDENS = [['lancar'], ['lancar', 'casa']];"),
("""  const ordem = ORDEM.flatMap((w) => simbolos(w, lex));
  const n = cheias.length;
  const cai = n === ordem.length + 1 && cheias[n - 1] === 'conf';
  if (casa === null && gemas && torta < 0 && (n === ordem.length || cai) && ordem.every((q, i) => cheias[i] === q)) return out('lancar', cai);
""","""  const n = cheias.length;
  if (casa === null && gemas && torta < 0)
    for (const o of ORDENS) {
      const ordem = o.flatMap((w) => simbolos(w, lex));
      const cai = n === ordem.length + 1 && cheias[n - 1] === 'conf';
      if ((n === ordem.length || cai) && ordem.every((q, i) => cheias[i] === q)) return out('lancar', cai);
    }
"""),
])
ed('src/story/c7textos.ts',[("ordem: ['lancar', 'casa'], // embaixo, com as 21 gemas (`lancar casa conf` também vale: a marca cai primeiro)","ordem: ['lancar'], // embaixo, com as 21 gemas (`lancar casa` também vale; e CONFIRMADO no fim de uma ou de outra: a marca cai primeiro)")])
ed('src/scene/rooms/paredeCena.ts',[
("  const cabem = () =>","""  // COM AS 21 GEMAS duas casas já esperam embaixo, vazias, por baixo da frase (Pedro, 26/12: mais fácil de escrever, e a pedra diz que há onde): são as da palavra que falta. Sem as
  // 21, nada: a casa de baixo só nasce onde o giz encosta, como sempre
  let espera = 0;
  const esperam = () => {
    espera = GEMS.every((g) => diary.hasGem(g.id)) ? 2 : 0;
    if (!espera) return;
    filaX = -0.5 * CASA7.passo;
    filaY = Y - 0.86;
    poeFila(espera);
  };
  const cabem = () =>"""),
("    poeFila(0);\n    fase = 'livre';\n    cena = null;","    poeFila(0);\n    esperam();\n    fase = 'livre';\n    cena = null;"),
("    const n = Math.min(cabem(), u + 1);","    const n = Math.max(espera, Math.min(cabem(), u + 1));"),
("      const p = vazia ?","      const p = vazia && !espera ?"),
("      ctx.milestone('parede7');\n","      ctx.milestone('parede7');\n      esperam();\n      // (?cap7=1&ir=paredelisa&fim=conf|nao|denovo|lancar: o link de teste que vai direto ao filme de um final)\n      const Q = new URLSearchParams(location.search);\n      const ja = Q.get('ir') ? (Q.get('fim') as FimId | null) : null;\n      if (ja && ['conf', 'nao', 'denovo', 'lancar'].includes(ja)) {\n        fase = 'fim';\n        ctx.fimVem?.(ja);\n        ctx.fim?.(ja);\n        return;\n      }\n"),
])
