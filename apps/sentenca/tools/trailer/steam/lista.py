"""A ORDEM DO TRAILER DA STEAM: (plano, segundo do clip em que começa, quantas BATIDAS dura, corte da imagem, parte da música).
A 96 por minuto, uma batida tem 0,625 s. monta.py monta a imagem e o som por aqui; musica.py escreve a música por aqui."""
BT = 0.625
# o caderno chega mais perto da folha, para a anotação se ler numa janela pequena: (x, y, tamanho), em fração do quadro
FOLHA = (0.16, 0.06, 0.76)
LISTA = [
    ("dado_acorda", 0.75, 8, None, "Z"),  # acorda, leva um susto, olha em volta e diz a 1ª frase
    ("dado_acorda", 9.55, 6, None, "Z"),  # mais perto: a 2ª frase já começada, até o fim dela
    ("dado_acorda", 16.7, 3, None, "Z"),  # a mão o pega
    ("parede_a", 0.2, 3, None, "A"),
    ("parede_b", 0.2, 3, None, "A"),
    ("parede_abre", 0.1, 7, None, "A"),
    ("caderno_porta", 0.1, 4, FOLHA, "B"),
    ("cartao_acha", 0, 3, None, "B"),
    ("parede_palpite1", 0.8, 5, None, "B"),
    ("cartao_errou", 0, 3, None, "B"),
    ("caderno_ponte", 0.1, 4, FOLHA, "B"),
    ("parede_palpite2", 0.8, 5, None, "B"),
    ("cartao_faces", 0, 3, None, "C"),
    ("puz_lanterna", 0, 5, None, "C"),
    ("ponte_peso", 0, 5, None, "C"),
    ("puz_relogio", 0, 6, None, "C"),
    ("puz_cinza", 0, 6, None, "C"),
    ("puz_entulho", 0, 5, None, "C"),
    ("mundo_agua", 0, 5, None, "D"),
    ("mundo_cidade", 0.2, 5, None, "D"),
    ("mundo_abismo", 0.2, 5, None, "D"),
    ("mundo_escrivao", 0.4, 6, None, "D"),
    ("fim_tunel", 0.1, 6, None, "E"),
    ("fim_luz", 0.1, 5, None, "E"),
    ("cartao_logo", 0, 13, None, "F"),
]
FALAS = (4, 8, 14)  # as batidas em que o dado fala a primeira vez, fala a segunda e chega à mão
TEXTO = 1.7  # segundo do plano parede_abre em que a mensagem entra


def partes():
    P, t, ini = {}, 0.0, {}
    for nome, _, n, _, p in LISTA:
        ini[nome] = t
        P[p] = (P.get(p, (t,))[0], t + n * BT)
        t += n * BT
    P["texto"] = round((ini["parede_abre"] + TEXTO) / BT) * BT
    P["falas"] = [x * BT for x in FALAS]
    P["cortesC"] = [ini[x[0]] for x in LISTA if x[4] == "C"]
    return P
