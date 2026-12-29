# O jogo instalável de «Sentença»

O porquê está no `DESIGN.md` §334; o plano da Steam, no `docs/STEAM.md` §3.

**Montar** (uma vez: `npm install` dentro desta pasta e `node node_modules/electron/install.js`):

    node instalavel/monta.mjs                      # Windows e Linux, em instalavel/fora/
    node instalavel/monta.mjs --plataformas win32
    node instalavel/monta.mjs --so-jogo            # só o jogo.dat e a janela, para testar aqui
    node instalavel/monta.mjs --demo               # a demonstração (capítulo 1), em instalavel/fora-demo/
    SENTENCA_CORREIO=<o webhook do Discord> node instalavel/monta.mjs --playtest   # com «Relatar um problema», em instalavel/fora-playtest/

O endereço do webhook é segredo: só nessa linha de comando, nunca num arquivo daqui nem numa conversa. Sem ele o playtest monta, mas os relatos ficam no computador de quem joga.

**Testar aqui**, duas partes de cada vez: `xvfb-run -a -s "-screen 0 960x540x24" node tools/instalado_teste.mjs --so janela|jogo|volta|fim|relato`.

| arquivo | o que é |
|---|---|
| `principal.cjs` | a janela: serve o jogo por `jogo://app/`, barra a internet, tela cheia (F11, Alt+Enter), Steam |
| `ponte.cjs` | o que o jogo alcança: `window.instalado` e, com a Steam aberta, `window.steamConquista` |
| `salvos.cjs` | os salvos num arquivo, com cópia da versão anterior |
| `correio.cjs` | só no playtest: manda ao Discord o que o jogador relata, ou guarda e manda depois |
| `cofre.cjs` | o `jogo.dat`: o jogo inteiro num arquivo cifrado |
| `monta.mjs` | monta tudo e chama o fiscal (`tools/verify_instalavel.mjs`) |

**Onde ficam os salvos:** Windows `%APPDATA%/Sentenca/salvos/sentenca.json`; Linux `~/.config/Sentenca/salvos/sentenca.json`. No Steam Cloud (Auto-Cloud): raiz `WinAppDataRoaming`, pasta
`Sentenca/salvos`, padrão `*.json`; no Linux, a troca de raiz para `LinuxXdgConfigHome`. O `janela.json` (tela cheia ou não) fica de fora: é de cada computador.

**Quando houver o número do jogo:** `steamAppId` no `package.json` daqui; para provar antes, `SENTENCA_APPID=480` com a Steam aberta. As conquistas na Steam levam os nomes S01 a S39 (`docs/CONQUISTAS.md`).
