// Rendering: title screen, the open-hand table, market stall, combo
// tracker, family wheel and the win / loss screens.
import { FAMILIES, FAMILY_ORDER, cardById } from "./cards.js";
import { DIFFICULTIES } from "./state.js";
import { comboBonusFor, counterBonusFor } from "./rules.js";
import { describeIntent } from "./ai.js";
import { familyMark, cardArt, merchantPortrait, emberField } from "./art.js";

function hpBar(fighter, incomingDamage) {
  const pct = Math.max(0, Math.round((fighter.hp / fighter.maxHp) * 100));
  const ghost = incomingDamage
    ? Math.min(pct, Math.round((incomingDamage / fighter.maxHp) * 100)) : 0;
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    ${ghost ? `<div class="hpghost" style="left:${pct - ghost}%;width:${ghost}%"></div>` : ""}
    <span class="hptext">${fighter.hp} / ${fighter.maxHp} HP${incomingDamage ? ` · -${incomingDamage}` : ""}</span></div>`;
}

function intentDamage(state) {
  const inst = state.rival.hand.find((c) => c.uid === state.intentUid);
  if (!inst) return 0;
  const hurt = cardById(inst.cardId).effects.find((e) => e.kind === "damage");
  return hurt ? hurt.n : 0;
}

function lastPlayedChip(state) {
  if (!state.lastPlayed) return "";
  const card = cardById(state.lastPlayed.cardId);
  const who = state.lastPlayed.by === "player" ? "You played" : "Nyai played";
  const bonus = (state.lastPlayed.combo || 0) + (state.lastPlayed.counter || 0);
  return `<div class="last-played" style="--fam:${FAMILIES[card.family].color}">
    ${familyMark(card.family, 20)}<span>${who} <strong>${card.name}</strong>${bonus ? ` · +${bonus} bonus` : ""}</span></div>`;
}

function statusPips(fighter) {
  let out = "";
  if (fighter.shield > 0) out += `<span class="pip shield-pip">Shield ${fighter.shield}</span>`;
  if (fighter.burn > 0) out += `<span class="pip burn-pip">Burn ${fighter.burn}</span>`;
  if (fighter.weaken > 0) out += `<span class="pip weak-pip">Weakened ${fighter.weaken}</span>`;
  return out;
}

export function cardFace(inst, opts) {
  const card = cardById(inst.cardId);
  const fam = FAMILIES[card.family];
  const o = opts || {};
  const classes = ["card", o.size || "big"];
  if (o.intent) classes.push("intent-card");
  if (o.affordable === false) classes.push("unaffordable");
  if (o.playable) classes.push("playable");
  const badges = [];
  if (o.combo) badges.push(`<span class="badge combo-badge">Combo +${o.combo}</span>`);
  if (o.counter) badges.push(`<span class="badge counter-badge">Counters +2</span>`);
  if (o.intent) badges.push(`<span class="badge intent-badge">HER PLAN</span>`);
  return `<button type="button" class="${classes.join(" ")}" data-action="${o.action || "none"}"
      data-uid="${inst.uid}" style="--fam:${fam.color};--famsoft:${fam.soft}"
      title="${card.name} — ${card.text}">
    <span class="card-top"><span class="cost" title="Heat cost">${card.cost}</span>
      <span class="card-name">${card.name}</span>${familyMark(card.family, o.size === "mini" ? 16 : 22)}</span>
    <span class="card-art">${cardArt(card.art, card.family, o.size === "mini" ? 38 : 50)}</span>
    <span class="card-family">${fam.name} · ${fam.tag}</span>
    <span class="card-text">${card.text}</span>
    ${badges.join("")}
    ${o.price ? `<span class="price-tag">${card.price} coins</span>` : ""}
    ${o.key ? `<span class="key-tag">${o.key}</span>` : ""}
  </button>`;
}

function familyWheel(state) {
  const rows = FAMILY_ORDER.map((f) => {
    const played = state.familiesThisTurn.includes(f);
    return `<div class="wheel-row ${played ? "wheel-lit" : ""}">
      ${familyMark(f, 18)}<span>${FAMILIES[f].name}</span>
      <span class="wheel-beats">beats ${FAMILIES[FAMILIES[f].beats].name}</span>
      ${played ? `<span class="wheel-check">played</span>` : ""}</div>`;
  }).join("");
  return `<div class="panel wheel"><h3>Family wheel</h3>${rows}
    <p class="panel-note">Counter her plan's family for +2. All four in a turn: Rasa Lengkap.</p></div>`;
}

