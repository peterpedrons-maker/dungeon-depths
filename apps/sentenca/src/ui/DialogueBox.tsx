import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { diary, diaryStore } from '../story/diary';
import { dialogue, dialogueStore, SPEAKER_WORD } from '../story/dialogue';
import { useStore } from '../story/store';
import { tx, useLang } from '../i18n';
import { WordGlyph } from './Glyph';
import { useUiScale } from './scale';
import { PART_MS, scribbleFor, wordMs } from '../story/writing';
import { configStore } from '../story/config';
import { readTalk, shortNote } from '../story/reading';
import { useSlab } from './uikit';
import { Escapa, ESCAPA_MS, escapaTotal } from './Escapa';
import './story.css';

// (DESIGN.md §112, §221) a fala é uma tira de PAPEL do caderno (a mesma folha pintada dos espaços de jogo): os glifos em tinta, e o nome de
// quem fala numa orelha do mesmo papel, cada um com a sua tinta (o detalhe pequeno que diz quem fala): ela em vermelho (a rubrica), o dado em
// ouro velho (o filete dele), os ecos em cinza-azulado. O pensamento não tem orelha: é a letra do jogador.
const INK = '#2e1c10';
const RESTA = { respiro: 600, juntos: 1400, apaga: 700, so: 1200 }; // ms (a fala em que só o último glifo fica: `resta`)
const NAME_INK: Record<'boato' | 'escrivao' | 'eco', string> = { escrivao: '#9a2c18', boato: '#7a5418', eco: '#3f4c5c' };

