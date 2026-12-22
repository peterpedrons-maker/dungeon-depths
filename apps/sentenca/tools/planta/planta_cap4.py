# A PLANTA DO CAPÍTULO 4 · Troca · «O Nome» (PROPOSTA do `cenografo` para o Pedro aprovar; docs/cap4/planta.md).
# (Os nomes das salas são PROVISÓRIOS e abstratos: só o lugar e o clima. Os de verdade são do `narrador`.)
# Lê as plantas dos capítulos 1 a 3 como estão (tools/planta/planta_cap3.py, que lê a do 2; nada é regravado: nenhum json do jogo), põe as 17 salas
# do capítulo 4 e os DOIS cruzamentos da divisa (a descida 3→4 e o elevador da cidade dos ecos à Biblioteca) EMBAIXO do mundo (de -62 a -100 m,
# sem passar da caixa do mapa de hoje: a escala do caderno não muda), confere tudo em 3D e PROVA a face 6 (duas fileiras de três) e a conta dos 21.
# Uso: python3 tools/planta/planta_cap4.py --checar                              (só as conferências e a prova)
#      python3 tools/planta/planta_cap4.py docs/cap4/planta_cap4.png             (o desenho, sem as faces)
#      python3 tools/planta/planta_cap4.py docs/cap4/planta_cap4_faces.png faces (com as faces e o mapa do caderno, deitado como no caderno)
# (precisa do Pillow)
import sys, os, math, io, contextlib, builtins

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY_CHECK = '--checar' in sys.argv
OUT = ARGS[0] if ARGS else None
SHOW_FACES = len(ARGS) > 1 and ARGS[1] == 'faces'

# ══ OS CAPÍTULOS 1 A 3, como estão (a planta do capítulo 3 roda inteira, calada; o que ela gravaria vai para o nada) ══
_P3 = os.path.join(HERE, 'planta_cap3.py')
_open = builtins.open


def _ro_open(f, mode='r', *a, **k):
    return _open(os.devnull, 'w') if ('w' in mode or 'a' in mode) else _open(f, mode, *a, **k)


sys.path.insert(0, HERE)
_argv = sys.argv
sys.argv = ['planta_cap3.py', '--checar', '--sem-reserva']
G3 = {'__file__': _P3, '__name__': 'planta_cap3', 'open': _ro_open}
with contextlib.redirect_stdout(io.StringIO()):
    try:
        exec(compile(_open(_P3).read(), _P3, 'exec'), G3)
    except SystemExit:
        pass
sys.argv = _argv
if G3['problems']:
    print('A PLANTA DO CAPÍTULO 3 TEM PROBLEMAS (resolva antes):', *G3['problems'], sep='\n  ')
route, inter, vinter, seg_rect, R3 = G3['route'], G3['inter'], G3['vinter'], G3['seg_rect'], G3['R3']
VOLS13 = list(G3['ALLVOLS'])  # (cap, nome, retângulo, chão, teto) dos capítulos 1 a 3
CORS13 = list(G3['ALLCORS'])  # (cap, nome, pontos, altura, meia largura)
FACES = {f: list(v) for f, v in G3['FACES'].items()}  # os 15 furos de hoje, por face
C3 = G3['C3']
SAIDA_34 = G3['SAIDA_34']  # o corredor que sai de «Todos Contra Mim» para o oeste, a -44
SC3, BB3 = G3['SC3'], G3['BB3']
map_scale = G3['G2']['map_scale']
COR_H = 2.65
HOLE_R = 1.5

# ── os andares do mapa: os seis de hoje e DOIS novos embaixo, os da METADE DE BAIXO (proposta: o fundo do capítulo 3 vai até -50; nada dos
# capítulos 1 a 3 muda de aba, porque nada deles fica abaixo de -46) ──
BANDS = [('2', 5.0), ('T', -3.5), ('S', -11.0), ('F', -20.0), ('G', -34.0), ('H', -50.0), ('I', -84.0), ('J', -999.0)]
TABS = [b[0] for b in BANDS]
TAB_NAME = {'I': 'AS RUÍNAS ALTAS (nova)', 'J': 'A CIDADE E O FUNDO (nova)'}


def tab_of(y):
    for t, lo in BANDS:
        if y >= lo:
            return t
    return 'J'


class R4(R3):
    # uma sala do capítulo 4 (a mesma ficha do capítulo 3); as abas são sempre dadas (as do capítulo 3 não conhecem as duas novas)
    def __init__(self, num, short, name, rect, ent, ext, floor, top, yin, yout, tabs, hole=None, kind='puzzle', parts=None):
        R3.__init__(self, num, short, name, rect, ent, ext, floor, top, yin, yout, hole=hole, kind=kind, parts=parts, tabs=tabs)


# ══ O CAPÍTULO 4 ══
# A ideia: A NAVE, AS SEIS LUZES E O CÂNION. O templo antigo dos Contáveis ficou embaixo de tudo, engolido pela caverna. O jogador desce 18 m no
# fim do capítulo 3 e anda para o NORTE pela nave do templo (as quatro salas de ensinar, uma atrás da outra, por baixo da metade oeste do mundo), até
# o único canto do mundo sem nada em cima: o bolsão do noroeste, onde seis poços compridos descem do céu, a 10,5 m um do outro (a face 6). Ali a
# água cai num ABISMO (s5), dá a volta por cima das casas até a PEDRA MAIS VELHA (s9) e, do balcão dela, vê a CIDADE lá embaixo (s10): a praça sob
# um furo e um cânion de fachadas com o canal, que corre 55 m para o sul até o elevador, bem embaixo da Biblioteca. A 2ª METADE passa POR BAIXO da
# 1ª, em volta das luzes que faltam, e o altar devolve o jogador à cidade.
FACE6_C = (15.5, -28.0)  # o meio da face
PASSO = 10.5  # de um furo ao vizinho da mesma fileira; as duas fileiras ficam a 2 × PASSO
HA, HB, HC = (FACE6_C[0] - PASSO, FACE6_C[1] - PASSO), (FACE6_C[0], FACE6_C[1] - PASSO), (FACE6_C[0] + PASSO, FACE6_C[1] - PASSO)  # a fileira do norte
HD, HE, HF = (FACE6_C[0] - PASSO, FACE6_C[1] + PASSO), (FACE6_C[0], FACE6_C[1] + PASSO), (FACE6_C[0] + PASSO, FACE6_C[1] + PASSO)  # a do sul
C4 = {}


def put(r):
    C4[r.num] = r
    return r


# (P) a DESCIDA 3→4 (o 1º cruzamento da divisa): o poço VERTICAL da cabine, no fim do corredor que sai de «Todos Contra Mim» para o oeste (a -44).
# A cabine é do motor (DESIGN.md §234); a planta dá o poço: 3,5 × 3,5 m, de -44 a -62.
_sx, _sy = SAIDA_34[1]
POCO34 = (_sx - 3.5, _sy - 1.75, _sx, _sy + 1.75)
put(R4('P', 'Mais Fundo', 'Mais Fundo (a passagem 3→4)', POCO34, ('E', _sy, 'W'), ('N', _sx - 1.75, 'N'), -62.0, -41.0, -44.0, -62.0, ['H', 'I'], kind='passagem'))
# ── a 1ª metade: a nave, para o norte (as ruínas altas, -62 a -72) ──
put(R4('1', 'Pedra Solta', 'Pedra Solta', (39.0, 88.0, 55.0, 106.0), ('S', _sx - 1.75, 'N'), ('W', 92.0, 'W'), -62.0, -55.0, -62.0, -62.0, ['I']))
put(R4('2', 'A Obra Parada', 'A Obra Parada', (19.0, 72.0, 35.0, 94.0), ('E', 92.0, 'W'), ('N', 27.0, 'N'), -63.0, -56.0, -62.0, -63.0, ['I']))
put(R4('3', 'Colunas Deitadas', 'Colunas Deitadas', (14.0, 44.0, 30.0, 66.0), ('S', 27.0, 'N'), ('N', 20.0, 'N'), -64.0, -57.0, -63.0, -64.0, ['I']))
put(R4('4', 'A Nave', 'A Nave', (8.0, 14.0, 24.0, 38.0), ('S', 20.0, 'N'), ('N', 15.5, 'N'), -66.0, -56.0, -64.0, -66.0, ['I']))
# (s5, respiro 1) o ABISMO: a água sai de uma fenda alta e cai 24 m; a ponte é uma coluna tombada; o furo E atravessa o vapor. O rio, no fundo,
# sai para o leste e vira o canal da cidade. O vazio vai de -90 (o rio) a -50 (o teto); a ponte fica a -66
put(R4('5', 'Onde a Água Cai', 'Onde a Água Cai', (8.0, -28.0, 21.5, 2.0), ('S', 15.5, 'N'), ('E', -22.0, 'E'), -90.0, -50.0, -66.0, -66.0, ['I'], hole=HE, kind='respiro'))
put(R4('6', 'Por Cima das Casas', 'Por Cima das Casas', (28.0, -24.0, 44.0, -8.0), ('W', -22.0, 'E'), ('E', -16.0, 'E'), -67.0, -60.0, -66.0, -67.0, ['I']))
put(R4('7', 'O Pátio Partido', 'O Pátio Partido', (48.0, -26.0, 64.0, -8.0), ('W', -16.0, 'E'), ('N', 56.0, 'N'), -68.0, -61.0, -67.0, -68.0, ['I']))
put(R4('8', 'Entulho', 'Entulho', (48.0, -46.0, 64.0, -30.0), ('S', 56.0, 'N'), ('W', -38.0, 'W'), -70.0, -62.0, -68.0, -70.0, ['I']))
put(R4('9', 'A Pedra Mais Velha', 'A Pedra Mais Velha', (18.5, -46.0, 42.0, -30.0), ('E', -38.0, 'W'), ('S', 34.0, 'S'), -72.0, -60.0, -70.0, -72.0, ['I'], hole=HC))
# (s10, respiro 2) A CIDADE DOS ECOS: a praça (o salão alto, com a mesa de lance embaixo do furo F), a rua do canal (o cânion de fachadas, 34 m
# para o sul) e o cais de baixo (onde a água cai para o escuro: o portão do capítulo 5). Entra-se pelo BALCÃO da s9, 20 m acima da praça
CID_PRACA = ((23.0, -26.0, 42.0, 6.0), -92.0, -70.0)
CID_RUA = ((30.0, 6.0, 40.0, 40.0), -92.0, -80.0)
CID_CAIS = ((30.0, 40.0, 40.0, 50.0), -98.0, -84.0)
put(R4('10', 'Os Que Ficaram', 'Os Que Ficaram (a cidade dos ecos)', (23.0, -26.0, 42.0, 50.0), ('N', 34.0, 'S'), ('E', -12.0, 'E'), -98.0, -70.0, -72.0, -92.0, ['J'], hole=HF,
       kind='respiro', parts=[CID_PRACA, CID_RUA, CID_CAIS]))
