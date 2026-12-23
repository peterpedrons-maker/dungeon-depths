import re
def ed(f,rs):
    s=open(f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
ed('tools/build_audio.py',[
("A LAMPARINA (c5_lamparina.mp3, cinco partes). 0: a ARGOLA bate na porta e, 0,2 s depois, a trava do trilho solta o gancho; 0,75: ela PARA","A LAMPARINA (c5_lamparina.mp3, seis partes). 0: a ARGOLA bate na porta; 0,4: a trava do trilho SOLTA o gancho, e a alça balança; 0,85: ela PARA"),
("# que ainda balança duas vezes); 1,3: UMA PALAVRA","# que ainda balança duas vezes); 1,35: UMA PALAVRA"),
("1,55: a LUZ MORRE (0,9 s","1,6: a LUZ MORRE (0,9 s"),
("estala uma vez); 2,75: a chama PEQUENA","estala uma vez); 2,8: a chama PEQUENA"),
("(nrm(argola)[:int(0.16 * SR)], 0.1, -14), (nrm(trava), 0.2, -8), (nrm(alca(1.35)), 0.27, -17), (nrm(alca(1.25)), 0.45, -22)]","(nrm(argola)[:int(0.16 * SR)], 0.1, -14),\n          (nrm(trava), 0.4, -6), (nrm(alca(1.35)), 0.47, -14), (nrm(alca(1.25)), 0.64, -20)]"),
("A2 = [(nrm(roda), 0.75, -7), (nrm(trava)[:int(0.08 * SR)], 0.755, -12), (nrm(alca(1.3)), 0.8, -13), (nrm(alca(1.2)), 1.0, -19)]","A2 = [(nrm(roda), 0.85, -7), (nrm(trava)[:int(0.08 * SR)], 0.855, -12), (nrm(alca(1.3)), 0.9, -13), (nrm(alca(1.2)), 1.1, -19)]"),
("A3 = [(nrm(brasa), 1.3, -9), (nrm(grao), 1.3, -13)]","A3 = [(nrm(brasa), 1.35, -9), (nrm(grao), 1.35, -13)]"),
("A4 = [(fade(nrm(chama), 0.02, 0.1), 1.55, -4), (nrm(some), 1.55 + 0.6, -13), (nrm(frio), 1.55 + 1.02, -17)]","A4 = [(fade(nrm(chama), 0.02, 0.1), 1.6, -4), (nrm(some), 1.6 + 0.6, -13), (nrm(frio), 1.6 + 1.02, -17)]"),
("0.03, 0.1), 2.75, -9)]","0.03, 0.1), 2.8, -9)]"),
("A1 + A2 + A3 + A4 + A5], 3.5)","A1 + A2 + A3 + A4 + A5], 3.55)"),
])
ed('src/scene/audioCap4.ts',[
("'c5_rola', 'c5_folha',","'c5_rola', 'c5_folha',\n  'c5_lamparina', 'c5_trilho', 'c5_laje', 'c5_polida', 'c5_baque',"),
("'poteGrande', 'c5ferro']","'poteGrande', 'c5ferro', 'c5seco']"),
])
ed('src/scene/audioCap5.ts',[
("22ª a 24ª e 26ª levas","22ª a 24ª, 26ª e 27ª levas"),
("  corre: [0, 4.42], para: [4.45, 0.34], // c5_folha (`para` do dado, acima, é `paraDado`)\n",
"""  corre: [0, 4.42], para: [4.45, 0.34], // c5_folha (`para` do dado, acima, é `paraDado`)
  argola: [0, 0.36], solta: [0.4, 0.4], chega: [0.85, 0.45], letra: [1.35, 0.19], morre: [1.6, 1.12], pequena: [2.8, 0.7], // c5_lamparina
  passa: [0, 0.36], bate: [0.5, 0.42], treme: [1.05, 0.28], sai: [1.4, 0.2], vao: [1.7, 1.55], // c5_baque
"""),
("// (s6) a folha correndo, para calar","""// (s7) as palavras que a luz lê: até trinta numa corrida. Depois da primeira pedra elas vão para o fundo
const lidas = new WeakMap<Mesa, number[]>();
// (s8) as pedras do chão polido: a leve, a grande, a da porta. A mesma gravação, mais grave e mais forte com o tamanho
const PEDRA = { r: [1.12, 0.84, 0.72], v: [0.5, 0.64, 0.72] } as const;
// OS LAÇOS DAS SALAS 7 E 8, chamados a cada quadro enquanto a coisa corre (audio.ts, `corrida`): [laço, volume, altura, até quantos Hz]
export const CORRE5: Record<string, readonly ['trilho' | 'polida', number, number, number]> = {
  trilho: ['trilho', 0.17, 1, 4200], // (s7) a lamparina
  trilhoP: ['trilho', 0.1, 1.28, 3600], // a pequena, do achado de IR
  polida0: ['polida', 0.42, 1.15, 2600], // (s8) a pedra leve
  polida1: ['polida', 0.55, 0.86, 1900], // a grande
  polida2: ['polida', 0.6, 0.74, 1700], // a da porta
};
// (s6) a folha correndo, para calar"""),
("  // (s5) a bola: na chapa, na grade,","""  // ── (s7, «Boca Seca») A LAMPARINA E AS PEDRAS QUE SÃO FRASES. Seco: ferro, corrente, brasa e pó; nenhuma água. Nada diz se a frase serve nem por que a luz morreu ──
  switch (key) {
    case 'argola': // quem bate na porta (aqui a argola solta a lamparina; na s8, a pedra da porta treme com ela)
      M.t('c5_lamparina', 0.5 * v, 1, 0, 0.4, p, 0, ...AT.argola);
      return;
    case 'solta': // a trava do trilho solta o gancho, um nada depois da argola
      M.t('c5_lamparina', 0.42 * v, 1, 0.16, 0.3, p, 0, ...AT.solta);
      return;
    case 'chega': // a roda no batente, e a alça que ainda balança
      M.t('c5_lamparina', 0.5 * v, 1, 0, 0.3, p, 0, ...AT.chega);
      return;
    case 'letra0': // uma palavra lida: a mesma brasa para todas; só a primeira de cada linha é um pouco mais forte (PEGAR, ENTÃO): ouve-se ler
    case 'letra1': {
      let L = lidas.get(M);
      if (!L) lidas.set(M, (L = []));
      while (L.length && M.now - L[0] > 14) L.shift();
      const g = (key === 'letra0' ? 1 : 0.66) * (1 - 0.35 * Math.min(1, Math.max(0, L.length - 6) / 6));
      L.push(M.now);
      M.t('c5_lamparina', 0.4 * v * g, 1, 0, 0.18, p, 0, ...AT.letra);
      return;
    }
    case 'laje': // a pedra sobe na corrente (1,2 s) e para no alto
      M.musica(0.7, 1.4, 1.4);
      M.abre(2);
      M.s('c5_laje', 0.62 * v, 1, 0, 0.35, p);
      return;
    case 'morre': // a luz morre (0,9 s, o tempo do desenho): sempre a mesma, por qualquer razão
      M.musica(0.6, 1.2, 1.6);
      M.abre(1.4);
      M.t('c5_lamparina', 0.62 * v, 1, 0, 0.35, p, 0, ...AT.morre);
      return;
    case 'pequena': // (o achado) a luz de lá se apaga, sem ferro: não é um erro; e a chama nova pega no lugar dela
      M.t('c5_lamparina', 0.4 * v, 1.1, 0, 0.35, p, 0, ...AT.pequena);
      return;
    case 'pega':
      M.s('ignite_small', 0.15 * v, 1.5, 0, 0.3, p, 4600, 0, 0.5);
      return;
    // ── (s8, «Com Licença») AS PEDRAS NO CHÃO POLIDO. Escorregam (o laço, `CORRE5`), nunca raspam. O baque que passa e o que para são sons diferentes ──
    case 'vao': // a pedra da porta assenta uma casa para o leste, a soleira sobe, o ar do corredor entra; e o violoncelo de toda porta que a Casa abre
      M.musica(0.65, 1.6, 1.6);
      M.abre(2);
      M.t('c5_baque', 0.95 * v, 1, 0, 0.4, p, 0, ...AT.vao);
      M.n('cello', 36, 0.1, 0.42, { verb: 0.8 });
      return;
  }
  // (o último algarismo é o tamanho: 0 a leve, 1 a grande, 2 a da porta)
  const q = /^(sai|treme|para|passa)([012])([012])?$/.exec(key);
  if (q) {
    const a = +q[2];
    if (q[1] === 'sai') M.t('c5_baque', 0.6 * v, PEDRA.r[a], 0, 0.2, p, 0, ...AT.sai);
    else if (q[1] === 'treme') M.t('c5_baque', (a ? 0.7 : 0.5) * v, [1.15, 0.92, 0.84][a], 0, 0.2, p, 0, ...AT.treme);
    else if (q[1] === 'para') {
      M.abre(0.8);
      M.t('c5_baque', PEDRA.v[a] * v, PEDRA.r[a], 0, 0.35, p, 0, AT.bate[0], AT.bate[1] / PEDRA.r[a]);
    } else {
      // O BAQUE QUE PASSA, a mecânica da sala: a que chega bate (claro, na altura dela) e, 70 ms depois, responde a que sai, na altura DELA
      const b = +(q[3] ?? 0);
      M.abre(0.8);
      M.t('c5_baque', PEDRA.v[a] * 0.95 * v, PEDRA.r[a], 0, 0.3, p, 0, AT.passa[0], AT.passa[1] / PEDRA.r[a]);
      M.t('c5_baque', PEDRA.v[b] * 0.6 * v, PEDRA.r[b] * 0.8, 0.07, 0.3, p, 1800, AT.passa[0], AT.passa[1] / (PEDRA.r[b] * 0.8));
    }
    return;
  }
  // (s5) a bola: na chapa, na grade,"""),
("let gotas = 0;\n","let gotas = 0;\nlet secos = 0;\n"),
("  if (key === 'c5gota') {","""  if (key === 'c5seco') {
    // (s7) a sala seca cede: um fio de pó que escorre da rocha; uma corrente parada que estala; a pedra que assenta, longe. Em rodízio, só com a luz parada
    const k = secos++ % 3;
    if (k === 0) M.s('step_rubble_l', 0.1 * v, 1.9, 0, 0.6, p, 4200), M.s('step_rubble_r', 0.06 * v, 2.2, 0.35, 0.6, p, 4200);
    else if (k === 1) M.s('scale_settle', 0.2 * v, 0.92, 0, 0.7, p, 2400, 0.62, 0.8);
    else M.s('settle', 0.14 * v, 0.85, 0, 0.8, p, 1400);
    return;
  }
  if (key === 'c5lajeAbre') {
    // (s8) A PASSAGEM DELE: a laje recua um palmo (0,3 s) e corre para dentro da parede (até 1,1 s). Só o grave da pedra: o 13º passo cai no meio, e tem de se contar
    M.s('latch_open', 0.2 * v, 0.6, 0.02, 0.7, p, 1300);
    M.s('c4_pedra', 0.2 * v, 0.8, 0.12, 0.6, p, 800);
    M.t('roll', 0.26 * v, 0.72, 0.28, 0.5, p, 420, 0.4, 0.84);
    M.s('c4_pedra', 0.14 * v, 0.7, 0.92, 0.7, p, 600);
    return;
  }
  if (key === 'c5lajeFecha') {
    // e se fecha atrás dele (1,2 s): corre de volta, sai rente à parede, encosta; e o trinco, do lado de lá
    M.abre(2.4);
    M.t('roll', 0.32 * v, 0.72, 0, 0.6, p, 560, 0.4, 0.95);
    M.s('c4_pedra', 0.42 * v, 0.66, 1.0, 0.8, p, 1300);
    M.s('boom', 0.07 * v, 0.85, 1.18, 0.8, p, 320);
    M.s('latch_shut', 0.24 * v, 0.6, 1.5, 0.8, p, 1300);
    return;
  }
  if (key === 'c5gota') {"""),
])
ed('src/scene/audio.ts',[
("import { barra5, cap5, deslizar,","import { barra5, cap5, CORRE5, deslizar,"),
("'bola0' | 'bola1' | 'bola2', LazyLoop | null>","'bola0' | 'bola1' | 'bola2' | 'trilho' | 'polida', LazyLoop | null>"),
("      bola2: mk('c5_rola', { lp: 2600, pan: true, verb: [this.space, 0.25] }),\n","""      bola2: mk('c5_rola', { lp: 2600, pan: true, verb: [this.space, 0.25] }),
      // (a lamparina no trilho, s7; a pedra no chão polido, s8)
      trilho: mk('c5_trilho', { lp: 4200, pan: true, verb: [this.space, 0.3] }),
      polida: mk('c5_polida', { lp: 2400, pan: true, verb: [this.space, 0.25] }),
"""),
("        if (key?.startsWith('rola')) {","""        if (key && CORRE5[key]) {
          this.corrida(key, v, pan);
          break;
        }
        if (key?.startsWith('rola')) {"""),
("  private entaoTick(now: number) {\n    const L = this.c4L;\n    if (!L) return;\n","""  // A LAMPARINA NO TRILHO (s7) e A PEDRA NO CHÃO POLIDO (s8, docs/cap5/som.md), chamadas a cada quadro enquanto correm (`CORRE5`, audioCap5.ts): um laço de cada,
  // e se duas coisas o pedem ao mesmo tempo (a lamparina grande e a pequena) vale a mais forte. Sem chamada por 0,07 s, calam: a pedra bateu
  private corridaV = { trilho: { em: -9, v: 0, pan: 0, r: 1, lp: 4000 }, polida: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 } };
  private corrida(key: string, v: number, pan: number) {
    if (!this.ac) return;
    const now = this.ac.currentTime;
    const [qual, vol, r, lp] = CORRE5[key];
    const c = this.corridaV[qual];
    if (now - c.em < 0.05 && c.r !== r && c.v > vol * v) return;
    // (v < 1 = mais longe: também mais abafada)
    Object.assign(c, { em: now, v: vol * v, pan, r, lp: lp * Math.max(0.3, Math.min(1, v)) });
  }
  private entaoTick(now: number) {
    const L = this.c4L;
    if (!L) return;
    for (const k of ['trilho', 'polida'] as const) {
      const q = L[k];
      const c = this.corridaV[k];
      const on = this.mode !== 2 && !this.amb.paused && now - c.em < 0.07;
      if (!q || (!on && !q.playing)) continue;
      q.set(on ? c.v : 0, now, on ? 0.035 : 0.02, c.r);
      if (!on) continue;
      q.lp.frequency.setTargetAtTime(c.lp, now, 0.1);
      q.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, c.pan)) * 0.75, now, 0.06);
    }
"""),
("const AUDIO_VERSION = 31;","const AUDIO_VERSION = 32;"),
])
ed('src/scene/engine/roomctx.ts',[
("        } else if (n === 'door' || n === 'rise') {","        } else if (n === 'door' || n === 'rise' || (n === 'cap5' && key === 'vao')) {\n          // (`vao`, s8 do cap. 5: a pedra da porta correu de lado; o som é outro, mas é a porta que abre: docs/cap5/som.md)"),
("          if (n === 'door' && cx.rooms[idx]) {","          if (n !== 'rise' && cx.rooms[idx]) {"),
("n === 'lugar4' && key === 'c5porta')","n === 'lugar4' && (key === 'c5porta' || key === 'c5lajeFecha'))"),
])
