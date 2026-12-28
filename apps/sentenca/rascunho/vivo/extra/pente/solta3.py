def ed(p,prs):
    s=open(p,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:60],s.count(a)); s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
ed('src/scene/engine/frame.ts',[("import { cortaPelasPortas, type Passagem } from './corteporta';","import { cortaPelasPortas, type Passagem } from './corteporta';\nimport { juntaEscuro } from './roomctx';")])
ed('src/scene/rooms/notaCena.ts',[
("import { ui, uiStore } from '../../story/ui';","import { ui, uiStore } from '../../story/ui';\nimport { dialogueStore } from '../../story/dialogue';"),
("  let calma = 0;\n","  let calma = 0;\n  let mudo = 0; // (há quanto tempo não há conversa na tela: outra fala que tome o lugar da dele não chama o fim dela, e a cena não pode ficar à espera)\n  let falta = 0; // (o pensamento que está na tela: 1 ou 2; 0 = nenhum)\n"),
("    } else if (f === 'pergunta') {\n      encara();\n","    } else if (f === 'pergunta') {\n      encara();\n      if (t > 2.5 && mudo > 1) {\n        segura(false);\n        quando('cala');\n      }\n"),
("        calma = -1e6;\n","        calma = -1e6;\n        falta = n;\n        mudo = 0;\n"),
("onEnd: () => ((pensa = n), (calma = 0)) });","onEnd: () => ((pensa = n), (calma = 0), (falta = 0)) });"),
("      if (pensa === 0 && calma > 1.2)","      if (falta && mudo > 1.5) {\n        pensa = falta;\n        falta = calma = 0;\n      }\n      if (pensa === 0 && calma > 1.2)"),
])
ed('src/boot.tsx',[("ADMIN ? <Admin /> : <App />","ADMIN ? <Admin /> : <Quebrou onde=\"jogo\"><App /></Quebrou>"),("import { Admin } from './ui/Admin';","import { Admin } from './ui/Admin';\nimport { Quebrou } from './ui/Quebrou';")])
