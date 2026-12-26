exec(open('/tmp/claude-0/s/744101831698/scratchpad/ed.py').read())
R='src/scene/'
ed(R+'audioCap6.ts',[("""  const P = (q: keyof typeof AT, vol: number, r: number, delay = 0, verb = 0.28, lp = 0, dur = 9) => parte(M, 'c6_pedra', q, vol * v, r, delay, verb, p, lp, dur);
  switch (key) {
""","""  const P = (q: keyof typeof AT, vol: number, r: number, delay = 0, verb = 0.28, lp = 0, dur = 9) => parte(M, 'c6_pedra', q, vol * v, r, delay, verb, p, lp, dur);
  // ── s15, «Vinte Passos»: A PORTA. Cada pedra tem a sua altura (`PEDRA15`, sempre a mesma). `X_Y` = as duas que trocam, na ordem em que estavam na porta: na volta estão ao contrário, e
  // soa ao contrário. O ARCO diz as duas, de perto e leve; a PORTA responde com as mesmas, de longe e pesadas: levantam juntas, correm por baixo, e assentam uma depois da outra
  if (key.startsWith('arcoFala_') || key.startsWith('pedras_') || key.startsWith('presa_')) {
    const [q, x, y] = key.split('_');
    const [a, b] = [PEDRA15[+x] ?? 1, PEDRA15[+y] ?? 1];
    if (q === 'arcoFala') {
      P('pousa', 0.2, 1.5 * a, 0, 0.3, 3600, 0.16);
      P('pousa', 0.2, 1.5 * b, 0.11, 0.3, 3600, 0.16);
      return;
    }
    P('pousa', 0.16, 1.3, 0.03, 0.4, 1600, 0.1); // (soltam-se)
    if (q === 'pedras') {
      M.abre(0.9);
      M.t('roll', 0.34 * v, 0.8, 0.05, 0.4, p, 520, 0.4, 0.42);
      for (const [r, t] of [[a, 0.35], [b, 0.52]]) {
        P('pousa', 0.95, r, t, 0.5, 4200);
        M.s('bounce3', 0.2 * v, 0.62 * r, t, 0.45, p, 2600); // (o osso da pedra: é ele que se ouve num celular)
      }
      return;
    }
    // e a que tem o PESO em cima não sai: as duas levantam, o peso do dado as assenta no mesmo lugar, juntas, num baque só e surdo
    M.s('face_weight', 0.62 * v, 0.86, 0.2, 0.3, p, 900);
    P('pousa', 0.4, 0.6, 0.24, 0.3, 800);
    return;
  }
  switch (key) {
    case 'arcoMudo': // o arco às escuras: a pedra em cima da cabeça, e mais nada
      P('pousa', 0.05, 0.7, 0, 0.5, 700, 0.3);
      return;
    case 'lajeEscuta': // a laje do patamar cede, sempre igual; e tudo em volta se cala enquanto a porta não responde
      M.abre(1.1);
      P('pousa', 0.62, 0.62, 0, 0.25, 1300);
      M.s('plate_down', 0.26 * v, 0.84, 0, 0.25, p, 1400);
      return;
    case 'lance': // uma fileira sai da parede (0,4 s): só o peso, por baixo da nota dela
      M.t('roll', 0.1 * v, 0.7, 0, 0.35, p, 360, 0.4, 0.36);
      P('pousa', 0.11, 0.6, 0.34, 0.4, 900);
      return;
    case 'fresta': // a parede abre, 15 m acima (1,6 s), e a porta da luz com ela: pedra lisa e longe, por baixo da música
      M.t('c5_relogio', 0.2 * v, 0.95, 0, 0.8, p, 900, 1.6, 1.9);
      M.t('roll', 0.12 * v, 0.55, 0.05, 0.8, p, 340, 0.4, 1.6);
      return;
"""),
("export function cap6(M: Mesa,","""// (s15) escuro, fogo, dizer, tempo, sino
const PEDRA15 = [0.6, 0.72, 0.87, 1.05, 1.27];
// (s15) a porta escrita desce para dentro do muro (1,8 s): a pedra lisa e o peso das sete; assenta no chão. E o violoncelo de toda porta que a Casa abre
export function portaNoMuro(M: Mesa, v: number, pan: number) {
  const p = lado(pan, 0.6);
  M.abre(2.6);
  parte(M, 'c6_pedra', 'cunha', 0.34 * v, 0.7, 0, 0.45, p, 1800);
  M.t('c5_relogio', 0.85 * v, 0.89, 0.02, 0.5, p, 2600, 1.6, 2.2);
  M.t('roll', 0.34 * v, 0.6, 0.06, 0.5, p, 400, 0.4, 1.7);
  parte(M, 'c6_pedra', 'grande', 0.42 * v, 0.66, 1.76, 0.6, p, 900);
  M.n('cello', 36, 0.1, 0.42, { verb: 0.8 });
}
export function cap6(M: Mesa,"""),
("    case 'c6capuz': // o capuz que se inclina","""    case 'c6alto': // (s15) um grão solto da parede, lá do alto: bate, e o eco dos 23 m
      M.s('bounce2', 0.05 * v, 1.9, 0, 1, p, 3000, 0, 0, true);
      M.s('bounce4', 0.028 * v, 2.3, 0.21, 1, p, 2600, 0, 0, true);
      return;
    case 'c6capuz': // o capuz que se inclina"""),
])
ed(R+'audio.ts',[("portaDeBaixo, type NaoSom","portaDeBaixo, portaNoMuro, type NaoSom"),
("""        this.sample('door_open', 1, 0.95, 0, 0.35);
        this.fxNote('cello', 36, 0.42, 0.1, 0.8); // (a porta""","""        if (key === 'muro') {
          portaNoMuro(this.mesa(), v, pan); // (cap. 6, s15; docs/cap6/som.md)
          break;
        }
        this.sample('door_open', 1, 0.95, 0, 0.35);
        this.fxNote('cello', 36, 0.42, 0.1, 0.8); // (a porta""")])
