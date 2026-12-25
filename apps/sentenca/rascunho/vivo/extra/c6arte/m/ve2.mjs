import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/';
const O='/tmp/claude-0/s/744101831698/scratchpad/c6arte/m/';
writeFileSync(O+'mu.ts',readFileSync(R+'src/scene/rooms/c6retratoMural.ts'));
const M=await import(O+'mu.ts');
const PPM=+(process.argv[2]||104);
let t=performance.now();
const {A,furos}=M.alturasDoMural([-2.6,.7,-18,4.6,3.9,-17.9],[-1.5,-.1,1.3],PPM); const t1=performance.now()-t; t=performance.now();
const o=M.luzDoMural(A,[3.2,2.2]); console.log(A.w,A.h,t1.toFixed(0),(performance.now()-t).toFixed(0),furos.length);
const im=new Uint8Array(A.w*A.h*3);
const lm=[.72,.42,.42],Lm=Math.hypot(...lm);
for(let j=0;j<A.h;j++)for(let i=0;i<A.w;i++){const k=j*A.w+i;const nx=(o[k*4]-127.5)/127,ny=(o[k*4+1]-127.5)/127,nz=Math.sqrt(Math.max(.04,1-nx*nx-ny*ny));
 const fr=Math.max(0,(nx*lm[0]+ny*lm[1]+nz*lm[2])/Lm);const e=.28+.12+2.5*fr*fr;
 const v=.43*1.25*o[k*4+3]/255*o[k*4+2]/255*e*.75; const s=255*Math.pow(Math.min(.43,v),1/2.2); const p=((A.h-1-j)*A.w+i)*3; im[p]=im[p+1]=im[p+2]=s;}
for(const f of furos){const R=f.r*A.ppm*1.5;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){if(i*i+j*j>R*R+.2)continue;const x=Math.round((f.a-A.a0)*A.ppm)+i,y=A.h-1-Math.round((f.h-A.h0)*A.ppm)+j;const p=(y*A.w+x)*3;im[p]=im[p+1]=im[p+2]=250;}}
writeFileSync(O+'m.ppm',Buffer.concat([Buffer.from(`P6 ${A.w} ${A.h} 255\n`),Buffer.from(im)]));
