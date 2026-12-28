import re,io
def le(p): return open(p,encoding='utf-8').read()
def esc(p,s): open(p,'w',encoding='utf-8').write(s)
def r(p,a,b,n=1):
    s=le(p); assert s.count(a)==n,(p,a[:70],s.count(a)); esc(p,s.replace(a,b))
# 1) a folha de ícones do jogo
p='tools/conquistas_icones.mjs'
r(p,"  writeFileSync(join(SAIDA, 'folha_64.png'), png(p.w, p.h, p.d));\n","""  writeFileSync(join(SAIDA, 'folha_64.png'), png(p.w, p.h, p.d));
  // a folha do JOGO (a lista de conquistas, src/ui/Conquistas.tsx): 10 por linha, 64 x 64 sem ampliar; as 4 primeiras linhas ganhas, as 4 de baixo por ganhar. A casa 0 é a oculta
  const o = new Arte();
  o.cada(() => TINTA);
  oculta(o);
  moldura(o);
  const cinza = apagada(o);
  const j = new Folha(640, 512, '#000000');
  [['', o, cinza], ...feitos].forEach(([, a, b], i) => { const [x, y] = [(i % 10) * 64, Math.floor(i / 10) * 64]; j.poe(a, x, y, 1); j.poe(b, x, y + 256, 1); });
  writeFileSync(join(SAIDA, '../../public/conquistas.png'), png(j.w, j.h, j.d));
""")
r(p,"const t0 = Date.now();\n","""// a conquista OCULTA na lista do jogo: a PERGUNTA talhada numa laje, e mais nada
function oculta(a) {
  parede(a, ['#0a0a0b', '#141413', '#1f1e1c', '#2d2b28', '#3e3b36'], { claro: 2.2, lx: 30, ly: 24, blocos: true });
  glifo(a, gl('perg'), 32, 33, { s: 11, w: 3, r: 2.8, cor: '#d8cfb8', sulco: '#0c0a0e' });
}

const t0 = Date.now();
""")
# 2) os textos, do documento
doc=le('docs/CONQUISTAS.md'); L=[]
for m in re.finditer(r'^\| (S\d\d) \| (à vista|oculta) \| (.+?) \| (.+?) \| (.+?) \| (.+) \|$',doc,re.M):
    t=[re.match(r'\*\*(.+?)\*\*: (.+)$',m.group(k)).groups() for k in (3,4,5)]
    q=lambda s:"'"+s.replace("'","\\'")+"'"
    L.append("  { id: '%s', oculta: %s, nome: T(%s), texto: T(%s) },"%(m.group(1),'true' if m.group(2)=='oculta' else 'false',', '.join(q(x[0]) for x in t),', '.join(q(x[1]) for x in t)))
assert len(L)==39
esc('src/story/conquistasTexto.ts',"""// OS TEXTOS DAS CONQUISTAS, os mesmos de docs/CONQUISTAS.md (tools/verify_conquistas.mjs confere que são iguais). Mudou um: mude lá e aqui.
import { T, type Tx } from '../i18n';

export interface Conquista {
  id: string;
  oculta: boolean; // só mostra o nome e o texto depois de ganha
  nome: Tx;
  texto: Tx;
}
export const CONQUISTAS: Conquista[] = [
"""+'\n'.join(L)+"\n];\n")
# 3) o motor
p='src/story/conquistas.ts'
r(p,"// - Nada aparece no jogo: quem avisa é a Steam. A versão instalável põe a ponte `window.steamConquista(id)`; sem ela (a web), só ficam guardadas.\n",
"""// - (Pedro, 28/12) a LISTA fica na tela inicial e na pausa (src/ui/Conquistas.tsx), e uma conquista nova avisa no canto da tela, num momento calmo. Na versão
//   instalável quem avisa é a Steam (a ponte `window.steamConquista(id)`), e o aviso do jogo se cala para não vir dois.
""")
r(p,"import { quiz, quizStore } from './quiz';\n","import { quiz, quizStore } from './quiz';\nimport { createStore } from './store';\n")
r(p,"  fez: Partial<Record<Feito, boolean>>;\n}","  fez: Partial<Record<Feito, boolean>>;\n  avisar: string[]; // ganhas e ainda não mostradas (fica guardado: a de um final avisa mesmo que a página recarregue)\n}")
r(p,"historias: [], fez: {} };","historias: [], fez: {}, avisar: [] };")
r(p,"let ligada = false;\n","let ligada = false;\n// o que a interface lê: quantas mudaram (redesenha a lista) e a fila dos avisos\nexport const conquistasStore = createStore<{ ganhas: Record<string, number>; avisar: string[] }>({ ganhas: G.ganhas, avisar: G.avisar });\nconst temSteam = () => typeof (window as unknown as { steamConquista?: unknown }).steamConquista === 'function';\n")
r(p,"const confere = () => {\n","const mostra = () => conquistasStore.set({ ganhas: { ...G.ganhas }, avisar: G.avisar });\nconst confere = (chegada = false) => {\n")
r(p,"  guarda();\n  novas.forEach(avisa);\n","""  // (um jogo de antes das conquistas recebe muitas de uma vez ao abrir: não desfilam; estão na lista)
  if (!temSteam() && !(chegada && novas.length > 3)) G.avisar = [...G.avisar, ...novas];
  guarda();
  mostra();
  novas.forEach(avisa);
""")
r(p,"      jaJa();\n    });\n    confere();\n","      jaJa();\n    });\n    confere(true);\n")
r(p,"  // (testes)\n  estado:","""  // o aviso desta já apareceu
  avisada(id: string) {
    G.avisar = G.avisar.filter((x) => x !== id);
    guarda();
    mostra();
  },
  // quanto falta (só as que se contam): [feito, total], do jogo que está aberto
  progresso(id: string): [number, number] | null {
    const v = vivido();
    const gemas = (n: number): [number, number] => [Math.min(n, v.gemas.length), n];
    switch (id) {
      case 'S13': return gemas(3);
      case 'S14': return gemas(6);
      case 'S15': return gemas(10);
      case 'S16': return gemas(15);
      case 'S17': return gemas(21);
      case 'S11': return [v.salasTodas.filter((s) => v.salas.includes(s)).length, v.salasTodas.length];
      case 'S21': return [v.folhasTodas.filter((f) => v.folhas.includes(f)).length, v.folhasTodas.length];
      case 'S24': return [v.perguntas.filter((q) => q.ok).length, v.perguntas.length];
      default: return null;
    }
  },
  // (testes)
  estado:""")
