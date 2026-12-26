const m=await import('./novo.mjs'); 
const quente=process.argv[2]==='sim';
if(quente){let n=0,mx=0,tot=0;for(;;){const a=performance.now();const r=m.adiantaPanos(4);const d=performance.now()-a;n++;tot+=d;mx=Math.max(mx,d);if(r)break}console.log('adiantado: chamadas',n,'total',tot.toFixed(0),'ms; a mais demorada',mx.toFixed(1))}
for(const p of m.F5){const d=[];for(let i=0;i<p.d*24;i++){const a=performance.now();p.f(i/24,Math.floor(i/2));d.push(performance.now()-a)}const p0=d[0];d.shift();d.sort((a,b)=>a-b);console.log('plano',p.nr,'1º quadro',p0.toFixed(0),'ms; mediana',d[d.length>>1].toFixed(1),'; pior',d.at(-1).toFixed(0))}
