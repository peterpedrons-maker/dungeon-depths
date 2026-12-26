#!/usr/bin/env python3
"""Monta os sons REAIS do jogo em public/audio (mp3 mono, leves).

Fontes (todas livres; ver public/audio/CREDITS.txt):
  - efeitos: OpenGameArt (CC0) — Kenney, rubberduck, qubodup, Fantozzi, LEGIT Audio, AntumDeluge, Tsorthan Grove, NenadSimic etc.
  - instrumentos: amostras de instrumentos reais do FluidR3_GM (CC BY 3.0), via midi-js-soundfonts.
Uso:  python3 tools/build_audio.py <pasta com os pacotes baixados> <pasta de saída> [nomes...]
(Os downloads estão descritos em fetch_audio.sh. Com nomes, refaz só esses arquivos de sfx, sem tocar nos instrumentos; `inst:<nome>` refaz
um instrumento e atualiza o manifesto. As notas do FluidR3_GM baixadas ficam em <pasta dos pacotes>/sf.)
"""
import os, re, subprocess, sys, json
import numpy as np

SRC = sys.argv[1]
OUT = sys.argv[2]
ONLY = set(sys.argv[3:])  # vazio = tudo
want = lambda n: not ONLY or n in ONLY
os.makedirs(OUT + '/sfx', exist_ok=True)
os.makedirs(OUT + '/inst', exist_ok=True)


def run(args):
    return subprocess.run(args, capture_output=True, text=True)


def peak_db(path):
    r = run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'])
    m = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else 0.0


def make(src, dst, start=0.0, dur=None, rev=False, peak=-3.0, br='64k', trim_sil=True, fade=0.04, lp=None):
    filt = []
    if trim_sil:
        filt.append('silenceremove=start_periods=1:start_threshold=-48dB')
    if rev:
        filt.append('areverse')
        if trim_sil:
            filt.append('silenceremove=start_periods=1:start_threshold=-48dB')
    if lp:
        filt.append(f'lowpass=f={lp}')
    f1 = ','.join(filt) if filt else 'anull'
    tmp = dst + '.tmp.wav'
    args = ['ffmpeg', '-y', '-v', 'error', '-ss', str(start)]
    if dur:
        args += ['-t', str(dur)]
    args += ['-i', src, '-ac', '1', '-ar', '44100', '-af', f1, tmp]
    run(args)
    if not os.path.exists(tmp):
        print('FALHOU', src)
        return
    g = peak - peak_db(tmp)
    run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-af', f'volume={g}dB,afade=t=out:st=0:d=0.0001' if False else f'volume={g}dB', '-ac', '1', '-b:a', br, dst])
    os.remove(tmp)


def p(*a):
    return os.path.join(SRC, *a)

K = p('x', 'RPGsounds_Kenney', 'OGG')
C1 = p('x', '100-CC0-SFX_0')
C2 = p('x', 'sfx_100_v2')
MS = p('metal_steps.ogg')  # passos de bota em concreto (OpenGameArt, CC0)

SFX = {
    # passos por piso (um som fixo cada): pedra, degrau e entulho vêm da 2ª leva, mais abaixo
    'step_rug': (K + '/footstep05.ogg', {}),          # tapete: passo abafado
    'step_plate': (C2 + '/sfx100v2_footstep_wood_01.ogg', {}),  # placa: baque oco
    'step_water': (C2 + '/sfx100v2_footstep_wet_01.ogg', {}),   # poça: passo molhado
    'land': (K + '/dropLeather.ogg', {}),
    # dado
    'throw1': (C2 + '/sfx100v2_air_03.ogg', {}),
    'throw2': (K + '/knifeSlice.ogg', {'lp': 5000}),
    'recall': (C2 + '/sfx100v2_air_02.ogg', {'dur': 0.55, 'rev': True}),
    'catch': (K + '/handleSmallLeather.ogg', {}),
    'put1': (K + '/bookPlace1.ogg', {}),
    'put2': (K + '/bookPlace2.ogg', {}),
    'bounce1': (C2 + '/sfx100v2_stones_01.ogg', {}),
    'bounce2': (C2 + '/sfx100v2_stones_02.ogg', {}),
    'bounce3': (C2 + '/sfx100v2_stones_03.ogg', {}),
    'bounce4': (C2 + '/sfx100v2_hit_03.ogg', {}),
    'roll': (p('x', 'qubodup-bowling-roll', 'qubodup-bowling-roll', 'qubodup-bowling_roll-nofadeout.ogg'), {'trim_sil': False}),
    # interface / giz
    'locked': (C1 + '/wooden_01.ogg', {}),
    'swap1': (K + '/cloth1.ogg', {}),
    'swap2': (K + '/cloth3.ogg', {}),
    'sweep': (K + '/clothBelt.ogg', {}),
    # interface com som de coisa (DESIGN.md §86, pedido do Pedro: nada de celesta nos cliques): o caderno de verdade (abrir, fechar, virar
    # página) e o fecho de metal dele
    'book_open': (K + '/bookOpen.ogg', {}),
    'book_close': (K + '/bookClose.ogg', {}),
    'book_flip1': (K + '/bookFlip1.ogg', {}),
    'book_flip2': (K + '/bookFlip2.ogg', {}),
    'book_flip3': (K + '/bookFlip3.ogg', {}),
    'latch': (K + '/metalLatch.ogg', {}),
    'chalk1': (p('chalk_drawing_01.mp3'), {}),
    'chalk2': (p('chalk_drawing_02.mp3'), {}),
    'erase': (p('pencil_erase.ogg'), {}),
    # mundo
    'plate1': (C1 + '/slam_04.ogg', {}),
    'plate2': (C1 + '/switch_02.ogg', {}),
    'gem1': (C1 + '/bell_02.ogg', {}),
    'gem2': (C1 + '/glass_01.ogg', {}),
    'bell': (C1 + '/bell_03.ogg', {}),
    'gong': (C1 + '/gong_01.ogg', {}),
    'doorclose1': (C1 + '/slam_07.ogg', {}),
    'error': (C1 + '/wooden_03.ogg', {'lp': 1200}),
}
for name, (src, kw) in SFX.items():
    if want(name):
        make(src, f'{OUT}/sfx/{name}.mp3', **kw)


# ══ 2ª leva (DESIGN.md §60): passos, fogo, pedra e AMBIENTE ═══════════════════════════════════════════════════════════════
# Tudo continua nascendo de gravações reais; aqui só se recorta, filtra, sobrepõe, inverte e emenda (numpy + ffmpeg).
SR = 44100


def rd(src, ss=0.0, t=None, af=None):
    """lê um trecho como mono float32 (com uma cadeia de filtros do ffmpeg, se houver)"""
    a = ['ffmpeg', '-v', 'error', '-ss', str(ss)]
    if t:
        a += ['-t', str(t)]
    a += ['-i', src]
    if af:
        a += ['-af', af]
    a += ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    x = np.frombuffer(subprocess.run(a, capture_output=True).stdout, dtype=np.float32).copy()
    if len(x) == 0:
        raise SystemExit(f'sem áudio: {src}')
    return x


def fade(x, fin=0.0, fout=0.0):
    x = x.copy()
    if fin > 0:
        n = min(len(x), int(fin * SR))
        x[:n] *= np.linspace(0, 1, n) ** 2
    if fout > 0:
        n = min(len(x), int(fout * SR))
        x[-n:] *= np.linspace(1, 0, n) ** 2
    return x


def db(v):
    return 10 ** (v / 20)


def nrm(x):
    """pico em 1 (para os ganhos de mix() serem relativos ao pico de cada parte)"""
    return x / (np.abs(x).max() + 1e-9)


def mix(*parts):
    """parts = (sinal, início em s, ganho em dB)"""
    n = max(int(at * SR) + len(x) for x, at, _ in parts)
    out = np.zeros(n, dtype=np.float32)
    for x, at, g in parts:
        i = int(at * SR)
        out[i:i + len(x)] += x * db(g)
    return out


def trim(x, thr_db=-50):
    """tira o silêncio do começo (para o som começar no ataque)"""
    i = int(np.argmax(np.abs(x) > db(thr_db) * np.abs(x).max()))
    return x[max(0, i - int(0.004 * SR)):]


def loop(x, L, X):
    """laço sem emenda de L s: os últimos X s cruzam com os primeiros (potência constante); precisa de len(x) >= L + X"""
    n, m = int(L * SR), int(X * SR)
    assert len(x) >= n + m, (len(x) / SR, L, X)
    out = x[:n].copy()
    k = np.linspace(0, 1, m)
    out[:m] = x[:m] * np.sin(k * np.pi / 2) + x[n:n + m] * np.cos(k * np.pi / 2)
    return out


def wr(x, name, peak=-3.0, br='64k'):
    if not want(name):
        return
    x = x / (np.abs(x).max() + 1e-9) * db(peak)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '1', '-b:a', br, f'{OUT}/sfx/{name}.mp3'],
                   input=x.astype(np.float32).tobytes())


FZ = p('x', 'Fantozzi-footsteps', 'Fantozzi-footsteps', 'flac')  # passos de sapato em pedra (Fantozzi via qubodup, CC0)
FS = p('x', 'fire_staff', 'LEGIT Audio_FIRE STAFF - FREE', 'Wavs')  # fogo de verdade (LEGIT Audio, CC0)
BF = p('x', 'sfx_breaking_and_falling')  # pedras caindo (rubberduck, CC0)
fst = lambda i: f'{FS}/LEGIT_FIR_Fire_Staff {i}-Audio.wav'


def concrete_step():
    """o 'corpo' de um passo de bota em concreto (metal_steps.ogg): o mesmo recorte que o passo de pedra antigo usava"""
    a = rd(MS)
    w = int(0.004 * SR)
    e = np.array([np.abs(a[i:i + w]).max() for i in range(0, len(a) - w, w)])
    thr = 0.25 * e.max()
    ons = [i for i, v in enumerate(e) if v > thr and (i == 0 or e[max(0, i - 25):i].max() < 0.5 * thr)]
    for k, o in enumerate(ons):
        s = max(0, o * w - int(0.01 * SR))
        nxt = ons[k + 1] * w if k + 1 < len(ons) else len(a)
        if (nxt - s) / SR < 0.28:
            continue
        core = a[s + int(0.01 * SR):s + int(0.13 * SR)]
        sp = np.abs(np.fft.rfft(core * np.hanning(len(core))))
        fr = np.fft.rfftfreq(len(core), 1 / SR)
        if 1600 < (sp * fr).sum() / sp.sum() < 2200:
            return rd(MS, s / SR, 0.3, 'lowpass=f=900')
    raise SystemExit('sem passo de concreto')


# ── passos: UM som fixo por piso, pé esquerdo e pé direito (sempre na mesma ordem; decisão do Pedro: sem sorteio) ──
STEP = 'highpass=f=70,lowpass=f=6000'
# (cada som só lê as gravações dele quando é pedido: refazer alguns arquivos não exige ter baixado todos os pacotes)
for foot, take in (('l', 'L2'), ('r', 'R2')):
    # pedra: sapato de couro em pedra (Fantozzi), sem o "toque-toque" de bota
    if want(f'step_stone_{foot}'):
        wr(fade(trim(rd(f'{FZ}/Fantozzi-Stone{take}.flac', af=STEP))[:int(0.34 * SR)], 0, 0.08), f'step_stone_{foot}', peak=-4)
if want('step_stair_l') or want('step_stair_r'):
    body = fade(trim(concrete_step()), 0, 0.1)
    for foot, take in (('l', 'L3'), ('r', 'R3')):
        # degrau (subindo ou descendo): o mesmo sapato, com o peso do corpo (o baque grave de um passo em concreto)
        x = trim(rd(f'{FZ}/Fantozzi-Stone{take}.flac', af=STEP))[:int(0.34 * SR)]
        wr(fade(mix((nrm(x), 0, -3), (nrm(body), 0.004, 0)), 0, 0.08), f'step_stair_{foot}', peak=-4)
for foot, take, peb in (('l', 'L1', 'bfh1_rock_falling_04'), ('r', 'R1', 'bfh1_rock_falling_07')):
    # entulho: o passo de pedra e pedrinhas soltas que rolam sob o sapato
    if not want(f'step_rubble_{foot}'):
        continue
    x = trim(rd(f'{FZ}/Fantozzi-Stone{take}.flac', af=STEP))[:int(0.34 * SR)]
    pe = trim(rd(f'{BF}/{peb}.ogg', af='highpass=f=400,lowpass=f=7000'))[:int(0.3 * SR)]
    wr(fade(mix((nrm(x), 0, 0), (nrm(pe), 0.025, -8)), 0, 0.08), f'step_rubble_{foot}', peak=-4)

# ── fogo ──
# acender: a chama pegando ("fff") com o corpo grave dela, de um bastão de fogo de verdade
if want('ignite'):
    wr(fade(trim(rd(fst(20), 0, 1.5, 'highpass=f=40')), 0.0, 0.5), 'ignite', peak=-2)
# tocha: a chama menor e mais curta
if want('ignite_small'):
    wr(fade(trim(rd(fst(11), 0, 1.1, 'highpass=f=60')), 0.0, 0.35), 'ignite_small', peak=-3)
# pano pegando fogo: a lufada e o estalar do tecido queimando
if want('ignite_cloth'):
    puff = trim(rd(fst(11), 0, 1.1, 'highpass=f=60'))
    crk = fade(rd(fst(21), 0.05, 2.4, 'highpass=f=150'), 0.15, 0.9)
    wr(mix((nrm(puff), 0, -1), (nrm(crk), 0.12, -3)), 'ignite_cloth', peak=-3)
# a chama que se apaga: a lufada AO CONTRÁRIO (o fogo é "sugado") e um chiado curto de brasa
if want('burnout'):
    suck = fade(rd(fst(11), 0, 0.7, 'highpass=f=80')[::-1].copy(), 0.25, 0.02)
    hiss = fade(rd(p('x', 'steam_hisses', 'steam hisses - Marker #3.wav'), 0.05, 0.7, 'highpass=f=1500,lowpass=f=7000'), 0.02, 0.5)
    wr(mix((nrm(suck), 0, 0), (nrm(hiss), len(suck) / SR - 0.03, -14)), 'burnout', peak=-3)
# o fogo aceso (laço): a chama de um bastão de fogo queimando parada, emendada sem estalo (~10 s)
if want('fire'):
    wr(loop(rd(fst(22), 0.3, 11.3, 'highpass=f=60,lowpass=f=7000'), 9.6, 1.4), 'fire', peak=-4, br='48k')
# os ESTALOS (o motor toca pedacinhos ao acaso perto do fogo, para o laço nunca se repetir igual): faíscas do bastão + estalos de lareira
if want('crackle'):
    a = rd(fst(21), 0.0, 2.6, 'highpass=f=900')
    b = rd(p('fire-1.wav'), 0, None, 'highpass=f=700')
    wr(np.concatenate([fade(a, 0.01, 0.05), fade(b / (np.abs(b).max() + 1e-9) * np.abs(a).max(), 0.01, 0.05)]), 'crackle', peak=-3, br='48k')

# ── pedra ──
# porta de pedra que SOBE: o arrasto grave, o raspar na pedra, o baque ao travar lá em cima e um pouco de pó e pedrinhas caindo
if want('door_open'):
    grind = rd(p('stone_door.ogg'), af='highpass=f=40')
    scr = rd(p('scrape-5.ogg'), af='lowpass=f=3000')
    clunk = trim(rd(C1 + '/slam_02.ogg', af='lowpass=f=1500'))
    dust = trim(rd(f'{BF}/bfh1_rock_falling_09.ogg', af='highpass=f=300'))
    wr(fade(mix((nrm(grind), 0, 0), (nrm(scr), 0.45, -10), (nrm(clunk), 1.32, -5), (nrm(dust), 1.42, -18)), 0, 0.3), 'door_open', peak=-3)
# porta de pedra que DESCE: o raspar acelerando e o baque pesado no chão
if want('door_shut'):
    scr = fade(rd(p('scrape-2.ogg'))[::-1].copy(), 0.3, 0.05)
    thud = trim(rd(p('boulder_drop.ogg')))
    dust = trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=300'))
    t = len(scr) / SR - 0.06
    wr(fade(mix((nrm(scr), 0, -5), (nrm(thud), t, 0), (nrm(dust), t + 0.08, -18)), 0, 0.25), 'door_shut', peak=-3)
# pilar que sobe do chão (2,2 s): a pedra arrastando mais devagar e mais grave, pedrinhas soltando e o baque no fim
if want('rise'):
    grind = rd(p('stone_door.ogg'), af='asetrate=44100*0.8,aresample=44100,atempo=1.05,highpass=f=35')
    mv = rd(p('move_boulder.ogg'), af='asetrate=44100*0.85,aresample=44100')
    peb = trim(rd(f'{BF}/bfh1_rock_falling_01.ogg', af='highpass=f=250'))
    thud = trim(rd(p('boulder_drop.ogg'), af='lowpass=f=800'))
    wr(fade(mix((nrm(grind), 0, 0), (nrm(grind), 0.8, -4), (nrm(mv), 0.25, -8), (nrm(peb), 0.7, -18), (nrm(thud), 2.05, -4)), 0.05, 0.3), 'rise', peak=-3)

# ── ambiente ──
# vento: um trecho calmo da tempestade Arwen (gravada de uma janela), sem o ronco do microfone, emendado em laço de 16 s
if want('wind'):
    wr(loop(rd(p('storm_arwen_2022.flac'), 28, 18.5, 'highpass=f=110,lowpass=f=6500'), 16, 2.2), 'wind', peak=-3, br='48k')
# rajada: um pedaço forte da mesma tempestade, que cresce e passa
if want('gust'):
    wr(fade(rd(p('storm_arwen_2022.flac'), 51.5, 4.5, 'highpass=f=150,lowpass=f=7000'), 1.4, 1.8), 'gust', peak=-3, br='48k')
# gotas (seis): pingos caindo numa poça de um porão; o zumbido do porão sai no filtro. Ficam em 0, 0,6, 1,2 ... 3,0 s do arquivo
# (as três primeiras são as de antes; as outras três vieram em DESIGN.md §79, para as gotas expostas no silêncio da música não se repetirem.
# Na revisão do §79 as três novas foram trocadas: as primeiras escolhidas, em 2,66, 9,52 e 15,58 s, eram estalos secos com o brilho em 4 a
# 5 kHz, não gotas; estas três têm o "plim" das antigas, com o corpo entre 1 e 3 kHz)
if want('drip'):
    drops = [fade(rd(p('atmosbasement.flac'), t, 0.55, 'highpass=f=900,lowpass=f=9000'), 0.004, 0.25) for t in (1.505, 6.795, 19.025, 8.43, 5.545, 2.285)]
    # (as três de antes ficam como eram; as novas, que no porão são bem mais fortes, descem até o "corpo" médio delas, sem passar do pico)
    rms = lambda d: float(np.sqrt(np.mean(d ** 2))) + 1e-9
    ref_pk = max(float(np.abs(d).max()) for d in drops[:3])
    ref_rms = float(np.mean([rms(d) for d in drops[:3]]))
    drops = drops[:3] + [d * min(ref_rms / rms(d), ref_pk / float(np.abs(d).max())) for d in drops[3:]]
    wr(mix(*[(d, 0.6 * i, 0) for i, d in enumerate(drops)]), 'drip', peak=-3)
# a Casa respira (1): um tambor de tronco ao longe, abafado (NenadSimic)
if want('boom'):
    wr(fade(rd(p('distant_log_drum.wav'), 0, 4.6, 'lowpass=f=500'), 0, 1.2), 'boom', peak=-3, br='48k')
# a Casa respira (2): pedra rangendo, longe (um bloco arrastado num tijolo, uma oitava abaixo)
if want('creak'):
    wr(fade(rd(p('scrape-1.ogg'), af='asetrate=44100*0.5,aresample=44100,lowpass=f=1200,highpass=f=50'), 0.3, 0.8), 'creak', peak=-3, br='48k')
# a Casa respira (3, DESIGN.md §79): pedrinhas e pó caindo em outra sala, a Casa assentando (três quedas de pedra do rubberduck, em cascata)
if want('settle'):
    a = trim(rd(f'{BF}/bfh1_rock_falling_01.ogg', af='highpass=f=200,lowpass=f=5000'))
    b = trim(rd(f'{BF}/bfh1_rock_falling_03.ogg', af='highpass=f=200,lowpass=f=5000'))
    c = trim(rd(f'{BF}/bfh1_rock_falling_09.ogg', af='highpass=f=200,lowpass=f=4000'))
    wr(fade(mix((nrm(a), 0, 0), (nrm(b), 0.38, -5), (nrm(c), 0.9, -9)), 0, 0.3), 'settle', peak=-3, br='48k')


# ══ 4ª leva: A PONTE DE FRASES (sala 14, DESIGN.md §94) ════════════════════════════════════════════════════════════════════
# A ponte é UMA peça: cada laje que sobe trava nas outras com um grampo de ferro; a Casa a pesa (os grampos mordem e a pedra range) e, se há
# mentira acesa, os grampos estalam e tudo cai no fosso. Só pedra, ferro e mecanismo (o Pedro: nada de "mágico" nos efeitos, §79 e §86), e só
# dos pacotes que o jogo já baixa: rubberduck (100 CC0 SFX, 100 CC0 SFX #2, 75 breaking/falling/hit), o trinco da Kenney, os arrastos de
# AntumDeluge, a porta de pedra de bonebrah e o pedregulho de themightyglider. Recortes, altura (asetrate), filtros, envelope e emendas.
def rate(r, extra=''):
    """muda a altura junto com a duração (como uma fita mais lenta), e uma cadeia de filtros depois"""
    return f'asetrate={SR}*{r},aresample={SR}' + (',' + extra if extra else '')


def tremolo(x, f, depth, ph=0.0):
    """a pedra trepidando: o volume pulsa a f Hz (depth 0..1); é só processamento de uma gravação"""
    t = np.arange(len(x)) / SR
    return (x * (1 - depth * 0.5 * (1 + np.sin(2 * np.pi * f * t + ph)))).astype(np.float32)


def cut(x, L, fo):
    """corta em L s e some nos últimos fo s"""
    return fade(x[:int(L * SR)], 0, fo)


# a laje chega em cima e TRAVA (~0,5 s; toca quando ela termina de subir): a pedra assenta (o baque da porta de pedra travando, mais grave,
# porque a laje é enorme, com o peso do pedregulho por baixo) e, um instante depois, o grampo de ferro fecha (o trinco uma quinta abaixo, com
# o corpo de um ferro batido); um grão de pedrisco
if want('bridge_lock'):
    seat = fade(trim(rd(C1 + '/slam_02.ogg', af=rate(0.85, 'lowpass=f=1500,highpass=f=40'))), 0, 0.15)
    weight = fade(trim(rd(p('boulder_drop.ogg'), af='lowpass=f=700'))[:int(0.16 * SR)], 0, 0.08)
    clamp = fade(trim(rd(K + '/metalLatch.ogg', af=rate(0.62, 'lowpass=f=6000'))), 0, 0.06)
    iron = fade(trim(rd(C1 + '/metal_03.ogg', af=rate(0.85, 'lowpass=f=3500,highpass=f=90'))), 0, 0.08)
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.1)
    wr(cut(mix((nrm(seat), 0, 0), (nrm(weight), 0, -7), (nrm(clamp), 0.11, -5), (nrm(iron), 0.11, -9), (nrm(grit), 0.03, -24)), 0.55, 0.12),
       'bridge_lock', peak=-3)
# a Casa PESA a ponte (~0,8 s; o tremor de 0,7 s em que ela prende o pé): os grampos mordem (dois ferros quase juntos e a catraca apertando),
# a pedra range nas juntas (o bloco arrastado no tijolo, quase uma oitava abaixo, como o 'creak') sobre o peso do arrasto da porta, e tudo
# trepida a 9,7 Hz, o tremor da imagem (sin(t·61) em chapter1c.ts). A tensão sobe até ~0,45 s e alivia: serve se a ponte cede e se aguenta
if want('bridge_hold'):
    bite = fade(trim(rd(f'{BF}/bfh1_metal_hit_04.ogg', af=rate(0.72, 'lowpass=f=4000,highpass=f=60'))), 0, 0.1)
    bite2 = fade(trim(rd(C1 + '/metal_03.ogg', af=rate(0.7, 'lowpass=f=3000,highpass=f=60'))), 0, 0.1)
    groan = rd(p('scrape-1.ogg'), 0.1, 0.9, rate(0.55, 'highpass=f=70,lowpass=f=1400'))
    groan = tremolo(groan * np.interp(np.arange(len(groan)) / SR, [0, 0.05, 0.45, 0.8, 9], [0, 0.6, 1, 0.25, 0.25]), 9.7, 0.55)
    mass = rd(p('stone_door.ogg'), 0.15, 1.0, rate(0.75, 'lowpass=f=500,highpass=f=35'))
    mass = fade(tremolo(mass, 9.7, 0.35, 1.3), 0.06, 0.3)
    ratchet = rd(C2 + '/sfx100v2_lock_open_01.ogg', af=rate(0.6, 'highpass=f=300,lowpass=f=5000'))
    dust = fade(trim(rd(f'{BF}/bfh1_rock_falling_04.ogg', af='highpass=f=600')), 0, 0.1)
    wr(cut(mix((nrm(bite), 0, 0), (nrm(bite2), 0.025, -4), (nrm(groan), 0.03, -6), (nrm(mass), 0.02, -7), (nrm(ratchet), 0.1, -16),
               (nrm(dust), 0.34, -22)), 0.85, 0.25), 'bridge_hold', peak=-3)
# a ponte CEDE (~1,7 s): os grampos estalam e soltam em cascata (cada um, o corpo de um ferro batido com o estalo agudo por cima, cada vez mais
# fraco), a pedra raspa na parede do fosso acelerando, as lajes batem lá embaixo aos 0,44 s (2,5 m a 6 m/s, como em chapter1c.ts) e racham,
# mais duas batem logo depois, e o entulho e um grampo solto assentam no fundo (já no escuro: o som conta o que a imagem não mostra)
if want('bridge_break'):
    def snap(body, br, crack, cr, g):
        b = fade(trim(rd(body, af=rate(br, 'lowpass=f=3500,highpass=f=60'))), 0, 0.1)
        c = fade(trim(rd(crack, af=rate(cr, 'highpass=f=400,lowpass=f=8000'))), 0, 0.06)
        return mix((nrm(b), 0, 0), (nrm(c), 0, g))
    s1 = snap(C1 + '/metal_03.ogg', 0.6, f'{BF}/bfh1_metal_hit_03.ogg', 0.7, -3)
    s2 = snap(f'{BF}/bfh1_metal_hit_04.ogg', 0.62, C1 + '/metal_11.ogg', 0.6, -6)
    s3 = snap(C1 + '/metal_01.ogg', 0.7, f'{BF}/bfh1_metal_hit_01.ogg', 0.6, -6)
    s4 = snap(f'{BF}/bfh1_metal_hit_05.ogg', 0.7, C1 + '/metal_02.ogg', 0.65, -8)
    slide = rd(p('scrape-2.ogg'), 0.2, 0.44, 'lowpass=f=3000,highpass=f=60')
    slide = slide * np.linspace(0.12, 1, len(slide)) ** 1.6  # (a laje cai cada vez mais depressa)
    crash = fade(trim(rd(p('boulder_drop.ogg'))), 0, 0.3)
    deep = fade(trim(rd(f'{BF}/bfh1_hit_02.ogg', af='lowpass=f=1500')), 0, 0.2)
    crack = fade(trim(rd(f'{BF}/bfh1_rock_breaking_02.ogg', af='highpass=f=200,lowpass=f=7000')), 0, 0.2)
    hit2 = fade(trim(rd(C1 + '/slam_02.ogg', af=rate(0.8, 'lowpass=f=1800'))), 0, 0.12)
    hit3 = fade(trim(rd(p('boulder_drop.ogg'), af=rate(1.15, 'lowpass=f=2000'))), 0, 0.2)
    rub1 = fade(trim(rd(f'{BF}/bfh1_rock_falling_01.ogg', af='highpass=f=200,lowpass=f=5000')), 0, 0.2)
    rub2 = fade(trim(rd(f'{BF}/bfh1_rock_falling_03.ogg', af='highpass=f=200,lowpass=f=4500')), 0, 0.2)
    pin = fade(trim(rd(f'{BF}/bfh1_metal_falling_02.ogg', af=rate(0.85, 'highpass=f=300,lowpass=f=6000'))), 0, 0.15)
    T = 0.44
    wr(cut(mix((nrm(s1), 0, 0), (nrm(s2), 0.06, -3), (nrm(s3), 0.13, -6), (nrm(s4), 0.19, -9),
               (nrm(slide), 0.02, -8),
               (nrm(crash), T, 0), (nrm(deep), T + 0.005, -3), (nrm(crack), T + 0.02, -10),
               (nrm(hit2), T + 0.12, -6), (nrm(hit3), T + 0.24, -10),
               (nrm(rub1), T + 0.2, -14), (nrm(rub2), T + 0.5, -17), (nrm(pin), T + 0.42, -17)), 1.7, 0.4), 'bridge_break', peak=-3)

