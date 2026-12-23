// OS RELATÓRIOS DE ERRO AUTOMÁTICOS (pedido do Pedro, DESIGN.md §148): quando o jogo dá erro, congela, fica lento por um tempo ou perde a
// placa de vídeo, um relatório pequeno vai para o Supabase do Pedro (a tabela `relatorios`, função `relatar`: tools/supabase/relatorios.sql),
// e ele lê na tela de administrador (`?admin=1`, aba Relatórios) e cola na conversa com o Claude.
// - O que vai: o tipo, a mensagem e a pilha (cortadas), a versão do jogo, a sala e o capítulo, o que estava acontecendo (caderno, gema,
//   passagem...), os tempos de quadro dos últimos 10 s, o perfil de imagem, celular ou PC, o tamanho da tela, o idioma, o sistema e o navegador
//   (só a família e a versão) e o número aleatório do aparelho (o mesmo de `players.ts`). NUNCA vai: nome, e-mail, endereço, o texto que o
//   jogador escreveu (as anotações do caderno), o save.
// - Só no jogo PUBLICADO, como as estatísticas (`statsOn`): nem em desenvolvimento, nem nos testes, nem em `?lab`, `?bench` ou `?admin`;
//   `?stats=0` desliga junto. E a opção Configurações → Idioma → «Enviar relatórios de erro» (ligada por padrão).
// - Freios: o mesmo relatório (tipo + mensagem) uma vez por abertura do jogo; no máximo 5 por aparelho por dia; cada um fica numa fila
//   pequena (até 8) até o servidor responder: sem rede (ou se a página sumir no meio), vai na próxima abertura.
//   O servidor tem o próprio freio (20 por aparelho por dia).
// - Nada disto pode atrapalhar o jogo: todo erro é engolido; a conta por quadro (`frameTick`) não aloca nada.
// - Os nomes abaixo só aparecem no painel do Pedro: não são texto do jogo (por isso este arquivo fica fora do verify_i18n).
import { DEMO } from '../demo';
import { configStore } from './config';
import { SUPA_KEY, SUPA_URL, deviceId, newId } from './players';
import { statsOn } from './stats';

declare const __VERSAO__: string;
export const VERSAO = typeof __VERSAO__ !== 'undefined' ? __VERSAO__ : 'dev';

export type ReportKind = 'erro' | 'congelou' | 'lento' | 'contexto';
// o que o motor sabe dizer na hora do relatório (scene.ts registra com `reports.attach`)
export interface ReportProbe {
  sala: string;
  capitulo: number;
  estado: string; // "jogo · caderno · gema"...
  imagem: string; // "alta/altas/medio" + resolução dinâmica
}
export interface Report {
  rid: string;
  tipo: ReportKind;
  mensagem: string;
  pilha: string;
  versao: string;
  sala: string;
  capitulo: number;
  estado: string;
  quadros: { mediana: number; p95: number; maior: number; n: number; parado?: number };
  perfil: { imagem: string; celular: boolean; tela: string; dpr: number; idioma: string };
  navegador: string;
  aparelho: string;
  quando: string;
  teste?: boolean;
}

const QUEUE_KEY = 'mdd-relatorios-fila';
const DAY_KEY = 'mdd-relatorios-dia';
const MAX_DAY = 5;
const MAX_QUEUE = 8;
const FREEZE_MS = 1000; // um quadro parado mais que isto, com a aba à vista: "congelou"
const SLOW_MS = 50; // a mediana de 10 s acima disto: "lento" (uma vez por sala por abertura)
const WINDOW_MS = 10000;

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const FORCED = (() => {
  try {
    return localStorage.getItem('mdd-stats-force') === '1';
  } catch {
    return false;
  }
})();
// ligado neste aparelho? (o jogo publicado, fora das telas de teste); a opção das Configurações é lida na hora de cada relatório
export const reportsOn = statsOn && !Q.has('lab') && !Q.has('bench') && !Q.has('admin') && !Q.has('vitrine') && Q.get('ir') !== 'juiz'; // (§210: a sala do Juiz é teste)

