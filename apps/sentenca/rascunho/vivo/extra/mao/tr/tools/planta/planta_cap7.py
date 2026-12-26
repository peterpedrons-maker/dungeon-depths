# A PLANTA DO CAPÍTULO 7 · «O Veredito» (docs/cap7/planta.md). O capítulo é a luz do primeiro dia, vista de baixo.
# Lê as plantas dos capítulos 1 a 6 como estão (tools/planta/planta_cap6.py, que lê as outras) e não regrava nenhuma delas.
# Uso: python3 tools/planta/planta_cap7.py --checar                    (só as conferências; grava src/scene/planta_cap7.json se tudo passar)
#      python3 tools/planta/planta_cap7.py docs/cap7/planta_cap7.png   (o desenho; precisa do Pillow)
import sys, os, math, io, contextlib, builtins, json

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY_CHECK = '--checar' in sys.argv
OUT = ARGS[0] if ARGS else None

# ══ OS CAPÍTULOS 1 A 6, como estão (a planta do 6 roda inteira, calada; toda gravação dela vai para o nada) ══
_P6 = os.path.join(HERE, 'planta_cap6.py')
_open = builtins.open


def _ro_open(f, mode='r', *a, **k):
    return _open(os.devnull, 'w') if ('w' in mode or 'a' in mode) else _open(f, mode, *a, **k)


sys.path.insert(0, HERE)
_argv = sys.argv
sys.argv = ['planta_cap6.py', '--checar']
G6 = {'__file__': _P6, '__name__': 'planta_cap6', 'open': _ro_open}
SRC6 = _open(_P6).read()
builtins.open = _ro_open
try:
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            exec(compile(SRC6, _P6, 'exec'), G6)
        except SystemExit:
            pass
finally:
    builtins.open = _open
    sys.argv = _argv
if G6['problems']:
    print('A PLANTA DO CAPÍTULO 6 TEM PROBLEMAS (resolva antes):', *G6['problems'], sep='\n  ')
inter, vinter, seg_rect = G6['inter'], G6['vinter'], G6['seg_rect']
FACES, UM, R_UM, COR_H = G6['FACES'], G6['UM'], G6['R_UM'], G6['COR_H']
PORTA7, C6, map_scale, RECTS16 = G6['PORTA7'], G6['C6'], G6['map_scale'], G6['RECTS'] + [v[2] for v in G6['VOLS6']]
VOLS16, CORS16 = list(G6['ALLVOLS']), list(G6['ALLCORS'])
problems = []


def warn(*a):
    problems.append(' '.join(str(x) for x in a))


# ══ O CAPÍTULO 7 ══
# A ideia: DEBAIXO DA LUZ. A porta do último altar dá para um patamar ao lado da coluna de luz do furo do UM (o Poço do primeiro dia, 145 m acima).
# Para descer, o jogador tem de lhe virar as costas: um lance reto e comprido para o norte, com ela lá atrás e o Escrivão em cima, contra ela. Embaixo
# a descida dá meia volta, e a luz está à frente outra vez, pequena, no fim da Casa que se desfaz em frase. Chega-se por baixo: a sala do Juiz está
# exatamente sob o Poço, e a luz cai no meio dela. A parede lisa fica no eixo da luz: quem se aproxima dela vê a própria sombra onde vai escrever.
CHAO1, CHAO2, CHAO3 = -145.0, -194.0, -194.0
EIXO2 = UM[0]                      # o lance da volta entra no meio da sala do Juiz
XA = 16.5                          # o eixo do lance da ida
HW = 2.2                           # a meia largura da galeria (casafrase.ts)
TETO = 5.4                         # do degrau ao fecho da abóbada (casafrase.ts: arranque 2,8 + o raio 2,2, com folga)
CORR = 3.2                         # o corredor que cada sala faz atrás da porta (kit.ts, CORRIDOR)
Z_ENT = PORTA7[0][1] - CORR        # a entrada do capítulo: a 3,2 m da porta da luz
PATAMAR = (6.4, 96.0, 18.7, Z_ENT)  # o patamar da luz...
ALCOVA = (6.4, Z_ENT, 12.4, 109.0)  # ...e a alcova dele, a oeste do corredor, onde a coluna de luz cabe inteira
Z_IDA0, Z_VOLTA = 95.0, 36.0       # a ida desce de z 95 a z 36
Z_PLANO = 77.0                     # a volta desce até z 77; dali à boca da concha é plano: 3,2 m do corredor dela e a garganta do Juiz (o branco e o escuro)
# a concha do quadro aprovado (juizsala.ts): a luz no (0;0) dela, a parede das marcas a 14 m, a boca a 10 m, 23 m para cada lado, 46 m de altura
CONCHA = dict(frente=14.0, tras=10.0, lado=23.0, alto=46.0)
Z_BOCA = UM[1] - CONCHA['tras']
SALA2 = (UM[0] - CONCHA['lado'], Z_BOCA, UM[0] + CONCHA['lado'], UM[1] + CONCHA['frente'])
SALA3 = (SALA2[0] - CORR - 14.0, UM[1] - 6.0, SALA2[0] - CORR, UM[1] + 6.0)
DESC = CHAO1 - CHAO2
ida, volta = Z_IDA0 - Z_VOLTA, Z_PLANO - Z_VOLTA
INCL = DESC / (ida + volta)
MEIO = CHAO1 - ida * INCL          # a altura do patamar de baixo