# ══ 5ª leva: O CAPÍTULO 2, O PESO (docs/cap2/som.md) ══════════════════════════════════════════════════════════════════════
# A catacumba mais funda: pedra escura e úmida, ferro azulado, correntes, contrapesos, o elevador de contrapeso, placas e balanças. Só coisa
# física (o Pedro: nada de "mágico" nos efeitos, §79 e §86). Pacotes novos, todos CC0 (OpenGameArt): bart (Chain winch sounds; 68 Workshop
# Sounds), rubberduck (100 CC0 metal and wood SFX), qubodup (Door Open, Door Close Set), themightyglider (Iron Door), bmaczero (Mechanical
# Sounds), randommind (Sea and river wave sounds: o rio Vístula), ceoxblackj (Water drops). E os que o jogo já tinha.
WM = p('x', '100-CC0-wood-metal-SFX')  # rubberduck
WS = p('x', 'workshop', 'workshop')  # bart: ferramentas gravadas numa garagem
DSET = p('x', 'qubodup-DoorSet', 'qubodup-DoorSet', 'ogg')  # qubodup: portas pesadas e rangentes
win = lambda m: p('x', 'winch', f'winch - Marker #{m}.wav')  # bart: um guincho de corrente
wsh = lambda n: f'{WS}/workshop - {n}.wav'


def vary(x, r0, r1):
    """a velocidade da fita muda de r0 para r1 ao longo do trecho (a corrente acelerando ou freando): altura e tempo juntos"""
    n = int(len(x) / ((r0 + r1) / 2))
    pos = np.cumsum(np.linspace(r0, r1, n))
    pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x).astype(np.float32)


def rmsn(x):
    """mesmo nível médio (para emendar tomadas diferentes sem degrau de volume)"""
    return x / (float(np.sqrt(np.mean(x ** 2))) + 1e-9)


def xcat(parts, X):
    """emenda tomadas uma depois da outra, cada junta cruzada em X s (potência constante)"""
    out, m = parts[0], int(X * SR)
    k = np.linspace(0, 1, m)
    for q in parts[1:]:
        out = np.concatenate([out[:-m], out[-m:] * np.cos(k * np.pi / 2) + q[:m] * np.sin(k * np.pi / 2), q[m:]])
    return out


def env(x, w):
    """o envelope (RMS numa janela de w s, suave)"""
    m = max(1, int(w * SR))
    c = np.concatenate([[0.0], np.cumsum(x.astype(np.float64) ** 2)])
    i = np.arange(len(x))
    a, b = np.clip(i - m // 2, 0, len(x)), np.clip(i + m // 2 + 1, 0, len(x))
    return np.sqrt((c[b] - c[a]) / np.maximum(1, b - a)).astype(np.float32)


def active(x, thr=-20, w=0.05):
    """tira as pontas quietas de uma tomada (onde o som fica thr dB abaixo do máximo dela)"""
    e = env(x, w)
    on = np.where(e > e.max() * db(thr))[0]
    return x[on[0]:on[-1] + 1] if len(on) else x


def level(x, w=0.5, k=0.7):
    """nivela devagar (como um operador de mesa segurando o fader): os trechos fracos sobem, os fortes descem, sem mexer no ataque de cada
    elo (a janela é de meio segundo). k = quanto (0 = nada, 1 = tudo no mesmo nível)"""
    e = env(x, w)
    g = (np.median(e) / np.maximum(e, np.median(e) * 0.15)) ** k
    return (x * g).astype(np.float32)


def chain_bed():
    """a corrente correndo sem parar (~7 s): quatro tomadas do guincho, sem as pontas quietas, emendadas e niveladas"""
    f = 'highpass=f=120,lowpass=f=7000'
    parts = [active(rd(win(m), 0, None, f)) for m in (9, 7, 5, 6)]
    return level(xcat([rmsn(q) for q in parts], 0.25))


# ── o QUARTO do capítulo 2 (o ambiente: audio.ts lê os níveis em ambience.ts, CHAPTER_ROOM) ──
# o ar da catacumba funda: um rio de verdade (o Vístula, randommind) ouvido através da pedra. Uma oitava e meia abaixo (as ondas viram um
# marulho lento, quase uma respiração), só o grave. Laço de 18 s
if want('c2_air'):
    # (dois filtros iguais: o corte fica mais íngreme)
    wr(loop(rd(p('VistulaShort_0.mp3'), 40, 12.9, rate(0.62, 'highpass=f=28,lowpass=f=320,lowpass=f=320')), 18, 2.2), 'c2_air', peak=-3, br='48k')
# a água escorrendo pela pedra: dois laços de água corrente do rubberduck emendados num de 16 s (o motor abafa longe e abre perto das gotas)
if want('c2_trickle'):
    a = rd(C2 + '/sfx100v2_loop_water_02.ogg', 0, None, 'highpass=f=180,lowpass=f=5200')
    b = rd(C2 + '/sfx100v2_loop_water_03.ogg', 0, None, 'highpass=f=180,lowpass=f=5200')
    wr(loop(xcat([rmsn(a), rmsn(b)], 0.8), 16, 1.5), 'c2_trickle', peak=-3, br='48k')
# gotas GRANDES (quatro, em 0, 0,7, 1,4 e 2,1 s): pingos mais redondos caindo em água funda (ceoxblackj), para as salas úmidas do capítulo 2
if want('drip2'):
    DR = p('water drops.mp3')
    drops = [fade(trim(rd(DR, t - 0.03, 0.62, 'highpass=f=350,lowpass=f=8000'), -40), 0.003, 0.3)[:int(0.66 * SR)] for t in (21.78, 28.49, 10.45, 97.40)]
    drops = [nrm(d) * (0.7 if i else 1) for i, d in enumerate(drops)]
    wr(mix(*[(d, 0.7 * i, 0) for i, d in enumerate(drops)]), 'drip2', peak=-3)
# uma corrente correndo numa roldana em OUTRA sala (bem longe: o motor ainda abafa e põe na sala longa)
if want('c2_chain_far'):
    x = rd(win(9), 0.1, 3.6, rate(0.72, 'highpass=f=90,lowpass=f=2600'))
    wr(fade(x, 0.6, 1.2), 'c2_chain_far', peak=-3, br='48k')
# o ferro rangendo longe (duas tomadas, em 0 e 2,6 s): dobradiças de porta pesada (qubodup) duas oitavas abaixo, uma grade velha cedendo
if want('c2_iron'):
    g1 = fade(rd(f'{DSET}/qubodup-DoorOpen04.ogg', 0.25, 0.6, rate(0.42, 'highpass=f=70,lowpass=f=1900')), 0.25, 0.5)
    g2 = fade(rd(f'{DSET}/qubodup-DoorOpen03.ogg', 0.5, 0.5, rate(0.5, 'highpass=f=70,lowpass=f=2100')), 0.2, 0.45)
    wr(mix((nrm(g1), 0, 0), (nrm(g2), 2.6, -1)), 'c2_iron', peak=-3, br='48k')

# ── passo em PEDRA MOLHADA: o sapato na pedra (Fantozzi) com a película de água por baixo (o passo molhado do rubberduck, só o estalo
# agudo dele, baixo). Pé esquerdo e direito, sempre na mesma ordem ──
for foot, take, wet in (('l', 'L2', 2), ('r', 'R2', 3)):
    if not want(f'step_wet_{foot}'):
        continue
    x = trim(rd(f'{FZ}/Fantozzi-Stone{take}.flac', af=STEP))[:int(0.34 * SR)]
    w = fade(trim(rd(f'{C2}/sfx100v2_footstep_wet_0{wet}.ogg', af='highpass=f=900,lowpass=f=8000')), 0, 0.12)[:int(0.3 * SR)]
    wr(fade(mix((nrm(x), 0, 0), (nrm(w), 0.008, -7)), 0, 0.08), f'step_wet_{foot}', peak=-4)

# ── os efeitos do PESO ──
# a placa de pressão AFUNDA (~0,8 s): a laje desce 2 cm raspando, assenta com peso, e lá embaixo o mecanismo responde (uma trava de ferro e
# um elo de corrente que pula)
if want('plate_down'):
    grind = fade(rd(p('stone_door.ogg'), 0.35, 0.3, rate(0.72, 'lowpass=f=1500,highpass=f=40')), 0.03, 0.12)
    seat = fade(trim(rd(C1 + '/slam_02.ogg', af=rate(0.68, 'lowpass=f=1300,highpass=f=40'))), 0, 0.2)
    mass = fade(trim(rd(p('boulder_drop.ogg'), af='lowpass=f=600'))[:int(0.2 * SR)], 0, 0.1)
    latch = fade(trim(rd(p('clank1.wav'), af=rate(0.62, 'lowpass=f=3500,highpass=f=150'))), 0, 0.15)
    link = fade(rd(win(6), 0.55, 0.25, rate(0.8, 'lowpass=f=2600,highpass=f=200')), 0.01, 0.12)
    wr(cut(mix((nrm(grind), 0, -6), (nrm(seat), 0.17, 0), (nrm(mass), 0.17, -8), (nrm(latch), 0.27, -11), (nrm(link), 0.33, -20)), 0.85, 0.2),
       'plate_down', peak=-3)
# a placa VOLTA (~0,7 s): a trava solta (um estalo seco), a laje sobe raspando, mais leve, e encosta
if want('plate_up'):
    click = fade(trim(rd(p('squeakyclick1.wav'), af=rate(0.7, 'lowpass=f=5000,highpass=f=200'))), 0, 0.1)
    grind = fade(rd(p('scrape-1.ogg'), 0.3, 0.38, rate(0.85, 'lowpass=f=2200,highpass=f=60')), 0.05, 0.12)
    tap = fade(trim(rd(C1 + '/slam_04.ogg', af=rate(1.05, 'lowpass=f=1500'))), 0, 0.12)
    wr(cut(mix((nrm(click), 0, -5), (nrm(grind), 0.06, -4), (nrm(tap), 0.42, -9)), 0.75, 0.2), 'plate_up', peak=-3)
# o PESO BATE NO FUNDO (~0,75 s; o ataque no instante 0): pedra e ferro, o grave do poço e a corrente frouxa chacoalhando. (Até a 8ª leva
# este arquivo tinha antes 2,2 s da corrente correndo e o baque só no fim; mas toda sala o toca no instante do pouso, e o baque chegava 2,2 s
# atrasado: a corrente correndo é o `chainRun`, que as salas já tocam quando a peça arranca. DESIGN.md §180)
if want('weight_down'):
    thud = fade(trim(rd(p('boulder_drop.ogg'))), 0, 0.3)
    iron = fade(trim(rd(WM + '/metal_slam_01.ogg', af=rate(0.66, 'lowpass=f=2500,highpass=f=50'))), 0, 0.25)
    deep = fade(trim(rd(f'{BF}/bfh1_hit_02.ogg', af='lowpass=f=900')), 0, 0.3)
    slack = fade(trim(rd(wsh('metal clatter'), af=rate(0.7, 'lowpass=f=4000,highpass=f=150'))), 0, 0.3)
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=400,lowpass=f=6000')), 0, 0.15)
    wr(cut(mix((nrm(thud), 0, 0), (nrm(iron), 0.005, -6), (nrm(deep), 0, -4), (nrm(slack), 0.06, -11), (nrm(grit), 0.1, -22)), 0.75, 0.35),
       'weight_down', peak=-3)
# o CONTRAPESO SOBE (~2,8 s): a lingueta da catraca estala devagar a cada elo puxado, a corrente range sob o peso e, no alto, o ferro trava
if want('weight_up'):
    ratch = fade(rd(wsh('ratchet1'), 0.2, 3.6, rate(0.66, 'lowpass=f=4500,highpass=f=200')), 0.05, 0.3)[:int(2.3 * SR)]
    strain = vary(chain_bed()[int(1.0 * SR):int(3.4 * SR)], 0.7, 0.62)[:int(2.3 * SR)]
    strain = fade(strain, 0.3, 0.3)
    scr = fade(rd(p('scrape-5.ogg'), 0.1, 1.4, 'lowpass=f=1200'), 0.3, 0.4)
    clunk = fade(trim(rd(WM + '/metal_close_01.ogg', af=rate(0.62, 'lowpass=f=3000,highpass=f=50'))), 0, 0.3)
    pawl = fade(trim(rd(K + '/metalLatch.ogg', af=rate(0.6, 'lowpass=f=5000'))), 0, 0.1)
    wr(cut(mix((nrm(ratch), 0, -2), (nrm(strain), 0, -4), (nrm(scr), 0.5, -18), (nrm(clunk), 2.25, 0), (nrm(pawl), 2.33, -7)), 2.95, 0.4),
       'weight_up', peak=-3)
# a CORRENTE CORRENDO NA ROLDANA (laço de 6 s; o motor toca enquanto algo se move, `chain(nível)`, e acompanha a velocidade)
if want('chain_run'):
    wr(loop(chain_bed(), 6.0, 0.35), 'chain_run', peak=-4)
# o ELEVADOR DE PEDRA em movimento (laço de 9 s; `lift(nível)`): o ferro arrastado (bart) bem mais lento e grave, o ronco da plataforma, e a
# corrente por cima
if want('lift_run'):
    iron = level(rd(wsh('dragging metal'), 0.6, 11.8, rate(0.6, 'lowpass=f=800,highpass=f=35')), 0.8, 0.8)
    ch = np.resize(vary(chain_bed(), 0.72, 0.72), len(iron))  # (a corrente, mais lenta, repetida até o fim do ferro)
    wr(loop(mix((rmsn(iron), 0, 0), (rmsn(ch), 0, -9)), 9.0, 1.6), 'lift_run', peak=-4, br='48k')
# o elevador PARTE (~1,9 s): o freio de ferro solta (o portão de ferro, themightyglider), a plataforma dá um tranco, a corrente estica e a
# pedra começa a raspar
if want('lift_start'):
    brake = fade(trim(rd(p('iron_door_0.ogg'), af=rate(0.68, 'lowpass=f=3500,highpass=f=50'))), 0, 0.25)
    slam = fade(trim(rd(WM + '/metal_slam_01.ogg', af=rate(0.6, 'lowpass=f=2000'))), 0, 0.25)
    jolt = fade(trim(rd(p('boulder_drop.ogg'), af='lowpass=f=500'))[:int(0.3 * SR)], 0, 0.15)
    taut = fade(rd(win(8), 1.6, 1.4, rate(0.7, 'highpass=f=100,lowpass=f=3000')), 0.4, 0.3)
    grind = fade(rd(p('stone_door.ogg'), 0.2, 1.3, rate(0.6, 'lowpass=f=900,highpass=f=35')), 0.35, 0.35)
    wr(cut(mix((nrm(brake), 0, 0), (nrm(slam), 0.02, -7), (nrm(jolt), 0.06, -6), (nrm(taut), 0.3, -9), (nrm(grind), 0.35, -6)), 1.95, 0.4),
       'lift_start', peak=-3)
# o elevador CHEGA (~2,2 s): a corrente freia, a plataforma assenta com todo o peso (pedra no fundo e o ferro), a lingueta cai, um pó cai
# e a corrente frouxa chacoalha
if want('lift_stop'):
    run = vary(chain_bed()[:int(1.2 * SR)], 0.95, 0.5)[:int(0.95 * SR)]
    run = fade(run * np.linspace(1, 0.4, len(run)), 0.05, 0.15)
    thud = fade(trim(rd(p('boulder_drop.ogg'))), 0, 0.3)
    seat = fade(trim(rd(C1 + '/slam_02.ogg', af=rate(0.6, 'lowpass=f=1500,highpass=f=40'))), 0, 0.25)
    deep = fade(trim(rd(f'{BF}/bfh1_hit_02.ogg', af='lowpass=f=800')), 0, 0.3)
    pawl = fade(trim(rd(WM + '/lock_open_01.ogg', af=rate(0.7, 'lowpass=f=4000,highpass=f=150'))), 0, 0.12)
    dust = fade(trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=400')), 0, 0.2)
    slack = fade(trim(rd(wsh('jingle3'), af=rate(0.5, 'lowpass=f=3500,highpass=f=150'))), 0, 0.3)
    T = 0.82
    wr(cut(mix((nrm(run), 0, -8), (nrm(thud), T, 0), (nrm(seat), T, -4), (nrm(deep), T + 0.01, -6), (nrm(pawl), T + 0.2, -10),
               (nrm(dust), T + 0.12, -21), (nrm(slack), T + 0.15, -15)), 2.25, 0.5), 'lift_stop', peak=-3)
# a BALANÇA ASSENTA (~1,9 s): o travessão de ferro range no pino (duas oscilações, cada uma menor), as correntes dos pratos tilintam e o
# fiel encosta no batente
if want('scale_settle'):
    cr1 = fade(trim(rd(WM + '/wood_squeak_01.ogg', af=rate(0.55, 'lowpass=f=2800,highpass=f=120'))), 0.02, 0.2)
    cr2 = fade(trim(rd(WM + '/wood_squeak_02.ogg', af=rate(0.6, 'lowpass=f=2600,highpass=f=120'))), 0.02, 0.2)
    j1 = fade(trim(rd(wsh('jingle4'), af=rate(0.72, 'lowpass=f=5000,highpass=f=300'))), 0, 0.2)
    j2 = fade(trim(rd(wsh('jingle3'), af=rate(0.68, 'lowpass=f=4500,highpass=f=300'))), 0, 0.25)
    stop = fade(trim(rd(WM + '/metal_hit_03.ogg', af=rate(0.6, 'lowpass=f=2500,highpass=f=80'))), 0, 0.2)
    wr(cut(mix((nrm(cr1), 0, 0), (nrm(j1), 0.04, -10), (nrm(cr2), 0.62, -6), (nrm(j2), 0.66, -15), (nrm(stop), 1.22, -9)), 1.9, 0.45),
       'scale_settle', peak=-3)
# PEDRA PESADA ARRASTANDO (~2,6 s, sem baque no fim: o motor toca só o trecho que precisar): o bloco enorme no chão de pedra, grave e lento,
# com o pedregulho rolando por baixo e pedrisco
if want('heavy_drag'):
    g1 = rd(p('stone_door.ogg'), 0, None, rate(0.62, 'lowpass=f=1200,highpass=f=30'))
    g2 = rd(p('stone_door.ogg'), 0.3, None, rate(0.7, 'lowpass=f=1400,highpass=f=30'))
    mv = rd(p('move_boulder.ogg'), 0, None, rate(0.7, 'lowpass=f=900'))
    scr = rd(p('scrape-5.ogg'), 0, None, rate(0.7, 'lowpass=f=2400,highpass=f=80'))
    peb = trim(rd(f'{BF}/bfh1_rock_falling_04.ogg', af='highpass=f=300,lowpass=f=5000'))
    wr(fade(cut(mix((nrm(g1), 0, 0), (nrm(g2), 1.1, -3), (nrm(mv), 0.3, -7), (nrm(scr), 0.2, -11), (nrm(peb), 1.3, -20)), 2.6, 0.5), 0.08, 0),
       'heavy_drag', peak=-3)

# ── a TROCA DE FACE do dado (DESIGN.md §147): a assinatura de cada face, curta e baixa (o motor toca por cima do "dado girando na mão") ──
# Fogo: o sopro curto da chama pegando (um bastão de fogo, LEGIT Audio) com três estalos de lareira (fire-1.wav) nos instantes em que o fogo
# corre pelo sulco do glifo (~0,10, 0,22 e 0,34 s; faceflash.ts, fireFrame); ~0,65 s
if want('face_fire'):
    puff = fade(trim(rd(fst(7), 0, 0.7, 'highpass=f=160,lowpass=f=6000')), 0.015, 0.3)
    snap = lambda t0: fade(rd(p('fire-1.wav'), t0 - 0.006, 0.07, 'highpass=f=1400,lowpass=f=9000'), 0.002, 0.04)
    wr(fade(mix((nrm(puff), 0, 0), (nrm(snap(0.509)), 0.10, -9), (nrm(snap(1.122)), 0.22, -12), (nrm(snap(0.798)), 0.34, -14)), 0, 0.12),
       'face_fire', peak=-3)
# Peso: o baque surdo de um peso assentando (o pedregulho caindo, só o grave) com o corpo fosco de um metal grave batido (o "ouro fosco"),
# começando no ataque: o motor o toca no instante do baque visual (0,12 s); ~0,5 s
if want('face_weight'):
    thud = fade(trim(rd(p('boulder_drop.ogg'), af='lowpass=f=520,highpass=f=35')), 0, 0.2)[:int(0.42 * SR)]
    body = fade(trim(rd(f'{C1}/metal_10.ogg', af=rate(0.72, 'lowpass=f=1500,highpass=f=90'))), 0, 0.25)[:int(0.5 * SR)]
    wr(fade(mix((nrm(thud), 0, 0), (nrm(body), 0.004, -11)), 0.002, 0.2), 'face_weight', peak=-3)
# Eco: um toque seco e macio de madeira dura (o motor o repete 0,40 s depois, mais fraco, abafado e com mais sala: o eco); ~0,3 s
if want('face_echo'):
    wr(fade(trim(rd(f'{C1}/hit_04.ogg', af='lowpass=f=3200,highpass=f=120')), 0.002, 0.15)[:int(0.3 * SR)], 'face_echo', peak=-3)

# ══ 7ª leva: O FIM DO CAPÍTULO 2 (DESIGN.md §162) ═════════════════════════════════════════════════════════════════════════
# A placa da porta da Balança Grande SOBE DO CHÃO (~1,45 s; a laje leva 1,2 s na sala, com a curva suave de lá: devagar, depressa, devagar).
# Não é a placa que volta depois do peso (plate_up): é uma laje de 1,4 m que estava escondida e sobe por um trilho de ferro. Embaixo do chão o
# mecanismo solta (o tranco de um mecanismo de verdade, bmaczero, mais grave, e o peso do pedregulho); a pedra sobe raspando (a porta de pedra de
# bonebrah, mais lenta e grave) com o ferro da guia raspando junto (a raspagem de metal da garagem de bart, uma oitava abaixo e abafada), os dois
# acompanhando a velocidade da laje; aos 1,2 s ela assenta rente ao chão (o baque da porta de pedra travando, rubberduck) e a lingueta cai
# (bmaczero), com um grão de pedrisco. Downloads novos: mechanical1.wav e lightclunk1.wav (Mechanical Sounds, bmaczero, CC0, a mesma página das
# travas da placa de pressão da 5ª leva).
if want('plate_rise'):
    T, U = 0.1, 1.2  # (a laje começa a subir aos 0,1 s, quando a trava solta, e chega aos 1,2 s)
    rel = fade(trim(rd(p('mechanical1.wav'), af=rate(0.62, 'lowpass=f=2400,highpass=f=60'))), 0, 0.2)[:int(0.55 * SR)]
    jolt = fade(trim(rd(p('boulder_drop.ogg'), af='lowpass=f=450'))[:int(0.22 * SR)], 0, 0.12)
    n = int((U - T + 0.05) * SR)
    u = np.linspace(0, 1, n)
    speed = (6 * u * (1 - u)) ** 0.8  # (a velocidade da curva suave da sala, que nasce e morre em zero)
    speed = np.maximum(speed, 0.12) * np.interp(u, [0, 0.06, 1], [0, 1, 1])
    grind = rd(p('stone_door.ogg'), 0.25, None, rate(0.7, 'lowpass=f=1500,highpass=f=70'))
    grind = np.resize(grind, n) * speed
    # (o raspar da pedra na pedra, no meio do espectro: é o que o alto-falante do celular deixa passar)
    scr = rd(p('scrape-5.ogg'), 0.1, None, rate(0.8, 'highpass=f=250,lowpass=f=3000'))
    scr = np.resize(rmsn(scr), n) * speed
    rail = rd(f'{WS}/workshop - scrape3.wav', 0.05, None, rate(0.5, 'highpass=f=200,lowpass=f=2600'))
    rail = np.resize(rmsn(rail), n) * speed ** 1.3
    seat = fade(trim(rd(C1 + '/slam_02.ogg', af=rate(0.72, 'lowpass=f=1400,highpass=f=40'))), 0, 0.2)
    mass = fade(trim(rd(p('boulder_drop.ogg'), af='lowpass=f=600'))[:int(0.18 * SR)], 0, 0.1)
    pawl = fade(trim(rd(p('lightclunk1.wav'), af=rate(0.7, 'lowpass=f=3500,highpass=f=150'))), 0, 0.12)
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.12)
    wr(cut(mix((nrm(rel), 0, -6), (nrm(jolt), 0.02, -12), (nrm(grind), T, -4), (nrm(scr), T, -3), (nrm(rail), T, -8), (nrm(seat), U, 0), (nrm(mass), U, -9),
               (nrm(pawl), U + 0.09, -12), (nrm(grit), U + 0.04, -24)), U + 0.45, 0.25), 'plate_rise', peak=-3)

# ══ 8ª leva: OS SONS QUE FALTAVAM NO CAPÍTULO 2 (DESIGN.md §180; docs/cap2/som.md §8) ═════════════════════════════════════════
# Só pedra, ferro, corrente e corda, dos mesmos pacotes (rubberduck, bart, bmaczero, qubodup, Kenney, AntumDeluge, themightyglider). Três
# downloads novos da página das travas (Mechanical Sounds, bmaczero, CC0): rattle1.wav, lightclunk2.wav e squeakyclick2.wav.
MB = lambda n: p(f'{n}.wav')  # bmaczero, Mechanical Sounds


def atk(x, pre=0.006):
    """começa no GOLPE: corta tudo o que vem antes do pico (menos `pre` s), para os baques de várias tomadas baterem juntos no instante 0"""
    i = int(np.argmax(env(x, 0.004)))
    return fade(x[max(0, i - int(pre * SR)):], 0.002, 0)


# A GRADE POUSA NA SOLEIRA (s1, A Placa; ~0,7 s): a sapata de ferro da grade bate na chapa de ferro do chão (ferro em ferro, curto e claro,
# diferente do baque grave do peso), as barras estremecem, e a chapa afunda 3 cm no caixilho com um "clunk" seco (a soleira foi pisada)
if want('gate_sill'):
    shoe = fade(trim(rd(f'{BF}/bfh1_metal_hit_02.ogg', af=rate(0.85, 'highpass=f=90,lowpass=f=6000')), -20), 0, 0.2)
    body = fade(trim(rd(WM + '/metal_slam_01.ogg', af=rate(0.8, 'lowpass=f=3000,highpass=f=60')), -20), 0, 0.2)
    bars = fade(trim(rd(MB('rattle1'), af=rate(0.9, 'highpass=f=250,lowpass=f=5000'))), 0, 0.25)[:int(0.5 * SR)]
    sink = fade(trim(rd(MB('lightclunk2'), af=rate(0.8, 'lowpass=f=3500,highpass=f=100')), -20), 0, 0.12)
    mass = fade(trim(rd(p('boulder_drop.ogg'), af='lowpass=f=400'))[:int(0.2 * SR)], 0, 0.1)
    wr(cut(mix((nrm(shoe), 0, 0), (nrm(body), 0.003, -4), (nrm(bars), 0.02, -15), (nrm(sink), 0.05, -8), (nrm(mass), 0, -12)), 0.7, 0.25),
       'gate_sill', peak=-3)
# O PRATO GRANDE ANDANDO (s2, Os Quatro Pratos; ~1,7 s): a balança de ponte de 1,5 m de curso. O travessão de ferro geme no pino (a dobradiça de
# porta pesada de qubodup, uma oitava abaixo), a coluna do prato corre na guia de ferro (a raspagem baixa da garagem de bart, mais lenta), o ferro
# todo ronca (o ferro arrastado, bem grave) e as correntes tilintam. Some sozinho: o fim do curso é o `pan_stop`
if want('pan_move'):
    L = 1.7
    groan = fade(rd(f'{DSET}/qubodup-DoorOpen07.ogg', 0.0, 0.8, rate(0.5, 'highpass=f=60,lowpass=f=2200')), 0.08, 0.5)
    guide = fade(rd(wsh('quiet scrape'), 1.4, 1.2, rate(0.62, 'highpass=f=120,lowpass=f=2400')), 0.15, 0.6)
    bulk = fade(rd(wsh('dragging metal'), 4.0, 1.2, rate(0.6, 'lowpass=f=900,highpass=f=35')), 0.2, 0.6)
    chain = fade(trim(rd(wsh('jingle3'), af=rate(0.6, 'lowpass=f=4000,highpass=f=300'))), 0, 0.4)
    wr(cut(fade(mix((nrm(groan), 0, 0), (nrm(guide), 0.05, -5), (nrm(bulk), 0, -7), (nrm(chain), 0.3, -17)), 0.06, 0), L, 0.7), 'pan_move', peak=-3)
# O PRATO GRANDE BATE NO FIM DO CURSO (~1 s): a chapa de ferro do prato (que é chão) bate no batente com todo o peso: o ferro grande (rubberduck,
# mais grave), a massa (o pedregulho), o grave surdo do fosso, o ferro que vibra, as grades estremecendo (bmaczero) e as correntes
if want('pan_stop'):
    iron = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.55, 'lowpass=f=2200,highpass=f=40'))), 0, 0.3)
    mass = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=600'))[:int(0.35 * SR)], 0, 0.15)
    deep = fade(trim(rd(f'{BF}/bfh1_hit_02.ogg', af='lowpass=f=800')), 0, 0.3)
    ring = fade(trim(rd(f'{BF}/bfh1_metal_hit_02.ogg', af=rate(0.7, 'highpass=f=150,lowpass=f=4500')), -20), 0, 0.3)
    bars = fade(trim(rd(MB('rattle1'), af=rate(0.7, 'highpass=f=200,lowpass=f=4000'))), 0, 0.3)
    chain = fade(trim(rd(wsh('jingle4'), af=rate(0.6, 'lowpass=f=4000,highpass=f=300'))), 0, 0.3)
    wr(cut(mix((nrm(iron), 0, 0), (nrm(mass), 0, -4), (nrm(deep), 0.005, -5), (nrm(ring), 0.01, -11), (nrm(bars), 0.04, -15),
               (nrm(chain), 0.08, -19)), 1.05, 0.4), 'pan_stop', peak=-3)
