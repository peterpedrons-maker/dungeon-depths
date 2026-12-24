import {vocabulario} from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const v=vocabulario();console.log(v instanceof Map?'map':typeof v, v.constructor.name);
for(const w of ['com','sem','dentro','fora','espelho','sala','mesa','giz','chave','dizer','verdade','n3','atravessar','condenado','placa','sino','livro','ajudar','dado'])console.log(w, v.has?(v.get?JSON.stringify(v.get(w)):v.has(w)):v[w]);