// ── o resumo do navegador: só a família do sistema e do navegador, e as versões ──
export function uaSummary(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  const v = (re: RegExp) => re.exec(ua)?.[1]?.replace(/_/g, '.') ?? '';
  let os = 'outro';
  if (/iPhone|iPad|iPod/.test(ua)) os = `iOS ${v(/OS (\d+[_.]\d+)/)}`;
  else if (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1) os = 'iPadOS';
  else if (/Android/.test(ua)) os = `Android ${v(/Android (\d+(?:\.\d+)?)/)}`;
  else if (/CrOS/.test(ua)) os = 'ChromeOS';
  else if (/Windows/.test(ua)) os = 'Windows';
  else if (/Mac OS X/.test(ua)) os = 'macOS';
  else if (/Linux/.test(ua)) os = 'Linux';
  const br = /SamsungBrowser\/(\d+)/.test(ua)
    ? `Samsung ${v(/SamsungBrowser\/(\d+)/)}`
    : /Edg(?:e|A|iOS)?\/(\d+)/.test(ua)
      ? `Edge ${v(/Edg(?:e|A|iOS)?\/(\d+)/)}`
      : /OPR\/(\d+)/.test(ua)
        ? `Opera ${v(/OPR\/(\d+)/)}`
        : /(?:Firefox|FxiOS)\/(\d+)/.test(ua)
          ? `Firefox ${v(/(?:Firefox|FxiOS)\/(\d+)/)}`
          : /(?:Chrome|CriOS)\/(\d+)/.test(ua)
            ? `Chrome ${v(/(?:Chrome|CriOS)\/(\d+)/)}`
            : /Version\/(\d+(?:\.\d+)?).*Safari/.test(ua)
              ? `Safari ${v(/Version\/(\d+(?:\.\d+)?)/)}`
              : 'navegador';
  return `${os.trim()} · ${br}`;
}

// ── os tempos de quadro: um anel de intervalos entre quadros (sem alocar por quadro) ──
const RING = 2048;
const gaps = new Float32Array(RING);
const times = new Float64Array(RING);
const scratch = new Float32Array(RING);
let head = 0;
let count = 0;
// (os dois tempos em ms ficam num Float64Array: um número quebrado guardado numa variável do módulo vira um objeto novo a cada quadro)
const clock = new Float64Array(2); // [0] = o quadro anterior, [1] = o começo da janela de 10 s
const PREV = 0;
const WIN = 1;
let skip = 0; // quadros a ignorar (a aba voltou, o jogo voltou a contar)
let blurred = false;
let counting = false;
const slowRooms = new Set<string>();

// mediana, p95 e o maior dos quadros desde `since` (fora do caminho quente: só na hora do relatório ou a cada 10 s)
function frameStats(since: number): { mediana: number; p95: number; maior: number; n: number } {
  let n = 0;
  let maior = 0;
  for (let k = 0, i = (head - 1 + RING) % RING; k < count; k++, i = (i - 1 + RING) % RING) {
    if (times[i] < since) break;
    scratch[n++] = gaps[i];
    if (gaps[i] > maior) maior = gaps[i];
  }
  if (!n) return { mediana: 0, p95: 0, maior: 0, n: 0 };
  const s = scratch.subarray(0, n).sort();
  return { mediana: Math.round(s[n >> 1]), p95: Math.round(s[Math.min(n - 1, Math.floor(n * 0.95))]), maior: Math.round(maior), n };
}

const resumeSkip = () => {
  clock[PREV] = 0;
  clock[WIN] = 0;
  skip = 5;
};

// ── o que o motor sabe ──
let probe: (() => ReportProbe) | null = null;
const readProbe = (): ReportProbe => {
  try {
    if (probe) return probe();
  } catch {
    /* */
  }
  return { sala: '', capitulo: 0, estado: 'fora do jogo', imagem: '' };
};

