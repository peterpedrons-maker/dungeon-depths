def ed(p,prs):
    s=open(p,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:60],s.count(a)); s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
ed('src/scene/engine/roomctx.ts',[("// o que o trecho usa do createScene (getters e setters lá no scene.ts)\nexport interface RoomCtxCtx {","""// dois pedidos de escuro antes de ele chegar (a queda e a recusa no mesmo quadro): um só escuro, e nele faz-se o que CADA UM tinha a fazer. O segundo
// apagava o primeiro, e a sala à espera dele ficava presa (28/12)
export type Escuro = { secs: number; onDark?: () => void };
export const juntaEscuro = (a: Escuro | null, b: Escuro): Escuro => {
  const [f, g] = [a?.onDark, b.onDark];
  return { secs: Math.max(a?.secs ?? 0, b.secs), onDark: f && g ? () => (f(), g()) : (f ?? g) };
};

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface RoomCtxCtx {""")])
ed('src/scene/engine/frame.ts',[("      cx.darkCb = cx.darkQ.onDark ?? null;","      cx.darkCb = juntaEscuro(cx.darkCb ? { secs: 0, onDark: cx.darkCb } : null, cx.darkQ).onDark ?? null;")])
