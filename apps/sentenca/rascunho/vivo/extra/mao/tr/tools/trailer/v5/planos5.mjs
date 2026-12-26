// os planos B e C (o roteiro aprovado do trailer de 14/12). Cada um: a URL (a sala pelo ?ir=), o preparo (onde o jogador está, a face na mão,
// o que já aconteceu na sala), quantos quadros (com 0,5 s de sobra antes e depois) e o que acontece em cada quadro (o gesto do jogo: arremessar,
// posicionar, recolher, o giz; o olhar e o andar pelo operador de jogo5.mjs). Coordenadas LOCAIS da sala. Nenhum plano resolve uma sala: cada
// um é um pedaço do processo (um braseiro de dois, uma ignição fora da ordem, a 1ª placa do corredor, uma isca, uma nota, um eco, a porta).
const ir = (k) => `?cap3=1&ir=${k}&titulo=0&splash=0&lang=en`;
const face = (C, n) => C.ev((n) => window.__mdd.face(n), n);
const act = (C) => C.ev(() => window.__mdd.act());
const put = (C) => C.ev(() => window.__mdd.put());
const lerpP = (a, b, u) => a.map((v, k) => v + (b[k] - v) * u);
// o olhar parado (sem o tremor) até o gesto: a mira não escorrega do alvo
const calm = (C, f, fAct) => { C.op.sway = Math.min(1, Math.max(0, (f - fAct - 1) / 18)); };
// o alvo do olhar andando de A a B entre os quadros f0 e f1 (com a mola por cima, o olhar segue com atraso, como gente)
const glide = async (C, f, f0, f1, A, B) => {
  if (f < f0 || f > f1 || (f - f0) % 3) return;
  const u = C.ease((f - f0) / (f1 - f0));
  C.op.tgt = await C.W(...lerpP(A, B, u));
};

