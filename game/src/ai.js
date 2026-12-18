// Nyai Seroja's brain: she telegraphs one intent card, chosen so the
// player can read it, counter its family, or race her to the finish.
import { cardById, cardPower } from "./cards.js";

export function scoreRivalCard(state, card) {
  const rival = state.rival;
  const player = state.player;
  let score = cardPower(card);
  for (const e of card.effects) {
    if (e.kind === "damage") {
      score += e.n * 1.4;
      if (e.n >= player.hp + player.shield) score += 40; // lethal: take it
      if (player.shield >= 6) score -= 3;                // wasted into a wall
    }
    if (e.kind === "heal") score += rival.hp < rival.maxHp * 0.45 ? e.n * 1.5 : e.n * 0.3;
    if (e.kind === "shield") score += rival.hp < rival.maxHp * 0.5 ? e.n : e.n * 0.4;
    if (e.kind === "weaken") score += 3;
    if (e.kind === "burn") score += 3;
    if (e.kind === "draw") score += rival.hand.length <= 3 ? 4 : 1;
  }
  score -= card.cost * 0.6;
  return score;
}

export function chooseIntent(state) {
  const affordable = state.rival.hand.filter(
    (inst) => cardById(inst.cardId).cost <= state.rivalHeat
  );
  const pool = affordable.length ? affordable : state.rival.hand;
  if (!pool.length) { state.intentUid = null; return null; }
  let best = pool[0];
  let bestScore = -Infinity;
  for (const inst of pool) {
    const s = scoreRivalCard(state, cardById(inst.cardId)) + state.rand() * 1.5;
    if (s > bestScore) { bestScore = s; best = inst; }
  }
  state.intentUid = best.uid;
  return best;
}

export function intentCard(state) {
  const inst = state.rival.hand.find((c) => c.uid === state.intentUid);
  return inst ? cardById(inst.cardId) : null;
}

export function describeIntent(state) {
  const card = intentCard(state);
  if (!card) return "Nyai Seroja is catching her breath.";
  const hurt = card.effects.find((e) => e.kind === "damage");
  if (hurt) return `Nyai plans ${card.name} — ${hurt.n} damage. Counter its family or raise a shield.`;
  const heal = card.effects.find((e) => e.kind === "heal");
  if (heal) return `Nyai plans ${card.name} — she will heal ${heal.n}. Strike before she recovers.`;
  const shield = card.effects.find((e) => e.kind === "shield");
  if (shield) return `Nyai plans ${card.name} — ${shield.n} shield. Hit her now, before the wall rises.`;
  return `Nyai plans ${card.name}. Read her hand and answer it.`;
}