function comboTracker(state) {
  const counts = {};
  for (const id of state.playedThisTurn) {
    const f = cardById(id).family;
    counts[f] = (counts[f] || 0) + 1;
  }
  const chips = FAMILY_ORDER.map((f) =>
    `<span class="combo-chip ${counts[f] ? "combo-on" : ""}" style="--fam:${FAMILIES[f].color}">
      ${familyMark(f, 16)} x${counts[f] || 0}</span>`).join("");
  return `<div class="panel combo-panel"><h3>Sambal combo</h3>
    <div class="combo-chips">${chips}</div>
    <p class="panel-note">2nd card of a family +2, 3rd +4.</p></div>`;
}

function renderTitle(state) {
  const diffs = Object.entries(DIFFICULTIES).map(([key, d]) =>
    `<button type="button" class="diff-btn ${state.difficulty === key ? "diff-on" : ""}"
       data-action="difficulty" data-diff="${key}">
       <strong>${d.label}</strong><span>${d.note} · Rival ${d.rivalHp} HP</span></button>`).join("");
  const showcase = ["rendang", "jamu", "kemangi", "tamarindstorm"].map((id, i) =>
    cardFace({ uid: 9000 + i, cardId: id }, { size: "big" })).join("");
  return `<section class="screen title-screen">
    ${emberField(42)}
    <div class="title-left">
      <p class="kicker">An open-hand spice duel</p>
      <h1>EMBER<br>MARKET</h1>
      <p class="title-sub">Both hands lie face up on the teak. Read Nyai Seroja's
        glowing plan, counter its spice family, chain sambal combos, and buy
        the market stall out from under her.</p>
      <div class="diff-row">${diffs}</div>
      <div class="title-actions">
        <button type="button" class="big-btn" data-action="start">Start the duel</button>
        <button type="button" class="ghost-btn" data-action="help">How to play (H)</button>
      </div>
      <p class="keys-note">Mouse: click a card to play it · Keys 1-7 play · Space ends turn · M buys first stall card</p>
    </div>
    <div class="title-cards">${showcase}</div>
  </section>`;
}

function renderTable(state) {
  const rivalHand = state.rival.hand.map((inst) =>
    cardFace(inst, { size: "mini", intent: inst.uid === state.intentUid })).join("");
  const playerHand = state.player.hand.map((inst, i) => {
    const card = cardById(inst.cardId);
    return cardFace(inst, {
      size: "big", action: "play", key: String(i + 1),
      affordable: card.cost <= state.heat, playable: card.cost <= state.heat,
      combo: comboBonusFor(state, card), counter: counterBonusFor(state, card),
    });
  }).join("");
  const market = state.market.map((inst) =>
    cardFace(inst, { size: "mini", action: "buy", price: true,
      affordable: state.coins >= cardById(inst.cardId).price })).join("");
  const heatPips = Array.from({ length: Math.max(state.maxHeat, state.heat) }, (_, i) =>
    `<span class="heat-pip ${i < state.heat ? "heat-on" : ""}"></span>`).join("");
  const log = state.log.map((l) => `<li>${l}</li>`).join("");
  return `<section class="screen table-screen">
    ${emberField(26)}
    <header class="topbar">
      <span class="brand">EMBER MARKET</span>
      <span class="top-stat">Round <strong>${state.round}</strong></span>
      <span class="top-stat">Renown <strong>${state.renown}</strong></span>
      <span class="top-stat">Deck <strong>${state.player.deck.length}</strong> · Discard <strong>${state.player.discard.length}</strong></span>
      <span class="top-spacer"></span>
      <button type="button" class="small-btn" data-action="help">How to play</button>
      <button type="button" class="small-btn" data-action="mute">${state.muted ? "Sound off" : "Sound on"}</button>
    </header>
    ${state.banner ? `<div class="banner" style="--fam:${FAMILIES[state.banner.family].color}">${state.banner.text}</div>` : ""}
    ${lastPlayedChip(state)}
    <div class="rival-row">
      <div class="fighter rival-fighter">
        ${merchantPortrait("rival", 76)}
        <div><h2>Nyai Seroja</h2><p class="fighter-sub">Rival spice merchant</p>
        ${hpBar(state.rival)}<div class="pips">${statusPips(state.rival)}</div></div>
      </div>
      <div class="hand rival-hand"><p class="hand-label">Her hand — face up</p><div class="hand-cards">${rivalHand}</div></div>
      <div class="intent-box"><h3>Her plan</h3><p>${describeIntent(state)}</p></div>
    </div>
    <div class="middle-row">
      ${familyWheel(state)}
      <div class="market"><h3>Market stall — click to buy into your hand</h3>
        <div class="market-cards">${market}</div></div>
      <div class="panel log-panel"><h3>Market talk</h3><ul class="log">${log}</ul></div>
    </div>
    <div class="player-row">
      <div class="fighter player-fighter">
        ${merchantPortrait("player", 76)}
        <div><h2>You</h2><p class="fighter-sub">Stall keeper, ember-tongued</p>
        ${hpBar(state.player, intentDamage(state))}<div class="pips">${statusPips(state.player)}</div>
        <div class="resources"><span class="heat-label">Heat</span>${heatPips}
          <span class="coin-label">${state.coins} coins</span></div></div>
      </div>
      <div class="hand player-hand"><p class="hand-label">Your hand — click or press 1-7 to play</p>
        <div class="hand-cards hand-count-${state.player.hand.length}">${playerHand}</div></div>
      <div class="turn-box">
        ${comboTracker(state)}
        <button type="button" class="big-btn end-btn" data-action="end">End turn (Space)</button>
      </div>
    </div>
  </section>`;
}

