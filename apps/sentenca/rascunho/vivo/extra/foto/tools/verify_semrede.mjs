// O JOGO NÃO FALA COM NENHUM SERVIÇO DE FORA (DESIGN.md §330): nenhum endereço de internet no código, nem jeito de mandar dados.
import { readFileSync, readdirSync } from 'node:fs';
const falhas = [];
for (const f of readdirSync('src', { recursive: true })) {
  if (!/\.(tsx?|js|css|json)$/.test(f)) continue;
  readFileSync(`src/${f}`, 'utf8').split('\n').forEach((l, i) => {
    const codigo = l.replace(/^\s*(\/\/|\*).*/, '').replace(/\s\/\/ .*/, '');
    if (/(https?|wss?):\/\/(?!www\.w3\.org)/.test(codigo) || /sendBeacon|XMLHttpRequest|new WebSocket|EventSource/.test(codigo)) falhas.push(`src/${f}:${i + 1}: ${l.trim().slice(0, 120)}`);
  });
}
if (falhas.length) {
  console.log('FALHOU: o jogo fala com a internet em\n' + falhas.join('\n'));
  process.exit(1);
}
console.log('OK: nenhum endereço de fora e nenhum envio de dados no código do jogo.');
