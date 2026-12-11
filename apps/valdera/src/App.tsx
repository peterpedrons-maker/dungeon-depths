import { useEffect, useRef, useState } from "react";
import { Game, type HudState, type LogLine } from "@/game/Game";
import type { Action } from "@/game/input";
import { isMuted, setMuted, unlockAudio } from "@/game/audio";
import { deleteCharacter, loadCharacter, newCharacter, saveCharacter, type CharacterData } from "@/sim/character";
import { CLASSES, PRIMARY_NAMES } from "@/sim/data/classes";
import { AREAS, MAP_HALF, SPAWN_ZONES } from "@/sim/data/vale";
import { tpl } from "@/sim/data/items";
import { INV_H, INV_W } from "@/sim/inventory";
import { GRADE_COLOR, GRADE_NAME, STAT_NAMES, fmtStat, itemStats, meetsReq, PCT_STATS } from "@/sim/stats";
import type { ClassId, EquipSlot, ItemInstance, Primary, StatKey } from "@/sim/types";

const SKILL_GLYPHS: Record<ClassId, string[]> = {
  guerreiro: ["➤", "⟲", "✊", "✦"],
  paladino: ["☼", "⛨", "✚", "✧"],
};
const SLOT_NAMES: Record<EquipSlot, string> = {
  weapon: "Arma",
  offhand: "Escudo",
  head: "Cabeça",
  chest: "Peito",
  shoulders: "Ombros",
  hands: "Mãos",
  legs: "Pernas",
  feet: "Pés",
};
const SLOT_ORDER: EquipSlot[] = ["head", "shoulders", "chest", "hands", "weapon", "offhand", "legs", "feet"];
const CELL = 34;

export default function App() {
  const [char, setChar] = useState<CharacterData | null>(null);
  if (!char) return <StartScreen onStart={setChar} />;
  return <GameScreen data={char} onExit={() => setChar(null)} />;
}

