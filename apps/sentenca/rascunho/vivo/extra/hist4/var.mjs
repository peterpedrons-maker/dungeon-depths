import fs from 'node:fs';import {createRequire} from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const src=fs.readFileSync('/home/user/dungeon-depths/apps/sentenca/tools/conversas_quadros.mjs','utf8');
const a=src.indexOf('async function gravura'),b=src.indexOf('fs.mkdirSync(OUT');
const gravura=new Function('return '+src.slice(a,b).trim())();
const V=[['p04_2,70',[0,190,1700]],['p04_2,70',[60,210,1240]],['p04_3,50',[80,230,1100]],['p04_5,30',[60,210,1500]],['p04_1,55',[60,200,1500]],['p12_5,00',[330,300,1400]],['p12_6,20',[240,270,1500]],['p12_4,00',[300,280,1580]],['p12_4,00',[60,150,1860]],['p12_5,00',[180,250,1600]]];
const br=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await br.newPage();let i=0;
for(const [f,r] of V)fs.writeFileSync(`${process.argv[2]}/v${i++}.png`,Buffer.from(await gravura(p,fs.readFileSync(`${process.argv[3]}/${f}.png`),r),'base64'));
await br.close();
