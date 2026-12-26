# A PLANTA DO CAPÍTULO 6 · Atravessar · «O Silêncio» (APROVADA pelo Pedro, 24/12; docs/cap6/planta.md).
# (Os nomes das salas são PROVISÓRIOS e abstratos: só o lugar e o clima. Os de verdade são do `narrador`.)
# Lê as plantas dos capítulos 1 a 5 como estão (tools/planta/planta_cap5.py, que lê as outras) e NÃO grava nada: nem as delas, nem um
# planta_cap6.json (esse só nasce com a 1ª sala, depois da aprovação). Põe as 15 salas numa volta só, de -128 a -145 m, e confere tudo em 3D.
# Uso: python3 tools/planta/planta_cap6.py --checar                    (só as conferências)
#      python3 tools/planta/planta_cap6.py docs/cap6/planta_cap6.png   (o desenho)
# (precisa do Pillow)
import sys, os, math, io, contextlib, builtins

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ONLY_CHECK = '--checar' in sys.argv
OUT = ARGS[0] if ARGS else None

# ══ OS CAPÍTULOS 1 A 5, como estão (a planta do 5 roda inteira, calada; toda gravação dela vai para o nada, também a do planta_cap5.json) ══
_P5 = os.path.join(HERE, 'planta_cap5.py')
_open = builtins.open


def _ro_open(f, mode='r', *a, **k):
    return _open(os.devnull, 'w') if ('w' in mode or 'a' in mode) else _open(f, mode, *a, **k)


sys.path.insert(0, HERE)
_argv = sys.argv
sys.argv = ['planta_cap5.py', '--checar']
G5 = {'__file__': _P5, '__name__': 'planta_cap5', 'open': _ro_open}
SRC5 = _open(_P5).read()
builtins.open = _ro_open
try:
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            exec(compile(SRC5, _P5, 'exec'), G5)
        except SystemExit:
            pass
finally:
    builtins.open = _open
    sys.argv = _argv
if G5['problems']:
    print('A PLANTA DO CAPÍTULO 5 TEM PROBLEMAS (resolva antes):', *G5['problems'], sep='\n  ')
route, inter, vinter, seg_rect, R4 = G5['route'], G5['inter'], G5['vinter'], G5['seg_rect'], G5['R4']
VOLS15, CORS15 = list(G5['ALLVOLS']), list(G5['ALLCORS'])
# o ESPELHO da s15 do capítulo 5 é uma cópia da sala de cabeça para baixo, embaixo do chão dela (c5quasesemsom.ts): ocupa a rocha até -140
VOLS15.append(('c5', 'o reflexo da s15 do capítulo 5', G5['C5']['15'].rect(), -140.0, -130.0))
FACES, UM, R_UM, col = G5['FACES'], G5['UM'], G5['R_UM'], G5['col']
PORTAO6, BOCA6, ABISMO, ABISMO_Y = G5['PORTAO6'], G5['BOCA6'], G5['ABISMO'], G5['ABISMO_Y']
map_scale, COR_H, HOLE_R, VISTA = G5['map_scale'], G5['COR_H'], G5['HOLE_R'], G5['VISTA']

problems = []


def warn(*a):
    problems.append(' '.join(str(x) for x in a))


# ══ O CAPÍTULO 6 ══
# A ideia: A PRIMEIRA PAREDE. A sala 1 acaba numa lâmina lisa, sem uma palavra; por uma fresta estreita dela se vê, a vinte passos, a última sala do
# capítulo. A lâmina nunca foi dita, e o NÃO só atravessa o que foi dito. O capítulo é a volta inteira que se dá para chegar ao outro lado dela:
# norte, leste, sul, oeste, por fora e por baixo do abismo do capítulo 5. No fim, a lâmina se abre, e de volta à sala 1 são vinte passos.
C6 = {}


def put(num, short, rect, ent, ext, floor, top, yin, yout, kind='puzzle'):
    C6[num] = R4(num, short, short, rect, ent, ext, floor, top, yin, yout, ['L'], kind=kind)


