const q=(ps)=>{const out=[];for(const p of ps){let l='';for(const w of p.split(' ')){if((l+' '+w).trim().length>16){out.push(l);l=w}else l=(l+' '+w).trim()}out.push(l)}return out};
const T={
pt:['Desci a calha de olhos fechados.','Encolhi os pés na hora certa.','Nunca tinha descido ali. Acho.'],
en:['I went down the chute with my eyes shut.','Pulled my feet up at just the right time.',"I'd never been down there. I think."],
es:['Bajé por la canaleta con los ojos cerrados.','Encogí los pies en el momento justo.','Nunca había bajado por ahí. Creo.']};
for(const k in T){const o=q(T[k]);console.log(k,o.length,Math.max(...o.map(x=>x.length)),o.join(' | '))}
