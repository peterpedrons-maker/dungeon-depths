import {readFileSync} from 'node:fs';import {X,forte} from './c.mjs';
const R='/home/user/dungeon-depths/apps/sentenca/';const d=readFileSync(R+'docs/cap6/textos.md','utf8');
const s3=d.slice(d.indexOf('### 3.2'),d.indexOf('### 3.4'));
const proib=new Set('voce perg casa acender sentenca condenado crime pena julgar escrivao escolher escolha lancar denovo atravessar nunca sem fora juiz'.split(' '));
const cont={},ver=new Set();let n=0,b=0;
const sim=id=>X[id].c?X[id].c.reduce((a,c)=>a+sim(c),0):1;
for(const l of s3.matchAll(/^\| (C?\d+) \| \**(\d+)\** \| `([^`]+)` \|/gm)){n++;const w=l[3].split(' ');const k=w.reduce((a,i)=>a+(X[i]?sim(i):99),0);
 const e=[];for(const i of w){if(!X[i])e.push('fora:'+i);else if(!forte[i])e.push('fraca:'+i);if(proib.has(i))e.push('proibida:'+i);}
 if(w.length>6)e.push('longa');if(ver.has(l[3]))e.push('repetida');ver.add(l[3]);const c=l[1][0]==='C';if(c!==(w.at(-1)==='conf'))e.push('marca');if(w.at(-1)==='boato')b++;
 (cont[l[2]]??=[0,0])[c?1:0]++;if(e.length||k>6)console.log(l[1],l[3],'simbolos',k,e.join(' '));}
console.log('frases',n,'boato',b,JSON.stringify(cont));
// nomes
const rn=readFileSync(R+'src/story/roomnames.ts','utf8');const ex=[...rn.matchAll(/^  '?([^':]+)'?: T\((['"])(.*?)\2, (['"])(.*?)\4, (['"])(.*?)\6\)/gm)].filter(m=>!['Papel em Pé','Por um Triz'].includes(m[1]));
const s1=d.slice(d.indexOf('| s | chave'),d.indexOf('### Por que mudaram'));let q=0;
for(const l of s1.split('\n')){const c=l.split('|').map(x=>x.trim());if(!/^\d+$/.test(c[1]))continue;q++;const pt=c[3].replace(/\*\*/g,'').replace(' (fica)','');
 for(const m of ex)if([m[3],m[1]].includes(pt)||m[5]===c[4]||m[7]===c[5])console.log('REPETE',pt,c[4],c[5],'<->',m[1]);}
console.log('nomes',q,'contra',ex.length);
const au=readFileSync(R+'src/story/autos.ts','utf8');const us=[...au.matchAll(/^  (?:'[^']+'|[^\s:']+): '(\w+)'/gm)].map(m=>m[1]);
const cap6=[...d.slice(d.indexOf('AUTOS_CAP6')).matchAll(/': '(\w+)'/g)].map(m=>m[1]);
console.log('titulos',cap6.length,'usados',us.length,cap6.map(t=>`${t}${X[t]?'':'!!'}${us.includes(t)?' REPETE':''}${forte[t]?'':' (sem achado)'}`).join(', '));
for(const t of ['mesa','achar','perto','mau','vazio'])console.log('reserva',t,!!X[t],us.includes(t));