# ── o norte: ensinar o NÃO, a tábua dela, VIDA ──
put('1', 'Papel em Pé', (22.0, 97.0, 36.0, 115.0), ('E', 100.0, 'W'), ('N', 29.0, 'N'), -130.0, -114.0, -128.0, -130.0)
put('2', 'Por um Triz', (20.0, 75.0, 36.0, 93.0), ('S', 29.0, 'N'), ('N', 26.0, 'N'), -132.0, -120.0, -130.0, -132.0)
put('3', 'Boca Fechada', (18.0, 53.0, 34.0, 71.0), ('S', 26.0, 'N'), ('E', 62.0, 'E'), -133.0, -123.0, -132.0, -133.0)
put('4', 'A Mais Nova', (38.0, 56.0, 50.0, 68.0), ('W', 62.0, 'E'), ('E', 64.0, 'E'), -133.0, -126.0, -133.0, -133.0, kind='cena')
put('5', 'Retrato', (54.0, 50.0, 68.0, 68.0), ('W', 64.0, 'E'), ('E', 58.0, 'E'), -134.0, -124.0, -133.0, -134.0, kind='respiro')
# ── o leste ──
put('6', 'Corrente de Ar', (72.0, 52.0, 84.5, 72.0), ('W', 58.0, 'E'), ('S', 78.0, 'S'), -136.0, -126.0, -134.0, -136.0)
put('7', 'Letra Miúda', (70.0, 76.0, 85.5, 94.0), ('N', 78.0, 'S'), ('S', 78.0, 'S'), -138.0, -131.5, -136.0, -138.0)
put('8', 'Lá no Fundo', (68.0, 98.0, 87.0, 118.0), ('N', 78.0, 'S'), ('S', 84.0, 'S'), -139.0, -132.0, -138.0, -139.0, kind='respiro')
# ── o sul ──
put('9', 'Vista Cansada', (78.0, 122.0, 94.0, 140.0), ('N', 84.0, 'S'), ('W', 130.0, 'W'), -141.0, -131.5, -139.0, -141.0)
put('10', 'Mal Contado', (58.0, 122.0, 74.0, 140.0), ('E', 130.0, 'W'), ('W', 125.0, 'W'), -142.0, -126.0, -141.0, -142.0)
put('11', 'Pescoço Duro', (38.0, 110.0, 54.0, 128.0), ('E', 125.0, 'W'), ('S', 46.0, 'S'), -143.0, -117.0, -142.0, -143.0)
put('12', 'Papel de Seda', (38.0, 132.0, 54.0, 145.5), ('N', 46.0, 'S'), ('W', 139.0, 'W'), -144.0, -134.0, -143.0, -144.0)
# ── o oeste: o silêncio, ele, o altar ──
put('13', 'Nem Ninguém', (22.0, 130.0, 34.0, 142.0), ('E', 139.0, 'W'), ('W', 136.0, 'W'), -144.0, -138.0, -144.0, -144.0, kind='respiro')
put('14', 'Passo Curto', (3.4, 130.0, 18.0, 145.5), ('E', 136.0, 'W'), ('N', 11.0, 'N'), -144.0, -134.0, -144.0, -144.0, kind='cena')
put('15', 'Vinte Passos', (3.4, 110.0, 18.0, 126.0), ('S', 11.0, 'N'), ('N', 14.5, 'N'), -145.0, -122.0, -144.0, -145.0, kind='altar')
ORDER = [str(i) for i in range(1, 16)]
LINKS6 = list(zip(ORDER, ORDER[1:]))
# a FRESTA: na lâmina entre a s1 e a s15 (4 m de rocha). Estreita demais para passar (0,5 m); depois do altar ela se abre (2,5 m)
FRESTA_Y = 112.5
FRESTA = [(18.0, FRESTA_Y), (22.0, FRESTA_Y)]
# o ELEVADOR DA CIDADE (abre na s5): 35 m para cima, até o corredor entre o cais e a s1 do capítulo 5
LIFT = (44.5, 50.25, 48.0, 53.75)
LIFT_Y = (-133.0, -95.0)
# a BOCA «DENTRO»: já está no jogo, na parede sul do abismo. Por dentro, é o alto da s11, e ali fica a mesa dela
# o capítulo 7 (reservado): a porta norte do altar, para a coluna do UM
PORTA7 = ((14.5, 110.0), -145.0)

COR6 = [('o portão → 1', [PORTAO6[0], (36.0, 100.0)], -128.0, 1.25, None, '1')]
for a, b in LINKS6:
    COR6.append(('corredor %s→%s' % (a, b), route(C6[a], C6[b]), C6[a].yout, 1.25, a, b))
COR6.append(('a fresta, aberta (do altar à s1)', FRESTA, -130.0, 1.25, '1', '15'))
COR6.append(('o elevador: embaixo, da s5', [(54.0, 52.0), (LIFT[2], 52.0)], -133.0, 1.25, '5', None))
COR6.append(('o elevador: em cima, ao cais', [(LIFT[0], 52.0), (36.25, 52.0)], -98.0, 1.25, None, None))
COR6.append(('a boca (do alto da s11 ao abismo)', [(45.0, 110.0), BOCA6[0]], BOCA6[1], 1.25, '11', None))

TIPO = {
    '1': 'dado · descoberta (o que ele atravessa, e a porta que não abre riscada)', '2': 'dado + Peso · a riscada se desfaz, a queda fica',
    '3': 'só língua · palavras que têm um NÃO dentro', '4': 'cena · a sentença dela (sem puzzle)', '5': 'respiro 1 · o mural de VIDA; o elevador da cidade',
    '6': 'os ecos como peça · quem passa pelo que você riscou', '7': 'máquina · leis que brigam entre si, só duas riscadas', '8': 'respiro 2 · o Contador e ela, ao fundo',
    '9': 'luz e escuro · apagar para ler', '10': 'máquina · uma corrente que não é sua: só se corta', '11': 'labirinto em pé · o que segura e o que solta (26 m de altura)',
    '12': 'frente e verso · a folha tem dois lados e um risco só, com Troca', '13': 'respiro 3 · a sala muda; a última folha', '14': 'cena · frente a frente (sem puzzle)',
    '15': 'porta-puzzle · a mais difícil, todas as faces · o último altar',
}

# ══ AS CONFERÊNCIAS ══
VOLS6 = [('c6', r.name, pr, y0, y1) for r in C6.values() for (pr, y0, y1) in r.parts] + [('c6', 'o elevador (o poço)', LIFT, LIFT_Y[0], LIFT_Y[1])]
CORS6 = [('c6', n, pts, y, h) for n, pts, y, h, a, b in COR6]
ALLVOLS, ALLCORS = VOLS15 + VOLS6, CORS15 + CORS6
# 1) salas contra salas, em 3D, dos seis capítulos, com 1 m de rocha ou mais entre elas na altura
for i, A in enumerate(VOLS6):
    for B in VOLS15 + VOLS6[i + 1:]:
        if inter(A[2], B[2]) and vinter(A[3] - 1.0, A[4] + 1.0, B[3], B[4]):
            warn('SALAS SE CRUZAM (ou têm menos de 1 m de rocha):', A[1], '×', B[1])
# 2) corredores contra salas e corredores
JUNTA = {frozenset(('o elevador: em cima, ao cais', 'cais → 1'))}  # (o elevador sai de lado no corredor do cais, como o retorno do 5 no 3→4)
for nm, pts, y, half, a, b in COR6:
    ends = {C6[k].name for k in (a, b) if k}
    if 'elevador' in nm:
        ends.add('o elevador (o poço)')
    if a is None and b == '1' or 'boca' in nm:
        ends.add('O Abismo')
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
# 3) corredores curtos, longos, que voltam ou que não são planos; portas perto da quina; alturas
COR_LEN = [(nm, sum(math.dist(p, q) for p, q in zip(pts, pts[1:]))) for nm, pts, y, half, a, b in COR6]
for nm, L in COR_LEN:
    if L < 3.2 - 0.01:
        warn('CORREDOR CURTO', nm, round(L, 2))
    if L > 20.0:
        warn('CORREDOR LONGO DEMAIS', nm, round(L, 1))