# ── a 2ª metade: por baixo da 1ª (a cidade e o fundo, -92 a -100) ──
put(R4('11', 'Portas Iguais', 'Portas Iguais', (46.0, -22.0, 60.0, -4.0), ('W', -12.0, 'E'), ('N', 53.0, 'N'), -93.0, -86.0, -92.0, -93.0, ['J']))
put(R4('12', 'Sem Nome', 'Sem Nome (o Arquivo na rocha)', (44.0, -46.0, 62.0, -28.0), ('S', 53.0, 'N'), ('W', -41.0, 'W'), -94.0, -76.0, -93.0, -94.0, ['J']))
put(R4('13', 'Debaixo do Templo', 'Debaixo do Templo', (13.9, -46.0, 38.0, -35.0), ('E', -41.0, 'W'), ('W', -42.0, 'W'), -96.0, -88.0, -94.0, -96.0, ['J'], hole=HB))
put(R4('14', 'Verde', 'Verde', (3.4, -46.0, 10.4, -31.0), ('E', -42.0, 'W'), ('E', -33.0, 'E'), -97.0, -89.0, -96.0, -97.0, ['J'], hole=HA, kind='respiro'))
put(R4('15', 'Embaixo do Rio', 'Embaixo do Rio', (14.0, -26.0, 21.4, -10.0), ('N', 17.5, 'S'), ('S', 17.5, 'S'), -98.0, -92.5, -97.0, -98.0, ['J']))
put(R4('16', 'Céu Pequeno', 'Céu Pequeno', (3.4, -26.0, 12.4, 2.0), ('E', -3.0, 'W'), ('S', 8.0, 'S'), -100.0, -91.0, -98.0, -100.0, ['J'], hole=HD))
put(R4('17', 'Quatro Linhas', 'Quatro Linhas (o altar do Deslizar)', (3.4, 6.0, 20.0, 28.0), ('N', 8.0, 'S'), ('E', 17.0, 'E'), -100.0, -86.0, -100.0, -92.0, ['J'], kind='altar'))
# (E) o ELEVADOR da cidade à Biblioteca (o 2º cruzamento da divisa): o poço VERTICAL, do fim da rua do canal (-92) até um patamar ao lado da
# Biblioteca (-1,5, o chão dela), 90,5 m. A coluna (36,5; 35,5) é a única ao lado da Biblioteca livre de tudo, de cima a baixo
ELEV = (34.75, 33.75, 38.25, 37.25)
ELEV_Y = (-92.0, 1.2)
BIB_Y = -1.5
PORTA_BIB = [(ELEV[2], 35.5), (44.0, 35.5)]  # do patamar, um corredor de 5,75 m até uma porta NOVA na parede oeste do Átrio (o espelho da porta do elevador do cap. 2)

