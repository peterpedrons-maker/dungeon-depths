import { useEffect, useRef, useState } from "react";
import { Game, type HudState } from "@/game/Game";
import type { Action } from "@/game/input";
import { isMuted, setMuted, unlockAudio } from "@/game/audio";

const SKILL_GLYPHS: Record<string, string[]> = {
  sword: ["➤", "⟲", "✊", "✦"],
  greatsword: ["☼", "⛨", "✚", "✧"],
  axe: ["♨", "↺", "⤒", "⛰"],
  bow: ["⋔", "➶", "☂", "✸"],
  staff: ["❄", "ϟ", "☄", "◉"],
};
const WEAPON_GLYPH: Record<string, string> = { sword: "†", greatsword: "✠", axe: "ᚩ", bow: "➹", staff: "⚚" };
const SKILL_ACTIONS: Action[] = ["s1", "s2", "s3", "s4"];

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<HudState | null>(null);
  const [help, setHelp] = useState(true);
  const [muted, setMutedState] = useState(isMuted());
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  useEffect(() => {
    const game = new Game(hostRef.current!);
    gameRef.current = game;
    game.start();
    let raf = 0;
    let last = 0;
    const poll = (t: number) => {
      raf = requestAnimationFrame(poll);
      if (t - last > 50) {
        last = t;
        setHud(game.getHud());
      }
    };
    raf = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(raf);
      game.dispose();
      gameRef.current = null;
    };
  }, []);

  const press = (a: Action) => {
    unlockAudio();
    gameRef.current?.input.press(a);
  };

  return (
    <div className="app">
      <div className="stage" ref={hostRef} />

      <div className="title">
        <span className="t1">ARENA DO GUERREIRO</span>
        <span className="t2">teste de animação esquelética</span>
      </div>
      <div className="top-buttons">
        <button
          className="pix-btn"
          onClick={() => {
            const m = !muted;
            setMuted(m);
            setMutedState(m);
          }}
        >
          {muted ? "SOM: OFF" : "SOM: ON"}
        </button>
        <button className="pix-btn" onClick={() => setHelp((h) => !h)}>
          {help ? "FECHAR ?" : "COMANDOS ?"}
        </button>
      </div>

      {hud && hud.combo > 1 && (
        <div className="combo" style={{ opacity: hud.comboAlpha }} key={hud.combo}>
          <span className="combo-n">{hud.combo}</span>
          <span className="combo-l">HITS</span>
          <span className="combo-d">{hud.comboDmg} dano</span>
        </div>
      )}
      {hud?.move && <div className="move-name">{hud.move}</div>}

      {hud && (
        <div className={`weaponbar${touch ? " touch" : ""}`}>
          {hud.weapons.map((w, i) => (
            <button
              key={w.id}
              className={`weapon${hud.weapon === w.id ? " on" : ""}`}
              onPointerDown={() => press(`w${i + 1}` as Action)}
              title={w.name}
            >
              <span className="wglyph">{WEAPON_GLYPH[w.id]}</span>
              {!touch && <span className="key">{i + 1}</span>}
              <span className="wname">{w.name}</span>
            </button>
          ))}
          <button
            className={`weapon profile${hud.profile === "chibi" ? " on" : ""}`}
            onPointerDown={() => press("profile")}
            title="Proporção: herói / chibi"
          >
            <span className="wglyph">{hud.profile === "chibi" ? "◉" : "▮"}</span>
            {!touch && <span className="key">C</span>}
            <span className="wname">{hud.profile === "chibi" ? "Chibi" : "Herói"}</span>
          </button>
        </div>
      )}

      <div className={`skillbar${touch ? " touch" : ""}`}>
        {hud?.cooldowns.map((c, i) => (
          <button key={c.key} className={`skill${c.left > 0 ? " cd" : ""}`} onPointerDown={() => press(SKILL_ACTIONS[i])} title={c.name}>
            <span className="glyph">{SKILL_GLYPHS[hud.weapon][i]}</span>
            {!touch && <span className="key">{c.key}</span>}
            {c.left > 0 && (
              <>
                <span className="cd-mask" style={{ height: `${c.frac * 100}%` }} />
                <span className="cd-num">{Math.ceil(c.left)}</span>
              </>
            )}
            <span className="skill-name">{c.name}</span>
          </button>
        ))}
      </div>

      {touch && <TouchControls game={gameRef} press={press} />}

      {help && (
        <div className="help" onClick={() => setHelp(false)}>
          <h2>COMANDOS</h2>
          <table>
            <tbody>
              <tr>
                <td>WASD / setas</td>
                <td>mover</td>
              </tr>
              <tr>
                <td>J / clique esq.</td>
                <td>ataque — combo de 4 golpes</td>
              </tr>
              <tr>
                <td>K / clique dir.</td>
                <td>corte ascendente (lança o inimigo e você junto)</td>
              </tr>
              <tr>
                <td>Espaço</td>
                <td>pulo / pulo duplo (mortal)</td>
              </tr>
              <tr>
                <td>J no ar</td>
                <td>combo aéreo de 3 golpes</td>
              </tr>
              <tr>
                <td>K no ar</td>
                <td>Queda Meteoro (crava no chão, inimigo quica)</td>
              </tr>
              <tr>
                <td>Shift / L</td>
                <td>rolamento</td>
              </tr>
              <tr>
                <td>U I O P</td>
                <td>4 skills próprias de cada classe (veja na barra embaixo)</td>
              </tr>
              <tr>
                <td>1–5 / Q E</td>
                <td>trocar de classe: Guerreiro, Paladino, Bárbaro, Caçadora, Mago</td>
              </tr>
              <tr>
                <td>T</td>
                <td>saudação (parado por 5s ele olha em volta / gira a espada)</td>
              </tr>
              <tr>
                <td>Y</td>
                <td>pose de vitória</td>
              </tr>
              <tr>
                <td>atacar andando</td>
                <td>segure a direção enquanto ataca: ele avança mais devagar</td>
              </tr>
              <tr>
                <td>+ / − / roda</td>
                <td>zoom</td>
              </tr>
            </tbody>
          </table>
          {touch && <p className="tip">No toque: analógico · ⚔ ataque · ⤒ lançador · ▲ pulo · » rolamento · botões de skill acima</p>}
          <p className="tip">Dica: J J J → K → (no ar) J J J → K · os bonecos agora revidam — role (Shift) pra desviar</p>
          <p className="tip dim">toque pra fechar</p>
        </div>
      )}
    </div>
  );
}