// Janela de conversa estilo RPG clássico, no rodapé. O mundo fala em glifos (aparecem um a um);
// os pensamentos do jogador vêm em português, letra a letra.
export function DialogueBox({ onSound }: { onSound?: (name: 'uiblip' | 'uinew' | 'write' | 'voz', v?: number, key?: string) => void }) {
  const c = useStore(dialogueStore);
  const k = useUiScale();
  const line = c ? c.lines[c.i] : null;
  const lang = useLang();
  const text = line?.text != null ? tx(line.text, lang) : undefined;
  const total = line ? (line.glyphs ? line.glyphs.length : (text?.length ?? 0)) : 0;
  const key = c ? `${c.id}:${c.i}` : '';
  const [shown, setShown] = useState(0);
  const [skipped, setSkipped] = useState(false); // o jogador pulou a escrita: tudo aparece de uma vez, sem animação
  // AS ANOTAÇÕES (DESIGN.md §101): `peek` = o símbolo que o jogador apontou (tocou, ou passou o mouse); `hov` = onde está o "cursor" no PC
  const notesOn = useStore(configStore).glyphNotes;
  useStore(diaryStore); // (para as anotações acompanharem o caderno)
  const [peek, setPeek] = useState<number | null>(null);
  const [hov, setHov] = useState<number | null>(null);
  const peekRef = useRef<number | null>(null);
  peekRef.current = peek;
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShown(0);
    setSkipped(false);
    setPeek(null);
    setHov(null);
  }, [key]);
  // a etiqueta do símbolo apontado some sozinha
  useEffect(() => {
    if (peek === null) return;
    const t = window.setTimeout(() => setPeek(null), 2600);
    return () => window.clearTimeout(t);
  }, [peek]);

  // "digitação": um glifo por vez (mais lento) ou uma letra por vez
  useEffect(() => {
    if (!line || shown >= total) return;
    const t = window.setTimeout(
      () => {
        setShown(shown + 1);
        // risquinhos de giz enquanto o símbolo é escrito (a fala que chega de longe num poço, `voz`, soa de longe: §214)
        if (line.glyphs) scribbleFor(wordMs(line.glyphs[shown]), line.voz ? (_n, v) => onSound?.('voz', v, line.voz) : onSound);
        else if (shown % 3 === 0 && /\S/.test(text?.[shown] ?? '')) onSound?.('write', 1); // letras: um risquinho a cada poucas letras, sem espaços
      },
      line.glyphs ? (shown === 0 ? 200 : wordMs(line.glyphs[shown - 1]) + (line.resta && shown === total - 1 ? RESTA.respiro : 0)) : 32, // cada símbolo só começa quando o anterior terminou de ser escrito
    );
    return () => window.clearTimeout(t);
  }, [line, text, shown, total, onSound]);

  // o que aparece na conversa vai para o diário como "avistado"
  useEffect(() => {
    if (!line) return;
    const here = diaryStore.get().here;
    if (line.who !== 'thought') diary.markSeen(SPEAKER_WORD[line.who], here);
    line.glyphs?.slice(0, shown).forEach((id) => diary.markSeen(id, here));
  }, [line, shown]);

  // a palavra que ESCAPA: só depois do último glifo; a fala não passa antes de a manga apagá-la
  const escapa = line?.escapa ? tx(line.escapa.palavra, lang) : '';
  const [escapou, setEscapou] = useState('');
  const escrita = shown >= total;
  useEffect(() => {
    if (!escapa || !escrita || escapou === key) return;
    const limpa = line!.escapa!.limpa;
    const tempos = [...escapa].map((_, i) => window.setTimeout(() => onSound?.('write', 1, `letra${i}`), 350 + i * ESCAPA_MS.letra)); // (o giz arrasta em curva: audio.ts, `letra`)
    tempos.push(window.setTimeout(() => onSound?.('write', 1, 'borra'), escapaTotal(escapa) - ESCAPA_MS.manga)); // (a manga passa)
    tempos.push(window.setTimeout(() => limpa?.(), escapaTotal(escapa) - ESCAPA_MS.manga - 250)); // (o braço sai um pouco antes)
    tempos.push(window.setTimeout(() => setEscapou(key), escapaTotal(escapa) + 200));
    return () => tempos.forEach((t) => window.clearTimeout(t));
  }, [escapa, escrita, escapou, key, line, onSound]);
  const done = escrita && (!escapa || escapou === key);
  // só o ÚLTIMO glifo fica (`resta`): escrito tudo, os outros se apagam, e a fala passa sozinha
  const [soUltimo, setSoUltimo] = useState('');
  useEffect(() => {
    if (!line?.resta || !line.glyphs || !escrita) return;
    const t0 = (skipped ? 0 : wordMs(line.glyphs[total - 1])) + RESTA.juntos;
    const a = window.setTimeout(() => setSoUltimo(key), t0);
    const b = window.setTimeout(() => dialogue.next(), t0 + RESTA.apaga + RESTA.so);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [line, escrita, skipped, total, key]);
  const block = !!c?.block;
  // a fala inteira escrita vai para a LEITURA: abrir o caderno logo depois copia a conversa (DESIGN.md §101)
  useEffect(() => {
    if (c && line?.glyphs && done) {
      readTalk(line.glyphs, diaryStore.get().here, String(c.id));
      diary.hearTalk(line.glyphs, diaryStore.get().here); // (a seção «Conversas» do caderno, §232)
    }
  }, [c, line, done]);
  // PC (o mouse está preso no jogo, sem cursor): com a fala parada, mover o mouse anda por cima dos símbolos, e o de baixo mostra a anotação
  useEffect(() => {
    if (!c || !block || !done || !line?.glyphs) return;
    let vx = -1;
    const mv = (e: MouseEvent) => {
      if (!document.pointerLockElement) return;
      const row = rowRef.current;
      if (!row) return;
      const tiles = [...row.querySelectorAll<HTMLElement>('.dlg-tile')];
      if (!tiles.length) return;
      const r0 = row.getBoundingClientRect();
      if (vx < 0) vx = r0.width / 2;
      vx = Math.max(0, Math.min(r0.width, vx + e.movementX * 0.7));
      let at = 0;
      tiles.forEach((t, i) => {
        const r = t.getBoundingClientRect();
        if (vx >= r.left - r0.left - 6) at = i;
      });
      setHov(at);
      setPeek(shortNote(line.glyphs![at]) ? at : null);
    };
    window.addEventListener('mousemove', mv);
    return () => window.removeEventListener('mousemove', mv);
  }, [c, block, done, line]);
  const advance = useCallback(() => {
    if (escrita && !done) return; // (a palavra que escapa se vê inteira)
    if (!done) {
      setShown(total);
      setSkipped(true);
    }
    else dialogue.next();
  }, [done, escrita, total]);

  // enquanto bloqueia o jogo: Espaço/Enter/E ou um toque/clique avançam
  useEffect(() => {
    if (!c || !block) return;
    const kd = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) advance();
      }
    };
    const pd = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.('.skipintro')) return; // (segurar para pular a introdução não passa a fala)
      e.stopPropagation();
      // tocar num SÍMBOLO que tem anotação mostra a anotação dele (DESIGN.md §101); tocar de novo no mesmo passa a fala
      const tile = (e.target as HTMLElement | null)?.closest?.('.dlg-tile[data-i]') as HTMLElement | null;
      const gl = c.lines[c.i]?.glyphs;
      if (tile && gl) {
        const i = Number(tile.dataset.i);
        if (shortNote(gl[i]) && peekRef.current !== i) {
          setPeek(i);
          return;
        }
      }
      advance();
    };
    window.addEventListener('keydown', kd, true);
    window.addEventListener('pointerdown', pd, true);
    return () => {
      window.removeEventListener('keydown', kd, true);
      window.removeEventListener('pointerdown', pd, true);
    };
  }, [c, block, advance]);

  // pensamentos que não bloqueiam somem sozinhos depois de lidos
  useEffect(() => {
    if (!c || block || !done) return;
    const t = window.setTimeout(() => dialogue.next(), Math.max(2200, total * 55));
    return () => window.clearTimeout(t);
  }, [c, block, done, total, key]);

  if (!c || !line) return null;
  const thought = line.who === 'thought';
  return (
    <Strip key={c.id} className={`dlg ${thought ? 'thought' : `world who-${line.who}`}${block ? '' : ' free'}`}>
      {!thought && <NameTab who={line.who as Exclude<typeof line.who, 'thought'>} size={Math.round(32 * k)} />}
      <div className="dlg-body">
        {line.glyphs ? (
          <div className="dlg-glyphs" ref={rowRef}>
            {line.glyphs.slice(0, shown).map((id, i) => {
              const n = notesOn || line.notas || peek === i ? shortNote(id, peek === i ? 18 : 11) : '';
              return (
                <span className={`dlg-tile${hov === i ? ' hov' : ''}`} key={`${key}-${i}`} data-i={i} style={line.resta ? { transition: `opacity ${RESTA.apaga}ms`, opacity: soUltimo === key && i < total - 1 ? 0 : 1 } : undefined}>
                  <WordGlyph id={id} size={Math.round(50 * k)} color={INK} draw={skipped ? 0 : PART_MS - 100} />
                  {n && (peek === i ? <span className="gtag">{n}</span> : <span className="gnote">{n}</span>)}
                </span>
              );
            })}
            {escapa && <Escapa palavra={escapa} tinta={INK} altura={Math.round(50 * k)} mostrar={escrita} />}
          </div>
        ) : (
          <p data-done={done ? '' : undefined}>
            {/* (a tira de papel já diz que é pensamento: sem os parênteses de antes) */}
            {(text ?? '').slice(0, shown)}
            <span className="ghost">{(text ?? '').slice(shown)}</span>
          </p>
        )}
      </div>
      {block && done && !line.resta && <span className="dlg-next" aria-hidden="true" />}
    </Strip>
  );
}

// a tira de papel (pintada pelo kit; a mesma folha sempre) e a orelha com o nome
function Strip({ className, children }: { className: string; children: ReactNode }) {
  const paint = useSlab<HTMLDivElement>('paper', 'fala');
  return (
    <div ref={paint} className={className} role="dialog" aria-live="polite">
      {children}
    </div>
  );
}
function NameTab({ who, size }: { who: 'boato' | 'escrivao' | 'eco'; size: number }) {
  const paint = useSlab<HTMLDivElement>('paper', 'fala-nome');
  return (
    <div ref={paint} className="dlg-plate">
      <WordGlyph id={SPEAKER_WORD[who]} size={size} color={NAME_INK[who]} />
    </div>
  );
}
