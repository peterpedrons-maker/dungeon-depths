# A PLANTA DO CAPÍTULO 5 · Deslizar · «A Ordem» (APROVADA pelo Pedro, 23/12; docs/cap5/planta.md).
# (Os nomes das salas são PROVISÓRIOS e abstratos: só o lugar e o clima. Os de verdade são do `narrador`.)
# Lê as plantas dos capítulos 1 a 4 como estão (tools/planta/planta_cap4.py, que lê as outras; nada delas é regravado), grava só a do 5 no jogo
# (src/scene/planta_cap5.json, o bloco JOGO5: as salas que já existem), põe as 16
# salas do capítulo 5 em volta de UM ABISMO, ao sul da cidade e abaixo dela (de -98 a -132 m), e confere tudo em 3D: o que se cruza, o que se vê
# da beira (dentro do alcance da câmera do jogo), os 21 furos livres e a coluna do furo do UM livre até o fundo (a luz do capítulo 7).
# Uso: python3 tools/planta/planta_cap5.py --checar                    (só as conferências)
#      python3 tools/planta/planta_cap5.py docs/cap5/planta_cap5.png   (o desenho)
# (precisa do Pillow)
import sys, os, math, io, contextlib, builtins

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY_CHECK = '--checar' in sys.argv
OUT = ARGS[0] if ARGS else None

# ══ OS CAPÍTULOS 1 A 4, como estão (a planta do 4 roda inteira, calada; o que ela gravaria vai para o nada) ══
_P4 = os.path.join(HERE, 'planta_cap4.py')
_open = builtins.open


def _ro_open(f, mode='r', *a, **k):
    return _open(os.devnull, 'w') if ('w' in mode or 'a' in mode) else _open(f, mode, *a, **k)


sys.path.insert(0, HERE)
_argv = sys.argv
sys.argv = ['planta_cap4.py', '--checar']
G4 = {'__file__': _P4, '__name__': 'planta_cap4', 'open': _ro_open}
with contextlib.redirect_stdout(io.StringIO()):
    try:
        exec(compile(_open(_P4).read(), _P4, 'exec'), G4)
    except SystemExit:
        pass
sys.argv = _argv
if G4['problems']:
    print('A PLANTA DO CAPÍTULO 4 TEM PROBLEMAS (resolva antes):', *G4['problems'], sep='\n  ')
route, inter, vinter, seg_rect, R4 = G4['route'], G4['inter'], G4['vinter'], G4['seg_rect'], G4['R4']
VOLS14 = list(G4['ALLVOLS'])  # (cap, nome, retângulo, chão, teto) dos capítulos 1 a 4 (e o poço do elevador)
CORS14 = list(G4['ALLCORS'])
FACES = {f: list(v) for f, v in G4['FACES'].items()}
SAIDA_45 = G4['SAIDA_45']  # o portão do capítulo 5, na parede sul do cais de baixo (35; 50), a -98
map_scale = G4['map_scale']
COR_H, HOLE_R = 2.65, 1.5
VISTA = 38.0  # até onde se vê: a câmera do jogo corta em 40 m (scene.ts, CAM_FAR)

problems = []


def warn(*a):
    problems.append(' '.join(str(x) for x in a))


# ══ O CAPÍTULO 5 ══
# A ideia: O ABISMO NO MEIO. Tudo gira em volta de um buraco só, de 24 × 26 m e 36 m de altura, gasto por algo que escorregou ali mil vezes. O
# jogador chega à BEIRA dele cedo (s4), vê lá embaixo as portas onde ainda vai chegar, já com os títulos a giz, os braseiros apagados e as calhas;
# dá a volta por fora dele (oeste, sul), descendo 13 m, e volta a ele pela parede do sul, de frente para a beira de onde olhou (s12). Dali o DADO
# desce primeiro, acendendo os fogos, e o jogador escorrega atrás pelo mesmo caminho (s13), até o fundo. As três últimas salas ficam a leste, e o
# altar o devolve à beira por um elevador de pedra: ele olha de novo o mesmo buraco, agora aceso, e vê o portão do capítulo 6 no fundo.
ABISMO = (40.0, 80.0, 64.0, 106.0)
ABISMO_Y = (-128.0, -92.0)  # o chão (o lago parado) e o teto de rocha
C5 = {}


def put(num, short, rect, ent, ext, floor, top, yin, yout, kind='puzzle', parts=None):
    C5[num] = R4(num, short, short, rect, ent, ext, floor, top, yin, yout, ['K'], kind=kind, parts=parts)


# ── a chegada: três salas de ensinar, para o leste, encostadas no cais ──
put('1', 'Pedra Molhada', (30.0, 54.0, 45.0, 70.0), ('N', 35.0, 'S'), ('E', 66.0, 'E'), -99.0, -92.0, -98.0, -99.0)
put('2', 'Escorregão', (49.0, 54.0, 63.0, 72.0), ('W', 66.0, 'E'), ('E', 58.0, 'E'), -101.0, -93.0, -99.0, -101.0)
put('3', 'Frio nos Pés', (67.0, 54.0, 83.0, 72.0), ('W', 58.0, 'E'), ('S', 74.0, 'S'), -104.0, -95.0, -101.0, -104.0)
# ── a beira ──
put('4', 'A Beira', (40.0, 75.5, 64.0, 80.0), ('E', 77.75, 'W'), ('W', 77.75, 'W'), -104.0, -97.0, -104.0, -104.0, kind='respiro')
# ── a volta por fora: o oeste e o sul ──
put('5', 'Ferrugem', (20.0, 76.0, 36.0, 94.0), ('E', 77.75, 'W'), ('E', 90.0, 'E'), -106.0, -98.0, -104.0, -106.0)
put('6', 'Água Parada', (16.0, 98.0, 36.0, 116.0), ('E', 101.0, 'W'), ('S', 24.0, 'S'), -109.0, -97.0, -106.0, -108.0, kind='cena')
put('7', 'Boca Seca', (18.0, 120.0, 34.0, 138.0), ('N', 24.0, 'S'), ('E', 122.0, 'E'), -110.0, -102.0, -108.0, -110.0)
put('8', 'Com Licença', (38.0, 110.0, 53.0, 124.0), ('W', 122.0, 'E'), ('S', 46.0, 'S'), -111.0, -103.0, -110.0, -111.0)
put('9', 'Bem Encerado', (38.0, 128.0, 54.0, 145.0), ('N', 46.0, 'S'), ('E', 137.0, 'E'), -113.0, -105.0, -111.0, -113.0)
put('10', 'Encosta', (58.0, 126.0, 76.0, 144.0), ('W', 137.0, 'E'), ('E', 128.0, 'E'), -114.0, -106.0, -113.0, -114.0, kind='respiro')
put('11', 'Quem Vem Lá', (80.0, 108.0, 98.0, 130.0), ('W', 128.0, 'E'), ('W', 112.0, 'W'), -116.0, -107.0, -114.0, -116.0)
put('12', 'Parapeito', (57.0, 110.0, 74.0, 122.0), ('E', 112.0, 'W'), ('N', 60.0, 'N'), -117.0, -109.0, -116.0, -117.0)
# ── o abismo (s13: o tobogã, colado nas paredes dele, do alto da parede sul até o lago) ──
put('13', 'O Abismo', ABISMO, ('S', 60.0, 'N'), ('E', 94.0, 'E'), ABISMO_Y[0], ABISMO_Y[1], -117.0, -128.0, kind='cena')
# ── o fundo: as três últimas, a leste ──
put('14', 'Cinza Fria', (68.0, 86.0, 84.0, 104.0), ('W', 94.0, 'E'), ('E', 90.0, 'E'), -129.0, -120.0, -128.0, -129.0)
put('15', 'Quase Sem Som', (88.0, 82.0, 102.4, 104.0), ('W', 90.0, 'E'), ('N', 95.0, 'N'), -130.0, -120.0, -129.0, -130.0)
put('16', 'Cinco Linhas', (86.0, 56.0, 102.4, 78.0), ('S', 95.0, 'N'), ('W', 75.25, 'W'), -132.0, -117.0, -130.0, -128.0, kind='altar')
# (R) o RETORNO: o elevador de pedra, do altar à beira (24 m). Sai no corredor 3→4, a dez passos da beira
RET = (78.5, 73.5, 82.0, 77.0)
RET_Y = (-128.0, -101.0)
ORDER = [str(i) for i in range(1, 17)]
LINKS5 = list(zip(ORDER, ORDER[1:]))