def y_ida(z):
    return CHAO1 - (Z_IDA0 - z) * INCL


def y_volta(z):
    return max(CHAO2, MEIO - (z - Z_VOLTA) * INCL)


VOLS7 = [('c7', 'A descida: o patamar da luz', r, CHAO1, CHAO1 + 12.0) for r in (PATAMAR, ALCOVA)]
N = 12
for i in range(N):  # os lances em fatias: cada uma do degrau mais baixo ao teto do mais alto
    a, b = Z_VOLTA + ida * i / N, Z_VOLTA + ida * (i + 1) / N
    VOLS7.append(('c7', 'A descida: a ida', (XA - HW, a, XA + HW, b), y_ida(a), y_ida(b) + TETO))
    a, b = Z_VOLTA + (Z_BOCA - Z_VOLTA) * i / N, Z_VOLTA + (Z_BOCA - Z_VOLTA) * (i + 1) / N
    VOLS7.append(('c7', 'A descida: a volta', (EIXO2 - HW, a, EIXO2 + HW, b), y_volta(b), y_volta(a) + TETO))
VOLS7.append(('c7', 'A descida: a meia volta', (EIXO2 - HW, Z_VOLTA - 4.4, XA + HW, Z_VOLTA), MEIO, MEIO + TETO))
VOLS7.append(('c7', 'O Juiz', SALA2, CHAO2, CHAO2 + CONCHA['alto']))
VOLS7.append(('c7', 'A parede lisa', SALA3, CHAO3, CHAO3 + 10.0))
COR7 = [('do altar ao patamar', [PORTA7[0], (14.5, Z_ENT)], CHAO1), ('do Juiz à parede', [(SALA2[0], UM[1]), (SALA3[2], UM[1])], CHAO3)]
NOVAS = ('c7',)

# ══ AS CONFERÊNCIAS ══
# 1) contra os seis capítulos, em 3D, com 1 m de rocha ou mais na altura
for A in VOLS7:
    for B in VOLS16:
        if inter(A[2], B[2]) and vinter(A[3] - 1.0, A[4] + 1.0, B[3], B[4]):
            warn('SALAS SE CRUZAM (ou têm menos de 1 m de rocha):', A[1], '×', B[1])
    for src, cn, cpts, cy, ch in CORS16:
        for a_, b_ in zip(cpts, cpts[1:]):
            if inter(A[2], seg_rect(a_, b_, ch), 0.05) and vinter(A[3] - 0.2, A[4], cy - 0.2, cy + COR_H):
                warn('ATRAVESSA UM CORREDOR:', A[1], '×', cn)