for a, b in LINKS6:
    if abs(C6[a].yout - C6[b].yin) > 0.01:
        warn('O CORREDOR %s→%s NÃO É PLANO' % (a, b))
for nm, pts, y, half, a, b in COR6:
    dirs = [(round((q[0] - p[0]) / math.dist(p, q)), round((q[1] - p[1]) / math.dist(p, q))) for p, q in zip(pts, pts[1:]) if math.dist(p, q) > 0.05]
    if any(u[0] == -v[0] and u[1] == -v[1] for u, v in zip(dirs, dirs[1:])):
        warn('CORREDOR VOLTA PARA TRÁS', nm)
for k, r in C6.items():
    x0, y0, x1, y1 = r.rect()
    for (px, py), (dx, dy) in (r.door(), r.entrance()):
        m = min(py - y0, y1 - py) if dx else min(px - x0, x1 - px)
        if m < 1.25 - 0.01:
            warn('PORTA PERTO DA QUINA', k, round(m, 2))
    if r.floor > min(r.yin, r.yout) + 0.01 or r.top < max(r.yin, r.yout) + 3.0:
        warn('ALTURAS ERRADAS NA SALA', k)
    if r.yout > r.yin + 0.01:
        warn('A SALA SOBE', k)
for k in ('1', '15'):  # a fresta e a porta do altar também não ficam na quina
    x0, y0, x1, y1 = C6[k].rect()
    if min(FRESTA_Y - y0, y1 - FRESTA_Y) < 1.25:
        warn('A FRESTA FICA NA QUINA DA', k)
# 4) no MAPA (uma aba nova só): 1,5 m ou mais entre as salas; nenhum corredor por cima de sala
MR = [(r.short, r.rect()) for r in C6.values()] + [('o elevador', LIFT)]
for i in range(len(MR)):
    for j in range(i + 1, len(MR)):
        if inter(MR[i][1], MR[j][1], -1.5):
            warn('NO MAPA, ENCOSTAM:', MR[i][0], '×', MR[j][0])
for nm, pts, y, half, a, b in COR6:
    ends = {C6[k].short for k in (a, b) if k} | ({'o elevador'} if 'elevador' in nm else set())
    for p, q in zip(pts, pts[1:]):
        for rn, rr in MR:
            if rn not in ends and inter(seg_rect(p, q, half), rr, 0.05):
                warn('NO MAPA, O CORREDOR', nm, 'PASSA POR CIMA DE', rn)
# 5) a metade de baixo e os 21 furos
for src, vn, vr, y0, y1 in VOLS6:
    if y1 > -86.0:
        warn('SOBE DEMAIS (pode tampar um furo ou cruzar a divisa):', vn)
TOTAL = sum(len(v) for v in FACES.values())
if TOTAL != 21 or any(len(v) != f for f, v in FACES.items()):
    warn('A CONTA NÃO FECHA EM 21:', TOTAL)
# 6) a coluna do UM, livre nos seis capítulos até o fundo
for src, vn, vr, y0, y1 in ALLVOLS:
    if vn != 'O Poço' and inter(col, vr, 0.0) and y0 < 0.0:
        warn('A COLUNA DO UM PASSA DENTRO DE', vn)
for src, cn, cpts, cy, ch in ALLCORS:
    if cy < 0.0 and any(inter(col, seg_rect(a_, b_, ch), 0.0) for a_, b_ in zip(cpts, cpts[1:])):
        warn('A COLUNA DO UM PASSA DENTRO DO', cn)
# 7) A FRESTA: o que se vê da s1. O olho anda pela sala, na linha da fresta; a parede do fundo do altar tem de ficar a menos de 38 m, e o peitoril
#    da fresta (o chão da s1) esconde o altar (vê-se a parede escrita, nunca o que há no chão)
OLHO1 = C6['1'].floor + 1.6
FUNDO_X = C6['15'].rect()[0]
LONGE, PERTO = C6['1'].rect()[2] - 0.4, C6['1'].rect()[0] + 0.4
D_LONGE, D_PERTO = LONGE - FUNDO_X, PERTO - FUNDO_X


def baixo(ex):  # o ponto mais baixo da parede do fundo que o olho em ex vê por cima do peitoril (a borda de lá, em x 18)
    return OLHO1 - 1.6 * (ex - FUNDO_X) / (ex - FRESTA[0][0])


if D_LONGE > VISTA:
    warn('PELA FRESTA NÃO SE VÊ O FUNDO:', round(D_LONGE, 1))
if baixo(PERTO) < C6['15'].floor + 3.0:
    warn('PELA FRESTA SE VÊ O ALTAR:', round(baixo(PERTO), 1))
if C6['15'].top < OLHO1 + 3.0:
    warn('A SALA DO ALTAR É BAIXA DEMAIS PARA A FRESTA')
# 8) a boca «DENTRO» cai dentro da s11 (na parede norte, com o teto acima dela)
r11 = C6['11']
if not (r11.rect()[0] + 1.5 < BOCA6[0][0] < r11.rect()[2] - 1.5 and r11.floor < BOCA6[1] and r11.top > BOCA6[1] + 3.2):
    warn('A BOCA DO ABISMO NÃO CAI NA S11')
if abs(BOCA6[0][1] - r11.rect()[1]) > 4.01:
    warn('A BOCA FICA LONGE DA S11')