# A PEDRA CAINDO NA PEDRA (s5, s8, s9, s13, s14; duas tomadas, em 0 e 1,0 s, ~0,9 s cada): um bloco de pedra pendurado que cai no chão ou em cima
# de outra pedra. A tomada A é o baque cheio (a laje da porta de pedra batendo, rubberduck, mais grave; o pedregulho; o grave surdo) com o estalo
# seco de pedra em pedra no ataque (é ele que deixa ouvir duas pedras caindo quase juntas como duas); a tomada B, pedra caindo em cima de pedra,
# mais seca e um pouco mais alta. O motor alterna as duas quando caem em cadeia
if want('stone_fall'):
    a_mass = fade(atk(rd(C1 + '/slam_02.ogg', af=rate(0.62, 'lowpass=f=1400,highpass=f=40'))), 0, 0.25)
    a_knock = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=2500')), 0, 0.25)
    a_deep = fade(atk(rd(f'{BF}/bfh1_hit_02.ogg', af='lowpass=f=900')), 0, 0.3)
    a_click = fade(trim(rd(f'{BF}/bfh1_rock_hit_01.ogg', af='highpass=f=600,lowpass=f=7000')), 0, 0.05)
    a_grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_04.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.2)
    A = cut(mix((nrm(a_mass), 0, 0), (nrm(a_knock), 0, -2), (nrm(a_deep), 0.004, -6), (nrm(a_click), 0, -9), (nrm(a_grit), 0.05, -22)), 0.9, 0.35)
    b_body = fade(atk(rd(C1 + '/slam_04.ogg', af=rate(0.75, 'lowpass=f=2200,highpass=f=50'))), 0, 0.2)
    b_hit = fade(atk(rd(f'{BF}/bfh1_hit_08.ogg', af=rate(0.8, 'lowpass=f=4000,highpass=f=80'))), 0, 0.2)
    b_mass = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=700'))[:int(0.3 * SR)], 0, 0.12)
    b_click = fade(trim(rd(f'{BF}/bfh1_rock_hit_01.ogg', af=rate(0.85, 'highpass=f=500,lowpass=f=6500'))), 0, 0.05)
    b_grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.15)
    Bt = cut(mix((nrm(b_body), 0, 0), (nrm(b_hit), 0, -3), (nrm(b_mass), 0, -6), (nrm(b_click), 0, -7), (nrm(b_grit), 0.04, -22)), 0.9, 0.35)
    wr(mix((nrm(A), 0, 0), (nrm(Bt), 1.0, -1.5)), 'stone_fall', peak=-3)
# A CORDA QUE QUEIMA E ARREBENTA (s5, s7, s8, s9, s12 a s15, s17, s18; ~0,5 s; o motor o toca no instante em que a peça começa a cair, então o
# estalo vem logo no ataque): as fibras que restavam estalam no fogo (dois estalos de lareira de AntumDeluge) e rasgam (um estalo de fibra seca,
# rubberduck, mais grave), a corda cede (o pano da Kenney, um fio só, com o rangido de corda dela por baixo) e a ponta solta chicoteia no ar (o
# ar curto do rubberduck, baixo)
if want('rope_snap'):
    snap = lambda t0: fade(rd(p('fire-1.wav'), t0 - 0.006, 0.07, 'highpass=f=1200,lowpass=f=9000'), 0.002, 0.04)
    tear = fade(trim(rd(WM + '/wood_cracking_02.ogg', af=rate(0.7, 'highpass=f=400,lowpass=f=6500')), -20), 0, 0.1)
    strain = fade(trim(rd(K + '/creak3.ogg', af=rate(0.8, 'highpass=f=250,lowpass=f=4500')), -25), 0, 0.1)[:int(0.2 * SR)]
    give = fade(trim(rd(K + '/cloth2.ogg', af=rate(0.8, 'highpass=f=200,lowpass=f=6000')), -25), 0.005, 0.15)[:int(0.3 * SR)]
    whip = fade(trim(rd(C2 + '/sfx100v2_air_03.ogg', af=rate(0.8, 'highpass=f=300,lowpass=f=6000')), -25), 0.01, 0.12)
    wr(cut(mix((nrm(snap(0.509)), 0, -6), (nrm(tear), 0.012, 0), (nrm(snap(1.122)), 0.045, -10), (nrm(strain), 0.02, -12), (nrm(give), 0.03, -8),
               (nrm(whip), 0.06, -15)), 0.5, 0.15), 'rope_snap', peak=-3)
# A LINGUETA DA LOUSA VELHA (a C8, s11): TRAVA (~0,45 s): a língua de ferro salta para dentro da fenda num estalo (a trava de bmaczero, mais
# grave; o trinco da Kenney) e a laje de pedra encosta no batente
if want('latch_shut'):
    bolt = fade(trim(rd(MB('clank1'), af=rate(0.8, 'highpass=f=120,lowpass=f=6000')), -20), 0, 0.15)
    tong = fade(trim(rd(K + '/metalLatch.ogg', af=rate(0.7, 'lowpass=f=6000')), -20), 0, 0.08)
    seat = fade(trim(rd(MB('lightclunk1'), af=rate(0.75, 'lowpass=f=3500,highpass=f=120')), -20), 0, 0.1)
    slab = fade(trim(rd(C1 + '/slam_04.ogg', af=rate(0.9, 'lowpass=f=1500')), -20), 0, 0.12)
    wr(cut(mix((nrm(bolt), 0, 0), (nrm(tong), 0.004, -4), (nrm(seat), 0.03, -8), (nrm(slab), 0.01, -12)), 0.45, 0.15), 'latch_shut', peak=-3)
# e SOLTA (~0,5 s): a mola cede (rubberduck), o ferrolho corre para trás rangendo (bmaczero) e a língua sai da fenda com um toque seco; logo
# depois a placa sobe sozinha (o `plate_up` dela)
if want('latch_open'):
    spring = fade(trim(rd(WM + '/metal_spring_01.ogg', af=rate(0.7, 'highpass=f=200,lowpass=f=5000'))), 0, 0.15)
    slide = fade(trim(rd(MB('squeakyclick2'), af=rate(0.8, 'highpass=f=150,lowpass=f=5500'))), 0, 0.12)
    out = fade(trim(rd(MB('lightclunk2'), af=rate(0.9, 'lowpass=f=4000,highpass=f=120'))), 0, 0.1)
    wr(cut(mix((nrm(spring), 0, -6), (nrm(slide), 0.02, 0), (nrm(out), 0.2, -7)), 0.5, 0.12), 'latch_open', peak=-3)

# ══ 9ª leva: OS SINOS DE «DOMINGO» (cap. 3, s4; DESIGN.md §200) ═════════════════════════════════════════════════════════════════
# Um sino de torre é bronze: o golpe do badalo de ferro e, por cima, as parciais do sino (o zumbido uma oitava abaixo, a prima, a TERÇA MENOR que
# dá a cor de sino de igreja, a quinta e o nominal uma oitava acima), cada uma morrendo no seu tempo (o zumbido é o que fica). O jogo não tem
# gravação CC0 de sino grande; tem os SINOS TUBULARES do FluidR3_GM (instrumento real, CC BY 3.0), cujas notas, sobrepostas nas alturas dessas
# parciais, dão o corpo de bronze, com o golpe de ferro fundido de bart (Cast iron clangs, CC0) e o metal longo dele (Metal clang sounds, CC0)
# como o brilho inarmônico que um tubo não tem. Um arquivo só, na altura do sino 1 (Lá 3): o motor toca os outros três mais depressa (Dó, Mi, Sol:
# o sino menor soa mais agudo E mais curto, como na torre). Downloads: fetch_audio.sh (9ª leva); as notas do FluidR3_GM, baixadas aqui
def sfnote(inst, m):
    """uma nota do FluidR3_GM (midi-js-soundfonts), baixada para <pasta>/sf se ainda não estiver lá"""
    raw = os.path.join(SRC, 'sf', f'sf_{inst}_{m}.mp3')
    if not os.path.exists(raw):
        os.makedirs(os.path.join(SRC, 'sf'), exist_ok=True)
        run(['curl', '-s', '-m', '60', '-o', raw, f'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/{inst}-mp3/{name(m)}.mp3'])
    return raw


CI = lambda m: p('x', 'cast_iron_clangs', f'cast iron clangs - Marker #{m}.wav')  # bart: panelas de ferro fundido batidas
CL = lambda m: p('x', 'clangs', f'clang - Marker #{m}.wav')  # bart: metal batido, longo
M27 = lambda n: p('x', 'metal27', '27-Metal-Audio-Samples-blacklodgegames.com', f'{n}_44k_32bit_stereo.wav')  # blacklodgegames: metal batido
NOTE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def name(m):
    return f'{NOTE[m % 12]}{m // 12 - 1}'


def bronze():
    """o sino em Lá 3 (~5,5 s), antes de cortar: o golpe e as parciais"""
    # (as notas do midi-js acabam secas em 3,1 s, ainda soando: cada camada some antes do fim dela)
    tb = lambda m, af='': fade(atk(rd(sfnote('tubular_bells', m), af=af or None), 0.002), 0, 1.0)
    nominal = tb(57, 'highpass=f=300')                              # o tubo em Lá 3: o nominal (440), a 2ª quinta e a oitava de cima
    prime = tb(45, 'lowpass=f=1300')                                # Lá 2: a prima (217 Hz) e a quinta (322)
    tierce = tb(48, 'highpass=f=180,lowpass=f=800')                 # Dó 3: a terça menor (259 Hz), a cor de sino de igreja
    hum = fade(atk(rd(sfnote('tubular_bells', 45), af=rate(0.5, 'lowpass=f=300')), 0.002), 0, 2.0)  # Lá 2 uma oitava abaixo: o zumbido (108 Hz), o que fica
    clap = fade(atk(rd(CI(3), af=rate(0.85, 'highpass=f=140,lowpass=f=4500'))), 0, 0.12)[:int(0.2 * SR)]  # o badalo de ferro batendo
    sheen = fade(atk(rd(CL(4), af='highpass=f=350,lowpass=f=3200')), 0.02, 2.0)  # o metal longo de bart: o brilho que bate e não é afinado
    x = mix((nrm(nominal), 0, 0), (nrm(prime), 0, -4), (nrm(tierce), 0.004, -8), (nrm(hum), 0, -5), (nrm(clap), 0, -7), (nrm(sheen), 0.003, -21))
    return x


if want('sino') or want('sino_preso') or want('sino_rachado'):
    BRZ = bronze()
# O SINO TOCADO (~5,6 s; Lá 3; o motor dá a altura de cada um): o golpe, o corpo de bronze e a cauda, que some devagar
if want('sino'):
    wr(cut(BRZ, 5.6, 1.6), 'sino', peak=-3)
# O SINO PRESO (~0,7 s): a placa afundada segura a corda e o sino fica inclinado, encostado; a sala tenta devolvê-lo e ele só ESTREMECE: o badalo
# bate num bronze que não pode vibrar (o sino abafado, morto em ~0,15 s, só o grave), o golpe surdo de metal (blacklodgegames, mais grave) e o
# cabeçote de madeira rangendo um instante no eixo (Kenney). O motor o toca na altura do sino (o abafado ainda diz qual é)
if want('sino_preso'):
    choke = np.exp(-np.arange(len(BRZ)) / SR / 0.13).astype(np.float32)
    damp = rd(sfnote('tubular_bells', 45), af='lowpass=f=700')[:len(BRZ)]
    dead = mix((nrm(atk(rd(sfnote('tubular_bells', 57), af='lowpass=f=900'), 0.002)), 0, 0), (nrm(atk(damp, 0.002)), 0, -2))
    dead = dead[:int(0.7 * SR)] * choke[:int(0.7 * SR)]
    thud = fade(atk(rd(M27('dull_metal_collision_13'), af=rate(0.62, 'lowpass=f=1100,highpass=f=50'))), 0, 0.2)
    knock = fade(atk(rd(CI(3), af=rate(0.6, 'lowpass=f=1500,highpass=f=60'))), 0, 0.1)[:int(0.15 * SR)]
    creak = fade(trim(rd(K + '/creak1.ogg', af=rate(0.75, 'highpass=f=200,lowpass=f=3000')), -25), 0.01, 0.12)[:int(0.3 * SR)]
    wr(cut(mix((nrm(dead), 0, 0), (nrm(thud), 0, -3), (nrm(knock), 0, -7), (nrm(creak), 0.06, -20)), 0.7, 0.3), 'sino_preso', peak=-3)
# O QUINTO SINO, O RACHADO (~1,4 s): caído no canto, com a racha da boca à cintura. Batido (o dado nele), não canta: o ferro fundido de bart (é ele
# que soa como bronze rachado: curto, áspero, sem nota firme), o corpo do sino em duas alturas quase iguais que batem uma contra a outra (a racha
# separa as metades), morto depressa, e a racha chiando (as grades de bmaczero, bem agudas e baixas)
if want('sino_rachado'):
    a = atk(rd(sfnote('tubular_bells', 52), af='lowpass=f=2500'), 0.002)
    b = atk(rd(sfnote('tubular_bells', 52), af=rate(1.035, 'lowpass=f=2500')), 0.002)
    n = min(len(a), len(b), int(1.4 * SR))
    body = (nrm(a[:n]) + nrm(b[:n]) * 0.9) * np.exp(-np.arange(n) / SR / 0.32).astype(np.float32)
    iron = fade(atk(rd(CI(30), af=rate(0.8, 'highpass=f=90,lowpass=f=5000'))), 0, 0.5)
    buzz = fade(trim(rd(MB('rattle1'), af=rate(1.1, 'highpass=f=1200,lowpass=f=7000'))), 0, 0.2)[:int(0.45 * SR)]
    wr(cut(mix((nrm(iron), 0, 0), (nrm(body), 0, -5), (nrm(buzz), 0.01, -17)), 1.4, 0.6), 'sino_rachado', peak=-3)

# 10ª leva (cap. 3, «Cinzas», DESIGN.md §212): O RISCO DA CASA na porta (~0,85 s). A Casa anota o que viu riscando a PEDRA, e não é o giz da mão
# (o giz é leve, de sopro e pó): a ponta morde a pedra (o estalo de pedra rachando, curto e agudo, rubberduck), raspa um traço áspero (os arrastos
# de AntumDeluge, scrape-3 e scrape-6, mais lentos: pedra contra pedra) e levanta; por baixo, o peso surdo da parede (o pedregulho de
# themightyglider, só o grave) e uns grãos que caem do sulco. É sempre o MESMO risco, qualquer que seja o braseiro anotado (não dá dica)
if want('casa_risco'):
    bite = fade(atk(rd(f'{BF}/bfh1_rock_breaking_03.ogg', af=rate(0.9, 'highpass=f=500,lowpass=f=7000')), 0.002), 0, 0.04)[:int(0.08 * SR)]
    sa = rd(p('scrape-3.ogg'), 0.45, 0.5, rate(0.75, 'highpass=f=280,lowpass=f=6500'))
    sb = rd(p('scrape-6.ogg'), 0.3, 0.5, rate(0.6, 'highpass=f=200,lowpass=f=4000'))
    n = min(len(sa), len(sb))
    stroke = nrm(sa[:n]) + 0.6 * nrm(sb[:n])
    # o traço entra de uma vez (a ponta já mordeu), segura e vai soltando (a mão que levanta)
    stroke = (stroke * np.interp(np.arange(n) / SR, [0, 0.012, 0.28, n / SR], [0, 1, 0.75, 0])).astype(np.float32)
    mass = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=260')), 0.003, 0.2)[:int(0.35 * SR)]
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_04.ogg', af=rate(1.5, 'highpass=f=900,lowpass=f=7000'))), 0, 0.1)
    wr(cut(mix((nrm(stroke), 0.008, 0), (nrm(bite), 0, -3), (nrm(mass), 0, -14), (nrm(grit), 0.42, -20)), 0.85, 0.25), 'casa_risco', peak=-3)

# 11ª leva (cap. 3, «Sempre Embaixo da Luz», DESIGN.md §214): O PASSO DO ESCRIVÃO no tabuleiro da ponte, 18 m acima (~0,95 s: o pé esquerdo em 0,
# o direito em 0,5). Bota em concreto (Metal footsteps on concrete, Thimras, CC0: os passos 4 e 5 da gravação, não o que vai no degrau do
# jogador), um pouco mais grave e sem o agudo; NÃO é o sapato de couro em pedra (Fantozzi) do jogador nem o da ronda dela em «Cinzas»
# (HISTORIA.md E2: nada no som dele lembra a que veio antes). O motor abafa mais, põe longe e no eco do poço
if want('esc_passo'):
    # (os passos da gravação vêm a cada ~0,32 s: cada um é cortado em 0,28 s, antes do ataque do seguinte)
    st = [fade(trim(rd(MS, t0, 0.42, rate(0.9, 'highpass=f=60,lowpass=f=3000')))[:int(0.28 * SR)], 0.002, 0.1) for t0 in (0.89, 1.22)]
    wr(mix((nrm(st[0]), 0, 0), (nrm(st[1]), 0.5, -1)), 'esc_passo', peak=-3, br='48k')

# 12ª leva (cap. 3, «Sozinha», DESIGN.md §216): A MÁQUINA DE ESPELHOS. Só ferro, pedra e engrenagem (das gravações da 1ª, 2ª e 5ª levas: a catraca
# e a garagem de bart, os mecanismos de bmaczero, os arrastos de AntumDeluge, a porta de pedra de bonebrah, o pedregulho de themightyglider).
# O GIRO (~0,9 s): MAIS ou MENOS, o eixo embaixo do chão anda um dente (45°): a trava solta, a catraca corre (mais lenta: dentes grandes), o tambor
# de pedra raspa embaixo (o pedregulho arrastado de themightyglider) e o dente assenta com o grave da máquina inteira. Sempre o mesmo, quantos pilares girem (não dá dica)
if want('maq_giro'):
    rat = fade(rd(wsh('ratchet2'), 0.58, 0.38, rate(0.72, 'highpass=f=120,lowpass=f=5000')), 0.01, 0.12)
    grind = fade(rd(p('move_boulder.ogg'), 0, 0.46, rate(0.7, 'highpass=f=60,lowpass=f=1500')), 0.04, 0.2)
    catch = fade(atk(rd(MB('lightclunk1'), af=rate(0.8, 'lowpass=f=4000'))), 0, 0.08)
    seat = fade(atk(rd(MB('clank1'), af=rate(0.75, 'highpass=f=70,lowpass=f=3000'))), 0, 0.25)
    body = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=220')), 0.003, 0.25)[:int(0.4 * SR)]
    wr(cut(mix((nrm(catch), 0, -8), (nrm(rat), 0.04, 0), (nrm(grind), 0.02, -9), (nrm(seat), 0.5, -3), (nrm(body), 0.5, -12)), 0.95, 0.3), 'maq_giro', peak=-3)
# A TECLA (~0,35 s): o bloco de pedra afunda no console de ferro e a lingueta de baixo estala. Igual para MAIS, MENOS e ABRIR (o motor só deixa o
# ABRIR um pouco mais grave: ninguém sabe, pela tecla, o que a Casa vai dizer)
if want('maq_tecla'):
    clk = fade(atk(rd(MB('lightclunk2'), af=rate(0.9, 'highpass=f=150,lowpass=f=5500'))), 0, 0.1)
    thd = fade(atk(rd(wsh('clink thud'), af=rate(0.8, 'highpass=f=80,lowpass=f=3000')))[:int(0.19 * SR)], 0, 0.08)  # (só o 1º golpe)
    wr(cut(mix((nrm(clk), 0, 0), (nrm(thd), 0.012, -7)), 0.38, 0.12), 'maq_tecla', peak=-3)
# A TAMPA DO FURO (~1,1 s): a laje cintada de ferro corre dentro do tubo (o arrasto de pedra, a porta de pedra por baixo, a cinta de ferro raspando)
# e encosta (o mecanismo e o grave). O motor a toca mais depressa para fechar (0,5 s) e como está para abrir (0,9 s)
if want('maq_tampa'):
    scr = fade(rd(p('scrape-2.ogg'), 0.1, 0.85, rate(0.8, 'highpass=f=90,lowpass=f=3500')), 0.06, 0.2)
    door = fade(rd(p('stone_door.ogg'), 0.25, 0.85, rate(0.85, 'highpass=f=50,lowpass=f=2200')), 0.08, 0.2)
    band = fade(rd(wsh('dragging metal'), 4.1, 0.7, rate(0.8, 'highpass=f=300,lowpass=f=4500')), 0.08, 0.2)
    stop = fade(atk(rd(MB('lightclunk1'), af=rate(0.7, 'lowpass=f=3000'))), 0, 0.1)
    body = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=260')), 0.003, 0.25)[:int(0.4 * SR)]
    wr(cut(mix((nrm(scr), 0, -2), (nrm(door), 0.03, -4), (nrm(band), 0.05, -13), (nrm(stop), 0.86, -4), (nrm(body), 0.86, -9)), 1.15, 0.25), 'maq_tampa', peak=-3)

# 13ª leva (cap. 3, «Encharcada», DESIGN.md §215): A CISTERNA. A ÁGUA CORRENDO pela comporta aberta, de uma bacia para a outra (laço de 12 s): os dois
# laços de água que ainda não estavam no jogo e o que já dá o escorrer do capítulo 2 (100 CC0 SFX #2, rubberduck), um pouco mais lentos (a água
# mais funda e mais pesada), sem o agudo. O motor toca o mesmo laço, mais grave e abafado, no ralo. O mesmo som para qualquer nível (não dá dica)
if want('agua_corre'):
    a = rd(C2 + '/sfx100v2_loop_water_01.ogg', 0, None, rate(0.85, 'highpass=f=120,lowpass=f=4500'))
    b = rd(C2 + '/sfx100v2_loop_water_03.ogg', 0, None, rate(0.85, 'highpass=f=120,lowpass=f=4500'))
    wr(loop(xcat([rmsn(a), rmsn(b)], 0.8), 12, 1.5), 'agua_corre', peak=-3, br='48k')
# O FOGO DO DADO SE AFOGANDO (~1,6 s): a água entra na cesta (o passo molhado do rubberduck, mais grave), a brasa chia e vira vapor (os chiados de
# vapor, o 1º, mais grave) e a chama é sugada (a lufada do Fire Staff da LEGIT Audio ao contrário, como o `burnout`). Só o fogo do DADO: o do eco não
# se molha, e a sala não o toca
if want('afoga'):
    slap = fade(trim(rd(f'{C2}/sfx100v2_footstep_wet_01.ogg', af=rate(0.8, 'highpass=f=250,lowpass=f=6000'))), 0, 0.15)[:int(0.35 * SR)]
    sh = lambda m, r, lp: trim(rd(p('x', 'steam_hisses', f'steam hisses - Marker #{m}.wav'), 0.0, 0.95, rate(r, f'highpass=f=600,lowpass={lp}')))
    hiss = fade(sh(1, 1.0, 'f=9000'), 0.01, 0.3)
    tail = fade(sh(2, 0.75, 'f=6000'), 0.05, 0.6)  # (o vapor continua saindo, mais baixo)
    last = fade(sh(4, 0.6, 'f=4500'), 0.1, 0.7)
    suck = fade(rd(fst(11), 0, 0.6, 'highpass=f=80')[::-1].copy(), 0.2, 0.02)
    wr(cut(mix((nrm(slap), 0, -6), (nrm(hiss), 0.02, 0), (nrm(tail), 0.3, -6), (nrm(last), 0.7, -12), (nrm(suck), 0.05, -10)), 2.0, 0.5), 'afoga', peak=-3)

# 14ª leva (cap. 3, «Todos Contra Mim», DESIGN.md §217): O TRIBUNAL DOS ECOS. Nada novo para baixar: pedra e fogo das levas 1 e 2 (os arrastos de
# AntumDeluge, a porta de pedra de bonebrah, o pedregulho de themightyglider, as pancadas e os grãos do rubberduck, o Fire Staff da LEGIT Audio, os
# estalos de lareira de fire-1.wav).
# A CADEIRA DE PEDRA GIRANDO NO DISCO (um arquivo, duas partes): em 0 o GIRO (~2,45 s, o motor corta no tempo do giro, de 0,6 a 2 s): pedra sobre
# pedra, o disco raspando no aro (dois arrastos de AntumDeluge, bem mais lentos e sem o agudo, emendados) com o peso da cadeira por baixo (a porta
# de pedra de bonebrah, só o grave) e a aspereza da volta (o arrasto pulsa devagar, as irregularidades do disco); em 2,6 s o ASSENTA (~0,5 s): a
# cadeira para, um baque surdo de pedra (a pancada grave do rubberduck, mais lenta), o grave do pedregulho e uns grãos
if want('trib_cadeira'):
    sa = rmsn(rd(p('scrape-1.ogg'), 0.12, 0.9, rate(0.62, 'highpass=f=60,lowpass=f=2000')))
    sb = rmsn(rd(p('scrape-2.ogg'), 0.18, 0.85, rate(0.6, 'highpass=f=60,lowpass=f=1800')))
    scr = level(xcat([sa, sb], 0.35), 0.4, 0.6)
    scr = tremolo(scr, 2.6, 0.3)
    mass = rmsn(rd(p('stone_door.ogg'), 0.15, 1.25, rate(0.68, 'highpass=f=35,lowpass=f=520')))
    mass = level(mass, 0.4, 0.7)
    G = 2.45
    grind = mix((nrm(scr), 0, 0), (nrm(mass), 0.02, -5))[:int(G * SR)]
    grind = fade(grind, 0.06, 0.3)
    thud = fade(atk(rd(f'{BF}/bfh1_hit_02.ogg', af=rate(0.78, 'highpass=f=45,lowpass=f=1300'))), 0, 0.25)[:int(0.5 * SR)]
    body = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=280')), 0.003, 0.2)[:int(0.35 * SR)]
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_04.ogg', af=rate(1.3, 'highpass=f=900,lowpass=f=6000'))), 0, 0.1)[:int(0.3 * SR)]
    seat = cut(mix((nrm(thud), 0, 0), (nrm(body), 0, -7), (nrm(grit), 0.05, -24)), 0.5, 0.2)
    wr(mix((nrm(grind), 0, -1), (nrm(seat), 2.6, 0)), 'trib_cadeira', peak=-3)
# A CHAMA DE PONTOS ERGUENDO (~1,1 s): a mão da testemunha sobe e a língua de fogo dela cresce: o sopro de uma chama parada (o Fire Staff 2 da
# LEGIT Audio, que cresce devagar, sem o golpe de acender), sem o grave e o agudo, entrando de mansinho e indo embora; dois estalos pequenos de
# lareira. O MESMO som para quem VIU e para quem REPETIU (o boato): o som não diz qual
if want('trib_chama'):
    breath = level(rd(fst(2), 0.25, 1.15, rate(0.92, 'highpass=f=220,lowpass=f=3800')), 0.15, 0.5)  # (a chama tremula menos: ela sobe, não sopra)
    breath = (breath * np.interp(np.arange(len(breath)) / SR, [0, 0.28, 0.6, len(breath) / SR], [0, 1, 0.8, 0])).astype(np.float32)
    snap = lambda t0: fade(rd(p('fire-1.wav'), t0 - 0.006, 0.07, 'highpass=f=1200,lowpass=f=7000'), 0.002, 0.04)
    wr(cut(mix((nrm(breath), 0, 0), (nrm(snap(0.509)), 0.3, -17), (nrm(snap(0.798)), 0.62, -20)), 1.1, 0.3), 'trib_chama', peak=-3)

# ══ 15ª leva: OS SONS QUE FALTAVAM NO CAPÍTULO 3 (as salas 6 a 11 e o alçapão do atalho; DESIGN.md §230) ═══════════════════════════════
# Nada novo para baixar: madeira, ferro e pedra das levas 1, 2, 5 e 9 (rubberduck, Kenney, qubodup, bart, bmaczero, blacklodgegames,
# themightyglider). Cinco arquivos; o resto do que faltava nas salas são misturas, no motor, de arquivos que já estavam em public/audio.
# Os de DUAS PARTES (armario, ferro_lingua, alcapao) trazem a 2ª parte mais adiante no mesmo arquivo: o motor toca cada trecho na hora dele.
def shape(x, pts):
    """um envelope desenhado à mão: pts = [(t em s, ganho)], em linha reta de um ponto ao outro"""
    return (x * np.interp(np.arange(len(x)) / SR, [a for a, _ in pts], [b for _, b in pts])).astype(np.float32)


