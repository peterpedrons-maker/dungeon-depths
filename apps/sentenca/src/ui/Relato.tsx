import { useEffect, useRef, useState } from 'react';
import { padNow } from '../input/gamepad';
import { padTextStore } from '../input/padtext';
import { T, tx, useLang } from '../i18n';
import { fotografa, relata, RELATO_MAX, type RelatoFim, type RelatoTipo } from '../story/relato';
import { Choice, Heading, Plaque, useBoard, useMenuKeys, type UiSound } from './Menus';

// A JANELA DE RELATAR UM PROBLEMA (src/story/relato.ts; só no playtest): o tipo, o texto, a foto (que se pode tirar) e, à vista, o que vai junto
// (fora do playtest nem os textos entram no jogo: o verify_instalavel.mjs confere)
declare const __PLAYTEST__: boolean;
const TEXTOS = () => ({
  abre: T('Relatar um problema', 'Report a problem', 'Informar de un problema'),
  fim: T('Fim deste teste', 'End of this test', 'Fin de esta prueba'), // (a tela do fim, no playtest que vai só até um capítulo)
  fimTexto: T('Obrigado por testar SENTENÇA. Conte o que achou.', 'Thank you for testing SENTENÇA. Tell us what you thought.', 'Gracias por probar SENTENÇA. Cuéntanos qué te pareció.'),
  fimConta: T('Contar o que achei', 'Tell you what I thought', 'Contar qué me pareció'),
  fimDica: T('Do que você gostou, e do que não gostou?', 'What did you like, and what not?', '¿Qué te gustó y qué no?'),
  tipo: T('Sobre', 'About', 'Sobre'),
  erro: T('Erro', 'Bug', 'Error'),
  preso: T('Fiquei preso', "I'm stuck", 'Me atasqué'),
  texto: T('Texto', 'Text', 'Texto'),
  ideia: T('Ideia', 'Idea', 'Idea'),
  dica: T('O que você fez, e o que aconteceu?', 'What did you do, and what happened?', '¿Qué hiciste y qué pasó?'),
  foto: T('Enviar a foto da tela', 'Send the screenshot', 'Enviar la captura'),
  sim: T('Sim', 'Yes', 'Sí'),
  nao: T('Não', 'No', 'No'),
  junto: T(
    'Vão junto: onde você está no jogo, a versão e os dados do computador (sistema, processador, memória, vídeo). Seu nome e o seu caderno não vão.',
    'Also sent: where you are in the game, the version and your computer details (system, processor, memory, graphics). Your name and your notebook are not sent.',
    'También se envían: dónde estás en el juego, la versión y los datos del equipo (sistema, procesador, memoria, gráficos). Tu nombre y tu cuaderno no se envían.'
  ),
  cancela: T('Cancelar', 'Cancel', 'Cancelar'),
  manda: T('Enviar', 'Send', 'Enviar'),
  mandando: T('Enviando...', 'Sending...', 'Enviando...'),
  volta: T('Voltar', 'Back', 'Volver'),
  foi: T('Relato enviado. Obrigado por ajudar.', 'Report sent. Thank you for helping.', 'Informe enviado. Gracias por ayudar.'),
  guardado: T('Sem conexão agora. O relato ficou guardado e será enviado sozinho.', 'No connection right now. The report was saved and will be sent automatically.', 'No hay conexión ahora. El informe quedó guardado y se enviará solo.'),
  cheio: T('Você já enviou muitos relatos hoje. Tente de novo amanhã.', "You've sent a lot of reports today. Try again tomorrow.", 'Ya enviaste muchos informes hoy. Inténtalo mañana.'),
  falhou: T('Não deu para enviar. Tente de novo.', "It couldn't be sent. Try again.", 'No se pudo enviar. Inténtalo de nuevo.'),
});
export const R = __PLAYTEST__ ? TEXTOS() : (null as never as ReturnType<typeof TEXTOS>);