# 9) a escala do mapa do caderno
RECTS = [v[2] for v in VOLS15 if not v[1].startswith(('a cisterna', 'a fenda', 'desvio'))]
SC_HOJE, BB_HOJE = map_scale(RECTS)
SC6, BB6 = map_scale(RECTS + [v[2] for v in VOLS6])
if SC6 < SC_HOJE - 1e-6:
    warn('A ESCALA DO MAPA CAI: %.3f → %.3f' % (SC_HOJE, SC6))

# ══ O ORÇAMENTO ══
ORC = {
    'gemas': [('6', 'ecos e giz, no avesso de uma lâmina'), ('9', 'C12, feita do que não está escrito'), ('12', 'sala'), ('cap. 2', 'O Arquivo Alto (segredo de volta)')],
    'folhas dela': [('5', 'p45, no caminho'), ('13', 'p46, no caminho')],
    'Escrivão': [('8', 'ao fundo, escrevendo'), ('14', 'frente a frente')],
    'perguntas do dado': [('3', 'NÃO (corredor 3→4)'), ('5', 'VIDA (corredor 5→6)')],
    'achados de palavra': [('3', 'CONDENADO, e as palavras com NÃO dentro: SEM, FORA'), ('5', 'VIDA'), ('7', 'FECHAR e QUEBRAR'), ('9', 'SEMPRE (corredor 8→9)'), ('11', 'DENTRO')],
    'respiros': [('5', ''), ('8', ''), ('13', '')],
    'momentos do Contador': [('8', 'fala pela única vez sem número'), ('5', 'o sino: a 4ª história, o Juiz (na cidade)'), ('6', 'o sino: a 5ª história, os cinco (na cidade)')],
    'ecos': [('1', 'ralos; atravessam as lâminas'), ('2', 'idem'), ('6', 'peça'), ('10', 'parados'), ('12', 'os últimos do jogo')],
    'pensamentos': [('4', '1'), ('5', '1'), ('8', '3'), ('14', '1'), ('15', '1')],
}
PEDIDO = {'gemas': 4, 'folhas dela': 2, 'Escrivão': 2, 'perguntas do dado': 2, 'respiros': 3}
for k, n in PEDIDO.items():
    if len(ORC[k]) != n:
        warn('O ORÇAMENTO NÃO FECHA:', k, len(ORC[k]), 'de', n)
if sum(int(t) for _, t in ORC['pensamentos']) > 8:
    warn('PENSAMENTOS DEMAIS')
if {s for s, _ in ORC['gemas']} & {'4', '5', '8', '11', '13', '14', '15'}:
    warn('GEMA EM SALA ONDE NÃO PODE')
if {s for s, _ in ORC['ecos']} & {'4', '8', '13', '14', '15'}:
    warn('ECO EM SALA ONDE NÃO PODE')
if [k for k in ORDER if C6[k].kind == 'respiro'] != [s for s, _ in ORC['respiros']]:
    warn('OS RESPIROS NÃO BATEM')
PASSEIO = sum(L for nm, L in COR_LEN if nm.startswith(('o portão', 'corredor')))

print('── conferências do capítulo 6 ──')
print('\n'.join(problems) if problems else 'nenhum problema: nada se cruza com os capítulos 1 a 5 nem entre si; nenhum corredor atravessa sala; nada encosta no mapa '
      '(uma aba nova); os 21 furos e a coluna do UM livres; a fresta mostra a parede do fundo e esconde o altar; a boca do abismo cai na s11; o orçamento fecha')
print('── a fresta: da s1 se vê a parede do fundo do altar a %.1f m (encostado nela) até %.1f m (do outro lado da sala); o ponto mais baixo que se vê é %.1f, %.1f m acima do chão do altar ──' %
      (D_PERTO, D_LONGE, baixo(PERTO), baixo(PERTO) - C6['15'].floor))
print('── a volta: %d salas para chegar ao outro lado de %.0f m de rocha; de volta, %.0f m de subida pela parede escrita ──' % (len(ORDER), FRESTA[1][0] - FRESTA[0][0], C6['1'].floor - C6['15'].floor))
print('── o elevador da cidade: %.0f m ──' % (-98.0 - LIFT_Y[0]))
print('── a conta dos furos: %d (o capítulo 6 não tem nenhum) ──' % TOTAL)
print('── o mapa do caderno: %.3f px/m hoje, %.3f com o capítulo 6; caixa x %.1f a %.1f, y %.1f a %.1f ──' % (SC_HOJE, SC6, BB6[0], BB6[2], BB6[1], BB6[3]))
print('── corredores (%.0f m no caminho) ──' % PASSEIO)
for nm, L in COR_LEN:
    print('  %-40s %5.1f m' % (nm, L))
print('── as salas ──')
for k in ORDER:
    r = C6[k]
    x0, y0, x1, y1 = r.rect()
    print('  %-3s %-24s %4.1f × %4.1f m  chão %+.0f, entra %+.0f, sai %+.0f, teto %+.1f  %s' % (k, r.short, x1 - x0, y1 - y0, r.floor, r.yin, r.yout, r.top, TIPO[k]))
print('── o orçamento ──')
for k, v in ORC.items():
    print('  %-22s %d%s: %s' % (k, len(v), ' de %d' % PEDIDO[k] if k in PEDIDO else '', '; '.join('s%s %s' % (s, t) if s[0].isdigit() else '%s %s' % (s, t) for s, t in v)))

