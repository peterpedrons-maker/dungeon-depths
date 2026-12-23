import {vocabulario} from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const V=vocabulario();for(const w of ['pegar','pedra','entao','ir','vir','antes','depois','porta','igual','n0','n1','n2','n3','n4','n5','conf','ouvir','e','casa','todo','so'])console.log(w,JSON.stringify(V.get(w)));
