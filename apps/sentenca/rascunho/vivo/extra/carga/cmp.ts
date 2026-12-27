const MEIO=false; const LIGHT_A=100,LIGHT_L=110,COVER=0.3,INK=0.3; class ImageData{width:number;height:number;data:Uint8ClampedArray;constructor(w:number,h:number){this.width=w;this.height=h;this.data=new Uint8ClampedArray(w*h*4)}}
export function alturaCanais(a: ArrayLike<number>, w: number, h: number): Uint8ClampedArray {
  const R = Math.max(2, Math.round((MEIO ? 6 : 12) * Math.min(1, w / 192)));
  const D = 2 * R + 1;
  const t = new Float32Array(w * h);
  const o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const l = y * w;
    let s = 0;
    for (let k = -R; k <= R; k++) s += a[l + ((k % w) + w) % w];
    for (let x = 0; x < w; x++) {
      t[l + x] = s / D;
      s += a[l + ((x + R + 1) % w)] - a[l + ((x - R + w) % w)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -R; k <= R; k++) s += t[(((k % h) + h) % h) * w + x];
    for (let y = 0; y < h; y++) {
      const i = (y * w + x) * 4;
      o[i] = Math.round(Math.max(0, Math.min(1, a[y * w + x])) * 255);
      o[i + 1] = Math.round((s / D) * 255);
      o[i + 2] = o[i];
      o[i + 3] = 255;
      s += t[((y + R + 1) % h) * w + x] - t[((y - R + h) % h) * w + x];
    }
  }
  return o;
}
export function nova(a: ArrayLike<number>, w: number, h: number): Uint8ClampedArray {
  const R = Math.max(2, Math.round((MEIO ? 6 : 12) * Math.min(1, w / 192)));
  const D = 2 * R + 1;
  const t = new Float32Array(w * h);
  const o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const l = y * w;
    let s = 0;
    for (let k = -R; k <= R; k++) s += a[l + ((k % w) + w) % w];
    for (let x = 0; x < w; x++) {
      t[l + x] = s / D;
      s += a[l + ((x + R + 1) % w)] - a[l + ((x - R + w) % w)];
    }
  }
  // (as colunas todas juntas, linha a linha: a mesma conta, na ordem em que a memória está; §317)
  const S = new Float64Array(w);
  for (let k = -R; k <= R; k++) {
    const l = (((k % h) + h) % h) * w;
    for (let x = 0; x < w; x++) S[x] += t[l + x];
  }
  for (let y = 0; y < h; y++) {
    const l = y * w;
    const l1 = ((y + R + 1) % h) * w;
    const l0 = ((y - R + h) % h) * w;
    for (let x = 0; x < w; x++) {
      const i = (l + x) * 4;
      const v = a[l + x];
      o[i] = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * 255);
      o[i + 1] = Math.round((S[x] / D) * 255);
      o[i + 2] = o[i];
      o[i + 3] = 255;
      S[x] += t[l1 + x] - t[l0 + x];
    }
  }
  return o;
}
function levelsOf(img: ImageData, rimA: number, maxLevels = 5): ImageData[] {
  const W0 = img.width;
  const H0 = img.height;
  const d0 = img.data;
  // cobertura (0..1) de claro e de escuro no nível 0, e as cores somadas por classe
  let w = W0;
  let h = H0;
  let cl = new Float32Array(w * h);
  let ck = new Float32Array(w * h);
  let sl = new Float32Array(w * h * 3); // soma das cores claras (ponderada pela cobertura)
  let sk = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const a = d0[o + 3];
    if (a < LIGHT_A) continue;
    const L = 0.299 * d0[o] + 0.587 * d0[o + 1] + 0.114 * d0[o + 2];
    if (L >= LIGHT_L) {
      cl[i] = 1;
      sl[i * 3] = d0[o];
      sl[i * 3 + 1] = d0[o + 1];
      sl[i * 3 + 2] = d0[o + 2];
    } else {
      ck[i] = 1;
      sk[i * 3] = d0[o];
      sk[i * 3 + 1] = d0[o + 1];
      sk[i * 3 + 2] = d0[o + 2];
    }
  }
  const out: ImageData[] = [img];
  while ((w > 1 || h > 1) && out.length < maxLevels) {
    const nw = Math.max(1, w >> 1);
    const nh = Math.max(1, h >> 1);
    const ncl = new Float32Array(nw * nh);
    const nck = new Float32Array(nw * nh);
    const nsl = new Float32Array(nw * nh * 3);
    const nsk = new Float32Array(nw * nh * 3);
    for (let y = 0; y < nh; y++)
      for (let x = 0; x < nw; x++) {
        const j = y * nw + x;
        let n = 0;
        for (let dy = 0; dy < 2; dy++)
          for (let dx = 0; dx < 2; dx++) {
            const sx = Math.min(w - 1, x * 2 + dx);
            const sy = Math.min(h - 1, y * 2 + dy);
            const i = sy * w + sx;
            n++;
            ncl[j] += cl[i];
            nck[j] += ck[i];
            for (let c = 0; c < 3; c++) {
              nsl[j * 3 + c] += sl[i * 3 + c];
              nsk[j * 3 + c] += sk[i * 3 + c];
            }
          }
        ncl[j] /= n;
        nck[j] /= n;
        for (let c = 0; c < 3; c++) {
          nsl[j * 3 + c] /= n;
          nsk[j * 3 + c] /= n;
        }
      }
    w = nw;
    h = nh;
    cl = ncl;
    ck = nck;
    sl = nsl;
    sk = nsk;
    // a imagem do nível: três classes, e o contorno escuro em volta do claro
    const im = new ImageData(w, h);
    const d = im.data;
    const cls = new Uint8Array(w * h); // 0 vazio, 1 escuro, 2 claro
    for (let i = 0; i < w * h; i++) cls[i] = cl[i] >= COVER ? 2 : cl[i] + ck[i] >= INK ? 1 : 0;
    // a cor escura de reserva (o contorno que nasce onde não havia sulco): a média do sulco de toda a palavra, ou um quase-preto
    let kr = 0;
    let kg = 0;
    let kb = 0;
    let kn = 0;
    for (let i = 0; i < w * h; i++)
      if (ck[i] > 0) {
        kr += sk[i * 3] / ck[i];
        kg += sk[i * 3 + 1] / ck[i];
        kb += sk[i * 3 + 2] / ck[i];
        kn++;
      }
    const K = kn ? [kr / kn, kg / kn, kb / kn] : [21, 17, 15];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const o = i * 4;
        let c = cls[i];
        let rim = false;
        if (c === 0) {
          // vizinho claro (nas 4 direções) → contorno
          if ((x > 0 && cls[i - 1] === 2) || (x < w - 1 && cls[i + 1] === 2) || (y > 0 && cls[i - w] === 2) || (y < h - 1 && cls[i + w] === 2)) {
            c = 1;
            rim = true;
          }
        }
        if (c === 2) {
          d[o] = sl[i * 3] / cl[i];
          d[o + 1] = sl[i * 3 + 1] / cl[i];
          d[o + 2] = sl[i * 3 + 2] / cl[i];
          d[o + 3] = 255;
        } else if (c === 1) {
          const has = ck[i] > 0.001;
          d[o] = has ? sk[i * 3] / ck[i] : K[0];
          d[o + 1] = has ? sk[i * 3 + 1] / ck[i] : K[1];
          d[o + 2] = has ? sk[i * 3 + 2] / ck[i] : K[2];
          d[o + 3] = rim && !has ? rimA : 255;
        } else {
          d[o] = K[0];
          d[o + 1] = K[1];
          d[o + 2] = K[2];
          d[o + 3] = 0;
        }
      }
    out.push(im);
  }
  return out;
}
function niveisNova(img: ImageData, rimA: number, maxLevels = 5): ImageData[] {
  const W0 = img.width;
  const H0 = img.height;
  const d0 = img.data;
  // cobertura (0..1) de claro e de escuro no nível 0, e as cores somadas por classe
  let w = W0;
  let h = H0;
  let cl = new Float32Array(w * h);
  let ck = new Float32Array(w * h);
  let sl = new Float32Array(w * h * 3); // soma das cores claras (ponderada pela cobertura)
  let sk = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const a = d0[o + 3];
    if (a < LIGHT_A) continue;
    const L = 0.299 * d0[o] + 0.587 * d0[o + 1] + 0.114 * d0[o + 2];
    if (L >= LIGHT_L) {
      cl[i] = 1;
      sl[i * 3] = d0[o];
      sl[i * 3 + 1] = d0[o + 1];
      sl[i * 3 + 2] = d0[o + 2];
    } else {
      ck[i] = 1;
      sk[i * 3] = d0[o];
      sk[i * 3 + 1] = d0[o + 1];
      sk[i * 3 + 2] = d0[o + 2];
    }
  }
  const out: ImageData[] = [img];
  while ((w > 1 || h > 1) && out.length < maxLevels) {
    const nw = Math.max(1, w >> 1);
    const nh = Math.max(1, h >> 1);
    const ncl = new Float32Array(nw * nh);
    const nck = new Float32Array(nw * nh);
    const nsl = new Float32Array(nw * nh * 3);
    const nsk = new Float32Array(nw * nh * 3);
    for (let y = 0; y < nh; y++)
      for (let x = 0; x < nw; x++) {
        // (a média dos quatro, escrita por extenso: é a conta mais repetida da subida das texturas; o que é vazio nos quatro já é zero; §317)
        const j = y * nw + x;
        const x0 = Math.min(w - 1, x * 2);
        const x1 = Math.min(w - 1, x * 2 + 1);
        const l0 = Math.min(h - 1, y * 2) * w;
        const l1 = Math.min(h - 1, y * 2 + 1) * w;
        const a = l0 + x0;
        const b = l0 + x1;
        const c = l1 + x0;
        const e = l1 + x1;
        const L = cl[a] + cl[b] + cl[c] + cl[e];
        const K = ck[a] + ck[b] + ck[c] + ck[e];
        if (L > 0) {
          ncl[j] = L / 4;
          for (let q = 0; q < 3; q++) nsl[j * 3 + q] = (sl[a * 3 + q] + sl[b * 3 + q] + sl[c * 3 + q] + sl[e * 3 + q]) / 4;
        }
        if (K > 0) {
          nck[j] = K / 4;
          for (let q = 0; q < 3; q++) nsk[j * 3 + q] = (sk[a * 3 + q] + sk[b * 3 + q] + sk[c * 3 + q] + sk[e * 3 + q]) / 4;
        }
      }
    w = nw;
    h = nh;
    cl = ncl;
    ck = nck;
    sl = nsl;
    sk = nsk;
    // a imagem do nível: três classes, e o contorno escuro em volta do claro
    const im = new ImageData(w, h);
    const d = im.data;
    const cls = new Uint8Array(w * h); // 0 vazio, 1 escuro, 2 claro
    for (let i = 0; i < w * h; i++) cls[i] = cl[i] >= COVER ? 2 : cl[i] + ck[i] >= INK ? 1 : 0;
    // a cor escura de reserva (o contorno que nasce onde não havia sulco): a média do sulco de toda a palavra, ou um quase-preto
    let kr = 0;
    let kg = 0;
    let kb = 0;
    let kn = 0;
    for (let i = 0; i < w * h; i++)
      if (ck[i] > 0) {
        kr += sk[i * 3] / ck[i];
        kg += sk[i * 3 + 1] / ck[i];
        kb += sk[i * 3 + 2] / ck[i];
        kn++;
      }
    const K = kn ? [kr / kn, kg / kn, kb / kn] : [21, 17, 15];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const o = i * 4;
        let c = cls[i];
        let rim = false;
        if (c === 0) {
          // vizinho claro (nas 4 direções) → contorno
          if ((x > 0 && cls[i - 1] === 2) || (x < w - 1 && cls[i + 1] === 2) || (y > 0 && cls[i - w] === 2) || (y < h - 1 && cls[i + w] === 2)) {
            c = 1;
            rim = true;
          }
        }
        if (c === 2) {
          d[o] = sl[i * 3] / cl[i];
          d[o + 1] = sl[i * 3 + 1] / cl[i];
          d[o + 2] = sl[i * 3 + 2] / cl[i];
          d[o + 3] = 255;
        } else if (c === 1) {
          const has = ck[i] > 0.001;
          d[o] = has ? sk[i * 3] / ck[i] : K[0];
          d[o + 1] = has ? sk[i * 3 + 1] / ck[i] : K[1];
          d[o + 2] = has ? sk[i * 3 + 2] / ck[i] : K[2];
          d[o + 3] = rim && !has ? rimA : 255;
        } else {
          d[o] = K[0];
          d[o + 1] = K[1];
          d[o + 2] = K[2];
          d[o + 3] = 0;
        }
      }
    out.push(im);
  }
  return out;
}
let dif=0; for (const [w,h] of [[256,256],[512,512],[96,128],[511,130]]) { const a=Float32Array.from({length:w*h},(_, i)=>Math.sin(i*.013)*.6+.5+Math.random()*.1); const A=alturaCanais(a,w,h),B=nova(a,w,h); A.forEach((v,i)=>v!==B[i]&&dif++);
 const im=new ImageData(w,h); for(let i=0;i<w*h;i++){ const on=((i%w)>>3)%3===0; const v=on?200:Math.random()*150; im.data[i*4]=v;im.data[i*4+1]=v*.9;im.data[i*4+2]=v*.7;im.data[i*4+3]=(((i/w)|0)>>4)%2?255:Math.random()*160;} const X=levelsOf(im as any,120),Y=niveisNova(im as any,120); if(X.length!==Y.length)dif+=1e6; X.forEach((q,k)=>q.data.forEach((v:number,i:number)=>v!==Y[k].data[i]&&dif++)); }
console.log('pixels diferentes', dif);
for (const [n,f] of [['alt velha',()=>alturaCanais(R,512,512)],['alt nova',()=>nova(R,512,512)],['niv velha',()=>levelsOf(I as any,120)],['niv nova',()=>niveisNova(I as any,120)]] as any) { var R=R??Float32Array.from({length:512*512},Math.random); var I=I??Object.assign(new ImageData(512,256),{}); if(!I.ok){I.ok=1; for(let i=0;i<512*256*4;i++) I.data[i]=Math.random()*255;} f();f(); const t=performance.now(); for(let k=0;k<20;k++) f(); console.log(n,((performance.now()-t)/20).toFixed(1),'ms'); }
