import { muralTex } from '../antes/murais'; import { achadoTexture } from '../antes/achados';
const k = new URLSearchParams(location.search).get('k')!; const c = (['crime','pena','julgar','fazer','esta','esteve'].includes(k) ? achadoTexture(k as 'crime') : muralTex(k as 'casa')).image as HTMLCanvasElement;
const o = document.getElementById('o') as HTMLCanvasElement; o.width = c.width; o.height = c.height; o.getContext('2d')!.drawImage(c, 0, 0);