ORDER = ['P', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17']
LINKS4 = list(zip(ORDER, ORDER[1:]))
FACE6 = ['14', '13', '9', '16', '5', '10']  # A, B, C (a fileira do norte, de oeste a leste), D, E, F (a do sul)
NA_ORDEM = ['5', '9', '10', '13', '14', '16']  # os furos na ordem do caminho principal (cada um mais fundo que o anterior)

COR4 = []
for a, b in LINKS4:
    COR4.append(('corredor %s→%s' % (a, b), route(C4[a], C4[b]), C4[a].yout, 1.25, a, b))
VOLTA = ('a volta: do altar (s17) à rua do canal', [C4['17'].door()[0], (CID_RUA[0][0], C4['17'].door()[0][1])], C4['17'].yout, 1.25, '17', '10')
COR4.append(VOLTA)
SAIDA_45 = [(35.0, 50.0), (35.0, 59.0)]  # o portão do capítulo 5: do cais de baixo, para o sul (a água desce para o escuro)

ATALHOS4 = [
    ('O ELEVADOR (a divisa): da rua do canal (s10) à Biblioteca, 90,5 m; é por ele que se volta ao Museu dos Nomes', ELEV),
    ('a volta do altar (s17) à cidade: a porta do altar abre na rua do canal, a 20 m do elevador e a 11 m da praça', (C4['17'].door()[0], (30.0, 17.0))),
    ('a descida 3→4 (a divisa): a cabine sobe e desce nos dois sentidos', POCO34),
    ('a escada das fachadas (dentro da s10): do balcão da s9 até a praça, pelos terraços; depois de descida, sobe-se por ela', ((34.0, -26.0), (34.0, -20.0))),
]
VIEWS4 = [  # o que se vê de onde: de, para, o quê, aba
    ((15.5, -2.0), (15.5, -24.0), 'Onde a Água Cai (s5): da ponte, a cachoeira à esquerda, o rio 24 m abaixo e o feixe do furo atravessando o vapor', 'I'),
    ((40.0, -38.0), (27.0, -38.5), 'A Pedra Mais Velha (s9): da entrada, pelo arco sozinho, a pedra e o braseiro, a 14 m', 'I'),
    ((34.0, -27.0), (30.0, -10.0), 'o balcão da s9: a cidade inteira lá embaixo (a praça a 20 m, a mesa de lance na luz, o cânion indo para o sul)', 'I'),
    ((36.0, -12.0), (33.0, -14.0), 'Por Cima das Casas (s6): por uma laje partida no chão, as janelas acesas da praça, 25 m abaixo', 'I'),
    ((24.0, -14.0), (20.0, -14.0), 'a praça (s10): pelo arco do rio, o fundo do abismo e a luz dele', 'J'),
    ((35.0, 30.0), (33.0, -20.0), 'o elevador (s10): ao chegar, o cânion inteiro, 55 m, e no fim a praça com o fio de luz', 'J'),
    ((53.0, -37.0), (53.0, -44.0), 'Sem Nome (s12): as paredes de nichos subindo 18 m no escuro', 'J'),
]
CINE = [
    ('1', (15.5, -12.0), 'a ponte sobre o abismo, a cachoeira e o feixe', 'I'),
    ('2', (38.0, -38.0), 'a pedra de origem vista pelo arco', 'I'),
    ('3', (34.0, -25.0), 'a cidade vista do balcão', 'I'),
    ('4', (26.0, -17.5), 'a praça: a mesa de lance vazia sob o furo', 'J'),
    ('5', (53.0, -38.0), 'o Arquivo na rocha', 'J'),
    ('6', (8.0, 14.0), 'o altar da virada', 'J'),
]
TIPO = {
    'P': 'passagem (a viagem 3→4; a cabine é do motor)', '1': 'dado · descoberta da Troca (duas coisas trocam de lugar)', '2': 'dado · a suposição a largar (o estado troca junto)',
    '3': 'só língua · trocar duas palavras de uma frase talhada', '4': 'Troca + Peso + Eco · já difícil', '5': 'respiro 1 · o abismo e a cachoeira',
    '6': 'os ecos como peça · a frase muda de dono', '7': 'máquina · as estelas que trocam de marca', '8': 'porta-puzzle · Troca + Fogo', '9': 'a pedra de origem · VOCÊ no lugar de ALGUÉM',
    '10': 'respiro 2 · a cidade dos ecos (o centro)', '11': 'conversa com os ecos (giz) + Troca', '12': 'o Arquivo · só língua (as tábuas) · o encontro', '13': 'máquina · Troca + Peso',
    '14': 'respiro 3 · a gruta dos cristais (C10)', '15': 'os ecos como peça · dois ecos trocados', '16': 'máquina · todas as faces', '17': 'porta-puzzle · a mais difícil · altar',
}

# ══ AS CONFERÊNCIAS ══
problems = []


def warn(*a):
    problems.append(' '.join(str(x) for x in a))


VOLS4 = []
for k, r in C4.items():
    for (pr, y0, y1) in r.parts:
        VOLS4.append(('c4', r.name, pr, y0, y1))
ELEV_VOL = ('c4', 'o elevador da cidade à Biblioteca (o poço)', ELEV, ELEV_Y[0], ELEV_Y[1])
ALL4 = VOLS4 + [ELEV_VOL]
CORS4 = [('c4', n, pts, y, h) for n, pts, y, h, a, b in COR4] + [('c4', 'o patamar do elevador → a porta nova do Átrio', PORTA_BIB, BIB_Y, 1.25)]
# 1) as salas do capítulo 4 contra as dos capítulos 1 a 3 (em 3D) e entre si
OK_PAIRS = {(C4['10'].name, ELEV_VOL[1]), (ELEV_VOL[1], C4['10'].name)}  # (o elevador fica dentro da rua do canal: é a ligação)
for A in ALL4:
    for B in VOLS13:
        if inter(A[2], B[2]) and vinter(A[3], A[4], B[3], B[4]):
            warn('SALAS SE CRUZAM:', A[1], '×', B[1], '(cap. %s)' % B[0][1])
for x in range(len(ALL4)):
    for y in range(x + 1, len(ALL4)):
        A, B = ALL4[x], ALL4[y]
        if A[1] == B[1] or (A[1], B[1]) in OK_PAIRS:
            continue
        if inter(A[2], B[2]) and vinter(A[3], A[4], B[3], B[4]):
            warn('SALAS SE CRUZAM:', A[1], '×', B[1])
# 2) os corredores do capítulo 4: não atravessam sala nem corredor (fora as duas salas dele)
ALLVOLS = VOLS13 + ALL4
ALLCORS = CORS13 + CORS4
for nm, pts, y, half, a, b in COR4 + [('o patamar do elevador → a porta nova do Átrio', PORTA_BIB, BIB_Y, 1.25, None, None)]:
    ends = {C4[k].name for k in (a, b) if k}
    if a is None:
        ends |= {ELEV_VOL[1], 'Biblioteca (Átrio)'}
    for p, q in zip(pts, pts[1:]):
        sr = seg_rect(p, q, half)
        for src, vn, vr, y0, y1 in ALLVOLS:
            if vn in ends:
                continue
            if inter(sr, vr, 0.05) and vinter(y - 0.2, y + COR_H, y0, y1):
                warn('CORREDOR ATRAVESSA:', nm, '×', vn)
        for src, cn, cpts, cy, ch in ALLCORS:
            if cn == nm:
                continue
            if src == 'c4' and cn.startswith('corredor') and nm.startswith('corredor') and set(cn.split(' ')[1].split('→')) & set(nm.split(' ')[1].split('→')):
                continue
            for a_, b_ in zip(cpts, cpts[1:]):
                if inter(sr, seg_rect(a_, b_, ch), 0.05) and vinter(y - 0.2, y + COR_H, cy - 0.2, cy + COR_H):
                    warn('CORREDORES SE CRUZAM:', nm, '×', cn)
                    break
# 3) corredores curtos (menos de 3,2 m) e corredores que voltam para trás
for a, b in LINKS4:
    A, B = C4[a], C4[b]
    (ex_, ey_), (dx_, dy_) = A.door()
    (nx_, ny_), (fx_, fy_) = B.entrance()
    along = (nx_ - ex_) * dx_ + (ny_ - ey_) * dy_
    lat = abs((nx_ - ex_) * dy_ - (ny_ - ey_) * dx_)
    if abs(A.yout - B.yin) > 0.01:
        warn('O CORREDOR %s→%s NÃO É PLANO: sai a %.1f, chega a %.1f' % (a, b, A.yout, B.yin))
    if (dx_, dy_) == (fx_, fy_) and lat < 0.05:
        if along < 3.2 - 0.01:
            warn('CORREDOR CURTO', a, '→', b, round(along, 2))
        continue
    P = route(A, B, raw=True)
    dirs = []
    for p, q in zip(P, P[1:]):
        d = (q[0] - p[0], q[1] - p[1])
        L = math.hypot(*d)
        if L > 0.05:
            dirs.append((round(d[0] / L), round(d[1] / L)))
    if any(u[0] == -v[0] and u[1] == -v[1] for u, v in zip(dirs, dirs[1:])):
        warn('CORREDOR VOLTA PARA TRÁS', a, '→', b)
# 4) no MAPA: salas da mesma aba que encostam (a menos de 1,5 m) e corredores por cima de sala da mesma aba (cada sala pelas PARTES dela)
MAPR = []
for r in C4.values():
    for (pr, y0, y1) in r.parts:
        MAPR.append((r.short, pr, set(r.tabs)))
for x in range(len(MAPR)):
    for y in range(x + 1, len(MAPR)):
        A, B = MAPR[x], MAPR[y]
        if A[0] != B[0] and A[2] & B[2] and inter(A[1], B[1], -1.5):
            warn('NO MAPA, ENCOSTAM (aba %s):' % '/'.join(sorted(A[2] & B[2])), A[0], '×', B[0])
for nm, pts, y, half, a, b in COR4:
    ends = {C4[k].short for k in (a, b) if k}
    for p, q in zip(pts, pts[1:]):
        sr = seg_rect(p, q, half)
        for rn, rr, rt in MAPR:
            if rn in ends or tab_of(y) not in rt:
                continue
            if inter(sr, rr, 0.05):
                warn('NO MAPA, O CORREDOR %s PASSA POR CIMA DE %s' % (nm, rn))
# 5) cada furo: a 1,5 m ou mais das paredes da sala, e o poço dele LIVRE até o céu (nada por cima: sala, corredor, de nenhum capítulo)
for r in C4.values():
    if not r.hole:
        continue
    hx, hy = r.hole
    part = [p for p in r.parts if p[0][0] <= hx <= p[0][2] and p[0][1] <= hy <= p[0][3]]
    if not part:
        warn('O FURO NÃO FICA DENTRO DA SALA', r.short)
        continue
    (x0, y0, x1, y1), _f, ptop = part[0]
    m = min(hx - x0, x1 - hx, hy - y0, y1 - hy)
    if m < 1.5:
        warn('FURO PERTO DA PAREDE', r.short, round(m, 2))
    col = (hx - HOLE_R, hy - HOLE_R, hx + HOLE_R, hy + HOLE_R)
    for src, vn, vr, vy0, vy1 in ALLVOLS:
        if vn == r.name:
            continue
        if inter(col, vr, 0.0) and vy1 > ptop - 0.1:
            warn('O POÇO DO FURO DA', r.short, 'PASSA DENTRO DE', vn)
    for src, cn, cpts, cy, ch in ALLCORS:
        for a_, b_ in zip(cpts, cpts[1:]):
            if inter(col, seg_rect(a_, b_, ch), 0.0) and cy + COR_H > ptop:
                warn('O POÇO DO FURO DA', r.short, 'PASSA DENTRO DO', cn)
                break
# 6) nenhum furo antigo fica embaixo de coisa nova (o capítulo 4 está todo abaixo deles; o poço do elevador sobe até a Biblioteca: confere)
for f, hs in FACES.items():
    for (hx, hy) in hs:
        col = (hx - HOLE_R, hy - HOLE_R, hx + HOLE_R, hy + HOLE_R)
        if inter(col, ELEV, 0.0) or inter(col, seg_rect(PORTA_BIB[0], PORTA_BIB[1], 1.25), 0.0):
            warn('O ELEVADOR TAMPA UM FURO DA FACE', f)
# 7) OS DOIS CRUZAMENTOS DA DIVISA são verticais e cabem de verdade: a coluna do elevador livre de TUDO (caps. 1 a 3) do chão da Biblioteca até a
# cidade, com folga; o poço da descida 3→4 livre abaixo de -44; e NENHUM outro caminho do capítulo 4 sobe acima de -50
free_col = G3['free_col']
_ex, _ey = (ELEV[0] + ELEV[2]) / 2, (ELEV[1] + ELEV[3]) / 2
if not free_col(_ex, _ey, (ELEV[2] - ELEV[0]) / 2 + 0.5):
    warn('O POÇO DO ELEVADOR NÃO CABE (a coluna não está livre, com 0,5 m de rocha em volta)')
for k, r in C4.items():
    if k != 'P' and r.top > -50.0:
        warn('A SALA', r.short, 'SOBE ACIMA DE -50 (só os dois cruzamentos atravessam a divisa)')
for nm, pts, y, half, a, b in COR4:
    if y + COR_H > -50.0:
        warn('O CORREDOR', nm, 'SOBE ACIMA DE -50')


# ══ A PROVA DA FACE 6 (duas fileiras de três: o passo igual, as fileiras paralelas a 2 × o passo, todos os ângulos retos) ══
P6 = [C4[k].hole for k in FACE6]
NORTE, SUL = P6[:3], P6[3:]
PASSOS = [math.dist(NORTE[0], NORTE[1]), math.dist(NORTE[1], NORTE[2]), math.dist(SUL[0], SUL[1]), math.dist(SUL[1], SUL[2])]
ENTRE = [math.dist(NORTE[i], SUL[i]) for i in range(3)]
DIAG = [math.dist(NORTE[0], SUL[2]), math.dist(NORTE[2], SUL[0])]


def ang(a, b, c):
    u = (a[0] - b[0], a[1] - b[1])
    v = (c[0] - b[0], c[1] - b[1])
    return math.degrees(math.acos(max(-1.0, min(1.0, (u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v))))))


