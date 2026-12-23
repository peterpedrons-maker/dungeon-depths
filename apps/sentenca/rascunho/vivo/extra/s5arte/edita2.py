f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5ferrovelho.ts'
s=open(f,encoding='utf8').read()
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90])
    s=s.replace(a,b)
def bloco(ini,fim,novo):
    global s
    i=s.index(ini); j=s.index(fim,i)
    s=s[:i]+novo+s[j:]
troca("  mesa.traverse((o) =>","  boxes.push({ min: V(-1.2, 1.0, BC.z1 - 0.62), max: V(1.2, 1.44, BC.z1 - 0.05) }); // (o cocho da frase, em cima do tampo)\n  mesa.traverse((o) =>")
bloco("  // ══ A LUZ ══","  // ══ A FOLHA",'''  // ══ EM VOLTA ══ a sucata, o caminho gasto no chão, a talha do teto
  const volta = arredores(M, S, FV, { X0, X1, Z0, Z1, H }, boxes, rects);
  kit.group.add(volta.talha);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.5, alto: 1.4, altoS: 0.4 }), ROCHA));
  const poeira = po(U);
  kit.group.add(poeira.m);

  // ══ A LUZ ══ as tochas ficam nas paredes dos lados, adiante da máquina: a luz a pega de lado, e cada calha faz sombra na de trás
  kit.torch(X0 + 0.02, 4.3, -4.0, 1, 0, 0.4, 0xff9a3c, 40);
  kit.torch(X1 - 0.02, 4.5, -6.9, -1, 0, 1.7, 0xff9a3c, 40);
  kit.torch(X0 + 0.02, 3.3, -13.0, 1, 0, 2.6, 0xff9a3c, 20);
  kit.light(2.8, 5.6, -5.0, 0xe4d2d0, 44);
  kit.light(-2.8, 5.6, -5.0, 0xd0cce4, 30);

''')
troca("  B.flush(kit);\n","  B.flush(kit);\n  {\n    const m = M.malha(FV);\n    m.userData.noPlan = true;\n    const n = S.malha(manchas(U), false);\n    n.userData.noPlan = n.userData.noShadow = true;\n    kit.group.add(m, n);\n  }\n")

# ── o movimento
bloco("  const poeCalhas = () => {","  const poeFrase = () => {",'''  // O MOVIMENTO de uma frase: a calha que ela manda se solta (um tranco para baixo), avança até a corrente da frente, sobe ou desce com ela, recua e ASSENTA; as
  // outras vão pela corrente de trás, para o lado contrário, a da ponta primeiro (assim nenhuma alcança a outra). O tempo todo é o de sempre (ANDA)
  let corre = 0; // (quanto as correntes correram)
  const poeCalhas = () => {
    const u = mov ? Math.min(1, mov.t / ANDA) : 1;
    ordem.forEach((id, i) => {
      const c = calha(id);
      const de = mov?.de.get(id) ?? slotY(i);
      const ate = slotY(i);
      const dela = mov?.s === id;
      const fila = ate < de ? ordem.length - 1 - i : i; // (quem desce: a de baixo sai primeiro; quem sobe: a de cima)
      const a = dela ? 0.2 : 0.2 + 0.018 * fila;
      const k = suave((u - a) / 0.56);
      const y = de + (ate - de) * k;
      if (dela) corre += y - c.y;
      c.y = y;
      const fora = dela ? suave(u / 0.19) - suave((u - 0.79) / 0.19) : 0;
      // o balanço de quem anda pendurado: morre junto com o movimento
      const anda = dela ? fora : Math.sin(Math.PI * k);
      const t = mov?.t ?? 0;
      c.g.rotation.z = anda * 0.009 * Math.sin(t * 9 + i);
      c.g.rotation.x = dela ? 0.05 * Math.sin(t * 6.5) * fora : 0;
      // o tranco: cai um dedo e volta, duas vezes, cada vez menos
      const q = c.bate;
      const solta = dela ? -0.03 * Math.sin(Math.PI * Math.min(1, u / 0.12)) : 0;
      c.g.position.set(0, y + solta - (q < 0.6 ? c.forca * Math.abs(Math.sin(q * 15.7)) * Math.exp(-7 * q) : 0), TR.z - 0.85 * fora);
    });
    correntes.forEach((c) => c.anda(corre));
    for (const w of rodas) w.rotation.x = corre / RD.r;
  };
''')
bloco("    const y = CP.alto - pesoK * CP.dente;","    caixaChapa.min.y = s;",'''    // (cada dente: ele desce devagar, chega de uma vez e quica no dente)
    const n = Math.min(SALA.dentes - 1, Math.floor(pesoK));
    const f = pesoK - n;
    const y = CP.alto - (n + (f < 0.8 ? (f / 0.8) ** 2 : 1 - 0.05 * Math.sin(((f - 0.8) / 0.2) * Math.PI))) * CP.dente;
    peso.position.set(CP.x, y, CP.z);
    corrente.anda(y + 0.52, y + 0.5, EX.y + Math.PI * EX.r1);
    const s = (pesoK / SALA.dentes) * PH.h;
    chapa.position.set(PH.x, PH.h / 2 + s, -0.06);
    corrente2.anda(PH.h + s + 0.03, PH.h + s + 0.02, EX.y + Math.PI * EX.r2);
    eixo.rotation.x = (CP.alto - y) / EX.r1;
''')
troca("    for (const q of trancas) q.m.position.set(X1 - 0.1, 2.35 + 0.75 * q.k, q.z);",'''    for (const q of trancas) {
      const y = TZ.y + 0.8 + 0.62 * q.k;
      q.m.position.set(TZ.x, y, q.z);
      q.cabo.position.set(TZ.x, y + 0.06, q.z);
      q.cabo.scale.y = q.alto - y - 0.06;
    }''')
