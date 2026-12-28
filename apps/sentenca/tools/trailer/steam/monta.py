#!/usr/bin/env python3
"""A MONTAGEM DO TRAILER DA STEAM (docs/TRAILER_STEAM.md).
  python3 tools/trailer/steam/monta.py <pasta dos clips>[,<outra pasta>] <musica.wav> <saida.mp4> [LARGURAxALTURA] [fps]
A ordem está em lista.py. Um plano sem clip é pulado e avisado. O som de cada plano é o do jogo
(<plano>.wav, de som.mjs), com entrada e saída curtas para o corte não estalar; por baixo, a música."""
import os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from lista import BT, LISTA, TEXTO

# quanto a música baixa em cada plano (dB); fora daqui, 0
SOBRE = {"parede_b": ("cartao_naosabe", TEXTO)}  # plano: (cartão, segundo do plano em que o texto entra)
BRANCO = {"fim_luz": 0.7}  # plano: quantos segundos, no fim dele, a imagem leva para chegar ao branco puro (de onde nasce o cartão do nome)
BAIXA = {}
SOM_DB = {"dado_acorda": 6}

pastas, musica, saida = sys.argv[1].split(","), sys.argv[2], sys.argv[3]
W, H = map(int, (sys.argv[4] if len(sys.argv) > 4 else "1280x720").split("x"))
FPS = int(sys.argv[5]) if len(sys.argv) > 5 else 20


def acha(nome):
    return next((os.path.join(p, nome) for p in pastas if os.path.exists(os.path.join(p, nome))), None)


# (todos os pedaços no MESMO formato de cor: senão o vídeo emendado muda de formato no meio, e alguns tocadores falham no cartão do nome)
COD = ["-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15"]


def roda(*a):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)


tmp = tempfile.mkdtemp()
planos, t = [], 0.0
for nome, de, bat, corte, _ in LISTA:
    dur = bat * BT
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
    if nome in SOBRE:  # o texto por cima do fim do plano: a imagem escurece e o cartão (branco no preto) se soma a ela
        cartao, ini = SOBRE[nome]
        c = acha(cartao + ".mp4")
        roda("-ss", str(de), "-t", str(dur), "-i", v, "-i", c, "-an", "-filter_complex",
             f"[0]scale={W}:{H}:flags=neighbor,fps={FPS},format=gbrp[a0];"
             f"[a0]split[x][y];[y]colorchannelmixer=rr=0.26:gg=0.26:bb=0.31,format=gbrp[esc];"
             f"[x][esc]blend=all_expr='A+(B-A)*clip((T-{ini - 0.2})/0.5,0,1)'[a];"
             f"[1]scale={W}:{H}:flags=lanczos,fps={FPS},format=yuv420p,tpad=start_duration={ini}:start_mode=add:color=black:stop_mode=add:stop_duration=9,format=gbrp[b];"
             "[a][b]blend=all_mode=screen:shortest=1,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p",
             "-t", str(dur), *COD, f"{tmp}/{i:02d}.mp4")
        return
    f = f"crop=iw*{corte[2]}:ih*{corte[2]}:iw*{corte[0]}:ih*{corte[1]}," if corte else ""
    fim = f",fade=t=out:st={dur - BRANCO[nome] - 0.05:.3f}:d={BRANCO[nome]}:color=white" if nome in BRANCO else ""
    roda("-ss", str(de), "-t", str(dur), "-i", v, "-an", "-vf",
         f"{f}scale={W}:{H}:flags={'neighbor' if not nome.startswith('cartao') else 'lanczos'}:out_range=tv:out_color_matrix=bt709,fps={FPS},format=yuv420p,tpad=stop_mode=clone:stop_duration=1{fim}",
         "-t", str(dur), *COD, f"{tmp}/{i:02d}.mp4")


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
g = [f"[0:a]aresample=48000,atrim=0:{total:.3f},volume='pow(10,({expr})/20)':eval=frame,afade=t=out:st={total - 0.4:.3f}:d=0.4[m]"]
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