ANG6 = [ang(SUL[0], NORTE[0], NORTE[2]), ang(NORTE[0], NORTE[2], SUL[2]), ang(NORTE[2], SUL[2], SUL[0]), ang(SUL[2], SUL[0], NORTE[0])]
RETA = [ang(NORTE[0], NORTE[1], NORTE[2]), ang(SUL[0], SUL[1], SUL[2])]  # os três de cada fileira em linha (180°)
P_MED = sum(PASSOS) / 4
if max(PASSOS) - min(PASSOS) > 0.05 or max(abs(e - 2 * P_MED) for e in ENTRE) > 0.05 or max(abs(a - 90) for a in ANG6) > 0.1 or min(RETA) < 179.9 or abs(DIAG[0] - DIAG[1]) > 0.05:
    warn('A FACE 6: OS SEIS FUROS NÃO SÃO DUAS FILEIRAS DE TRÊS')
OTHER = [(h, f) for f, hs in FACES.items() for h in hs]
bx0, by0 = min(p[0] for p in P6), min(p[1] for p in P6)
bx1, by1 = max(p[0] for p in P6), max(p[1] for p in P6)
inside = [f for (h, f) in OTHER if bx0 - 3 <= h[0] <= bx1 + 3 and by0 - 3 <= h[1] <= by1 + 3]
if inside:
    warn('A FACE 6 TEM FURO DE OUTRA FACE DENTRO:', inside)
SPAC6 = 2 * P_MED  # o tamanho da figura (o lado do quadrado dela): a mesma régua da reserva da planta do capítulo 3
NEAR = min(((math.dist(p, h), f, h, p) for p in P6 for (h, f) in OTHER), key=lambda t: t[0])
if NEAR[0] < 1.3 * SPAC6:
    warn('A FACE 6 FICA PERTO DEMAIS DE OUTRA FACE (%.1f m; a figura tem %.1f m)' % (NEAR[0], SPAC6))
# a ordem: no caminho principal, cada furo sai de um teto mais fundo que o anterior (o céu cada vez menor)
TOPS = []
for k in NA_ORDEM:
    r = C4[k]
    part = [p for p in r.parts if p[0][0] <= r.hole[0] <= p[0][2] and p[0][1] <= r.hole[1] <= p[0][3]][0]
    TOPS.append(part[2])
if any(b >= a for a, b in zip(TOPS, TOPS[1:])):
    warn('OS FUROS NÃO FICAM CADA VEZ MAIS FUNDOS NA ORDEM DO CAMINHO:', TOPS)
if [k for k in ORDER if C4[k].hole] != NA_ORDEM:
    warn('A ORDEM DOS FUROS NO CAMINHO NÃO É A DECLARADA')
# a conta dos 21
FACES[6] = P6
COUNT = {f: len(v) for f, v in FACES.items()}
for f, n in COUNT.items():
    if n != f:
        warn('A FACE %d TEM %d FUROS' % (f, n))
TOTAL = sum(COUNT.values())
if TOTAL != 21:
    warn('A CONTA NÃO FECHA EM 21:', TOTAL)
# a escala do mapa do caderno: a caixa do mundo com o capítulo 4 (deve ser a mesma de hoje)
RECTS13 = [v[2] for v in VOLS13 if not v[1].startswith('a cisterna') and not v[1].startswith('a fenda') and not v[1].startswith('desvio')]
SC_HOJE, BB_HOJE = map_scale(RECTS13)
SC4, BB4 = map_scale(RECTS13 + [v[2] for v in ALL4])
if SC4 < SC_HOJE - 1e-6:
    warn('A ESCALA DO MAPA CAI: %.3f → %.3f px/m' % (SC_HOJE, SC4))
SUPERFICIE = 16.0  # (a altura do chão de fora, em volta do Poço: os poços dos furos sobem até ela)

COR_LEN = [(nm, sum(math.dist(p, q) for p, q in zip(pts, pts[1:]))) for nm, pts, y, half, a, b in COR4]
if any(L > 20.0 for nm, L in COR_LEN):
    warn('CORREDOR LONGO DEMAIS:', [(nm, round(L, 1)) for nm, L in COR_LEN if L > 20.0])

print('── conferências do capítulo 4 ──')
print('\n'.join(problems) if problems else 'nenhum problema: nada se cruza com os capítulos 1 a 3 nem entre si, nenhum corredor atravessa sala nem volta para trás, nada encosta no '
      'mapa, todo poço de furo sobe livre até o céu, os dois cruzamentos são verticais e cabem, e nada mais do capítulo 4 sobe acima de -50')
print('── os dois cruzamentos da divisa ──')
print('  a descida 3→4: o poço em x %.2f a %.2f, y %.2f a %.2f, de %.1f a %.1f m (%.1f m de viagem)' % (POCO34[0], POCO34[2], POCO34[1], POCO34[3], C4['P'].yin, C4['P'].yout, C4['P'].yin - C4['P'].yout))
print('  o elevador da cidade à Biblioteca: o poço em x %.2f a %.2f, y %.2f a %.2f, de %.1f a %.1f m (%.1f m de viagem); coluna livre com %.1f m de lado' %
      (ELEV[0], ELEV[2], ELEV[1], ELEV[3], ELEV_Y[0], BIB_Y, BIB_Y - ELEV_Y[0], max(s / 10 for s in range(35, 80) if free_col(_ex, _ey, s / 20))))
print('── a face 6 (a fileira do norte: s14, s13, s9; a do sul: s16, s5, s10) ──')
for k, p in zip(FACE6, P6):
    print('  s%-3s %-20s furo em (%.2f, %.2f)  aba %s' % (k, C4[k].short, p[0], p[1], '/'.join(C4[k].tabs)))
print('  o passo (de um furo ao vizinho da fileira): ' + ', '.join('%.3f' % s for s in PASSOS) + ' m')
print('  de uma fileira à outra: ' + ', '.join('%.3f' % s for s in ENTRE) + ' m (= 2 × o passo = %.3f)' % (2 * P_MED))
print('  ângulos dos quatro cantos: ' + ', '.join('%.3f°' % a for a in ANG6) + ';  os três de cada fileira em linha: ' + ', '.join('%.3f°' % a for a in RETA))
print('  diagonais: %.3f e %.3f m' % (DIAG[0], DIAG[1]))
print('  outros furos dentro da figura (ou a 3 m dela): %s' % ('nenhum' if not inside else inside))
print('  furo de outra face mais perto: %.1f m (face %d, em (%.1f, %.1f)), %.2f × o tamanho da face 6 (%.1f m)' % (NEAR[0], NEAR[1], NEAR[2][0], NEAR[2][1], NEAR[0] / SPAC6, SPAC6))
print('  na ordem do caminho (s%s): o teto de onde cada poço sai, ' % ', s'.join(NA_ORDEM) + ', '.join('%.0f' % t for t in TOPS) + ' m; o poço tem ' +
      ', '.join('%.0f' % (SUPERFICIE - t) for t in TOPS) + ' m até o céu (os do capítulo 3: 32 a 52 m)')
print('── a conta dos 21 ──')
print('  ' + ' + '.join('%d (face %d)' % (COUNT[f], f) for f in sorted(COUNT)) + ' = %d' % TOTAL)
print('── o mapa do caderno ──')
print('  escala hoje (caps. 1 a 3): %.3f px/m; com o capítulo 4: %.3f px/m (%.0f%%)' % (SC_HOJE, SC4, 100 * SC4 / SC_HOJE))
print('  caixa do mundo (plano): x %.1f a %.1f, y %.1f a %.1f' % (BB4[0], BB4[2], BB4[1], BB4[3]))
print('── corredores do capítulo 4 ──')
for nm, L in COR_LEN:
    print('  %-44s %5.1f m  (%.1f s andando)' % (nm, L, L / 4.2))
