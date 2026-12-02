import { useCallback, useEffect, useMemo, useState } from 'react';
import { SUPA_KEY, SUPA_URL } from '../story/players';

// A ABA RELATÓRIOS da tela de administrador (`?admin=1`, DESIGN.md §148): os relatórios de erro automáticos do jogo publicado
// (story/relatorios.ts), do mais novo para o mais antigo, agrupados por tipo + mensagem. «Copiar para o Claude» copia um resumo em texto
// para colar na conversa. Ferramenta do Pedro: só em português (fora do verify_i18n, como o resto da tela de administrador).

export interface Rel {
  id: number;
  rid: string | null;
  criado: string;
  quando: string | null;
  aparelho: string | null;
  tipo: 'erro' | 'congelou' | 'lento' | 'contexto';
  mensagem: string | null;
  pilha: string | null;
  versao: string | null;
  sala: string | null;
  capitulo: number | null;
  estado: string | null;
  quadros: { mediana?: number; p95?: number; maior?: number; n?: number; parado?: number } | null;
  perfil: { imagem?: string; celular?: boolean; tela?: string; dpr?: number; idioma?: string } | null;
  navegador: string | null;
  teste: boolean;
}
type Kind = Rel['tipo'];
const KINDS: Kind[] = ['erro', 'congelou', 'lento', 'contexto'];
const KIND_LABEL: Record<Kind, string> = { erro: 'erro', congelou: 'congelou', lento: 'lento', contexto: 'placa de vídeo caiu' };

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const dev = (id: string | null) => (id ? id.slice(0, 8) : '?');
const roomShort = (r: Rel) => (r.sala ? `${r.sala}${r.capitulo && r.capitulo !== 1 ? ` (cap. ${r.capitulo})` : ''}` : '—');
const frames = (r: Rel) => {
  const q = r.quadros;
  if (!q) return '';
  return `quadros nos últimos 10 s: mediana ${q.mediana ?? '?'} ms, p95 ${q.p95 ?? '?'}, maior ${q.maior ?? '?'} (${q.n ?? 0} quadros)${q.parado ? `; parado ${q.parado} ms` : ''}`;
};
const profile = (r: Rel) => {
  const p = r.perfil;
  if (!p) return '';
  return `${p.celular ? 'celular' : 'PC'} ${p.tela ?? '?'} @${p.dpr ?? '?'}, imagem ${p.imagem || '?'}, idioma ${p.idioma ?? '?'}`;
};

interface Group {
  key: string;
  tipo: Kind;
  mensagem: string;
  items: Rel[]; // do mais novo para o mais antigo
  devices: number;
}
const groupOf = (rows: Rel[]): Group[] => {
  const m = new Map<string, Group>();
  for (const r of rows) {
    const key = `${r.tipo}|${r.mensagem ?? ''}`;
    let g = m.get(key);
    if (!g) m.set(key, (g = { key, tipo: r.tipo, mensagem: r.mensagem ?? '', items: [], devices: 0 }));
    g.items.push(r);
  }
  for (const g of m.values()) g.devices = new Set(g.items.map((r) => r.aparelho)).size;
  return [...m.values()];
};

// o texto para colar na conversa com o Claude: um bloco por grupo (tipo + mensagem), com o caso mais novo em detalhe
export function claudeText(rows: Rel[]): string {
  if (!rows.length) return 'Relatórios de erro de «Sentença»: nenhum.';
  const gs = groupOf(rows);
  const times = rows.map((r) => r.criado).sort();
  const out = [`Relatórios de erro de «Sentença» (jogo publicado): ${rows.length} relatório${rows.length === 1 ? '' : 's'} em ${gs.length} grupo${gs.length === 1 ? '' : 's'}, de ${fmtDate(times[0])} a ${fmtDate(times[times.length - 1])}.`];
  gs.forEach((g, i) => {
    const r = g.items[0];
    const salas = [...new Set(g.items.map((x) => x.sala).filter(Boolean))];
    const versoes = [...new Set(g.items.map((x) => x.versao).filter(Boolean))];
    out.push('');
    out.push(`${i + 1}. [${g.tipo}] ${g.mensagem} — ${g.items.length}× em ${g.devices} aparelho${g.devices === 1 ? '' : 's'}`);
    out.push(`   mais recente: ${fmtDate(r.criado)} · sala ${roomShort(r)} · ${r.estado ?? '?'} · ${r.navegador ?? '?'} · ${r.versao ?? '?'}`);
    if (salas.length > 1) out.push(`   salas: ${salas.slice(0, 8).join('; ')}${salas.length > 8 ? '…' : ''}`);
    if (versoes.length > 1) out.push(`   versões: ${versoes.join(', ')}`);
    const pf = profile(r);
    if (pf) out.push(`   ${pf}`);
    const fr = frames(r);
    if (fr) out.push(`   ${fr}`);
    if (r.pilha) {
      out.push('   pilha:');
      r.pilha
        .split('\n')
        .slice(0, 8)
        .forEach((l) => out.push(`     ${l.trim()}`));
    }
  });
  return out.join('\n');
}

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // (fora de https ou sem permissão: o jeito antigo)
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
};

