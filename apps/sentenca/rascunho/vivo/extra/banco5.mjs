import { readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/';
const m=await import('/tmp/claude-0/s/744101831698/scratchpad/c6l6.mjs');
export const BANCO=[
  [['voce','ver','grande','sala'],['voce','ler','agora'],['voce','esperar','alguem'],['voce','ver','ninguem']],
  [['voce','colocar','mesa'],['voce','ver','todos','vir'],['voce','esperar','sino'],['voce','fazer','grande','mesa']],
  [['voce','ler','livro'],['voce','abrir','pequeno','porta'],['voce','contar','sala']],
  [['voce','ver','dentro'],['voce','dizer','medo'],['voce','ver','grande','porta']],
  [['voce','abrir','porta'],['voce','colocar','livro','dentro'],['voce','ver','todos','ir'],['voce','esperar','agora']],
];
const L=new Map(JSON.parse(readFileSync(R+'src/story/lexicon.json','utf8')).map(e=>[e.id,e]));
const sabe=m.sabeAte('s6');
const flat=w=>{const c=L.get(w)?.c;return c?c.flatMap(flat):[w]};
const PROIB=['boato','conf','perg','mem','dado','casa','acender','atravessar','denovo','trocar','escolher','escolha','seguir','lancar','sentenca','condenado','crime','pena','julgar','punir','escrivao','escrever','giz','nome','chave','verdade','mentira','mentir','vida','viver','fogo','escuro','tempo','pedra','placa','acima','n0','n1','n2','n3','n4','n5'];
const todas=BANCO.flat();let mau=0;const diz=(c,t)=>{if(!c)mau++;console.log(c?'ok':'ERRO',t)};
const ws=[...new Set(todas.flat())];
diz(ws.every(w=>L.has(w)),'todos os ids existem: '+ws.length+' palavras: '+ws.join(' '));
diz(ws.every(w=>sabe.has(w)),'todas ensinadas antes da s6; faltam: '+ws.filter(w=>!sabe.has(w)));
diz(!ws.some(w=>PROIB.includes(w)),'nenhuma palavra proibida');
diz(todas.every(f=>f[0]==='voce'&&f.length<=4),'todas começam por voce, no máximo 4 palavras');
diz(new Set(todas.map(f=>f.join(' '))).size===todas.length,todas.length+' frases, nenhuma repetida');
const comp=todas.map(f=>[f.join(' '),f.flatMap(flat)]);
const PF=PROIB.filter(w=>L.get(w)&&!['mem'].includes(w));
for(const w of ['lancar','casa','escrivao','dado','atravessar','perg','boato','conf','denovo']){const q=L.has(w)?flat(w).join(' '):w;const h=comp.filter(([,c])=>(' '+c.join(' ')+' ').includes(' '+q+' '));diz(!h.length,'símbolo(s) de '+w.toUpperCase()+' ('+q+') não se formam'+(h.length?': '+h.map(x=>x[0]):''));}
// frases que já existem no jogo tal e qual
import { readdirSync } from 'node:fs';
const arqs=[...readdirSync(R+'src/scene/rooms').map(f=>R+'src/scene/rooms/'+f),...readdirSync(R+'src/story').map(f=>R+'src/story/'+f)].filter(f=>f.endsWith('.ts'));
const txt=arqs.map(f=>[f.split('/').pop(),readFileSync(f,'utf8').replace(/["']/g,'').replace(/\s+/g,'')]);
for(const f of todas){const s='['+f.join(',')+']';const h=txt.filter(([,t])=>t.includes(s)).map(([n])=>n);if(h.length)console.log('já existe:',f.join(' '),h.join(', '));}
console.log(mau?'FALHOU '+mau:'TUDO CERTO');
console.log(comp.map(([f,c])=>f+' = '+c.length+' símbolos').join('\n'));