print('── as salas ──')
for k in ORDER:
    r = C4[k]
    x0, y0, x1, y1 = r.rect()
    print('  %-3s %-36s %4.1f × %4.1f m  chão %+.1f, entra %+.1f, sai %+.1f, teto %+.1f  aba %-4s %s' % (k, r.name, x1 - x0, y1 - y0, r.floor, r.yin, r.yout, r.top, '/'.join(r.tabs), TIPO[k]))

# ══ A PLANTA DO CAPÍTULO 4 PARA O JOGO (src/scene/planta_cap4.json; o motor da Troca e as salas 1 e 2, DESIGN.md §240) ══
# Como a do capítulo 3: só as salas que JÁ existem no jogo (com `?cap4=1`), cada uma com o giro, a ORIGEM (o ponto 0,0 da sala, no plano), o
# andar, a porta e a entrada (a parede e o ponto nela, nas coordenadas da sala: x à direita de quem entra, z negativo para o fundo) e a altura do
# chão. A caixa de cada sala no jogo tem de cair na caixa desta planta, e a porta e a entrada nos pontos da planta: conferido aqui. As salas do
# capítulo 4 andam para o NORTE (o giro 'N': x do mundo = origem + x, y do mundo = origem + z), com o 0 no meio da parede sul (os blocos SALA de
# docs/cap4/puzzles.md). A s1 entra pelo sul (a cabine: a viagem põe o poço logo atrás da entrada, `engine/viagem.ts`); a s2, pelo leste, 1 m
# acima do chão dela (o patamar e a escada: `entranceY`).
def rot4(d, lx, lz):
    return {'N': (lx, lz), 'E': (-lz, lx), 'S': (-lx, -lz), 'W': (lz, -lx)}[d]


JOGO4 = {  # a sala: (o nome no jogo, o giro, a origem no plano, a caixa local x0 x1 z0 z1, a porta, a entrada)
    '1': ('Pedra Solta', 'N', (47.0, 106.0), (-8.0, 8.0, -18.0, 0.0), ('L', -14.0), ('F', 0.25)),  # (a chegada; a porta oeste do tablado, para a s2)
    '2': ('A Obra Parada', 'N', (27.0, 94.0), (-8.0, 8.0, -22.0, 0.0), ('B', 0.0), ('R', -2.0)),  # (entra-se pelo leste, no pátio; sai-se pelo norte, no átrio)
    '3': ('Colunas Deitadas', 'N', (22.0, 66.0), (-8.0, 8.0, -22.0, 0.0), ('B', -2.0), ('F', 5.0)),  # (§243: entra-se pelo sul, no patamar a +1; sai-se pela porta norte)
    '4': ('A Nave', 'N', (16.0, 38.0), (-8.0, 8.0, -24.0, 0.0), ('B', -0.5), ('F', 4.0)),  # (§243: entra-se pelo sul, no patamar a +2; sai-se pela porta norte, no chão)
    # (§249: o respiro do abismo; entra-se pelo sul, na borda de cá, a -66; sai-se pela parede leste, na borda de lá, para a s6. O y 0 da sala é a
    # PONTE (-66, `YJOGO`), não o rio: o abismo desce 24 m abaixo do 0 e o teto fica 16 m acima)
    '5': ('Onde a Água Cai', 'N', (14.75, 2.0), (-6.75, 6.75, -30.0, 0.0), ('R', -24.0), ('F', 0.75)),
    # (§250: a oficina por cima das casas; entra-se pelo OESTE, num patamar a +1 (-66), vindo da s5; sai-se pela porta leste, no chão (-67), para a s7)
    '6': ('Por Cima das Casas', 'N', (36.0, -8.0), (-8.0, 8.0, -16.0, 0.0), ('R', -8.0), ('L', -14.0)),
    # (§252: o pátio partido; entra-se pelo OESTE, no pátio de cima a +1 (-67), vindo da s6 (a q21 no corredor); sai-se pela passagem norte, no chão
    # que caiu (-68), para a s8)
    '7': ('O Pátio Partido', 'N', (56.0, -8.0), (-8.0, 8.0, -18.0, 0.0), ('B', 0.0), ('L', -8.0)),
    # (§252: o entulho; entra-se pelo SUL, num patamar a +2 (-68), vindo da s7; sai-se pela porta oeste, no chão (-70), para a s9, que se entra pelo leste)
    '8': ('Entulho', 'N', (56.0, -30.0), (-8.0, 8.0, -16.0, 0.0), ('L', -8.0), ('F', 0.0)),
    # (§254: a pedra mais velha; entra-se pelo LESTE, num patamar a +2 (-70), vindo da s8; sai-se pela porta do balcão, na parede SUL (a da frente:
    # 'F'), no chão (-72), para o balcão da s10)
    '9': ('A Pedra Mais Velha', 'N', (30.25, -30.0), (-11.75, 11.75, -16.0, 0.0), ('F', 3.75), ('R', -8.0)),
    # (§254: a cidade; entra-se pelo BALCÃO, no alto da parede NORTE da praça (a do fundo: 'B'), a +20 (-72), vindo da s9; sai-se pela parede leste
    # da praça, no chão (-92), para a s11. A caixa é a da sala inteira (a praça, a rua do canal e o cais); o 0 é o chão da praça, não o do cais)
    '10': ('Os Que Ficaram', 'N', (32.5, 50.0), (-9.5, 9.5, -76.0, 0.0), ('R', -62.0), ('B', 1.5)),
    # (portas iguais; entra-se pelo OESTE, num patamar a +1 (-92), vindo da praça da s10; sai-se pela porta norte, no chão da rua (-93), para a s12)
    '11': ('Portas Iguais', 'N', (53.0, -4.0), (-7.0, 7.0, -18.0, 0.0), ('B', 0.0), ('L', -8.0)),
    # (sem nome; entra-se pelo SUL, num patamar a +1 (-93), vindo da s11; sai-se pela porta oeste, no chão (-94), para a s13)
    '12': ('Sem Nome', 'N', (53.0, -28.0), (-9.0, 9.0, -18.0, 0.0), ('L', -13.0), ('F', 0.0)),
    # (debaixo do templo; entra-se pelo LESTE, no banco das fundações a +2 (-94), vindo da s12; sai-se pela porta oeste, no chão do vestíbulo (-96), para a
    # s14. O furo 4 (B) fica no vestíbulo, atrás do muro)
    '13': ('Debaixo do Templo', 'N', (25.95, -35.0), (-12.05, 12.05, -11.0, 0.0), ('L', -7.0), ('R', -6.0)),
    # (verde; entra-se pelo LESTE, num patamar a +1 (-96), vindo da s13; sai-se pela mesma parede, no chão (-97), para a s15. O furo 5 (A) no meio)
    '14': ('Verde', 'N', (6.9, -31.0), (-3.5, 3.5, -15.0, 0.0), ('R', -2.0), ('R', -11.0)),
    # (embaixo do rio; entra-se pelo NORTE, num patamar a +1 (-97), vindo da s14; sai-se pelo sul, no chão (-98), para a s16)
    '15': ('Embaixo do Rio', 'N', (17.7, -10.0), (-3.7, 3.7, -16.0, 0.0), ('F', -0.2), ('B', -0.2)),
    # (céu pequeno; entra-se pelo LESTE, num patamar a +2 (-98), vindo da s15; sai-se pelo sul, no chão (-100), para a s17. O furo 6 (D), o último)
    '16': ('Céu Pequeno', 'N', (7.9, 2.0), (-4.5, 4.5, -28.0, 0.0), ('F', 0.1), ('R', -5.0)),
    # (quatro linhas; entra-se pelo NORTE, no salão de baixo (-100), vindo da s16; sai-se pela porta leste do ALTO (-92), depois do altar, para a rua do
    # canal da s10 (a volta: `links`, 'altar-rua'). O 0 da sala é o alto da escada, não o salão)
    '17': ('Quatro Linhas', 'N', (11.7, 28.0), (-8.3, 8.3, -22.0, 0.0), ('R', -11.0), ('B', -3.7)),
}
YJOGO = {'5': -66.0, '10': -92.0, '17': -92.0}  # (a altura do 0 da sala no jogo, quando não é o chão mais baixo dela: o abismo da s5 tem o chão no rio, 24 m abaixo da ponte; a s10, o cais 6 m abaixo da praça)
for k, (nm, d, (ox, oy), (lx0, lx1, lz0, lz1), (es, ea), (ns, na)) in JOGO4.items():
    r = C4[k]
    P = lambda lx, lz: (ox + rot4(d, lx, lz)[0], oy + rot4(d, lx, lz)[1])
    pts = [P(lx0, lz0), P(lx1, lz1)]
    rect = (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
    if any(abs(a - b) > 0.01 for a, b in zip(rect, r.rect())):
        warn('A SALA %s NO JOGO NÃO CAI NA CAIXA DA PLANTA: %s × %s' % (k, rect, r.rect()))
    door = {'B': (ea, lz0), 'L': (lx0, ea), 'R': (lx1, ea), 'F': (ea, lz1)}[es]
    ent = {'F': (na, lz1), 'L': (lx0, na), 'R': (lx1, na), 'B': (na, lz0)}[ns]
    if math.dist(P(*door), r.door()[0]) > 0.01 or math.dist(P(*ent), r.entrance()[0]) > 0.01:
        warn('A PORTA OU A ENTRADA DA SALA %s NO JOGO NÃO BATE COM A PLANTA: %s %s × %s %s' % (k, P(*door), P(*ent), r.door()[0], r.entrance()[0]))
JS4 = os.path.join(HERE, '..', '..', 'src', 'scene', 'planta_cap4.json')
with open(JS4, 'w') as fh:
    import json
    json.dump({'_': 'gerado por tools/planta/planta_cap4.py (não edite à mão)',
               'salas': [{'n': nm, 'd': d, 'x': ox, 'z': oy, 'andar': tab_of(YJOGO.get(k, C4[k].yin)), 'saida': [es, ea], 'entrada': [ns, na], 'y': YJOGO.get(k, C4[k].floor)}
                         for k, (nm, d, (ox, oy), _b, (es, ea), (ns, na)) in JOGO4.items()]}, fh, ensure_ascii=False, indent=1)
print('── no jogo (src/scene/planta_cap4.json, só com ?cap4=1) ──')
print('  ' + ', '.join('s%s %s' % (k, v[0]) for k, v in JOGO4.items()) + (' (caixas, portas e entradas batem com a planta)' if not problems else ''))

if ONLY_CHECK or not OUT:
    sys.exit(1 if problems else 0)

# ══ O DESENHO ══
from PIL import Image, ImageDraw, ImageFont


def font(sz, bold=False):
    for p in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if bold else []) + ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/TTF/DejaVuSans.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