# ══ NO JOGO (como o JOGO5 da planta do capítulo 5): as salas que já existem, com a caixa, a porta e a entrada nas coordenadas LOCAIS de cada uma ══
rot4 = G5['rot4']
ANTES = len(problems)
JOGO6 = {  # a sala: (o nome no jogo, o giro, a origem no plano, a caixa local x0 x1 z0 z1, a porta, a entrada)
    # (papel em pé; entra-se pelo LESTE, num patamar a +2 (-128), vindo do portão PEQUENO do abismo; sai-se pela parede do norte, no chão (-130). A
    # fresta da lâmina lisa fica na parede do oeste, em z -2,5 (112,5 do mundo))
    '1': ('Papel em Pé', 'N', (29.0, 115.0), (-7.0, 7.0, -18.0, 0.0), ('B', 0.0), ('R', -15.0)),
    # (por um triz; entra-se pelo SUL, num patamar a +2 (-130), vindo da s1; sai-se pela parede do norte, no chão (-132), para a s3)
    '2': ('Por um Triz', 'N', (28.0, 93.0), (-8.0, 8.0, -18.0, 0.0), ('B', -2.0), ('F', 1.0)),
    # (boca fechada; entra-se pelo SUL, num patamar a +1 (-132), vindo da s2; sai-se pela parede do leste, no chão (-133), para a s4)
    '3': ('Boca Fechada', 'N', (26.0, 71.0), (-8.0, 8.0, -18.0, 0.0), ('R', -9.0), ('F', 0.0)),
    # (a mais nova; entra-se pelo OESTE, vindo da s3; sai-se pela parede do leste, para a s5; tudo no chão (-133))
    '4': ('A Mais Nova', 'N', (44.0, 68.0), (-6.0, 6.0, -12.0, 0.0), ('R', -4.0), ('L', -6.0)),
    # (retrato; entra-se pelo OESTE, num patamar a +1 (-133), vindo da s4; sai-se pela parede do leste, no chão (-134), para a s6)
    '5': ('Retrato', 'N', (61.0, 68.0), (-7.0, 7.0, -18.0, 0.0), ('R', -10.0), ('L', -4.0)),
    # (corrente de ar; entra-se pelo OESTE, num patamar a +2 (-134), vindo da s5; sai-se pela parede do sul, no chão (-136), para a s7)
    '6': ('Corrente de Ar', 'N', (78.25, 72.0), (-6.25, 6.25, -20.0, 0.0), ('F', -0.25), ('L', -14.0)),
    # (letra miúda; entra-se pelo NORTE, num patamar a +2 (-136), vindo da s6; sai-se pela parede do sul, no chão (-138), para a s8)
    '7': ('Letra Miúda', 'N', (77.75, 94.0), (-7.75, 7.75, -18.0, 0.0), ('F', 0.25), ('B', 0.25)),
    # (lá no fundo; entra-se pelo NORTE, num patamar a +1 (-138), vindo da s7; sai-se pela parede do sul, no chão (-139), para a s9)
    '8': ('Lá no Fundo', 'N', (77.5, 118.0), (-9.5, 9.5, -20.0, 0.0), ('F', 6.5), ('B', 0.5)),
    # (vista cansada; entra-se pelo NORTE, num patamar a +2 (-139), vindo da s8; sai-se pela parede do oeste, no chão (-141), para a s10)
    '9': ('Vista Cansada', 'N', (86.0, 140.0), (-8.0, 8.0, -18.0, 0.0), ('L', -10.0), ('B', -2.0)),
    # (mal contado; entra-se pelo LESTE, numa passarela a +1 (-141), vindo da s9; sai-se pela parede do oeste, no chão (-142), para a s11)
    '10': ('Mal Contado', 'N', (66.0, 140.0), (-8.0, 8.0, -18.0, 0.0), ('L', -15.0), ('R', -10.0)),
    # (pescoço duro; entra-se pelo LESTE, num patamar a +1 (-142), vindo da s10; sai-se pela parede do sul, no chão (-143), para a s12. A boca do abismo fica no alto da
    # parede do norte, em x -1 (45 do mundo))
    '11': ('Pescoço Duro', 'N', (46.0, 128.0), (-8.0, 8.0, -18.0, 0.0), ('F', 0.0), ('R', -3.0)),
    # (papel de seda; entra-se pelo NORTE, num patamar a +1 (-143), vindo da s11; sai-se pela parede do oeste, no chão (-144), para a s13)
    '12': ('Papel de Seda', 'N', (46.0, 145.5), (-8.0, 8.0, -13.5, 0.0), ('L', -6.5), ('B', 0.0)),
    # (nem ninguém; entra-se pelo LESTE, vindo da s12; sai-se pela parede do oeste, para a s14; tudo no chão (-144))
    '13': ('Nem Ninguém', 'N', (28.0, 142.0), (-6.0, 6.0, -12.0, 0.0), ('L', -6.0), ('R', -3.0)),
    # (passo curto; entra-se pelo LESTE, vindo da s13; sai-se pela parede do norte, para a s15; tudo no chão (-144))
    '14': ('Passo Curto', 'N', (10.7, 145.5), (-7.3, 7.3, -15.5, 0.0), ('B', 0.3), ('R', -9.5)),
    # (vinte passos; entra-se pelo SUL, num patamar a +1 (-144), vindo da s14; a porta da luz fica na parede do norte, no chão (-145). A volta à s1 sai pela parede do
    # leste, a +15 (-130), em z -13,5)
    '15': ('Vinte Passos', 'N', (10.7, 126.0), (-7.3, 7.3, -16.0, 0.0), ('B', 3.8), ('F', 0.3)),
}
for k, (nm, d, (ox, oy), (lx0, lx1, lz0, lz1), (es, ea), (ns, na)) in JOGO6.items():
    r = C6[k]
    P = lambda lx, lz: (ox + rot4(d, lx, lz)[0], oy + rot4(d, lx, lz)[1])
    pts = [P(lx0, lz0), P(lx1, lz1)]
    rect = (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
    if any(abs(a - b) > 0.01 for a, b in zip(rect, r.rect())):
        warn('A SALA %s NO JOGO NÃO CAI NA CAIXA DA PLANTA: %s × %s' % (k, rect, r.rect()))
    door = {'B': (ea, lz0), 'L': (lx0, ea), 'R': (lx1, ea), 'F': (ea, lz1)}[es]
    ent = {'F': (na, lz1), 'L': (lx0, na), 'R': (lx1, na), 'B': (na, lz0)}[ns]
    if math.dist(P(*door), r.door()[0]) > 0.01 or math.dist(P(*ent), r.entrance()[0]) > 0.01:
        warn('A PORTA OU A ENTRADA DA SALA %s NO JOGO NÃO BATE COM A PLANTA: %s %s × %s %s' % (k, P(*door), P(*ent), r.door()[0], r.entrance()[0]))
JS6 = os.path.join(HERE, '..', '..', 'src', 'scene', 'planta_cap6.json')
print('── no jogo (src/scene/planta_cap6.json) ──')
print('  ' + ', '.join('s%s %s' % (k, v[0]) for k, v in JOGO6.items()) + (' (caixas, portas e entradas batem com a planta)' if len(problems) == ANTES else ''))
if len(problems) > ANTES:
    print('\n'.join(problems[ANTES:]))
else:
    import json
    with _open(JS6, 'w') as fh:  # (o 0 de cada sala é o chão dela; a aba do caderno é uma só, a do capítulo: L)
        json.dump({'_': 'gerado por tools/planta/planta_cap6.py (não edite à mão)',
                   'salas': [{'n': nm, 'd': d, 'x': ox, 'z': oy, 'andar': 'L', 'saida': [es, ea], 'entrada': [ns, na], 'y': C6[k].floor}
                             for k, (nm, d, (ox, oy), _b, (es, ea), (ns, na)) in JOGO6.items()]}, fh, ensure_ascii=False, indent=1)

if ONLY_CHECK or not OUT:
    sys.exit(1 if problems else 0)

# ══ O DESENHO ══
from PIL import Image, ImageDraw, ImageFont


def font(sz, bold=False):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(p, sz) if os.path.exists(p) else ImageFont.load_default(sz)


INK, PAPEL, QUADRO = (44, 36, 52), (238, 232, 222), (246, 242, 234)
SALA, CENA, RESP, ALTAR = (214, 216, 226), (246, 214, 190), (204, 228, 214), (244, 226, 160)
FUNDO, ROCHA, CAMINHO, VERDE = (52, 52, 62), (150, 144, 148), (176, 52, 32), (24, 118, 70)
AGUA, GIZ, AZUL, OURO = (70, 130, 200), (250, 246, 236), (40, 90, 190), (180, 130, 20)
F_T, F_H, F_N, F_M, F_L, F_S = font(44, True), font(28, True), font(26, True), font(19, True), font(19), font(16)
COR_KIND = {'puzzle': SALA, 'cena': CENA, 'respiro': RESP, 'altar': ALTAR}
W, H = 2320, 3080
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


def bola(x, y, t, cor, r=17, tinta=INK, f=F_M):
    g.ellipse([x - r, y - r, x + r, y + r], fill=cor, outline=INK, width=2)
    g.text((x, y), t, fill=tinta, font=f, anchor='mm')


def seta(p, q, cor):
    L = math.dist(p, q)
    ux, uy, mx, my = (q[0] - p[0]) / L, (q[1] - p[1]) / L, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
    g.polygon([(mx + ux * 15, my + uy * 15), (mx - ux * 9 - uy * 12, my - uy * 9 + ux * 12), (mx - ux * 9 + uy * 12, my - uy * 9 - ux * 12)], fill=cor)


g.text((40, 26), 'SENTENÇA · a planta do capítulo 6 · Atravessar · «O Silêncio»', fill=INK, font=F_T)
g.text((40, 86), 'Da primeira sala já se vê a última, por uma fresta. Falta uma parede. O capítulo é a volta inteira até o outro lado dela. Nomes provisórios.', fill=INK, font=F_L)

# ── 1. a planta (o norte para cima) ──
PX, PY, K = 40, 170, 15.2
WX0, WY0, WX1, WY1 = 1.0, 46.0, 98.0, 148.0


def T(x, y):
    return (PX + (x - WX0) * K, PY + (y - WY0) * K)


def caixa(r, **kw):
    g.rectangle([T(r[0], r[1]), T(r[2], r[3])], **kw)


g.text((PX, PY - 42), 'O MAPA', fill=INK, font=F_H)
g.text((PX + 130, PY - 36), 'visto de cima, o norte para cima; 1 quadrado = 10 m; em vermelho, o caminho', fill=INK, font=F_L)
caixa((WX0, WY0, WX1, WY1), fill=QUADRO, outline=INK, width=2)
for x in range(10, 98, 10):
    g.line([T(x, WY0), T(x, WY1)], fill=(230, 224, 212))
for y in range(50, 148, 10):
    g.line([T(WX0, y), T(WX1, y)], fill=(230, 224, 212))
# o abismo do capítulo 5, no meio da volta
caixa(ABISMO, fill=(222, 218, 232), outline=(150, 140, 170), width=2)
x, y = T(52, 90.5)
g.text((x, y), 'o abismo do\ncapítulo 5\n(o lago, a -128)', fill=(96, 86, 120), font=F_L, anchor='mm', align='center')
# a coluna do UM (o capítulo 7)
x, y = T(*UM)
rr = R_UM * K
g.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(252, 244, 214), outline=OURO, width=4)
g.text((x, y - rr - 6), 'a luz do primeiro\ndia: o capítulo 7', fill=(140, 100, 20), font=F_S, anchor='md', align='center')
verde = ('fresta', 'elevador', 'boca')
for nm, pts, y, half, a, b in COR6:
    g.line([T(*p) for p in pts], fill=(226, 214, 196), width=int((0.9 if 'fresta' in nm else 2.5) * K), joint='curve')