# 4) a configuração
p='src/story/config.ts'
r(p,"  // idioma (src/i18n.ts)","  achNotice: boolean; // (Pedro, 28/12) avisar no canto da tela quando se ganha uma conquista\n  // idioma (src/i18n.ts)")
r(p,"  glyphNotes: false,\n","  glyphNotes: false,\n  achNotice: true,\n")
# 5) os menus
p='src/ui/Menus.tsx'
r(p,"      const i = el ? items.indexOf(el) : -1;\n      const next = items[(i + dir + items.length) % items.length] ?? items[0];","""      const i = el ? items.indexOf(el) : -1;
      // (numa GRADE, como a das conquistas, para cima e para baixo andam uma linha; no fim dela segue-se para as teclas)
      const grade = (k === 'ArrowDown' || k === 'ArrowUp') && el?.closest<HTMLElement>('[data-grid]');
      let salto = 1;
      if (grade) {
        const casas = items.filter((x) => grade.contains(x));
        const cols = getComputedStyle(grade).gridTemplateColumns.split(' ').length;
        const at = casas.indexOf(el!);
        salto = dir > 0 ? (at + cols < casas.length ? cols : casas.length - at) : at >= cols ? cols : at + 1;
      }
      const next = items[(i + dir * salto + items.length) % items.length] ?? items[0];""")
s=le(p)
for n in ('useMenuKeys','useScrollCue'):
    a='function %s('%n; assert s.count('\n'+a)==1; s=s.replace('\n'+a,'\nexport '+a)
for n in ('Plaque','Heading','useBoard<T'):
    a='function %s'%n; assert s.count('\n'+a)==1,n; s=s.replace('\n'+a,'\nexport '+a)
esc(p,s)
r(p,"import './menus.css';\n","import { ConquistasLista } from './Conquistas';\nimport { DEMO } from '../demo';\nimport './menus.css';\n") if "from '../demo'" not in s else r(p,"import './menus.css';\n","import { ConquistasLista } from './Conquistas';\nimport './menus.css';\n")
r(p,"type Sub = 'main' | 'load' | 'new' | 'settings' | 'credits' | 'askTitle';","type Sub = 'main' | 'load' | 'new' | 'settings' | 'conquistas' | 'credits' | 'askTitle';")
r(p,"  credits: T('Créditos', 'Credits', 'Créditos'),","  conquistas: T('Conquistas', 'Achievements', 'Logros'),\n  achNotice: T('Avisar conquistas', 'Achievement notices', 'Avisar logros'),\n  credits: T('Créditos', 'Credits', 'Créditos'),")
r(p,"""            <Rune onClick={() => setSub('credits')} snd={snd} onFocus={focusLook(null)}>""","""            {!DEMO && (
              <Rune onClick={() => setSub('conquistas')} snd={snd} onFocus={focusLook(null)}>
                {tx(M.conquistas)}
              </Rune>
            )}
            <Rune onClick={() => setSub('credits')} snd={snd} onFocus={focusLook(null)}>""")
r(p,"""      {sub === 'credits' && <Credits roll onBack""","""      {sub === 'conquistas' && <ConquistasLista onBack={() => setSub('main')} snd={snd} />}
      {sub === 'credits' && <Credits roll onBack""")
r(p,"""          <Rune onClick={onResetRoom} snd={snd}>""","""          {!DEMO && (
            <Rune onClick={() => setSub('conquistas')} snd={snd}>
              {tx(M.conquistas)}
            </Rune>
          )}
          <Rune onClick={onResetRoom} snd={snd}>""")
r(p,"""      {sub === 'askTitle' && <Confirm""","""      {sub === 'conquistas' && <ConquistasLista onBack={() => setSub('main')} snd={snd} />}
      {sub === 'askTitle' && <Confirm""")
r(p,"""                <Choice label={tx(M.glyphNotes)} value={c.glyphNotes} options={yesNo()} onChange={set('glyphNotes')} snd={snd} />
""","""                <Choice label={tx(M.glyphNotes)} value={c.glyphNotes} options={yesNo()} onChange={set('glyphNotes')} snd={snd} />
                {!DEMO && <Choice label={tx(M.achNotice)} value={c.achNotice} options={yesNo()} onChange={set('achNotice')} snd={snd} />}
""")
