import { figura, EM_PE, type VCena } from '@src/ui/conto/vivo';
import { DA_MANTA, DA_TRANCA, A_CRIANCA } from '@src/ui/conto/baldes';
import { FILA } from '@src/ui/conto/baldes4';
import { makeTela } from '@src/ui/conto/telaviva';
const ys = [-90, -60, -48, -32, -16, 0, 16, 32, 48, 60, 90];
const f = (): VCena => ({ g: [0, 1, 2].map((r) => ({ i: ys.flatMap((y, k) => figura(5 + k * 11, 62 + r * 22 , 60, EM_PE, { ...[{ ...DA_MANTA, mantaCaida: true }, FILA[3], FILA[7]][r], rosto: 0, yaw: y })) })) });
export { makeTela }; export const CONTOS: any = { 4: { planos: [{ nr: 1, d: 1, f }] } }; export const PLANOS: any[] = [];