# o tobogã (s13), visto de cima: (x, y, altura). Entra pela parede sul, sobe para o norte pela do leste, passa por baixo da beira, desce pela do oeste e
# acaba no lago
TOBOGA = [(60.0, 105.0, -117.0), (62.5, 102.0, -117.6), (62.5, 84.0, -120.2), (60.0, 81.5, -120.7), (44.0, 81.5, -123.0), (41.5, 84.0, -123.5), (41.5, 91.0, -124.6), (45.0, 95.0, -125.6), (52.0, 95.0, -127.0)]
DESVIO = (41.5, 91.0, -124.6)  # onde o caminho do DADO se separa do tobogã (a gema 3)
# a cornija 5→6: o corredor é uma varanda aberta para o abismo (o título da s6 se lê da beira)
CORNIJA = [(36.0, 90.0), (38.2, 90.0), (38.2, 101.0), (36.0, 101.0)]
# os dois lugares do capítulo 6 que ficam RESERVADOS nas paredes do abismo (a planta do 6 nasce deles)
PORTAO6 = ((40.0, 100.0), -128.0, 'o portão do capítulo 6 (na linha da água, parede oeste)')
BOCA6 = ((45.0, 106.0), -121.0, 'uma boca do capítulo 6 (parede sul, embaixo da janela da s8)')
# o que se vê da beira (s4), com o título a giz já escrito: o ponto da porta ou da janela na parede do abismo, e a altura
DA_BEIRA = [
    ('6', (38.2, 101.0), -104.2, 'a porta no fim da cornija'),
    ('8', (45.5, 106.0), -107.5, 'uma janela alta da sala'),
    ('12', (56.0, 106.0), -112.5, 'uma janela da sala, ao lado da boca do tobogã'),
    ('13', (60.0, 106.0), -115.2, 'a boca do tobogã'),
    ('14', (64.0, 94.0), -126.2, 'a porta do fundo, a leste'),
    ('6A', PORTAO6[0], PORTAO6[1] + 2.4, PORTAO6[2]),
    ('6B', BOCA6[0], BOCA6[1] + 2.4, BOCA6[2]),
]
OLHO = -104.0 + 1.6

COR5 = [('cais → 1', [SAIDA_45[0], (35.0, 54.0)], -98.0, 1.25, None, '1')]
for a, b in LINKS5:
    pts = CORNIJA if (a, b) == ('5', '6') else route(C5[a], C5[b])
    COR5.append(('corredor %s→%s' % (a, b), pts, C5[a].yout, 1.25, a, b))
COR5.append(('o altar → o retorno', [C5['16'].door()[0], (RET[2], 75.25)], -128.0, 1.25, '16', None))
COR5.append(('o retorno → a beira (sai no corredor 3→4)', [(RET[0], 75.25), (75.25, 75.25)], -104.0, 1.25, None, None))
COR5.append(('o atalho: da beira à s1 (e ao cais)', [(43.0, 75.5), (43.0, 70.0)], -101.5, 1.25, '4', '1'))
JUNTA = {frozenset(('o retorno → a beira (sai no corredor 3→4)', 'corredor 3→4'))}

TIPO = {
    '1': 'dado · descoberta (o que acontece aqui faz acontecer lá)', '2': 'dado · a corrida: a ordem é o comprimento do caminho', '3': 'dois lugares ao mesmo tempo · ENTÃO + Peso + Eco',
    '4': 'respiro 1 · a beira', '5': 'máquina · as agulhas das calhas, com glifos', '6': 'cena · A NOTA (sem puzzle)', '7': 'só língua · uma frase dispara a outra (giz)',
    '8': 'porta-puzzle · o Escrivão espera ao lado', '9': 'máquina · o relógio que conta em base 6', '10': 'respiro 2 · a conversa a giz', '11': 'os ecos como peça · ENTÃO + Troca',
    '12': 'o dado desce o abismo (o que se viu da beira é a pista)', '13': 'cena · o tobogã (sem puzzle)', '14': 'a frase antes do fogo · giz + ENTÃO + Fogo',
    '15': 'espelho · o que só existe no reflexo', '16': 'porta-puzzle · a mais difícil, todas as faces · altar',
}

# ══ AS CONFERÊNCIAS ══
VOLS5 = [('c5', r.name, pr, y0, y1) for r in C5.values() for (pr, y0, y1) in r.parts] + [('c5', 'o retorno (o poço)', RET, RET_Y[0], RET_Y[1])]
CORS5 = [('c5', n, pts, y, h) for n, pts, y, h, a, b in COR5]
ALLVOLS = VOLS14 + VOLS5
ALLCORS = CORS14 + CORS5
# 1) salas contra salas, em 3D, dos cinco capítulos. (A beira encosta no abismo: é a mesma abertura)
for i, A in enumerate(VOLS5):
    for B in VOLS14 + VOLS5[i + 1:]:
        if inter(A[2], B[2]) and vinter(A[3], A[4], B[3], B[4]):
            warn('SALAS SE CRUZAM:', A[1], '×', B[1])
