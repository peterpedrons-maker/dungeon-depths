p='tools/verify_c6_jogo.mjs'; s=open(p).read()
f=r'''// s15, «Vinte Passos»: subir e descer sem nada (a laje cede, e mais nada); uma recusa; o Peso arremessado, que cai; a solução inteira, a andar; o altar que não dá nada, os vinte
// lances, o cartão, a s1 pela fresta larga, a tela do fim; e o jogo guardado
async function vintepassos() {
  const { page, i, ate, vai, naMao, foto, face, recolhe, pronta } = await abre('cap6=1&ir=vintepassos', 'Vinte Passos');
  const S = JSON.parse(readFileSync(new URL('../src/scene/rooms/c6vintepassos.ts', import.meta.url), 'utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
  const v = () => page.evaluate(() => { const { SALA, ...o } = window.__c6vinte(); return { ...o, pes: window.__mdd.feet() }; });
  const [COMECO, CERTA] = ['escuro ir fogo vir sino dizer tempo', 'fogo ir escuro vir sino dizer tempo'];
  // a pé, com a tecla W: a cada quadro vira-se para o ponto seguinte
  const segue = async (rota, ms = 120000, onde = i) => {
    await page.evaluate(([rota, i]) => {
      const m = window.__mdd;
      const sala = m.rooms()[i];
      let k = 0;
      window.__segue = { k: 0, fim: false };
      window.__parar = () => (k = 1e9);
      const f = () => {
        if (k >= rota.length) return void (window.__segue.fim = true);
        const [x, z] = window.__local(i);
        const [a, c] = rota[k];
        if (Math.hypot(a - x, c - z) < 0.22) window.__segue.k = ++k;
        else window.__vira(i, x, z, a, c);
        requestAnimationFrame(f);
      };
      f();
    }, [rota, onde]);
    await page.keyboard.down('w');
    const foi = await ate(() => window.__segue.fim, null, ms);
    await page.keyboard.up('w');
    if (!foi) console.log('   parou em', await page.evaluate((i) => [window.__segue.k, ...window.__local(i), window.__mdd.feet()], onde));
    await page.evaluate(() => window.__parar());
    return foi;
  };
  const LIB = () => {
    window.__local = (i) => { const s = window.__mdd.state(), r = window.__mdd.rooms()[i]; return [s.x - r.x, s.z - r.z]; };
    window.__vira = (i, x, z, a, c) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), -0.12, window.__mdd.feet());
  };
  await page.evaluate(LIB);
  const quieta = () => ate(() => window.__c6vinte().fila === 0, null, 30000);
  const SOBE1 = [[0.9, -0.95], [2.35, -0.95]];
  const SOBE2 = [[5.0, -0.95], [6.4, -0.95], [6.4, -2.9]];
  const DESCE2 = [[6.4, -0.95]];
  const DESCE1 = [[5.0, -0.95], [2.4, -0.95], [0.9, -0.95]];
  await foto('s15_entrada');
  let e = await v();
  ok(e.porta === COMECO && !e.resolvida, `s15: ao chegar, a porta diz «${e.porta}»`);
  // A EXPERIÊNCIA DE GRAÇA
  let n = await page.evaluate(() => window.__mdd.recusas().n);
  ok(await segue([...SOBE1, ...SOBE2]) && (await quieta()), 's15: sobe-se a pé, da laje ao segundo lance');
  e = await v();
  ok(e.porta === 'escuro ir fogo vir tempo dizer sino' && e.p === 2, `s15: o 2º arco trocou duas pedras (${e.porta})`);
  await vai(6.35, -2.9, 0.3, 1.5, -8.8, (await v()).pes);
  await page.waitForTimeout(600);
  await foto('s15_da_escada');
  ok(await segue([...DESCE2, ...DESCE1]) && (await quieta()), 's15: e desce-se');
  await page.waitForTimeout(700);
  e = await v();
  ok(e.porta === COMECO && !e.resolvida && e.laje > 0.5 && (await page.evaluate(() => window.__mdd.recusas().n)) === n, 's15: a porta voltou ao começo; a laje cede, e mais nada');
  // O PESO ARREMESSADO
  await naMao();
  await face(2);
  await vai(-0.42, -5.2, -0.42, S.pedras.y[0], -8.4);
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__mdd.act());
  await page.waitForTimeout(1500);
  ok((await v()).presas.length === 0, 's15: o Peso arremessado à porta bate nela e cai');
  await ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 20000);
  // A SOLUÇÃO, DUAS VEZES: a primeira sem o Peso (a recusa), a segunda inteira
  const mira = async (x, z, a, b, c, pes) => {
    await vai(x, z, a, b, c, pes);
    await page.waitForTimeout(400);
  };
  const lanca = () => page.evaluate(() => window.__mdd.act());
  const empurra = async (de) => {
    await naMao();
    await face(5);
    await mira(...de, S.paradas.a1[0], 1, S.paradas.a1[1], 1);
    await page.keyboard.press('g');
    if (!(await ate(() => window.__mdd.entao().dado?.ids.join() === 'a1', null, 15000))) return false;
    await mira(...de, S.paradas.lon[0], 1, S.paradas.lon[1], 1);
    await page.keyboard.press('g'); // (o empurrão de verdade: olhar para onde ele vai)
    return ate(() => window.__mdd.entao().dado?.ids.join(' ') === 'a1 lon', null, 15000);
  };
  const acende = async () => {
    await naMao();
    await face(3);
    await mira(0.6, -1.0, S.lamparina[0], 1.75, S.lamparina[1], 1);
    await lanca();
    const foi = await ate(() => window.__c6vinte().lamparina, null, 20000);
    await naMao();
    return foi;
  };
  ok(await acende(), 's15: o Fogo acende a lamparina');
  n = await page.evaluate(() => window.__mdd.recusas().n);
  await vai(0.3, -1.6, 0.9, 1.6, -1, 1);
  ok(await segue(SOBE1) && (await quieta()), 's15: passa-se o 1º arco aceso');
  ok((await v()).porta === 'escuro ir fogo vir sino tempo dizer', `s15: ele troca DIZER e TEMPO (${(await v()).porta})`);
  await page.evaluate(() => window.__mdd.placeIn(window.__mdd.state().room, 2.4, -0.95, 0, 0, 1));
  // (riscar a lamparina para a descida se calar é com o NÃO; aqui, por um rastro, a porta desce errada)
  ok(await empurra([2.45, -0.95]), 's15: do outro lado do arco, o ENTÃO põe-se e empurra-se através dele');
  ok(await segue([[0.9, -0.95]]), 's15: e desce-se');
  ok(await ate((n) => window.__mdd.recusas().n > n, n, 30000), 's15: a porta diz outra coisa: a Casa recusa');
  ok(await ate((c) => { const q = window.__c6vinte(); return q.porta === c && !q.lamparina; }, COMECO, 20000), 's15: e tudo volta ao começo');
  await naMao();
  await page.waitForTimeout(3500);
  // 1. o Peso em DIZER, e o eco no lugar dele
  const t0 = Date.now();
  await face(2);
  await mira(0.3, -6.6, 0.3, 1.2, -8.4, 0);
  ok(await ate(() => window.__mdd.inv().prompt === 'Tocar a porta', null, 15000), 's15: de frente para a porta, a ação é tocar nela');
  await page.keyboard.press('e');
  await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 20000);
  await page.waitForTimeout(500);
  await foto('s15_lousa');
  const [cx, cy] = await page.evaluate(() => window.__mdd.painel().tela(5));
  await page.mouse.click(cx, cy);
  ok(await ate(() => window.__c6vinte().presas.join() === 'dizer', null, 15000), 's15: 1. um clique na pedra, e o Peso pousa em DIZER');
  if (await page.evaluate(() => window.__mdd.painel().on)) await page.keyboard.press('e');
  await ate(() => window.__mdd.painel().k === 0, null, 15000);
  await page.waitForTimeout(2500);
  ok((await v()).presas.join() === 'dizer', 's15: e lá fica (não volta sozinho)');
  await recolhe(1);
  ok(await ate(() => window.__mdd.quiz().why.dieState === 'hand' && window.__c6vinte().presas.join() === 'dizer', null, 15000), 's15: recolhido com o DE NOVO, o eco fica a pesar');
  // 2. a Troca na estela
  await face(4);
  await mira(S.estela.x, -6, S.estela.x, S.estela.nivel, S.estela.z, 0);
  await foto('s15_estela');
  const palavra = async (id, x, z, a, b, c, pes) => { await mira(x, z, a, b, c, pes); await lanca(); return id; };
  await palavra('est_1', S.estela.x + 0.1, -6, S.estela.x + 0.1, S.estela.nivel, S.estela.z, 0);
  ok(await ate(() => window.__mdd.troca().marca?.casa === 'est_1', null, 20000), 's15: 2. a Troca marca FOGO na estela');
  await naMao();
  // 3. o Fogo; 4. o ENTÃO; 5. o 1º arco
  ok(await acende(), 's15: 3. o Fogo na lamparina');
  ok(await empurra([0.5, -1.3]), 's15: 4. o ENTÃO, do 1º arco ao entaipado');
  await vai(0.3, -1.6, 0.9, 1.6, -1, 1);
  ok(await segue(SOBE1) && (await quieta()), 's15: 5. passa-se o 1º arco');
  ok((await v()).porta === 'tempo ir fogo vir sino dizer escuro', `s15: DIZER fica, e o arco de longe fala: ${(await v()).porta}`);
  await recolhe(5);
  // 6. a Troca no 2º arco
  await face(4);
  await palavra('d2_2', 6.6, -0.6, 6.95, 5.45, -1.8, 2.75);
  ok(await ate(() => window.__c6vinte().d2 === 'trocar tempo fogo', null, 20000), `s15: 6. o 2º arco diz agora «${(await v()).d2}»`);
  await naMao();
  await page.waitForTimeout(700);
  await mira(6.2, -0.4, 6.2, 5.3, -1.9, 2.75);
  await foto('s15_d2');
  // 7. o 2º arco
  ok(await segue([[6.4, -0.95], [6.4, -2.9]]) && (await quieta()), 's15: 7. passa-se por baixo dele');
  ok((await v()).porta === 'fogo ir tempo vir sino dizer escuro', `s15: ${(await v()).porta}`);
  // 8. o NÃO
  await face(6);
  await mira(6.3, -3.6, 6.2, 5.45, -1.95, (await v()).pes);
  await lanca();
  ok(await ate(() => window.__mdd.nao().dado?.id === 'd2', null, 20000), 's15: 8. o NÃO no 2º arco, de quem desce');
  ok(await segue([[6.4, -2.6], [6.4, -0.95], [5, -0.95], [2.45, -0.95]]) && (await quieta()), 's15: desce-se por baixo dele');
  ok((await v()).porta === 'fogo ir tempo vir sino dizer escuro', 's15: calado, não troca nada');
  await recolhe(6);
  // 9. o ENTÃO outra vez, através do 1º arco
  ok(await empurra([2.45, -0.95]), 's15: 9. o ENTÃO outra vez, sem passar o arco');
  await mira(2.45, -0.95, -0.75, 1, -0.95, 1);
  await foto('s15_passo9');
  // 10
  ok(await segue([[0.9, -0.95]]), 's15: 10. passa-se o 1º arco');
  ok(await ate((c) => window.__c6vinte().resolvida && window.__c6vinte().porta === c, CERTA, 30000), `s15: a porta diz «${CERTA}», e abre (${Math.round((Date.now() - t0) / 1000)} s de relógio neste computador)`);
  ok(await ate(() => window.__c6vinte().desce >= 1, null, 30000), 's15: a folha desce');
  await depoisDaPorta({ page, i, ate, vai, foto, segue, v, S, LIB, pronta });
}
// do altar à s1, e a tela
async function depoisDaPorta({ page, i, ate, vai, foto, segue, v, S, LIB, pronta }) {
  await vai(0.3, -7, 0.3, 1.6, -12, 0);
  ok(await segue([[0.3, -11], [-0.9, -12.9]]), 's15: passa-se a porta, até ao altar');
  ok(await ate(() => window.__c6vinte().altar.lida, null, 60000), 's15: a frase a giz, lida');
  await page.evaluate(() => window.__mdd.face(5));
  await vai(-1.2, S.altar.z, S.altar.x0 + 0.4, S.altar.h, S.altar.z, 0);
  await foto('s15_altar');
  ok(await ate(() => /dado/i.test(window.__mdd.inv().prompt ?? ''), null, 20000), `s15: o altar pede o dado (${await page.evaluate(() => window.__mdd.inv().prompt)})`);
  const f0 = await page.evaluate(() => window.__mdd.state().face);
  await page.keyboard.press('e');
  ok(await ate(() => window.__mdd.flags().cap6 === true, null, 90000), 's15: o dado entra e sai: o marco');
  ok((await page.evaluate(() => window.__mdd.state().face)) === f0, `s15: volta com a mesma face (${f0})`);
  ok(await ate(() => window.__c6vinte().fora > 0, null, 60000), 's15: a primeira fileira sai');
  await page.waitForTimeout(1200);
  await foto('s15_fileiras');
  ok(await ate(() => window.__c6vinte().fora >= 20 && window.__c6vinte().abre >= 1, null, 120000), 's15: as vinte, a fresta larga e a porta da luz');
  ok((await v()).cartaoT < 0, 's15: o cartão ainda não');
  await vai(-3, -11, -3, 2, -10, 0);
  await foto('s15_lances');
  ok(await segue([[-1.6, -9.95], [-3, -9.95], [-6.4, -9.95], [-6.5, -12], [-6.5, -15.2]]), 's15: sobem-se os lances do oeste');
  ok((await v()).cartaoT >= 0, 's15: e, ao andar, vem o cartão');
  const seis = (await v()).pes;
  ok(Math.abs(seis - 6) < 0.35, `s15: no canto, a ${seis.toFixed(2)} m`);
  ok(await segue([[-5, -15.25], [6.4, -15.25], [6.5, -13.5]], 180000), 's15: e os do norte, por cima da porta da luz');
  ok(Math.abs((await v()).pes - 15) < 0.1, `s15: até à fresta, a ${(await v()).pes} m`);
  await vai(6.2, -13.5, 12, 16.4, -13.5, 15);
  await page.waitForTimeout(500);
  await foto('s15_fresta');
  const s1 = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('Papel em Pé')));
  await page.keyboard.down('w');
  await page.evaluate(() => { const m = window.__mdd; window.__fim = 0; const r = m.rooms()[m.state().room]; void r; });
  ok(await ate((k) => window.__mdd.state().room === k, s1, 60000), 's15: pela fresta chega-se à s1');
  await page.waitForTimeout(1500);
  await page.keyboard.up('w');
  const la = await page.evaluate((k) => [...window.__local(k), window.__mdd.feet()], s1);
  ok(la[0] > -7 && Math.abs(la[2]) < 0.05, `s1: de pé no chão dela (${la.map((q) => q.toFixed(2)).join(', ')})`);
  await vai.call(null, 0, 0, 0, 0, 0).catch(() => 0);
  await page.evaluate((k) => window.__mdd.placeIn(k, -1.5, -4, Math.atan2(5.5, -1.5), 0, 0), s1);
  await page.waitForTimeout(600);
  await foto('s1_larga');
  // a porta da luz
  await vai(3.8, -13.6, 3.8, 1.6, -17, 0);
  await foto('s15_luz');
  await ate(() => window.__c6vinte().cartaoT > 11.7, null, 60000);
  ok(!(await page.evaluate(() => !!window.__mdd.flags().fim6)), 's15: a tela do fim ainda não');
  await page.keyboard.down('w');
  ok(await ate(() => window.__mdd.flags().fim6 === true, null, 60000), 's15: atrás da porta da luz, a tela «continua»');
  await page.keyboard.up('w');
  await page.waitForTimeout(1500);
  await foto('s15_continua');
  ok(/cap[ií]tulo sete/i.test(await page.evaluate(() => document.body.innerText)), 's15: «Continua no capítulo sete»');
  // guardado e carregado
  await page.reload({ waitUntil: 'domcontentloaded' });
  await pronta();
  await page.evaluate(LIB);
  const e = await v();
  ok(e.resolvida && e.fora >= 20 && e.abre >= 1 && e.desce >= 1, 's15, carregada: a porta no chão, os lances, a fresta e a luz');
}

'''
if 'async function vintepassos' in s:
    a=s.index("// s15, «Vinte Passos»: subir"); b=s.index("const TODAS ="); s=s[:a]+f+s[b:]
else:
    s=s.replace("const TODAS =",f+"const TODAS =")
    s=s.replace("nemninguem, passocurto, conto4","nemninguem, passocurto, vintepassos, conto4").replace("|passocurto","|passocurto|vintepassos",1)
open(p,'w').write(s)