bloco("      const boa = col === b.taca;","      return { trechos: tr","""      const boa = col === b.taca;
      if (boa) vai(aoLado(TR.taca + 0.05).setX(cx(col)), true);
      else {
        // fora da taça dela: se há uma taça ali e ela é maior, bate no aro e pula para a frente; senão (ou se passa pelo aro), vai direto aos cacos
        const outra = BOLAS.find((q) => q.taca === col);
        if (outra && outra.r < b.r) vai(aoLado(TR.taca + Math.sqrt((b.r + 0.03) ** 2 - (outra.r + 0.022) ** 2)).setX(cx(col)), true);
        else vai(aoLado(0.27 + b.r).setX(cx(col)), true);
        const [a, z] = [p, V(cx(col) + 0.12, 0.38 + b.r, -1.8)];
        tr.push({ a, b: z, t0: t, t1: t + 0.42, cai: true, pulo: a.y > 1 ? 0.16 : 0.34 });
        t += 0.42;
      }
""")
troca("  type Trecho = { a: THREE.Vector3; b: THREE.Vector3; t0: number; t1: number; cai: boolean };","  type Trecho = { a: THREE.Vector3; b: THREE.Vector3; t0: number; t1: number; cai: boolean; pulo?: number };")
troca("      if (q.cai) b.m.position.y = q.a.y + (q.b.y - q.a.y) * u * u;",'''      if (q.pulo) b.m.position.y = q.a.y + (q.b.y - q.a.y) * u * u + q.pulo * 4 * u * (1 - u);
      else if (q.cai) b.m.position.y = q.a.y + (q.b.y - q.a.y) * u * u;
      else if (i > 0 && v.trechos[i - 1].cai) b.m.position.y += 0.05 * Math.abs(Math.sin(Math.min(1, (quedaT - q.t0) / 0.24) * Math.PI)); // (quica uma vez na calha que a pegou)''')
