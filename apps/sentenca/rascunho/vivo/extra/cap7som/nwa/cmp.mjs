import { readFileSync } from 'node:fs'; import { grava } from './motor.mjs';
const S = JSON.parse(readFileSync('/tmp/claude-0/s/744101831698/scratchpad/filme5/som_t/sino.json')); await grava('./cmp_a5.wav', S.a5cidade); process.exit(0);
