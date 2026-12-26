S=/tmp/claude-0/s/744101831698/scratchpad; cd $S
./vez.sh timeout 1700 node vfim/filma.mjs lancar 5321 > vfim/lancar.log 2>&1
(LD_LIBRARY_PATH=$(dirname $(find $S/cap7som/nwa -name "libpipewire-0.3.so.0*" | head -1)) node vfim/som.mjs lancar > vfim/lancar_som.log 2>&1; bash vfim/junta.sh lancar 4_Secreto_LANCAR.mp4 && cp vfim/4_Secreto_LANCAR.mp4 sec/secreto.mp4; touch sec/video_pronto)
cd sec
[ -f h_conf/ok ] || (../vez.sh timeout 1200 node comp.mjs 5333 conf h_conf > h_conf.log 2>&1)
../vez.sh timeout 1200 node comp.mjs 5321 conf n_conf > n_conf.log 2>&1
../vez.sh timeout 1200 node comp.mjs 5333 denovo h_denovo > h_denovo.log 2>&1
../vez.sh timeout 1200 node comp.mjs 5321 denovo n_denovo > n_denovo.log 2>&1
touch comps_prontas
