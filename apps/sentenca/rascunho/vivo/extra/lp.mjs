import { readFileSync } from 'node:fs';
const D='/home/user/dungeon-depths/apps/sentenca/';
const { desenhar } = await import(D+'src/scene/gizPontos.js');
const { simbolos } = await import(D+'src/scene/sofaRegra.js');
const { CASA7, leCasa7 } = await import(D+'src/scene/paredeMedidas.js');
const L=JSON.parse(readFileSync(D+'src/story/lexicon.json','utf8'));const lex=Array.isArray(L)?L:L.words;
const S=CASA7.s,F=CASA7.f;
const g=id=>lex.find(w=>w.id===id).g;
console.log(['ir','dado','conf','atravessar','denovo','boato','perg','sala','muitos','ficar','um'].map(i=>i+' '+JSON.stringify(lex.find(w=>w.id===i)?.g)).join('\n'));
const dois=lex.filter(w=>simbolos(w.id,lex).length===2);
console.log(dois.length,'palavras de 2 símbolos:',dois.map(w=>w.id+(w.cap?':'+w.cap:'')+(w.uso?'/'+w.uso[0]:'')).join(' '));
const d=(id)=>{const w=g(id);return desenhar({...w,p:[...new Set([...w.p,...(w.ring??[])])]},S,F)};
const gl=lex.filter(w=>w.g).map(w=>w.id);
// sobrepostos
const at={};
for(let i=0;i<gl.length;i++)for(let j=i+1;j<gl.length;j++){const r=leCasa7([...d(gl[i]),...d(gl[j])],lex).id;if(['conf','ficar','atravessar','denovo','perg','ir','dado'].includes(r)&&r!==gl[i]&&r!==gl[j])(at[r]??=[]).push(gl[i]+'+'+gl[j]);}
console.log('sobrepostos que viram outro que conta',at);
console.log('ir+dado numa casa:',leCasa7([...d('ir'),...d('dado')],lex));
for(const a of ['conf','atravessar','denovo','ir','dado'])for(const b of ['conf','atravessar','denovo','ir','dado','boato'])if(a!==b)console.log(a,'+',b,leCasa7([...d(a),...d(b)],lex).id);
// só o tamanho de um ponto
console.log('ponto cheio',desenhar({p:[4]},S,F).length,'grãos; o símbolo com menos giz', gl.map(i=>[d(i).length,i]).sort((a,b)=>a[0]-b[0]).slice(0,5));
