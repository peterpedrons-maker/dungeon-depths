f='tools/build_audio.py'; s=open(f).read()
N='''# ── 26ª leva: «FERRO-VELHO» E «ÁGUA PARADA» (capítulo 5, salas 5 e 6; docs/cap5/som.md): nada novo para baixar (rubberduck, bart, bmaczero, blacklodgegames, qubodup,
# Kenney) ──
ML = lambda n: p('x', 'metal27', '27-Metal-Audio-Samples-blacklodgegames.com', f'{n}_44k_32bit_stereo.wav')
# A MÁQUINA (c5_ferro.mp3, quatro partes). 0: a TECLA de ferro desce e assenta na mola; 0,3: ela SOBE, solta; 0,55: a CALHA ANDA (1,9 s, o tempo da sala): solta-se
# com um tranco, a corrente corre devagar, depressa, devagar, e por cima a catraca da manivela, duas voltas de sete dentes; 2,5: ela ASSENTA nos ganchos, com os
# elos que ainda se mexem e a ferrugem que cai
if want('c5_ferro'):
    tq = lambda n, r, f, L, fo=0.08: fade(atk(rd(MB(n), af=rate(r, f))), 0, fo)[:int(L * SR)]
    mola = fade(atk(rd(C1 + '/switch_01.ogg', af=rate(0.62, 'highpass=f=160,lowpass=f=2600'))), 0, 0.08)[:int(0.2 * SR)]
    corpo = fade(atk(rd(ML('dull_metal_collision_04'), af=rate(0.9, 'highpass=f=130,lowpass=f=2400'))), 0, 0.08)[:int(0.18 * SR)]
    T = [(nrm(mola), 0, -5), (nrm(corpo), 0.012, -8), (nrm(tq('lightclunk1', 0.9, 'highpass=f=300,lowpass=f=4800', 0.1)), 0, -9)]
    U = [(nrm(tq('lightclunk1', 1.25, 'highpass=f=350,lowpass=f=4600', 0.12)), 0.3, -11), (nrm(mola)[:int(0.1 * SR)], 0.315, -16)]
    A = 1.9
    k = np.linspace(0, 1, 400)
    volta = lambda q: float(np.interp(q, k * k * (3 - 2 * k), k))  # (quando a manivela, que gira devagar, depressa, devagar, passa pela fração q das voltas)
    solta = fade(atk(rd(WM + '/metal_sheet_05.ogg', af=rate(0.55, 'highpass=f=110,lowpass=f=2200'))), 0, 0.2)[:int(0.4 * SR)]
    puxa = fade(atk(rd(WM + '/metal_hit_03.ogg', af=rate(0.52, 'highpass=f=100,lowpass=f=1800'))), 0, 0.2)[:int(0.35 * SR)]
    elos = level(rmsn(active(rd(win(7), 0, None, 'highpass=f=170,lowpass=f=4800'))), 0.12, 0.7)
    m = int(0.62 * SR)
    corre = xcat([vary(elos[:m], 0.62, 1.25)[:int(0.56 * SR)], vary(elos[m:2 * m], 1.25, 0.6)[:int(0.56 * SR)]], 0.04)
    corre = shape(corre, [(0, 0), (0.12, 0.35), (0.5, 1), (0.8, 0.55), (1.0, 0.12), (1.08, 0)])
    C = [(nrm(solta), 0.55, -6), (nrm(puxa), 0.56, -8), (nrm(corre), 0.55 + 0.36, -6)]
    for i in range(14):
        C.append((nrm(tq('lightclunk1', 1.45 + 0.06 * (i % 2), 'highpass=f=700,lowpass=f=5200', 0.05, 0.03)), 0.55 + A * volta((i + 0.5) / 14), -17 - 2 * (i % 2)))
    vem = fade(atk(rd(ML('dull_metal_collision_01'), af=rate(0.8, 'highpass=f=120,lowpass=f=1800'))), 0, 0.1)[:int(0.2 * SR)]
    C.append((nrm(vem), 0.55 + 1.5, -15))
    bate = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.78, 'highpass=f=80,lowpass=f=2600'))), 0, 0.2)[:int(0.5 * SR)]
    chapa = fade(atk(rd(C1 + '/metal_05.ogg', af=rate(0.62, 'highpass=f=120,lowpass=f=2600'))), 0, 0.35)[:int(0.62 * SR)]
    treme = fade(trim(rd(MB('rattle1'), af=rate(0.72, 'highpass=f=300,lowpass=f=3800')), -26), 0.01, 0.25)[:int(0.5 * SR)]
    pof = fade(trim(rd(f'{BF}/bfh1_rock_falling_07.ogg', af=rate(1.5, 'highpass=f=1500,lowpass=f=6000'))), 0.03, 0.25)[:int(0.45 * SR)]
    S = [(nrm(bate), 2.5, -3), (nrm(chapa), 2.5, -6), (nrm(treme), 2.55, -13), (nrm(pof), 2.62, -21)]
    wr(at(T + U + C + S, 3.2), 'c5_ferro')
# A BOLA DE FERRO (c5_bola.mp3, seis partes; o motor muda a altura com o tamanho). 0: na CHAPA (e um segundo toque, o quique do desenho); 0,55: na GRADE (as barras
# soltas, mais secas); 1,0: UMA BARRA que passa por baixo dela; 1,1: na TAÇA vazada, que balança e a segura; 1,85: no ARO de uma taça que não é a dela; 2,2: na SUCATA
if want('c5_bola'):
    f = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    ch = f(ML('dull_metal_collision_11'), 0.72, 110, 3400, 0.5, 0.3)
    fo = f(WM + '/metal_sheet_02.ogg', 0.6, 130, 3000, 0.4, 0.2)
    bo = f(ML('dull_metal_collision_06'), 0.85, 100, 2600, 0.2, 0.1)
    X1 = np.tanh(1.8 * nrm(mix((nrm(ch), 0, -2), (nrm(fo), 0, -6), (nrm(bo), 0, -4), (nrm(ch)[:int(0.25 * SR)], 0.24, -13))))
    gr = f(ML('dull_metal_collision_08'), 0.62, 220, 4200, 0.36, 0.2)
    g2 = f(C1 + '/metal_02.ogg', 0.6, 300, 4200, 0.3, 0.15)
    X2 = np.tanh(1.6 * nrm(mix((nrm(gr), 0, -2), (nrm(g2), 0.004, -8), (nrm(bo), 0, -7), (nrm(gr)[:int(0.15 * SR)], 0.24, -14))))
    ba = f(ML('dull_metal_collision_09'), 1.05, 400, 3600, 0.08, 0.05)
    ta = f(K + '/metalPot3.ogg', 0.72, 150, 3600, 0.6, 0.35)
    po = f(C1 + '/metal_10.ogg', 0.8, 120, 2600, 0.55, 0.3)
    X4 = mix((nrm(po), 0, -2), (nrm(ta), 0, -7), (nrm(bo), 0, -5), (nrm(gr)[:int(0.2 * SR)], 0.13, -12), (nrm(gr)[:int(0.18 * SR)], 0.22, -17))
    ar = f(ML('dull_metal_collision_07'), 0.95, 220, 3600, 0.32, 0.2)
    q1 = fade(trim(rd(f'{BF}/bfh1_metal_falling_02.ogg', af=rate(0.72, 'highpass=f=130,lowpass=f=3600')), -20), 0, 0.3)[:int(0.8 * SR)]
    q2 = f(C1 + '/metal_07.ogg', 0.95, 100, 2200, 0.4, 0.2)
    X6 = np.tanh(1.6 * nrm(mix((nrm(q1), 0, -3), (nrm(q2), 0, -4), (nrm(fo), 0.09, -11))))
    wr(at([(cut(X1, 0.5, 0.15), 0, -1), (cut(X2, 0.4, 0.12), 0.55, -2), (nrm(ba), 1.0, -5), (cut(nrm(X4), 0.7, 0.25), 1.1, -2), (nrm(ar), 1.85, -4), (cut(X6, 0.8, 0.3), 2.2, -1)], 3.0), 'c5_bola')
# A BOLA CORRENDO NA CALHA (c5_rola.mp3, laço de 2,2 s): a bola de boliche de qubodup, ouvida pelo corpo de uma chapa de ferro (a pancada curta de uma chapa, do
# rubberduck, serve de caixa: convolução de duas gravações). Rola, não raspa
if want('c5_rola'):
    b = level(rd(SFX['roll'][0], 0.3, 3.4, rate(1.25, 'highpass=f=90,lowpass=f=1800')), 0.08, 0.9)
    cx = rd(WM + '/metal_sheet_05.ogg', 0, 0.22, rate(0.7, 'highpass=f=140,lowpass=f=2400'))
    n = len(b) + len(cx)
    y = np.fft.irfft(np.fft.rfft(b, n) * np.fft.rfft(cx, n), n).astype(np.float32)[:len(b)]
    y = mix((rmsn(y), 0, 0), (rmsn(b), 0, -7))
    wr(loop(level(y, 0.08, 0.85)[int(0.1 * SR):], 2.2, 0.35), 'c5_rola', peak=-4, br='48k')
# A FOLHA DELA NA PEDRA (c5_folha.mp3, duas partes, nos tempos da cena: notaCena.ts, `desce`). 0: ela CAI da mão (0,8 s: duas voltas no ar) e escorrega 3,6 s dando uma
# volta e meia, perdendo a força. NADA RASPA: não há arrasto, só um canto de papel que toca a pedra a cada quarto de volta, cada vez mais espaçado, e o ar embaixo dela.
# 4,45: ela PARA (o papel que se deita)
if want('c5_folha'):
    pap = lambda n, t, L, r, lp: rd(C1 + f'/paper_0{n}.ogg', t, L, rate(r, f'highpass=f=500,lowpass=f={lp}'))
    ar = level(rd(C2 + '/sfx100v2_air_03.ogg', 0, None, rate(0.5, 'highpass=f=250,lowpass=f=1500')), 0.1, 0.8)
    ar = np.resize(xcat([rmsn(ar), rmsn(ar[::-1])], 0.15), int(4.4 * SR))
    Q = [(shape(nrm(pap(4, 0.08, 0.34, 0.8, 3800))[:int(0.4 * SR)], [(0, 0), (0.1, 1), (0.24, 0.5), (0.4, 0)]), 0.02, -9),
         (shape(nrm(pap(1, 0.1, 0.34, 0.75, 3400))[:int(0.42 * SR)], [(0, 0), (0.14, 1), (0.28, 0.5), (0.42, 0)]), 0.36, -7),
         (shape(nrm(ar), [(0, 0), (0.5, 0.5), (0.95, 1), (1.8, 0.5), (3.0, 0.14), (4.1, 0)]), 0, -19)]
    canto = lambda i, r: fade(atk(rd(C1 + f'/paper_0{(2, 4, 1)[i % 3]}.ogg', af=rate(r, 'highpass=f=350,lowpass=f=4200')), 0.02), 0.008, 0.09)[:int(0.16 * SR)]
    deita = lambda r, lp: fade(atk(rd(K + '/bookPlace3.ogg', af=rate(r, f'highpass=f=260,lowpass=f={lp}')), 0.01), 0, 0.07)[:int(0.12 * SR)]
    Q += [(nrm(deita(1.5, 2600)), 0.8, -9), (nrm(canto(0, 0.85)), 0.8, -4)]
    for i in range(1, 6):
        Q.append((nrm(canto(i, 0.92 - 0.04 * (i % 2))), 0.8 + 3.6 * (1 - (1 - i / 6) ** (1 / 2.4)), -6 - 1.6 * i))
    F = [(nrm(canto(1, 0.7)), 4.45, -8), (nrm(deita(1.35, 1900)), 4.47, -13)]
    wr(at(Q + F, 4.8), 'c5_folha', br='48k')

'''
M='# instrumentos reais: uma nota a cada 3 semitons'
assert s.count(M)==1 and '26ª leva' not in s
open(f,'w').write(s.replace(M,N+M))
