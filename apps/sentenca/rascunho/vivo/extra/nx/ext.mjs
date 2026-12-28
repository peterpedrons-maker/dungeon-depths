import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const require=createRequire('/home/user/dungeon-depths/apps/sentenca/package.json');const ts=require('/opt/node-tools/node_modules/typescript/lib/typescript.js');
const out={};
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):/\.tsx?$/.test(e.name)?[path.join(d,e.name)]:[]);
let n=0;
for(const f of walk('src')){
 const s=fs.readFileSync(f,'utf8');const sf=ts.createSourceFile(f,s,ts.ScriptTarget.Latest,true,f.endsWith('x')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 const v=x=>{ if(ts.isCallExpression(x)&&x.expression.getText().match(/^(T|Tr)$/)&&x.arguments.length>=3){
   const l=sf.getLineAndCharacterOfPosition(x.getStart()).line+1;(out[f]??=[]).push(l+' | '+x.arguments.map(a=>ts.isStringLiteralLike(a)?a.text:'`'+a.getText()).join(' | '));n++;}
  ts.forEachChild(x,v)};v(sf);
}
let t='';for(const f in out)t+='## '+f.replace('src/','')+'\n'+out[f].join('\n')+'\n';
fs.writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/nx/tx.txt',t);console.log(n,t.length);for(const f in out)console.log(f,out[f].length);
