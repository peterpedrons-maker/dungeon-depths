#!/usr/bin/env bash
# Baixa os pacotes de som livres (OpenGameArt, CC0) e gera public/audio.
# Precisa de: curl, unzip, ffmpeg, python3 + numpy + py7zr.
# Uso: bash tools/fetch_audio.sh [pasta para os downloads]   (sem pasta: uma temporária)
# Para refazer só alguns arquivos: python3 tools/build_audio.py <pasta dos downloads> public/audio wind gust ...
# Para refazer um instrumento do FluidR3_GM: ... public/audio inst:contrabass inst:voice_oohs (as notas baixadas ficam em <pasta>/sf)
# 3ª leva (DESIGN.md §79): nada novo para baixar aqui. As gotas novas e a pedra assentando saem dos pacotes de cima; os instrumentos novos
# da música do menu (contrabaixo, coro "oohs", garrafa soprada) vêm do mesmo FluidR3_GM, baixados pelo build_audio.py.
# (as músicas dos capítulos 3 e 4, DESIGN.md §242: nada novo para baixar aqui; o clarinete, a marimba, o corne-inglês, o vibrafone e as duas notas
#  de cima do violoncelo vêm do FluidR3_GM pelo build_audio.py:  python3 -I tools/build_audio.py <pasta> public/audio inst:clarinet inst:marimba
#  inst:english_horn inst:vibraphone inst:cello)
# 4ª leva (a Ponte de Frases, sala 14): também nada novo. Os grampos, o tremor e a queda (bridge_lock, bridge_hold, bridge_break) saem dos
# pacotes da 1ª e da 2ª leva (rubberduck, Kenney, AntumDeluge, bonebrah, themightyglider); para refazer só eles bastam esses pacotes:
#   python3 -I tools/build_audio.py <pasta dos downloads> public/audio bridge_lock bridge_hold bridge_break
# 5ª leva (o capítulo 2, docs/cap2/som.md): oito downloads novos, mais abaixo. Para refazer só os sons do capítulo 2:
#   python3 -I tools/build_audio.py <pasta> public/audio c2_air c2_trickle drip2 c2_chain_far c2_iron step_wet_l step_wet_r plate_down \
#     plate_up weight_down weight_up chain_run lift_run lift_start lift_stop scale_settle heavy_drag
# 6ª leva (a troca de face do dado, DESIGN.md §147): nada novo. face_fire, face_weight e face_echo saem da 1ª e da 2ª leva
# (LEGIT Audio, AntumDeluge, themightyglider, rubberduck):  python3 -I tools/build_audio.py <pasta> public/audio face_fire face_weight face_echo
# 7ª leva (o fim do capítulo 2, DESIGN.md §162): a placa da porta da Balança Grande subindo do chão (plate_rise). Dois downloads novos da mesma
# página das travas da 5ª leva (Mechanical Sounds, bmaczero, CC0): mechanical1.wav e lightclunk1.wav; o resto vem da 1ª, 2ª e 5ª levas (bonebrah,
# AntumDeluge, bart, rubberduck, themightyglider):  python3 -I tools/build_audio.py <pasta> public/audio plate_rise
# 8ª leva (os sons que faltavam no capítulo 2, DESIGN.md §180): três downloads novos da mesma página das travas (Mechanical Sounds, bmaczero,
# CC0): rattle1.wav, lightclunk2.wav e squeakyclick2.wav; o resto vem da 1ª, 2ª e 5ª levas. Para refazer só eles:
#   python3 -I tools/build_audio.py <pasta> public/audio weight_down gate_sill pan_move pan_stop stone_fall rope_snap latch_shut latch_open
# 9ª leva (os sinos de «Domingo», cap. 3, DESIGN.md §200): três downloads novos, todos CC0: Cast iron clangs e Metal clang sounds (bart) e 27
# Metal Audio Samples (blacklodgegames); as notas dos sinos tubulares do FluidR3_GM (Lá 2, Dó 3, Mi 3, Lá 3) o build_audio.py baixa sozinho para
# <pasta>/sf. Para refazer só os sinos:  python3 -I tools/build_audio.py <pasta> public/audio sino sino_preso sino_rachado
# 10ª leva (as salas 12 e 13 do cap. 3, DESIGN.md §212 e §213): dois arrastos novos do mesmo pacote Scrapes (AntumDeluge, CC0), scrape-3 e
# scrape-6, para o risco da Casa na porta de «Cinzas»; o resto (a pedra rachando e os grãos do rubberduck, o pedregulho de themightyglider) já vem
# da 2ª leva. Os outros sons das duas salas são misturas, no motor, de arquivos que já estão em public/audio. Para refazer só ele:
#   python3 -I tools/build_audio.py <pasta> public/audio casa_risco
# 11ª leva (a sala 14 do cap. 3, «Sempre Embaixo da Luz», DESIGN.md §214): nada novo para baixar. O passo do Escrivão na ponte (esc_passo) sai do
# metal_steps.ogg da 1ª leva (Metal footsteps on concrete, Thimras, CC0); o resto são misturas, no motor, de arquivos que já estão em public/audio:
#   python3 -I tools/build_audio.py <pasta> public/audio esc_passo
# 12ª leva (a sala 15 do cap. 3, «Sozinha», DESIGN.md §216): nada novo para baixar. O eixo, a tecla e a tampa saem da 1ª, 2ª e 5ª levas (a catraca e a
# garagem de bart, as travas de bmaczero, o arrasto de AntumDeluge, o pedregulho arrastado de themightyglider, a porta de pedra de bonebrah, o pedregulho de themightyglider):
#   python3 -I tools/build_audio.py <pasta> public/audio maq_giro maq_tecla maq_tampa
# 13ª leva (a sala 16 do cap. 3, «Encharcada», DESIGN.md §215): nada novo para baixar. A água correndo e o fogo afogado saem da 1ª e da 2ª levas (os
# laços de água e o passo molhado do rubberduck, os chiados de vapor, o Fire Staff da LEGIT Audio):
#   python3 -I tools/build_audio.py <pasta> public/audio agua_corre afoga
# 14ª leva (a sala 17 do cap. 3, «Todos Contra Mim», DESIGN.md §217): nada novo para baixar. A cadeira de pedra girando e parando e a chama de
# pontos erguendo saem da 1ª e da 2ª levas (os arrastos de AntumDeluge, a porta de pedra de bonebrah, o pedregulho de themightyglider, as pancadas e
# os grãos do rubberduck, o Fire Staff da LEGIT Audio, os estalos de fire-1.wav):
#   python3 -I tools/build_audio.py <pasta> public/audio trib_cadeira trib_chama
# 15ª leva (os sons que faltavam no cap. 3: as salas 6 a 11 e o alçapão do atalho, DESIGN.md §230): nada novo para baixar. A porta de madeira
# da casa, a portinha do armário, a língua de ferro, a conta do ábaco e o alçapão saem da 1ª, 5ª e 9ª levas (as portas que rangem e a madeira
# do rubberduck, o trinco e os rangidos da Kenney, a garagem de bart, as travas de bmaczero, as dobradiças de qubodup, a porta de ferro e o
# pedregulho de themightyglider, o metal longo de bart, o metal surdo de blacklodgegames):
#   python3 -I tools/build_audio.py <pasta> public/audio porta_casa armario ferro_lingua conta alcapao
# 16ª leva (o prólogo em mural, DESIGN.md §238): nada novo para baixar. O isqueiro (pro_risca) e o giz riscando a parede (pro_giz) saem da 1ª e da 2ª
# levas (o giz, a faca da Kenney, o Fire Staff da LEGIT Audio); o resto do prólogo são misturas, no motor, de arquivos que já estão em public/audio:
#   python3 -I tools/build_audio.py <pasta> public/audio pro_risca pro_giz
# 17ª leva (a viagem entre as metades, a cabine do poço, DESIGN.md §239): dois downloads novos, os dois CC0 (OpenGameArt): a porta de elevador
# velho de sinny (old_elevator_door.mp3: a grade da cabine) e o ambiente de caverna de jaggedstone (dungeon_ambient_1_0.ogg: o fundo do poço); o
# resto vem da 1ª, 2ª, 5ª e 8ª levas (bart, qubodup, rubberduck, bmaczero, themightyglider). Para refazer só eles:
#   python3 -I tools/build_audio.py <pasta> public/audio vg_grade vg_tranco vg_para vg_chega vg_maquina vg_caverna
# 18ª leva (o capítulo 4, a Troca, docs/cap4/som.md): um download novo, CC0 (OpenGameArt): a Fantasy Accessory SFX Library, de Vehicle (accessory.zip: os
# vidros, para o cristal); o resto vem da 1ª, 2ª e 5ª levas. Para refazer só eles:
#   python3 -I tools/build_audio.py <pasta> public/audio c4_troca c4_pedra c4_tabua c4_viga c4_ferros c4_risco c4_rodas c4_trava c4_pano \
#     c4_entulho c4_queda c4_brilho
# 19ª leva (o tema do Escrivão e o Museu, docs/som_escrivao.md e docs/cap4/som.md): nada novo para baixar aqui. O cravo vem do FluidR3_GM, baixado pelo
# build_audio.py; o Museu (museu) e o balde (c4_balde) saem da 1ª, 2ª e 5ª levas:
#   python3 -I tools/build_audio.py <pasta> public/audio inst:harpsichord museu c4_balde
# 20ª leva (a 1ª história do Contador, docs/cap4/som.md): sete downloads novos, CC0 (OpenGameArt): a multidão de StarNinjas, o pátio de crianças de
# Yaroslav_Novikov, os risos de AuraVoice (Nocturnal_Vanguard) e de Supergeek, os pássaros de isaiah658, o riacho do parque de Thimras e o cinzel de
# themightyglider; o resto vem da 1ª, 2ª e 5ª levas. Para refazer só eles:
#   python3 -I tools/build_audio.py <pasta> public/audio conto_rua conto_murmurio conto_criancas conto_riso conto_caco conto_cinzel
# 21ª leva (a 2ª história do Contador, docs/cap4/som.md): nada novo para baixar; sai da 1ª, 2ª e 20ª levas (a gente, os risos, os pássaros, a louça e as
# pedras do rubberduck, a bola de boliche de qubodup):
#   python3 -I tools/build_audio.py <pasta> public/audio conto_festa conto_passaros conto_casa
# 22ª leva (o capítulo 5, o Deslizar, docs/cap5/som.md): nada novo para baixar; sai da 1ª, 2ª, 5ª e 8ª levas (rubberduck, qubodup, bart, bmaczero,
# themightyglider, ceoxblackj):
#   python3 -I tools/build_audio.py <pasta> public/audio c5_desliza c5_dado c5_chega c5_apaga c5_alavanca c5_pedra
# 23ª leva (a beira do abismo, docs/cap5/som.md): nada novo para baixar; sai da 1ª, 2ª, 5ª, 8ª e 9ª levas (rubberduck, bmaczero, qubodup,
# themightyglider, ceoxblackj):  python3 -I tools/build_audio.py <pasta> public/audio c5_tampa c5_longe
# 24ª leva («Frio nos Pés», docs/cap5/som.md): nada novo para baixar; sai da 1ª, 2ª, 5ª, 8ª e 9ª levas (rubberduck, bmaczero, bart, themightyglider,
# blacklodgegames):  python3 -I tools/build_audio.py <pasta> public/audio c5_cacho c5_balanca
# 25ª leva (a 3ª história do Contador, docs/cap5/som.md): três downloads novos, CC0 (OpenGameArt): a água num balde, de Peludo; os 40 CC0 water / splash / slime
# SFX, de rubberduck; e quem respira, de mikeask; o resto vem da 1ª, 2ª, 5ª, 9ª e 20ª levas. Para refazer só eles:
#   python3 -I tools/build_audio.py <pasta> public/audio baldes_quarto baldes_agua baldes_praca baldes_sobem baldes_riso
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
D=${1:-$(mktemp -d)}; mkdir -p "$D"; cd "$D"
B=https://opengameart.org/sites/default/files
get() { [ -s "$2" ] || curl -sfL -o "$2" "$B/$1"; }
# 1ª leva: Kenney, rubberduck, botas em concreto, giz, porta, arrastos, vapor, bola rolando
for f in RPGsounds_Kenney.zip stone_door.ogg 100-CC0-SFX_0.zip sfx_100_v2.zip metal_steps.ogg \
         chalk_drawing_01.mp3 chalk_drawing_02.mp3 pencil_erase.ogg steam_hisses.zip \
         qubodup-bowling-roll.7z scrape-1.ogg scrape-2.ogg scrape-5.ogg scrape-3.ogg scrape-6.ogg; do get "$f" "$f"; done
