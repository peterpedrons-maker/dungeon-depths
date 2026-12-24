S=/tmp/claude-0/s/744101831698/scratchpad/hist4; cd $S; rm -rf fv; mkdir fv
node --input-type=module - <<'J'
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const S='/tmp/claude-0/s/744101831698/scratchpad/hist4';
for (const [k,d] of [[5,6.5],[9,5.5],[12,7]]) { const n=Math.round(d*24); for (let a=0;a<n;a+=40){ const ts=Array.from({length:Math.min(40,n-a)},(_,i)=>((a+i)/24).toFixed(4)); const r=spawnSync('node',[S+'/seq.mjs',String(k),ts.join(',')],{encoding:'utf8'}); if(r.status) console.log(r.stderr); } }
console.log('FIM');
J
