// AS ANOTAÇÕES DO JOGADOR FORA DO CADERNO (DESIGN.md §101; story/reading.ts).
//  · `AimNote`: a etiqueta de papel embaixo da mira, com a anotação da palavra da parede que está sob ela (sempre ligada; só aparece se ele
//    anotou alguma coisa sobre aquela palavra);
//  · `ReadingStrip`: com a opção "Minhas anotações embaixo dos símbolos" ligada, a escrita que ele está olhando sobe numa tira de papel, com
//    a frase copiada a lápis e a anotação dele embaixo de cada símbolo. De perto (§323), em vez da tira, cada anotação fica NA PAREDE, numa
//    etiqueta logo abaixo do símbolo (`WallNotes`; quem as leva atrás da escrita é engine/reading.ts: pinTags).
// Tudo na letra dele (grafite), nunca no dourado (a verdade da Casa) nem na sépia (a letra dela).
import { aimNoteStore, lookingStore, shortNote, wallTags } from '../story/reading';
import { diaryStore } from '../story/diary';
import { useStore } from '../story/store';
import { WordGlyph } from './Glyph';
import { useUiScale } from './scale';
import { T, tx, useLang } from '../i18n';

const CHALK = T('a giz', 'in chalk', 'a tiza');

export function AimNote() {
  const a = useStore(aimNoteStore);
  if (!a) return null;
  return (
    <div className="aimnote" aria-hidden="true" key={a.id}>
      {a.text}
    </div>
  );
}

function WallNotes({ words, id }: { words: string[]; id: string }) {
  return (
    <div className="wallnotes" aria-hidden="true" key={id} ref={(e) => void (wallTags.box = e)}>
      {words.map((w, i) => {
        const n = shortNote(w);
        return (
          <span className={`wn${n ? '' : ' vazia'}`} key={i} ref={(e) => void (wallTags.tags[i] = e)}>
            {n}
          </span>
        );
      })}
    </div>
  );
}

export function ReadingStrip() {
  const l = useStore(lookingStore);
  useStore(diaryStore); // (a anotação mudou no caderno: a tira acompanha)
  const k = useUiScale();
  useLang(); // (o idioma mudou: redesenha)
  if (!l) return null;
  return (
    <>
    <WallNotes words={l.words} id={l.key} />
    <div className="readstrip" aria-hidden="true" key={l.key}>
      {l.chalk && <span className="rs-from">{tx(CHALK)}</span>}
      {l.words.map((id, i) => {
        if (!id)
          return (
            <span className="rs-tile" key={i}>
              <span className="rs-gap" style={{ width: Math.round(22 * k), height: Math.round(22 * k) }} />
              <span className="gnote empty">·</span>
            </span>
          ); // (a lacuna da pedra: vazia)
        const n = shortNote(id);
        return (
          <span className="rs-tile" key={i}>
            <WordGlyph id={id} size={Math.round(30 * k)} color="#3a2214" />
            <span className={`gnote${n ? '' : ' empty'}`}>{n || '·'}</span>
          </span>
        );
      })}
    </div>
    </>
  );
}
