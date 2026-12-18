// Duel rules: playing cards, family counters, sambal combos, the
// market stall, Nyai's turn, and how the duel is won or lost.
import { cardById, familyBeats, FAMILIES } from "./cards.js";
import { drawCards, pushLog, removeFromHand, makeInstance } from "./state.js";
import { chooseIntent, intentCard } from "./ai.js";

export function startDuel(state) {
  state.screen = "table";
  drawCards(state, state.player, 5);
  drawCards(state, state.rival, 5);
  chooseIntent(state);
  pushLog(state, "Round 1 — your move. Her intent glows at the top.");
  return state;
}

export function comboBonusFor(state, card) {
  const sameFamily = state.playedThisTurn.filter(
    (id) => cardById(id).family === card.family
  ).length;
  if (sameFamily >= 2) return 4;
  if (sameFamily === 1) return 2;
  return 0;
}

export function counterBonusFor(state, card) {
  const intent = intentCard(state);
  if (!intent) return 0;
  return familyBeats(card.family, intent.family) ? 2 : 0;
}

function applyDamage(state, target, amount, sourceName) {
  let left = amount;
  const blocked = Math.min(target.shield, left);
  target.shield -= blocked;
  left -= blocked;
  target.hp = Math.max(0, target.hp - left);
  if (target === state.rival) {
    state.stats.damage += left;
    state.stats.biggestHit = Math.max(state.stats.biggestHit, amount);
    state.renown += left;
  }
  pushLog(state, blocked
    ? `${sourceName}: ${amount} damage, ${blocked} soaked by shield.`
    : `${sourceName}: ${left} damage lands.`);
  return left;
}

function applyEffects(state, actor, foe, card, bonus, damageBonus) {
  let firstNumeric = true;
  for (const e of card.effects) {
    const extra = (firstNumeric ? bonus : 0) + (e.kind === "damage" ? (damageBonus || 0) : 0);
    const n = e.n + extra;
    firstNumeric = false;
    if (e.kind === "damage") applyDamage(state, foe, Math.max(0, n), card.name);
    else if (e.kind === "shield") { actor.shield += n; pushLog(state, `${card.name}: +${n} shield.`); }
    else if (e.kind === "heal") {
      actor.hp = Math.min(actor.maxHp, actor.hp + n);
      pushLog(state, `${card.name}: heals ${n}.`);
    } else if (e.kind === "draw") { drawCards(state, actor, n); pushLog(state, `${card.name}: draws ${n}.`); }
    else if (e.kind === "heat" && actor === state.player) { state.heat += n; pushLog(state, `${card.name}: +${n} heat.`); }
    else if (e.kind === "coins" && actor === state.player) { state.coins += n; pushLog(state, `${card.name}: +${n} coins.`); }
    else if (e.kind === "weaken") { foe.weaken += n; pushLog(state, `${card.name}: weakens the next blow by ${n}.`); }
    else if (e.kind === "burn") { foe.burn += n; pushLog(state, `${card.name}: burn ${n} at turn's end.`); }
  }
}

function checkEnd(state) {
  if (state.rival.hp <= 0) { state.winner = "player"; state.screen = "end"; }
  else if (state.player.hp <= 0) { state.winner = "rival"; state.screen = "end"; }
  return state.winner;
}

export function playPlayerCard(state, uid) {
  if (state.screen !== "table" || state.phase !== "player") return { ok: false };
  const inst = state.player.hand.find((c) => c.uid === uid);
  if (!inst) return { ok: false };
  const card = cardById(inst.cardId);
  if (card.cost > state.heat) {
    pushLog(state, `Not enough heat for ${card.name} (needs ${card.cost}).`);
    return { ok: false, reason: "heat" };
  }
  const combo = comboBonusFor(state, card);
  const counter = counterBonusFor(state, card);
  state.heat -= card.cost;
  removeFromHand(state.player, uid);
  state.player.discard.push(inst);
  state.playedThisTurn.push(card.id);
  if (!state.familiesThisTurn.includes(card.family)) state.familiesThisTurn.push(card.family);
  state.stats.cardsPlayed += 1;
  state.lastPlayed = { cardId: card.id, by: "player", combo, counter };
  applyEffects(state, state.player, state.rival, card, combo + counter);
  if (combo > 0) {
    state.stats.combos += 1;
    state.renown += combo * 2;
    state.banner = { text: `SAMBAL COMBO +${combo}`, family: card.family };
  } else if (counter > 0) {
    state.renown += 3;
    state.banner = { text: `${FAMILIES[card.family].name} counters her plan +2`, family: card.family };
  }
  if (state.familiesThisTurn.length === 4) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 4);
    drawCards(state, state.player, 1);
    state.renown += 10;
    state.banner = { text: "RASA LENGKAP — all four families! Heal 4, draw 1", family: "turmeric" };
    state.familiesThisTurn = [];
  }
  checkEnd(state);
  return { ok: true, combo, counter };
}