# A PORTA DA CASA (s8, «Ninguém em Casa»; ~2 s): a folha de madeira com cravos gira para dentro em 1,6 s (devagar, depressa, devagar, como na
# sala). O trinco levanta (Kenney), a madeira cede no batente (a porta da Kenney, só o grave), as dobradiças rangem do começo ao fim (as duas
# portas que rangem do 100 CC0 SFX do rubberduck, mais lentas: uma porta pesada), seguindo a velocidade da folha, e ela encosta na parede de
# dentro (madeira em pedra, baixo). É a única porta de madeira do jogo: não pode soar como a laje de pedra
if want('porta_casa'):
    T, U = 0.1, 1.6
    lift = fade(trim(rd(K + '/metalLatch.ogg', af=rate(0.62, 'lowpass=f=5000')), -25), 0, 0.08)
    give = fade(trim(rd(K + '/doorOpen_1.ogg', af=rate(0.8, 'lowpass=f=1800,highpass=f=50')), -25), 0, 0.2)[:int(0.45 * SR)]
    n = int((U - T) * SR)
    u = np.linspace(0, 1, n)
    speed = np.maximum((6 * u * (1 - u)) ** 0.7, 0.1) * np.interp(u, [0, 0.05, 0.93, 1], [0, 1, 1, 0])
    cr1 = rmsn(rd(C1 + '/door_01.ogg', 0.5, None, rate(0.78, 'highpass=f=120,lowpass=f=4200'))[:n]) * speed
    cr2 = rmsn(rd(C1 + '/door_02.ogg', 0.4, None, rate(0.66, 'highpass=f=100,lowpass=f=3000'))[:n]) * speed
    bump = fade(atk(rd(WM + '/wood_close_01.ogg', af=rate(0.7, 'lowpass=f=1100,highpass=f=50'))), 0, 0.15)
    wr(cut(mix((nrm(lift), 0, -9), (nrm(give), 0.01, -7), (nrm(cr1), T, 0), (nrm(cr2), T, -7), (nrm(bump), U + 0.02, -10)), 2.05, 0.3),
       'porta_casa', peak=-3)
# A PORTINHA DE UM ARMÁRIO (s8; duas partes): em 0, ela ABRE (~0,7 s): a dobradiça pequena range (o rangido da Kenney e o da madeira do
# rubberduck); em 0,9 s, ela FECHA (~0,3 s): madeira em madeira, um toque seco e baixo. Os vizinhos a abrem e fecham o dia inteiro: curta e mansa
if want('armario'):
    cr = fade(trim(rd(K + '/creak2.ogg', af=rate(0.85, 'highpass=f=250,lowpass=f=5000')), -30), 0.01, 0.2)[:int(0.7 * SR)]
    sq = fade(trim(rd(WM + '/wood_squeak_02.ogg', af=rate(0.8, 'highpass=f=300,lowpass=f=5000')), -30), 0.02, 0.15)
    opn = cut(mix((nrm(cr), 0, 0), (nrm(sq), 0.3, -10)), 0.75, 0.2)
    tap = fade(atk(rd(WM + '/wood_close_02.ogg', af=rate(1.05, 'lowpass=f=3200,highpass=f=90'))), 0, 0.12)[:int(0.3 * SR)]
    knock = fade(atk(rd(WM + '/wood_hit_08.ogg', af=rate(0.9, 'lowpass=f=2000'))), 0, 0.1)[:int(0.25 * SR)]
    cls = cut(mix((nrm(tap), 0, 0), (nrm(knock), 0.004, -8)), 0.32, 0.12)
    wr(mix((nrm(opn), 0, -2), (nrm(cls), 0.9, 0)), 'armario', peak=-3)
# A LÍNGUA DE FERRO (s9, «Pela Metade»; duas partes): em 0, a barra CORRE na boca do pilar (~1 s: o motor a toca um pouco mais depressa na
# volta, 0,8 s): ferro raspando em ferro e em pedra (as raspagens da garagem de bart, mais lentas e sem o agudo) com o peso da barra por baixo
# (o ferro arrastado, só o grave); em 1,2 s, ela PARA (~0,4 s): a trava de bmaczero, um ferro batido curto do rubberduck e o grave do pilar
if want('ferro_lingua'):
    L = 1.0
    n = int(L * SR)
    bar = level(rd(wsh('scrape3'), 0.3, None, rate(0.66, 'highpass=f=140,lowpass=f=3200'))[:n], 0.3, 0.6)
    gd = rd(wsh('quiet scrape'), 1.0, 1.2, rate(0.6, 'highpass=f=100,lowpass=f=2400'))[:n]
    mass = rd(wsh('dragging metal'), 4.0, 1.0, rate(0.6, 'lowpass=f=800,highpass=f=35'))[:n]
    e = [(0, 0), (0.05, 1), (0.8, 0.85), (L, 0)]
    slide = mix((shape(nrm(bar), e), 0, 0), (shape(nrm(gd), e), 0, -5), (shape(nrm(mass), e), 0, -5))
    clk = fade(atk(rd(MB('clank1'), af=rate(0.78, 'highpass=f=90,lowpass=f=5000'))), 0, 0.2)
    rng = fade(atk(rd(WM + '/metal_hit_03.ogg', af=rate(0.7, 'highpass=f=200,lowpass=f=3500'))), 0, 0.25)
    body = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=300')), 0.003, 0.2)[:int(0.3 * SR)]
    stop = cut(mix((nrm(clk), 0, 0), (nrm(rng), 0.004, -9), (nrm(body), 0, -12)), 0.4, 0.2)
    wr(mix((nrm(slide), 0, -3), (nrm(stop), 1.2, 0)), 'ferro_lingua', peak=-3)
# UMA CONTA DO ÁBACO (s10, «Fique à Vontade»; ~0,3 s): a conta de madeira corre na vareta de ferro (um fio de raspagem, quase nada) e bate nas
# vizinhas (dois toques de madeira dura do rubberduck, mais agudos: contas pequenas). Igual para qualquer conta
if want('conta'):
    run = fade(rd(wsh('quiet scrape'), 2.0, 0.12, rate(1.5, 'highpass=f=1200,lowpass=f=7000')), 0.01, 0.03)
    tok = fade(atk(rd(WM + '/wood_hit_03.ogg', af=rate(1.2, 'highpass=f=300,lowpass=f=6000')), 0.002), 0, 0.12)[:int(0.22 * SR)]
    tok2 = fade(atk(rd(WM + '/wood_hit_06.ogg', af=rate(1.3, 'highpass=f=300,lowpass=f=5000')), 0.002), 0, 0.1)[:int(0.18 * SR)]
    wr(cut(mix((nrm(run), 0, -16), (nrm(tok), 0.07, 0), (nrm(tok2), 0.105, -7)), 0.32, 0.1), 'conta', peak=-3)
# O ALÇAPÃO DO ATALHO (a torre da s10 → o poço do contrapeso da Volta à Biblioteca; duas partes, nos tempos da tampa em c2elevador.ts). Em 0, o
# FERROLHO corre (0 a 0,35 s: o ferrolho enferrujado de bmaczero, o ferro abrindo do rubberduck, o fim do curso) e a TAMPA SOBE (0,45 a 1,55 s,
# depressa no começo e cada vez mais devagar: a dobradiça pesada de qubodup, quase uma oitava abaixo, e a porta de ferro de themightyglider, só
# o grave; uns grãos caem da beira). Em 1,9 s, a tampa BATE EM PÉ (~1 s): a chapa de ferro grossa no batente (a pancada de ferro do rubberduck,
# mais grave; o metal longo de bart, que morre depressa; o metal surdo de blacklodgegames), o peso, as ferragens estremecendo e o pó
if want('alcapao'):
    bolt = fade(trim(rd(MB('squeakyclick2'), af=rate(0.72, 'highpass=f=120,lowpass=f=5000')), -30), 0.01, 0.12)[:int(0.4 * SR)]
    rasp = fade(rd(WM + '/metal_open_01.ogg', 0, 0.3, rate(0.75, 'highpass=f=150,lowpass=f=4000')), 0.005, 0.15)
    home = fade(atk(rd(MB('lightclunk2'), af=rate(0.75, 'lowpass=f=3500,highpass=f=100'))), 0, 0.1)
    n = int(1.1 * SR)
    u = np.linspace(0, 1, n)
    sp = np.maximum((1 - u) ** 1.2, 0.1) * np.interp(u, [0, 0.06, 0.94, 1], [0, 1, 1, 0])
    groan = rmsn(rd(f'{DSET}/qubodup-DoorOpen07.ogg', 0.0, None, rate(0.52, 'highpass=f=70,lowpass=f=2600'))[:n]) * sp
    iron = rmsn(np.resize(rd(p('iron_door_0.ogg'), 0, None, rate(0.6, 'highpass=f=50,lowpass=f=1500')), n)) * sp
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.12)
    A = cut(mix((nrm(bolt), 0, 2), (nrm(rasp), 0.02, -4), (nrm(home), 0.3, -3), (nrm(groan), 0.45, -2), (nrm(iron), 0.45, -8), (nrm(grit), 0.8, -24)), 1.7, 0.15)
    ring = atk(rd(CL(6), af=rate(0.72, 'highpass=f=80,lowpass=f=2600')), 0.003)[:int(0.95 * SR)]
    ring = (ring * np.exp(-np.arange(len(ring)) / SR / 0.3)).astype(np.float32)
    slam = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.6, 'lowpass=f=2400,highpass=f=40'))), 0, 0.3)
    dull = fade(atk(rd(M27('dull_metal_collision_11'), af=rate(0.7, 'lowpass=f=3000,highpass=f=80')))[:int(0.8 * SR)], 0, 0.4)
    mass = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=420'))[:int(0.3 * SR)], 0, 0.15)
    bars = fade(trim(rd(MB('rattle1'), af=rate(0.75, 'highpass=f=250,lowpass=f=4500')))[:int(0.5 * SR)], 0, 0.25)
    dust = fade(trim(rd(f'{BF}/bfh1_rock_falling_04.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.2)
    Bt = cut(mix((nrm(slam), 0, 0), (nrm(ring), 0, -5), (nrm(dull), 0.003, -6), (nrm(mass), 0, -7), (nrm(bars), 0.03, -17), (nrm(dust), 0.12, -24)), 1.0, 0.4)
    wr(mix((nrm(A), 0, -4), (nrm(Bt), 1.9, 0)), 'alcapao', peak=-3)

# ══ 16ª leva: O PRÓLOGO EM MURAL (DESIGN.md §238) ═══════════════════════════════════════════════════════════════════════════════════
# Nada novo para baixar: o giz (chalk_drawing_01/02), a faca da Kenney raspando (knifeSlice, knifeSlice2) e o Fire Staff da LEGIT Audio (as faíscas
# do 21, a lufada do 11). Dois arquivos; o resto do prólogo (o fogo pegando, o fogo aceso, os estalos, o vento, as rajadas, o fogo apagando) são
# os arquivos de sempre, misturados no motor (audio.ts, `prologo`).
# O ISQUEIRO (pro_risca.mp3, três tentativas em 0, 0,5 e 1,1 s): o fogo do braseiro a giz tenta pegar como quem risca uma pederneira. Cada
# tentativa é a roda raspando na pedra (o raspar da faca da Kenney, mais depressa e só o agudo: um «tchk» curto) e as faíscas (estalos soltos do
# bastão de fogo); a 2ª e a 3ª trazem um sopro de chama que morre (a lufada do bastão, curta e abafada), a 3ª um pouco mais longo
if want('pro_risca'):
    KS, KS2 = K + '/knifeSlice.ogg', K + '/knifeSlice2.ogg'
    rasp = lambda src, ss, r: fade(rd(src, ss, 0.15, rate(r, 'highpass=f=1800,lowpass=f=11000')), 0.003, 0.06)
    spark = lambda t: fade(atk(rd(fst(21), t - 0.012, 0.1, 'highpass=f=1500'), 0.002), 0, 0.05)
    puff = lambda L: fade(trim(rd(fst(11), 0, L + 0.2, 'highpass=f=150,lowpass=f=3200')), 0.03, L * 0.7)[:int(L * SR)]
    A = cut(mix((nrm(rasp(KS2, 0.19, 1.4)), 0, 0), (nrm(spark(0.30)), 0.05, -5), (nrm(spark(0.38)), 0.1, -12)), 0.36, 0.12)
    B = cut(mix((nrm(rasp(KS, 0.2, 1.3)), 0, 0), (nrm(spark(0.50)), 0.04, -7), (nrm(puff(0.32)), 0.04, -9), (nrm(spark(0.70)), 0.17, -14)), 0.42, 0.15)
    C = cut(mix((nrm(rasp(KS2, 0.2, 1.2)), 0, -1), (nrm(spark(1.14)), 0.05, -6), (nrm(puff(0.5)), 0.04, -6), (nrm(spark(1.48)), 0.22, -13), (nrm(spark(1.72)), 0.36, -16)), 0.6, 0.2)
    wr(mix((A, 0, -1), (B, 0.5, 0), (C, 1.1, 0)), 'pro_risca', peak=-3)
# O GIZ RISCANDO O MURAL (pro_giz.mp3, laço de ~3 s): as duas gravações de giz na pedra, só a parte em que o giz anda, cada pedaço no mesmo nível
# e emendados um no outro (para a frente, de trás para a frente, um pouco mais devagar ou mais depressa: a mão nunca risca igual), e o laço
# fechado sem estalo. O motor o liga e desliga a cada traço do desenho (a ponta do giz andando) e muda a altura com a direção do traço
if want('pro_giz'):
    g1 = active(rd(p('chalk_drawing_01.mp3'), af='highpass=f=250,lowpass=f=9500'), -22)
    g2 = active(rd(p('chalk_drawing_02.mp3'), af='highpass=f=250,lowpass=f=9500'), -22)
    sp = lambda x, r: vary(x, r, r)
    parts = [g1, g2, sp(g1[::-1].copy(), 0.94), sp(g2, 1.06), sp(g1, 0.97), sp(g2[::-1].copy(), 0.95), g1[::-1].copy()]
    parts = [level(rmsn(x), 0.12, 0.55) for x in parts]
    x = xcat(parts, 0.05)
    wr(loop(x, (len(x) / SR) - 0.15, 0.12), 'pro_giz', peak=-3)

# ══ 17ª leva: A VIAGEM ENTRE AS METADES, a cabine do poço (DESIGN.md §239) ═════════════════════════════════════════════════════════
# A gaiola de ferro pendurada em correntes desce 18 m num poço de rocha, da Casa (cap. 3) ao templo antigo (cap. 4). Só ferro, corrente, pedra,
# água e ar. Dois downloads novos, os dois CC0 (OpenGameArt): a porta de elevador velho de sinny (old_elevator_door.mp3: a grade correndo e o
# baque) e o ambiente de caverna de jaggedstone (dungeon_ambient_1_0.ogg: o vento grave e as gotas de uma caverna, o fundo do poço). O resto vem
# das levas 1, 2, 5 e 8 (bart, qubodup, rubberduck, bmaczero, themightyglider). A água do meio, o vento do poço e as gotas são os arquivos que o
# jogo já tem (c2_trickle, agua_corre, c2_air, wind, drip, drip2), misturados no motor (audio.ts, `viagem`/`viagemCena`).
ELEV = p('old_elevator_door.mp3')  # sinny: a porta de um elevador velho correndo e batendo (o baque em ~1,9 s)
# A GRADE DA CABINE (vg_grade.mp3; duas partes). Em 0, ela DESCE (a porta da cabine fecha: 1,1 s na arte, devagar, depressa, devagar): a trava
# solta (bmaczero), a grade corre pesada na guia (a porta do elevador velho de sinny, um pouco mais lenta, do meio do curso até o baque, com o
# trilho raspando por baixo: a raspagem da garagem de bart) e BATE na soleira em ~1,1 s (o baque da porta do elevador, a pancada de ferro do
# rubberduck mais grave, o peso do pedregulho; as barras estremecem e as correntes da gaiola tilintam). Em 2,3 s, ela SOBE (1,2 s): o ferrolho
# solta, a corrente puxa (o guincho de bart), a grade corre de volta, sem baque, e encosta no batente de cima com um estalo de trava
VG_ABRE = 2.3
if want('vg_grade'):
    rel = fade(atk(rd(MB('lightclunk2'), af=rate(0.75, 'lowpass=f=3500,highpass=f=100'))), 0, 0.12)
    sl = rd(ELEV, 0.9, 2.2, rate(0.92, 'highpass=f=45,lowpass=f=6500'))
    sl = shape(sl, [(0, 0.15), (0.3, 0.8), (0.9, 1), (len(sl) / SR, 1)])
    rail = rd(wsh('scrape3'), 0.1, 1.2, rate(0.5, 'highpass=f=150,lowpass=f=2400'))
    rail = shape(rmsn(rail), [(0, 0), (0.25, 0.7), (0.95, 1), (1.12, 0), (len(rail) / SR, 0)])
    T = 1.09  # (o baque da porta do elevador, na gravação mais lenta)
    slam = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.62, 'lowpass=f=2200,highpass=f=40'))), 0, 0.3)
    mass = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=450'))[:int(0.25 * SR)], 0, 0.12)
    bars = fade(trim(rd(MB('rattle1'), af=rate(0.8, 'highpass=f=250,lowpass=f=4500')))[:int(0.55 * SR)], 0, 0.3)
    jing = fade(trim(rd(wsh('jingle3'), af=rate(0.62, 'lowpass=f=4000,highpass=f=300'))), 0, 0.3)
    A = cut(mix((nrm(rel), 0, -9), (nrm(sl), 0.02, 0), (nrm(rail), 0.02, -12), (nrm(slam), T, -5), (nrm(mass), T, -8), (nrm(bars), T + 0.03, -15),
                (nrm(jing), T + 0.08, -18)), 2.15, 0.5)
    bolt = fade(atk(rd(MB('clank1'), af=rate(0.85, 'highpass=f=100,lowpass=f=5000'))), 0, 0.15)
    pull = fade(rd(win(7), 0.15, 1.2, rate(0.82, 'highpass=f=120,lowpass=f=4000')), 0.1, 0.3)
    up = rd(ELEV, 0.45, 1.25, rate(1.0, 'highpass=f=60,lowpass=f=6000'))
    up = shape(up, [(0, 0), (0.2, 0.75), (0.7, 1), (1.05, 0.5), (1.25, 0)])
    top = fade(atk(rd(MB('lightclunk1'), af=rate(0.8, 'lowpass=f=3500,highpass=f=120'))), 0, 0.12)
    tink = fade(atk(rd(WM + '/metal_hit_03.ogg', af=rate(0.85, 'highpass=f=200,lowpass=f=4000'))), 0, 0.25)
    B = cut(mix((nrm(bolt), 0, -6), (nrm(pull), 0.08, -10), (nrm(up), 0.1, 0), (nrm(top), 1.22, -6), (nrm(tink), 1.23, -14)), 1.75, 0.3)
    wr(mix((nrm(A), 0, 0), (nrm(B), VG_ABRE, -2)), 'vg_grade', peak=-3)
# O TRANCO (vg_tranco.mp3, ~1,8 s): a cabine PEGA O PESO. Lá em cima o freio de ferro solta (o portão de ferro de themightyglider, abafado: longe),
# a gaiola cai os centímetros da folga (o pedregulho e o ferro grande do rubberduck, graves), a corrente ESTICA (o guincho de bart, mais lento) e
# o ferro da gaiola geme no gancho (a dobradiça pesada de qubodup, duas oitavas abaixo); as barras estremecem e as correntes tilintam
if want('vg_tranco'):
    brake = fade(atk(rd(p('iron_door_0.ogg'), af=rate(0.66, 'lowpass=f=1800,highpass=f=50'))), 0, 0.25)
    drop = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=420'))[:int(0.35 * SR)], 0, 0.18)
    slam = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.55, 'lowpass=f=1600,highpass=f=40'))), 0, 0.3)
    taut = fade(rd(win(8), 1.6, 1.3, rate(0.62, 'highpass=f=90,lowpass=f=2800')), 0.25, 0.4)
    groan = fade(rd(f'{DSET}/qubodup-DoorOpen04.ogg', 0.25, 0.7, rate(0.42, 'highpass=f=60,lowpass=f=1800')), 0.2, 0.45)
    bars = fade(trim(rd(MB('rattle1'), af=rate(0.72, 'highpass=f=250,lowpass=f=4000')))[:int(0.5 * SR)], 0, 0.3)
    jing = fade(trim(rd(wsh('jingle4'), af=rate(0.6, 'lowpass=f=3500,highpass=f=250'))), 0, 0.3)
    wr(cut(mix((nrm(brake), 0, -7), (nrm(drop), 0.12, 0), (nrm(slam), 0.125, -6), (nrm(taut), 0.2, -8), (nrm(groan), 0.3, -6), (nrm(bars), 0.15, -15),
               (nrm(jing), 0.2, -17)), 1.85, 0.5), 'vg_tranco', peak=-3)
# A PARADA NO MEIO (vg_para.mp3, ~2,7 s; o aparelho lento): o freio MORDE lá em cima (o portão de ferro, mais grave, e a catraca da garagem de bart
# travando), a cabine dá o tranco forte (o ferro grande, o pedregulho e o grave do fosso do rubberduck) e fica BALANÇANDO nas correntes: as correntes
# chacoalham e a gaiola range no gancho a cada ida e volta (~0,65 s), cada vez menos; uns grãos caem da parede
if want('vg_para'):
    bite = fade(atk(rd(p('iron_door_0.ogg'), af=rate(0.55, 'lowpass=f=1500,highpass=f=40'))), 0, 0.3)
    pawl = fade(rd(wsh('ratchet2'), 0.0, 0.5, rate(0.6, 'lowpass=f=4000,highpass=f=200')), 0.005, 0.2)
    slam = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.5, 'lowpass=f=1800,highpass=f=35'))), 0, 0.35)
    drop = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=500'))[:int(0.4 * SR)], 0, 0.2)
    deep = fade(atk(rd(f'{BF}/bfh1_hit_02.ogg', af='lowpass=f=700')), 0, 0.3)
    swing = []
    for i, (src, r, g) in enumerate(((wsh('jingle2'), 0.62, -9), (wsh('jingle'), 0.6, -13), (wsh('jingle5'), 0.58, -17), (wsh('jingle3'), 0.56, -21))):
        swing.append((nrm(fade(trim(rd(src, af=rate(r, 'lowpass=f=3800,highpass=f=250'))), 0.005, 0.25)[:int(0.6 * SR)]), 0.12 + 0.65 * i, g))
    cr = lambda n, ss, r: fade(rd(f'{DSET}/qubodup-DoorOpen0{n}.ogg', ss, 0.55, rate(r, 'highpass=f=60,lowpass=f=1900')), 0.12, 0.3)
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_06.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.2)
    wr(cut(mix((nrm(bite), 0, -5), (nrm(pawl), 0.02, -12), (nrm(slam), 0.06, -2), (nrm(drop), 0.06, 0), (nrm(deep), 0.07, -5), *swing,
               (nrm(cr(3, 0.5, 0.48)), 0.3, -8), (nrm(cr(4, 0.25, 0.45)), 0.95, -13), (nrm(cr(3, 0.5, 0.5)), 1.6, -18), (nrm(grit), 0.25, -22)), 2.7, 0.6),
       'vg_para', peak=-3)
# A CHEGADA NO FUNDO (vg_chega.mp3, ~2 s): a cabine assenta nos batentes do fundo (o pedregulho, o ferro grande do rubberduck, mais leve que a
# parada: ela chega devagar) e BALANÇA curto nas correntes (o balanço da arte: idas e voltas a ~0,35 s, morrendo): a gaiola range duas vezes, a
# corrente frouxa chacoalha e a lingueta do batente cai
if want('vg_chega'):
    seat = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=520'))[:int(0.4 * SR)], 0, 0.2)
    iron = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.62, 'lowpass=f=2000,highpass=f=40'))), 0, 0.3)
    bars = fade(trim(rd(MB('rattle1'), af=rate(0.85, 'highpass=f=250,lowpass=f=4500')))[:int(0.45 * SR)], 0, 0.25)
    cr = lambda n, ss, r: fade(rd(f'{DSET}/qubodup-DoorOpen0{n}.ogg', ss, 0.45, rate(r, 'highpass=f=60,lowpass=f=2000')), 0.1, 0.25)
    slack = fade(trim(rd(wsh('jingle3'), af=rate(0.55, 'lowpass=f=3500,highpass=f=200'))), 0, 0.3)
    pawl = fade(atk(rd(WM + '/lock_open_01.ogg', af=rate(0.7, 'lowpass=f=4000,highpass=f=150'))), 0, 0.12)
    wr(cut(mix((nrm(seat), 0, 0), (nrm(iron), 0.004, -6), (nrm(bars), 0.02, -15), (nrm(cr(4, 0.25, 0.47)), 0.12, -8), (nrm(slack), 0.2, -15),
               (nrm(cr(3, 0.5, 0.5)), 0.5, -14), (nrm(pawl), 0.7, -13)), 2.0, 0.5), 'vg_chega', peak=-3)
# A MÁQUINA LÁ EM CIMA (vg_maquina.mp3, laço de 8 s): o tambor do guincho gira e a corrente corre nele (o guincho de bart, mais lento e grave), a
# engrenagem bate dente a dente (a catraca da garagem de bart, bem mais lenta: um dente grande a cada ~0,6 s), o ferro do tambor ronca (o ferro
# arrastado, só o grave) e a ROLDANA geme a cada volta (a dobradiça pesada de qubodup, uma oitava abaixo; uma volta a cada 2 s, sempre igual:
# é uma máquina). O motor muda a velocidade com a da cabine e abafa com a distância (ela fica lá em cima, cada vez mais longe)
if want('vg_maquina'):
    L, X = 8.0, 0.5
    n = int((L + X) * SR)
    ch = np.resize(level(vary(chain_bed(), 0.78, 0.78), 0.5, 0.8), n)
    gear = np.resize(level(rd(wsh('ratchet1'), 0.1, None, rate(0.55, 'lowpass=f=3500,highpass=f=120')), 0.4, 0.5), n)
    drum = np.resize(level(rd(wsh('dragging metal'), 0.6, 11.8, rate(0.5, 'lowpass=f=600,highpass=f=30')), 0.8, 0.8), n)
    groan = fade(rd(f'{DSET}/qubodup-DoorOpen07.ogg', 0.0, 0.8, rate(0.5, 'highpass=f=60,lowpass=f=2000')), 0.12, 0.45)
    bed = mix((rmsn(ch), 0, 0), (rmsn(gear), 0, -9), (rmsn(drum), 0, -3), *[(rmsn(groan), 0.6 + 2.0 * i, -2) for i in range(4)])
    wr(loop(bed[:n], L, X), 'vg_maquina', peak=-4, br='48k')
# A CAVERNA DO FUNDO (vg_caverna.mp3, laço de 15 s): o ambiente de caverna de jaggedstone (o vento grave de uma caverna enorme e umas gotas longe),
# um trecho sem os sopros fortes, emendado sem estalo. É o fundo do poço, o templo antigo do capítulo 4: entra embaixo e fica um pouco na chegada
if want('vg_caverna'):
    wr(loop(rd(p('dungeon_ambient_1_0.ogg'), 24.3, 17.2, 'highpass=f=30,lowpass=f=7000'), 15.0, 2.0), 'vg_caverna', peak=-3, br='48k')

# ══ 18ª leva: O CAPÍTULO 4, A TROCA (docs/cap4/som.md) ═══════════════════════════════════════════════════════════════════
# Um pacote novo: Fantasy Accessory SFX Library (Vehicle, CC0), só os vidros. O resto vem da 1ª, 2ª e 5ª levas. Os arquivos de várias partes têm
# as partes nos tempos marcados aqui (o motor os toca com `off`/`dur`: audio.ts, C4_AT)
AC = p('x', 'accessory', 'sfx')


def at(parts, L):
    """as partes nos tempos delas, em L s exatos, sem o que fica abaixo de ~40 Hz (só gasta volume: o alto-falante do celular não o toca)"""
    x = mix(*parts)
    x = np.pad(x, (0, max(0, int(L * SR) - len(x))))
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return cut(np.fft.irfft(np.fft.rfft(x) * np.clip((f - 25) / 20, 0, 1), len(x)).astype(np.float32), L, 0.01)


# A TROCA (c4_troca.mp3, ~1,05 s, duas partes). 0: a pedra CORRENDO de um lugar ao outro (0,46 s: o arrasto de AntumDeluge, o sopro do ar que ela
# leva, crescendo até o meio e morrendo; o motor a toca duas vezes, uma da esquerda para a direita e a outra de trás para a frente e ao contrário:
# as duas coisas se cruzam). 0,55: a pedra ASSENTANDO no lugar da outra (seca, com corpo; o motor toca duas, em duas alturas)
if want('c4_troca'):
    n = int(0.46 * SR)
    w = np.sin(np.linspace(0, np.pi, n)) ** 1.3
    drag = rd(p('scrape-2.ogg'), 0.35, 0.5, 'highpass=f=140,lowpass=f=3200')[:n]
    fine = rd(p('scrape-6.ogg'), 0.3, 0.5, 'highpass=f=700,lowpass=f=5200')[:n]
    air = rd(C2 + '/sfx100v2_air_03.ogg', 0, None, rate(0.8, 'highpass=f=250,lowpass=f=4000'))
    air = np.pad(air, (0, max(0, n - len(air))))[:n]
    go = nrm(mix((rmsn(drag), 0, 0), (rmsn(fine), 0, -9), (rmsn(air), 0, -5)))[:n] * w
    knock = fade(atk(rd(C1 + '/slam_04.ogg', af=rate(0.95, 'highpass=f=70,lowpass=f=2600'))), 0, 0.12)[:int(0.3 * SR)]
    stone = fade(atk(rd(C2 + '/sfx100v2_stones_02.ogg', af=rate(0.72, 'highpass=f=250,lowpass=f=5200'))), 0, 0.15)[:int(0.35 * SR)]
    body = fade(atk(rd(p('boulder_drop.ogg'), af=rate(1.35, 'lowpass=f=520'))), 0, 0.1)[:int(0.2 * SR)]
    seat = fade(mix((nrm(knock), 0, 0), (nrm(stone), 0.003, -5), (nrm(body), 0, -5)), 0, 0.12)
    wr(at([(nrm(go), 0, -6), (nrm(seat), 0.55, 0)], 1.02), 'c4_troca')