# 2) entre si (as três salas; as fatias da mesma descida se tocam de propósito)
grupo = lambda n: n.split(':')[0]
for i, A in enumerate(VOLS7):
    for B in VOLS7[i + 1:]:
        if grupo(A[1]) != grupo(B[1]) and inter(A[2], B[2], 0.05) and vinter(A[3] - 1.0, A[4] + 1.0, B[3], B[4]):
            warn('SALAS DO 7 SE CRUZAM:', A[1], '×', B[1])
        if {A[1], B[1]} == {'A descida: a ida', 'A descida: a volta'} and inter(A[2], B[2], -1.5) and vinter(A[3], A[4], B[3], B[4]):
            warn('OS DOIS LANCES ENCOSTAM')
for nm, pts, y in COR7:
    for A in VOLS16:
        if A[1] not in ('Vinte Passos',) and inter(seg_rect(pts[0], pts[1], 1.25), A[2], 0.05) and vinter(y - 0.2, y + COR_H, A[3], A[4]):
            warn('CORREDOR ATRAVESSA:', nm, '×', A[1])
# 3) a coluna do UM: livre do Poço ao chão do Juiz; só entra no patamar (o furo no chão dele) e na sala do Juiz
col = (UM[0] - R_UM, UM[1] - R_UM, UM[0] + R_UM, UM[1] + R_UM)
for src, vn, vr, y0, y1 in VOLS16:
    if vn != 'O Poço' and y0 < 0.0 and inter(col, vr, 0.0):
        warn('A COLUNA DO UM PASSA DENTRO DE', vn)
for src, vn, vr, y0, y1 in VOLS7:
    if inter(col, vr, 0.0) and vn not in ('A descida: o patamar da luz', 'O Juiz'):
        warn('A COLUNA DO UM PASSA DENTRO DE', vn)
LUZ1 = (PATAMAR[0], PATAMAR[1], ALCOVA[2], ALCOVA[3])
for r, n in ((LUZ1, 'NO PATAMAR'), (SALA2, 'NA SALA DO JUIZ')):
    if not (r[0] <= col[0] and r[1] <= col[1] and r[2] >= col[2] and r[3] + 0.16 >= col[3]):
        warn('A LUZ NÃO CAI INTEIRA', n)
if abs((SALA2[0] + SALA2[2]) / 2 - UM[0]) > 1e-6:
    warn('A LUZ NÃO CAI NO EIXO DA SALA DO JUIZ')
# 4) a parede lisa no eixo da luz: a reta da luz ao meio da parede passa pela abertura
if abs((SALA3[1] + SALA3[3]) / 2 - UM[1]) > 1e-6:
    warn('A PAREDE LISA NÃO ESTÁ NO EIXO DA LUZ')
# 5) a descida: passo de gente (até 0,5: 27 graus) e curta o bastante para não cansar
PASSEIO = ida + volta + (Z_BOCA - Z_PLANO) + (XA - EIXO2) + 8.0
if INCL > 0.5:
    warn('A DESCIDA É ÍNGREME DEMAIS: %.2f' % INCL)
if PASSEIO > 140:
    warn('A DESCIDA É LONGA DEMAIS: %.0f m' % PASSEIO)
# 6) a conta dos 21 e a escala do mapa
TOTAL = sum(len(v) for v in FACES.values())
if TOTAL != 21 or any(len(v) != f for f, v in FACES.items()):
    warn('A CONTA NÃO FECHA EM 21:', TOTAL)
SC6, _ = map_scale(RECTS16)
# (a sala do Juiz passa 35 m a oeste do mundo: a aba do capítulo 7 é só dele e tem a sua própria MOLDURA, empurrada para o lado, na mesma escala)
SC7, BB7 = map_scale([v[2] for v in VOLS7])
if SC7 < SC6 - 1e-6:
    warn('A ABA DO CAPÍTULO 7 NÃO CABE NA ESCALA DO MAPA: %.3f → %.3f' % (SC6, SC7))
# 7) o orçamento: aqui quase tudo é zero de propósito
ORC = {'salas': (3, 3), 'gemas': (0, 0), 'furos': (0, 0), 'folhas dela': (0, 0), 'perguntas do dado': (0, 0), 'achados de palavra': (0, 0),
       'Escrivão': (2, 2), 'momentos do Contador': (1, 1), 'ecos (os três mudos)': (1, 1), 'finais': (4, 4)}
