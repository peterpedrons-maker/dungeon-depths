# A PLANTA DO CAPÍTULO 3 · Eco · «As Testemunhas» (PROPOSTA do `cenografo` para o Pedro aprovar; docs/cap3/planta.md).
# (Os nomes das salas são os da voz dela, aprovados pelo Pedro em 12/12: docs/NOMES_SALAS.md. O 2º campo é o rótulo curto do desenho.)
# Lê as plantas dos capítulos 1 e 2 como estão (tools/planta/planta_cap2.py, sem regravar src/scene/planta_cap2.json), põe as 17 salas do
# capítulo 3 e a descida 2→3 EMBAIXO do mundo (de -16 a -46 m, sem passar da caixa do mapa de hoje: a escala do caderno não muda), confere tudo em
# 3D (salas que se cruzam, corredores que atravessam salas ou voltam para trás, salas que encostam no mapa, o poço de cada furo livre até o céu,
# nenhum furo antigo tampado) e PROVA a face 5 (o quadrado com o ponto no meio) e a conta dos 21. Não grava nada do jogo (nenhum json).
# Uso: python3 tools/planta/planta_cap3.py --checar                              (só as conferências e a prova)
#      python3 tools/planta/planta_cap3.py docs/cap3/planta_cap3.png             (o desenho, sem as faces)
#      python3 tools/planta/planta_cap3.py docs/cap3/planta_cap3_faces.png faces (com as faces e o mapa do caderno, deitado como no caderno)
# (precisa do Pillow: se o python3 do sistema não tiver, /usr/bin/python3)
import sys, os, math, io, contextlib, builtins

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY_CHECK = '--checar' in sys.argv
OUT = ARGS[0] if ARGS else None
SHOW_FACES = len(ARGS) > 1 and ARGS[1] == 'faces'

# ══ OS CAPÍTULOS 1 E 2, como estão (a planta do capítulo 2 roda inteira, calada; o que ela gravaria vai para o nada) ══
_P2 = os.path.join(HERE, 'planta_cap2.py')
_open = builtins.open


def _ro_open(f, mode='r', *a, **k):
    return _open(os.devnull, 'w') if ('w' in mode or 'a' in mode) else _open(f, mode, *a, **k)


sys.path.insert(0, HERE)
_argv = sys.argv
sys.argv = ['planta_cap2.py', '--checar']
G2 = {'__file__': _P2, '__name__': 'planta_cap2', 'open': _ro_open}
with contextlib.redirect_stdout(io.StringIO()):
    try:
        exec(compile(_open(_P2).read(), _P2, 'exec'), G2)
    except SystemExit:
        pass
sys.argv = _argv
if G2['problems']:
    print('A PLANTA DO CAPÍTULO 2 TEM PROBLEMAS (resolva antes):', *G2['problems'], sep='\n  ')
route, inter, vinter, seg_rect = G2['route'], G2['inter'], G2['vinter'], G2['seg_rect']
S, R1, C2, SHORT1, NUM2 = G2['S'], G2['R1'], G2['C2'], G2['SHORT1'], G2['NUM']
VOLS12 = list(G2['VOLS'])  # (cap, nome, retângulo, chão, teto) dos capítulos 1 e 2
CORS12 = list(G2['CORS'])  # (cap, nome, pontos, altura, meia largura)
HOLES1 = G2['HOLES1']
SQUARE4 = G2['SQUARE']
COR_H = 2.65
HOLE_R = 1.5

# ── os andares do mapa: os quatro de hoje e DOIS novos embaixo (proposta: o corte do subsolo fundo fica em -20; nenhuma sala dos capítulos 1 e 2
# muda de aba, porque nada deles fica abaixo de -18,5) ──
BANDS = [('2', 5.0), ('T', -3.5), ('S', -11.0), ('F', -20.0), ('G', -34.0), ('H', -999.0)]
TABS = [b[0] for b in BANDS]
TAB_NAME = {'2': '2º ANDAR', 'T': 'TÉRREO', 'S': 'SUBSOLO', 'F': 'SUBSOLO FUNDO', 'G': 'AS GALERIAS (S3, nova)', 'H': 'O FUNDO (S4, nova)'}


def tab_of(y):
    for t, lo in BANDS:
        if y >= lo:
            return t
    return 'H'


DIRV = {'N': (0, -1), 'S': (0, 1), 'E': (1, 0), 'W': (-1, 0)}


def side_pt(rect, side, t):
    x0, y0, x1, y1 = rect
    return {'N': (t, y0), 'S': (t, y1), 'E': (x1, t), 'W': (x0, t)}[side]


class R3:
    # uma sala do capítulo 3 no plano (x leste, y sul): o retângulo, a entrada e a porta (na parede, com o sentido de quem anda), o chão mais baixo,
    # o teto mais alto, a altura da entrada e da porta, o furo, o tipo, as partes (volumes à parte: escadas, poços) e `fenda` (fica dentro da fenda)
    def __init__(self, num, short, name, rect, ent, ext, floor, top, yin, yout, hole=None, kind='puzzle', parts=None, tabs=None, fenda=False):
        self.num, self.short, self.name, self.r = num, short, name, rect
        self._ent = (side_pt(rect, ent[0], ent[1]), DIRV[ent[2]])
        self._ext = (side_pt(rect, ext[0], ext[1]), DIRV[ext[2]])
        self.floor, self.top, self.yin, self.yout, self.hole, self.kind, self.fenda = floor, top, yin, yout, hole, kind, fenda
        self.parts = parts or [(rect, floor, top)]
        self.tabs = tabs or sorted({tab_of(v) for v in (floor, yin, yout)}, key=TABS.index)

    def rect(self):
        return self.r

    def door(self):
        return self._ext

    def entrance(self):
        return self._ent


# ══ O CAPÍTULO 3 ══
# A ideia: A FENDA. Embaixo da metade leste do mundo, 30 m abaixo do capítulo 2, corre de norte a sul uma fenda natural na rocha (10 m de largura,
# 93 m de comprimento, do fundo a -44 até o teto de rocha a -20), e no fim dela, ao sul, ela se abre num POÇO redondo que vai do fundo (-46) até um
# furo lá em cima. As galerias das testemunhas foram construídas nas bordas da fenda. A 1ª METADE anda pelas BORDAS, lá em cima (-26 a -30): desce
# pela margem oeste até o poço, atravessa a boca dele numa ponte e volta para o norte pela margem leste. A 2ª METADE DESCE PELA PAREDE da fenda e
# anda pelo FUNDO (-44), embaixo de tudo o que o jogador já viu, até o poço, e termina dando a volta nele, no fundo. Os cinco furos ficam em volta
# do poço: o poço é o ponto do meio da face 5.
FENDA = (78.0, 28.0, 88.0, 121.0)  # o vazio da fenda (do fundo -44 ao teto de rocha -20); as salas DENTRO dela (s9, s11 a s13) a constroem
FENDA_Y = (-44.0, -20.0)
C3 = {}


def put(r):
    C3[r.num] = r
    return r


# (D) a DESCIDA (a passagem 2→3: «uma escada escavada, da cantaria à rocha»). Sai da porta da Balança Grande (a -16, parede leste do salão) e desce
# 10 m para o sul num lance só, por baixo da Balança que Fala (o poço do cesto dela, a -13,85, fica 0,6 m acima do teto da escada), da Balança
# Acesa e das Pontes Levadiças. Em três partes (o teto desce junto com o chão).
put(R3('D', 'Até a Rocha', 'Até a Rocha (a passagem 2→3)', (81.5, -13.5, 87.5, 9.0), ('W', -12.0, 'E'), ('S', 84.5, 'S'), -26.0, -12.5, -16.0, -26.0,
       kind='passagem', parts=[((81.5, -13.5, 87.5, -9.9), -16.0, -12.5), ((81.5, -9.9, 87.5, -5.2), -19.0, -14.8), ((81.5, -5.2, 87.5, 9.0), -26.0, -18.0)]))
# ── a 1ª metade: as bordas (as galerias, -26 a -30) ──
put(R3('1', 'Vertigem', 'Vertigem', (72.0, 12.5, 100.0, 26.5), ('N', 84.5, 'S'), ('W', 20.0, 'W'), -26.0, -19.5, -26.0, -26.0))
put(R3('2', 'Temos Visita', 'Temos Visita', (47.0, 12.0, 65.0, 28.0), ('E', 20.0, 'W'), ('S', 54.0, 'S'), -26.0, -20.0, -26.0, -26.0))
put(R3('3', 'Sem Resposta', 'Sem Resposta', (43.0, 32.0, 59.0, 50.0), ('N', 54.0, 'S'), ('S', 52.0, 'S'), -27.0, -20.0, -26.0, -27.0))
put(R3('4', 'Domingo', 'Domingo', (41.0, 54.0, 59.0, 74.0), ('N', 52.0, 'S'), ('E', 70.0, 'E'), -28.0, -20.0, -27.0, -28.0))
put(R3('5', 'A Varanda', 'A Varanda', (64.0, 78.0, 78.0, 125.5), ('N', 71.0, 'S'), ('E', 123.0, 'E'), -28.0, -16.0, -28.0, -28.0,
       hole=(75.5, 115.0), kind='respiro'))
