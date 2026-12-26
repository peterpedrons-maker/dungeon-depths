import sys
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('src/scene/rooms/paredeCena.ts',[
("  let lig: Ligado = { linhas: [], pontos: [], lados: [], de: -1 };\n","  const NADA_LIGADO: Ligado = { linhas: [], pontos: [], lados: [], de: -1 };\n  const ligs: Ligado[] = casas.map(() => NADA_LIGADO);\n  let vis: number[] = []; // as casas na lousa aberta: a de cima sozinha; as de baixo, todas as que houver, numa lousa só\n  let mexe = 0; // a casa em que o giz está\n"),
("    const alvos = () => (treze.forEach((a, k) => a.p.copy(k < 9 ? cov(k) : lado(k - 9))), treze);\n","    trezes.push(() => (treze.forEach((a, k) => a.p.copy(k < 9 ? cov(k) : lado(k - 9))), treze));\n    covs.push(cov);\n    const naLousa = () => (aberta === i ? vis : i ? Array.from({ length: nascidas }, (_, k) => k + 1) : [0]);\n"),
("      center: (out) => out.copy(c.c),\n","      center: (out) => {\n        const v = naLousa();\n        return out.copy(casas[v[0]].c).add(casas[v[v.length - 1]].c).multiplyScalar(0.5);\n      },\n"),
("      span: F + 0.12,\n      pick: 0.09,\n      alvos,\n","      span: F + 0.12,\n      get largura() {\n        const v = naLousa();\n        return v.length > 1 ? (casas[v[v.length - 1]].c.x - casas[v[0]].c.x) / 2 + F + 0.1 : undefined;\n      },\n      pick: 0.09,\n      alvos: () => naLousa().flatMap((k) => trezes[k]()),\n"),
("        aberta = on ? i : -1;\n        marca.visible = false;\n        if (on) lig = doGiz(pontos(c), LEX);\n        else {","        vis = on ? naLousa() : [];\n        aberta = on ? i : -1;\n        marca.visible = false;\n        if (on) for (const k of vis) ligs[k] = doGiz(pontos(casas[k]), LEX);\n        else {"),
("""      toque(k) {
        const n0 = lig.linhas.length;
        lig = toca(lig, k);
        som(lig.linhas.length > n0 ? 'c7traco' : 'c5gizPonto', c.c, 0.9);
        ctx.chalk.clear(c.mesh);
        ctx.chalk.poe(c.mesh, traca(lig).map(([u, v]) => V(c.c.x + u, c.c.y + v, c.c.z)), n);
        marca.visible = lig.de >= 0;
        if (lig.de >= 0) marca.position.copy(cov(lig.de)).setZ(Z + 0.055);
      },
""","""      toque(t) {
        const j = vis[Math.floor(t / 13)];
        if (j === undefined) return;
        const d = casas[j];
        if (j !== mexe) ligs[mexe] = { ...ligs[mexe], de: -1 }; // (mudou de casa: o giz levanta-se)
        mexe = j;
        const n0 = ligs[j].linhas.length;
        const lig = (ligs[j] = toca(ligs[j], t % 13));
        som(lig.linhas.length > n0 ? 'c7traco' : 'c5gizPonto', d.c, 0.9);
        ctx.chalk.clear(d.mesh);
        ctx.chalk.poe(d.mesh, traca(lig).map(([u, v]) => V(d.c.x + u, d.c.y + v, d.c.z)), n);
        marca.visible = lig.de >= 0;
        if (lig.de >= 0) marca.position.copy(covs[j](lig.de)).setZ(Z + 0.055);
      },
"""),
("  casas.forEach((c, i) => {\n    const n = V(0, 0, 1);\n","  const trezes: (() => PainelAlvo[])[] = [];\n  const covs: ((k: number) => THREE.Vector3)[] = [];\n  casas.forEach((c, i) => {\n    const n = V(0, 0, 1);\n"),
("pend, aberta, lig, graos","pend, aberta, vis, ligs: vis.map((k) => ligs[k]), graos"),
])
p=f'{R}/tools/verify_c7_jogo.mjs'; s=open(p,encoding='utf-8').read()
s=s.replace("(await j.est()).lig)","(await j.est()).ligs)")
a=s.index("    for (const [n, [id, ks]] of passos.entries()) {\n      const c = (await j.est()).casas[n + 1];"); b=s.index("    await j.foto('lousa');\n",a)
s=s[:a]+"""    // uma lousa só, com as duas casas: abre-se por qualquer uma, e o giz passa de uma à outra
    const c = (await j.est()).casas[2];
    await j.vai(c[0], c[1]);
    await j.aviso();
    await j.page.keyboard.press('e');
    if (!ok(await j.ate(() => window.__c7parede().aberta === 2 && window.__c7parede().vis.join() === '1,2'), 'E abre a lousa com as duas casas')) return void console.log(JSON.stringify(await j.est()));
    await j.ate(() => window.__mdd.painel().k >= 1);
    const toca = async (n, k) => {
      const p = await j.page.evaluate((k) => window.__mdd.painel().tela(k), n * 13 + k);
      if (!(p[0] > 8 && p[1] > 8 && p[0] < j.page.viewportSize().width - 8 && p[1] < j.page.viewportSize().height - 8)) ok(false, `o ponto ${k} da casa ${n + 1} cabe na tela (${p.map(Math.round)})`);
      await j.page.mouse.click(...p);
      await j.quadros(3);
    };
    for (const [n, [id, ks]] of passos.entries()) {
      for (const k of ks) await toca(n, k);
      const leu = await j.ate(([k, id]) => window.__c7parede().lidas[k] === id, [n + 1, id], 20000);
      ok(leu, `a casa ${n + 1} lê ${id}` + (leu ? '' : ' ' + JSON.stringify((await j.est()).ligs)));
    }
    await j.foto('lousa_painel');
    // sair e voltar não perde nada nem responde
    await j.page.keyboard.press('e');
    await j.ate(() => window.__c7parede().aberta === -1);
    await j.page.waitForTimeout(2500);
    ok((await j.est()).fase === 'livre' && (await j.est()).lidas.slice(1, 3).join() === 'ir,dado', 'fechada a lousa, a parede espera, com as duas palavras');
    ok(await j.ate(() => window.__mdd.hud().prompt === 'Gravar', null, 60000), 'e o aviso é «Gravar»');
"""+s[b:]
s=s.replace("""    await j.foto('lousa');
    await j.page.keyboard.press('Enter');
    ok(await j.ate(...fimDe('lancar')), '«Gravar» (Enter), e o final secreto começa');""","""    await j.foto('lousa');
    await j.page.keyboard.press('e');
    ok(await j.ate(...fimDe('lancar')), '«Gravar», e o final secreto começa');""")
open(p,'w',encoding='utf-8').write(s)