for k, (n, p) in ORC.items():
    if n != p:
        warn('O ORÇAMENTO NÃO FECHA:', k, n, 'de', p)
# as gemas do jogo inteiro (o final secreto pede as 21)
if sum((3, 3, 3, 4, 4, 4)) != 21:
    warn('AS GEMAS NÃO SOMAM 21')

print('── conferências do capítulo 7 ──')
print('\n'.join(problems) if problems else 'nenhum problema: nada se cruza com os capítulos 1 a 6 nem entre si; a coluna do UM vai livre do Poço ao chão do Juiz e cai no eixo '
      'da sala; a parede lisa está no eixo da luz; a descida é de gente; os 21 furos continuam 21; a escala do mapa não muda; o orçamento fecha')
print('── a descida: %.0f m de altura, %.0f m a pé, inclinação %.2f (%.0f graus); a meia volta a %.1f; ida %.0f m, volta %.0f m, plano %.1f m ──' %
      (DESC, PASSEIO, INCL, math.degrees(math.atan(INCL)), MEIO, ida, volta, Z_BOCA - Z_PLANO))
print('── o Juiz: %.0f × %.0f m, chão %.0f, teto %.0f; a luz vem de %.0f m acima ──' % (SALA2[2] - SALA2[0], SALA2[3] - SALA2[1], CHAO2, CHAO2 + CONCHA['alto'], -CHAO2))
print('── da luz à parede lisa: %.1f m ──' % (UM[0] - SALA3[0]))
print('── o mapa do caderno: %.3f px/m, e não muda; a aba do capítulo 7, com moldura própria, caberia até a %.3f ──' % (SC6, SC7))

# ══ NO JOGO: a origem, o giro, a porta e a entrada de cada sala nas coordenadas LOCAIS dela (src/scene/planta_cap7.json) ══
NOMES = json.load(_open(os.path.join(HERE, 'nomes_cap7.json')))  # (os nomes são do `narrador`)
rot4 = G6['rot4']
JOGO7 = {  # a sala: (o giro, a origem no plano, o chão, a saída, a entrada; e onde elas têm de cair no mundo)
    # (a descida; entra-se pelo SUL, vindo do altar; o -z é o norte, o rumo da ida. A saída olha para o sul, no pé da volta: a sala a declara, porque não é uma parede)
    '1': ('N', (14.5, Z_ENT), CHAO1, ('F', EIXO2 - 14.5), ('F', 0.0), None, (14.5, Z_ENT)),
    # (o Juiz; o (0;0) é o meio da luz e o -z é o sul, o rumo da cátedra: as coordenadas de juizsala.ts. A garganta começa a 3,2 m do pé da escada, z 26,15, e vai à boca, z 10)
    '2': ('S', UM, CHAO2, ('R', 0.0), ('F', 0.0), (SALA2[0], UM[1]), (EIXO2, Z_PLANO + CORR)),
    # (a parede lisa; o -z é o oeste, o rumo da parede)
    '3': ('W', (SALA3[2], UM[1]), CHAO3, ('B', 0.0), ('F', 0.0), None, (SALA3[2], UM[1])),
}
LOCAL = {'2': ((23.0, 0.0), (0.0, UM[1] - Z_PLANO - CORR)), '3': (None, (0.0, 0.0)), '1': (None, (0.0, 0.0))}
for k, (d, (ox, oz), _y, _s, _e, sai, ent) in JOGO7.items():
    for alvo, loc in ((sai, LOCAL[k][0]), (ent, LOCAL[k][1])):
        if alvo and loc:
            a, b = rot4(d, *loc)
            if math.dist((ox + a, oz + b), alvo) > 0.01:
                warn('NO JOGO, A PORTA DA SALA', k, 'NÃO BATE COM A PLANTA:', (ox + a, oz + b), alvo)
if problems:
    print('\n'.join(problems))