// ── a fila, a conta do dia e o envio ──
const lsGet = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const lsSet = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* sem armazenamento */
  }
};
const readQueue = (): Report[] => {
  try {
    const q = JSON.parse(lsGet(QUEUE_KEY) || '[]');
    return Array.isArray(q) ? q : [];
  } catch {
    return [];
  }
};
const writeQueue = (q: Report[]) => lsSet(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE)));
const today = () => new Date().toISOString().slice(0, 10);
// mais um no dia? (false = já foram 5 hoje neste aparelho)
const takeDaySlot = (): boolean => {
  let d = { d: today(), n: 0 };
  try {
    const j = JSON.parse(lsGet(DAY_KEY) || 'null');
    if (j && j.d === d.d && typeof j.n === 'number') d = j;
  } catch {
    /* */
  }
  if (d.n >= MAX_DAY) return false;
  d.n++;
  lsSet(DAY_KEY, JSON.stringify(d));
  return true;
};

// cada relatório fica na fila ATÉ o servidor responder: se a página sumir no meio (a placa caiu e o jogo recarrega, o celular fechou a aba),
// ele vai de novo na próxima abertura (o servidor ignora o repetido pelo `rid`)
const inflight = new Set<string>();
const post = (r: Report) => {
  if (inflight.has(r.rid)) return;
  inflight.add(r.rid);
  try {
    fetch(`${SUPA_URL}/rest/v1/rpc/relatar`, {
      method: 'POST',
      headers: { apikey: SUPA_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p: r }),
      keepalive: true,
    })
      .then(
        () => writeQueue(readQueue().filter((x) => x.rid !== r.rid)), // (respondeu, mesmo com erro: não insiste)
        () => undefined, // (sem rede: fica na fila)
      )
      .finally(() => inflight.delete(r.rid));
  } catch {
    inflight.delete(r.rid); /* nunca atrapalha o jogo */
  }
};
// manda o que está na fila (na abertura do jogo e quando a rede volta)
const flushQueue = () => {
  if (!reportsOn || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  readQueue().forEach(post);
};

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
// a pilha sem o endereço do site (só o arquivo e a linha) e cortada
const cleanStack = (s: string) => clip(s.replace(/https?:\/\/[^\s)]+\/(?=[^/\s)]+:\d)/g, ''), 1500);