# 2) corredores contra salas e corredores
for nm, pts, y, half, a, b in COR5:
    ends = {C5[k].name for k in (a, b) if k}
    if a is None and b == '1':
        ends.add('Os Que Ficaram (a cidade dos ecos)')
    if 'retorno' in nm:
        ends.add('o retorno (o poço)')
    for p, q in zip(pts, pts[1:]):
        sr = seg_rect(p, q, half)
        for src, vn, vr, y0, y1 in ALLVOLS:
            if vn not in ends and inter(sr, vr, 0.05) and vinter(y - 0.2, y + COR_H, y0, y1):
                warn('CORREDOR ATRAVESSA:', nm, '×', vn)
        for src, cn, cpts, cy, ch in ALLCORS:
            if cn == nm or frozenset((cn, nm)) in JUNTA:
                continue
            for a_, b_ in zip(cpts, cpts[1:]):
                if inter(sr, seg_rect(a_, b_, ch), 0.05) and vinter(y - 0.2, y + COR_H, cy - 0.2, cy + COR_H):
                    warn('CORREDORES SE CRUZAM:', nm, '×', cn)
                    break
# 3) corredores curtos, longos, que voltam ou que não são planos
COR_LEN = [(nm, sum(math.dist(p, q) for p, q in zip(pts, pts[1:]))) for nm, pts, y, half, a, b in COR5]
for nm, L in COR_LEN:
    if L < 3.2 - 0.01:
        warn('CORREDOR CURTO', nm, round(L, 2))
    if L > 20.0:
        warn('CORREDOR LONGO DEMAIS', nm, round(L, 1))
for a, b in LINKS5:
    if abs(C5[a].yout - C5[b].yin) > 0.01:
        warn('O CORREDOR %s→%s NÃO É PLANO' % (a, b))
for nm, pts, y, half, a, b in COR5:
    dirs = [(round((q[0] - p[0]) / math.dist(p, q)), round((q[1] - p[1]) / math.dist(p, q))) for p, q in zip(pts, pts[1:]) if math.dist(p, q) > 0.05]
    if any(u[0] == -v[0] and u[1] == -v[1] for u, v in zip(dirs, dirs[1:])):
        warn('CORREDOR VOLTA PARA TRÁS', nm)
for k, r in C5.items():  # a porta cabe na parede (1,25 m da quina ou mais) e a sala só desce, fora o altar
    for (px, py), (dx, dy) in (r.door(), r.entrance()):
        x0, y0, x1, y1 = r.rect()
        m = min(py - y0, y1 - py) if dx else min(px - x0, x1 - px)
        if m < 1.25 - 0.01:
            warn('PORTA PERTO DA QUINA', k, round(m, 2))
    if r.floor > min(r.yin, r.yout) + 0.01 or r.top < max(r.yin, r.yout) + 3.0:
        warn('ALTURAS ERRADAS NA SALA', k)
# 4) no MAPA (uma aba só, sem nada por cima de nada): as salas a 1,5 m ou mais umas das outras; nenhum corredor por cima de sala (o atalho e a volta contam)
MR = [(r.short, r.rect()) for r in C5.values()]
for i in range(len(MR)):
    for j in range(i + 1, len(MR)):
        if {MR[i][0], MR[j][0]} != {'A Beira', 'O Abismo'} and inter(MR[i][1], MR[j][1], -1.5):
            warn('NO MAPA, ENCOSTAM:', MR[i][0], '×', MR[j][0])
for nm, pts, y, half, a, b in COR5:
    ends = {C5[k].short for k in (a, b) if k}
    for p, q in zip(pts, pts[1:]):
        for rn, rr in MR:
            if rn not in ends and inter(seg_rect(p, q, half), rr, 0.05):
                warn('NO MAPA, O CORREDOR', nm, 'PASSA POR CIMA DE', rn)
# 5) a metade de baixo: nada do capítulo 5 sobe acima de -50 (só os dois cruzamentos da divisa, que são do capítulo 4)
for src, vn, vr, y0, y1 in VOLS5:
    if y1 > -50.0:
        warn('SOBE ACIMA DE -50:', vn)
# 6) os 21 furos: o capítulo não tem nenhum, e não tampa nenhum (todo furo sai do teto da sala dele para CIMA; o 5 está embaixo de tudo)
if max(v[4] for v in VOLS5) > -50.0:
    warn('O CAPÍTULO 5 PODE TAMPAR UM FURO')
for f, hs in FACES.items():
    if len(hs) != f:
        warn('A FACE %d TEM %d FUROS' % (f, len(hs)))
    for h in hs:
        for src, vn, vr, y0, y1 in VOLS5:
            if inter((h[0] - HOLE_R, h[1] - HOLE_R, h[0] + HOLE_R, h[1] + HOLE_R), vr, 0.0) and y1 > -86.0:  # (o furo mais fundo sai de um teto a -91)
                warn('O POÇO DE UM FURO DA FACE', f, 'PASSA DENTRO DE', vn)
TOTAL = sum(len(v) for v in FACES.values())
if TOTAL != 21:
    warn('A CONTA NÃO FECHA EM 21:', TOTAL)
# 7) A COLUNA DO UM: do ralo do Poço para baixo, livre de tudo nos cinco capítulos (a luz do capítulo 7 desce por ela até o Juiz)
UM = FACES[1][0]
R_UM = 2.5
col = (UM[0] - R_UM, UM[1] - R_UM, UM[0] + R_UM, UM[1] + R_UM)
for src, vn, vr, y0, y1 in ALLVOLS:
    if vn != 'O Poço' and inter(col, vr, 0.0) and y0 < 0.0:
        warn('A COLUNA DO UM PASSA DENTRO DE', vn)
for src, cn, cpts, cy, ch in ALLCORS:
    if cy < 0.0 and any(inter(col, seg_rect(a_, b_, ch), 0.0) for a_, b_ in zip(cpts, cpts[1:])):
        warn('A COLUNA DO UM PASSA DENTRO DO', cn)
# 8) da BEIRA se veem as portas: de algum ponto do parapeito, a menos de 38 m, com o olhar dentro do vão (nenhuma fica embaixo da própria beira)
VISTAS = []
for k, (px, py), h, txt in DA_BEIRA:
    best = min(((math.dist((ex / 2, 79.6, OLHO), (px, py, h)), ex / 2) for ex in range(82, 127)), key=lambda t: t[0])
    pior = max(math.dist((ex / 2, 79.6, OLHO), (px, py, h)) for ex in range(82, 127))
    incl = math.degrees(math.atan2(OLHO - h, math.dist((best[1], 79.6), (px, py))))
    VISTAS.append((k, best[0], pior, incl, txt))
    if best[0] > VISTA:
        warn('DA BEIRA NÃO SE VÊ', k, round(best[0], 1))
    if incl > 70:
        warn('FICA EMBAIXO DA BEIRA', k, round(incl))
# 9) o tobogã: dentro do abismo, sempre descendo, passando por cima da porta da s14 e por baixo da beira, e a rampa entre 6% e 25%
TLEN = 0.0
for p, q in zip(TOBOGA, TOBOGA[1:]):
    d = math.dist(p[:2], q[:2])
    TLEN += d
    s = (p[2] - q[2]) / d
    if not 0.06 <= s <= 0.25:
        warn('O TOBOGÃ TEM UMA RAMPA DE %.0f%%' % (100 * s))
