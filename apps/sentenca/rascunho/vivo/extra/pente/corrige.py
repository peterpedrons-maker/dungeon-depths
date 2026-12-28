import re
def le(p): return open(p,encoding='utf-8').read()
def esc(p,s): open(p,'w',encoding='utf-8').write(s)
def r(p,a,b,n=1):
    s=le(p); assert s.count(a)==n,(p,a[:80],s.count(a)); esc(p,s.replace(a,b))
# 1 a viagem nunca grava pela metade
r('src/scene/engine/save.ts',"  const canSave = () => cx.mode === 'play' &&","""  // (28/12) no meio da VIAGEM entre as metades nada se grava: a metade nova com a sala velha era um salvo quebrado. Vale o de antes de descer; o marco
  // da chegada e o salvamento dela vêm quando a cabine abre (viagem.ts)
  const canSave = () => !cx.trocando() && !cx.viajando() && cx.mode === 'play' &&""")
r('src/scene/engine/save.ts',"  readonly foraDaMetade: string[];\n","  readonly foraDaMetade: string[];\n  readonly trocando: () => boolean;\n  readonly viajando: () => boolean;\n")
r('src/scene/scene.ts',"get trocando() { return metades.trocando","get viajando() { return viagem.ativa; }, get trocando() { return metades.trocando")
# 2 duas janelas
esc('src/story/duasabas.ts',"""// DUAS JANELAS NO MESMO ESPAÇO (28/12; duas abas, ou o app instalado e o navegador): cada uma tem o jogo inteiro na memória, e a mais antiga, ao gravar,
// punha o jogo velho por cima do novo. Agora, quando a outra janela grava (ou apaga) o espaço ativo, esta para de gravar na hora e recarrega assim que o
// jogador volta a ela: cai na tela inicial, com o jogo mais novo em «Continuar».
import { conquistas, CHAVE_CONQUISTAS } from './conquistas';
import { diary } from './diary';
import { progress } from './progress';
import { quiz } from './quiz';
import { keyOf, saves } from './save';

export function vigiaOutraJanela() {
  let velha = false;
  const recarrega = () => velha && document.visibilityState === 'visible' && document.hasFocus() && location.reload();
  const ouve = (e: StorageEvent) => {
    if (e.key === CHAVE_CONQUISTAS) conquistas.rele();
    if (velha || !saves.saving() || (e.key !== null && e.key !== keyOf(saves.active(), 'meta'))) return;
    velha = true;
    for (const loja of [saves, progress, diary, quiz]) loja.noSave();
    recarrega();
  };
  window.addEventListener('storage', ouve);
  window.addEventListener('focus', recarrega);
  document.addEventListener('visibilitychange', recarrega);
  return () => {
    window.removeEventListener('storage', ouve);
    window.removeEventListener('focus', recarrega);
    document.removeEventListener('visibilitychange', recarrega);
  };
}
""")
# 3 o que quebra na tela
esc('src/ui/Quebrou.tsx',"""import { Component, type ReactNode } from 'react';
import { reports } from '../story/relatorios';
import { T, tx } from '../i18n';

// QUANDO UM PEDAÇO DA TELA QUEBRA (28/12): sem isto, um erro ao desenhar a interface (ou um arquivo do jogo que não chega: sem rede, ou uma versão nova
// publicada com a aba aberta) apagava tudo. `fim`: o pedaço some e o jogo segue como se tivesse acabado (um filme); sem ele, o aviso com o botão de recarregar
const Q = {
  t: T('O jogo tropeçou.', 'The game stumbled.', 'El juego tropezó.'),
  s: T('O que você fez está guardado. Recarregue para continuar.', 'Your progress is saved. Reload to continue.', 'Tu progreso está guardado. Recarga para continuar.'),
  b: T('Recarregar', 'Reload', 'Recargar'),
};
export class Quebrou extends Component<{ children: ReactNode; fim?: () => void; onde: string }, { mal: boolean }> {
  state = { mal: false };
  static getDerivedStateFromError() {
    return { mal: true };
  }
  componentDidCatch(e: Error) {
    console.error('[sentença] a tela quebrou:', this.props.onde, e); // i18n-ok
    reports.error(e, `tela: ${this.props.onde}`); // i18n-ok
    this.props.fim?.();
  }
  render() {
    if (!this.state.mal) return this.props.children;
    if (this.props.fim) return null;
    return (
      <div className="quebrou">
        <b>{tx(Q.t)}</b>
        <span>{tx(Q.s)}</span>
        <button onClick={() => location.reload()}>{tx(Q.b)}</button>
      </div>
    );
  }
}
""")
s=le('src/ui/menus.css'); esc('src/ui/menus.css',s+"""
/* a tela quebrou (src/ui/Quebrou.tsx): sem o kit, que pode ser o que quebrou */
.quebrou { position: fixed; inset: 0; z-index: 99; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 0 8vw; text-align: center; background: #0b0912; color: #efe6d0; font-size: 18px; }
.quebrou b { font-weight: normal; font-size: 26px; color: #ffd36b; }
.quebrou button { font: inherit; color: #ffd36b; background: #25202b; border: 2px solid #8a6a30; padding: 10px 26px; min-height: 44px; cursor: pointer; }
""")
r('src/App.tsx',"<Suspense fallback={null}>{filme ? <FilmeScreen /> : <PrologoScreen />}</Suspense>","""<Quebrou key={filme ? `h${filme.n}` : 'prologo'} onde="filme" fim={() => (filme ? conto.end() : prologo.end())}>
          <Suspense fallback={null}>{filme ? <FilmeScreen /> : <PrologoScreen />}</Suspense>
        </Quebrou>""")