const seen = new Set<string>();
// monta e envia (ou guarda) um relatório. `ms` = o quadro parado (congelou)
function report(tipo: ReportKind, mensagem: string, pilha = '', ms = 0) {
  if (!reportsOn) return;
  try {
    if (configStore.get().errReports === false) return;
    const pr = readProbe();
    const msg = clip(mensagem || '?', 300);
    const key = tipo === 'congelou' || tipo === 'lento' ? `${tipo}|${msg}|${pr.sala}` : `${tipo}|${msg}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (!takeDaySlot()) return;
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const q = frameStats(now - WINDOW_MS);
    let coarse = false;
    try {
      coarse = matchMedia('(pointer: coarse)').matches;
    } catch {
      /* */
    }
    const r: Report = {
      rid: newId(),
      tipo,
      mensagem: msg,
      pilha: cleanStack(pilha),
      versao: VERSAO,
      sala: clip(pr.sala, 80),
      capitulo: pr.capitulo,
      estado: clip(pr.estado, 160),
      quadros: ms ? { ...q, parado: Math.round(ms) } : q,
      perfil: {
        imagem: clip(pr.imagem, 60),
        celular: coarse,
        tela: `${window.innerWidth}x${window.innerHeight}`,
        dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
        idioma: configStore.get().lang,
      },
      navegador: (DEMO ? 'DEMO · ' : '') + uaSummary(), // i18n-ok (a demo do Vercel, DESIGN.md §224)
      aparelho: deviceId(),
      quando: new Date().toISOString(),
      ...(FORCED ? { teste: true } : {}),
    };
    writeQueue([...readQueue(), r]);
    if (typeof navigator === 'undefined' || navigator.onLine !== false) post(r);
  } catch {
    /* nunca atrapalha o jogo */
  }
}

const errText = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : typeof e === 'string' ? e : (() => {
  try {
    return JSON.stringify(e);
  } catch {
    return String(e);
  }
})());

let started = false;
export const reports = {
  // liga os ouvidos globais (main.tsx, uma vez, fora do ?admin)
  start() {
    if (!reportsOn || started || typeof window === 'undefined') return;
    started = true;
    window.addEventListener('error', (ev) => {
      if (!ev.message && !ev.error) return;
      if (/ResizeObserver loop/.test(ev.message ?? '')) return; // (aviso inofensivo do navegador)
      report('erro', ev.error ? errText(ev.error) : ev.message, (ev.error as Error | undefined)?.stack ?? `${ev.filename ?? ''}:${ev.lineno ?? 0}:${ev.colno ?? 0}`);
    });
    window.addEventListener('unhandledrejection', (ev) => {
      const e = ev.reason;
      report('erro', `promessa: ${errText(e)}`, e instanceof Error ? (e.stack ?? '') : '');
    });
    document.addEventListener('visibilitychange', resumeSkip);
    window.addEventListener('pageshow', resumeSkip);
    document.addEventListener('resume', resumeSkip);
    window.addEventListener('blur', () => {
      blurred = true;
    });
    window.addEventListener('focus', () => {
      blurred = false;
      resumeSkip();
    });
    window.addEventListener('online', flushQueue);
    window.setTimeout(flushQueue, 4000);
  },
  // o motor diz onde está e o que acontece (só lido na hora de um relatório)
  attach(fn: (() => ReportProbe) | null) {
    probe = fn;
  },
  // um erro pego pelo próprio jogo (o laço, `mdd-erro`)
  error(e: unknown, where: string) {
    report('erro', `${where}: ${errText(e)}`, e instanceof Error ? (e.stack ?? '') : '');
  },
  // a placa de vídeo caiu (antes de recarregar: o pedido sai com keepalive, e a fila guarda se não der)
  contextLost(what: string) {
    report('contexto', what);
  },
  // uma cena presa que o guarda encerrou (DESIGN.md §144)
  stuck(what: string) {
    report('congelou', `cena presa: ${what}`);
  },
  // POR QUADRO (frame.ts, o laço): o intervalo desde o quadro anterior. `play` = jogando de verdade (fora da tela inicial e do carregamento).
  // Caminho quente: só contas e o anel; nada de alocar.
  frameTick(now: number, play: boolean) {
    if (!reportsOn) return;
    if (!play) {
      counting = false;
      clock[PREV] = 0;
      return;
    }
    if (!counting) {
      counting = true;
      skip = 60; // (os primeiros quadros depois do carregamento: a placa ainda está subindo coisas)
      clock[PREV] = 0;
      clock[WIN] = 0;
    }
    const gap = clock[PREV] ? now - clock[PREV] : 0;
    clock[PREV] = now;
    if (skip > 0) {
      skip--;
      return;
    }
    if (gap <= 0 || blurred) return;
    gaps[head] = gap;
    times[head] = now;
    head = (head + 1) % RING;
    if (count < RING) count++;
    if (!clock[WIN]) clock[WIN] = now;
    if (gap > FREEZE_MS) {
      // (a aba escondida ou o aparelho dormindo não contam: só com a página à vista; mais de 1 min parado é o aparelho que dormiu)
      if (document.visibilityState === 'visible' && gap < 60000) report('congelou', 'quadro parado mais de 1 s', '', gap);
      clock[WIN] = now;
      return;
    }
    if (now - clock[WIN] >= WINDOW_MS) {
      const s = frameStats(clock[WIN]);
      clock[WIN] = now;
      if (s.n >= 20 && s.mediana > SLOW_MS) {
        const sala = readProbe().sala;
        if (!slowRooms.has(sala)) {
          slowRooms.add(sala);
          report('lento', `mediana de ${SLOW_MS}+ ms por 10 s`);
        }
      }
    }
  },
};

// (testes forçados: a fila, o anel e o zerar, para conferir sem rede)
if (typeof window !== 'undefined' && FORCED) (window as unknown as Record<string, unknown>).__relatorios = {
    queue: readQueue,
    frameStats: () => frameStats(performance.now() - WINDOW_MS),
    // (o Chromium dos testes desenha na CPU e tem quadros longos de verdade: os testes zeram o "já mandei" antes de cada caso provocado)
    reset: () => {
      seen.clear();
      slowRooms.clear();
    },
  };
