#!/bin/bash
# folha.sh clip [n]: folha de contato de um clipe (n fotos, 4 por linha)
for c in "$@"; do D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 clips/$c.mp4); ffmpeg -y -loglevel error -i clips/$c.mp4 -vf "fps=12/$D,scale=640:-1:flags=neighbor,tile=4x3" -frames:v 1 folhas/$c.jpg; done