# UMA PEDRA GRANDE ASSENTA (c4_pedra.mp3, ~0,75 s): o último palmo raspando, o baque com todo o peso, uns grãos. Tambores, blocos, bancos e estelas:
# o mesmo arquivo, mais grave quanto maior a pedra
if want('c4_pedra'):
    rub = rd(p('move_boulder.ogg'), 0.25, 0.2, 'highpass=f=60,lowpass=f=1600')
    rub = fade(rub, 0.08, 0.05)
    hit = fade(atk(rd(p('boulder_drop.ogg'), af='lowpass=f=1100,highpass=f=35')), 0, 0.3)[:int(0.5 * SR)]
    slab = fade(atk(rd(C1 + '/slam_02.ogg', af=rate(0.9, 'highpass=f=60,lowpass=f=2200'))), 0, 0.25)
    grit = fade(trim(rd(f'{BF}/bfh1_rock_falling_08.ogg', af='highpass=f=500,lowpass=f=6000')), 0, 0.15)
    face = fade(atk(rd(C1 + '/slam_04.ogg', af=rate(0.72, 'highpass=f=250,lowpass=f=3000'))), 0, 0.15)  # (o estalo de pedra em pedra: o que o celular toca)
    wr(at([(nrm(rub), 0, -7), (nrm(hit), 0.15, -3), (nrm(slab), 0.15, -4), (nrm(face), 0.15, -2), (nrm(grit), 0.2, -16)], 0.75), 'c4_pedra')
# A TÁBUA DO ARQUIVO (c4_tabua.mp3, duas partes): uma lousa fina de pedra. 0: sai do nicho (raspa a borda, 0,38 s); 0,5: entra e encosta no fundo
# (o raspar curto e o toque claro de pedra fina, com o oco do nicho atrás)
if want('c4_tabua'):
    out = fade(rd(p('scrape-3.ogg'), 0.35, 0.38, 'highpass=f=350,lowpass=f=6500'), 0.05, 0.22)
    lift = fade(atk(rd(f'{BF}/bfh1_rock_hit_01.ogg', af=rate(0.8, 'highpass=f=300,lowpass=f=5000'))), 0, 0.05)
    slip = fade(rd(p('scrape-3.ogg'), 0.8, 0.2, 'highpass=f=350,lowpass=f=6000'), 0.03, 0.06)
    clack = fade(atk(rd(C2 + '/sfx100v2_stones_01.ogg', af=rate(0.85, 'highpass=f=250,lowpass=f=5500'))), 0, 0.12)[:int(0.25 * SR)]
    hollow = fade(atk(rd(WM + '/wood_hit_05.ogg', af=rate(0.8, 'highpass=f=90,lowpass=f=1100'))), 0, 0.12)[:int(0.25 * SR)]
    wr(at([(nrm(lift), 0, -9), (nrm(out), 0.01, -5), (nrm(slip), 0.5, -8), (nrm(clack), 0.66, 0), (nrm(hollow), 0.662, -5)], 0.98), 'c4_tabua')
# A VIGA CEDE (c4_viga.mp3, ~2,3 s): 0 a 0,75 s ela GEME e treme no lugar (os tempos da sala: 0,6 s até o tremor cheio; a pedra dobrando, o arrasto
# uma oitava abaixo, trepidando), aos 0,8 s o escuro já caiu e ouve-se a QUEDA: 17 m de pedra no chão, a 2ª ponta logo depois, o entulho assentando
if want('c4_viga'):
    groan = rd(p('scrape-1.ogg'), 0.1, 1.0, rate(0.5, 'highpass=f=110,lowpass=f=1600'))[:int(0.95 * SR)]
    groan = fade(tremolo(groan * np.linspace(0.25, 1, len(groan)), 9.7, 0.5), 0.03, 0.12)
    mass = rd(p('stone_door.ogg'), 0.1, 0.9, rate(0.7, 'highpass=f=35,lowpass=f=420'))[:int(0.95 * SR)]
    mass = fade(tremolo(mass, 7.5, 0.4, 1.0), 0.08, 0.1)
    crack = lambda n, r, lp: fade(trim(rd(f'{BF}/bfh1_rock_breaking_0{n}.ogg', af=rate(r, f'highpass=f=150,lowpass=f={lp}'))), 0, 0.2)
    dust = fade(trim(rd(f'{BF}/bfh1_rock_falling_03.ogg', af='highpass=f=600,lowpass=f=7000')), 0.05, 0.2)
    fall = fade(atk(rd(p('boulder_drop.ogg'), af=rate(0.62, 'lowpass=f=900,highpass=f=28'))), 0, 0.5)
    deep = fade(atk(rd(f'{BF}/bfh1_hit_02.ogg', af=rate(0.75, 'lowpass=f=900'))), 0, 0.4)
    two = fade(atk(rd(C1 + '/slam_02.ogg', af=rate(0.6, 'lowpass=f=1300,highpass=f=35'))), 0, 0.4)
    rub = fade(trim(rd(f'{BF}/bfh1_rock_falling_01.ogg', af=rate(0.8, 'highpass=f=200,lowpass=f=4500'))), 0, 0.3)
    wr(at([(nrm(groan), 0, -3), (nrm(mass), 0, -9), (nrm(crack(1, 0.7, 4500)), 0.12, -9), (nrm(dust), 0.2, -14),
           (nrm(fall), 0.86, 0), (nrm(deep), 0.865, -4), (nrm(crack(2, 0.75, 5000)), 0.88, -5), (nrm(two), 1.07, -5), (nrm(rub), 1.05, -8)], 2.3)
       * np.interp(np.arange(int(2.3 * SR)) / SR, [0, 1.6, 2.3], [1, 1, 0]).astype(np.float32), 'c4_viga')
# OS FERROS PRENDEM A VIGA (c4_ferros.mp3, ~1,1 s): os dois ferros correm na pedra (0,35 s, o tempo da sala) e mordem; a viga assenta neles com um tranco
if want('c4_ferros'):
    slide = rd(wsh('scrape5'), 0.7, 0.4, rate(0.75, 'highpass=f=150,lowpass=f=4200'))[:int(0.36 * SR)]
    slide = fade(slide * np.linspace(0.5, 1, len(slide)), 0.02, 0.03)
    bite = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.72, 'highpass=f=70,lowpass=f=2600'))), 0, 0.3)
    pin = fade(atk(rd(MB('clank1'), af=rate(0.7, 'highpass=f=120,lowpass=f=4000'))), 0, 0.2)
    rest = fade(atk(rd(p('boulder_drop.ogg'), af=rate(0.75, 'lowpass=f=600,highpass=f=30'))), 0, 0.35)
    wr(at([(nrm(slide), 0, -9), (nrm(bite), 0.34, -2), (nrm(pin), 0.35, -7), (nrm(pin), 0.43, -11), (nrm(rest), 0.4, -1)], 1.1), 'c4_ferros')
# O RISCO DO CRISTAL (c4_risco.mp3, duas partes). 0: a ponta de vidro riscando a pedra molhada (0,36 s: a rolha torcendo no vidro e o arrasto fino);
# 0,45: o vidro tocado, um fio que fica (0,75 s: o vidro do rubberduck mais grave)
if want('c4_risco'):
    n = int(0.36 * SR)
    a = rd(AC + '/vial-glass-round-cork-twist-05.wav', 0.05, 0.4, 'highpass=f=1400,lowpass=f=8000')[:n]
    b = rd(p('scrape-6.ogg'), 0.4, 0.4, 'highpass=f=1200,lowpass=f=7000')[:n]
    sc = fade(mix((rmsn(a), 0, -3), (rmsn(b), 0, 0))[:n], 0.03, 0.14)
    g = lambda f, r: fade(atk(rd(f, af=rate(r, 'highpass=f=300,lowpass=f=6000'))), 0.004, 0.5)
    ring = mix((nrm(g(C2 + '/sfx100v2_glass_05.ogg', 0.62)), 0, 0), (nrm(g(C1 + '/glass_02.ogg', 0.5)), 0.01, -5))
    wr(at([(nrm(sc), 0, -4), (nrm(fade(ring[:int(0.75 * SR)], 0, 0.5)), 0.45, -3)], 1.2), 'c4_risco')
# AS RODAS DENTADAS ANDANDO (c4_rodas.mp3, 4,3 s; os tempos da sala, c4ceupequeno.ts, desde a hora em que a corda cede): o cabo pega o peso, os dentes de
# pedra se mordem um a um, devagar, depressa no meio e devagar de novo (a curva suave de 3,4 s: 1,5 volta de 12 dentes), a barra corre até 1,5 s e
# para na parede, a porta de pedra sobe daí até o fim, e aos 3,4 s o prato assenta no chão
if want('c4_rodas'):
    T = 3.4
    tooth = [fade(atk(rd(C2 + f'/sfx100v2_stones_0{i}.ogg', af=rate(r, 'highpass=f=120,lowpass=f=3200'))), 0, 0.08)[:int(0.16 * SR)] for i, r in ((1, 0.55), (2, 0.5), (3, 0.6))]
    wood = fade(atk(rd(WM + '/wood_hit_08.ogg', af=rate(0.7, 'highpass=f=90,lowpass=f=1800'))), 0, 0.1)[:int(0.18 * SR)]
    parts = []
    k = np.linspace(0, 1, 4000)
    e = k * k * (3 - 2 * k)
    for i in range(1, 18):  # (um dente a cada 1/18 do giro)
        t = float(np.interp(i / 18, e, k)) * T
        v = 6 * (t / T) * (1 - t / T) / 1.5
        parts += [(nrm(tooth[i % 3]), t, -10 + 5 * v), (nrm(wood), t + 0.004, -9 + 4 * v)]
    n = int(T * SR)
    vel = np.sin(np.linspace(0, np.pi, n)) ** 0.8
    grind = np.resize(level(rd(p('stone_door.ogg'), 0.35, 0.95, rate(0.8, 'highpass=f=40,lowpass=f=900')), 0.3, 0.8), n) * vel
    axle = np.resize(level(rd(wsh('dragging metal'), 0.6, 9, rate(0.6, 'lowpass=f=900,highpass=f=60')), 0.6, 0.8), n) * vel
    rope = fade(rd(f'{DSET}/qubodup-DoorOpen04.ogg', 0.25, 0.7, rate(0.5, 'highpass=f=70,lowpass=f=1500')), 0.15, 0.5)
    bar = fade(rd(wsh('scrapes'), 1.0, 1.5, rate(0.8, 'highpass=f=150,lowpass=f=3500'))[:int(1.5 * SR)], 0.1, 0.1)
    stop = fade(atk(rd(WM + '/metal_slam_01.ogg', af=rate(0.9, 'highpass=f=90,lowpass=f=2400'))), 0, 0.2)
    door = rd(p('stone_door.ogg'), 0.1, 1.5, rate(0.78, 'highpass=f=50,lowpass=f=2600'))[:int(1.85 * SR)]
    plate = fade(atk(rd(p('boulder_drop.ogg'), af=rate(0.8, 'lowpass=f=900,highpass=f=35'))), 0, 0.4)
    chain = fade(trim(rd(wsh('jingle4'), af=rate(0.6, 'lowpass=f=3500,highpass=f=250'))), 0, 0.3)
    wr(at([*parts, (nrm(grind), 0, -9), (nrm(axle), 0, -15), (nrm(rope), 0, -10), (nrm(bar), 0.05, -17), (nrm(stop), 1.52, -10),
           (nrm(fade(door, 0.2, 0.3)), 1.53, -7), (nrm(plate), T, -1), (nrm(chain), T + 0.05, -14)], 4.3), 'c4_rodas', br='48k')
# A MÁQUINA TRAVA (c4_trava.mp3, ~1,5 s): os dentes entram um no outro e param (o golpe), o cabo estica, os eixos gemem trepidando (a sala treme 0,8 s) e
# nada anda
if want('c4_trava'):
    jam = fade(atk(rd(C1 + '/slam_02.ogg', af=rate(0.75, 'highpass=f=50,lowpass=f=2600'))), 0, 0.2)
    teeth = fade(atk(rd(C2 + '/sfx100v2_stones_03.ogg', af=rate(0.6, 'highpass=f=150,lowpass=f=4000'))), 0, 0.2)
    iron = fade(atk(rd(WM + '/metal_hit_03.ogg', af=rate(0.6, 'highpass=f=80,lowpass=f=2600'))), 0, 0.3)
    gr = rd(p('scrape-1.ogg'), 0.1, 0.95, rate(0.6, 'highpass=f=60,lowpass=f=1500'))[:int(1.05 * SR)]
    gr = fade(tremolo(gr, 11.1, 0.6), 0.1, 0.5)
    ax = fade(rd(f'{DSET}/qubodup-DoorOpen07.ogg', 0.0, 0.8, rate(0.62, 'highpass=f=80,lowpass=f=2200')), 0.1, 0.5)
    wr(at([(nrm(jam), 0, 0), (nrm(teeth), 0.02, -7), (nrm(iron), 0.03, -9), (nrm(jam), 0.17, -8), (nrm(gr), 0.12, -6), (nrm(ax), 0.15, -7)], 1.5)
       * np.interp(np.arange(int(1.5 * SR)) / SR, [0, 0.9, 1.5], [1, 1, 0]).astype(np.float32), 'c4_trava')
# O PANO DO ESCRIVÃO (c4_pano.mp3, duas partes), só os panos da Kenney e a borracha, sem voz nem respiração. 0: a MANGA passa na pedra (0,85 s, uma passada:
# o pano pesado e o pó de giz por baixo); 1,0: a túnica quando ele senta ou levanta (0,9 s: o pano dobrando, o cinto)
if want('c4_pano'):
    n = int(0.85 * SR)
    rubx = rd(p('pencil_erase.ogg'), 0.1, 0.95, rate(0.8, 'highpass=f=250,lowpass=f=2600'))[:n]
    cl = xcat([rmsn(rd(K + '/cloth1.ogg', 0.02, 0.45, rate(0.7, 'highpass=f=120,lowpass=f=2400'))), rmsn(rd(K + '/cloth3.ogg', 0.0, 0.4, rate(0.7, 'highpass=f=120,lowpass=f=2400')))], 0.15)
    cl = np.pad(cl, (0, max(0, n - len(cl))))[:n]
    w = np.sin(np.linspace(0, np.pi, n)) ** 0.8
    pas = nrm(mix((rmsn(rubx), 0, -3), (rmsn(cl), 0, 0))[:n]) * w
    s1 = fade(rd(K + '/cloth1.ogg', 0, None, rate(0.8, 'highpass=f=70,lowpass=f=3000')), 0.02, 0.2)
    s2 = fade(rd(K + '/cloth2.ogg', 0, None, rate(0.75, 'highpass=f=70,lowpass=f=3000')), 0.02, 0.2)
    s3 = fade(rd(K + '/cloth4.ogg', 0, None, rate(0.8, 'highpass=f=100,lowpass=f=4000')), 0.02, 0.15)
    wr(at([(nrm(pas), 0, -3), (nrm(s1), 1.0, -3), (nrm(s2), 1.3, -4), (nrm(s3), 1.5, -11)], 1.95), 'c4_pano', peak=-4)
# O ENTULHO ESCORRE (c4_entulho.mp3, ~1,9 s): um monte de pedras que escorrega e assenta (o monte da s8, o entulho atrás da pedra da s9)
if want('c4_entulho'):
    fl = lambda n, r, lp=5000: fade(trim(rd(f'{BF}/bfh1_rock_falling_0{n}.ogg', af=rate(r, f'highpass=f=120,lowpass=f={lp}'))), 0.005, 0.2)
    bed = rd(p('move_boulder.ogg'), 0, None, rate(0.45, 'highpass=f=40,lowpass=f=900'))[:int(1.4 * SR)]
    step = lambda s: fade(rd(p('scrape-5.ogg'), s, 0.6, rate(0.7, 'highpass=f=200,lowpass=f=3500')), 0.15, 0.3)
    hit = fade(atk(rd(p('boulder_drop.ogg'), af=rate(0.9, 'lowpass=f=800'))), 0, 0.3)
    wr(at([(nrm(fade(bed, 0.2, 0.5)), 0, -3), (nrm(step(0.1)), 0.1, -11), (nrm(step(0.6)), 0.6, -11), (nrm(fl(1, 0.8)), 0.05, -8), (nrm(fl(2, 0.7)), 0.4, -6),
           (nrm(fl(3, 0.85)), 0.55, -9), (nrm(hit), 0.85, -3), (nrm(fl(8, 0.7)), 0.95, -8), (nrm(fl(9, 0.8)), 1.15, -13), (nrm(fl(6, 0.8)), 1.45, -18)], 1.9), 'c4_entulho')
# A CACHOEIRA (c4_queda.mp3, laço de 9 s): muita água ao mesmo tempo. Não há cachoeira CC0 no OpenGameArt: são os três laços de água do rubberduck em
# várias velocidades (a cortina, o corpo e o fundo), cada camada noutro ponto da gravação, e o rio Vístula de randommind por baixo
if want('c4_queda'):
    L, X = 9.0, 1.5
    n = int((L + X) * SR)
    def lay(i, r, f, sh):
        q = rmsn(rd(C2 + f'/sfx100v2_loop_water_0{i}.ogg', 0, None, rate(r, f)))
        return np.roll(np.resize(xcat([q, q], 0.4), n), int(sh * SR))
    sheet = [lay(1, 1.35, 'highpass=f=700,lowpass=f=9000', 0), lay(3, 1.5, 'highpass=f=700,lowpass=f=9000', 2.1), lay(2, 1.6, 'highpass=f=900,lowpass=f=9000', 3.7), lay(1, 1.7, 'highpass=f=700,lowpass=f=9000', 5.2)]
    corpo = [lay(1, 0.8, 'highpass=f=150,lowpass=f=2500', 1.3), lay(2, 0.75, 'highpass=f=150,lowpass=f=2500', 4.4), lay(3, 0.7, 'highpass=f=120,lowpass=f=2500', 6.0)]
    fundo = [lay(1, 0.45, 'highpass=f=45,lowpass=f=700', 2.5), lay(3, 0.4, 'highpass=f=45,lowpass=f=700', 0.6)]
    rio = rmsn(rd(p('VistulaShort_0.mp3'), 60, L + X + 0.5, 'highpass=f=60,lowpass=f=1500'))[:n]
    x = mix(*[(q, 0, -4) for q in sheet], *[(q, 0, -3) for q in corpo], *[(q, 0, -2) for q in fundo], (rio, 0, -6))[:n]
    wr(loop(level(x, 0.4, 0.7), L, X), 'c4_queda', peak=-4, br='48k')
# O BRILHO DO CRISTAL (c4_brilho.mp3, laço de 7 s): o frio dos cristais, quase nada. Só vidro tocado (os vidros do rubberduck e os de Vehicle), sem o golpe,
# muito mais lentos, de frente e de trás para a frente, uns por cima dos outros: um fio que não tem começo
if want('c4_brilho'):
    L, X = 7.0, 1.5
    n = int((L + X) * SR)
    src = [(C1 + '/glass_02.ogg', 0.25), (C2 + '/sfx100v2_glass_05.ogg', 0.2), (C2 + '/sfx100v2_glass_03.ogg', 0.25), (AC + '/vial-glass-small-drop-02.wav', 0.5)]
    out = np.zeros(n + 4 * SR, dtype=np.float32)
    for j in range(26):
        f, r = src[j % 4]
        q = rd(f, 0.02, None, rate(r * (1 if j % 3 else 1.5), 'highpass=f=350,lowpass=f=4200'))
        q = q[int(0.06 * SR):int(1.9 * SR)]
        q = q / (np.sqrt(env(q, 0.1)) + 0.02 * np.abs(q).max() ** 0.5)  # (a cauda do vidro sustentada: o golpe some)
        q = (q[::-1] if j % 2 else q) * np.sin(np.linspace(0, np.pi, len(q))) ** 2
        i = int(j * (L + X) / 26 * SR)
        out[i:i + len(q)] += rmsn(q)
    wr(loop(level(out[:n], 0.8, 0.8), L, X), 'c4_brilho', peak=-8, br='40k')

# ── 19ª leva: O MUSEU DOS NOMES e o balde (docs/cap4/som.md): nada novo para baixar (rubberduck, Kenney, AntumDeluge, bonebrah, ceoxblackj) ──
# O MUSEU (museu.mp3, três partes). 0: a LÁPIDE do nome corre nos dois trilhos do pedestal (0,56 s: pedra raspando em ferro, seca e pequena); 0,65: ela
# para (a pedra encosta no trilho e os dois tirantes de ferro dão um tique); 1,25: uma peça pousa num PRATO (a laje fina, a cinta de latão). A peça é
# a MESMA para todas: o peso delas é o que o Museu pergunta, e o som não responde
if want('museu'):
    n = int(0.56 * SR)
    st = np.resize(level(rd(p('stone_door.ogg'), 0.35, 0.9, rate(1.5, 'highpass=f=260,lowpass=f=4200')), 0.12, 0.7), n)
    sc = np.resize(level(rd(p('scrape-2.ogg'), 0.2, 0.9, rate(1.2, 'highpass=f=700,lowpass=f=6000')), 0.12, 0.7), n)
    run_ = mix((rmsn(st), 0, 0), (rmsn(sc), 0, -9))[:n] * np.sin(np.linspace(0, np.pi, n)) ** 0.6
    kn = fade(atk(rd(C2 + '/sfx100v2_stones_01.ogg', af=rate(0.9, 'highpass=f=140,lowpass=f=3600'))), 0, 0.15)[:int(0.3 * SR)]
    tk = fade(atk(rd(K + '/metalClick.ogg', af=rate(0.8, 'highpass=f=500,lowpass=f=6000'))), 0, 0.15)[:int(0.3 * SR)]
    pl = fade(atk(rd(C2 + '/sfx100v2_stones_03.ogg', af=rate(1.05, 'highpass=f=180,lowpass=f=3800'))), 0, 0.15)[:int(0.3 * SR)]
    la = fade(atk(rd(K + '/metalPot1.ogg', af=rate(1.1, 'highpass=f=500,lowpass=f=5000'))), 0, 0.25)[:int(0.4 * SR)]
    wr(at([(nrm(run_), 0, -7), (nrm(kn), 0.65, -1), (nrm(tk), 0.665, -13), (nrm(tk), 0.72, -19), (nrm(pl), 1.25, -3), (nrm(la), 1.255, -17)], 1.7), 'museu')
# A GOTEIRA NO BALDE (c4_balde.mp3, duas gotas, em 0 e 0,8 s): a gota grande na água rasa, e as aduelas de madeira respondendo por baixo
if want('c4_balde'):
    DR = p('water drops.mp3')
    gota = lambda t, r: fade(trim(rd(DR, t - 0.03, 0.62, rate(r, 'highpass=f=300,lowpass=f=5200')), -40), 0.003, 0.3)[:int(0.6 * SR)]
    oco = lambda f, r: fade(atk(rd(WM + f, af=rate(r, 'highpass=f=90,lowpass=f=900'))), 0.004, 0.15)[:int(0.25 * SR)]
    wr(at([(nrm(gota(21.78, 0.95)), 0, 0), (nrm(oco('/wood_hit_03.ogg', 0.8)), 0.012, -13), (nrm(gota(28.49, 1.05)), 0.8, -3), (nrm(oco('/wood_hit_05.ogg', 0.85)), 0.812, -16)], 1.5), 'c4_balde')

# ── 20ª leva: A 1ª HISTÓRIA DO CONTADOR (docs/cap4/som.md, «Os filmes do Contador»): gente de verdade, de longe (StarNinjas, Yaroslav_Novikov, AuraVoice,
# Supergeek), os pássaros (isaiah658), o rio do parque (Thimras) e o cinzel (themightyglider); o resto, da 1ª, 2ª e 5ª levas ──
GENTE = p('crowd_shouting.ogg')


def multidao(t, L, r, f):
    """gente ao longe: três trechos da mesma gravação, em alturas um pouco diferentes, para nenhuma voz ser reconhecível"""
    q = [rmsn(level(rd(GENTE, t + d, L / rr + 0.6, rate(rr, f)), 0.4, 0.6))[:int(L * SR)] for d, rr in ((0, r), (6.3, r * 0.93), (12.1, r * 1.06))]
    return sum(q)


# A RUA DE DIA (conto_rua.mp3, 11 s; morre sozinha desde 8,2 s): a gente longe, o rio do canal, um tear (duas batidas de madeira a cada 1,3 s: duas
# batidas da música, que começa junto) e pássaros
if want('conto_rua'):
    L = 11.0
    g = multidao(1.5, L, 0.95, 'highpass=f=220,lowpass=f=900')
    a = rmsn(level(rd(p('park_ambience_river.wav'), 20, L, 'highpass=f=350,lowpass=f=5200'), 0.8, 0.8))
    b = rd(p('birds-isaiah658.ogg'), 3.0, L, 'highpass=f=1800,lowpass=f=7500')
    tear = lambda n, r: fade(atk(rd(f'{WM}/{n}.ogg', af=rate(r, 'highpass=f=160,lowpass=f=2600'))), 0, 0.1)[:int(0.3 * SR)]
    t1, t2 = nrm(tear('wood_misc_05', 0.7)), nrm(tear('wood_hit_03', 1.1))
    bate = []
    for i in range(8):
        bate += [(t1, 0.65 + 1.3 * i, 3 - (i % 3)), (t2, 0.65 + 1.3 * i + 0.325, -1 - (i % 2))]
    x = at([(rmsn(g), 0, -20), (a, 0, -21), (rmsn(b), 0, -27)] + [(q, t, v - 17) for q, t, v in bate], L)
    wr(fade(x, 0.8, 2.8), 'conto_rua', br='48k')
# O MURMÚRIO DAS DUAS METADES (conto_murmurio.mp3, 3,3 s): a mesma gente chega mais perto, cada vez mais clara, e PARA de uma vez
if want('conto_murmurio'):
    L = 3.3
    ab, cl = rmsn(multidao(3.0, L, 0.9, 'highpass=f=150,lowpass=f=700')), rmsn(multidao(4.0, L, 1.0, 'highpass=f=250,lowpass=f=2600'))
    n = min(len(ab), len(cl))
    k = np.linspace(0, 1, n)
    x = (ab[:n] * (0.1 + 0.6 * k) + cl[:n] * k ** 2.2) * np.minimum(1, k * 8)
    wr(fade(x, 0.02, 0.05), 'conto_murmurio')
# AS CRIANÇAS (conto_criancas.mp3, 6,6 s): um pátio de verdade, longe; o grito do começo da gravação fica de fora
if want('conto_criancas'):
    x = level(rd(p('children.wav'), 1.15, 6.7, 'highpass=f=420,lowpass=f=3400'), 0.25, 0.75)
    wr(fade(x, 0.5, 1.2), 'conto_criancas', br='48k')
# O RISO DOS DOIS (conto_riso.mp3, 1,5 s): uma risada curta de homem e, por cima, a ponta de outra, abaixada
if want('conto_riso'):
    h = fade(rd(p('ogalaughter.ogg'), 2.68, 1.35, 'highpass=f=130,lowpass=f=3000'), 0.01, 0.45)
    m = fade(rd(p('group_giggling.ogg'), 0.55, 1.0, rate(0.86, 'highpass=f=200,lowpass=f=2800')), 0.03, 0.5)
    wr(at([(nrm(h), 0, 0), (nrm(m), 0.42, -5)], 1.6), 'conto_riso')
# O CACO (conto_caco.mp3, três partes). 0: o caco pequeno ENCAIXA no jarro (raspa e entra); 0,6: o caco do tamanho de uma porta na laje da mesa (a louça bem
# mais lenta, e a pedra por baixo); 2,0: o mesmo caco no chão, ao pé da Casa
if want('conto_caco'):
    lou = lambda n, r, lp: atk(rd(C1 + f'/dishes_0{n}.ogg', af=rate(r, f'highpass=f=120,lowpass=f={lp}')))
    raspa = fade(rd(p('scrape-2.ogg'), 0.25, 0.16, 'highpass=f=1200,lowpass=f=6000'), 0.05, 0.05)
    ped = lambda r, lp: fade(atk(rd(C2 + '/sfx100v2_stones_01.ogg', af=rate(r, f'highpass=f=60,lowpass=f={lp}'))), 0, 0.2)
    p1 = [(nrm(raspa), 0, -15), (nrm(lou(4, 0.85, 5000))[:int(0.32 * SR)], 0.14, -7), (nrm(ped(1.5, 2600))[:int(0.2 * SR)], 0.142, -10)]
    p2 = [(nrm(fade(lou(1, 0.42, 2600), 0, 0.5)), 0.6, -4), (nrm(ped(0.55, 1200)), 0.6, -1), (nrm(fade(lou(3, 0.36, 1800), 0, 0.4))[:int(1.0 * SR)], 0.68, -12)]
    p3 = [(nrm(fade(lou(4, 0.45, 2200), 0, 0.4))[:int(0.7 * SR)], 2.0, -7), (nrm(ped(0.7, 1400)), 2.0, -2)]
    wr(at(p1 + p2 + p3, 2.9), 'conto_caco')
