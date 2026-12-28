def ed(p,prs):
    s=open(p,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:60],s.count(a)); s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
ed('src/scene/engine/painel.ts',[("  const regs = new Map<Room, RoomReg>();","  const regs = new WeakMap<Room, RoomReg>(); // (fraco: uma sala que saiu com a metade dela não fica presa aqui)")])
ed('src/scene/trilha.ts',[("export const frentes = new Map<THREE.Object3D,","export const frentes = new WeakMap<THREE.Object3D,")])
ed('src/scene/engine/corteporta.ts',[("      fichas.set(i, (l = { g, l: n, q: quadro }));","      fichas.set(i, (l = { g, l: n, q: quadro }));\n      for (const [k, f] of fichas) if (k >= 0 && f.g !== cx.rooms[k]?.group) fichas.delete(k); // (as salas que saíram com a metade delas)")])
ed('src/scene/hangcloth.ts',[("const ALL: HangCloth[] = [];","const ALL: WeakRef<HangCloth>[] = [];"),("ALL.map((c) => c.debug())","ALL.flatMap((w) => w.deref()?.debug() ?? [])"),("ALL.push(this);","ALL.push(new WeakRef(this));")])
ed('src/scene/engine/world.ts',[("    poeFantasma(i);\n    mundo.versao++;\n  };","""    // e a memória do COMPUTADOR (28/12): bastava uma lista do jogo guardar UMA peça da sala velha para a sala inteira ficar presa, pela ligação de
    // cada peça com a de cima; a cada viagem sobravam salas inteiras. Desfeita a árvore, o que alguém ainda segurar é só a própria peça
    const pecas: THREE.Object3D[] = [];
    r.group.traverse((o) => pecas.push(o));
    for (const o of pecas) {
      o.children.length = 0;
      o.parent = null;
    }
    poeFantasma(i);
    mundo.versao++;
  };""")])
ed('src/ui/menus.css',[(".cq-det p { font-size: var(--fs); } }",".cq-det p, .cq-det small { font-size: var(--fs); } }")])
# dois escuros no mesmo quadro (a queda e a recusa): faz-se tudo o que cada um tinha a fazer
ed('src/scene/engine/roomctx.ts',[("        cx.darkQ = { secs, onDark };","        cx.darkQ = juntaEscuro(cx.darkQ, { secs, onDark });"),
("        cx.darkQ = {\n          secs: o.secs ?? 2.5,","        cx.darkQ = juntaEscuro(cx.darkQ, {\n          secs: o.secs ?? 2.5,"),
("RECUSA_COR, 'recusa'); // (nenhum aviso a esconde: App.tsx)\n          },\n        };","RECUSA_COR, 'recusa'); // (nenhum aviso a esconde: App.tsx)\n          },\n        });")])