export function buyMarketCard(state, uid) {
  if (state.screen !== "table" || state.phase !== "player") return { ok: false };
  const idx = state.market.findIndex((c) => c.uid === uid);
  if (idx < 0) return { ok: false };
  const inst = state.market[idx];
  const card = cardById(inst.cardId);
  if (state.coins < card.price) {
    pushLog(state, `${card.name} costs ${card.price} coins — you hold ${state.coins}.`);
    return { ok: false, reason: "coins" };
  }
  state.coins -= card.price;
  state.market.splice(idx, 1);
  state.player.hand.push(inst);
  state.stats.bought += 1;
  pushLog(state, `Bought ${card.name} from the stall for ${card.price} coins.`);
  return { ok: true };
}

function rivalPlays(state, inst) {
  const card = cardById(inst.cardId);
  removeFromHand(state.rival, inst.uid);
  state.rival.discard.push(inst);
  state.lastPlayed = { cardId: card.id, by: "rival", combo: 0, counter: 0 };
  const weakened = state.rival.weaken;
  state.rival.weaken = 0;
  // The market heats up: her blows gain +1 damage every third round,
  // so stalling behind shields and heals eventually loses.
  const enrage = Math.floor(state.round / 3);
  applyEffects(state, state.rival, state.player, card, -weakened, enrage);
  if (weakened > 0) pushLog(state, `Her blow lands ${weakened} softer — your sour work.`);
}

export function endPlayerTurn(state) {
  if (state.screen !== "table" || state.phase !== "player") return state;
  state.phase = "rival";
  state.banner = null;
  if (state.rival.burn > 0) {
    applyDamage(state, state.rival, state.rival.burn, "Burn");
    state.rival.burn = 0;
    if (checkEnd(state)) return state;
  }
  const intent = state.rival.hand.find((c) => c.uid === state.intentUid);
  let heatLeft = state.rivalHeat;
  if (intent) {
    heatLeft -= cardById(intent.cardId).cost;
    rivalPlays(state, intent);
  }
  if (checkEnd(state)) return state;
  // She spends her remaining heat on a follow-up, strongest first, so
  // reading only the glowing intent is never the whole story.
  const followUp = state.rival.hand
    .filter((c) => cardById(c.cardId).cost <= heatLeft)
    .sort((a, b) => cardById(b.cardId).cost - cardById(a.cardId).cost)[0];
  if (followUp && state.rand() < 0.85) {
    rivalPlays(state, followUp);
    if (checkEnd(state)) return state;
  }
  if (state.player.burn > 0) {
    applyDamage(state, state.player, state.player.burn, "Burn");
    state.player.burn = 0;
    if (checkEnd(state)) return state;
  }
  state.round += 1;
  state.phase = "player";
  state.maxHeat = Math.min(4, 3 + Math.floor((state.round - 1) / 2));
  state.heat = state.maxHeat;
  state.coins += 2;
  state.playedThisTurn = [];
  state.familiesThisTurn = [];
  drawCards(state, state.player, 1);
  drawCards(state, state.rival, 2);
  while (state.market.length < 3) {
    const pool = ["lava", "aegis", "feast", "tamarindstorm", "rendang", "jamu", "soto", "sourbite"];
    state.market.push(makeInstance(pool[Math.floor(state.rand() * pool.length)]));
  }
  chooseIntent(state);
  pushLog(state, `Round ${state.round} — heat refilled, +2 coins from the stall.`);
  return state;
}
