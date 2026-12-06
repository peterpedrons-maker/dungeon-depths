import { useCallback, useEffect, useMemo, useState } from 'react';
import { SUPA_KEY, SUPA_URL } from '../story/players';
import { ROOM_NAMES } from '../story/roomnames';
import { Relatorios } from './AdminRelatorios';
import './admin.css';

// A TELA DE ADMINISTRADOR (pedido do Pedro, DESIGN.md §108): `?admin=1` no endereço do jogo. Só o Pedro entra (o login é o usuário dele
// no Supabase; o projeto não aceita cadastro novo) e só ele lê a tabela (a regra está no banco, não aqui). Mostra quem jogou: quantos
// aparelhos, até onde chegaram (sala a sala), quanto tempo jogaram, quem terminou. Ferramenta do Pedro, não do jogador: só em português
// (fica fora do verify_i18n, como o teste de desempenho).

interface Row {
  id: string;
  primeira_vez: string;
  ultima_vez: string;
  aparelho: string | null;
  idioma: string | null;
  sala_mais_longe: number;
  sala_nome: string | null;
  salas_visitadas: number;
  tempo_jogado: number;
  terminou: boolean;
  gemas: number;
  jogos_novos: number;
  sessoes: number;
}
interface Sess {
  access: string;
  refresh: string;
  until: number; // (ms) quando o acesso vence
}

const SESS_KEY = 'mdd-admin-sessao';
const CAP1 = 24; // salas do capítulo 1
// os nomes das salas na ordem do jogo (a lista de story/roomnames.ts segue a ordem de scene.ts: 1 O Poço ... 24 O Tribunal dos Rumores)
const ROOM_ORDER = Object.keys(ROOM_NAMES);

const loadSess = (): Sess | null => {
  try {
    return JSON.parse(localStorage.getItem(SESS_KEY) || 'null');
  } catch {
    return null;
  }
};
const saveSess = (s: Sess | null) => {
  try {
    if (s) localStorage.setItem(SESS_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESS_KEY);
  } catch {
    /* */
  }
};

