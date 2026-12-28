#!/usr/bin/env python3
"""A MONTAGEM DO TRAILER DA STEAM (docs/TRAILER_STEAM.md).
  python3 tools/trailer/steam/monta.py <pasta dos clips>[,<outra pasta>] <musica.wav> <saida.mp4> [LARGURAxALTURA] [fps]
Cada linha de LISTA: (plano, de onde começa no clip, quanto dura, corte). Um plano sem clip é pulado e avisado. O som de cada plano é o do jogo
(<plano>.wav, de som.mjs), com entrada e saída curtas para o corte não estalar; por baixo, a música."""
import os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

# o caderno chega mais perto da folha, para a anotação se ler numa janela pequena: (x, y, tamanho), em fração do quadro
FOLHA = (0.16, 0.06, 0.76)
JANELA = (0.2, 0.2, 0.62)  # a janela de grade, com o Escrivão pequeno no fundo
LISTA = [
    ("abre_frase", 0.3, 3.7, None),
    ("abre_porta", 0.4, 3.2, None),
    ("cartao_naosabe", 0, 3.4, None),
    ("aprende_fogo", 0.1, 3.5, None),
    ("caderno_brasa", 0.1, 2.7, FOLHA),
    ("dado_voce", 0, 2.8, None),
    ("caderno_voce", 0.2, 2.4, FOLHA),
    ("caderno_ler", 0.2, 2.4, FOLHA),
    ("caderno_perg", 0.2, 2.4, FOLHA),
    ("cartao_faces", 0, 1.9, None),
    ("face_fogo", 0.2, 4.0, None),
    ("face_peso", 0.1, 3.5, None),
    ("face_eco", 0.2, 4.6, None),
    ("face_troca", 0.1, 4.0, None),
    ("face_deslizar", 0.2, 3.4, None),
    ("mundo_agua", 0, 2.8, None),
    ("mundo_cidade", 0, 2.8, None),
    ("mundo_abismo", 0, 2.8, None),
    ("mundo_casacheia", 0, 2.4, None),
    ("mundo_cinza", 0, 2.4, None),
    ("mundo_escrivao", 0.4, 3.6, JANELA),
    ("fim_dado", 0.4, 4.6, None),
    ("cartao_frase", 0, 3.2, None),
    ("cartao_logo", 0, 5.4, None),
]
# quanto a música baixa em cada plano (dB); fora daqui, 0
BAIXA = {"fim_dado": -9, "cartao_frase": -9}
SOM_DB = {"abre_porta": -7}

pastas, musica, saida = sys.argv[1].split(","), sys.argv[2], sys.argv[3]
W, H = map(int, (sys.argv[4] if len(sys.argv) > 4 else "1280x720").split("x"))
FPS = int(sys.argv[5]) if len(sys.argv) > 5 else 20


def acha(nome):
    return next((os.path.join(p, nome) for p in pastas if os.path.exists(os.path.join(p, nome))), None)


def roda(*a):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)


tmp = tempfile.mkdtemp()
planos, t = [], 0.0
for nome, de, dur, corte in LISTA:
    v = acha(nome + ".mp4")
    if not v:
        print("FALTA", nome)
        continue
    planos.append((nome, v, acha(nome + ".wav"), de, dur, corte, t))
    print(f"{t:5.1f}  {nome}")
    t += dur
total = t


def video(i):
    nome, v, _, de, dur, corte, _ = planos[i]
    f = f"crop=iw*{corte[2]}:ih*{corte[2]}:iw*{corte[0]}:ih*{corte[1]}," if corte else ""
    roda("-ss", str(de), "-t", str(dur), "-i", v, "-an", "-vf",
         f"{f}scale={W}:{H}:flags={'neighbor' if not nome.startswith('cartao') else 'lanczos'},fps={FPS},format=yuv420p,tpad=stop_mode=clone:stop_duration=1",
         "-t", str(dur), "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", f"{tmp}/{i:02d}.mp4")


with ThreadPoolExecutor(2) as ex:
    list(ex.map(video, range(len(planos))))
with open(f"{tmp}/l.txt", "w") as f:
    f.writelines(f"file '{tmp}/{i:02d}.mp4'\n" for i in range(len(planos)))

# a música, com o volume por trecho (rampas de 0,4 s), e os sons dos planos nos lugares deles
expr = "0"
for nome, _, _, _, dur, _, ini in planos:
    if nome in BAIXA:
        expr += f"+({BAIXA[nome]})*clip((t-{ini - 0.2:.3f})/0.4,0,1)*(1-clip((t-{ini + dur - 0.2:.3f})/0.4,0,1))"
ent = ["-i", musica]
g = [f"[0:a]aresample=48000,atrim=0:{total:.3f},volume='pow(10,({expr})/20)':eval=frame,afade=t=out:st={total - 2.5:.3f}:d=2.5[m]"]
nomes = "[m]"
for nome, _, a, de, dur, _, ini in planos:
    if not a:
        continue
    k = len(ent) // 2
    ent += ["-i", a]
    g.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={de}:{de + dur},asetpts=PTS-STARTPTS,volume={SOM_DB.get(nome, 0)}dB,"
             f"afade=t=in:d=0.03,afade=t=out:st={dur - 0.15:.3f}:d=0.15,adelay={int(ini * 1000)}:all=1[s{k}]")
    nomes += f"[s{k}]"
g.append(f"{nomes}amix=inputs={len(ent) // 2}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]")
roda(*ent, "-filter_complex", ";".join(g), "-map", "[a]", f"{tmp}/a.wav")
roda("-f", "concat", "-safe", "0", "-i", f"{tmp}/l.txt", "-i", f"{tmp}/a.wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
     "-movflags", "+faststart", saida)
print(f"{total:.1f} s → {saida} ({os.path.getsize(saida) // 1024} KB)")