export function RelatoTela({ onBack, naTelaInicial, snd, sobre = 'erro' }: { onBack: () => void; naTelaInicial: boolean; snd: UiSound; sobre?: RelatoTipo }) {
  useLang();
  const ref = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const board = useBoard('board', 'relato', ref);
  const [tipo, setTipo] = useState<RelatoTipo>(sobre);
  const [texto, setTexto] = useState('');
  const [img, setImg] = useState<string | null>(null);
  const [comFoto, setComFoto] = useState(true);
  const [fase, setFase] = useState<'escreve' | 'manda' | RelatoFim>('escreve');
  useMenuKeys(true, ref, () => (padTextStore.get() ? padTextStore.get()!.done() : onBack()), snd);
  useEffect(() => {
    let vivo = true;
    void fotografa().then((f) => vivo && setImg(f));
    campo.current?.focus({ preventScroll: true });
    return () => {
      vivo = false;
      padTextStore.set(null);
    };
  }, []);
  // (com o controle, o teclado na tela escreve neste campo)
  const abreTeclado = () => {
    const ta = campo.current;
    if (!ta || !padNow()) return;
    const poe = (str: string, apaga: boolean) => {
      const a = ta.selectionStart;
      const b = ta.selectionEnd;
      if (!apaga && ta.value.length - (b - a) + str.length > RELATO_MAX) return;
      ta.setRangeText(str, apaga && a === b ? Math.max(0, a - 1) : a, b, 'end');
      setTexto(ta.value);
    };
    padTextStore.set({ kind: 'free', type: (s) => poe(s, false), back: () => poe('', true), done: () => padTextStore.set(null) });
  };
  const manda = async () => {
    setFase('manda');
    setFase(await relata(tipo, texto, comFoto ? img : null, naTelaInicial));
  };
  const fim = fase !== 'escreve' && fase !== 'manda' ? fase : null;
  return (
    <div className="mnu-veil top">
      <div ref={board} className="board relato">
        <Heading name="relato">{tx(sobre === 'ideia' ? R.fimConta : R.abre)}</Heading>
        {fim ? (
          <>
            <p className="board-q">{tx(R[fim])}</p>
            <div className="row-btns">
              <Plaque key="fim" onClick={fim === 'falhou' ? () => setFase('escreve') : onBack} tone="gold" snd={snd} k="relato-fim">
                {tx(R.volta)}
              </Plaque>
            </div>
          </>
        ) : (
          <>
            <Choice
              label={tx(R.tipo)}
              value={tipo}
              options={(['erro', 'preso', 'texto', 'ideia'] as const).map((v) => ({ v, label: tx(R[v]) }))}
              onChange={setTipo}
              snd={snd}
            />
            <textarea
              ref={campo}
              data-nav
              value={texto}
              maxLength={RELATO_MAX}
              placeholder={tx(sobre === 'ideia' ? R.fimDica : R.dica)}
              aria-label={tx(sobre === 'ideia' ? R.fimDica : R.dica)}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => e.key !== 'Escape' && e.key !== 'Tab' && e.stopPropagation()}
              onClick={abreTeclado}
            />
            {img && (
              <div className="relato-foto">
                <img src={img} alt="" className={comFoto ? '' : 'fora'} />
                <Choice
                  label={tx(R.foto)}
                  value={comFoto}
                  options={[
                    { v: true, label: tx(R.sim) },
                    { v: false, label: tx(R.nao) },
                  ]}
                  onChange={setComFoto}
                  snd={snd}
                />
              </div>
            )}
            <p className="board-sub">{tx(R.junto)}</p>
            <div className="row-btns">
              <Plaque onClick={onBack} snd={snd} k="relato-nao">
                {tx(R.cancela)}
              </Plaque>
              <Plaque onClick={() => void manda()} disabled={!texto.trim() || fase === 'manda'} tone="gold" snd={snd} k="relato-sim">
                {tx(fase === 'manda' ? R.mandando : R.manda)}
              </Plaque>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