WX0, WY0, WX1, WY1 = 0.0, -50.0, 106.0, 150.0  # o mundo inteiro em cada quadro (o capítulo 4 corre de sul a norte por baixo da metade oeste)
K = 6.0
PW, PH = int((WX1 - WX0) * K), int((WY1 - WY0) * K)
GAP = 30
TOP = 170
PANELS = ['A', 'I', 'J']
PANEL_NAME = {'A': 'VISTO DE CIMA', 'I': 'AS RUÍNAS ALTAS', 'J': 'A CIDADE E O FUNDO'}
PANEL_SUB = {'A': 'os capítulos 1 a 3 (em pardo), o capítulo 4 por baixo (em azul claro), os 21 furos e os dois cruzamentos',
             'I': 'de -50 a -84 m: a descida 3→4, a nave para o norte, o abismo, a pedra mais velha (a 1ª metade)',
             'J': 'abaixo de -84 m: a cidade dos ecos, o elevador, o Arquivo, as três luzes que faltam, o altar (a 2ª metade)'}
PROF_H = 430
SEC_H = 520
CAD_H = 620 if SHOW_FACES else 0
W = len(PANELS) * PW + (len(PANELS) + 1) * GAP
H = TOP + PH + PROF_H + SEC_H + CAD_H + 250
im = Image.new('RGB', (W, H), (240, 231, 207))
g = ImageDraw.Draw(im)
INK = (52, 40, 28)
PARDO = (226, 212, 184)
PARDO_L = (196, 180, 150)
FILL = {'I': (214, 224, 242), 'J': (196, 208, 236)}
VAZIO = (52, 62, 88)
ROUTE = (176, 52, 32)
VERDE = (30, 120, 70)
AZUL = (40, 90, 200)
COL_F = {1: (200, 140, 20), 2: (200, 140, 20), 3: (200, 140, 20), 4: (190, 60, 20), 5: (40, 90, 200), 6: (20, 130, 110)}
F_T, F_H, F_N, F_S, F_L, F_XS = font(34, True), font(22, True), font(20, True), font(13), font(15), font(11)


def T(pi, x, y):
    return (GAP + pi * (PW + GAP) + (x - WX0) * K, TOP + (y - WY0) * K)


def box(pi, r, **kw):
    g.rectangle([T(pi, r[0], r[1]), T(pi, r[2], r[3])], **kw)


def dashed(pts, fill, width, dash=10):
    for p, q in zip(pts, pts[1:]):
        L = math.dist(p, q)
        n = max(1, int(L / dash))
        for i in range(0, n, 2):
            a = (p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)
            b = (p[0] + (q[0] - p[0]) * min(n, i + 1) / n, p[1] + (q[1] - p[1]) * min(n, i + 1) / n)
            g.line([a, b], fill=fill, width=width)


def arrow_mid(pi, pts, col):
    best = max(zip(pts, pts[1:]), key=lambda s: math.dist(s[0], s[1]))
    (ax, ay), (bx, by) = T(pi, *best[0]), T(pi, *best[1])
    mx, my = (ax + bx) / 2, (ay + by) / 2
    L = math.hypot(bx - ax, by - ay) or 1
    ux, uy = (bx - ax) / L, (by - ay) / L
    g.polygon([(mx + ux * 9, my + uy * 9), (mx - ux * 6 - uy * 6, my - uy * 6 + ux * 6), (mx - ux * 6 + uy * 6, my - uy * 6 - ux * 6)], fill=col)


def ring(pi, p, col, filled, rr=HOLE_R * K + 3):
    x, y = T(pi, *p)
    g.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 250, 225) if filled else None, outline=col, width=4)


g.text((GAP, 22), 'SENTENÇA · a planta do capítulo 4 · Troca · «O Nome» (PROPOSTA)', fill=INK, font=F_T)
g.text((GAP, 70), 'A nave, as seis luzes e o cânion: 18 m abaixo do capítulo 3, o templo antigo corre para o norte por baixo da metade oeste do mundo, até o único canto sem nada em cima. '
       'Norte para cima; 1 quadrado = 10 m.', fill=INK, font=F_L)
g.text((GAP, 96), 'Só dois caminhos cruzam a divisa das duas metades (em verde grosso): a descida 3→4 (P) e o elevador da cidade dos ecos à Biblioteca (E). Os dois são verticais.',
       fill=INK, font=F_L)