else:
    with _open(os.path.join(HERE, '..', '..', 'src', 'scene', 'planta_cap7.json'), 'w') as fh:
        json.dump({'_': 'gerado por tools/planta/planta_cap7.py (não edite à mão)',
                   'salas': [{'n': NOMES[k], 'd': d, 'x': ox, 'z': oz, 'andar': 'M', 'saida': [sa[0], round(sa[1], 3)], 'entrada': list(en), 'y': y}
                             for k, (d, (ox, oz), y, sa, en, _a, _b) in JOGO7.items()]}, fh, ensure_ascii=False, indent=1)

if ONLY_CHECK or not OUT:
    sys.exit(1 if problems else 0)

# ══ O DESENHO ══
from PIL import Image, ImageDraw, ImageFont


def font(sz, bold=False):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(p, sz) if os.path.exists(p) else ImageFont.load_default(sz)


INK, PAPEL, QUADRO, ROCHA = (44, 36, 52), (238, 232, 222), (246, 242, 234), (112, 108, 118)
LUZ, SALA, LISO, CAM, AZUL, OURO = (255, 246, 206), (214, 216, 226), (236, 234, 236), (176, 52, 32), (40, 90, 190), (180, 130, 20)
F_T, F_H, F_N, F_M, F_L, F_S = font(44, True), font(28, True), font(26, True), font(19, True), font(19), font(17)
W, H = 2320, 2360
im = Image.new('RGB', (W, H), PAPEL)
g = ImageDraw.Draw(im)


def para(x, y, t, f=F_L, w=600, fill=INK):
    ln = ''
    for p in t.split(' ') + [None]:
        if p is None or (g.textlength((ln + ' ' + p).strip(), font=f) > w and ln):
            g.text((x, y), ln, fill=fill, font=f)
            y += int(f.size * 1.35)
            ln = p or ''
        else:
            ln = (ln + ' ' + p).strip()
    return y


def tracejado(p, q, fill, width, dash=12):
    n = max(1, int(math.dist(p, q) / dash))
    f = lambda t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
    for i in range(0, n, 2):
        g.line([f(i / n), f(min(1, (i + 1) / n))], fill=fill, width=width)


def bola(x, y, t, r=19):
    g.ellipse([x - r, y - r, x + r, y + r], fill=(250, 210, 90), outline=INK, width=2)
    g.text((x, y), t, fill=INK, font=F_M, anchor='mm')


g.text((40, 26), 'SENTENÇA · a planta do capítulo 7 · «O Veredito»', fill=INK, font=F_T)
g.text((40, 86), 'Para chegar à luz do primeiro dia é preciso virar-lhe as costas. O capítulo desce, dá meia volta e chega por baixo dela.', fill=INK, font=F_L)

# ── 1. o corte, de norte a sul, no eixo da luz ──
K = 12.6
AX, AY = 110, 190
Z0, Z1, YT, YB = 28.0, 130.0, -118.0, -199.0
U = lambda z, h: (AX + (z - Z0) * K, AY + (YT - h) * K)
g.text((40, AY - 52), 'DE LADO', fill=INK, font=F_H)
g.text((190, AY - 46), 'cortado do norte (à esquerda) ao sul; em vermelho, o caminho; as alturas em metros abaixo do Poço', fill=INK, font=F_L)
g.rectangle([U(Z0, YT), U(Z1, YB)], fill=ROCHA, outline=INK, width=3)
for hh in range(-120, -199, -10):
    a, b = U(Z0, hh)
    g.text((a - 8, b), '%d' % hh, fill=INK, font=F_S, anchor='rm')