for r in C6.values():
    caixa(r.rect(), fill=COR_KIND[r.kind], outline=INK, width=3)
for nm, pts, y, half, a, b in COR6:
    cor = VERDE if any(v in nm for v in verde) else CAMINHO
    PT = [T(*p) for p in pts]
    g.line(PT, fill=cor, width=6, joint='curve')
    p, q = max(zip(PT, PT[1:]), key=lambda s: math.dist(*s))
    seta(p, q, cor)
# a linha do olhar, da s1 à parede do fundo
tracejado([T(35.0, FRESTA_Y), T(FUNDO_X, FRESTA_Y)], AZUL, 4)
g.text(T(22.4, 109.6), 'pela fresta se vê\na última sala', fill=AZUL, font=F_S)
caixa(LIFT, fill=(190, 230, 200), outline=VERDE, width=4)
g.text(T(37.2, 47.6), 'o elevador sobe ao cais da cidade (35 m)', fill=VERDE, font=F_S)
for p, t, xy in ((PORTAO6[0], 'o portão «PEQUENO»', (41.0, 98.6)), (BOCA6[0], 'a boca «DENTRO»', (46.4, 103.9))):
    a, b = T(*p)
    g.rectangle([a - 9, b - 9, a + 9, b + 9], fill=GIZ, outline=INK, width=3)
    g.text(T(*xy), t, fill=INK, font=F_S)