put(R3('6', 'Do Lado de Lá', 'Do Lado de Lá', (88.0, 94.0, 102.5, 119.5), ('S', 98.0, 'N'), ('N', 95.0, 'N'), -28.0, -21.0, -28.0, -28.0, hole=(100.5, 115.0)))
put(R3('7', 'Arrepio', 'Arrepio', (88.0, 70.0, 102.5, 90.0), ('S', 95.0, 'N'), ('N', 96.0, 'N'), -28.0, -21.0, -28.0, -28.0))
put(R3('8', 'Ninguém em Casa', 'Ninguém em Casa', (91.0, 44.0, 102.5, 64.0), ('S', 96.0, 'N'), ('W', 50.0, 'W'), -28.0, -21.0, -28.0, -28.0))
put(R3('9', 'Pela Metade', 'Pela Metade', (77.0, 38.0, 87.5, 58.0), ('E', 50.0, 'W'), ('W', 48.0, 'W'), -44.0, -20.0, -28.0, -28.0, fenda=True, tabs=['G']))
# (s10, o Contador: o ATALHO para a Biblioteca sobe da sala até o fundo do poço do contrapeso do elevador do capítulo 2 (a Volta à Biblioteca, -10,9))
ATALHO_BIB = (61.5, 57.6, 67.0, 66.0)  # (cenógrafo, §206: a torre da escada, no canto sudoeste da sala; o alto dela, a -10,9, fica embaixo do poço do contrapeso)
put(R3('10', 'Fique à Vontade', 'Fique à Vontade', (61.5, 40.0, 73.5, 66.0), ('E', 48.0, 'W'), ('E', 62.0, 'E'), -30.0, -22.0, -28.0, -30.0, kind='respiro',
       parts=[((61.5, 40.0, 73.5, 66.0), -30.0, -22.0), (ATALHO_BIB, -30.0, -10.9)]))
# ── a 2ª metade: a parede e o fundo (-44) ──
put(R3('11', 'Pendurada', 'Pendurada', (79.5, 60.0, 86.0, 84.0), ('W', 62.0, 'E'), ('S', 83.0, 'S'), -44.0, -20.0, -30.0, -44.0, fenda=True))
put(R3('12', 'Cinzas', 'Cinzas', (74.0, 88.0, 92.0, 103.5), ('N', 83.0, 'S'), ('S', 83.0, 'S'), -44.0, -36.0, -44.0, -44.0, fenda=True))
put(R3('13', 'No Fundo', 'No Fundo', (74.0, 107.0, 92.0, 117.0), ('N', 83.0, 'S'), ('S', 88.0, 'S'), -44.0, -36.0, -44.0, -44.0, fenda=True))
put(R3('14', 'Sempre Embaixo da Luz', 'Sempre Embaixo da Luz', (82.5, 122.0, 93.5, 133.0), ('N', 88.0, 'S'), ('E', 128.0, 'E'), -46.0, -22.0, -44.0, -44.0, hole=(88.0, 127.5),
       kind='respiro', tabs=['G', 'H']))
put(R3('15', 'Sozinha', 'Sozinha', (85.0, 134.5, 102.5, 145.5), ('N', 99.0, 'S'), ('W', 140.0, 'W'), -44.0, -36.0, -44.0, -44.0, hole=(100.5, 140.0)))
put(R3('16', 'Encharcada', 'Encharcada', (60.0, 134.5, 79.5, 145.5), ('E', 140.0, 'W'), ('N', 66.0, 'N'), -44.0, -36.0, -44.0, -44.0, hole=(75.5, 140.0)))
put(R3('17', 'Todos Contra Mim', 'Todos Contra Mim (o altar da Troca)', (58.0, 106.0, 72.0, 131.0), ('S', 66.0, 'N'), ('W', 112.0, 'W'), -44.0, -34.5, -44.0, -44.0,
       kind='altar'))

ORDER = ['D', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17']
LINKS3 = list(zip(ORDER, ORDER[1:]))
PONTES = {('5', '6')}  # o corredor que é ponte (passa pela boca do poço, a -28, com 18 m de vazio embaixo)
FACE5 = ['5', '6', '15', '16']  # os cantos, na volta (noroeste, nordeste, sudeste, sudoeste)
FACE5_MID = '14'

# o corredor da porta da Balança Grande (s18, a -16, parede leste do salão, em (78, -12)) até a descida
(_ex18, _ey18), _ = C2[118].door()
COR3 = [('corredor 18→D', [(_ex18, _ey18), C3['D'].entrance()[0]], C2[118].yout, 1.25, None, 'D')]
for a, b in LINKS3:
    COR3.append(('corredor %s→%s' % (a, b), route(C3[a], C3[b]), C3[a].yout, 1.25, a, b))
SAIDA_34 = [C3['17'].door()[0], (C3['17'].door()[0][0] - 9.0, C3['17'].door()[0][1])]  # a passagem 3→4: sai para o oeste (o capítulo 4)

ATALHOS3 = [
    ('o atalho da Biblioteca: da s10 sobe uma escada de ferro até o fundo do poço do contrapeso do elevador (cap. 2, s9) e a gaiola leva à Biblioteca',
     ATALHO_BIB),
    ('a escada de serviço do Poço (s14): do fundo até a ponte (o corredor 5→6), abre por dentro', ((92.5, 124.0), (92.5, 132.0))),
    ('a cabine da Parede (s11): depois de usada, sobe e desce nos dois sentidos (o fundo volta às bordas)', ((83.0, 62.0), (83.0, 82.0))),
]
VIEWS3 = [  # o que se vê de onde: de, para, o quê, aba
    ((84.0, 25.5), (83.0, 110.0), 'Vertigem (s1): a fenda inteira, 93 m para o sul, e no fim o fio de luz do poço', 'G'),
    ((70.0, 100.0), (90.0, 92.0), 'A Varanda (s5): do outro lado, o Escrivão escrevendo na borda leste; embaixo, as luzes do fundo', 'G'),
    ((88.0, 123.0), (88.0, 129.0), 'a ponte (5→6): embaixo, o fundo do Poço (s14), 18 m; em cima, o furo', 'G'),
    ((95.0, 80.0), (72.0, 95.0), 'Arrepio (s7): do outro lado, a Varanda onde ele esteve (os ecos nos bancos repetem o que ELE fez lá)', 'G'),
    ((82.0, 48.0), (83.0, 20.0), 'Pela Metade (s9): a fenda para o norte (Vertigem) e para o sul (o escuro)', 'G'),
    ((83.0, 95.0), (72.0, 100.0), 'Cinzas (s12): para cima, as galerias acesas e as bordas por onde ele passou', 'H'),
    ((88.0, 129.0), (88.0, 123.5), 'Sempre Embaixo da Luz (s14): para cima, a ponte cortando a luz e o Escrivão passando nela', 'H'),
]
# os momentos de parar e olhar (o número no desenho)
CINE = [
    ('1', (84.0, 25.0), 'a boca da fenda', 'G'),
    ('2', (70.5, 104.0), 'a galeria longa e o Escrivão do outro lado', 'G'),
    ('3', (88.0, 123.0), 'a ponte sobre a boca do poço', 'G'),
    ('4', (82.3, 48.0), 'o vão: a ponte quebrada no meio da fenda', 'G'),
    ('5', (83.0, 72.0), 'a descida pela parede da fenda', 'H'),
    ('6', (88.0, 127.5), 'o fundo do poço olhando para cima', 'H'),
]
# o que cada sala é (o TIPO de puzzle, uma linha; o projeto é do enigmista)
TIPO = {
    'D': 'passagem (a cena 2→3)', '1': 'dado · descoberta do Eco', '2': 'dado · descoberta (um eco por vez)', '3': 'os ecos como peça',
    '4': 'máquina · os sinos', '5': 'respiro 1 · o Escrivão', '6': 'só língua · as testemunhas', '7': 'conversa com o eco (giz)', '8': 'porta-puzzle',
    '9': 'dado · Eco + Peso no vazio', '10': 'respiro 2 · o Contador', '11': 'máquina · a cabine', '12': 'eco do passado · a mentira do dado',
    '13': 'conversa com os ecos · o que mente', '14': 'respiro 3 · o poço de eco', '15': 'máquina · a luz do furo', '16': 'máquina · as comportas',
    '17': 'porta-puzzle · o tribunal dos ecos · altar',
}

# ══ AS CONFERÊNCIAS ══
problems = []


def warn(*a):
    problems.append(' '.join(str(x) for x in a))


VOLS3 = []
for k, r in C3.items():
    for (pr, y0, y1) in r.parts:
        VOLS3.append(('c3', r.name, pr, y0, y1, r.fenda))
FEN = ('c3', 'a fenda (o vazio)', FENDA, FENDA_Y[0], FENDA_Y[1], True)
ALL3 = VOLS3 + [FEN]
CORS3 = [('c3', n, pts, y, h) for n, pts, y, h, a, b in COR3]
# 1) as salas do capítulo 3 contra as dos capítulos 1 e 2 (em 3D) e entre si (a fenda pode encostar nas salas que estão dentro dela)
OK_PAIRS = {('Fique à Vontade', 'A Volta à Biblioteca')}  # (o atalho chega ao fundo do poço do contrapeso: é a ligação)
for A in ALL3:
    for B in VOLS12:
        if (A[1], B[1]) in OK_PAIRS:
            continue
        if inter(A[2], B[2]) and vinter(A[3], A[4], B[3], B[4]):
            warn('SALAS SE CRUZAM:', A[1], '×', B[1], '(cap. %s)' % B[0][1])
for x in range(len(ALL3)):
    for y in range(x + 1, len(ALL3)):
        A, B = ALL3[x], ALL3[y]
        if A[1] == B[1]:
            continue
        if (A is FEN and B[5]) or (B is FEN and A[5]):
            continue  # (as salas da fenda são a fenda)
        if inter(A[2], B[2]) and vinter(A[3], A[4], B[3], B[4]):
            warn('SALAS SE CRUZAM:', A[1], '×', B[1])
# 2) os corredores do capítulo 3: não atravessam sala nem corredor (fora as duas salas dele; a ponte 5→6 atravessa a boca do poço, de propósito)
ALLVOLS = [(v[0], v[1], v[2], v[3], v[4]) for v in VOLS12] + [(v[0], v[1], v[2], v[3], v[4]) for v in ALL3]
ALLCORS = CORS12 + CORS3
for nm, pts, y, half, a, b in COR3:
    ends = {C3[k].name for k in (a, b) if k} | ({'A Balança Grande (o fundo do salão de pesos)'} if a is None else set())
    if (a, b) in PONTES:
        ends |= {C3['14'].name}
    if any(k and (C3[k].fenda or k == '14') for k in (a, b)):
        ends |= {FEN[1]}  # (o corredor de uma sala da fenda entra na fenda: é por ali que se chega nela)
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
            if src == 'c3' and cn.startswith('corredor') and set(cn.split(' ')[1].split('→')) & set(nm.split(' ')[1].split('→')):
                continue
            for a_, b_ in zip(cpts, cpts[1:]):
                if inter(sr, seg_rect(a_, b_, ch), 0.05) and vinter(y - 0.2, y + COR_H, cy - 0.2, cy + COR_H):
                    warn('CORREDORES SE CRUZAM:', nm, '×', cn)
                    break
# 3) corredores curtos (a porta e a próxima entrada a menos de 3,2 m: o corredor da própria sala) e corredores que voltam para trás
for a, b in LINKS3:
    A, B = C3[a], C3[b]
    (ex_, ey_), (dx_, dy_) = A.door()
    (nx_, ny_), (fx_, fy_) = B.entrance()
    along = (nx_ - ex_) * dx_ + (ny_ - ey_) * dy_
    lat = abs((nx_ - ex_) * dy_ - (ny_ - ey_) * dx_)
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
# 4) no MAPA: salas da mesma aba que encostam (a menos de 1,5 m) e corredores por cima de sala da mesma aba
MAPR = [(r.short, r.rect(), set(r.tabs)) for r in C3.values()]
for x in range(len(MAPR)):
    for y in range(x + 1, len(MAPR)):
        A, B = MAPR[x], MAPR[y]
        if A[2] & B[2] and inter(A[1], B[1], -1.5):
            warn('NO MAPA, ENCOSTAM (aba %s):' % '/'.join(sorted(A[2] & B[2])), A[0], '×', B[0])
for nm, pts, y, half, a, b in COR3:
    ends = {C3[k].short for k in (a, b) if k}
    for p, q in zip(pts, pts[1:]):
        sr = seg_rect(p, q, half)
        for rn, rr, rt in MAPR:
            if rn in ends or tab_of(y) not in rt:
                continue
            if (a, b) in PONTES and rn == C3['14'].short:
                continue
            if inter(sr, rr, 0.05):
                warn('NO MAPA, O CORREDOR %s PASSA POR CIMA DE %s' % (nm, rn))
# 5) cada furo: a 1,5 m ou mais das paredes da sala, e o poço dele LIVRE até o céu (nada por cima: sala, corredor, ponte, de nenhum capítulo)
for r in C3.values():
    if not r.hole:
        continue
    hx, hy = r.hole
    x0, y0, x1, y1 = r.rect()
    m = min(hx - x0, x1 - hx, hy - y0, y1 - hy)
    if m < 1.5:
        warn('FURO PERTO DA PAREDE', r.short, round(m, 2))
    col = (hx - HOLE_R, hy - HOLE_R, hx + HOLE_R, hy + HOLE_R)
    for src, vn, vr, vy0, vy1 in ALLVOLS:
        if vn == r.name:
            continue
        if inter(col, vr, 0.0) and vy1 > r.top - 0.1:
            warn('O POÇO DO FURO DA', r.short, 'PASSA DENTRO DE', vn)
    for src, cn, cpts, cy, ch in ALLCORS:
        for a_, b_ in zip(cpts, cpts[1:]):
            if inter(col, seg_rect(a_, b_, ch), 0.0) and cy + COR_H > r.top:
                warn('O POÇO DO FURO DA', r.short, 'PASSA DENTRO DO', cn)
                break
# nenhum furo antigo (caps. 1 e 2) fica embaixo de coisa nova (o capítulo 3 está todo abaixo deles, mas confere)
OLD_HOLES = [(h, f, SHORT1[i], S[i]['y'] + S[i]['h']) for i, (h, f) in HOLES1.items()] + [(C2[i].hole, 4, C2[i].short, C2[i].top) for i in SQUARE4]
for (hx, hy), f, nm, top in OLD_HOLES:
    col = (hx - HOLE_R, hy - HOLE_R, hx + HOLE_R, hy + HOLE_R)
    for src, vn, vr, vy0, vy1, _f in ALL3:
        if inter(col, vr, 0.0) and vy1 > top - 0.5:
            warn('A SALA NOVA', vn, 'TAMPA O FURO DE', nm)


# ══ A PROVA DA FACE 5 ══
def face5_proof():
    P = [C3[k].hole for k in FACE5]
    M = C3[FACE5_MID].hole
    sides = [math.dist(P[k], P[(k + 1) % 4]) for k in range(4)]
    diags = [math.dist(P[0], P[2]), math.dist(P[1], P[3])]
    angs = []
    for k in range(4):
        a, b, c = P[k - 1], P[k], P[(k + 1) % 4]
        u = (a[0] - b[0], a[1] - b[1])
        v = (c[0] - b[0], c[1] - b[1])
        angs.append(math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v)))))
    cen = (sum(p[0] for p in P) / 4, sum(p[1] for p in P) / 4)
    # o meio das duas diagonais (onde elas se cruzam) e a distância do furo do meio até ele; a distância do meio a cada canto
    x1, y1 = P[0]
    x2, y2 = P[2]
    x3, y3 = P[1]
    x4, y4 = P[3]
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    ix = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den
    iy = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den
    return P, M, sides, diags, angs, cen, (ix, iy), [math.dist(M, p) for p in P]


