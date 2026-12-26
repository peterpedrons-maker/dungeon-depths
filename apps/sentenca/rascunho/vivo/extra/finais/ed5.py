A='/home/user/dungeon-depths/apps/sentenca/src/'
def ed(f,L):
    s=open(A+f).read()
    for a,b in L:
        n=s.count(a)
        if n!=1: print('!!',f,n,a[:70])
        s=s.replace(a,b)
    open(A+f,'w').write(s)
ed('ui/story.css',[
(".hudbtns button.diary-btn { position: relative;",":root[data-final] .hudbtns { display: none; } /* (nas cenas dos finais não há botões: finais.ts) */\n.hudbtns button.diary-btn { position: relative;"),
])
ed('scene/engine/finais.ts',[
("  readonly renderer: THREE.WebGLRenderer;\n}","  readonly renderer: THREE.WebGLRenderer;\n  readonly comSombra: () => void; // (com as sombras desligadas nas Configurações) acende UMA luz com sombra, a mais barata, até ao fim da cena\n}"),
("  let parado = false; // (testes)\n","  let parado = false; // (testes)\n  delete document.documentElement.dataset.final; // (o caderno e a pausa, no celular: story.css)\n"),
("    ui.setBars(true);\n    chatter.clear();\n","    ui.setBars(true);\n    document.documentElement.dataset.final = id;\n    cx.comSombra();\n    chatter.clear();\n"),
("      F = null;\n      chamou = parado = false;","      F = null;\n      delete document.documentElement.dataset.final;\n      chamou = parado = false;"),
])
ed('scene/scene.ts',[
("    poeAr: () => (blendAtmosphere(0, true), shapeLight()),\n    renderer,\n","    poeAr: () => (blendAtmosphere(0, true), shapeLight()),\n    renderer,\n    comSombra: () => void (cx.shadowCfg.n || buildLightPools(configStore.get().quality, 'baixas')), // (as duas sombras na parede, no «Cumprir», SÃO o plano)\n"),
])
ed('scene/finais/conf.ts',[
("        P.c.mostra();\n        P.ela.group.visible = true;\n        P.giz.visible = true;","        P.c.mostra();\n        P.ela.group.visible = true;\n        P.giz.visible = true;\n        dado.g.visible = false;"),
])
