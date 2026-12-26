// AS ESTATÍSTICAS (pedido do Pedro, DESIGN.md §107): quantas pessoas abriram o jogo, quantas começaram um jogo novo, até que sala chegaram e
// quantas terminaram o capítulo. Vão para o GoatCounter do Pedro (https://sentenca.goatcounter.com): sem cookies, sem conta para o jogador e
// nada pessoal (o GoatCounter não guarda o endereço de ninguém; conta "visitantes" por um resumo que muda todo dia).
// - Só conta no jogo PUBLICADO (github.io): nem o servidor de desenvolvimento, nem os testes automáticos (navigator.webdriver), nem o trailer.
// - `?stats=0` desliga neste aparelho para sempre (para o Pedro não contar a si mesmo); `?stats=1` liga de novo.
// - Um pedido de imagem por evento (o mesmo que o script do GoatCounter faz), sem carregar script de fora. Offline, simplesmente não conta.
// - Os nomes abaixo só aparecem no painel do Pedro: não são texto do jogo (por isso este arquivo fica fora do verify_i18n).

import { DEMO } from '../demo';

const ENDPOINT = 'https://sentenca.goatcounter.com/count';
const OFF_KEY = 'mdd-stats-off';
const SEEN_KEY = 'mdd-stats-salas-v1';

// (testes: localStorage['mdd-stats-force'] = '1' liga mesmo fora do jogo publicado, para conferir a gravação de verdade)
export const statsOn = (() => {
  try {
    if (localStorage.getItem('mdd-stats-force') === '1') return true;
    if (import.meta.env.DEV) return false;
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
    const q = new URLSearchParams(location.search).get('stats');
    if (q === '0') localStorage.setItem(OFF_KEY, '1');
    if (q === '1') localStorage.removeItem(OFF_KEY);
    if (navigator.webdriver) return false;
    // (Pedro, 16/12: «não está mostrando as pessoas que jogaram pela demonstração») a demo conta também, no endereço dela (vercel.app), e tudo
    // o que ela manda vai marcado DEMO (o caminho no GoatCounter, o aparelho no ?admin; DESIGN.md §224)
    if (!(DEMO ? /\.vercel\.app$/ : /\.github\.io$/).test(location.hostname)) return false;
    return localStorage.getItem(OFF_KEY) !== '1';
  } catch {
    return false;
  }
})();

const send = (path: string, title: string, event: boolean) => {
  if (!statsOn) return;
  try {
    const q = new URLSearchParams({
      p: DEMO ? `/demo${path}` : path,
      t: title,
      s: `${screen.width},${screen.height},${window.devicePixelRatio || 1}`,
      rnd: Math.random().toString(36).slice(2),
    });
    if (event) q.set('e', 'true');
    else {
      // (DESIGN.md §168) dentro da moldura da tela cheia, quem trouxe o jogador é o referrer da página de cima, não o do iframe
      let ref = document.referrer;
      try {
        if (window.top !== window.self) ref = window.top!.document.referrer;
      } catch {
        /* ok */
      }
      if (ref) q.set('r', ref);
    }
    const img = new Image();
    img.src = `${ENDPOINT}?${q.toString()}`;
  } catch {
    /* estatística nunca atrapalha o jogo */
  }
};

// os momentos que o painel mostra (o nome curto é o "endereço" no painel; o título é a descrição)
const EVENTS = {
  'novo-jogo': 'Começou um jogo novo',
  continuou: 'Continuou um jogo salvo',
  'fim-capitulo-1': 'Terminou o capítulo 1',
  'fim-capitulo-2': 'Terminou o capítulo 2',
  'fim-capitulo-3': 'Terminou o capítulo 3', // (só com ?cap4=0: com o capítulo 4 no jogo, o fecho do 3 é a viagem; DESIGN.md §217)
  'fim-capitulo-5': 'Terminou o capítulo 5', // (o mesmo, no alto do elevador de pedra)
  'fim-capitulo-4': 'Terminou o capítulo 4', // (a tela «continua», na cidade; DESIGN.md §280)
  'idioma-pt': 'Escolheu português',
  'idioma-en': 'Escolheu inglês',
  'idioma-es': 'Escolheu espanhol',
} as const;
export type StatEvent = keyof typeof EVENTS;

export const stats = {
  // abriu o jogo (uma visita, com a origem: WhatsApp, Discord...). Uma vez por aba: o Novo jogo recarrega a página e não conta de novo
  view() {
    if (!statsOn) return;
    try {
      if (sessionStorage.getItem('mdd-stats-view')) return;
      sessionStorage.setItem('mdd-stats-view', '1');
    } catch {
      /* sem armazenamento: conta assim mesmo */
    }
    send(location.pathname, 'Sentença', false);
  },
  event(name: StatEvent) {
    send(name, EVENTS[name], true);
  },
  // chegou numa sala pela 1ª vez NESTE aparelho (o funil: até onde as pessoas chegam). `name` = "Sala N · Nome"
  room(name: string) {
    if (!statsOn) return;
    try {
      const seen: string[] = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
      if (seen.includes(name)) return;
      seen.push(name);
      localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    } catch {
      /* sem armazenamento: conta assim mesmo */
    }
    const n = /^Sala (\d+)/.exec(name)?.[1];
    send(n ? `sala-${n.padStart(2, '0')}` : `sala-${name}`, name, true);
  },
};
