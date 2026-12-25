import { fundoY, LINHA, calhaPerto } from '../../src/scene/abismo';
for (const z of [-0.5,-1,-2,-3,-4,-5,-6,-7,-8,-10,-12]) console.log(z, [-11,-9,-8,-7,-6,-5,-4,-2,0,2,4].map((x)=>x+':'+fundoY(x,z).toFixed(2)).join(' '));
for (let i=0;i<LINHA.length;i+=Math.ceil(LINHA.length/40)) { const p=(LINHA[i] as any).p; console.log(i, p.x.toFixed(1),p.y.toFixed(1),p.z.toFixed(1)); }