# O CINZEL (conto_cinzel.mp3, duas batidas, em 0 e 0,5 s): ferro e pedra, a madeira do maço por baixo
if want('conto_cinzel'):
    cz = lambda t: nrm(fade(atk(rd(p('stonecutter.ogg'), t, 0.4, 'highpass=f=250,lowpass=f=6500')), 0, 0.2))
    mc = lambda r: nrm(fade(atk(rd(WM + '/wood_hammer_02.ogg', af=rate(r, 'lowpass=f=1500'))), 0, 0.1))
    wr(at([(cz(0.03), 0, 0), (mc(0.9), 0, -6), (cz(0.88), 0.5, -1), (mc(0.98), 0.5, -7)], 1.0), 'conto_cinzel')

# ── 21ª leva: A 2ª HISTÓRIA DO CONTADOR («Noite em Claro», docs/cap4/som.md): os mesmos pacotes ──
# A FESTA (conto_festa.mp3, 10 s; morre sozinha desde 7,6 s): a mesma gente da rua, mais perto e contente, a louça na mesa e uma ou outra risada
if want('conto_festa'):
    L = 10.0
    g = rmsn(multidao(2.0, L, 0.94, 'highpass=f=240,lowpass=f=1500'))
    lou = lambda n, r: fade(atk(rd(C1 + f'/dishes_0{n}.ogg', af=rate(r, 'highpass=f=500,lowpass=f=5200'))), 0, 0.12)[:int(0.35 * SR)]
    h = nrm(fade(rd(p('ogalaughter.ogg'), 2.68, 1.35, 'highpass=f=160,lowpass=f=2600'), 0.02, 0.5))
    m = nrm(fade(rd(p('group_giggling.ogg'), 0.55, 1.6, rate(0.88, 'highpass=f=220,lowpass=f=2600')), 0.05, 0.7))
    mesa = [(nrm(lou(1 + i % 4, 0.95 + 0.07 * (i % 3))), t, -19 - (i * 5) % 7) for i, t in enumerate((0.35, 1.02, 1.7, 2.15, 3.3, 3.95, 4.9, 5.4, 6.6, 7.3, 8.2))]
    x = at([(g, 0, -20), (h, 1.15, -19), (m, 3.5, -21), (h, 5.9, -23)] + mesa, L)
    wr(fade(x, 0.5, 2.4), 'conto_festa', br='48k')
# OS PÁSSAROS DA MANHÃ (conto_passaros.mp3, 5 s)
if want('conto_passaros'):
    x = level(rd(p('birds-isaiah658.ogg'), 12.0, 5.1, 'highpass=f=1700,lowpass=f=7500'), 0.6, 0.5)
    wr(fade(x, 0.25, 1.8), 'conto_passaros', br='48k')
# A CASA ROLANDO, ouvida de dentro (conto_casa.mp3, 7 s): quatro tombos (0,1; 1,5; 2,9; 4,3 s), cada um mais manso. Uma bola de boliche na pista e as pedras
# do rubberduck, muito mais lentas: só o grave, liso, sem nada que raspe
if want('conto_casa'):
    L = 7.0
    bola = rmsn(level(loop(rd(SFX['roll'][0], af=rate(0.42, 'highpass=f=38,lowpass=f=420,lowpass=f=600')), L + 0.2, 0.6), 0.5, 0.6))[:int(L * SR)]
    t = np.arange(len(bola)) / SR
    onda = sum(a * np.exp(-((t - c) / 0.42) ** 2) for a, c in ((0.9, 0.95), (0.8, 2.35), (0.62, 3.75), (0.35, 5.0))) + 0.12 * np.exp(-t / 4)
    ped = lambda n, r, lp: fade(atk(rd(C2 + f'/sfx100v2_stones_0{n}.ogg', af=rate(r, f'highpass=f=35,lowpass=f={lp}'))), 0, 0.3)
    bate = []
    for i, c in enumerate((0.1, 1.5, 2.9, 4.3)):
        bate += [(nrm(ped(1, 0.3, 420)), c, -2 - 3 * i), (nrm(ped(2, 0.42, 1100)), c + 0.03, -5 - 3 * i)]
    x = at([((bola * onda).astype(np.float32), 0, -10)] + bate, L)
    wr(fade(x, 0.02, 1.4), 'conto_casa')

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

# ── 23ª leva: A BEIRA (capítulo 5, sala 4; docs/cap5/som.md): nada novo para baixar (rubberduck, bmaczero, themightyglider, ceoxblackj, qubodup) ──
# A TAMPA DO ATALHO (c5_tampa.mp3, ~2,2 s; a sala a levanta em 1,3 s, devagar, depressa, devagar): quatro folhas de prancha com cintas de ferro, empurradas
# por baixo. Ela descola do assento (o ombro na madeira) e a tranca pula nos grampos; a madeira geme com o peso; e aos 1,3 s encosta, aberta, na gola de
# pedra: o baque, o ferro que ainda chacoalha, um segundo toque. Nenhuma dobradiça de porta, nenhum arrasto
if want('c5_tampa'):
    n = int(1.3 * SR)
    u = np.linspace(0, 1, n)
    anda = (np.maximum(4 * u * (1 - u), 0.05) ** 0.6).astype(np.float32)
    ombro = fade(atk(rd(WM + '/wood_close_01.ogg', af=rate(0.6, 'highpass=f=50,lowpass=f=1500'))), 0, 0.2)[:int(0.5 * SR)]
    pula = fade(atk(rd(MB('lightclunk2'), af=rate(0.7, 'highpass=f=140,lowpass=f=3800'))), 0, 0.1)[:int(0.25 * SR)]
    solta = lambda r, L: fade(trim(rd(MB('rattle1'), af=rate(r, 'highpass=f=220,lowpass=f=3600')), -26), 0.005, 0.2)[:int(L * SR)]
    geme = lambda k, r, lp: fade(trim(rd(WM + f'/wood_squeak_0{k}.ogg', af=rate(r, f'highpass=f=130,lowpass=f={lp}')), -28), 0.08, 0.25)
    peso = level(rd(SFX['roll'][0], 0.4, 1.6, rate(1.1, 'highpass=f=80,lowpass=f=380')), 0.15, 0.8)[:n] * anda
    bate = fade(atk(rd(WM + '/wood_slam_04.ogg', af=rate(0.7, 'highpass=f=75,lowpass=f=2600'))), 0, 0.2)[:int(0.55 * SR)]
    oca = fade(atk(rd(WM + '/wood_misc_04.ogg', af=rate(0.55, 'highpass=f=80,lowpass=f=1600'))), 0, 0.25)[:int(0.6 * SR)]
    pedra = fade(atk(rd(p('boulder_drop.ogg'), af=rate(1.25, 'highpass=f=75,lowpass=f=700'))), 0, 0.2)[:int(0.4 * SR)]
    ferro = fade(atk(rd(MB('clank1'), af=rate(0.5, 'highpass=f=130,lowpass=f=2600'))), 0, 0.3)[:int(0.5 * SR)]
    wr(at([(nrm(ombro), 0, -3), (nrm(pula), 0.02, -7), (nrm(solta(0.75, 0.5)), 0.04, -8), (nrm(peso), 0, -10), (nrm(geme(2, 0.36, 1700)), 0.14, -8), (nrm(geme(1, 0.42, 1500)), 0.6, -9),
           (nrm(solta(0.62, 0.5)), 0.62, -13), (nrm(bate), 1.3, -2), (nrm(oca), 1.3, -5), (nrm(pedra), 1.3, -7), (nrm(ferro), 1.305, -8), (nrm(solta(0.8, 0.6)), 1.33, -13),
           (nrm(oca), 1.52, -17), (nrm(pula), 1.54, -20)], 2.2), 'c5_tampa')
# LÁ EMBAIXO, NO LAGO (c5_longe.mp3, três partes), já de longe: 24 m abaixo não chega o agudo. 0: O DADO ENTRA NA ÁGUA (o tapa, o corpo que afunda, a água que
# fecha); 1,4: UM GOLE do fio passa pela quina da borda (perto, é o que se ouve primeiro); 2,3: o mesmo gole BATE NO LAGO, já desfeito em gotas
if want('c5_longe'):
    tapa = lambda r, lp: fade(atk(rd(C1 + '/splash_01.ogg', af=rate(r, f'highpass=f=180,lowpass=f={lp}')), 0.01), 0, 0.5)
    fundo = fade(atk(rd(C1 + '/plop_02.ogg', af=rate(0.34, 'highpass=f=60,lowpass=f=900'))), 0, 0.35)[:int(0.8 * SR)]
    fecha = fade(trim(rd(C1 + '/splash_02.ogg', af=rate(0.42, 'highpass=f=150,lowpass=f=1500'))), 0.15, 0.7)[:int(1.1 * SR)]
    A = [(nrm(tapa(0.45, 2400))[:int(1.2 * SR)], 0, -3), (nrm(fundo), 0.03, -3), (nrm(fecha), 0.12, -9)]
    gole = shape(rmsn(rd(C2 + '/sfx100v2_loop_water_02.ogg', 1.2, 1.4, rate(1.15, 'highpass=f=350,lowpass=f=4600')))[:int(0.8 * SR)], [(0, 0), (0.18, 0.7), (0.32, 1), (0.8, 0)])
    pingo = lambda t, r: fade(trim(rd(p('water drops.mp3'), t - 0.03, 0.6, rate(r, 'highpass=f=250,lowpass=f=2600')), -38), 0.003, 0.25)[:int(0.45 * SR)]
    C = [(nrm(fade(rd(C1 + '/splash_01.ogg', af=rate(0.6, 'highpass=f=250,lowpass=f=2200')), 0.05, 0.5)), 2.36, -9)]
    for i, (t, r, q, g) in enumerate(((21.78, 0.8, 0, -4), (10.45, 0.95, 0.13, -7), (28.49, 0.85, 0.21, -5), (21.78, 1.05, 0.36, -8), (28.49, 1.0, 0.5, -10), (10.45, 0.8, 0.68, -11), (21.78, 0.9, 0.93, -15))):
        C.append((nrm(pingo(t, r)), 2.3 + q, g))
    wr(at(A + [(nrm(gole), 1.4, -7)] + C, 3.9), 'c5_longe')

