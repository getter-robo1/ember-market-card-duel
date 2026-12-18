// Game state: one duel between the player and Nyai Seroja, the rival
// spice merchant. Both hands stay face up — an open market duel.
import { startingDeckIds, rivalDeckIds, CARD_POOL } from "./cards.js";

export const DIFFICULTIES = {
  warung: { label: "Warung", rivalHp: 36, rivalHeat: 4, note: "A friendly stall duel" },
  pasar:  { label: "Pasar",  rivalHp: 46, rivalHeat: 5, note: "The market standard" },
  sultan: { label: "Sultan", rivalHp: 58, rivalHeat: 6, note: "For spice royalty" },
};

let uidCounter = 1;
export function makeInstance(cardId) {
  return { uid: uidCounter++, cardId };
}

export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function freshFighter(name, hp) {
  return {
    name, hp, maxHp: hp, shield: 0, burn: 0, weaken: 0,
    hand: [], deck: [], discard: [],
  };
}

export function newDuel(difficultyKey, seed) {
  const diff = DIFFICULTIES[difficultyKey] || DIFFICULTIES.pasar;
  const rand = seededRandom(seed || (Date.now() % 100000));
  const state = {
    screen: "title",
    difficulty: difficultyKey || "pasar",
    rand,
    round: 1,
    phase: "player",
    heat: 3,
    maxHeat: 3,
    coins: 4,
    renown: 0,
    player: freshFighter("You", 28),
    rival: freshFighter("Nyai Seroja", diff.rivalHp),
    rivalHeat: diff.rivalHeat,
    market: [],
    intentUid: null,
    playedThisTurn: [],
    familiesThisTurn: [],
    comboCount: 0,
    stats: { damage: 0, combos: 0, cardsPlayed: 0, bought: 0, biggestHit: 0 },
    log: ["The market bell rings. Both hands lie open on the teak."],
    banner: null,
    lastPlayed: null,
    winner: null,
    muted: false,
    helpOpen: false,
  };
  state.player.deck = shuffle(startingDeckIds().map(makeInstance), rand);
  state.rival.deck = shuffle(rivalDeckIds().map(makeInstance), rand);
  state.market = shuffle(CARD_POOL.map((c) => makeInstance(c.id)), rand).slice(0, 3);
  return state;
}

export function drawCards(state, fighter, n) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) break;
      fighter.deck = shuffle(fighter.discard, state.rand);
      fighter.discard = [];
    }
    const card = fighter.deck.pop();
    fighter.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function pushLog(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 5);
}

export function removeFromHand(fighter, uid) {
  const idx = fighter.hand.findIndex((c) => c.uid === uid);
  if (idx < 0) return null;
  return fighter.hand.splice(idx, 1)[0];
}