P5, M5, SIDES5, DIAGS5, ANGS5, CEN5, XD5, RAD5 = face5_proof()
L5 = sum(SIDES5) / 4
if max(SIDES5) - min(SIDES5) > 0.05 or max(abs(a - 90) for a in ANGS5) > 0.1 or abs(DIAGS5[0] - DIAGS5[1]) > 0.05:
    warn('A FACE 5: OS CANTOS NÃO SÃO UM QUADRADO')
if math.dist(M5, XD5) > 0.05:
    warn('A FACE 5: O FURO DO MEIO NÃO FICA NO CRUZAMENTO DAS DIAGONAIS')
# os outros furos (faces 1 a 4): nenhum dentro do quadrado, e o mais perto bem mais longe do que o espaçamento da própria face 5
OTHER = [(h, f, nm) for (h, f, nm, _t) in OLD_HOLES]
bx0, by0 = min(p[0] for p in P5), min(p[1] for p in P5)
bx1, by1 = max(p[0] for p in P5), max(p[1] for p in P5)
inside = [nm for (h, f, nm) in OTHER if bx0 - 3 <= h[0] <= bx1 + 3 and by0 - 3 <= h[1] <= by1 + 3]
if inside:
    warn('A FACE 5 TEM FURO DE OUTRA FACE DENTRO:', inside)
SPAC5 = min(RAD5)  # o espaçamento da face (do meio a um canto: o par mais perto dentro dela)
NEAR = min(((math.dist(p, h), f, nm, p) for p in P5 + [M5] for (h, f, nm) in OTHER), key=lambda t: t[0])
if NEAR[0] < 1.3 * SPAC5:
    warn('A FACE 5 FICA PERTO DEMAIS DE OUTRA FACE (%.1f m; o espaçamento dela é %.1f m)' % (NEAR[0], SPAC5))
(a3, b3) = HOLES1[5][0], HOLES1[9][0]


def dist_line(p, a, b):
    return abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / math.dist(a, b)


def dist_seg(p, a, b):
    vx, vy = b[0] - a[0], b[1] - a[1]
    t = max(0.0, min(1.0, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy)))
    return math.dist(p, (a[0] + t * vx, a[1] + t * vy))


NEAR3 = min(dist_seg(p, a3, b3) for p in P5 + [M5])
# nenhum alinhamento enganoso: três furos (de faces diferentes, um deles da 5) em linha com o espaçamento da 5 leriam como outra figura
ALL_H = [(p, 5) for p in P5 + [M5]] + [(h, f) for (h, f, nm) in OTHER]
# a escala do mapa do caderno: a caixa do mundo com o capítulo 3 (deve ser a mesma de hoje)
SC2, BB2 = G2['SC2'], G2['BB2']
SC3, BB3 = G2['map_scale']([v[1] for v in G2['VOL1'] if not v[0].startswith('a cisterna')] + [r.rect() for r in C2.values()] + [r.rect() for r in C3.values()])
if SC3 < SC2 - 1e-6:
    warn('A ESCALA DO MAPA CAI: %.3f → %.3f px/m' % (SC2, SC3))

# ══ A CONTA DOS 21 e a RESERVA da face 6 (o capítulo 4 precisa de seis poços livres até o céu, num lugar onde a figura não se mistura) ══
FACES = {1: [], 2: [], 3: [], 4: [], 5: []}
for i, (h, f) in HOLES1.items():
    FACES[f].append(h)
for i in SQUARE4:
    FACES[4].append(C2[i].hole)
