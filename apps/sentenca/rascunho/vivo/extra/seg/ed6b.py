import sys
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
s=open(f'{R}/src/ui/Plate.tsx',encoding='utf-8').read()
s=s.replace("children, role, hidden }: {","children, role, hidden, toca }: {",1).replace("hidden?: boolean }","hidden?: boolean; toca?: () => void }",1).replace("aria-hidden={hidden || undefined}>","aria-hidden={hidden || undefined} onPointerDown={toca && ((e) => (e.preventDefault(), toca()))}>",1)
assert s.count('toca')==4,s.count('toca')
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
