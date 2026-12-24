import re
b='/home/user/dungeon-depths/apps/sentenca/'
def ed(p,prs):
    s=open(b+p).read()
    for a,c in prs:
        assert s.count(a)==1,(p,s.count(a),a); s=s.replace(a,c)
    open(b+p,'w').write(s)
ed('src/story/conto.ts',[
 ("export type FilmeN = ContoN;","export type FilmeN = ContoN | 4; // (a 4ª, «Perguntar Não Ofende», ainda em prova: só pela vitrine `?vitrine=conto&h=4`; na praça, sem marco nem folhas)"),
 ("    progress.set(CONTO_FLAG[c.n]);\n    diary.hearParts(CONTO_PARTS[c.n]);\n    c.done();","    if (c.n !== 4) {\n      progress.set(CONTO_FLAG[c.n]);\n      diary.hearParts(CONTO_PARTS[c.n]);\n    }\n    c.done();"),
])
ed('src/App.tsx',[
 ("// (?vitrine=conto&h=1|2|3:","// (?vitrine=conto&h=1|2|3|4:"),
 ("contoStore.set({ n: new URLSearchParams(location.search).get('h') === '3' ? 3 : new URLSearchParams(location.search).get('h') === '2' ? 2 : 1, done: () => {} });","{\n  const h = Number(new URLSearchParams(location.search).get('h'));\n  contoStore.set({ n: h === 2 || h === 3 || h === 4 ? h : 1, done: () => {} });\n}"),
])
ed('src/ui/conto/contosvivos.ts',[
 ("import { HISTORIA3 } from '../../story/c5contador';\n","import { HISTORIA3 } from '../../story/c5contador';\nimport { HISTORIA4 } from '../../story/c6contador';\n"),
 ("import type { Plano } from './prologovivo';\n","import { oPontoDesce, vocesNoMuro } from './perguntar';\nimport type { Plano } from './prologovivo';\n"),
 ("\nexport const CONTOS: Record<FilmeN","""
// ══ 4 · O JUIZ («Perguntar Não Ofende», cap. 6; docs/cap6/historia4.md) ══ por enquanto, os três planos de prova (`nr` = o número do roteiro); sem som. `?vitrine=conto&h=4`
const LISTA4: PlanoConto[] = [
  { nr: 9, d: 5.5, f: oPontoDesce, ato: 2 }, // 9 ALGUÉM vira VOCÊ
];

export const CONTOS: Record<FilmeN"""),
 ("  3: monta(HISTORIA3, LISTA3, aFilaNoMuro),\n","  3: monta(HISTORIA3, LISTA3, aFilaNoMuro),\n  4: monta(HISTORIA4, LISTA4, vocesNoMuro),\n"),
])
ed('tools/conto_quadros.mjs',[("(`?vitrine=conto&h=1|2|3`;","(`?vitrine=conto&h=1|2|3|4`;"),("// Na 3ª história o número é o do ROTEIRO (`nr` na lista), enquanto ela não está inteira.","// Na 3ª e na 4ª história o número é o do ROTEIRO (`nr` na lista), enquanto elas não estão inteiras.")])
ed('tools/conto_video.mjs',[("conto_video.mjs <1|2|3> <pasta","conto_video.mjs <1|2|3|4> <pasta"),("(na 3ª história, o número é o do roteiro)","(na 3ª e na 4ª história, o número é o do roteiro)")])
