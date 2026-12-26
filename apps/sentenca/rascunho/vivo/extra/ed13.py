import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad')
from ed import ed
R='src/scene/'
ed(R+'audioCap6.ts',[("""    case 'c6capuz': // o capuz que se inclina""","""    // ── (s13, «Nem Ninguém») A FOLHA sai do chão: só papel. E A LAJE LISA desce para dentro do chão em 1,4 s, sem pressa: a pedra polida da s9 do cap. 5, com o peso por baixo; ela
    // assenta e acabou. Sem corrente, sem pó e sem o violoncelo das portas: a Casa não diz nada
    case 'c6folha':
      M.s('book_flip2', 0.34 * v, 0.88, 0, 0.35, p, 4200);
      return;
    case 'c6lajeFunda':
      M.t('c5_relogio', 0.62 * v, 1.14, 0, 0.45, p, 1500, 1.6, 1.75);
      M.t('roll', 0.2 * v, 0.6, 0.06, 0.45, p, 380, 0.4, 1.35);
      M.s('boom', 0.16 * v, 0.8, 1.38, 0.6, p, 300);
      return;
    // ── (s14, «Passo Curto») Nada aqui abre espaço (`abre`): o tema dele pode estar entrando, e baixaria. A mão do giz desce; as costas encostam na pedra, macias; o dado se encolhe
    // na mão do jogador
    case 'c6maoDesce':
      M.t('c5_gente', 0.1 * v, 0.8, 0, 0.25, p, 1500, 3.5, 0.55);
      return;
    case 'c6encosta':
      M.t('c5_gente', 0.12 * v, 0.76, 0, 0.3, p, 1400, 3.5, 0.6);
      M.s('put1', 0.15 * v, 0.58, 0.16, 0.35, p, 620);
      return;
    case 'c6dadoRecua':
      M.s('catch', 0.13 * v, 0.76, 0, 0.06, 0, 1300);
      return;
    case 'c6capuz': // o capuz que se inclina""")])
ed(R+'ambience.ts',[("""  caverna?: number; //""","""  passos?: number; // (cap. 6, s13) quanto da sala volta nos passos do jogador: 1/ausente = o de sempre; só os passos, nada mais
  caverna?: number; //""")])
ed(R+'audio.ts',[("""    v.gain.value = verb * (0.6 + 0.8 * this.sizeLevel) * (1 + (this.ambBoost - 1) * 0.8);
    out.connect(v).connect(this.space);
    s.start(now);
  }

  // O 1º ECO""","""    v.gain.value = verb * (0.6 + 0.8 * this.sizeLevel) * (1 + (this.ambBoost - 1) * 0.8) * (this.quartoQ.passos ?? 1);
    out.connect(v).connect(this.space);
    s.start(now);
  }

  // O 1º ECO"""),
("""    if (key === 'lago') return this.vozLago(now);
""","""    if (key === 'lago') return this.vozLago(now);
    if (key === 'ar') return this.vozAr(now);
"""),
("""  // A MÁQUINA DE ESPELHOS DE «SOZINHA»""","""  // e A PERGUNTA DELE A UM PASSO, no ar («Passo Curto», docs/cap6/som.md): o giz do Sofá (`c5gizPonto`), sem parede embaixo: um pouco menos de corpo, e uma mão que não para, nem antes
  // da última marca. Não abre espaço (`duckUntil`): o tema dele entra logo depois
  private arV = { em: -9, n: 0 };
  private vozAr(now: number) {
    const q = this.arV;
    if (now - q.em < 0.12) return;
    if (now - q.em > 1.2) q.n = 0;
    q.em = now;
    const k = q.n++ % 3;
    this.sample('chalk1', [0.2, 0.16, 0.22][k], [0.88, 0.94, 0.8][k], 0, 0.3, 0, 2700, 0.3, [0.075, 0.075, 0.1][k]);
  }
  // A MÁQUINA DE ESPELHOS DE «SOZINHA»""")])