for pi, pn in enumerate(PANELS):
    g.text((GAP + pi * (PW + GAP), TOP - 52), PANEL_NAME[pn], fill=INK, font=F_H)
    g.text((GAP + pi * (PW + GAP), TOP - 24), PANEL_SUB[pn], fill=INK, font=F_XS)
    box(pi, (WX0, WY0, WX1, WY1), fill=(246, 239, 220), outline=INK, width=2)
    for gx in range(0, 107, 10):
        g.line([T(pi, gx, WY0), T(pi, gx, WY1)], fill=(228, 218, 196), width=1)
    for gy in range(-50, 151, 10):
        g.line([T(pi, WX0, gy), T(pi, WX1, gy)], fill=(228, 218, 196), width=1)
    # os capítulos 1 a 3, em pardo (no quadro de cima, cheios; nos de baixo, só o contorno: estão MUITO acima)
    for src, vn, vr, y0, y1 in VOLS13:
        if vn.startswith('a cisterna') or vn.startswith('a fenda'):
            continue
        if pn == 'A':
            box(pi, vr, fill=PARDO, outline=PARDO_L, width=1)
        else:
            box(pi, vr, outline=(226, 214, 190), width=1)
    if pn == 'A':
        for src, cn, cpts, cy, ch in CORS13:
            g.line([T(pi, *p) for p in cpts], fill=PARDO_L, width=3)
        # o capítulo 4 por baixo: só o contorno das partes
        for r in C4.values():
            for (pr, y0, y1) in r.parts:
                box(pi, pr, outline=(120, 150, 210), width=2)
        for f, hs in FACES.items():
            for h in hs:
                ring(pi, h, COL_F[f], True)
        x, y = T(pi, 60.0, 46.0)
        g.text((x, y), 'a Biblioteca', fill=(120, 96, 60), font=F_S)
        x, y = T(pi, 60.0, 116.0)
        g.text((x, y), 'Todos Contra Mim (s17 do cap. 3)', fill=(120, 96, 60), font=F_XS)
    else:
        for r in C4.values():
            if pn not in r.tabs:
                continue
            for (pr, y0, y1) in r.parts:
                vazio = r.num == '5'
                box(pi, pr, fill=VAZIO if vazio else FILL[pn], outline=INK, width=3 if r.kind in ('respiro', 'altar') else 2)
        # o abismo, visto de baixo (o rio passa; a sala é da aba de cima)
        if pn == 'J':
            box(pi, C4['5'].rect(), outline=(120, 140, 190), width=1)
            x, y = T(pi, 9.0, -27.0)
            g.text((x, y), '(o abismo, em cima)', fill=(110, 130, 180), font=F_XS)
            # o rio e o canal
            g.line([T(pi, 21.4, -14.0), T(pi, 23.0, -14.0), T(pi, 33.0, -8.0), T(pi, 33.0, 6.0), T(pi, 33.0, 48.0)], fill=(70, 130, 200), width=5)
            box(pi, ELEV, fill=(190, 230, 200), outline=VERDE, width=4)
            x, y = T(pi, ELEV[2] + 1.0, ELEV[1] - 0.5)
            g.text((x, y), 'E  o elevador\n(sobe 90,5 m até\na Biblioteca)', fill=VERDE, font=F_S)
            g.line([T(pi, *SAIDA_45[0]), T(pi, *SAIDA_45[1])], fill=ROUTE, width=5)
            x, y = T(pi, SAIDA_45[1][0] - 7, SAIDA_45[1][1] + 1.5)
            g.text((x, y), '→ o capítulo 5\n(a água desce)', fill=ROUTE, font=F_S)
        if pn == 'I':
            g.line([T(pi, *SAIDA_34[0]), T(pi, *SAIDA_34[1])], fill=VERDE, width=6)
            x, y = T(pi, SAIDA_34[0][0] + 1, SAIDA_34[0][1] - 3.5)
            g.text((x, y), 'do capítulo 3 (a -44)', fill=VERDE, font=F_S)
            box(pi, POCO34, outline=VERDE, width=4)
        for nm, pts, y, half, a, b in COR4:
            if tab_of(y) != pn:
                continue
            g.line([T(pi, *p) for p in pts], fill=(222, 196, 152), width=int(2 * half * K))
            g.line([T(pi, *p) for p in pts], fill=VERDE if nm.startswith('a volta') else ROUTE, width=3)
            arrow_mid(pi, pts, VERDE if nm.startswith('a volta') else ROUTE)
        # os furos: cheio = a sala do furo está nesta aba; anel = o poço dele passando
        for k in FACE6:
            r = C4[k]
            mine = pn in r.tabs
            if mine or pn == 'I':
                ring(pi, r.hole, COL_F[6], mine)
        for a_, b_, txt, tb in VIEWS4:
            if tb == pn:
                dashed([T(pi, *a_), T(pi, *b_)], AZUL, 2, 7)
        for num, p, txt, tb in CINE:
            if tb == pn:
                x, y = T(pi, *p)
                g.ellipse([x - 11, y - 11, x + 11, y + 11], fill=(250, 200, 40), outline=INK, width=2)
                g.text((x, y), num, fill=INK, font=F_S, anchor='mm')
        for r in C4.values():
            if pn not in r.tabs:
                continue
            x0, y0, x1, y1 = r.parts[0][0]
            x, y = T(pi, x0 + 0.6, y0 + 0.5)
            escuro = r.num == '5'
            g.text((x, y), r.num, fill=(240, 240, 250) if escuro else INK, font=F_N)
            wtxt = r.short + (' ●' if r.hole else '')
            words, line, lines = wtxt.split(' '), '', []
            maxc = max(8, int((x1 - x0) * K / 7.4))
            for w_ in words:
                if len(line) + len(w_) + 1 > maxc and line:
                    lines.append(line)
                    line = w_
                else:
                    line = (line + ' ' + w_).strip()
            lines.append(line)
            for i, ln in enumerate(lines):
                g.text((x, y + 24 + i * 14), ln, fill=(220, 226, 244) if escuro else INK, font=F_XS)
            g.text((x, y + 24 + len(lines) * 14), '%+.0f m' % (r.yin if r.num in ('5', '10') else r.floor), fill=(200, 210, 240) if escuro else (110, 90, 60), font=F_XS)
    # os dois cruzamentos, em todos os quadros
    if pn == 'A':
        box(pi, POCO34, fill=(190, 230, 200), outline=VERDE, width=4)
        x, y = T(pi, POCO34[0] - 9.0, POCO34[3] + 1.0)
        g.text((x, y), 'P  a descida 3→4\n(desce 18 m)', fill=VERDE, font=F_S)
        box(pi, ELEV, fill=(190, 230, 200), outline=VERDE, width=4)
        g.line([T(pi, *PORTA_BIB[0]), T(pi, *PORTA_BIB[1])], fill=VERDE, width=6)
        x, y = T(pi, ELEV[0] - 13.5, ELEV[1] - 1.0)
        g.text((x, y), 'E  o elevador\n(desce 90,5 m\naté a cidade)', fill=VERDE, font=F_S)
        dashed([T(pi, *p) for p in P6[:3]] + [T(pi, *P6[5]), T(pi, *P6[3]), T(pi, *P6[0])], COL_F[6], 2, 7) if SHOW_FACES else None
        x, y = T(pi, 2.0, -49.0)
        g.text((x, y), 'a face 6: seis poços a 10,5 m', fill=COL_F[6], font=F_S)

# ══ O TRAJETO EM CORTE (a altura do chão, sala por sala) ══
py0 = TOP + PH + 60
g.text((GAP, py0 - 34), 'O TRAJETO EM CORTE', fill=INK, font=F_H)
g.text((GAP + 290, py0 - 30), 'a altura de cada sala na ordem do caminho (o risco é por onde se anda; a faixa, do chão mais baixo ao teto). O ponto verde é o furo, com o poço subindo até o céu.', fill=INK, font=F_L)
YMIN, YMAX = -104.0, -38.0
PX0, PX1 = GAP + 70, W - GAP - 20
PHH = PROF_H - 110


def GYp(y):
    return py0 + (YMAX - y) / (YMAX - YMIN) * PHH


for yy in range(-100, -39, 10):
    g.line([(PX0, GYp(yy)), (PX1, GYp(yy))], fill=(214, 202, 176), width=1)
    g.text((PX0 - 8, GYp(yy)), '%d' % yy, fill=INK, font=F_S, anchor='rm')
g.line([(PX0, GYp(-84)), (PX1, GYp(-84))], fill=(150, 130, 100), width=2)
g.text((PX1 - 4, GYp(-84) - 16), 'acima: as ruínas altas · abaixo: a cidade e o fundo', fill=(120, 100, 70), font=F_S, anchor='rm')
g.line([(PX0, GYp(-46)), (PX1, GYp(-46))], fill=(170, 60, 40), width=1)
g.text((PX0 + 4, GYp(-46) - 16), 'o ponto mais fundo do capítulo 3 (-46)', fill=(170, 60, 40), font=F_S)
n = len(ORDER)
cw = (PX1 - PX0) / n
prev = None
for i, k in enumerate(ORDER):
    r = C4[k]
    xa, xb = PX0 + i * cw + 8, PX0 + (i + 1) * cw - 8
    g.rectangle([xa, GYp(min(r.top, YMAX)), xb, GYp(r.floor)], fill=VAZIO if k == '5' else FILL[r.tabs[-1]] if r.tabs[-1] in FILL else FILL['I'], outline=INK, width=1)
    g.line([(xa, GYp(r.yin)), (xb, GYp(r.yout))], fill=ROUTE, width=4)
    if prev is not None:
        g.line([prev, (xa, GYp(r.yin))], fill=ROUTE, width=2)
    prev = (xb, GYp(r.yout))
    g.text(((xa + xb) / 2, GYp(r.floor) + 6), k, fill=INK, font=F_N, anchor='ma')
    g.text(((xa + xb) / 2, GYp(r.floor) + 30), r.short, fill=INK, font=F_XS, anchor='ma')
    if r.hole:
        part = [p for p in r.parts if p[0][0] <= r.hole[0] <= p[0][2] and p[0][1] <= r.hole[1] <= p[0][3]][0]
        xm = (xa + xb) / 2
        g.line([(xm, GYp(part[2])), (xm, GYp(YMAX))], fill=COL_F[6], width=3)
        g.ellipse([xm - 6, GYp(part[2]) - 6, xm + 6, GYp(part[2]) + 6], fill=COL_F[6])
        g.text((xm + 8, GYp(YMAX) + 4), '%.0f m\naté o céu' % (SUPERFICIE - part[2]), fill=COL_F[6], font=F_XS)

# ══ O CORTE NORTE-SUL (x = o elevador e a descida, projetados): o que fica em cima de quê, e os dois cruzamentos ══
sy0 = TOP + PH + PROF_H + 70
g.text((GAP, sy0 - 40), 'CORTE NORTE-SUL', fill=INK, font=F_H)
g.text((GAP + 250, sy0 - 36), 'visto do leste, as salas projetadas: os capítulos 1 a 3 em pardo, o 4 em azul; em verde, os dois únicos cruzamentos da divisa; os riscos finos são os seis poços da face 6.', fill=INK, font=F_L)
SX0, SX1 = GAP + 70, W - GAP - 20
SYMIN, SYMAX = -104.0, 22.0
SHH = SEC_H - 120


def CXs(y):  # o norte à esquerda
    return SX0 + (y - WY0) / (WY1 - WY0) * (SX1 - SX0)


