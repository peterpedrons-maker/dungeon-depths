# ── 25ª leva: A 3ª HISTÓRIA DO CONTADOR («Balde de Água Fria», docs/cap5/som.md): água de verdade num balde (Peludo; rubberduck), quem dorme (mikeask), e os
# pacotes de antes ──
AG = p('x', 'water-splash-slime-sfx')
# O QUARTO (baldes_quarto.mp3, três partes). 0: QUEM DORME (2,5 s): puxa o ar, solta, puxa outra vez (e o baque corta ali: ele segura o ar); 2,7: o JARRO TREME
# na prateleira (1,1 s): a louça em toques miúdos, quatorze por segundo, cada vez mais fracos (o balanço do desenho); 4,0: UMA PORTA de madeira que se abre
# (0,5 s): a tranca salta e a folha bate no batente, sem ranger
if want('baldes_quarto'):
    res = lambda t, L, r, lp: fade(rd(p('breathing_tired.wav'), t, L, rate(r, f'highpass=f=330,highpass=f=330,lowpass=f={lp}')), 0.22, 0.3)
    dorme = [(rmsn(res(0.12, 0.5, 0.7, 2600)), 0.02, -15), (rmsn(res(1.25, 0.62, 0.6, 1500)), 0.85, -18), (rmsn(res(0.12, 0.42, 0.7, 2600)), 2.02, -14)]
    lou = [nrm(fade(atk(rd(C1 + f'/dishes_0{n}.ogg', af=rate(r, 'highpass=f=350,lowpass=f=4200'))), 0, 0.03)[:int(0.06 * SR)]) for n, r in ((4, 0.8), (2, 0.72), (4, 0.9), (3, 0.75))]
    treme = [(lou[(i * 3) % 4], 2.7 + 0.0714 * i + 0.012 * ((i * 5) % 3 - 1), -8 - 1.35 * i - 3 * (i % 2)) for i in range(15)]
    tr = nrm(fade(atk(rd(K + '/metalLatch.ogg', af=rate(0.7, 'highpass=f=200,lowpass=f=3600'))), 0, 0.05)[:int(0.12 * SR)])
    fo = nrm(fade(atk(rd(K + '/doorOpen_1.ogg', af=rate(0.85, 'highpass=f=70,lowpass=f=2400'))), 0, 0.12)[:int(0.3 * SR)])
    ba = nrm(fade(atk(rd(WM + '/wood_hit_05.ogg', af=rate(0.7, 'highpass=f=70,lowpass=f=1800'))), 0, 0.14)[:int(0.3 * SR)])
    wr(at([(nrm(mix(*dorme)), 0, -5)] + treme + [(tr, 4.0, -13), (fo, 4.05, -5), (ba, 4.17, -4)], 4.55), 'baldes_quarto')
# O BALDE (baldes_agua.mp3, cinco partes). 0: ele ENTRA na água e enche (0,75 s); 0,85: SAI, escorrendo (0,8 s); 1,75: na PEDRA, cheio (0,6 s); 2,45: a água
# BALANÇA dentro dele (0,9 s); 3,45: ela o ESVAZIA no canal (2,9 s): o fio que começa, em 0,38 bate na água (a palavra se parte), para em 1,35; e as gotas
if want('baldes_agua'):
    S1 = lambda r, f: fade(rd(p('balde_splash1.wav'), 0.51, 1.0, rate(r, f)), 0.004, 0.3)
    S2 = lambda r, f: fade(rd(p('balde_splash2.wav'), 0.63, 1.0, rate(r, f)), 0.004, 0.35)
    w = lambda n, r, f: fade(rd(f'{AG}/{n}.ogg', af=rate(r, f)), 0.004, 0.15)
    mad = lambda n, r, lp: fade(atk(rd(f'{WM}/{n}.ogg', af=rate(r, f'highpass=f=70,lowpass=f={lp}'))), 0, 0.14)[:int(0.3 * SR)]
    P1 = [(nrm(S1(0.85, 'highpass=f=150,lowpass=f=5000')), 0, -5), (nrm(w('splash_04', 0.9, 'highpass=f=110,lowpass=f=3200'))[:int(0.72 * SR)], 0.0, -7), (nrm(mad('wood_hit_03', 0.7, 900)), 0.01, -10)]
    P2 = [(nrm(cut(w('loop_water_01', 0.9, 'highpass=f=300,lowpass=f=5200')[int(0.2 * SR):], 0.75, 0.6)), 0.85, -7), (nrm(cut(w('splash_11', 0.8, 'highpass=f=250,lowpass=f=4500'), 0.7, 0.3)), 0.87, -11)]
    P3 = [(nrm(mad('wood_hit_05', 0.62, 1500)), 1.75, -2), (nrm(fade(atk(rd(C2 + '/sfx100v2_stones_01.ogg', af=rate(0.7, 'highpass=f=60,lowpass=f=1400'))), 0, 0.2)[:int(0.3 * SR)]), 1.75, -7), (nrm(cut(S2(0.8, 'highpass=f=250,lowpass=f=3200'), 0.52, 0.3)), 1.8, -12)]
    P4 = [(nrm(cut(w('splash_13', 0.55, 'highpass=f=180,lowpass=f=2400'), 0.5, 0.25)), 2.45, -8), (nrm(cut(w('splash_02', 0.6, 'highpass=f=180,lowpass=f=2200'), 0.45, 0.25)), 2.88, -11)]
    cai = xcat([rmsn(level(w('loop_water_01', 0.82, 'highpass=f=220,lowpass=f=5200'), 0.15, 0.6))[:int(0.8 * SR)], rmsn(level(w('loop_water_03', 0.8, 'highpass=f=250,lowpass=f=4800'), 0.15, 0.6))[:int(0.8 * SR)]], 0.35)
    fio = fade(rmsn(w('loop_water_03', 1.0, 'highpass=f=500,lowpass=f=4500'))[int(0.4 * SR):int(0.95 * SR)], 0.12, 0.2)
    gota = lambda t, r: fade(trim(rd(p('water drops.mp3'), t - 0.03, 0.62, rate(r, 'highpass=f=300,lowpass=f=5200')), -40), 0.003, 0.3)[:int(0.5 * SR)]
    P5 = [(fio, 3.45, -30), (cut(cai, 1.05, 0.45), 3.81, -19), (nrm(S2(0.75, 'highpass=f=150,lowpass=f=4500')), 3.83, -8), (nrm(w('splash_04', 0.75, 'highpass=f=100,lowpass=f=2600'))[:int(0.9 * SR)], 3.83, -7), (nrm(w('splash_08', 0.8, 'highpass=f=200,lowpass=f=4000')), 4.25, -14)]
    P5 += [(nrm(gota(21.78, r)), 3.45 + t, g) for t, r, g in ((1.5, 1.1, -11), (1.72, 0.92, -14), (2.02, 1.2, -13), (2.42, 1.0, -15))]
    wr(at(P1 + P2 + P3 + P4 + P5, 6.4), 'baldes_agua')