ed('src/story/dialogue.ts',[("voz?: 'longe' | 'volta' | 'lago';","voz?: 'longe' | 'volta' | 'lago' | 'ar';")])
ed(R+'engine/roomctx.ts',[("n === 'lugar4' && (key === 'c5porta' || key === 'c5lajeFecha')","n === 'lugar4' && (key === 'c5porta' || key === 'c5lajeFecha' || key === 'c6lajeFunda')")])
s=open(R+'rooms/c6som.ts',encoding='utf8').read().rstrip('\n')+"""

// (s13, «Nem Ninguém») O SILÊNCIO MAIS FUNDO DO JOGO, mas de um lugar: do ar, um resto que quase não se ouve; e quatro paredes lisas que devolvem o passo do jogador, claro e repetido
export function arDaFolha(): Ambience {
  return {
    size: 0.62,
    quiet: true,
    semMusica: true,
    silencio: () => true,
    quarto: { windTone: 0.02, caverna: 0, dripBase: 0, verbLP: 6800, sizeK: 1.15, nearK: 1.5, shaft: 0.32, shaftT: 0.07, passos: 2.1 },
  };
}
// (s14, «Passo Curto») a mesma pedra, um pouco maior e mais mansa: o passo dele tem de se ouvir como o de alguém, e o giz, de perto
export function arDoLimiar(aqui: () => boolean): Ambience {
  return {
    size: 0.56,
    quiet: true,
    semMusica: true,
    silencio: aqui,
    quarto: { windTone: 0.035, caverna: 0, dripBase: 0, verbLP: 5200, sizeK: 1, nearK: 1.2, shaft: 0.2, shaftT: 0.085, passos: 1.4 },
  };
}
"""
open(R+'rooms/c6som.ts','w',encoding='utf8').write(s)
q='quarto: { windTone: 0, caverna: 0, dripBase: 0 } }'
ed(R+'rooms/c6nemninguem.ts',[("ambience: { size: 0.4, quiet: true, semMusica: true, silencio: () => true, "+q+", // (nada: o que o silêncio tem é do sonoplasta)","ambience: arDaFolha(),"),
("ctx.sfx('gem');","ctx.sfx('lugar4', 'c6folha', V(F.p[0], 0.3, F.p[1]));"),
("ctx.sfx('door', undefined, V(X0, 1.5, SALA.mundo.saida.z));","ctx.sfx('lugar4', 'c6lajeFunda', V(X0, 1.5, SALA.mundo.saida.z));"),
("import { comeca6,","import { arDaFolha } from './c6som';\nimport { comeca6,")])
ed(R+'rooms/c6passocurto.ts',[("ambience: { size: 0.5, quiet: true, semMusica: true, silencio: () => cena.presente(), "+q+",","ambience: arDoLimiar(() => cena.presente()),"),
("import { comeca6,","import { arDoLimiar } from './c6som';\nimport { comeca6,")])
ed(R+'rooms/limiarCena.ts',[("diz({ who: 'escrivao', glyphs: FRASE }, true","diz({ who: 'escrivao', glyphs: FRASE, voz: 'ar' }, true"),
("  const dita = () => {\n","  const dita = () => {\n    som('lugar4', 'c6maoDesce', 1.1, 1);\n"),
("        if (ctx.die.state === 'hand') ctx.dieReact('recua');\n","        if (ctx.die.state === 'hand') ctx.dieReact('recua'), ctx.sfx('lugar4', 'c6dadoRecua');\n"),
("      ctx.dieReact('recua');\n    }\n\n","      ctx.dieReact('recua');\n      ctx.sfx('lugar4', 'c6dadoRecua');\n    }\n\n"),
("if (d < 0.04) quando('encosta');","if (d < 0.04) som('lugar4', 'c6capuz', 1.1, 1), quando('encosta');"),
("if (vira(passa, C.frente, 3) < 0.03 || t > 3) quando('lado');","if (vira(passa, C.frente, 3) < 0.03 || t > 3) som('lugar4', 'c6encosta', 1.1, 1), quando('lado');")])