FACES[5] = P5 + [M5]
COUNT = {f: len(v) for f, v in FACES.items()}
for f, n in COUNT.items():
    if n != f:
        warn('A FACE %d TEM %d FUROS' % (f, n))
TOTAL_SO_FAR = sum(COUNT.values())


def free_col(x, y, R=2.0):
    col = (x - R, y - R, x + R, y + R)
    for src, vn, vr, y0, y1 in ALLVOLS:
        if inter(col, vr, 0.0):
            return False
    for src, cn, cpts, cy, ch in ALLCORS:
        for a_, b_ in zip(cpts, cpts[1:]):
            if inter(col, seg_rect(a_, b_, ch), 0.0):
                return False
    return True


def face6_reserve():
    # a maior face 6 (duas colunas de três: as colunas a `s` uma da outra, as linhas a s/2) com os seis poços livres (de tudo: caps. 1 a 3),
    # dentro da caixa do mapa, longe das outras faces (o furo mais perto a 1,3 × o espaçamento dela, ou mais)
    best = None
    allh = [h for v in FACES.values() for h in v]
    for s10 in range(400, 100, -5):
        s = s10 / 10
        for vert in (True, False):
            for cx2 in range(10, 205):
                cx = cx2 / 2
                for cy2 in range(-88, 288):
                    cy = cy2 / 2
                    if vert:
                        pts = [(cx + dx, cy + dy) for dx in (-s / 2, s / 2) for dy in (-s / 2, 0, s / 2)]
                    else:
                        pts = [(cx + dx, cy + dy) for dy in (-s / 2, s / 2) for dx in (-s / 2, 0, s / 2)]
                    if any(p[0] < 5.0 or p[0] > 101.0 or p[1] < -44.5 or p[1] > 141.5 for p in pts):
                        continue
                    if min(math.dist(p, h) for p in pts for h in allh) < 1.3 * s:
                        continue
                    if all(free_col(*p) for p in pts):
                        return s, vert, (cx, cy), pts
    return best


RES6 = face6_reserve() if '--sem-reserva' not in sys.argv else None
if not RES6 and '--sem-reserva' not in sys.argv:
    warn('NÃO SOBRA LUGAR PARA A FACE 6 (capítulo 4) dentro da caixa do mapa')

COR_LEN = [(nm, sum(math.dist(p, q) for p, q in zip(pts, pts[1:]))) for nm, pts, y, half, a, b in COR3]

print('── conferências do capítulo 3 ──')
print('\n'.join(problems) if problems else 'nenhum problema: nada se cruza com os capítulos 1 e 2 nem entre si, nenhum corredor atravessa sala nem volta para trás, '
      'nada encosta no mapa, todo poço de furo sobe livre até o céu, nenhum furo antigo tampado')
print('── a face 5 (s5, s6, s15, s16 nos cantos; s14 no meio) ──')
for k, p in zip(FACE5 + [FACE5_MID], P5 + [M5]):
    print('  s%-3s %-14s furo em (%.2f, %.2f)  aba %s' % (k, C3[k].short, p[0], p[1], '/'.join(C3[k].tabs)))
print('  lados: ' + ', '.join('%.3f' % s for s in SIDES5) + ' m;  diagonais: ' + ', '.join('%.3f' % d for d in DIAGS5) + ' m (lado × √2 = %.3f)' % (L5 * math.sqrt(2)))
print('  ângulos: ' + ', '.join('%.3f°' % a for a in ANGS5))
print('  cruzamento das diagonais (%.3f, %.3f); furo do meio (%.3f, %.3f): a %.3f m dele' % (XD5[0], XD5[1], M5[0], M5[1], math.dist(M5, XD5)))
print('  do meio a cada canto: ' + ', '.join('%.3f' % d for d in RAD5) + ' m (= lado / √2 = %.3f)' % (L5 / math.sqrt(2)))
print('  outros furos dentro do quadrado: %s' % ('nenhum' if not inside else inside))
print('  furo de outra face mais perto: %.1f m (face %d, %s), %.2f × o espaçamento da própria face 5 (%.1f m)' % (NEAR[0], NEAR[1], NEAR[2], NEAR[0] / SPAC5, SPAC5))
print('  distância da face 5 à diagonal da face 3: %.1f m; ao quadrado da face 4 (canto mais perto): %.1f m' % (NEAR3, min(math.dist(p, h) for p in P5 + [M5] for h in FACES[4])))
print('── a conta dos 21 ──')
print('  ' + ' + '.join('%d (face %d)' % (COUNT[f], f) for f in sorted(COUNT)) + ' = %d furos nos capítulos 1 a 3; faltam 6 (a face 6, capítulo 4) = %d' % (TOTAL_SO_FAR, TOTAL_SO_FAR + 6))
if RES6:
    s6, vert6, c6, pts6 = RES6
    print('  reserva da face 6 (a maior que ainda cabe, poços livres de tudo): %s de três furos a %.1f m um do outro, as duas a %.1f m, centro (%.1f, %.1f), '
          'furo de outra face mais perto a %.1f m' % ('duas colunas norte-sul' if vert6 else 'duas fileiras leste-oeste', s6 / 2, s6, c6[0], c6[1],
                                                     min(math.dist(p, h) for p in pts6 for v in FACES.values() for h in v)))
print('── o mapa do caderno ──')
print('  escala hoje (caps. 1 e 2): %.3f px/m; com o capítulo 3: %.3f px/m (%.0f%%)' % (SC2, SC3, 100 * SC3 / SC2))
print('  caixa do mundo (plano): x %.1f a %.1f, y %.1f a %.1f' % (BB3[0], BB3[2], BB3[1], BB3[3]))
print('── corredores do capítulo 3 ──')
for nm, L in COR_LEN:
    print('  %-16s %5.1f m  (%.1f s andando)' % (nm, L, L / 4.2))
print('── as salas ──')
for k in ORDER:
    r = C3[k]
    x0, y0, x1, y1 = r.rect()
    print('  %-3s %-34s %4.1f × %4.1f m  chão %+.1f, entra %+.1f, sai %+.1f, teto %+.1f  aba %-4s %s' % (k, r.name, x1 - x0, y1 - y0, r.floor, r.yin, r.yout, r.top, '/'.join(r.tabs), TIPO[k]))

# ══ A PLANTA DO CAPÍTULO 3 PARA O JOGO (src/scene/planta_cap3.json; enigmista, DESIGN.md §192) ══
# Só as salas que JÁ existem no jogo, como foi a do capítulo 2: o giro (para onde a sala "anda"), a ORIGEM (o ponto 0,0 da sala, no plano), o andar,
# a porta e a entrada (a parede e o ponto nela, nas coordenadas da sala) e a ALTURA do chão (`y`: a sala fica nela mesmo que a anterior na fila
# ainda não exista). A caixa de cada sala no jogo (x0, x1, z0, z1, nas coordenadas DELA: x à direita de quem entra, z +2 na entrada) tem de cair
# na caixa desta planta, e a porta e a entrada nos pontos da planta: conferido aqui. Cada sala nova entra quando for feita (com `?cap3=1`).
DIRV2 = {'N': (0, -1), 'S': (0, 1), 'E': (1, 0), 'W': (-1, 0)}


def rot3(d, lx, lz):
    return {'N': (lx, lz), 'E': (-lz, lx), 'S': (-lx, -lz), 'W': (lz, -lx)}[d]