ed(R+'audioCap4.ts',[("'bancoRange', 'cordaRange',","'bancoRange', 'cordaRange', 'c6alto',")])
s=open(R+'rooms/c6som.ts',encoding='utf8').read().rstrip('\n')+"""

// (s15, «Vinte Passos») VINTE E TRÊS METROS DE ESCRITA, e nenhuma música até o altar: o ar parado, e o teto que devolve tudo 0,13 s depois. Em cima, pela fresta, entra um fio de ar: quem sobe
// ouve-o chegar, e mais quando ela alarga. De longe em longe, um grão solta-se lá do alto (nunca depois de um gesto, nem com a Casa a ouvir, nem com a música)
export function arDosPassos(fresta: { x: number; y: number; z: number }, larga: () => boolean, quieta: () => boolean, fogo: Ambience): Ambience {
  return {
    size: 0.9,
    quiet: true,
    semMusica: true,
    quarto: { trickle: 0, trickleNear: 0, dripBase: 0, air: 0, windTone: 0.035, caverna: 0.003, verbLP: 4600, sizeK: 1.1, nearK: 1, shaft: 0.3, shaftT: 0.134 },
    get fontes() {
      return [{ som: 'sopro' as const, ...fresta, r: 19, v: larga() ? 0.32 : 0.16 }];
    },
    raros: [...(fogo.raros ?? []), { som: 'c6alto', cada: [45, 110] as [number, number], x: -6, y: 12, z: -9, r: 26, quando: quieta }],
  };
}
// O QUE A PORTA FAZ. As duas pedras de um arco, na ordem em que estão na porta: a troca de volta soa ao contrário da de ida. De longe, mais baixo (do alto da escada, 3 dB)
const PEDRAS15 = ['escuro', 'fogo', 'dizer', 'tempo', 'sino']; // i18n-ok (ids: a ordem de PEDRA15, audioCap6.ts)
export function aPorta(ctx: Ctx, em: THREE.Vector3) {
  const longe = () => 1 / (1 + (Math.hypot(em.x - ctx.player.pos.x, em.z - ctx.player.pos.z) / 13) ** 2);
  const par = (porta: string[], a: string, b: string) => [a, b].sort((x, y) => porta.indexOf(x) - porta.indexOf(y)).map((w) => PEDRAS15.indexOf(w)).join('_');
  return {
    fala: (porta: string[], a: string, b: string, arco: THREE.Vector3) => a !== b && ctx.sfx('cap6', `arcoFala_${par(porta, a, b)}`, arco),
    troca: (porta: string[], a: string, b: string) => ctx.sfx('cap6', `pedras_${par(porta, a, b)}`, em, longe()),
    presa: (porta: string[], a: string, b: string) => ctx.sfx('cap6', `presa_${par(porta, a, b)}`, em, longe()),
    abre: () => ctx.sfx('door', 'muro', em),
  };
}
"""
open(R+'rooms/c6som.ts','w',encoding='utf8').write(s)
V=R+'rooms/c6vintepassos.ts'
ed(V,[
("import { FIADA, fraseDaFileira, paredeEscrita } from './c6parede';\n","import { FIADA, fraseDaFileira, paredeEscrita } from './c6parede';\nimport { aPorta, arDosPassos, osFogos } from './c6som';\n"),
("  const fogo = fogo6(ctx, 'lamparina', bras); // i18n-ok (id)\n","  const fogo = fogo6(ctx, 'lamparina', bras); // i18n-ok (id)\n  const somFogo = osFogos(ctx, [fogo]);\n"),
("  const meioPorta = V(PE.x, PE.y[0], FZ);\n","  const meioPorta = V(PE.x, PE.y[0], FZ);\n  const som = aPorta(ctx, meioPorta);\n"),
("      if (a !== b) ctx.sfx('plateDown', undefined, meioPorta, 0.5);\n","      if (a !== b) som.presa(porta, a, b);\n"),
("    porta = nova;\n    for (const w of [a, b]) {","    som.troca(porta, a, b); // (antes de trocar: a ordem em que elas estavam)\n    porta = nova;\n    for (const w of [a, b]) {"),
("    ctx.sfx('rise', 'curto', meioPorta, 0.9); // (docs/cap6/som.md: à espera do som próprio)\n",""),
("      falou[q.arco as Arco] = 1;\n","      falou[q.arco as Arco] = 1;\n      som.fala(porta, q.par[0], q.par[1], meioDa(q.arco as Arco));\n"),
("      ctx.sfx('plateDown', undefined, V((px0 + px1) / 2, PY, -1.2), 1);\n","      ctx.sfx('cap6', 'lajeEscuta', V((px0 + px1) / 2, PY, -1.2));\n"),
("        ctx.sfx('door', undefined, meioPorta);\n","        som.abre();\n"),
("pulso: id === 'd1' && rastro() });\n","pulso: id === 'd1' && rastro() });\n    else if (id === 'd1') ctx.sfx('cap6', 'arcoMudo', meioDa(id));\n"),
("        const [a, b] = par(C6_PASSOS.entaipado);\n","        const [a, b] = par(C6_PASSOS.entaipado);\n        som.fala(porta, a, b, meioDa('longe'));\n"),
(" O som da pedra a sair é do sonoplasta, por cima disto)\n",")\n      ctx.sfx('cap6', 'lance', lances.lances.find((q) => q.k === ultima + 1)?.meio);\n"),
("      ctx.musicaDoAltar?.('abre');\n","      ctx.musicaDoAltar?.('abre');\n      ctx.sfx('cap6', 'fresta', V(X1, FR.y[0], (fz0 + fz1) / 2));\n"),
("      if (ctx.dark() <= 0) fogo.toque();\n","      if (ctx.dark() <= 0 && fogo.toque()) ctx.sfx('cap6', 'folhaAcende_1', meioDa('d1'), 1.2); // (a pedra escrita estala ao aquecer)\n      somFogo.ouve();\n"),
("    ambience: { size: 0.9, semMusica: true, quiet: true, quarto: { trickle: 0, trickleNear: 0, dripBase: 0, air: 0, windTone: 0.03, caverna: 0.003, verbLP: 4600, sizeK: 1.1, nearK: 1 } }, // (à espera do sonoplasta)\n",
 "    ambience: arDosPassos({ x: X1, y: (FR.y[0] + FR.y[1]) / 2, z: (fz0 + fz1) / 2 }, () => abre > 0, () => !solved && calada(fila), somFogo.ar),\n"),
])
