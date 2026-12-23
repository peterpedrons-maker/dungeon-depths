# ── 22ª leva: O CAPÍTULO 5, O DESLIZAR (docs/cap5/som.md): nada novo para baixar (rubberduck, qubodup, bart, bmaczero, themightyglider, ceoxblackj) ──
# O DADO DESLIZANDO (c5_desliza.mp3, laço de 5 s): pedra lisa num filme de água. NADA RASPADO: nenhum arrasto entra aqui. O corpo é a bola de boliche na
# pista encerada, nivelada até só sobrar o deslizar; por cima, água corrente em quatro velocidades, sem borbulho (as camadas se alisam uma à outra)
if want('c5_desliza'):
    L, X = 5.0, 0.8
    n = int((L + X) * SR)
    agua = np.zeros(n, dtype=np.float32)
    for i, r, sh in ((2, 1.25, 0), (1, 1.4, 1.9), (3, 1.55, 3.1), (2, 1.8, 4.6)):
        q = level(rmsn(rd(C2 + f'/sfx100v2_loop_water_0{i}.ogg', 0, None, rate(r, 'highpass=f=420,lowpass=f=3400,lowpass=f=4200'))), 0.12, 0.9)
        agua += np.roll(np.resize(xcat([q, q], 0.4), n), int(sh * SR))
    b = level(rd(SFX['roll'][0], 0.3, 3.4, rate(1.5, 'highpass=f=130,highpass=f=110,lowpass=f=620')), 0.1, 0.95)
    corpo = np.resize(xcat([rmsn(b), rmsn(b[::-1]), rmsn(b)], 0.3), n)
    wr(loop(level(mix((rmsn(agua), 0, -3), (rmsn(corpo), 0, -4))[:n], 0.15, 0.8), L, X), 'c5_desliza', peak=-5, br='48k')
# O DADO E O CHÃO (c5_dado.mp3, três partes). 0: ele ASSENTA numa peça (pedrinha em pedra molhada, com o filme de água por baixo); 0,5: PARA (só o toque,
# mais macio, e a água que o alcança); 1,0: o empurrão que NÃO SAI (o dado treme no lugar: dois toques surdos, presos)
if want('c5_dado'):
    toque = lambda r, lp, L: fade(atk(rd(C2 + '/sfx100v2_stones_01.ogg', af=rate(r, f'highpass=f=130,lowpass=f={lp}'))), 0, 0.12)[:int(L * SR)]
    oco = lambda r, lp, L: fade(atk(rd(C1 + '/slam_04.ogg', af=rate(r, f'highpass=f=80,lowpass=f={lp}'))), 0, 0.08)[:int(L * SR)]
    filme = lambda i, r: fade(trim(rd(f'{C2}/sfx100v2_footstep_wet_0{i}.ogg', af=rate(r, 'highpass=f=700,lowpass=f=5200'))), 0.02, 0.15)[:int(0.3 * SR)]
    p1 = [(nrm(toque(0.62, 3600, 0.3)), 0, -2), (nrm(oco(1.25, 1500, 0.2)), 0, -3), (nrm(filme(3, 1.1)), 0.015, -13)]
    p2 = [(nrm(toque(0.8, 2600, 0.2)), 0.5, -9), (nrm(oco(1.5, 1100, 0.14)), 0.5, -7), (nrm(filme(2, 1.0)), 0.5, -13)]
    p3 = [(nrm(oco(0.95, 620, 0.16)), 1.0, -3), (nrm(oco(0.88, 520, 0.16)), 1.13, -8), (nrm(toque(0.45, 900, 0.14)), 1.0, -12)]
    wr(at([(fade(q, 0, 0.05), t, g) for q, t, g in p1 + p2 + p3], 1.4), 'c5_dado')
# A LUZ CHEGA (c5_chega.mp3, duas partes). 0: numa PEÇA: o toque claro de pedra e o vidro (afinado em Lá 6 pela velocidade), seco e curto; o motor põe a nota
# por cima. 0,5: num MARCO: uma gota só, pequena
if want('c5_chega'):
    v = fade(atk(rd(C1 + '/glass_02.ogg', af=rate(1760 / 2274, 'highpass=f=500,lowpass=f=5200'))), 0, 0.25)[:int(0.38 * SR)]
    t = fade(atk(rd(C2 + '/sfx100v2_stones_01.ogg', af=rate(0.7, 'highpass=f=260,lowpass=f=4200'))), 0, 0.06)[:int(0.12 * SR)]
    g = fade(trim(rd(p('water drops.mp3'), 10.42, 0.5, rate(1.35, 'highpass=f=500,lowpass=f=5200')), -40), 0.002, 0.15)[:int(0.24 * SR)]
    wr(at([(nrm(v), 0, -2), (nrm(t), 0, -3), (nrm(g), 0.5, -3)], 0.8), 'c5_chega')