JOGO3 = {  # a sala: (o nome no jogo, o giro, a origem no plano, a caixa local x0 x1 z0 z1, a porta, a entrada)
    '1': ('Vertigem', 'S', (86.0, 14.5), (-14.0, 14.0, -12.0, 2.0), ('R', -5.5), ('F', 1.5)),
    '2': ('Temos Visita', 'W', (63.0, 20.0), (-8.0, 8.0, -16.0, 2.0), ('L', -9.0), ('F', 0.0)),
    '3': ('Sem Resposta', 'S', (51.0, 34.0), (-8.0, 8.0, -16.0, 2.0), ('B', -1.0), ('F', -3.0)),  # (enigmista, §195)
    '4': ('Domingo', 'S', (50.0, 56.0), (-9.0, 9.0, -18.0, 2.0), ('L', -14.0), ('F', -2.0)),  # (enigmista, §195)
    '5': ('A Varanda', 'S', (71.0, 80.0), (-7.0, 7.0, -45.5, 2.0), ('L', -43.0), ('F', 0.0)),  # (cenógrafo, §194)
    '6': ('Do Lado de Lá', 'N', (95.25, 117.5), (-7.25, 7.25, -23.5, 2.0), ('B', -0.25), ('F', 2.75)),  # (enigmista, §201: só língua)
    '7': ('Arrepio', 'N', (95.25, 88.0), (-7.25, 7.25, -18.0, 2.0), ('B', 0.75), ('F', -0.25)),  # (enigmista, §201: a conversa com o eco)
    '8': ('Ninguém em Casa', 'N', (96.75, 62.0), (-5.75, 5.75, -18.0, 2.0), ('L', -12.0), ('F', -0.75)),  # (enigmista, §199: a porta-puzzle)
    '9': ('Pela Metade', 'W', (85.5, 50.0), (-8.0, 12.0, -8.5, 2.0), ('B', 2.0), ('F', 0.0)),  # (enigmista, §204: o vão; anda-se para o oeste, a -28, sobre a fenda)
    '10': ('Fique à Vontade', 'S', (67.5, 42.0), (-6.0, 6.0, -24.0, 2.0), ('L', -20.0), ('L', -6.0)),  # (cenógrafo, §206: o respiro do Contador; entrada e porta na parede leste)
    '11': ('Pendurada', 'S', (82.75, 62.0), (-3.25, 3.25, -22.0, 2.0), ('B', -0.25), ('R', 0.0)),  # (enigmista, §205: a cabine; entra-se no alto, pela parede oeste, e sai-se no fundo)
    '12': ('Cinzas', 'S', (83.0, 90.0), (-9.0, 9.0, -13.5, 2.0), ('B', 0.0), ('F', 0.0)),  # (enigmista, §212: o eco do passado; a porta num alpendre na parede sul)
    '13': ('No Fundo', 'S', (83.0, 109.0), (-9.0, 9.0, -8.0, 2.0), ('B', -5.0), ('F', 0.0)),  # (enigmista, §213: a parede dos nove nichos e os três ecos que contam; a porta no canto sudeste)
    '14': ('Sempre Embaixo da Luz', 'S', (88.0, 124.0), (-5.5, 5.5, -9.0, 2.0), ('L', -4.0), ('F', 0.0)),  # (cenógrafo, §214: o fundo do poço; entra-se e sai-se a -44, o chão a -46)
    '15': ('Sozinha', 'S', (99.0, 136.5), (-3.5, 14.0, -9.0, 2.0), ('R', -3.5), ('F', 0.0)),  # (enigmista, §216: a máquina de espelhos; entra-se pelo norte, perto do furo, e sai-se pela parede oeste, na fileira dele)
    '16': ('Encharcada', 'W', (77.5, 140.0), (-5.5, 5.5, -17.5, 2.0), ('R', -11.5), ('F', 0.0)),  # (enigmista, §215: a cisterna; entra-se pelo leste, embaixo do furo, e sai-se pela parede norte, para a s17)
    '17': ('Todos Contra Mim', 'N', (65.0, 129.0), (-7.0, 7.0, -23.0, 2.0), ('L', -17.0), ('F', 1.0)),  # (enigmista, §217: o tribunal dos ecos e o altar da Troca; entra-se pelo sul, da s16, e sai-se pela parede oeste, para o capítulo 4)
}
for k, (nm, d, (ox, oy), (lx0, lx1, lz0, lz1), (es, ea), (ns, na)) in JOGO3.items():
    r = C3[k]
    P = lambda lx, lz: (ox + rot3(d, lx, lz)[0], oy + rot3(d, lx, lz)[1])
    pts = [P(lx0, lz0), P(lx1, lz1)]
    rect = (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
    if any(abs(a - b) > 0.01 for a, b in zip(rect, r.rect())):
        warn('A SALA %s NO JOGO NÃO CAI NA CAIXA DA PLANTA: %s × %s' % (k, rect, r.rect()))
    door = {'B': (ea, lz0), 'L': (lx0, ea), 'R': (lx1, ea)}[es]
    ent = {'F': (na, lz1), 'L': (lx0, na), 'R': (lx1, na)}[ns]
    if math.dist(P(*door), r.door()[0]) > 0.01 or math.dist(P(*ent), r.entrance()[0]) > 0.01:
        warn('A PORTA OU A ENTRADA DA SALA %s NO JOGO NÃO BATE COM A PLANTA: %s %s × %s %s' % (k, P(*door), P(*ent), r.door()[0], r.entrance()[0]))
# (§204) o chão DO JOGO de uma sala, quando não é o mais baixo da planta: a s9 fica dentro da fenda (a planta vai até o fundo, a -44), mas o chão
# dela, onde se anda e de onde se mede tudo, é a -28 (a galeria, o pilar e a margem oeste); o fundo da fenda fica 16 m abaixo do zero dela
Y_JOGO3 = {'9': -28.0}
JS3 = os.path.join(HERE, '..', '..', 'src', 'scene', 'planta_cap3.json')
with open(JS3, 'w') as fh:
    import json
    json.dump({'_': 'gerado por tools/planta/planta_cap3.py (não edite à mão)',
               'salas': [{'n': nm, 'd': d, 'x': ox, 'z': oy, 'andar': tab_of(C3[k].yin), 'saida': [es, ea], 'entrada': [ns, na], 'y': Y_JOGO3.get(k, C3[k].floor)}
                         for k, (nm, d, (ox, oy), _b, (es, ea), (ns, na)) in JOGO3.items()]}, fh, ensure_ascii=False, indent=1)
print('── no jogo (src/scene/planta_cap3.json) ──')
print('  ' + ', '.join('s%s %s' % (k, v[0]) for k, v in JOGO3.items()) + (' (caixas, portas e entradas batem com a planta)' if not problems else ''))

if ONLY_CHECK or not OUT:
    sys.exit(1 if problems else 0)

# ══ O DESENHO ══
from PIL import Image, ImageDraw, ImageFont


def font(sz, bold=False):
    for p in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if bold else []) + ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/TTF/DejaVuSans.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


X0, Y0, X1, Y1 = 36.0, -18.0, 106.0, 147.0  # (o capítulo 3 fica todo na metade leste; o desenho recorta ali)
K = 7.2
PW, PH = int((X1 - X0) * K), int((Y1 - Y0) * K)
GAP = 26
TOP = 230
PANELS = ['A', 'F', 'G', 'H']  # A = de cima (caps. 1 e 2 inteiros, com os poços da face 5 passando)
PANEL_NAME = {'A': 'VISTO DE CIMA', 'F': 'SUBSOLO FUNDO', 'G': 'AS GALERIAS', 'H': 'O FUNDO'}
PANEL_SUB = {'A': 'os capítulos 1 e 2 (todos os andares, em pardo); os poços da face 5 passam por eles', 'F': 'de -20 a -11 m (o salão de pesos e a descida 2→3)',
             'G': 'de -34 a -20 m (aba nova): a 1ª metade, nas bordas da fenda', 'H': 'abaixo de -34 m (aba nova): a 2ª metade, no fundo'}
PROF_H = 380
SEC_H = 420
CAD_H = 640 if SHOW_FACES else 0
W = len(PANELS) * PW + (len(PANELS) + 1) * GAP
H = TOP + PH + PROF_H + SEC_H + CAD_H + 330
im = Image.new('RGB', (W, H), (232, 220, 190))
g = ImageDraw.Draw(im)
INK = (52, 40, 28)
PAPER = (240, 231, 207)
C1FILL, C1LINE = (226, 216, 192), (168, 150, 120)
C2FILL, C2LINE = (214, 222, 214), (140, 156, 140)
C3FILL = {'F': (232, 228, 214), 'G': (214, 224, 242), 'H': (200, 210, 236)}
FENDA_FILL = (52, 62, 88)
ROUTE = (176, 52, 32)
COL_F = {1: (200, 140, 20), 2: (200, 140, 20), 3: (200, 140, 20), 4: (190, 60, 20), 5: (40, 90, 200)}
F_NUM, F_NAME, F_SM, F_TAB, F_T = font(30, True), font(16, True), font(14), font(30, True), font(40, True)
F_LEG, F_C1 = font(20), font(13)


def T(panel, x, y):
    return (GAP + panel * (PW + GAP) + (x - X0) * K, TOP + (y - Y0) * K)


def clipr(r):
    return (max(r[0], X0), max(r[1], Y0), min(r[2], X1), min(r[3], Y1))


def visible(r):
    return r[2] > X0 and r[0] < X1 and r[3] > Y0 and r[1] < Y1


def dashed(pts, fill, width, dash=10):
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        L = math.hypot(bx - ax, by - ay)
        n = max(2, int(L // dash))
        for j in range(0, n, 2):
            g.line([(ax + (bx - ax) * j / n, ay + (by - ay) * j / n), (ax + (bx - ax) * min(n, j + 1) / n, ay + (by - ay) * min(n, j + 1) / n)], fill=fill, width=width)


def arrow_mid(pts, col, panel):
    best = max(zip(pts, pts[1:]), key=lambda s: math.dist(s[0], s[1]))
    (ax, ay), (bx, by) = T(panel, *best[0]), T(panel, *best[1])
    mx, my = (ax + bx) / 2, (ay + by) / 2
    L = math.hypot(bx - ax, by - ay) or 1
    ux, uy = (bx - ax) / L, (by - ay) / L
    g.polygon([(mx + ux * 9, my + uy * 9), (mx - ux * 7 - uy * 7, my - uy * 7 + ux * 7), (mx - ux * 7 + uy * 7, my - uy * 7 - ux * 7)], fill=col)


def wrap(txt, n=11):
    lines, cur = [], ''
    for w_ in txt.split(' '):
        if len(cur + ' ' + w_) > n and cur:
            lines.append(cur)
            cur = w_
        else:
            cur = (cur + ' ' + w_).strip()
    return lines + [cur]


# os furos de todas as faces (o ponto, a face, as abas da sala dele): os do cap. 1 ficam no térreo; os do cap. 2, nas abas da sala
HOLE_LIST = [(h, f, ['T']) for i, (h, f) in HOLES1.items()] + [(C2[i].hole, 4, C2[i].tabs) for i in SQUARE4] + [(C3[k].hole, 5, C3[k].tabs) for k in FACE5 + [FACE5_MID]]


def ring(panel, p, col, filled, rr=HOLE_R * K):
    x, y = T(panel, *p)
    if filled:
        g.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 250, 225), outline=col, width=4)
    else:
        g.ellipse([x - rr, y - rr, x + rr, y + rr], outline=col, width=3)


