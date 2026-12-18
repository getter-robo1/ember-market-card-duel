// Mouse and keyboard input: click a card to play or buy it, number
// keys play from the hand, Space ends the turn, H help, R rematch.
export function bindInput(root, handlers) {
  root.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (action === "play") handlers.play(Number(el.dataset.uid));
    else if (action === "buy") handlers.buy(Number(el.dataset.uid));
    else if (action === "end") handlers.endTurn();
    else if (action === "start") handlers.start();
    else if (action === "rematch") handlers.rematch();
    else if (action === "title") handlers.title();
    else if (action === "help") handlers.help();
    else if (action === "mute") handlers.mute();
    else if (action === "difficulty") handlers.difficulty(el.dataset.diff);
  });
  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= "1" && key <= "7") handlers.playIndex(Number(key) - 1);
    else if (key === " " || key === "enter") { event.preventDefault(); handlers.endTurnOrStart(); }
    else if (key === "h") handlers.help();
    else if (key === "r") handlers.rematch();
    else if (key === "m") handlers.buyFirst();
  });
}