for x, y, h in TOBOGA:
    if not (ABISMO[0] <= x <= ABISMO[2] and ABISMO[1] <= y <= ABISMO[3]):
        warn('O TOBOGÃ SAI DO ABISMO', x, y)


def altura_tobo(x, y):  # a altura do tobogã no ponto dele mais perto de (x, y), e a distância
    best = (1e9, 0)
    for p, q in zip(TOBOGA, TOBOGA[1:]):
        for i in range(41):
            t = i / 40
            c = [p[j] + (q[j] - p[j]) * t for j in range(3)]
            best = min(best, (math.dist(c[:2], (x, y)), c[2]))
    return best


for nm, (x, y), h in (('a porta da s14', (64.0, 94.0), -128.0), ('o portão do cap. 6', PORTAO6[0], PORTAO6[1]), ('a boca do cap. 6', BOCA6[0], BOCA6[1])):
    d, ht = altura_tobo(x, y)
    if d < 3.0 and -0.3 < ht - h < 3.6:
        warn('O TOBOGÃ TAMPA', nm, round(ht - h, 1))
# 10) a escala do mapa do caderno (a caixa do mundo não cresce)
RECTS = [v[2] for v in VOLS14 if not v[1].startswith(('a cisterna', 'a fenda', 'desvio'))]
SC_HOJE, BB_HOJE = map_scale(RECTS)
SC5, BB5 = map_scale(RECTS + [v[2] for v in VOLS5])
if SC5 < SC_HOJE - 1e-6:
    warn('A ESCALA DO MAPA CAI: %.3f → %.3f' % (SC_HOJE, SC5))

# ══ O ORÇAMENTO (a conta fecha aqui; `tools/verify_orcamento.mjs` ganha a dele quando o capítulo existir) ══
ORC = {
    'gemas': [('15', 'C11, no reflexo'), ('cap. 1', 'O Fogo que Corre (segredo de volta)'), ('13', 'o caminho do dado, no abismo'), ('3', 'sala')],
    'folhas dela': [('5', 'p41'), ('9', 'p42, só depois da nota'), ('12', 'p43'), ('14', 'p44')],
    'a nota': [('6', 'A NOTA, no caminho')],
    'Escrivão': [('6', 'a nota'), ('8', 'espera na porta'), ('10', 'a conversa a giz'), ('13', 'vai na frente')],
    'perguntas do dado': [('3', 'ENTÃO (corredor 3→4)'), ('7', 'IR'), ('9', 'LEMBRAR (corredor 9→10)')],
    'achados de palavra': [('7', 'IR'), ('11', 'VIR'), ('14', 'FOGO'), ('9', 'MEMÓRIA'), ('5', 'ACIMA e ABAIXO')],
    'respiros': [('4', ''), ('10', '')],
    'momentos do Contador': [('8', 'conta os passos dela'), ('13', 'escorregar não tem passo'), ('10 do cap. 4', 'o filme da estrela')],
    'ecos': [('1', 'escorregam em ordem'), ('2', 'idem'), ('3', 'idem'), ('4', 'na água lá embaixo'), ('9', 'parados no polido'), ('11', 'peça; e o eco dela ao fundo')],
}
PEDIDO = {'gemas': 4, 'folhas dela': 4, 'a nota': 1, 'Escrivão': 4, 'perguntas do dado': 3, 'respiros': 2}
for k, n in PEDIDO.items():
    if len(ORC[k]) != n:
        warn('O ORÇAMENTO NÃO FECHA:', k, len(ORC[k]), 'de', n)
if {s for s, _ in ORC['gemas']} & {'6', '8', '10'}:
    warn('GEMA EM SALA DE CENA')
if [k for k in ORDER if C5[k].kind == 'respiro'] != [s for s, _ in ORC['respiros']]:
    warn('OS RESPIROS NÃO BATEM')
PASSEIO = sum(L for nm, L in COR_LEN if nm.startswith(('cais', 'corredor')))

print('── conferências do capítulo 5 ──')
print('\n'.join(problems) if problems else 'nenhum problema: nada se cruza com os capítulos 1 a 4 nem entre si; nenhum corredor atravessa sala; nada encosta no mapa '
      '(uma aba só); tudo abaixo de -50; os 21 furos livres; a coluna do furo do UM livre até o fundo; da beira se veem as sete entradas; o orçamento fecha')
print('── da beira (o olho a %.1f; a câmera do jogo vê até 40 m) ──' % OLHO)
for k, d, pior, incl, txt in VISTAS:
    print('  %-3s %4.1f m (do pior ponto do parapeito %4.1f), olhando %2.0f° para baixo · %s' % (k, d, pior, incl, txt))
print('── o tobogã: %.0f m de calha para %.0f m de descida (%.0f%%) ──' % (TLEN, TOBOGA[0][2] - TOBOGA[-1][2], 100 * (TOBOGA[0][2] - TOBOGA[-1][2]) / TLEN))
print('── a coluna do UM: (%.2f; %.2f), %.0f m de lado, livre nos cinco capítulos; a sala mais perto do capítulo 5 fica a %.1f m do eixo ──' %
      (UM[0], UM[1], 2 * R_UM, min(max(vr[0] - UM[0], UM[0] - vr[2], 0) if vr[1] <= UM[1] <= vr[3] else math.hypot(max(vr[0] - UM[0], UM[0] - vr[2], 0), max(vr[1] - UM[1], UM[1] - vr[3], 0)) for _, _, vr, _, _ in VOLS5)))
print('── a conta dos furos: %s = %d (o capítulo 5 não tem nenhum) ──' % (' + '.join(str(len(FACES[f])) for f in sorted(FACES)), TOTAL))
print('── o mapa do caderno: %.3f px/m hoje, %.3f com o capítulo 5; caixa x %.1f a %.1f, y %.1f a %.1f ──' % (SC_HOJE, SC5, BB5[0], BB5[2], BB5[1], BB5[3]))
print('── corredores (%.0f m no caminho) ──' % PASSEIO)
for nm, L in COR_LEN:
    print('  %-46s %5.1f m' % (nm, L))
print('── as salas ──')
for k in ORDER:
    r = C5[k]
    x0, y0, x1, y1 = r.rect()
    print('  %-3s %-26s %4.1f × %4.1f m  chão %+.0f, entra %+.0f, sai %+.0f, teto %+.0f  %s' % (k, r.short, x1 - x0, y1 - y0, r.floor, r.yin, r.yout, r.top, TIPO[k]))
print('── o orçamento ──')
for k, v in ORC.items():
    print('  %-22s %d%s: %s' % (k, len(v), ' de %d' % PEDIDO[k] if k in PEDIDO else '', '; '.join('s%s%s' % (s, ' ' + t if t else '') if s[0].isdigit() else '%s %s' % (s, t) for s, t in v)))

