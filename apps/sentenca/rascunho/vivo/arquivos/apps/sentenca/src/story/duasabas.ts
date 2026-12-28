// DUAS JANELAS NO MESMO ESPAÇO (28/12; duas abas, ou o app instalado e o navegador): cada uma tem o jogo inteiro na memória, e a mais antiga, ao gravar,
// punha o jogo velho por cima do novo. Agora, quando a outra janela grava (ou apaga) o espaço ativo, esta para de gravar na hora e recarrega assim que o
// jogador volta a ela: cai na tela inicial, com o jogo mais novo em «Continuar».
import { conquistas, CHAVE_CONQUISTAS } from './conquistas';
import { diary } from './diary';
import { progress } from './progress';
import { quiz } from './quiz';
import { keyOf, saves } from './save';

export function vigiaOutraJanela() {
  let velha = false;
  const recarrega = () => velha && document.visibilityState === 'visible' && document.hasFocus() && location.reload();
  const ouve = (e: StorageEvent) => {
    if (e.key === CHAVE_CONQUISTAS) conquistas.rele();
    if (velha || !saves.saving() || (e.key !== null && e.key !== keyOf(saves.active(), 'meta'))) return;
    velha = true;
    for (const loja of [saves, progress, diary, quiz]) loja.noSave();
    recarrega();
  };
  window.addEventListener('storage', ouve);
  window.addEventListener('focus', recarrega);
  document.addEventListener('visibilitychange', recarrega);
  return () => {
    window.removeEventListener('storage', ouve);
    window.removeEventListener('focus', recarrega);
    document.removeEventListener('visibilitychange', recarrega);
  };
}
