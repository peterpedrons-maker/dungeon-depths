import { useEffect, useRef, useState } from "react";
import { Game, type HudState } from "@/game/Game";
import type { Action } from "@/game/input";
import { isMuted, setMuted, unlockAudio } from "@/game/audio";
import { ITEMS, RARITY_COLOR, RARITY_LEVEL, itemsForSlot, slotsFor, type Slot } from "@/game/gear";

const SKILL_GLYPHS: Record<string, string[]> = {
  greatsword: ["➤", "⟲", "✊", "✦"],
  sword: ["☼", "⛨", "✚", "✧"],
  axe: ["♨", "↺", "⤒", "⛰"],
  bow: ["⋔", "➶", "☂", "✸"],
  staff: ["❄", "ϟ", "☄", "◉"],
};
const WEAPON_GLYPH: Record<string, string> = { greatsword: "†", sword: "⛨", axe: "ᚩ", bow: "➹", staff: "⚚" };
const SKILL_ACTIONS: Action[] = ["s1", "s2", "s3", "s4"];

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<HudState | null>(null);
  const [help, setHelp] = useState(true);
  const [muted, setMutedState] = useState(isMuted());
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [equipOpen, setEquipOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyB" && !e.repeat) setEquipOpen((o) => !o);
      if (e.code === "Escape") setEquipOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
        <button className={`pix-btn${equipOpen ? " on" : ""}`} onClick={() => setEquipOpen((o) => !o)}>
          {touch ? "EQUIP." : "EQUIPAMENTO (B)"}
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

      {equipOpen && hud && (
        <EquipPanel
          hud={hud}
          onEquip={(slot, id) => gameRef.current?.player.equip(slot, id)}
          onClose={() => setEquipOpen(false)}
        />
      )}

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
                <td>B</td>
                <td>equipamento: troque elmo, peitoral, ombreiras, manoplas, calças, botas, capa e arma — o visual muda</td>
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

const CLASS_NAME: Record<string, string> = { greatsword: "Guerreiro", sword: "Paladino", axe: "Bárbaro", bow: "Caçadora", staff: "Mago" };

// painel de equipamento: um espaço por parte do corpo; clicar abre as peças daquele espaço
function EquipPanel({ hud, onEquip, onClose }: { hud: HudState; onEquip: (s: Slot, id: string | null) => void; onClose: () => void }) {
  const [open, setOpen] = useState<Slot | null>(null);
  return (
    <div className="equip" onPointerDown={(e) => e.stopPropagation()}>
      <div className="equip-head">
        <span className="equip-title">EQUIPAMENTO</span>
        <span className="equip-class">{CLASS_NAME[hud.weapon]}</span>
        <button className="equip-x" onClick={onClose} aria-label="fechar">
          ✕
        </button>
      </div>
      <div className="equip-stats">
        <span>ATQ {hud.stats.atk}</span>
        <span>DEF {hud.stats.def}</span>
      </div>
      {slotsFor(hud.weapon).map((s) => {
        const cur = hud.equipment[s.id] ? ITEMS[hud.equipment[s.id]!] : null;
        const list = itemsForSlot(s.id, hud.weapon);
        return (
          <div key={s.id} className={`equip-slot${open === s.id ? " open" : ""}`}>
            <button className="equip-row" onClick={() => setOpen(open === s.id ? null : s.id)}>
              <span className="equip-label">{s.name}</span>
              <span className="equip-item" style={{ color: cur ? RARITY_COLOR[cur.rarity] : undefined }}>
                {cur ? cur.name : "— nada —"}
              </span>
              <span className="equip-caret">{open === s.id ? "▴" : "▾"}</span>
            </button>
            {open === s.id && (
              <div className="equip-list">
                {s.id !== "weapon" && (
                  <button className={`equip-opt${!cur ? " sel" : ""}`} onClick={() => onEquip(s.id, null)}>
                    <span>— nada —</span>
                  </button>
                )}
                {list.map((it) => (
                  <button key={it.id} className={`equip-opt${cur?.id === it.id ? " sel" : ""}`} onClick={() => onEquip(s.id, it.id)}>
                    <span style={{ color: RARITY_COLOR[it.rarity] }}>
                      <span className="equip-lv">Nv {RARITY_LEVEL[it.rarity]}</span> {it.name}
                    </span>
                    <span className="equip-num">
                      {it.atk ? `ATQ ${it.atk}` : ""} {it.def ? `DEF ${it.def}` : ""}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <p className="equip-tip">Cada classe guarda o próprio equipamento. Arma: só do tipo da classe; escudo: só o Paladino.</p>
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
