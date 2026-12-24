import { readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/';
const L=JSON.parse(readFileSync(R+'src/story/lexicon.json'));const X=Object.fromEntries(L.map(w=>[w.id,w]));
const m=(c,...ws)=>ws.map(w=>({w,canal:c}));const NUM=(...n)=>n.map(x=>`n${x}`);
const lista=(a,n,e={})=>{const s=readFileSync(R+'tools/'+a,'utf8');const i=s.indexOf(`const ${n} = [`),j=s.indexOf('\n];',i);return new Function('m',...Object.keys(e),`return ${s.slice(i+`const ${n} = `.length,j+2)};`)(m,...Object.values(e));};
const F=new Set(['efeito','demo','rotulo','figura','dado','deducao','pergunta']);
const forte={},visto={};
[['verify_vocabulario.mjs','CAP1'],['verify_c2_vocabulario.mjs','CAP2'],['verify_c3_vocabulario.mjs','CAP3'],['verify_c4_vocabulario.mjs','CAP4']].forEach(([a,n],k)=>{for(const s of lista(a,n,{NUM}))for(const x of s.mostra){visto[x.w]??=`c${k+1} ${s.sala}`;if(F.has(x.canal))forte[x.w]??=`c${k+1} ${s.sala} (${x.canal})`;}});
for(const l of readFileSync(R+'src/story/quiz.ts','utf8').matchAll(/id: '(q\d+)', word: '(\w+)'.*room: '([^']+)'/g))forte[l[2]]??=`${l[1]} ${l[3]}`;
for(const [w,o] of Object.entries({ir:'c5 s7',vir:'c5 s11',acima:'c5 s5',abaixo:'c5 s5',mem:'c5 s9',memoria:'c5 s9',forte:'c5 s9',fraco:'c5 s9',fogo:'c5 s14'}))forte[w]??=o;
if(process.argv[2]==='l'){for(const w of L)console.log(w.id.padEnd(12),w.cap,'| forte:',forte[w.id]??'-','| visto:',visto[w.id]??'-');}
export {X,forte,visto,L};
