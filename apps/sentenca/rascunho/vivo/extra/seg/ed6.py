import sys
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('src/scene/engine/painel.ts',[
("""  // a lousa sob a mira, ao alcance (para o aviso «Tocar a lousa»)
  const candidate = (): { room: number; p: Painel } | null => {""","""  // a lousa sob a mira, ao alcance (para o aviso «Tocar a lousa»); no celular, também a que está debaixo do dedo (`em`: input.ts)
  const candidate = (em = cx.ndc0): { room: number; p: Painel } | null => {"""),
("cx.ray.setFromCamera(cx.ndc0, cx.camera);\n    cx.ray.far = PAINEL_CFG.alcance;","cx.ray.setFromCamera(em, cx.camera);\n    cx.ray.far = PAINEL_CFG.alcance;"),
])
ed('src/scene/engine/input.ts',[
("""  const onDown = (e: PointerEvent) => {
""","""  // (26/12, Pedro: «no celular, clicar na lousa para ativar ela não funciona») TOCAR NA LOUSA abre-a, com o dado ou com o giz na mão. Com o giz, o mesmo dedo também risca: o toque
  // curto e parado abre; quem arrasta, ou segura, risca, desde o ponto em que encostou
  let naLousa: { id: number; x: number; y: number; t: number; c: NonNullable<ReturnType<typeof cx.painel.candidate>>; risca: PointerEvent | null } | null = null;
  const dedoNdc = new THREE.Vector2();
  const riscaDaqui = (e: PointerEvent) => {
    cx.brush.active = true;
    cx.brush.erase = false;
    cx.brush.id = e.pointerId;
    cx.brush.mouse = false;
    setBrushNdc(e);
    cx.chalk.beginStroke();
  };
  const comecaRisco = () => {
    if (!naLousa?.risca) return;
    if (!cx.brush.active && cx.tool === 'chalk' && !cx.busy() && !cx.painel.painelAny()) riscaDaqui(naLousa.risca);
    naLousa = null;
  };
  const onDown = (e: PointerEvent) => {
"""),
("""    const rx = (e.clientX - rect.left) / rect.width;
""","""    const rx = (e.clientX - rect.left) / rect.width;
    if (!mouse && !naLousa && !cx.brush.active && !cx.lookLocked() && !cx.hudQuiet()) {
      dedoNdc.set(rx * 2 - 1, 1 - ((e.clientY - rect.top) / rect.height) * 2);
      const c = cx.painel.candidate(dedoNdc);
      if (c) {
        const risca = cx.tool === 'chalk' && cx.chalkMode === 'draw' && rx < LOOK_EDGE && !(rx < 0.42 && stickId === -1);
        const eu = (naLousa = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), c, risca: risca ? e : null });
        if (risca) {
          window.setTimeout(() => naLousa === eu && comecaRisco(), 260);
          capture(e.pointerId);
          return;
        }
      }
    }
"""),
("""    if (cx.lookLocked() && e.pointerId !== cx.brush.id) {
""","""    if (naLousa?.id === e.pointerId && Math.hypot(e.clientX - naLousa.x, e.clientY - naLousa.y) > 7) {
      if (naLousa.risca) return comecaRisco(); // (o ponto onde encostou; o movimento seguinte leva o traço)
      naLousa = null;
    }
    if (cx.lookLocked() && e.pointerId !== cx.brush.id) {
"""),
("""  const onUp = (e: PointerEvent) => {
""","""  const onUp = (e: PointerEvent) => {
    const l = naLousa?.id === e.pointerId ? naLousa : null;
    if (l) naLousa = null;
"""),
("""      cx.stickX = 0;
      cx.stickY = 0;
      emitStick(false);
    }
  };
""","""      cx.stickX = 0;
      cx.stickY = 0;
      emitStick(false);
    }
    if (l && e.type === 'pointerup' && performance.now() - l.t < 400 && !cx.busy() && !cx.painel.painelAny() && l.c.p.ativo()) cx.painel.enter(l.c);
  };
"""),
("  readonly painel: import('./painel').PainelApi;","  readonly hudQuiet: () => boolean;\n  readonly painel: import('./painel').PainelApi;"),
])
ed('src/App.tsx',[
("      {!complete && !inMenu && !inv.die && prompt && !speaking && (\n        <div className=\"touchbtns\">",
 "      {/* (26/12: com o GIZ na mão também há o que fazer (abrir a lousa, gravar), e o celular não tinha onde apertar) */}\n      {!complete && !inMenu && !painel && (!inv.die || tool === 'chalk') && prompt && !speaking && (\n        <div className=\"touchbtns\">"),
])
ed('src/scene/engine/painel.ts',[("    if (cx.tool !== 'die' && !p.giz) cx.setTool('die');","    if (cx.tool !== (p.giz ? 'chalk' : 'die')) cx.setTool(p.giz ? 'chalk' : 'die'); // (cada painel pede a sua mão: ninguém tem de a trocar antes)")])
ed('src/scene/types.ts',[("painel de ESCREVER: entra-se com o giz na mão, e ele fica nela (os outros trocam para o dado)","painel de ESCREVER: entrar nele põe o giz na mão, e ele fica nela (os outros trocam para o dado)")])
ed('src/scene/rooms/paredeCena.ts',[
("      // (com um símbolo já feito, a ação à mão passa a ser «Gravar», e a casa não se volta a abrir)\n","      // (com um símbolo já feito, a ação à mão passa a ser «Gravar», e a casa não se volta a abrir; com o dado na mão também se abre: a lousa pega no giz)\n"),
("((i === 0 || i <= nascidas) && ctx.chalk.naMao && !lidas[i])","((i === 0 || i <= nascidas) && !lidas[i])"),
])
s=open(f'{R}/src/ui/Plate.tsx',encoding='utf-8').read()
s=s.replace("children, role, hidden }: {","children, role, hidden, toca }: {",1).replace("hidden?: boolean }","hidden?: boolean; toca?: () => void }",1).replace("aria-hidden={hidden || undefined}>","aria-hidden={hidden || undefined} onPointerDown={toca && ((e) => (e.preventDefault(), toca()))}>",1)
assert s.count('toca')==5,s.count('toca')
open(f'{R}/src/ui/Plate.tsx','w',encoding='utf-8').write(s)
ed('src/App.tsx',[('<Plate name="aviso-acao" className="prompt">','<Plate name="aviso-acao" className="prompt" toca={coarse ? () => sceneRef.current?.action() : undefined}>')])
s=open(f'{R}/src/ui/hud.css',encoding='utf-8').read()
a="/* o «anotado no caderno»: no canto de cima, some sozinho */"
assert s.count(a)==1
s=s.replace(a,"@media (pointer: coarse) { .prompt { pointer-events: auto; } } /* (no toque, o próprio aviso é um botão) */\n"+a)
open(f'{R}/src/ui/hud.css','w',encoding='utf-8').write(s)
ed('tools/verify_c7_jogo.mjs',[
("""      } else {
        await j.giz(true);
        await j.vai(c[0], c[1]);
        await j.aviso();
        await j.page.evaluate(() => window.__mdd.act());
        ok(await j.ate(() => window.__c7parede().aberta === 0, null, 120000), 'toque: AGIR abre a lousa-painel');
        await j.ate(() => window.__mdd.painel().k >= 1);
""","""      } else {
        // (Pedro, 26/12: «no celular, clicar na lousa para ativar ela não funciona»: aqui toca-se SEMPRE na tela, nunca na função) o botão, o próprio aviso e a lousa, com o giz e com o dado
        const aberta = () => j.ate(() => window.__c7parede().aberta === 0 && window.__mdd.painel().k >= 1, null, 120000);
        const sai = async () => {
          const v = await j.page.locator('.touchbtns button[aria-label="Voltar"]').first().boundingBox({ timeout: 60000 });
          await j.page.touchscreen.tap(v.x + v.width / 2, v.y + v.height / 2);
          await j.ate(() => window.__c7parede().aberta === -1 && !window.__mdd.painel().k);
        };
        const noMeio = async (sel) => {
          const v = await j.page.locator(sel).first().boundingBox({ timeout: 60000 });
          await j.page.touchscreen.tap(v.x + v.width / 2, v.y + v.height / 2);
        };
        await j.vai(c[0], c[1]);
        await j.quadros(6);
        const { width: W, height: H } = j.page.viewportSize();
        const naLousa = async () => {
          const [[x, y]] = await j.ndc([[c[0] + 0.05, c[1] - 0.05]]);
          await j.page.touchscreen.tap(((x + 1) / 2) * W, ((1 - y) / 2) * H);
        };
        await naLousa();
        ok(await aberta(), 'toque: com o dado na mão, tocar na lousa abre-a');
        ok((await j.page.evaluate(() => window.__mdd.state().tool)) === 'chalk', 'e o giz vem à mão');
        await sai();
        await j.aviso();
        await naLousa();
        ok(await aberta(), 'toque: com o giz na mão, tocar na lousa abre-a');
        ok((await j.est()).ligs[0].linhas.length + (await j.est()).ligs[0].pontos.length === 0, 'e o toque não deixou risco nenhum');
        await sai();
        await j.aviso();
        await j.foto('toque_aviso');
        await noMeio('.touchbtns button.main');
        ok(await aberta(), 'toque: com o giz na mão, o botão AGIR abre a lousa');
        await sai();
        await j.aviso();
        await noMeio('.prompt');
        ok(await aberta(), 'toque: o próprio aviso «Escrever» também');
"""),
])