async function auth(body: Record<string, string>, grant: 'password' | 'refresh_token'): Promise<Sess> {
  const r = await fetch(`${SUPA_URL}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { apikey: SUPA_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(j.error_code === 'invalid_credentials' ? 'E-mail ou senha errados.' : j.msg || j.error_description || `Erro ${r.status}`);
  return { access: j.access_token, refresh: j.refresh_token, until: Date.now() + (j.expires_in ?? 3600) * 1000 - 60_000 };
}

async function fetchRows(s: Sess): Promise<Row[]> {
  const r = await fetch(`${SUPA_URL}/rest/v1/jogadores?select=*&order=ultima_vez.desc&limit=5000`, {
    headers: { apikey: SUPA_KEY, Authorization: `Bearer ${s.access}` },
  });
  if (r.status === 401) throw new Error('sessao');
  if (!r.ok) throw new Error(`Erro ${r.status} ao ler a tabela.`);
  return r.json();
}

// ── formatação ──
const fmtTime = (sec: number) => {
  const m = Math.round(sec / 60);
  if (m < 1) return sec > 0 ? '< 1 min' : '0';
  const h = Math.floor(m / 60);
  return h ? `${h} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`;
};
const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 90) return 'agora';
  if (s < 3600) return `há ${Math.round(s / 60)} min`;
  if (s < 86400 * 1.5) return `há ${Math.round(s / 3600)} h`;
  return `há ${Math.round(s / 86400)} dias`;
};
const LANG: Record<string, string> = { pt: 'português', en: 'inglês', es: 'espanhol' };
const isTest = (r: Row) => (r.aparelho ?? '').startsWith('TESTE');

export function Admin() {
  const [sess, setSess] = useState<Sess | null>(loadSess);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [at, setAt] = useState<Date | null>(null);
  // as abas: quem jogou (§108) e os relatórios de erro automáticos (§148); `?admin=1&aba=relatorios` abre direto na segunda
  const [tab, setTab] = useState<'jogadores' | 'relatorios'>(() => (new URLSearchParams(location.search).get('aba') === 'relatorios' ? 'relatorios' : 'jogadores'));

  useEffect(() => {
    document.title = 'Sentença · administrador';
  }, []);

  const valid = useCallback(async (): Promise<Sess | null> => {
    const s = loadSess();
    if (!s) return null;
    if (Date.now() < s.until) return s;
    try {
      const n = await auth({ refresh_token: s.refresh }, 'refresh_token');
      saveSess(n);
      setSess(n);
      return n;
    } catch {
      saveSess(null);
      setSess(null);
      return null;
    }
  }, []);

  const load = useCallback(async () => {
    setBusy(true);
    setErr('');
    try {
      const s = await valid();
      if (!s) return;
      setRows(await fetchRows(s));
      setAt(new Date());
    } catch (e) {
      if ((e as Error).message === 'sessao') {
        saveSess(null);
        setSess(null);
      } else setErr((e as Error).message || 'Não deu para ler agora. Tente de novo.');
    } finally {
      setBusy(false);
    }
  }, [valid]);

  useEffect(() => {
    if (sess) void load();
  }, [sess, load]);

  const login = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const s = await auth({ email: email.trim(), password: pass }, 'password');
      saveSess(s);
      setPass('');
      setSess(s);
    } catch (e) {
      setErr((e as Error).message || 'Não deu para entrar.');
    } finally {
      setBusy(false);
    }
  };
  const logout = () => {
    saveSess(null);
    setSess(null);
    setRows(null);
  };

  const real = useMemo(() => (rows ?? []).filter((r) => !isTest(r)), [rows]);
  const tests = (rows?.length ?? 0) - real.length;
  const sum = useMemo(() => {
    const played = real.filter((r) => r.tempo_jogado > 0 || r.sala_mais_longe > 0);
    const week = Date.now() - 7 * 86400 * 1000;
    return {
      devices: real.length,
      started: real.filter((r) => r.jogos_novos > 0 || r.sala_mais_longe > 0).length,
      finished: real.filter((r) => r.terminou).length,
      avg: played.length ? played.reduce((a, r) => a + r.tempo_jogado, 0) / played.length : 0,
      total: real.reduce((a, r) => a + r.tempo_jogado, 0),
      week: real.filter((r) => new Date(r.ultima_vez).getTime() > week).length,
    };
  }, [real]);
  // o funil: quantos aparelhos chegaram em cada sala (ou além dela)
  const funnel = useMemo(() => {
    const max = Math.max(CAP1, ...real.map((r) => r.sala_mais_longe));
    const names = new Map<number, string>();
    real.forEach((r) => r.sala_nome && names.set(r.sala_mais_longe, r.sala_nome.replace(/^Sala \d+ · /, '')));
    const base = Math.max(1, real.filter((r) => r.sala_mais_longe >= 1).length);
    return Array.from({ length: max }, (_, i) => {
      const n = i + 1;
      const c = real.filter((r) => r.sala_mais_longe >= n).length;
      const stop = real.filter((r) => r.sala_mais_longe === n && !r.terminou).length;
      return { n, name: ROOM_ORDER[n - 1] ?? names.get(n) ?? '', c, pct: c / base, stop };
    });
  }, [real]);

  if (!sess)
    return (
      <div className="adm">
        <form className="adm-login" onSubmit={login}>
          <h1>Sentença · administrador</h1>
          <p className="adm-dim">Só para o Pedro: o usuário criado no Supabase.</p>
          <label>
            E-mail
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Senha
            <input type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} required />
          </label>
          <button type="submit" disabled={busy}>
            {busy ? 'Entrando…' : 'Entrar'}
          </button>
          {err && <p className="adm-err">{err}</p>}
        </form>
      </div>
    );

  return (
    <div className="adm">
      <header className="adm-head">
        <h1>Sentença · {tab === 'jogadores' ? 'quem jogou' : 'relatórios'}</h1>
        <div className="adm-actions">
          {tab === 'jogadores' && (
            <button onClick={() => void load()} disabled={busy}>
              {busy ? 'Lendo…' : 'Atualizar'}
            </button>
          )}
          <button onClick={logout}>Sair</button>
        </div>
      </header>
      <nav className="adm-tabs" role="tablist" aria-label="Abas">
        <button role="tab" aria-selected={tab === 'jogadores'} className={tab === 'jogadores' ? 'on' : ''} onClick={() => setTab('jogadores')}>
          Jogadores
        </button>
        <button role="tab" aria-selected={tab === 'relatorios'} className={tab === 'relatorios' ? 'on' : ''} onClick={() => setTab('relatorios')}>
          Relatórios
        </button>
      </nav>
      {tab === 'relatorios' && <Relatorios session={valid} onLost={logout} />}
      {tab === 'jogadores' && at && (
        <p className="adm-dim">
          Lido às {String(at.getHours()).padStart(2, '0')}:{String(at.getMinutes()).padStart(2, '0')}. Cada linha é um aparelho (sem nome: reconheça pelo
          aparelho e pelo horário).{tests > 0 && ` ${tests} linha${tests > 1 ? 's' : ''} de teste escondida${tests > 1 ? 's' : ''}.`}
        </p>
      )}
      {tab === 'jogadores' && err && <p className="adm-err">{err}</p>}
      {tab === 'jogadores' && rows && (
        <>
          <section className="adm-tiles" aria-label="Resumo">
            <Tile n={sum.devices} label="aparelhos abriram o jogo" />
            <Tile n={sum.started} label="começaram a jogar" />
            <Tile n={sum.finished} label="terminaram o capítulo 1" />
            <Tile n={fmtTime(sum.avg)} label="tempo médio de quem jogou" />
            <Tile n={fmtTime(sum.total)} label="tempo jogado, somando todos" />
            <Tile n={sum.week} label="jogaram nos últimos 7 dias" />
          </section>

          <section className="adm-sec">
            <h2>Até onde chegaram</h2>
            <p className="adm-dim">Quantos aparelhos chegaram em cada sala (ou passaram dela). Onde a barra cai, o pessoal parou.</p>
            <div className="adm-funnel" role="table" aria-label="Até onde chegaram, sala a sala">
              {funnel.map((f) => (
                <div className="adm-frow" role="row" key={f.n} title={`Sala ${f.n}${f.name ? ` · ${f.name}` : ''}: ${f.c} aparelho${f.c === 1 ? '' : 's'} (${Math.round(f.pct * 100)}%)${f.stop ? `; ${f.stop} parado${f.stop === 1 ? '' : 's'} aqui` : ''}`}>
                  <span className="adm-flabel" role="rowheader">
                    {f.n}
                    {f.name && <em> · {f.name}</em>}
                  </span>
                  <span className="adm-ftrack" role="cell">
                    <i style={{ width: `${f.pct * 100}%` }} />
                    <b>
                      {f.c}
                      {f.stop > 0 && <small> · {f.stop} aqui</small>}
                    </b>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="adm-sec">
            <h2>Os aparelhos</h2>
            {real.length === 0 ? (
              <p className="adm-dim">Ninguém jogou ainda. (Se você já jogou pelo endereço publicado e nada aparece, confira se o e-mail no SQL é o mesmo do login.)</p>
            ) : (
              <div className="adm-scroll">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Aparelho</th>
                      <th>Primeira vez</th>
                      <th>Última vez</th>
                      <th>Mais longe</th>
                      <th>Salas</th>
                      <th>Tempo</th>
                      <th>Gemas</th>
                      <th>Terminou</th>
                      <th>Idioma</th>
                      <th>Aberturas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {real.map((r) => (
                      <tr key={r.id}>
                        <td>{r.aparelho ?? '?'}</td>
                        <td>{fmtDate(r.primeira_vez)}</td>
                        <td>
                          {fmtDate(r.ultima_vez)} <span className="adm-dim">({ago(r.ultima_vez)})</span>
                        </td>
                        <td>{r.sala_mais_longe ? `${r.sala_mais_longe}${r.sala_nome ? ` · ${r.sala_nome.replace(/^Sala \d+ · /, '')}` : ''}` : '—'}</td>
                        <td>{r.salas_visitadas}</td>
                        <td>{fmtTime(r.tempo_jogado)}</td>
                        <td>{r.gemas}</td>
                        <td>{r.terminou ? 'sim' : '—'}</td>
                        <td>{LANG[r.idioma ?? ''] ?? r.idioma ?? '—'}</td>
                        <td>{r.sessoes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Tile({ n, label }: { n: number | string; label: string }) {
  return (
    <div className="adm-tile">
      <b>{n}</b>
      <span>{label}</span>
    </div>
  );
}
