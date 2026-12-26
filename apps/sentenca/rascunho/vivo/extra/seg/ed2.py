import sys
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('src/scene/paredeRegra.d.ts',[("export const ORDEM: string[];","export const ORDENS: string[][];")])
ed('tools/verify_c7_parede.mjs',[
("GEMAS, ORDEM }","GEMAS, ORDENS }"),
("[null, F('lancar'), 'desbota', 'desbota'], [null, F('casa')","[null, F('lancar'), 'desbota', 'lancar'], [null, F('lancar', 'conf'), 'desbota', 'lancar'], [null, F('lancar', 'sala'), 'desbota', 'desbota'], [null, F('dado', 'ir'), 'desbota', 'desbota'], [null, F('casa')"),
("(todas as que respondem são a mesma sequência de símbolos: LANÇAR CASA, inteira ou com as compostas abertas, com ou sem CONFIRMADO)","(as que respondem são LANÇAR ou LANÇAR CASA, com as compostas inteiras ou abertas, com ou sem CONFIRMADO)"),
("  const alvo = S('lancar').concat(S('casa')).join(' ');\n","  const alvos = ORDENS.flatMap((o) => [o.flatMap(S).join(' '), o.flatMap(S).join(' ') + ' conf']);\n"),
("[alvo, alvo + ' conf'].includes(","alvos.includes("),
("'as que respondem são todas LANÇAR CASA, escrita de um modo ou de outro'","'as que respondem são todas LANÇAR ou LANÇAR CASA, escritas de um modo ou de outro'"),
])
s=open(f'{R}/tools/verify_c7_parede.mjs',encoding='utf-8').read()
i=s.index("  const p4 = g ** 4"); j=s.index("}\n",s.index("diz(p2 > 20000"))
s=s[:i]+"""  // (LANÇAR sozinha, desde 26/12: dois símbolos, e só para quem tem as 21; sem elas desbota como tudo)
  const p2 = g ** 2;
  console.log(`  LANÇAR: 1 em ${p2.toLocaleString('pt-BR')} por dois símbolos ao acaso; 1 em ${lex.length} para quem escreve uma palavra do caderno ao acaso`);
  console.log(`  à força, o caderno inteiro: ${((lex.length / 2) * (2 * 4 + 6.5) / 60).toFixed(0)} min em média, e só depois das ${GEMAS} gemas`);
  diz(p2 > 10000, 'por acaso, menos de 1 em 10 mil');
"""+s[j:]
open(f'{R}/tools/verify_c7_parede.mjs','w',encoding='utf-8').write(s)
ed('tools/verify_c7_jogo.mjs',[
("  // LANÇAR CASA (e com CONFIRMADO por hábito), com as 21; e sem uma delas, desbota","  // LANÇAR CASA (e com CONFIRMADO por hábito), com as 21; e LANÇAR sem uma delas, desbota"),
("[[GEMAS.length - 1, ['ir', 'dado', 'sala', 'muitos'], 'desbota']","[[GEMAS.length - 1, ['ir', 'dado'], 'desbota']"),
("      ok(await j.encosta(-1.7, 0.7), 'onde o giz encosta, nasce uma casa');\n      for (let k = 0; k < frase.length; k++) {","      if (n < GEMAS.length) ok((await j.est()).nascidas === 0 && (await j.encosta(-1.7, 0.7)), 'sem as 21, a pedra de baixo é lisa; onde o giz encosta, nasce uma casa');\n      else ok((await j.est()).nascidas === 2, 'com as 21, duas casas já esperam embaixo');\n      for (let k = 0; k < frase.length; k++) {"),
("&& q.nascidas === k + 2, `","&& q.nascidas === Math.max(k + 2, n < GEMAS.length ? 0 : 2), `"),
("    ok(await j.encosta(-1.7, 0.7), 'onde o giz encosta, nasce uma casa');\n    const L","    ok((await j.est()).nascidas === 2, 'duas casas já esperam embaixo');\n    const L"),
("  // LANÇAR CASA casa a casa","  // LANÇAR casa a casa"),
(", ['sala', [...L, 0, 2, 8, 6, 0]], ['muitos', dois([2, 5])]];","];"),
("[['ir', 'dado', 'sala', 'muitos'], GEMAS, 'lancar']]) {\n      const j = await abre({ gemas });","[['ir', 'dado'], GEMAS, 'lancar']]) {\n      const j = await abre({ gemas });"),
("""        await j.vai(-1.7, 0.7);
        await j.quadros(4);
        await traco([[-1.7, 0.7], [-1.55, 0.72]]);
        ok(await j.ate(() => window.__c7parede().nascidas === 1), 'rato: onde o giz encosta, nasce uma casa');
""",""),
("depois LANÇAR CASA embaixo, com as 21 e sem CONFIRMADO","depois LANÇAR embaixo, com as 21 e sem CONFIRMADO"),
])
s=open(f'{R}/docs/cap7/puzzles.md',encoding='utf-8').read()
s=s.replace("| LANÇAR CASA (IR, DADO, SALA, MUITOS), com ou sem CONFIRMADO no fim | embaixo, com a casa de cima vazia e as 21 gemas | o secreto (`lancar`) |","| LANÇAR (IR, DADO), com ou sem CONFIRMADO no fim; LANÇAR CASA também vale | embaixo, com a casa de cima vazia e as 21 gemas | o secreto (`lancar`) |")
a="## 1. A sala 3"
assert s.count(a)==1
s=s.replace(a,"> **26/12, pedido do Pedro («esse monte de passo é muita coisa»):** o final secreto passou de quatro símbolos (LANÇAR CASA) para dois (LANÇAR), e com as 21 gemas duas casas já esperam embaixo da frase, vazias; sem\n> as 21 a pedra continua lisa. Onde este documento diz LANÇAR CASA, leia-se LANÇAR, com CASA ou sem ela. O teste: `verify_c7_jogo --so lousa|lancar|rato`. Links que vão direto ao filme: `?cap7=1&ir=paredelisa&fim=conf|nao|denovo|lancar`.\n\n"+a)
open(f'{R}/docs/cap7/puzzles.md','w',encoding='utf-8').write(s)