r15 = C6['15']
g.rectangle([U(r15.rect()[1], r15.top), U(r15.rect()[3], r15.floor)], fill=(200, 196, 204), outline=INK, width=3)
g.polygon([U(Z_VOLTA, y_ida(Z_VOLTA)), U(Z_IDA0, CHAO1), U(Z_IDA0, CHAO1 + TETO), U(Z_VOLTA, y_ida(Z_VOLTA) + TETO)], fill=(222, 214, 200), outline=INK)
g.rectangle([U(PATAMAR[1], CHAO1 + 12), U(ALCOVA[3], CHAO1)], fill=(222, 214, 200), outline=INK, width=2)
g.polygon([U(Z_VOLTA, MEIO), U(Z_PLANO, CHAO2), U(Z_BOCA, CHAO2), U(Z_BOCA, CHAO2 + TETO), U(Z_PLANO, CHAO2 + TETO), U(Z_VOLTA, MEIO + TETO)], fill=SALA, outline=INK)
g.rectangle([U(Z_VOLTA - 4.4, MEIO + TETO), U(Z_VOLTA, MEIO)], fill=(218, 214, 212), outline=INK, width=2)
g.rectangle([U(SALA2[1], CHAO2 + CONCHA['alto']), U(SALA2[3], CHAO2)], fill=LISO, outline=INK, width=3)
g.rectangle([U(UM[1] - R_UM, YT), U(UM[1] + R_UM, CHAO1 + 12)], fill=(214, 204, 168))
g.rectangle([U(UM[1] - R_UM, CHAO1 + 12), U(UM[1] + R_UM, CHAO2)], fill=LUZ)
z = SALA2[3]  # a cátedra e a estela
g.polygon([U(z, CHAO2), U(z - 5.5, CHAO2), U(z - 5.5, CHAO2 + 5.6), U(z - 3, CHAO2 + 5.6), U(z - 1.6, CHAO2 + 41), U(z, CHAO2 + 41)], fill=(170, 166, 178), outline=INK)
for i in range(26):  # a Casa que vira frase, na volta
    zz = 46 + i * 1.5
    for j in range(3):
        a, b = U(zz, y_volta(zz) + 1.2 + j * 1.3)
        g.line([(a, b), (a + 9, b + (4 if zz < Z_PLANO else 0))], fill=INK if i > 10 else (150, 146, 160), width=3)
cam = [(118, CHAO1), (Z_IDA0, CHAO1), (Z_VOLTA, MEIO), (Z_VOLTA - 3, MEIO), (Z_VOLTA, MEIO), (Z_PLANO, CHAO2), (UM[1], CHAO2)]
g.line([(U(a, b)[0], U(a, b)[1] - 8) for a, b in cam], fill=CAM, width=6, joint='curve')
ex, ey = U(103.0, CHAO1 + 5.6)
g.rectangle([U(97.2, CHAO1 + 5.6), U(99.6, CHAO1 + 5.0)], fill=INK)
ex, ey = U(98.4, CHAO1 + 5.6)
g.ellipse([ex - 7, ey - 34, ex + 7, ey - 20], fill=INK)
g.rectangle([ex - 9, ey - 21, ex + 9, ey], fill=INK)
for n, zz, yy in (('1', 111.8, -141), ('2', 92, -139), ('3', 62, -157), ('4', 31, -165), ('5', 62, -181), ('6', 88, -186), ('7', 101, -170)):
    bola(*U(zz, yy), n)
g.text(U(112.3, -124), 'a última sala\ndo capítulo 6', fill=INK, font=F_S)
g.text(U(103.2, -122), 'a luz do Poço', fill=(252, 236, 170), font=F_M, anchor='rm')
PB = U(0, YB)[1]
TX = int(U(Z1, 0)[0] + 40)
y = AY
for n, t in (
    ('1', 'A porta do último altar abre para um patamar. A luz do primeiro dia cai ao lado, por um furo redondo no chão, e continua para baixo.'),
    ('2', 'O último muro inteiro. O Contador conta os passos do jogador, um, dois, três, e para de contar. Em cima, na mureta, o Escrivão olha para baixo e não escreve.'),
    ('3', 'O lance da ida, de costas para a luz. A Casa se lembra de si: seis trechos, as formas dos seis capítulos em ordem, cada um com menos cor. Olhando para trás, o Escrivão é uma figura pequena contra a luz.'),
    ('4', 'A meia volta. Daqui já não se vê o alto. À frente, no fim, um ponto de luz: é a mesma.'),
    ('5', 'O lance da volta. A pedra se solta e vira escrita.'),
    ('6', 'O branco. Depois o escuro: só o dado na mão.'),
    ('7', 'O Juiz, bem embaixo do Poço. As sete linhas passam diante dele, e só depois a parede do lado se abre.'),
):
    bola(TX + 17, y + 14, n)
    y = max(y + 46, para(TX + 48, y, t, w=W - TX - 90) + 14)