# A PRAÇA (baldes_praca.mp3, 11,6 s): a mesma gente das outras histórias, agora em rodas, falando baixo: o grave das vozes, sem uma palavra que se entenda
if want('baldes_praca'):
    L = 11.6
    x = 0.8 * rmsn(multidao(0.9, L, 0.88, 'highpass=f=170,lowpass=f=750')) + 0.55 * rmsn(multidao(2.2, L - 0.5, 1.02, 'highpass=f=300,lowpass=f=1900'))[:int((L - 0.6) * SR)].repeat(1)[:0].sum() if False else None
    a = rmsn(multidao(0.9, L, 0.88, 'highpass=f=170,lowpass=f=750'))
    b = rmsn(multidao(2.2, L - 1.5, 1.02, 'highpass=f=300,lowpass=f=1900'))
    wr(at([(a, 0, -20), (fade(b, 2.5, 1.5), 0.6, -24)], L)[:int(L * SR)] * np.interp(np.arange(int(L * SR)) / SR, [0, 0.7, L - 0.9, L], [0, 1, 1, 0]).astype(np.float32), 'baldes_praca', br='48k')
# A SUBIDA (baldes_sobem.mp3, 5,8 s): doze pessoas no caminho de terra e pedra. Andam depressa, longe; aos 2,2 s os da frente correm; chegam mais perto, e param,
# uma depois da outra (5,05 a 5,6 s): depois disso, nada
if want('baldes_sobem'):
    pe = [nrm(fade(trim(rd(f'{FZ}/Fantozzi-{n}.flac', af=rate(r, 'highpass=f=90,lowpass=f=4200'))), 0, 0.08)[:int(0.2 * SR)]) for n, r in (('SandL1', 0.95), ('StoneR1', 0.85), ('SandR2', 1.0), ('StoneL3', 0.82), ('SandL3', 0.9), ('StoneL1', 0.9))]
    bal = nrm(fade(rd(f'{AG}/splash_13.ogg', af=rate(0.6, 'highpass=f=250,lowpass=f=2400')), 0.02, 0.3)[:int(0.45 * SR)])
    q, longe, perto = [], [], []
    for k in range(12):
        frente = k < 6
        t, i, fim = 0.09 * ((k * 5) % 12), k, (5.05, 5.2, 5.45, 5.6)[k % 4] if frente else 4.6 + 0.07 * k
        while t < fim:
            c = min(1.0, max(0.0, (t - 2.2 - (0 if frente else 0.35)) / 0.8))
            g = -26 + 2.6 * t + (0 if frente else -5) - 2.5 * ((i * 7 + k) % 3)
            (perto if c > 0.5 else longe).append((pe[(i + k) % 6], t, g))
            t += (0.56 - 0.24 * c) * (1 + 0.05 * (((i * 3 + k * 5) % 7) / 3 - 1))
            i += 1
    agua = [(bal, t, g) for t, g in ((2.35, -22), (2.8, -19), (3.15, -20), (3.6, -17), (3.95, -18), (4.4, -15), (4.75, -17), (5.1, -15))]
    lx = mix(*longe)
    f = np.fft.rfftfreq(len(lx), 1 / SR)
    lx = np.fft.irfft(np.fft.rfft(lx) / np.sqrt(1 + (f / 900) ** 4), len(lx)).astype(np.float32)
    wr(fade(at([(lx, 0, 3), (mix(*perto), 0, 0)] + agua, 5.85), 0.5, 0.05), 'baldes_sobem', br='48k')
# O RISO DA CRIANÇA (baldes_riso.mp3, 1,5 s): baixo, para dentro: seis sílabas, e mais duas
if want('baldes_riso'):
    h = lambda t, L: fade(rd(p('group_giggling.ogg'), t, L, rate(1.42, 'highpass=f=350,lowpass=f=4200')), 0.02, 0.12)
    wr(at([(nrm(h(0.98, 0.92)), 0, 0), (nrm(h(2.02, 0.55)), 0.92, -7)], 1.5), 'baldes_riso')

