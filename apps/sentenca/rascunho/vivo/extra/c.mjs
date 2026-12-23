import fs from 'fs';
const L=new Set(Object.values(JSON.parse(fs.readFileSync('src/story/lexicon.json','utf8'))).map(w=>w.id));
const doc=fs.readFileSync('docs/cap5/textos.md','utf8');const s=doc.slice(doc.indexOf('## 8. A sala 8'));
for(const i of ['eu','lembrar','ele','n0','n1','n2','n3','n4','n5','ouvir','quente','esperar','ir','vir','voltar','seguir','esquecer','saber','ver'])if(!L.has(i))console.log('FALTA',i);
const c=eval(s.match(/conta: (\[\[.*\]\])/)[1]).map(d=>parseInt(d.map(x=>x[1]).join(''),6));console.log(c.join(' '));
for(const o of [['ir','vir','voltar','então'],['go','come','return','then'],['ir','venir','volver','entonces'],['lembrar','ver','saber','esquecer'],['remember','see','know','forget'],['recordar','ver','saber','olvidar']])if(new Set(o).size!==4)console.log('REPETE',o);
const q=fs.readFileSync('src/story/quiz.ts','utf8');for(const k of ['ver','saber',"'então'"])console.log(k,new RegExp(`^  ${k}: T`,'m').test(q));for(const k of ['q23','q24','ir:','vir:','voltar:','lembrar:','esquecer:'])console.log(k,q.includes(`'${k}'`)||new RegExp(`^  ${k}`,'m').test(q));
console.log('ouvir livre', !/: 'ouvir'/.test(fs.readFileSync('src/story/autos.ts','utf8')), 'travessao', s.includes('—'));