# O RASTRO SE APAGA (c5_apaga.mp3, 0,8 s, o tempo do desenho): o filme de água se fecha por cima da luz: claro no começo, só o grave no fim
if want('c5_apaga'):
    n = int(0.8 * SR)
    k = np.linspace(0, 1, n)
    q = lambda f: rmsn(rd(C2 + '/sfx100v2_loop_water_02.ogg', 1.0, 1.4, rate(1.5, f)))[:n]
    x = q('highpass=f=1600,lowpass=f=6000') * (1 - k) ** 3 * 0.8 + q('highpass=f=450,lowpass=f=1500') * np.sin(np.pi * k ** 0.6) * (1 - k) ** 0.8
    v = fade(atk(rd(C1 + '/glass_02.ogg', af=rate(0.42, 'highpass=f=300,lowpass=f=2400'))), 0.02, 0.4)[:n]
    wr(fade(mix((rmsn(x), 0, 0), (nrm(v), 0, -2))[:n], 0.03, 0.25), 'c5_apaga', peak=-4)
# A ALAVANCA DE FERRO (c5_alavanca.mp3, ~0,95 s; o braço leva 0,35 s): a lingueta solta, o braço cai no eixo (um gemido curto, grave) e TRAVA embaixo:
# ferro grosso, com o peso da base de pedra
if want('c5_alavanca'):
    solta = fade(atk(rd(MB('lightclunk2'), af=rate(0.85, 'highpass=f=150,lowpass=f=4500'))), 0, 0.08)[:int(0.16 * SR)]
    cai = fade(rd(p('iron_door_0.ogg'), 0.2, 0.36, rate(1.0, 'highpass=f=130,lowpass=f=1300')), 0.12, 0.08)
    trava = fade(atk(rd(MB('clank1'), af=rate(0.55, 'highpass=f=140,lowpass=f=3600'))), 0, 0.3)[:int(0.55 * SR)]
    dente = fade(atk(rd(MB('lightclunk1'), af=rate(0.75, 'highpass=f=150,lowpass=f=4000'))), 0, 0.1)[:int(0.22 * SR)]
    peso = fade(atk(rd(p('boulder_drop.ogg'), af=rate(1.3, 'lowpass=f=480'))), 0, 0.14)[:int(0.28 * SR)]
    wr(at([(nrm(solta), 0, -8), (nrm(cai), 0.03, -13), (nrm(trava), 0.35, -3), (nrm(dente), 0.35, -4), (nrm(peso), 0.35, -6)], 0.95), 'c5_alavanca')
# A PEDRA PENDURADA SOBE (c5_pedra.mp3, ~2,3 s; a sala a ergue em 1,6 s, no mesmo passo): a corrente pega o peso, a pedra descola do chão molhado (a água
# solta e pinga dela), a corrente anda devagar, e aos 1,6 s para: o elo morde e a pedra balança uma vez
if want('c5_pedra'):
    corre = level(active(rd(win(9), 0.2, 2.4, rate(0.75, 'highpass=f=130,lowpass=f=4200'))), 0.2, 0.7)[:int(1.6 * SR)]
    pega = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.6, 'highpass=f=90,lowpass=f=2600'))), 0, 0.2)[:int(0.4 * SR)]
    solta = fade(trim(rd(C1 + '/splash_01.ogg', af=rate(0.7, 'highpass=f=250,lowpass=f=3000'))), 0.02, 0.4)[:int(0.7 * SR)]
    peso = level(rd(SFX['roll'][0], 0.4, 1.6, rate(0.8, 'highpass=f=45,lowpass=f=300')), 0.15, 0.8)[:int(1.6 * SR)]
    gota = lambda t, r: fade(trim(rd(p('water drops.mp3'), t - 0.03, 0.5, rate(r, 'highpass=f=400,lowpass=f=5200')), -40), 0.003, 0.2)[:int(0.35 * SR)]
    morde = fade(atk(rd(MB('clank1'), af=rate(0.6, 'highpass=f=130,lowpass=f=3000'))), 0, 0.3)[:int(0.5 * SR)]
    baque = fade(atk(rd(p('boulder_drop.ogg'), af='highpass=f=45,lowpass=f=700')), 0, 0.2)[:int(0.4 * SR)]
    wr(at([(nrm(pega), 0, -5), (nrm(solta), 0.05, -10), (fade(nrm(corre), 0.05, 0.08), 0.04, -7), (fade(nrm(peso), 0.1, 0.1), 0.02, -8),
           (nrm(gota(21.78, 1.0)), 0.62, -11), (nrm(gota(28.49, 1.15)), 1.02, -14), (nrm(gota(10.45, 1.1)), 1.9, -15),
           (nrm(morde), 1.6, -4), (nrm(baque), 1.6, -5)], 2.35), 'c5_pedra')