# ══ NO JOGO (como o JOGO4 da planta do capítulo 4): as salas que já existem, com a caixa, a porta e a entrada nas coordenadas LOCAIS de cada uma ══
rot4 = G4['rot4']
ANTES = len(problems)
JOGO5 = {  # a sala: (o nome no jogo, o giro, a origem no plano, a caixa local x0 x1 z0 z1, a porta, a entrada)
    # (pedra molhada; entra-se pelo NORTE, num patamar a +1 (-98), vindo do cais da cidade; sai-se pela porta leste, no chão (-99), para a s2. O
    # atalho da beira (s4) chega à parede sul, em x 5,5 (43 do mundo), 2,5 m abaixo do chão, por uma escada dentro da sala)
    '1': ('Pedra Molhada', 'N', (37.5, 70.0), (-7.5, 7.5, -16.0, 0.0), ('R', -4.0), ('B', -2.5)),
    # (escorregão; entra-se pelo OESTE, num patamar a +2 (-99), vindo da s1; sai-se pela porta leste, no chão (-101), para a s3)
    '2': ('Escorregão', 'N', (56.0, 72.0), (-7.0, 7.0, -18.0, 0.0), ('R', -14.0), ('L', -6.0)),
    # (frio nos pés; entra-se pelo OESTE, no alto (-101), vindo da s2; sai-se pela porta sul, no chão (-104), para o corredor da beira)
    '3': ('Frio nos Pés', 'N', (75.0, 72.0), (-8.0, 8.0, -18.0, 0.0), ('F', -1.0), ('L', -14.0)),
    # (a beira; entra-se pelo LESTE e sai-se pelo OESTE, no mesmo chão (-104); o lado sul (z 0) é o vazio do abismo; o atalho para a s1 sai da parede
    # norte, em x -9 (43 do mundo). As coordenadas do abismo (src/scene/abismo.ts) são as desta sala com y + 24 e z - 26)
    '4': ('A Beira', 'N', (52.0, 80.0), (-12.0, 12.0, -4.5, 0.0), ('L', -2.25), ('R', -2.25)),
    # (ferrugem; entra-se pelo LESTE, num patamar a +2 (-104), vindo da beira; sai-se pela mesma parede, no chão (-106), para a varanda da s6)
    '5': ('Ferrugem', 'N', (28.0, 94.0), (-8.0, 8.0, -18.0, 0.0), ('R', -4.0), ('R', -16.25)),
    # (água parada; entra-se pelo LESTE, numa sacada a +3 (-106), vindo da varanda; sai-se pela parede do sul, na margem a +1 (-108), para a s7)
    '6': ('Água Parada', 'S', (26.0, 98.0), (-10.0, 10.0, -18.0, 0.0), ('B', 2.0), ('L', -3.0)),
    # (boca seca; entra-se pelo NORTE, num patamar a +2 (-108), vindo da s6; sai-se pela porta leste, no chão (-110), para a s8)
    '7': ('Boca Seca', 'N', (26.0, 138.0), (-8.0, 8.0, -18.0, 0.0), ('R', -16.0), ('B', -2.0)),
    # (com licença; entra-se pelo OESTE, num patamar a +1 (-110), vindo da s7; sai-se pela parede do sul, no chão (-111), para a s9. A janela alta da
    # parede norte dá para o abismo, com o título ESPERAR)
    '8': ('Com Licença', 'N', (45.5, 124.0), (-7.5, 7.5, -14.0, 0.0), ('F', 0.5), ('L', -2.0)),
    # (bem encerado; entra-se pelo NORTE, num patamar a +2 (-111), vindo da s8; sai-se pela porta leste, no chão (-113), para a s10)
    '9': ('Bem Encerado', 'N', (46.0, 145.0), (-8.0, 8.0, -17.0, 0.0), ('R', -8.0), ('B', 0.0)),
    # (encosta; entra-se pelo OESTE, num patamar a +1 (-113), vindo da s9; sai-se pela parede do leste, no chão (-114), para a s11)
    '10': ('Encosta', 'N', (67.0, 144.0), (-9.0, 9.0, -18.0, 0.0), ('R', -16.0), ('L', -7.0)),
    # (quem vem lá; entra-se pelo OESTE, num patamar a +2 (-114), vindo da s10; sai-se pela mesma parede, no norte, no chão (-116), para a s12)
    '11': ('Quem Vem Lá', 'N', (89.0, 130.0), (-9.0, 9.0, -22.0, 0.0), ('L', -18.0), ('L', -2.0)),
    # (parapeito; entra-se pelo LESTE, num patamar a +1 (-116), vindo da s11; sai-se pela parede do norte, no chão (-117), pela boca do tobogã. A galeria
    # da janela e do púlpito fica nos 4 m de rocha entre a sala e o abismo (src/scene/rooms/c5parapeito.ts))
    '12': ('Parapeito', 'N', (65.5, 122.0), (-8.5, 8.5, -12.0, 0.0), ('B', -5.5), ('R', -10.0)),
    # (o abismo, a s13: já existe porque a beira o VÊ; ainda não se entra nele. As coordenadas dele são as de src/scene/abismo.ts)
    '13': ('O Abismo', 'N', (52.0, 106.0), (-12.0, 12.0, -26.0, 0.0), ('R', -12.0), ('F', 8.0)),
    '14': ('Cinza Fria', 'N', (76.0, 104.0), (-8.0, 8.0, -18.0, 0.0), ('R', -14.0), ('L', -10.0)),
    # (quase sem som; entra-se pelo OESTE, num patamar a +1 (-129), vindo da s14; sai-se pela parede do norte, no chão (-130), para a s16)
    '15': ('Quase Sem Som', 'N', (95.2, 104.0), (-7.2, 7.2, -22.0, 0.0), ('B', -0.2), ('L', -14.0)),
    # (cinco linhas; entra-se pelo SUL, num patamar a -130, vindo da s15; a porta do altar, no oeste, dá no elevador de pedra. O 0 da sala é o ALTO, -128)
    '16': ('Cinco Linhas', 'N', (94.2, 78.0), (-8.2, 8.2, -22.0, 0.0), ('L', -2.75), ('F', 0.8)),
}
YJOGO5 = {'16': -128.0}  # (a altura do 0 da sala no jogo, quando não é o chão mais baixo dela: o altar)
for k, (nm, d, (ox, oy), (lx0, lx1, lz0, lz1), (es, ea), (ns, na)) in JOGO5.items():
    r = C5[k]
    P = lambda lx, lz: (ox + rot4(d, lx, lz)[0], oy + rot4(d, lx, lz)[1])
    pts = [P(lx0, lz0), P(lx1, lz1)]
    rect = (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
    if any(abs(a - b) > 0.01 for a, b in zip(rect, r.rect())):
        warn('A SALA %s NO JOGO NÃO CAI NA CAIXA DA PLANTA: %s × %s' % (k, rect, r.rect()))
    door = {'B': (ea, lz0), 'L': (lx0, ea), 'R': (lx1, ea), 'F': (ea, lz1)}[es]
    ent = {'F': (na, lz1), 'L': (lx0, na), 'R': (lx1, na), 'B': (na, lz0)}[ns]
    if math.dist(P(*door), r.door()[0]) > 0.01 or math.dist(P(*ent), r.entrance()[0]) > 0.01:
        warn('A PORTA OU A ENTRADA DA SALA %s NO JOGO NÃO BATE COM A PLANTA: %s %s × %s %s' % (k, P(*door), P(*ent), r.door()[0], r.entrance()[0]))
JS5 = os.path.join(HERE, '..', '..', 'src', 'scene', 'planta_cap5.json')
print('── no jogo (src/scene/planta_cap5.json) ──')
print('  ' + ', '.join('s%s %s' % (k, v[0]) for k, v in JOGO5.items()) + (' (caixas, portas e entradas batem com a planta)' if len(problems) == ANTES else ''))
if len(problems) > ANTES:
    print('\n'.join(problems[ANTES:]))
else:
    import json
    with _open(JS5, 'w') as fh:  # (o 0 de cada sala é o chão dela; a aba do caderno é uma só, «o abismo»: K)
        json.dump({'_': 'gerado por tools/planta/planta_cap5.py (não edite à mão)',
                   'salas': [{'n': nm, 'd': d, 'x': ox, 'z': oy, 'andar': 'K', 'saida': [es, ea], 'entrada': [ns, na], 'y': YJOGO5.get(k, C5[k].floor)}
                             for k, (nm, d, (ox, oy), _b, (es, ea), (ns, na)) in JOGO5.items()]}, fh, ensure_ascii=False, indent=1)

if ONLY_CHECK or not OUT:
    sys.exit(1 if problems else 0)

# ══ O DESENHO ══
from PIL import Image, ImageDraw, ImageFont


def font(sz, bold=False):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(p, sz) if os.path.exists(p) else ImageFont.load_default(sz)


INK, PAPEL = (44, 36, 52), (238, 232, 222)
QUADRO = (246, 242, 234)
SALA, CENA, RESP, ALTAR = (214, 205, 236), (246, 214, 190), (204, 228, 214), (244, 226, 160)
FUNDO = (46, 40, 74)
CAMINHO, VERDE, AGUA, GIZ, FOGO, CINZA = (176, 52, 32), (24, 118, 70), (70, 130, 200), (250, 246, 236), (232, 120, 30), (214, 206, 194)
F_T, F_H, F_N, F_M, F_L, F_S = font(44, True), font(28, True), font(26, True), font(19, True), font(19), font(16)
COR_KIND = {'puzzle': SALA, 'cena': CENA, 'respiro': RESP, 'altar': ALTAR}
W, H = 2320, 3120
im = Image.new('RGB', (W, H), PAPEL)
g = ImageDraw.Draw(im)


def quebra(t, f, w):
    out, ln = [], ''
    for p in t.split(' '):
        if g.textlength((ln + ' ' + p).strip(), font=f) > w and ln:
            out.append(ln)
            ln = p
        else:
            ln = (ln + ' ' + p).strip()
    return out + [ln]


def para(x, y, t, f=F_L, w=600, fill=INK, dy=None):
    for ln in quebra(t, f, w):
        g.text((x, y), ln, fill=fill, font=f)
        y += dy or int(f.size * 1.35)
    return y


def tracejado(pts, fill, width, dash=12):
    for p, q in zip(pts, pts[1:]):
        n = max(1, int(math.dist(p, q) / dash))
        for i in range(0, n, 2):
            f = lambda t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
            g.line([f(i / n), f(min(1, (i + 1) / n))], fill=fill, width=width)


def bola(x, y, t, cor, r=17, tinta=INK, f=F_S):
    g.ellipse([x - r, y - r, x + r, y + r], fill=cor, outline=INK, width=2)
    g.text((x, y), t, fill=tinta, font=f, anchor='mm')


g.text((40, 26), 'SENTENÇA · a planta do capítulo 5 · Deslizar · «A Ordem»', fill=INK, font=F_T)
g.text((40, 86), 'Um abismo no meio de tudo. O jogador chega à beira dele, vê onde ainda vai chegar, dá a volta por fora e desce por dentro. Nomes provisórios.', fill=INK, font=F_L)

# ── 1. a planta (o norte para cima) ──
PX, PY, K = 40, 170, 14.6
WX0, WY0, WX1, WY1 = 3.0, 38.0, 104.0, 147.0


def T(x, y):
    return (PX + (x - WX0) * K, PY + (y - WY0) * K)


def caixa(r, **kw):
    g.rectangle([T(r[0], r[1]), T(r[2], r[3])], **kw)


g.text((PX, PY - 42), 'O MAPA', fill=INK, font=F_H)
g.text((PX + 130, PY - 36), 'visto de cima, o norte para cima; 1 quadrado = 10 m; em vermelho, o caminho', fill=INK, font=F_L)
caixa((WX0, WY0, WX1, WY1), fill=QUADRO, outline=INK, width=2)
for x in range(10, 104, 10):
    g.line([T(x, WY0), T(x, WY1)], fill=(230, 224, 212))
for y in range(40, 147, 10):
    g.line([T(WX0, y), T(WX1, y)], fill=(230, 224, 212))
# a cidade (o cais) no alto
caixa((30.0, WY0, 40.0, 50.0), fill=(206, 216, 236), outline=INK, width=2)
g.text(T(30.4, 38.4), 'a cidade dos\necos: o cais\n(-98 m)', fill=INK, font=F_S)
# a coluna do UM
x, y = T(*UM)
rr = R_UM * K
g.ellipse([x - rr, y - rr, x + rr, y + rr], outline=(180, 130, 20), width=3)
g.text((x, y + rr + 8), 'a coluna do UM\n(livre: a luz do\ncapítulo 7 desce aqui)', fill=(140, 100, 20), font=F_S, anchor='ma', align='center')
for nm, pts, y, half, a, b in COR5:
    cor = VERDE if ('retorno' in nm or 'atalho' in nm) else CAMINHO
    g.line([T(*p) for p in pts], fill=(226, 214, 196), width=int(2.5 * K), joint='curve')
for r in C5.values():
    caixa(r.rect(), fill=FUNDO if r.num == '13' else COR_KIND[r.kind], outline=INK, width=3)
for nm, pts, y, half, a, b in COR5:
    cor = VERDE if ('retorno' in nm or 'atalho' in nm) else CAMINHO
    PT = [T(*p) for p in pts]
    g.line(PT, fill=cor, width=6, joint='curve')
    p, q = max(zip(PT, PT[1:]), key=lambda s: math.dist(*s))
    L = math.dist(p, q)
    ux, uy, mx, my = (q[0] - p[0]) / L, (q[1] - p[1]) / L, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
    g.polygon([(mx + ux * 15, my + uy * 15), (mx - ux * 9 - uy * 12, my - uy * 9 + ux * 12), (mx - ux * 9 + uy * 12, my - uy * 9 - ux * 12)], fill=cor)
caixa(RET, fill=(190, 230, 200), outline=VERDE, width=4)
g.text(T(75.6, RET[3] + 0.5), 'o elevador de\npedra: do altar\nà beira (24 m)', fill=VERDE, font=F_S)
g.text(T(44.5, 72.0), 'o atalho', fill=VERDE, font=F_S)
# o abismo por dentro: a água, o tobogã, o caminho do dado, o portão 6
g.ellipse([T(46.0, 88.0), T(58.5, 101.0)], fill=(66, 78, 130), outline=(120, 140, 200), width=2)
g.line([T(52.0, 80.2), T(52.0, 88.5)], fill=AGUA, width=9)
TT = [T(p[0], p[1]) for p in TOBOGA]
g.line(TT, fill=(206, 196, 230), width=20, joint='curve')
g.line(TT, fill=CAMINHO, width=5, joint='curve')
tracejado([T(41.5, 91.0), T(41.5, 96.5), T(43.8, 98.3)], FOGO, 5)
for i, p in enumerate(TOBOGA[1:-1:2]):
    bx, by = T(p[0], p[1])
    g.ellipse([bx - 8, by - 8, bx + 8, by + 8], fill=FOGO, outline=INK)
for (p, lado) in ((PORTAO6[0], 'oeste'), (BOCA6[0], 'sul')):
    a, b = T(*p)
    g.rectangle([a - 9, b - 9, a + 9, b + 9], fill=GIZ, outline=INK, width=3)
g.text(T(42.4, 98.9), 'portão do cap. 6', fill=GIZ, font=F_S)
g.text(T(46.2, 103.6), 'boca do cap. 6', fill=GIZ, font=F_S)
g.text(T(47.2, 91.2), 'o lago, a -128', fill=GIZ, font=F_S)
for k, (px, py), h, txt in DA_BEIRA:
    if not k.startswith('6A') and not k.startswith('6B'):
        tracejado([T(52.0, 79.6), T(px, py)], (150, 170, 230), 2, 9)
# os nomes
SIMB = {}
for s, t in ORC['gemas']:
    SIMB.setdefault(s, []).append(('G', (70, 200, 220)))
for s, t in ORC['folhas dela']:
    SIMB.setdefault(s, []).append(('F', (222, 190, 140)))
for s, t in ORC['a nota']:
    SIMB.setdefault(s, []).append(('N', (232, 90, 70)))
for s, t in ORC['Escrivão']:
    SIMB.setdefault(s, []).append(('E', (120, 110, 130)))
for r in C5.values():
    x0, y0, x1, y1 = r.rect()
    if r.num == '13':
        g.text(T(46.4, 83.4), '13  O Abismo', fill=GIZ, font=F_N)
        x, y = T(47.2, 87.0)
        X, Y = T(56.6, 86.6)
    elif r.num == '4':
        g.text(T(x0 + 0.5, y0 + 0.4), '4  A Beira  (-104 m)', fill=INK, font=F_M)
        X, Y = T(x1 - 2, y1 - 1.6)
    else:
        x, y = T(x0 + 0.5, y0 + 0.4)
        g.text((x, y), r.num, fill=INK, font=F_N)
        yy = y + 34
        for ln in quebra(r.short, F_M, (x1 - x0) * K - 60):
            g.text((x, yy), ln, fill=INK, font=F_M)
            yy += 24
        g.text((x, yy), '%d m' % r.yin, fill=(110, 96, 120), font=F_S)
        X, Y = T(x1, y1)
        X, Y = X - 28, Y - 28
    for i, (s, cor) in enumerate(SIMB.get(r.num, [])):
        bola(X - i * 40, Y, s, cor, tinta=GIZ if s == 'E' else INK, f=F_M)
PB = PY + (WY1 - WY0) * K

# ── 2. à direita: como ler e o orçamento ──
RX, RW = int(PX + (WX1 - WX0) * K + 40), 0
RW = W - RX - 40
y = PY - 42
g.text((RX, y), 'COMO LER', fill=INK, font=F_H)
y += 48
for cor, t in ((SALA, 'sala de puzzle'), (RESP, 'respiro (4 e 10)'), (CENA, 'cena, sem puzzle (6 e 13)'), (ALTAR, 'o altar (16)')):
    g.rectangle([RX, y, RX + 34, y + 24], fill=cor, outline=INK, width=2)
    g.text((RX + 46, y + 1), t, fill=INK, font=F_L)
    y += 33
for s, cor, t in (('G', (70, 200, 220), 'gema'), ('F', (222, 190, 140), 'folha dela (segredo)'), ('N', (232, 90, 70), 'A NOTA'), ('E', (120, 110, 130), 'o Escrivão aparece')):
    bola(RX + 17, y + 13, s, cor, tinta=GIZ if s == 'E' else INK, f=F_M)
    g.text((RX + 46, y + 2), t, fill=INK, font=F_L)
    y += 38
g.ellipse([RX + 9, y + 5, RX + 25, y + 21], fill=FOGO, outline=INK)
y = para(RX + 46, y + 1, 'braseiro que o dado acende na descida', w=RW - 46) + 14
g.text((RX, y), 'SALA POR SALA', fill=INK, font=F_H)
y += 44
for k in ORDER:
    g.text((RX, y), k, fill=CAMINHO, font=F_M)
    y = para(RX + 40, y, TIPO[k], w=RW - 40, f=F_S, dy=21) + 8
y += 8
g.text((RX, y), 'AS 4 GEMAS', fill=INK, font=F_H)
y += 42
for t in ('sala 3', 'sala 13: pelo caminho do dado', 'sala 15: a constelação que só existe no reflexo', 'de volta ao capítulo 1: O Fogo que Corre'):
    y = para(RX, y, '· ' + t, w=RW, f=F_S, dy=21) + 6

# ── 3. o abismo visto da beira: as três paredes abertas, com as portas, os títulos e o tobogã ──
AX, AY, AK = 40, int(PB + 110), 19.0
g.text((AX, AY - 72), 'O QUE SE VÊ DA BEIRA', fill=INK, font=F_H)
g.text((AX + 390, AY - 66), 'as três paredes do abismo abertas lado a lado (oeste, sul, leste), da sala 4. Os títulos a giz já estão escritos em cima das portas.', fill=INK, font=F_L)
YT = -98.0  # o alto do desenho


def U(u, h):  # u: metros ao longo das paredes (0 = a quina noroeste; 26 = sudoeste; 50 = sudeste; 76 = nordeste)
    return (AX + 60 + u * AK, AY + (YT - h) * AK * 0.86)


def ondeU(x, y):
    if abs(x - ABISMO[0]) < 2.6 and y < 105:
        return y - ABISMO[1]
    if abs(x - ABISMO[2]) < 2.6 and y < 105:
        return 50 + (ABISMO[3] - y)
    return 26 + (x - ABISMO[0])


g.rectangle([U(0, YT), U(76, -128.0)], fill=(74, 64, 110), outline=INK, width=3)
g.rectangle([U(26, YT), U(50, -128.0)], fill=(88, 76, 128), outline=INK, width=2)
g.rectangle([U(0, -128.0), U(76, -130.2)], fill=(66, 98, 160), outline=INK, width=2)
g.text(U(37, -128.3), 'o lago parado', fill=GIZ, font=F_S, anchor='ma')
for u, t in ((13, 'PAREDE OESTE'), (38, 'PAREDE SUL (de frente para a beira)'), (63, 'PAREDE LESTE')):
    g.text(U(u, YT - 0.35), t, fill=(200, 192, 226), font=F_S, anchor='mt')
for hh in range(-100, -129, -5):
    a, b = U(0, hh)
    g.text((a - 8, b), '%d' % hh, fill=INK, font=F_S, anchor='rm')
    g.line([U(0, hh), U(76, hh)], fill=(96, 84, 138), width=1)
tracejado([U(0, -104.0), U(76, -104.0)], (250, 210, 90), 3)
g.text(U(75.6, -103.9), 'a altura da beira', fill=(250, 210, 90), font=F_S, anchor='rb')
# a cornija 5→6
g.rectangle([U(8.5, -103.6), U(23, -106.0)], fill=(40, 34, 60), outline=(180, 170, 210), width=2)
g.text(U(8.5, -106.4), 'a varanda entre a 5 e a 6', fill=(214, 206, 236), font=F_S)
# o tobogã: leste (de y 102 a 84), passa por baixo da beira, e reaparece no oeste
g.line([U(ondeU(60, 106), -117.0), U(ondeU(62.5, 102), -117.6), U(ondeU(62.5, 84), -120.2), U(76, -120.7)], fill=(222, 212, 244), width=16, joint='curve')
g.line([U(0, -123.2), U(4, -123.5), U(11, -124.6)], fill=(222, 212, 244), width=16, joint='curve')
g.text(U(73.5, -121.6), 'o tobogã passa por\nbaixo da beira', fill=GIZ, font=F_S, anchor='ra', align='right')
tracejado([U(11, -124.6), U(14, -127.8)], (222, 212, 244), 8)
g.text(U(0.6, -120.0), '…e volta aqui, até o lago', fill=GIZ, font=F_S)
for u, h in ((56, -118.4), (66, -119.9), (4, -123.4), (11, -124.5)):
    a, b = U(u, h + 0.9)
    g.ellipse([a - 9, b - 9, a + 9, b + 9], fill=(60, 50, 60), outline=FOGO, width=3)
for k, (px, py), h, txt in DA_BEIRA:
    u = 21.0 if k == '6' else ondeU(px, py)
    jan = 'janela' in txt
    a, b = U(u, h)
    ww, hh = (22, 34) if jan else (24, 44)
    g.rectangle([a - ww, b, a + ww, b + hh], fill=(22, 18, 34), outline=GIZ, width=3)
    g.rounded_rectangle([a - 38, b - 27, a + 38, b - 5], 5, outline=GIZ, width=2, fill=(58, 50, 86))
    for i in range(4):
        g.line([(a - 24 + i * 14, b - 22), (a - 18 + i * 14, b - 10)], fill=GIZ, width=3)
    nome = {'6A': 'cap. 6', '6B': 'cap. 6'}.get(k, 'sala ' + k)
    lx = a + 44
    anc = 'lm'
    if k == '12':
        lx, anc = a - 44, 'rm'
    g.text((lx, b - 16), nome, fill=(250, 210, 90), font=F_M, anchor=anc)
AB = U(0, -130.2)[1]
TX = int(U(76, 0)[0] + 40)
y = AY - 6
g.text((TX, y), 'O PASSEIO DO ABISMO', fill=INK, font=F_H)
y += 46
for i, t in enumerate(('Sala 4: ele olha. Tudo apagado. As portas já têm título: «Já está escrito.»', 'Sala 12: o dado desce primeiro e acende os braseiros. O caminho certo é o que se viu da beira.',
                       'Sala 13: o Escrivão desce na frente; o jogador escorrega atrás, pelos fogos que o dado acendeu.', 'Depois do altar: o elevador o devolve à beira. O mesmo buraco, agora aceso, e o portão do capítulo 6 no fundo.')):
    bola(TX + 17, y + 14, str(i + 1), (250, 210, 90), f=F_M)
    y = para(TX + 46, y, t, w=W - TX - 90) + 16

# ── 4. a descida, sala por sala ──
DY = int(AB + 120)
g.text((40, DY - 60), 'A DESCIDA', fill=INK, font=F_H)
g.text((220, DY - 54), 'a altura de cada sala na ordem do caminho: 34 m, do cais ao altar; no fim, em verde, a volta para a beira', fill=INK, font=F_L)
DX0, DX1, DH = 110, W - 60, H - DY - 120


def D(h):
    return DY + (-90.0 - h) / 44.0 * DH


for hh in range(-90, -135, -10):
    g.line([(DX0, D(hh)), (DX1, D(hh))], fill=CINZA, width=1)
    g.text((DX0 - 10, D(hh)), '%d' % hh, fill=INK, font=F_S, anchor='rm')
cw = (DX1 - DX0) / 16
prev = (DX0, D(-98))
for i, k in enumerate(ORDER):
    r = C5[k]
    xa, xb = DX0 + i * cw + 12, DX0 + (i + 1) * cw - 12
    topo = ABISMO_Y[1] if k == '4' else r.top
    g.rectangle([xa, D(topo), xb, D(ABISMO_Y[0] if k == '4' else r.floor)], fill=FUNDO if k in ('4', '13') else COR_KIND[r.kind], outline=INK, width=2)
    g.line([prev, (xa, D(r.yin)), (xb, D(r.yout))], fill=CAMINHO, width=5, joint='curve')
    prev = (xb, D(r.yout))
    fy = D(ABISMO_Y[0] if k == '4' else r.floor) + 5
    g.text(((xa + xb) / 2, fy), k, fill=INK, font=F_N, anchor='ma')
    for j, ln in enumerate(quebra(r.short, F_S, cw - 6)):
        g.text(((xa + xb) / 2, fy + 32 + j * 19), ln, fill=INK, font=F_S, anchor='ma')
x4 = DX0 + 3.5 * cw
tracejado([(prev[0], prev[1]), (DX1 + 6, prev[1]), (DX1 + 6, D(-88.5)), (x4, D(-88.5)), (x4, D(-103.4))], VERDE, 4)
im.save(OUT)
print('ok', W, H, OUT)