// ------------------------------------------------------------------ tela inicial / criação
function StartScreen({ onStart }: { onStart: (d: CharacterData) => void }) {
  const [saved] = useState(() => loadCharacter());
  const [creating, setCreating] = useState(!saved);
  const [name, setName] = useState("");
  const [cls, setCls] = useState<ClassId>("guerreiro");
  const valid = name.trim().length >= 3 && name.trim().length <= 14;
  const create = () => {
    if (!valid) return;
    const d = newCharacter(name.trim(), cls);
    saveCharacter(d);
    onStart(d);
  };
  return (
    <div className="start">
      <div className="start-box">
        <h1 className="logo">VALDERA</h1>
        <p className="tagline">protótipo jogável · etapa 1 · Vale do Trigal</p>
        {!creating && saved && (
          <>
            <button className="pix-btn big" onClick={() => onStart(saved)}>
              CONTINUAR — {saved.name} · {CLASSES[saved.cls].name} Nv {saved.level}
            </button>
            <button
              className="pix-btn"
              onClick={() => {
                if (confirm("Criar um novo personagem apaga o atual. Continuar?")) {
                  deleteCharacter();
                  setCreating(true);
                }
              }}
            >
              NOVO PERSONAGEM
            </button>
          </>
        )}
        {creating && (
          <>
            <label className="field">
              Nome
              <input value={name} maxLength={14} onChange={(e) => setName(e.target.value)} placeholder="de 3 a 14 letras" onKeyDown={(e) => e.key === "Enter" && create()} />
            </label>
            <div className="classes">
              {(Object.keys(CLASSES) as ClassId[]).map((c) => (
                <button key={c} className={`class-card${cls === c ? " on" : ""}`} onClick={() => setCls(c)}>
                  <span className="cc-name">{CLASSES[c].name}</span>
                  <span className="cc-desc">{CLASSES[c].desc}</span>
                </button>
              ))}
            </div>
            <button className="pix-btn big" disabled={!valid} onClick={create}>
              ENTRAR EM VALDERA
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ jogo
function GameScreen({ data, onExit }: { data: CharacterData; onExit: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<HudState | null>(null);
  const [help, setHelp] = useState(data.level === 1 && data.xp === 0);
  const [bag, setBag] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [bigMap, setBigMap] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  useEffect(() => {
    const game = new Game(hostRef.current!, data);
    gameRef.current = game;
    game.start();
    let raf = 0;
    let last = 0;
    const poll = (t: number) => {
      raf = requestAnimationFrame(poll);
      if (t - last > 60) {
        last = t;
        setHud(game.getHud());
      }
    };
    raf = requestAnimationFrame(poll);
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "KeyB") setBag((o) => !o);
      if (e.code === "KeyC") setSheet((o) => !o);
      if (e.code === "KeyV") game.setStyle(((game.style % 3) + 1) as 1 | 2 | 3);
      if (e.code === "KeyR") game.recenterCam();
      if (e.code === "KeyM") setBigMap((b) => !b);
      if (e.code === "Enter") {
        const inp = document.querySelector<HTMLInputElement>(".chat input");
        if (inp) {
          e.preventDefault();
          inp.focus();
        }
      }
      if (e.code === "Escape") {
        setBag(false);
        setSheet(false);
        setHelp(false);
        setBigMap(false);
      }
    };
    const onHide = () => game.save();
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onHide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onHide);
      game.dispose();
      gameRef.current = null;
    };
  }, [data]);

  const press = (a: Action) => {
    unlockAudio();
    gameRef.current?.input.press(a);
  };
  const g = gameRef.current;

  return (
    <div className="app">
      <div className="stage" ref={hostRef} />

      {hud && (
        <>
          <div className="uf player">
            <div className="portrait" title={hud.cls}>
              <ClassIcon cls={data.cls} />
              <span className="lvl">{hud.level}</span>
            </div>
            <div className="uf-body">
              <div className="uf-name">
                {hud.name} <small>{hud.cls}</small>
              </div>
              <Bar cls="hp" v={hud.hp} max={hud.hpMax} />
              <Bar cls="mp" v={hud.mp} max={hud.mpMax} />
              <div className="pf-gold">
                <span>
                  <i className="coin" /> {hud.gold}
                </span>
                {hud.points > 0 && (
                  <button className="pts" onClick={() => setSheet(true)}>
                    +{hud.points} pontos (C)
                  </button>
                )}
              </div>
            </div>
          </div>
          {hud.buffs.length > 0 && (
            <div className="buffs">
              {hud.buffs.map((b) => (
                <div key={b.id} className={`buff ${b.id}`} title={b.name}>
                  <span>{BUFF_GLYPH[b.id] ?? "✦"}</span>
                  <i style={{ height: `${(1 - b.frac) * 100}%` }} />
                  {b.left > 0 && <b>{Math.ceil(b.left)}</b>}
                </div>
              ))}
            </div>
          )}

          {hud.target && (
            <div className="uf target">
              <div className="uf-body">
                <div className="uf-name" style={{ color: hud.target.color }}>
                  {hud.target.name}
                </div>
                <Bar cls="hp" v={hud.target.hp} max={hud.target.hpMax} />
                <div className="tg-pct">{Math.round(hud.target.frac * 100)}%</div>
              </div>
              <div className="portrait">
                <MobIcon kind={hud.target.kind} />
                <span className="lvl" style={{ background: hud.target.color }}>
                  {hud.target.level}
                </span>
              </div>
            </div>
          )}

          <div className="zone-name">{hud.zone}</div>
          {g && <Minimap game={g} big={bigMap} onToggle={() => setBigMap((b) => !b)} />}
          <div className="coords">
            {hud.x}, {hud.z}
          </div>
          <button className="compass" title="Bússola — clique (ou R) pra voltar a câmera ao normal" onClick={() => g?.recenterCam()}>
            <span style={{ transform: `rotate(${hud.north}deg)` }}>
              <i className="n" />
              <i className="s" />
              <b>N</b>
            </span>
          </button>

          <div className="top-buttons">
            <button className={`pix-btn${bag ? " on" : ""}`} onClick={() => setBag((o) => !o)}>
              {touch ? "MOCHILA" : "MOCHILA (B)"}
            </button>
            <button className={`pix-btn${sheet ? " on" : ""}`} onClick={() => setSheet((o) => !o)}>
              {touch ? "PERSONAGEM" : "PERSONAGEM (C)"}
            </button>
            <button className="pix-btn" title="Alterna entre os estilos visuais (1: isométrico pixel · 2: de cima pixel · 3: liso)" onClick={() => g?.setStyle(((g.style % 3) + 1) as 1 | 2 | 3)}>
              {touch ? `VISUAL ${g?.style ?? 2}` : `VISUAL ${g?.style ?? 2} (V)`}
            </button>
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
              ?
            </button>
          </div>

          <div className={`dock${touch ? " touch" : ""}`}>
          <div className="actionbar">
            {hud.hotbar.map((h, i) => (
              <button
                key={"h" + i}
                className={`slot pot${h.tpl && h.count === 0 ? " empty" : ""}`}
                title={h.name}
                onPointerDown={() => press(`p${i + 1}` as Action)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const uid = e.dataTransfer.getData("text/uid");
                  const it = g?.ch.d.inv.find((q) => q.item.uid === uid)?.item;
                  if (it && tpl(it.tpl).heal) g?.setHotbar(i, it.tpl);
                }}
              >
                {h.tpl && <span className={`potion-ico ${tpl(h.tpl).heal?.hp ? "red" : "blue"}`} />}
                {!touch && <span className="key">{i + 1}</span>}
                {h.tpl && <span className="qty">{h.count}</span>}
              </button>
            ))}
            <span className="sep" />
            {hud.skills.map((c, i) => (
              <button key={c.key} className={`slot skill${c.left > 0 ? " cd" : ""}${c.noMana ? " nomana" : ""}`} onPointerDown={() => press(`s${i + 1}` as Action)} title={`${c.name} — ${c.mp} MP`}>
                <span className="glyph">{SKILL_GLYPHS[data.cls][i]}</span>
                {!touch && <span className="key">{c.key}</span>}
                <span className="mpcost">{c.mp}</span>
                {c.left > 0 && (
                  <>
                    <span className="cd-mask" style={{ height: `${c.frac * 100}%` }} />
                    <span className="cd-num">{Math.ceil(c.left)}</span>
                  </>
                )}
              </button>
            ))}
          </div>
            <div className="xpbar" title={`${hud.xp} / ${hud.xpNeed} XP`}>
              <div style={{ width: `${Math.min(100, (hud.xp / hud.xpNeed) * 100)}%` }} />
              <span>
                Nv {hud.level} · XP {((hud.xp / hud.xpNeed) * 100).toFixed(2)}%
              </span>
            </div>
          </div>

          <ChatBox log={hud.log} touch={touch} onSend={(t) => g?.chat(t)} />

          {hud.lootNear && !hud.dead && (
            <button className="loot-hint" onPointerDown={() => press("pickup")}>
              {touch ? "PEGAR" : "Z"}: {hud.lootNear}
            </button>
          )}
          {hud.levelUp < 2.5 && <div className="lvlup">NÍVEL {hud.level}!</div>}
          {hud.dead && (
            <div className="death">
              <h2>VOCÊ FOI DERROTADO</h2>
              <button className="pix-btn big" disabled={hud.deadT < 1.2} onClick={() => g?.respawnNow()}>
                RENASCER NO PORTÃO
              </button>
            </div>
          )}

          {bag && g && <BagPanel game={g} v={hud.v} onClose={() => setBag(false)} />}
          {sheet && g && <SheetPanel game={g} v={hud.v} onClose={() => setSheet(false)} />}
        </>
      )}

      {touch && <TouchControls press={press} game={gameRef} />}

      {help && (
        <div className="help" onClick={() => setHelp(false)}>
          <h2>COMANDOS</h2>
          <table>
            <tbody>
              {[
                ["WASD / setas", "mover"],
                ["J / clique esq.", "ataque (combo)"],
                ["K / clique dir.", "golpe que lança o inimigo pro alto"],
                ["Espaço", "pulo · J no ar: combo aéreo"],
                ["Shift / L", "rolamento (desvia dos golpes)"],
                ["U I O P", "skills (gastam mana)"],
                ["1 2 3 4", "poções (arraste uma poção da mochila pro atalho)"],
                ["Z", "pegar item do chão (ouro e poções vêm sozinhos)"],
                ["X", "sentar pra descansar (vida e mana voltam 3× mais rápido)"],
                ["Enter", "chat · gestos: /acenar /curvar /dançar /sentar /vitória /saudar"],
                ["B", "mochila e equipamento (duplo clique equipa/usa, arraste pra mover)"],
                ["C", "personagem: distribua os pontos de atributo"],
                ["+ / − / roda", "zoom"],
                ["V", "alterna o estilo visual (1: isométrico pixel · 2: de cima pixel · 3: liso, sem pixel)"],
                ["Q / E", "gira a câmera (ou arraste com o botão direito; no celular, arraste o dedo no chão)"],
                ["R / bússola", "volta a câmera pro ângulo normal"],
                ["M", "mapa do vale inteiro (ou toque no minimapa)"],
              ].map(([k, d]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="tip">Lobos (Nv 2–6) a oeste, javalis (Nv 5–10) no trigal a leste, ursos (Nv 10–15) no bosque ao norte. Fique de olho no anel vermelho: é o aviso do golpe.</p>
          <p className="tip dim">
            toque pra fechar ·{" "}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                g?.save();
                onExit();
              }}
            >
              voltar ao menu
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

function Bar({ cls, v, max }: { cls: string; v: number; max: number }) {
  return (
    <div className={`bar ${cls}`}>
      <div style={{ width: `${Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100))}%` }} />
      <span>
        {Math.round(v)} / {max}
      </span>
    </div>
  );
}

// ------------------------------------------------------------------ mochila + equipamento
function BagPanel({ game, v, onClose }: { game: Game; v: number; onClose: () => void }) {
  const [hover, setHover] = useState<ItemInstance | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const d = game.ch.d;
  void v;
  // item escolhido com um toque/clique: fica na dica com os botões de ação
  const selEquip = sel ? (Object.entries(d.equip) as [EquipSlot, ItemInstance | undefined][]).find(([, it]) => it?.uid === sel) : undefined;
  const selItem = selEquip?.[1] ?? d.inv.find((e) => e.item.uid === sel)?.item ?? null;
  const shown = hover ?? selItem;
  return (
    <div className="panel bag" onPointerDown={(e) => e.stopPropagation()}>
      <div className="panel-head">
        <span>MOCHILA E EQUIPAMENTO</span>
        <button className="x" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="bag-body">
        <div className="equip-grid">
          {SLOT_ORDER.map((s) => {
            const it = d.equip[s];
            if (s === "offhand" && d.cls !== "paladino") return <div key={s} className="eslot off" />;
            return (
              <div
                key={s}
                className={`eslot${it ? " full" : ""}${game.ch.inactive.includes(s) ? " inactive" : ""}`}
                style={it?.grade ? { borderColor: GRADE_COLOR[it.grade] } : undefined}
                onClick={() => it && setSel(it.uid)}
                onDoubleClick={() => game.unequip(s)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  game.unequip(s);
                }}
                onMouseEnter={() => it && setHover(it)}
                onMouseLeave={() => setHover(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => game.equip(e.dataTransfer.getData("text/uid"))}
              >
                <span className="es-label">{SLOT_NAMES[s]}</span>
                {it && <span className="es-item" style={{ color: it.grade ? GRADE_COLOR[it.grade] : undefined }}>{tpl(it.tpl).name}</span>}
              </div>
            );
          })}
        </div>
        <div>
          <div
            className="inv-grid"
            style={{ width: INV_W * CELL, height: INV_H * CELL }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
              const uid = e.dataTransfer.getData("text/uid");
              const ox = Number(e.dataTransfer.getData("text/ox") || 0);
              const oy = Number(e.dataTransfer.getData("text/oy") || 0);
              const x = Math.floor((e.clientX - r.left - ox + CELL / 2) / CELL);
              const y = Math.floor((e.clientY - r.top - oy + CELL / 2) / CELL);
              game.moveItem(uid, x, y);
            }}
          >
            {d.inv.map((e) => {
              const t = tpl(e.item.tpl);
              const ok = !t.slot || meetsReq(e.item, game.ch.prim, d.level, d.cls);
              return (
                <div
                  key={e.item.uid}
                  className={`inv-item k-${t.kind}${ok ? "" : " noreq"}${sel === e.item.uid ? " sel" : ""}`}
                  draggable
                  style={{ left: e.x * CELL, top: e.y * CELL, width: t.size[0] * CELL - 2, height: t.size[1] * CELL - 2, borderColor: e.item.grade ? GRADE_COLOR[e.item.grade] : undefined }}
                  onDragStart={(ev) => {
                    const r = (ev.currentTarget as HTMLDivElement).getBoundingClientRect();
                    ev.dataTransfer.setData("text/uid", e.item.uid);
                    ev.dataTransfer.setData("text/ox", String(ev.clientX - r.left));
                    ev.dataTransfer.setData("text/oy", String(ev.clientY - r.top));
                  }}
                  onClick={() => setSel(e.item.uid)}
                  onDoubleClick={() => game.useItem(e.item.uid)}
                  onContextMenu={(ev) => {
                    ev.preventDefault();
                    game.useItem(e.item.uid);
                  }}
                  onMouseEnter={() => setHover(e.item)}
                  onMouseLeave={() => setHover(null)}
                >
                  <span className="ii-ico">{ICON[t.kind]}</span>
                  {t.size[1] > 1 && <span className="ii-name">{t.name}</span>}
                  {e.item.qty > 1 && <span className="ii-qty">{e.item.qty}</span>}
                </div>
              );
            })}
          </div>
          <div
            className="trash"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const uid = e.dataTransfer.getData("text/uid");
              if (uid) game.dropItem(uid);
            }}
          >
            arraste aqui pra largar no chão
          </div>
        </div>
        {shown ? (
          <ItemTip game={game} it={shown}>
            {selItem && shown === selItem && (
              <div className="it-actions">
                {selEquip ? (
                  selEquip[0] !== "weapon" && (
                    <button className="pix-btn" onClick={() => game.unequip(selEquip[0])}>
                      TIRAR
                    </button>
                  )
                ) : (
                  <>
                    <button className="pix-btn" onClick={() => game.useItem(selItem.uid)}>
                      {tpl(selItem.tpl).slot ? "EQUIPAR" : "USAR"}
                    </button>
                    <button
                      className="pix-btn"
                      onClick={() => {
                        game.dropItem(selItem.uid);
                        setSel(null);
                      }}
                    >
                      LARGAR
                    </button>
                  </>
                )}
              </div>
            )}
          </ItemTip>
        ) : (
          <div className="tip-empty">Toque ou passe o mouse num item. Duplo clique equipa ou usa; arraste pra mover, equipar ou pôr no atalho de poção.</div>
        )}
      </div>
    </div>
  );
}

const ICON: Record<string, string> = { weapon: "⚔", armor: "⛨", shield: "◈", potion: "⚗", material: "◆" };

function ItemTip({ game, it, children }: { game: Game; it: ItemInstance; children?: React.ReactNode }) {
  const t = tpl(it.tpl);
  const d = game.ch.d;
  const prim = game.ch.prim;
  const st = itemStats(it);
  return (
    <div className="itip">
      <div className="it-name" style={{ color: it.grade ? GRADE_COLOR[it.grade] : "#f2ead8" }}>
        {t.name}
        {it.refine ? ` +${it.refine}` : ""}
      </div>
      <div className="it-sub">
        {it.grade ? GRADE_NAME[it.grade] + " · " : ""}
        {t.faixa ? `${t.faixa} · ` : ""}Nível {t.level}
        {t.classes ? ` · ${t.classes.map((c) => CLASSES[c].name).join(", ")}` : ""}
      </div>
      {t.desc && <div className="it-desc">{t.desc}</div>}
      {t.base &&
        (Object.keys(t.base) as StatKey[]).map((k) => (
          <div key={k} className="it-base">
            {STAT_NAMES[k]}: {PCT_STATS.has(k) ? `${Math.round(st[k] ?? 0)}%` : Math.round((st[k] ?? 0) - (it.mods?.filter((m) => m.stat === k).reduce((s, m) => s + m.value, 0) ?? 0))}
          </div>
        ))}
      {it.mods?.map((m, i) => (
        <div key={i} className="it-mod" style={{ color: it.grade ? GRADE_COLOR[it.grade] : undefined }}>
          {fmtStat(m.stat, m.value)}
        </div>
      ))}
      {t.slot && (
        <div className="it-sock">
          Encaixes: {"◇".repeat(it.sockets ?? 0) || "nenhum"}
          {(it.sockets ?? 0) > 0 && <span className="dim"> (gravação na etapa 3)</span>}
        </div>
      )}
      {t.req && (
        <div className="it-req">
          Requer:{" "}
          {(Object.entries(t.req) as [Primary, number][]).map(([k, val]) => (
            <span key={k} className={prim[k] >= val ? "" : "bad"}>
              {PRIMARY_NAMES[k]} {val}{" "}
            </span>
          ))}
          {t.level > d.level && <span className="bad">· Nível {t.level}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

// ------------------------------------------------------------------ personagem (atributos)
function SheetPanel({ game, v, onClose }: { game: Game; v: number; onClose: () => void }) {
  const d = game.ch.d;
  const s = game.ch.stats;
  const prim = game.ch.prim;
  void v;
  const rows: [string, string][] = [
    ["HP máx.", String(s.hpMax)],
    ["MP máx.", String(s.mpMax)],
    ["Ataque", String(Math.round(s.atk))],
    ["Defesa", String(Math.round(s.def))],
    ["Precisão", String(Math.round(s.acc))],
    ["Esquiva", String(Math.round(s.eva))],
    ["Taxa crítica", `${s.critRate.toFixed(1)}% (teto 55%)`],
    ["Dano crítico", `+${Math.round(s.critDmg)}%`],
    ["Penetração", `${s.pen.toFixed(1)}%`],
    ["Vel. de ataque", `+${s.atkSpd.toFixed(1)}%`],
    ...(d.cls === "paladino" ? ([["Bloqueio", `${s.block.toFixed(0)}%`]] as [string, string][]) : []),
    ["Regeneração", `${s.hpRegen.toFixed(1)} HP/s · ${s.mpRegen.toFixed(1)} MP/s (fora de combate)`],
  ];
  return (
    <div className="panel sheet" onPointerDown={(e) => e.stopPropagation()}>
      <div className="panel-head">
        <span>
          {d.name} · {CLASSES[d.cls].name} Nv {d.level}
        </span>
        <button className="x" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="prims">
        <div className="pts-left">Pontos livres: {d.points}</div>
        {(["for", "vit", "des", "int"] as Primary[]).map((p) => (
          <div key={p} className="prim">
            <span>{PRIMARY_NAMES[p]}</span>
            <b>{prim[p]}</b>
            <button className="pix-btn" disabled={d.points <= 0} onClick={() => game.allocate(p)}>
              +
            </button>
          </div>
        ))}
        <p className="prim-help">Força: ataque · Vitalidade: HP e defesa · Destreza: precisão, esquiva e crítico · Inteligência: MP</p>
      </div>
      <div className="derived">
        {rows.map(([k, val]) => (
          <div key={k}>
            <span>{k}</span>
            <b>{val}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ controles de toque
function TouchControls({ game, press }: { game: React.MutableRefObject<Game | null>; press: (a: Action) => void }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);
  const move = (e: React.PointerEvent) => {
    if (active.current !== e.pointerId) return;
    const r = baseRef.current!.getBoundingClientRect();
    let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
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
        <div className="knob" style={{ transform: `translate(${knob.x * 32}px, ${knob.y * 32}px)` }} />
      </div>
      <div className="tbtns">
        <TouchBtn a="attack" label="⚔" cls="big atk" press={press} />
        <TouchBtn a="heavy" label="⤒" cls="heavy" press={press} />
        <TouchBtn a="jump" label="▲" cls="jump" press={press} />
        <TouchBtn a="dodge" label="»" cls="dodge" press={press} />
        <TouchBtn a="sit" label="☾" cls="sit" press={press} />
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

// ------------------------------------------------------------------ minimapa
// Recorte de 90 m em volta do jogador (norte pra cima), com a direção da câmera, monstros e
// itens. Clicar (ou M) abre o mapa do vale inteiro com os nomes das áreas e os níveis.
function Minimap({ game, big, onToggle }: { game: Game; big: boolean; onToggle: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0, last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 70) return;
      last = t;
      const cv = ref.current;
      if (!cv) return;
      const ctx = cv.getContext("2d")!;
      const W = cv.width, H = cv.height;
      const m = game.mapMarkers();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#1a2a1a";
      ctx.fillRect(0, 0, W, H);
      const S = MAP_HALF * 2;
      // escala (px de tela por metro) e canto superior esquerdo do recorte, em metros
      const span = big ? S : 90;
      const k = W / span;
      const ox = big ? -MAP_HALF : m.x - span / 2, oz = big ? -MAP_HALF : m.z - span / 2;
      ctx.drawImage(game.minimap, ox + MAP_HALF, oz + MAP_HALF, span, span, 0, 0, W, H);
      const sx = (x: number) => (x - ox) * k, sz = (z: number) => (z - oz) * k;
      const u = big ? 1.4 : 2; // tamanho dos marcadores (o canvas é maior que o espaço na tela)
      if (big) {
        // zonas de monstros com a faixa de nível
        ctx.font = "bold 14px 'Courier New', monospace";
        ctx.textAlign = "center";
        for (const zn of SPAWN_ZONES) {
          ctx.strokeStyle = "rgba(255,90,80,0.55)";
          ctx.beginPath();
          ctx.arc(sx(zn.x), sz(zn.z), zn.radius * k, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (const a of AREAS) {
          ctx.fillStyle = "#120c1c";
          ctx.fillText(a.name, sx(a.x) + 1, sz(a.z) + 1);
          ctx.fillStyle = "#ffe8b0";
          ctx.fillText(a.name, sx(a.x), sz(a.z));
        }
        // faixa de nível na borda de baixo do círculo da zona
        ctx.font = "bold 12px 'Courier New', monospace";
        for (const zn of SPAWN_ZONES) {
          const name = zn.monster === "lobo" ? "Lobos" : zn.monster === "javali" ? "Javalis" : "Ursos";
          const y = sz(zn.z) + zn.radius * k + 12;
          ctx.fillStyle = "#120c1c";
          ctx.fillText(`${name} ${zn.levels[0]}–${zn.levels[1]}`, sx(zn.x) + 1, y + 1);
          ctx.fillStyle = "#ff9a8a";
          ctx.fillText(`${name} ${zn.levels[0]}–${zn.levels[1]}`, sx(zn.x), y);
        }
      } else {
        for (const l of m.loot) {
          ctx.fillStyle = l.color;
          ctx.fillRect(sx(l.x) - 2 * u, sz(l.z) - 2 * u, 4 * u, 4 * u);
        }
        for (const e of m.mobs) {
          ctx.fillStyle = "#120c1c";
          ctx.fillRect(sx(e.x) - 3 * u, sz(e.z) - 3 * u, 6 * u, 6 * u);
          ctx.fillStyle = e.aggro ? "#ff3a3a" : e.color;
          ctx.fillRect(sx(e.x) - 2 * u, sz(e.z) - 2 * u, 4 * u, 4 * u);
        }
      }
      // cone da câmera e seta do jogador
      const px = sx(m.x), pz = sz(m.z);
      const fa = Math.atan2(m.fwdX, m.fwdZ);
      ctx.fillStyle = "rgba(255,240,200,0.16)";
      ctx.beginPath();
      ctx.moveTo(px, pz);
      ctx.arc(px, pz, big ? 40 : 90, Math.PI / 2 - fa - 0.5, Math.PI / 2 - fa + 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.translate(px, pz);
      ctx.rotate(-m.facing + Math.PI);
      ctx.scale(u, u);
      ctx.fillStyle = m.dead ? "#888" : "#ffd47f";
      ctx.strokeStyle = "#120c1c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 2);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [game, big]);
  return (
    <div className={`minimap${big ? " big" : ""}`} onClick={onToggle} title={big ? "Fechar mapa (M)" : "Abrir o mapa do vale (M)"}>
      <canvas ref={ref} width={big ? 640 : 300} height={big ? 640 : 300} />
      {big && <div className="map-title">VALE DO TRIGAL · níveis 1–15 · M fecha</div>}
    </div>
  );
}

// ------------------------------------------------------------------ ícones (retratos e buffs)
const BUFF_GLYPH: Record<string, string> = { warcry: "✊", fury: "♨", divine: "⛨", rest: "☾" };

function ClassIcon({ cls }: { cls: ClassId }) {
  return cls === "guerreiro" ? (
    <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
      <rect x="14" y="3" width="4" height="18" fill="#d8dce8" />
      <rect x="15" y="3" width="1" height="18" fill="#ffffff" />
      <rect x="9" y="20" width="14" height="3" fill="#d8a84a" />
      <rect x="14" y="23" width="4" height="5" fill="#6a4a2e" />
      <rect x="13" y="28" width="6" height="2" fill="#d8a84a" />
    </svg>
  ) : (
    <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
      <path d="M6 5 H26 V16 Q26 25 16 29 Q6 25 6 16 Z" fill="#2f5fd0" stroke="#f0c84a" strokeWidth="2" />
      <rect x="14" y="9" width="4" height="15" fill="#f4ecd8" />
      <rect x="10" y="13" width="12" height="4" fill="#f4ecd8" />
    </svg>
  );
}

function MobIcon({ kind }: { kind: string }) {
  if (kind === "lobo")
    return (
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
        <path d="M6 4 L12 12 L20 12 L26 4 L26 18 L20 26 L16 28 L12 26 L6 18 Z" fill="#9a9cac" />
        <path d="M12 20 L16 28 L20 20 Z" fill="#d8dae2" />
        <rect x="11" y="15" width="3" height="2" fill="#ffd84a" />
        <rect x="18" y="15" width="3" height="2" fill="#ffd84a" />
        <rect x="15" y="25" width="2" height="2" fill="#25252e" />
      </svg>
    );
  if (kind === "javali")
    return (
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
        <ellipse cx="16" cy="16" rx="11" ry="10" fill="#8e6244" />
        <path d="M5 6 L10 10 L7 12 Z M27 6 L22 10 L25 12 Z" fill="#56382a" />
        <ellipse cx="16" cy="21" rx="5" ry="4" fill="#e0a090" />
        <path d="M9 22 L7 14 L11 20 Z M23 22 L25 14 L21 20 Z" fill="#f4ecdc" />
        <rect x="11" y="13" width="2" height="2" fill="#1a1010" />
        <rect x="19" y="13" width="2" height="2" fill="#1a1010" />
      </svg>
    );
  return (
    <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
      <circle cx="8" cy="8" r="4" fill="#5a3a22" />
      <circle cx="24" cy="8" r="4" fill="#5a3a22" />
      <ellipse cx="16" cy="17" rx="11" ry="10" fill="#8a5a36" />
      <ellipse cx="16" cy="22" rx="5" ry="4" fill="#c09068" />
      <rect x="14" y="19" width="4" height="2" fill="#241810" />
      <rect x="10" y="13" width="2" height="2" fill="#241810" />
      <rect x="20" y="13" width="2" height="2" fill="#241810" />
    </svg>
  );
}

// ------------------------------------------------------------------ chat
// Canais: Geral (o que você digita), Sistema (loot, XP, avisos) e Mundo (arauto). Enter abre.
type ChatTab = "tudo" | "geral" | "sistema" | "mundo";
const CH_LABEL: Record<LogLine["ch"], string> = { geral: "Geral", sistema: "Sistema", mundo: "Mundo" };
function ChatBox({ log, touch, onSend }: { log: LogLine[]; touch: boolean; onSend: (t: string) => void }) {
  const [tab, setTab] = useState<ChatTab>("tudo");
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const lines = log.filter((l) => tab === "tudo" || l.ch === tab);
  const lastId = lines.length ? lines[lines.length - 1].id : -1;
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lastId, tab]);
  return (
    <div className={`chat${touch ? " touch" : ""}`} onPointerDown={(e) => e.stopPropagation()}>
      {!touch && (
        <div className="chat-tabs">
          {(["tudo", "geral", "sistema", "mundo"] as ChatTab[]).map((t) => (
            <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
              {t === "tudo" ? "Tudo" : CH_LABEL[t]}
            </button>
          ))}
        </div>
      )}
      <div className="chat-lines" ref={box}>
        {(touch ? lines.slice(-3) : lines).map((l) => (
          <div key={l.id} className={`cl ${l.ch}`}>
            {l.ch !== "sistema" && <span className="chn">[{CH_LABEL[l.ch]}] </span>}
            {l.who && <span className="who">{l.who}: </span>}
            <span style={{ color: l.color }}>{l.text}</span>
          </div>
        ))}
      </div>
      {!touch && (
        <input
          value={text}
          maxLength={140}
          placeholder="Enter pra conversar…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              onSend(text);
              setText("");
              (e.target as HTMLInputElement).blur();
            } else if (e.key === "Escape") (e.target as HTMLInputElement).blur();
          }}
        />
      )}
    </div>
  );
}