export const SHOTS = {
  // B1 · o dado jogado num braseiro que acende (O Vestíbulo: um dos três braseiros; a sala pede dois, aqui só um acende)
  B1: {
    url: ir('ovestibulo'),
    frames: 84,
    async setup(C) {
      await face(C, 3);
      await C.step(40);
      const s = await C.findSpot([[2.25, -2.5], [2.35, -2.6], [2.15, -2.4]], [3.7, 1.1, -5], 0.35);
      C.marks.lugar = s;
    },
    async each(f, C) {
      calm(C, f, 14);
      if (f === 14) { await act(C); C.mark('arremesso', f); }
      // (depois do arremesso o olhar escorrega para a direita: o braseiro fica à esquerda do dado da mão, que volta aos ~2,3 s)
      await glide(C, f, 20, 44, [3.7, 1.2, -5], [4.1, 1.4, -4.8]);
    },
  },
  // B2 · o fogo correndo pelas canaletas (O Fogo que Corre: o fogo no braseiro da frente, o 7, corre para o canto 8 em 1 s e para o centro em 3 s;
  // não é a solução, que pede o centro e depois o canto 6)
  B2: {
    url: ir('ofogoquecorre'),
    frames: 108,
    async setup(C) {
      await face(C, 3);
      await C.step(40);
      const s = await C.findSpot([[2.3, -2.3], [2.2, -2.2], [2.4, -2.5], [2.1, -2.0]], [0, 2.5, -3.8], 0.35);
      C.marks.lugar = s;
      C.op.hz = 0.9;
    },
    async each(f, C) {
      calm(C, f, 12);
      if (f === 12) { await act(C); C.mark('arremesso', f); }
      if (f === 30) C.op.tgt = await C.W(0.4, 1.9, -3.8);
      await glide(C, f, 52, 80, [1.5, 1.5, -3.8], [5.3, 0.9, -3.8]);
      if (f === 82) C.op.tgt = await C.W(5.6, 1.4, -3.8);
    },
  },
  // B3 · o dado posto na placa pelo postigo da grade; a placa afunda e a grade sobe com a corrente (A Placa: o corredor, o passo que ensina)
  B3: {
    url: ir('aplaca'),
    frames: 84,
    async setup(C) {
      await face(C, 2);
      await C.step(40);
      const s = await C.findSpot([[0, -2.95], [0, -3.05], [0.08, -3.0], [0, -3.15]], [0, 0, -5.45]);
      C.marks.lugar = s;
      C.op.hz = 1.0;
    },
    async each(f, C) {
      calm(C, f, 12);
      if (f === 12) { await put(C); C.mark('posiciona', f); }
      await glide(C, f, 30, 60, [0, 0.4, -5.2], [0.1, 1.55, -3.6]);
    },
    info: (C) => C.ev(() => window.__c2placa().k),
  },
  // B4 · os pratos de uma balança se mexendo (Os Quatro Pratos: o dado no prato leve da balança A; ela nivela, um prato desce e o outro sobe)
  B4: {
    url: ir('osquatropratos'),
    frames: 96,
    async setup(C) {
      await face(C, 2);
      await C.step(40);
      const P = await C.ev(() => window.__c2pratos().pans);
      const b = P.find((p) => p.id === 'Ab'), a = P.find((p) => p.id === 'Aa');
      C.marks.pratos = { a, b };
      C.A = a; C.B = b;
      const s = await C.findSpot([[b.x, -3.6], [b.x - 0.4, -3.6], [b.x + 0.4, -3.6]], [b.x, b.h, b.z]);
      C.marks.lugar = s;
      C.op.hz = 0.9;
    },
    async each(f, C) {
      const a = C.A, b = C.B;
      calm(C, f, 12);
      if (f === 12) { await put(C); C.mark('posiciona', f); }
      await glide(C, f, 22, 40, [b.x, b.h - 0.3, b.z], [a.x + 1.1, -0.5, a.z]);
    },
    info: (C) => C.ev(() => window.__c2pratos().bal),
  },
  // B5 · uma corda queimando e as pedras despencando (As Pontes Levadiças: a corda de cima da cadeia da laje X, uma isca: caem as duas pedras e a
  // ponte sobe de mais)
  B5: {
    url: ir('levadicas'),
    frames: 120,
    async setup(C) {
      await face(C, 3);
      await C.step(40);
      const st = await C.ev(() => window.__levadicas.stone('xa1'));
      C.ST = st;
      C.marks.pedra = st;
      // 2,6 m da pedra, no caminho da entrada
      const r = await C.ev(() => { const m = window.__mdd; return m.rooms()[m.state().room]; });
      const dx = r.sx - st[0], dz = r.sz - st[2];
      const d = Math.hypot(dx, dz) || 1;
      C.P0 = [st[0] + (dx / d) * 2.6, st[2] + (dz / d) * 2.6];
      C.LJ = await C.ev(() => window.__levadicas.laje('X'));
      C.RT = [dz / d, -dx / d]; // (a direita de quem olha a pedra)
      await C.place(C.P0[0], C.P0[1], st);
      await C.step(20);
      await C.place(C.P0[0], C.P0[1], st);
      C.op.hz = 1.1;
    },
    async each(f, C) {
      const st = C.ST;
      calm(C, f, 12);
      if (f === 12) { await act(C); C.mark('arremesso', f); }
      // (a corda arrebenta quando a cena do dado queimando termina, ~3 s: o olhar fica na pedra, desce com a queda e vai à laje que sobe)
      // (depois do arremesso o olhar escorrega um palmo para a direita: o mastro fica à esquerda do dado da mão, que volta aos 2,2 s)
      const R = C.RT;
      await glide(C, f, 20, 44, [st[0], st[1], st[2]], [st[0] + R[0] * 0.75, st[1] + 0.1, st[2] + R[1] * 0.75]);
      await glide(C, f, 72, 84, [st[0] + R[0] * 0.75, st[1] + 0.1, st[2] + R[1] * 0.75], [st[0] + R[0] * 0.75, st[1] - 2.4, st[2] + R[1] * 0.75]);
      await glide(C, f, 88, 112, [st[0] + R[0] * 0.75, st[1] - 2.4, st[2] + R[1] * 0.75], [C.LJ[0] + R[0] * 0.5, C.LJ[1] + 1.2, C.LJ[2] + R[1] * 0.5]);
    },
    info: (C) => C.ev(() => window.__levadicas.state().cordas.slice(0, 5)),
  },
  // B6 · a mão escrevendo um glifo a giz na casa da frase e um pedaço da frase acendendo (A Lacuna: o giz escreve IGUAL na 1ª casa, que não é
  // nome nenhum: a frase acende do soquete, a luz corre pelo PEGAR PEDRA; no fim a Casa recusaria e o giz sairia, fora do clipe)
  B6: {
    url: ir('alacuna'),
    frames: 216,
    giz: true,
    async setup(C) {
      await face(C, 3);
      await C.step(30);
      const ca = await C.ev(() => window.__lacuna.casa(0));
      const so = await C.ev(() => window.__lacuna.socket());
      C.CA = ca; C.SO = so;
      C.marks.casa = ca;
      const [cx, cy, cz] = ca.c, [nx, , nz] = ca.n;
      C.P = [cx + nx * 1.25 + nz * 0.25, cz + nz * 1.25 - nx * 0.25];
      await C.place(C.P[0], C.P[1], [cx, cy, cz]);
      await C.ev(() => window.__mdd.tool('chalk'));
      await C.step(30);
      await C.place(C.P[0], C.P[1], [cx, cy - 0.05, cz]);
      // os pontos do glifo na casa (a grade 3 x 3 do glifo, a uns 55% da meia altura da casa), no mundo
      const H = ca.H ?? 0.28, g = H * 0.55;
      const rx = nz, rz = -nx; // (a direita de quem olha a casa de frente)
      const pt = async (k) => { const row = Math.floor(k / 3), col = k % 3; return C.W(cx + rx * (col - 1) * g + nx * 0.02, cy + (1 - row) * g, cz + rz * (col - 1) * g + nz * 0.02); };
      C.G = { p0: await pt(0), p2: await pt(2), p6: await pt(6), p8: await pt(8) };
      C.op.hz = 1.2;
      C.op.sway = 0.6;
    },
    async each(f, C) {
      const traço = async (A, B, f0, f1) => {
        if (f < f0 || f > f1) return;
        const u0 = (f - 1 - f0) / (f1 - f0), u1 = (f - f0) / (f1 - f0);
        const pts = [];
        for (let k = 0; k <= 6; k++) { const u = Math.max(0, u0 + ((u1 - u0) * k) / 6); pts.push(A.map((v, i) => v + (B[i] - v) * u)); }
        // (o giz riscando: o jogo só toca o arranhado com o pincel do jogador; aqui o traço vem pelo gancho, então o som vai anotado à mão)
        await C.ev((pts) => { const m = window.__mdd; m.stroke(pts.map((p) => m.ndc(...p))); window.__sndLog?.push([window.__vtNow() / 1000, 'scratch', [1, false], 0]); }, pts);
      };
      if (f === 12) await C.ev(() => (window.__handDraw = true));
      await traço(C.G.p0, C.G.p2, 14, 34);
      await traço(C.G.p6, C.G.p8, 44, 64);
      if (f === 14) C.mark('giz1', f);
      if (f === 44) C.mark('giz2', f);
      if (f === 66) await C.ev(() => (window.__handDraw = false));
      if (f === 76) { await C.ev(() => window.__mdd.tool('die')); C.mark('troca', f); }
      if (f === 80) C.op.tgt = await C.W(C.SO[0], C.SO[1], C.SO[2]);
      if (f === 100) { await put(C); C.mark('posiciona', f); }
      const [cx, cy, cz] = C.CA.c;
      await glide(C, f, 130, 200, [C.SO[0] + 0.3, C.SO[1] + 0.4, C.SO[2]], [cx + 0.2, cy, cz]);
    },
    info: (C) => C.ev(() => { const s = window.__lacuna.state(); return { ordem: s.ordem, casas: s.casas }; }),
  },
  // B7 · um sino tocando e a lanterna dele acendendo (Domingo: o dado de Peso na placa do sino UM, uma nota só)
  B7: {
    url: ir('domingo'),
    frames: 96,
    async setup(C) {
      await face(C, 2);
      await C.step(40);
      const s = await C.findSpot([[-1.5, -6.0], [-0.8, -6.1], [-1.5, -5.6], [-2.2, -6.1], [-1.5, -6.5]], [-1.5, 0, -8.45]);
      C.marks.lugar = s;
      C.op.hz = 0.8;
    },
    async each(f, C) {
      calm(C, f, 12);
      if (f === 12) { await put(C); C.mark('posiciona', f); }
      // (o sino bate quando o dado assenta, ~1,1 s: o olhar sobe atrás do som e o jogador recua um passo e meio para ver o sino e a lanterna)
      if (f === 20) { C.op.hz = 1.3; C.op.walk = await C.W(-1.4, 0, -4.7); C.op.speed = 0.9; }
      await glide(C, f, 20, 38, [-1.5, 1.2, -8.6], [-1.3, 5.7, -9.4]);
      if (f === 40) C.op.hz = 0.8;
    },
  },
  // B8 · a roda girando e a cabine descendo pela fenda (Pendurada: do passadiço, a cabine vazia desce pelo poço e o cesto sobe do outro lado da roda;
  // a tecla ZERO pelo gancho de teste: no jogo a cabine anda vazia assim quando a Casa recusa e a manda de volta ao alto)
  B8: {
    url: ir('pendurada'),
    frames: 120,
    async setup(C) {
      await C.step(20);
      await C.place(0.75, -11.2, [0.9, 16.5, -14.6]);
      await C.step(20);
      await C.place(0.75, -11.2, [0.9, 16.5, -14.6]);
      C.op.hz = 0.6;
    },
    async each(f, C) {
      if (f === 12) { await C.ev(() => window.__pendurada.tecla(0)); C.mark('tecla', f); }
      await glide(C, f, 26, 58, [0.9, 16.5, -14.6], [0.8, 16.9, -14.7]);
      await glide(C, f, 64, 112, [0.8, 16.9, -14.7], [1.1, 13.9, -14.1]);
    },
    info: (C) => C.ev(() => window.__pendurada.estado()),
  },
  // B9 · o dado recolhido com a face DE NOVO e o eco de luz ficando no lugar (Vertigem: o Peso na placa B do balcão; DE NOVO; recolher)
  B9: {
    url: ir('vertigem'),
    frames: 120,
    async setup(C) {
      await face(C, 2);
      await C.step(40);
      const s = await C.findSpot([[1.2, -8.3], [0.8, -8.0], [1.5, -8.8], [-0.6, -7.6], [0.4, -8.4]], [-0.6, 0, -10.3]);
      C.marks.lugar = s;
      C.op.hz = 0.9;
    },
    async each(f, C) {
      calm(C, f, 10);
      if (f === 10) { await put(C); C.mark('posiciona', f); }
      if (f === 46) { await face(C, 1); C.mark('deNovo', f); }
      if (f === 70) { await act(C); C.mark('recolhe', f); }
      if (f === 24) C.op.tgt = await C.W(-0.6, 0.25, -10.3);
      if (f === 78) { C.op.walk = await C.W(0.75, 0, -9.35); C.op.speed = 0.45; C.op.tgt = await C.W(-0.6, 0.15, -10.3); }
    },
    info: (C) => C.ev(() => window.__vertigem?.() ?? null),
  },
  // B10 · uma porta de pedra subindo e travando lá em cima (O Vestíbulo: com dois braseiros acesos fora do quadro, a porta abre)
  B10: {
    url: ir('ovestibulo'),
    frames: 96,
    async setup(C) {
      await face(C, 3);
      await C.step(30);
      const so = await C.ev(() => window.__mdd.sockets(window.__mdd.state().room));
      C.SO = so;
      await C.ev((s) => window.__mdd.drop(s[0], s[1] + 0.3, s[2]), so[0]);
      await C.step(24 * 4);
      const fp = await C.ev(() => { const m = window.__mdd; return m.footprints()[m.state().room]; });
      const [ex, ez, dx, dz] = fp.exit;
      C.marks.porta = fp.exit;
      C.D = [ex, ez];
      await C.place(ex - dx * 3.6 + dz * 0.3, ez - dz * 3.6 - dx * 0.3, [ex, 1.5, ez]);
      C.op.hz = 0.8;
    },
    async each(f, C) {
      // (a mão vazia: o dado está no 2º braseiro, fora do quadro, e volta para a mão quando a cena dele queimando acaba; posto lá pelo gancho de
      // teste no quadro 12, sem se ver; o dado da mão só aparece de novo quando ele volta)
      if (f === 0) await C.ev(() => (window.__noDieHand = true));
      if (f === 12) { await C.ev((s) => window.__mdd.drop(s[0], s[1] + 0.3, s[2]), C.SO[1]); C.mark('segundoBraseiro', f); }
      if (f > 14 && !C.volta && (await C.ev(() => window.__mdd.state().dieState)) === 'hand') { C.volta = true; await C.ev(() => (window.__noDieHand = false)); C.mark('dadoVolta', f); }
      if (f === 26) C.op.tgt = await C.W(C.D[0], 2.0, C.D[1]);
    },
  },
  // C1 · a fenda inteira se abrindo (refeito, 14/12): na Vertigem a fenda é uma parede de rocha escura com o fio de luz (não se lê a fundura);
  // aqui, do corredor escuro da porta da Varanda para a ponte 5→6, «a boca se abre de uma vez» (c3ponte.ts) e o olhar vai para o norte: a fenda
  // inteira fugindo, a arcada acesa da Varanda de um lado e as galerias de lá do outro, o vão embaixo. O Escrivão (no nicho da margem leste,
  // longe) fica escondido na gravação: o rig dele some (só a imagem; ele nem entra no quadro)
  C1: {
    url: ir('avaranda'),
    frames: 150,
    sway: 1.2,
    async setup(C) {
      await C.step(20);
      const n = await C.ev(() => { const m = window.__mdd; const R = m.three().rooms[m.state().room]; let k = 0; R.group.traverse((o) => { if (o.isSkinnedMesh) { let q = o; while (q.parent && q.parent !== R.group) q = q.parent; q.visible = false; k++; } }); return k; });
      C.marks.escrivaoEscondido = n;
      await C.place(-8.4, -43.0, [-22.5, 1.5, -43.1]);
      await C.step(20);
      await C.place(-8.4, -43.0, [-22.5, 1.5, -43.1]);
      C.op.walk = await C.W(-14.3, 0, -42.45);
      C.op.speed = 1.3;
      C.op.hz = 0.4;
    },
    async each(f, C) {
      // (o olhar vira para o norte um pouco à direita do meio da fenda: a fundura fica à esquerda do dado da mão)
      await glide(C, f, 26, 96, [-22.5, 1.5, -43.1], [-18.6, 1.8, -12]);
      await glide(C, f, 104, 140, [-18.6, 1.8, -12], [-18.6, -1.2, -16]);
    },
  },
  // C2 · a ponte sobre o poço (do corredor da Varanda para a sala 6): a coluna de luz do furo caindo ao lado, o escuro embaixo
  C2: {
    url: ir('avaranda'),
    frames: 120,
    sway: 1.3,
    async setup(C) {
      await C.step(20);
      await C.place(-9.2, -43.0, [-22.5, 1.4, -43.2]);
      await C.step(20);
      await C.place(-9.2, -43.0, [-22.5, 1.4, -43.2]);
      C.op.walk = await C.W(-15.0, 0, -43.0);
      C.op.speed = 1.3;
      C.op.hz = 0.45;
    },
    async each(f, C) {
      // (no fim o jogador encosta no parapeito do sul e olha a coluna de luz descendo para o escuro do poço, à esquerda do dado da mão)
      if (f === 70) C.op.walk = await C.W(-15.8, 0, -43.55);
      await glide(C, f, 34, 104, [-22.5, 1.4, -43.4], [-14.9, 0.2, -47.6]);
    },
  },
};
