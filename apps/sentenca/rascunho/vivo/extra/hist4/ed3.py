R='/home/user/dungeon-depths/apps/sentenca/'
def ed(f,subs):
    s=open(R+f,encoding='utf8').read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w',encoding='utf8').write(s)
ed('src/scene/rooms/c4historia.ts',[
("export function sinoChama(","const anota = (n: ContoN, onde: string) => {\n  if (import.meta.env.DEV) ((globalThis as Record<string, unknown[]>).__sinos ??= []).push(`a${n} ${onde}`); // (testes)\n};\nexport function sinoChama("),
("    ctx.sfx('sino', `a${n}`, de, 0.55);\n","    ctx.sfx('sino', `a${n}`, de, 0.55);\n    anota(n, 'fora');\n"),
("          ctx.sfx('sino', `a${n}`, o.sino, 0.9);\n","          ctx.sfx('sino', `a${n}`, o.sino, 0.9);\n          anota(n!, 'praca');\n"),
("some: quem.map((q) => +q.v.toFixed(2)) }),","some: quem.map((q) => +q.v.toFixed(2)), raio: quem.map((q) => +Math.hypot(q.fig.points.position.x - P.x, q.fig.points.position.z - P.z).toFixed(2)) }),"),
])
ed('src/scene/rooms/c4osqueficaram.ts',[("      conta: conta.estado(),\n","      conta: conta.estado(),\n      riscos: conta.riscos.map((m) => m.visible),\n")])
ed('tools/verify_c6_jogo.mjs',[
("async function salva(sala, meta, marcos) {","async function salva(sala, meta, marcos, busca = 'cap6=1') {"),
("  await page.goto(`${URL0}?cap6=1&titulo=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });\n  await pronto();\n  const ate = (f, arg, ms = 60000)","  await page.goto(`${URL0}?${busca}&titulo=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });\n  await pronto();\n  const ate = (f, arg, ms = 60000)"),
("// a s6: a pressa que falta","""// a 4ª história do Contador, «Perguntar Não Ofende» (docs/cap6/historia4.md): o alto do elevador, as quatro badaladas, a praça reunida, «Ouvir», o filme pulado, o dedo
// e o passo atrás, o desenho no muro, as folhas no caderno, e o jogo recarregado; e, sem a chave do capítulo 6, nada disto. As outras três, chamadas como antes
async function conto4() {
  const DELAS = [...MARCOS, 'vida6', 'portas', 'conto1', 'conto2', 'sino5', 'beira5', 'conto3'];
  const pensa = (p) => p.evaluate(() => /Um sino|Estão todos/.test(document.body.innerText));
  const { page, cx, pronto, ate } = await salva('Retrato', { room: 95, x: -14.75, z: -16, feet: 26 }, DELAS);
  const foto = (n) => FOTOS && page.screenshot({ path: `${FOTOS}/c6_${n}.png`, timeout: 120000 });
  const hist = () => page.evaluate(() => window.__historia.estado());
  const sinos = () => page.evaluate(() => (window.__sinos ?? []).join(', '));
  // quem chama quem: o marco de cada uma e a ordem (a 3ª, se ainda não foi ouvida, vem antes da 4ª)
  const ordem = await page.evaluate(async () => {
    const { conto } = await import('/src/story/conto.ts');
    const { progressStore } = await import('/src/story/progress.ts');
    const s0 = progressStore.get();
    const quem = (...f) => (progressStore.set({ ...s0, flags: Object.fromEntries(f.map((k) => [k, true])) }), conto.pendente());
    const r = [quem(), quem('portas'), quem('portas', 'conto1'), quem('portas', 'conto1', 'deslizar'), quem('portas', 'conto1', 'deslizar', 'conto2'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5', 'cidade6'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5', 'conto3', 'cidade6'), quem('portas', 'conto1', 'deslizar', 'conto2', 'sino5', 'conto3', 'cidade6', 'conto4')];
    progressStore.set(s0);
    return JSON.stringify(r);
  });
  ok(ordem === '[null,1,null,2,null,3,3,4,null]', `conto4: cada história, chamada pelo marco dela, e na ordem ${ordem}`);
  ok(await ate(() => window.__c6retrato().cabine >= 36 && window.__mdd.flags().cidade6 === true, null, 120000), 'conto4: o elevador chega ao alto, e o caminho da cidade abre');
  ok(await ate(() => (window.__sinos ?? []).length === 1, null, 60000) && (await sinos()) === 'a4 fora', `conto4: o sino chama, quatro vezes, de longe (${await sinos()})`);
  await page.waitForTimeout(6000);
  ok((await sinos()) === 'a4 fora' && !(await pensa(page)), 'conto4: uma vez só, e ele não pensa nada');
  const cid = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('Os Que Ficaram')));
  const vai = (x, z, a, b, c, f = 0) => page.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [cid, x, z, a, b, c, f]);
  await vai(-2, -28, -2, 1.6, -40);
  ok(await ate(() => window.__historia.estado().f === 'reunidos' && window.__historia.estado().n === 4, null, 60000), 'conto4: na cidade, a roda já está formada');
  ok(await ate(() => (window.__sinos ?? []).length === 2, null, 60000) && (await sinos()) === 'a4 fora, a4 praca', `conto4: e o sino da praça toca outra vez (${await sinos()})`);
  const [mx, mz] = [9.45, -50.5];
  await vai(mx - 7.4, mz, mx, 1.5, mz);
  ok(await ate(() => window.__historia.estado().f === 'livre', null, 60000), 'conto4: ao chegar perto, o olhar pela roda, e ele fica livre');
  await page.waitForTimeout(1500);
  ok(!(await pensa(page)), 'conto4: nenhum pensamento');
  await foto('conto4_reunidos');
  await vai(mx - 2.4, mz, mx, 1.5, mz);
  ok(await ate(() => window.__mdd.inv().prompt === 'Ouvir'), 'conto4: «Ouvir»');
  const raio = (await hist()).raio;
  await page.keyboard.press('e');
  ok(await ate(() => window.__historia.estado().f === 'filme'), 'conto4: o filme');
  await page.waitForTimeout(5000);
  await foto('conto4_filme');
  await vai(mx - 6.6, mz - 0.9, mx, 1.6, mz - 0.6);
  await page.keyboard.press('Escape');
  ok(await ate(() => window.__historia.estado().f === 'dispersa' && window.__mdd.flags().conto4 === true), 'conto4: pulado com Esc, o marco fica');
  await foto('conto4_dedo');
  ok(await ate(() => window.__historia.estado().t > 2, null, 60000), 'conto4: de volta à praça');
  await foto('conto4_passo');
  const r2 = (await hist()).raio;
  ok(r2.every((r, k) => r - raio[k] > 0.08 && r - raio[k] < 0.42), `conto4: cada um deu um passo atrás (${r2.map((r, k) => (r - raio[k]).toFixed(2)).join(' ')})`);
  ok(await ate(() => window.__historia.estado().f === 'nada', null, 120000), 'conto4: e foram embora; ele volta à conta dele');
  const muro = (p) => p.evaluate(() => window.__cidade().riscos.join());
  ok((await muro(page)) === 'true,true,true,true', 'conto4: os quatro desenhos no muro');
  await foto('conto4_muro');
  const folhas = (p) => p.evaluate(() => (JSON.parse(localStorage.getItem('mdd-slot1-diary')).convs ?? []).filter((k) => k.startsWith('conto4-')).join(' '));
  ok((await folhas(page)) === 'conto4-a conto4-b conto4-c conto4-d conto4-e', `conto4: as cinco folhas no caderno (${await folhas(page)})`);
  ok(await page.evaluate(async () => (await Promise.all(['a', 'b', 'c', 'd', 'e'].map((k) => new Promise((f) => { const i = new Image(); i.onload = () => f(i.width === 100); i.onerror = () => f(false); i.src = `conversas/conto4-${k}.png`; })))).every(Boolean)), 'conto4: e as cinco gravuras');
  const at = await page.evaluate(() => window.__mdd.meta().at);
  await page.waitForFunction((t) => (window.__mdd.save(), window.__mdd.meta().at > t), at, { timeout: 90000, polling: 400 }).catch(() => ok(false, 'conto4: o jogo não salvou'));
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__cidade, null, { timeout: 180000 });
  await page.waitForTimeout(4000);
  ok((await hist()).f === 'nada' && (await muro(page)) === 'true,true,true,true' && !(await sinos()), 'conto4: recarregado, o muro com os quatro, e nada chama outra vez');
  await cx.close();
  // sem a chave do capítulo 6, o mesmo jogo salvo: a cidade como estava
  const q = await salva('Os Que Ficaram', { room: 70, x: -2, z: -28, chapter: 4, face: 5 }, [...DELAS, 'cidade6'], 'cap5=1');
  await q.page.waitForTimeout(6000);
  ok((await q.page.evaluate(() => window.__historia.estado().f)) === 'nada' && !(await q.page.evaluate(() => window.__sinos)) && (await muro(q.page)) === 'true,true,true,false', 'conto4: sem a chave, nem sino, nem roda, nem desenho');
  await q.cx.close();
}
// a s6: a pressa que falta"""),
])