function TouchControls({ game, press }: { game: React.MutableRefObject<Game | null>; press: (a: Action) => void }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);

  const move = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId) return;
    const r = baseRef.current!.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2);
    let dy = (e.clientY - cy) / (r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    setKnob({ x: dx, y: dy });
    game.current?.input.setStick(dx, -dy);
  };
  const end = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    setKnob({ x: 0, y: 0 });
    game.current?.input.setStick(0, 0);
  };

  return (
    <>
      <div
        className="stick"
        ref={baseRef}
        onPointerDown={(e) => {
          active.current = e.pointerId;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          unlockAudio();
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div className="knob" style={{ transform: `translate(${knob.x * 34}px, ${knob.y * 34}px)` }} />
      </div>
      <div className="tbtns">
        <TouchBtn a="attack" label="⚔" cls="big atk" press={press} />
        <TouchBtn a="heavy" label="⤒" cls="heavy" press={press} />
        <TouchBtn a="jump" label="▲" cls="jump" press={press} />
        <TouchBtn a="dodge" label="»" cls="dodge" press={press} />
      </div>
    </>
  );
}

function TouchBtn({ a, label, cls, press }: { a: Action; label: string; cls: string; press: (a: Action) => void }) {
  return (
    <button
      className={`tbtn ${cls}`}
      onPointerDown={(e) => {
        e.preventDefault();
        press(a);
      }}
    >
      {label}
    </button>
  );
}
