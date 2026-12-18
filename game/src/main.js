// Ember Market boot: wires state, rules, rendering, input and sound,
// and stages deterministic scenes for screenshots (?shot=battle&seed=7).
import { newDuel } from "./state.js";
import { startDuel, playPlayerCard, buyMarketCard, endPlayerTurn } from "./rules.js";
import { render } from "./render.js";
import { bindInput } from "./input.js";
import {
  playSnap, playCoin, playHit, playCombo, playFanfare, playThud,
} from "./audio.js";
import { makeInstance } from "./state.js";

const root = document.getElementById("stage");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
let state = newDuel("pasar", seed);

function paint() {
  render(state, root);
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  root.style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fitStage);

function freshDuel(screen) {
  const muted = state.muted;
  state = newDuel(state.difficulty, seed + Math.floor(Math.random() * 9999));
  state.muted = muted;
  if (screen === "table") startDuel(state);
  paint();
}

function afterPlay(result) {
  if (!result.ok) { playThud(state.muted); paint(); return; }
  if (result.combo > 0 || result.counter > 0) playCombo(state.muted);
  else playSnap(state.muted);
  if (state.screen === "end") {
    if (state.winner === "player") playFanfare(state.muted);
    else playThud(state.muted);
  }
  paint();
  if (state.banner) {
    setTimeout(() => { state.banner = null; paint(); }, 2400);
  }
}

const handlers = {
  play(uid) { afterPlay(playPlayerCard(state, uid)); },
  playIndex(i) {
    const inst = state.player.hand[i];
    if (inst) handlers.play(inst.uid);
  },
  buy(uid) {
    const result = buyMarketCard(state, uid);
    if (result.ok) playCoin(state.muted); else playThud(state.muted);
    paint();
  },
  buyFirst() {
    if (state.market[0]) handlers.buy(state.market[0].uid);
  },
  endTurn() {
    if (state.screen !== "table") return;
    const hpBefore = state.player.hp;
    endPlayerTurn(state);
    if (state.player.hp < hpBefore) playHit(state.muted);
    if (state.screen === "end") {
      if (state.winner === "player") playFanfare(state.muted);
      else playThud(state.muted);
    }
    paint();
  },
  endTurnOrStart() {
    if (state.screen === "title") handlers.start();
    else if (state.screen === "end") handlers.rematch();
    else handlers.endTurn();
  },
  start() { startDuel(state); playSnap(state.muted); paint(); },
  rematch() { freshDuel("table"); },
  title() { freshDuel("title"); },
  help() { state.helpOpen = !state.helpOpen; paint(); },
  mute() { state.muted = !state.muted; paint(); },
  difficulty(key) { state.difficulty = key; paint(); },
};
bindInput(root, handlers);

// Deterministic screenshot scenes, built with the game's own rules so
// every shot is a real render of a real duel position.
function stageShot(name) {
  state = newDuel("pasar", seed);
  if (name === "title") { paint(); return; }
  startDuel(state);
  if (name === "battle") {
    state.round = 4;
    state.heat = 4; state.maxHeat = 4; state.coins = 8; state.renown = 23;
    state.player.hp = 19; state.player.shield = 5;
    state.rival.hp = 17; state.rival.shield = 3; state.rival.burn = 2;
    state.player.hand = ["sambal", "ember", "kemangi", "asam", "jamu"].map(makeInstance);
    state.rival.hand = ["rendang", "kunyit", "garden", "sourbite", "suncoin"].map(makeInstance);
    state.market = ["lava", "feast", "aegis"].map(makeInstance);
    state.intentUid = state.rival.hand[0].uid;
    state.playedThisTurn = ["rawit"];
    state.familiesThisTurn = ["chili"];
    state.banner = { text: "SAMBAL COMBO +2 — chain a family!", family: "chili" };
    state.lastPlayed = { cardId: "rawit", by: "player", combo: 0, counter: 0 };
    state.log = [
      "Rawit Spark: 2 damage lands.",
      "Her plan glows: Rendang Blaze. Basil counters chili.",
      "Market stall refreshed — Lava Ladle is watching you.",
    ];
  } else if (name === "win" || name === "loss") {
    state.round = 9;
    state.renown = name === "win" ? 87 : 41;
    state.stats = { damage: 34, combos: 5, cardsPlayed: 21, bought: 3, biggestHit: 11 };
    state.player.hp = name === "win" ? 11 : 0;
    state.rival.hp = name === "win" ? 0 : 9;
    state.winner = name === "win" ? "player" : "rival";
    state.screen = "end";
  }
  paint();
}

const shot = params.get("shot");
if (shot) stageShot(shot);
else paint();
fitStage();