troca("      b.m.rotation.z = b.m.position.x / b.r;","      b.m.rotation.set(0.5, b.m.rotation.y, b.m.position.x / b.r);")
troca('''        if (!w.cai || !ctx.here()) continue;
''','''        if (!w.cai) continue;
        const em = v.por[v.tocou / 3];
        if (em) {
          // (a calha acusa a pancada, tanto mais quanto maior a bola)
          const c = calha(em);
          c.bate = 0;
          c.forca = 0.012 + 0.014 * b.tam;
        } else if (w.pulo || v.certa) poeira.solta(w.b.clone().add(V(-0.2, 0, 0)), w.b.clone().add(V(0.2, 0, 0)));
        if (!ctx.here()) continue;
''')
troca("  let voos: { trechos: Trecho[]; certa: boolean; tocou: number }[] = [];","  let voos: { trechos: Trecho[]; por: string[]; certa: boolean; tocou: number }[] = []; // (`por`: as calhas que a pegam; cada uma são três trechos: cai, rola, passa da ponta)")
troca("      return { trechos: tr, certa: boa, tocou: -1 };","      return { trechos: tr, por: por.map((h) => h.id), certa: boa, tocou: -1 };")
troca("  const poeInicio = () => {",'''  // as garras dos bocais: fecham com a bola dentro, abrem um instante antes de ela cair
  const poeGarras = () => {
    for (const b of bolas) for (const q of b.garras) q.g.rotation.z = q.s * 1.35 * b.abre;
  };
  const poeInicio = () => {''')
troca("    lev.ja(false);\n    for (const q of trancas) q.k = 0;","    lev.ja(false);\n    for (const b of bolas) b.abre = 0;\n    for (const c of calhas) c.bate = 9;\n    for (const q of trancas) q.k = 0;")
troca("    poeBolas();\n    poeTrancas();\n  };\n  poeInicio();","    poeBolas();\n    poeGarras();\n    poeTrancas();\n  };\n  poeInicio();")
troca("  const nega = () => ctx.sfx('latchShut', undefined, V(0, 1, -4.3), 0.6);","  let emperra = 9; // (há quanto tempo a manivela se recusou a girar)\n  const nega = () => {\n    emperra = 0;\n    ctx.sfx('latchShut', undefined, V(0, 1, -4.3), 0.6);\n  };")
troca("        poeCalhas();\n        if (antes < ANDA * 0.95 && mov.t >= ANDA * 0.95) ctx.sfx('latchShut', undefined, V(0, 4, -1), 0.8);",'''        const passou = (q: number) => antes < ANDA * q && mov!.t >= ANDA * q;
        if (passou(0.98)) {
          // (a calha assenta: o tranco dela, o das outras, e a ferrugem que cai das duas pontas da travessa)
          for (const c of calhas) if (c.id === mov.s || mov.de.get(c.id) !== c.y) [c.bate, c.forca] = [0, c.id === mov.s ? 0.05 : 0.016];
          const y = calha(mov.s).y - 0.15;
          poeira.solta(V(-m0 + 0.1, y, TR.z + 0.25), V(m0 - 0.1, y, TR.z + 0.25));
        }
        poeCalhas();
        if (passou(0.95)) ctx.sfx('latchShut', undefined, V(0, 4, -1), 0.8);''')
troca("      if (pesoK !== gasto) {",'''      // (o que se mexe depois de um tranco)
      let treme = false;
      for (const c of calhas)
        if (c.bate < 1) {
          c.bate += dt;
          treme = true;
        }
      if (treme && !mov) poeCalhas();
      poeira.anda(dt);
      volta.anda(t);
      emperra += dt;
      manivela.rotation.z = mov ? -Math.PI * 4 * suave(mov.t / ANDA) : emperra < 0.4 ? -0.2 * Math.sin((emperra / 0.4) * Math.PI) : 0;
      if (pesoK !== gasto) {''')
troca("        quedaT += dt;\n        poeBolas();","        quedaT += dt;\n        bolas.forEach((b, k) => (b.abre = suave((quedaT - voos[k].trechos[0].t0 + 0.14) / 0.2)));\n        poeGarras();\n        poeBolas();")
troca("      for (const v of voos) v.tocou = v.trechos.length;\n      poeBolas();","      for (const v of voos) v.tocou = v.trechos.length;\n      for (const b of bolas) b.abre = 1;\n      poeGarras();\n      poeBolas();")
troca("    ambient: { color: 0x7c7294, intensity: 2.1 },","    ambient: { color: 0x746c96, intensity: 1.55 },")
troca("import { cabeceira, caco,","import { arredores, cabeceira, caco,")
troca("MADEIRA, mancha, manchas, Monte, PANO, placaComida","MADEIRA, mancha, manchas, Monte, placaComida")
open(f,'w',encoding='utf8').write(s)
