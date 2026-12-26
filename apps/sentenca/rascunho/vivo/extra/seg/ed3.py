import sys
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('src/scene/types.ts',[
("  aberto?(on: boolean): void; // (cap. 7, s3) entrou-se no painel, saiu-se dele\n","  aberto?(on: boolean): void; // (cap. 7, s3) entrou-se no painel, saiu-se dele\n  grava?(): void; // (cap. 7, s3) «Gravar»: o que está escrito vale. O painel fecha-se e a sala responde (o texto do botão é `dica.grava`)\n"),
("export interface PainelDica {\n  pc: Text;\n  toque: Text;\n","export interface PainelDica {\n  pc: Text;\n  toque: Text;\n  grava?: Text; // o botão que dá por escrito o que se escreveu (só num painel com `grava`)\n"),
("  enabled(): boolean;\n  use(): void;\n}\n\n// Uma sala:","  enabled(): boolean;\n  use(): void;\n  depois?: boolean; // só quando não há outra ação à mão, nem lousa sob a mira\n}\n\n// Uma sala:"),
])
ed('src/scene/engine/painel.ts',[
("  // ── O CONTROLE NA LOUSA-PAINEL","  // (cap. 7, s3) «Gravar»: fecha o painel e dá por escrito o que lá está; `false` = este painel não tem isso\n  const grava = () => {\n    const p = cur?.dir === 1 ? cur.p : null;\n    if (!p?.grava) return false;\n    exit();\n    p.grava();\n    return true;\n  };\n\n  // ── O CONTROLE NA LOUSA-PAINEL"),
("candidate, enter, exit, frame,","candidate, enter, exit, grava, frame,"),
])
ed('src/scene/engine/input.ts',[
("    const k = config.translate(e.key.toLowerCase()); // teclas remapeadas","    // (cap. 7, s3) Enter: «Gravar», na lousa de escrever\n    if (e.key === 'Enter' && cx.painel.painelAny()) {\n      if (!e.repeat && cx.painel.grava()) requestLock();\n      return;\n    }\n    const k = config.translate(e.key.toLowerCase()); // teclas remapeadas"),
("      else if (b === 'b' || b === 'menu') cx.painel.exit();\n","      else if (b === 'b' || b === 'menu') cx.painel.exit();\n      else if (b === 'x') cx.painel.grava();\n"),
])
ed('src/scene/engine/api.ts',[("  painelSair(): void;","  painelGrava(): void; // (cap. 7, s3) o botão «Gravar» da lousa de escrever\n  painelSair(): void;")])
ed('src/scene/scene.ts',[
("    painelSair: () => painel.exit(),","    painelGrava: () => void (painel.grava() && !coarse && requestLock()),\n    painelSair: () => painel.exit(),"),
("    let best: Interactable | null = null;\n    let bd = Infinity;\n    if (!busy()) {","    let best: Interactable | null = null;\n    let depois: Interactable | null = null; // (o que só vale se não houver mais nada: «Gravar», na parede lisa)\n    let bd = Infinity;\n    if (!busy()) {"),
("          if (d > it.r || lookDir.dot(toIns.normalize()) < 0.3) continue;\n","          if (d > it.r || lookDir.dot(toIns.normalize()) < 0.3) continue;\n          if (it.depois) {\n            depois = it;\n            continue;\n          }\n"),
("    if (!best && !busy() && !hudQuiet() && tool === 'die' && entaoMira() !== null) best = empurraIt;","    if (!best && !hudQuiet()) best = depois;\n    if (!best && !busy() && !hudQuiet() && tool === 'die' && entaoMira() !== null) best = empurraIt;"),
])
ed('src/App.tsx',[
("            <PadLine items={[[['dpad'], tx(A.painelPadPick)], [['a'], tx(A.painelPadTap)], [['b'], tx(A.painelPadOut)]]} />","            <PadLine items={[[['dpad'], tx(A.painelPadPick)], [['a'], tx(A.painelPadTap)], ...(painelDica?.grava ? [[['x'], tx(painelDica.grava).toLowerCase()] as [PadIcon[], string]] : []), [['b'], tx(A.painelPadOut)]]} />"),
("              {tx(painelDica?.pc ?? A.painelClique)} · {tx(A.painelSair)}\n","              {tx(painelDica?.pc ?? A.painelClique)} ·{' '}\n              {painelDica?.grava && (\n                <>\n                  <button className=\"painel-grava\" onClick={() => sceneRef.current?.painelGrava()}>\n                    Enter · {tx(painelDica.grava).toLowerCase()}\n                  </button>{' '}\n                  ·{' '}\n                </>\n              )}\n              {tx(A.painelSair)}\n"),
("          <button\n            className=\"main\"\n            onPointerDown={(e) => {\n              e.preventDefault();\n              sceneRef.current?.painelSair();","          {painelDica?.grava && (\n            <button\n              onPointerDown={(e) => {\n                e.preventDefault();\n                sceneRef.current?.painelGrava();\n              }}\n              aria-label={tx(painelDica.grava)}\n            >\n              <span className=\"ico\"><PixelIcon name=\"confirmar\" size={48} grid={24} /></span>\n              <span>{tx(painelDica.grava)}</span>\n            </button>\n          )}\n          <button\n            className=\"main\"\n            onPointerDown={(e) => {\n              e.preventDefault();\n              sceneRef.current?.painelSair();"),
])
ed('src/ui/hud.css',[("@media (pointer: coarse) { .painel-hud { font-size: var(--fs); } }","/* (cap. 7, s3) «Gravar» dentro da dica: também se clica (no painel o mouse está solto) */\n.painel-grava { all: unset; pointer-events: auto; cursor: pointer; color: var(--ouro, #f0c25e); padding: 0 calc(var(--kp) * 2); }\n.painel-grava:hover { text-decoration: underline; }\n@media (pointer: coarse) { .painel-hud { font-size: var(--fs); } }")])
ed('src/scene/rooms/c7parede.ts',[("    interactables: [],","    interactables: [cena.gravar],")])
ed('src/scene/rooms/paredeCena.ts',[
("      ativo: () => fase === 'livre' && (i === 0 || i <= nascidas) && (ctx.chalk.naMao || aberta === i),","      // (com um símbolo já feito, a ação à mão passa a ser «Gravar», e a casa não se volta a abrir)\n      ativo: () => fase === 'livre' && (aberta === i || ((i === 0 || i <= nascidas) && ctx.chalk.naMao && !lidas[i])),"),
("""          // (sair do painel é tirar a mão da pedra; mas embaixo a frase são várias casas, cada uma com o seu painel: aí a parede espera que ele guarde o giz ou dê um passo atrás)
          if (i === 0) baixou = true;
""",""),
("      rotulo: T('Escrever', 'Write', 'Escribir'),","      grava: () => gravar.use(),\n      rotulo: T('Escrever', 'Write', 'Escribir'),"),
("toque: T('Toque num ponto', 'Tap a dot', 'Toca un punto') },","toque: T('Toque num ponto', 'Tap a dot', 'Toca un punto'), grava: GRAVAR },"),
("  // ══ LIGAR OS PONTOS ══","""  // ══ GRAVAR ══ (Pedro, 26/12: «escreve, e confirma»; em nenhuma outra sala se guarda o giz para valer) dentro da lousa, um botão; fora dela, a tecla de agir. Guardar o giz ou dar um
  // passo atrás continuam a valer; só sair da lousa, não: quem volta atrás não respondeu
  const GRAVAR = T('Gravar', 'Carve', 'Grabar');
  let gravou = false;
  const gravar: Interactable = {
    pos: V(0, 1.3, Z),
    r: 4.5,
    depois: true,
    label: GRAVAR,
    enabled: () => fase === 'livre' && aberta < 0 && pend && !ctx.chalk.riscando && ctx.chalk.naMao && lidas.some(Boolean),
    use: () => void (gravou = true),
  };

  // ══ LIGAR OS PONTOS ══"""),
("(baixou || dist > dRisco + 0.8)) {\n      leTudo();","(gravou || baixou || dist > dRisco + 0.8)) {\n      gravou = false;\n      leTudo();"),
("    if (!pend) baixou = false;\n","    if (!pend) baixou = gravou = false;\n"),
("  return { update, reset, pedra, frase };","  return { update, reset, pedra, frase, gravar };"),
])
ed('docs/cap7/puzzles.md',[
("- Sair da lousa da casa de cima faz a parede ler; sair de uma de baixo não (a frase são várias casas): ela lê quando ele guarda o giz ou dá um passo atrás. Prova: `verify_c7_jogo --so lousa`.\n","- **«Gravar» (Pedro, 26/12):** é o que faz a parede ler. Na lousa, um botão (Enter no PC, X no controle); fora dela, a tecla de agir, quando há um símbolo feito e a mira não está numa casa vazia. Guardar o giz ou\n  dar um passo atrás também valem; sair da lousa («Voltar», E), não. Prova: `verify_c7_jogo --so nao|denovo|lousa|gravar`.\n"),
("- A parede só lê com o giz fora da mão.","- A parede só lê quando ele grava (ou guarda o giz, ou se afasta)."),
])
ed('tools/verify_c7_jogo.mjs',[
("  // NÃO, na lousa-painel, com o mouse; sair do painel é baixar o giz","  // NÃO, na lousa-painel, com o mouse: sair dela não responde; «Gravar», fora dela, sim"),
("    await j.page.keyboard.press('e');\n    ok(await j.ate(...fimDe('nao')), 'fechado o painel, a parede lê, e o final ABSOLVER começa');","    await j.page.keyboard.press('e');\n    await j.ate(() => window.__c7parede().aberta === -1);\n    await j.page.waitForTimeout(3000);\n    ok((await j.est()).fase === 'livre', 'sair da lousa não responde: a parede espera');\n    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar', null, 60000), 'o aviso passa a «Gravar»');\n    await j.page.keyboard.press('e');\n    ok(await j.ate(...fimDe('nao')), 'gravado, a parede lê, e o final ABSOLVER começa');"),
("        await bt(1); // B: sai","        await bt(2); // X: grava"),
("locator('button.main[aria-label]').first().boundingBox({ timeout: 60000 }); // («Voltar»)","locator('.touchbtns button[aria-label=\"Gravar\"]').first().boundingBox({ timeout: 60000 });"),
("fechado o painel, o final REPETIR começa","«Gravar», e o final REPETIR começa"),
("""      await j.page.keyboard.press('e');
      await j.ate(() => window.__c7parede().aberta === -1);
      await j.page.waitForTimeout(2500);
      ok((await j.est()).fase === 'livre', 'fechada a lousa, a parede espera pelo resto');
    }
    await j.vai(0, 1.1, 3);
    await j.quadros(4);
    await j.foto('lousa');
    await j.page.keyboard.press('Tab');
    ok(await j.ate(...fimDe('lancar')), 'guardado o giz, o final secreto começa');""","""      if (n < passos.length - 1) {
        await j.page.keyboard.press('e');
        await j.ate(() => window.__c7parede().aberta === -1);
        await j.page.waitForTimeout(2500);
        ok((await j.est()).fase === 'livre', 'fechada a lousa, a parede espera pelo resto');
      }
    }
    await j.foto('lousa');
    await j.page.keyboard.press('Enter');
    ok(await j.ate(...fimDe('lancar')), '«Gravar» (Enter), e o final secreto começa');"""),
])
