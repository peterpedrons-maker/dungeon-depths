R='/home/user/dungeon-depths/apps/sentenca/'
T={}
def ed(f,a,b,n=1):
    s=T.get(f) or open(R+f).read()
    assert s.count(a)==n,(f,s.count(a),a[:90]); T[f]=s.replace(a,b)
M='src/scene/musicConto.ts'; A='src/scene/audio.ts'; C='tools/conto_audio.mjs'
ed(M,"const PE4 = 0.625; // o pé dela, batendo: o plano 1 são oito batidas","const PE4 = 0.6684; // o pé dela, batendo (`bate`, ui/conto/perguntar4.ts: 2π/9,4): ele cai no contratempo da frase")
ed(M,"    // o dado rola: a nota não sai do lugar;","""    // o livro escorrega por baixo da roupa (o fagote, de meio em meio tom), e um jeito de anca o põe no lugar (0,7 s depois)
    case 'c4escapa':
      [57, 56, 55, 54].forEach((m, i) => fag(m, 0.08 + i * 0.13, 0.3 - i * 0.02, 0.06));
      fag(57, 0.7, 0.42, 0.07);
      pizz(57, 0.7, 0.5, -0.1, 0.4);
      return soma;
    // o dado rola: a nota não sai do lugar;""")
ed(M,"[0, 0.08, 0.17, 0.27, 0.39, 0.53, 0.7, 0.92].forEach((t, i) => harpa(","[0, 0.07, 0.15, 0.24, 0.35, 0.48, 0.63, 0.8].forEach((t, i) => harpa(")
ed(M,"for (let k = 0; k < 11; k++) timp(40, k * 0.105,","for (let k = 0; k < 9; k++) timp(40, k * 0.1,")
i=T[M].index("      fag(52, 0.42, 0.4, 0.08);"); j=T[M].index("      return { notas: out, solta: 0.04 };",i)
T[M]=T[M][:i]+"""      fag(52, 0.2, 0.4, 0.06);
      fag(45, 0.37, 0.46, 0.2);
      pizz(45, 0.37, 0.5, 0, 0.45);
      const p = 0.34;
      const t = 1.05;
      canta('flute', [[76, 1], [73, 1], [74, 2 / 3], [73, 1 / 3], [71, 1], [69, 2]], t, p, 0.27, { pan: 0.25, solto: 0.05, verb: 0.5 });
      canta('clarinet', [[73, 1], [69, 1], [71, 2 / 3], [69, 1 / 3], [68, 1], [64, 2]], t, p, 0.22, { pan: -0.25, solto: 0.05, verb: 0.5 });
      chao(t, 45, 52, [61, 64], 0.85, p);
      chao(t + 2 * p, 38, 40, [62, 68], 0.85, p);
      const f = t + 4 * p;
      [45, 57].forEach((m) => pizz(m, f, 0.55, 0, 0.5));
      fag(45, f, 0.38, 0.25);
      [57, 61, 64, 69].forEach((m, i) => harpa(m, f + i * 0.03, 0.22, -0.1 + i * 0.1, 1.2));
"""+T[M][j:]
ed(M,"canta('clarinet', JM, 0, b, 0.42,","canta('clarinet', JM, 0, 0.625, 0.42,")
ed(M,"pizz(m, i * b, 0.36,","pizz(m, i * 0.625, 0.36,")
ed(M,"long('clarinet', 70, 5 * b, 5 * b + 7,","long('clarinet', 70, 5 * 0.625, 5 * 0.625 + 7,")
ed(A,"      // a rua, e o pé dela, na batida: nos contratempos da frase; quando ela para no degrau, dobra (3,75 s em diante)\n","      // a rua, e o pé dela, no contratempo da frase, até ela se inclinar para a barriga dele\n")
ed(A,"[0.625, 1.875, 3.125, 3.75, 4.0625, 4.375, 4.6875].forEach((t, i) => s('step_stone_l', i < 3 ? 0.13 : 0.15 + 0.02 * (i - 3), 1.12, t, 0.12, 0.35, 2600));","[0.334, 1.003, 1.671, 2.34, 3.008].forEach((t, i) => s('step_stone_l', i < 4 ? 0.13 + 0.012 * i : 0.07, 1.12, t, 0.12, 0.35, 2600));")
ed(A,"      case 'c4rola': s('roll', 0.18, 1.15, 0, 0.15, 0.25, 4600, 1.1); [0.05, 0.22, 0.46, 0.8]","      case 'c4escapa': s('swap1', 0.06, 1.1, 0.05, 0.12, -0.15, 2600); s('swap2', 0.11, 0.9, 0.7, 0.12, -0.15, 2400); s('put2', 0.09, 0.7, 0.71, 0.12, -0.15, 1200); break;\n      case 'c4rola': s('roll', 0.18, 1.15, 0, 0.15, 0.25, 4600, 0.85); [0, 0.185, 0.405, 0.78]")
ed(A,"juiz('ele', 0.12, 1, 0.62,","juiz('ele', 0.12, 1, 0.32,")
ed(A,"s('book_flip2', 0.17, 1, 0.42,","s('book_flip2', 0.17, 1, 0.5,")
ed(A,"0.07 - i * 0.012, 1, 0.55 + i * 0.36,","0.07 - i * 0.012, 1, 0.25 + i * 0.33,")
ed(A,"case 'c4po': [0, 0.16, 0.34, 0.55, 0.8, 1.1].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.1 - i * 0.013, 1.6 + (i % 3) * 0.2, t,","case 'c4po': [0, 0.14, 0.3, 0.48, 0.7, 0.98].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.1 - i * 0.013, 1.6 + (i % 3) * 0.2, 1.05 + t,")
ed(A,"s('swap2', 0.1, 0.95, 0.6, 0.15, 0.05, 3200)","s('swap2', 0.1, 0.95, 1.13, 0.15, 0.05, 3200)")
for a,b in (("[5.0, 0, [[0, 'c4rua']]]","[5.0, 0, [[0, 'c4rua'], [1.45, 'c4escapa']]]"),
 ("[[1.2, 'c4livro'], [1.9, 'c4ri'], [3.0, 'c4leem']]","[[1.62, 'c4livro'], [2.05, 'c4ri'], [3.05, 'c4leem']]"),
 ("[2.0, 'c4glifo'], [2.35, 'c4glifo'], [2.7, 'c4glifo'], [3.2, 'c4glifo']","[1.5, 'c4glifo'], [1.8, 'c4glifo'], [2.15, 'c4glifo'], [3.34, 'c4glifo']"),
 ("[[1.2, 'c4pousa']]","[[1.0, 'c4pousa']]"),
 ("[[0.6, 'c4po'], [2.0, 'c4manta'], [3.0, 'c4alivio'], [3.7, 'c4vao']]","[[0.55, 'c4po'], [2.42, 'c4manta'], [2.85, 'c4alivio'], [3.35, 'c4vao']]"),
 ("[[0.4, 'c4dobra'], [2.4, 'c4olha'], [3.2, 'c4foge']","[[0.62, 'c4dobra'], [2.4, 'c4olha'], [2.95, 'c4foge']")): ed(C,a,b)
for f,s in T.items(): open(R+f,'w').write(s)
