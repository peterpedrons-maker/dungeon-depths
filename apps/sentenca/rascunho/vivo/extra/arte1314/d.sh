cd /tmp/claude-0/s/744101831698/scratchpad/arte1314
timeout 118 node foto.mjs oabismo t/$1 S:s04:4 S:s08:8 S:s14:14 S:s20:20 S:s26:26 S:s31:31 S:s36:36 S:s42:42 S:s47:47 S:s53:53 S:s58:58 fim:0.5,-11,12,1.2,-12,1
python3 junta.py t/$1.png t/$1_s04.png t/$1_s08.png t/$1_s14.png t/$1_s20.png t/$1_s26.png t/$1_s31.png t/$1_s36.png t/$1_s42.png t/$1_s47.png t/$1_s53.png t/$1_s58.png t/$1_fim.png
