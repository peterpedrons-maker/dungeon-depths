cd /home/user/dungeon-depths/apps/sentenca; export SERVIDOR=http://127.0.0.1:5321
S=/tmp/claude-0/s/744101831698/scratchpad/estrela/som
HISTORIA=3 node tools/conto_audio.mjs $S/t/f musica,efeitos,tudo 1 filme
node tools/conto_audio.mjs $S/dep/h1 musica,efeitos,tudo
HISTORIA=2 node tools/conto_audio.mjs $S/dep/h2 musica,efeitos,tudo
node tools/conto_audio.mjs $S/dep/p pro_musica,pro_efeitos
cd $S; for f in base/*.wav; do cmp $f dep/$(basename $f) && echo "igual $(basename $f)"; done