# 2ª leva (DESIGN.md §60): passos de pedra (Fantozzi), fogo de verdade (LEGIT Audio), estalos (AntumDeluge), vento (Storm Arwen),
# gotas num porão (qubodup), pedras caindo (rubberduck), pedregulho (themightyglider), tambor de tronco ao longe (NenadSimic)
get Fantozzi-footsteps.7z Fantozzi-footsteps.7z
get legit_audio_fire_staff_-_free_0.zip fire_staff.zip
get fire-1.wav fire-1.wav
get storm_arwen_2022.flac storm_arwen_2022.flac
get atmosbasement.mp3_.flac atmosbasement.flac
get sfx_breaking_and_falling.zip sfx_breaking_and_falling.zip
get boulder_drop_0.ogg boulder_drop.ogg
get move_boulder_0.ogg move_boulder.ogg
get "NenadSimic%20-%20Muffled%20Distant%20Explosion.wav" distant_log_drum.wav
# 5ª leva, O CAPÍTULO 2 (docs/cap2/som.md): o guincho de corrente e as ferramentas da garagem (bart), metal e madeira (rubberduck), portas
# pesadas (qubodup), o portão de ferro (themightyglider), mecanismos (bmaczero), o rio Vístula (randommind) e gotas grandes (ceoxblackj)
get winch.zip winch.zip
get workshop.7z workshop.7z
get 100-CC0-wood-metal-SFX.zip 100-CC0-wood-metal-SFX.zip
get qubodup-DoorSet.7z qubodup-DoorSet.7z
get iron_door_0.ogg iron_door_0.ogg
for f in clank1.wav squeakyclick1.wav mechanical1.wav lightclunk1.wav; do get "$f" "$f"; done  # (os dois últimos: a 7ª leva)
for f in rattle1.wav lightclunk2.wav squeakyclick2.wav; do get "$f" "$f"; done  # (a 8ª leva: a mesma página, Mechanical Sounds, bmaczero)
get VistulaShort_0.mp3 VistulaShort_0.mp3
# 9ª leva, OS SINOS (cap. 3): panelas de ferro fundido batidas e metal batido longo (bart), metal batido (blacklodgegames)
get cast_iron_clangs.7z cast_iron_clangs.7z
get clangs.zip clangs.zip
get 27-Metal-Audio-Samples-blacklodgegames.com_.zip metal27.zip
get "water%20drops.mp3" "water drops.mp3"
# 17ª leva, A VIAGEM (§239): a grade da cabine (sinny) e a caverna do fundo (jaggedstone)
get old_elevator_door.mp3 old_elevator_door.mp3
get dungeon_ambient_1_0.ogg dungeon_ambient_1_0.ogg
# 18ª leva, O CAPÍTULO 4 (docs/cap4/som.md): os vidros (Vehicle)
get accessory.zip accessory.zip
# 20ª leva, A 1ª HISTÓRIA DO CONTADOR (docs/cap4/som.md)
get crowd_shouting_0.ogg crowd_shouting.ogg
get children.wav children.wav
get group_giggling.ogg group_giggling.ogg
get ogalaughter_2.ogg ogalaughter.ogg
get birds-isaiah658_0.ogg birds-isaiah658.ogg
get park_ambience_river.wav park_ambience_river.wav
get stonecutter_0.ogg stonecutter.ogg
# 25ª leva, A 3ª HISTÓRIA DO CONTADOR (docs/cap5/som.md)
get splash1_0.wav balde_splash1.wav
get splash2_0.wav balde_splash2.wav
get water-splash-slime-sfx.zip water-splash-slime-sfx.zip
get "breathing%20tired.wav" breathing_tired.wav
# 28ª leva, A VOZ DO ESCRIVÃO (docs/cap5/som.md): o cantarolar de boca fechada (AuraVoice) e a leitura sussurrada (eugeneloza)
get ghostly_humming.ogg ghostly_humming.ogg
get sounds-of-madness-ogg.zip voices-of-madness.zip
# 26ª leva, AS SALAS 5 E 6 DO CAPÍTULO 5 (docs/cap5/som.md): nada novo para baixar. Só ela: build_audio.py <pasta> public/audio c5_ferro c5_bola c5_rola c5_folha
# 27ª leva, AS SALAS 7 E 8 DO CAPÍTULO 5 (docs/cap5/som.md): nada novo para baixar. Só ela: build_audio.py <pasta> public/audio c5_lamparina c5_trilho c5_laje c5_polida c5_baque
# 28ª leva, AS SALAS 9 E 10 DO CAPÍTULO 5 (docs/cap5/som.md). Só ela: build_audio.py <pasta> public/audio c5_relogio c5_correntes c5_murmurio c5_assento
# 29ª leva, AS SALAS 11 E 12 DO CAPÍTULO 5 (docs/cap5/som.md): nada novo para baixar. Só ela: build_audio.py <pasta> public/audio c5_gente c5_calha c5_descida
# 30ª leva, AS SALAS 13 E 14 DO CAPÍTULO 5 (docs/cap5/som.md): nada novo para baixar. Só ela: build_audio.py <pasta> public/audio c5_lago c5_cinza
# (e o silêncio do fim das notas, sem codificar de novo: build_audio.py <pasta> public/audio aparar)
# 31ª leva, AS SALAS 15 E 16 DO CAPÍTULO 5: nada novo para baixar. Só ela: build_audio.py <pasta> public/audio step_raso_l step_raso_r
# 32ª leva, O ATRAVESSAR E AS SALAS 1 E 2 DO CAPÍTULO 6 (docs/cap6/som.md): nada novo para baixar. Só ela: build_audio.py <pasta> public/audio c6_nao c6_pedra c6_portao
# 33ª leva, A 4ª HISTÓRIA DO CONTADOR (docs/cap6/som.md): nada novo para baixar. Só ela: build_audio.py <pasta> public/audio juiz_gente
mkdir -p x; cd x
for z in RPGsounds_Kenney 100-CC0-SFX_0 sfx_100_v2 steam_hisses sfx_breaking_and_falling fire_staff winch 100-CC0-wood-metal-SFX clangs metal27 accessory water-splash-slime-sfx voices-of-madness; do mkdir -p $z; unzip -qo ../$z.zip -d $z; done
python3 -I - <<'PY'
import py7zr, os
for a in ['qubodup-bowling-roll', 'Fantozzi-footsteps', 'workshop', 'qubodup-DoorSet', 'cast_iron_clangs']:
    os.makedirs(a, exist_ok=True)
    py7zr.SevenZipFile(f'../{a}.7z').extractall(a)
PY
cd ..
python3 "$ROOT/tools/build_audio.py" "$D" "$ROOT/public/audio"
