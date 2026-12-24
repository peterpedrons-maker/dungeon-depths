import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/';
const q=createRequire(R+'tools/x.mjs'); 
const O='/tmp/claude-0/s/744101831698/scratchpad/c6arte/m/';
writeFileSync(O+'mu.ts',readFileSync(R+'src/scene/rooms/c6retratoMural.ts'));
const M=await import(O+'mu.ts?'+Date.now());
let t=performance.now();
const {A,furos}=M.alturasDoMural([-2.6,.7,-18,4.6,3.9,-17.9],[-1.5,-.1,1.3]); const t1=performance.now()-t; t=performance.now();
const o=M.luzDoMural(A,[3.2,2.2]); console.log(A.w,A.h,t1.toFixed(0),(performance.now()-t).toFixed(0),furos.length);
const im=new Uint8Array(A.w*A.h*3);
const L=[[3.2,2.2,.4,3.2],[1.3,2.4,.55,1.1],[-.1,2.5,.55,.8]];
for(let j=0;j<A.h;j++)for(let i=0;i<A.w;i++){const k=j*A.w+i;const nx=(o[k*4]-127.5)/127,ny=(o[k*4+1]-127.5)/127,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
 const x=A.a0+(i+.5)/A.ppm,y=A.h0+(j+.5)/A.ppm;let e=.1*(1+ny*.4);
 for(const [a,b,c,f] of L){const d=Math.hypot(a-x,b-y,c),s=Math.max(0,1-d/5.4);e+=s*Math.exp(-.92*d)*f*(.26+.74*Math.max(0,((a-x)*nx+(b-y)*ny+c*nz)/d));}
 e=1.75*(1-Math.exp(-e/1.75));
 const v=.29*1.35*o[k*4+3]/255*e*o[k*4+2]/255*1.25; const s=255*Math.pow(Math.min(.43,v),1/2.2); const p=((A.h-1-j)*A.w+i)*3; im[p]=im[p+1]=im[p+2]=s;}
for(const f of furos){for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){if(i*i+j*j>(f.r*A.ppm*1.3)**2+.3)continue;const x=Math.round((f.a-A.a0)*A.ppm)+i,y=A.h-1-Math.round((f.h-A.h0)*A.ppm)+j;const p=(y*A.w+x)*3;im[p]=im[p+1]=im[p+2]=250;}}
writeFileSync(O+'m.ppm',Buffer.concat([Buffer.from(`P6 ${A.w} ${A.h} 255\n`),Buffer.from(im)]));