for panel, tb in enumerate(PANELS):
    ox = GAP + panel * (PW + GAP)
    g.rectangle([ox, TOP, ox + PW, TOP + PH], fill=PAPER, outline=(150, 130, 100), width=2)
    for x in range(int(X0) // 10 * 10, int(X1) + 1, 10):
        if x >= X0:
            g.line([T(panel, x, Y0), T(panel, x, Y1)], fill=(229, 218, 192))
    for y in range(int(Y0) // 10 * 10, int(Y1) + 1, 10):
        if y >= Y0:
            g.line([T(panel, X0, y), T(panel, X1, y)], fill=(229, 218, 192))
    g.text((ox + 8, TOP - 92), PANEL_NAME[tb], fill=INK, font=F_TAB)
    for j, ln in enumerate(wrap(PANEL_SUB[tb], 62)[:2]):
        g.text((ox + 8, TOP - 50 + j * 18), ln, fill=(90, 74, 52), font=F_SM)
    # os capítulos 1 e 2: em cima, cheios (pardo o 1, verde-cinza o 2); nas abas fundas, só o contorno apagado (para achar o lugar)
    for src, vn, vr, y0, y1 in VOLS12:
        if not visible(vr) or vn.startswith('a cisterna'):
            continue
        r = clipr(vr)
        if tb == 'A' or (tb == 'F' and src == 'c2' and y0 < -11 + 0.01):
            g.rectangle([T(panel, r[0], r[1]), T(panel, r[2], r[3])], fill=C1FILL if src == 'c1' else C2FILL, outline=C1LINE if src == 'c1' else C2LINE, width=2)
        else:
            g.rectangle([T(panel, r[0], r[1]), T(panel, r[2], r[3])], outline=(224, 212, 186), width=1)
    if tb == 'A':
        for i, r in R1.items():
            x0, y0, x1, y1 = r.rect()
            if visible((x0, y0, x1, y1)):
                cx, cy = T(panel, (max(x0, X0) + min(x1, X1)) / 2, (max(y0, Y0) + min(y1, Y1)) / 2)
                g.text((cx, cy), SHORT1[i], fill=(130, 112, 86), font=F_C1, anchor='mm')
        for i, r in C2.items():
            x0, y0, x1, y1 = r.rect()
            if visible((x0, y0, x1, y1)) and i != 118:
                cx, cy = T(panel, (max(x0, X0) + min(x1, X1)) / 2, (max(y0, Y0) + min(y1, Y1)) / 2)
                g.text((cx, cy), 'c2·' + NUM2[i], fill=(100, 120, 100), font=F_C1, anchor='mm')
        sx0, sy0, sx1, sy1 = G2['SALAO']
        cx, cy = T(panel, (sx0 + sx1) / 2, (sy0 + max(sy1, Y0)) / 2)
        g.text((cx, cy), 'salão de pesos', fill=(100, 120, 100), font=F_C1, anchor='mm')
    if tb == 'F':
        r = clipr(G2['SALAO'])
        g.rectangle([T(panel, r[0], r[1]), T(panel, r[2], r[3])], fill=(196, 214, 196), outline=INK, width=3)
        cx, cy = T(panel, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
        g.text((cx, cy - 10), '18 Balança', fill=INK, font=F_NAME, anchor='mm')
        g.text((cx, cy + 10), 'Grande (cap. 2)', fill=INK, font=F_NAME, anchor='mm')
        for nm, pts, y, half, *_ in [c for c in G2['COR2']]:
            if y < -11 and all(X0 - 5 < p[0] < X1 + 5 and Y0 - 5 < p[1] for p in pts):
                g.line([T(panel, *p) for p in pts], fill=(176, 190, 176), width=6)
    # a fenda (o vazio) e o poço: nas abas do capítulo 3
    if tb in ('G', 'H'):
        fx0, fy0, fx1, fy1 = FENDA
        g.rectangle([T(panel, fx0, fy0), T(panel, fx1, fy1)], fill=FENDA_FILL if tb == 'G' else (90, 100, 128), outline=INK, width=2)
        for k in range(12):
            yy = fy0 + 3 + k * 7.6
            dashed([T(panel, fx0 + 1, yy), T(panel, fx1 - 1, yy + 2.5)], (96, 108, 140), 1, 5)
        if tb == 'G':
            cx, cy = T(panel, (fx0 + fx1) / 2, 33.0)
            g.text((cx, cy - 9), 'A', fill=(214, 222, 240), font=font(15, True), anchor='mm')
            g.text((cx, cy + 9), 'FENDA', fill=(214, 222, 240), font=font(15, True), anchor='mm')
    # as salas do capítulo 3 desta aba (nas outras abas fundas: o contorno tracejado)
    for k, r in C3.items():
        x0, y0, x1, y1 = r.rect()
        if tb in r.tabs:
            fill = C3FILL[tb] if not r.fenda else ((170, 184, 214) if tb == 'G' else (184, 196, 226))
            if k == '14':
                g.rectangle([T(panel, x0, y0), T(panel, x1, y1)], fill=(70, 80, 110) if tb == 'G' else (120, 132, 168), outline=INK, width=3)
            else:
                g.rectangle([T(panel, x0, y0), T(panel, x1, y1)], fill=fill, outline=INK, width=3)
            for (pr, py0, py1) in r.parts[1:]:
                if k == '10':
                    g.rectangle([T(panel, pr[0], pr[1]), T(panel, pr[2], pr[3])], fill=(70, 140, 80), outline=INK, width=2)
        elif tb in ('G', 'H') or (tb == 'A' and r.hole):
            if tb != 'A':
                dashed([T(panel, x0, y0), T(panel, x1, y0), T(panel, x1, y1), T(panel, x0, y1), T(panel, x0, y0)], (150, 140, 130), 1, 8)
    # os corredores e o trajeto
    for nm, pts, y, half, a, b in COR3:
        if tab_of(y) != tb:
            continue
        P = [T(panel, *p) for p in pts]
        if (a, b) in PONTES:
            g.line(P, fill=(60, 50, 40), width=14)
            g.line(P, fill=(190, 160, 110), width=8)
        else:
            g.line(P, fill=(120, 86, 52), width=12)
            g.line(P, fill=(222, 196, 152), width=7)
        g.line(P, fill=ROUTE, width=3)
        if len(pts) > 1 and math.dist(pts[0], pts[-1]) > 3:
            arrow_mid(pts, ROUTE, panel)
    if tb == 'H':
        P = [T(panel, *p) for p in SAIDA_34]
        dashed(P, ROUTE, 4, 10)
        x, y = P[-1]
        g.polygon([(x - 12, y), (x, y - 8), (x, y + 8)], fill=ROUTE)
        g.text((x - 4, y + 12), '→ cap. 4', fill=ROUTE, font=F_NAME, anchor='rt')
    # os atalhos (verde) e as vistas (azul pontilhado) e os momentos (estrela numerada)
    if tb in ('G', 'F'):
        x, y = T(panel, (ATALHO_BIB[0] + ATALHO_BIB[2]) / 2, (ATALHO_BIB[1] + ATALHO_BIB[3]) / 2)
        g.text((x - 16, y + 4), 'atalho: sobe à', fill=(40, 100, 50), font=F_SM, anchor='rm')
        g.text((x - 16, y + 20), 'Biblioteca', fill=(40, 100, 50), font=F_SM, anchor='rm')
        if tb == 'F':
            g.rectangle([T(panel, ATALHO_BIB[0], ATALHO_BIB[1]), T(panel, ATALHO_BIB[2], ATALHO_BIB[3])], fill=(70, 140, 80), outline=INK, width=2)
    if tb == 'H':
        for nm, pp in ATALHOS3[1:]:
            dashed([T(panel, *p) for p in pp], (60, 130, 70), 5, 10)
    for a_, b_, txt, vt in VIEWS3:
        if vt == tb:
            dashed([T(panel, *a_), T(panel, *b_)], (60, 110, 220), 3, 5)
    for n, p, txt, ct in CINE:
        if ct == tb:
            x, y = T(panel, *p)
            pts = []
            for j in range(10):
                ang = -math.pi / 2 + j * math.pi / 5
                rr = 15 if j % 2 == 0 else 7
                pts.append((x + 22 + rr * math.cos(ang), y - 22 + rr * math.sin(ang)))
            g.polygon(pts, fill=(250, 200, 40), outline=INK)
            g.text((x + 22, y - 21), n, fill=INK, font=font(13, True), anchor='mm')
    # os números e nomes
    for k, r in C3.items():
        if tb not in r.tabs:
            continue
        x0, y0, x1, y1 = r.rect()
        cx, cy = T(panel, (x0 + x1) / 2, (y0 + y1) / 2)
        lc = (240, 240, 255) if k == '14' else INK
        nc = (255, 210, 120) if k == '14' else ROUTE
        if k == 'D':
            g.text((cx, cy - 30), 'D', fill=nc, font=F_NUM, anchor='mm')
            for j, ln in enumerate(['Até', 'a', 'Rocha']):
                g.text((cx, cy + j * 18), ln, fill=lc, font=F_NAME, anchor='mm')
            continue
        g.text((cx, cy - 16), k, fill=nc, font=F_NUM, anchor='mm')
        for j, ln in enumerate(wrap(r.short, 9 if x1 - x0 < 12 else 13)[:3]):
            g.text((cx, cy + 10 + j * 17), ln, fill=lc, font=F_NAME, anchor='mm')
        dy = r.yout - r.yin
        if abs(dy) > 0.5:
            tx, ty = T(panel, x1 - 2.0, y0 + 2.0)
            up = dy > 0
            g.polygon([(tx, ty - 9), (tx - 9, ty + 7), (tx + 9, ty + 7)] if up else [(tx, ty + 9), (tx - 9, ty - 7), (tx + 9, ty - 7)], fill=(60, 110, 190) if not up else (200, 120, 30))
            g.text((tx - 12, ty), ('%+.0f' % dy), fill=INK, font=F_SM, anchor='rm')
    # os furos: cheios na aba da sala; nas abas de cima (e na vista de cima, todas), o anel do poço passando
    for p, f, htabs in HOLE_LIST:
        if not (X0 <= p[0] <= X1 and Y0 <= p[1] <= Y1):
            continue
        if tb == 'A':
            ring(panel, p, COL_F[f], f < 5 and 'T' in htabs or f == 4 and any(t in ('2', 'T', 'S') for t in htabs))
        elif tb in htabs:
            ring(panel, p, COL_F[f], True)
        elif TABS.index(tb) < min(TABS.index(t) for t in htabs):
            ring(panel, p, COL_F[f], False)
    if SHOW_FACES:
        # a face 5 (o quadrado e o meio); nas abas onde os cinco aparecem juntos (cheios ou como anel)
        shown = [p for p, f, ht in HOLE_LIST if f == 5 and (tb == 'A' or tb in ht or TABS.index(tb) < min(TABS.index(t) for t in ht))]
        if len(shown) == 5:
            dashed([T(panel, *p) for p in P5 + [P5[0]]], COL_F[5], 4, 9)
            dashed([T(panel, *P5[0]), T(panel, *P5[2])], COL_F[5], 2, 6)
            dashed([T(panel, *P5[1]), T(panel, *P5[3])], COL_F[5], 2, 6)
            lx, ly_ = T(panel, bx0, by1)
            g.text((lx + 4, ly_ + 14), 'face 5', fill=COL_F[5], font=font(24, True))
        if tb == 'A':
            PP = [C2[i].hole for i in SQUARE4]
            vis = [p for p in PP if Y0 <= p[1]]
            fh = [h for i, (h, f) in HOLES1.items() if f == 3]
            dashed([T(panel, *p) for p in sorted(fh)], COL_F[3], 3, 8)
            lx, ly_ = T(panel, 82.8, 87.65)
            g.text((lx + 8, ly_ - 34), 'face 3', fill=COL_F[3], font=font(22, True))
            if vis:
                dashed([T(panel, *p) for p in [(84.0, 4.0), (52.0, 4.0)]], COL_F[4], 4, 9)
                g.text(T(panel, 60, -4), 'face 4 (o resto, ao norte)', fill=COL_F[4], font=font(18, True))
    nx_, ny_ = ox + PW - 40, TOP + 40
    g.polygon([(nx_, ny_ - 22), (nx_ - 9, ny_ + 6), (nx_ + 9, ny_ + 6)], fill=INK)
    g.text((nx_, ny_ + 18), 'N', fill=INK, font=F_SM, anchor='mm')
    sx, sy = ox + 14, TOP + PH - 20
    g.line([(sx, sy), (sx + 20 * K, sy)], fill=INK, width=3)
    g.text((sx + 10 * K, sy - 14), '20 m', fill=INK, font=F_SM, anchor='mm')

g.text((GAP, 18), 'Capítulo 3 · Eco · a planta (PROPOSTA)' + (' · com as faces e o mapa do caderno' if SHOW_FACES else ' · sem as faces'), fill=INK, font=F_T)
g.text((GAP, 74), 'A metade leste do mundo, 30 m abaixo do capítulo 2 (o recorte: x 36 a 106, y -18 a 147). A FENDA: a 1ª metade anda pelas bordas (-26 a -30 m)',
       fill=(90, 74, 52), font=F_LEG)
g.text((GAP, 102), 'e atravessa a boca do poço; a 2ª desce pela parede e anda pelo fundo (-44 m), embaixo do que já viu, até dar a volta no poço.', fill=(90, 74, 52), font=F_LEG)

# ══ O TRAJETO EM CORTE (a altura do chão, sala por sala) ══
py0 = TOP + PH + 50
g.text((GAP, py0 - 6), 'O TRAJETO EM CORTE: a altura do chão por onde o jogador passa (o capítulo 2 termina na Balança Grande, a -16 m)', fill=INK, font=font(24, True))
seq = [('18', 'Balança|Grande', -16.0, -16.0)] + [(k, C3[k].short.replace(' ', '|', 1), C3[k].yin, C3[k].yout) for k in ORDER]
gx0, gx1 = GAP + 150, W - GAP - 20
gy_top, gy_bot = py0 + 50, py0 + PROF_H - 70
YMAX, YMIN = -12.0, -48.0


def GY(y):
    return gy_top + (YMAX - y) / (YMAX - YMIN) * (gy_bot - gy_top)


for y in (-12, -16, -20, -26, -30, -34, -40, -44, -48):
    strong = y in (-20, -34)
    g.line([(gx0, GY(y)), (gx1, GY(y))], fill=(170, 150, 120) if strong else (214, 200, 172), width=2 if strong else 1)
    g.text((gx0 - 8, GY(y)), '%d m' % y, fill=INK, font=F_SM, anchor='rm')
for lab, a, b in [('subsolo|fundo', -12, -20), ('as|galerias', -20, -34), ('o fundo', -34, -48)]:
    for j, ln in enumerate(lab.split('|')):
        g.text((GAP, (GY(a) + GY(b)) / 2 - 8 + j * 16), ln, fill=(110, 90, 60), font=F_SM, anchor='lm')
step = (gx1 - gx0) / len(seq)
prev = None
for j, (lab, nm2, yin, yout) in enumerate(seq):
    xa, xb = gx0 + j * step + 6, gx0 + (j + 1) * step - 6
    g.line([(xa, GY(yin)), (xb, GY(yout))], fill=ROUTE if lab != '18' else (120, 140, 120), width=6)
    if prev is not None:
        g.line([(prev[0], GY(prev[1])), (xa, GY(prev[1])), (xa, GY(yin))], fill=(120, 86, 52), width=3)
    prev = (xb, yout)
    if lab == '14':
        g.line([((xa + xb) / 2, GY(-46)), ((xa + xb) / 2, GY(-12))], fill=(40, 90, 200), width=2)
        g.text(((xa + xb) / 2 + 4, GY(-13)), 'o poço do furo sobe até o céu', fill=(40, 90, 200), font=F_SM)
    g.text(((xa + xb) / 2, gy_bot + 8), ('s' + lab) if lab not in ('D',) else 'D', fill=ROUTE, font=font(18, True), anchor='mt')
    for i2, ln in enumerate(nm2.split('|')):
        g.text(((xa + xb) / 2, gy_bot + 30 + i2 * 16), ln, fill=INK, font=font(13), anchor='mt')

# ══ O CORTE LESTE-OESTE na boca do poço (y 112 a 132, projetado): o que fica em cima de quê ══
sy0 = TOP + PH + PROF_H + 40
g.text((GAP, sy0 - 6), 'O CORTE LESTE-OESTE NA BOCA DO POÇO (as salas entre y 108 e 132, projetadas): o capítulo 1 lá em cima, as galerias, a ponte e o fundo; os poços dos furos até o céu',
       fill=INK, font=font(22, True))
cx0, cx1 = GAP + 130, W - GAP - 20
SX0, SX1 = 52.0, 106.0
SYMAX, SYMIN = 16.0, -48.0
ctop, cbot = sy0 + 40, sy0 + SEC_H - 30


def CX(x):
    return cx0 + (x - SX0) / (SX1 - SX0) * (cx1 - cx0)


def CY(y):
    return ctop + (SYMAX - y) / (SYMAX - SYMIN) * (cbot - ctop)


g.rectangle([cx0, ctop, cx1, cbot], fill=(70, 66, 62))  # a rocha
for y in (10, 0, -10, -20, -30, -40):
    g.text((cx0 - 8, CY(y)), '%+d m' % y, fill=INK, font=F_SM, anchor='rm')
band = (108.0, 132.0)
SEC_LAB = []
for src, vn, vr, y0, y1 in VOLS12:
    if vr[3] > band[0] and vr[1] < band[1] and vr[2] > SX0 and not vn.startswith('a cisterna'):
        g.rectangle([CX(max(vr[0], SX0)), CY(min(y1, SYMAX)), CX(min(vr[2], SX1)), CY(y0)], fill=C1FILL if src == 'c1' else C2FILL, outline=C1LINE, width=2)
        SEC_LAB.append(((CX(max(vr[0], SX0)) + CX(min(vr[2], SX1))) / 2, (CY(min(y1, SYMAX)) + CY(y0)) / 2, vn.split(' (')[0]))
g.rectangle([CX(FENDA[0]), CY(FENDA_Y[1]), CX(FENDA[2]), CY(FENDA_Y[0])], fill=(30, 36, 56))
g.text(((CX(FENDA[0]) + CX(FENDA[2])) / 2, CY(-24)), 'a fenda', fill=(200, 210, 240), font=F_SM, anchor='mm')
for k in ('15', '16'):  # (as duas do sul ficam atrás do corte: só o contorno)
    x0, y0, x1, y1 = C3[k].rect()
    dashed([(CX(x0), CY(C3[k].top)), (CX(x1), CY(C3[k].top)), (CX(x1), CY(C3[k].floor)), (CX(x0), CY(C3[k].floor)), (CX(x0), CY(C3[k].top))], (200, 200, 220), 2, 8)
    g.text(((CX(x0) + CX(x1)) / 2, CY(C3[k].floor) - 12), 's%s (atrás, ao sul)' % k, fill=(210, 210, 230), font=F_SM, anchor='mm')
for k in ('5', '6', '13', '17', '14'):
    r = C3[k]
    if r.rect()[3] > band[0] and r.rect()[1] < band[1]:
        x0, y0, x1, y1 = r.rect()
        col = (40, 48, 74) if k == '14' else (C3FILL['G'] if r.floor > -34 else C3FILL['H'])
        g.rectangle([CX(max(x0, SX0)), CY(r.top), CX(min(x1, SX1)), CY(r.floor)], fill=col, outline=INK, width=2)
        lx_ = (CX(max(x0, SX0)) + CX(82.5)) / 2 if k == '13' else (CX(max(x0, SX0)) + CX(min(x1, SX1))) / 2
        g.text((lx_, (CY(r.top) + CY(r.floor)) / 2), 's' + k, fill=(255, 220, 130) if k == '14' else ROUTE, font=font(18, True), anchor='mm')
# a ponte (o corredor 5→6, a -28)
g.rectangle([CX(78.0), CY(-28.0 + 2.65), CX(98.0), CY(-28.0)], outline=(220, 190, 120), width=3)
g.text((CX(90), CY(-24.6)), 'a ponte 5→6', fill=(240, 220, 160), font=F_SM, anchor='mm')
# os poços dos furos até o céu
for k in FACE5 + [FACE5_MID]:
    hx, hy = C3[k].hole
    if not (band[0] - 10 <= hy <= band[1] + 12):
        continue
    x = CX(hx)
    g.rectangle([x - HOLE_R * (cx1 - cx0) / (SX1 - SX0), CY(SYMAX), x + HOLE_R * (cx1 - cx0) / (SX1 - SX0), CY(C3[k].top)], fill=(250, 244, 214) if k == FACE5_MID else (230, 226, 200))
g.text((CX(88.0), CY(SYMAX) + 10), 'o céu: uma moeda', fill=INK, font=F_SM, anchor='mt')
for x_, y_, t_ in SEC_LAB:
    g.text((x_, y_), t_, fill=INK, font=F_SM, anchor='mm')
g.line([(cx0, CY(0)), (cx1, CY(0))], fill=(120, 110, 100), width=1)
g.text((cx1 - 4, CY(0) - 4), 'o chão de cima (térreo, 0 m)', fill=(220, 210, 190), font=F_SM, anchor='rb')
for x in (60, 70, 80, 90, 100):
    g.text((CX(x), cbot + 6), 'x %d' % x, fill=INK, font=F_SM, anchor='mt')

# ══ O MAPA DO CADERNO (só na versão com as faces): deitado como no caderno (o norte para a direita), na escala dele, com todos os furos ══
yb = TOP + PH + PROF_H + SEC_H + 30
if SHOW_FACES:
    g.text((GAP, yb), 'O MAPA DO CADERNO, deitado como no caderno (o norte para a direita), 4× a escala dele (%.3f px/m): todas as salas dos capítulos 1 a 3 e os 15 furos' % SC3, fill=INK, font=font(22, True))
    KC = SC3 * 4.0
    u0, v0 = -BB3[3], BB3[0]
    mw, mh = (BB3[3] - BB3[1]) * KC, (BB3[2] - BB3[0]) * KC
    mx0, my0 = GAP + 40, yb + 40

    def CM(x, y):
        return (mx0 + (-y - u0) * KC, my0 + (x - v0) * KC)

    g.rectangle([mx0 - 10, my0 - 10, mx0 + mw + 10, my0 + mh + 10], fill=(244, 236, 214), outline=(150, 130, 100), width=2)
    for src, vn, vr, y0, y1 in VOLS12:
        if vn.startswith('a cisterna'):
            continue
        a_, b_ = CM(vr[0], vr[3]), CM(vr[2], vr[1])
        g.rectangle([a_, b_], outline=(200, 186, 160), width=1)
    for k, r in C3.items():
        vr = r.rect()
        a_, b_ = CM(vr[0], vr[3]), CM(vr[2], vr[1])
        g.rectangle([a_, b_], outline=(150, 166, 200), width=1)
    for p, f, ht in HOLE_LIST:
        x, y = CM(*p)
        rr = 1.5 * KC
        g.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 250, 225), outline=COL_F[f], width=3)
    # os desenhos das faces
    f2 = [h for i, (h, f) in HOLES1.items() if f == 2]
    f3 = sorted(h for i, (h, f) in HOLES1.items() if f == 3)
    dashed([CM(*p) for p in f2], COL_F[2], 2, 6)
    dashed([CM(*p) for p in f3], COL_F[3], 2, 6)
    dashed([CM(*p) for p in [C2[i].hole for i in SQUARE4] + [C2[SQUARE4[0]].hole]], COL_F[4], 3, 7)
    dashed([CM(*p) for p in P5 + [P5[0]]], COL_F[5], 3, 7)
    for f, p, dx, dy in [(1, HOLES1[1][0], -10, 14), (2, HOLES1[3][0], -30, -40), (3, HOLES1[11][0], 10, -36), (4, (68.0, -28.0), -30, -38), (5, M5, -70, -46)]:
        x, y = CM(*p)
        g.text((x + dx, y + dy), str(f), fill=COL_F[f], font=font(30, True))
    g.text((mx0 + mw + 30, my0), '← sul', fill=INK, font=F_SM)
    g.text((mx0 + mw + 30, my0 + 20), 'norte →', fill=INK, font=F_SM)
    g.text((mx0 + mw + 30, my0 + 60), 'Como o jogador vê: no caderno, o mapa fica deitado,', fill=INK, font=F_LEG)
    g.text((mx0 + mw + 30, my0 + 88), 'o norte para a direita. Os furos de cada capítulo', fill=INK, font=F_LEG)
    g.text((mx0 + mw + 30, my0 + 116), 'formam uma face: o 1 e o 2 à esquerda, em cima;', fill=INK, font=F_LEG)
    g.text((mx0 + mw + 30, my0 + 144), 'o 3 na diagonal do meio; o 4 à direita (o norte);', fill=INK, font=F_LEG)
    g.text((mx0 + mw + 30, my0 + 172), 'o 5 à esquerda, embaixo (o sudeste do mundo),', fill=INK, font=F_LEG)
    g.text((mx0 + mw + 30, my0 + 200), 'longe do 4. Os números e as linhas não aparecem', fill=INK, font=F_LEG)
    g.text((mx0 + mw + 30, my0 + 228), 'no jogo: só os furos.', fill=INK, font=F_LEG)
    if RES6:
        for p in RES6[3]:
            x, y = CM(*p)
            rr = 1.5 * KC
            g.ellipse([x - rr, y - rr, x + rr, y + rr], outline=(150, 150, 150), width=2)
        x, y = CM(*RES6[2])
        g.text((x, y), '(6?)', fill=(130, 130, 130), font=font(20, True), anchor='mm')
        g.text((mx0 + mw + 30, my0 + 270), 'Em cinza, (6?): um lugar que ainda sobra para a face 6', fill=(110, 110, 110), font=F_LEG)
        g.text((mx0 + mw + 30, my0 + 298), '(capítulo 4), com os seis poços livres até o céu.', fill=(110, 110, 110), font=F_LEG)

# a legenda
ly = TOP + PH + PROF_H + SEC_H + CAD_H + 40
items = [(C1FILL, 'capítulo 1'), (C2FILL, 'capítulo 2'), (C3FILL['G'], 'capítulo 3, as galerias (-20 a -34)'), (C3FILL['H'], 'capítulo 3, o fundo (abaixo de -34)'),
         (FENDA_FILL, 'a fenda (o vazio)'), ((222, 196, 152), 'corredor; em vermelho o TRAJETO (a seta é o sentido)'), ((250, 200, 40), 'momento de parar e olhar')]
x, row = GAP, 0
for col, t in items:
    wtxt = 70 + int(g.textlength(t, font=F_LEG))
    if x + wtxt > W - GAP:
        x, row = GAP, row + 1
    yy = ly + row * 34
    g.rectangle([x, yy, x + 30, yy + 22], fill=col, outline=INK, width=2)
    g.text((x + 40, yy + 1), t, fill=INK, font=F_LEG)
    x += wtxt
ly2 = ly + (row + 1) * 34 + 38
g.text((GAP, ly2 - 28), 'Furos: cheio = a sala do furo está nesta aba; anel = o poço dele passando (vai até o céu). Azul = a face 5 (este capítulo); vermelho = a 4; dourado = 1 a 3.',
       fill=INK, font=F_LEG)
g.text((GAP, ly2), 'Verde: atalhos. Azul pontilhado: o que se vê de onde. Triângulo azul: a sala desce (m). Estrela: momento de parar e olhar (o número é o da lista em docs/cap3/planta.md).',
       fill=INK, font=F_LEG)
g.text((GAP, ly2 + 30), 'O caminho: a Balança Grande → D (a escada escavada desce 10 m) → 1 a boca da fenda → 2, 3, 4 a oeste → 5 a galeria longa pela margem oeste até o poço → a ponte sobre a boca do poço →',
       fill=INK, font=F_LEG)
g.text((GAP, ly2 + 58), '6, 7, 8 pela margem leste, para o norte → 9 o vão (a fenda atravessada no meio) → 10 o Contador (o atalho para a Biblioteca) → 11 a descida pela parede → 12, 13 pelo fundo, para o sul →',
       fill=INK, font=F_LEG)
g.text((GAP, ly2 + 86), '14 o fundo do poço → 15 e 16 em volta dele, no fundo → 17 o altar → (o capítulo 4, a oeste). Face 5 = os furos das salas 5, 6, 15 e 16 num quadrado de %.0f m, e o da 14 no meio.' % L5,
       fill=INK, font=F_LEG)
im.save(OUT)
print('ok', W, H, OUT)
