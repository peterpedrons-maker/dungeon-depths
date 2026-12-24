R='/home/user/dungeon-depths/apps/sentenca/'
T={}
def ed(f,a,b,n=1):
    s=T.get(f) or open(R+f).read()
    assert s.count(a)==n,(f,s.count(a),a[:90]); T[f]=s.replace(a,b)
M='src/scene/musicConto.ts'; A='src/scene/audio.ts'; C='tools/conto_audio.mjs'; D='docs/cap6/som.md'
ed(M,"canta('clarinet', JM, 0, 0.625, 0.42,","canta('clarinet', JM, 0, ANDA4, 0.42,")
ed(M,"pizz(m, i * 0.625, 0.36,","pizz(m, i * ANDA4, 0.36,")
ed(M,"long('clarinet', 70, 5 * 0.625, 5 * 0.625 + 7,","long('clarinet', 70, 5 * ANDA4, 5 * ANDA4 + 7,")
ed(M,"const NIVEL4 = 1.14;","const ANDA4 = 0.766; // o passo do da manta, contente (`fase`, ui/conto/perguntar6.ts): dois pés por batida\nconst NIVEL4 = 1.14;")
ed(M,"([[70, 0.02, -0.75], [72, 0.24, 0.75]] as const)","([[70, 0, -0.75], [72, 0.1, 0.75]] as const)")
ed(A,"s('put1', 0.13, 1.5, 0.22, 0.25, 0.7, 4600)","s('put1', 0.13, 1.5, 0.1, 0.25, 0.7, 4600)")
ed(A,"juiz('folha', 0.12, 1, 0, 0.3, -0.1, 3800); break;","[0, 0.885, 1.77, 2.66].forEach((t, i) => s('juiz_gente', 0.11 - i * 0.01, 1 + 0.06 * (i % 3), t, 0.3, -0.7 + i * 0.45, 3800, 0.36, JUIZ.folha[0] + 0.4 * (i % 3))); break; // (os saltos dela)")
ed(A,"for (let i = 0; i < 16; i++) s(i % 2 ? 'step_stone_l' : 'step_rubble_r', 0.085 - 0.002 * i, 0.8 + ((i * 5) % 4) * 0.05, (i < 5 ? 0 : i < 10 ? 0.9 : 1.5) + (i % 5) * 0.075, 0.3, (i % 2 ? 1 : -1) * (0.15 + 0.045 * i), 2000);","for (let f = 0; f < 4; f++) for (let i = 0; i < 6; i++) s(i % 2 ? 'step_stone_l' : 'step_rubble_r', 0.085 - 0.017 * f, 0.8 + ((i * 5 + f) % 4) * 0.05, 0.24 + f * 0.5 + (i > 2 ? 0.47 : 0) + (i % 3) * 0.1, 0.3 + 0.08 * f, (i % 2 ? 1 : -1) * (0.15 + 0.1 * i), 2200 - 250 * f);")
ed(A,"for (let i = 0; i < 7; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.085 + 0.012 * i, 1.02, i * 0.625,","for (let i = 0; i < 7; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.055 + 0.012 * i, 1.02, 0.796 + i * 0.383,")
ed(C,"[1.3, 'c4folha'], [3.4, 'c4fio'], [4.2, 'c4atras']","[0.7, 'c4folha'], [3.4, 'c4fio'], [4.45, 'c4atras']")
ed(C,"[[1.4, 'c4recuam'], [3.6, 'c4vem']]","[[1.3, 'c4recuam'], [3.33, 'c4vem']]")
ed(D,"[1.3, 'c4folha'], [3.4, 'c4fio'], [4.2, 'c4atras']","[0.7, 'c4folha'], [3.4, 'c4fio'], [4.45, 'c4atras']")
ed(D,"[[1.4, 'c4recuam'], [3.6, 'c4vem']]","[[1.3, 'c4recuam'], [3.33, 'c4vem']]")
s=T[D]; i=s.index("- Os tempos dos planos 1 a 6, 9 e 11 a 14"); j=s.index("- `c4junta` vem",i)
T[D]=s[:i]+"""- Os tempos são os do desenho (`T1P`…`T14P`, `perguntar*.ts`). **No 10, `c4vem` tem de vir aos 3,33 s:** a frase anda no passo dele (dois pés por batida, 0,766 s) e leva 3,8 s até o
  degrau; os calcanhares a cortam lá, 1,0 s dentro do plano 11. Se um dos dois planos mudar de tempo, refazer.
"""+s[j:]
for f,s in T.items(): open(R+f,'w').write(s)