function renderEnd(state) {
  const won = state.winner === "player";
  const s = state.stats;
  return `<section class="screen end-screen ${won ? "end-win" : "end-loss"}">
    ${emberField(won ? 70 : 18)}
    <div class="end-card">
      <p class="kicker">${won ? "The stall is yours" : "The stall bell tolls for her"}</p>
      <h1>${won ? "YOU WIN" : "YOU LOSE"}</h1>
      <p class="title-sub">${won
        ? "Nyai Seroja bows over the teak and slides her spice ledger across. The market chants your name."
        : "Nyai Seroja fans the last ember out with her ledger. The market will remember — rematch her."}</p>
      <div class="end-stats">
        <div><strong>${state.round}</strong><span>rounds</span></div>
        <div><strong>${s.damage}</strong><span>damage dealt</span></div>
        <div><strong>${s.combos}</strong><span>sambal combos</span></div>
        <div><strong>${s.biggestHit}</strong><span>biggest hit</span></div>
        <div><strong>${state.renown}</strong><span>renown</span></div>
        <div><strong>${state.player.hp} / ${state.rival.hp}</strong><span>final HP you / her</span></div>
      </div>
      <div class="title-actions">
        <button type="button" class="big-btn" data-action="rematch">Rematch (R)</button>
        <button type="button" class="ghost-btn" data-action="title">Back to title</button>
      </div>
    </div>
    <div class="end-portrait">${merchantPortrait(won ? "player" : "rival", 220)}</div>
  </section>`;
}

function renderHelp(state) {
  if (!state.helpOpen) return "";
  const rows = FAMILY_ORDER.map((f) =>
    `<div class="help-row">${familyMark(f, 24)}<strong>${FAMILIES[f].name}</strong>
     <span>${FAMILIES[f].tag}. Beats ${FAMILIES[FAMILIES[f].beats].name}.</span></div>`).join("");
  return `<div class="help-overlay"><div class="help-card">
    <h2>How to play Ember Market</h2>
    <p>Both hands are face up. Nyai's glowing <strong>HER PLAN</strong> card is what she
    will play after your turn. Spend <strong>heat</strong> to play cards, drop her HP to
    zero before she drops yours.</p>
    ${rows}
    <ul class="help-list">
      <li><strong>Counter:</strong> play the family that beats her plan for +2 power.</li>
      <li><strong>Sambal combo:</strong> 2nd card of one family in a turn +2, 3rd +4.</li>
      <li><strong>Rasa Lengkap:</strong> all four families in one turn heals 4 and draws 1.</li>
      <li><strong>Market stall:</strong> spend coins to buy a stall card straight into your hand.</li>
      <li><strong>Keys:</strong> 1-7 play a card, Space ends the turn, H closes this, R rematches.</li>
    </ul>
    <button type="button" class="big-btn" data-action="help">Back to the duel</button>
  </div></div>`;
}

export function render(state, root) {
  let html = "";
  if (state.screen === "title") html = renderTitle(state);
  else if (state.screen === "end") html = renderEnd(state);
  else html = renderTable(state);
  root.innerHTML = html + renderHelp(state);
}