a, b = T(*PORTA7[0])
g.rectangle([a - 9, b - 9, a + 9, b + 9], fill=(252, 226, 130), outline=INK, width=3)
SIMB = {}
for k, s, cor in (('gemas', 'G', (70, 200, 220)), ('folhas dela', 'F', (222, 190, 140)), ('Escrivão', 'E', (120, 110, 130))):
    for sala, t in ORC[k]:
        SIMB.setdefault(sala, []).append((s, cor))
SIMB.setdefault('8', []).append(('C', (240, 236, 224)))
SIMB.setdefault('11', []).append(('M', (232, 170, 150)))
for r in C6.values():
    x0, y0, x1, y1 = r.rect()
    x, y = T(x0 + 0.5, y0 + 0.4)
    g.text((x, y), r.num, fill=INK, font=F_N)
    yy = y + 34
    for ln in quebra(r.short, F_M, (x1 - x0) * K - 16):
        g.text((x, yy), ln, fill=INK, font=F_M)
        yy += 24
    g.text((x, yy), '%d m' % r.floor, fill=(110, 96, 120), font=F_S)
    X, Y = T(x1, y1)
    for i, (s, cor) in enumerate(SIMB.get(r.num, [])):
        bola(X - 28 - i * 40, Y - 28, s, cor, tinta=GIZ if s == 'E' else INK)
PB = PY + (WY1 - WY0) * K

# ── 2. à direita ──
RX = int(PX + (WX1 - WX0) * K + 40)
RW = W - RX - 40
y = PY - 42
g.text((RX, y), 'COMO LER', fill=INK, font=F_H)
y += 48
for cor, t in ((SALA, 'sala de puzzle'), (RESP, 'respiro (5, 8 e 13)'), (CENA, 'cena, sem puzzle (4 e 14)'), (ALTAR, 'o último altar (15)')):
    g.rectangle([RX, y, RX + 34, y + 24], fill=cor, outline=INK, width=2)
    g.text((RX + 46, y + 1), t, fill=INK, font=F_L)
    y += 33
for s, cor, t in (('G', (70, 200, 220), 'gema'), ('F', (222, 190, 140), 'folha dela (no caminho)'), ('E', (120, 110, 130), 'o Escrivão aparece'), ('C', (240, 236, 224), 'o Contador fala'), ('M', (232, 170, 150), 'a mesa dela (segredo)')):
    bola(RX + 17, y + 13, s, cor, tinta=GIZ if s == 'E' else INK)
    g.text((RX + 46, y + 2), t, fill=INK, font=F_L)
    y += 38
g.line([(RX, y + 12), (RX + 34, y + 12)], fill=VERDE, width=6)
y = para(RX + 46, y + 1, 'atalho: abre por dentro', w=RW - 46) + 14
g.text((RX, y), 'SALA POR SALA', fill=INK, font=F_H)
y += 44
for k in ORDER:
    g.text((RX, y), k, fill=CAMINHO, font=F_M)
    y = para(RX + 40, y, TIPO[k], w=RW - 40, f=F_S, dy=21) + 8
y += 8
g.text((RX, y), 'AS 4 GEMAS', fill=INK, font=F_H)
y += 42
for t in ('sala 6: no avesso de uma lâmina, com o eco', 'sala 9: a constelação feita do que não está escrito', 'sala 12', 'de volta ao capítulo 2: O Arquivo Alto'):
    y = para(RX, y, '· ' + t, w=RW, f=F_S, dy=21) + 6

# ── 3. a primeira parede, em corte: a s15 e a s1 lado a lado ──
AX, AY, AK = 40, int(PB + 118), 26.0
g.text((AX, AY - 78), 'A PRIMEIRA PAREDE', fill=INK, font=F_H)
g.text((AX + 330, AY - 72), 'cortada de lado, olhando para o norte: o começo e o fim do capítulo são os dois lados da mesma lâmina', fill=INK, font=F_L)
YT, YB = -113.0, -147.0
AKY = 17.5


def U(x, h):
    return (AX + 70 + (x - 1.0) * AK, AY + (YT - h) * AKY)


g.rectangle([U(1, YT), U(42, YB)], fill=ROCHA, outline=INK, width=3)
r1, r15 = C6['1'], C6['15']
g.rectangle([U(r15.rect()[0], r15.top), U(r15.rect()[2], r15.floor)], fill=(226, 224, 226), outline=INK, width=3)
g.rectangle([U(r1.rect()[0], r1.top), U(r1.rect()[2], r1.floor)], fill=(226, 224, 226), outline=INK, width=3)
g.rectangle([U(36, -124.6), U(42, -128)], fill=(210, 206, 214), outline=INK, width=2)
g.rectangle([U(36, -128), U(42, -129.0)], fill=AGUA)
# as linhas escritas na parede do altar (o fundo) e nas lâminas da s1; a lâmina do meio, lisa
for i in range(20):
    a, b = U(r15.rect()[0] + 0.15, -123.0 - i * 1.05)
    g.line([(a, b), (a + 20, b)], fill=(110, 104, 120), width=5)
