B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,prs):
    s=open(B+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('audio.ts',[("    sonsFim7(this.mesa(), id, k, id === 'lancar' ? n : v, (g) => void (g && f.corta.push(g)));","    sonsFim7(this.mesa(), id, k, v, (g) => void (g && f.corta.push(g)), n);")])
s=open(B+'audioFim7.ts').read()
i=s.index("    case 'lancar.parte': // o giz dela no chão"); j=s.index("    case 'lancar.po': // o Contador perde o giz")
k=s.index("    case 'lancar.caderno':"); l=s.index("    case 'lancar.racha':"); m=s.index("  }\n}\n",l)
novo_a="""    case 'lancar.mao': // a mão entra por baixo
      M.t('c4_pano', 0.12 * v, 1.05, 0.1, 0.1, 0.15, 1800, C4_AT.manga[0], 0.7);
      return;
    case 'lancar.mao.fecha': // assenta na palma, e os dedos fecham-se
      M.s('catch', 0.42 * v, 0.82, 0, 0.15, 0.05, 2200);
      M.s('put1', 0.2 * v, 0.8, 0.01, 0.15, 0.05, 1200);
      [0.12, 0.22, 0.31].forEach((t, i) => M.s('catch', 0.08 * v, 0.95 + 0.06 * i, t, 0.12, 0.05, 1600));
      return;
    case 'lancar.mao.lanca':
      M.s('throw1', 0.5 * v, 0.8, 0, 0.35, 0, 2600);
      M.s('gust', 0.2 * v, 1.1, 0.15, 0.5, 0, 1500);
      return;
    case 'lancar.ar.lugar': { // cada lugar que passa: o ar dá a volta. No Juiz, as duas marcas apagam-se; na mureta, o manto perde o peso
      const q = n % 6;
      M.s('gust', 0.17 + 0.012 * q, 1.15 + 0.05 * q, 0, 0.4, q % 2 ? 0.6 : -0.6, 1500);
      if (q > 0 && q < 4) (M.s('book_flip2', 0.12, 0.7 + 0.08 * q, 0.5, 0.5, 0.4, 1900, 0, 0.7), M.s('c2_chain_far', 0.07, 1.1, 0.9, 0.7, -0.4, 1500, 0, 1.2));
      if (q === 4) (M.s('burnout', 0.24, 0.75, 0.9, 0.7, -0.35, 1500), M.s('burnout', 0.24, 0.72, 1.35, 0.7, 0.35, 1500));
      if (q === 5) M.t('c4_pano', 0.26, 0.5, 0.3, 0.5, 0.1, 1500, C4_AT.tunica[0], 1.7);
      return;
    }
    case 'lancar.cai': { // a 1ª deixa é a queda (só o ar); depois, a pancada e os quiques, cada um mais pequeno
      if (!n) return void M.s('gust', 0.3, 1.3, 0, 0.1, 0, 1700, 0.55, 0.6);
      const f = [1, 0.62, 0.42, 0.28, 0.2][Math.min(4, n - 1)];
      M.s(n % 2 ? 'bounce3' : 'bounce1', 0.95 * f, 0.7 + 0.05 * n, 0, 0.55, 0.05 * (n % 2 ? -1 : 1), 3600);
      M.s('put2', 0.6 * f, 0.62, 0, 0.5, 0, 1300);
      M.s('boom', 0.5 * f * f, 0.75, 0, 1, 0, 340);
      if (n === 1) M.s('door_shut', 0.32, 0.55, 0, 0.8, 0, 900);
      return;
    }
    case 'lancar.parte': // o giz dele: bate no chão no mesmo instante, e parte-se em dois
      M.s('chalk2', 0.5 * v, 0.8, 0, 0.35, 0.3, 2900, 0, 0.2);
      M.s('put1', 0.24 * v, 1.35, 0, 0.35, 0.3, 2400);
      toque(M, 1.1 * v, 0.4, 0.2, 1, 0.3);
      toque(M, 0.8 * v, 0.46, 0.42, 0, 0.3);
      toque(M, 0.4 * v, 0.66, 0.44, 2, 0.3);
      return;
    case 'lancar.para': // a última aresta cai: o UM para cima. E o fundo da Casa, que esteve ali o jogo inteiro, já não está
      M.s('bounce1', 0.34 * v, 0.82, 0, 0.3, 0, 2400);
      M.s('put2', 0.26 * v, 0.7, 0, 0.3, 0, 1100);
      return;
    case 'lancar.trinca': { // (a 1ª deixa é o plano) um estalo seco de pedra, no dado; e o mesmo, enorme, na parede. Cada um mais fundo
      if (!n) return;
      const g = n % 2 === 0;
      M.s('casa_risco', 0.3 + 0.05 * n, g ? 0.62 : 1.15, 0, g ? 0.8 : 0.3, g ? 0.2 : 0, g ? 1700 : 3000);
      M.s('c4_pedra', 0.26 + 0.05 * n, g ? 0.55 : 1.25, 0.02, g ? 0.8 : 0.3, g ? -0.2 : 0, g ? 1400 : 2600);
      if (g) M.s('boom', 0.26 + 0.04 * n, 0.8, 0.02, 1, 0, 300);
      po(M, g ? 1.3 : 0.7, 0.15, g ? 1.4 : 0.6, 0, g ? 8 : 4);
      return;
    }
    case 'lancar.cairdado': // o companheiro cai da casa dele, inteiro, e vem parar ao pé
      ([[0, 0.5, 'bounce3'], [0.24, 0.3, 'bounce1'], [0.41, 0.18, 'bounce2'], [0.52, 0.1, 'bounce1']] as [number, number, string][]).forEach(([t, g, q], i) => M.s(q, g * v, 1.12 + 0.05 * i, t, 0.3, -0.15 + 0.03 * i, 3400));
      return;
    case 'lancar.racha': // o dado das gemas abre-se: pedra, e vinte e um vidros pequenos
      M.s('c4_viga', 0.34 * v, 0.8, 0, 0.5, 0, 1700);
      M.s('c4_pedra', 0.5 * v, 0.8, 0.02, 0.5, 0, 2000);
      M.s('boom', 0.44 * v, 0.75, 0.02, 1, 0, 320);
      [0.05, 0.13, 0.2, 0.31, 0.45, 0.62, 0.84].forEach((t, i) => M.s(i % 2 ? 'gem1' : 'gem2', (0.13 - 0.012 * i) * v, 0.9 + 0.08 * ((i * 3) % 5), t, 0.6, -0.4 + 0.13 * i, 3800));
      po(M, 1.4 * v, 0.2, 1.6, 0, 9);
      return;
    case 'lancar.parede': { // uma parede da Casa inteira cai para fora: o gemido, e a pancada na erva (sem sala nenhuma a devolvê-la: cada uma mais ao ar livre)
      const q = Math.min(2, n);
      const verb = 0.7 - 0.28 * q;
      const lados = q === 1 ? [-0.6, 0.6] : [0];
      lados.forEach((p, i) => {
        const t = @@CAI@@ + 0.16 * i;
        const f = lados.length > 1 ? 0.75 : 1;
        M.t('heavy_drag', 0.2 * f, 0.55, 0.1 * i, verb, p, 700, 0, t);
        M.s('c4_viga', 0.26 * f, 0.6, 0.05 + 0.1 * i, verb, p, 1300);
        M.s('door_shut', 0.62 * f, 0.46, t, verb, p, 1200);
        M.s('boom', 0.66 * f, 0.62, t, 1 - 0.3 * q, p * 0.5, 360);
        M.s('stone_fall', 0.34 * f, 0.7, t + 0.05, verb, p, 1700);
        M.s('gust', (0.2 + 0.05 * q) * f, 0.9, t, 0.2, p, 2000); // (e o ar de fora, que entra)
      });
      if (q === 2) M.s('door_shut', 0.5, 0.38, @@CAI@@ + 0.35, 0.2, 0, 900); // (com o teto)
      return;
    }
    case 'lancar.fora': // a manhã: vento na erva, e o primeiro pássaro
      if (n) return;
      M.s('gust', 0.2, 0.9, 0.2, 0, -0.35, 2600);
      M.s('gust', 0.16, 1.05, 4.4, 0, 0.35, 2600);
      passaros(M, 2.6, 0.7, 1, 0.45);
      return;
    case 'lancar.folha':
      M.t('c5_folha', 0.12 * v, 1, 1.2, 0.03, 0.1, 3000, 0.4, 1.3);
      M.s('gust', 0.16 * v, 0.95, 3.2, 0, 0.3, 2600);
      passaros(M, 6.3, 0.6 * v, 0.94, -0.5);
      passaros(M, 13, 0.5 * v, 1.05, 0.3);
      return;
"""
dobra=s[k:l]
s=s[:i]+dobra+novo_a+s[m:]
a="export function sonsFim7(M: Mesa, id: Fim7, k: string, v: number, solta: Solta) {"
assert s.count(a)==1
s=s.replace(a,"// `n` = a quantas vezes já veio esta deixa (0, 1, 2...): no secreto, 'cai', 'trinca', 'parede' e 'ar.lugar' repetem-se (o que elas trazem em `v` é só um número de ordem)\n"+a.replace("solta: Solta)","solta: Solta, n = 0)"))
import re
p=s.index("  lancar: { comeca:"); q=s.index("\n",p)
s=s[:p]+"""  lancar: {
    comeca: { ...PAREDE, quarto: Q(0.8) }, caderno: { ...base, size: 0.5, quarto: Q(1) }, mao: { ...PAREDE, quarto: Q(1) }, ar: { ...base, wind: 0.32, size: 0.9, quarto: Q(0.8) }, cai: { ...base, wind: 0, size: 0.75, quarto: Q(0.6) },
    cala: NADA, para: NADA, trinca: { ...base, size: 0.8, quarto: Q(0) }, abre: { ...base, wind: 0.2, size: 0.5, quarto: Q(0) }, fora: FORA, folha: FORA, pula: FORA,
  },"""+s[q:]
s=s.replace("// Três regras: em REPETIR o Juiz não faz som nenhum, e o dado que rola é cortado antes de parar; no SECRETO não há música até ao branco, e o fundo da Casa (que esteve no jogo inteiro)\n// ouve-se enfim, muda de altura quando ela racha, desce a cada batida, e acaba quando ela pára.","// Três regras: em REPETIR o Juiz não faz som nenhum, e o dado que rola é cortado antes de parar; no SECRETO não há música até ele arremessar, e o fundo da Casa (que esteve no jogo inteiro)\n// ouve-se enfim, sobe quando o dado vai no ar, desce a cada pancada, e acaba quando o dado pára com o UM para cima.")
s=s.replace("// O FUNDO DA CASA, no secreto (Hz): começa como sempre esteve; sobe quando ela racha; e cada batida deixa-o mais abaixo, até acabar","// O FUNDO DA CASA, no secreto (Hz): começa como sempre esteve; sobe quando o dado vai no ar; e cada pancada deixa-o mais abaixo, até ele parar com o UM para cima")
s=s.replace('@@CAI@@','CAI7')
a="type Solta = "; s=s.replace(a,"const CAI7 = 0.9; // (s) quanto uma parede leva a cair, do gemido à pancada (finais/lancar.ts)\n"+a)
open(B+'audioFim7.ts','w').write(s)
