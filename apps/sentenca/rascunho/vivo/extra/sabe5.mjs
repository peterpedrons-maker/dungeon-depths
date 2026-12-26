import { readFileSync, writeFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/';
let src=readFileSync(R+'tools/c6_lingua.mjs','utf8').replace(/from '\.\//g,"from '"+R+"tools/").replace(/new URL\('\.\.\/src/g,"new URL('file://"+R+"src").replace(/new URL\(`\.\.\/src/g,"new URL(`file://"+R+"src");
src+="\nexport const sabeAte=(p)=>{const V=vocabulario();const sabe=new Set([...V].filter(([,v])=>v.fortes).map(([w])=>w));const ap=(s,t)=>Object.entries(s.ensina).forEach(([w,q])=>q.test(t)&&sabe.add(w));CAP5.forEach(s=>ap(s,le(s.arq)));for(const s of CAP6){if(s.sala.startsWith(p))break;ap(s,le(s.arq));}return sabe;};\n";
writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/c6l6.mjs',src);
const m=await import('/tmp/claude-0/s/744101831698/scratchpad/c6l6.mjs');
const s=m.sabeAte('s6');const L=JSON.parse(readFileSync(R+'src/story/lexicon.json','utf8'));
const f={};for(const w of [...s]){const e=L.find(x=>x.id===w);(f[e?.fam??'?']??=[]).push(w+(e?.c?'('+e.c.join('+')+')':''));}
console.log(s.size);for(const k in f)console.log(k,f[k].join(' '));