for i in range(4):
    lx = 24.6 + i * 2.7
    p, q = U(lx, -116.5 - (i % 2) * 2.2), U(lx + 0.45, -130)
    g.rectangle([p, q], fill=(176, 172, 180), outline=INK)
    for j in range(5):
        a, b = U(lx, -120.0 - j * 1.6)
        g.line([(a, b), (a + 11, b)], fill=GIZ, width=3)
# a fresta e o olhar
g.rectangle([U(18, -124.5), U(22, -130)], fill=(236, 234, 236), outline=INK, width=2)
ex, ey = U(23.4, OLHO1)
g.ellipse([ex - 8, ey - 22, ex + 8, ey - 6], fill=CAMINHO)
g.line([(ex, ey - 6), (ex, U(0, -130)[1])], fill=CAMINHO, width=8)
low = OLHO1 - 1.6 * (23.4 - FUNDO_X) / (23.4 - 18.0)
tracejado([(ex, ey - 14), U(FUNDO_X + 0.9, low)], AZUL, 3)
tracejado([(ex, ey - 14), U(FUNDO_X + 0.9, -124.0)], AZUL, 3)
# a escada que sai da parede depois do altar
g.line([U(16.8, -145), U(5.2, -140.2), U(16.8, -135.2), U(6.4, -131.2), U(18, -130.0)], fill=VERDE, width=6, joint='curve')
g.rectangle([U(7.6, -143.8), U(9.6, -145)], fill=ALTAR, outline=INK, width=2)
g.text(U(10.0, -143.9), 'o altar', fill=INK, font=F_S)
g.text(U(5.2, -123.0), '15 · Vinte Passos', fill=INK, font=F_M)
g.text(U(23.0, -114.4), '1 · Papel em Pé', fill=INK, font=F_M)
x, y = U(20, -119.0)
g.text((x, y), 'a lâmina\nlisa', fill=GIZ, font=F_M, anchor='mm', align='center')
g.text(U(36.4, -125.0), 'o portão', fill=INK, font=F_S)
g.text(U(22.6, -131.2), 'daqui ele parte, e aqui ele volta', fill=GIZ, font=F_M)
for hh in range(-115, -147, -5):
    a, b = U(1, hh)
    g.text((a - 8, b), '%d' % hh, fill=INK, font=F_S, anchor='rm')
TX = int(U(42, 0)[0] + 50)
y = AY
g.text((TX, y), 'TRÊS VEZES A MESMA PAREDE', fill=INK, font=F_H)
y += 50
for n, t in (
    ('1', 'Sala 1: por uma fresta de meio metro, ele vê uma parede inteira escrita. É a sala mais clara do capítulo e está a vinte passos. Ele arremessa o NÃO na lâmina, e o dado quica: ninguém nunca disse nada dela. A água que veio com ele some numa trinca. É o último som de água do jogo.'),
    ('2', 'Catorze salas de volta: norte, leste, sul, oeste, em redor do abismo. As lâminas ficam mais ralas e a escrita também, até a 13 e a 14, sem nenhuma palavra.'),
    ('3', 'Sala 15: ele está dentro do que viu. O último altar devolve o dado igual. As linhas da parede saem da pedra e viram degraus, a fresta se abre, e do outro lado está a sala 1.'),
    ('4', 'Ao lado do altar abre-se outra porta. Atrás dela, a luz do primeiro dia, pela primeira vez desde o capítulo 4. É por onde se desce ao capítulo 7.'),
):
    bola(TX + 17, y + 16, n, (250, 210, 90))
    y = para(TX + 46, y, t, w=W - TX - 90) + 16

# ── 4. a descida ──
DY = int(AY + (YT - YB) * AKY + 130)
g.text((40, DY - 60), 'A DESCIDA', fill=INK, font=F_H)
g.text((220, DY - 54), 'a altura de cada sala na ordem do caminho: só 17 m. Aqui quase não se desce: dá-se a volta. No fim, em verde, a volta à sala 1', fill=INK, font=F_L)
DX0, DX1, DH = 110, W - 60, H - DY - 110
HA, HB = -112.0, -147.0


def D(h):
    return DY + (HA - h) / (HA - HB) * DH


for hh in range(-115, -147, -5):
    g.line([(DX0, D(hh)), (DX1, D(hh))], fill=(214, 206, 194), width=1)
    g.text((DX0 - 10, D(hh)), '%d' % hh, fill=INK, font=F_S, anchor='rm')
cw = (DX1 - DX0) / 15
prev = (DX0, D(-128))
for i, k in enumerate(ORDER):
    r = C6[k]
    xa, xb = DX0 + i * cw + 12, DX0 + (i + 1) * cw - 12
    g.rectangle([xa, D(r.top), xb, D(r.floor)], fill=COR_KIND[r.kind], outline=INK, width=2)
    g.line([prev, (xa, D(r.yin)), (xb, D(r.yout))], fill=CAMINHO, width=5, joint='curve')
    prev = (xb, D(r.yout))
    fy = D(r.floor) + 5
    g.text(((xa + xb) / 2, fy), k, fill=INK, font=F_N, anchor='ma')
    for j, ln in enumerate(quebra(r.short, F_S, cw - 6)):
        g.text(((xa + xb) / 2, fy + 32 + j * 19), ln, fill=INK, font=F_S, anchor='ma')
x11 = DX0 + 10.5 * cw
g.rectangle([x11 - 16, D(-117.8), x11 + 16, D(-121)], fill=GIZ, outline=INK, width=3)
g.text((x11 - 24, D(-119.4)), 'a boca', fill=INK, font=F_S, anchor='rm')
tracejado([(prev[0] - 30, D(-130)), (prev[0] - 30, D(-113.2)), (DX0 + 0.5 * cw, D(-113.2)), (DX0 + 0.5 * cw, D(-129))], VERDE, 4)
im.save(OUT)
print('ok', W, H, OUT)