export function Relatorios({ session, onLost }: { session: () => Promise<{ access: string } | null>; onLost: () => void }) {
  const [rows, setRows] = useState<Rel[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<Kind | 'todos'>('todos');
  const [tests, setTests] = useState(false);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [open, setOpen] = useState<number | null>(null);
  const [msg, setMsg] = useState('');

  const call = useCallback(
    async (path: string, init?: RequestInit) => {
      const s = await session();
      if (!s) {
        onLost();
        throw new Error('sessao');
      }
      const r = await fetch(`${SUPA_URL}${path}`, { ...init, headers: { apikey: SUPA_KEY, Authorization: `Bearer ${s.access}`, 'Content-Type': 'application/json' } });
      if (r.status === 401) {
        onLost();
        throw new Error('sessao');
      }
      return r;
    },
    [session, onLost],
  );

  const load = useCallback(async () => {
    setBusy(true);
    setErr('');
    try {
      const r = await call('/rest/v1/relatorios?select=*&order=criado.desc&limit=1000');
      if (r.status === 404) throw new Error('A tabela relatorios ainda não existe: rode tools/supabase/relatorios.sql no SQL Editor do Supabase.');
      if (!r.ok) throw new Error(`Erro ${r.status} ao ler os relatórios.`);
      setRows(await r.json());
      setSel(new Set());
    } catch (e) {
      if ((e as Error).message !== 'sessao') setErr((e as Error).message || 'Não deu para ler agora.');
    } finally {
      setBusy(false);
    }
  }, [call]);
  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => (rows ?? []).filter((r) => (tests || !r.teste) && (kind === 'todos' || r.tipo === kind)), [rows, kind, tests]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { todos: 0 };
    (rows ?? []).filter((r) => tests || !r.teste).forEach((r) => {
      c.todos++;
      c[r.tipo] = (c[r.tipo] ?? 0) + 1;
    });
    return c;
  }, [rows, tests]);
  // quantas vezes cada tipo + mensagem aparece entre os visíveis
  const repeats = useMemo(() => {
    const m = new Map<string, number>();
    visible.forEach((r) => m.set(`${r.tipo}|${r.mensagem ?? ''}`, (m.get(`${r.tipo}|${r.mensagem ?? ''}`) ?? 0) + 1));
    return m;
  }, [visible]);
  const hiddenTests = (rows ?? []).filter((r) => r.teste).length;

  const doCopy = async () => {
    const pick = sel.size ? visible.filter((r) => sel.has(r.id)) : visible;
    const ok = await copy(claudeText(pick));
    setMsg(ok ? `Copiado: ${pick.length} relatório${pick.length === 1 ? '' : 's'}. Cole na conversa com o Claude.` : 'Não deu para copiar (o navegador não deixou).');
  };
  const clean = async (dias: number) => {
    if (!window.confirm(dias ? `Apagar os relatórios com mais de ${dias} dias?` : 'Apagar TODOS os relatórios?')) return;
    setBusy(true);
    try {
      const r = await call('/rest/v1/rpc/limpar_relatorios', { method: 'POST', body: JSON.stringify({ dias }) });
      if (!r.ok) throw new Error(`Erro ${r.status} ao apagar.`);
      const n = await r.json().catch(() => 0);
      setMsg(`${n} relatório${n === 1 ? '' : 's'} apagado${n === 1 ? '' : 's'}.`);
      await load();
    } catch (e) {
      if ((e as Error).message !== 'sessao') setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const toggle = (id: number) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <section className="adm-sec adm-rel">
      <h2>Relatórios de erro</h2>
      <p className="adm-dim">
        O jogo publicado manda sozinho quando dá erro, congela (um quadro de mais de 1 s), fica lento (10 s com a mediana acima de 50 ms) ou a placa de vídeo cai. Marque
        alguns (ou nenhum, para todos os da lista) e use «Copiar para o Claude».
        {hiddenTests > 0 && !tests && ` ${hiddenTests} de teste escondido${hiddenTests > 1 ? 's' : ''}.`}
      </p>
      <div className="adm-chips" role="group" aria-label="Filtrar por tipo">
        {(['todos', ...KINDS] as const).map((k) => (
          <button key={k} className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => setKind(k)}>
            {k === 'todos' ? 'todos' : KIND_LABEL[k]} <small>{counts[k] ?? 0}</small>
          </button>
        ))}
        <label className="adm-check">
          <input type="checkbox" checked={tests} onChange={(e) => setTests(e.target.checked)} /> mostrar testes
        </label>
      </div>
      <div className="adm-actions adm-relbar">
        <button onClick={() => void doCopy()} disabled={!visible.length}>
          Copiar para o Claude{sel.size ? ` (${sel.size})` : ''}
        </button>
        <button onClick={() => void load()} disabled={busy}>
          {busy ? 'Lendo…' : 'Atualizar'}
        </button>
        <button onClick={() => void clean(30)} disabled={busy}>
          Apagar os de mais de 30 dias
        </button>
        <button onClick={() => void clean(0)} disabled={busy}>
          Apagar todos
        </button>
      </div>
      {msg && <p className="adm-dim adm-msg">{msg}</p>}
      {err && <p className="adm-err">{err}</p>}
      {rows && visible.length === 0 && <p className="adm-dim">Nenhum relatório{kind !== 'todos' ? ' deste tipo' : ''}. (Bom sinal.)</p>}
      {visible.length > 0 && (
        <div className="adm-scroll">
          <table className="adm-table adm-reltable">
            <thead>
              <tr>
                <th aria-label="Marcar" />
                <th>Quando</th>
                <th>Tipo</th>
                <th>Mensagem</th>
                <th>Repete</th>
                <th>Sala</th>
                <th>O que acontecia</th>
                <th>Aparelho</th>
                <th>Navegador</th>
                <th>Versão</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <RelRow key={r.id} r={r} rep={repeats.get(`${r.tipo}|${r.mensagem ?? ''}`) ?? 1} on={sel.has(r.id)} toggle={() => toggle(r.id)} open={open === r.id} setOpen={() => setOpen(open === r.id ? null : r.id)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function RelRow({ r, rep, on, toggle, open, setOpen }: { r: Rel; rep: number; on: boolean; toggle: () => void; open: boolean; setOpen: () => void }) {
  return (
    <>
      <tr className={`adm-k-${r.tipo}${open ? ' open' : ''}`} onClick={setOpen}>
        <td onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={on} onChange={toggle} aria-label="Marcar este relatório" />
        </td>
        <td>{fmtDate(r.criado)}</td>
        <td className="adm-kind">{KIND_LABEL[r.tipo] ?? r.tipo}</td>
        <td className="adm-msgcell" title={r.mensagem ?? ''}>
          {r.mensagem ?? '—'}
        </td>
        <td>{rep > 1 ? `×${rep}` : ''}</td>
        <td>{roomShort(r)}</td>
        <td>{r.estado ?? '—'}</td>
        <td title={r.aparelho ?? ''}>{dev(r.aparelho)}</td>
        <td>{r.navegador ?? '—'}</td>
        <td>{r.versao ?? '—'}</td>
      </tr>
      {open && (
        <tr className="adm-reldet">
          <td colSpan={10}>
            <div>{profile(r)}</div>
            <div>{frames(r)}</div>
            {r.pilha && <pre>{r.pilha}</pre>}
          </td>
        </tr>
      )}
    </>
  );
}
