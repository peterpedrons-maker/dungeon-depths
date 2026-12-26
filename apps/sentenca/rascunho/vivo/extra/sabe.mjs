import { vocabulario } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const V=vocabulario();
for (const w of ['trocar','dizer','tempo','sino','escuro','fogo','ir','vir','alguem','depois','todos','ver','igual','pequeno','grande','mais','ninguem','nome','n1','n2','voce','atravessar','boato','conf','para','pedra','abaixo','acima','eu','dentro','esperar','luz']) console.log(w, JSON.stringify(V.get(w))?.slice(0,200));