# ── 2. de cima ──
BY = int(PB + 90)
K2 = 9.6
X0, X1 = -34.0, 36.0
V = lambda x, zz: (AX + (zz - Z0) * K2, BY + (x - X0) * K2)  # (deitada: o norte à esquerda, como no corte)
g.text((40, BY - 52), 'DE CIMA', fill=INK, font=F_H)
g.text((190, BY - 46), 'o norte à esquerda, como no corte', fill=INK, font=F_L)
g.rectangle([V(X0, Z0), V(X1, Z1)], fill=QUADRO, outline=INK, width=2)
R = lambda r, **kw: g.rectangle([V(r[0], r[1]), V(r[2], r[3])], **kw)
R(SALA2, fill=LISO, outline=INK, width=3)
R(SALA3, fill=(206, 226, 214), outline=INK, width=3)
R((SALA3[2], UM[1] - 1.25, SALA2[0], UM[1] + 1.25), fill=(226, 214, 196))
R((EIXO2 - HW, Z_VOLTA, EIXO2 + HW, Z_BOCA), fill=SALA, outline=INK, width=2)
R((XA - HW, Z_VOLTA, XA + HW, Z_IDA0), fill=(222, 214, 200), outline=INK, width=2)
R((EIXO2 - HW, Z_VOLTA - 4.4, XA + HW, Z_VOLTA), fill=(218, 214, 212), outline=INK, width=2)
R(PATAMAR, outline=INK, width=3)
R(ALCOVA, outline=INK, width=3)
R(r15.rect(), outline=(140, 132, 150), width=2)
a, b = V(*UM)
rr = R_UM * K2
g.ellipse([a - rr, b - rr, a + rr, b + rr], fill=LUZ, outline=OURO, width=4)
g.rectangle([V(UM[0] - 4.7, SALA2[3] - 5.5), V(UM[0] + 4.7, SALA2[3])], fill=(170, 166, 178), outline=INK, width=2)
g.line([V(*p) for p in ((14.5, 111), (14.5, 103), (XA, 99), (XA, Z_VOLTA - 2), (EIXO2, Z_VOLTA - 2), (EIXO2, UM[1] - 3), UM, (SALA3[0] + 2, UM[1]))], fill=CAM, width=5, joint='curve')
tracejado(V(UM[0], UM[1]), V(SALA3[0], UM[1]), AZUL, 3)
g.text(V(EIXO2 - 5.4, 50), 'a volta (e a Casa que vira frase)', fill=INK, font=F_S)
g.text(V(XA + 2.8, 50), 'a ida', fill=INK, font=F_S)
g.text(V(24, 98.5), 'o Juiz', fill=INK, font=F_M)
g.text(V(SALA3[0] + 1, UM[1] + 6.6), 'a parede lisa', fill=INK, font=F_M)
g.text(V(19.4, 97), 'o patamar, 49 m acima', fill=INK, font=F_S)
y = BY
TX = int(V(0, Z1)[0] + 50)
g.text((TX, y), 'A PAREDE LISA', fill=INK, font=F_H)
y = para(TX, y + 44, 'Fica no eixo da luz, a %.0f metros dela. A única luz da sala vem de trás de quem entra: a sombra do jogador está na parede em que ele vai escrever. O Escrivão fica numa mureta logo acima, ao alcance da mão.' % (UM[0] - SALA3[0]), w=W - TX - 50) + 22
g.text((TX, y), 'O ORÇAMENTO', fill=INK, font=F_H)
y += 44
for t in ('3 salas, nenhum puzzle: uma parede e quatro finais', '0 gemas, 0 furos, 0 folhas, 0 perguntas: tudo já foi dado', 'o Escrivão: no alto da descida e sobre a parede', 'o Contador: conta os passos e para',
          'os três mudos, sentados diante do Juiz', 'o final secreto pede as 21 gemas dos seis capítulos', 'nada se fecha antes da parede: dá para voltar e buscar gemas; os degraus de escrita ficam'):
    y = para(TX, y, '· ' + t, w=W - TX - 50) + 8
im.crop((0, 0, W, int(V(X1, 0)[1] + 40))).save(OUT)
print('ok', OUT)