def CYs(h):
    return sy0 + (SYMAX - h) / (SYMAX - SYMIN) * SHH


for hh in range(-100, 21, 20):
    g.line([(SX0, CYs(hh)), (SX1, CYs(hh))], fill=(214, 202, 176), width=1)
    g.text((SX0 - 8, CYs(hh)), '%d' % hh, fill=INK, font=F_S, anchor='rm')
g.line([(SX0, CYs(SUPERFICIE)), (SX1, CYs(SUPERFICIE))], fill=(120, 150, 110), width=2)
g.text((SX1 - 4, CYs(SUPERFICIE) - 16), 'o chão de fora (o céu em cima)', fill=(90, 120, 80), font=F_S, anchor='rm')
for src, vn, vr, y0, y1 in VOLS13:
    if vn.startswith('a cisterna') or vn.startswith('desvio'):
        continue
    g.rectangle([CXs(vr[1]), CYs(y1), CXs(vr[3]), CYs(y0)], fill=PARDO if not vn.startswith('a fenda') else None, outline=PARDO_L, width=1)
for r in C4.values():
    for (pr, y0, y1) in r.parts:
        g.rectangle([CXs(pr[1]), CYs(y1), CXs(pr[3]), CYs(y0)], fill=VAZIO if r.num == '5' else FILL[r.tabs[-1]] if r.tabs[-1] in FILL else FILL['I'], outline=INK, width=1)
    x0, y0, x1, y1 = r.parts[0][0]
    g.text(((CXs(y0) + CXs(y1)) / 2, CYs(r.parts[0][1]) - 16), r.num, fill=(240, 240, 250) if r.num == '5' else INK, font=F_S, anchor='ma')
g.rectangle([CXs(ELEV[1]), CYs(ELEV_Y[1]), CXs(ELEV[3]), CYs(ELEV_Y[0])], fill=(190, 230, 200), outline=VERDE, width=3)
g.text((CXs(ELEV[3]) + 6, CYs(-45)), 'E  o elevador:\n90,5 m, da cidade\nà Biblioteca', fill=VERDE, font=F_S)
g.rectangle([CXs(POCO34[1]), CYs(-41), CXs(POCO34[3]), CYs(-62)], fill=(190, 230, 200), outline=VERDE, width=3)
g.text((CXs(POCO34[3]) + 6, CYs(-50)), 'P  a descida 3→4:\n18 m', fill=VERDE, font=F_S)
for k in FACE6:
    r = C4[k]
    part = [p for p in r.parts if p[0][0] <= r.hole[0] <= p[0][2] and p[0][1] <= r.hole[1] <= p[0][3]][0]
    off = {'14': -4, '13': 0, '9': 4, '16': -4, '5': 0, '10': 4}[k]
    g.line([(CXs(r.hole[1]) + off, CYs(part[2])), (CXs(r.hole[1]) + off, CYs(SUPERFICIE))], fill=COL_F[6], width=2)
g.text((CXs(-28.0), CYs(SUPERFICIE) - 34), 'os seis poços da face 6', fill=COL_F[6], font=F_S, anchor='ma')
g.text((SX0, sy0 + SHH + 8), '← norte', fill=INK, font=F_S)
g.text((SX1, sy0 + SHH + 8), 'sul →', fill=INK, font=F_S, anchor='ra')
x_b = (CXs(34.0) + CXs(62.0)) / 2
g.text((x_b, CYs(17.5)), 'a Biblioteca', fill=(110, 86, 50), font=F_S, anchor='ma')

# ══ O MAPA DO CADERNO (só na versão com as faces): deitado como no caderno (o norte para a direita), na escala dele, com os 21 furos ══
yb = TOP + PH + PROF_H + SEC_H + 30
if SHOW_FACES:
    g.text((GAP, yb), 'O MAPA DO CADERNO', fill=INK, font=F_H)
    g.text((GAP + 290, yb + 4), 'deitado como no caderno (o norte para a direita), 4× a escala dele (%.3f px/m): as salas dos capítulos 1 a 4 e os 21 furos' % SC4, fill=INK, font=F_L)
    KC = SC4 * 4.0
    u0, v0 = -BB4[3], BB4[0]
    mw, mh = (BB4[3] - BB4[1]) * KC, (BB4[2] - BB4[0]) * KC
    mx0, my0 = GAP + 40, yb + 50

    def CM(x, y):
        return (mx0 + (-y - u0) * KC, my0 + (x - v0) * KC)

    g.rectangle([mx0 - 10, my0 - 10, mx0 + mw + 10, my0 + mh + 10], fill=(244, 236, 214), outline=(150, 130, 100), width=2)
    for src, vn, vr, y0, y1 in VOLS13:
        if vn.startswith('a cisterna') or vn.startswith('a fenda'):
            continue
        g.rectangle([CM(vr[0], vr[3]), CM(vr[2], vr[1])], outline=(206, 192, 166), width=1)
    for r in C4.values():
        for (pr, y0, y1) in r.parts:
            g.rectangle([CM(pr[0], pr[3]), CM(pr[2], pr[1])], outline=(150, 166, 200), width=1)
    for f, hs in FACES.items():
        for p in hs:
            x, y = CM(*p)
            rr = 1.5 * KC
            g.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 250, 225), outline=COL_F[f], width=3)
    dashed([CM(*p) for p in FACES[2]], COL_F[2], 2, 6)
    dashed([CM(*p) for p in sorted(FACES[3])], COL_F[3], 2, 6)
    dashed([CM(*p) for p in FACES[4] + [FACES[4][0]]], COL_F[4], 3, 7)
    dashed([CM(*p) for p in FACES[5][:4] + [FACES[5][0]]], COL_F[5], 3, 7)
    dashed([CM(*p) for p in [P6[0], P6[2], P6[5], P6[3], P6[0]]], COL_F[6], 3, 7)
    for f, p, dx, dy in [(1, FACES[1][0], -10, 14), (2, FACES[2][0], -30, -40), (3, sorted(FACES[3])[1], 10, -36), (4, (68.0, -28.0), -30, -38), (5, FACES[5][4], -70, -46), (6, FACE6_C, -8, -70)]:
        x, y = CM(*p)
        g.text((x + dx, y + dy), str(f), fill=COL_F[f], font=font(30, True))
    tx = mx0 + mw + 30
    for i, ln in enumerate(['← sul            norte →', '', 'Como o jogador vê: no caderno, o mapa fica deitado, o norte para a direita.',
                            'O 1 e o 2 à esquerda, em cima; o 3 na diagonal do meio; o 4 à direita (o norte);',
                            'o 5 à esquerda, embaixo; e o 6, o último, no canto de cima à direita (o noroeste',
                            'do mundo), ao lado do 4: seis furos a 10,5 m, o único canto sem nada em cima.',
                            'Os números e as linhas não aparecem no jogo: só os furos. Com o 6, os 21 pontos',
                            'do dado estão no mapa. Ninguém diz nada.']):
        g.text((tx, my0 + i * 26), ln, fill=INK, font=F_L)

# a legenda
ly = TOP + PH + PROF_H + SEC_H + CAD_H + 40
items = [(PARDO, 'capítulos 1 a 3'), (FILL['I'], 'cap. 4, as ruínas altas'), (FILL['J'], 'cap. 4, a cidade e o fundo'), (VAZIO, 'o abismo (o vazio)'),
         ((190, 230, 200), 'os dois cruzamentos da divisa'), ((222, 196, 152), 'corredor; em vermelho o TRAJETO'), ((250, 200, 40), 'momento de parar e olhar')]
x = GAP
for col, t in items:
    g.rectangle([x, ly, x + 30, ly + 22], fill=col, outline=INK, width=2)
    g.text((x + 40, ly + 2), t, fill=INK, font=F_L)
    x += 70 + int(g.textlength(t, font=F_L))
g.text((GAP, ly + 40), 'Furos (●): cheio = a sala do furo está nesta aba; anel = o poço dele passando (vai até o céu). Verde-azulado = a face 6 (este capítulo); azul = a 5; vermelho = a 4; '
       'dourado = 1 a 3. Azul pontilhado: o que se vê de onde.', fill=INK, font=F_L)
g.text((GAP, ly + 68), 'O caminho: o fim do capítulo 3 → P (a cabine desce 18 m) → 1, 2, 3, 4: a nave do templo, para o norte → 5 o abismo e a cachoeira (a ponte) → 6, 7, 8 por cima das casas, '
       'para o leste e o norte → 9 a pedra mais velha → o balcão →', fill=INK, font=F_L)
g.text((GAP, ly + 96), '10 a cidade dos ecos (a praça sob o furo, o cânion com o canal, o elevador para a Biblioteca) → 11 → 12 o Arquivo → 13, 14 pelo norte, por baixo da 9 → 15 embaixo do rio → 16 → '
       '17 o altar → de volta à cidade (o portão do capítulo 5 fica no cais de baixo).', fill=INK, font=F_L)
im.save(OUT)
print('ok', W, H, OUT)
