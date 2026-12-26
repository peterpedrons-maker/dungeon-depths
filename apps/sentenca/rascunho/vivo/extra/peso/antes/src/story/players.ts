// OS JOGADORES no Supabase do Pedro (pedido do Pedro, DESIGN.md §108): uma linha por APARELHO, para ele ver na tela de administrador
// (`?admin=1`, `ui/Admin.tsx`) quem jogou, até onde chegou e quanto tempo jogou. Sem conta, sem nome, sem e-mail: o aparelho ganha um
// número aleatório guardado nele mesmo. A tabela e a função `registrar` estão em `tools/supabase/jogadores.sql`.
// - A chave abaixo é a PÚBLICA do projeto (feita para ficar no jogo): ela só deixa chamar `registrar`, que grava a linha deste aparelho e só
//   deixa os números crescerem. Ler a tabela, só o administrador logado.
// - Mesmas regras das estatísticas (`stats.ts`): só no jogo publicado, nunca em testes automáticos; `?stats=0` desliga no aparelho.
// - Nada disto pode atrapalhar o jogo: todo erro é engolido, e offline o pedido só não chega.
import { DEMO } from '../demo';
import { configStore } from './config';
import { diaryStore } from './diary';
import { statsOn } from './stats';

export const SUPA_URL = 'https://crmdmzgeeukzwyrvjpla.supabase.co';
export const SUPA_KEY = 'sb_publishable_zMQXNjnFvDwzZZKg5p6PiA_ydSa3Tau';

const ID_KEY = 'mdd-jogador';
const FAR_KEY = 'mdd-jogador-longe'; // a sala mais adiante deste aparelho (número e nome)
const ROOMS_KEY = 'mdd-jogador-salas'; // as salas que este aparelho já pisou

const ls = {
  get(k: string) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* sem armazenamento */
    }
  },
};

export const newId = () => {
  try {
    if (crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* (fora de https) */
  }
  const h = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0'));
  h[6] = '4' + h[6][1];
  h[8] = ((parseInt(h[8], 16) & 0x3f) | 0x80).toString(16);
  return `${h.slice(0, 4).join('')}-${h.slice(4, 6).join('')}-${h.slice(6, 8).join('')}-${h.slice(8, 10).join('')}-${h.slice(10).join('')}`;
};
// (o número do aparelho também vai nos relatórios de erro, relatorios.ts)
export const deviceId = () => {
  let id = ls.get(ID_KEY);
  if (!id) {
    id = newId();
    ls.set(ID_KEY, id);
  }
  return id;
};

// "iPhone · Safari", "Android · Chrome", "Windows · Edge"... (+ " · app" quando aberto como app instalado)
export function deviceLabel(ua = navigator.userAgent): string {
  const os = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
      ? 'iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /CrOS/.test(ua)
          ? 'Chromebook'
          : /Windows/.test(ua)
            ? 'Windows'
            : /Mac OS X|Macintosh/.test(ua)
              ? 'Mac'
              : /Linux/.test(ua)
                ? 'Linux'
                : 'outro';
  const br = /SamsungBrowser/.test(ua)
    ? 'Samsung Internet'
    : /Edg(e|A|iOS)?\//.test(ua)
      ? 'Edge'
      : /OPR\/|Opera/.test(ua)
        ? 'Opera'
        : /Firefox|FxiOS/.test(ua)
          ? 'Firefox'
          : /Chrome|CriOS|Chromium/.test(ua)
            ? 'Chrome'
            : /Safari/.test(ua)
              ? 'Safari'
              : 'navegador';
  let app = false;
  try {
    app = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  } catch {
    /* */
  }
  return `${os} · ${br}${app ? ' · app' : ''}`;
}

const roomNum = (name: string) => Number(/^Sala (\d+)/.exec(name)?.[1] ?? 0);

let pendingTime = 0; // segundos jogados ainda não enviados
let sinceSend = 0;

const send = (extra: Record<string, unknown> = {}, keepalive = false) => {
  if (!statsOn) return;
  try {
    const far = JSON.parse(ls.get(FAR_KEY) || 'null') as { n: number; name: string } | null;
    const rooms: string[] = JSON.parse(ls.get(ROOMS_KEY) || '[]');
    const tempo = Math.round(pendingTime);
    pendingTime -= tempo;
    sinceSend = 0;
    const p = {
      id: deviceId(),
      aparelho: (ls.get('mdd-stats-force') === '1' ? 'TESTE · ' : '') + (DEMO ? 'DEMO · ' : '') + deviceLabel(), // i18n-ok // (testes forçados ficam marcados e a tela de administrador os esconde)
      idioma: configStore.get().lang,
      sala: far?.n ?? 0,
      sala_nome: far?.name ?? null,
      salas: rooms.length,
      tempo,
      gemas: (diaryStore.get().gems ?? []).length,
      ...extra,
    };
    fetch(`${SUPA_URL}/rest/v1/rpc/registrar`, {
      method: 'POST',
      headers: { apikey: SUPA_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p }),
      keepalive,
    }).catch(() => undefined);
  } catch {
    /* nunca atrapalha o jogo */
  }
};

export const players = {
  // abriu o jogo (uma vez por aba: o Novo jogo recarrega a página e não conta de novo)
  session() {
    if (!statsOn) return;
    try {
      if (sessionStorage.getItem('mdd-jogador-sessao')) return;
      sessionStorage.setItem('mdd-jogador-sessao', '1');
    } catch {
      /* */
    }
    send({ sessao: 1 });
  },
  newGame() {
    send({ novo: 1 });
  },
  // entrou numa sala: guarda a mais adiante e quais já pisou; avisa quando é uma sala nova para este aparelho
  room(name: string) {
    if (!statsOn) return;
    const n = roomNum(name);
    let fresh = false;
    try {
      const rooms: string[] = JSON.parse(ls.get(ROOMS_KEY) || '[]');
      if (!rooms.includes(name)) {
        rooms.push(name);
        ls.set(ROOMS_KEY, JSON.stringify(rooms));
        fresh = true;
      }
      const far = JSON.parse(ls.get(FAR_KEY) || 'null') as { n: number; name: string } | null;
      if (n > (far?.n ?? 0)) ls.set(FAR_KEY, JSON.stringify({ n, name }));
    } catch {
      /* */
    }
    if (fresh) send();
  },
  // o tempo jogando de verdade (o motor chama só fora da pausa e das telas de carregamento); manda a cada minuto
  tick(dt: number) {
    if (!statsOn || !(dt > 0)) return;
    pendingTime += dt;
    sinceSend += dt;
    if (sinceSend >= 60) send();
  },
  done() {
    send({ terminou: true });
  },
  // a página vai sumir (fechou, trocou de aba, celular bloqueou): manda o tempo que falta
  flush() {
    if (pendingTime >= 1) send({}, true);
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => players.flush());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') players.flush();
  });
}