# ── 24ª leva: «FRIO NOS PÉS» (capítulo 5, sala 3; docs/cap5/som.md): nada novo para baixar (rubberduck, blacklodgegames, bart, bmaczero, themightyglider) ──
# O CACHO NO PRATO DE FERRO (c5_cacho.mp3, três partes): pedra bruta em chapa grossa. 0: UMA pedra, um toque só; 0,65: DUAS ou TRÊS, dois toques colados e a
# chapa mais funda; 1,5: CINCO, cinco toques em 0,17 s, o peso do pedregulho, e os ferros do quadro que estremecem. As pedras em cima abafam a chapa: não canta
if want('c5_cacho'):
    chapa = lambda f, r, lp, L, fo: fade(atk(rd(f, af=rate(r, f'highpass=f=90,lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    pedra = lambda r, L=0.12: fade(atk(rd(f'{BF}/bfh1_hit_08.ogg', af=rate(r, 'highpass=f=130,lowpass=f=5200'))), 0, 0.05)[:int(L * SR)]
    lasca = lambda r: fade(atk(rd(f'{BF}/bfh1_rock_hit_01.ogg', af=rate(r, 'highpass=f=500,lowpass=f=6000'))), 0, 0.04)
    peso = lambda r, lp, L: fade(atk(rd(p('boulder_drop.ogg'), af=rate(r, f'highpass=f=60,lowpass=f={lp}'))), 0, 0.12)[:int(L * SR)]
    treme = lambda r, L: fade(trim(rd(MB('rattle1'), af=rate(r, 'highpass=f=250,lowpass=f=4200')), -26), 0.01, 0.25)[:int(L * SR)]
    M7, M8, M9 = (C1 + f'/metal_0{i}.ogg' for i in (7, 8, 9))
    MH = C2 + '/sfx100v2_metal_hit_01.ogg'
    A = [(nrm(chapa(M9, 1.2, 3600, 0.55, 0.3)), 0, 0), (nrm(pedra(1.15)), 0, -5), (nrm(lasca(0.9)), 0, -10), (nrm(peso(1.5, 900, 0.2)), 0, -11)]
    Bb = [(nrm(chapa(M7, 1.06, 3400, 0.7, 0.4)), 0, 0), (nrm(chapa(M9, 1.0, 3200, 0.5, 0.3)), 0.05, -4), (nrm(pedra(0.95)), 0, -5), (nrm(pedra(1.08)), 0.05, -7),
          (nrm(lasca(0.8)), 0, -9), (nrm(lasca(0.95)), 0.05, -11), (nrm(peso(1.2, 800, 0.28)), 0, -9), (nrm(treme(0.85, 0.5)), 0.08, -19)]
    Cc = [(nrm(chapa(M8, 0.85, 3000, 1.0, 0.6)), 0, -1), (nrm(chapa(MH, 0.78, 3200, 0.95, 0.6)), 0, -1), (nrm(peso(0.95, 800, 0.5)), 0, -5), (nrm(chapa(M7, 0.9, 3000, 0.6, 0.35)), 0.075, -4)]
    for i, (t, r, g) in enumerate(((0, 0.8, -3), (0.034, 0.98, -6), (0.075, 0.87, -5), (0.118, 1.05, -8), (0.168, 0.92, -9))):
        Cc += [(nrm(pedra(r)), t, g), (nrm(lasca(r * 0.9)), t, g - 5)]
    Cc.append((nrm(treme(0.7, 0.8)), 0.1, -18))
    X = [np.tanh(2.4 * nrm(at(q, L))).astype(np.float32) for q, L in ((A, 0.6), (Bb, 0.8), (Cc, 1.2))]  # (o pico do golpe arredondado: três juntos cabem na mesa)
    wr(at([(fade(nrm(X[0]), 0, 0.12), 0, -3), (fade(nrm(X[1]), 0, 0.15), 0.65, -1.5), (fade(nrm(X[2]), 0, 0.3), 1.5, 0)], 2.7), 'c5_cacho')
# A BALANÇA (c5_balanca.mp3, cinco partes). 0: o PINO de bronze afunda na gola (0,11 s) e assenta na pedra; 0,35: a CORRENTE sem peso FOGE para o teto, cada vez
# mais depressa (0,45 s, o tempo da queda); 0,95: o TRAVESSÃO range no eixo (ferro grosso, grave); 1,75: ele ASSENTA (ferro parando, sem nota); 2,25: o PRATO
# ENCOSTA no chão: chapa em pedra, seco, sem cauda
if want('c5_balanca'):
    corre = fade(atk(rd(MB('lightclunk1'), af=rate(0.7, 'highpass=f=250,lowpass=f=3600'))), 0, 0.06)[:int(0.12 * SR)]
    gola = fade(atk(rd(C1 + '/slam_04.ogg', af=rate(1.25, 'highpass=f=110,lowpass=f=1800'))), 0, 0.08)[:int(0.17 * SR)]
    bronze = fade(atk(rd(MB('clank1'), af=rate(0.62, 'highpass=f=300,lowpass=f=2600'))), 0, 0.1)[:int(0.18 * SR)]
    P1 = [(nrm(corre), 0, -8), (nrm(gola), 0.1, -3), (nrm(bronze), 0.1, -9)]
    elos = level(vary(active(rd(win(7), 0, None, 'highpass=f=220,lowpass=f=6000')), 0.75, 2.1), 0.12, 0.7)
    foge = shape(elos[len(elos) - int(0.5 * SR):], [(0, 0.12), (0.12, 0.35), (0.38, 1), (0.44, 0.75), (0.5, 0)])
    geme = rd(p('iron_door_0.ogg'), 0.12, 0.62, rate(0.72, 'highpass=f=110,lowpass=f=1500'))
    chia = fade(trim(rd(MB('squeakyclick2'), af=rate(0.42, 'highpass=f=180,lowpass=f=1500')), -24), 0.05, 0.3)
    R = [(shape(nrm(geme)[:int(0.72 * SR)], [(0, 0), (0.07, 0.8), (0.25, 1), (0.5, 0.45), (0.72, 0)]), 0.95, -3), (nrm(chia)[:int(0.6 * SR)], 1.0, -10)]
    para = fade(atk(rd(WM + '/metal_hit_03.ogg', af=rate(0.5, 'highpass=f=100,lowpass=f=1300'))), 0, 0.2)[:int(0.35 * SR)]
    fundo = fade(atk(rd(C1 + '/metal_03.ogg', af=rate(0.72, 'highpass=f=80,lowpass=f=1100'))), 0, 0.15)[:int(0.3 * SR)]
    elo = fade(trim(rd(MB('rattle1'), af=rate(0.75, 'highpass=f=300,lowpass=f=3200')), -26), 0.01, 0.2)[:int(0.38 * SR)]
    S = [(nrm(para), 1.75, -6), (nrm(fundo), 1.75, -4), (nrm(elo), 1.78, -15)]
    seca = fade(atk(rd(p('x', 'metal27', '27-Metal-Audio-Samples-blacklodgegames.com', 'dull_metal_collision_06_44k_32bit_stereo.wav'), af=rate(0.72, 'highpass=f=110,lowpass=f=2800'))), 0, 0.12)[:int(0.24 * SR)]
    laje = fade(atk(rd(C1 + '/slam_04.ogg', af=rate(0.8, 'highpass=f=80,lowpass=f=2400'))), 0, 0.1)[:int(0.28 * SR)]
    massa = fade(atk(rd(p('boulder_drop.ogg'), af=rate(1.05, 'highpass=f=60,lowpass=f=650'))), 0, 0.1)[:int(0.26 * SR)]
    grao = fade(atk(rd(f'{BF}/bfh1_rock_hit_01.ogg', af=rate(0.7, 'highpass=f=500,lowpass=f=4500'))), 0, 0.04)
    E = [(nrm(seca), 2.25, -3), (nrm(laje), 2.25, -3), (nrm(massa), 2.25, -4), (nrm(grao), 2.25, -9)]
    wr(at([*P1, (nrm(foge), 0.35, -5), *R, *S, *E], 2.6), 'c5_balanca')

# ── 25ª leva: A 3ª HISTÓRIA DO CONTADOR («Balde de Água Fria», docs/cap5/som.md): água de verdade num balde (Peludo; rubberduck), quem dorme (mikeask), e os
# pacotes de antes ──
AG = p('x', 'water-splash-slime-sfx')
# O QUARTO E O NINHO (baldes_quarto.mp3, quatro partes). 0: QUEM DORME (2,5 s): puxa o ar, solta, puxa outra vez (e o baque corta ali: ele segura o ar); 2,7: o JARRO TREME
# na prateleira (1,1 s): a louça em toques miúdos, quatorze por segundo, cada vez mais fracos (o balanço do desenho); 4,0: UMA PORTA de madeira que se abre
# (0,5 s): a tranca salta e a folha bate no batente, sem ranger; 4,6: a PALHA do ninho no vento (1,2 s): papel seco, só o agudo
if want('baldes_quarto'):
    res = lambda t, L, r, lp: fade(rd(p('breathing_tired.wav'), t, L, rate(r, f'highpass=f=330,highpass=f=330,lowpass=f={lp}')), 0.22, 0.3)
    dorme = [(rmsn(res(0.12, 0.5, 0.7, 2600)), 0.02, -15), (rmsn(res(1.25, 0.62, 0.6, 1500)), 0.85, -18), (rmsn(res(0.12, 0.42, 0.7, 2600)), 2.02, -14)]
    lou = [nrm(fade(atk(rd(C1 + f'/dishes_0{n}.ogg', af=rate(r, 'highpass=f=350,lowpass=f=4200'))), 0, 0.03)[:int(0.06 * SR)]) for n, r in ((4, 0.8), (2, 0.72), (4, 0.9), (3, 0.75))]
    treme = [(lou[(i * 3) % 4], 2.7 + 0.0714 * i + 0.012 * ((i * 5) % 3 - 1), -8 - 1.35 * i - 3 * (i % 2)) for i in range(15)]
    tr = nrm(fade(atk(rd(K + '/metalLatch.ogg', af=rate(0.7, 'highpass=f=200,lowpass=f=3600'))), 0, 0.05)[:int(0.12 * SR)])
    fo = nrm(fade(atk(rd(K + '/doorOpen_1.ogg', af=rate(0.85, 'highpass=f=70,lowpass=f=2400'))), 0, 0.12)[:int(0.3 * SR)])
    ba = nrm(fade(atk(rd(WM + '/wood_hit_05.ogg', af=rate(0.7, 'highpass=f=70,lowpass=f=1800'))), 0, 0.14)[:int(0.3 * SR)])
    pap = lambda n, r: rmsn(level(rd(C1 + f'/paper_0{n}.ogg', af=rate(r, 'highpass=f=1800,highpass=f=1800,lowpass=f=7000')), 0.12, 0.6))
    pl = mix((fade(pap(1, 0.8)[:int(0.6 * SR)], 0.15, 0.25), 0, 0), (fade(pap(3, 0.75)[:int(0.7 * SR)], 0.2, 0.35), 0.45, -2))
    wr(at([(nrm(mix(*dorme)), 0, -5)] + treme + [(tr, 4.0, -13), (fo, 4.05, -5), (ba, 4.17, -4), (nrm(pl), 4.6, -5)], 5.85), 'baldes_quarto')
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
    a = rmsn(multidao(0.9, L, 0.88, 'highpass=f=170,lowpass=f=750'))
    b = rmsn(multidao(2.2, L - 1.5, 0.96, 'highpass=f=300,lowpass=f=1900'))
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
            g = -20 + 1.4 * t + (0 if frente else -5) - 2.5 * ((i * 7 + k) % 3)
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

# ── 26ª leva: «FERRO-VELHO» E «ÁGUA PARADA» (capítulo 5, salas 5 e 6; docs/cap5/som.md): nada novo para baixar (rubberduck, bart, bmaczero, blacklodgegames, qubodup,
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
    b = level(rd(SFX['roll'][0], 0.3, 3.4, rate(1.25, 'highpass=f=90,lowpass=f=3200')), 0.08, 0.9)
    # (três chapas diferentes: com uma só, o rolar cantava uma nota)
    cx = mix(*[(nrm(rd(WM + f'/metal_sheet_0{i}.ogg', 0, 0.24, rate(r, 'highpass=f=140,lowpass=f=2600'))), t, 0) for i, r, t in ((5, 0.62, 0), (6, 0.8, 0.003), (3, 0.7, 0.007))])
    n = len(b) + len(cx)
    y = np.fft.irfft(np.fft.rfft(b, n) * np.fft.rfft(cx, n), n).astype(np.float32)[:len(b)]
    # (e o que a chapa devolve em cima: sem isto o rolar era só grave, e sumia no celular)
    g = np.fft.rfftfreq(len(y), 1 / SR)
    Y = np.fft.rfft(y)
    A = np.abs(Y)
    y = np.fft.irfft(Y / (np.convolve(A, np.ones(301) / 301, 'same') + 0.02 * A.max()) ** 0.8, len(y)).astype(np.float32)  # (as notas da chapa, achatadas)
    y = np.fft.irfft(np.fft.rfft(y) * np.clip((g - 90) / 60, 0, 1) / np.sqrt(1 + (g / 1500) ** 4), len(y)).astype(np.float32)
    alto = np.fft.irfft(np.fft.rfft(y) * np.clip((g - 420) / 240, 0, 1), len(y)).astype(np.float32)
    y = mix((rmsn(y), 0, 0), (rmsn(alto), 0, -6))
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

# ── 27ª leva: «BOCA SECA» E «COM LICENÇA» (capítulo 5, salas 7 e 8; docs/cap5/som.md): nada novo para baixar (rubberduck, qubodup, bart, bmaczero, blacklodgegames,
# LEGIT Audio, themightyglider, Kenney) ──
# A LAMPARINA (c5_lamparina.mp3, seis partes). 0: a ARGOLA bate na porta; 0,4: a trava do trilho SOLTA o gancho, e a alça balança; 0,85: ela PARA (a roda no batente, a alça
# que ainda balança duas vezes); 1,35: UMA PALAVRA acende (a brasa no talho seco: um sopro e um grão, quase nada: são trinta numa corrida); 1,6: a LUZ MORRE (0,9 s: a
# chama se encolhe, treme e some; o ferro que esfria estala uma vez); 2,8: a chama PEQUENA se apaga, sem ferro
if want('c5_lamparina'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    argola = q(ML('dull_metal_collision_05'), 0.8, 180, 3800, 0.34, 0.22)
    porta = q(C1 + '/slam_04.ogg', 0.85, 80, 900, 0.26, 0.15)
    trava = q(MB('lightclunk1'), 1.0, 300, 5200, 0.14, 0.08)
    alca = lambda r: q(K + '/metalPot1.ogg', r, 700, 5200, 0.16, 0.12)
    A1 = [(nrm(argola), 0, -3), (nrm(porta), 0, -5), (nrm(argola)[:int(0.16 * SR)], 0.1, -14),
          (nrm(trava), 0.4, -6), (nrm(alca(1.35)), 0.47, -14), (nrm(alca(1.25)), 0.64, -20)]
    roda = q(ML('dull_metal_collision_09'), 1.2, 400, 4200, 0.12, 0.07)
    A2 = [(nrm(roda), 0.85, -7), (nrm(trava)[:int(0.08 * SR)], 0.855, -12), (nrm(alca(1.3)), 0.9, -13), (nrm(alca(1.2)), 1.1, -19)]
    brasa = shape(nrm(trim(rd(fst(11), 0.0, 0.4, rate(1.7, 'highpass=f=520,highpass=f=400,lowpass=f=4600')), -14))[:int(0.17 * SR)], [(0, 0), (0.012, 1), (0.05, 0.5), (0.17, 0)])
    grao = q(C2 + '/sfx100v2_stones_01.ogg', 0.9, 600, 4600, 0.05, 0.035)
    A3 = [(nrm(brasa), 1.35, -9), (nrm(grao), 1.35, -13)]
    m = int(0.9 * SR)
    k = np.linspace(0, 1, m)
    ch = lambda f: rmsn(level(rd(fst(25), 0.5, 1.4, rate(1.35, f)), 0.1, 0.8))[:m]
    treme = 1 - 0.55 * k * (0.5 + 0.5 * np.sin(2 * np.pi * (7 * k + 5 * k * k)))
    chama = (ch('highpass=f=160,lowpass=f=900') * (1 - k) ** 1.1 + 1.3 * ch('highpass=f=900,lowpass=f=4200') * (1 - k) ** 2) * treme
    some = shape(nrm(rd(C2 + '/sfx100v2_air_03.ogg', 0, None, rate(0.6, 'highpass=f=500,lowpass=f=3200'))), [(0, 0), (0.08, 1), (0.2, 0.4), (0.42, 0)])
    frio = q(ML('dull_metal_collision_09'), 1.6, 900, 5200, 0.05, 0.035)
    A4 = [(fade(nrm(chama), 0.02, 0.1), 1.6, -4), (nrm(some), 1.6 + 0.6, -13), (nrm(frio), 1.6 + 1.02, -17)]
    n = int(0.7 * SR)
    j = np.linspace(0, 1, n)
    A5 = [(fade(nrm(ch('highpass=f=260,lowpass=f=2600')[:n] * (1 - j) ** 1.6), 0.03, 0.1), 2.8, -9)]
    wr(at([(fade(x, 0, 0.02), t, g) for x, t, g in A1 + A2 + A3 + A4 + A5], 3.55), 'c5_lamparina')
# A LAMPARINA NO TRILHO (c5_trilho.mp3, laço de 2,4 s): uma roda pequena de ferro que corre num trilho, leve. A bola de qubodup, bem mais depressa e sem o grave, ouvida
# pelo corpo de um ferro fino (convolução, como o c5_rola); a cada 0,2 s uma junta do trilho; e a alça da lamparina tremendo. Roda, não raspa
if want('c5_trilho'):
    b = level(rd(SFX['roll'][0], 0.3, 6.4, rate(2.1, 'highpass=f=200,lowpass=f=4200')), 0.08, 0.9)
    cx = mix(*[(nrm(rd(WM + f'/metal_hit_0{i}.ogg', 0, 0.2, rate(r, 'highpass=f=300,lowpass=f=4200'))), t, 0) for i, r, t in ((1, 0.9, 0), (3, 1.2, 0.004), (5, 0.6, 0.009))])
    n = len(b) + len(cx)
    Y = np.fft.rfft(b, n) * np.fft.rfft(cx, n)
    g = np.fft.rfftfreq(n, 1 / SR)
    M_ = np.abs(Y)
    Y = Y / (np.convolve(M_, np.ones(301) / 301, 'same') + 0.02 * M_.max()) ** 0.85 * np.clip((g - 220) / 160, 0, 1) / np.sqrt(1 + (g / 1500) ** 4)
    y = rmsn(level(np.fft.irfft(Y, n).astype(np.float32)[int(0.1 * SR):len(b)], 0.08, 0.85))
    y = loop(y, 2.4, 0.4)
    ju = nrm(fade(atk(rd(ML('dull_metal_collision_09'), af=rate(1.35, 'highpass=f=500,lowpass=f=4200'))), 0, 0.05)[:int(0.07 * SR)])
    jv = nrm(fade(atk(rd(MB('lightclunk1'), af=rate(1.5, 'highpass=f=700,lowpass=f=4600'))), 0, 0.04)[:int(0.05 * SR)])
    for i in range(12):
        s = ju if i % 2 == 0 else jv
        a = int((0.02 + 0.2 * i) * SR)
        y[a:a + len(s)] += s * (2.6 if i % 2 == 0 else 1.5) * (1, 0.85, 0.94)[i % 3]
    al = nrm(np.resize(level(active(rd(MB('rattle1'), af=rate(1.35, 'highpass=f=900,lowpass=f=5200'))), 0.05, 0.8), int(2.9 * SR)))
    y = y + loop(al, 2.4, 0.4)[:len(y)] * 0.9
    wr(y, 'c5_trilho', peak=-4, br='48k')
# A PEDRA SOBE, SECA (c5_laje.mp3, ~2,1 s; a sala a ergue em 1,2 s, devagar, depressa, devagar): as duas correntes pegam o peso, uma depois da outra; o pó seco cai dela;
# elas correm; aos 1,2 s mordem, a pedra dá um tranco no ar e os elos ainda batem duas vezes. Nenhuma água (a da s2, c5_pedra, pinga)
if want('c5_laje'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    pega = q(WM + '/metal_slam_01.ogg', 0.72, 100, 3000, 0.34, 0.2)
    pega2 = q(C1 + '/metal_01.ogg', 0.8, 120, 3000, 0.3, 0.2)
    elos = level(rmsn(active(rd(win(7), 0, None, 'highpass=f=180,lowpass=f=5000'))), 0.12, 0.7)
    corre = vary(np.concatenate([elos, elos[::-1]]), 0.7, 1.7)[:int(0.62 * SR)]
    freia = vary(elos, 1.7, 0.7)[:int(0.62 * SR)]
    c = shape(nrm(xcat([rmsn(corre), rmsn(freia)], 0.05)), [(0, 0.15), (0.3, 0.8), (0.6, 1), (0.9, 0.7), (1.12, 0.2), (1.17, 0)])
    peso = shape(level(rd(SFX['roll'][0], 0.4, 1.6, rate(1.0, 'highpass=f=60,lowpass=f=360')), 0.15, 0.8)[:int(1.2 * SR)], [(0, 0), (0.2, 0.6), (0.6, 1), (1.1, 0.3), (1.2, 0)])
    po = fade(trim(rd(f'{BF}/bfh1_rock_falling_01.ogg', af=rate(1.25, 'highpass=f=900,lowpass=f=5000'))), 0.01, 0.3)[:int(0.7 * SR)]
    morde = q(MB('clank1'), 0.72, 160, 3600, 0.4, 0.28)
    baque = q(p('boulder_drop.ogg'), 1.1, 60, 800, 0.32, 0.18)
    elo = lambda r: q(ML('dull_metal_collision_07'), r, 300, 3800, 0.14, 0.1)
    wr(at([(nrm(pega), 0, -6), (nrm(pega2), 0.035, -9), (nrm(c), 0.04, -7), (nrm(peso), 0, -9), (nrm(po), 0.09, -13), (nrm(morde), 1.2, -4), (nrm(pega2), 1.225, -10), (nrm(baque), 1.2, -5),
           (nrm(elo(1.0)), 1.47, -15), (nrm(elo(0.9)), 1.74, -20)], 2.05), 'c5_laje')
# A PEDRA NO CHÃO POLIDO (c5_polida.mp3, laço de 3 s): um bloco pesado e liso que escorrega, como as pedras do curling no gelo. NADA RASPA: nenhum arrasto entra; o corpo é
# a bola de boliche na pista encerada, nivelada até só sobrar um zunido grave, e por cima um filme d'água quase seco, sem borbulho. O motor muda a altura com o tamanho
if want('c5_polida'):
    L, X = 3.0, 0.5
    n = int((L + X) * SR)
    b = level(rd(SFX['roll'][0], 0.3, 4.4, rate(1.0, 'highpass=f=70,lowpass=f=1100')), 0.07, 0.95)
    b = np.resize(xcat([rmsn(b), rmsn(b[::-1])], 0.3), n)
    g = np.fft.rfftfreq(n, 1 / SR)
    Y = np.fft.rfft(b)
    M_ = np.abs(Y)
    Y = Y / (np.convolve(M_, np.ones(601) / 601, 'same') + 0.02 * M_.max()) ** 0.6
    corpo = np.fft.irfft(Y * np.clip((g - 60) / 60, 0, 1) / np.sqrt(1 + (g / 420) ** 4), n).astype(np.float32)
    f = np.zeros(n, dtype=np.float32)
    for i, r, sh in ((2, 1.0, 0), (1, 1.15, 1.1), (3, 1.3, 2.0)):
        a = level(rmsn(rd(C2 + f'/sfx100v2_loop_water_0{i}.ogg', 0, None, rate(r, 'highpass=f=500,lowpass=f=1900,lowpass=f=2400'))), 0.06, 0.95)
        f += np.roll(np.resize(xcat([a, a], 0.4), n), int(sh * SR))
    wr(loop(level(mix((rmsn(corpo), 0, 0), (rmsn(f), 0, -5))[:n], 0.1, 0.85), L, X), 'c5_polida', peak=-5, br='48k')
# O BAQUE (c5_baque.mp3, cinco partes). 0: O BAQUE QUE PASSA: duas pedras lisas que se encontram, claro e curto, com o oco delas; 0,5: a pedra que PARA na rocha ou no
# meio-fio, surda, sem o claro; 1,05: a que TREME e não sai (a mão, e três voltas presas, em 0,16 s); 1,4: a mão que a SOLTA; 1,7: O VÃO LIVRE (a pedra da porta assenta no
# lugar novo, a soleira de ferro sobe em dois dentes e o ar do corredor entra)
if want('c5_baque'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    claro = q(f'{BF}/bfh1_hit_01.ogg', 0.72, 260, 3600, 0.3, 0.22)
    toque = q(C2 + '/sfx100v2_stones_02.ogg', 0.42, 300, 3000, 0.1, 0.07)
    oco = q(C1 + '/slam_04.ogg', 1.15, 90, 1200, 0.2, 0.12)
    ped = q(p('boulder_drop.ogg'), 1.35, 70, 700, 0.24, 0.14)
    B1 = np.tanh(1.7 * nrm(mix((nrm(claro), 0, -1), (nrm(toque), 0, -5), (nrm(oco), 0, -5), (nrm(ped), 0, -9))))
    surdo = q(C1 + '/slam_02.ogg', 1.0, 60, 900, 0.34, 0.2)
    grao = fade(trim(rd(f'{BF}/bfh1_rock_falling_08.ogg', af=rate(0.9, 'highpass=f=700,lowpass=f=3200'))), 0.01, 0.2)[:int(0.35 * SR)]
    toco = q(f'{BF}/bfh1_hit_03.ogg', 0.6, 380, 1300, 0.16, 0.12)  # (o meio dele: sem isto, no celular ele sumia)
    B2 = np.tanh(1.5 * nrm(mix((nrm(surdo), 0, -3), (nrm(ped), 0, -6), (nrm(oco), 0, -7), (nrm(toco), 0, -5), (nrm(grao), 0.03, -20))))
    preso = lambda r: q(C1 + '/slam_04.ogg', r, 70, 620, 0.14, 0.08)
    mao = q(K + '/bookPlace3.ogg', 0.8, 150, 1800, 0.12, 0.08)
    B3 = mix((nrm(mao), 0, -3), (nrm(toco)[:int(0.08 * SR)], 0, -6), (nrm(toco)[:int(0.06 * SR)], 0.065, -13), (nrm(preso(0.75)), 0, -4), (nrm(preso(0.7)), 0.065, -9), (nrm(preso(0.66)), 0.13, -15))
    B4 = mix((nrm(mao), 0, -5), (nrm(preso(1.05)), 0.01, -7), (nrm(toque)[:int(0.05 * SR)], 0.03, -20))
    dente = q(MB('lightclunk2'), 0.7, 150, 3200, 0.18, 0.1)
    ferro = q(MB('clank1'), 0.55, 140, 2600, 0.36, 0.26)
    ar = level(rd(C2 + '/sfx100v2_air_01.ogg', 0, None, rate(0.32, 'highpass=f=110,lowpass=f=900')), 0.2, 0.8)[:int(1.3 * SR)]
    ar = shape(nrm(ar), [(0, 0), (0.25, 0.4), (0.55, 1), (1.3, 0)])
    B5 = [(nrm(B2), 1.7, -3), (nrm(preso(0.6)), 1.7, -6), (nrm(dente), 1.94, -11), (nrm(dente), 2.08, -9), (nrm(ferro), 2.2, -8), (nrm(ar), 1.95, -13)]
    wr(at([(cut(nrm(B1), 0.36, 0.12), 0, -1), (cut(nrm(B2), 0.42, 0.14), 0.5, -2), (cut(nrm(B3), 0.28, 0.06), 1.05, -4), (cut(nrm(B4), 0.2, 0.06), 1.4, -7)] + B5, 3.3), 'c5_baque')
# ══ 28ª leva: AS SALAS 9 E 10 DO CAPÍTULO 5, «Bem Encerado» e «Sofá» (docs/cap5/som.md) ═══════════════════════════════════════════════
# O RELÓGIO (c5_relogio.mp3, cinco partes). 0 e 0,22: O DENTE, duas tomadas (o motor alterna, sempre na mesma ordem): pedra polida num encaixe de ferro, seco,
# redondo, 0,15 s, quase nada acima de 4 kHz: toca até três vezes por segundo. 0,45: A QUEDA de CINCO em ZERO: o trinco solta, leve, e 90 ms depois o tambor inteiro
# cai no fundo, uma oitava abaixo do dente, e ainda balança duas vezes: ouve-se pelo RITMO (dois tempos) e pela altura, também num celular. 1,1: a trava que a
# alavanca solta. 1,6: A LAJE DO NICHO (desce 1,4 m em 1,6 s, lisa, sem água e sem corrente, e assenta no fundo do rego)
if want('c5_relogio'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    W2 = lambda n: WM + f'/wood_hit_0{n}.ogg'
    d1 = mix((nrm(q(C1 + '/switch_01.ogg', 0.94, 200, 3600, 0.1, 0.07)), 0, 0), (nrm(q(W2(5), 1.12, 160, 1800, 0.13, 0.09)), 0.001, -5), (nrm(q(C1 + '/pot_01.ogg', 1.05, 200, 2000, 0.12, 0.08)), 0.002, -9))
    d2 = mix((nrm(q(C1 + '/switch_02.ogg', 1.06, 200, 3400, 0.1, 0.07)), 0, -1), (nrm(q(W2(5), 1.04, 160, 1800, 0.13, 0.09)), 0.002, -5), (nrm(q(C1 + '/plop_02.ogg', 0.8, 200, 2000, 0.12, 0.08)), 0.001, -8))
    trinco = q(C1 + '/switch_01.ogg', 1.3, 300, 3800, 0.05, 0.035)
    fundo = np.tanh(1.5 * nrm(mix((nrm(q(f'{BF}/bfh1_wood_hit_01.ogg', 0.78, 90, 1600, 0.26, 0.18)), 0, 0), (nrm(q(W2(5), 0.62, 120, 1400, 0.22, 0.14)), 0.002, -3),
                                (nrm(q(C1 + '/slam_04.ogg', 0.8, 60, 700, 0.26, 0.18)), 0, -5), (nrm(q(C1 + '/pot_01.ogg', 0.72, 180, 1800, 0.2, 0.14)), 0.003, -2), (nrm(q(C1 + '/switch_02.ogg', 0.7, 250, 2200, 0.1, 0.07)), 0, -6))))
    volta = lambda r: q(W2(5), r, 120, 1200, 0.1, 0.07)
    queda = mix((nrm(trinco), 0, -4), (nrm(fundo), 0.09, 0), (nrm(volta(0.78)), 0.235, -14), (nrm(volta(0.74)), 0.33, -20))
    trava = mix((nrm(q(MB('lightclunk2'), 0.8, 150, 3200, 0.18, 0.1)), 0, 0), (nrm(d1), 0.13, -7), (nrm(d2), 0.2, -11), (nrm(d1), 0.25, -15))
    corre = level(rd(SFX['roll'][0], 0.4, 2.2, rate(0.9, 'highpass=f=70,lowpass=f=620')), 0.08, 0.95)[:int(1.62 * SR)]
    pele = level(rd(p('pencil_erase.ogg'), 0.1, 1.0, rate(0.55, 'highpass=f=250,lowpass=f=1100')), 0.05, 0.95)[:int(1.62 * SR)]
    w = [(0, 0), (0.12, 0.7), (0.5, 1), (1.45, 0.9), (1.6, 0)]
    senta = np.tanh(1.4 * nrm(mix((nrm(q(p('boulder_drop.ogg'), 1.0, 60, 800, 0.34, 0.22)), 0, 0), (nrm(q(W2(5), 0.55, 110, 1200, 0.2, 0.13)), 0, -4), (nrm(q(C1 + '/slam_02.ogg', 1.05, 70, 900, 0.3, 0.2)), 0, -5))))
    wr(at([(cut(nrm(d1), 0.16, 0.06), 0, -4), (cut(nrm(d2), 0.16, 0.06), 0.22, -4), (cut(nrm(queda), 0.5, 0.12), 0.45, -1), (cut(nrm(trava), 0.4, 0.1), 1.1, -7),
           (nrm(q(MB('lightclunk1'), 0.6, 140, 2000, 0.16, 0.1)), 1.6, -10), (shape(nrm(corre), w), 1.62, -8), (shape(nrm(pele), w), 1.62, -17), (nrm(senta), 3.2, -3)], 3.62), 'c5_relogio')
# AS DUAS CORRENTES do canto (c5_correntes.mp3, duas partes), que não são da máquina. 0: a que SEGURA: esticada, com a pedra toda pendurada: o ferro geme devagar, grave,
# preso, e um elo se acomoda. 1,8: a PARTIDA: elos soltos no chão, leves, sem peso nenhum
if want('c5_correntes'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    geme = level(rd(f'{DSET}/qubodup-DoorOpen07.ogg', 0.0, 1.1, rate(0.5, 'highpass=f=90,lowpass=f=1100')), 0.15, 0.6)[:int(1.5 * SR)]
    geme = shape(nrm(geme), [(0, 0), (0.5, 0.5), (0.95, 1), (1.1, 0.35), (1.5, 0)])
    elo = q(ML('dull_metal_collision_07'), 0.62, 160, 2200, 0.3, 0.22)
    peso = q(p('boulder_drop.ogg'), 1.2, 70, 600, 0.24, 0.16)
    leve = lambda r: q(ML('dull_metal_collision_09'), r, 400, 3800, 0.12, 0.09)
    corr = fade(nrm(active(rd(win(7), 0, None, rate(1.25, 'highpass=f=400,lowpass=f=4200'))))[:int(0.45 * SR)], 0.03, 0.25)
    wr(at([(geme, 0, -3), (nrm(elo), 1.02, -8), (nrm(peso), 1.02, -9), (corr, 1.82, -9), (nrm(leve(1.5)), 1.8, -5), (nrm(leve(1.7)), 1.95, -8), (nrm(leve(1.42)), 2.16, -11), (nrm(leve(1.6)), 2.42, -17)], 2.75), 'c5_correntes', br='48k')
# A VOZ DELE (c5_murmurio.mp3, 18 pedaços de 0,45 s, um por símbolo lido: tocados em seguida são uma leitura só). De BOCA FECHADA, sem palavra nenhuma, e sem dizer se é homem
# ou mulher: uma pessoa cantarolando de boca fechada (Ghostly Humming, de AuraVoice), só os trechos graves e parados, com a melodia tirada (a altura fica perto de 150 Hz, onde
# cabem os dois, e cai um pouco no fim de cada três símbolos, como quem lê). A CADÊNCIA é a de alguém que lia de verdade um texto comprido, sussurrando (Voices of Madness, de
# eugeneloza): dela vêm só as sílabas, o abrir e fechar, e um fio de ar muito baixo. É A VOZ QUE O CAPÍTULO 7 COBRA: não refazer nem trocar os trechos (`HUM`, `LE`)
if want('c5_murmurio'):
    HUM = [(28.75, 168), (44.25, 161), (59.55, 166), (45.55, 158), (11.0, 165), (29.85, 160)]  # (onde começa no cantarolar, a altura em que a frase começa)
    U, NU = 0.45, 18
    n = int(U * NU * SR)
    t = np.arange(n) / SR

    def altura(x, h=0.01, w=0.05):
        """a altura da voz a cada h s (autocorrelação, só entre 100 e 260 Hz: o cantarolar não sai daí)"""
        W, win = int(w * SR), np.hanning(int(w * SR))
        aw = np.fft.irfft(np.abs(np.fft.rfft(win, 8192)) ** 2)
        out = []
        for i in range(0, len(x) - W, int(h * SR)):
            a = np.fft.irfft(np.abs(np.fft.rfft(x[i:i + W] * win, 8192)) ** 2)[:W // 2] / aw[:W // 2]
            lo, hi = SR // 260, SR // 100
            out.append(SR / (lo + int(np.argmax(a[lo:hi]))))
        q = np.array(out)
        return np.array([np.median(q[max(0, i - 5):i + 6]) for i in range(len(q))])

    # a cadência: o volume do sussurro, com os vales das sílabas puxados para as juntas dos pedaços
    LE, dev = 57.5, 0.84
    le = rd(p('x', 'voices-of-madness', 'b1-menacing.ogg'), LE, U * NU * dev + 1)
    ev = env(level(rd(p('x', 'voices-of-madness', 'b1-menacing.ogg'), LE, U * NU * dev + 1, 'highpass=f=250,lowpass=f=3000'), 0.3, 0.95), 0.045)
    dbs = 20 * np.log10(ev / np.percentile(ev, 88) + 1e-3)
    src, dst = [0.0], [0.0]
    for k in range(1, NU + 1):
        a, b = int((k * U * dev - 0.1) * SR), int((k * U * dev + 0.1) * SR)
        src.append((a + int(np.argmin(dbs[a:b]))) / SR)
        dst.append(k * U)
    pos = np.interp(t, dst, src) * SR
    v = np.clip(np.interp(pos, np.arange(len(dbs)), dbs), -14, 0) * 0.8
    junta = np.abs((t + U / 2) % U - U / 2)
    v = v - 7 * np.clip(1 - junta / 0.035, 0, 1)
    k_ = np.hanning(int(0.03 * SR))
    v = np.convolve(v, k_ / k_.sum(), 'same')
    # o cantarolar, frase por frase, na altura pedida
    y = np.zeros(n, dtype=np.float32)
    for i, (de, hz) in enumerate(HUM):
        h = rd(p('ghostly_humming.ogg'), de, 2.0, 'highpass=f=80')
        f = altura(h)
        a, b = int(i * 3 * U * SR), int((i + 1) * 3 * U * SR)
        u = np.arange(b - a) / (b - a)
        alvo = hz * (1 - 0.08 * u - 0.05 * np.clip((u - 0.75) / 0.25, 0, 1)) * (1 + 0.03 * (v[a:b] + 5) / 5)
        ps, q = 0.0, np.zeros(b - a)
        for c in range(0, b - a, 64):
            r = alvo[c] / f[min(len(f) - 1, int(ps / (0.01 * SR)))]
            q[c:c + 64] = ps + r * np.arange(len(q[c:c + 64]))
            ps += 64 * r
        y[a:b] = fade(rmsn(level(np.interp(q, np.arange(len(h)), h).astype(np.float32), 0.12, 0.85)), 0.02, 0.02)
    fr = np.fft.rfftfreq(n, 1 / SR)
    Y = np.fft.rfft(y)
    boca = np.fft.irfft(Y * np.clip(0.45 + 0.55 * (fr - 150) / 150, 0.45, 1) / np.sqrt(1 + (fr / 480) ** 6), n)
    nariz = np.fft.irfft(Y * np.clip((fr - 300) / 200, 0, 1) / np.sqrt(1 + (fr / 1200) ** 10), n) * db(15)
    nariz = level(nariz.astype(np.float32), 0.08, 0.6)  # (nenhum harmônico salta: seria uma nota cantada)
    voz = boca * db(v) + nariz * db(v * 1.5)
    ar = np.interp(pos, np.arange(len(le)), le).astype(np.float32)
    A = np.fft.rfft(ar)
    ar = rmsn(np.fft.irfft(A * np.clip((fr - 350) / 200, 0, 1) / np.sqrt(1 + (fr / 1100) ** 8), n).astype(np.float32))
    voz = rmsn(voz.astype(np.float32)) + ar * db(-21)
    wr(np.concatenate([fade(voz, 0.01, 0.03), np.zeros(int(0.05 * SR), dtype=np.float32)]), 'c5_murmurio', peak=-3)
# O PANO NO ASSENTO (c5_assento.mp3, laço de 2,6 s): ele desliza sentado, sem se levantar. A túnica na pedra lisa: os panos da Kenney sem os estalos, nivelados até só sobrar o
# roçar, e um corpo surdo por baixo (a borracha, bem lenta). O motor o segue pela velocidade dele: começa, corre e para com ele
if want('c5_assento'):
    L, X = 2.6, 0.4
    n = int((L + X) * SR)
    f = 'highpass=f=140,lowpass=f=2200'
    ps = [level(active(rd(K + f'/cloth{i}.ogg', 0, None, rate(r, f)), -26), 0.03, 0.92) for i, r in ((1, 0.62), (3, 0.6), (2, 0.66), (4, 0.64))]
    c = xcat([rmsn(q) for q in ps + [q[::-1].copy() for q in ps]], 0.08)
    c = np.resize(c, 2 * n)
    a = rmsn(c[:n]) + rmsn(c[n:][::-1].copy()) * 0.8
    b = level(rd(p('pencil_erase.ogg'), 0.1, 1.0, rate(0.42, 'highpass=f=110,lowpass=f=700')), 0.06, 0.95)
    b = np.resize(xcat([rmsn(b), rmsn(b[::-1].copy())], 0.2), n)
    wr(loop(level(mix((rmsn(a), 0, 0), (rmsn(b), 0, -5))[:n].astype(np.float32), 0.08, 0.85), L, X), 'c5_assento', peak=-5, br='48k')
# ══ 29ª leva: AS SALAS 11 E 12 DO CAPÍTULO 5, «Casa Cheia» e «Lugar na Janela» (docs/cap5/som.md) ═══════════════════════════════
# A GENTE (c5_gente.mp3). 0 a 2,2 s: OS PASSOS dos cinco ecos, dois pés de cada um (0,2 s; a pessoa i, o pé j, em 0,44 i + 0,22 j): pé macio, sem sola nem salto (o sapato em pedra é do
# jogador, a bota é do Escrivão), e um fio de areia por cima, porque são de poeira. 2,25: PEDRINHAS postas em fila; 2,95: a LANÇADEIRA de um tear; 3,5: um PANO dobrado; 4,15: uma CUIA
# posta no chão. Ninguém fala: a única voz do capítulo é a do Escrivão
if want('c5_gente'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    pes = [((4, 9), 1.06), ((0, 7), 1.1), ((2, 6), 0.86), ((3, 8), 1.0), ((5, 1), 0.94)]
    out = []
    for i, (par, r) in enumerate(pes):
        for j, k in enumerate(par):
            po = q(f'{FZ}/Fantozzi-Sand{"LR"[j]}{1 + i % 3}.flac', 0.8, 400, 3000, 0.17, 0.1)
            out.append((cut(nrm(mix((np.tanh(2.2 * fade(nrm(q(f'{K}/footstep0{k}.ogg', r, 90, 1700, 0.19, 0.1)), 0.012, 0)), 0, 0), (nrm(po), 0.004, -11))), 0.2, 0.06), 0.44 * i + 0.22 * j, -3 - (j == 1)))
    st = lambda n, r: nrm(q(f'{C2}/sfx100v2_stones_0{n}.ogg', r, 300, 2600, 0.12, 0.08))
    ma = lambda n, r: nrm(q(f'{C2}/sfx100v2_footstep_wood_0{n}.ogg', r, 160, 1900, 0.16, 0.1))
    pano = level(active(rd(K + '/cloth3.ogg', 0, None, rate(0.82, 'highpass=f=200,lowpass=f=2400')), -26), 0.06, 0.6)[:int(0.55 * SR)]
    cuia = mix((nrm(q(C1 + '/pot_01.ogg', 0.9, 180, 1800, 0.35, 0.25)), 0, 0), (nrm(q(C1 + '/dishes_03.ogg', 0.55, 300, 2200, 0.25, 0.18)), 0.004, -9))
    wr(at(out + [(st(1, 0.6), 2.25, -7), (st(2, 0.66), 2.44, -9), (st(3, 0.56), 2.66, -8), (ma(3, 1.2), 2.95, -6), (ma(3, 1.05), 3.19, -8), (fade(nrm(pano), 0.05, 0.2), 3.5, -8), (nrm(cuia), 4.15, -6)], 4.55), 'c5_gente', br='48k')
# O DADO NA CALHA (c5_calha.mp3, laço de 3 s): uma pedra pequena de quinas gastas rolando num rego de pedra: o corpo é a bola de boliche na pista, e as quinas, batidinhas miúdas de
# pedra, nunca iguais e nunca no compasso. O motor o leva da mão até o fundo do abismo (mais baixo, mais escuro, mais eco)
if want('c5_calha'):
    L, X = 3.0, 0.3
    n = int((L + X) * SR)
    rg = np.random.default_rng(1212)
    corpo = np.resize(xcat([rmsn(level(rd(SFX['roll'][0], a, 1.7, rate(1.35, 'highpass=f=140,lowpass=f=1500')), 0.05, 0.9)) for a in (0.4, 2.0, 3.4)], 0.12), n)
    y = np.zeros(n + SR, dtype=np.float32)
    toc = [nrm(fade(atk(rd(f'{C2}/sfx100v2_stones_0{k}.ogg', af=rate(r, 'highpass=f=350,lowpass=f=2700'))), 0, 0.04)[:int(0.07 * SR)]) for k in (1, 2, 3) for r in (0.62, 0.72, 0.84)]
    som = [nrm(fade(atk(rd(C1 + '/pot_01.ogg', af=rate(r, 'highpass=f=200,lowpass=f=1600'))), 0, 0.05)[:int(0.08 * SR)]) for r in (0.95, 1.1)]
    t, i = 0.0, 0
    while t < L + X:
        g = db(-rg.uniform(0, 9))
        for e, h in ((toc[rg.integers(len(toc))], g), (som[i % 2], g * 0.8)):
            a = int(t * SR)
            y[a:a + len(e)] += e * h
        t += rg.uniform(0.055, 0.115)
        i += 1
    m = mix((rmsn(corpo.astype(np.float32)), 0, -2), (rmsn(y[:n]), 0, 0))[:n].astype(np.float32)
    wr(loop(level(m, 0.12, 0.6), L, X), 'c5_calha', peak=-3)
# A DESCIDA (c5_descida.mp3, três partes). 0: A BIFURCAÇÃO: o dado bate na quina que parte o rego em dois e segue (a mesma, vá ele por cima ou por baixo); 0,35: A FRESTA: uma pedra pequena
# sobe no encaixe e para; 0,95: O FUNDO: ele chega lá embaixo, tomba no cascalho e fica
if want('c5_descida'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    st = lambda n, r, lp: nrm(q(f'{C2}/sfx100v2_stones_0{n}.ogg', r, 250, lp, 0.14, 0.1))
    pot = lambda r: nrm(q(C1 + '/pot_01.ogg', r, 160, 1700, 0.24, 0.17))
    no = mix((pot(0.82), 0, 0), (st(1, 0.6, 2800), 0, -3), (st(2, 0.7, 2600), 0.07, -10))
    sobe = shape(nrm(level(rd(SFX['roll'][0], 1.0, 0.8, rate(0.95, 'highpass=f=90,lowpass=f=800')), 0.05, 0.9)[:int(0.36 * SR)]), [(0, 0), (0.06, 0.8), (0.3, 1), (0.36, 0)])
    bate = mix((nrm(q(f'{BF}/bfh1_wood_hit_01.ogg', 0.95, 100, 1400, 0.18, 0.12)), 0, 0), (st(3, 0.6, 2200), 0.002, -8))
    fundo = mix((pot(0.62), 0, 0), (st(3, 0.5, 2400), 0, -4), (st(1, 0.6, 2400), 0.16, -8), (st(2, 0.56, 2200), 0.29, -12), (pot(0.7), 0.3, -13), (st(1, 0.7, 2200), 0.4, -17))
    wr(at([(cut(nrm(no), 0.3, 0.1), 0, -2), (sobe, 0.35, -12), (cut(nrm(bate), 0.2, 0.08), 0.69, -6), (cut(nrm(fundo), 0.8, 0.2), 0.95, -3)], 1.8), 'c5_descida')
# ══ 30ª leva: AS SALAS 13 E 14 DO CAPÍTULO 5, «Frio na Barriga» e «Terra Firme» (docs/cap5/som.md) ══════════════════════════════
# O CORPO NA CALHA MOLHADA (c5_lago.mp3, três partes). O escorregar em si são três laços que o jogo já tinha (o pano na pedra, a água correndo, o vento), que o motor leva pela
# velocidade. 0: SENTA (0,7 s): o corpo desce para o fundo, o pano assenta e a água cede em volta; 0,8: A ONDA (0,95 s): na curva, a água sobe a parede e cai de volta; 1,85: O LAGO
# (2,5 s): o corpo entra na água rasa e para, a onda se abre, e escorre
if want('c5_lago'):
    S1 = lambda r, f: fade(rd(p('balde_splash1.wav'), 0.51, 1.0, rate(r, f)), 0.004, 0.4)
    S2 = lambda r, f: fade(rd(p('balde_splash2.wav'), 0.63, 1.0, rate(r, f)), 0.004, 0.4)
    ag = lambda n, r, f: fade(rd(f'{AG}/{n}.ogg', af=rate(r, f)), 0.004, 0.15)
    couro = nrm(fade(atk(rd(K + '/dropLeather.ogg', af=rate(0.62, 'highpass=f=60,lowpass=f=900'))), 0.012, 0.2)[:int(0.4 * SR)])
    pano = nrm(fade(level(active(rd(K + '/cloth2.ogg', 0, None, rate(0.7, 'highpass=f=160,lowpass=f=2000')), -26), 0.05, 0.6)[:int(0.5 * SR)], 0.06, 0.25))
    senta = cut(mix((pano, 0, -5), (couro, 0.1, 0), (nrm(ag('splash_13', 0.55, 'highpass=f=180,lowpass=f=1900')), 0.1, -9)), 0.7, 0.25)
    onda = shape(mix((rmsn(level(ag('loop_water_01', 0.7, 'highpass=f=200,lowpass=f=2300')[:int(1.0 * SR)], 0.12, 0.5)), 0, 0), (nrm(S2(0.62, 'highpass=f=150,lowpass=f=1700')), 0.3, 2))[:int(0.95 * SR)],
                 [(0, 0), (0.26, 0.9), (0.42, 1), (0.95, 0)])
    abre = shape(xcat([rmsn(level(ag(f'loop_water_0{k}', 0.72, 'highpass=f=170,lowpass=f=2600'), 0.15, 0.6))[:int(1.3 * SR)] for k in (1, 3)], 0.3)[:int(2.2 * SR)], [(0, 0), (0.1, 1), (0.7, 0.5), (2.2, 0)])
    gota = lambda t, r: fade(trim(rd(p('water drops.mp3'), t - 0.03, 0.62, rate(r, 'highpass=f=300,lowpass=f=4200')), -40), 0.003, 0.3)[:int(0.5 * SR)]
    chega = mix((nrm(S1(0.62, 'highpass=f=90,lowpass=f=2800')), 0, 0), (nrm(ag('splash_04', 0.62, 'highpass=f=70,lowpass=f=1500'))[:int(1.3 * SR)], 0, -3), (nrm(couro), 0.02, -7), (abre, 0.12, 6),
                (nrm(gota(21.78, 0.85)), 1.35, -17), (nrm(gota(21.78, 1.05)), 1.72, -20), (nrm(gota(21.78, 0.75)), 2.02, -21))
    wr(at([(nrm(senta), 0, -5), (nrm(onda), 0.8, -6), (cut(nrm(chega), 2.5, 0.4), 1.85, -1)], 4.4), 'c5_lago', br='48k')
# A PEDRA QUE CAI NA FOGUEIRA (c5_cinza.mp3, quatro partes): a mesma pedra em três chãos, e o ouvido diz qual. 0: NA LENHA CRUA (0,95 s): madeira oca, as achas pulam nos cavaletes e
# assentam; 1,05: NO FOGO (1,45 s): o baque, a chama esmagada num sopro grave, e a brasa que chia embaixo; 2,6: NA CINZA (1,3 s): quase sem golpe, fofo, e o pó que sobe e desce;
# 4,0: DE VOLTA (1,75 s): a Casa desfaz tudo: o pó ao contrário e as achas se juntando, até parar (as correntes, o motor põe por cima)
if want('c5_cinza'):
    q = lambda src, r, hp, lp, L, fo: nrm(fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)])
    massa = lambda lp: q(p('boulder_drop.ogg'), 0.9, 45, lp, 0.4, 0.2)
    toc = lambda n, r, lp=2600: q(f'{WM}/{n}.ogg', r, 110, lp, 0.3, 0.2)
    lenha = cut(mix((toc('wood_misc_06', 0.8, 1900), 0, 0), (toc('wood_hit_07', 0.62), 0.004, -2), (massa(500), 0, -5), (toc('wood_misc_08', 0.7), 0.13, -9), (toc('wood_hit_03', 0.6), 0.25, -13), (toc('wood_misc_08', 0.56), 0.41, -16),
                    (toc('wood_hit_07', 0.85), 0.56, -20)), 0.95, 0.3)
    snap = lambda t0: nrm(fade(rd(p('fire-1.wav'), t0 - 0.006, 0.07, 'highpass=f=1000,lowpass=f=5000'), 0.002, 0.04))
    sopro = nrm(fade(rd(fst(12), 0, 1.0, rate(0.75, 'highpass=f=60,lowpass=f=1500')), 0.01, 0.45))
    brasa = nrm(shape(rd(p('x', 'steam_hisses', 'steam hisses - Marker #1.wav'), 0.05, 1.2, rate(0.6, 'highpass=f=700,lowpass=f=3200'))[:int(1.3 * SR)], [(0, 0), (0.12, 0.6), (0.3, 1), (1.3, 0)]))
    fogo = cut(mix((massa(900), 0, 0), (q(f'{BF}/bfh1_hit_02.ogg', 0.9, 45, 700, 0.5, 0.3), 0, -5), (sopro, 0.015, -3), (brasa, 0.1, -13), (snap(0.509), 0.09, -14), (snap(1.122), 0.21, -17), (snap(0.509), 0.42, -21)), 1.45, 0.4)
    po = lambda n, r, lp, L: shape(rmsn(level(rd(f'{FZ}/Fantozzi-Sand{n}.flac', af=rate(r, f'highpass=f=260,lowpass=f={lp}')), 0.05, 0.7))[:int(L * SR)], [(0, 0), (0.05, 1), (L * 0.35, 0.5), (L, 0)])
    pos = [(po('L1', 0.4, 2400, 0.9), 0.02, -6), (po('R2', 0.36, 1900, 1.0), 0.16, -11), (po('L3', 0.42, 1700, 0.8), 0.45, -17)]
    fofo = q(K + '/dropLeather.ogg', 0.5, 45, 420, 0.4, 0.25)
    cinza = cut(mix((fofo, 0, 2), (massa(260), 0, -3), *pos), 1.3, 0.4)
    volta = shape(cut(mix((fade(cinza, 0, 0.1)[::-1].copy(), 0.25, 0), (lenha[::-1].copy(), 0.6, -9)), 1.75, 0.05), [(0, 0), (0.9, 0.7), (1.52, 1), (1.6, 0.25), (1.75, 0)])
    wr(at([(nrm(lenha), 0, -2), (nrm(fogo), 1.05, -1), (nrm(cinza), 2.6, -4), (nrm(volta), 4.0, -5)], 5.8), 'c5_cinza', br='56k')
# ══ 31ª leva: AS SALAS 15 E 16 DO CAPÍTULO 5, «Pé Ante Pé» e «Nó na Garganta» (docs/cap5/som.md) ═══════════════════════════════
# O PÉ NUM PALMO DE ÁGUA PARADA (step_raso_l e _r, 0,42 s): ninguém chapinha: o pé entra devagar (um gole pequeno e redondo), a sola acha a pedra, e a água se fecha em volta. Sem agudo:
# é a sala mais calada do jogo, e o passo é quase tudo o que se ouve nela
for lado, (gole, r, sola, rs, fecha, rf) in {'l': ('splash_09', 0.78, 'step', 0.8, 'splash_13', 0.5), 'r': ('splash_10', 0.72, 'step', 0.74, 'splash_02', 0.5)}.items():
    if want(f'step_raso_{lado}'):
        q = lambda src, r, hp, lp, L, fi, fo: nrm(fade(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}')), fi, fo)[:int(L * SR)])
        g = nrm(fade(atk(rd(f'{AG}/{gole}.ogg', af=rate(r, 'highpass=f=120,lowpass=f=1500')), 0.02), 0.012, 0.1)[:int(0.22 * SR)])
        s = nrm(fade(atk(rd(f'{FZ}/Fantozzi-Stone{lado.upper()}2.flac', af=rate(rs, 'highpass=f=80,lowpass=f=1100')), 0.02), 0.015, 0.12)[:int(0.2 * SR)])
        w = nrm(shape(q(f'{AG}/{fecha}.ogg', rf, 200, 2100, 0.36, 0.03, 0.15), [(0, 0), (0.08, 1), (0.36, 0)]))
        wr(cut(mix((g, 0, 0), (s, 0.03, -8), (w, 0.06, -11)), 0.42, 0.12), f'step_raso_{lado}', peak=-3)
# ══ 32ª leva: O ATRAVESSAR E AS SALAS 1 E 2 DO CAPÍTULO 6, «O Silêncio» (docs/cap6/som.md): nada novo para baixar ══════════════════
# O NÃO (c6_nao.mp3, seis partes). 0: CRAVAR: o dado entra até o meio e fica: um baque curto, cheio, que não quica e não tem cauda. 0,45: A COISA DEIXA DE SER: a laje dela de
# trás para a frente, que cresce e é cortada no meio (o que falta é o silêncio). 1,05: A COISA VOLTA: a MESMA laje, para a frente, inteira. 1,8: ELA ESPERA: a mesma, que começa e
# fica presa, sem chegar. 2,4: O CONFIRMADO: duas pedras duras, um toque duplo e seco (a faísca). 2,75: A ROCHA NUA: oco e chato, o que quica no que ninguém disse
if want('c6_nao'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    entra = np.tanh(1.8 * nrm(mix((nrm(q(f'{BF}/bfh1_rock_hit_01.ogg', 0.72, 160, 2400, 0.11, 0.08)), 0, -1), (nrm(q(C1 + '/slam_04.ogg', 0.82, 70, 900, 0.2, 0.12)), 0, -3),
                                  (nrm(q(p('boulder_drop.ogg'), 1.15, 45, 480, 0.24, 0.12)), 0.004, -3), (nrm(q(f'{BF}/bfh1_hit_03.ogg', 0.55, 420, 1700, 0.16, 0.1)), 0.004, -3))))
    laje = q(C1 + '/slam_02.ogg', 0.72, 80, 1900, 0.55, 0.3)
    corpo = mix((nrm(laje), 0, 0), (nrm(q(p('boulder_drop.ogg'), 0.95, 50, 600, 0.5, 0.3)), 0, -5), (nrm(q(f'{BF}/bfh1_hit_03.ogg', 0.62, 380, 1500, 0.2, 0.15)), 0, -7))
    some = shape(nrm(corpo[::-1][-int(0.46 * SR):]), [(0, 0), (0.25, 0.25), (0.4, 0.8), (0.452, 1), (0.46, 0)])
    preso = lambda r, L: q(C1 + '/slam_04.ogg', r, 70, 620, L, 0.09)
    espera = mix((shape(nrm(corpo[:int(0.3 * SR)]), [(0, 0), (0.05, 0.7), (0.14, 0.4), (0.24, 0)]), 0, -5), (nrm(preso(0.72, 0.15)), 0.17, -6), (nrm(preso(0.66, 0.15)), 0.33, -13))
    duro = mix((nrm(q(C2 + '/sfx100v2_stones_02.ogg', 0.8, 420, 4600, 0.09, 0.07)), 0, -2), (nrm(q(f'{BF}/bfh1_hit_01.ogg', 1.15, 350, 4200, 0.14, 0.11)), 0, -1), (nrm(q(C1 + '/slam_04.ogg', 1.7, 180, 1800, 0.08, 0.05)), 0, -5))
    conf = np.tanh(1.5 * nrm(mix((nrm(duro), 0, 0), (nrm(duro)[:int(0.09 * SR)], 0.052, -6))))
    nua = mix((nrm(q(C2 + '/sfx100v2_stones_01.ogg', 0.5, 200, 2000, 0.16, 0.12)), 0, -4), (nrm(q(C1 + '/slam_04.ogg', 1.3, 110, 1100, 0.18, 0.12)), 0, -1), (nrm(q(WM + '/wood_misc_04.ogg', 0.8, 160, 900, 0.2, 0.15)), 0, -7))
    wr(at([(cut(nrm(entra), 0.3, 0.07), 0, -1), (nrm(some), 0.45, -4), (cut(nrm(corpo), 0.6, 0.3), 1.05, -3), (cut(nrm(espera), 0.5, 0.06), 1.8, -5), (cut(nrm(conf), 0.24, 0.1), 2.4, -3),
           (cut(nrm(nua), 0.24, 0.12), 2.75, -4)], 3.05), 'c6_nao')
# AS PEDRAS DE «POR UM TRIZ» (c6_pedra.mp3, seis partes). 0: A CALHA pende para o outro lado (0,62 s: o eixo solta, uns elos, e ela encosta). 0,95: UMA PEDRA CORRE nela (0,9 s; um bloco,
# que não rola: escorrega e bate de quina; o motor toca a pequena mais aguda e a grande mais grave). 1,95: a pequena POUSA no alto da folha fina. 2,45: a pequena CAI.
# 3,1: A CUNHA: ela cai no vão estreito e para entre as duas paredes (o baque, a mordida de cada lado, nada depois). 3,9: A GRANDE cai: o dobro do tempo e do grave, e o pó
if want('c6_pedra'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    eixo = q(MB('lightclunk2'), 0.6, 120, 2600, 0.2, 0.12)
    elos = fade(level(active(rd(win(9), 0.2, 1.4, rate(0.8, 'highpass=f=150,lowpass=f=2800'))), 0.2, 0.7)[:int(0.55 * SR)], 0.08, 0.12)
    chapa = mix((nrm(q(MB('clank1'), 0.42, 110, 1800, 0.34, 0.26)), 0, 0), (nrm(q(p('boulder_drop.ogg'), 1.3, 60, 600, 0.26, 0.16)), 0, -2))
    leito = level(rd(p('move_boulder.ogg'), 0.2, 1.1, 'highpass=f=80,lowpass=f=1500'), 0.12, 0.8)[:int(0.9 * SR)]
    quina = lambda r: q(C1 + '/slam_04.ogg', r, 100, 1300, 0.14, 0.09)
    corre = mix((fade(nrm(leito), 0.05, 0.12), 0, -3), (nrm(quina(1.1)), 0.0, -4), (nrm(quina(0.98)), 0.19, -8), (nrm(quina(1.16)), 0.33, -5), (nrm(quina(1.02)), 0.5, -7), (nrm(quina(1.1)), 0.63, -6), (nrm(quina(0.96)), 0.77, -8))
    pousa = mix((nrm(q(f'{BF}/bfh1_rock_hit_01.ogg', 0.85, 200, 2600, 0.14, 0.1)), 0, -3), (nrm(q(C1 + '/slam_02.ogg', 1.1, 110, 1500, 0.36, 0.26)), 0, -1), (nrm(q(WM + '/wood_misc_04.ogg', 0.7, 140, 900, 0.34, 0.24)), 0, -5))
    grao = lambda i, r, L: fade(trim(rd(f'{BF}/bfh1_rock_falling_0{i}.ogg', af=rate(r, 'highpass=f=450,lowpass=f=3600'))), 0.02, 0.25)[:int(L * SR)]
    cai = np.tanh(1.5 * nrm(mix((nrm(q(p('boulder_drop.ogg'), 1.3, 60, 900, 0.36, 0.2)), 0, 0), (nrm(q(f'{BF}/bfh1_rock_hit_01.ogg', 0.7, 180, 2600, 0.16, 0.12)), 0, -3), (nrm(grao(8, 1.0, 0.45)), 0.05, -17))))
    morde = lambda r: q(C1 + '/slam_04.ogg', r, 90, 1500, 0.13, 0.08)
    cunha = np.tanh(1.7 * nrm(mix((nrm(q(p('boulder_drop.ogg'), 1.2, 55, 700, 0.3, 0.14)), 0.0, 0), (nrm(q(f'{BF}/bfh1_rock_hit_01.ogg', 0.62, 160, 2000, 0.14, 0.1)), 0, -4), (nrm(morde(0.95)), 0.1, -3),
                                  (nrm(morde(0.8)), 0.21, -4), (nrm(q(C1 + '/slam_02.ogg', 1.0, 70, 800, 0.22, 0.12)), 0.21, -7))))
    grande = np.tanh(1.9 * nrm(mix((nrm(q(p('boulder_drop.ogg'), 0.68, 32, 900, 0.95, 0.5)), 0, 0), (nrm(q(C1 + '/slam_02.ogg', 0.58, 45, 1300, 0.7, 0.4)), 0, -2), (nrm(q(f'{BF}/bfh1_rock_hit_01.ogg', 0.48, 130, 1800, 0.28, 0.2)), 0, -3),
                                   (nrm(q(p('boulder_drop.ogg'), 0.8, 40, 500, 0.5, 0.3)), 0.17, -9), (nrm(grao(4, 0.8, 0.9)), 0.12, -17),
                                   (nrm(q(p('boulder_drop.ogg'), 0.8, 170, 400, 0.85, 0.5)), 0, 0), (nrm(q(C1 + '/slam_04.ogg', 0.42, 160, 400, 0.5, 0.35)), 0, -4))))  # (o corpo dela no celular: 150 a 400 Hz, e longo)
    wr(at([(nrm(eixo), 0, -8), (nrm(elos), 0.03, -14), (nrm(chapa), 0.6, -6), (cut(nrm(corre), 0.9, 0.1), 0.95, -5), (cut(nrm(pousa), 0.42, 0.2), 1.95, -5), (cut(nrm(cai), 0.55, 0.25), 2.45, -3),
           (cut(nrm(cunha), 0.5, 0.1), 3.1, -2), (cut(nrm(grande), 1.15, 0.5), 3.9, -1)], 5.1), 'c6_pedra')
# O PORTÃO «PEQUENO» (c6_portao.mp3, 3,5 s; a grade sobe em 2,6 s: devagar, depressa, devagar): a grade de pedra descola do fundo da água, a corrente dela corre lá dentro da rocha, a água
# escorre das barras de volta para o lago, e aos 2,6 s ela trava em cima; depois, só o que ainda pinga
if want('c6_portao'):
    q = lambda src, r, hp, lp, L, fo: fade(atk(rd(src, af=rate(r, f'highpass=f={hp},lowpass=f={lp}'))), 0, fo)[:int(L * SR)]
    n = int(2.6 * SR)
    u = np.linspace(0, 1, n)
    anda = (np.maximum(4 * u * (1 - u), 0.04) ** 0.7).astype(np.float32)
    corr = np.resize(level(active(rd(win(9), 0.2, 2.6, rate(0.58, 'highpass=f=110,lowpass=f=1700'))), 0.2, 0.7), n) * anda
    peso = np.resize(level(rd(SFX['roll'][0], 0.3, 3.2, rate(0.62, 'highpass=f=45,lowpass=f=340')), 0.15, 0.8), n) * anda
    solta = fade(trim(rd(C1 + '/splash_01.ogg', af=rate(0.6, 'highpass=f=180,lowpass=f=2200'))), 0.02, 0.4)[:int(0.8 * SR)]
    esc = shape(level(rd(C2 + '/sfx100v2_loop_water_02.ogg', 0, None, rate(0.9, 'highpass=f=450,lowpass=f=3400')), 0.12, 0.7)[:int(2.4 * SR)], [(0, 0), (0.6, 0.8), (1.2, 1), (2.4, 0)])
    gota = lambda t, r: fade(trim(rd(p('water drops.mp3'), t - 0.03, 0.5, rate(r, 'highpass=f=400,lowpass=f=4600')), -40), 0.003, 0.2)[:int(0.35 * SR)]
    trava = mix((nrm(q(p('boulder_drop.ogg'), 0.95, 45, 700, 0.6, 0.35)), 0, 0), (nrm(q(C1 + '/slam_02.ogg', 0.8, 70, 1600, 0.5, 0.3)), 0, -2), (nrm(q(MB('clank1'), 0.45, 110, 1700, 0.4, 0.3)), 0.01, -9))
    wr(at([(nrm(q(C1 + '/slam_04.ogg', 0.7, 60, 900, 0.3, 0.2)), 0, -6), (nrm(solta), 0.02, -9), (nrm(corr), 0, -13), (nrm(peso), 0, -10), (nrm(esc), 0.3, -15), (nrm(trava), 2.6, -1),
           (nrm(gota(21.78, 0.95)), 2.86, -13), (nrm(gota(28.49, 1.1)), 3.07, -16)], 3.45), 'c6_portao')

# ══ 33ª leva: A 4ª HISTÓRIA DO CONTADOR («Perguntar Não Ofende», docs/cap6/som.md): nada novo para baixar ══════════════════
# A GENTE DO JUIZ (juiz_gente.mp3, seis partes). 0: a cidade PUXA O AR e o segura (0,95 s); 1,05: SOLTA (1,7 s; mikeask, a mesma pessoa em sete alturas); 2,85: o LIVRO no chão, e uma
# folha que assenta (Kenney); 3,5: o riso DELA (Nocturnal_Vanguard/AuraVoice); 4,7: o DELE (Supergeek), seis sílabas; 6,15: a FOLHA na rua, três saltos (rubberduck, papel)
if want('juiz_gente'):
    AR = lambda a, d, r, f1, f2: fade(rd(p('breathing_tired.wav'), a, d, 'aresample=44100,' + rate(r, 'highpass=f=450,lowpass=f=3800')), f1, f2)
    PU = lambda r: level(AR(0.12, 0.8 * r, r, 0, 0), 0.12, 0.9)[:int(0.8 * SR)] * np.linspace(0, 1, int(0.8 * SR))[:int(0.8 * SR)] ** 1.3  # (cresce até a parada)
    P = [(nrm(fade(PU(r), 0, 0.05)), t, g) for r, t, g in ((0.62, 0.0, 0), (0.7, 0.04, -2), (0.78, 0.08, -3), (0.56, 0.02, -3), (0.86, 0.1, -6))]
    S = [(nrm(AR(1.27, 0.5, r, 0.06, 0.32)), 1.05 + t, g) for r, t, g in ((0.8, 0.0, 0), (0.92, 0.16, -2), (1.05, 0.36, -4), (0.74, 0.5, -3), (1.16, 0.62, -7), (0.86, 0.8, -6), (0.98, 0.98, -9))]
    liv = lambda n, r, lp: nrm(fade(atk(rd(K + f'/{n}.ogg', af=rate(r, f'highpass=f=70,lowpass=f={lp}'))), 0, 0.08))
    L = [(liv('bookPlace1', 0.8, 4200), 2.85, 0), (liv('bookPlace3', 0.72, 1600), 2.86, -4), (liv('bookFlip3', 0.9, 5200), 3.02, -13)]
    ela = fade(rd(p('group_giggling.ogg'), 0.08, 1.05, rate(1.0, 'highpass=f=220,lowpass=f=3600')), 0.02, 0.35)[:int(1.1 * SR)]
    ele = fade(rd(p('ogalaughter.ogg'), 9.86, 1.32, 'highpass=f=110,lowpass=f=3000'), 0.02, 0.35)[:int(1.35 * SR)]
    fo = lambda n, r: nrm(fade(rd(p('x', '100-CC0-SFX_0', f'paper_0{n}.ogg'), af=rate(r, 'highpass=f=500,lowpass=f=4200')), 0.03, 0.12))
    F = [(fo('3', 1.25), 6.15, -4), (fo('2', 1.35), 6.55, 0), (fo('3', 1.45), 6.95, -7)]
    wr(at(P + S + L + [(nrm(ela), 3.5, -2), (nrm(ele), 4.7, 0)] + F, 7.3), 'juiz_gente')
# ══ 34ª leva: OS FINAIS (docs/cap7/som.md): nada novo para baixar ══════════════════
# A RESPIRAÇÃO DELE (c7_respira.mp3, 2,5 s; mikeask, breathing tired, CC0; só no final secreto e no fundo do Poço). 0: puxa o ar (1,05 s); 1,15: solta (1,35 s). A gravação é de alguém
# cansado e com pressa: mais lenta e sem o agudo, fica calma, e de ninguém em particular
if want('c7_respira'):
    AR = lambda a, d, r, lp, f1, f2: fade(rd(p('breathing_tired.wav'), a, d, 'aresample=44100,' + rate(r, f'highpass=f=260,lowpass=f={lp}')), f1, f2)
    wr(at([(nrm(AR(0.1, 0.62, 0.6, 3200, 0.3, 0.35))[:int(1.02 * SR)], 0, -3), (nrm(AR(1.24, 0.72, 0.54, 2200, 0.12, 0.8))[:int(1.33 * SR)], 1.15, 0)], 2.5), 'c7_respira')

# instrumentos reais: uma nota a cada 3 semitons, tocada com playbackRate pra cobrir o resto (o nome de cada nota: `name`, na 9ª leva)
INST = {
    'cello': (36, 66),          # C2..F#4  graves longos (as duas de cima, Mib 4 e Fá# 4: o violoncelo que sobe na troca de lugar do capítulo 4)
    'string_ensemble_1': (48, 72),
    'choir_aahs': (48, 72),
    'orchestral_harp': (48, 84),
    'celesta': (72, 96),
    'glockenspiel': (72, 96),
    'flute': (60, 84),
    'timpani': (36, 48),
    'tubular_bells': (60, 84),
    # a música da tela inicial (DESIGN.md §79): o contrabaixo, o coro "oohs" (mais macio que o "aahs") e a garrafa soprada (o ar na boca do poço)
    'contrabass': (24, 48),     # C1..C3
    'voice_oohs': (48, 72),
    'blown_bottle': (60, 75),   # só as poucas notas que a peça usa
    # a música do CAPÍTULO 2, «O Contrapeso» (DESIGN.md §116): o fagote canta o peso, a trompa responde de longe e o pizzicato grave é o
    # pêndulo do contrapeso
    'bassoon': (36, 60),        # C2..C4
    'french_horn': (45, 69),
    'pizzicato_strings': (36, 60),
    # a música do CAPÍTULO 3, «De Novo» (DESIGN.md §242): o clarinete canta e o eco dele responde de longe; a marimba conta (o ábaco do
    # Contador) e a cópia dela sai de passo, uma casa por acorde
    'clarinet': (55, 76),
    'marimba': (55, 79),
    # a música do CAPÍTULO 4, «Água na Pedra» (§242): o corne-inglês troca de lugar com o violoncelo; o vibrafone é o frio do líquen
    'english_horn': (54, 78),
    'vibraphone': (55, 79),
    # O TEMA DO ESCRIVÃO (docs/som_escrivao.md): o cravo, corda pinçada; só o que o tema usa nos quatro tons
    'harpsichord': (51, 78),
}
# (a marimba some em menos de 1 s: as gravações de 3,2 s eram quase só silêncio)
INST_DUR = {'marimba': 1.4, 'harpsichord': 1.7}
INST_BR = {'harpsichord': '48k'}
# o SILÊNCIO no fim das notas que se apagam sozinhas (celesta, pizzicato, marimba, tímpano, sinos): do ponto em que a nota desceu 66 dB (e mais 0,08 s) para a frente não há o que
# ouvir. Corta-se por quadros do MP3, sem codificar de novo: até o corte, cada amostra é a mesma. A nota guarda a duração de antes no motor (audio.ts, `NOTA_DUR`): o envelope da música
# não muda. `aparar`, sozinho, só faz isto, nos arquivos que já estão na pasta de saída
def aparar(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'], capture_output=True).stdout, np.float32)
    w = int(0.02 * 44100)
    e = np.array([np.sqrt((x[i : i + w] ** 2).mean()) for i in range(0, len(x) - w, w)])
    fim = (np.where(e > abs(x).max() * 10 ** (-66 / 20))[0][-1] + 1) * 0.02 + 0.08
    if len(x) / 44100 - fim < 0.1:
        return
    run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-t', '%.3f' % fim, '-c', 'copy', f + '.tmp.mp3'])
    os.replace(f + '.tmp.mp3', f)
if ONLY == {'aparar'}:
    for inst in INST:
        for m in sorted(os.listdir(f'{OUT}/inst/{inst}')):
            aparar(f'{OUT}/inst/{inst}/{m}')
    sys.exit(0)
# com nomes: só os sfx pedidos; `inst:<nome>` refaz um instrumento (o manifesto é atualizado, os outros ficam como estão)
ONLY_INST = {n[5:] for n in ONLY if n.startswith('inst:')}
if ONLY and not ONLY_INST:
    sys.exit(0)  # só alguns arquivos de sfx: os instrumentos ficam como estão
manifest = {}
if ONLY_INST and os.path.exists(f'{OUT}/inst/manifest.json'):
    manifest = json.load(open(f'{OUT}/inst/manifest.json'))
base = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM'
os.makedirs(os.path.join(SRC, 'sf'), exist_ok=True)  # as notas baixadas ficam junto dos outros downloads
for inst, (lo, hi) in INST.items():
    if ONLY_INST and inst not in ONLY_INST:
        continue
    notes = list(range(lo, hi + 1, 3))
    manifest[inst] = notes
    os.makedirs(f'{OUT}/inst/{inst}', exist_ok=True)
    for m in notes:
        raw = os.path.join(SRC, 'sf', f'sf_{inst}_{m}.mp3')
        if not os.path.exists(raw):
            r = run(['curl', '-s', '-m', '60', '-o', raw, '-w', '%{http_code}', f'{base}/{inst}-mp3/{name(m)}.mp3'])
            if r.stdout.strip() != '200':
                print('sem nota', inst, name(m), r.stdout)
                continue
        make(raw, f'{OUT}/inst/{inst}/{m}.mp3', dur=INST_DUR.get(inst), peak=-4.0, br=INST_BR.get(inst, '56k'), trim_sil=False)
        aparar(f'{OUT}/inst/{inst}/{m}.mp3')
json.dump(manifest, open(f'{OUT}/inst/manifest.json', 'w'))
print('ok')
