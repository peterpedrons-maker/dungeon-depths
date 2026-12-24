import re
R='/home/user/dungeon-depths/apps/sentenca/'
def ed(f,subs):
    s=open(R+f,encoding='utf8').read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w',encoding='utf8').write(s)
ed('src/story/conto.ts',[
("// AS HISTÓRIAS DO CONTADOR (cap. 4: docs/cap4/historias_contador.md; a 3ª, do cap. 5: docs/cap5/historia_estrela.md):","// AS HISTÓRIAS DO CONTADOR (cap. 4: docs/cap4/historias_contador.md; a 3ª, do cap. 5: docs/cap5/historia_estrela.md; a 4ª, do cap. 6: docs/cap6/historia4.md):"),
("(`conto1`, `conto2`, `conto3`)","(`conto1` a `conto4`)"),
("import { diary } from './diary';\n","import { CAP6 } from '../scene/plan';\nimport { diary } from './diary';\n"),
("export type ContoN = 1 | 2 | 3;\nexport type FilmeN = ContoN | 4; // (a 4ª, «Perguntar Não Ofende», ainda em prova: só pela vitrine `?vitrine=conto&h=4`; na praça, sem marco nem folhas)\n","export type ContoN = 1 | 2 | 3 | 4;\n"),
("  n: FilmeN;","  n: ContoN;"),
("3: 'conto3' };","3: 'conto3', 4: 'conto4' };"),
("// o que faz o sino chamar para cada uma: a porta do fim da rua (s11) a face nova no altar (s17) e, no cap. 5, a beira do abismo (s4)","// o que faz o sino chamar para cada uma: a porta do fim da rua (s11) a face nova no altar (s17), no cap. 5, a beira do abismo (s4) e, no cap. 6, o elevador\n// da cidade (s5)"),
("3: 'sino5' };","3: 'sino5', 4: 'cidade6' };"),
("3: ['a', 'b', 'c', 'd'].map((k) => `conto3-${k}`) };","3: ['a', 'b', 'c', 'd'].map((k) => `conto3-${k}`), 4: ['a', 'b', 'c', 'd', 'e'].map((k) => `conto4-${k}`) };\n// as que este jogo tem: a 4ª, só com a chave do capítulo 6 (um jogo salvo com o marco dela e aberto sem a chave não a chama)\nconst HA: readonly ContoN[] = CAP6 ? [1, 2, 3, 4] : [1, 2, 3];"),
("for (const n of [1, 2, 3] as const) if","for (const n of HA) if"),
("""    if (c.n !== 4) {
      progress.set(CONTO_FLAG[c.n]);
      diary.hearParts(CONTO_PARTS[c.n]);
    }
""","""    progress.set(CONTO_FLAG[c.n]);
    diary.hearParts(CONTO_PARTS[c.n]);
"""),
])
ed('src/story/progress.ts',[("| 'conto3' | 'fim4'","| 'conto3' | 'conto4' | 'fim4'"),
("é o gancho do sino da 4ª história //","é o que chama a 4ª história do Contador (story/conto.ts) //")])