r('src/App.tsx',"""        <Suspense fallback={null}>
          <FinalScreen id={final.id} fim={() => sceneRef.current?.toTitle()} />
        </Suspense>""","""        <Quebrou onde="final" fim={() => sceneRef.current?.toTitle()}>
          <Suspense fallback={null}>
            <FinalScreen id={final.id} fim={() => sceneRef.current?.toTitle()} />
          </Suspense>
        </Quebrou>""")
# 4 R com a cena parada
r('src/scene/scene.ts',"  const reset = () => {\n    if (busy()) return;","  const reset = () => {\n    if (busy() || pinned) return; // (28/12: `pinned`, a cena que espera «Pegar o dado»: recomeçar ali deixava o dado fora do alcance, com o jogador preso)")
# 5 tecla presa
r('src/scene/engine/input.ts',"  window.addEventListener('keyup', onKeyUp);\n","""  window.addEventListener('keyup', onKeyUp);
  // (28/12) a janela perdeu o teclado (alt-tab, outra aba): a tecla solta lá fora nunca chega aqui, e ele andava sozinho na volta
  const onBlur = () => keys.clear();
  window.addEventListener('blur', onBlur);
""")
# 6 pergunta em dívida
r('src/scene/engine/quiz.ts',"          return k >= 0 && (k","          if (k < 0) return cx.foraDaMetade.includes(name); // (28/12) a sala dela é da OUTRA metade do mundo e ficou resolvida lá: a dívida vem com ele\n          return (k")
# conquistas
p='src/story/conquistas.ts'
s=le(p); m=re.search(r"'mdd-conquistas-v1'",s); print([l for l in s.split('\n') if 'mdd-conquistas-v1' in l])
# textos
p='src/story/herpages.ts'
r(p,"T('A minha parou quando eu caí. Fome, sono, idade: nada.', 'Mine stopped when I fell. Hunger, sleep, age: nothing.', 'La mía se detuvo cuando caí. Hambre, sueño, edad: nada.')","T('A minha parou quando eu caí. Fome, sede, idade: nada.', 'Mine stopped when I fell. Hunger, thirst, age: nothing.', 'La mía se detuvo cuando caí. Hambre, sed, edad: nada.')")
L=le(p).split('\n')
def bloco(i):
    a=next(k for k,l in enumerate(L) if l=="    id: '%s',"%i)-1
    b=next(k for k in range(a,len(L)) if L[k]=='  },')
    return a,b
a,b=bloco('p39'); bl=L[a:b+1]; del L[a:b+1]
a,_=bloco('p36'); print('p36 antes:',L[a-3:a]); L[a:a]=bl
esc(p,'\n'.join(L))
